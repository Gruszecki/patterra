import { Link } from "@tanstack/react-router";

export function HowToCountRowsInKnitting() {
  return (
    <div className="space-y-6 text-foreground">
      <p className="text-lg text-muted-foreground">
        Counting rows in knitting sounds simple — until your stitches blur together,
        you lose your place in a lace chart, or you put a project down for a week. Here
        are five reliable methods, when to use each, and the tricks experienced knitters
        actually rely on.
      </p>

      <h2 className="font-serif text-2xl font-semibold">1. Count the V's (stockinette)</h2>
      <p>
        On the knit side of stockinette, every stitch looks like a tiny "V". Each
        vertical column of V's is one stitch; each row of V's stacked on top of each
        other is one row. Pick a column near the middle of your fabric (edges curl and
        distort the count) and count from the cast-on edge upward.
      </p>
      <p>
        Tip: count in pairs — "two, four, six, eight" — it's faster and less error-prone
        than counting one at a time.
      </p>

      <h2 className="font-serif text-2xl font-semibold">2. Count the bumps (garter stitch)</h2>
      <p>
        Garter stitch has horizontal ridges. Each ridge equals two rows. Count the
        ridges and double the number. If you started with a knit row, an even number of
        ridges means you're ready for a right-side row next.
      </p>

      <h2 className="font-serif text-2xl font-semibold">3. Use stitch markers as checkpoints</h2>
      <p>
        For long projects, place a removable stitch marker every 10 or 20 rows. Counting
        in chunks is much faster than recounting from the cast-on every time, and if you
        lose your place, you only have to recount the rows above your most recent marker.
      </p>

      <h2 className="font-serif text-2xl font-semibold">4. Use a row counter (or an app)</h2>
      <p>
        A mechanical row counter that slides onto your needle is the classic tool.
        Click it once at the end of every row. Apps and digital counters do the same
        job — useful if you're working multiple projects, because you can keep separate
        counts side by side.
      </p>

      <h2 className="font-serif text-2xl font-semibold">5. Count from your chart (colorwork & lace)</h2>
      <p>
        For colorwork and lace, don't try to count stitches by eye — the pattern distorts
        them. Instead, count <em>from your chart</em>. Each row of the chart equals one
        row of knitting. Use a magnetic chart keeper, a sticky note, or a digital chart
        with a row highlighter so you always know which row you're on.
      </p>
      <p>
        This is exactly what Patterra's chart maker is built for: every row is numbered,
        the active row is highlighted, and stitch counts update as you draw.{" "}
        <Link to="/knitting-chart-maker" className="text-primary hover:underline">
          Try it free →
        </Link>
      </p>

      <h2 className="font-serif text-2xl font-semibold">Common mistakes to avoid</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>
          <strong>Counting the cast-on as row 1.</strong> The cast-on is row zero. The
          first row you actually knit is row 1.
        </li>
        <li>
          <strong>Counting at the edge.</strong> Edge stitches stretch and curl. Always
          count from a column in the middle of the fabric.
        </li>
        <li>
          <strong>Recounting from zero every time.</strong> Use markers or a counter so
          you never have to start over.
        </li>
      </ul>

      <h2 className="font-serif text-2xl font-semibold">How many rows per inch?</h2>
      <p>
        Row gauge varies with yarn weight, needle size, and tension. A rough guide:
      </p>
      <ul className="list-disc space-y-1 pl-6">
        <li>Fingering weight: ~9–10 rows per inch</li>
        <li>DK weight: ~7–8 rows per inch</li>
        <li>Worsted weight: ~6 rows per inch</li>
        <li>Bulky: ~4 rows per inch</li>
      </ul>
      <p>
        Always knit a gauge swatch and count rows over 4 inches, then divide. This is
        more accurate than counting one inch.
      </p>

      <h2 className="font-serif text-2xl font-semibold">FAQ</h2>
      <div className="space-y-4">
        <div>
          <p className="font-semibold">Does a row of garter stitch count as one row or two?</p>
          <p>
            One ridge equals two rows. So if you see 10 ridges, you've knitted 20 rows.
          </p>
        </div>
        <div>
          <p className="font-semibold">Do I count the cast-on row?</p>
          <p>No. The cast-on is the foundation. Start counting from the first knitted row.</p>
        </div>
        <div>
          <p className="font-semibold">What's the easiest way to count rows in a dark yarn?</p>
          <p>
            Lay the fabric flat under a bright light and use a contrasting thread to
            mark every 10th row as you knit, or photograph it and zoom in.
          </p>
        </div>
      </div>
    </div>
  );
}
