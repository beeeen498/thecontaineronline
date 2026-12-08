// ─── JSON-LD for Google (structured data) ─────────────────────
// JSON.stringify doesn't escape "<", so text like "</script>" in a
// product description could end the script tag early. "<" is
// the same character for Google, but the browser can't read it as HTML.
export function toJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
