# Debug log

One entry per bug fixed: symptom, error, cause, fix, lesson. Newest first.

## 2026-12-08: expired reset link said "success" (#85)
- **Symptom:** after #84, submitting a new password with an expired or fake reset link went to the login page as if it had worked.
- **Error:** none shown; Shopify's refusal was silently ignored.
- **Cause:** the Storefront client's `client.request` returns `{ data, errors }` and doesn't throw on Shopify errors. `customerResetByUrl` returned only `data?.customerResetByUrl` (empty), and the new server action treated "no `customerUserErrors`" as success. The old browser code crashed on the empty answer, which happened to show "failed".
- **Fix:** `customerResetByUrl` throws when `errors` is set; the action reports success only when Shopify returns the customer's id. Tests for an empty answer and a missing customer.
- **Lesson:** decide success from a positive sign (the thing you asked for came back), never from "no error found"; and check how a library reports errors (context7) before relying on it.

## 2026-12-08: Hebrew login: gap in the email box, password typed from the right (#81)
- **Symptom:** in Hebrew, the login (and sign-up, reset) email box had a big empty gap on the left; the password was typed from the right while the email was typed from the left.
- **Error:** none (layout).
- **Cause:** `[dir="rtl"] &__input { padding-left: xl }` (room for the 👁 button) matched every input, also email, which has no button; the page is RTL, so the rule applied even to the email box set to `dir="ltr"`. Password inputs had no `dir="ltr"`.
- **Fix:** all password inputs `dir="ltr"`; the 👁 wrapper is `dir="ltr"`; the extra room only on inputs inside that wrapper; RTL padding rules removed. Browser test in Hebrew.
- **Lesson:** `[dir="rtl"] &` matches through any ancestor, so a `dir` on the element itself doesn't stop it; give room for a button only where the button is.

## 2026-12-08: real password-reset links said "Invalid Link" (#79)
- **Symptom:** clicking "reset password" in Shopify's email opened the site's reset page with "Invalid Link. The password reset link is invalid or has expired."
- **Error:** none; the page's own address check refused the link.
- **Cause:** #66 only allowed reset links on `NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN` (`the-container-8482.myshopify.com`) and thecontaineronline.com. Shopify's emails use the store's permanent address `ahuqq5-af.myshopify.com`: the same store under another name. The tests used made-up links, so they passed.
- **Fix:** allow the permanent address too (`src/lib/resetUrl.js`), with a test using the address from a real email.
- **Lesson:** when checking addresses that come from an outside service, test with one real example from that service, not only ones you made up.

## 2026-12-08: checkout on the preview asked for a security check that wasn't there (#48)
- **Symptom:** on the Vercel preview, "Pay" said "please complete the security check above the Pay button", but there was nothing to complete.
- **Error:** browser console: `[Cloudflare Turnstile] Error: 110200` (domain not authorized).
- **Cause:** the Cloudflare widget only allows `thecontaineronline.com`; previews run on `vercel.app`. The page also had no message for "the check couldn't run", and in Invisible mode there is never a box to complete.
- **Fix:** Preview uses Cloudflare's public "always passes" test keys (Production keeps the real ones); the server refuses if the live site ever runs with a test key. Both forms now say "the security check couldn't load, refresh or contact us" when Cloudflare fails, and "not finished yet, wait a few seconds" otherwise. Tests: `src/lib/turnstile.test.js`, `e2e/checkout-bot-check.spec.js`, `e2e/contact-form.spec.js`.
- **Lesson:** outside widgets are tied to domains: test them on every domain they run on, and give the visitor a way out when they fail to load.

