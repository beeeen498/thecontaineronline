import PrivacyPolicy from "@/components/privacy/PrivacyPolicy";
import { staticPageMetadata } from "@/lib/seo";

// ─── Metadata ─────────────────────────────────────────────────
export function generateMetadata() {
  // No canonical before, kept that way; not indexed
  return staticPageMetadata("privacy", undefined, { robots: { index: false, follow: false } });
}

// ─── Privacy Route ────────────────────────────────────────────
export default function PrivacyRoute() {
  return <PrivacyPolicy />;
}
