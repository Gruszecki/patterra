import { Link } from "@tanstack/react-router";

export function BestKnittingApps2026() {
  return (
    <div className="space-y-6 text-foreground">
      <p className="text-lg text-muted-foreground">
        The best knitting app depends on what you actually do — design patterns, track
        rows, manage a yarn stash, or all three. Here are the apps worth your time in
        2026, grouped by what they're built for, with honest notes on the tradeoffs.
      </p>

      <h2 className="font-serif text-2xl font-semibold">For designing patterns and charts</h2>

      <h3 className="font-serif text-xl font-semibold">1. Patterra</h3>
      <p>
        A browser-based knitting chart maker built for designers who want a modern
        canvas: pan, zoom, brush, color, and symbol tools that feel like a current
        design app. The standout feature is the Sizing workspace — grade a single
        chart across XS–XXL while keeping stitch ratios correct, then export a
        print-ready PDF with legend and stitch counts. Free to start, no install.{" "}
        <Link to="/knitting-chart-maker" className="text-primary hover:underline">
          See the chart maker →
        </Link>
      </p>
      <p className="text-sm text-muted-foreground">
        Best for: pattern designers, indie publishers, and anyone designing colorwork,
        fair isle, or lace.
      </p>

      <h3 className="font-serif text-xl font-semibold">2. Stitch Fiddle</h3>
      <p>
        The long-running web tool for knitting and crochet charts. Solid editor for
        basic colorwork and a familiar interface for many knitters. The UI shows its
        age, and grading across sizes is limited compared to newer tools.
      </p>
      <p className="text-sm text-muted-foreground">Best for: simple colorwork charts.</p>

      <h3 className="font-serif text-xl font-semibold">3. KnitBird / Intwined Pattern Studio</h3>
      <p>
        Desktop pattern design apps with deep symbol libraries. Powerful but
        installable software with a learning curve — best if you design full
        publication-ready patterns and want offline desktop tooling.
      </p>

      <h2 className="font-serif text-2xl font-semibold">For tracking projects and rows</h2>

      <h3 className="font-serif text-xl font-semibold">4. Knit Companion</h3>
      <p>
        The de-facto pattern reader on iPad and iPhone. Imports PDF patterns, highlights
        rows, tracks counts, and zooms into charts. If you knit from purchased PDF
        patterns, this is hard to beat.
      </p>

      <h3 className="font-serif text-xl font-semibold">5. Row Counter (various)</h3>
      <p>
        Simple tap-to-count apps replace the mechanical clicker on your needle. Good
        for plain stockinette or sock patterns. For complex charts, use a pattern
        reader instead.
      </p>

      <h2 className="font-serif text-2xl font-semibold">For your stash and queue</h2>

      <h3 className="font-serif text-xl font-semibold">6. Ravelry</h3>
      <p>
        Still the largest knitting and crochet community. Best for pattern discovery,
        yarn database, project journaling, and finding what other people made with
        the yarn you have. Web-first, mobile-friendly.
      </p>

      <h2 className="font-serif text-2xl font-semibold">How to pick</h2>
      <ul className="list-disc space-y-2 pl-6 text-muted-foreground">
        <li>
          <span className="text-foreground">Designing your own patterns?</span> Start with
          Patterra. It's free, browser-based, and handles grading.
        </li>
        <li>
          <span className="text-foreground">Knitting from PDFs?</span> Knit Companion on
          iOS.
        </li>
        <li>
          <span className="text-foreground">Managing yarn and queue?</span> Ravelry.
        </li>
        <li>
          <span className="text-foreground">Just need to count rows?</span> Any row
          counter app — or a paper notebook.
        </li>
      </ul>

      <h2 className="font-serif text-2xl font-semibold">The shortlist</h2>
      <p>
        Most knitters end up with two apps: one for designing or reading patterns, and
        one for community and stash. Patterra + Ravelry is a strong combo if you
        design; Knit Companion + Ravelry if you knit from purchased patterns.
      </p>
    </div>
  );
}
