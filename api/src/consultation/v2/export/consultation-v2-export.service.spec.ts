import { ServiceUnavailableException } from "@nestjs/common";
import type { ExportStore } from "../../export/export-store";
import type { ConsultationV2Service } from "../consultation-v2.service";
import { ConsultationV2ExportService, EXPORT_V2_URL_TTL_SECONDS } from "./consultation-v2-export.service";
import type { ExportManifestV2 } from "./export-v2-store";

const manifest: ExportManifestV2 = {
  generatedAt: "2026-12-08T04:12:00.000Z",
  publication: { publieLe: "2026-12-08T02:30:00.000Z", empreinte: "abc" },
  profils: {
    interne_etat: { fichier: "v2/projets-interne_etat.ndjson.gz", nbProjets: 900, octets: 1000, sha256: "a" },
    opendata: { fichier: "v2/projets-opendata.ndjson.gz", nbProjets: 700, octets: 800, sha256: "b" },
  },
};

describe("ConsultationV2ExportService", () => {
  let store: jest.Mocked<Pick<ExportStore, "getJson" | "presignedGetUrl">>;
  let consultation: { profilExport: jest.Mock };
  let service: ConsultationV2ExportService;

  beforeEach(() => {
    store = {
      getJson: jest.fn().mockResolvedValue(manifest),
      presignedGetUrl: jest.fn((name: string, ttl: number) =>
        Promise.resolve(`https://cellar.test/${name}?sig&ttl=${ttl}`),
      ),
    };
    consultation = { profilExport: jest.fn().mockResolvedValue("opendata") };
    service = new ConsultationV2ExportService(
      consultation as unknown as ConsultationV2Service,
      store as unknown as ExportStore,
    );
  });

  it("describes the caller's file with a short-lived link and the publication it was read from", async () => {
    consultation.profilExport.mockResolvedValue("interne_etat");

    await expect(service.fichier("Turgot")).resolves.toEqual({
      profil: "interne_etat",
      generatedAt: "2026-12-08T04:12:00.000Z",
      publication: manifest.publication,
      nbProjets: 900,
      octets: 1000,
      sha256: "a",
      url: "https://cellar.test/v2/projets-interne_etat.ndjson.gz?sig&ttl=900",
      urlExpireDans: EXPORT_V2_URL_TTL_SECONDS,
    });
    expect(store.getJson).toHaveBeenCalledWith("v2/manifest.json");
  });

  it("serves the open data file to a caller without the internal scope", async () => {
    await expect(service.fichier("Recoco")).resolves.toMatchObject({
      profil: "opendata",
      url: "https://cellar.test/v2/projets-opendata.ndjson.gz?sig&ttl=900",
    });
  });

  it("answers 503 before the first generation, and without storage", async () => {
    store.getJson.mockResolvedValue(null);
    await expect(service.fichier("Turgot")).rejects.toBeInstanceOf(ServiceUnavailableException);

    const sansStockage = new ConsultationV2ExportService(consultation as unknown as ConsultationV2Service, null);
    await expect(sansStockage.fichier("Turgot")).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
