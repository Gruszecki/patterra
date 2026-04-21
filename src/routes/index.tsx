import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { TopBar } from "@/components/TopBar";
import { ToolsSidebar } from "@/components/ToolsSidebar";
import { PatternCanvas } from "@/components/PatternCanvas";
import { PatternsDialog } from "@/components/PatternsDialog";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import type { SavedPattern } from "@/lib/patterns";
import { YARN_PALETTE } from "@/lib/palette";
import {
  clearSelection as clearSelectionCells,
  copySelection,
  floodFill,
  moveSelection,
  pasteStamp,
  transformSelection,
  type Selection,
  type Tool,
} from "@/lib/tools";
import { rasterizeText, type TextObject } from "@/lib/text-rasterize";
import { useHistory } from "@/hooks/use-history";
import { usePalette } from "@/hooks/use-palette";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Stitchly — Knitting Pattern Studio" },
      {
        name: "description",
        content: "Design cozy, beautiful knitting patterns in a warm, handmade-inspired studio.",
      },
    ],
  }),
});

const DEFAULT_CONFIG: CanvasConfig = {
  rows: 40,
  cols: 30,
  stitchGauge: 22,
  rowGauge: 30,
  backgroundColor: "#ffffff",
};

type CellColor = string | null;

function makeGrid(rows: number, cols: number, prev?: CellColor[][]): CellColor[][] {
  return Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => prev?.[r]?.[c] ?? null),
  );
}

