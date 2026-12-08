// ─── Product variants (size, color) ───────────────────────────
// Plain logic behind the product page's option buttons.
// `selected` is the shopper's picks, e.g. { Colors: "Black", Size: "M" }.

// { Colors: ["Black", ...], Size: ["S", ...] }, Colors first
export function optionGroups(variants) {
  const groups = {};
  for (const v of variants) {
    for (const { name, value } of v.selectedOptions) {
      groups[name] ??= [];
      if (!groups[name].includes(value)) groups[name].push(value);
    }
  }
  const names = Object.keys(groups).sort((a, b) => (a === "Colors" ? -1 : b === "Colors" ? 1 : 0));
  return names.map((name) => ({ name, values: groups[name] }));
}

// The variant matching every pick (undefined until all are picked)
export function findVariant(variants, selected) {
  return variants.find((v) => v.selectedOptions.every(({ name, value }) => selected[name] === value));
}

// Can this value be picked? In stock with the other picks (unpicked ones don't count)
export function isOptionAvailable(variants, selected, optionName, optionValue) {
  return variants.some(
    (v) =>
      v.quantityAvailable > 0 &&
      v.selectedOptions.some((o) => o.name === optionName && o.value === optionValue) &&
      v.selectedOptions.every((o) => o.name === optionName || !selected[o.name] || selected[o.name] === o.value),
  );
}

// Clicking the picked value again unpicks it
export function toggleOption(selected, optionName, optionValue) {
  const updated = { ...selected };
  if (updated[optionName] === optionValue) delete updated[optionName];
  else updated[optionName] = optionValue;
  return updated;
}

// Pictures of the chosen color, or all product pictures
export function imagesForColor(product, color) {
  if (!color) return product.images || [];
  const images = [
    ...new Set(
      (product.variants || [])
        .filter((v) => v.selectedOptions.some((o) => o.name === "Colors" && o.value === color))
        .map((v) => v.image)
        .filter(Boolean),
    ),
  ];
  return images.length ? images : product.images || [];
}