## 2026-12-07: bots could flood Shopify with fake draft orders (#48)
- **Symptom:** (not yet seen, found in a security review) anyone could click "Pay" again and again; each click created a Shopify draft order.
- **Error:** none.
- **Cause:** checkout created the draft order before checking anything about the visitor: no human check, no limit per visitor.
- **Fix:** the server now checks Cloudflare Turnstile, then allows 5 checkouts per visitor per 10 minutes, and only then creates the draft. The daily clean-up reads and deletes all old drafts within one 50 s time limit. Tests: `src/app/actions/createHypPayment.test.js` (fails on the old code), `src/lib/draftCleanup.test.js`, `src/lib/turnstile.test.js`, `e2e/checkout-bot-check.spec.js` (CI builds with Cloudflare's "always fails" test keys so it really runs).
- **Lesson:** anything a visitor can trigger that creates data somewhere else (orders, emails, accounts) needs a human check and a limit before it runs. A test that skips itself in CI proves nothing: check that new tests actually run there.

## 2026-12-07: sitemap and clean-up tests failed only on Vercel previews
- **Symptom:** `e2e/sitemap.spec.js` and `e2e/cleanup-route.spec.js` passed locally but failed on the preview link.
- **Error:** non-200 status / missing products (Vercel's login page answered instead of the site).
- **Cause:** these tests used Playwright's `request` fixture, which doesn't go through the browser context's routes, so the Vercel bypass header was never added.
- **Fix:** `apiRequest(page)` in `e2e/fixtures.js`: open a page first (which sets Vercel's bypass cookie), then use `page.request`, which shares the cookies. Live site checked by hand meanwhile: sitemap lists 96 products, clean-up route refuses (503 until `CRON_SECRET` is set).
- **Lesson:** test helpers that add auth must cover every way a test makes requests; and read the full test summary, not just the last lines (my merge script missed the failure count and merged #43).

## 2026-12-07: Dependabot pull requests failed CI at the build
- **Symptom:** every Dependabot PR showed a red CI check.
- **Error:** `Failed to collect page data for /sitemap.xml` ← `Storefront API Client: a valid store domain ("undefined") must be provided`.
- **Cause:** Dependabot runs can't read repository secrets; `src/lib/shopify.js` created the Shopify client when the file loaded, and the sitemap was prerendered at build time, so the build needed Shopify.
- **Fix:** client created on first use with a clear "missing …" error; sitemap waits for a request (`await connection()`); CI skips e2e without secrets. Reproduced by building a clean copy without the keys.
- **Lesson:** don't connect to outside services when a module loads; the build should not depend on them.

## 2026-12-07: "No more in stock" message had no style
- **Symptom:** the message showed in the default font/size instead of small grey italics.
- **Error:** none.
- **Cause:** `&__max-stock` was nested inside `&__quantity` in `CartDrawer.scss`, so it compiled to `.cart-drawer__quantity__max-stock`, a class nothing uses.
- **Fix:** moved it up one level (`.cart-drawer__max-stock`).
- **Lesson:** in BEM + SCSS, `&__x` inside another `&__y` doubles the element name; keep elements at the block's level.

## 2026-12-07: email and phone jumbled while typing in Hebrew
- **Symptom:** in the Hebrew contact form, `+972-55-…` and `name@site.com` showed in the wrong order while typing.
- **Error:** none.
- **Cause:** the inputs were `dir="rtl"` in Hebrew; numbers and addresses are left-to-right text.
- **Fix:** `dir="ltr"` on email and phone, with `text-align: right` in the Hebrew form so they still line up (same as checkout).
- **Lesson:** emails, phone numbers, URLs and codes are always `dir="ltr"`, whatever the page language.

## 2026-12-07: decimal prices would be charged rounded
- **Symptom:** (not yet seen, all prices are whole) a ₪49.90 item would be charged ₪50 while the order said ₪49.90.
- **Error:** none.
- **Cause:** `parseIsraelPrice` / `parseGlobalPrice` used `Math.round`.
- **Fix:** round to cents only (`toMoney`), send Hyp 2 decimals when needed (`toHypAmount`). Unit tests in `src/lib/price.test.js` cover ₪49.90 and float sums like 49.9 × 3.
- **Lesson:** money is rounded to cents, never to whole units, and summed with rounding at each step to avoid float noise.

## 2026-12-07: cart test failed only on the Vercel preview
- **Symptom:** add-to-cart never filled the cart drawer when testing the preview link; fine on localhost.
- **Error:** `blocked by CORS policy: Request header field x-vercel-set-bypass-cookie is not allowed by Access-Control-Allow-Headers` (Shopify Storefront API).
- **Cause:** Playwright's `extraHTTPHeaders` adds headers to *every* request, including the browser's calls to Shopify, whose CORS check rejects unknown headers (and the secret was being sent to Shopify).
- **Fix:** add the bypass headers with `context.route` only for the preview's own origin (`e2e/fixtures.js`).
- **Lesson:** scope secrets and custom headers to the host that needs them.
## 2026-12-07: Facebook icons did nothing
- **Symptom:** clicking the Facebook icon (home page, footer) reloaded the current page in a new tab.
- **Error:** none.
- **Cause:** `href=""` placeholders were never filled in.
- **Fix:** real page URL in `src/lib/socialLinks.js`, used by both icons. Used the page's real address, not the `facebook.com/share/…` link, which only redirects.
- **Lesson:** keep outside URLs in one module, and test that links have real targets (`e2e/social-links.spec.js`).
