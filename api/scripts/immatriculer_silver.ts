// Immatricule dans le registre les projets opérationnels de la couche silver qui ne le sont pas
// encore. Pour chaque projet silver, un numéro est généré, puis une immatriculation et sa
// correspondance avec le projet silver sont écrites dans la même transaction.
//
// Un projet silver est identifié par son couple (source, identifiant externe) ; il est considéré
// comme immatriculé dès qu'il a une ligne dans registre.immatriculation_to_silver_projets_operationnels.
// Le script peut donc être relancé : il ne traite que les projets restants.
//
// Usage : pnpm immatriculer_silver (DATABASE_URL lu dans l'environnement ou dans .env)

import "dotenv/config";
import { and, eq, sql } from "drizzle-orm";
import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import {
  registreImmatriculations,
  registreImmatriculationToSilverProjetsOperationnels,
} from "@database/registre-schema";
import { generateNumero } from "@/registre/projets-operationnels.service";

const BATCH_SIZE = 1000;

interface SilverProjetOperationnel extends Record<string, unknown> {
  identifiant_externe: string;
}

// Immatricule, in batches of BATCH_SIZE, the silver projets of the given source that are not
// immatriculés yet. Returns how many were immatriculés.
async function immatriculerProjetsSansDoublons(db: NodePgDatabase, source: string): Promise<number> {
  let total = 0;
  // Each batch only contains projets that are not immatriculés yet, so the loop stops once
  // they all are.
  for (;;) {
    const { rows } = await db.execute<SilverProjetOperationnel>(sql`
      SELECT p.identifiant_externe FROM silver.projets_operationnels p
      WHERE NOT EXISTS (
        SELECT 1 FROM registre.immatriculation_to_silver_projets_operationnels l
        WHERE l.silver_projets_operationnels_identifiant_externe = p.identifiant_externe
          AND l.silver_projets_operationnels_source = ${source}
      )
      AND p.source = ${source}
      LIMIT ${BATCH_SIZE}
    `);

    // Drizzle refuses to insert an empty list of values.
    if (rows.length === 0) {
      return total;
    }

    // One numero per row: the last batch can be smaller than BATCH_SIZE.
    const projets = rows.map((silverProjetOperationnel) => ({ ...silverProjetOperationnel, numero: generateNumero() }));
    await db.transaction(async (tx) => {
      await tx.insert(registreImmatriculations).values(
        projets.map(({ numero, identifiant_externe }) => ({
          numero,
          identifiantExterne: identifiant_externe,
          source,
        })),
      );
      await tx.insert(registreImmatriculationToSilverProjetsOperationnels).values(
        projets.map(({ numero, identifiant_externe }) => ({
          immatriculationNumero: numero,
          silverProjetsOperationnelsIdentifiantExterne: identifiant_externe,
          silverProjetsOperationnelsSource: source,
        })),
      );
    });

    const count = rows.length;
    if (count === 0) {
      break;
    }
    total += count;
    console.log(`[${source}] ${total} projets opérationnels silver immatriculés`);
  }
  return total;
}

interface PaireCandidate extends Record<string, unknown> {
  identifiant_externe_a: string;
  source_a: string;
  identifiant_externe_b: string;
  source_b: string;
}

// Numero of the immatriculation of a silver projet, or undefined if it is not immatriculé yet.
async function findNumero(db: NodePgDatabase, identifiantExterne: string, source: string): Promise<string | undefined> {
  const [lien] = await db
    .select({ numero: registreImmatriculationToSilverProjetsOperationnels.immatriculationNumero })
    .from(registreImmatriculationToSilverProjetsOperationnels)
    .where(
      and(
        eq(
          registreImmatriculationToSilverProjetsOperationnels.silverProjetsOperationnelsIdentifiantExterne,
          identifiantExterne,
        ),
        eq(registreImmatriculationToSilverProjetsOperationnels.silverProjetsOperationnelsSource, source),
      ),
    )
    .limit(1);
  return lien?.numero;
}

