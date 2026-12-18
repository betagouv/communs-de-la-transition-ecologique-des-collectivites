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
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import {
  registreImmatriculations,
  registreImmatriculationToSilverProjetsOperationnels,
} from "@database/registre-schema";
import { generateNumero } from "@/registre/projets-operationnels.service";

const BATCH_SIZE = 1000;

// Attempts per batch when a generated numero is already taken. A collision is rare (about 1 in
// 3.5 * 10^13 per numero and per existing immatriculation), so a second attempt nearly always
// succeeds.
const MAX_TENTATIVES = 3;

interface SilverProjetOperationnel extends Record<string, unknown> {
  identifiant_externe: string;
  source: string;
}

// Immatricule up to BATCH_SIZE silver projets that are not immatriculés yet, and don't appear in matching pairs
// returns how many were immatriculés: 0 means none were left.
async function immatriculerProjetsSansDoublons(db: NodePgDatabase): Promise<number> {
  let total = 0;
  // Each batch only contains projets that are not immatriculés yet, so the loop stops once
  // they all are.
  for (;;) {
    const { rows } = await db.execute<SilverProjetOperationnel>(sql`
      SELECT p.identifiant_externe, p.source FROM silver.projets_operationnels p
      WHERE NOT EXISTS (
        SELECT 1 FROM registre.immatriculation_to_silver_projets_operationnels l
        WHERE l.silver_projets_operationnels_identifiant_externe = p.identifiant_externe
          AND l.silver_projets_operationnels_source = p.source
      )
      LIMIT ${BATCH_SIZE}
    `);

    // Drizzle refuses to insert an empty list of values.
    if (rows.length === 0) {
      return total;
    }

    // A generated numero can already exist, or be generated twice in the same batch: the
    // transaction is then rolled back, and the batch is retried with new numeros.
    for (let tentative = 1; ; tentative++) {
      try {
        // One numero per row: the last batch can be smaller than BATCH_SIZE.
        const projets = rows.map((silverProjetOperationnel) => ({
          ...silverProjetOperationnel,
          numero: generateNumero(),
        }));
        await db.transaction(async (tx) => {
          await tx.insert(registreImmatriculations).values(
            projets.map(({ numero, identifiant_externe, source }) => ({
              numero,
              identifiantExterne: identifiant_externe,
              source,
            })),
          );
          await tx.insert(registreImmatriculationToSilverProjetsOperationnels).values(
            projets.map(({ numero, identifiant_externe, source }) => ({
              immatriculationNumero: numero,
              silverProjetsOperationnelsIdentifiantExterne: identifiant_externe,
              silverProjetsOperationnelsSource: source,
            })),
          );
        });
        break;
      } catch (error) {
        if (tentative >= MAX_TENTATIVES) {
          throw error;
        }
        console.warn(`Numéro déjà attribué, nouvelle tentative (${tentative + 1}/${MAX_TENTATIVES})`);
      }
    }

    const count = rows.length;
    if (count === 0) {
      break;
    }
    total += count;
    console.log(`${total} projets opérationnels silver immatriculés`);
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

// A silver projet, identified by its identifiant externe and its source.
interface ProjetId {
  identifiantExterne: string;
  source: string;
}

// Key of a ProjetId, so that projets can be compared by value in Sets and Maps.
// "\u0000" can't appear in a source or an identifiant externe.
function cleProjet({ identifiantExterne, source }: ProjetId): string {
  return `${source}\u0000${identifiantExterne}`;
}

// Merges the numeros of a cluster into the oldest one: each other numero is marked as replaced by
// it, and its silver projets are moved to it, all in a single transaction.
async function fusionnerNumeros(db: NodePgDatabase, numeros: string[]): Promise<void> {
  // Oldest first. Immatriculations inserted in the same batch share their created_at: the numero
  // breaks the tie, so that the same numero is kept on every run.
  const orderedNumeros = await db
    .select({ numero: registreImmatriculations.numero })
    .from(registreImmatriculations)
    .where(inArray(registreImmatriculations.numero, numeros))
    .orderBy(asc(registreImmatriculations.createdAt), asc(registreImmatriculations.numero));
  const [keptNumero, ...mergedNumeros] = orderedNumeros.map(({ numero }) => numero);

  console.log(`Fusion des numéros ${mergedNumeros.join(", ")} dans ${keptNumero}`);

  await db.transaction(async (tx) => {
    await tx
      .update(registreImmatriculations)
      .set({ remplacePar: keptNumero })
      .where(inArray(registreImmatriculations.numero, mergedNumeros));
    await tx
      .update(registreImmatriculationToSilverProjetsOperationnels)
      .set({ immatriculationNumero: keptNumero })
      .where(inArray(registreImmatriculationToSilverProjetsOperationnels.immatriculationNumero, mergedNumeros));
  });
}

// Every projet that appears in a paire candidate with a score of 1 together with the given one,
// whether the given projet is projet "a" or projet "b" of the paire.
async function getProjetIdsPairesAvec(db: NodePgDatabase, projetId: ProjetId): Promise<ProjetId[]> {
  const { rows } = await db.execute<{ identifiant_externe: string; source: string }>(sql`
    SELECT pc.identifiant_externe_a AS identifiant_externe, pc.source_a AS source
    FROM gold.paires_candidates pc
    WHERE pc.score = 1
      AND pc.identifiant_externe_b = ${projetId.identifiantExterne}
      AND pc.source_b = ${projetId.source}
    UNION ALL
    SELECT pc.identifiant_externe_b, pc.source_b
    FROM gold.paires_candidates pc
    WHERE pc.score = 1
      AND pc.identifiant_externe_a = ${projetId.identifiantExterne}
      AND pc.source_a = ${projetId.source}
  `);
  return rows.map(({ identifiant_externe, source }) => ({ identifiantExterne: identifiant_externe, source }));
}

// Every projet linked to the given one by a chain of paires candidates with a score of 1,
// including the given projet itself.
async function getProjetIdsDuCluster(db: NodePgDatabase, projetId: ProjetId): Promise<ProjetId[]> {
  const projetIdsDuCluster = new Map<string, ProjetId>([[cleProjet(projetId), projetId]]);
  const projetIdsAExplorer = [projetId];

  for (
    let projetIdAExplorer = projetIdsAExplorer.pop();
    projetIdAExplorer;
    projetIdAExplorer = projetIdsAExplorer.pop()
  ) {
    for (const nouveauProjetId of await getProjetIdsPairesAvec(db, projetIdAExplorer)) {
      const cle = cleProjet(nouveauProjetId);
      if (!projetIdsDuCluster.has(cle)) {
        projetIdsDuCluster.set(cle, nouveauProjetId);
        projetIdsAExplorer.push(nouveauProjetId);
      }
    }
  }

  return [...projetIdsDuCluster.values()];
}

// Numero of each projet of the cluster, or undefined for the projets that are not immatriculés yet.
async function getNumerosDesProjets(
  db: NodePgDatabase,
  projetIds: ProjetId[],
): Promise<Map<string, string | undefined>> {
  const numeros = new Map<string, string | undefined>();
  for (const projetId of projetIds) {
    numeros.set(cleProjet(projetId), await findNumero(db, projetId.identifiantExterne, projetId.source));
  }
  return numeros;
}

// Gives a single numero to every cluster of projets linked by paires candidates with a score of 1:
//   - when no projet of the cluster is immatriculé, a new numero is created for all of them;
//   - when they share exactly one numero, the projets that are not immatriculé yet get it;
//   - when they have several numeros, a merge is needed: it is logged, and nothing is written.
// Returns the number of clusters for which something was written.
async function immatriculerPairesCandidates(db: NodePgDatabase): Promise<number> {
  console.log("Immatriculation des paires candidates");
  const { rows: pairesCandidates } = await db.execute<PaireCandidate>(sql`
    SELECT pc.identifiant_externe_a, pc.source_a, pc.identifiant_externe_b, pc.source_b
    FROM gold.paires_candidates pc
    WHERE pc.score = 1
  `);

  // Numeros of the clusters already processed: every projet of such a cluster has been handled.
  const numerosDejaTraites = new Set<string>();
  let total = 0;
  let totalFusions = 0;

  for (const [index, paireCandidate] of pairesCandidates.entries()) {
    const projetIdCourant: ProjetId = {
      identifiantExterne: paireCandidate.identifiant_externe_a,
      source: paireCandidate.source_a,
    };

    const numeroA = await findNumero(db, projetIdCourant.identifiantExterne, projetIdCourant.source);
    if (numeroA !== undefined && numerosDejaTraites.has(numeroA)) {
      continue;
    }

    const projetIdsDuCluster = await getProjetIdsDuCluster(db, projetIdCourant);
    const numerosParProjet = await getNumerosDesProjets(db, projetIdsDuCluster);
    const numerosDuCluster = [
      ...new Set([...numerosParProjet.values()].filter((numero): numero is string => numero !== undefined)),
    ];

    if (numerosDuCluster.length > 1) {
      await fusionnerNumeros(db, numerosDuCluster);
      totalFusions++;
    } else if (numerosDuCluster.length === 1) {
      // Links every projet of the cluster that is not immatriculé yet to the cluster's numero.
      const [numero] = numerosDuCluster;
      const projetIdsALier = projetIdsDuCluster.filter(
        (projetId) => numerosParProjet.get(cleProjet(projetId)) === undefined,
      );
      for (const projetId of projetIdsALier) {
        await lierProjet(db, numero, projetId.identifiantExterne, projetId.source);
      }
      if (projetIdsALier.length > 0) {
        total++;
      }
    } else {
      // No projet of the cluster is immatriculé: the first two get a new numero, the others are
      // linked to it. A cluster always comes from a paire, so it has at least two projets.
      const [projetA, projetB, ...autresProjetIds] = projetIdsDuCluster;
      await immatriculerPaire(db, {
        identifiant_externe_a: projetA.identifiantExterne,
        source_a: projetA.source,
        identifiant_externe_b: projetB.identifiantExterne,
        source_b: projetB.source,
      });
      const numero = await findNumero(db, projetA.identifiantExterne, projetA.source);
      if (numero === undefined) {
        throw new Error(`Numéro introuvable juste après l'immatriculation de ${cleProjet(projetA)}`);
      }
      for (const projetId of autresProjetIds) {
        await lierProjet(db, numero, projetId.identifiantExterne, projetId.source);
      }
      // The new numero belongs to this cluster: the other paires of the cluster can be skipped.
      numerosDuCluster.push(numero);
      total++;
    }

    for (const numero of numerosDuCluster) {
      numerosDejaTraites.add(numero);
    }

    // Progress, every 1000 paires read, whether or not they led to a write.
    if ((index + 1) % 1000 === 0) {
      console.log(`${index + 1} paires candidates traitées, ${total} clusters immatriculés`);
      console.log(`${index + 1} paires candidates traitées, ${totalFusions} clusters à fusionner`);
    }
  }

  console.log(`Terminé : ${total} clusters immatriculés`);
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
    await immatriculerProjetsSansDoublons(db);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
