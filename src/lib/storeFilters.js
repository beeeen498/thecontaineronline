// ─── Store filters (Art and Fashion) ──────────────────────────
// Shared logic for both store pages: the filters live in the page
// address (?category=Vases&page=2), so links can be shared.
import { productPrice } from "@/lib/price";

export const ITEMS_PER_PAGE = 12;
export const ALL = { value: "all", en: "All", he: "הכל" };

// The page address after a filter change. "all", empty lists and
// page 1 are left out, so the address stays short.
export function storeQuery(current, updates) {
  const params = new URLSearchParams(current);
  for (const [key, value] of Object.entries(updates)) {
    const isDefault =
      value === "all" ||
      value === "" ||
      value == null ||
      (Array.isArray(value) && value.length === 0) ||
      (key === "page" && String(value) === "1");
    if (isDefault) params.delete(key);
    else params.set(key, Array.isArray(value) ? value.join(",") : value);
  }
  return params.toString();
}

// A comma-separated list from the address (?colors=Red,Blue)
export function listParam(searchParams, key) {
  return searchParams.get(key)?.split(",").filter(Boolean) || [];
}

// "Category" choices: each category once, without the store names
export function categoryOptions(products) {
  const seen = new Set();
  const options = [];
  for (const p of products) {
    const english = p.categoryEnglish?.trim();
    if (!english || english === "Fashion" || english === "Art") continue;
    if (seen.has(english.toLowerCase())) continue;
    seen.add(english.toLowerCase());
    options.push({ value: english, en: english, he: p.categoryHebrew?.trim() || english });
  }
  return [ALL, ...options];
}

export function inCategory(products, category) {
  if (category === "all") return products;
  return products.filter((p) => p.categoryEnglish?.trim().toLowerCase() === category.toLowerCase());
}

// Choices whose label is the value itself (brand, number of items)
export function plainOptions(values) {
  return [ALL, ...[...new Set(values.filter(Boolean))].sort().map((v) => ({ value: v, en: v, he: v }))];
}

// One page of items, and how many pages there are
export function paginate(items, pageParam) {
  const page = Math.max(1, parseInt(pageParam, 10) || 1);
  return {
    page,
    totalPages: Math.ceil(items.length / ITEMS_PER_PAGE),
    pageItems: items.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE),
  };
}

// What a product card needs, in the shopper's language
export function storeCard(item, language) {
  const isHebrew = language === "Hebrew";
  return {
    id: item.id,
    handle: item.handle,
    title: isHebrew ? item.hebrewName : item.englishName,
    price: productPrice(item, isHebrew ? "Hebrew" : "English"),
    imagePath: item.images?.[0] ?? "",
    isInStock: item.inStock,
    typeOfItem: item.typeOfItem,
    variantId: item.variantId,
  };
}
