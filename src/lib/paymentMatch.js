// ─── Does a Hyp payment match its pending draft order? ────────
// Plain logic, so it can be unit-tested. Every check must pass: a
// missing or broken value means "no match", never "OK".
import { PENDING_TAG } from "@/lib/draftCleanup";

const CURRENCIES = new Set(["ILS", "USD"]);

export function paymentMatchesDraft(draftOrder, paidAmount) {
  if (!draftOrder?.tags?.includes(PENDING_TAG)) return false;
  const attrs = Object.fromEntries(
    (draftOrder.customAttributes || []).map(({ key, value }) => [key, value]),
  );
  if (!CURRENCIES.has(attrs.hyp_currency)) return false;
  const expected = parseFloat(attrs.hyp_amount);
  const paid = parseFloat(paidAmount);
  return Number.isFinite(expected) && Number.isFinite(paid) && Math.abs(paid - expected) <= 0.01;
}
