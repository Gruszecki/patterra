import type { CanvasConfig } from "@/components/CanvasConfigPanel";

export interface SavedPattern {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  config: CanvasConfig;
  grid: (string | null)[][];
  // Optional: older saves don't include the symbols layer.
  symbols?: (string | null)[][];
}

const STORAGE_KEY = "stitchly:patterns:v1";

function safeParse(raw: string | null): SavedPattern[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (p): p is SavedPattern =>
        p && typeof p.id === "string" && typeof p.name === "string" && Array.isArray(p.grid),
    );
  } catch {
    return [];
  }
}

export function listPatterns(): SavedPattern[] {
  if (typeof window === "undefined") return [];
  return safeParse(window.localStorage.getItem(STORAGE_KEY)).sort(
    (a, b) => b.updatedAt - a.updatedAt,
  );
}

function writeAll(patterns: SavedPattern[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(patterns));
}

export function savePattern(input: {
  id?: string;
  name: string;
  config: CanvasConfig;
  grid: (string | null)[][];
  symbols?: (string | null)[][];
}): SavedPattern {
  const all = listPatterns();
  const now = Date.now();
  if (input.id) {
    const idx = all.findIndex((p) => p.id === input.id);
    if (idx >= 0) {
      const updated: SavedPattern = {
        ...all[idx],
        name: input.name,
        config: input.config,
        grid: input.grid,
        symbols: input.symbols,
        updatedAt: now,
      };
      all[idx] = updated;
      writeAll(all);
      return updated;
    }
  }
  const created: SavedPattern = {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${now}-${Math.random().toString(36).slice(2, 9)}`,
    name: input.name,
    createdAt: now,
    updatedAt: now,
    config: input.config,
    grid: input.grid,
    symbols: input.symbols,
  };
  writeAll([created, ...all]);
  return created;
}

export function deletePattern(id: string) {
  writeAll(listPatterns().filter((p) => p.id !== id));
}
