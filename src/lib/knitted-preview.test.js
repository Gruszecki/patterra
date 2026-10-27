import { describe, expect, test } from "bun:test";
import { knitCellColor, knitDimensions, knitFabricAt, knitHash, knitStitchKind, knitVisibleRange } from "./knitted-preview";

describe("purl stitches in preview", () => {
  test("only the Purl (dot) symbol renders as purl", () => {
    const s = [["p-dot", "yo", "p", null, "custom:·"]];
    expect(knitStitchKind(s, 0, 0)).toBe("purl");
    for (let c = 1; c < 5; c++) expect(knitStitchKind(s, 0, c)).toBe("knit");
    expect(knitStitchKind(undefined, 0, 0)).toBe("knit");
  });
});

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
  test("stitch variation is stable and in range", () => {
    expect(knitHash(5, 7)).toBe(knitHash(5, 7));
    for (let i = 0; i < 200; i++) { const h = knitHash(i, i * 3); expect(h >= 0 && h < 1).toBe(true); }
  });
});

describe("fabric silhouette for soft edges", () => {
  test("a loop exists only where the chart actually has one", () => {
    const f = {
      rows: 2,
      cols: 2,
      grid: [["#3478bd", "#c9c2b8"], [null, "#3478bd"]],
      outside: [[false, false], [true, false]],
    };
    expect(knitFabricAt(f, 0, 0)).toBe(true);
    expect(knitFabricAt(f, 1, 1)).toBe(true);
    expect(knitFabricAt(f, 0, 1)).toBe(false); // No stitch
    expect(knitFabricAt(f, 1, 0)).toBe(false); // outside a template piece
    expect(knitFabricAt(f, -1, 0)).toBe(false);
    expect(knitFabricAt(f, 2, 0)).toBe(false);
    expect(knitFabricAt(f, 0, 2)).toBe(false);
  });
});