
## Honest expectations first

"Top 5 in search" isn't a single edit — it's a 3–6 month effort. Per Semrush, Patterra currently ranks position **60 for "knitting chart maker from picture"** (40 searches/mo) and has 0 estimated organic traffic. The good news: the main target keyword is winnable.

**Realistic primary target — `knitting chart maker`**
- Volume: 1,000/mo · Difficulty: 15/100 (easy) · Top 5: chart-minder.com, stitchfiddle.com, a Reddit thread, knitgrammer.com, stitchmastery.com.
- Most of these are aging single-page tools with thin content. A modern, fast, free, well-marked-up tool with a few supporting pages can realistically crack the top 10 within 2–3 months and push toward top 5 within 4–6 months.

**Secondary targets** (all "easy" / "possible" difficulty)
- `knitting chart generator` (390/mo)
- `free knitting chart maker` (90/mo)
- `knitting pattern maker` (1,000/mo, KD 34 — harder)
- `knitting chart maker from picture` (40/mo — already ranking #60, quick win)

## What's blocking top-5 today

1. **One page, one keyword.** Google needs more surface area to trust the site. A single `/` route can't outrank a competitor with a tool page + blog posts + tutorials.
2. **Thin homepage content.** The current `/` is a canvas editor with almost no crawlable text. Google can't tell what the tool does without reading the text on the page.
3. **No backlinks.** `chart-minder` and `stitchfiddle` have years of links from knitting blogs and the Reddit thread that ranks #3 — Patterra has none.
4. **Minor on-page cleanup.** Root `head()` duplicates leaf meta and pins `og:image` sitewide (overrides future leaf images); `twitter:card` is `summary` instead of `summary_large_image`; no `<h1>` visible above the fold for crawlers; Lighthouse flags LCP.
5. **Not in Google Search Console.** Connector isn't connected, so we can't submit the sitemap or see what queries Google already shows the site for.

## The plan (in build order)

### Phase 1 — On-page foundation (this session, ~1 build)

Goal: make every signal on the page point at "free knitting chart maker".

a. **Clean up `src/routes/__root.tsx`**
   - Strip page-specific tags (`title`, `description`, `og:title/description`, `og:image`, `twitter:image/title/description`, `author`). They belong on leaf routes.
   - Keep sitewide: `charSet`, `viewport`, `google-site-verification`, `og:type: website`, `og:site_name: "Patterra"`, `og:locale: en_US` + alternates `pl_PL`/`de_DE`/`es_ES`, `twitter:card: summary_large_image`, `twitter:site`.
   - Add a sitewide JSON-LD `Organization` block.
   - Add `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>` for the Lighthouse LCP finding.

b. **Strengthen `src/routes/index.tsx` head**
   - Retarget title/description to the highest-volume term: `Patterra — Free Knitting Chart Maker (Colorwork, Fair Isle, Lace)`.
   - Add `og:image` / `twitter:image` on the leaf (so future routes can override).
   - Extend the WebApplication JSON-LD with `featureList`, `inLanguage: [en, pl, es, de]`, `creator`, and `softwareVersion`.
   - Add a `FAQPage` JSON-LD answering "Is Patterra free?", "Can I import images?", "Does it support colorwork / fair isle / lace?", "Can I export as PDF?". FAQ schema often earns rich results.
   - Add `<link rel="preload" as="image" fetchpriority="high" href="<logo>">` for LCP.

c. **Add crawlable text to the homepage**
   - Render an SEO `<section>` (visible but unobtrusive — collapsible or below the editor) with one `<h1>Free knitting chart maker</h1>`, a short paragraph, and a feature list. Crawlers read this; the canvas is invisible to them. This is the single biggest on-page lever for ranking.

### Phase 2 — Supporting pages (next build, once you approve Phase 1)

Each becomes its own indexable route with unique `head()` meta. They double as internal links pointing back to `/`.

- `/colorwork-chart-maker` — landing page targeting "colorwork chart maker" / "fair isle chart maker".
- `/knitting-chart-from-image` — landing page targeting "knitting chart maker from picture" (where Patterra already ranks #60).
- `/guides` (index) + 2–3 long-form guides: "How to read a knitting chart", "Designing your first fair isle chart", "Knitting chart symbols explained". Guides are what attract backlinks.
- `/pricing` — covers "free knitting chart maker" intent and converts.

Each new route gets added to `src/routes/sitemap[.]xml.ts`.

### Phase 3 — Google Search Console (after Phase 1 is published)

The connector + verification flow:
1. Run `standard_connectors--connect` for `google_search_console` (you authorize OAuth).
2. The agent calls the Site Verification API with the existing `google-site-verification` meta tag and adds `https://patterra.app/` as a property.
3. Submit `https://patterra.app/sitemap.xml`.
4. Mark the `gsc:gsc` finding fixed.

From then on, GSC tells us which queries are getting impressions, where we sit in results, and what pages need help.

### Phase 4 — Off-page (you, not the build)

Tooling can't manufacture backlinks. To get to top 5 you need 3–10 contextual links from knitting sites. Highest-leverage actions:
- Answer the Reddit thread that currently ranks #3 (`r/knitting "best knitting chart maker"`) with a genuine, non-spammy comment mentioning Patterra. That single comment can drive both traffic and a ranking signal.
- Submit to free-tools roundups: `knitgrammer.com/blog/best-knitting-chart-makers/` (literally ranks #4 for our target term — ask them to add Patterra).
- Post a short demo to `r/knitting`, `r/craftsnark`, Ravelry forums.

## What I will NOT do without confirmation

- Generate new pages with thin/AI-padded content just to inflate page count — Google penalizes that and it'd hurt ranking.
- Add fake reviews / aggregateRating JSON-LD.
- Create translated subroutes (`/pl`, `/de`) — would need a real i18n routing refactor; for now the multi-language client switcher is fine.
- Touch the canvas / editor logic (out of SEO scope).

## What I need from you to proceed

Confirm one of:
1. **"Do Phase 1"** — I'll ship the head/meta/JSON-LD/preload cleanup + a homepage SEO content block in one build, then prompt you to republish.
2. **"Do Phase 1 + start Phase 2"** — same as above plus the first two landing pages.
3. **"Do GSC first"** — I'll trigger the connector OAuth before any code edits.

Default if you just say "go": option 1.