function Index() {
  const [config, setConfig] = useState<CanvasConfig>(DEFAULT_CONFIG);
  const paletteApi = usePalette();
  const [selectedColor, setSelectedColor] = useState<string>(paletteApi.palette[1] ?? YARN_PALETTE[1]);
  const [tool, setTool] = useState<Tool>("brush");
  const [selection, setSelection] = useState<Selection | null>(null);
  const [clipboard, setClipboard] = useState<CellColor[][] | null>(null);
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteHover, setPasteHover] = useState<{ row: number; col: number } | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [currentName, setCurrentName] = useState<string | null>(null);
  const [patternsOpen, setPatternsOpen] = useState(false);
  const [patternsMode, setPatternsMode] = useState<"save" | "load">("save");
  const [textObject, setTextObject] = useState<TextObject | null>(null);

  const history = useHistory<CellColor[][]>(makeGrid(DEFAULT_CONFIG.rows, DEFAULT_CONFIG.cols));
  const grid = history.state;

  // Resize grid on config changes without polluting undo history.
  useEffect(() => {
    if (grid.length === config.rows && grid[0]?.length === config.cols) return;
    history.reset(makeGrid(config.rows, config.cols, grid));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.rows, config.cols]);

  // Edge-drag resize that may also shift content (when growing/shrinking from
  // the top or left). dRowOffset/dColOffset describe how existing cells should
  // move within the new grid (positive = pushed down/right).
  const handleCanvasResize = useCallback(
    (nextRows: number, nextCols: number, dRowOffset: number, dColOffset: number) => {
      const next: CellColor[][] = Array.from({ length: nextRows }, (_, r) =>
        Array.from({ length: nextCols }, (_, c) => {
          const sr = r - dRowOffset;
          const sc = c - dColOffset;
          return grid[sr]?.[sc] ?? null;
        }),
      );
      setConfig((cfg) => ({ ...cfg, rows: nextRows, cols: nextCols }));
      history.reset(next);
      setSelection(null);
    },
    [grid, history],
  );

  // Track an in-progress brush/eraser stroke so it collapses to one history step.
  const strokeActiveRef = useRef(false);

  const handleCellInteract = (row: number, col: number, isDrag: boolean) => {
    if (tool === "fill") {
      if (isDrag) return;
      history.commit((prev) => floodFill(prev, row, col, selectedColor));
      return;
    }

    const nextValue: CellColor = tool === "eraser" ? null : selectedColor;

    if (!isDrag) {
      // Stroke start: snapshot once, then mutate without recording per-cell history.
      if (grid[row]?.[col] === nextValue) {
        // Still open the stroke so subsequent drag cells share one step.
        strokeActiveRef.current = true;
        history.beginStep();
        return;
      }
      history.beginStep();
      strokeActiveRef.current = true;
      history.setWithoutHistory((prev) => {
        if (!prev[row] || prev[row][col] === nextValue) return prev;
        const next = prev.map((r) => r.slice());
        next[row][col] = nextValue;
        return next;
      });
      return;
    }

    // Drag: keep updating present without new history entries.
    history.setWithoutHistory((prev) => {
      if (!prev[row] || prev[row][col] === nextValue) return prev;
      const next = prev.map((r) => r.slice());
      next[row][col] = nextValue;
      return next;
    });
  };

  // End of stroke (pointer up anywhere).
  useEffect(() => {
    const stop = () => {
      strokeActiveRef.current = false;
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const undo = useCallback(() => history.undo(), [history]);
  const redo = useCallback(() => history.redo(), [history]);

  // Clear selection when switching away from the select tool.
  useEffect(() => {
    if (tool !== "select") setSelection(null);
  }, [tool]);

  // Discard pending text object when switching away from the text tool.
  useEffect(() => {
    if (tool !== "text") setTextObject(null);
  }, [tool]);

  // Reset selection if grid is resized.
  useEffect(() => {
    setSelection(null);
    setTextObject(null);
  }, [config.rows, config.cols]);

  // Place a new text object centered at (cx, cy) in cell coordinates.
  const handleTextPlace = useCallback(
    (cx: number, cy: number) => {
      const widthCells = Math.min(config.cols, Math.max(6, Math.round(config.cols * 0.4)));
      const heightCells = Math.min(config.rows, Math.max(4, Math.round(config.rows * 0.18)));
      setTextObject({
        id: `${Date.now()}`,
        text: "Hello",
        fontId: "sans",
        color: selectedColor,
        cx,
        cy,
        widthCells,
        heightCells,
        rotation: 0,
      });
    },
    [config.cols, config.rows, selectedColor],
  );

  // Keep the text object's color in sync with the selected yarn color.
  useEffect(() => {
    if (!textObject) return;
    if (textObject.color === selectedColor) return;
    setTextObject({ ...textObject, color: selectedColor });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedColor]);

  const handleTextConfirm = useCallback(() => {
    if (!textObject) return;
    const cellAspect = config.rowGauge / config.stitchGauge;
    const result = rasterizeText(textObject, config.rows, config.cols, cellAspect);
    if (!result || result.stamp.length === 0) {
      toast.error("Nothing to apply — text is empty or off-canvas");
      setTextObject(null);
      return;
    }
    history.commit((prev) => pasteStamp(prev, result.stamp, result.anchorRow, result.anchorCol));
    setTextObject(null);
    toast.success("Text applied");
  }, [textObject, config.rows, config.cols, config.rowGauge, config.stitchGauge, history]);

  const handleTextCancel = useCallback(() => {
    setTextObject(null);
  }, []);

  const handleCopySelection = useCallback(() => {
    if (!selection) return;
    setClipboard(copySelection(grid, selection));
  }, [selection, grid]);

  const handleDeleteSelection = useCallback(() => {
    if (!selection) return;
    history.commit((prev) => clearSelectionCells(prev, selection));
  }, [selection, history]);

  const handleTransformSelection = useCallback(
    (kind: "flipH" | "flipV" | "rotateCW") => {
      if (!selection) return;
      const { grid: nextGrid, selection: nextSel } = transformSelection(
        history.state,
        selection,
        kind,
      );
      history.commit(() => nextGrid);
      setSelection(nextSel);
    },
    [selection, history],
  );

  const handleMoveSelection = useCallback(
    (dRow: number, dCol: number) => {
      if (!selection) return;
      const { grid: nextGrid, selection: nextSel } = moveSelection(
        history.state,
        selection,
        dRow,
        dCol,
      );
      history.commit(() => nextGrid);
      setSelection(nextSel);
    },
    [selection, history],
  );

  const startPaste = useCallback(() => {
    if (!clipboard) return;
    setPasteMode(true);
    setSelection(null);
    setPasteHover(null);
  }, [clipboard]);

  const cancelPaste = useCallback(() => {
    setPasteMode(false);
    setPasteHover(null);
  }, []);

  const handlePasteHover = useCallback((row: number | null, col: number | null) => {
    if (row == null || col == null) setPasteHover(null);
    else setPasteHover({ row, col });
  }, []);

  const handlePasteCommit = useCallback(
    (row: number, col: number) => {
      if (!clipboard) return;
      history.commit((prev) => pasteStamp(prev, clipboard, row, col));
      setPasteMode(false);
      setPasteHover(null);
    },
    [clipboard, history],
  );

  // Exit paste mode if clipboard becomes empty or grid resizes.
  useEffect(() => {
    if (!clipboard) cancelPaste();
  }, [clipboard, cancelPaste]);
  useEffect(() => {
    cancelPaste();
  }, [config.rows, config.cols, cancelPaste]);

  // Keyboard shortcuts: undo/redo, Delete clears selection cells, Ctrl/Cmd+C copies.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const target = e.target as HTMLElement | null;
      const isEditable =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (mod) {
        const key = e.key.toLowerCase();
        if (key === "z") {
          e.preventDefault();
          if (e.shiftKey) redo();
          else undo();
        } else if (key === "y") {
          e.preventDefault();
          redo();
        } else if (key === "c" && selection && !isEditable) {
          e.preventDefault();
          handleCopySelection();
        } else if (key === "v" && clipboard && !isEditable) {
          e.preventDefault();
          startPaste();
        }
        return;
      }

      if (e.key === "Escape") {
        if (pasteMode) {
          cancelPaste();
          return;
        }
        if (selection) setSelection(null);
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selection && !isEditable) {
        e.preventDefault();
        handleDeleteSelection();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    undo,
    redo,
    selection,
    clipboard,
    pasteMode,
    handleCopySelection,
    handleDeleteSelection,
    startPaste,
    cancelPaste,
  ]);

  const stampSize = clipboard
    ? { rows: clipboard.length, cols: clipboard[0]?.length ?? 0 }
    : null;

  const openSave = useCallback(() => {
    setPatternsMode("save");
    setPatternsOpen(true);
  }, []);
  const openLoad = useCallback(() => {
    setPatternsMode("load");
    setPatternsOpen(true);
  }, []);

  const handleSaved = useCallback((p: SavedPattern) => {
    setCurrentId(p.id);
    setCurrentName(p.name);
    toast.success(`Saved "${p.name}"`);
  }, []);

  const handleLoad = useCallback(
    (p: SavedPattern) => {
      setConfig({ ...p.config, backgroundColor: p.config.backgroundColor ?? "#ffffff" });
      setSelection(null);
      setPasteMode(false);
      setPasteHover(null);
      const cloned = p.grid.map((row) => row.slice());
      history.reset(cloned);
      setCurrentId(p.id);
      setCurrentName(p.name);
      toast.success(`Loaded "${p.name}"`);
    },
    [history],
  );

  // Tool selection shortcuts (B/E/F/S/T). Disabled while typing or editing text.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isEditable) return;
      if (textObject) return; // editing a text overlay
      const map: Record<string, Tool> = {
        b: "brush",
        e: "eraser",
        f: "fill",
        s: "select",
        t: "text",
      };
      const next = map[e.key.toLowerCase()];
      if (!next) return;
      e.preventDefault();
      setTool(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [textObject]);

  // Ctrl/Cmd+S to open save dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        openSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openSave]);

  return (
    <div className="flex h-screen flex-col">
      <TopBar
        onUndo={undo}
        onRedo={redo}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        canPaste={!!clipboard}
        pasteActive={pasteMode}
        onPaste={pasteMode ? cancelPaste : startPaste}
        onSave={openSave}
        onOpenLoad={openLoad}
        currentName={currentName}
      />
      <div className="flex flex-1 overflow-hidden">
        <ToolsSidebar
          config={config}
          onConfigChange={setConfig}
          selectedColor={selectedColor}
          onSelectColor={setSelectedColor}
          tool={tool}
          onSelectTool={setTool}
          paletteApi={paletteApi}
        />
        <PatternCanvas
          config={config}
          onResize={handleCanvasResize}
          grid={grid}
          tool={tool}
          selectedColor={selectedColor}
          onCellInteract={handleCellInteract}
          selection={selection}
          onSelectionChange={setSelection}
          onCopySelection={handleCopySelection}
          onDeleteSelection={handleDeleteSelection}
          onTransformSelection={handleTransformSelection}
          onMoveSelection={handleMoveSelection}
          pasteMode={pasteMode}
          pasteStampSize={stampSize}
          onPasteHover={handlePasteHover}
          onPasteCommit={handlePasteCommit}
          pasteHover={pasteHover}
          pastePreview={clipboard}
          textObject={textObject}
          onTextObjectChange={setTextObject}
          onTextPlace={handleTextPlace}
          onTextConfirm={handleTextConfirm}
          onTextCancel={handleTextCancel}
        />
      </div>
      <PatternsDialog
        open={patternsOpen}
        mode={patternsMode}
        onOpenChange={setPatternsOpen}
        currentConfig={config}
        currentGrid={grid}
        currentId={currentId}
        currentName={currentName ?? ""}
        onSaved={handleSaved}
        onLoad={handleLoad}
      />
    </div>
  );
}
