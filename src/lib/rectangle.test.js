import { describe, expect, it } from "bun:test";
import { drawRectangle, paintRectangle, moveRectangle, resizeRectangle } from "./rectangle";
import { HistoryStore } from "./history-store";
const base = Array.from({length: 12}, () => Array(16).fill(null));
const shape = { x: 2, y: 2, width: 4, height: 3, color: "#ff0000", filled: true };
describe("rectangle tool", () => {
  it("creates a filled rectangle in the chosen palette color by default", () => {
    const rect = drawRectangle(2, 2, 5, 4, 16, 12, "#ff0000", false);
    expect(rect).toEqual(shape);
    expect(paintRectangle(base, rect).flat().filter(Boolean)).toEqual(Array(12).fill("#ff0000"));
  });
  it("outline paints only borders and restores the original interior", () => {
    const underneath = base.map(row => row.slice()); underneath[3][3] = "#0000ff";
    expect(paintRectangle(underneath, {...shape, filled: false})[3]).toEqual([null,null,"#ff0000","#0000ff",null,"#ff0000",null,null,null,null,null,null,null,null,null,null]);
  });
  it("moves without leaving the previous rectangle or destroying underlying artwork", () => {
    const underneath = base.map(row => row.slice()); underneath[2][2] = "#0000ff";
    const moved = moveRectangle(shape, 6, 1, 16, 12);
    expect(paintRectangle(underneath, moved)[2][2]).toBe("#0000ff");
    expect(paintRectangle(underneath, moved)[3][8]).toBe("#ff0000");
    expect(moveRectangle(shape, 99, 99, 16, 12)).toEqual({...shape, x:12, y:9});
  });
  it("resizes freely without Alt", () => {
    expect(resizeRectangle(shape, "se", 4, 1, 16, 12, false)).toEqual({...shape, width:8, height:4});
  });
  it("Alt preserves the rectangle ratio during resizing", () => {
    expect(resizeRectangle(shape, "se", 4, 1, 16, 12, true)).toEqual({...shape, width:8, height:6});
    expect(resizeRectangle(shape, "nw", -2, -2, 16, 12, true)).toEqual({...shape, x:0, y:0, width:6, height:5});
  });
  it("Alt creates a square and respects chart bounds", () => {
    expect(drawRectangle(2,2,6,3,16,12,"#ff0000",true)).toEqual({...shape,width:5,height:5});
    expect(drawRectangle(2,2,0,1,16,12,"#ff0000",true)).toEqual({...shape,x:0,y:0,width:3,height:3});
  });
  it("creation, fill change and movement undo individually and redo", () => {
    const store = new HistoryStore({colors:base, rectangle:null});
    store.commit({colors:paintRectangle(base,shape),rectangle:{shape,base}});
    const outline = {...shape,filled:false};
    store.commit({colors:paintRectangle(base,outline),rectangle:{shape:outline,base}});
    const moved = moveRectangle(outline,3,2,16,12);
    store.commit({colors:paintRectangle(base,moved),rectangle:{shape:moved,base}});
    store.undo(); expect(store.getState().rectangle.shape).toEqual(outline);
    store.undo(); expect(store.getState().rectangle.shape).toEqual(shape);
    store.undo(); expect(store.getState().colors).toEqual(base);
    store.redo(); expect(store.getState().rectangle.shape).toEqual(shape);
  });
});
