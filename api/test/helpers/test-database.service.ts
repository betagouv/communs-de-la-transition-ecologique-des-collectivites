import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { sql } from "drizzle-orm";
import { DatabaseService } from "@database/database.service";
import { CustomLogger } from "@logging/logger.service";

// Schemas whose tables are all truncated, listed at runtime: adding or removing a table in them
// needs no change here.
const SCHEMAS_TRUNCATED_ENTIRELY = ["registre"];

const quoteIdentifier = (identifier: string) => `"${identifier.replace(/"/g, '""')}"`;

@Injectable()
export class TestDatabaseService extends DatabaseService {
  constructor(
    configService: ConfigService,
    private logger: CustomLogger,
  ) {
    super(configService);
  }

  async cleanDatabase(maxRetries = 3) {
    const tableOrder = [
      // Plans/fiches tables (data_tc_plans schema)
      "data_tc_plans.fiches_action_to_plans_transition",
      "data_tc_plans.fiches_action",
      "data_tc_plans.plans_transition",
      // TeT webhook tables (data_tet schema, children first)
      "data_tet.fiches_action_to_plans",
      "data_tet.external_ids",
      "data_tet.fiches_action",
      "data_tet.plans_transition",
      // MEC ingestion tables (data_mec schema)
      "data_mec.external_ids",
      "data_mec.projets_operationnels",
      // Referentiel tables (api_referentiel schema, children first)
      "api_referentiel.groupement_competences",
      "api_referentiel.perimetres",
      "api_referentiel.groupements",
      "api_referentiel.communes",
      "api_referentiel.competences",
      "api_referentiel.competence_categories",
      "api_referentiel.departements",
      "api_referentiel.regions",
      // Journal des décisions humaines (schéma dédié, hors cycle de rebuild de l'ETL)
      "decisions_humaines.decisions",
      // Core tables (public schema)
      "projets_to_collectivites",
      // Sans FK vers projets (le projet peut vivre dans data_mec/data_tet) : le CASCADE
      // depuis `projets` ne l'atteint pas, il faut la tronquer explicitement.
      "projet_questionnaire_reponses",
      "projets",
      "collectivites",
      "services",
      "services_numeriques",
      "api_requests",
    ];

    const truncateQueries = tableOrder
      .map((table) => {
        const qualifiedName = table.includes(".")
          ? table
              .split(".")
              .map((part) => `"${part}"`)
              .join(".")
          : `"${table}"`;
        return `TRUNCATE TABLE ${qualifiedName} RESTART IDENTITY CASCADE`;
      })
      .join("; ");

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await this.database.transaction(async (tx) => {
          await tx.execute(sql.raw(truncateQueries));

          const { rows } = await tx.execute<{ schemaname: string; tablename: string }>(
            sql`SELECT schemaname, tablename FROM pg_tables WHERE schemaname IN (${sql.join(
              SCHEMAS_TRUNCATED_ENTIRELY.map((schema) => sql`${schema}`),
              sql`, `,
            )})`,
          );
          if (rows.length > 0) {
            // A single TRUNCATE of all the tables: foreign keys between them need no ordering.
            const tables = rows.map((row) => `${quoteIdentifier(row.schemaname)}.${quoteIdentifier(row.tablename)}`);
            await tx.execute(sql.raw(`TRUNCATE TABLE ${tables.join(", ")} RESTART IDENTITY CASCADE`));
          }
        });
        return; // Success
      } catch (error) {
        this.logger.warn(`Database cleanup attempt ${attempt} failed`, {
          error: error instanceof Error ? error.message : String(error),
        });

        if (attempt === maxRetries) {
          this.logger.error("Database cleanup failed after maximum retries", {
            error: error instanceof Error ? error.message : String(error),
          });
          throw error;
        }

        // Optional: Add a small delay between retries to help resolve potential lock conflicts
        await new Promise((resolve) => setTimeout(resolve, 100 * attempt));
      }
    }
  }
}
