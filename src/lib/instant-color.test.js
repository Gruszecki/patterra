import { describe, expect, it } from "bun:test";
import { addAndSelectColor } from "./instant-color";

describe("instant mobile color picker", () => {
  it("adds the chosen color and immediately selects it even with a deferred update", () => {
    const actions = [];
    addAndSelectColor("#123ABC", ["#ffffff"], (color) => { actions.push(["add", color]); return false; }, (color) => actions.push(["select", color]));
    expect(actions).toEqual([["add", "#123abc"], ["select", "#123abc"]]);
  });
  it("selects an existing color without adding a duplicate", () => {
    const actions = [];
    addAndSelectColor("#abcdef", ["#ABCDEF"], (color) => { actions.push(["add", color]); return true; }, (color) => actions.push(["select", color]));
    expect(actions).toEqual([["select", "#ABCDEF"]]);
  });
  it("does not add or select an unavailable new color at the existing palette limit", () => {
    const actions = [];
    addAndSelectColor("#123abc", Array(24).fill("#ffffff"), (color) => { actions.push(color); return true; }, (color) => actions.push(color));
    expect(actions).toEqual([]);
  });
  it("ignores an empty or invalid choice", () => {
    const actions = [];
    for (const value of ["", "invalid"]) addAndSelectColor(value, [], (color) => { actions.push(color); return true; }, (color) => actions.push(color));
    expect(actions).toEqual([]);
  });
});