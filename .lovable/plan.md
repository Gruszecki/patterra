## Goal

When importing from Stitch Fiddle, surface clear guidance about which export options give the best result, based on the user's screenshot of the Stitch Fiddle "Download chart" dialog.

## What to add

A small, prominent tips panel inside the import dialog (visible on the initial dropzone view), listing recommended Stitch Fiddle export settings:

- **File type**: PDF
- **Size**: pick the **largest available** option (e.g. 12 pages over 6/2/1) — bigger pages = sharper color sampling
- **Legend**: any (we ignore it)
- **Grid lines**: turn **off** — extra lines confuse cell color detection
- **Symbols / stitch markers**: turn **off** — overlays distort the sampled colors
- **Row & column numbers**: keep **on** — we need them to stitch tiled pages together

Also keep the existing shorter `notes` line at the bottom for fallback context.

## Implementation

1. **`src/lib/i18n.ts`** — extend the `import` dict shape with new keys and translate for en/es/de/pl:
   - `tipsTitle` — e.g. "For best results in Stitch Fiddle"
   - `tipFileType` — "Export as PDF"
   - `tipSize` — "Choose the largest size (e.g. 12 pages) — more pages give sharper colors"
   - `tipGrid` — "Turn off grid lines"
   - `tipSymbols` — "Turn off symbols / stitch markers"
   - `tipNumbers` — "Keep row & column numbers on"

2. **`src/components/ImportStitchFiddleDialog.tsx`** — in the `!showResults && !parsing` branch, above the dropzone, render a styled tips card (rounded border, muted background, `Lightbulb` or `Info` icon from `lucide-react`) listing the tips as a bulleted list. Keep the existing `notes` paragraph below the dropzone unchanged.

## Files touched

- `src/lib/i18n.ts`
- `src/components/ImportStitchFiddleDialog.tsx`

No logic, parser, or schema changes — purely UI/copy.
