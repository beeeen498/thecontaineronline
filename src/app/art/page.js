import { getArtProducts } from "@/lib/catalog";
import ArtStorePage from "@/components/store/ArtStorePage/ArtStorePage";
import { staticPageMetadata } from "@/lib/seo";

// ─── Metadata ─────────────────────────────────────────────────
export function generateMetadata() {
  return staticPageMetadata("art", "/art");
}

// ─── Art Route ────────────────────────────────────────────────
// Server component — fetches all products from Shopify
// Passes them to the client ArtStorePage for filtering

export default async function ArtRoute() {
  const artProducts = await getArtProducts();
  return <ArtStorePage products={artProducts} />;
}
