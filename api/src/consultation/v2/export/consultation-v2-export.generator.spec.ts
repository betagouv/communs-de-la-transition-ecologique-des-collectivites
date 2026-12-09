import { createHash } from "node:crypto";
import { Readable } from "node:stream";
import { gunzipSync } from "node:zlib";
import { ExportRefusedError } from "../../export/consultation-export.generator";
import type { ExportStore } from "../../export/export-store";
import {
  ConsultationV2Service,
  ExportProfile,
  ProjetsV2Params,
  ReadModelRepublishedException,
} from "../consultation-v2.service";
import type { ProjetV2Dto, PublicationRefV2Dto } from "../dto/projet-v2.dto";
import { ConsultationV2ExportGenerator } from "./consultation-v2-export.generator";
import { EXPORT_V2_MANIFEST, ExportManifestV2 } from "./export-v2-store";

class MemoryStore implements ExportStore {
  objects = new Map<string, Buffer>();
  aborted = jest.fn();
  folders: (string | undefined)[] = [];

  async upload(name: string, body: Readable): Promise<void> {
    const chunks: Buffer[] = [];
    for await (const chunk of body) chunks.push(chunk as Buffer);
    this.objects.set(name, Buffer.concat(chunks));
  }
  copy(from: string, to: string): Promise<void> {
    this.objects.set(to, this.objects.get(from)!);
    return Promise.resolve();
  }
  delete(name: string): Promise<void> {
    this.objects.delete(name);
    return Promise.resolve();
  }
  putJson(name: string, value: unknown): Promise<void> {
    this.objects.set(name, Buffer.from(JSON.stringify(value)));
    return Promise.resolve();
  }
  getJson<T>(name: string): Promise<T | null> {
    const object = this.objects.get(name);
    return Promise.resolve(object ? (JSON.parse(object.toString()) as T) : null);
  }
  abortIncompleteUploads(folder?: string): Promise<number> {
    this.aborted();
    this.folders.push(folder);
    return Promise.resolve(0);
  }
  presignedGetUrl(): Promise<string> {
    return Promise.resolve("");
  }
}

const PUBLICATION: PublicationRefV2Dto = { publieLe: "2026-12-08T02:30:00.000Z", empreinte: "abc" };

const projet = (nom: string) => ({ id: nom, nom, financements: [{ id: `${nom}-f` }] }) as unknown as ProjetV2Dto;

// A read-model of `counts[profil]` projects, served by pages of `limit` through a numeric cursor.
// `publications` gives the publication each successive page was read from.
const fakeConsultation = (counts: Record<ExportProfile, number>, publications: PublicationRefV2Dto[] = []) => {
  let appels = 0;
  return {
    projetsExport: jest.fn((profil: ExportProfile, { limit, cursor }: ProjetsV2Params) => {
      const start = Number(cursor ?? 0);
      const end = Math.min(start + limit, counts[profil]);
      return Promise.resolve({
        data: Array.from({ length: end - start }, (_, i) => projet(`${profil} ${start + i}`)),
        limit,
        nextCursor: end < counts[profil] ? String(end) : null,
        publication: publications[appels++] ?? PUBLICATION,
      });
    }),
  } as unknown as ConsultationV2Service;
};

const FICHIER = (profil: ExportProfile) => `v2/projets-${profil}.ndjson.gz`;
const lines = (store: MemoryStore, name: string) =>
  gunzipSync(store.objects.get(name)!)
    .toString()
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as ProjetV2Dto);

