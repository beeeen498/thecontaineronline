import { describe, expect, it } from "vitest";
import { withoutPrivateQuery } from "./analytics";

describe("withoutPrivateQuery", () => {
  it("drops the private part of the success and reset pages", () => {
    expect(withoutPrivateQuery({ url: "https://x.com/checkout/success?Id=1&CCode=0&Amount=89" }).url).toBe(
      "https://x.com/checkout/success",
    );
    expect(withoutPrivateQuery({ url: "https://x.com/account/reset/confirm?reset_url=secret" }).url).toBe(
      "https://x.com/account/reset/confirm",
    );
  });

  it("leaves other pages alone", () => {
    const event = { url: "https://x.com/art?category=vases" };
    expect(withoutPrivateQuery(event)).toBe(event);
  });
});
