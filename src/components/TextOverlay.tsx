import { useEffect, useRef, useState } from "react";
import { Check, RotateCw, Type, X } from "lucide-react";
import { FONT_PRESETS, getFontPreset, type FontPresetId, type TextObject } from "@/lib/text-rasterize";
import { useI18n } from "@/hooks/use-i18n";

interface Props {
  object: TextObject;
  cellW: number;
  cellH: number;
  gridRows: number;
  gridCols: number;
  onChange: (next: TextObject) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

type DragMode =
  | { kind: "move"; startX: number; startY: number; cx: number; cy: number }
  | {
      kind: "resize";
      handle: "nw" | "ne" | "sw" | "se";
      startX: number;
      startY: number;
      width: number;
      height: number;
      cx: number;
      cy: number;
    }
  | { kind: "rotate"; cx: number; cy: number; startAngle: number; baseRotation: number }
  | null;

export function TextOverlay({
  object,
  cellW,
  cellH,
  gridRows,
  gridCols,
  onChange,
  onConfirm,
  onCancel,
}: Props) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(true);
  const dragRef = useRef<DragMode>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Center in pixels.
  const px = object.cx * cellW;
  const py = object.cy * cellH;
  const w = Math.max(8, object.widthCells * cellW);
  const h = Math.max(8, object.heightCells * cellH);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      e.preventDefault();
      if (d.kind === "move") {
        const dx = (e.clientX - d.startX) / cellW;
        const dy = (e.clientY - d.startY) / cellH;
        onChange({
          ...object,
          cx: clamp(d.cx + dx, 0, gridCols),
          cy: clamp(d.cy + dy, 0, gridRows),
        });
      } else if (d.kind === "resize") {
        const dxCells = (e.clientX - d.startX) / cellW;
        const dyCells = (e.clientY - d.startY) / cellH;
        const sx = d.handle === "ne" || d.handle === "se" ? 1 : -1;
        const sy = d.handle === "se" || d.handle === "sw" ? 1 : -1;
        const newW = Math.max(1, d.width + sx * dxCells);
        const newH = Math.max(1, d.height + sy * dyCells);
        onChange({ ...object, widthCells: newW, heightCells: newH });
      } else if (d.kind === "rotate") {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        const ox = rect.left + rect.width / 2;
        const oy = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - oy, e.clientX - ox);
        let nextRotation = d.baseRotation + (angle - d.startAngle);
        if (e.ctrlKey || e.metaKey) {
          const step = Math.PI / 4; // 45°
          nextRotation = Math.round(nextRotation / step) * step;
        }
        onChange({ ...object, rotation: nextRotation });
      }
    };
    const up = () => {
      dragRef.current = null;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [cellW, cellH, gridCols, gridRows, object, onChange]);

  const startMove = (e: React.PointerEvent) => {
    e.stopPropagation();
    dragRef.current = {
      kind: "move",
      startX: e.clientX,
      startY: e.clientY,
      cx: object.cx,
      cy: object.cy,
    };
  };
  const startResize =
    (handle: "nw" | "ne" | "sw" | "se") => (e: React.PointerEvent) => {
      e.stopPropagation();
      dragRef.current = {
        kind: "resize",
        handle,
        startX: e.clientX,
        startY: e.clientY,
        width: object.widthCells,
        height: object.heightCells,
        cx: object.cx,
        cy: object.cy,
      };
    };
  const startRotate = (e: React.PointerEvent) => {
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    dragRef.current = {
      kind: "rotate",
      cx: object.cx,
      cy: object.cy,
      startAngle: Math.atan2(e.clientY - oy, e.clientX - ox),
      baseRotation: object.rotation,
    };
  };

  const preset = getFontPreset(object.fontId);
  // Match the rasterizer's font-fit: start at h*0.9, then shrink uniformly to
  // fit text width inside w. Keeps the overlay in sync with what gets pasted
  // (otherwise text appears taller in the overlay than after applying).
  const measureRef = useRef<HTMLSpanElement>(null);
  const [fontSizePx, setFontSizePx] = useState(() => h * 0.9);
  useEffect(() => {
    const span = measureRef.current;
    if (!span) return;
    const base = h * 0.9;
    span.style.font = `${preset.weight} ${base}px ${preset.family}`;
    span.textContent = object.text || " ";
    const tw = Math.max(1, span.getBoundingClientRect().width);
    const ratio = Math.min(w / tw, 1);
    setFontSizePx(Math.max(4, Math.floor(base * ratio)));
  }, [object.text, object.fontId, w, h, preset.family, preset.weight]);

  return (
    <>
      {/* Hidden measurement node — keeps overlay font-size in sync with rasterizer. */}
      <span
        ref={measureRef}
        aria-hidden
        style={{
          position: "absolute",
          visibility: "hidden",
          whiteSpace: "pre",
          left: -99999,
          top: -99999,
        }}
      />
      {/* Bounding box overlay */}
      <div
        ref={containerRef}
        className="absolute z-20"
        style={{
          left: px - w / 2,
          top: py - h / 2,
          width: w,
          height: h,
          transform: `rotate(${object.rotation}rad)`,
          transformOrigin: "center center",
        }}
      >
        <div
          onPointerDown={startMove}
          className="relative h-full w-full cursor-move select-none rounded-sm border-2 border-dashed border-primary bg-primary/5"
          style={{ touchAction: "none" }}
        >
          <div
            className="flex h-full w-full items-center justify-center overflow-hidden text-center leading-none"
            style={{
              color: object.color,
              fontFamily: preset.family,
              fontWeight: preset.weight,
              fontSize: fontSizePx,
              imageRendering: preset.pixelated ? "pixelated" : undefined,
              WebkitFontSmoothing: preset.pixelated ? "none" : undefined,
            }}
          >
            {object.text || " "}
          </div>

          {/* Corner resize handles */}
          {(["nw", "ne", "sw", "se"] as const).map((h) => (
            <div
              key={h}
              onPointerDown={startResize(h)}
              className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-card shadow"
              style={{
                left: h.includes("w") ? 0 : "100%",
                top: h.includes("n") ? 0 : "100%",
                cursor:
                  h === "nw" || h === "se" ? "nwse-resize" : "nesw-resize",
                touchAction: "none",
              }}
            />
          ))}

          {/* Rotate handle */}
          <div
            onPointerDown={startRotate}
            className="absolute left-1/2 flex h-6 w-6 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border-2 border-primary bg-card text-primary shadow"
            style={{ top: -28, touchAction: "none" }}
            title={t.text.rotate}
          >
            <RotateCw className="h-3 w-3" />
          </div>
          <div
            className="absolute left-1/2 h-3 w-px -translate-x-1/2 bg-primary"
            style={{ top: -16 }}
            aria-hidden
          />
        </div>
      </div>

      {/* Floating editor (un-rotated, anchored above bbox center) */}
      <div
        className="absolute z-30 flex -translate-x-1/2 -translate-y-full flex-col gap-2 rounded-2xl border border-border/60 bg-card/95 p-3 shadow-[var(--shadow-cozy)] backdrop-blur-sm"
        style={{
          left: px,
          top: py - h / 2 - 44,
          minWidth: 280,
        }}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <Type className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            autoFocus
            value={object.text}
            onChange={(e) => onChange({ ...object, text: e.target.value })}
            onFocus={() => setEditing(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onConfirm();
              } else if (e.key === "Escape") {
                e.preventDefault();
                onCancel();
              }
            }}
            placeholder={t.text.typePlaceholder}
            className="h-8 flex-1 rounded-md border border-input bg-transparent px-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {FONT_PRESETS.map((f) => {
            const active = f.id === object.fontId;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onChange({ ...object, fontId: f.id as FontPresetId })}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/60 text-muted-foreground hover:bg-muted"
                }`}
                style={{ fontFamily: f.family, fontWeight: f.weight }}
              >
                {f.label}
              </button>
            );
          })}
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={onCancel}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-muted-foreground hover:bg-muted"
              title={t.text.cancel}
            >
              <X className="h-3 w-3" />
              {t.text.cancel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground hover:opacity-90"
              title={t.text.apply}
            >
              <Check className="h-3 w-3" />
              {t.text.apply}
            </button>
          </div>
        </div>
        {!editing && null}
      </div>
    </>
  );
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}
