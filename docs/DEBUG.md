# Debug log

One entry per bug fixed: symptom, error, cause, fix, lesson. Newest first.

## 2026-12-07: Facebook icons did nothing
- **Symptom:** clicking the Facebook icon (home page, footer) reloaded the current page in a new tab.
- **Error:** none.
- **Cause:** `href=""` placeholders were never filled in.
- **Fix:** real page URL in `src/lib/socialLinks.js`, used by both icons. Used the page's real address, not the `facebook.com/share/…` link, which only redirects.
- **Lesson:** keep outside URLs in one module, and test that links have real targets (`e2e/social-links.spec.js`).
