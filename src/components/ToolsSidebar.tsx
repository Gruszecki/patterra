import { Brush, Eraser, PaintBucket, BoxSelect, Type, Ruler, RectangleHorizontal } from "lucide-react";

// Custom icons drawing an actual solid/dashed diagonal line.
const SolidLineIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <line x1="4" y1="20" x2="20" y2="4" />
  </svg>
);

const DashedLineIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeDasharray="4 3"
    className={className}
    aria-hidden="true"
  >
    <line x1="4" y1="20" x2="20" y2="4" />
  </svg>
);
import { CanvasConfigPanel, type CanvasConfig } from "./CanvasConfigPanel";
import { BackgroundColorButton } from "./BackgroundColorButton";
import { YarnPalette } from "./YarnPalette";
import { SymbolPalette } from "./SymbolPalette";
import { SegmentCountsPanel } from "./SegmentCountsPanel";
import type { SegmentCountMode, SegmentSide } from "@/lib/segments";
import { useI18n } from "@/hooks/use-i18n";

import { ShapesTool } from "./ShapesTool";
import { rectangleLabels, shapeLabels, type ShapeKind } from "@/lib/rectangle";
import type { Tool } from "@/lib/tools";
import type { LayerMode } from "@/lib/layers";
import type { StitchSymbol } from "@/lib/symbols";

interface PaletteApi {
  palette: string[];
  addColor: (color: string) => boolean;
  removeColor: (color: string) => void;
  updateColor: (index: number, color: string) => void;
  resetPalette: () => void;
}

const TOOL_DEFS: { id: Tool; icon: React.ComponentType<{ className?: string }>; shortcut: string }[] = [
  { id: "brush", icon: Brush, shortcut: "B" },
  { id: "eraser", icon: Eraser, shortcut: "E" },
  { id: "fill", icon: PaintBucket, shortcut: "F" },
  { id: "rectangle", icon: RectangleHorizontal, shortcut: "U" },
  { id: "guideline-solid", icon: SolidLineIcon, shortcut: "L" },
  { id: "guideline-dashed", icon: DashedLineIcon, shortcut: "D" },
  { id: "text", icon: Type, shortcut: "T" },
  { id: "select", icon: BoxSelect, shortcut: "S" },
  { id: "ruler", icon: Ruler, shortcut: "R" },
];

// Reduced toolset shown when editing a generated grading size. Region tools
// and structural tools (fill/select/text/guidelines, canvas config, segment
// counts, background color) stay out so per-size edits remain pixel-only.
const GRADING_TOOL_IDS = new Set<Tool>(["brush", "eraser", "ruler"]);

interface Props {
  config: CanvasConfig;
  onConfigChange: (next: CanvasConfig) => void;
  selectedColor: string;
  onSelectColor: (color: string) => void;
  selectedSymbol: string;
  onSelectSymbol: (id: string) => void;
  activeSymbols: StitchSymbol[];
  onAddSymbol: (id: string) => void;
  onRemoveSymbol: (id: string) => void;
  mode: LayerMode;
  onModeChange: (mode: LayerMode) => void;
  chosenShape: ShapeKind;
  onChooseShape: (shape: ShapeKind) => void;
  tool: Tool;
  onSelectTool: (tool: Tool) => void;
  paletteApi: PaletteApi;
  segmentMode: SegmentCountMode;
  onSegmentModeChange: (mode: SegmentCountMode) => void;
  segmentSide: SegmentSide;
  onSegmentSwitchSide: () => void;
  /**
   * "chart" (default) shows the full toolset. "grading" shows a reduced
   * toolset for editing per-size generated charts (brush/eraser/ruler +
   * palette only; no canvas config, no background color, no segments).
   */
  variant?: "chart" | "grading";
}

