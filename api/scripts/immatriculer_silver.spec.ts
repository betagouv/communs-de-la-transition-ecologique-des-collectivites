import { execFileSync, execSync } from "child_process";
import * as path from "path";
import { randomUUID } from "crypto";
import { PostgreSqlContainer, StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { Client } from "pg";
import { checkSymbol } from "@/registre/projets-operationnels.service";

// Runs the real script against a PostgreSQL container migrated with the real drizzle migrations,
// on synthetic silver projets and gold paires candidates.

const API_DIR = path.join(__dirname, "..");
const NUMERO_PATTERN = /^[0-9A-HJKMNP-TV-Z]{10}$/;

jest.setTimeout(180_000);

interface Projet {
  source: string;
  identifiantExterne: string;
}

describe("immatriculer_silver", () => {
  let container: StartedPostgreSqlContainer;
  let databaseUrl: string;
  let db: Client;
  // Projet ids used by gold.paires_candidates, whose CHECK constraint orders the paires by them.
  const projetIds = new Map<string, string>();

  const key = ({ source, identifiantExterne }: Projet) => `${source}/${identifiantExterne}`;

  const run = () =>
    execFileSync("pnpm", ["-s", "immatriculer_silver"], {
      cwd: API_DIR,
      env: { ...process.env, DATABASE_URL: databaseUrl },
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });

  const insertSilverProjets = async (...projets: Projet[]) => {
    const {
      rows: [silverRun],
    } = await db.query<{ run_id: string }>(
      "insert into silver._runs (source, status) values ('test', 'loaded') returning run_id",
    );
    for (const projet of projets) {
      const id = randomUUID();
      projetIds.set(key(projet), id);
      await db.query(
        "insert into silver.projets_operationnels (id, source, identifiant_externe, silver_run_id) values ($1, $2, $3, $4)",
        [id, projet.source, projet.identifiantExterne, silverRun.run_id],
      );
    }
  };

  const insertPaire = async (projet1: Projet, projet2: Projet, score = 1) => {
    // The CHECK constraint requires (source_a, projet_id_a) < (source_b, projet_id_b).
    const [a, b] = [projet1, projet2].sort((x, y) =>
      x.source === y.source
        ? projetIds.get(key(x))!.localeCompare(projetIds.get(key(y))!)
        : x.source < y.source
          ? -1
          : 1,
    );
    await db.query(
      `insert into gold._runs (status)
       select 'loaded' where not exists (select 1 from gold._runs)`,
    );
    await db.query(
      `insert into gold.paires_candidates
         (gold_run_id, source_a, projet_id_a, identifiant_externe_a, source_b, projet_id_b, identifiant_externe_b,
          relation, niveau, score, raisons, methode)
       values ((select max(run_id) from gold._runs), $1, $2, $3, $4, $5, $6, 'meme_projet', 'forte', $7, '{}', 'test')`,
      [
        a.source,
        projetIds.get(key(a)),
        a.identifiantExterne,
        b.source,
        projetIds.get(key(b)),
        b.identifiantExterne,
        score,
      ],
    );
  };

  // Existing immatriculation, created `ageInDays` days ago, linked to the given projets.
  const insertImmatriculation = async (numero: string, ageInDays: number, ...projets: Projet[]) => {
    await db.query(
      `insert into registre.immatriculations (id, numero, identifiant_externe, source, created_at)
       values ($1, $2, $3, $4, now() - make_interval(days => $5))`,
      [randomUUID(), numero, projets[0].identifiantExterne, projets[0].source, ageInDays],
    );
    for (const projet of projets) {
      await db.query("insert into registre.immatriculation_to_silver_projets_operationnels values ($1, $2, $3)", [
        numero,
        projet.identifiantExterne,
        projet.source,
      ]);
    }
  };

  const numeroOf = async ({ source, identifiantExterne }: Projet) => {
    const { rows } = await db.query<{ numero: string }>(
      `select immatriculation_numero as numero from registre.immatriculation_to_silver_projets_operationnels
       where silver_projets_operationnels_source = $1 and silver_projets_operationnels_identifiant_externe = $2`,
      [source, identifiantExterne],
    );
    return rows.map(({ numero }) => numero);
  };

  const count = async (table: string) => {
    const { rows } = await db.query<{ count: string }>(`select count(*) from ${table}`);
    return Number(rows[0].count);
  };

  beforeAll(async () => {
    container = await new PostgreSqlContainer("postgres:16-alpine").start();
    databaseUrl = container.getConnectionUri();
    execSync("pnpm db:migrate:drizzle", {
      cwd: API_DIR,
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: "pipe",
    });
    db = new Client({ connectionString: databaseUrl });
    await db.connect();
  });

  afterAll(async () => {
    await db?.end();
    await container?.stop();
  });

  beforeEach(async () => {
    projetIds.clear();
    await db.query(
      `truncate registre.immatriculation_to_silver_projets_operationnels, registre.immatriculations,
                gold.paires_candidates, gold._runs, silver.projets_operationnels, silver._runs cascade`,
    );
  });

  const mec1 = { source: "mec", identifiantExterne: "mec-1" };
  const mec2 = { source: "mec", identifiantExterne: "mec-2" };
  const tet1 = { source: "tet", identifiantExterne: "tet-1" };
  const tet2 = { source: "tet", identifiantExterne: "tet-2" };
  const recoco1 = { source: "recoco", identifiantExterne: "recoco-1" };

  it("gives each silver projet that has no paire its own valid numero", async () => {
    await insertSilverProjets(mec1, tet1);

    run();

    const [numeroMec] = await numeroOf(mec1);
    const [numeroTet] = await numeroOf(tet1);
    expect(numeroMec).toMatch(NUMERO_PATTERN);
    expect(numeroMec[9]).toBe(checkSymbol(numeroMec.slice(0, 9)));
    expect(numeroTet).toMatch(NUMERO_PATTERN);
    expect(numeroTet).not.toBe(numeroMec);

    const { rows } = await db.query(
      "select identifiant_externe, source, api_client_id, remplace_par from registre.immatriculations where numero = $1",
      [numeroMec],
    );
    expect(rows).toEqual([{ identifiant_externe: "mec-1", source: "mec", api_client_id: null, remplace_par: null }]);
  });

  it("immatricule more silver projets than a single batch", async () => {
    const projets = Array.from({ length: 1050 }, (_, i) => ({ source: "mec", identifiantExterne: `mec-${i}` }));
    await insertSilverProjets(...projets);

    run();

    expect(await count("registre.immatriculation_to_silver_projets_operationnels")).toBe(1050);
    expect(await count("registre.immatriculations")).toBe(1050);
  });

  it("gives the same numero to the two projets of a paire with a score of 1, but not of 0.8", async () => {
    await insertSilverProjets(mec1, tet1, mec2, tet2);
    await insertPaire(mec1, tet1, 1);
    await insertPaire(mec2, tet2, 0.8);

    run();

    expect(await numeroOf(tet1)).toEqual(await numeroOf(mec1));
    expect(await numeroOf(tet2)).not.toEqual(await numeroOf(mec2));
  });

  it("gives a single numero to a chain of paires", async () => {
    await insertSilverProjets(mec1, tet1, recoco1);
    await insertPaire(mec1, tet1);
    await insertPaire(tet1, recoco1);

    run();

    const [numero] = await numeroOf(mec1);
    expect(await numeroOf(tet1)).toEqual([numero]);
    expect(await numeroOf(recoco1)).toEqual([numero]);
    expect(await count("registre.immatriculations")).toBe(1);
  });

  it("links a new duplicate to the numero of the projet it is paired with", async () => {
    await insertSilverProjets(mec1, tet1);
    await insertImmatriculation("EXISTANT01", 10, mec1);
    await insertPaire(mec1, tet1);

    run();

    expect(await numeroOf(tet1)).toEqual(["EXISTANT01"]);
    expect(await count("registre.immatriculations")).toBe(1);
  });

  it("merges the numeros of a cluster into the oldest one", async () => {
    await insertSilverProjets(mec1, tet1, recoco1);
    await insertImmatriculation("RECENT0001", 1, mec1);
    await insertImmatriculation("ANCIEN0001", 100, tet1);
    await insertImmatriculation("MOYEN00001", 10, recoco1);
    await insertPaire(mec1, tet1);
    await insertPaire(tet1, recoco1);

    run();

    for (const projet of [mec1, tet1, recoco1]) {
      expect(await numeroOf(projet)).toEqual(["ANCIEN0001"]);
    }
    const { rows } = await db.query<{ numero: string; remplace_par: string | null }>(
      "select numero, remplace_par from registre.immatriculations order by numero",
    );
    expect(rows).toEqual([
      { numero: "ANCIEN0001", remplace_par: null },
      { numero: "MOYEN00001", remplace_par: "ANCIEN0001" },
      { numero: "RECENT0001", remplace_par: "ANCIEN0001" },
    ]);
  });

  it("changes nothing when run a second time", async () => {
    await insertSilverProjets(mec1, tet1, recoco1, mec2);
    await insertPaire(mec1, tet1);
    await insertPaire(tet1, recoco1);
    run();
    const { rows: before } = await db.query(
      "select * from registre.immatriculation_to_silver_projets_operationnels order by 1, 2, 3",
    );

    run();

    const { rows: after } = await db.query(
      "select * from registre.immatriculation_to_silver_projets_operationnels order by 1, 2, 3",
    );
    expect(after).toEqual(before);
    expect(await count("registre.immatriculations")).toBe(2);
  });
});
