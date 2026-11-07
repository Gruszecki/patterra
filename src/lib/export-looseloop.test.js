import { describe, expect, it } from "bun:test";
import { buildWrittenRows } from "./export-looseloop";

const BG = "#ffffff";
const RED = "#dc2626";

describe("buildWrittenRows color naming", () => {
  it("uses the provided color names in row text, never letter labels", () => {
    const grid = [
      [RED, RED, null],
      [null, RED, RED],
    ];
    const symbols = grid.map((r) => r.map(() => null));
    const nameFor = (hex) => (hex === RED ? "crimson" : "white");
    const rows = buildWrittenRows(grid, symbols, BG, nameFor);
    expect(rows).toHaveLength(2);
    expect(rows[0].text).toBe("k2 in crimson, k1 in white.");
    expect(rows[1].text).toBe("p2 in crimson, p1 in white.");
    for (const row of rows) {
      expect(row.text).not.toMatch(/Color [A-Z]/);
    }
  });

  it("treats empty cells as the background color", () => {
    const grid = [[null, null]];
    const symbols = [[null, null]];
    const rows = buildWrittenRows(grid, symbols, BG, (hex) =>
      hex === BG ? "white" : hex,
    );
    expect(rows[0].text).toBe("k2 in white.");
    expect(rows[0].count).toBe(2);
  });
});