export function ToolsSidebar({
  config,
  onConfigChange,
  selectedColor,
  onSelectColor,
  selectedSymbol,
  onSelectSymbol,
  activeSymbols,
  onAddSymbol,
  onRemoveSymbol,
  mode,
  onModeChange,
  tool,
  chosenShape,
  onChooseShape,
  onSelectTool,
  paletteApi,
  segmentMode,
  onSegmentModeChange,
  segmentSide,
  onSegmentSwitchSide,
  variant = "chart",
}: Props) {
  const { t, lang } = useI18n();
  const toolLabel: Record<Tool, string> = {
    brush: t.tools.brush,
    eraser: t.tools.eraser,
    fill: t.tools.fill,
    rectangle: rectangleLabels(lang).rectangle,
    circle: shapeLabels(lang).circle,
    select: t.tools.select,
    text: t.tools.text,
    ruler: t.tools.ruler,
    "guideline-solid": t.tools.guidelineSolid,
    "guideline-dashed": t.tools.guidelineDashed,
    "region-anchor": "Anchor",
    "region-repeat": "Repeat",
    "region-growth": "Growth",
  };
  const isGrading = variant === "grading";
  const visibleTools = isGrading
    ? TOOL_DEFS.filter((d) => GRADING_TOOL_IDS.has(d.id))
    : TOOL_DEFS;
  return (
    <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-r border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm">
      <div>
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {t.tools.title}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground/80">
          {isGrading ? "Edit this size by hand. Brush, eraser, ruler, and palette only." : t.tools.subtitle}
        </p>
      </div>

      

      <div className="grid grid-cols-3 gap-2">
        {visibleTools.map(({ id, icon: Icon, shortcut }) => {
          if (id === "rectangle") return <ShapesTool key={id} chosen={chosenShape} active={tool === "rectangle" || tool === "circle"} disabled={mode === "symbol"} onChoose={onChooseShape} />;
          const active = tool === id;
          const label = toolLabel[id];
          // Text tool only paints colors, hide it in symbol mode for clarity.
          const disabled = mode === "symbol" && id === "text";
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              disabled={disabled}
              onClick={() => onSelectTool(id)}
              title={disabled ? `${label} — ${t.tools.colorOnlyHint}` : `${label} (${shortcut})`}
              aria-keyshortcuts={shortcut}
              className={`group relative flex aspect-square flex-col items-center justify-center gap-1.5 border p-2 px-[8px] shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-cozy)] ${
                active
                  ? "border-primary/60 bg-primary/15 text-primary"
                  : "border-border/60 bg-card/60 text-card-foreground hover:border-primary/40 hover:bg-card"
              } rounded-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0`}
            >
              <span
                className={`absolute right-1 top-1 text-[8px] font-semibold leading-none mx-[5px] my-[4px] py-0 px-0 ${
                  active ? "text-primary/70" : "text-muted-foreground/60"
                }`}
              >
                {shortcut}
              </span>
              <Icon
                className={`h-4 w-4 transition-colors ${
                  active ? "text-primary" : "text-muted-foreground group-hover:text-primary"
                }`}
              />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>

      {!isGrading && <CanvasConfigPanel config={config} onChange={onConfigChange} />}

      {!isGrading && (
        <BackgroundColorButton
          color={config.backgroundColor}
          onChange={(c) => onConfigChange({ ...config, backgroundColor: c })}
        />
      )}

      <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)] backdrop-blur-sm">
        <div
          role="tablist"
          aria-label="Palette layer"
          className="mb-3 grid grid-cols-2 gap-1 rounded-xl border border-border/60 bg-muted/40 p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={mode === "color"}
            onClick={() => onModeChange("color")}
            className={`rounded-lg px-2 py-1.5 text-xs font-medium transition-all ${
              mode === "color"
                ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
                : "text-muted-foreground hover:bg-card hover:text-foreground"
            }`}
          >
            {t.palette.colors}
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mode === "symbol"}
            onClick={() => onModeChange("symbol")}
            className={`rounded-lg px-2 py-1.5 text-xs font-medium transition-all ${
              mode === "symbol"
                ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
                : "text-muted-foreground hover:bg-card hover:text-foreground"
            }`}
          >
            {t.palette.symbols}
          </button>
        </div>

        {mode === "color" ? (
          <YarnPalette
            palette={paletteApi.palette}
            selected={selectedColor}
            onSelect={onSelectColor}
            onAddColor={paletteApi.addColor}
            onRemoveColor={paletteApi.removeColor}
            onUpdateColor={paletteApi.updateColor}
            onReset={paletteApi.resetPalette}
            instantAddColor
          />
        ) : (
          <SymbolPalette
            selected={selectedSymbol}
            onSelect={onSelectSymbol}
            activeSymbols={activeSymbols}
            onAddSymbol={onAddSymbol}
            onRemoveSymbol={onRemoveSymbol}
          />
        )}
      </section>

      {!isGrading && (
        <SegmentCountsPanel
          mode={segmentMode}
          onModeChange={onSegmentModeChange}
          side={segmentSide}
          onSwitchSide={onSegmentSwitchSide}
        />
      )}
    </aside>
  );
}
