import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

import { SEO_LANGS, localizedUrl, type LocalizedPath } from "@/lib/seo-i18n";

const BASE_URL = "https://patterra.app";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
  /** Set for pages that exist in every language; lists each as an alternate. */
  localized?: LocalizedPath;
}

function alternates(path: LocalizedPath): string[] {
  return [
    ...SEO_LANGS.map(
      (l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${localizedUrl(l, path)}"/>`,
    ),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${localizedUrl("en", path)}"/>`,
  ];
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const localized = (path: LocalizedPath, changefreq: "weekly" | "monthly", priority: string) =>
          SEO_LANGS.map(
            (l): SitemapEntry => ({
              path: localizedUrl(l, path).slice(BASE_URL.length),
              changefreq,
              priority,
              localized: path,
            }),
          );
        const entries: SitemapEntry[] = [
          ...localized("/", "weekly", "1.0"),
          ...localized("/knitting-chart-maker", "monthly", "0.9"),
          { path: "/vs/stitch-fiddle", changefreq: "monthly", priority: "0.8" },
          { path: "/blog", changefreq: "weekly", priority: "0.7" },
          { path: "/blog/how-to-count-rows-in-knitting", changefreq: "monthly", priority: "0.6" },
          { path: "/blog/best-knitting-apps-2026", changefreq: "monthly", priority: "0.6" },
          { path: "/contact", changefreq: "monthly", priority: "0.5" },
          { path: "/terms", changefreq: "yearly", priority: "0.3" },
          { path: "/email/unsubscribe", changefreq: "yearly", priority: "0.1" },
          { path: "/billing/return", changefreq: "yearly", priority: "0.1" },
        ];

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            ...(e.localized ? alternates(e.localized) : []),
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
