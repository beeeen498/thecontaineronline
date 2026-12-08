import { describe, expect, it } from "vitest";
import { findVariant, imagesForColor, isOptionAvailable, optionGroups, toggleOption } from "./variants";

const v = (color, size, stock, image) => ({
  selectedOptions: [{ name: "Size", value: size }, { name: "Colors", value: color }],
  quantityAvailable: stock,
  image,
});
const variants = [v("Black", "S", 1, "b.jpg"), v("Black", "M", 0, "b.jpg"), v("Red", "M", 2, "r.jpg")];

describe("variants", () => {
  it("groups options, Colors first", () => {
    expect(optionGroups(variants)).toEqual([
      { name: "Colors", values: ["Black", "Red"] },
      { name: "Size", values: ["S", "M"] },
    ]);
  });

  it("finds the variant only when everything is picked", () => {
    expect(findVariant(variants, { Colors: "Red" })).toBeUndefined();
    expect(findVariant(variants, { Colors: "Red", Size: "M" })).toBe(variants[2]);
  });

  it("knows which values are in stock with the other picks", () => {
    expect(isOptionAvailable(variants, {}, "Size", "M")).toBe(true); // Red M
    expect(isOptionAvailable(variants, { Colors: "Black" }, "Size", "M")).toBe(false);
    expect(isOptionAvailable(variants, { Size: "S" }, "Colors", "Red")).toBe(false);
  });

  it("toggles a pick", () => {
    expect(toggleOption({ Size: "M" }, "Size", "M")).toEqual({});
    expect(toggleOption({}, "Size", "M")).toEqual({ Size: "M" });
  });

  it("shows the chosen color's pictures, else all", () => {
    const product = { images: ["all.jpg"], variants };
    expect(imagesForColor(product, "Red")).toEqual(["r.jpg"]);
    expect(imagesForColor(product, undefined)).toEqual(["all.jpg"]);
    expect(imagesForColor(product, "Blue")).toEqual(["all.jpg"]);
  });
});
