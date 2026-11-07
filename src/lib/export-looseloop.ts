// Written, row-by-row pattern PDF designed for AI pattern parsers such as
// LooseLoop: plain text, one numbered row per line, explicit colours,
// stitch totals, and no reliance on reading the chart image.

import { jsPDF } from "jspdf";
import { registerUnicodeFont, PDF_FONT_NAME } from "@/lib/pdf-font";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import { isNoStitch } from "@/lib/palette";
import { estimateColorName } from "@/lib/color-names";
import { detectInitialLanguage } from "@/lib/i18n";
import { getStoredUnits, formatLengthPair } from "@/lib/units";

export interface LooseLoopOptions {
  name: string;
  subtitle?: string;
  config: CanvasConfig;
  grid: (string | null)[][];
  symbols: (string | null)[][];
  colorNames?: Record<string, string>;
}

const PURL_SYMBOLS = new Set(["p-dot"]);

export interface WrittenRow {
  number: number;
  side: "RS" | "WS";
  text: string;
  count: number;
}

/** Build row-by-row instructions. Row 1 = bottom chart row, worked flat:
 *  RS rows read right→left, WS rows left→right (knit on chart = purl on WS). */
export function buildWrittenRows(
  grid: (string | null)[][],
  symbols: (string | null)[][],
  background: string,
  colorFor: (hex: string) => string,
): WrittenRow[] {
  const out: WrittenRow[] = [];
  const rows = grid.length;
  for (let i = 0; i < rows; i++) {
    const r = rows - 1 - i;
    const number = i + 1;
    const side: "RS" | "WS" = number % 2 === 1 ? "RS" : "WS";
    const cols = grid[r].length;
    const order = side === "RS"
      ? Array.from({ length: cols }, (_, k) => cols - 1 - k)
      : Array.from({ length: cols }, (_, k) => k);
    const runs: { st: string; color: string; n: number }[] = [];
    for (const c of order) {
      const cell = grid[r][c];
      if (cell && isNoStitch(cell)) continue;
      const color = colorFor((cell ?? background).toLowerCase());
      const purlOnChart = PURL_SYMBOLS.has(symbols[r]?.[c] ?? "");
      const st = side === "RS" ? (purlOnChart ? "p" : "k") : (purlOnChart ? "k" : "p");
      const last = runs[runs.length - 1];
      if (last && last.st === st && last.color === color) last.n++;
      else runs.push({ st, color, n: 1 });
    }
    const count = runs.reduce((s, x) => s + x.n, 0);
    const text = count === 0
      ? "No stitches in this row."
      : runs.map((x) => `${x.st}${x.n} in ${x.color}`).join(", ") + ".";
    out.push({ number, side, text, count });
  }
  return out;
}

