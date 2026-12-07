"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import Image from "next/image";
import imageLoader from "@/lib/imageLoader";
import { IoMdClose } from "react-icons/io";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import "./ImagePopUp.scss";

// ─── ImagePopUp ───────────────────────────────────────────────
// Fullscreen image lightbox
// Click outside or X to close
// Arrow keys and buttons to navigate

export default function ImagePopUp({
  images,
  currentIndex,
  onClose,
  onNavigate,
}) {
  const { language } = useLanguage();
  const isHebrew = language === "Hebrew";

  // ─── Focus: into the lightbox, back to the image after ─
  const closeRef = useRef(null);
  useEffect(() => {
    const previousFocus = document.activeElement;
    closeRef.current?.focus();
    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, []);

  // ─── Keyboard Navigation ──────────────────────────────
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
      // In Hebrew the gallery reads right-to-left: → is "previous"
      if (e.key === "ArrowLeft") onNavigate(isHebrew ? "next" : "prev");
      if (e.key === "ArrowRight") onNavigate(isHebrew ? "prev" : "next");
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, onNavigate, isHebrew]);

  // ─── Prevent body scroll ──────────────────────────────
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  // ─── Preload adjacent images ──────────────────────────
  useEffect(() => {
    const prevIdx = currentIndex === 0 ? images.length - 1 : currentIndex - 1;
    const nextIdx = currentIndex === images.length - 1 ? 0 : currentIndex + 1;
    [prevIdx, nextIdx].forEach((idx) => {
      const img = new window.Image();
      img.src = images[idx];
    });
  }, [currentIndex, images]);

  if (!images || images.length === 0) return null;

  return (
    <div
      className={`image-popup ${isHebrew ? "image-popup--rtl" : ""}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isHebrew ? "תמונות המוצר" : "Product images"}
    >
      {/* ─── Close Button ───────────────────────────────── */}
      <button
        ref={closeRef}
        className="image-popup__close"
        onClick={onClose}
        aria-label={isHebrew ? "סגירה" : "Close"}
      >
        <IoMdClose size={32} />
      </button>

      {/* ─── Image ──────────────────────────────────────── */}
      <div
        className="image-popup__image-wrapper"
        onClick={(e) => e.stopPropagation()}
      >
        <Image
          src={images[currentIndex]}
          loader={imageLoader}
          alt={isHebrew ? `תמונה ${currentIndex + 1}` : `Image ${currentIndex + 1}`}
          width={1200}
          height={1200}
          style={{
            objectFit: "contain",
            maxWidth: "90vw",
            maxHeight: "90vh",
            width: "auto",
            height: "auto",
          }}
          priority
        />
      </div>

      {/* ─── Navigation ─────────────────────────────────── */}
      {images.length > 1 && (
        <>
          <button
            className="image-popup__arrow image-popup__arrow--prev"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate("prev");
            }}
            aria-label={isHebrew ? "התמונה הקודמת" : "Previous image"}
          >
            <IoIosArrowBack size={32} />
          </button>
          <button
            className="image-popup__arrow image-popup__arrow--next"
            onClick={(e) => {
              e.stopPropagation();
              onNavigate("next");
            }}
            aria-label={isHebrew ? "התמונה הבאה" : "Next image"}
          >
            <IoIosArrowForward size={32} />
          </button>
        </>
      )}

      {/* ─── Counter ────────────────────────────────────── */}
      <p className="image-popup__counter">
        {currentIndex + 1} / {images.length}
      </p>
    </div>
  );
}
