import { createServer, Server, Socket } from "node:net";
import { ConfigService } from "@nestjs/config";
import { ServiceUnavailableException } from "@nestjs/common";
import type { DatabaseService } from "@database/database.service";
import { ConsultationV2Connection } from "./consultation-v2.connection";
import { ConsultationV2Service } from "./consultation-v2.service";

const main = { database: {} } as unknown as DatabaseService;
const serviceFor = (url: string) => {
  const connection = new ConsultationV2Connection(
    {
      get: (k: string) => ({ CONSULTATION_V2_ENABLED: "true", READ_MODEL_DATABASE_URL: url })[k],
    } as unknown as ConfigService,
    main,
  );
  return { connection, service: new ConsultationV2Service(connection) };
};

describe("read-model database failures", () => {
  jest.setTimeout(20000);
  let silent: Server;
  let port: number;
  const sockets = new Set<Socket>();

  beforeAll(async () => {
    // accepts the TCP connection and never answers the Postgres handshake
    silent = createServer((socket) => sockets.add(socket));
    await new Promise<void>((resolve) => silent.listen(0, "127.0.0.1", resolve));
    port = (silent.address() as { port: number }).port;
  });

  afterAll(async () => {
    for (const socket of sockets) socket.destroy();
    await new Promise((resolve) => silent.close(resolve));
  });

  it("answers 503, without the credentials, when the database refuses the connection", async () => {
    const { connection, service } = serviceFor("postgres://lecteur:s3cr3t@127.0.0.1:1/etl");
    try {
      const error = await service.projets({ limit: 10 }, "Turgot").catch((e: unknown) => e);
      expect(error).toBeInstanceOf(ServiceUnavailableException);
      expect(JSON.stringify((error as ServiceUnavailableException).getResponse())).not.toContain("s3cr3t");
    } finally {
      await connection.onModuleDestroy();
    }
  });

  it("answers 503 within the connection timeout when the host does not answer", async () => {
    const { connection, service } = serviceFor(`postgres://lecteur:s3cr3t@127.0.0.1:${port}/etl`);
    const start = Date.now();
    try {
      await expect(service.publication("Turgot")).rejects.toBeInstanceOf(ServiceUnavailableException);
      expect(Date.now() - start).toBeLessThan(8000);
    } finally {
      await connection.onModuleDestroy();
    }
  });
});
