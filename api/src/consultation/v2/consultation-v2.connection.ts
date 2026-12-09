import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { Database, DatabaseService } from "@database/database.service";
import * as schema from "@database/schema";

// Dedicated pool limits. A refused or silent host must fail fast, or the 10 connections of the pool
// fill up and every v2 route queues. The statement timeout leaves a page of the export (1000 projects
// and their resources, a few tens of milliseconds on the test fixture) a wide margin on a large
// read-model, even unindexed, and cuts a runaway query.
export const READ_MODEL_CONNECTION_TIMEOUT_MS = 5000;
export const READ_MODEL_STATEMENT_TIMEOUT_MS = 60000;

// pg merges the connection string over the config: an `options=` in it would replace the read-only setting.
const OPTIONS_IN_URL = /(^|[?&\s])options=/i;

const NETWORK_CODES = new Set(["ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "ENOTFOUND", "EHOSTUNREACH", "EAI_AGAIN"]);

/** True for a failure to reach or wait for the database (network, connection timeout, statement timeout, shutdown). */
export function isUnreachable(error: unknown): boolean {
  for (let e: unknown = error, depth = 0; e && depth < 4; e = (e as { cause?: unknown }).cause, depth++) {
    const { code, message } = e as { code?: string; message?: string };
    if (code && (NETWORK_CODES.has(code) || code.startsWith("08") || code.startsWith("57P") || code === "57014")) {
      return true;
    }
    if (message && /timeout exceeded when trying to connect|Connection terminated|Connection ended/i.test(message)) {
      return true;
    }
  }
  return false;
}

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
      if (OPTIONS_IN_URL.test(url)) {
        throw new Error(
          "READ_MODEL_DATABASE_URL must not contain an options= parameter: the API sets the read-only mode itself",
        );
      }
      this.pool = new Pool({
        connectionString: url,
        connectionTimeoutMillis: READ_MODEL_CONNECTION_TIMEOUT_MS,
        options: `-c default_transaction_read_only=on -c statement_timeout=${READ_MODEL_STATEMENT_TIMEOUT_MS}`,
      });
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
