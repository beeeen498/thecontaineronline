import { describe, expect, it } from "vitest";
import { clientIp, createRateLimiter } from "./rateLimit";

describe("createRateLimiter", () => {
  it("allows `max` tries, then blocks until the window passes", () => {
    const isLimited = createRateLimiter({ windowMs: 1000, max: 2 });
    expect(isLimited("a", 0)).toBe(false);
    expect(isLimited("a", 100)).toBe(false);
    expect(isLimited("a", 200)).toBe(true);
    expect(isLimited("a", 1101)).toBe(false); // first try has expired
  });

  it("counts each visitor separately", () => {
    const isLimited = createRateLimiter({ windowMs: 1000, max: 1 });
    expect(isLimited("a", 0)).toBe(false);
    expect(isLimited("b", 0)).toBe(false);
    expect(isLimited("a", 1)).toBe(true);
  });
});

describe("clientIp", () => {
  it("takes the first address from x-forwarded-for", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
  });
  it("falls back to x-real-ip, then 'unknown'", () => {
    expect(clientIp(new Headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
