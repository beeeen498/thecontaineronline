import { describe, expect, it } from "vitest";
import { paymentMatchesDraft } from "./paymentMatch";

const draft = (attrs = {}, tags = ["hyp-pending"]) => ({
  tags,
  customAttributes: Object.entries({ hyp_amount: "89.00", hyp_currency: "ILS", ...attrs }).map(
    ([key, value]) => ({ key, value }),
  ),
});

describe("paymentMatchesDraft (#19)", () => {
  it("matches when the paid amount equals the stored amount", () => {
    expect(paymentMatchesDraft(draft(), "89")).toBe(true);
    expect(paymentMatchesDraft(draft({ hyp_amount: "49.90" }), "49.9")).toBe(true);
  });

  it("refuses a different amount", () => {
    expect(paymentMatchesDraft(draft(), "1")).toBe(false);
  });

  it("refuses when the stored amount is missing (the bug)", () => {
    const noAmount = { tags: ["hyp-pending"], customAttributes: [{ key: "hyp_currency", value: "ILS" }] };
    expect(paymentMatchesDraft(noAmount, "89")).toBe(false);
  });

  it("refuses a missing paid amount, currency or pending tag", () => {
    expect(paymentMatchesDraft(draft(), undefined)).toBe(false);
    expect(paymentMatchesDraft(draft({ hyp_currency: "" }), "89")).toBe(false);
    expect(paymentMatchesDraft(draft({}, []), "89")).toBe(false);
  });
});
