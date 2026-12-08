// ─── Account errors never show technical text (#27) ───────────
// When Shopify fails unexpectedly, visitors get a plain failure (the
// page shows its own message) and the technical text only goes to logs.
import { describe, expect, it, vi } from "vitest";

let visitorIp = "1.1.1.1";
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "token" }), set: () => {}, delete: () => {} }),
  headers: async () => new Headers({ "x-forwarded-for": visitorIp }),
}));
vi.mock("@/lib/shopifyQueries", () => {
  const fail = async () => {
    throw new Error("GraphQL error: internal details");
  };
  return { customerAccessTokenCreate: vi.fn(fail), customerCreate: vi.fn(fail), getCustomer: vi.fn(fail) };
});

vi.mock("@/lib/shopifyAdmin", () => ({ deleteCustomer: vi.fn() }));
vi.mock("@/lib/email", () => ({ sendShopEmail: vi.fn() }));

const { loginCustomer, registerCustomer, updateCurrentCustomer, deleteCustomerAccount } = await import("./customer");
const { getCustomer, customerAccessTokenCreate } = await import("@/lib/shopifyQueries");
const { sendShopEmail } = await import("@/lib/email");
const TOO_MANY = "Too many tries. Please wait a few minutes and try again.";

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

// ─── Limits (#27) ─────────────────────────────────────────────
describe("account limits", () => {
  it("allows 10 logins per visitor per 10 minutes, then refuses", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    visitorIp = "2.2.2.2";
    for (let i = 0; i < 10; i++) expect((await loginCustomer({ email: "a@b.co", password: "x" })).error).not.toBe(TOO_MANY);
    customerAccessTokenCreate.mockClear();
    expect(await loginCustomer({ email: "a@b.co", password: "x" })).toEqual({ success: false, error: TOO_MANY });
    expect(customerAccessTokenCreate).not.toHaveBeenCalled(); // Shopify isn't even asked
  });

  it("allows 5 sign-ups per visitor per 10 minutes", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    visitorIp = "3.3.3.3";
    const details = { firstName: "A", lastName: "B", email: "a@b.co", password: "x" };
    for (let i = 0; i < 5; i++) expect((await registerCustomer(details)).error).not.toBe(TOO_MANY);
    expect(await registerCustomer(details)).toEqual({ success: false, error: TOO_MANY });
  });

  it("sends the deletion-request email once per customer per day", async () => {
    getCustomer.mockResolvedValue({ id: "gid://shopify/Customer/9", email: "a@b.co", orders: { edges: [{}] } });
    for (let i = 0; i < 3; i++) expect(await deleteCustomerAccount()).toEqual({ success: false, requested: true });
    expect(sendShopEmail).toHaveBeenCalledOnce();
  });
});
