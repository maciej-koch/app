import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import tseslint from "typescript-eslint";

const web = ["apps/web/**/*.{js,mjs,ts,tsx}"];

export default defineConfig(
  globalIgnores([
    "**/dist/",
    "**/.next/",
    "**/next-env.d.ts",
    "apps/api/src/generated/",
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: web,
    extends: [nextVitals],
    settings: { next: { rootDir: `${import.meta.dirname}/apps/web` } },
  },
);
