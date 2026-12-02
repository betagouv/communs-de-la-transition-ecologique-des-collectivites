import { E2E_BASE_URL } from "@test/helpers/e2e-port";
import { hashApiKey } from "@/auth/api-keys.service";
import { registreApiClients } from "@database/registre-schema";
import { checkSymbol } from "@/registre/projets-operationnels.service";

describe("Registre (e2e)", () => {
  describe("POST /api/v1/registre/projets_operationnels/immatriculer", () => {
    const url = `${E2E_BASE_URL}/api/v1/registre/projets_operationnels/immatriculer`;

    beforeEach(async () => {
      await global.testDbService.cleanDatabase();
    });

    it("works for the full lifecycle of a project", async () => {
      const now = new Date();
      await global.testDbService.database.insert(registreApiClients).values({
        nom: "Mon Espace Collectivités",
        apiKeyHash: hashApiKey(process.env.MEC_API_KEY!),
        createdAt: now,
        updatedAt: now,
      });

      const headers = {
        Authorization: `Bearer ${process.env.MEC_API_KEY}`,
        "Content-Type": "application/json",
      };
      const projectAttributes = {
        nom: "Rénovation de l'école",
        description: "Isolation des combles",
        budgetPrevisionnelHT: 250000,
      };

      const response = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(projectAttributes),
      });

      expect(response.status).toBe(201);
      const body = (await response.json()) as { numero: string };
      expect(body).toEqual({ numero: expect.stringMatching(/^[0-9A-HJKMNP-TV-Z]{10}$/) });
      expect(body.numero[9]).toBe(checkSymbol(body.numero.slice(0, 9)));

      // Not implemented yet: reading the projet back returns the values sent at immatriculation.
      const numero = body.numero;
      const getResponse = await fetch(`${E2E_BASE_URL}/api/v1/registre/projets_operationnels/${numero}`, {
        method: "GET",
        headers,
      });

      expect(await getResponse.json()).toEqual(projectAttributes);
    });

    it("returns 401 without authentication", async () => {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(401);
    });
  });
});
