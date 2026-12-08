import { describe, expect, it } from "vitest";
import { categoryOptions, inCategory, listParam, paginate, plainOptions, storeQuery } from "./storeFilters";

describe("storeQuery", () => {
  it("sets values and lists, and leaves out defaults", () => {
    expect(storeQuery("page=3&category=Vases", { category: "all", page: 1 })).toBe("");
    expect(storeQuery("", { colors: ["Red", "Blue"], page: 2 })).toBe("colors=Red%2CBlue&page=2");
    expect(storeQuery("colors=Red", { colors: [] })).toBe("");
    expect(storeQuery("", { brand: "1" })).toBe("brand=1"); // only page 1 is a default
  });
});

describe("listParam", () => {
  it("splits a comma list", () => {
    expect(listParam(new URLSearchParams("colors=Red,,Blue"), "colors")).toEqual(["Red", "Blue"]);
    expect(listParam(new URLSearchParams(""), "colors")).toEqual([]);
  });
});

describe("categories", () => {
  const products = [
    { categoryEnglish: "Vases ", categoryHebrew: "אגרטלים" },
    { categoryEnglish: "vases" },
    { categoryEnglish: "Art" },
    { categoryEnglish: "Cups" },
    {},
  ];
  it("lists each category once, without store names", () => {
    expect(categoryOptions(products).map((o) => o.value)).toEqual(["all", "Vases", "Cups"]);
    expect(categoryOptions(products)[1].he).toBe("אגרטלים");
  });
  it("filters by category, ignoring case and spaces", () => {
    expect(inCategory(products, "VASES")).toHaveLength(2);
    expect(inCategory(products, "all")).toBe(products);
  });
});

describe("plainOptions", () => {
  it("is sorted, unique and starts with All", () => {
    expect(plainOptions(["b", "a", "b", null]).map((o) => o.value)).toEqual(["all", "a", "b"]);
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 25 }, (_, i) => i);
  it("gives 12 per page", () => {
    expect(paginate(items, "3")).toEqual({ page: 3, totalPages: 3, pageItems: [24] });
  });
  it("treats junk or missing pages as page 1", () => {
    expect(paginate(items, "abc").page).toBe(1);
    expect(paginate(items, null).pageItems).toHaveLength(12);
    expect(paginate(items, "-2").page).toBe(1);
  });
});
