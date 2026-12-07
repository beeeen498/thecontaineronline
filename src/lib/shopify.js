import { createStorefrontApiClient } from "@shopify/storefront-api-client";

// ─── Shopify Storefront API Client ────────────────────────────
// Created on first use, not when the file is loaded, so the site can
// be built without the Shopify keys (e.g. CI for Dependabot updates).
// A request without the keys fails with a message naming what's missing.
let client;

function getClient() {
  if (client) return client;
  // Written out in full: Next.js only fills in NEXT_PUBLIC_* values
  // for the browser when they appear literally like this.
  const storeDomain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
  const publicAccessToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
  const missing = [
    !storeDomain && "NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN",
    !publicAccessToken && "NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN",
  ].filter(Boolean);
  if (missing.length) {
    throw new Error(`Shopify is not set up: missing ${missing.join(", ")}`);
  }
  client = createStorefrontApiClient({ storeDomain, apiVersion: "2026-01", publicAccessToken });
  return client;
}

const shopify = {
  request: (...args) => getClient().request(...args),
};

export default shopify;
