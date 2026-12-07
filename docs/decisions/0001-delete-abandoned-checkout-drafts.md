# 1. Delete abandoned checkout drafts after 7 days

Date: 2026-12-07 · Status: accepted (approved by Ben)

## Context
Checkout creates a Shopify draft order (tag `hyp-pending`) before sending the shopper to Hyp. Paid drafts become real orders; unpaid ones stay open in Shopify Admin forever.

## Decision
A daily Vercel Cron job deletes drafts that are **open**, tagged **`hyp-pending`**, not tagged `hyp-paid`, and **older than 7 days**. Drafts without the tag (made by hand) are never touched. The route is locked with `CRON_SECRET`.

## Consequences
- Shopify Admin stays tidy with no manual work.
- A shopper who pays more than 7 days after starting checkout would find their draft gone and the payment would not be matched. Hyp payment pages are used within minutes, so this is very unlikely; the threshold can be raised in `src/lib/draftCleanup.js`.
- Hobby plan: once a day at most, any time within the scheduled hour.
