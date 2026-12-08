import TermsPage from '@/components/terms/TermsPage';
import { staticPageMetadata } from "@/lib/seo";

// ─── Metadata ─────────────────────────────────────────────────
export function generateMetadata() {
  return staticPageMetadata("terms", "/terms", { robots: { index: true, follow: true } });
}

// ─── Terms Route ──────────────────────────────────────────────
export default function TermsRoute() {
  return <TermsPage />;
}