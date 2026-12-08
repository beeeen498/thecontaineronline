# The Container

Online store for **thecontaineronline.com**: handmade ceramic art and luxury fashion, in English and Hebrew.

- **Framework:** Next.js 16 (App Router), React 19, JavaScript, SCSS
- **Products & orders:** Shopify (Storefront API for the catalog, Admin API for orders)
- **Payments:** Hyp Pay (Israeli payment gateway)
- **Contact form email:** Resend
- **Hosting:** Vercel
- **Package manager:** pnpm (version pinned in `package.json`)

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

Other scripts: `pnpm build`, `pnpm start`, `pnpm lint`, `pnpm audit --prod`.

## Testing

Two kinds of tests:

- **Unit tests (Vitest):** plain logic in `src/**/*.test.js`, run in Node.
  ```bash
  pnpm test          # once
  pnpm test:watch    # re-runs on save
  ```
- **End-to-end tests (Playwright):** a real browser clicks through a production build (`e2e/`), at desktop and phone size, in English and Hebrew. Includes the shopping flow up to the checkout form (never pays) and an accessibility check that every link and button has a name.
  ```bash
  pnpm exec playwright install chromium   # once, downloads the browser
  pnpm test:e2e                           # builds, starts on :3100, runs
  E2E_BASE_URL=https://… pnpm test:e2e    # run against a deployed site
  E2E_BASE_URL=$(scripts/preview-url.sh) pnpm test:e2e   # this commit's Vercel preview (push first)
  ```
  Preview links are private; the tests get through with `VERCEL_AUTOMATION_BYPASS_SECRET` from `.env.local`, sent only to the preview (never to Shopify).
  The build reads Shopify from `.env.local`. The tests create real (empty, harmless) Shopify carts but never send anything to Hyp.
  CI builds with Cloudflare's public "always fails" Turnstile test keys, so the checkout bot-check test runs there and no test can start a real payment.

**Before a pull request:** `pnpm lint && pnpm test && pnpm test:e2e`. CI runs the same once per change: on every pull request, and on `main` after a merge.

## Environment variables

Put these in `.env.local` (never commit it; `.env.example` lists the names), and in Vercel → Project → Settings → Environment Variables.

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` | Shopify store domain (`xxx.myshopify.com`) |
| `NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` | Storefront API token (public, read-only catalog + carts + customer login) |
| `SHOPIFY_ADMIN_ACCESS_TOKEN` | Admin API token from the **Inventory Manager** app. Scopes: `read_products`, `read_inventory`, `write_inventory`, `read_draft_orders`, `write_draft_orders`, `write_customers` |
| `HYP_TERMINAL_NUMBER`, `HYP_API_KEY`, `HYP_PASS_P` | Hyp Pay terminal credentials |
| `RESEND_API_KEY` | Sending contact-form emails |
| `CONTACT_FROM_EMAIL` | _Optional._ Sender for contact emails once your domain is verified in Resend |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | _Optional._ Cloudflare Turnstile "are you human" check on the contact form and checkout (Cloudflare → Turnstile). Without them both still work, protected only by a per-visitor limit (and a hidden trap field on the contact form). Real keys for **Production** only; for **Preview** use Cloudflare's public test keys `1x00000000000000000000AA` / `1x0000000000000000000000000000000AA` (the real widget only allows the live domain) |
| `SHOPIFY_WEBHOOK_TOKEN` | Long random secret for `/api/shopify-webhook` (instant product updates). Set up the Shopify side once with `node --env-file=.env.local scripts/shopify-webhooks.mjs --create` |
| `VERCEL_AUTOMATION_BYPASS_SECRET` | _Tests only._ Lets the end-to-end tests open private Vercel preview links (Vercel → Settings → Deployment Protection → Protection Bypass for Automation) |
| `CRON_SECRET` | Long random value (32+ characters) that locks the daily clean-up of abandoned checkouts (`/api/cron/cleanup-drafts`). Vercel sends it automatically; set it in Vercel for **Production** |
| `SITE_URL` | _Optional._ Where Hyp sends customers back after paying (defaults to the live site; set `http://localhost:3000` to test checkout locally) |

## How checkout works

1. The cart is a Shopify cart; its ID is kept in the browser.
2. **Checkout:** the cart's Checkout button opens `/checkout`, where the customer enters shipping details (free shipping, Israel + worldwide, guests allowed). The browser sends the cart ID and those details. The server validates them, prices the cart (₪ for Hebrew, $ for English), creates a Shopify **draft order** with the address (tag `hyp-pending`), and redirects to Hyp's payment page with the customer's details pre-filled. See `src/app/actions/createHypPayment.js`.
3. **After payment:** Hyp redirects to `/checkout/success`. The server verifies the payment with Hyp and checks the amount against the draft order. It then completes the draft order, so Shopify creates the real order (tag `hyp-paid`) and lowers stock. See `src/app/actions/handlePaymentSuccess.js`.
4. Abandoned checkouts leave open draft orders in Shopify Admin → Orders → Drafts. Once a day (03:00–04:00 UTC, `vercel.json` → `crons`) Vercel calls `/api/cron/cleanup-drafts`, which deletes the ones that are still open, tagged `hyp-pending`, and more than 7 days old (`src/lib/draftCleanup.js`). Drafts made by hand in Shopify have no such tag and are never touched. Vercel → Project → Settings → Cron Jobs shows each run.

## Other notes

- **Language:** saved in a `language` cookie so pages render in the right language on the server. First-time visitors see a language picker.
- **Customer login:** the Shopify customer token is kept in an httpOnly cookie by server actions (`src/app/actions/customer.js`).
- **Caching:** product data is cached for 60 seconds (`src/lib/catalog.js`). Shopify calls `/api/shopify-webhook` when products, stock or collections change, which clears it immediately.
- **Security headers:** see `next.config.mjs`. The Content-Security-Policy is enforced: a new outside script, font or image host must be added there.
- **CI:** `.github/workflows/ci.yml` runs audit, lint, unit tests, build and end-to-end tests on every push. The build needs no Shopify access (the Shopify client is created on first use, and the sitemap is made on request). The end-to-end tests need the two `NEXT_PUBLIC_SHOPIFY_*` values as GitHub repository secrets; Dependabot pull requests can't read them, so there the end-to-end tests are skipped: run `pnpm test:e2e` locally before merging one.

## Project docs

- `progress.md`: what has been done and why (read first)
- `todo.md`: what's left
- `report.md`: test results
- `upgrade.md`: original review and recommendations
- `docs/DEVLOG.md`: dated log of each change; `docs/DEBUG.md`: bugs and lessons; `docs/decisions/`: decision records (ADRs)
