import type { ExportFileEntry } from "../../export/export-store";
import type { ExportProfile } from "../consultation-v2.service";
import type { PublicationRefV2Dto } from "../dto/projet-v2.dto";

// The v2 files live in their own folder of the export bucket, next to the v1 files
// (`exports/projets-*.ndjson.gz`, `exports/manifest.json`) which they never touch.
export const EXPORT_V2_FOLDER = "v2";
export const EXPORT_V2_MANIFEST = "v2/manifest.json";
export const exportV2File = (profil: ExportProfile) => `v2/projets-${profil}.ndjson.gz`;
export const exportV2Temporary = (profil: ExportProfile) => `v2/tmp-projets-${profil}.ndjson.gz`;

export interface ExportManifestV2 {
  generatedAt: string;
  /** The publication of the read-model every file was read from. */
  publication: PublicationRefV2Dto;
  profils: Record<ExportProfile, ExportFileEntry>;
}
