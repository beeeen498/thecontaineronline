// ─── ItemDetails ──────────────────────────────────────────────
// Label/value rows under the description: brand, color, size and
// condition for fashion; number of items for art.
// Styles: ItemPage.scss (item-page__detail…).
function Detail({ label, value }) {
  if (!value) return null;
  return (
    <div className="item-page__detail">
      <span className="item-page__detail-label">{label}</span>
      <span className="item-page__detail-value">{value}</span>
    </div>
  );
}

export default function ItemDetails({ product, isHebrew }) {
  if (product.typeOfItem === "art") {
    if (!product.numOfItems) return null;
    return (
      <div className="item-page__details">
        <Detail label={isHebrew ? "כמות פריטים" : "Number of Items"} value={product.numOfItems} />
      </div>
    );
  }
  if (product.typeOfItem !== "fashion") return null;
  const colors = isHebrew ? product.colorsHebrew : product.colorsEnglish;
  return (
    <div className="item-page__details">
      <Detail label={isHebrew ? "מותג" : "Brand"} value={product.brand} />
      <Detail label={isHebrew ? "צבע" : "Color"} value={colors?.join(", ")} />
      <Detail label={isHebrew ? "מידה" : "Size"} value={product.size} />
      <Detail
        label={isHebrew ? "מצב" : "Condition"}
        value={isHebrew ? product.hebrewCondition : product.englishCondition}
      />
    </div>
  );
}
