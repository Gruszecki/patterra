import { useState } from "react";
import { Check, X, RotateCcw } from "lucide-react";
import { HexColorPicker } from "react-colorful";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { PALETTE_MAX, PALETTE_MIN, normalizeHex } from "@/hooks/use-palette";
import { useI18n } from "@/hooks/use-i18n";
import { NO_STITCH, isNoStitch, NO_STITCH_FILL, NO_STITCH_HATCH } from "@/lib/palette";
import { InstantColorButton } from "./InstantColorButton";
import { MobileColorSwatch } from "./MobileColorSwatch";
import { MobileColorEditor } from "./MobileColorEditor";
import { colorHoldHints } from "@/lib/color-long-press";

interface Props {
  palette: string[];
  selected: string;
  onSelect: (color: string) => void;
  onAddColor: (color: string) => boolean;
  onRemoveColor: (color: string) => void;
  onUpdateColor: (index: number, color: string) => void;
  onReset: () => void;
  instantAddColor?: boolean;
  mobileRemoval?: boolean;
}

export function YarnPalette({
  palette,
  selected,
  onSelect,
  onAddColor,
  onRemoveColor,
  onUpdateColor,
  onReset,
  mobileRemoval = false,
}: Props) {
  const { t, lang } = useI18n();
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("#000000");
  const [hexInput, setHexInput] = useState("#000000");
  const canRemove = palette.length > PALETTE_MIN;

  const openEditor = (index: number) => {
    const c = normalizeHex(palette[index] ?? "") ?? "#000000";
    setDraft(c);
    setHexInput(c);
    setEditing(index);
  };

  const saveEdit = () => {
    const hex = normalizeHex(hexInput);
    if (editing === null || !hex) return;
    const old = palette[editing];
    onUpdateColor(editing, hex);
    if (old && old.toLowerCase() === selected.toLowerCase()) onSelect(hex);
    setEditing(null);
  };

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {isNoStitch(selected) ? t.palette.noStitch : selected.toLowerCase()}
        </span>
        <span className="text-[10px] text-muted-foreground">{t.palette.countOf(palette.length, PALETTE_MAX)}</span>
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
          if (mobileRemoval) return (
            <MobileColorSwatch
              key={c}
              type="button"
              canRemove={canRemove}
              onHold={() => onRemoveColor(c)}
              onClick={() => onSelect(c)}
              onDoubleClick={() => openEditor(i)}
              aria-label={t.palette.selectYarn(c)}
              aria-pressed={isSelected}
              className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-[var(--shadow-soft)] ${isSelected ? "border-foreground" : "border-card"}`}
              style={{ background: c }}
            >
              {isSelected && <Check className="h-3.5 w-3.5" style={{ color: getReadableInk(c) }} strokeWidth={3} />}
            </MobileColorSwatch>
          );
          return (
            <Popover key={i} open={editing === i} onOpenChange={(o) => (o ? openEditor(i) : setEditing(null))}>
              <PopoverAnchor asChild>
                <div className="group relative">
                  <button
                    type="button"
                    onClick={() => onSelect(c)}
                    onDoubleClick={() => openEditor(i)}
                    onKeyDown={(e) => { if (e.key === "F2") { e.preventDefault(); openEditor(i); } }}
                    aria-label={t.palette.selectYarn(c)}
                    title={`${t.palette.selectYarn(c)} — ${t.palette.editHint}`}
                    aria-pressed={isSelected}
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-[var(--shadow-soft)] transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
                      isSelected ? "border-foreground" : "border-card"
                    }`}
                    style={{ background: c }}
                  >
                    {isSelected && (
                      <Check className="h-3.5 w-3.5" style={{ color: getReadableInk(c) }} strokeWidth={3} />
                    )}
                  </button>
                  {canRemove && (
                    <button
                      type="button"
                      onClick={() => onRemoveColor(c)}
                      className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border border-card bg-destructive text-destructive-foreground opacity-0 shadow-sm transition-opacity hover:scale-110 focus-visible:opacity-100 group-hover:opacity-100"
                      aria-label={t.palette.removeColor(c)}
                      title={t.palette.removeColor(c)}
                    >
                      <X className="h-2.5 w-2.5" strokeWidth={3} />
                    </button>
                  )}
                </div>
              </PopoverAnchor>
              <PopoverContent side="right" align="start" sideOffset={10} collisionPadding={12} aria-label={t.palette.editColor(c)} onOpenAutoFocus={(e) => e.preventDefault()} className="w-72 max-w-[calc(100vw-24px)] rounded-lg p-4">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold">{t.palette.editColor(c)}</span>
                  <Button type="button" variant="ghost" size="icon" aria-label={t.palette.done} onClick={() => setEditing(null)} className="h-7 w-7"><X className="h-4 w-4" /></Button>
                </div>
                <form onSubmit={(e) => { e.preventDefault(); saveEdit(); }}>
                  <div className="[&_.react-colorful]:h-48! [&_.react-colorful]:w-full! [&_.react-colorful__saturation]:rounded-t-md [&_.react-colorful__last-control]:rounded-b-md">
                    <HexColorPicker color={draft} onChange={(n) => { setDraft(n); setHexInput(n); }} />
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <span aria-hidden="true" className="h-9 w-9 shrink-0 rounded-md border border-border" style={{ backgroundColor: draft }} />
                    <Input aria-label="Hex" value={hexInput} onChange={(e) => { setHexInput(e.target.value); const h = normalizeHex(e.target.value); if (h) setDraft(h); }} autoComplete="off" spellCheck={false} maxLength={7} className="min-w-0 flex-1 font-mono" />
                    <Button type="submit" disabled={!normalizeHex(hexInput)}>{t.palette.saveColor}</Button>
                  </div>
                </form>
              </PopoverContent>
            </Popover>
          );
        })}
        <InstantColorButton palette={palette} selected={selected} onAdd={onAddColor} onSelect={onSelect} />
      </div>

      {mobileRemoval && editing !== null && palette[editing] && (
        <MobileColorEditor key={palette[editing]} color={palette[editing]} onSave={(hex) => {
          onUpdateColor(editing, hex);
          if (palette[editing]?.toLowerCase() === selected.toLowerCase()) onSelect(hex);
        }} onClose={() => setEditing(null)} />
      )}

      <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
        <span>{mobileRemoval ? (colorHoldHints[lang] ?? colorHoldHints.en) : t.palette.editHint}</span>
        <button
          type="button"
          onClick={onReset}
          className="flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 hover:bg-muted hover:text-foreground"
          title={t.palette.resetTitle}
        >
          <RotateCcw className="h-3 w-3" />
          {t.palette.reset}
        </button>
      </div>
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
