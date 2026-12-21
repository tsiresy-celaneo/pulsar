import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL ?? "postgres://tsiresymila@localhost:5432/pulsar_test";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["tests/**/*.test.ts"],
    globalSetup: "./tests/global-setup.ts",
    // All suites share one database.
    fileParallelism: false,
    env: {
      TZ: "Europe/Paris",
      EMAIL_MODE: "simulation",
      DATABASE_URL: TEST_DATABASE_URL,
      BETTER_AUTH_SECRET: "test-secret-test-secret-test-secret",
      BETTER_AUTH_URL: "http://localhost:3100",
      PULSAR_NOW: "2026-11-10T09:00:00Z",
    },
  },
});
