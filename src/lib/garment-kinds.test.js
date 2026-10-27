import assert from "node:assert/strict";
import { TEMPLATE_KINDS, createTemplate, isGarmentTemplate, kindPieces, templateMask } from "./garment-templates.ts";
for (const k of TEMPLATE_KINDS) for (const sz of ["S","M","L"]) {
  const t = createTemplate(k, sz, 22, 30);
  assert.ok(isGarmentTemplate(t), k);
  for (const p of kindPieces(k)) {
    const m = templateMask(k, sz, p, 22, 30);
    const inside = m.flat().filter((v) => !v).length;
    assert.ok(inside > m.flat().length * 0.4, `${k} ${p} mostly inside`);
    assert.ok(m[m.length-1].some(v=>!v) && m[0].some(v=>!v) , `${k} ${p} rows`);
  }
}
const t = createTemplate("mittens","M",22,30);
console.log("garment kinds tests passed");
