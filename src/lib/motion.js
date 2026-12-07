// ─── Reduced motion ───────────────────────────────────────────
// Visitors can ask their device for less motion (iPhone: Settings →
// Accessibility → Motion → Reduce Motion). CSS handles it in
// globals.scss; these helpers are for motion started from JavaScript.

const QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.(QUERY).matches === true;
}

// "smooth" scrolling, unless the visitor asked for less motion
export function scrollBehavior() {
  return prefersReducedMotion() ? "auto" : "smooth";
}
