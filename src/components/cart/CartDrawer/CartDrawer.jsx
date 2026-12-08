"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import imageLoader from "@/lib/imageLoader";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoMdClose } from "react-icons/io";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import "./CartDrawer.scss";
import { formatPrice, currencyFor } from "@/lib/price";
import { cartItems, cartTotal } from "@/lib/cartItems";

// ─── CartDrawer ───────────────────────────────────────────────
// Slide-in panel showing cart contents
// Cross-references cart lines against our product list
// to show correct Hebrew names and global/local prices

export default function CartDrawer() {
  const {
    cart,
    products,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    isLoading,
  } = useCart();
  const { language } = useLanguage();
  const isHebrew = language === "Hebrew";
  const router = useRouter();

  // ─── Open/close: Escape, focus in and back ────────────
  // While open, the drawer acts as a dialog: focus moves to its close
  // button, Escape closes it, and focus returns to where it was
  // (usually the cart icon). While closed it is `inert`, so Tab
  // can't reach its hidden buttons.
  const closeButtonRef = useRef(null);
  useEffect(() => {
    if (!isDrawerOpen) return;
    const previousFocus = document.activeElement;
    closeButtonRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [isDrawerOpen, closeDrawer]);

  // ─── Track which lines hit their stock limit ──────────
  const [maxedOutLines, setMaxedOutLines] = useState({});

  // ─── Items and total from our own product data ────────
  const items = cartItems(cart, products, language);
  const total = cartTotal(items);

  // ─── Checkout: go to the shipping details page ────────
  const handleCheckout = () => {
    if (!items.length) return;
    closeDrawer();
    router.push("/checkout");
  };

  // ─── Quantity handlers ────────────────────────────────
  const handleIncrease = async (lineId, newQuantity) => {
    const result = await updateQuantity(lineId, newQuantity);
    setMaxedOutLines((prev) => ({
      ...prev,
      [lineId]: result?.maxedOut || false,
    }));
    if (result?.maxedOut) {
      setTimeout(() => {
        setMaxedOutLines((prev) => ({ ...prev, [lineId]: false }));
      }, 5000);
    }
  };

  const handleDecrease = async (lineId, newQuantity) => {
    await updateQuantity(lineId, newQuantity);
    setMaxedOutLines((prev) => ({ ...prev, [lineId]: false }));
  };

  return (
    <>
      {/* ─── Overlay ──────────────────────────────────────── */}
      <div
        className={`cart-drawer__overlay ${isDrawerOpen ? "cart-drawer__overlay--open" : ""}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* ─── Panel ────────────────────────────────────────── */}
      <div
        className={`cart-drawer ${isDrawerOpen ? "cart-drawer--open" : ""} ${isHebrew ? "cart-drawer--rtl" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        inert={!isDrawerOpen || undefined}
      >
        {/* ─── Header ───────────────────────────────────── */}
        <div className="cart-drawer__header">
          <h2 className="cart-drawer__title" id="cart-drawer-title">
            {isHebrew ? "עגלת קניות" : "Shopping Cart"}
          </h2>
          <button
            ref={closeButtonRef}
            className="cart-drawer__close"
            onClick={closeDrawer}
            aria-label={isHebrew ? "סגירת העגלה" : "Close cart"}
          >
            <IoMdClose size={24} />
          </button>
        </div>

        {/* ─── Empty State ──────────────────────────────── */}
        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <p>{isHebrew ? "העגלה שלך ריקה" : "Your cart is empty"}</p>
          </div>
        ) : (
          <>
            {/* ─── Items ──────────────────────────────────── */}
            <div className="cart-drawer__items">
              {items.map((line) => {
                const { title, price, image, handle } = line;
                const isMaxedOut = maxedOutLines[line.id];

                // ─── All available stock already in the cart? ──
                // Unknown stock (0/missing) keeps + enabled; Shopify
                // still caps the quantity either way.
                const atStockLimit = line.stock > 0 && line.quantity >= line.stock;

                return (
                  <div key={line.id} className="cart-drawer__item">
                    {/* ─── Image ────────────────────────── */}
                    <Link
                      href={`/item/${handle}`}
                      className="cart-drawer__item-image"
                      onClick={closeDrawer}
                    >
                      {image && (
                        <Image
                          src={image}
                          loader={imageLoader}
                          alt={title}
                          fill
                          sizes="80px"
                          style={{ objectFit: "cover" }}
                        />
                      )}
                    </Link>

                    {/* ─── Details ──────────────────────── */}
                    <div className="cart-drawer__item-details">
                      <Link
                        href={`/item/${handle}`}
                        className="cart-drawer__item-name"
                        onClick={closeDrawer}
                      >
                        {title}
                      </Link>

                      {/* ─── Variant info (color/size) ───── */}
                      {line.variant && (
                        <p className="cart-drawer__item-variant">
                          {line.variant}
                        </p>
                      )}

                      <p className="cart-drawer__item-price">
                        {price ? formatPrice(price * line.quantity, currencyFor(language)) : ""}
                      </p>

                      {/* ─── Quantity Controls ─────────── */}
                      <div className="cart-drawer__quantity">
                        <button
                          onClick={() =>
                            handleDecrease(line.id, line.quantity - 1)
                          }
                          disabled={isLoading || line.quantity <= 1}
                          aria-label={isHebrew ? "הפחתת כמות" : "Decrease quantity"}
                        >
                          <FiMinus size={14} />
                        </button>
                        <span aria-label={isHebrew ? `כמות: ${line.quantity}` : `Quantity: ${line.quantity}`}>{line.quantity}</span>
                        <button
                          onClick={() =>
                            handleIncrease(line.id, line.quantity + 1)
                          }
                          disabled={isLoading || atStockLimit}
                          aria-label={isHebrew ? "הוספת כמות" : "Increase quantity"}
                          title={
                            atStockLimit
                              ? isHebrew
                                ? "אין יותר במלאי"
                                : "No more in stock"
                              : undefined
                          }
                        >
                          <FiPlus size={14} />
                        </button>
                      </div>

                      {/* ─── Max Stock Message ─────────── */}
                      {isMaxedOut && (
                        <p className="cart-drawer__max-stock" role="status">
                          {isHebrew ? "אין יותר במלאי" : "No more in stock"}
                        </p>
                      )}
                    </div>

                    {/* ─── Remove Button ────────────────── */}
                    <button
                      className="cart-drawer__item-remove"
                      onClick={() => removeItem(line.id)}
                      disabled={isLoading}
                      aria-label={isHebrew ? "הסרת הפריט" : "Remove item"}
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* ─── Footer ─────────────────────────────────── */}
            <div className="cart-drawer__footer">
              <div className="cart-drawer__subtotal">
                <span>{isHebrew ? 'סה"כ' : "Subtotal"}</span>
                <span>{formatPrice(total, currencyFor(language))}</span>
              </div>

              <button
                className="cart-drawer__checkout"
                onClick={handleCheckout}
                disabled={isLoading}
              >
                {isHebrew ? "לתשלום" : "Checkout"}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
