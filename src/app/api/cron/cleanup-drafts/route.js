// ─── Daily clean-up of abandoned checkouts ────────────────────
// Vercel calls this once a day (vercel.json → crons) and sends
// "Authorization: Bearer <CRON_SECRET>". It deletes the Shopify draft
// orders left by checkouts that were never paid, once they are more
// than 7 days old (rules: src/lib/draftCleanup.js).
//
// Setup: CRON_SECRET (long random value) in Vercel → Settings →
// Environment Variables, Production. Without it this route refuses.
import { timingSafeEqual } from "node:crypto";
import { listOldPendingDrafts, deleteDraftOrder } from "@/lib/shopifyAdmin";
import { cutoffDate, isAbandonedCheckout } from "@/lib/draftCleanup";

export const dynamic = "force-dynamic"; // run on every call, never cached
export const maxDuration = 60; // seconds Vercel lets this run

// Stop deleting a little before Vercel's limit; the rest go tomorrow.
const TIME_BUDGET_MS = 50 * 1000;

function authorized(header, secret) {
  const a = Buffer.from(header || "");
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32) {
    console.error("Draft clean-up is not set up: missing CRON_SECRET (32+ characters)");
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  if (!authorized(request.headers.get("authorization"), secret)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const cutoff = cutoffDate();
  let candidates;
  try {
    candidates = await listOldPendingDrafts(cutoff);
  } catch (err) {
    console.error("Draft clean-up: could not list drafts:", err.message);
    return Response.json({ error: "shopify_failed" }, { status: 502 });
  }

  const started = Date.now();
  const toDelete = candidates.filter((d) => isAbandonedCheckout(d, cutoff));
  const deleted = [];
  const failed = [];
  for (const draft of toDelete) {
    if (Date.now() - started > TIME_BUDGET_MS) break;
    try {
      await deleteDraftOrder(draft.id);
      deleted.push(draft.name);
    } catch (err) {
      console.error("Draft clean-up: could not delete", draft.name, err.message);
      failed.push(draft.name);
    }
  }

  const left = toDelete.length - deleted.length - failed.length;
  console.log(
    `Draft clean-up: deleted ${deleted.length} (${deleted.join(", ") || "none"}), failed ${failed.length}` +
      (left ? `, ${left} left for tomorrow (out of time)` : ""),
  );
  return Response.json({ deleted, failed, left }, { status: failed.length ? 207 : 200 });
}
