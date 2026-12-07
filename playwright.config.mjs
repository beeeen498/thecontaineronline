// ─── End-to-end tests (Playwright) ────────────────────────────
// A real browser clicks through the site, on a production build.
// Run: pnpm test:e2e
//
// By default Playwright builds the site and starts it on port 3100
// (using .env.local for the Shopify keys). To test a deployed site
// instead, e.g. a Vercel preview link:
//   E2E_BASE_URL=https://… pnpm test:e2e
//
// Vercel preview links are private. To get through, the tests send
// VERCEL_AUTOMATION_BYPASS_SECRET (Vercel → Settings → Deployment
// Protection → Protection Bypass for Automation), read from .env.local.
// The header is added in e2e/fixtures.js, only to the preview's own
// requests (not Shopify's: their server rejects unknown headers).
import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

const PORT = 3100;
const baseURL = process.env.E2E_BASE_URL || `http://localhost:${PORT}`;
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

if (baseURL.includes(".vercel.app") && !bypassSecret) {
  throw new Error("Testing a Vercel preview needs VERCEL_AUTOMATION_BYPASS_SECRET in .env.local");
}

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["Pixel 7"] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        // CI builds in an earlier step, so it only starts the server.
        command: process.env.CI ? `pnpm start --port ${PORT}` : `pnpm build && pnpm start --port ${PORT}`,
        url: baseURL,
        timeout: 300_000,
        reuseExistingServer: !process.env.CI,
      },
});
