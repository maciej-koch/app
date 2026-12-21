import { type AddressInfo, createServer, type Socket } from "node:net";
import { type INestApplication, Logger } from "@nestjs/common";
import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from "@testcontainers/postgresql";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";

function startPostgres(): Promise<StartedPostgreSqlContainer> {
  return new PostgreSqlContainer("postgres:18-alpine").start();
}

describe("GET /api/health", () => {
  let postgres: StartedPostgreSqlContainer;
  let app: INestApplication | undefined;

  beforeAll(async () => {
    Logger.overrideLogger(["error", "fatal"]);
    postgres = await startPostgres();
  });

  afterAll(async () => {
    await postgres?.stop();
  });

  afterEach(async () => {
    await app?.close();
    app = undefined;
  });

  async function startApp(databaseUrl: string): Promise<void> {
    app = await createApp({ databaseUrl });
    await app.listen(0, "127.0.0.1");
  }

  async function requestHealth(): Promise<Response> {
    return fetch(`${await app?.getUrl()}/api/health`);
  }

  it("reports the API and the database as healthy", async () => {
    await startApp(postgres.getConnectionUri());

    const response = await requestHealth();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      api: "healthy",
      database: "healthy",
    });
  });

  it("reports the database as unhealthy when it stops while the API runs", async () => {
    const stoppable = await startPostgres();
    try {
      await startApp(stoppable.getConnectionUri());
      expect((await requestHealth()).status).toBe(200);
    } finally {
      await stoppable.stop();
    }

    const response = await requestHealth();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      api: "healthy",
      database: "unhealthy",
    });
  }, 60_000);

  it("reports the database as unhealthy when it accepts connections but never answers", async () => {
    const sockets = new Set<Socket>();
    const silentServer = createServer((socket) => {
      sockets.add(socket);
      socket.on("error", () => {});
    });
    await new Promise<void>((resolve) =>
      silentServer.listen(0, "127.0.0.1", resolve),
    );
    const { port } = silentServer.address() as AddressInfo;
    try {
      await startApp(`postgresql://app:unused@127.0.0.1:${port}/app`);

      const response = await requestHealth();

      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({
        api: "healthy",
        database: "unhealthy",
      });
    } finally {
      for (const socket of sockets) socket.destroy();
      silentServer.close();
    }
  }, 10_000);
});
