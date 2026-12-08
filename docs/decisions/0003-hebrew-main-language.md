# 3. Hebrew is the main language

Date: 2026-12-08 · Status: accepted (Ben) · Issue #60

## Context
Almost all buyers are in Israel. Visitors without a language cookie (new visitors and Google) got English, so Google only knew the English site.

## Decision
- No language cookie → Hebrew, right-to-left; the language picker still shows on top for new visitors.
- SEO meta tags (title, description, Open Graph) follow the page's language; texts live in `src/translations/index.js` → `seo`. Site name in Hebrew: "הקונטיינר".
- Product pages: Hebrew name/description from Shopify (English if empty); Google product data in ₪ on Hebrew pages, $ on English.

## Alternatives not chosen
- Separate addresses per language (`/he/...`, `/en/...`) so Google sees both: the proper long-term fix, but a much bigger change. Revisit if international sales matter.

## Consequences
- Google indexes the Hebrew site; English pages are rarely indexed.
- A visitor who chose English keeps English (cookie), including English meta tags.
