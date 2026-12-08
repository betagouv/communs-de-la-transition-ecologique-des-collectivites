import { Inject, Injectable, ServiceUnavailableException } from "@nestjs/common";
import { EXPORT_STORE, ExportStore } from "../../export/export-store";
import { ConsultationV2Service } from "../consultation-v2.service";
import { ExportFichierV2Response } from "./consultation-v2-export.dto";
import { EXPORT_V2_MANIFEST, ExportManifestV2 } from "./export-v2-store";

export const EXPORT_V2_URL_TTL_SECONDS = 15 * 60;

@Injectable()
export class ConsultationV2ExportService {
  constructor(
    private readonly consultation: ConsultationV2Service,
    @Inject(EXPORT_STORE) private readonly store: ExportStore | null,
  ) {}

  /** The export file of the caller's profile, with a presigned download link. */
  async fichier(serviceType: string): Promise<ExportFichierV2Response> {
    if (!this.store) throw new ServiceUnavailableException("Export indisponible dans cet environnement");
    const [profil, manifest] = await Promise.all([
      this.consultation.profilExport(serviceType),
      this.store.getJson<ExportManifestV2>(EXPORT_V2_MANIFEST),
    ]);
    const entry = manifest?.profils[profil];
    if (!manifest || !entry) throw new ServiceUnavailableException("Export pas encore généré");

    return {
      profil,
      generatedAt: manifest.generatedAt,
      publication: manifest.publication,
      nbProjets: entry.nbProjets,
      octets: entry.octets,
      sha256: entry.sha256,
      url: await this.store.presignedGetUrl(entry.fichier, EXPORT_V2_URL_TTL_SECONDS),
      urlExpireDans: EXPORT_V2_URL_TTL_SECONDS,
    };
  }
}
