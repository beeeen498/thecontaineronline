"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslations } from "@/hooks/useTranslations";
import { useStoreParams } from "@/hooks/useStoreParams";
import StoreLayout from "@/components/store/StoreLayout/StoreLayout";
import { ALL, categoryOptions, inCategory, listParam, paginate, plainOptions, storeCard } from "@/lib/storeFilters";

// ─── Color choices: English value, Hebrew label from the same product ──
function colorOptions(products) {
  const colors = [...new Set(products.flatMap((p) => p.colorsEnglish || []).filter(Boolean))].sort();
  return [
    ALL,
    ...colors.map((english) => {
      const product = products.find((p) => p.colorsEnglish?.includes(english));
      const hebrew = product?.colorsHebrew?.[product.colorsEnglish.indexOf(english)];
      return { value: english, en: english, he: hebrew || english };
    }),
  ];
}

// ─── Fashion Store Page ───────────────────────────────────────
// Filters: category, brand and colors (shared logic: src/lib/storeFilters.js)
export default function FashionStorePage({ products = [] }) {
  const { language } = useLanguage();
  const t = useTranslations();
  const { searchParams, updateParams } = useStoreParams();

  const selectedCategory = searchParams.get("category") || "all";
  const selectedBrand = listParam(searchParams, "brand");
  const selectedColors = listParam(searchParams, "colors");

  const filters = [
    {
      key: "category",
      label: { en: "Category", he: "קטגוריה" },
      type: "radio",
      options: categoryOptions(products),
      selected: selectedCategory,
      onChange: (val) => updateParams({ category: val, page: 1 }),
    },
    {
      key: "brand",
      label: { en: "Brand", he: "מותג" },
      type: "checkbox",
      options: plainOptions(products.map((p) => p.brand)),
      selected: selectedBrand,
      onChange: (val) => updateParams({ brand: val, page: 1 }),
    },
    {
      key: "colors",
      label: { en: "Colors", he: "צבעים" },
      type: "checkbox",
      options: colorOptions(products),
      selected: selectedColors,
      onChange: (val) => updateParams({ colors: val, page: 1 }),
    },
  ];

  let filtered = inCategory(products, selectedCategory);
  if (selectedBrand.length > 0) {
    filtered = filtered.filter((item) => selectedBrand.includes(item.brand));
  }
  if (selectedColors.length > 0) {
    filtered = filtered.filter((item) => selectedColors.some((c) => item.colorsEnglish?.includes(c)));
  }

  const { page, totalPages, pageItems } = paginate(filtered, searchParams.get("page"));

  return (
    <StoreLayout
      filters={filters}
      items={pageItems.map((item) => storeCard(item, language))}
      currentPage={page}
      totalPages={totalPages}
      onPageChange={(newPage) => updateParams({ page: newPage })}
      emptyMessage={t.store.noItems}
    />
  );
}
