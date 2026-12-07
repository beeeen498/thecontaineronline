import { describe, it, expect } from "vitest";
import { cutoffDate, isAbandonedCheckout } from "@/lib/draftCleanup";

const now = new Date("2026-12-07T03:00:00Z");
const cutoff = cutoffDate(now); // 2026-11-30T03:00:00Z
const draft = (overrides) => ({
  status: "OPEN",
  tags: ["hyp-pending"],
  createdAt: "2026-11-20T10:00:00Z",
  ...overrides,
});

describe("cutoffDate", () => {
  it("is 7 days before now", () => {
    expect(cutoff.toISOString()).toBe("2026-11-30T03:00:00.000Z");
  });
});

describe("isAbandonedCheckout", () => {
  it("deletes an open site checkout older than 7 days", () => {
    expect(isAbandonedCheckout(draft(), cutoff)).toBe(true);
  });
  it("keeps a checkout from the last 7 days (the shopper may still pay)", () => {
    expect(isAbandonedCheckout(draft({ createdAt: "2026-12-01T00:00:00Z" }), cutoff)).toBe(false);
  });
  it("keeps drafts made by hand in Shopify (no hyp-pending tag)", () => {
    expect(isAbandonedCheckout(draft({ tags: [] }), cutoff)).toBe(false);
    expect(isAbandonedCheckout(draft({ tags: ["wholesale"] }), cutoff)).toBe(false);
  });
  it("keeps paid or completed drafts", () => {
    expect(isAbandonedCheckout(draft({ tags: ["hyp-pending", "hyp-paid"] }), cutoff)).toBe(false);
    expect(isAbandonedCheckout(draft({ status: "COMPLETED" }), cutoff)).toBe(false);
    expect(isAbandonedCheckout(draft({ status: "INVOICE_SENT" }), cutoff)).toBe(false);
  });
  it("keeps anything it can't read", () => {
    expect(isAbandonedCheckout(undefined, cutoff)).toBe(false);
    expect(isAbandonedCheckout(draft({ tags: undefined }), cutoff)).toBe(false);
  });
});
