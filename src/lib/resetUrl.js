// ─── Password-reset link check ────────────────────────────────
// The reset page gets Shopify's reset address in its own link
// (?reset_url=...). Only addresses on this shop are accepted: the
// Shopify store domain or the site's domain, path /account/reset/.
// (Shopify checks the token too; this stops other addresses early.)
// The store's permanent Shopify address: Shopify's reset emails use it, even
// though NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN names the store's other address
// (the-container-8482.myshopify.com). Same store; public (it's in every email).
const SITE_HOSTS = ["thecontaineronline.com", "www.thecontaineronline.com", "ahuqq5-af.myshopify.com"];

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
