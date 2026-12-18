import { E2E_BASE_URL } from "@test/helpers/e2e-port";
import { registreLiensProjetsPlans } from "@database/registre-schema";

describe("MEC décisions lien projet-plan (e2e)", () => {
  const url = `${E2E_BASE_URL}/mec/decisions/lienProjetPlan`;
  const headers = {
    Authorization: `Bearer ${process.env.MEC_API_KEY}`,
    "Content-Type": "application/json",
  };

  const post = (body: unknown, requestHeaders: Record<string, string> = headers) =>
    fetch(url, { method: "POST", headers: requestHeaders, body: JSON.stringify(body) });

  const liens = () => global.testDbService.database.select().from(registreLiensProjetsPlans);

  beforeEach(async () => {
    await global.testDbService.cleanDatabase();
  });

  it("records a confirmed link between the MEC projet and the TeT plan", async () => {
    const response = await post({ projetId: "mec-projet-1", planTetExternalId: "tet-plan-1" });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      projetId: "mec-projet-1",
      planTetExternalId: "tet-plan-1",
      statut: "Confirmé",
      recuLe: expect.any(String),
      modifieLe: expect.any(String),
    });

    const rows = await liens();
    expect(rows).toEqual([
      {
        projetSource: "communs-crte",
        projetIdentifiantExterne: "mec-projet-1",
        planSource: "tet",
        planIdentifiantExterne: "tet-plan-1",
        statut: "Proposé",
        recuLe: expect.any(Date),
        modifieLe: expect.any(Date),
        supprimeLe: null,
      },
    ]);
    expect(rows[0].modifieLe).toEqual(rows[0].recuLe);
  });

  it("keeps a single row for the same projet and plan, and only updates modifie_le", async () => {
    await post({ projetId: "mec-projet-1", planTetExternalId: "tet-plan-1" });
    const [first] = await liens();

    const response = await post({ projetId: "mec-projet-1", planTetExternalId: "tet-plan-1" });

    expect(response.status).toBe(201);
    const rows = await liens();
    expect(rows).toHaveLength(1);
    expect(rows[0].recuLe).toEqual(first.recuLe);
    expect(rows[0].modifieLe.getTime()).toBeGreaterThan(first.modifieLe.getTime());
  });

  it("restores a link that had been soft deleted", async () => {
    const now = new Date();
    await global.testDbService.database.insert(registreLiensProjetsPlans).values({
      projetSource: "communs-crte",
      projetIdentifiantExterne: "mec-projet-1",
      planSource: "tet",
      planIdentifiantExterne: "tet-plan-1",
      statut: "Supprimé",
      recuLe: now,
      modifieLe: now,
      supprimeLe: now,
    });

    await post({ projetId: "mec-projet-1", planTetExternalId: "tet-plan-1" });

    const [row] = await liens();
    expect(row.statut).toBe("Confirmé");
    expect(row.supprimeLe).toBeNull();
  });

  it("records one row per plan for the same projet", async () => {
    await post({ projetId: "mec-projet-1", planTetExternalId: "tet-plan-1" });
    await post({ projetId: "mec-projet-1", planTetExternalId: "tet-plan-2" });

    expect(await liens()).toHaveLength(2);
  });

  it.each([
    ["projetId is missing", { planTetExternalId: "tet-plan-1" }],
    ["planTetExternalId is missing", { projetId: "mec-projet-1" }],
    ["projetId is empty", { projetId: "", planTetExternalId: "tet-plan-1" }],
    ["planTetExternalId is not a string", { projetId: "mec-projet-1", planTetExternalId: 42 }],
  ])("returns 400 when %s", async (_, body) => {
    const response = await post(body);

    expect(response.status).toBe(400);
    expect(await liens()).toHaveLength(0);
  });

  it("returns 401 without authentication", async () => {
    const response = await post(
      { projetId: "mec-projet-1", planTetExternalId: "tet-plan-1" },
      { "Content-Type": "application/json" },
    );

    expect(response.status).toBe(401);
    expect(await liens()).toHaveLength(0);
  });
});
