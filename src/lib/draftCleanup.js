// ─── Abandoned checkout clean-up rules ────────────────────────
// Every checkout creates a Shopify draft order tagged "hyp-pending".
// Paid ones become real orders; the rest stay as open drafts. These
// rules decide which drafts are safe to delete. Plain logic, so it
// can be unit-tested (the Shopify calls are in shopifyAdmin.js).

export const PENDING_TAG = "hyp-pending";
export const MAX_AGE_DAYS = 7;

// Drafts created before this moment are old enough to delete.
export function cutoffDate(now = new Date(), days = MAX_AGE_DAYS) {
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
}

// Only drafts the site created for a checkout, still open (never
// paid), and older than the cutoff. Anything else is kept, including
// drafts made by hand in Shopify Admin (they don't have the tag).
export function isAbandonedCheckout(draft, cutoff) {
  return (
    draft?.status === "OPEN" &&
    Array.isArray(draft.tags) &&
    draft.tags.includes(PENDING_TAG) &&
    !draft.tags.includes("hyp-paid") &&
    new Date(draft.createdAt) < cutoff
  );
}
