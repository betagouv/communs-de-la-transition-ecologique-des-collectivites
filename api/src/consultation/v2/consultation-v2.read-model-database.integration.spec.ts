import { TestingModule } from "@nestjs/testing";
import { ConfigService } from "@nestjs/config";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { teardownTestModule, testModule } from "@test/helpers/test-module";
import { TestDatabaseService } from "@test/helpers/test-database.service";
import { refDepartements, refRegions } from "@database/schema";
import { ConsultationV2Connection } from "./consultation-v2.connection";
import { ConsultationV2Service } from "./consultation-v2.service";
import { READ_MODEL_DDL } from "./read-model-v2.fixture";

// The ETL writes the read-model in its own database: here a second database of the same container.
// The `read_model` schema exists there only; the API database has the referential and the services.
const EXTERNE = "read_model_externe";
const PARIS = "00000000-0000-5000-8000-000000000001";

describe("ConsultationV2Service with READ_MODEL_DATABASE_URL (integration)", () => {
  let module: TestingModule;
  let testDbService: TestDatabaseService;
  let externe: Pool;
  let connection: ConsultationV2Connection;
  let service: ConsultationV2Service;

  const urlExterne = () => {
    const url = new URL(process.env.DATABASE_URL!);
    url.pathname = `/${EXTERNE}`;
    return url.toString();
  };

  beforeAll(async () => {
    ({ module, testDbService } = await testModule());
    const db = testDbService.database;
    await db.execute(sql`DROP SCHEMA IF EXISTS read_model CASCADE`);
    await db.execute(sql.raw(`DROP DATABASE IF EXISTS ${EXTERNE}`));
    await db.execute(sql.raw(`CREATE DATABASE ${EXTERNE}`));

    externe = new Pool({ connectionString: urlExterne() });
    for (const ddl of READ_MODEL_DDL) await drizzle(externe).execute(ddl);
    await externe.query(
      `INSERT INTO read_model.projets_operationnels (id, nom, ouverture, implantation) VALUES ($1, 'Projet de Paris', 'ouvert', ARRAY['COM-75056'])`,
      [PARIS],
    );
    await externe.query(
      `INSERT INTO read_model._publication VALUES ('2026-12-08T02:30:00Z', 'v1', 'ext', '{}', '{}', '{}')`,
    );

    // the referential lives in the API database only
    await db.insert(refRegions).values({ code: "11", nom: "Île-de-France" });
    await db.insert(refDepartements).values({ code: "75", nom: "Paris", codeRegion: "11" });

    connection = new ConsultationV2Connection(
      {
        get: (key: string) => ({ CONSULTATION_V2_ENABLED: "true", READ_MODEL_DATABASE_URL: urlExterne() })[key],
      } as unknown as ConfigService,
      testDbService,
    );
    service = new ConsultationV2Service(connection);
  });

  afterAll(async () => {
    await connection.onModuleDestroy();
    await externe.end();
    const db = testDbService.database;
    await db.delete(refDepartements);
    await db.delete(refRegions);
    await db.execute(sql.raw(`DROP DATABASE IF EXISTS ${EXTERNE}`));
    await teardownTestModule(testDbService, module);
  }, 30000);

  it("reads projects and the publication in the other database", async () => {
    const page = await service.projets({ limit: 10 }, "Recoco");
    expect(page.data.map((p) => p.nom)).toEqual(["Projet de Paris"]);
    expect(page.publication.empreinte).toBe("ext");
    await expect(service.publication("Recoco")).resolves.toMatchObject({ empreinte: "ext" });
  });

  it("filters by region with the referential of the API database, absent from the read-model's", async () => {
    await expect(externe.query("SELECT to_regclass('api_referentiel.departements') AS r")).resolves.toMatchObject({
      rows: [{ r: null }],
    });
    const page = await service.projets({ limit: 10, region: "11" }, "Recoco");
    expect(page.data.map((p) => p.id)).toEqual([PARIS]);
    expect((await service.projets({ limit: 10, region: "84" }, "Recoco")).data).toEqual([]);
  });

  it("reads through a read-only pool", async () => {
    await expect(connection.readModel.execute(sql`DELETE FROM read_model.projets_operationnels`)).rejects.toThrow(
      /read-only transaction/,
    );
    expect((await service.projets({ limit: 10 }, "Recoco")).data).toHaveLength(1);
  });

  it("is a 503 when the tables exist but porteur_siren (ETL PR #2) does not", async () => {
    await externe.query("ALTER TABLE read_model.projets_operationnels DROP COLUMN porteur_siren");
    try {
      const fresh = new ConsultationV2Service(connection);
      await expect(fresh.projets({ limit: 10 }, "Recoco")).rejects.toThrow("Read-model indisponible");
      await expect(fresh.publication("Recoco")).rejects.toThrow("Read-model indisponible");
    } finally {
      await externe.query("ALTER TABLE read_model.projets_operationnels ADD COLUMN porteur_siren text");
    }
  });

  it("turns a column that disappears after a first success into a 503, then recovers", async () => {
    await expect(service.projets({ limit: 10 }, "Recoco")).resolves.toBeDefined(); // caches the availability
    await externe.query("ALTER TABLE read_model.projets_operationnels DROP COLUMN porteur_siren");
    try {
      await expect(service.projets({ limit: 10, porteurSiren: "217500016" }, "Recoco")).rejects.toThrow(
        "Read-model indisponible",
      );
      // the availability is rechecked, not trusted
      await expect(service.projets({ limit: 10 }, "Recoco")).rejects.toThrow("Read-model indisponible");
    } finally {
      await externe.query("ALTER TABLE read_model.projets_operationnels ADD COLUMN porteur_siren text");
    }
    await expect(service.projets({ limit: 10 }, "Recoco")).resolves.toBeDefined();
  });

  it("is a 503 where the other database has no read-model", async () => {
    await externe.query("DROP SCHEMA read_model CASCADE");
    const fresh = new ConsultationV2Service(connection);
    await expect(fresh.projets({ limit: 10 }, "Recoco")).rejects.toThrow("Read-model indisponible");
  });
});
