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
