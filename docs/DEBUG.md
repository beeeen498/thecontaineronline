# Debug log

One entry per bug fixed: symptom, error, cause, fix, lesson. Newest first.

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
