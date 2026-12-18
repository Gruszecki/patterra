import { describe, expect, test } from "bun:test";
import { isLocalizedLang, localizedPath, localizedUrl, hreflangLinks } from "./seo-i18n";

describe("language-specific public addresses", () => {
  test("English keeps its existing unprefixed addresses", () => {
    expect(localizedPath("en", "/")).toBe("/");
    expect(localizedPath("en", "/knitting-chart-maker")).toBe("/knitting-chart-maker");
  });
  test("other supported languages have their own home and landing address", () => {
    for (const lang of ["pl", "de", "es", "tr"]) {
      expect(localizedPath(lang, "/")).toBe(`/${lang}`);
      expect(localizedPath(lang, "/knitting-chart-maker")).toBe(`/${lang}/knitting-chart-maker`);
      expect(localizedUrl(lang, "/")).toBe(`https://patterra.app/${lang}`);
    }
  });
  test("unsupported language prefixes do not become language pages", () => {
    expect(isLocalizedLang("fr")).toBe(false);
    expect(isLocalizedLang("en")).toBe(false);
    expect(isLocalizedLang(undefined)).toBe(false);
    expect(isLocalizedLang("pl")).toBe(true);
  });
  test("each page lists every equivalent language address and an English default", () => {
    const links = hreflangLinks("/knitting-chart-maker");
    expect(links).toHaveLength(6);
    expect(links.find((l) => l.hrefLang === "pl")?.href).toBe("https://patterra.app/pl/knitting-chart-maker");
    expect(links.find((l) => l.hrefLang === "x-default")?.href).toBe("https://patterra.app/knitting-chart-maker");
  });
});
