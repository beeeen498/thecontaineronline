// ─── Product address check ────────────────────────────────────
// A Shopify product handle: letters (any language), digits and
// dashes, up to 255 characters. Other /item/<...> addresses are
// answered with "not found" without asking Shopify (or caching junk).
const HANDLE_RE = /^[\p{L}\p{N}][\p{L}\p{N}-]{0,254}$/u;

export function isProductHandle(value) {
  if (typeof value !== "string") return false;
  let handle = value;
  try {
    handle = decodeURIComponent(value);
  } catch {
    return false;
  }
  return HANDLE_RE.test(handle);
}
