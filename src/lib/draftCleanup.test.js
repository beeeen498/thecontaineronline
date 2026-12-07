import { describe, it, expect, vi } from "vitest";
import { cutoffDate, isAbandonedCheckout, deadline, readAllPages, deleteDrafts } from "@/lib/draftCleanup";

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

describe("deadline", () => {
  it("is out of time only after the budget has passed", () => {
    let now = 1000;
    const outOfTime = deadline(50, () => now);
    now = 1050;
    expect(outOfTime()).toBe(false);
    now = 1051;
    expect(outOfTime()).toBe(true);
  });
});

// Three pages of drafts, the way Shopify returns them
const pages = {
  null: { nodes: [{ id: 1 }, { id: 2 }], pageInfo: { hasNextPage: true, endCursor: "p2" } },
  p2: { nodes: [{ id: 3 }], pageInfo: { hasNextPage: true, endCursor: "p3" } },
  p3: { nodes: [{ id: 4 }], pageInfo: { hasNextPage: false, endCursor: "p3" } },
};

describe("readAllPages", () => {
  it("reads every page", async () => {
    const result = await readAllPages(async (after) => pages[after], () => false);
    expect(result).toEqual({ items: [{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }], complete: true });
  });

  it("stops after the current page when out of time", async () => {
    const result = await readAllPages(async (after) => pages[after], () => true);
    expect(result).toEqual({ items: [{ id: 1 }, { id: 2 }], complete: false });
  });
});

describe("deleteDrafts", () => {
  const drafts = [1, 2, 3].map((n) => ({ id: n, name: `#D${n}` }));

  it("deletes each draft and counts failures", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const deleteOne = async (id) => {
      if (id === 2) throw new Error("Shopify said no");
    };
    expect(await deleteDrafts(drafts, deleteOne, () => false)).toEqual({
      deleted: ["#D1", "#D3"],
      failed: ["#D2"],
      left: 0,
    });
  });

  it("leaves the rest for tomorrow when out of time", async () => {
    let calls = 0;
    const outOfTime = () => calls >= 1;
    const deleteOne = async () => {
      calls++;
    };
    expect(await deleteDrafts(drafts, deleteOne, outOfTime)).toEqual({ deleted: ["#D1"], failed: [], left: 2 });
  });
});
