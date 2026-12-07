"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import imageLoader from "@/lib/imageLoader";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslations } from "@/hooks/useTranslations";
import {
  IoIosArrowDown,
  IoIosArrowUp,
  IoIosArrowBack,
  IoIosArrowForward,
} from "react-icons/io";
import { CiFacebook } from "react-icons/ci";
import { FaXTwitter } from "react-icons/fa6";
import { FaWhatsapp } from "react-icons/fa";
import Breadcrumb from "@/components/shared/Breadcrumb/Breadcrumb";
import YouMayAlsoLike from "@/components/item/YouMayAlsoLike/YouMayAlsoLike";
import returnPolicyData from "@/data/returnPolicyData";
import takingCareData from "@/data/takingCareData";
import ImagePopUp from "@/components/shared/ImagePopUp/ImagePopUp";
import { useCart } from "@/contexts/CartContext";
import "./ItemPage.scss";
import { productPrice } from "@/lib/price";

// ─── Constants ────────────────────────────────────────────────
const WHATSAPP_NUMBER = "+972553000357";

// ─── Accordion ────────────────────────────────────────────────
function Accordion({ title, children }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="item-page__accordion">
      <button
        className="item-page__accordion-header"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="item-page__accordion-title">{title}</span>
        {isOpen ? <IoIosArrowUp size={14} /> : <IoIosArrowDown size={14} />}
      </button>
      {isOpen && <div className="item-page__accordion-content">{children}</div>}
    </div>
  );
}

// ─── ItemPage ─────────────────────────────────────────────────
// Clean two-column layout — no outer box or shadow
// Left: large image with dot thumbnails
// Right: sticky product details

