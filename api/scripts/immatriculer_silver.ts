// Immatricule dans le registre les projets opérationnels de la couche silver.
// Pour l'instant, se contente d'afficher le nombre de lignes de silver.projets_operationnels.
//
// Usage : pnpm immatriculer_silver (DATABASE_URL lu dans l'environnement ou dans .env)

import "dotenv/config";
import { Client } from "pg";

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL requis.");
    process.exit(1);
  }

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const { rows } = await client.query<{ count: string }>("SELECT count(*) FROM silver.projets_operationnels");
    console.log(`silver.projets_operationnels : ${rows[0].count} lignes`);
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
