# To-do

Work happens on one branch per task, merged by pull request · Full details for each item are in [upgrade.md](upgrade.md) · Log: [docs/DEVLOG.md](docs/DEVLOG.md)

## Before merging `security-fixes` into `main`
- [ ] **Check Hyp's dashboard first:** where are the success / error return pages set? (Hyp's docs say it's a terminal setting, so our `SuccessUrl` might be ignored and Hyp might always return to the live site.)
- [ ] **Full checkout test** (`pnpm dev`, with `SITE_URL=http://localhost:3000` added to `.env.local` so Hyp returns to your machine)
  - [ ] Cart → Checkout opens the shipping form; fill it in (use a **Hebrew name** in one test) → Hyp page shows your details pre-filled
  - [ ] Logged in: the form is pre-filled with your account details
  - [ ] Hebrew: add an item → Checkout → Hyp page shows the right ₪ amount
  - [ ] English: add an item → Checkout → Hyp page shows the right $ amount
  - [ ] Shopify Admin → Orders → Drafts shows a `hyp-pending` draft order with the right items
  - [ ] Pay for a cheap item (then refund in Hyp), or use a Hyp test terminal if available
  - [ ] Success page shows "Payment Successful" and the cart is cleared
  - [ ] Shopify shows a real order tagged `hyp-paid`, with the Hyp transaction in the note, and stock went down
  - [ ] The order has the shipping address, email, phone, "Free shipping", and total = amount paid
  - [ ] Refresh the success page → still success, no duplicate order
  - [ ] Cancel on the Hyp page → "Payment Failed" page, no order created
- [x] Merge into `main` and deploy (pushed 2026-11-23, `dda7c97`) — paid test still to do on the live site

## Your part (2026-12-07 work)
None of these checks can break the site. Do the **paid test first**: it's the only thing no automatic test covers.

**Settings**
- [ ] **Vercel → Settings → Environment Variables:** add `CRON_SECRET` (40+ random letters and numbers, no symbols) for **Production** only, then redeploy. Keep it only in Vercel, not in `.env.local`. Until then the daily draft clean-up refuses to run (503)
- [ ] Next day: Vercel → Settings → Cron Jobs shows a run of `/api/cron/cleanup-drafts` with status 200

**Payment (first!)**
- [ ] **Real paid test:** buy a cheap item → in Shopify the order is tagged `hyp-paid` and stock went down → refund it in Hyp. Once with a Hebrew name. If anything looks wrong, stop and send Claude what you saw

**Phone (iPhone or Galaxy; each in Hebrew and English)**
- [ ] Home: the Facebook icon at the top and in the footer opens the page
- [ ] Store: prices show ₪1,200 / $350; tapping a product opens it
- [ ] Product: "You May Also Like" prices have ₪/$; items in the cart show "In Cart"
- [ ] Product: photo arrows work (Hebrew: "previous" on the right); tapping the photo opens it large
- [ ] Cart: +/− easy to tap, scrolling the cart doesn't move the page, checkout button not hidden under the browser's bottom bar
- [ ] Checkout form: prices show ₪ or $
- [ ] Login / register / reset password: "Go" on the keyboard submits
- [ ] Account (logged in): order history shows the right currency and a Hebrew status; updating email/password works
- [ ] Contact form (Hebrew): `+972-55-…` and the email read correctly; button says "שולח…" then "ההודעה נשלחה!"
- [ ] Menu (☰) and store Filters open and close
- [ ] Reduce motion on (iPhone: Settings → Accessibility → Motion → Reduce Motion; Galaxy: Settings → Accessibility → Visibility enhancements → Remove animations): the home video stays still
- [ ] Galaxy: test in both Chrome and Samsung Internet

**iPhone only (borrow one for 5 minutes)**
- [ ] Tapping a login box doesn't zoom the page in
- [ ] Cart checkout button isn't hidden under Safari's bottom bar

**Computer, keyboard only**
- [ ] Tab: "Skip to content" appears first, then each Tab shows an outline
- [ ] Enter on a product card opens it; Cmd-click opens it in a new tab
- [ ] Product page: Tab to the photo, Enter opens it, Escape closes it
- [ ] Cart: open it, Escape closes it

## Right after deploying (only work on the live domain)
- [ ] GitHub → Actions: the first CI run (audit, lint, build) is green
- [x] Contact form works on the live site (message received); Turnstile switched to **Invisible** mode in Cloudflare
- [x] Instant product updates turned on (5 Shopify webhooks → `https://thecontaineronline.com/api/shopify-webhook`)
- [ ] Edit a product's title in Shopify → the site shows it within seconds
- [x] Negishot accessibility widget appears and works (it only loads on thecontaineronline.com, not on localhost)
- [x] Main domain set in Vercel: `thecontaineronline.com`; `www` redirects to it (308)
- [x] **CSP enforced** (2026-11-23) after a clean live console. If something stops loading after adding a new outside service, add its domain in `next.config.mjs`. Earlier note: the only report-only message was Negishot's fonts (`media.getmood.io`, now allowed). After this deploy, check once more → no `[Report Only]` messages → switch the CSP to enforced (`next.config.mjs`). Ignore messages from `normal?lang=…` (inside Cloudflare's box) and Negishot's `ajax.php` CORS error (their server; the widget works)

