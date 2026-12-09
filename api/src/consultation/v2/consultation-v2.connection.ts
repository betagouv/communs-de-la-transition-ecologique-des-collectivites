import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { Database, DatabaseService } from "@database/database.service";
import * as schema from "@database/schema";

/** Removes the connection string from a message before it reaches the logs. */
export const redact = (message: string, secret: string): string => message.split(secret).join("[redacted]");

/**
 * Where the consultation v2 reads. The read-model is written by the ETL, in the database of the
 * ETL, which is not necessarily the API's: with `READ_MODEL_DATABASE_URL` set, every v2 read of
 * the read-model goes through a dedicated read-only pool, otherwise through the API's connection.
 * What belongs to the API (`services`, `api_referentiel`) is always read on the API's connection.
 * `CONSULTATION_V2_ENABLED` (false by default) switches the whole v2 on.
 */
@Injectable()
export class ConsultationV2Connection implements OnModuleDestroy {
  readonly enabled: boolean;
  private readonly pool?: Pool;
  private readonly readModelDb?: Database;

  constructor(
    config: ConfigService,
    private readonly main: DatabaseService,
  ) {
    this.enabled = config.get<string>("CONSULTATION_V2_ENABLED") === "true";
    const url = config.get<string>("READ_MODEL_DATABASE_URL");
    if (url) {
      this.pool = new Pool({ connectionString: url, options: "-c default_transaction_read_only=on" });
      // an idle client error must not crash the process, nor print the connection string
      this.pool.on("error", (error) => console.error("Read-model pool error:", redact(error.message, url)));
      this.readModelDb = drizzle(this.pool, { schema });
    }
  }

  /** Database holding the `read_model` schema. */
  get readModel(): Database {
    return this.readModelDb ?? this.main.database;
  }

  /** The API's own database. */
  get api(): Database {
    return this.main.database;
  }

  async onModuleDestroy() {
    await this.pool?.end();
  }
}
