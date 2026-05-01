# Smarter dirty tracking — clear `dirty` when canvas is undone back to baseline

## Goal

Currently `history.dirty` flips to `true` on the first edit and only goes back to `false` on save/load/reset. The user wants: if they make changes and then undo all the way back to the baseline state (the state right after load/save/new), the confirmation prompt for "New Pattern" / "Open from library" should be skipped.

If the user has made more operations than the history can hold (MAX_HISTORY = 50) and can no longer undo all the way back, the canvas will not match the baseline and `dirty` correctly stays `true`.

## Approach

Replace the boolean-flag style of `dirty` with a **baseline comparison**:

1. In `src/hooks/use-history.ts`, store a `baselineRef: T` snapshot — the "clean" state.
2. On `reset(value)` and `markClean()`, set `baselineRef = current present`.
3. Replace the standalone `dirty` state with a derived value: `dirty = !deepEqual(present, baselineRef)`.
   - Compute it once per render from `present` (already a piece of state) and `baselineRef.current`.
4. Remove the `setDirty(true)` calls in `commit`, `setWithoutHistory`, `beginStep`, `undo`, `redo` — they're no longer needed because dirty is derived.
5. Add a small structural deep-equal helper (or use `JSON.stringify` comparison — `GridState` is plain serializable data: `colors`, `symbols`, `guidelines`, `selection`).

Using `JSON.stringify` is the simplest correct option here: `GridState` already serializes for save, and the comparison only runs once per render. For a 50×50 grid this is sub-millisecond.

## Files to change

- `src/hooks/use-history.ts`
  - Add `baselineRef = useRef<T>(initial)`.
  - In `reset`: also assign `baselineRef.current = value`.
  - In `markClean`: assign `baselineRef.current = present` (read latest via functional setter pattern or via a ref mirror of `present`).
  - Compute `const dirty = useMemo(() => !shallowJsonEq(present, baselineRef.current), [present])`.
  - Remove the `dirty` `useState` and all `setDirty(...)` calls.
  - Helper: `const shallowJsonEq = (a, b) => JSON.stringify(a) === JSON.stringify(b)`.

- No changes needed in `src/routes/index.tsx` — it already reads `history.dirty` and passes it through `handleNewPattern` / `requestLoad`. Behavior automatically improves.

## Edge cases handled

- **Undo to baseline → dirty becomes false**: present equals baseline, comparison returns equal, prompts skipped. ✓
- **More than 50 ops, undo can't reach baseline**: present never equals baseline, dirty stays true. ✓
- **Save → present becomes baseline**: `markClean()` updates baselineRef, dirty=false. ✓
- **Load pattern → reset() seeds new baseline**: dirty=false. ✓
- **Selection-only changes**: Currently `setWithoutHistory` is used for selection. If selection is part of `GridState`, selecting a cell would mark dirty. Need to verify — looking at index.tsx line 167 selection goes through `setWithoutHistory`. If selection is in GridState, picking a cell counts as "dirty" today too (existing behavior); the new approach preserves that. If we want selection to NOT count, we'd compare ignoring `selection`. **Decision: keep current behavior** (selection counts) to avoid scope creep; the user didn't ask to change it.

## Out of scope

- No UI changes.
- No translation changes.
- No changes to save/load flow.
