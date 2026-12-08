"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { storeQuery } from "@/lib/storeFilters";

// ─── useStoreParams ───────────────────────────────────────────
// The store page's address: read filters from it, and change them
// without scrolling to the top.
export function useStoreParams() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const updateParams = (updates) =>
    router.push(`?${storeQuery(searchParams.toString(), updates)}`, { scroll: false });
  return { searchParams, updateParams };
}
