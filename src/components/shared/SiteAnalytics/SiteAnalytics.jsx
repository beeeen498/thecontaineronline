'use client';

import { Analytics } from '@vercel/analytics/next';
import { withoutPrivateQuery } from '@/lib/analytics';

// ─── SiteAnalytics ────────────────────────────────────────────
// Vercel Analytics, without private data from page addresses
// (src/lib/analytics.js). A client component, because the layout
// (a server component) can't pass the beforeSend function itself.
export default function SiteAnalytics() {
  return <Analytics beforeSend={withoutPrivateQuery} />;
}
