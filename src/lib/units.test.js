import {
  cmToIn,
  inToCm,
  gauge10cmToInch,
  gaugeInchTo10cm,
  formatLength,
  formatGauge,
  CM_PER_IN,
} from "./units.tsx";

// 1 inch = 2.54 cm exactly
if (cmToIn(CM_PER_IN) !== 1) throw new Error("cmToIn(2.54) must be 1");
if (cmToIn(10).toFixed(3) !== "3.937") throw new Error("10 cm must be 3.937 in");

// Round trip cm → in → cm stays accurate
if (Math.abs(inToCm(cmToIn(27.3)) - 27.3) > 1e-9)
  throw new Error("cm/in round trip must be lossless");

// Gauge: 20 sts per 10 cm ≈ 5.08 sts per inch; round trip must hold
const perInch = gauge10cmToInch(20);
if (Math.abs(perInch - 5.08) > 0.01) throw new Error("20/10cm must be ~5.08/in");
if (Math.abs(gaugeInchTo10cm(perInch) - 20) > 1e-9)
  throw new Error("gauge round trip must be lossless");

// Formatting in cm
if (formatLength(12.34, "cm") !== "12.3 cm")
  throw new Error("cm format must use one decimal + ' cm'");

// Formatting in inches: 10 cm → 3.9″
if (formatLength(10, "in") !== "3.9″")
  throw new Error("inch format must convert cm and use the ″ mark");

// Gauge formatting respects units
if (formatGauge(20, 24, "cm") !== "20×24 / 10 cm")
  throw new Error("cm gauge format");
if (formatGauge(20, 24, "in") !== "5.08×6.1 / in")
  throw new Error("inch gauge format must convert per-10cm to per-inch");

console.log("units tests passed");
