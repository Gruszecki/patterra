import type { Language } from "@/lib/i18n";
import { HOME_SEO, LANDING_SEO, OG_LOCALE, SEO_LANGS, hreflangLinks, localizedUrl } from "@/lib/seo-i18n";

const SHARE_IMAGE =
  "https://storage.googleapis.com/gpt-engineer-file-uploads/MMthtxbYcuTCVey4SzebltIYUGg1/social-images/social-1777204104634-ChatGPT_Image_26_kwi_2026,_13_19_18.webp";

/** Head for a /<lang>/... address that names no supported language. */
export const NOT_FOUND_HEAD = {
  meta: [{ title: "Page not found — Patterra" }, { name: "robots", content: "noindex" }],
};

/** Head for the editor home in one language ("/" for English, "/<lang>" otherwise). */
export function buildHomeHead(lang: Language) {
  const seo = HOME_SEO[lang];
  const url = localizedUrl(lang, "/");
  return {
    meta: [
      { title: seo.title },
      { name: "description", content: seo.description },
      { property: "og:title", content: seo.title },
      { property: "og:description", content: seo.description },
      { property: "og:url", content: url },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: OG_LOCALE[lang] },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: SHARE_IMAGE },
      { property: "og:image:alt", content: seo.imageAlt },
      { name: "twitter:title", content: seo.title },
      { name: "twitter:description", content: seo.description },
      { name: "twitter:image", content: SHARE_IMAGE },
      { name: "keywords", content: seo.keywords },
    ],
    links: [{ rel: "canonical", href: url }, ...hreflangLinks("/")],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: lang === "en" ? "Patterra Knitting Chart Maker" : `Patterra — ${seo.h1}`,
          applicationCategory: "DesignApplication",
          operatingSystem: "Web",
          url,
          description: seo.description,
          inLanguage: lang === "en" ? SEO_LANGS : lang,
          featureList: seo.featureList,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          creator: { "@type": "Organization", name: "Patterra" },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: lang,
          mainEntity: seo.faq.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }),
      },
    ],
  };
}

/** Head for the "Knitting Chart Maker" landing page in one language. */
export function buildLandingHead(lang: Language) {
  const seo = LANDING_SEO[lang];
  const url = localizedUrl(lang, "/knitting-chart-maker");
  return {
    meta: [
      { title: seo.title },
      { name: "description", content: seo.description },
      { property: "og:title", content: seo.title },
      { property: "og:description", content: seo.description },
      { property: "og:url", content: url },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: OG_LOCALE[lang] },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: seo.title },
      { name: "twitter:description", content: seo.description },
    ],
    links: [{ rel: "canonical", href: url }, ...hreflangLinks("/knitting-chart-maker")],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: lang === "en" ? "Patterra Knitting Chart Maker" : `Patterra — ${seo.h1}`,
          applicationCategory: "DesignApplication",
          operatingSystem: "Web",
          url,
          inLanguage: lang,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          description: seo.description,
        }),
      },
    ],
  };
}