describe("ConsultationV2ExportGenerator", () => {
  let store: MemoryStore;
  const now = new Date("2026-12-08T04:00:00Z");

  beforeEach(() => {
    store = new MemoryStore();
  });

  it("writes one gzipped NDJSON file per profile, a project and its nested resources per line", async () => {
    const generator = new ConsultationV2ExportGenerator(fakeConsultation({ interne_etat: 2500, opendata: 3 }), store);

    const manifest = await generator.generate({ now });

    const interne = lines(store, FICHIER("interne_etat"));
    expect(interne).toHaveLength(2500);
    expect(interne[0]).toMatchObject({ nom: "interne_etat 0", financements: [{ id: "interne_etat 0-f" }] });
    expect(interne[2499].nom).toBe("interne_etat 2499");
    expect(lines(store, FICHIER("opendata")).map((p) => p.nom)).toEqual(["opendata 0", "opendata 1", "opendata 2"]);

    const fichier = store.objects.get(FICHIER("opendata"))!;
    expect(manifest).toEqual({
      generatedAt: "2026-12-08T04:00:00.000Z",
      publication: PUBLICATION,
      profils: {
        interne_etat: expect.objectContaining({
          fichier: FICHIER("interne_etat"),
          nbProjets: 2500,
        }) as ExportManifestV2["profils"]["interne_etat"],
        opendata: {
          fichier: FICHIER("opendata"),
          nbProjets: 3,
          octets: fichier.length,
          sha256: createHash("sha256").update(fichier).digest("hex"),
        },
      },
    } satisfies ExportManifestV2);
    expect(await store.getJson(EXPORT_V2_MANIFEST)).toEqual(manifest);
  });

  it("stays in its own folder, apart from the v1 files, and leaves no temporary object behind", async () => {
    await new ConsultationV2ExportGenerator(fakeConsultation({ interne_etat: 1, opendata: 1 }), store).generate({
      now,
    });
    expect([...store.objects.keys()].sort()).toEqual([
      "v2/manifest.json",
      "v2/projets-interne_etat.ndjson.gz",
      "v2/projets-opendata.ndjson.gz",
    ]);
  });

  it("aborts the incomplete uploads of its own folder only, at the start of each run", async () => {
    await new ConsultationV2ExportGenerator(fakeConsultation({ interne_etat: 1, opendata: 1 }), store).generate({
      now,
    });
    expect(store.folders).toEqual(["v2"]);
  });

  it("keeps the previous export when a profile is empty or lost more than half its projects", async () => {
    await new ConsultationV2ExportGenerator(fakeConsultation({ interne_etat: 100, opendata: 50 }), store).generate({
      now,
    });
    const before = new Map(store.objects);

    for (const counts of [
      { interne_etat: 100, opendata: 0 },
      { interne_etat: 49, opendata: 50 },
    ]) {
      await expect(
        new ConsultationV2ExportGenerator(fakeConsultation(counts), store).generate({ now }),
      ).rejects.toBeInstanceOf(ExportRefusedError);
      expect(store.objects).toEqual(before);
    }
  });

  it("publishes a smaller export when forced, never an empty one", async () => {
    await new ConsultationV2ExportGenerator(fakeConsultation({ interne_etat: 100, opendata: 50 }), store).generate({
      now,
    });
    const manifest = await new ConsultationV2ExportGenerator(
      fakeConsultation({ interne_etat: 10, opendata: 5 }),
      store,
    ).generate({ now, force: true });
    expect(manifest.profils.interne_etat.nbProjets).toBe(10);

    await expect(
      new ConsultationV2ExportGenerator(fakeConsultation({ interne_etat: 0, opendata: 5 }), store).generate({
        now,
        force: true,
      }),
    ).rejects.toThrow("interne_etat: aucun projet");
  });

  it("reports a read-model republished twice during one page as a refusal, not a failure", async () => {
    const consultation = {
      projetsExport: jest.fn(() => Promise.reject(new ReadModelRepublishedException())),
    } as unknown as ConsultationV2Service;
    await expect(new ConsultationV2ExportGenerator(consultation, store).generate({ now })).rejects.toBeInstanceOf(
      ExportRefusedError,
    );
    expect([...store.objects.keys()]).toEqual([]);
  });

  it("refuses an export whose pages come from two publications, the previous export being kept", async () => {
    await new ConsultationV2ExportGenerator(fakeConsultation({ interne_etat: 2500, opendata: 3 }), store).generate({
      now,
    });
    const before = new Map(store.objects);
    // the ETL republishes while the second page of interne_etat is read
    const republie = { publieLe: "2026-12-08T04:01:00.000Z", empreinte: "def" };
    const consultation = fakeConsultation({ interne_etat: 2500, opendata: 3 }, [PUBLICATION, republie]);

    await expect(new ConsultationV2ExportGenerator(consultation, store).generate({ now })).rejects.toThrow(
      /republié pendant l'export/,
    );
    expect(store.objects).toEqual(before);
  });
});
