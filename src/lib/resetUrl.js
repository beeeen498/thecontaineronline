// ─── Password-reset link check ────────────────────────────────
// The reset page gets Shopify's reset address in its own link
// (?reset_url=...). Only addresses on this shop are accepted: the
// Shopify store domain or the site's domain, path /account/reset/.
// (Shopify checks the token too; this stops other addresses early.)
const SITE_HOSTS = ["thecontaineronline.com", "www.thecontaineronline.com"];

export function isShopResetUrl(value, storeDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN) {
  if (typeof value !== "string" || value.length > 2000) return false;
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  const hosts = storeDomain ? [storeDomain, ...SITE_HOSTS] : SITE_HOSTS;
  return url.protocol === "https:" && hosts.includes(url.hostname) && url.pathname.startsWith("/account/reset/");
}
