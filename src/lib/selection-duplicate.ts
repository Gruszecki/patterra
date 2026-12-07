import { copySelection, normalizeSelection, pasteStamp, transformSelection, scaleStamp, tileStamp, type Selection, type SelectionOpts } from "./tools";

type Layer = (string | null)[][];
export interface DuplicateSelection {
  base: { colors: Layer; symbols: Layer };
  stamp: { colors: Layer; symbols: Layer };
  selection: Selection;
  // True once the user has moved the copy. The pulsing outline is a
  // "ready to move" hint, so it stops as soon as the copy is moved.
  moved?: boolean;
}

export function createDuplicate(colors: Layer, symbols: Layer, selection: Selection, background: string, includeBackground: boolean): DuplicateSelection {
  const stamp = copySelection(colors, selection, { excludeColor: includeBackground ? null : background });
  return {
    base: { colors, symbols },
    stamp: {
      colors: includeBackground ? stamp.map(row => row.map(cell => cell ?? background)) : stamp,
      symbols: copySelection(symbols, selection),
    },
    selection: normalizeSelection(selection),
  };
}

export function renderDuplicate(duplicate: DuplicateSelection) {
  const { base, stamp, selection } = duplicate;
  return {
    colors: pasteStamp(base.colors, stamp.colors, selection.r0, selection.c0),
    symbols: pasteStamp(base.symbols, stamp.symbols, selection.r0, selection.c0),
    selection,
    duplicate,
  };
}

export function markDuplicateMoved(duplicate: DuplicateSelection): DuplicateSelection {
  return duplicate.moved ? duplicate : { ...duplicate, moved: true };
}

export function moveDuplicate(duplicate: DuplicateSelection, dr: number, dc: number): DuplicateSelection {
  const n = duplicate.selection;
  const height = duplicate.stamp.colors.length;
  const width = duplicate.stamp.colors[0]?.length ?? 0;
  const r0 = Math.max(0, Math.min(duplicate.base.colors.length - height, n.r0 + dr));
  const c0 = Math.max(0, Math.min((duplicate.base.colors[0]?.length ?? 0) - width, n.c0 + dc));
  return { ...duplicate, selection: { r0, c0, r1: r0 + height - 1, c1: c0 + width - 1 } };
}

export function transformDuplicate(duplicate: DuplicateSelection, kind: "flipH" | "flipV" | "rotateCW", opts: SelectionOpts): DuplicateSelection {
  const local = { r0: 0, c0: 0, r1: duplicate.stamp.colors.length - 1, c1: (duplicate.stamp.colors[0]?.length ?? 0) - 1 };
  // Transform stamps directly so rotating a non-square selection never clips it to its old bounds.
  const transform = (layer: Layer, options?: SelectionOpts) => {
    if (kind === "rotateCW") {
      const masked = copySelection(layer, local, options);
      return Array.from({ length: local.c1 + 1 }, (_, c) => Array.from({ length: local.r1 + 1 }, (_, r) => masked[local.r1 - r]?.[c] ?? null));
    }
    return transformSelection(layer, local, kind, options).grid;
  };
  const next = { ...duplicate, stamp: { colors: transform(duplicate.stamp.colors, opts), symbols: transform(duplicate.stamp.symbols) } };
  return moveDuplicate(next, 0, 0);
}

export function resizeDuplicate(duplicate: DuplicateSelection, selection: Selection, mode: "scale" | "tile"): DuplicateSelection {
  const n = normalizeSelection(selection);
  const resize = mode === "tile" ? tileStamp : scaleStamp;
  return {
    ...duplicate,
    selection: n,
    stamp: {
      colors: resize(duplicate.stamp.colors, n.c1 - n.c0 + 1, n.r1 - n.r0 + 1),
      symbols: resize(duplicate.stamp.symbols, n.c1 - n.c0 + 1, n.r1 - n.r0 + 1),
    },
  };
}
export function isDuplicateShortcut(event: Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey" | "shiftKey">, hasSelection: boolean, isEditable: boolean): boolean {
  return hasSelection && !isEditable && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "d";
}
