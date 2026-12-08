// ─── Account errors never show technical text (#27) ───────────
// When Shopify fails unexpectedly, visitors get a plain failure (the
// page shows its own message) and the technical text only goes to logs.
import { describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "token" }), set: () => {}, delete: () => {} }),
}));
vi.mock("@/lib/shopifyQueries", () => {
  const fail = async () => {
    throw new Error("GraphQL error: internal details");
  };
  return { customerAccessTokenCreate: fail, customerCreate: fail, getCustomer: fail };
});

vi.mock("@/lib/shopifyAdmin", () => ({ deleteCustomer: vi.fn() }));
vi.mock("@/lib/email", () => ({ sendShopEmail: vi.fn() }));

const { loginCustomer, registerCustomer, updateCurrentCustomer } = await import("./customer");

describe("account actions on unexpected errors", () => {
  it("return no technical text", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const valid = { firstName: "A", lastName: "B", email: "a@b.co", password: "Secret123!" };
    for (const result of [
      await loginCustomer(valid),
      await registerCustomer(valid),
      await updateCurrentCustomer({ email: "new@b.co", currentPassword: "x" }),
    ]) {
      expect(result).toEqual({ success: false });
    }
    expect(console.error).toHaveBeenCalledWith(expect.any(String), "GraphQL error: internal details");
  });
});
