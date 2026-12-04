import { describe, expect, it } from "bun:test";
import { selectionScrollTarget } from "./selection-scroll";

describe("selection controls endpoint scrolling", () => {
  it("takes even a small left swipe all the way to the end", () => {
    expect(selectionScrollTarget(-4, 0, 240)).toBe(240);
  });
  it("takes a right swipe all the way back to the start", () => {
    expect(selectionScrollTarget(4, 240, 240)).toBe(0);
  });
  it("never leaves a partial scroll resting between endpoints", () => {
    expect(selectionScrollTarget(0, 60, 240)).toBe(0);
    expect(selectionScrollTarget(0, 170, 240)).toBe(240);
  });
  it("keeps controls with no overflow at the start", () => {
    expect(selectionScrollTarget(-14, 0, 0)).toBe(0);
  });
});
describe("release direction after following the finger", () => {
  it("glides to the end when the last motion was leftward, even mid-way", () => {
    expect(selectionScrollTarget(-10, 60, 240)).toBe(240);
  });
  it("glides back to the start when the last motion was rightward, even near the end", () => {
    expect(selectionScrollTarget(10, 200, 240)).toBe(0);
  });
});
