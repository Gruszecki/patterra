import { useCallback, useEffect, useState } from "react";
import { YARN_PALETTE } from "@/lib/palette";

const STORAGE_KEY = "stitchly:palette:v1";
export const PALETTE_MIN = 2;
export const PALETTE_MAX = 24;

function normalizeHex(input: string): string | null {
  if (!input) return null;
  let h = input.trim();
  if (!h.startsWith("#")) h = `#${h}`;
  const body = h.slice(1);
  if (body.length === 3 && /^[0-9a-fA-F]{3}$/.test(body)) {
    return (
      "#" +
      body
        .split("")
        .map((c) => c + c)
        .join("")
        .toLowerCase()
    );
  }
  if (body.length === 6 && /^[0-9a-fA-F]{6}$/.test(body)) {
    return ("#" + body).toLowerCase();
  }
  return null;
}

function loadInitial(): string[] {
  if (typeof window === "undefined") return [...YARN_PALETTE];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...YARN_PALETTE];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [...YARN_PALETTE];
    const cleaned = data
      .map((c) => (typeof c === "string" ? normalizeHex(c) : null))
      .filter((c): c is string => !!c);
    if (cleaned.length < PALETTE_MIN) return [...YARN_PALETTE];
    return cleaned.slice(0, PALETTE_MAX);
  } catch {
    return [...YARN_PALETTE];
  }
}

export function usePalette() {
  const [palette, setPalette] = useState<string[]>(() => loadInitial());

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(palette));
    } catch {
      /* ignore quota */
    }
  }, [palette]);

  const addColor = useCallback((color: string) => {
    const hex = normalizeHex(color);
    if (!hex) return false;
    let added = false;
    setPalette((prev) => {
      if (prev.length >= PALETTE_MAX) return prev;
      if (prev.some((c) => c.toLowerCase() === hex)) return prev;
      added = true;
      return [...prev, hex];
    });
    return added;
  }, []);

  const removeColor = useCallback((color: string) => {
    const hex = normalizeHex(color);
    if (!hex) return;
    setPalette((prev) => {
      if (prev.length <= PALETTE_MIN) return prev;
      return prev.filter((c) => c.toLowerCase() !== hex);
    });
  }, []);

  const updateColor = useCallback((index: number, color: string) => {
    const hex = normalizeHex(color);
    if (!hex) return;
    setPalette((prev) => {
      if (index < 0 || index >= prev.length) return prev;
      if (prev.some((c, i) => i !== index && c.toLowerCase() === hex)) return prev;
      const next = prev.slice();
      next[index] = hex;
      return next;
    });
  }, []);

  const resetPalette = useCallback(() => {
    setPalette([...YARN_PALETTE]);
  }, []);

  return { palette, addColor, removeColor, updateColor, resetPalette, normalizeHex };
}

export { normalizeHex };
