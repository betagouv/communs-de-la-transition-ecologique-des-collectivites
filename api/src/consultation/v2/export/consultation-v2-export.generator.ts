// Nightly export of the read-model served by `consultation/v2`: one gzipped NDJSON file per
// access profile, a project and its nested resources per line, written by the same cursor walk
// as GET /consultation/v2/projets, so a file holds exactly what that profile reads through the API.
//
// Memory stays at one page (1000 projects): the read is a keyset walk, the upload a stream.
// A file goes to a temporary object first and replaces the published one only once every profile
// passed the checks; the manifest is written last. A failed or refused run leaves the previous
// export untouched. Fixed names, in the `v2/` folder: no history accumulates in the bucket.
import { createHash } from "node:crypto";
import { pipeline, Readable, Transform } from "node:stream";
import { createGzip } from "node:zlib";
import { ExportRefusedError } from "../../export/consultation-export.generator";
import type { ExportFileEntry, ExportStore } from "../../export/export-store";
import {
  ConsultationV2Service,
  EXPORT_PROFILES,
  ExportProfile,
  ReadModelRepublishedException,
} from "../consultation-v2.service";
import type { PublicationRefV2Dto } from "../dto/projet-v2.dto";
import {
  EXPORT_V2_FOLDER,
  EXPORT_V2_MANIFEST,
  exportV2File,
  exportV2Temporary,
  ExportManifestV2,
} from "./export-v2-store";

const PAGE_SIZE = 1000;

// Below this share of the previous export, a profile is suspected truncated (failed ETL run).
const MIN_RATIO_TO_PREVIOUS = 0.5;

export class ConsultationV2ExportGenerator {
  constructor(
    private readonly consultation: ConsultationV2Service,
    private readonly store: ExportStore,
  ) {}

  /** `force` publishes an export much smaller than the previous one (never an empty one). */
  async generate({ now = new Date(), force = false }: { now?: Date; force?: boolean } = {}): Promise<ExportManifestV2> {
    // only the uploads of exports/v2/: the v1 export, a folder up, may be running
    const aborted = await this.store.abortIncompleteUploads(EXPORT_V2_FOLDER);
    if (aborted > 0) console.log(`Aborted ${aborted} incomplete upload(s) of a previous run`);
    const previous = await this.store.getJson<ExportManifestV2>(EXPORT_V2_MANIFEST);

    const temporaires = EXPORT_PROFILES.map(exportV2Temporary);
    try {
      const profils = {} as Record<ExportProfile, ExportFileEntry>;
      const problems: string[] = [];
      // every page of every file must come from the same publication of the read-model
      const lue: { publication: PublicationRefV2Dto | null } = { publication: null };
      for (const [i, profil] of EXPORT_PROFILES.entries()) {
        const start = Date.now();
        const entry = await this.write(profil, temporaires[i], lue);
        profils[profil] = entry;
        console.log(`${profil}: ${entry.nbProjets} projets, ${entry.octets} octets in ${Date.now() - start}ms`);

        const before = previous?.profils[profil]?.nbProjets ?? 0;
        if (entry.nbProjets === 0) problems.push(`${profil}: aucun projet`);
        else if (!force && entry.nbProjets < before * MIN_RATIO_TO_PREVIOUS) {
          problems.push(
            `${profil}: ${entry.nbProjets} projets < ${before * MIN_RATIO_TO_PREVIOUS} (moitié du précédent : ${before})`,
          );
        }
      }
      if (problems.length > 0) throw new ExportRefusedError(problems);

      for (const [i, profil] of EXPORT_PROFILES.entries()) {
        await this.store.copy(temporaires[i], exportV2File(profil));
      }
      const manifest: ExportManifestV2 = {
        generatedAt: now.toISOString(),
        publication: lue.publication!,
        profils,
      };
      await this.store.putJson(EXPORT_V2_MANIFEST, manifest);
      return manifest;
    } finally {
      for (const name of temporaires) await this.store.delete(name);
    }
  }

  private async write(
    profil: ExportProfile,
    name: string,
    lue: { publication: PublicationRefV2Dto | null },
  ): Promise<ExportFileEntry> {
    let nbProjets = 0;
    let octets = 0;
    const hash = createHash("sha256");
    const meter = new Transform({
      transform(chunk: Buffer, _encoding, callback) {
        octets += chunk.length;
        hash.update(chunk);
        callback(null, chunk);
      },
    });

    const consultation = this.consultation;
    async function* lines() {
      let cursor: string | undefined;
      do {
        const page = await consultation.projetsExport(profil, { limit: PAGE_SIZE, cursor }).catch((error: unknown) => {
          // a read-model republished twice during one page is a refusal (the previous export stays), not a failure
          if (error instanceof ReadModelRepublishedException) throw new ExportRefusedError([error.message]);
          throw error;
        });
        lue.publication ??= page.publication;
        if (
          page.publication.publieLe !== lue.publication.publieLe ||
          page.publication.empreinte !== lue.publication.empreinte
        ) {
          throw new ExportRefusedError([
            `read-model republié pendant l'export (${lue.publication.publieLe} puis ${page.publication.publieLe})`,
          ]);
        }
        for (const projet of page.data) {
          nbProjets++;
          yield `${JSON.stringify(projet)}\n`;
        }
        cursor = page.nextCursor ?? undefined;
      } while (cursor);
    }

    // pipeline destroys every stream on error, so a failed read also fails the upload
    const body = pipeline(Readable.from(lines()), createGzip(), meter, () => undefined);
    await this.store.upload(name, body, "application/gzip");
    return { fichier: exportV2File(profil), nbProjets, octets, sha256: hash.digest("hex") };
  }
}
