import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { NextConfig } from "next";

// Local development only. Variables that are already set take precedence.
const envFile = resolve(process.cwd(), "../../.env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Builds a self-contained server for the production image, see Dockerfile.
  output: "standalone",
  outputFileTracingRoot: resolve(process.cwd(), "../.."),
  // Stop `next dev` from writing its own AGENTS.md; ours is the root CLAUDE.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
