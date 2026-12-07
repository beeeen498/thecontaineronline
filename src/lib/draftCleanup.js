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

// ─── Time limit ───────────────────────────────────────────────
// Vercel stops the clean-up after 60 s. It stops itself after 50 s,
// and whatever is left is done the next day.
export const TIME_BUDGET_MS = 50 * 1000;

// Returns a function that tells whether the time is up.
export function deadline(budgetMs = TIME_BUDGET_MS, clock = Date.now) {
  const end = clock() + budgetMs;
  return () => clock() > end;
}

// ─── Reading page by page ─────────────────────────────────────
// `fetchPage(after)` returns one page: { nodes, pageInfo }. Reads
// pages until the last one, or until the time is up.
export async function readAllPages(fetchPage, outOfTime) {
  const items = [];
  let after = null;
  do {
    const { nodes, pageInfo } = await fetchPage(after);
    items.push(...nodes);
    after = pageInfo.hasNextPage ? pageInfo.endCursor : null;
  } while (after && !outOfTime());
  return { items, complete: !after };
}

// ─── Deleting until the time is up ────────────────────────────
export async function deleteDrafts(drafts, deleteOne, outOfTime) {
  const deleted = [];
  const failed = [];
  for (const draft of drafts) {
    if (outOfTime()) break;
    try {
      await deleteOne(draft.id);
      deleted.push(draft.name);
    } catch (err) {
      console.error("Draft clean-up: could not delete", draft.name, err.message);
      failed.push(draft.name);
    }
  }
  return { deleted, failed, left: drafts.length - deleted.length - failed.length };
}
