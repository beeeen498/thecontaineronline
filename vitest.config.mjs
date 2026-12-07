// ─── Unit tests (Vitest) ──────────────────────────────────────
// Tests plain logic modules (src/**/*.test.js) in Node, no browser.
// Run: pnpm test        (once)
//      pnpm test:watch  (re-runs on save)
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.js"],
    alias: {
      "@/": new URL("./src/", import.meta.url).pathname,
    },
  },
});
