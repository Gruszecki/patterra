# Architecture rules
- Keep Quick Tour content and recording URLs in a dedicated browser-safe module, with its dialog owned by the top bar; this keeps localization and future media replacement isolated from chart editing state.
- Keep knitted Preview visibility separate from the editing workspace, reading only the main chart through a dedicated cached canvas renderer; this preserves sizing caches, editing history, and tool state.
- Garment templates keep the active piece in the main chart state and park other pieces (plus size/gauge) in a template object saved to patterns.template; shape masks are recomputed from size+gauge, so only paint is stored.
