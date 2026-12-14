import { describe, expect, it } from "bun:test";
import { paintStroke, strokeCells, touchStrokeStarted } from "./brush-stroke";
import { HistoryStore } from "./history-store";

describe("continuous fast strokes", () => {
  it("starts a moving touch after four pixels even within the same stitch", () => {
    expect(touchStrokeStarted({ x: 10, y: 10 }, { x: 14, y: 10 })).toBe(true);
    expect(touchStrokeStarted({ x: 10, y: 10 }, { x: 10, y: 14 })).toBe(true);
  });
  it("leaves stationary touch jitter available for a second finger to pinch", () => {
    expect(touchStrokeStarted({ x: 10, y: 10 }, { x: 10, y: 10 })).toBe(false);
    expect(touchStrokeStarted({ x: 10, y: 10 }, { x: 12, y: 12 })).toBe(false);
  });
  it("fills every skipped horizontal cell", () => {
    expect(strokeCells({ r: 2, c: 1 }, { r: 2, c: 7 })).toEqual(
      Array.from({ length: 6 }, (_, i) => ({ r: 2, c: i + 2 })),
    );
  });
  it("connects vertical, diagonal, reverse and steep strokes without gaps", () => {
    for (const end of [{ r: 12, c: 0 }, { r: 12, c: 12 }, { r: -12, c: -4 }, { r: 3, c: 12 }]) {
      let previous = { r: 0, c: 0 };
      const cells = strokeCells(previous, end);
      expect(cells.at(-1)).toEqual(end);
      for (const cell of cells) {
        expect(Math.max(Math.abs(cell.r - previous.r), Math.abs(cell.c - previous.c))).toBe(1);
        previous = cell;
      }
    }
  });
  it("keeps curved sample paths rather than joining only the last point", () => {
    const cells = [...strokeCells(null, { r: 0, c: 0 }), ...strokeCells({ r: 0, c: 0 }, { r: 0, c: 4 }), ...strokeCells({ r: 0, c: 4 }, { r: 4, c: 4 })];
    const layer = paintStroke(Array.from({ length: 5 }, () => Array(5).fill(null)), cells, "red");
    expect(layer[0]).toEqual(Array(5).fill("red"));
    expect(layer.map(row => row[4])).toEqual(Array(5).fill("red"));
    expect(layer[2][2]).toBeNull();
  });
  it("batches paint and erasing without mutating the original or unchanged rows", () => {
    const original = [[null, null, null], [null, null, null]];
    const cells = strokeCells(null, { r: 0, c: 0 }).concat(strokeCells({ r: 0, c: 0 }, { r: 0, c: 2 }));
    const painted = paintStroke(original, cells, "red");
    expect(painted[0]).toEqual(["red", "red", "red"]);
    expect(painted[1]).toBe(original[1]);
    expect(original[0]).toEqual([null, null, null]);
    expect(paintStroke(painted, cells, null)).toEqual(original);
    expect(paintStroke(painted, cells, "red")).toBe(painted);
  });
  it("keeps a fast stroke, including its release endpoint, as one undo step", () => {
    const original = [Array(12).fill(null)];
    const history = new HistoryStore(original);
    history.beginStep();
    history.setWithoutHistory(layer => paintStroke(layer, strokeCells(null, { r: 0, c: 0 }), "p-dot"));
    history.setWithoutHistory(layer => paintStroke(layer, strokeCells({ r: 0, c: 0 }, { r: 0, c: 11 }), "p-dot"));
    history.endStep();
    expect(history.getState()[0]).toEqual(Array(12).fill("p-dot"));
    expect(history.getPastLength()).toBe(1);
    history.undo();
    expect(history.getState()).toEqual(original);
    history.redo();
    expect(history.getState()[0]).toEqual(Array(12).fill("p-dot"));
  });
});