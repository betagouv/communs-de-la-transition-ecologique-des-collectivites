import { E2E_BASE_URL } from "@test/helpers/e2e-port";

describe("Registre (e2e)", () => {
  describe("POST /api/v1/registre/projets_operationnels/immatriculer", () => {
    // Placeholder: the endpoint only answers 201 with an empty object until the real behaviour lands.
    it("returns 201 with an empty body", async () => {
      const response = await fetch(`${E2E_BASE_URL}/api/v1/registre/projets_operationnels/immatriculer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({});
    });
  });
});
