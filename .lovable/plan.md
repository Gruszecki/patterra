## 1. Grading tab: no default/select tool

**Problem:** In the Grading tab the Select tool is still usable and is the default. The user wants no tool active by default in Grading, and canvas interaction should do nothing unless a region tool is explicitly chosen.

**Changes**
- `src/routes/index.tsx`: when entering grading, set `tool` to `null` instead of `"select"`. Restore the saved chart tool when leaving grading.
- `src/lib/tools.ts`: widen `Tool` to allow `null` where needed, or introduce a `GradingTool = "region-anchor" | "region-repeat" | "region-growth" | null` for the grading workspace. Simplest: keep `Tool` as is and store `tool: Tool | null` in app state.
- `src/components/ToolsSidebar.tsx`: hide/disable the Select, Brush, Eraser, Fill, Text, Ruler, Guideline tools while `workspace === "grading"`. Only Anchor / Repeat / Growth are visible there (already wired through `onActivateRegionTool`).
- `src/components/PatternCanvas.tsx`: when `tool` is `null` (or anything that isn't a region tool) while in grading, all pointer handlers become no-ops — no selection drag, no painting, no fill, no marquee. Existing region overlays + their resize handles remain interactive.
- Keyboard shortcuts for chart tools stay disabled in grading (already done).

## 2. Multiple anchor regions

**Problem:** Today, re-clicking Anchor while `activeAnchorId` is set redraws the existing anchor instead of letting the user add another one.

**Changes**
- `src/routes/index.tsx` `handleRegionDraftCommit`: for `type === "anchor"`, ALWAYS create a new anchor with the default alignment and make it the `activeAnchorId` (opens its popover). Drop the "update existing geometry" branch.
- Resizing existing anchors is done exclusively via the 8-point handles on the region overlay (already implemented in `PatternCanvas.tsx`). Clicking another anchor in the canvas or in the sidebar list focuses it (sets `activeAnchorId`) and opens its alignment popover.
- `src/components/GradingSidebar.tsx`: remove the "Updating anchor / draw to replace" hint; the Anchor button is now purely "add new anchor". The regions list keeps per-anchor selection + delete.

## 3. Grouped, multi-select anchor alignment

**Problem:** Alignment is a single enum, so contradictory settings (center both + pin left) are not even representable. The user wants checkbox-style groups where settings inside a group are mutually exclusive but settings across groups can be combined.

**Groups**
- Group A (both axes): `center` — exclusive with any setting in B or C.
- Group B (horizontal): `center-h` | `left` | `right` — one at most.
- Group C (vertical): `center-v` | `top` | `bottom` — one at most.

Constraint: a region either uses Group A alone, OR uses zero/one from B + zero/one from C.

**Data model**
- `src/lib/grading.ts`:
  - Replace `AnchorAlignment` (single string) with a structured shape:
    ```ts
    export type AnchorHorizontal = "center-h" | "left" | "right";
    export type AnchorVertical   = "center-v" | "top" | "bottom";
    export interface AnchorAlignment {
      // "both" means center on both axes (Group A). When set,
      // horizontal/vertical MUST be undefined.
      both?: "center";
      horizontal?: AnchorHorizontal;
      vertical?: AnchorVertical;
    }
    ```
  - Default = `{ both: "center" }`.
  - Add helpers: `normalizeAlignment(a)`, `describeAlignment(a)` (for the sidebar label), and `toggleAlignmentOption(a, opt)` that enforces the group rules (selecting a Group A option clears B+C; selecting any B/C option clears A; selecting an option already active in its own group toggles it off, falling back to A=`center` if both groups end up empty).
- `ANCHOR_ALIGNMENT_LABEL` becomes a per-option label map keyed by the seven option ids.

**Popover (`src/components/AnchorAlignmentPopover.tsx`)**
- Render three visually separated groups (small dividers) with the existing lucide icons. Each icon is a toggle button reflecting whether that option is currently active in the alignment object.
- Clicking an option calls `onChange(toggleAlignmentOption(current, optionId))`. The parent updates the region's alignment.
- Show a short caption under the toolbar (`describeAlignment(value)`) so the user sees the combined setting in plain text.

**Resampler (`src/lib/grading-resize.ts`)**
- `axisAlignment(align, axis)` now reads from the structured object:
  - axis `x`: if `align.both === "center"` → `"center"`; else map `align.horizontal` (`left → start`, `right → end`, `center-h → center`, undefined → `"start"` keeping source offset).
  - axis `y`: symmetric using `align.vertical` / `top` / `bottom` / `center-v`.
- Behavior matches today's single-enum mapping but now per-axis selections are independent (e.g. `{ horizontal: "left", vertical: "top" }` pins both edges without forcing "center").

**Sidebar (`src/components/GradingSidebar.tsx`)**
- Update the per-anchor label rendering to use `describeAlignment(rg.alignment)`.

**Wiring (`src/routes/index.tsx`)**
- `handleAnchorAlignmentChange` already takes `(id, alignment)`. Change its signature so it stores the whole `AnchorAlignment` object as edited by the popover; no other call sites change.
- New regions get `alignment: { both: "center" }`.

## Out of scope

- Migration of old single-enum alignment values (POC state — current grading sessions start fresh).
- Multi-anchor placement when anchors overlap or are larger than the destination axis (current clipping rules in `buildAxisMap` keep applying).
- Repeat/Growth grouping or settings.

## Files touched

- `src/lib/tools.ts`
- `src/lib/grading.ts`
- `src/lib/grading-resize.ts`
- `src/components/AnchorAlignmentPopover.tsx`
- `src/components/ToolsSidebar.tsx`
- `src/components/PatternCanvas.tsx`
- `src/components/GradingSidebar.tsx`
- `src/routes/index.tsx`
