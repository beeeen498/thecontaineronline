"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import imageLoader from "@/lib/imageLoader";
import ImagePopUp from "@/components/shared/ImagePopUp/ImagePopUp";

// ─── ItemGallery ──────────────────────────────────────────────
// Product pictures: thumbnails, main picture with arrows, and a
// full-screen pop-up. Styles: ItemPage.scss (item-page__…).
// The parent gives it a new `key` when the color changes, so it
// starts again from the first picture.
export default function ItemGallery({ images, name, isHebrew }) {
  const [index, setIndex] = useState(0);
  const [isPopUpOpen, setIsPopUpOpen] = useState(false);
  const mainImage = images[index] || "";

  const step = (dir) =>
    setIndex(
      (prev) =>
        (prev + (dir === "prev" ? -1 : 1) + images.length) % images.length,
    );

  // ─── Preload the pictures next to this one ────────────
  useEffect(() => {
    if (images.length <= 1) return;
    for (const i of [index - 1, index + 1]) {
      const img = new window.Image();
      img.src = images[(i + images.length) % images.length];
    }
  }, [index, images]);

  // The pop-up sits outside the sticky column, so it layers over the whole page
  return (
    <>
      <div className="item-page__left">
        {/* thumbnail strip */}
        {images.length > 1 && (
          <div className="item-page__thumbnails">
            {images.map((img, idx) => (
              <button
                key={idx}
                className={`item-page__thumbnail ${index === idx ? "item-page__thumbnail--active" : ""}`}
                onClick={() => setIndex(idx)}
                aria-label={
                  isHebrew ? `תמונה ${idx + 1}` : `View image ${idx + 1}`
                }
                aria-current={idx === index ? "true" : undefined}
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
                onClick={() => step("prev")}
                aria-label={isHebrew ? "התמונה הקודמת" : "Previous image"}
              >
                <IoIosArrowBack size={24} />
              </button>
              <button
                className="item-page__arrow item-page__arrow--next"
                onClick={() => step("next")}
                aria-label={isHebrew ? "התמונה הבאה" : "Next image"}
              >
                <IoIosArrowForward size={24} />
              </button>
            </>
          )}
        </div>
      </div>

      {isPopUpOpen && (
        <ImagePopUp
          images={images}
          currentIndex={index}
          onClose={() => setIsPopUpOpen(false)}
          onNavigate={step}
        />
      )}
    </>
  );
}
