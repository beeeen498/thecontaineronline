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
  return { customerAccessTokenCreate: vi.fn(fail), customerCreate: vi.fn(fail), getCustomer: vi.fn(fail), customerResetByUrl: vi.fn() };
});

vi.mock("@/lib/shopifyAdmin", () => ({ deleteCustomer: vi.fn() }));
vi.mock("@/lib/email", () => ({ sendShopEmail: vi.fn() }));

const { loginCustomer, registerCustomer, updateCurrentCustomer, deleteCustomerAccount, resetCustomerPassword } = await import("./customer");
const { getCustomer, customerAccessTokenCreate, customerResetByUrl } = await import("@/lib/shopifyQueries");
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

describe("password reset", () => {
  const link = "https://ahuqq5-af.myshopify.com/account/reset/1/abc";

  it("checks the link and password before asking Shopify", async () => {
    visitorIp = "4.4.4.1";
    expect(await resetCustomerPassword({ resetUrl: "https://evil.example/account/reset/1/x", password: "Abcd1" }))
      .toEqual({ success: false, error: "Invalid reset link" });
    expect(await resetCustomerPassword({ resetUrl: link, password: "weak" }))
      .toEqual({ success: false, error: "Password does not meet requirements" });
    expect(customerResetByUrl).not.toHaveBeenCalled();
  });

  it("passes on Shopify's answer, and never asks for a login key", async () => {
    visitorIp = "4.4.4.2";
    customerResetByUrl.mockResolvedValueOnce({ customerUserErrors: [{ message: "Token expired" }] });
    expect(await resetCustomerPassword({ resetUrl: link, password: "Abcd1" })).toEqual({ success: false, error: "Token expired" });
    customerResetByUrl.mockResolvedValueOnce({ customer: { id: "gid://shopify/Customer/1" }, customerUserErrors: [] });
    expect(await resetCustomerPassword({ resetUrl: link, password: "Abcd1" })).toEqual({ success: true });
    expect(customerResetByUrl).toHaveBeenLastCalledWith(link, "Abcd1");
  });

  it("never says success when Shopify returns no answer or no customer (#85)", async () => {
    visitorIp = "4.4.4.5";
    customerResetByUrl.mockResolvedValueOnce(null);
    expect(await resetCustomerPassword({ resetUrl: link, password: "Abcd1" })).toMatchObject({ success: false });
    customerResetByUrl.mockResolvedValueOnce({ customer: null, customerUserErrors: [] });
    expect(await resetCustomerPassword({ resetUrl: link, password: "Abcd1" })).toMatchObject({ success: false });
  });

  it("hides technical errors", async () => {
    visitorIp = "4.4.4.3";
    vi.spyOn(console, "error").mockImplementation(() => {});
    customerResetByUrl.mockRejectedValueOnce(new Error("GraphQL error: internal details"));
    expect(await resetCustomerPassword({ resetUrl: link, password: "Abcd1" })).toEqual({ success: false });
  });

  it("allows 5 tries per visitor per 10 minutes", async () => {
    visitorIp = "4.4.4.4";
    for (let i = 0; i < 5; i++) await resetCustomerPassword({ resetUrl: "bad", password: "x" });
    expect(await resetCustomerPassword({ resetUrl: link, password: "Abcd1" })).toEqual({ success: false, error: TOO_MANY });
  });
});
