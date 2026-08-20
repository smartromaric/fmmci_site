import { defineConfig } from "@playwright/test";

const BASE_URL = process.env.FMMCI_BASE_URL ?? "http://localhost:3210";

export default defineConfig({
  testDir: "./tests",
  // La scène est un canvas unique piloté par le scroll : un seul worker, sinon
  // deux tests se disputent la même position de page.
  workers: 1,
  fullyParallel: false,
  timeout: 120_000,
  expect: { timeout: 20_000 },
  reporter: [["list"]],
  use: {
    baseURL: BASE_URL,
    viewport: { width: 1440, height: 900 },
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  webServer: {
    command: "npm run dev",
    url: BASE_URL,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
