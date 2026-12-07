// ─── Cloudflare Turnstile: server-side check (server only) ────
// Confirms the "are you human" token from the contact form and the
// checkout with Cloudflare. Keys come from Cloudflare → Turnstile →
// your widget, and both must be set (or neither):
//   NEXT_PUBLIC_TURNSTILE_SITE_KEY  (browser, shows the widget)
//   TURNSTILE_SECRET_KEY            (server, verifies the token)
// Without them the check is skipped, so the forms still work before
// the keys are set (the per-visitor limit still applies).

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
// Cloudflare's public test keys (1x…, 2x…, 3x… then zeros) are fine on
// previews and in CI, never on the live site: they let any bot through.
const TEST_KEY_RE = /^[123]x0{20}/;

export function isTurnstileEnabled() {
  return Boolean(process.env.TURNSTILE_SECRET_KEY);
}

// Returns true when the token is genuine (or Turnstile isn't set up).
export async function verifyTurnstile(token, ip) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!secret) {
    if (siteKey) console.error("Turnstile is half set up: missing TURNSTILE_SECRET_KEY, so the human check is skipped");
    return true;
  }
  if (!siteKey) {
    console.error("Turnstile is half set up: missing NEXT_PUBLIC_TURNSTILE_SITE_KEY, so pages can't show the check and every try is refused");
  }
  if (process.env.VERCEL_ENV === "production" && [secret, siteKey].some((key) => TEST_KEY_RE.test(key || ""))) {
    console.error("Turnstile test key on the live site: set the real TURNSTILE_SECRET_KEY and NEXT_PUBLIC_TURNSTILE_SITE_KEY for Production");
    return false;
  }
  if (typeof token !== "string" || !token || token.length > 2048) return false;

  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);

    const response = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("Turnstile verify HTTP", response.status);
      return false;
    }
    const result = await response.json();
    if (!result.success) {
      console.error("Turnstile refused:", (result["error-codes"] || []).join(", "));
    }
    return result.success === true;
  } catch (error) {
    console.error("Turnstile verify error:", error.message);
    return false;
  }
}
