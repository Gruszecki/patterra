import { describe, expect, it } from "bun:test";
import { isDuplicateShortcut, createDuplicate, renderDuplicate, moveDuplicate, markDuplicateMoved, transformDuplicate } from "./selection-duplicate";
import { HistoryStore } from "./history-store";

describe("selection Duplicate", () => {
  const selection = { r0: 0, c0: 0, r1: 0, c1: 1 };
  const colors = [["red", "blue", null, null, null]];
  const symbols = [["p-dot", null, null, null, null]];

  it("automatically pastes both layers and leaves the duplicate selected", () => {
    const duplicate = createDuplicate(colors, symbols, selection, "white", false);
    const result = renderDuplicate(duplicate);
    expect(result.colors).toEqual(colors);
    expect(result.symbols).toEqual(symbols);
    expect(result.selection).toEqual(selection);
    expect(duplicate.stamp).toEqual({ colors: [["red", "blue"]], symbols: [["p-dot", null]] });
  });

  it("moves the pasted copy without removing the original, including repeated overlapping moves", () => {
    const duplicate = createDuplicate(colors, symbols, selection, "white", false);
    const overlapping = moveDuplicate(duplicate, 0, 1);
    expect(renderDuplicate(overlapping).colors).toEqual([["red", "red", "blue", null, null]]);
    const moved = renderDuplicate(moveDuplicate(overlapping, 0, 2));
    expect(moved.colors).toEqual([["red", "blue", null, "red", "blue"]]);
    expect(moved.symbols).toEqual([["p-dot", null, null, "p-dot", null]]);
    expect(moved.selection).toEqual({ r0: 0, c0: 3, r1: 0, c1: 4 });
  });

  it("keeps the complete copy inside the chart at its edges", () => {
    const result = renderDuplicate(moveDuplicate(createDuplicate(colors, symbols, selection, "white", false), 99, 99));
    expect(result.selection).toEqual({ r0: 0, c0: 3, r1: 0, c1: 4 });
    expect(result.colors).toEqual([["red", "blue", null, "red", "blue"]]);
  });

  it("honors included and excluded backgrounds", () => {
    const layer = [[null, "white", null, null]];
    expect(renderDuplicate(moveDuplicate(createDuplicate(layer, [Array(4).fill(null)], selection, "white", true), 0, 2)).colors).toEqual([[null, "white", "white", "white"]]);
    expect(renderDuplicate(moveDuplicate(createDuplicate(layer, [Array(4).fill(null)], selection, "white", false), 0, 2)).colors).toEqual(layer);
  });

  it("stops the ready-to-move hint once the copy has been moved", () => {
    const duplicate = createDuplicate(colors, symbols, selection, "white", false);
    expect(duplicate.moved).toBeUndefined();
    const moved = markDuplicateMoved(moveDuplicate(duplicate, 0, 3));
    expect(moved.moved).toBe(true);
    expect(moved.selection).toEqual({ r0: 0, c0: 3, r1: 0, c1: 4 });
    expect(moved.stamp).toEqual(duplicate.stamp);
    expect(renderDuplicate(moved).duplicate.moved).toBe(true);
    expect(markDuplicateMoved(moved)).toBe(moved);
  });

  it("flips the copy without changing the original", () => {
    const duplicate = moveDuplicate(createDuplicate(colors, symbols, selection, "white", false), 0, 3);
    expect(renderDuplicate(transformDuplicate(duplicate, "flipH", {})).colors).toEqual([["red", "blue", null, "blue", "red"]]);
  });

  it("undoes and redoes duplication and movement in order, retaining move-ready state", () => {
    const history = new HistoryStore({ colors, symbols, selection, duplicate: null });
    history.commit(renderDuplicate(createDuplicate(colors, symbols, selection, "white", false)));
    const duplicate = history.getState().duplicate;
    history.commit(renderDuplicate(moveDuplicate(duplicate, 0, 3)));
    history.undo();
    expect(history.getState().selection).toEqual(selection);
    history.undo();
    expect(history.getState().duplicate).toBeNull();
    history.redo();
    history.redo();
    expect(history.getState().colors).toEqual([["red", "blue", null, "red", "blue"]]);
  });
});
describe("Duplicate keyboard shortcut", () => {
  const event = { key: "d", ctrlKey: true, metaKey: false, altKey: false, shiftKey: false };
  it("duplicates an active selection with Ctrl+D or Cmd+D", () => {
    expect(isDuplicateShortcut(event, true, false)).toBe(true);
    expect(isDuplicateShortcut({ ...event, ctrlKey: false, metaKey: true }, true, false)).toBe(true);
  });
  it("does not duplicate without selection or while typing", () => {
    expect(isDuplicateShortcut(event, false, false)).toBe(false);
    expect(isDuplicateShortcut(event, true, true)).toBe(false);
    expect(isDuplicateShortcut({ ...event, ctrlKey: false }, true, false)).toBe(false);
    expect(isDuplicateShortcut({ ...event, key: "c" }, true, false)).toBe(false);
  });
});
