import { describe, it, expect } from "vitest";
import imageLoader from "@/lib/imageLoader";

describe("imageLoader", () => {
  it("asks Shopify's CDN to resize Shopify photos", () => {
    const url = imageLoader({ src: "https://cdn.shopify.com/s/files/a.jpg?v=1", width: 640 });
    expect(url).toBe("https://cdn.shopify.com/s/files/a.jpg?v=1&width=640");
  });

  it("sends the site's own images through Next's optimizer", () => {
    expect(imageLoader({ src: "/hero.jpg", width: 320, quality: 80 })).toBe("/_next/image?url=%2Fhero.jpg&w=320&q=80");
  });
});
