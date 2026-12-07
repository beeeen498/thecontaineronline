# Dev log

Short dated entries: what changed, which files, why. Newest first.

## 2026-12-07: test setup (Vitest + Playwright)
- **What:** added unit tests (Vitest) and end-to-end tests (Playwright, desktop + phone, English + Hebrew): the shopping flow up to the checkout form, and an accessibility check that every link and button has a name. CI now runs both.
- **Files:** `vitest.config.mjs`, `playwright.config.mjs`, `e2e/`, `src/lib/imageLoader.test.js`, `.github/workflows/ci.yml`, `package.json`, `README.md`, `todo.md` (Meta Pixel added for later).
- **Why:** the project had no automated tests; every fix that follows comes with a test.
