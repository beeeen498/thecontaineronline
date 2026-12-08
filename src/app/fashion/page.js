import { getFashionProducts } from "@/lib/catalog";
import FashionStorePage from "@/components/store/FashionStorePage/FashionStorePage";
import { staticPageMetadata } from "@/lib/seo";

// ─── Metadata ─────────────────────────────────────────────────
export function generateMetadata() {
  return staticPageMetadata("fashion", "/fashion");
}

// ─── Fashion Route ────────────────────────────────────────────
export default async function FashionRoute() {
  const fashionProducts = await getFashionProducts();
  return <FashionStorePage products={fashionProducts} />;
}
