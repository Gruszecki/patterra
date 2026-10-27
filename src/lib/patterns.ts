import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import type { Guideline } from "@/lib/guidelines";
import { isGarmentTemplate, type GarmentTemplate } from "@/lib/garment-templates";
import { supabase } from "@/integrations/supabase/client";

export interface SavedPattern {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  config: CanvasConfig;
  grid: (string | null)[][];
  symbols?: (string | null)[][];
  guidelines?: Guideline[];
  isEditable?: boolean;
  template?: GarmentTemplate | null;
}

const LOCAL_STORAGE_KEY = "stitchly:patterns:v1";
const MIGRATED_FLAG_PREFIX = "stitchly:migrated:";

interface PatternRow {
  id: string;
  name: string;
  config: CanvasConfig;
  grid: (string | null)[][];
  symbols: (string | null)[][] | null;
  guidelines?: Guideline[] | null;
  is_editable?: boolean | null;
  template?: unknown;
  created_at: string;
  updated_at: string;
}

function rowToPattern(r: PatternRow): SavedPattern {
  return {
    id: r.id,
    name: r.name,
    config: r.config,
    grid: r.grid,
    symbols: r.symbols ?? undefined,
    guidelines: Array.isArray(r.guidelines) ? r.guidelines : [],
    isEditable: r.is_editable ?? true,
    template: isGarmentTemplate(r.template) ? r.template : null,
    createdAt: new Date(r.created_at).getTime(),
    updatedAt: new Date(r.updated_at).getTime(),
  };
}

export async function listPatterns(): Promise<SavedPattern[]> {
  const { data, error } = await supabase
    .from("patterns")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as PatternRow[]).map(rowToPattern);
}

export async function savePattern(input: {
  id?: string;
  name: string;
  config: CanvasConfig;
  grid: (string | null)[][];
  symbols?: (string | null)[][];
  guidelines?: Guideline[];
  template?: GarmentTemplate | null;
}): Promise<SavedPattern> {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) throw new Error("Not signed in");

  const translateError = (msg: string): Error => {
    if (msg.includes("FREE_LIMIT")) {
      return Object.assign(new Error("Free plan allows 3 saved patterns. Upgrade to Premium for unlimited saves."), { code: "FREE_LIMIT" });
    }
    if (msg.includes("PATTERN_LOCKED")) {
      return Object.assign(new Error("This pattern is read-only on the Free plan."), { code: "PATTERN_LOCKED" });
    }
    return new Error(msg);
  };

  if (input.id) {
    const { data, error } = await supabase
      .from("patterns")
      .update({
        name: input.name,
        config: input.config as never,
        grid: input.grid as never,
        symbols: (input.symbols ?? null) as never,
        ...(input.guidelines ? { guidelines: input.guidelines as never } : {}),
        template: (input.template ?? null) as never,
      })
      .eq("id", input.id)
      .select()
      .single();
    if (error) throw translateError(error.message);
    return rowToPattern(data as unknown as PatternRow);
  }

  const { data, error } = await supabase
    .from("patterns")
    .insert({
      user_id: user.id,
      name: input.name,
      config: input.config as never,
      grid: input.grid as never,
      symbols: (input.symbols ?? null) as never,
        ...(input.guidelines ? { guidelines: input.guidelines as never } : {}),
      template: (input.template ?? null) as never,
    })
    .select()
    .single();
  if (error) throw translateError(error.message);
  return rowToPattern(data as unknown as PatternRow);
}

export async function deletePattern(id: string): Promise<void> {
  const { error } = await supabase.from("patterns").delete().eq("id", id);
  if (error) throw error;
}

// ---- localStorage migration ----

interface LegacyPattern {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  config: CanvasConfig;
  grid: (string | null)[][];
  symbols?: (string | null)[][];
}

function readLocalPatterns(): LegacyPattern[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (p): p is LegacyPattern =>
        p && typeof p.id === "string" && typeof p.name === "string" && Array.isArray(p.grid),
    );
  } catch {
    return [];
  }
}

export function hasLocalPatterns(): boolean {
  return readLocalPatterns().length > 0;
}

export async function migrateLocalPatterns(userId: string): Promise<number> {
  if (typeof window === "undefined") return 0;
  const flagKey = MIGRATED_FLAG_PREFIX + userId;
  if (window.localStorage.getItem(flagKey)) return 0;
  const local = readLocalPatterns();
  if (local.length === 0) {
    window.localStorage.setItem(flagKey, "1");
    return 0;
  }
  const rows = local.map((p) => ({
    user_id: userId,
    name: p.name,
    config: p.config as never,
    grid: p.grid as never,
    symbols: (p.symbols ?? null) as never,
  }));
  const { error } = await supabase.from("patterns").insert(rows);
  if (error) throw error;
  window.localStorage.setItem(flagKey, "1");
  // Clear local copy after successful migration so it's not re-migrated to another account.
  window.localStorage.removeItem(LOCAL_STORAGE_KEY);
  return local.length;
}
