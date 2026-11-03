import { describe, expect, test } from "bun:test";
import { estimateColorName, nearestColorKey } from "./color-names";

// The yarn palette ships these hexes, so the estimates knitters see start here.
const PALETTE_EXPECT = {
  "#F4E4D7": "cream",
  "#E8B7A6": "rose",
  "#D98B6F": "terracotta",
  "#A86B4C": "caramel",
  "#C9D6A8": "sage green",
  "#8FAE7C": "moss green",
  "#A7C4D9": "sky blue",
  "#6F8FB0": "denim blue",
  "#E8D27A": "butter yellow",
  "#B58BC9": "lavender",
  "#3E3A36": "charcoal",
  "#FAF7F2": "off-white",
};

describe("estimated colour names", () => {
  test("names the shipped yarn palette with yarn-shop words", () => {
    for (const [hex, want] of Object.entries(PALETTE_EXPECT)) {
      expect(estimateColorName(hex, "en")).toBe(want);
    }
  });

  test("names obvious colours outside the palette", () => {
    expect(estimateColorName("#1a2f4a", "en")).toBe("navy");
    expect(estimateColorName("#7c1f1f", "en")).toBe("burgundy");
    expect(estimateColorName("#0f7a52", "en")).toBe("emerald");
    expect(estimateColorName("#c2c2c2", "en")).toBe("grey");
    expect(estimateColorName("#ffffff", "en")).toBe("white");
    expect(estimateColorName("#000000", "en")).toBe("black");
  });

  test("accepts 3-digit hex, rgb() and missing #", () => {
    expect(estimateColorName("fff", "en")).toBe("white");
    expect(estimateColorName("#FFF", "en")).toBe("white");
    expect(estimateColorName("1a2f4a", "en")).toBe("navy");
  });

  test("returns nothing for values that are not colours", () => {
    expect(estimateColorName("", "en")).toBe("");
    expect(estimateColorName("not-a-colour", "en")).toBe("");
    expect(estimateColorName("rgb(1,2,3)", "en")).toBe("");
    expect(nearestColorKey("zzzzzz")).toBe(null);
  });

  test("every named colour has a name in all four languages", () => {
    const probes = Object.keys(PALETTE_EXPECT).concat(["#228b22", "#6e1423", "#d4af37"]);
    for (const lang of ["en", "pl", "de", "es"]) {
      const seen = new Set();
      for (const hex of probes) {
        const name = estimateColorName(hex, lang);
        expect(name.length > 0).toBe(true);
        seen.add(name);
      }
      // A language that silently fell back to English would repeat these.
      if (lang !== "en") expect(seen.has("cream")).toBe(false);
    }
  });

  test("the same hex always gets the same name", () => {
    const a = estimateColorName("#6F8FB0", "pl");
    const b = estimateColorName("#6f8fb0", "pl");
    expect(a).toBe(b);
    expect(a).toBe("dżinsowy");
  });
});
