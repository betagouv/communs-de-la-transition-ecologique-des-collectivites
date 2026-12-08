import { Request } from "express";
import { ApiKeyGuard } from "@/auth/api-key-guard";
import { ConsultationV2ExportController } from "./consultation-v2-export.controller";
import { ConsultationV2ExportService } from "./consultation-v2-export.service";

describe("ConsultationV2ExportController", () => {
  const REQ = { serviceType: "Turgot" } as Request;
  const fichier = {
    profil: "interne_etat",
    generatedAt: "2026-12-08T04:12:00.000Z",
    publication: { publieLe: "2026-12-08T02:30:00.000Z", empreinte: "abc" },
    nbProjets: 900,
    octets: 1000,
    sha256: "a",
    url: "https://cellar.test/v2/projets-interne_etat.ndjson.gz?sig",
    urlExpireDans: 900,
  };
  let service: { fichier: jest.Mock };
  let controller: ConsultationV2ExportController;

  beforeEach(() => {
    service = { fichier: jest.fn().mockResolvedValue(fichier) };
    controller = new ConsultationV2ExportController(service as unknown as ConsultationV2ExportService);
  });

  it("is guarded by the API key, with no public route", () => {
    expect(Reflect.getMetadata("__guards__", ConsultationV2ExportController)).toEqual([ApiKeyGuard]);
    for (const name of ["telecharger", "description"] as const) {
      expect(Reflect.getMetadata("isPublic", ConsultationV2ExportController.prototype[name])).toBeUndefined();
    }
  });

  it("serves its routes under consultation/v2/export", () => {
    const path = (name: "telecharger" | "description") =>
      Reflect.getMetadata("path", ConsultationV2ExportController.prototype[name]) as string;
    expect([path("telecharger"), path("description")]).toEqual([
      "consultation/v2/export",
      "consultation/v2/export/description",
    ]);
  });

  it("redirects to the caller's file", async () => {
    await expect(controller.telecharger(REQ)).resolves.toEqual({ url: fichier.url, statusCode: 302 });
    expect(service.fichier).toHaveBeenCalledWith("Turgot");
  });

  it("describes the caller's file", async () => {
    await expect(controller.description(REQ)).resolves.toEqual(fichier);
  });
});
