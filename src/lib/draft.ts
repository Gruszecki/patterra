import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import type { Guideline } from "@/lib/guidelines";

const DRAFT_KEY = "stitchly:draft:v1";

export interface CanvasDraft {
  config: CanvasConfig;
  colors: (string | null)[][];
  symbols: (string | null)[][];
  guidelines: Guideline[];
  currentId: string | null;
  currentName: string | null;
  savedAt: number;
}

export function loadDraft(): CanvasDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (
      !data ||
      typeof data !== "object" ||
      !data.config ||
      !Array.isArray(data.colors) ||
      !Array.isArray(data.symbols)
    ) {
      return null;
    }
    return {
      config: data.config,
      colors: data.colors,
      symbols: data.symbols,
      guidelines: Array.isArray(data.guidelines) ? data.guidelines : [],
      currentId: typeof data.currentId === "string" ? data.currentId : null,
      currentName: typeof data.currentName === "string" ? data.currentName : null,
      savedAt: typeof data.savedAt === "number" ? data.savedAt : 0,
    };
  } catch {
    return null;
  }
}

export function saveDraft(draft: Omit<CanvasDraft, "savedAt">) {
  if (typeof window === "undefined") return;
  try {
    const payload: CanvasDraft = { ...draft, savedAt: Date.now() };
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
  } catch {
    /* ignore quota */
  }
}

export function clearDraft() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
