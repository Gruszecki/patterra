import { Brush, Eraser, PaintBucket, BoxSelect, Type } from "lucide-react";
import { CanvasConfigPanel, type CanvasConfig } from "./CanvasConfigPanel";
import { BackgroundColorButton } from "./BackgroundColorButton";
import { YarnPalette } from "./YarnPalette";
import { SymbolPalette } from "./SymbolPalette";
import { ModeToggle } from "./ModeToggle";
import type { Tool } from "@/lib/tools";
import type { LayerMode } from "@/lib/layers";

interface PaletteApi {
  palette: string[];
  addColor: (color: string) => boolean;
  removeColor: (color: string) => void;
  updateColor: (index: number, color: string) => void;
  resetPalette: () => void;
}

const tools: { id: Tool; icon: typeof Brush; label: string; shortcut: string }[] = [
  { id: "brush", icon: Brush, label: "Brush", shortcut: "B" },
  { id: "eraser", icon: Eraser, label: "Eraser", shortcut: "E" },
  { id: "fill", icon: PaintBucket, label: "Fill", shortcut: "F" },
  { id: "select", icon: BoxSelect, label: "Select", shortcut: "S" },
  { id: "text", icon: Type, label: "Text", shortcut: "T" },
];

interface Props {
  config: CanvasConfig;
  onConfigChange: (next: CanvasConfig) => void;
  selectedColor: string;
  onSelectColor: (color: string) => void;
  selectedSymbol: string;
  onSelectSymbol: (id: string) => void;
  mode: LayerMode;
  onModeChange: (mode: LayerMode) => void;
  tool: Tool;
  onSelectTool: (tool: Tool) => void;
  paletteApi: PaletteApi;
}

export function ToolsSidebar({
  config,
  onConfigChange,
  selectedColor,
  onSelectColor,
  selectedSymbol,
  onSelectSymbol,
  mode,
  onModeChange,
  tool,
  onSelectTool,
  paletteApi,
}: Props) {
  return (
    <aside className="flex w-72 shrink-0 flex-col gap-5 overflow-y-auto border-r border-border/60 bg-sidebar/80 p-5 backdrop-blur-sm">
      <div>
        <h2 className="font-display text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Tools
        </h2>
        <p className="mt-1 text-xs text-muted-foreground/80">Pick something to start stitching</p>
      </div>

      <ModeToggle mode={mode} onChange={onModeChange} />

      <div className="grid grid-cols-5 gap-2">
        {tools.map(({ id, icon: Icon, label, shortcut }) => {
          const active = tool === id;
          // Text tool only paints colors, hide it in symbol mode for clarity.
          const disabled = mode === "symbol" && id === "text";
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              disabled={disabled}
              onClick={() => onSelectTool(id)}
              title={disabled ? `${label} — color mode only` : `${label} (${shortcut})`}
              aria-keyshortcuts={shortcut}
              className={`group relative flex aspect-square flex-col items-center justify-center gap-1.5 border p-2 px-[8px] shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-cozy)] ${
                active
                  ? "border-primary/60 bg-primary/15 text-primary"
                  : "border-border/60 bg-card/60 text-card-foreground hover:border-primary/40 hover:bg-card"
              } rounded-lg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0`}
            >
              <span
                className={`absolute right-1 top-1 text-[8px] font-semibold leading-none ${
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

      <CanvasConfigPanel config={config} onChange={onConfigChange} />

      <BackgroundColorButton
        color={config.backgroundColor}
        onChange={(c) => onConfigChange({ ...config, backgroundColor: c })}
      />

      {mode === "color" ? (
        <YarnPalette
          palette={paletteApi.palette}
          selected={selectedColor}
          onSelect={onSelectColor}
          onAddColor={paletteApi.addColor}
          onRemoveColor={paletteApi.removeColor}
          onUpdateColor={paletteApi.updateColor}
          onReset={paletteApi.resetPalette}
        />
      ) : (
        <SymbolPalette selected={selectedSymbol} onSelect={onSelectSymbol} />
      )}
    </aside>
  );
}
