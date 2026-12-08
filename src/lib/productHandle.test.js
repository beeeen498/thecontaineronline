import { describe, expect, it } from "vitest";
import { isProductHandle } from "./productHandle";

describe("isProductHandle", () => {
  it("accepts real product addresses, also in Hebrew", () => {
    expect(isProductHandle("mor-vase")).toBe(true);
    expect(isProductHandle("chanel-bag-2")).toBe(true);
    expect(isProductHandle("אגרטל-מור")).toBe(true);
    expect(isProductHandle(encodeURIComponent("אגרטל-מור"))).toBe(true);
  });

  it("refuses junk", () => {
    expect(isProductHandle("")).toBe(false);
    expect(isProductHandle("-vase")).toBe(false);
    expect(isProductHandle("vase<script>")).toBe(false);
    expect(isProductHandle("a b")).toBe(false);
    expect(isProductHandle("x".repeat(300))).toBe(false);
    expect(isProductHandle("%E0%A4%A")).toBe(false);
    expect(isProductHandle(undefined)).toBe(false);
  });
});
