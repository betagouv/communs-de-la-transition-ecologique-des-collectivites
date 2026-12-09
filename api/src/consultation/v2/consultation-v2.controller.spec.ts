import { BadRequestException } from "@nestjs/common";
import { Request } from "express";
import { ApiKeyGuard } from "@/auth/api-key-guard";
import { ConsultationV2Controller } from "./consultation-v2.controller";
import { ConsultationV2Service } from "./consultation-v2.service";

describe("ConsultationV2Controller", () => {
  const REQ = { serviceType: "Turgot" } as Request;
  let controller: ConsultationV2Controller;
  let service: { projets: jest.Mock; projet: jest.Mock; publication: jest.Mock };

  const firstArg = (): Record<string, unknown> =>
    (service.projets.mock.calls as unknown[][])[0][0] as Record<string, unknown>;

  beforeEach(() => {
    service = {
      projets: jest.fn().mockResolvedValue({ data: [], limit: 200, nextCursor: null }),
      projet: jest.fn().mockResolvedValue({ id: "x" }),
      publication: jest.fn().mockResolvedValue({ empreinte: "e" }),
    };
    controller = new ConsultationV2Controller(service as unknown as ConsultationV2Service);
  });

  it("is guarded by the API key, with no public route", () => {
    expect(Reflect.getMetadata("__guards__", ConsultationV2Controller)).toEqual([ApiKeyGuard]);
    const handlers = Object.getOwnPropertyNames(ConsultationV2Controller.prototype).filter((n) => n !== "constructor");
    expect(handlers).toHaveLength(3);
    for (const name of handlers) {
      const handler = (ConsultationV2Controller.prototype as unknown as Record<string, object>)[name];
      expect(Reflect.getMetadata("isPublic", handler)).toBeUndefined();
    }
  });

  it("serves its routes under consultation/v2", () => {
    const path = (name: keyof ConsultationV2Controller) =>
      Reflect.getMetadata("path", ConsultationV2Controller.prototype[name]) as string;
    expect([path("projets"), path("projet"), path("publication")]).toEqual([
      "consultation/v2/projets",
      "consultation/v2/projets/:id",
      "consultation/v2/publication",
    ]);
  });

  describe("projets", () => {
    it("defaults to pages of 200, capped at 1000 and floored at 1, as the v1 bulk read", async () => {
      await controller.projets({}, REQ);
      expect(firstArg().limit).toBe(200);

      service.projets.mockClear();
      await controller.projets({ limit: "5000" }, REQ);
      expect(firstArg().limit).toBe(1000);

      service.projets.mockClear();
      await controller.projets({ limit: "0" }, REQ);
      expect(firstArg().limit).toBe(1);
    });

    it("passes the filters and the cursor through, ignoring blanks, with the caller's service", async () => {
      await controller.projets(
        {
          departement: "978",
          region: " ",
          porteurSiren: "217500016",
          collectiviteResponsableSiren: "213300635",
          provenance: "dgcl",
          financeur: "État (DGCL)",
          annee: "2024",
          typeActeur: "Commune",
          natureObjet: "Projet",
          cursor: "abc",
        },
        REQ,
      );
      expect(service.projets).toHaveBeenCalledWith(
        {
          departement: "978",
          region: undefined,
          porteurSiren: "217500016",
          collectiviteResponsableSiren: "213300635",
          provenance: "dgcl",
          financeur: "État (DGCL)",
          annee: 2024,
          typeActeur: "Commune",
          natureObjet: "Projet",
          cursor: "abc",
          limit: 200,
        },
        "Turgot",
      );
    });

    it.each([
      [{ departement: "97" }],
      [{ departement: "979" }],
      [{ departement: "75;--" }],
      [{ region: "abc" }],
      [{ porteurSiren: "123" }],
      [{ collectiviteResponsableSiren: "21750001600019" }],
      [{ annee: "24" }],
      [{ annee: "1800" }],
      [{ departement: "75", region: "11" }],
    ])("rejects %j with a 400, before touching the database", (query) => {
      expect(() => controller.projets(query, REQ)).toThrow(BadRequestException);
      expect(service.projets).not.toHaveBeenCalled();
    });

    it("uses the first value of a repeated parameter", async () => {
      await controller.projets({ provenance: ["dgcl", "fonds-vert"] }, REQ);
      expect(firstArg().provenance).toBe("dgcl");
    });
  });

  it("serves one project, and the publication, for the caller's service", async () => {
    await controller.projet("id-1", REQ);
    expect(service.projet).toHaveBeenCalledWith("id-1", "Turgot");
    await controller.publication(REQ);
    expect(service.publication).toHaveBeenCalledWith("Turgot");
  });
});
