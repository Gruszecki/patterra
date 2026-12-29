import { Button } from "@/components/ui/button";
import { ShapesTool } from "./ShapesTool";
import { type ShapeKind } from "@/lib/rectangle";
import { useState } from "react";
import {
  Brush,
  Eraser,
  PaintBucket,
  RectangleHorizontal,
  BoxSelect,
  Type,
  Ruler,
  Settings2,
  Plus,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CanvasConfigPanel, type CanvasConfig } from "./CanvasConfigPanel";
import { BackgroundColorButton } from "./BackgroundColorButton";
import { YarnPalette } from "./YarnPalette";
import { InstantColorButton } from "./InstantColorButton";
import { MobileColorSwatch } from "./MobileColorSwatch";
import { MobileColorEditor } from "./MobileColorEditor";
import { PALETTE_MIN } from "@/hooks/use-palette";
import { NO_STITCH, isNoStitch, NO_STITCH_FILL, NO_STITCH_HATCH } from "@/lib/palette";
import { SymbolPalette } from "./SymbolPalette";
import { SegmentCountsPanel } from "./SegmentCountsPanel";
import type { SegmentCountMode, SegmentSide } from "@/lib/segments";
import { useI18n } from "@/hooks/use-i18n";
import type { Tool } from "@/lib/tools";
import type { LayerMode } from "@/lib/layers";
import type { StitchSymbol } from "@/lib/symbols";
import { getSymbol } from "@/lib/symbols";

const SolidLineIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <line x1="4" y1="20" x2="20" y2="4" />
  </svg>
);
const DashedLineIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round" strokeDasharray="4 3" className={className} aria-hidden="true">
    <line x1="4" y1="20" x2="20" y2="4" />
  </svg>
);

const TOOL_DEFS: { id: Tool; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "brush", icon: Brush },
  { id: "eraser", icon: Eraser },
  { id: "fill", icon: PaintBucket },
  { id: "rectangle", icon: RectangleHorizontal },
  { id: "guideline-solid", icon: SolidLineIcon },
  { id: "guideline-dashed", icon: DashedLineIcon },
  { id: "text", icon: Type },
  { id: "select", icon: BoxSelect },
  { id: "ruler", icon: Ruler },
];

interface PaletteApi {
  palette: string[];
  addColor: (color: string) => boolean;
  removeColor: (color: string, confirmUnused?: boolean) => void;
  updateColor: (index: number, color: string) => void;
  resetPalette: () => void;
}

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
}

