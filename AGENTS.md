# Architecture rules
- Keep Quick Tour content and recording URLs in a dedicated browser-safe module, with its dialog owned by the top bar; this keeps localization and future media replacement isolated from chart editing state.
- Keep knitted Preview visibility separate from the editing workspace, reading only the main chart through a dedicated cached canvas renderer; this preserves sizing caches, editing history, and tool state.
- Garment templates keep the active piece in the main chart state and park other pieces (plus size/gauge) in a template object saved to patterns.template; template shapes are stored as editable No Stitch paint (legacy masked templates are converted once on load), so users can reshape garments with normal tools.
- Persist sweater construction in each template and treat missing construction as legacy set-in; geometry updates must not silently clip previously saved artwork.
- Keep template piece controls in the workspace navigation and use a versioned browser-local announcement flag independent of canvas content or account age; returning users can discover new templates without losing their work.
- Let the knitted Preview silhouette be bounded only by its soft edge mask, never by a canvas clip rectangle; a clip cuts the rounded stitch loops back to a hard straight line.
- Keep the No Stitch storage sentinel hex separate from how the cell is drawn (fill/hatch tokens and one shared cell drawer in `src/lib/palette.ts`, reused by chart, exports and thumbnails); the sentinel is persisted in saved patterns, so restyling must never change it.
