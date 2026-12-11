import { useState } from "react";
import { Check, Plus, X, RotateCcw } from "lucide-react";
import { PALETTE_MAX, PALETTE_MIN, normalizeHex } from "@/hooks/use-palette";
import { useI18n } from "@/hooks/use-i18n";
import { NO_STITCH, isNoStitch, NO_STITCH_FILL, NO_STITCH_HATCH } from "@/lib/palette";
import { InstantColorButton } from "./InstantColorButton";

interface Props {
  palette: string[];
  selected: string;
  onSelect: (color: string) => void;
  onAddColor: (color: string) => boolean;
  onRemoveColor: (color: string) => void;
  onUpdateColor: (index: number, color: string) => void;
  onReset: () => void;
  instantAddColor?: boolean;
}

export function YarnPalette({
  palette,
  selected,
  onSelect,
  onAddColor,
  onRemoveColor,
  onUpdateColor,
  onReset,
  instantAddColor = false,
}: Props) {
  const { t } = useI18n();
  const [editMode, setEditMode] = useState(false);
  const [draftColor, setDraftColor] = useState("#cba27a");
  const canAdd = palette.length < PALETTE_MAX;
  const canRemove = palette.length > PALETTE_MIN;

  const handleAdd = () => {
    const ok = onAddColor(draftColor);
    if (ok) onSelect(normalizeHex(draftColor) ?? draftColor);
  };

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {isNoStitch(selected) ? t.palette.noStitch : selected.toLowerCase()}
        </span>
        <button
          type="button"
          onClick={() => setEditMode((v) => !v)}
          className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider transition-colors ${
            editMode
              ? "bg-primary/20 text-primary"
              : "bg-card/60 text-muted-foreground hover:bg-card"
          }`}
        >
          {editMode ? t.palette.done : t.palette.edit}
        </button>
      </div>

      <div className="mt-3 grid grid-cols-6 gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => onSelect(NO_STITCH)}
            aria-label={t.palette.noStitch}
            title={t.palette.noStitch}
            aria-pressed={isNoStitch(selected)}
            className={`relative h-8 w-8 shrink-0 overflow-hidden rounded-full border-2 shadow-[var(--shadow-soft)] transition-transform hover:scale-110 ${isNoStitch(selected) ? "border-foreground ring-2 ring-primary/40" : "border-card"}`}
            style={{ background: `repeating-linear-gradient(135deg, ${NO_STITCH_FILL} 0 5px, ${NO_STITCH_HATCH} 5px 7px)` }}
          />
        </div>
        {palette.map((c, i) => {
          const isSelected = c.toLowerCase() === selected.toLowerCase();
          return (
            <div key={i} className="relative">
              {editMode ? (
                <label
                  className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-card shadow-[var(--shadow-soft)]"
                  style={{ background: c }}
                  title={t.palette.editColor(c)}
                >
                  <input
                    type="color"
                    value={c}
                    onChange={(e) => onUpdateColor(i, e.target.value)}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    aria-label={t.palette.editColor(c)}
                  />
                </label>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelect(c)}
                  aria-label={t.palette.selectYarn(c)}
                  aria-pressed={isSelected}
                  className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-[var(--shadow-soft)] transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                    isSelected ? "border-foreground" : "border-card"
                  }`}
                  style={{ background: c }}
                >
                  {isSelected && (
                    <Check
                      className="h-3.5 w-3.5"
                      style={{ color: getReadableInk(c) }}
                      strokeWidth={3}
                    />
                  )}
                </button>
              )}
              {editMode && canRemove && (
                <button
                  type="button"
                  onClick={() => onRemoveColor(c)}
                  className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-card bg-destructive text-destructive-foreground shadow-sm hover:scale-110"
                  aria-label={t.palette.removeColor(c)}
                  title={t.palette.removeColor(c)}
                >
                  <X className="h-2.5 w-2.5" strokeWidth={3} />
                </button>
              )}
            </div>
          );
        })}
        {instantAddColor && (
          <InstantColorButton
            palette={palette}
            selected={selected}
            onAdd={onAddColor}
            onSelect={onSelect}
          />
        )}
      </div>

      {editMode && (
        <div className="mt-3 space-y-2 rounded-xl border border-border/60 bg-card/60 p-2">
          {!instantAddColor && <div className="flex flex-wrap items-center gap-2">
            <label
              className="relative flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-card shadow-[var(--shadow-soft)]"
              style={{ background: draftColor }}
              title={t.palette.pickColor}
            >
              <input
                type="color"
                value={draftColor}
                onChange={(e) => setDraftColor(e.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label={t.palette.pickNewColor}
              />
            </label>
            <input
              type="text"
              value={draftColor}
              onChange={(e) => setDraftColor(e.target.value)}
              placeholder="#aabbcc"
              className="min-w-0 flex-1 rounded-lg border border-border bg-card px-2 py-1 font-mono text-xs text-foreground outline-none focus:border-primary/60"
            />
            <button
              type="button"
              onClick={handleAdd}
              disabled={!canAdd}
              className="flex shrink-0 items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[11px] font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              title={canAdd ? t.palette.addColorTitle(PALETTE_MAX) : t.palette.maxColorsTitle(PALETTE_MAX)}
            >
              <Plus className="h-3 w-3" strokeWidth={3} />
              {t.palette.add}
            </button>
          </div>}
          <div className="flex items-center justify-between text-[10px] text-muted-foreground">
            <span>{t.palette.countOf(palette.length, PALETTE_MAX)}</span>
            <button
              type="button"
              onClick={onReset}
              className="flex items-center gap-1 rounded-full px-2 py-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              title={t.palette.resetTitle}
            >
              <RotateCcw className="h-3 w-3" />
              {t.palette.reset}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function getReadableInk(hex: string): string {
  const h = hex.replace("#", "");
  if (h.length !== 6) return "#000";
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.6 ? "#000" : "#fff";
}