export function MobileBottomTools(props: Props) {
  const {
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
  } = props;
  const { t, lang } = useI18n();
  const [moreOpen, setMoreOpen] = useState(false);
  const [editingColor, setEditingColor] = useState<string | null>(null);

  return (
    <div className="shrink-0 border-t border-border/60 bg-sidebar/90 backdrop-blur-md">
      {/* Tools row */}
      <div className="flex items-center gap-2 px-2 pt-2">
        <div className="flex flex-1 gap-1.5 overflow-x-auto cozy-scrollbar pb-1">
          {TOOL_DEFS.map(({ id, icon: Icon }) => {
            if (id === "rectangle") return <ShapesTool key={id} mobile chosen={chosenShape} active={tool === "rectangle" || tool === "circle"} disabled={mode === "symbol"} onChoose={onChooseShape} />;
            const active = tool === id;
            const disabled = mode === "symbol" && id === "text";
            return (
              <Button variant="ghost"
                aria-label={id}
                title={id}
                key={id}
                type="button"
                aria-pressed={active}
                disabled={disabled}
                onClick={() => onSelectTool(id)}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors disabled:opacity-40 ${
                  active
                    ? "border-primary/60 bg-primary/15 text-primary"
                    : "border-border/60 bg-card/60 text-muted-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
              </Button>
            );
          })}
        </div>
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label={t.mobile.moreTools}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-card/60 text-muted-foreground"
            >
              <Settings2 className="h-4 w-4" />
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[88vh] supports-[height:100dvh]:h-[88dvh] overflow-y-auto cozy-scrollbar p-0">
            <SheetHeader className="border-b border-border/60 p-4">
              <SheetTitle className="font-display text-base">{t.mobile.moreTools}</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-5 p-4">
              <CanvasConfigPanel config={config} onChange={onConfigChange} />
              <BackgroundColorButton
                color={config.backgroundColor}
                onChange={(c) => onConfigChange({ ...config, backgroundColor: c })}
              />
              <section className="rounded-2xl border border-border/60 bg-card/70 p-4 shadow-[var(--shadow-soft)]">
                {mode === "color" ? (
                  <YarnPalette
                    instantAddColor
                    mobileRemoval
                    palette={paletteApi.palette}
                    selected={selectedColor}
                    onSelect={onSelectColor}
                    onAddColor={paletteApi.addColor}
                    onRemoveColor={(color) => {
                      paletteApi.removeColor(color, true);
                    }}
                    onUpdateColor={paletteApi.updateColor}
                    onReset={paletteApi.resetPalette}
                  />
                ) : (
                  <SymbolPalette
                    popoverSide="top"
                    selected={selectedSymbol}
                    onSelect={onSelectSymbol}
                    activeSymbols={activeSymbols}
                    onAddSymbol={onAddSymbol}
                    onRemoveSymbol={onRemoveSymbol}
                  />
                )}
              </section>
              <SegmentCountsPanel
                mode={segmentMode}
                onModeChange={onSegmentModeChange}
                side={segmentSide}
                onSwitchSide={onSegmentSwitchSide}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Mode toggle + palette/symbol row */}
      <div className="flex items-center gap-2 px-2 pb-2 pt-1.5">
        <div className="flex shrink-0 gap-0.5 rounded-lg border border-border/60 bg-muted/40 p-0.5">
          <button
            type="button"
            aria-pressed={mode === "color"}
            onClick={() => onModeChange("color")}
            className={`rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
              mode === "color"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground"
            }`}
          >
            {t.palette.colors}
          </button>
          <button
            type="button"
            aria-pressed={mode === "symbol"}
            onClick={() => onModeChange("symbol")}
            className={`rounded-md px-2 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
              mode === "symbol"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground"
            }`}
          >
            {t.palette.symbols}
          </button>
        </div>

        <div className="flex flex-1 items-center gap-1.5 overflow-x-auto cozy-scrollbar px-1 py-1.5">
          {mode === "color" && (
          <button
            type="button"
            onClick={() => onSelectColor(NO_STITCH)}
            aria-label={t.palette.noStitch}
            title={t.palette.noStitch}
            aria-pressed={isNoStitch(selectedColor)}
            className={`relative h-8 w-8 shrink-0 overflow-hidden rounded-full border-2 shadow-[var(--shadow-soft)] transition-transform hover:scale-110 ${isNoStitch(selectedColor) ? "border-foreground ring-2 ring-primary/40" : "border-card"}`}
            style={{ background: `repeating-linear-gradient(135deg, ${NO_STITCH_FILL} 0 5px, ${NO_STITCH_HATCH} 5px 7px)` }}
          />)}
          {mode === "color"
            ? paletteApi.palette.map((c) => {
                const isSel = c.toLowerCase() === selectedColor.toLowerCase();
                return (
                  <MobileColorSwatch
                    key={c}
                    type="button"
                    canRemove={paletteApi.palette.length > PALETTE_MIN}
                    onHold={() => paletteApi.removeColor(c, true)}
                    onClick={() => onSelectColor(c)}
                    onDoubleClick={() => setEditingColor(c)}
                    aria-pressed={isSel}
                    aria-label={c}
                    style={{ background: c }}
                    className={`h-8 w-8 shrink-0 rounded-full border-2 shadow-[var(--shadow-soft)] transition-all ${
                      isSel ? "border-foreground ring-2 ring-primary/40 ring-offset-1 ring-offset-sidebar" : "border-card"
                    }`}
                  />
                );
              })
            : activeSymbols.map((s) => {
                const isSel = s.id === selectedSymbol;
                const sym = getSymbol(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectSymbol(s.id)}
                    aria-pressed={isSel}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-sm font-semibold transition-colors ${
                      isSel
                        ? "border-primary/60 bg-primary/15 text-primary"
                        : "border-border/60 bg-card/60 text-foreground"
                    }`}
                    title={sym?.name}
                  >
                    <span className="text-xs">{sym?.glyph ?? ""}</span>
                  </button>
                );
              })}
          {mode === "color" ? (
            <InstantColorButton
              palette={paletteApi.palette}
              selected={selectedColor}
              onAdd={paletteApi.addColor}
              onSelect={onSelectColor}
            />
          ) : (
          <Button variant="ghost" size="icon"
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="Add symbol"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dashed border-border bg-card/40 text-muted-foreground"
          >
            <Plus className="h-4 w-4" />
          </Button>
          )}
        </div>
      </div>
      {editingColor && (
        <MobileColorEditor key={editingColor} color={editingColor} onSave={(hex) => {
          const index = paletteApi.palette.findIndex((c) => c.toLowerCase() === editingColor.toLowerCase());
          if (index >= 0) paletteApi.updateColor(index, hex);
          if (selectedColor.toLowerCase() === editingColor.toLowerCase()) onSelectColor(hex);
        }} onClose={() => setEditingColor(null)} />
      )}
    </div>
  );
}
