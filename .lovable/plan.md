## Goal

Change the default set of symbols that appear in the active palette on a fresh load so users see exactly: empty, purl (dot), yo, k2tog, ssk, CXF, CXB.

The Custom tile and Select tile are special UI tiles rendered by the palette itself (not part of the symbol library), so no change is needed for those — they will continue to appear next to the active symbols as today.

## Changes

### `src/lib/symbols.ts`

Replace the `STITCH_SYMBOLS` default list, which currently is:

```text
empty, k, p (dash), p-dot, k2tog, ssk, yo
```

with the new defaults, in canonical library order:

```text
empty, p-dot, yo, k2tog, ssk, cxf, cxb
```

All seven items already exist in `SYMBOL_LIBRARY` (purl-dot in Basic, yo in Basic, k2tog/ssk in Decreases, cxf/cxb in Cables), so we simply re-reference their existing definitions — no new symbol metadata required.

The existing sort by `symbolLibraryRank` in `src/routes/index.tsx` will keep them in a stable order; no change needed there.

## Notes

- Plain knit (`k`) and purl-dash (`p`) are removed from defaults but remain available in the library popover, so users can add them back via the +/− tile.
- Existing users who have already customized their active palette are unaffected — defaults only apply to fresh sessions / when state hasn't been customized.
