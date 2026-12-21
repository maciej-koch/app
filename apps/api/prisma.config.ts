import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

const envFile = new URL("../../.env", import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

export default defineConfig({
  schema: "prisma/schema.prisma",
  // Not `env("DATABASE_URL")`, which would make `prisma generate` need it too.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
