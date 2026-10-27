import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/** Measurement units for physical sizes (fabric size, gauge, stitch size). */
export type Units = "cm" | "in";

const STORAGE_KEY = "patterra-units";

export const CM_PER_IN = 2.54;
/** Gauge stored per 10 cm; per-inch value = per-10cm × 0.254. */
export const IN_PER_10CM = 10 / CM_PER_IN; // ≈ 3.937 in per 10 cm

export function cmToIn(cm: number): number {
  return cm / CM_PER_IN;
}

export function inToCm(inches: number): number {
  return inches * CM_PER_IN;
}

/** Convert a gauge stored as "stitches per 10 cm" to "stitches per inch". */
export function gauge10cmToInch(gauge: number): number {
  return gauge / IN_PER_10CM;
}

/** Convert a per-inch gauge back to the canonical per-10cm storage. */
export function gaugeInchTo10cm(gauge: number): number {
  return gauge * IN_PER_10CM;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Format a physical length stored in cm for display in the chosen units. */
export function formatLength(cm: number, units: Units): string {
  if (units === "in") return `${cmToIn(cm).toFixed(1)}″`;
  return `${cm.toFixed(1)} cm`;
}

/** Format a width × height pair with one shared unit suffix. */
export function formatLengthPair(wCm: number, hCm: number, units: Units): string {
  const w = units === "in" ? cmToIn(wCm) : wCm;
  const h = units === "in" ? cmToIn(hCm) : hCm;
  const d = units === "in" ? 1 : 1;
  return `${w.toFixed(d)}×${h.toFixed(d)} ${units === "in" ? "″" : "cm"}`;
}

/** Format a single length number (no unit suffix) in the chosen units. */
export function formatLengthValue(cm: number, units: Units, decimals = 1): string {
  return (units === "in" ? cmToIn(cm) : cm).toFixed(decimals);
}

/** Format a gauge pair ("stitches × rows") with its unit hint. */
export function formatGauge(
  stitchGauge: number,
  rowGauge: number,
  units: Units,
): string {
  const s = round2(units === "in" ? gauge10cmToInch(stitchGauge) : stitchGauge);
  const r = round2(units === "in" ? gauge10cmToInch(rowGauge) : rowGauge);
  return `${s}×${r} / ${units === "in" ? "in" : "10 cm"}`;
}

/** Read the persisted units without React (for non-component code like exports). */
export function getStoredUnits(): Units {
  try {
    if (typeof window === "undefined") return "cm";
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "in" ? "in" : "cm";
  } catch {
    return "cm";
  }
}

interface UnitsContextValue {
  units: Units;
  setUnits: (u: Units) => void;
  /** True when inches are selected. */
  isIn: boolean;
}

const UnitsContext = createContext<UnitsContextValue | null>(null);

export function UnitsProvider({ children }: { children: ReactNode }) {
  // Start on the SSR-safe default and adopt the stored choice after mount,
  // so the first client render matches the server HTML.
  const [units, setUnitsState] = useState<Units>("cm");

  useEffect(() => {
    setUnitsState(getStoredUnits());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, units);
    } catch {
      // ignore
    }
  }, [units]);

  const setUnits = useCallback((u: Units) => setUnitsState(u), []);

  const value = useMemo<UnitsContextValue>(
    () => ({ units, setUnits, isIn: units === "in" }),
    [units, setUnits],
  );

  return <UnitsContext.Provider value={value}>{children}</UnitsContext.Provider>;
}

export function useUnits(): UnitsContextValue {
  const ctx = useContext(UnitsContext);
  if (!ctx) throw new Error("useUnits must be used within UnitsProvider");
  return ctx;
}
