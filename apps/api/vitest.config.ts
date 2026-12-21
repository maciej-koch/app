import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    // Starting PostgreSQL takes a while, and the first run downloads its image.
    hookTimeout: 120_000,
  },
});