// Links a silver projet to an existing immatriculation.
async function lierProjet(
  db: NodePgDatabase,
  numero: string,
  identifiantExterne: string,
  source: string,
): Promise<void> {
  await db.insert(registreImmatriculationToSilverProjetsOperationnels).values({
    immatriculationNumero: numero,
    silverProjetsOperationnelsIdentifiantExterne: identifiantExterne,
    silverProjetsOperationnelsSource: source,
  });
}

// Creates a new immatriculation for the two projets of a paire, neither of which is immatriculé
// yet. The immatriculation takes the source and identifiant externe of projet "a".
async function immatriculerPaire(db: NodePgDatabase, paireCandidate: PaireCandidate): Promise<void> {
  const numero = generateNumero();
  await db.transaction(async (tx) => {
    await tx.insert(registreImmatriculations).values({
      numero,
      identifiantExterne: paireCandidate.identifiant_externe_a,
      source: paireCandidate.source_a,
    });
    await tx.insert(registreImmatriculationToSilverProjetsOperationnels).values([
      {
        immatriculationNumero: numero,
        silverProjetsOperationnelsIdentifiantExterne: paireCandidate.identifiant_externe_a,
        silverProjetsOperationnelsSource: paireCandidate.source_a,
      },
      {
        immatriculationNumero: numero,
        silverProjetsOperationnelsIdentifiantExterne: paireCandidate.identifiant_externe_b,
        silverProjetsOperationnelsSource: paireCandidate.source_b,
      },
    ]);
  });
}

// Gives the same numero to the two projets of each paire candidate with a score of 1:
//   - when neither is immatriculé, a new immatriculation is created for both;
//   - when only one is, the other one gets its numero.
// The paires are processed one after the other, so a projet that appears in several paires
// (A-B then B-C) passes its numero on. Returns the number of paires for which something was written.
async function immatriculerPairesCandidates(db: NodePgDatabase): Promise<number> {
  console.log("Immatriculation des paires candidates");
  const { rows: pairesCandidates } = await db.execute<PaireCandidate>(sql`
    SELECT pc.identifiant_externe_a, pc.source_a, pc.identifiant_externe_b, pc.source_b
    FROM gold.paires_candidates pc
    WHERE pc.score = 1
  `);

  let total = 0;
  for (const [index, paireCandidate] of pairesCandidates.entries()) {
    const numeroA = await findNumero(db, paireCandidate.identifiant_externe_a, paireCandidate.source_a);
    const numeroB = await findNumero(db, paireCandidate.identifiant_externe_b, paireCandidate.source_b);

    if (numeroA === undefined && numeroB === undefined) {
      await immatriculerPaire(db, paireCandidate);
      total++;
    } else if (numeroA !== undefined && numeroB === undefined) {
      await lierProjet(db, numeroA, paireCandidate.identifiant_externe_b, paireCandidate.source_b);
      total++;
    } else if (numeroA === undefined && numeroB !== undefined) {
      await lierProjet(db, numeroB, paireCandidate.identifiant_externe_a, paireCandidate.source_a);
      total++;
    }

    // Progress, every 1000 paires read, whether or not they led to a write.
    if ((index + 1) % 1000 === 0) {
      console.log(`${index + 1} paires candidates traitées, dont ${total} immatriculées`);
    }
  }

  console.log(`Terminé : ${total} paires candidates immatriculées`);
  return total;
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL requis.");
    process.exit(1);
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);
  try {
    await immatriculerPairesCandidates(db);
    const { rows: sourceRows } = await db.execute<{ source: string }>(sql`
      SELECT DISTINCT source FROM silver.projets_operationnels
    `);
    // Sources run in parallel: each one only reads and writes its own projets, so they don't
    // conflict. The pool caps how many queries actually run at the same time.
    await Promise.allSettled(sourceRows.map(({ source }) => immatriculerProjetsSansDoublons(db, source)));
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
