import type { INestApplication } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule, type AppOptions } from "./app.module.js";

/** Builds the complete application, for both the server and the tests. */
export async function createApp(
  options: AppOptions,
): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule.register(options));
  app.setGlobalPrefix("api");
  app.enableShutdownHooks();
  return app;
}
