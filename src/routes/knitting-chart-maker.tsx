import { createFileRoute, Link } from "@tanstack/react-router";

const TITLE = "Knitting Chart Maker — Free Online Pattern Designer | Patterra";
const DESCRIPTION =
  "Create knitting charts online for free. Design colorwork, fair isle, and lace patterns, grade across sizes, and export to PDF. No download required.";
const URL = "https://patterra.app/knitting-chart-maker";

export const Route = createFileRoute("/knitting-chart-maker")({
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
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Patterra Knitting Chart Maker",
          applicationCategory: "DesignApplication",
          operatingSystem: "Web",
          url: URL,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          description: DESCRIPTION,
        }),
      },
    ],
  }),
  component: KnittingChartMakerPage,
});

function KnittingChartMakerPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <nav className="mb-10 text-sm">
          <Link to="/" className="text-primary hover:underline">
            ← Patterra
          </Link>
        </nav>

        <h1 className="font-serif text-4xl font-semibold tracking-tight md:text-5xl">
          Knitting Chart Maker
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Design knitting charts in your browser — colorwork, fair isle, lace, and intarsia.
          Grade across sizes, count stitches automatically, and export print-ready PDFs.
          Free to start, no installation.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/"
            className="rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Open the chart maker →
          </Link>
          <Link
            to="/blog"
            className="rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-muted"
          >
            Read the knitting blog
          </Link>
        </div>

        <section className="mt-14 space-y-6">
          <h2 className="font-serif text-2xl font-semibold">What you can do</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            <FeatureCard
              title="Draw stitch by stitch"
              body="Brush, fill, and symbol tools made for grid-based knitting charts."
            />
            <FeatureCard
              title="Colorwork & fair isle"
              body="Full color palette with yarn-style swatches and quick recoloring."
            />
            <FeatureCard
              title="Grade across sizes"
              body="Scale a pattern to XS–XXL while keeping stitch ratios correct."
            />
            <FeatureCard
              title="Export to PDF"
              body="Print-ready charts with row counts, legend, and stitch totals."
            />
          </ul>
        </section>

        <section className="mt-14 space-y-4">
          <h2 className="font-serif text-2xl font-semibold">How it works</h2>
          <ol className="list-decimal space-y-3 pl-6 text-muted-foreground">
            <li>
              <span className="text-foreground">Set your canvas.</span> Pick stitch and row
              counts; Patterra previews the finished dimensions in your gauge.
            </li>
            <li>
              <span className="text-foreground">Design the chart.</span> Use the brush,
              symbol palette, and color tools. Rulers and grid overlays keep things aligned.
            </li>
            <li>
              <span className="text-foreground">Grade for sizes.</span> Open the Sizing
              workspace and Patterra resizes the chart proportionally.
            </li>
            <li>
              <span className="text-foreground">Export.</span> Save as PDF or PNG with stitch
              counts and a legend included.
            </li>
          </ol>
        </section>

        <section className="mt-14 rounded-lg border border-border bg-muted/30 p-6">
          <h2 className="font-serif text-xl font-semibold">Ready to design your chart?</h2>
          <p className="mt-2 text-muted-foreground">
            Patterra runs entirely in your browser. No download, no sign-up to start.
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

function FeatureCard({ title, body }: { title: string; body: string }) {
  return (
    <li className="rounded-lg border border-border p-4">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{body}</p>
    </li>
  );
}
