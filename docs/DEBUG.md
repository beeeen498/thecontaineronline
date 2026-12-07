# Debug log

One entry per bug fixed: symptom, error, cause, fix, lesson. Newest first.

## 2026-12-07: decimal prices would be charged rounded
- **Symptom:** (not yet seen, all prices are whole) a ₪49.90 item would be charged ₪50 while the order said ₪49.90.
- **Error:** none.
- **Cause:** `parseIsraelPrice` / `parseGlobalPrice` used `Math.round`.
- **Fix:** round to cents only (`toMoney`), send Hyp 2 decimals when needed (`toHypAmount`). Unit tests in `src/lib/price.test.js` cover ₪49.90 and float sums like 49.9 × 3.
- **Lesson:** money is rounded to cents, never to whole units, and summed with rounding at each step to avoid float noise.

## 2026-12-07: Facebook icons did nothing
- **Symptom:** clicking the Facebook icon (home page, footer) reloaded the current page in a new tab.
- **Error:** none.
- **Cause:** `href=""` placeholders were never filled in.
- **Fix:** real page URL in `src/lib/socialLinks.js`, used by both icons. Used the page's real address, not the `facebook.com/share/…` link, which only redirects.
- **Lesson:** keep outside URLs in one module, and test that links have real targets (`e2e/social-links.spec.js`).