export async function exportLooseLoopPdf(opts: LooseLoopOptions): Promise<void> {
  const pdf = new jsPDF({ unit: "pt", format: "a4", orientation: "portrait" });
  await registerUnicodeFont(pdf);
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 48;
  const maxW = pageW - margin * 2;
  let y = margin;

  const ensure = (h: number) => {
    if (y + h > pageH - margin) { pdf.addPage(); y = margin; }
  };
  const heading = (txt: string) => {
    ensure(36);
    y += 8;
    pdf.setFont(PDF_FONT_NAME, "bold");
    pdf.setFontSize(13);
    pdf.text(txt, margin, y);
    y += 18;
  };
  const para = (txt: string, size = 10.5) => {
    pdf.setFont(PDF_FONT_NAME, "normal");
    pdf.setFontSize(size);
    const lines = pdf.splitTextToSize(txt, maxW) as string[];
    for (const l of lines) { ensure(size + 4); pdf.text(l, margin, y); y += size + 4; }
  };

  const bg = (opts.config.backgroundColor || "#ffffff").toLowerCase();
  const lang = detectInitialLanguage();
  // Name colours in order of first appearance (background first), using the
  // user-entered name or a local estimate; never letter labels like "Color B".
  const names = new Map<string, string>();
  const usedLabels = new Map<string, number>();
  const colorFor = (hex: string) => {
    let n = names.get(hex);
    if (!n) {
      const base = (opts.colorNames?.[hex] || estimateColorName(hex, lang) || hex).trim();
      const seen = usedLabels.get(base.toLowerCase()) ?? 0;
      usedLabels.set(base.toLowerCase(), seen + 1);
      n = seen === 0 ? base : `${base} ${seen + 1}`;
      names.set(hex, n);
    }
    return n;
  };
  colorFor(bg);
  const written = buildWrittenRows(opts.grid, opts.symbols, bg, colorFor);

  // Cast-on color: the color with the most stitches in row 1 (bottom chart
  // row), falling back to the background when the row is empty.
  const firstRow = opts.grid[opts.grid.length - 1] ?? [];
  const tally = new Map<string, number>();
  for (const cell of firstRow) {
    if (cell && isNoStitch(cell)) continue;
    const hex = (cell ?? bg).toLowerCase();
    tally.set(hex, (tally.get(hex) ?? 0) + 1);
  }
  let castOnColor = bg;
  let castOnMax = -1;
  for (const [hex, n] of tally) {
    if (n > castOnMax) { castOnMax = n; castOnColor = hex; }
  }

  const { stitchGauge, rowGauge, rows, cols } = opts.config;
  const units = getStoredUnits();
  const gaugeUnit = units === "in" ? "1 in" : "10 cm";
  const gs = units === "in" ? +(stitchGauge * 0.254).toFixed(1) : stitchGauge;
  const gr = units === "in" ? +(rowGauge * 0.254).toFixed(1) : rowGauge;
  const size = formatLengthPair((cols / stitchGauge) * 10, (rows / rowGauge) * 10, units);
  const maxSts = Math.max(0, ...written.map((w) => w.count));

  pdf.setFont(PDF_FONT_NAME, "bold");
  pdf.setFontSize(20);
  pdf.text(opts.name || "Untitled pattern", margin, y + 4);
  y += 28;
  if (opts.subtitle?.trim()) para(opts.subtitle.trim(), 11);

  heading("Materials");
  for (const [hex, n] of names) {
    para(`${n} (${hex})${hex === castOnColor ? " (main color)" : ""}`);
  }

  heading("Gauge");
  para(`${gs} sts and ${gr} rows = ${gaugeUnit} in stockinette stitch.`);

  heading("Finished size");
  para(`${maxSts} stitches wide and ${rows} rows tall, approximately ${size}.`);

  heading("Abbreviations");
  para("k = knit; p = purl; sts = stitches; RS = right side; WS = wrong side; CO = cast on; BO = bind off.");

  heading("Notes");
  para("Worked flat, back and forth. Odd-numbered rows are RS rows and are read right to left on the chart; even-numbered rows are WS rows. Carry unused colors loosely along the back.");

  heading("Instructions");
  const firstCount = written[0]?.count ?? cols;
  heading("Cast on");
  para(`Using ${colorFor(castOnColor)}, cast on (CO) ${firstCount} sts.`);
  heading("Rows");
  y += 4;
  for (const w of written) {
    const lead = `Row ${w.number} (${w.side}): `;
    pdf.setFont(PDF_FONT_NAME, "normal");
    pdf.setFontSize(10.5);
    const lines = pdf.splitTextToSize(`${lead}${w.text} (${w.count} sts)`, maxW) as string[];
    ensure(lines.length * 14.5 + 2);
    lines.forEach((l, i) => {
      if (i === 0) {
        pdf.setFont(PDF_FONT_NAME, "bold");
        pdf.text(lead, margin, y);
        const lw = pdf.getTextWidth(lead);
        pdf.setFont(PDF_FONT_NAME, "normal");
        pdf.text(l.slice(lead.length), margin + lw, y);
      } else {
        pdf.text(l, margin, y);
      }
      y += 14.5;
    });
    y += 2;
  }
  y += 4;
  heading("Bind off");
  para(`Bind off (BO) all ${written[written.length - 1]?.count ?? cols} sts.`);
  heading("Finishing");
  para("Weave in ends and block to measurements.");

  const safe = (opts.name || "pattern").replace(/[^\p{L}\p{N}\-_ ]/gu, "").trim() || "pattern";
  pdf.save(`${safe} - LooseLoop.pdf`);
}
