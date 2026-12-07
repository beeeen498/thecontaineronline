// ─── Rate limit: at most `max` tries per visitor per window ───
// In-memory, so it resets when the server restarts and each Vercel
// instance counts on its own. A backup behind Cloudflare Turnstile,
// enough to stop casual scripted abuse.
export function createRateLimiter({ windowMs, max, maxVisitors = 5000 }) {
  const recent = new Map();

  return function isRateLimited(key, now = Date.now()) {
    const hits = (recent.get(key) || []).filter((t) => now - t < windowMs);
    if (hits.length >= max) {
      recent.set(key, hits);
      return true;
    }
    hits.push(now);
    recent.set(key, hits);
    if (recent.size > maxVisitors) recent.clear(); // keep memory bounded
    return false;
  };
}

// The visitor's IP address from the request headers (Vercel sets them).
export function clientIp(headers) {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}
