# Sweater Templates

Help beginners start from a ready garment instead of a blank grid. Each template is a set of shaped charts (Front, Back, Sleeve) sized from the user's gauge.

## User flow

1. A "Start from a template" card shows on the start screen for new users, and "New from template" sits in the Pattern menu.
2. The template dialog has three steps on one screen:
   - **Size**: XS, S, M, L, XL, XXL, showing finished chest, body length and sleeve length (in cm or inches, following Settings).
   - **Gauge**: stitches and rows per 10 cm (or per inch). A clear note says: "Chart size depends on your gauge. Knit a swatch and measure it first." Below it, a live summary: "Front: 108 sts x 140 rows = 54 x 60 cm".
   - **Create**: builds the pieces.
3. The chart opens with a small **Piece** switcher (Front / Back / Sleeve). Cells outside the garment shape are marked and locked, so painting stays inside the shape.
4. A short info banner reminds the user which size and gauge the pattern was made for, with a "Change gauge" link that rebuilds the shapes (asking first if the user already painted).

## Shapes (first version)

- Front and Back: straight body with ribbing band, armhole shaping, neckline (front deeper than back).
- Sleeve: tapered from cuff to upper arm, with a cap.
- Size measurements come from a standard adult chart (XS–XXL), with ease included. These values will be my starting defaults — please review them.

## Saving and tracking

- A template project saves all pieces together in the Library, with size, gauge and pieces kept.
- Admin stats get "Template opened" and "Template created (size)" events.

## Technical details

- New browser-safe module `src/lib/garment-templates.ts`: size table (cm), piece shape functions returning a mask from gauge, and stitch/row math. Unit tests for the stitch/row calculations and shape widths per size.
- Outside-shape cells: per-piece boolean mask; brush/fill/eraser/paste skip masked cells; Preview and export render masked cells as transparent.
- Pieces: `pieces` array (name, grid, mask, guidelines) held in the editor; the active piece feeds the existing chart state so tools, undo and Preview keep working unchanged. Undo history per piece.
- Database: add nullable `template` jsonb column (size, gauge, pieces) to `patterns`; normal patterns are unaffected.
- Sizing tab stays per-piece Original only for templates in v1 (sizes are chosen at creation).
- Translations for EN/PL/DE/ES; record the pieces-model rule in AGENTS.md.