## Next steps (from upgrade.md)
- [ ] **Step 3 (your part):** verify your domain in Resend (DNS is at **GoDaddy**; use Resend's **Auto configure**, and check that it only *adds* records), then add `CONTACT_FROM_EMAIL="The Container <contact@thecontaineronline.com>"` to `.env.local` and Vercel
- [ ] Optional: move to Shopify Customer Account API (newer login system, Shopify-hosted login page)

## Open questions / follow-ups
- [ ] Two buyers paying for the same one-of-a-kind item at the same moment could both succeed: add rate limiting + a short stock hold later (see report.md)
- [ ] Optional: Shopify's suggestions for Inventory Manager (IP restrictions, expiring access tokens)

## Later (no rush, the site works correctly as is)
- [ ] **Meta Pixel** (Facebook ads tracking): load only after the cookie banner's Accept; allow Facebook's domains in the CSP; track ViewContent, AddToCart, InitiateCheckout, Purchase (with amount). Needs the **Pixel ID** from Meta Events Manager. Shopify's Facebook app can't see purchases, because checkout goes through Hyp
- [ ] **VAT (ask your accountant): עוסק פטור or עוסק מורשה?** Exempt dealer → tax-exempt orders are exactly right. Licensed dealer → still fine; optionally switch Shopify to "prices include tax" so reports show the VAT (needs a small code change). Orders are created tax-exempt so the total matches the price paid. Alternative: Shopify Settings → Taxes → "All prices include tax" (orders then show VAT inside the price). See report.md.

## Done
- [x] 2026-12-07: tests (Vitest + Playwright, also on Vercel previews), Facebook links, prices (decimals + one format), account forms, contact form, cart drawer, keyboard/screen-reader access (3 parts), build without Shopify keys, dependency updates (Next 16.5.0), daily clean-up of abandoned drafts. PRs #31–#45, see docs/DEVLOG.md
- [x] Product photos load straight from Shopify's CDN (resized, WebP) instead of Vercel's image optimizer, whose plan limit was blocking new photos with 402 (2026-11-26)
- [x] Store pages: in-stock items first, out-of-stock last, each group in the collection's drag-and-drop order from Shopify (2026-11-26)
- [x] Site-wide scrolling banner at the top ("FREE SHIPPING · 100% LEGIT"), replacing the About section's marquee; About grid keeps its shape (2026-11-26)
- [x] Contact form: Cloudflare Turnstile human check (keys added to Vercel 2026-11-23); for local use, add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` to `.env.local` (optional)
- [x] Instant product updates: `/api/shopify-webhook` + setup script; `SHOPIFY_WEBHOOK_TOKEN` in `.env.local` and Vercel
- [x] Decided: English (USD) orders stay recorded in ₪ in Shopify; the real $ amount is in the order's `hyp_amount` / `hyp_currency` attributes
- [x] Decided: variants always share one price, so "charged the lowest price" never matters
- [x] GitHub repository secrets added for CI (2026-11-23); first CI run happens when the branch is pushed
- [x] Browser check on a local production build (2026-11-23): language picker + switching, all pages, cart, checkout form (both languages, phone view), "Current password" field; console has no CSP messages (only the Vercel Analytics script, which exists only on Vercel)
- [x] Cart: **+** greyed out when the cart already holds all the stock (was clickable, then said "No more in stock")
- [x] Shipping details at checkout: new `/checkout` page (address form + order summary), saved on the Shopify order, pre-fills Hyp's page; free shipping, Israel + worldwide, guest checkout (live-tested, report.md)
- [x] Upgrade Next.js 16.4.6 / React 19.3.1, `pnpm audit` clean (#5)
- [x] Remove logs that exposed Hyp keys (#4): key rotation not needed, no sales were made
- [x] Server-side checkout with Shopify draft orders (#1, #2, #3, #6, #7, #13, #14, #15)
- [x] Add draft order permissions to the Inventory Manager app
- [x] Quick test: create/read/delete a draft order through the site's code
- [x] Retest steps 1–2, fixed the stock-hold bug and made the Hyp return address configurable (report.md)
- [x] Step 3: contact form hardened (escaping, server validation, honeypot, rate limit, error message) (#8)
- [x] Step 3: security headers; full CSP in report-only mode (#10, #11)
- [x] Step 4: pages rendered on the server in the visitor's language (language cookie) (#9)
- [x] Step 4: 60-second product cache, sitemap refreshes, cart loads only its own products (#17, #18)
- [x] Step 4: missing product pages: kept loading screen, `noindex` instead of 404 (decided)
- [x] Step 5: customer token in httpOnly cookie via server actions (#12)
- [x] Step 5: lint clean (0 problems), CI + Dependabot, removed `package-lock.json`, README rewritten (#19–24)
- [x] "Delete account" fixed: Admin API delete; accounts with orders → emailed deletion request; `write_customers` added
- [x] Live account test: register/login/reload/email+password change/logout/delete all pass; fixed 2 logout bugs
