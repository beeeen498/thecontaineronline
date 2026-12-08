import InfoPage from "@/components/info/InfoPage/InfoPage";
import { staticPageMetadata } from "@/lib/seo";

// ─── Metadata ─────────────────────────────────────────────────
export function generateMetadata() {
  return staticPageMetadata("info", "/info");
}

// ─── Info Route ───────────────────────────────────────────────
export default function InfoRoute() {
  return <InfoPage />;
}