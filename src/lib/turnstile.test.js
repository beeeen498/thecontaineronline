import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "./turnstile";

// When only one of the two Cloudflare keys is set, the logs must say
// which one is missing (names only, never values).
describe("verifyTurnstile setup", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("skips the check silently when neither key is set", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await verifyTurnstile(undefined, "1.2.3.4")).toBe(true);
    expect(error).not.toHaveBeenCalled();
  });

  it("names the missing secret key", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site-key");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await verifyTurnstile(undefined, "1.2.3.4")).toBe(true);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("missing TURNSTILE_SECRET_KEY"));
  });

  it("names the missing site key, and still refuses a missing token", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await verifyTurnstile(undefined, "1.2.3.4")).toBe(false);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("missing NEXT_PUBLIC_TURNSTILE_SITE_KEY"));
  });

  it("refuses everything when the live site has a Cloudflare test key", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "1x0000000000000000000000000000000AA");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn());
    expect(await verifyTurnstile("any-token", "1.2.3.4")).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("test key on the live site"));
  });
});