export default function ItemPage({ product, relatedProducts }) {
  const { language } = useLanguage();
  const t = useTranslations();
  const isHebrew = language === "Hebrew";
  const isEnglish = !isHebrew;
  const [isPopUpOpen, setIsPopUpOpen] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const { cart, addToCart, isLoading } = useCart();

  // ─── Variant Options ────────────────────────────────────
  const hasVariants = product.variants?.length > 1;

  // Extract unique option names and values (e.g. { Colors: ["Jet Black", ...], Size: ["S", ...] })
  const optionGroups = {};
  if (hasVariants) {
    product.variants.forEach((v) => {
      v.selectedOptions.forEach(({ name, value }) => {
        if (!optionGroups[name]) optionGroups[name] = [];
        if (!optionGroups[name].includes(value)) optionGroups[name].push(value);
      });
    });
  }

  // Ensure Colors always appears before Size
  const optionNames = Object.keys(optionGroups).sort((a, b) => {
    if (a === "Colors") return -1;
    if (b === "Colors") return 1;
    return 0;
  });

  // Start with nothing selected — user must pick before adding to cart
  const [selectedOptions, setSelectedOptions] = useState({});

  // Find the variant that matches all selected options
  const selectedVariant = hasVariants
    ? product.variants.find((v) =>
        v.selectedOptions.every(
          ({ name, value }) => selectedOptions[name] === value,
        ),
      )
    : product.variants?.[0] || null;

  // Check if a specific option value is available (has stock for at least one combination)
  // If other options aren't selected yet, ignore them
  const isOptionAvailable = (optionName, optionValue) => {
    return product.variants.some((v) => {
      const matchesThis = v.selectedOptions.some(
        (o) => o.name === optionName && o.value === optionValue,
      );
      const matchesOthers = v.selectedOptions.every((o) => {
        if (o.name === optionName) return true;
        if (!selectedOptions[o.name]) return true; // no selection yet — don't filter
        return selectedOptions[o.name] === o.value;
      });
      return matchesThis && matchesOthers && v.quantityAvailable > 0;
    });
  };

  // Handle option selection — clicking the same value again unselects it
  const handleOptionSelect = (optionName, optionValue) => {
    setSelectedOptions((prev) => {
      const updated = { ...prev };
      if (updated[optionName] === optionValue) {
        delete updated[optionName];
      } else {
        updated[optionName] = optionValue;
      }
      return updated;
    });
  };

  // ─── Image State ──────────────────────────────────────
  // Show images for selected color, or all product images if no color picked
  // Memoized so the image-preload effect only reruns when the images change
  const colorForImages = selectedOptions["Colors"];
  const images = useMemo(() => {
    const variantImages =
      hasVariants && colorForImages
        ? [
            ...new Set(
              product.variants
                .filter((v) =>
                  v.selectedOptions.some(
                    (o) => o.name === "Colors" && o.value === colorForImages,
                  ),
                )
                .map((v) => v.image)
                .filter(Boolean),
            ),
          ]
        : [];
    // Use variant images if available, otherwise fall back to product images
    return variantImages.length > 0 ? variantImages : product.images || [];
  }, [hasVariants, colorForImages, product]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const mainImage = images[currentImageIndex] || "";

  const handleCarousel = (dir) => {
    setCurrentImageIndex((prev) =>
      dir === "prev"
        ? prev === 0
          ? images.length - 1
          : prev - 1
        : prev === images.length - 1
          ? 0
          : prev + 1,
    );
  };

  // ─── Preload adjacent images ──────────────────────────
  useEffect(() => {
    if (images.length <= 1) return;
    const prevIdx =
      currentImageIndex === 0 ? images.length - 1 : currentImageIndex - 1;
    const nextIdx =
      currentImageIndex === images.length - 1 ? 0 : currentImageIndex + 1;
    [prevIdx, nextIdx].forEach((idx) => {
      const img = new window.Image();
      img.src = images[idx];
    });
  }, [currentImageIndex, images]);

  // ─── Reset image index when color changes ──────────────
  // (state adjusted during render instead of in an effect)
  const selectedColor = selectedOptions["Colors"];
  const [prevColor, setPrevColor] = useState(selectedColor);
  if (selectedColor !== prevColor) {
    setPrevColor(selectedColor);
    setCurrentImageIndex(0);
  }

  // ─── Product Data ─────────────────────────────────────
  const name = isEnglish ? product.englishName : product.hebrewName;
  const description = isEnglish
    ? product.englishDescription
    : product.hebrewDescription;

  // ─── Price ────────────────────────────────────────────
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

  // ─── WhatsApp ─────────────────────────────────────────
  const outOfStockMessage = isEnglish
    ? `Hi, I'm interested in ${product.englishName}, is it available?`
    : `שלום, אני מעוניין ב${product.hebrewName}, האם הוא זמין?`;

  const handleWhatsapp = () => {
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}/?text=${encodeURIComponent(outOfStockMessage)}`,
    );
  };

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  // ─── Image Popup ─────────────────────────────────────────
  const handlePopUpNavigate = (dir) => {
    setCurrentImageIndex((prev) =>
      dir === "prev"
        ? prev === 0
          ? images.length - 1
          : prev - 1
        : prev === images.length - 1
          ? 0
          : prev + 1,
    );
  };

  // ─── Add to Cart ──────────────────────────────────────
  const handleAddToCart = () => {
    const variantId = hasVariants ? selectedVariant?.id : product.variantId;
    if (!variantId) return;
    addToCart(variantId, 1);
  };

  // ─── Check current cart quantity for this item ────────
  const activeVariantId = hasVariants ? selectedVariant?.id : product.variantId;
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
        {/* ─── Left — Images ────────────────────────────── */}
        <div className="item-page__left">
          {/* thumbnail strip */}
          {images.length > 1 && (
            <div className="item-page__thumbnails">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  className={`item-page__thumbnail ${currentImageIndex === idx ? "item-page__thumbnail--active" : ""}`}
                  onClick={() => setCurrentImageIndex(idx)}
                  aria-label={isHebrew ? `תמונה ${idx + 1}` : `View image ${idx + 1}`}
                  aria-current={idx === currentImageIndex ? "true" : undefined}
                >
                  <Image
                    src={img}
                    loader={imageLoader}
                    alt={`${name} ${idx + 1}`}
                    fill
                    sizes="60px"
                    style={{ objectFit: "cover" }}
                  />
                </button>
              ))}
            </div>
          )}

          {/* main image */}
          <div className="item-page__main-image">
            {mainImage && (
              <Image
                src={mainImage}
                loader={imageLoader}
                alt={name || "Product image"}
                fill
                sizes="(max-width: 768px) 100vw, 55vw"
                style={{ objectFit: "contain", objectPosition: "center" }}
                priority
              />
            )}

            {/* zoom: an invisible button over the whole image (keyboard + click) */}
            <button
              type="button"
              className="item-page__zoom"
              onClick={() => setIsPopUpOpen(true)}
              aria-label={isHebrew ? "הגדלת התמונה" : "Enlarge image"}
            />

            {/* prev/next arrows */}
            {images.length > 1 && (
              <>
                <button
                  className="item-page__arrow item-page__arrow--prev"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCarousel("prev");
                  }}
                  aria-label={isHebrew ? "התמונה הקודמת" : "Previous image"}
                >
                  <IoIosArrowBack size={24} />
                </button>
                <button
                  className="item-page__arrow item-page__arrow--next"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCarousel("next");
                  }}
                  aria-label={isHebrew ? "התמונה הבאה" : "Next image"}
                >
                  <IoIosArrowForward size={24} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* ─── Right — Details ──────────────────────────── */}
        <div className="item-page__right">
          <div className="item-page__sticky">
            {/* name */}
            <h1 className="item-page__name">{name}</h1>

            {/* price */}
            <p className="item-page__price">{price}</p>

            {/* ─── Variant Selectors ───────────────────────── */}
            {hasVariants &&
              optionNames.map((optionName) => (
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
                    {optionGroups[optionName].map((value) => {
                      const available = isOptionAvailable(optionName, value);
                      const isSelected = selectedOptions[optionName] === value;

                      return (
                        <button
                          key={value}
                          className={`item-page__option-btn${isSelected ? " item-page__option-btn--selected" : ""}${!available ? " item-page__option-btn--unavailable" : ""}`}
                          onClick={() => handleOptionSelect(optionName, value)}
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

            {/* ─── Product Details ──────────────────────────── */}
            {product.typeOfItem === "fashion" && (
              <div className="item-page__details">
                {/* brand */}
                {product.brand && (
                  <div className="item-page__detail">
                    <span className="item-page__detail-label">
                      {isHebrew ? "מותג" : "Brand"}
                    </span>
                    <span className="item-page__detail-value">
                      {product.brand}
                    </span>
                  </div>
                )}

                {/* colors */}
                {(isEnglish ? product.colorsEnglish : product.colorsHebrew)
                  ?.length > 0 && (
                  <div className="item-page__detail">
                    <span className="item-page__detail-label">
                      {isHebrew ? "צבע" : "Color"}
                    </span>
                    <span className="item-page__detail-value">
                      {(isEnglish
                        ? product.colorsEnglish
                        : product.colorsHebrew
                      ).join(", ")}
                    </span>
                  </div>
                )}

                {/* size */}
                {(isEnglish ? product.englishSize : product.hebrewSize) && (
                  <div className="item-page__detail">
                    <span className="item-page__detail-label">
                      {isHebrew ? "מידה" : "Size"}
                    </span>
                    <span className="item-page__detail-value">
                      {isEnglish ? product.englishSize : product.hebrewSize}
                    </span>
                  </div>
                )}

                {/* condition */}
                {(isEnglish
                  ? product.englishCondition
                  : product.hebrewCondition) && (
                  <div className="item-page__detail">
                    <span className="item-page__detail-label">
                      {isHebrew ? "מצב" : "Condition"}
                    </span>
                    <span className="item-page__detail-value">
                      {isEnglish
                        ? product.englishCondition
                        : product.hebrewCondition}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* art specific */}
            {product.typeOfItem === "art" && product.numOfItems && (
              <div className="item-page__details">
                <div className="item-page__detail">
                  <span className="item-page__detail-label">
                    {isHebrew ? "כמות פריטים" : "Number of Items"}
                  </span>
                  <span className="item-page__detail-value">
                    {product.numOfItems}
                  </span>
                </div>
              </div>
            )}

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
              <Accordion title={t.item.returnPolicy}>
                <p>{returnPolicy}</p>
              </Accordion>

              {product.typeOfItem === "art" && (
                <Accordion title={t.item.careInstructions}>
                  <p>
                    {isEnglish
                      ? takingCareData.takingCareEnglish
                      : takingCareData.takingCareHebrew}
                  </p>
                </Accordion>
              )}
            </div>

            {/* share */}
            <div className="item-page__share">
              <button
                className="item-page__share-icon"
                onClick={() =>
                  window.open(
                    `https://api.whatsapp.com/send?text=${encodeURIComponent(shareUrl)}`,
                    "_blank",
                  )
                }
                aria-label="Share on WhatsApp"
              >
                <FaWhatsapp size={18} />
              </button>
              <button
                className="item-page__share-icon"
                onClick={() =>
                  window.open(
                    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
                    "_blank",
                  )
                }
                aria-label="Share on Facebook"
              >
                <CiFacebook size={18} />
              </button>
              <button
                className="item-page__share-icon"
                onClick={() =>
                  window.open(
                    `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}`,
                    "_blank",
                  )
                }
                aria-label="Share on X"
              >
                <FaXTwitter size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── You May Also Like ────────────────────────── */}
      <YouMayAlsoLike
        products={relatedProducts}
        currentHandle={product.handle}
      />

      {/* ─── Image PopUp ──────────────────────────────── */}
      {isPopUpOpen && (
        <ImagePopUp
          images={images}
          currentIndex={currentImageIndex}
          onClose={() => setIsPopUpOpen(false)}
          onNavigate={handlePopUpNavigate}
        />
      )}
    </div>
  );
}
