import { createFileRoute, Link } from "@tanstack/react-router";

const TITLE = "Patterra vs Stitch Fiddle — Modern Knitting Chart Maker | Patterra";
const DESCRIPTION =
  "Looking for a Stitch Fiddle alternative? Patterra is a modern knitting chart maker with pattern grading, PDF export, and a faster, cleaner UI. Free to try.";
const URL = "https://patterra.app/vs/stitch-fiddle";

export const Route = createFileRoute("/vs/stitch-fiddle")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: URL },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: VsStitchFiddlePage,
});

const ROWS: { feature: string; patterra: string; sf: string }[] = [
  { feature: "Knitting chart editor", patterra: "Yes — modern, fast canvas", sf: "Yes — older UI" },
  { feature: "Colorwork & fair isle", patterra: "Yes, with a custom color palette", sf: "Yes" },
  { feature: "Pattern grading across sizes", patterra: "Yes (Sizing workspace)", sf: "Limited" },
  { feature: "PDF export with legend", patterra: "Yes, print-ready", sf: "Yes" },
  { feature: "Import Stitch Fiddle patterns", patterra: "Yes", sf: "—" },
  { feature: "Cloud sync across devices", patterra: "Yes", sf: "Limited" },
  { feature: "Free to start", patterra: "Yes", sf: "Yes" },
];

function VsStitchFiddlePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <nav className="mb-10 text-sm">
          <Link to="/" className="text-primary hover:underline">← Patterra</Link>
        </nav>

        <h1 className="font-serif text-4xl font-semibold tracking-tight md:text-5xl">
          Patterra vs Stitch Fiddle
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Stitch Fiddle has been a go-to knitting chart tool for years. Patterra is a modern
          alternative built for designers who want a faster canvas, real pattern grading, and
          a cleaner PDF export — all in the browser.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/"
            className="rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Try Patterra free →
          </Link>
          <Link
            to="/knitting-chart-maker"
            className="rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-muted"
          >
            See the chart maker
          </Link>
        </div>

        <section className="mt-14">
          <h2 className="font-serif text-2xl font-semibold">Feature comparison</h2>
          <div className="mt-4 overflow-hidden rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Feature</th>
                  <th className="px-4 py-3 text-left font-semibold">Patterra</th>
                  <th className="px-4 py-3 text-left font-semibold">Stitch Fiddle</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.feature} className="border-t border-border">
                    <td className="px-4 py-3 font-medium">{r.feature}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.patterra}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.sf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-14 space-y-4">
          <h2 className="font-serif text-2xl font-semibold">Where Patterra is different</h2>
          <p className="text-muted-foreground">
            <span className="text-foreground font-semibold">Pattern grading.</span> Patterra's
            Sizing workspace resizes a chart across XS–XXL while preserving stitch ratios — the
            piece you tested in your sample size scales cleanly to the full size run.
          </p>
          <p className="text-muted-foreground">
            <span className="text-foreground font-semibold">A modern canvas.</span> Pan, zoom,
            and brush feel like a current design app. Rulers, guides, and symbol overlays stay
            crisp at any zoom level.
          </p>
          <p className="text-muted-foreground">
            <span className="text-foreground font-semibold">Import what you already have.</span>{" "}
            Bring existing Stitch Fiddle patterns into Patterra and keep working — no need to
            rebuild from scratch.
          </p>
        </section>

        <section className="mt-14 space-y-4">
          <h2 className="font-serif text-2xl font-semibold">When Stitch Fiddle still makes sense</h2>
          <p className="text-muted-foreground">
            If you already have years of work in Stitch Fiddle and don't need grading or a
            modern editor, staying put is fine. Patterra is the better fit when you're starting
            a new project, designing for multiple sizes, or you want a faster UI.
          </p>
        </section>

        <section className="mt-14 rounded-lg border border-border bg-muted/30 p-6">
          <h2 className="font-serif text-xl font-semibold">Try the modern alternative</h2>
          <p className="mt-2 text-muted-foreground">
            Patterra runs in your browser. No download. Free to start.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Launch Patterra →
          </Link>
        </section>
      </div>
    </main>
  );
}
