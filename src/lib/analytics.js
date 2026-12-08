// ─── Analytics privacy ────────────────────────────────────────
// These pages carry private data in their address (Hyp's payment
// details, Shopify's reset link). Analytics gets the page without it.
const PRIVATE_PAGES = ["/checkout/success", "/account/reset/confirm"];

export function withoutPrivateQuery(event) {
  const url = new URL(event.url);
  if (!PRIVATE_PAGES.includes(url.pathname)) return event;
  url.search = "";
  return { ...event, url: url.toString() };
}
