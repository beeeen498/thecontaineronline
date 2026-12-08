"use client";

import { useMemo, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslations } from "@/hooks/useTranslations";
import Breadcrumb from "@/components/shared/Breadcrumb/Breadcrumb";
import YouMayAlsoLike from "@/components/item/YouMayAlsoLike/YouMayAlsoLike";
import ItemGallery from "@/components/item/ItemGallery/ItemGallery";
import ItemDetails from "@/components/item/ItemDetails/ItemDetails";
import ItemAccordion from "@/components/item/ItemAccordion/ItemAccordion";
import ShareButtons from "@/components/item/ShareButtons/ShareButtons";
import returnPolicyData from "@/data/returnPolicyData";
import takingCareData from "@/data/takingCareData";
import { useCart } from "@/contexts/CartContext";
import { productPrice } from "@/lib/price";
import { findVariant, imagesForColor, isOptionAvailable, optionGroups, toggleOption } from "@/lib/variants";
import "./ItemPage.scss";

// ─── Constants ────────────────────────────────────────────────
const WHATSAPP_NUMBER = "+972553000357";

// ─── ItemPage ─────────────────────────────────────────────────
// Two columns: pictures (ItemGallery) and sticky details.
// Variant logic: src/lib/variants.js.
export default function ItemPage({ product, relatedProducts }) {
  const { language } = useLanguage();
  const t = useTranslations();
  const isHebrew = language === "Hebrew";
  const isEnglish = !isHebrew;
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const { cart, addToCart, isLoading } = useCart();

  // ─── Variant Options ────────────────────────────────────
  // Nothing is picked at first: the shopper must pick before adding to cart
  const hasVariants = product.variants?.length > 1;
  const groups = hasVariants ? optionGroups(product.variants) : [];
  const [selectedOptions, setSelectedOptions] = useState({});
  const selectedVariant = hasVariants
    ? findVariant(product.variants, selectedOptions)
    : product.variants?.[0] || null;
  const selectedColor = hasVariants ? selectedOptions["Colors"] : undefined;
  // Same list between renders, so the gallery's preloading reruns only on a color change
  const images = useMemo(() => imagesForColor(product, selectedColor), [product, selectedColor]);

  // ─── Product Data ─────────────────────────────────────
  const name = isEnglish ? product.englishName : product.hebrewName;
  const description = isEnglish
    ? product.englishDescription
    : product.hebrewDescription;
  const price = productPrice(product, language);

  // ─── Return Policy ────────────────────────────────────
  const returnPolicy =
    product.typeOfItem === "art"
      ? isEnglish
        ? returnPolicyData.artReturnPolicyEnglish
        : returnPolicyData.artReturnPolicyHebrew
      : isEnglish
        ? returnPolicyData.fashionReturnPolicyEnglish
        : returnPolicyData.fashionReturnPolicyHebrew;

  // ─── WhatsApp (out of stock) ──────────────────────────
  const handleWhatsapp = () => {
    const message = isEnglish
      ? `Hi, I'm interested in ${product.englishName}, is it available?`
      : `שלום, אני מעוניין ב${product.hebrewName}, האם הוא זמין?`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}/?text=${encodeURIComponent(message)}`);
  };

  // ─── Add to Cart ──────────────────────────────────────
  const activeVariantId = hasVariants ? selectedVariant?.id : product.variantId;
  const handleAddToCart = () => {
    if (activeVariantId) addToCart(activeVariantId, 1);
  };

  // ─── All available stock already in the cart? ─────────
  const activeStock = hasVariants
    ? (selectedVariant?.quantityAvailable ?? 0)
    : product.quantityAvailable;
  const cartLine = cart?.lines?.edges?.find(
    ({ node }) => node.merchandise.id === activeVariantId,
  );
  const quantityInCart = cartLine?.node?.quantity || 0;
  const isMaxedOut = quantityInCart >= activeStock;

  return (
    <div className={`item-page ${isHebrew ? "item-page--rtl" : ""}`}>
      {/* ─── Breadcrumb ───────────────────────────────── */}
      <Breadcrumb
        items={[
          { label: isHebrew ? "בית" : "Home", href: "/" },
          {
            label:
              product.typeOfItem === "art"
                ? isHebrew
                  ? "אמנות"
                  : "Art"
                : isHebrew
                  ? "אופנה"
                  : "Fashion",
            href: product.typeOfItem === "art" ? "/art" : "/fashion",
          },
          { label: name, href: "#" },
        ]}
      />

      {/* ─── Main Content ─────────────────────────────── */}
      <div className="item-page__content">
        {/* new key per color: the gallery starts at that color's first picture */}
        <ItemGallery
          key={selectedColor ?? ""}
          images={images}
          name={name}
          isHebrew={isHebrew}
        />

        {/* ─── Right — Details ──────────────────────────── */}
        <div className="item-page__right">
          <div className="item-page__sticky">
            <h1 className="item-page__name">{name}</h1>
            <p className="item-page__price">{price}</p>

            {/* ─── Variant Selectors ───────────────────────── */}
            {groups.map(({ name: optionName, values }) => (
              <div key={optionName} className="item-page__option-group">
                <span className="item-page__option-label">
                  {isHebrew
                    ? optionName === "Colors"
                      ? "צבע"
                      : optionName === "Size"
                        ? "מידה"
                        : optionName
                    : optionName}
                  {selectedOptions[optionName] && (
                    <>
                      : <strong>{selectedOptions[optionName]}</strong>
                    </>
                  )}
                </span>

                <div className="item-page__option-buttons">
                  {values.map((value) => {
                    const available = isOptionAvailable(product.variants, selectedOptions, optionName, value);
                    const isSelected = selectedOptions[optionName] === value;
                    return (
                      <button
                        key={value}
                        className={`item-page__option-btn${isSelected ? " item-page__option-btn--selected" : ""}${!available ? " item-page__option-btn--unavailable" : ""}`}
                        onClick={() => setSelectedOptions((prev) => toggleOption(prev, optionName, value))}
                        disabled={!available}
                      >
                        {value}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="item-page__divider" />

            {/* description */}
            {description && (
              <div className="item-page__description-outer">
                <div
                  className={`item-page__description-wrapper ${isDescriptionExpanded ? "item-page__description-wrapper--expanded" : ""}`}
                >
                  <p className="item-page__description">{description}</p>
                </div>
                <button
                  className="item-page__description-toggle"
                  onClick={() => setIsDescriptionExpanded((prev) => !prev)}
                >
                  {isDescriptionExpanded
                    ? isHebrew
                      ? "הצג פחות"
                      : "Show less"
                    : isHebrew
                      ? "הצג עוד"
                      : "Show more"}
                </button>
              </div>
            )}

            {/* notice */}
            {(isHebrew ? product.hebrewNotice : product.englishNotice) && (
              <p className="item-page__notice">
                * {isHebrew ? product.hebrewNotice : product.englishNotice}
              </p>
            )}

            <ItemDetails product={product} isHebrew={isHebrew} />

            {/* CTA */}
            {product.inStock ? (
              <button
                className="item-page__cta"
                onClick={handleAddToCart}
                disabled={
                  isLoading || isMaxedOut || (hasVariants && !selectedVariant)
                }
              >
                {isLoading
                  ? isHebrew
                    ? "מוסיף..."
                    : "Adding..."
                  : hasVariants && !selectedVariant
                    ? isHebrew
                      ? "בחר אפשרויות"
                      : "Select Options"
                    : isMaxedOut
                      ? isHebrew
                        ? "בעגלה"
                        : "In Cart"
                      : isHebrew
                        ? "הוסף לעגלה"
                        : "Add to Cart"}
              </button>
            ) : (
              <button className="item-page__cta" onClick={handleWhatsapp}>
                {t.item.moreInfo}
              </button>
            )}

            <div className="item-page__divider" />

            {/* accordions */}
            <div className="item-page__accordions">
              <ItemAccordion title={t.item.returnPolicy}>
                <p>{returnPolicy}</p>
              </ItemAccordion>

              {product.typeOfItem === "art" && (
                <ItemAccordion title={t.item.careInstructions}>
                  <p>
                    {isEnglish
                      ? takingCareData.takingCareEnglish
                      : takingCareData.takingCareHebrew}
                  </p>
                </ItemAccordion>
              )}
            </div>

            <ShareButtons />
          </div>
        </div>
      </div>

      {/* ─── You May Also Like ────────────────────────── */}
      <YouMayAlsoLike
        products={relatedProducts}
        currentHandle={product.handle}
      />
    </div>
  );
}
