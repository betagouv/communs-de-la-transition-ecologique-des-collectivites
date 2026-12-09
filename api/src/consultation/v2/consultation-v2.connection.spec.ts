import { ConfigService } from "@nestjs/config";
import { Pool } from "pg";
import type { DatabaseService } from "@database/database.service";
import { ConsultationV2Connection, redact } from "./consultation-v2.connection";

const main = { database: { name: "api" } } as unknown as DatabaseService;
const config = (env: Record<string, string>) => ({ get: (k: string) => env[k] }) as unknown as ConfigService;
const URL = "postgres://lecteur:s3cr3t@localhost:1/etl";

describe("ConsultationV2Connection", () => {
  afterEach(() => jest.restoreAllMocks());

  it("is off by default and only on for the exact value true", () => {
    expect(new ConsultationV2Connection(config({}), main).enabled).toBe(false);
    expect(new ConsultationV2Connection(config({ CONSULTATION_V2_ENABLED: "yes" }), main).enabled).toBe(false);
    expect(new ConsultationV2Connection(config({ CONSULTATION_V2_ENABLED: "true" }), main).enabled).toBe(true);
  });

  it("reads the read-model on the API connection without READ_MODEL_DATABASE_URL", () => {
    const connection = new ConsultationV2Connection(config({}), main);
    expect(connection.readModel).toBe(main.database);
    expect(connection.api).toBe(main.database);
  });

  it("reads the read-model on a dedicated pool when it is set, and the API on the API connection", async () => {
    const end = jest.spyOn(Pool.prototype, "end").mockResolvedValue(undefined as never);
    const connection = new ConsultationV2Connection(config({ READ_MODEL_DATABASE_URL: URL }), main);
    expect(connection.readModel).not.toBe(main.database);
    expect(connection.api).toBe(main.database);
    await connection.onModuleDestroy();
    expect(end).toHaveBeenCalledTimes(1);
  });

  it("never logs the connection string", async () => {
    jest.spyOn(Pool.prototype, "end").mockResolvedValue(undefined as never);
    const log = jest.spyOn(console, "error").mockImplementation(() => undefined);
    const connection = new ConsultationV2Connection(config({ READ_MODEL_DATABASE_URL: URL }), main);
    const pool = (connection as unknown as { pool: Pool }).pool;
    pool.emit("error", new Error(`connect failed for ${URL}`));
    expect(JSON.stringify(log.mock.calls)).not.toContain("s3cr3t");
    expect(log).toHaveBeenCalled();
    await connection.onModuleDestroy();
  });

  it("refuses at startup a URL carrying options=, which would override the read-only setting", () => {
    for (const url of [`${URL}?options=-c%20default_transaction_read_only%3Doff`, `${URL}?sslmode=require&options=x`]) {
      const build = () => new ConsultationV2Connection(config({ READ_MODEL_DATABASE_URL: url }), main);
      expect(build).toThrow(/options/);
      expect(() => build()).toThrow(/^(?!.*s3cr3t)/s);
    }
  });

  it("sets a connection timeout and a statement timeout on the dedicated pool", async () => {
    jest.spyOn(Pool.prototype, "end").mockResolvedValue(undefined as never);
    const connection = new ConsultationV2Connection(config({ READ_MODEL_DATABASE_URL: URL }), main);
    const options = (connection as unknown as { pool: { options: Record<string, unknown> } }).pool.options;
    expect(options.connectionTimeoutMillis).toBe(5000);
    expect(options.options).toContain("-c default_transaction_read_only=on");
    expect(options.options).toContain("-c statement_timeout=60000");
    await connection.onModuleDestroy();
  });

  it("redacts a secret wherever it appears", () => {
    expect(redact("a b a", "a")).toBe("[redacted] b [redacted]");
  });
});
