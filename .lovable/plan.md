
# SEO growth plan for Patterra

Your instinct is right — content is the single biggest unlock here. Right now Semrush sees only **1 keyword** ranking for patterra.app (position #60 for "knitting chart maker from picture"). You have one page (`/`) doing all the work. The fix is two-pronged: **(1) landing pages targeting buyer-intent keywords**, **(2) blog articles capturing how-to traffic that funnels into the app**.

## What the data says

Semrush volumes (US market) for terms relevant to you:

| Keyword | Volume/mo | Difficulty | Type |
|---|---|---|---|
| stitch fiddle | 27,100 | — | Competitor brand |
| cross stitch pattern maker | 8,100 | low | Landing page |
| crochet pattern maker | 2,400 | low | Landing page |
| crochet pattern generator | 1,600 | low | Landing page |
| **knitting chart maker** | **1,000** | **15 (easy)** | Landing page — you're already #60 |
| knitting pattern maker | 1,000 | low | Landing page |
| **how to count rows in knitting** | **1,000** | **0 (very easy)** | Blog article |
| knitting graph paper | 390 | 2 (very easy) | Free tool page |
| knitting pattern app | 90 | 23 (easy) | Landing page |
| knitting stitch counter app | 90 | 30 | Landing page |
| best knitting apps | 40 | 20 (easy) | Comparison article |

The big realization: **"stitch fiddle" gets 27k searches/month**. People are searching for your closest competitor by name. A well-written "Patterra vs Stitch Fiddle" comparison page captures some of that intent.

## Strategy

### Phase 1 — Landing pages (highest ROI, do first)

Create dedicated routes, each with its own `head()` (title, description, og:title, og:description, canonical, JSON-LD `SoftwareApplication`). Each page is the homepage rewritten around one keyword, with that keyword in H1, intro, and a CTA into the app.

1. `/knitting-chart-maker` — target "knitting chart maker" (1k/mo, KDI 15). You already rank #60; a dedicated page should jump you significantly.
2. `/crochet-pattern-maker` — target "crochet pattern maker" (2.4k/mo) + "crochet pattern generator" (1.6k/mo) + "crochet graph maker" (1k/mo). Huge untapped audience if Patterra supports crochet symbols.
3. `/knitting-pattern-app` — target "knitting pattern app" + "knitting pattern maker" (~1k/mo combined).
4. `/vs/stitch-fiddle` — comparison page. Honest table (Patterra strengths: grading, modern UI, offline, etc.). Captures "stitch fiddle alternative" intent.

### Phase 2 — Blog articles (how-to content)

Create a `/blog` index route + per-post routes (`/blog/$slug`). Each article has its own metadata + `Article` JSON-LD, ends with a CTA: "Try Patterra free."

Priority articles:
1. **"How to count rows in knitting"** — 1k/mo, difficulty 0. Easiest win on the list.
2. **"How to make a knitting chart from a picture"** — matches what you already half-rank for.
3. **"Best knitting apps in 2026"** — list-style, include Patterra at #1 honestly. 40/mo direct + ranks for many variants.
4. **"Knitting graph paper — free printable + online tool"** — 390/mo, KDI 2. Could ship as a real free tool (printable PDF generator) that doubles as a lead magnet.
5. **"How to resize a knitting pattern"** — perfectly aligned with Patterra's grading/Sizing feature; converts directly.

### Phase 3 — Technical & ongoing

- Add all new routes to `src/routes/sitemap[.]xml.ts`.
- Internal linking: every blog post links to relevant landing page; landing pages link to each other.
- Localize the top 2–3 pages into PL/DE/ES (you already have i18n) — multiplies traffic across markets.
- Re-scan and track in Search Console after ~4 weeks.

## What I'd build first (one turn of work)

To get momentum without a huge batch, I'd ship in the first pass:
- `/knitting-chart-maker` landing page
- `/blog` index + first article: **"How to count rows in knitting"**
- Updated sitemap

Then iterate weekly with one new article + one landing page.

## Technical notes

- File-based routing under `src/routes/`: `knitting-chart-maker.tsx`, `blog.tsx` (layout with `<Outlet />`), `blog.index.tsx`, `blog.$slug.tsx`.
- Each route's `head()` returns `meta` (title, description, og:*, twitter:*), `links` (canonical to `https://patterra.app/...`), and `scripts` (JSON-LD).
- Blog posts can be MDX or plain TSX components keyed by slug — start with TSX (no new deps) and migrate to MDX only if you write 10+.
- Sitemap server route already exists at `src/routes/sitemap[.]xml.ts` — add each new path to its `entries` array.
- Add `BreadcrumbList` JSON-LD on `/blog/$slug` for richer SERP display.

## Questions before I start

1. **Scope of first pass** — want me to ship just the 3 things above (1 landing page + blog index + 1 article), or go bigger from the start?
2. **Crochet** — does Patterra realistically support crochet patterns? If yes, `/crochet-pattern-maker` is arguably a bigger prize than the knitting page (2.4k/mo vs 1k/mo). If no, skip it.
3. **Tone for the Stitch Fiddle comparison** — comfortable doing a direct named comparison page, or prefer a softer "alternatives to chart makers" angle?
4. **Localization** — build new pages in EN only and translate later, or wire i18n in from day one?
