import { describe, expect, it } from "vitest";
import { checkPassword, isPasswordValid } from "./passwordRules";

describe("password rules", () => {
  it("reports each rule separately", () => {
    expect(checkPassword("ab1")).toEqual({ length: false, uppercase: false, lowercase: true, number: true });
  });
  it("accepts a password that meets every rule", () => {
    expect(isPasswordValid("Abcd1")).toBe(true);
    expect(isPasswordValid("abcd1")).toBe(false);
    expect(isPasswordValid("")).toBe(false);
  });
});
