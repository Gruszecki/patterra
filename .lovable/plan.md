## Short answer

Yes — it's possible, but with important caveats. Stitch Fiddle does **not** offer a public API or a documented project file format, and the file you uploaded is a **PDF chart export**, not raw project data. So we can't do a "log in to Stitch Fiddle and pull the project" import. What we *can* do is import the **PDF chart export** itself by reading the colored grid back into your canvas.

## What the export looks like

Page 1 — color legend: a list of swatch + name pairs (Red, Orange, Yellow…).
Page 2 — the actual chart: a regular grid of colored cells, surrounded by row/column number labels (1..N on all four sides). Annotations (the blue selection outline, the "3" marker, brown apple stem) sit *on top* of the colored cells.

That's enough information to reconstruct: grid size, cell colors, and a yarn palette derived from the legend.

## Proposed feature: "Import from Stitch Fiddle PDF"

A new entry in your top bar / patterns dialog that:

1. Lets the user upload a Stitch Fiddle PDF export.
2. Renders page 2 to a high-resolution image in the browser.
3. Detects the chart bounding box (largest rectangular region bounded by the row/column number ribbons).
4. Reads the grid dimensions from the printed numbers on the edges (OCR-free — we just count cells in the detected bounding box, then cross-check against the legend page if needed).
5. Samples the dominant color of each cell, snaps it to the nearest palette color (palette is built from the legend page), and writes the result into the canvas as a new pattern.
6. Replaces the current canvas (after a confirm dialog) and loads the derived palette into the yarn palette.

Limitations we'll be upfront about in the dialog:
- Only works on PDFs exported by Stitch Fiddle ("chart" style with numbered axes).
- Symbols, guideline annotations (the blue selection box), and arrow markers are ignored — only the color grid is imported.
- White / empty cells become empty cells in the canvas (consistent with how the export renders the background).

## Technical approach

All logic stays client-side. No backend needed.

**Libraries**
- `pdfjs-dist` — already a small footprint; renders any PDF page to a `<canvas>`. We'll add it via `bun add pdfjs-dist`.
- No OCR. We don't need to read the printed numbers because once we've located the chart rectangle, we count cells by scanning the grid line pattern.

**File: `src/lib/stitch-fiddle-import.ts`** (new)
- `parseStitchFiddlePdf(file: File): Promise<ImportResult>`
- Steps:
  1. Load PDF with pdfjs, render page 1 + page 2 to offscreen canvases at ~2x scale.
  2. Page 1 (legend): scan rows of pixels, find horizontal runs that look like swatches (saturated colored rectangles followed by white space). Output: array of `{hex, y}` palette entries, ordered as printed.
  3. Page 2 (chart): find the chart rectangle by detecting the large grid of light-grey rules. Heuristic: locate the longest horizontal and vertical lines of near-equal grey pixels; their intersections give the bounding box.
  4. Count rows/cols by sampling along one row/column and counting transitions through grid lines.
  5. For each cell, sample the center pixel (with small averaging window to dodge antialiasing). Map to nearest palette hex via Lab Δ-E; cells that match the page background ("White" / paper) become `null` (empty).
  6. Return `{ rows, cols, grid, palette }`.

**File: `src/components/ImportStitchFiddleDialog.tsx`** (new)
- Drop-zone + file input (accept `application/pdf`).
- Spinner while parsing; show a thumbnail preview of the reconstructed grid before committing.
- "Import" button calls back into the index route to:
  - resize the canvas via existing `onResize`,
  - replace `grid` with the parsed grid (single history step so undo works),
  - replace yarn palette with the derived palette.

**Hook-up points (already exist)**
- `src/components/PatternsDialog.tsx` or `src/components/TopBar.tsx` — add an "Import from Stitch Fiddle" menu item next to existing import/export actions.
- `src/hooks/use-history.ts` — wrap the bulk grid replace as one undoable action.
- `src/hooks/use-palette.ts` — replace palette atomically.
- i18n strings added to `src/lib/i18n.ts`.

**Edge cases handled**
- PDFs with only one page (chart only, no legend) → fall back to clustering unique colors found in the chart and naming them Color 1..N.
- PDFs that aren't from Stitch Fiddle → if no grid rectangle is detected, surface a clear error: "Couldn't find a Stitch Fiddle chart in this PDF."
- Large grids (e.g. 100×150) → cap render scale to keep memory sane; sampling is O(rows×cols) which is trivial.

## Files to add / change

Add:
- `src/lib/stitch-fiddle-import.ts` — PDF parsing + color quantization
- `src/components/ImportStitchFiddleDialog.tsx` — UI dialog
- (dependency) `pdfjs-dist`

Edit:
- `src/components/TopBar.tsx` — entry point button
- `src/routes/index.tsx` — wire the dialog to grid/palette/history setters
- `src/lib/i18n.ts` — translations
- `src/hooks/use-history.ts` — only if a "replace whole canvas" helper isn't already there

## Things I want to confirm before building

1. Are you OK with **PDF-based import only** (no Stitch Fiddle account login / API)? That's the only realistic option since their site has no public API.
2. Should importing **replace** the current canvas, or open as a **new pattern** in your patterns library? (I'd recommend "open as new pattern" so users don't lose work.)
3. Should the legend's color names be carried over as yarn labels, or just the hex values?
