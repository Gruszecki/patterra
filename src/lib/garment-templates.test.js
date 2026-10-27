import assert from "node:assert/strict";
import { buildMask, clipLayer, cmToStitches, createSweaterTemplate, getSize, pieceCounts, pieceWidthAt } from "./garment-templates.ts";

// 10 cm at 22 sts/10cm = 22 stitches
assert.equal(cmToStitches(10, 22), 22);
// Size M front: 51 cm wide x 62 cm long at 22x30 → 112 sts x 186 rows
assert.deepEqual(pieceCounts(getSize("M"), "front", 22, 30), { cols: 112, rows: 186 });
// Raglan sleeve M: 34 cm x (46+20) cm; old set-in templates keep their height.
assert.deepEqual(pieceCounts(getSize("M"), "sleeve", 22, 30), { cols: 75, rows: 198 });
assert.deepEqual(pieceCounts(getSize("M"), "sleeve", 22, 30, "set-in"), { cols: 75, rows: 177 });
// Reference silhouette: diagonal raglan sides through the whole upper body.
assert.equal(pieceWidthAt(getSize("M"), "front", 42).width, 51);
assert.equal(pieceWidthAt(getSize("M"), "front", 52).width, 36.5);
assert.equal(pieceWidthAt(getSize("M"), "front", 62).width, 22);
// Sleeve tapers below the underarm and has straight raglan edges above it.
assert.equal(pieceWidthAt(getSize("M"), "sleeve", 5).width, 22);
assert.equal(pieceWidthAt(getSize("M"), "sleeve", 46).width, 34);
assert.equal(pieceWidthAt(getSize("M"), "sleeve", 56).width, 21);
assert.equal(pieceWidthAt(getSize("M"), "sleeve", 66).width, 8);
// Finer gauge → more stitches for the same size
assert.ok(pieceCounts(getSize("M"), "front", 28, 36).cols > 112);
// Bigger size → wider chart
assert.ok(pieceCounts(getSize("XXL"), "front", 22, 30).cols > pieceCounts(getSize("XS"), "front", 22, 30).cols);

const mask = buildMask(getSize("M"), "front", 22, 30);
// Bottom row is fully inside
assert.ok(mask[mask.length - 1].every((v) => v === false));
// Top row center is neck (outside), top corners are armhole (outside)
const top = mask[0];
assert.equal(top[56], true);
assert.equal(top[0], true);
// Sleeve cuff is narrower than the chart
const sl = buildMask(getSize("M"), "sleeve", 22, 30);
assert.equal(sl[sl.length - 1][0], true);
assert.equal(sl[sl.length - 1][37], false);

// Paint outside the shape is cleared
const layer = [["#f00", "#0f0"]];
assert.deepEqual(clipLayer(layer, [[true, false]]), [[null, "#0f0"]]);

const t = createSweaterTemplate("S", 22, 30);
assert.equal(t.active, "front");
assert.equal(t.construction, "raglan");
assert.equal(t.pieces.back.rows, t.pieces.front.rows);
console.log("garment template tests passed");

// Editable shapes: new templates store the silhouette as No Stitch paint, which doesn't count as artwork.
{
  const { templateHasPaint: hp } = await import("./garment-templates.ts");
  const t = createSweaterTemplate("M", 22, 30);
  assert.equal(t.editableShape, true);
  assert.ok(t.pieces.front.colors.some((r) => r.includes("#c9c2b8")));
  assert.equal(hp(t), false);
  console.log("editable shape tests passed");
}
