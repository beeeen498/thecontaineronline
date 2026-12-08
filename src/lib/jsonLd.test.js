import { describe, expect, it } from "vitest";
import { toJsonLd } from "./jsonLd";

describe("toJsonLd", () => {
  it("can't close the script tag, and keeps the same data", () => {
    const data = { description: 'Nice bag</script><script>alert("x")</script>' };
    const out = toJsonLd(data);
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual(data);
  });
});
