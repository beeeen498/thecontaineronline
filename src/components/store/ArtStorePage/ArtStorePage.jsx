"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslations } from "@/hooks/useTranslations";
import { useStoreParams } from "@/hooks/useStoreParams";
import StoreLayout from "@/components/store/StoreLayout/StoreLayout";
import { categoryOptions, inCategory, paginate, plainOptions, storeCard } from "@/lib/storeFilters";

// ─── Art Store Page ───────────────────────────────────────────
// Filters: category and number of items (shared logic: src/lib/storeFilters.js)
export default function ArtStorePage({ products = [] }) {
  const { language } = useLanguage();
  const t = useTranslations();
  const { searchParams, updateParams } = useStoreParams();

  const selectedCategory = searchParams.get("category") || "all";
  const selectedNumOfItems = searchParams.get("numOfItems") || "all";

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
      key: "numOfItems",
      label: { en: "Number of Items", he: "מספר פריטים" },
      type: "radio",
      options: plainOptions(products.map((p) => p.numOfItems)),
      selected: selectedNumOfItems,
      onChange: (val) => updateParams({ numOfItems: val, page: 1 }),
    },
  ];

  let filtered = inCategory(products, selectedCategory);
  if (selectedNumOfItems !== "all") {
    filtered = filtered.filter((item) => item.numOfItems === selectedNumOfItems);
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
