import { describe, expect, test } from "bun:test";
import { knitCellColor, knitDimensions, knitVisibleRange } from "./knitted-preview";

describe("single-chart knitted preview", () => {
  test("preserves chart dimensions and gauge proportions without repeats", () => {
    const d = knitDimensions({ rows: 30, cols: 20, stitchGauge: 20, rowGauge: 30 });
    expect(d).toEqual({ cellWidth: 36, cellHeight: 24, width: 720, height: 720 });
  });
  test("uses actual cell colors and the same background for all empty cells", () => {
    const grid = [["#3478bd", null]];
    expect(knitCellColor(grid, 0, 0, "#ffffff")).toBe("#3478bd");
    expect(knitCellColor(grid, 0, 1, "#ffffff")).toBe("#ffffff");
    expect(knitCellColor(grid, 1, 1, "#ffffff")).toBe("#ffffff");
  });
  test("bounds rendering to visible stitches on a large chart", () => {
    expect(knitVisibleRange(-2400, 480, 24, 10000)).toEqual({ start: 99, end: 121 });
  });
});