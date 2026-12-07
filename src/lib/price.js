// ─── Prices ───────────────────────────────────────────────────
// Plain helpers shared by the server (checkout) and the pages.
// Prices keep up to 2 decimals (agorot / cents); they are never
// rounded to whole numbers, so what is shown is what is charged.

// Any number-like value → amount with at most 2 decimals, or null.
export function toMoney(value) {
  const n = typeof value === "number" ? value : parseFloat(value);
  if (!Number.isFinite(n)) return null;
  return Math.round(n * 100) / 100; // removes float noise like 149.70000000000002
}

// USD price from the "globalprice" metafield: money JSON
// ({"amount":"120.0","currency_code":"USD"}) or a plain number.
export function parseGlobalPrice(value) {
  if (!value) return null;
  let amount;
  try {
    const parsed = JSON.parse(value);
    amount = typeof parsed === "object" ? parsed?.amount : parsed;
  } catch {
    amount = value;
  }
  const money = toMoney(amount);
  return money > 0 ? money : null;
}

// ILS price = the product's lowest variant price.
export function parseIsraelPrice(minVariantPriceAmount) {
  return toMoney(minVariantPriceAmount);
}

// Amount as Hyp expects it: "350" for whole amounts (unchanged from
// before), "49.90" when there are agorot/cents.
export function toHypAmount(amount) {
  const money = toMoney(amount);
  return Number.isInteger(money) ? String(money) : money.toFixed(2);
}

// ─── Display ──────────────────────────────────────────────────
// One formatter for every price on the site: "₪1,200", "$49.90".
// A fixed locale (en-US) so the server and the browser always
// produce the same text. Decimals only when there are agorot/cents.
export function formatPrice(amount, currency) {
  const money = toMoney(amount);
  if (money === null) return "";
  const decimals = Number.isInteger(money) ? 0 : 2;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(money);
}

// Hebrew visitors see ₪ (Israel price), everyone else $ (global price).
export function currencyFor(language) {
  return language === "Hebrew" ? "ILS" : "USD";
}

// A product's price for the visitor's language, or "" if it has none.
export function productPrice(product, language) {
  const amount = language === "Hebrew" ? product?.israelPrice : product?.globalPrice;
  return amount > 0 ? formatPrice(amount, currencyFor(language)) : "";
}

// An order's total as the customer paid it. English orders are kept
// in ₪ in Shopify; the real paid amount and currency are in the order's
// hyp_amount / hyp_currency attributes (set at checkout).
export function orderTotal(order) {
  const attrs = Object.fromEntries((order?.customAttributes || []).map(({ key, value }) => [key, value]));
  if (attrs.hyp_amount && attrs.hyp_currency) return formatPrice(attrs.hyp_amount, attrs.hyp_currency);
  const total = order?.currentTotalPrice;
  return total ? formatPrice(total.amount, total.currencyCode) : "";
}
