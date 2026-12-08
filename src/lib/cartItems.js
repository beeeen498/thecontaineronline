// ─── Cart items for display ───────────────────────────────────
// Matches each Shopify cart line to our product data, for the shopper's
// language: name, price (₪ in Hebrew, $ in English), picture, stock.
// Used by the cart drawer and the checkout page. Plain logic, so it
// can be unit-tested. (The server prices the cart again at checkout.)
export function cartItems(cart, products, language) {
  const isHebrew = language === "Hebrew";
  return (cart?.lines?.edges || []).map(({ node: line }) => {
    const variantId = line.merchandise.id;
    const product = line.merchandise.product;
    const matched = products.find((p) => p.variants?.some((v) => v.id === variantId));
    const price = isHebrew ? matched?.israelPrice : matched?.globalPrice;
    return {
      id: line.id,
      quantity: line.quantity,
      title: (isHebrew ? matched?.hebrewName : matched?.englishName) || product.title,
      variant: line.merchandise.title !== "Default Title" ? line.merchandise.title : "",
      image: matched?.images?.[0] || product.images?.edges?.[0]?.node?.url,
      handle: matched?.handle || product.handle,
      price,
      lineTotal: price ? price * line.quantity : null,
      // Stock of this variant (missing/0 = unknown)
      stock: matched?.variants?.find((v) => v.id === variantId)?.quantityAvailable,
    };
  });
}

export function cartTotal(items) {
  return items.reduce((sum, item) => sum + (item.lineTotal || 0), 0);
}
