// ─── Security headers ─────────────────────────────────────────
const isDev = process.env.NODE_ENV !== 'production';
const shopifyStore = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;

// Content-Security-Policy: which sources the browser may load.
// Enforced since 2026-11-23, after the live console showed no violations
// (including with the Negishot accessibility widget open and the
// Cloudflare Turnstile check on the contact form). If you add a new
// third-party script, font, image host or embed, add its domain here,
// or the browser will block it (look for "Refused to…" in the console).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://negishot.co.il https://va.vercel-scripts.com https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://negishot.co.il",
  // jsdelivr: only the dyslexia font the Negishot widget loads (2026-12-08:
  // its widget.php uses cdn.jsdelivr.net/npm/@fontsource/opendyslexic only)
  "font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net/npm/@fontsource/ https://negishot.co.il https://media.getmood.io",
  "img-src 'self' data: blob: https://cdn.shopify.com https://negishot.co.il https://media.getmood.io",
  "media-src 'self' https://media.getmood.io",
  `connect-src 'self'${shopifyStore ? ` https://${shopifyStore}` : ''} https://negishot.co.il https://media.getmood.io https://vitals.vercel-insights.com https://challenges.cloudflare.com`,
  "frame-src 'self' https://challenges.cloudflare.com", // Turnstile widget
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
      },
    ],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
