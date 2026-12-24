import { defineConfig } from "@playwright/test";

export const E2E_DATABASE_URL = process.env.E2E_DATABASE_URL ?? "postgres://tsiresymila@localhost:5432/pulsar_e2e";

// Base dédiée, remise à zéro puis remplie avant chaque lancement.
const env = {
  TZ: "Europe/Paris",
  DATABASE_URL: E2E_DATABASE_URL,
  BETTER_AUTH_SECRET: "e2e-secret-e2e-secret-e2e-secret-e2e",
  BETTER_AUTH_URL: "http://localhost:3101",
  PULSAR_NOW: "2026-11-10T09:00:00",
  AUTH_RATE_LIMIT: "off",
  EMAIL_MODE: "simulation",
  ZOHOSIGN_WEBHOOK_SECRET: "e2e-webhook-secret",
  EXTENSION_ORIGINS: "chrome-extension://dgojefjheahmlpgjdahjkakgbpkmdjma",
};

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  use: { baseURL: env.BETTER_AUTH_URL, channel: "chrome", screenshot: "only-on-failure" },
  webServer: {
    command: "tsx e2e/reset-db.ts && next build && next start -p 3101",
    url: env.BETTER_AUTH_URL,
    env,
    timeout: 180_000,
    reuseExistingServer: false,
  },
});
