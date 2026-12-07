"use client";

import { useEffect, useState } from "react";
import { LuSlidersHorizontal } from "react-icons/lu";
import { useLanguage } from "@/contexts/LanguageContext";
import FilterChips from "@/components/store/FilterChips/FilterChips";
import StoreFilters from "@/components/store/StoreFilters/StoreFilters";
import Pagination from "@/components/store/Pagination/Pagination";
import Card from "@/components/shared/Card/Card";
import "./StoreLayout.scss";

// ─── Store Layout ─────────────────────────────────────────────
// Shared layout for Art and Fashion store pages
// Handles: mobile filter panel, cards grid, pagination
// Each store passes its own filters config and formatted items

export default function StoreLayout({
  filters,
  items,
  currentPage,
  totalPages,
  onPageChange,
  emptyMessage,
}) {
  const { language } = useLanguage();
  const isHebrew = language === "Hebrew";

  // ─── Mobile Filter Panel State ────────────────────────
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const openFilter = () => {
    setIsAnimating(true);
    setIsFilterOpen(true);
  };

  const closeFilter = () => {
    setIsFilterOpen(false);
    setTimeout(() => setIsAnimating(false), 300);
  };

  // Escape closes the mobile filter panel
  useEffect(() => {
    if (!isFilterOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsFilterOpen(false);
        setTimeout(() => setIsAnimating(false), 300);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isFilterOpen]);

  return (
    <section className={`store-layout ${isHebrew ? "store-layout--rtl" : ""}`}>
      {/* ─── Mobile Filter Button ───────────────────────── */}
      <div className="store-layout__mobile-filter-btn">
        <button onClick={openFilter} aria-expanded={isFilterOpen} aria-controls="store-filters-panel">
          <LuSlidersHorizontal size={20} />
          {isHebrew ? "סינון" : "Filters"}
        </button>
      </div>

      {/* ─── Active Filter Chips ────────────────────────────── */}
      <FilterChips filters={filters} />

      <div className="store-layout__main">
        {/* ─── Filters Wrapper ────────────────────────────── */}
        <div
          className={`store-layout__filters-wrapper ${isFilterOpen ? "store-layout__filters-wrapper--open" : ""}`}
        >
          {/* overlay */}
          <div
            className="store-layout__filters-overlay"
            onClick={closeFilter}
            aria-hidden="true"
          />

          {/* panel */}
          <div
            id="store-filters-panel"
            className={`store-layout__filters-panel ${isHebrew ? "store-layout__filters-panel--rtl" : ""} ${isAnimating ? "store-layout__filters-panel--animating" : ""}`}
          >
            <button
              className="store-layout__filters-close"
              onClick={closeFilter}
              aria-label={isHebrew ? "סגירת הסינון" : "Close filters"}
            >
              <span aria-hidden="true">✕</span>
            </button>
            <StoreFilters filters={filters} />
          </div>
        </div>

        {/* ─── Right Side — cards + pagination ────────────── */}
        <div className="store-layout__right">
          {/* ─── Cards ────────────────────────────────────── */}
          <div className="store-layout__cards">
            {items.length === 0 ? (
              <p className="store-layout__empty">{emptyMessage}</p>
            ) : (
              items.map((item, idx) => <Card key={idx} item={item} />)
            )}
          </div>

          {/* ─── Pagination ───────────────────────────────── */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        </div>
      </div>
    </section>
  );
}
