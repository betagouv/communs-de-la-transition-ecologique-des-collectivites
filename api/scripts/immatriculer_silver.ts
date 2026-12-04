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
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import {
  registreImmatriculations,
  registreImmatriculationToSilverProjetsOperationnels,
} from "@database/registre-schema";
import { generateNumero } from "@/registre/projets-operationnels.service";

const BATCH_SIZE = 1000;

interface SilverProjetOperationnel extends Record<string, unknown> {
  identifiant_externe: string;
  source: string;
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL requis.");
    process.exit(1);
  }

  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);
  try {
    let total = 0;
    // Each batch only contains projets that are not immatriculés yet, so the loop stops once
    // they all are.
    for (;;) {
      const { rows } = await db.execute<SilverProjetOperationnel>(sql`
        SELECT p.identifiant_externe, p.source
        FROM silver.projets_operationnels p
        WHERE NOT EXISTS (
          SELECT 1
          FROM registre.immatriculation_to_silver_projets_operationnels l
          WHERE l.silver_projets_operationnels_identifiant_externe = p.identifiant_externe
            AND l.silver_projets_operationnels_source = p.source
        )
        LIMIT ${BATCH_SIZE}
      `);
      if (rows.length === 0) {
        break;
      }

      for (const silverProjetOperationnel of rows) {
        const numero = generateNumero();
        await db.transaction(async (tx) => {
          await tx.insert(registreImmatriculations).values({
            numero,
            identifiantExterne: silverProjetOperationnel.identifiant_externe,
            source: silverProjetOperationnel.source,
          });
          await tx.insert(registreImmatriculationToSilverProjetsOperationnels).values({
            immatriculationNumero: numero,
            silverProjetsOperationnelsIdentifiantExterne: silverProjetOperationnel.identifiant_externe,
            silverProjetsOperationnelsSource: silverProjetOperationnel.source,
          });
        });
      }

      total += rows.length;
      console.log(`${total} projets opérationnels silver immatriculés`);
    }
    console.log(`Terminé : ${total} projets opérationnels silver immatriculés`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
