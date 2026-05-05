## Goal
Reduce visual clutter from selection-mode keyboard hints by shortening labels and consolidating them, while keeping discoverability via tooltips.

## Current state (`src/components/PatternCanvas.tsx`, ~lines 2036–2080)
When a selection exists, three separate `HintPill`s stack up at the bottom:
- `Shift` to adjust selection
- `Ctrl` to repeat as pattern
- `Alt` on corner to lock aspect ratio

Plus the always-on `Space` to move canvas pill. Combined, they take a lot of horizontal space and feel noisy.

## Proposed solution
Consolidate the three selection-related hints into a **single compact pill** with short verb labels per key, and move the long descriptions into a hover tooltip. Each key segment still highlights individually when its modifier is pressed.

Visual result (single pill):
```text
[Shift resize]  [Ctrl repeat]  [Alt ratio]
```
…rendered inside one rounded container, separated by thin dividers, with a `Tooltip` (existing `@/components/ui/tooltip`) wrapping the pill that explains all three on hover.

### Label changes
| Old | New (short) | Tooltip text |
|---|---|---|
| Shift to adjust selection | `Shift` resize | "Hold Shift to adjust selection bounds without scaling contents" |
| Ctrl to repeat as pattern | `Ctrl` repeat | "Hold Ctrl while resizing to tile selection as a repeating pattern" |
| Alt on corner to lock aspect ratio | `Alt` ratio | "Hold Alt on a corner handle to lock aspect ratio" |

Other contexts (text rotation snap, guideline angle snap, paste mode, Space-to-pan) remain as-is — they don't stack together so they're not the source of the clutter.

## Implementation steps
1. In `src/components/PatternCanvas.tsx`, add a new small subcomponent `SelectionHints` (or inline it) that:
   - Renders one `HintPill`-shaped container.
   - Inside, renders 3 segments: `<Kbd>Shift</Kbd> resize`, `<Kbd>Ctrl</Kbd> repeat`, `<Kbd>Alt</Kbd> ratio`.
   - Each segment gets a subtle highlight (e.g. `text-primary` or filled background) when its respective modifier (`shiftDown`, `ctrlDown`, `altDown`) is true.
   - Uses dot/dividers (`·`) between segments.
2. Wrap it in `Tooltip` + `TooltipTrigger` + `TooltipContent` (already imported elsewhere) listing the full descriptions.
3. Replace the three separate `HintPill` blocks (lines 2045–2074 minus the text/guideline ones) with this single component, gated by `tool === "select" && selection`.
4. Keep `Space to move canvas`, text-tool, and guideline-tool hints unchanged.
5. Make sure `TooltipProvider` is available; if not in scope, add a local `TooltipProvider` wrapper around the pill.

## Out of scope
- No changes to keyboard logic (Shift/Ctrl/Alt handlers remain).
- No changes to resize/tile behavior in `src/lib/tools.ts`.
