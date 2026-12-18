import { existsSync } from "node:fs";
import { createApp } from "./app.js";
import { readEnv } from "./env.js";

// Local development only. Variables that are already set take precedence.
const envFile = new URL("../../../.env", import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

const env = readEnv(process.env);
const app = await createApp({ databaseUrl: env.DATABASE_URL });
await app.listen(env.API_PORT);
