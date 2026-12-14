import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { TopBar } from "@/components/TopBar";
import { MobileTopBar } from "@/components/MobileTopBar";
import { MobileBottomTools } from "@/components/MobileBottomTools";
import { ToolsSidebar } from "@/components/ToolsSidebar";
import { AdvancedSettingsSidebar, type ExportSettings } from "@/components/AdvancedSettingsSidebar";
import { paintRectangle, type ActiveRectangle, type Rectangle } from "@/lib/rectangle";
import { PatternCanvas } from "@/components/PatternCanvas";
import { paintStroke, type StrokeCell } from "@/lib/brush-stroke";
import { KnittedPreview } from "@/components/KnittedPreview";
import { TemplatesGallery } from "@/components/TemplatesGallery";
import { WorkspaceTabs, type WorkspaceTab } from "@/components/WorkspaceTabs";
import { GradingSidebar } from "@/components/GradingSidebar";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { TemplateDialog } from "@/components/TemplateDialog";
import { TemplateBar } from "@/components/TemplateBar";
import {
  buildMask,
  clipLayer,
  bakeShape,
  makeTemplateEditable,
  createTemplate,
  kindPieces,
  type TemplateKind,
  getSize,
  templateHasPaint,
  type GarmentTemplate,
  type PieceId,
} from "@/lib/garment-templates";
import { templateStrings } from "@/lib/garment-templates-i18n";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  createRegionId,
  createSizeId,
  defaultAnchorAlignment,
  defaultGradingSizeDimensions,
  defaultGradingSizes,
  defaultRepeatConfig,
  ORIGINAL_SIZE_ID,
  type AnchorAlignment,
  type GradingRegion,
  type GradingRegionType,
  type GradingSize,
  type RepeatRegionConfig,
} from "@/lib/grading";
import { resampleGrid, targetCounts } from "@/lib/grading-resize";
import { PatternsDialog } from "@/components/PatternsDialog";
import { ImportStitchFiddleDialog } from "@/components/ImportStitchFiddleDialog";
import { track } from "@/lib/analytics";
import { AuthDialog } from "@/components/AuthDialog";
import { ExportDialog } from "@/components/ExportDialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { CanvasConfig } from "@/components/CanvasConfigPanel";
import { migrateLocalPatterns, savePattern, type SavedPattern } from "@/lib/patterns";
import { clearDraft, loadDraft, saveDraft } from "@/lib/draft";
import type { StitchFiddleImport } from "@/lib/stitch-fiddle-import";
import { YARN_PALETTE } from "@/lib/palette";
import { STITCH_SYMBOLS, CUSTOM_SYMBOL_ID, getLibrarySymbol, symbolLibraryRank, type StitchSymbol } from "@/lib/symbols";
import type { LayerMode } from "@/lib/layers";
import type { SegmentCountMode, SegmentSide } from "@/lib/segments";
import {
  clearSelection as clearSelectionCells,
  copySelection,
  floodFill,
  isGuidelineTool,
  regionToolForType,
  moveSelection,
  pasteStamp,
  resizeSelection,
  transformSelection,
  type Selection,
  type Tool,
} from "@/lib/tools";
import { rasterizeText, type TextObject } from "@/lib/text-rasterize";
import { isDuplicateShortcut, createDuplicate, renderDuplicate, moveDuplicate, markDuplicateMoved, transformDuplicate, resizeDuplicate, type DuplicateSelection } from "@/lib/selection-duplicate";
import type { Guideline } from "@/lib/guidelines";
import { useHistory } from "@/hooks/use-history";
import { usePalette, PALETTE_MAX, PALETTE_MIN } from "@/hooks/use-palette";
import { useI18n } from "@/hooks/use-i18n";
import { useAuth } from "@/hooks/use-auth";
import { useSubscription } from "@/hooks/use-subscription";
import { UpgradeDialog } from "@/components/UpgradeDialog";
import { RemoveColorDialog } from "@/components/RemoveColorDialog";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => {
    const title = "Patterra — Free Knitting Chart Maker (Colorwork, Fair Isle, Lace)";
    const description =
      "Free online knitting chart maker for colorwork, fair isle, intarsia, and lace. Design knitting charts with custom symbols and yarn colors, import from images, and export to PDF — no download required.";
    const url = "https://patterra.app/";
    const image =
      "https://storage.googleapis.com/gpt-engineer-file-uploads/MMthtxbYcuTCVey4SzebltIYUGg1/social-images/social-1777204104634-ChatGPT_Image_26_kwi_2026,_13_19_18.webp";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { property: "og:image", content: image },
        { property: "og:image:alt", content: "Patterra knitting chart maker preview" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: image },
        { name: "keywords", content: "knitting chart maker, knitting pattern maker, knitting chart generator, free knitting chart maker, colorwork chart, fair isle chart, intarsia chart, lace chart, knitting chart from image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Patterra Knitting Chart Maker",
            applicationCategory: "DesignApplication",
            operatingSystem: "Web",
            url,
            description,
            inLanguage: ["en", "pl", "es", "de", "tr"],
            featureList: [
              "Free knitting chart maker",
              "Colorwork, fair isle, intarsia, and lace charts",
              "Custom stitch symbols and yarn palette",
              "Import knitting chart from image",
              "True-gauge preview",
              "Export pattern to PDF",
              "Grading and resizing tools",
            ],
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            creator: { "@type": "Organization", name: "Patterra" },
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "Is Patterra free?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. Patterra is a free online knitting chart maker. You can design colorwork, fair isle, intarsia, and lace charts in your browser without paying or installing anything.",
                },
              },
              {
                "@type": "Question",
                name: "Can I create a knitting chart from an image?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. You can import a picture and Patterra converts it into a knitting chart that you can edit cell-by-cell with your own yarn palette.",
                },
              },
              {
                "@type": "Question",
                name: "Does Patterra support colorwork and fair isle?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. Patterra is built for colorwork, fair isle, intarsia, and stranded knitting, with a true-gauge preview so your chart matches the finished fabric.",
                },
              },
              {
                "@type": "Question",
                name: "Can I export my knitting chart as a PDF?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. Finished charts can be exported as print-ready PDFs with symbols, colors, and a legend.",
                },
              },
            ],
          }),
        },
      ],
    };
  },

});

const DEFAULT_CONFIG: CanvasConfig = {
  rows: 40,
  cols: 30,
  stitchGauge: 22,
  rowGauge: 30,
  backgroundColor: "#ffffff",
};

type CellLayer = (string | null)[][];

// Snapshot of all editable layers used as one undoable unit.
interface GridState {
  colors: CellLayer;
  symbols: CellLayer;
  guidelines: Guideline[];
  // Selection rectangle is part of history so undo/redo restores it after
  // operations that mutate selected cells (rotate, flip, move, resize).
  selection: Selection | null;
  duplicate?: DuplicateSelection | null;
  rectangle?: ActiveRectangle | null;
}

function makeLayer(rows: number, cols: number, prev?: CellLayer): CellLayer {
  return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => prev?.[r]?.[c] ?? null));
}

function makeState(rows: number, cols: number, prev?: GridState): GridState {
  return {
    colors: makeLayer(rows, cols, prev?.colors),
    symbols: makeLayer(rows, cols, prev?.symbols),
    guidelines: prev?.guidelines ?? [],
    selection: null,
  };
}

function sameLayer(a: CellLayer, b: CellLayer): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let r = 0; r < a.length; r++) {
    const ra = a[r];
    const rb = b[r];
    if (ra === rb) continue;
    if (!ra || !rb || ra.length !== rb.length) return false;
    for (let c = 0; c < ra.length; c++) {
      if (ra[c] !== rb[c]) return false;
    }
  }
  return true;
}

function sameGridContent(a: GridState, b: GridState): boolean {
  if (a === b) return true;
  return sameLayer(a.colors, b.colors) && sameLayer(a.symbols, b.symbols);
}


function Index() {
  const { t, lang } = useI18n();
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const { isPremium } = useSubscription();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<string | undefined>(undefined);
  const [authOpen, setAuthOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const savedFlashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashSaved = useCallback(() => {
    if (savedFlashTimerRef.current) clearTimeout(savedFlashTimerRef.current);
    setSavedFlash(true);
    savedFlashTimerRef.current = setTimeout(() => setSavedFlash(false), 1000);
  }, []);
  useEffect(() => () => {
    if (savedFlashTimerRef.current) clearTimeout(savedFlashTimerRef.current);
  }, []);
  // Workspace tabs: "main" is the user's chart, "grading" is a duplicated,
  // non-destructive workspace for sizing variations. Each workspace has its
  // own config + undo history; toggling between tabs swaps which one is active.
  const [workspace, setWorkspace] = useState<WorkspaceTab>("main");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const [mainConfig, setMainConfig] = useState<CanvasConfig>(DEFAULT_CONFIG);
  const [gradingConfig, setGradingConfig] = useState<CanvasConfig>(DEFAULT_CONFIG);
  const config = workspace === "grading" ? gradingConfig : mainConfig;
  const setConfig = workspace === "grading" ? setGradingConfig : setMainConfig;
  const paletteApi = usePalette();
  const [selectedColor, setSelectedColor] = useState<string>(paletteApi.palette[1] ?? YARN_PALETTE[1]);
  const [selectedSymbol, setSelectedSymbol] = useState<string>(STITCH_SYMBOLS[0].id);
  // User-curated active symbol palette. Seeded with the default set; users can
  // append more from the library or remove any non-default symbol. Always
  // kept in canonical library order (empty pinned first).
  const [activeSymbols, setActiveSymbols] = useState<StitchSymbol[]>(() =>
    [...STITCH_SYMBOLS].sort((a, b) => symbolLibraryRank(a.id) - symbolLibraryRank(b.id)),
  );

  const handleAddSymbol = useCallback((id: string) => {
    const sym = getLibrarySymbol(id);
    if (!sym) return;
    setActiveSymbols((prev) => {
      if (prev.some((s) => s.id === id)) return prev;
      const next = [...prev, sym];
      next.sort((a, b) => symbolLibraryRank(a.id) - symbolLibraryRank(b.id));
      return next;
    });
    setSelectedSymbol(id);
  }, []);

  const handleRemoveSymbol = useCallback(
    (id: string) => {
      setActiveSymbols((prev) => prev.filter((s) => s.id !== id));
      if (selectedSymbol === id) {
        setSelectedSymbol(STITCH_SYMBOLS[0].id);
      }
    },
    [selectedSymbol],
  );
  const [mode, setMode] = useState<LayerMode>("color");
  const [tool, setTool] = useState<Tool>("brush");
  // Selection lives inside history (see GridState). Live drag updates use
  // setSelection (no history); operations that mutate cells fold the new
  // selection into the same history.commit so undo restores both.
  // Clipboard captures both layers so paste preserves color + symbols together.
  const [clipboard, setClipboard] = useState<{ colors: CellLayer; symbols: CellLayer } | null>(null);
  const [pasteMode, setPasteMode] = useState(false);
  const [pasteHover, setPasteHover] = useState<{ row: number; col: number } | null>(null);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [currentName, setCurrentName] = useState<string | null>(null);
  const [patternsOpen, setPatternsOpen] = useState(false);
  const [patternsMode, setPatternsMode] = useState<"save" | "load">("save");
  const [textObject, setTextObject] = useState<TextObject | null>(null);
  // Per-row contiguous color segment counts shown next to the grid.
  const [segmentMode, setSegmentMode] = useState<SegmentCountMode>("off");
  // Anchoring side: in "single" this is the side; in "alt" it's the bottom row.
  const [segmentSide, setSegmentSide] = useState<SegmentSide>("right");
  // When false, cells matching the canvas backgroundColor are treated as
  // empty for selection ops (move/copy/transform/resize). Resets when the
  // selection clears or background color changes.
  const [includeBackground, setIncludeBackground] = useState(false);
  // Guidelines layer is part of undoable history (see GridState).
  const [selectedGuidelineId, setSelectedGuidelineId] = useState<string | null>(null);

  const [confirmNewOpen, setConfirmNewOpen] = useState(false);
  const [pendingLoad, setPendingLoad] = useState<SavedPattern | null>(null);
  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    includeSegmentCounts: false,
    includeStitchCountsPage: true,
    includeLegend: false,
    bwPrint: false,
  });
  const [symbolDescriptions, setSymbolDescriptions] = useState<Record<string, string>>({});
  const [colorNames, setColorNames] = useState<Record<string, string>>({});

  // Keep segment-counts export option in sync with the canvas-level segment mode.
  useEffect(() => {
    setExportSettings((s) =>
      segmentMode === "off"
        ? { ...s, includeSegmentCounts: false }
        : s.includeSegmentCounts
          ? s
          : { ...s, includeSegmentCounts: true },
    );
  }, [segmentMode]);

  type Appearance = { palette: string[]; bg: string };
  const appearance = (cfg: CanvasConfig, setCfg: typeof setMainConfig) => ({
    capture: (): Appearance => ({ palette: [...paletteApi.palette], bg: cfg.backgroundColor || "#ffffff" }),
    restore: (value: Appearance) => {
      paletteApi.replacePalette(value.palette);
      setCfg((previous) => ({ ...previous, backgroundColor: value.bg }));
    },
  });
  const mainHistory = useHistory<GridState, Appearance>(makeState(DEFAULT_CONFIG.rows, DEFAULT_CONFIG.cols), appearance(mainConfig, setMainConfig));
  const gradingHistory = useHistory<GridState, Appearance>(makeState(DEFAULT_CONFIG.rows, DEFAULT_CONFIG.cols), appearance(gradingConfig, setGradingConfig));
  const history = workspace === "grading" ? gradingHistory : mainHistory;
  const state = history.state;

  // Garment template (sweater pieces). The active piece lives in the main
  // chart state; other pieces are parked in `template.pieces`.
  const [template, setTemplate] = useState<GarmentTemplate | null>(null);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [templateReplacing, setTemplateReplacing] = useState(false);
  const [templateKind, setTemplateKind] = useState<TemplateKind>("sweater");
  const templateInitial = useMemo(
    () => (template ? { size: template.size, stitchGauge: template.stitchGauge, rowGauge: template.rowGauge } : { size: "M", stitchGauge: mainConfig.stitchGauge, rowGauge: mainConfig.rowGauge }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [template?.size, template?.stitchGauge, template?.rowGauge, mainConfig.stitchGauge, mainConfig.rowGauge],
  );
  // Legacy-only locked mask. New templates store the shape as editable No Stitch cells.
  const legacyMask = useMemo(() => {
    if (!template || template.editableShape || template.kind !== "sweater") return null;
    const m = buildMask(getSize(template.size), template.active, template.stitchGauge, template.rowGauge, template.construction ?? "set-in");
    if (m.length !== mainConfig.rows || (m[0]?.length ?? 0) !== mainConfig.cols) return null;
    return m;
  }, [template, mainConfig.rows, mainConfig.cols]);
  const liveTemplate = useMemo<GarmentTemplate | null>(() => {
    if (!template) return null;
    return {
      ...template,
      pieces: {
        ...template.pieces,
        [template.active]: {
          rows: mainConfig.rows,
          cols: mainConfig.cols,
          colors: mainHistory.state.colors,
          symbols: mainHistory.state.symbols,
          guidelines: mainHistory.state.guidelines,
        },
      },
    };
  }, [template, mainConfig.rows, mainConfig.cols, mainHistory.state]);
  // Convert legacy locked templates into editable No Stitch paint once.
  useEffect(() => {
    if (!template || template.editableShape) return;
    if (legacyMask) {
      mainHistory.setWithoutHistory((prev) => ({ ...prev, colors: bakeShape(prev.colors, legacyMask), symbols: clipLayer(prev.symbols, legacyMask) }));
    }
    setTemplate(makeTemplateEditable(template));
  }, [template, legacyMask, mainHistory]);

  // Always duplicate the main chart into the grading workspace on entry,
  // so grading reflects the latest state of the original chart. The main
  // tab is never mutated by grading edits.
  // Grading regions live alongside the duplicated chart but are stored
  // separately from pixel layers. They are reset whenever the user re-enters
  // grading (which re-duplicates from the main chart).
  const [gradingRegions, setGradingRegions] = useState<GradingRegion[]>([]);
  const [gradingBaseConfig, setGradingBaseConfig] = useState<CanvasConfig>(DEFAULT_CONFIG);
  // Snapshot of the original chart that all target sizes are derived from.
  // Resampling always reads from this snapshot — never from the currently-
  // displayed (possibly already-resampled) grading state — so switching
  // between sizes always produces a fresh result from the original chart.
  const [gradingBaseState, setGradingBaseState] = useState<GridState | null>(null);
  const [gradingSizes, setGradingSizes] = useState<GradingSize[]>(() => {
    const w = (DEFAULT_CONFIG.cols * 10) / DEFAULT_CONFIG.stitchGauge;
    const h = (DEFAULT_CONFIG.rows * 10) / DEFAULT_CONFIG.rowGauge;
    return defaultGradingSizes(w, h);
  });
  const [activeGradingSizeId, setActiveGradingSizeId] = useState<string | null>(ORIGINAL_SIZE_ID);
  // Per-size cached chart. Each non-Original size that's been visited keeps
  // its own grid here. `dirty` = user painted on it (never auto-overwritten).
  // `outOfSync` = the generation source changed since the last revert.
  // Per-size cached chart. Each non-Original size that's been visited keeps
  // its own grid here. `dirty` = user painted on it (never auto-overwritten).
  // `outOfSync` = the generation source changed since the last revert.
  type SizeChart = {
    state: GridState;
    sourceState: GridState; // the generated baseline used to detect dirty
    cols: number;
    rows: number;
    dirty: boolean;
    outOfSync: boolean;
  };
  const [sizeCharts, setSizeCharts] = useState<Record<string, SizeChart>>({});
  const pendingGradingCanvasApplyRef = useRef<{ rows: number; cols: number; state: GridState } | null>(null);
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);
  const [regionVisibility, setRegionVisibility] = useState<Record<GradingRegionType, boolean>>({
    anchor: true,
    repeat: true,
    growth: true,
  });
  const handleToggleRegionVisibility = useCallback((type: GradingRegionType) => {
    setRegionVisibility((v) => ({ ...v, [type]: !v[type] }));
  }, []);
  // Tool selected on the Chart tab — preserved while in Grading so it can be
  // restored on exit. In Grading, the chart-side tool is disabled and the
  // canvas only responds to the dedicated region tools.
  const savedChartToolRef = useRef<Tool>("brush");
  const lastPresetSizeSyncKeyRef = useRef<string | null>(null);

  const enterGrading = useCallback(() => {
    const prevW = (gradingBaseConfig.cols * 10) / gradingBaseConfig.stitchGauge;
    const prevH = (gradingBaseConfig.rows * 10) / gradingBaseConfig.rowGauge;
    const nextW = (mainConfig.cols * 10) / mainConfig.stitchGauge;
    const nextH = (mainConfig.rows * 10) / mainConfig.rowGauge;
    const sx = prevW > 0 ? nextW / prevW : 1;
    const sy = prevH > 0 ? nextH / prevH : 1;
    const sourceChanged =
      gradingBaseConfig.rows !== mainConfig.rows ||
      gradingBaseConfig.cols !== mainConfig.cols ||
      Math.abs(sx - 1) > 1e-6 ||
      Math.abs(sy - 1) > 1e-6;
    setGradingConfig(mainConfig);
    if (gradingBaseConfig.rows !== mainConfig.rows || gradingBaseConfig.cols !== mainConfig.cols) {
      setGradingRegions([]);
      setActiveRegionId(null);
    }
    if (sourceChanged) {
      const round1 = (n: number) => Math.round(n * 10) / 10;
      setGradingSizes((sizes) =>
        sizes.map((s) => {
          const preset = defaultGradingSizeDimensions(nextW, nextH, s.label);
          const w = preset?.widthCm ?? Math.max(0.1, round1(s.widthCm * sx));
          const h = preset?.heightCm ?? Math.max(0.1, round1(s.heightCm * sy));
          return { ...s, widthCm: w, heightCm: h, baseWidthCm: w, baseHeightCm: h };
        }),
      );
      setSizeCharts({});
    }
    setGradingBaseConfig(mainConfig);
    const clearedMainState = { ...mainHistory.state, selection: null };
    gradingHistory.reset(clearedMainState);
    // Only swap the base ref when content actually changes — otherwise
    // re-entering grading would flag every edited size as out-of-sync.
    setGradingBaseState((prev) => {
      try {
        if (prev && JSON.stringify(prev) === JSON.stringify(clearedMainState)) return prev;
      } catch {
        /* fall through */
      }
      return clearedMainState;
    });
    // Clear any chart selection rectangle so it doesn't linger in either
    // the Grading view or when switching back to the Chart tab later.
    if (mainHistory.state.selection) {
      mainHistory.setWithoutHistory((prev) => ({ ...prev, selection: null }));
    }
    setActiveGradingSizeId(ORIGINAL_SIZE_ID);
    // Stash the chart tool so it's restored on exit. Default into ruler
    // so the grading toolset starts on the measure tool by default.
    savedChartToolRef.current = tool;
    setTool("ruler");
    setWorkspace("grading");
  }, [gradingBaseConfig, mainConfig, mainHistory, gradingHistory, tool]);

  useEffect(() => {
    if (workspace !== "grading") {
      lastPresetSizeSyncKeyRef.current = null;
      return;
    }
    const baseW = (gradingBaseConfig.cols * 10) / gradingBaseConfig.stitchGauge;
    const baseH = (gradingBaseConfig.rows * 10) / gradingBaseConfig.rowGauge;
    const syncKey = `${gradingBaseConfig.cols}:${gradingBaseConfig.rows}:${gradingBaseConfig.stitchGauge}:${gradingBaseConfig.rowGauge}`;
    if (lastPresetSizeSyncKeyRef.current === syncKey) return;
    const hasMismatch = gradingSizes.some((s) => {
      const preset = defaultGradingSizeDimensions(baseW, baseH, s.label);
      return !!preset && (Math.abs(s.widthCm - preset.widthCm) > 1e-6 || Math.abs(s.heightCm - preset.heightCm) > 1e-6);
    });
    lastPresetSizeSyncKeyRef.current = syncKey;
    if (!hasMismatch) return;
    setGradingSizes((sizes) =>
      sizes.map((s) => {
        const preset = defaultGradingSizeDimensions(baseW, baseH, s.label);
        if (!preset) return s;
        return { ...s, widthCm: preset.widthCm, heightCm: preset.heightCm, baseWidthCm: preset.widthCm, baseHeightCm: preset.heightCm };
      }),
    );
    setSizeCharts({});
  }, [workspace, gradingBaseConfig, gradingSizes]);


  const activeGradingSize =
    gradingSizes.find((s) => s.id === activeGradingSizeId) ?? null;
  const isOriginalActive = activeGradingSizeId === ORIGINAL_SIZE_ID;
  const activeSizeCache =
    activeGradingSizeId && activeGradingSizeId !== ORIGINAL_SIZE_ID
      ? sizeCharts[activeGradingSizeId]
      : null;
  const gradingPreviewCounts = isOriginalActive
    ? { cols: gradingBaseConfig.cols, rows: gradingBaseConfig.rows }
    : activeSizeCache
    ? { cols: activeSizeCache.cols, rows: activeSizeCache.rows }
    : activeGradingSize
    ? targetCounts(activeGradingSize.widthCm, activeGradingSize.heightCm, gradingBaseConfig)
    : null;

  const handleUpdateBaseGauge = useCallback(
    (patch: Partial<Pick<CanvasConfig, "stitchGauge" | "rowGauge">>) => {
      const norm: Partial<Pick<CanvasConfig, "stitchGauge" | "rowGauge">> = {};
      if (patch.stitchGauge !== undefined) norm.stitchGauge = Math.max(1, patch.stitchGauge);
      if (patch.rowGauge !== undefined) norm.rowGauge = Math.max(1, patch.rowGauge);
      // Propagate the new stitch shape to all three configs so the cell
      // aspect ratio updates everywhere — grading canvas now, chart canvas
      // when the user switches tabs. Pixel layers are untouched. Sizes are
      // preserved (cm stays the same; stitch count derived from gauge will
      // change). The source-change effect flags edited sizes as out-of-sync.
      setGradingBaseConfig((prev) => ({ ...prev, ...norm }));
      setGradingConfig((prev) => ({ ...prev, ...norm }));
      setMainConfig((prev) => ({ ...prev, ...norm }));
    },
    [],
  );

  const handleAddGradingSize = useCallback(() => {
    const id = createSizeId();
    setGradingSizes((prev) => [
      ...prev,
      { id, label: `Size ${prev.length + 1}`, widthCm: 16, heightCm: 18, baseWidthCm: 16, baseHeightCm: 18 },
    ]);
    setActiveGradingSizeId(id);
  }, []);

  // Build a freshly-generated SizeChart from current sources. Returns null
  // when sources aren't ready (no base state, empty grid, missing size).
  const buildSizeChart = useCallback(
    (sizeId: string): SizeChart | null => {
      const sz = gradingSizes.find((s) => s.id === sizeId);
      if (!sz || !gradingBaseState) return null;
      const { cols: dstCols, rows: dstRows } = targetCounts(
        sz.widthCm,
        sz.heightCm,
        gradingBaseConfig,
      );
      const srcRows = gradingBaseState.colors.length;
      const srcCols = gradingBaseState.colors[0]?.length ?? 0;
      if (srcRows === 0 || srcCols === 0) return null;
      const next = resampleGrid({
        state: gradingBaseState,
        srcRows,
        srcCols,
        dstRows,
        dstCols,
        anchors: gradingRegions,
      });
      return {
        state: next,
        sourceState: next,
        cols: dstCols,
        rows: dstRows,
        dirty: false,
        outOfSync: false,
      };
    },
    [gradingBaseState, gradingBaseConfig, gradingSizes, gradingRegions],
  );

  const applyGradingStateToCanvas = useCallback(
    (nextState: GridState, rows: number, cols: number) => {
      if (
        gradingHistory.state === nextState &&
        gradingConfig.rows === rows &&
        gradingConfig.cols === cols
      ) {
        pendingGradingCanvasApplyRef.current = null;
        return;
      }
      pendingGradingCanvasApplyRef.current = { rows, cols, state: nextState };
      if (gradingHistory.state !== nextState) {
        gradingHistory.reset(nextState);
      }
      setGradingConfig((cfg) =>
        cfg.rows === rows && cfg.cols === cols ? cfg : { ...cfg, rows, cols },
      );
    },
    [gradingConfig.cols, gradingConfig.rows, gradingHistory],
  );

  // Apply a freshly built/cached SizeChart to the live canvas (history + config).
  const applySizeChartToCanvas = useCallback(
    (sc: SizeChart) => applyGradingStateToCanvas(sc.state, sc.rows, sc.cols),
    [applyGradingStateToCanvas],
  );

  const handleUpdateGradingSize = useCallback(
    (id: string, patch: Partial<Omit<GradingSize, "id">>) => {
      const dimChanged = patch.widthCm !== undefined || patch.heightCm !== undefined;
      // Explicit user edits to the cm input also update the canonical
      // base target, so a subsequent revert returns here (not to a value
      // mutated by manual canvas resize).
      const fullPatch: Partial<Omit<GradingSize, "id">> = { ...patch };
      if (patch.widthCm !== undefined) fullPatch.baseWidthCm = patch.widthCm;
      if (patch.heightCm !== undefined) fullPatch.baseHeightCm = patch.heightCm;
      setGradingSizes((prev) => prev.map((s) => (s.id === id ? { ...s, ...fullPatch } : s)));
      if (dimChanged) {
        setSizeCharts((prev) => {
          const cur = prev[id];
          if (!cur) return prev;
          if (cur.dirty) {
            return cur.outOfSync ? prev : { ...prev, [id]: { ...cur, outOfSync: true } };
          }
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    },
    [],
  );

  const handleRemoveGradingSize = useCallback((id: string) => {
    setGradingSizes((prev) => prev.filter((s) => s.id !== id));
    setSizeCharts((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setActiveGradingSizeId((cur) => (cur === id ? ORIGINAL_SIZE_ID : cur));
  }, []);

  const handleSelectGradingSize = useCallback((id: string) => {
    setActiveGradingSizeId(id);
    // Region tools and the select tool only apply to the Original chart.
    // Switching to a generated size must drop any tool not allowed in the
    // reduced grading toolset (brush / eraser / ruler).
    if (id !== ORIGINAL_SIZE_ID) {
      setTool((cur) =>
        cur === "brush" || cur === "eraser" || cur === "ruler" ? cur : "brush",
      );
      setActiveRegionId(null);
      setSelection(null);
    }
  }, []);

  // Apply the active grading size to the canvas: restore the cached chart
  // if one exists, otherwise generate a fresh one. Single source of truth —
  // runs whenever the active size, workspace, or the cached chart entry for
  // the active size changes (e.g. after eviction by a source/dim change).
  useEffect(() => {
    if (workspace !== "grading") return;
    if (!activeGradingSizeId) return;
    if (activeGradingSizeId === ORIGINAL_SIZE_ID) {
      if (!gradingBaseState) return;
      applyGradingStateToCanvas(gradingBaseState, gradingBaseConfig.rows, gradingBaseConfig.cols);
      return;
    }
    const cached = sizeCharts[activeGradingSizeId];
    if (cached) {
      applySizeChartToCanvas(cached);
      return;
    }
    const sc = buildSizeChart(activeGradingSizeId);
    if (!sc) return;
    setSizeCharts((prev) => ({ ...prev, [activeGradingSizeId]: sc }));
    applySizeChartToCanvas(sc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGradingSizeId, workspace, sizeCharts[activeGradingSizeId ?? ""]]);

  // Mirror current grading history state into the active size's cache,
  // flipping `dirty` once the user paints/edits anything. Uses content
  // comparison so resets that produce a new ref but identical content
  // don't falsely mark the size as edited.
  useEffect(() => {
    if (workspace !== "grading") return;
    const pending = pendingGradingCanvasApplyRef.current;
    if (pending) {
      if (
        gradingHistory.state === pending.state &&
        gradingConfig.rows === pending.rows &&
        gradingConfig.cols === pending.cols
      ) {
        pendingGradingCanvasApplyRef.current = null;
      }
      return;
    }
    if (!activeGradingSizeId || activeGradingSizeId === ORIGINAL_SIZE_ID) return;
    const id = activeGradingSizeId;
    setSizeCharts((prev) => {
      const cur = prev[id];
      if (!cur) return prev;
      if (cur.state === gradingHistory.state) return prev;
      const gridRows = gradingHistory.state.colors.length;
      const gridCols = gradingHistory.state.colors[0]?.length ?? 0;
      // Transitional render during a size switch: the new size's cache is
      // already in place but `gradingHistory.reset(cached.state)` has not
      // landed yet, so state still has the previous size's dimensions.
      // Detect this by comparing to the live gradingConfig — once the reset
      // (and its accompanying setGradingConfig) has applied, dims agree.
      if (gridRows !== gradingConfig.rows || gridCols !== gradingConfig.cols) {
        return prev;
      }
      const dimsChanged = gridRows !== cur.rows || gridCols !== cur.cols;
      // Compute dirty by content (deep equality) against the generated baseline.
      const changedVsBaseline =
        dimsChanged || !sameGridContent(gradingHistory.state, cur.sourceState);
      const becameDirty = cur.dirty || changedVsBaseline;
      if (
        !dimsChanged &&
        sameGridContent(cur.state, gradingHistory.state) &&
        becameDirty === cur.dirty
      ) {
        return prev;
      }
      return {
        ...prev,
        [id]: {
          ...cur,
          state: gradingHistory.state,
          rows: gridRows,
          cols: gridCols,
          dirty: becameDirty,
        },
      };
    });
    // When the user manually resizes the canvas for an active size, reflect
    // the new physical dimensions (cm) in the target-sizes menu.
    {
      const gridRows = gradingHistory.state.colors.length;
      const gridCols = gradingHistory.state.colors[0]?.length ?? 0;
      if (
        gridRows === gradingConfig.rows &&
        gridCols === gradingConfig.cols &&
        gradingBaseConfig.stitchGauge > 0 &&
        gradingBaseConfig.rowGauge > 0
      ) {
        const newWidthCm =
          Math.round(((gridCols / gradingBaseConfig.stitchGauge) * 10) * 100) / 100;
        const newHeightCm =
          Math.round(((gridRows / gradingBaseConfig.rowGauge) * 10) * 100) / 100;
        setGradingSizes((prev) =>
          prev.map((s) => {
            if (s.id !== id) return s;
            const { cols: derivedCols, rows: derivedRows } = targetCounts(
              s.widthCm,
              s.heightCm,
              gradingBaseConfig,
            );
            if (derivedCols === gridCols && derivedRows === gridRows) return s;
            return { ...s, widthCm: newWidthCm, heightCm: newHeightCm };
          }),
        );
      }
    }

  }, [gradingHistory.state, workspace, activeGradingSizeId, gradingConfig.rows, gradingConfig.cols, gradingBaseConfig]);



  // React to source changes (Original chart, base canvas dims/gauge,
  // regions): mark edited caches as out-of-sync; evict non-edited so they
  // regenerate on next selection (handled by the select effect above).
  useEffect(() => {
    setSizeCharts((prev) => {
      let changed = false;
      const next: Record<string, SizeChart> = {};
      for (const [id, c] of Object.entries(prev)) {
        if (c.dirty) {
          if (!c.outOfSync) {
            next[id] = { ...c, outOfSync: true };
            changed = true;
          } else {
            next[id] = c;
          }
        } else {
          changed = true;
          // drop — will regenerate on next selection
        }
      }
      return changed ? next : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    gradingBaseState,
    gradingBaseConfig.rows,
    gradingBaseConfig.cols,
    gradingBaseConfig.stitchGauge,
    gradingBaseConfig.rowGauge,
    gradingRegions,
  ]);

  const handleRevertGradingSize = useCallback(
    (id: string) => {
      // Restore the canonical user-entered dimensions first — a prior manual
      // canvas resize may have drifted widthCm/heightCm away from the base.
      const current = gradingSizes.find((s) => s.id === id);
      if (!current) return;
      const restoredSize: GradingSize = {
        ...current,
        widthCm: current.baseWidthCm,
        heightCm: current.baseHeightCm,
      };
      setGradingSizes((prev) =>
        prev.map((s) => (s.id === id ? restoredSize : s)),
      );
      const sc: SizeChart | null = (() => {
        if (!gradingBaseState) return null;
        const { cols: dstCols, rows: dstRows } = targetCounts(
          restoredSize.widthCm,
          restoredSize.heightCm,
          gradingBaseConfig,
        );
        const srcRows = gradingBaseState.colors.length;
        const srcCols = gradingBaseState.colors[0]?.length ?? 0;
        if (srcRows === 0 || srcCols === 0) return null;
        const next = resampleGrid({
          state: gradingBaseState,
          srcRows,
          srcCols,
          dstRows,
          dstCols,
          anchors: gradingRegions,
        });
        return {
          state: next,
          sourceState: next,
          cols: dstCols,
          rows: dstRows,
          dirty: false,
          outOfSync: false,
        };
      })();
      setSizeCharts((prev) => {
        const next = { ...prev };
        if (sc) next[id] = sc;
        else delete next[id];
        return next;
      });
      if (sc && id === activeGradingSizeId) {
        applySizeChartToCanvas(sc);
      }
    },
    [
      activeGradingSizeId,
      applySizeChartToCanvas,
      gradingBaseState,
      gradingBaseConfig,
      gradingRegions,
      gradingSizes,
    ],
  );


  const handleWorkspaceChange = useCallback(
    (next: WorkspaceTab) => {
      setPreviewOpen(false);
      if (next === workspace) return;
      if (next === "grading") {
        track("grading_open");
        enterGrading();
      } else {
        // Restore the chart tool the user had selected before entering grading.
        setTool(savedChartToolRef.current);
        setWorkspace("main");
      }
    },
    [enterGrading, workspace],
  );


  const handleRegionDraftCommit = useCallback(
    (
      type: GradingRegionType,
      rect: { x: number; y: number; width: number; height: number },
    ) => {
      if (rect.width <= 0 || rect.height <= 0) return;
      const id = createRegionId();
      setGradingRegions((prev) => [
        ...prev,
        {
          id,
          type,
          ...rect,
          ...(type === "anchor" ? { alignment: defaultAnchorAlignment() } : {}),
          ...(type === "repeat" ? { repeat: defaultRepeatConfig() } : {}),
        },
      ]);
      setActiveRegionId(id);
    },
    [],
  );

  const handleActivateRegionTool = useCallback(
    (type: GradingRegionType) => {
      // Regions belong to the Original chart only — block activation when a
      // generated size is selected.
      if (activeGradingSizeId !== ORIGINAL_SIZE_ID) return;
      const next = regionToolForType(type);
      setTool((cur) => (cur === next ? "select" : next));
      // Clicking a region tool always means "draw a new region" — clear any
      // focused region so the floating menu doesn't get in the way.
      setActiveRegionId(null);
    },
    [activeGradingSizeId],
  );

  const handleRemoveRegion = useCallback((id: string) => {
    setGradingRegions((prev) => prev.filter((r) => r.id !== id));
    setActiveRegionId((cur) => (cur === id ? null : cur));
  }, []);

  const handleSelectRegion = useCallback((id: string) => {
    setActiveRegionId(id);
  }, []);

  const handleDeleteActiveRegion = useCallback(() => {
    setActiveRegionId((cur) => {
      if (cur) setGradingRegions((prev) => prev.filter((r) => r.id !== cur));
      return null;
    });
  }, []);

  const handleRegionResize = useCallback(
    (id: string, rect: { x: number; y: number; width: number; height: number }) => {
      if (rect.width <= 0 || rect.height <= 0) return;
      setGradingRegions((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...rect } : r)),
      );
    },
    [],
  );


  const handleAnchorAlignmentChange = useCallback(
    (id: string, alignment: AnchorAlignment) => {
      setGradingRegions((prev) =>
        prev.map((r) => (r.id === id && r.type === "anchor" ? { ...r, alignment } : r)),
      );
    },
    [],
  );

  const handleRepeatConfigChange = useCallback(
    (id: string, repeat: RepeatRegionConfig) => {
      setGradingRegions((prev) =>
        prev.map((r) => (r.id === id && r.type === "repeat" ? { ...r, repeat } : r)),
      );
    },
    [],
  );

  // Wrap palette.updateColor so editing a palette swatch live-recolors every
  // canvas cell painted with the old hex. Uses setWithoutHistory because the
  // OS color picker fires onChange continuously while dragging.
  const updatePaletteColor = useCallback(
    (index: number, color: string) => {
      const oldHex = paletteApi.palette[index];
      const newHex = paletteApi.normalizeHex(color);
      if (!oldHex || !newHex || oldHex.toLowerCase() === newHex) {
        paletteApi.updateColor(index, color);
        return;
      }
      const oldLower = oldHex.toLowerCase();
      paletteApi.updateColor(index, color);
      history.setWithoutHistory((prev) => {
        let changed = false;
        const colors = prev.colors.map((row) =>
          row.map((v) => {
            if (v && v.toLowerCase() === oldLower) {
              changed = true;
              return newHex;
            }
            return v;
          }),
        );
        return changed ? { ...prev, colors } : prev;
      });
      setSelectedColor((cur) => (cur.toLowerCase() === oldLower ? newHex : cur));
    },
    [paletteApi, history],
  );
  // Color changes and chart gestures share one chronological history.
  const auxLastRef = useRef<{ kind: string; time: number; changeId: number; ws: WorkspaceTab } | null>(null);
  const [pendingRemove, setPendingRemove] = useState<{ color: string; count: number } | null>(null);
  const recordAux = useCallback(
    (kind: string) => {
      const now = Date.now();
      const last = auxLastRef.current;
      // Only coalesce a continuous picker change, never across another edit,
      // undo/redo, reset, workspace switch, or the 50-entry history limit.
      const coalesce = (kind === "bg" || kind.startsWith("pal-")) &&
        last?.kind === kind && last.ws === workspace && now - last.time < 800 &&
        last.changeId === history.getChangeId();
      if (!coalesce) history.recordExternalStep();
      auxLastRef.current = { kind, time: now, changeId: history.getChangeId(), ws: workspace };
    },
    [history, workspace],
  );
  const wrappedPaletteApi = {
    ...paletteApi,
    updateColor: (index: number, color: string) => {
      const hex = paletteApi.normalizeHex(color);
      if (!hex || !paletteApi.palette[index] || paletteApi.palette[index]?.toLowerCase() === hex ||
        paletteApi.palette.some((value, i) => i !== index && value.toLowerCase() === hex)) return;
      recordAux(`pal-${index}`);
      updatePaletteColor(index, color);
    },
    addColor: (color: string) => {
      const hex = paletteApi.normalizeHex(color);
      if (!hex || paletteApi.palette.length >= PALETTE_MAX || paletteApi.palette.some((value) => value.toLowerCase() === hex)) return false;
      recordAux("add");
      return paletteApi.addColor(color);
    },
    removeColor: (color: string) => {
      const lower = color.toLowerCase();
      if (paletteApi.palette.length <= PALETTE_MIN || !paletteApi.palette.some((value) => value.toLowerCase() === lower)) return;
      let count = 0;
      for (const row of history.state.colors) for (const v of row) if (v && v.toLowerCase() === lower) count++;
      if (count > 0) {
        setPendingRemove({ color, count });
        return;
      }
      recordAux("remove");
      paletteApi.removeColor(color);
    },
  };
  const finishRemoveColor = (replacement: string | null) => {
    const pending = pendingRemove;
    setPendingRemove(null);
    if (!pending) return;
    recordAux("remove");
    if (replacement) {
      const newHex = paletteApi.normalizeHex(replacement) || replacement;
      const oldLower = pending.color.toLowerCase();
      if (!paletteApi.palette.some((c) => c.toLowerCase() === newHex.toLowerCase())) paletteApi.addColor(newHex);
      history.setWithoutHistory((prev) => ({
        ...prev,
        colors: prev.colors.map((row) => row.map((v) => (v && v.toLowerCase() === oldLower ? newHex : v))),
      }));
      setSelectedColor((cur) => (cur.toLowerCase() === oldLower ? newHex : cur));
    }
    paletteApi.removeColor(pending.color);
  };
  const handleConfigChange = useCallback(
    (next: CanvasConfig) => {
      if ((next.backgroundColor || "#ffffff") !== (config.backgroundColor || "#ffffff")) recordAux("bg");
      setConfig(next);
    },
    [config.backgroundColor, recordAux, setConfig],
  );
  const handleRectangleCommit = useCallback((shape: Rectangle, fresh: boolean) => {
    history.commit(prev => {
      const base = fresh || !prev.rectangle ? prev.colors : prev.rectangle.base;
      if (!fresh && prev.rectangle && JSON.stringify(prev.rectangle.shape) === JSON.stringify(shape)) return prev;
      return { ...prev, colors: paintRectangle(base, shape), rectangle: { shape, base }, selection: null, duplicate: null };
    });
  }, [history]);
  const finishRectangle = useCallback(() => {
    history.setWithoutHistory(prev => prev.rectangle ? { ...prev, rectangle: null } : prev);
  }, [history]);
  const removeRectangle = useCallback(() => {
    history.commit(prev => prev.rectangle ? { ...prev, colors: prev.rectangle.base, rectangle: null } : prev);
  }, [history]);
  const grid = state.colors;
  const symbols = state.symbols;
  const guidelines = state.guidelines;
  const selection = state.selection;

  // Hydrate canvas from a locally-persisted draft so work survives reloads
  // (and persists across sign-in). Runs once on mount.
  const hydratedRef = useRef(false);
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    const draft = loadDraft();
    if (!draft) return;
    try {
      setConfig({ ...draft.config, backgroundColor: draft.config.backgroundColor ?? "#ffffff" });
      const rows = draft.config.rows;
      const cols = draft.config.cols;
      const colors = makeLayer(rows, cols, draft.colors);
      const sym = makeLayer(rows, cols, draft.symbols);
      history.reset({ colors, symbols: sym, guidelines: draft.guidelines ?? [], selection: null });
      if (draft.currentId) setCurrentId(draft.currentId);
      if (draft.currentName) setCurrentName(draft.currentName);
      if (draft.template) setTemplate(draft.template);
    } catch (e) {
      console.error("Failed to restore draft", e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist the working canvas as a local draft so reloads (and sign-in)
  // keep the user's in-progress work. Debounced to avoid thrashing during
  // brush strokes. Skipped until after initial hydration.
  useEffect(() => {
    if (!hydratedRef.current) return;
    // Only persist the main chart — grading is an ephemeral workspace.
    if (workspace !== "main") return;
    const handle = setTimeout(() => {
      saveDraft({
        config: mainConfig,
        colors: mainHistory.state.colors,
        symbols: mainHistory.state.symbols,
        guidelines: mainHistory.state.guidelines,
        currentId,
        currentName,
        template: liveTemplate,
      });
    }, 300);
    return () => clearTimeout(handle);
  }, [workspace, mainConfig, mainHistory.state, currentId, currentName, liveTemplate]);
  // Update selection without recording history (used for live drag, tool
  // switches, escape, paste-mode, load/import, etc). Operations that mutate
  // cells fold the new selection into their own history.commit instead.
  // cells fold the new selection into their own history.commit instead.
  const setSelection = useCallback(
    (next: Selection | null | ((prev: Selection | null) => Selection | null)) => {
      history.setWithoutHistory((prev) => {
        const value = typeof next === "function" ? (next as (p: Selection | null) => Selection | null)(prev.selection) : next;
        if (Object.is(value, prev.selection)) return prev;
        return { ...prev, selection: value, duplicate: null };
      });
    },
    [history],
  );

  // Snapshot the current state into history at the start of a user gesture
  // that will mutate the selection rectangle (drag-select, shift-drag bounds
  // adjust). Live drag updates use setSelection (no history) so the snapshot
  // captures the pre-drag selection. Undo then restores it.
  const beginSelectionStep = useCallback(() => {
    history.beginStep();
  }, [history]);

  const handleGuidelinesChange = useCallback(
    (next: Guideline[]) => {
      if (next.length > state.guidelines.length) {
        const added = next[next.length - 1];
        track("action", added?.style === "dashed" ? "guideline_dashed" : "guideline_solid");
      }
      history.commit((prev) => ({ ...prev, guidelines: next }));
    },
    [history, state.guidelines],
  );
  const handleDeleteSelectedGuideline = useCallback(() => {
    if (!selectedGuidelineId) return;
    history.commit((prev) => ({
      ...prev,
      guidelines: prev.guidelines.filter((g) => g.id !== selectedGuidelineId),
    }));
    setSelectedGuidelineId(null);
  }, [selectedGuidelineId, history]);

  // Resize grid on config changes as an undoable history step.
  useEffect(() => {
    if (workspace === "grading" && pendingGradingCanvasApplyRef.current) return;
    if (grid.length === config.rows && grid[0]?.length === config.cols) return;
    history.commit((prev) => makeState(config.rows, config.cols, prev));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.rows, config.cols]);

  // Sync config dimensions back from state when undo/redo restores a
  // differently-sized grid, so resize is fully revertible.
  useEffect(() => {
    if (workspace === "grading" && pendingGradingCanvasApplyRef.current) return;
    const sr = grid.length;
    const sc = grid[0]?.length ?? 0;
    if (sr === 0 || sc === 0) return;
    if (sr !== config.rows || sc !== config.cols) {
      setConfig((cfg) => ({ ...cfg, rows: sr, cols: sc }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grid]);

  // Edge-drag resize that may also shift content (when growing/shrinking from
  // the top or left). dRowOffset/dColOffset describe how existing cells should
  // move within the new grid (positive = pushed down/right).
  const handleCanvasResize = useCallback(
    (nextRows: number, nextCols: number, dRowOffset: number, dColOffset: number) => {
      const shift = (layer: CellLayer): CellLayer =>
        Array.from({ length: nextRows }, (_, r) =>
          Array.from({ length: nextCols }, (_, c) => {
            const sr = r - dRowOffset;
            const sc = c - dColOffset;
            return layer[sr]?.[sc] ?? null;
          }),
        );
      setConfig((cfg) => ({ ...cfg, rows: nextRows, cols: nextCols }));
      history.commit((prev) => ({
        colors: shift(prev.colors),
        symbols: shift(prev.symbols),
        // Translate guidelines along with cells; clip to new bounds.
        guidelines: prev.guidelines
          .map((g) => ({
            ...g,
            x0: g.x0 + dColOffset,
            y0: g.y0 + dRowOffset,
            x1: g.x1 + dColOffset,
            y1: g.y1 + dRowOffset,
          }))
          .filter(
            (g) =>
              g.x0 >= 0 &&
              g.x0 <= nextCols &&
              g.y0 >= 0 &&
              g.y0 <= nextRows &&
              g.x1 >= 0 &&
              g.x1 <= nextCols &&
              g.y1 >= 0 &&
              g.y1 <= nextRows,
          ),
        selection: null,
      }));
    },
    [history],
  );

  // Track an in-progress brush/eraser stroke so it collapses to one history step.
  const strokeActiveRef = useRef(false);

  const handleStrokeInteract = (cells: StrokeCell[], isDrag: boolean) => {
    if (mode === "symbol" && selectedSymbol === CUSTOM_SYMBOL_ID) return;
    const layerKey = mode === "color" ? "colors" : "symbols";
    const value = tool === "eraser" ? null : mode === "color" ? selectedColor : selectedSymbol === "empty" ? null : selectedSymbol;
    if (!isDrag) {
      history.beginStep();
      strokeActiveRef.current = true;
    }
    history.setWithoutHistory(prev => {
      const layer = paintStroke(prev[layerKey], cells, value);
      return layer === prev[layerKey] ? prev : { ...prev, [layerKey]: layer };
    });
  };

  // Mode-aware paint: color mode mutates colors, symbol mode mutates symbols.
  const handleCellInteract = (row: number, col: number, isDrag: boolean) => {
    const layerKey: "colors" | "symbols" = mode === "color" ? "colors" : "symbols";

    // Note: clicking a cell that already contains a custom symbol does NOT load
    // it into the palette. The currently selected custom text always wins, so
    // clicking a "B" cell while "A" is selected paints A over B.

    // In symbol mode, the special "empty" symbol acts like an eraser.
    let symbolValue: string | null;
    if (selectedSymbol === "empty") {
      symbolValue = null;
    } else if (selectedSymbol === CUSTOM_SYMBOL_ID) {
      // Custom tile selected but no text typed yet — nothing to paint.
      return;
    } else {
      symbolValue = selectedSymbol;
    }
    const nextValue: string | null = tool === "eraser" ? null : mode === "color" ? selectedColor : symbolValue;

    if (tool === "fill") {
      if (isDrag) return;
      history.commit((prev) => ({
        ...prev,
        [layerKey]: floodFill(prev[layerKey], row, col, nextValue),
      }));
      return;
    }

    if (!isDrag) {
      history.beginStep();
      strokeActiveRef.current = true;
      history.setWithoutHistory((prev) => {
        const layer = prev[layerKey];
        if (!layer[row] || layer[row][col] === nextValue) return prev;
        const next = layer.map((r) => r.slice());
        next[row][col] = nextValue;
        return { ...prev, [layerKey]: next };
      });
      return;
    }

    history.setWithoutHistory((prev) => {
      const layer = prev[layerKey];
      if (!layer[row] || layer[row][col] === nextValue) return prev;
      const next = layer.map((r) => r.slice());
      next[row][col] = nextValue;
      return { ...prev, [layerKey]: next };
    });
  };

  // End of stroke (pointer up anywhere).
  useEffect(() => {
    const stop = () => {
      strokeActiveRef.current = false;
      history.endStep();
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [history.endStep]);

  const undo = useCallback(() => {
    auxLastRef.current = null;
    history.undo();
  }, [history.undo]);
  const redo = useCallback(() => {
    auxLastRef.current = null;
    history.redo();
  }, [history.redo]);
  const canUndoAll = history.canUndo;
  const canRedoAll = history.canRedo;

  // Clear selection when switching away from the select tool.
  useEffect(() => {
    if (tool !== "select") setSelection(null);
    if (!isGuidelineTool(tool)) setSelectedGuidelineId(null);
    if (tool !== "rectangle") finishRectangle();
  }, [tool]);

  // Discard pending text object when switching away from the text tool.
  useEffect(() => {
    if (tool !== "text") setTextObject(null);
  }, [tool]);

  // Symbol mode never paints text — bounce off text tool.
  useEffect(() => {
    if (mode === "symbol" && (tool === "text" || tool === "rectangle")) setTool("brush");
  }, [mode, tool]);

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
      toast.error(t.toasts.nothingToApply);
      setTextObject(null);
      return;
    }
    history.commit((prev) => ({
      ...prev,
      colors: pasteStamp(prev.colors, result.stamp, result.anchorRow, result.anchorCol),
    }));
    setTextObject(null);
    toast.success(t.toasts.textApplied);
  }, [textObject, config.rows, config.cols, config.rowGauge, config.stitchGauge, history, t]);

  const handleTextCancel = useCallback(() => {
    setTextObject(null);
  }, []);

  const bgExcludeColor = includeBackground ? null : (config.backgroundColor || "#ffffff");
  const colorOpts = { excludeColor: bgExcludeColor };

  const handleCopySelection = useCallback(() => {
    if (!selection) return;
    let colorStamp = copySelection(grid, selection, colorOpts);
    // When background is included, fill empty cells with the canvas
    // background color so paste materializes the visible background too.
    if (includeBackground) {
      const bg = config.backgroundColor || "#ffffff";
      colorStamp = colorStamp.map((row) => row.map((v) => v ?? bg));
    }
    track("action", "copy");
    setClipboard({
      colors: colorStamp,
      symbols: copySelection(symbols, selection),
    });
  }, [selection, grid, symbols, bgExcludeColor, includeBackground, config.backgroundColor]);

  const handleDeleteSelection = useCallback(() => {
    if (!selection) return;
    track("action", "delete_selection");
    history.commit((prev) => ({
      ...prev,
      colors: prev.duplicate?.base.colors ?? clearSelectionCells(prev.colors, selection),
      symbols: prev.duplicate?.base.symbols ?? clearSelectionCells(prev.symbols, selection),
      duplicate: null,
    }));
  }, [selection, history]);

  const handleDuplicateSelection = useCallback(() => {
    if (!selection) return;
    const duplicate = createDuplicate(grid, symbols, selection, config.backgroundColor || "#ffffff", includeBackground);
    setClipboard(duplicate.stamp);
    setPasteMode(false);
    setPasteHover(null);
    track("action", "copy");
    track("action", "paste");
    history.commit(prev => ({ ...prev, ...renderDuplicate(duplicate) }));
  }, [selection, grid, symbols, config.backgroundColor, includeBackground, history]);

  const handleTransformSelection = useCallback(
    (kind: "flipH" | "flipV" | "rotateCW") => {
      if (!selection) return;
      track("action", kind === "flipH" ? "flip_h" : kind === "flipV" ? "flip_v" : "rotate");
      if (state.duplicate) {
        const duplicate = transformDuplicate(state.duplicate, kind, colorOpts);
        history.commit(prev => ({ ...prev, ...renderDuplicate(duplicate) }));
        return;
      }
      const c = transformSelection(state.colors, selection, kind, colorOpts);
      const s = transformSelection(state.symbols, selection, kind);
      history.commit((prev) => ({
        ...prev,
        colors: c.grid,
        symbols: s.grid,
        selection: c.selection,
      }));
    },
    [selection, state.colors, state.symbols, state.duplicate, history, bgExcludeColor],
  );

  const handleMoveSelection = useCallback(
    (dRow: number, dCol: number) => {
      if (!selection) return;
      track("action", "move_selection", 3000);
      if (state.duplicate) {
        const duplicate = markDuplicateMoved(moveDuplicate(state.duplicate, dRow, dCol));
        history.commit(prev => ({ ...prev, ...renderDuplicate(duplicate) }));
        return;
      }
      const c = moveSelection(state.colors, selection, dRow, dCol, colorOpts);
      const s = moveSelection(state.symbols, selection, dRow, dCol);
      history.commit((prev) => ({
        ...prev,
        colors: c.grid,
        symbols: s.grid,
        selection: c.selection,
      }));
    },
    [selection, state.colors, state.symbols, state.duplicate, history, bgExcludeColor],
  );

  const handleResizeSelection = useCallback(
    (newSel: Selection, mode: "scale" | "tile" = "scale") => {
      if (!selection) return;
      track("action", mode === "tile" ? "resize_tile" : "resize_scale", 3000);
      if (state.duplicate) {
        const duplicate = resizeDuplicate(state.duplicate, newSel, mode);
        history.commit(prev => ({ ...prev, ...renderDuplicate(duplicate) }));
        return;
      }
      const c = resizeSelection(state.colors, selection, newSel, mode, colorOpts);
      const s = resizeSelection(state.symbols, selection, newSel, mode);
      history.commit((prev) => ({
        ...prev,
        colors: c.grid,
        symbols: s.grid,
        selection: c.selection,
      }));
    },
    [selection, state.colors, state.symbols, state.duplicate, history, bgExcludeColor],
  );

  // includeBackground persists across selections and background-color changes.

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
      track("action", "paste");
      history.commit((prev) => ({
        ...prev,
        colors: pasteStamp(prev.colors, clipboard.colors, row, col),
        symbols: pasteStamp(prev.symbols, clipboard.symbols, row, col),
      }));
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
      if (previewOpen || templatesOpen) return;
      const mod = e.ctrlKey || e.metaKey;
      const target = e.target as HTMLElement | null;
      const isEditable =
        !!target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

      if (mod) {
        const key = e.key.toLowerCase();
        if (key === "z") {
          e.preventDefault();
          if (e.shiftKey) redo();
          else undo();
        } else if (key === "y") {
          e.preventDefault();
          redo();
        } else if (isDuplicateShortcut(e, Boolean(selection), isEditable)) {
          e.preventDefault();
          if (!e.repeat) handleDuplicateSelection();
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
        if (selectedGuidelineId) setSelectedGuidelineId(null);
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && !isEditable) {
        if (workspace === "grading" && activeRegionId) {
          e.preventDefault();
          handleDeleteActiveRegion();
          return;
        }
        if (selectedGuidelineId) {
          e.preventDefault();
          handleDeleteSelectedGuideline();
          return;
        }
        if (selection) {
          e.preventDefault();
          handleDeleteSelection();
        }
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
    selectedGuidelineId,
    handleDeleteSelectedGuideline,
    handleCopySelection,
    handleDuplicateSelection,
    handleDeleteSelection,
    startPaste,
    cancelPaste,
    workspace,
    activeRegionId,
    handleDeleteActiveRegion,
    previewOpen,
    templatesOpen,
  ]);

  const stampSize = clipboard ? { rows: clipboard.colors.length, cols: clipboard.colors[0]?.length ?? 0 } : null;

  const openSave = useCallback(() => {
    if (!user) {
      setAuthOpen(true);
      toast.info(t.auth.saveRequiresAccount);
      return;
    }
    setPatternsMode("save");
    setPatternsOpen(true);
  }, [user, t]);
  const openLoad = useCallback(() => {
    setPatternsMode("load");
    setPatternsOpen(true);
  }, []);

  // Free plan: must have isEditable=true on update, or 0 editable patterns to create new
  const checkSaveAllowed = useCallback(async (forPatternId: string | null): Promise<true | string> => {
    if (isPremium) return true;
    const { listPatterns } = await import("@/lib/patterns");
    const all = await listPatterns();
    if (forPatternId) {
      const target = all.find((p) => p.id === forPatternId);
      if (target && target.isEditable === false) {
        return "This pattern is read-only on the Free plan. Upgrade to Premium to edit it.";
      }
      return true;
    }
    const editableCount = all.filter((p) => p.isEditable !== false).length;
    if (editableCount >= 1) {
      return "Free plan allows 1 saved pattern. Upgrade to Premium for unlimited saves.";
    }
    return true;
  }, [isPremium]);

  const quickSave = useCallback(async () => {
    if (!user) {
      setAuthOpen(true);
      toast.info(t.auth.saveRequiresAccount);
      return;
    }
    if (!currentId) {
      const allowed = await checkSaveAllowed(null);
      if (allowed !== true) {
        setUpgradeReason(allowed);
        setUpgradeOpen(true);
        return;
      }
      setPatternsMode("save");
      setPatternsOpen(true);
      return;
    }
    const allowed = await checkSaveAllowed(currentId);
    if (allowed !== true) {
      setUpgradeReason(allowed);
      setUpgradeOpen(true);
      return;
    }
    try {
      const saved = await savePattern({
        id: currentId,
        name: currentName ?? t.patterns.untitled,
        config,
        grid,
        symbols,
        guidelines,
        template: workspace === "main" ? liveTemplate : null,
      });
      track("pattern_save");
      setCurrentId(saved.id);
      setCurrentName(saved.name);
      history.markClean();
      flashSaved();
      toast.success(t.toasts.saved(saved.name));
    } catch (e) {
      toast.error((e as Error).message);
    }
  }, [user, currentId, currentName, config, grid, symbols, guidelines, history, t, checkSaveAllowed, workspace, liveTemplate]);


  // True when the canvas has any user content. Used to decide whether starting
  // a new pattern needs a confirmation prompt.
  const isCanvasEmpty = useCallback(() => {
    return (
      grid.every((row) => row.every((c) => c == null)) &&
      symbols.every((row) => row.every((c) => c == null)) &&
      guidelines.length === 0 &&
      !currentId
    );
  }, [grid, symbols, guidelines, currentId]);

  const resetToNewPattern = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
    history.reset(makeState(DEFAULT_CONFIG.rows, DEFAULT_CONFIG.cols));
    setCurrentId(null);
    setCurrentName(null);
    setSelectedGuidelineId(null);
    setTextObject(null);
    setClipboard(null);
    setPasteMode(false);
    setPasteHover(null);
    paletteApi.resetPalette();
    setSelectedColor(YARN_PALETTE[1]);
    setTemplate(null);
    clearDraft();
  }, [history, paletteApi]);

  // ---- Garment templates ----
  const loadTemplatePiece = useCallback(
    (tpl: GarmentTemplate, piece: PieceId) => {
      const pc = tpl.pieces[piece];
      setMainConfig((cfg) => ({ ...cfg, rows: pc.rows, cols: pc.cols, stitchGauge: tpl.stitchGauge, rowGauge: tpl.rowGauge }));
      mainHistory.reset({
        colors: makeLayer(pc.rows, pc.cols, pc.colors),
        symbols: makeLayer(pc.rows, pc.cols, pc.symbols),
        guidelines: pc.guidelines ?? [],
        selection: null,
      });
      setTemplate({ ...tpl, active: piece });
      setSelectedGuidelineId(null);
      setTextObject(null);
      setPasteMode(false);
      setPasteHover(null);
    },
    [mainHistory],
  );

  const showTemplatesTab = () => {
    if (workspace !== "main") handleWorkspaceChange("main");
    setPreviewOpen(false);
    setTemplatesOpen(true);
  };
  const openTemplateDialog = useCallback(
    (rebuild: boolean, kind?: TemplateKind) => {
      track("template_open", rebuild ? "rebuild" : "new");
      setTemplateKind(rebuild && liveTemplate ? liveTemplate.kind : kind ?? "sweater");
      setTemplateReplacing(rebuild ? !!liveTemplate && templateHasPaint(liveTemplate) : !isCanvasEmpty() && history.dirty);
      setTemplateDialogOpen(true);
    },
    [liveTemplate, isCanvasEmpty, history.dirty],
  );

  const handleCreateTemplate = useCallback(
    (kind: TemplateKind, size: string, stitchGauge: number, rowGauge: number) => {
      const rebuilding = !!template && template.kind === kind;
      const tpl = createTemplate(kind, size, stitchGauge, rowGauge);
      setWorkspace("main");
      setPreviewOpen(false);
      setTemplatesOpen(false);
      loadTemplatePiece(tpl, kindPieces(kind)[0]);
      const s = templateStrings(lang);
      if (!rebuilding || !currentName) {
        setCurrentId(null);
        setCurrentName(`${s.kinds[kind].name} ${size}`);
      }
      setTemplateDialogOpen(false);
      track("template_create", kind === "sweater" ? size : `${kind} ${size}`);
      toast.success(s.created(s.kinds[kind].name, size));
    },
    [template, loadTemplatePiece, lang, currentName],
  );

  const handleSelectPiece = useCallback(
    (piece: PieceId) => {
      if (!liveTemplate || piece === liveTemplate.active) return;
      loadTemplatePiece(liveTemplate, piece);
    },
    [liveTemplate, loadTemplatePiece],
  );

  const handleNewPattern = useCallback(() => {
    if (isCanvasEmpty() || !history.dirty) {
      resetToNewPattern();
      return;
    }
    setConfirmNewOpen(true);
  }, [isCanvasEmpty, resetToNewPattern, history.dirty]);


  // Migrate any browser-stored patterns into the user's account on first login.
  useEffect(() => {
    if (!user) return;
    migrateLocalPatterns(user.id)
      .then((n) => {
        if (n > 0) toast.success(t.auth.migrated(n));
      })
      .catch((e) => {
        console.error("Pattern migration failed", e);
      });
  }, [user, t]);

  const handleSaved = useCallback(
    (p: SavedPattern) => {
      setCurrentId(p.id);
      setCurrentName(p.name);
      history.markClean();
      flashSaved();
      toast.success(t.toasts.saved(p.name));
    },
    [history, t],
  );


  const handleLoad = useCallback(
    (p: SavedPattern) => {
      setConfig({ ...p.config, backgroundColor: p.config.backgroundColor ?? "#ffffff" });
      setSelection(null);
      setPasteMode(false);
      setPasteHover(null);
      const colors = p.grid.map((row) => row.slice());
      const sym = p.symbols ? p.symbols.map((row) => row.slice()) : makeLayer(p.config.rows, p.config.cols);
      // Collect unique colors used in the pattern and replace the palette so
      // it matches the loaded canvas instead of whatever palette was active.
      const used: string[] = [];
      const seen = new Set<string>();
      for (const row of p.grid) {
        for (const c of row) {
          if (!c) continue;
          const key = c.toLowerCase();
          if (seen.has(key)) continue;
          seen.add(key);
          used.push(c);
        }
      }
      if (used.length > 0) {
        const replaced = paletteApi.replacePalette(used);
        if (replaced) setSelectedColor(used[0]);
      }
      history.reset({ colors, symbols: sym, guidelines: Array.isArray(p.guidelines) ? p.guidelines : [], selection: null });
      setTemplate(p.template ?? null);
      setSelectedGuidelineId(null);
      setCurrentId(p.id);
      setCurrentName(p.name);
      toast.success(t.toasts.loaded(p.name));
    },
    [history, paletteApi, t],
  );

  const requestLoad = useCallback(
    (p: SavedPattern) => {
      // If the pattern being opened is already loaded, the canvas is empty, or
      // the loaded pattern hasn't been modified since load/save, swap immediately.
      // Otherwise prompt before discarding unsaved changes.
      if (p.id === currentId || isCanvasEmpty() || !history.dirty) {
        handleLoad(p);
        return;
      }
      setPendingLoad(p);
    },
    [currentId, isCanvasEmpty, handleLoad, history.dirty],
  );

  // Strip the .pdf extension and trim — fall back to the i18n default if blank.
  const nameFromFile = (fileName?: string): string => {
    if (!fileName) return t.import.defaultImportedName;
    const base = fileName.replace(/\.pdf$/i, "").trim();
    return base.length > 0 ? base : t.import.defaultImportedName;
  };

  // Replace the active canvas with an imported Stitch Fiddle chart.
  const handleImportReplace = useCallback(
    (r: StitchFiddleImport, fileName?: string) => {
      paletteApi.replacePalette(r.palette);
      // Update selectedColor to first non-empty color from import.
      const firstColor = r.palette[0];
      if (firstColor) setSelectedColor(firstColor);
      setConfig((cfg) => ({ ...cfg, rows: r.rows, cols: r.cols }));
      setSelection(null);
      setPasteMode(false);
      setPasteHover(null);
      const colors = r.grid.map((row) => row.slice());
      const symbols = makeLayer(r.rows, r.cols);
      history.reset({ colors, symbols, guidelines: [], selection: null });
      setTemplate(null);
      setSelectedGuidelineId(null);
      setCurrentId(null);
      setCurrentName(nameFromFile(fileName));
      track("stitch_fiddle_import", "replace");
      toast.success(t.import.importedReplaced);
    },
    [history, paletteApi, t],
  );

  // Save an imported chart as a brand-new pattern without touching the active canvas.
  const handleImportAsNew = useCallback(
    async (r: StitchFiddleImport, fileName?: string) => {
      const name = nameFromFile(fileName);
      const importedConfig: CanvasConfig = {
        ...config,
        rows: r.rows,
        cols: r.cols,
      };
      const symbols = makeLayer(r.rows, r.cols);
      const saved = await savePattern({
        name,
        config: importedConfig,
        grid: r.grid,
        symbols,
      });
      track("stitch_fiddle_import", "new");
      toast.success(t.import.importedAsNew(saved.name));
    },
    [config, t],
  );

  // Tool selection shortcuts (B/E/F/S/T). Disabled while typing or editing text.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (previewOpen) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isEditable =
        !!target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (isEditable) return;
      if (textObject) return; // editing a text overlay
      // Tools are available in grading too; only restrict region-drawing
      // keys, which aren't in this map.
      const map: Record<string, Tool> = {
        b: "brush",
        e: "eraser",
        f: "fill",
        u: "rectangle",
        s: "select",
        t: "text",
        r: "ruler",
        l: "guideline-solid",
        d: "guideline-dashed",
      };
      const next = map[e.key.toLowerCase()];
      if (!next) return;
      if (mode === "symbol" && (next === "text" || next === "rectangle")) return;
      // In grading, only brush/eraser/ruler are exposed — ignore the rest
      // so hidden tools can't be activated via shortcut.
      if (workspace === "grading" && next !== "brush" && next !== "eraser" && next !== "ruler") {
        return;
      }
      e.preventDefault();
      setTool(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [textObject, mode, workspace, previewOpen]);

  // Anonymous usage analytics: which tool is active, and when export opens.
  // Skip the initial default tool so page loads don't inflate counts.
  const toolTrackedRef = useRef(false);
  useEffect(() => {
    if (!toolTrackedRef.current) {
      toolTrackedRef.current = true;
      return;
    }
    track("tool_select", tool);
  }, [tool]);

  useEffect(() => {
    if (exportOpen) track("export");
  }, [exportOpen]);

  // Track canvas dimension changes (debounced so dragging a size stepper
  // counts as one event).
  const resizeTrackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTrackedSizeRef = useRef<string | null>(null);
  useEffect(() => {
    const key = `${config.rows}x${config.cols}`;
    if (lastTrackedSizeRef.current === null) {
      lastTrackedSizeRef.current = key;
      return;
    }
    if (lastTrackedSizeRef.current === key) return;
    if (resizeTrackTimerRef.current) clearTimeout(resizeTrackTimerRef.current);
    resizeTrackTimerRef.current = setTimeout(() => {
      lastTrackedSizeRef.current = key;
      track("canvas_resize", key);
    }, 1500);
    return () => {
      if (resizeTrackTimerRef.current) clearTimeout(resizeTrackTimerRef.current);
    };
  }, [config.rows, config.cols]);

  // Ctrl/Cmd+S triggers a quick save (updates the current pattern in place,
  // or opens the Save dialog if there's no current pattern yet).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void quickSave();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quickSave]);


  return (
    <div className="relative flex h-screen supports-[height:100dvh]:h-dvh flex-col">
      <section className="sr-only" aria-label="About Patterra">
        <h1>Free Knitting Chart Maker</h1>
        <p>
          Patterra is a free online knitting chart maker for designing colorwork,
          fair isle, intarsia, lace, and stranded knitting patterns. Create
          custom knitting charts with your own yarn palette and stitch symbols,
          import a chart from an image, preview your design on a true-gauge
          grid, and export print-ready PDFs — all in your browser, with no
          download required.
        </p>
        <h2>Design knitting charts online</h2>
        <p>
          Build knitting charts of any size, paint with custom yarn colors, drop
          in stitch symbols, grade patterns across sizes, and share or print the
          finished chart. Patterra works on desktop and mobile and supports
          English, Polish, Spanish, and German.
        </p>
        <h2>Frequently asked questions</h2>
        <h3>Is Patterra free?</h3>
        <p>Yes. Patterra is a free knitting chart maker you can use in your browser.</p>
        <h3>Can I make a knitting chart from a picture?</h3>
        <p>Yes. Import an image and Patterra converts it into an editable knitting chart.</p>
        <h3>Does Patterra support colorwork and fair isle?</h3>
        <p>Yes. Patterra is built for colorwork, fair isle, intarsia, and lace charts.</p>
        <h3>Can I export my knitting chart as a PDF?</h3>
        <p>Yes. Finished charts export as print-ready PDFs with symbols, colors, and a legend.</p>
      </section>

      <PaymentTestModeBanner />
      <div className="contents md:hidden">
        <MobileTopBar
          onUndo={undo}
          onRedo={redo}
          canUndo={canUndoAll}
          canRedo={canRedoAll}
          onSave={() => void quickSave()}
          onSaveAs={openSave}
          onOpenLoad={openLoad}
          onNewPattern={handleNewPattern}
          onNewFromTemplate={showTemplatesTab}
          onSignIn={() => setAuthOpen(true)}
          onExport={() => setExportOpen(true)}
          onImport={() => setImportOpen(true)}
          currentName={currentName}
          savedFlash={savedFlash}
          isPremium={isPremium}
          onUpgrade={() => {
            setUpgradeReason(undefined);
            setUpgradeOpen(true);
          }}
          onManageSubscription={async () => {
            try {
              const { createPortalSession } = await import("@/lib/subscription.functions");
              const { getStripeEnvironment } = await import("@/lib/stripe");
              const url = await createPortalSession({
                data: {
                  environment: getStripeEnvironment(),
                  returnUrl: window.location.origin,
                },
              });
              if (url) window.open(url, "_blank");
            } catch (e) {
              toast.error((e as Error).message);
            }
          }}
          onDeleteAccount={async () => {
            try {
              const { deleteMyAccount } = await import("@/lib/account.functions");
              await deleteMyAccount();
              const { supabase } = await import("@/integrations/supabase/client");
              await supabase.auth.signOut();
              toast.success("Your account has been deleted.");
              window.location.href = "/";
            } catch (e) {
              toast.error((e as Error).message);
            }
          }}
        />
      </div>
      <div className="hidden md:contents">
        <TopBar
          onUndo={undo}
          onRedo={redo}
          canUndo={canUndoAll}
          canRedo={canRedoAll}
          onSave={() => void quickSave()}
          onSaveAs={openSave}
          onOpenLoad={openLoad}
          onNewPattern={handleNewPattern}
          onNewFromTemplate={showTemplatesTab}
          onSignIn={() => setAuthOpen(true)}
          onExport={() => setExportOpen(true)}
          onImport={() => setImportOpen(true)}
          currentName={currentName}
          savedFlash={savedFlash}
          isPremium={isPremium}
          onUpgrade={() => {
            setUpgradeReason(undefined);
            setUpgradeOpen(true);
          }}
          onManageSubscription={async () => {
            try {
              const { createPortalSession } = await import("@/lib/subscription.functions");
              const { getStripeEnvironment } = await import("@/lib/stripe");
              const url = await createPortalSession({
                data: {
                  environment: getStripeEnvironment(),
                  returnUrl: window.location.origin,
                },
              });
              if (url) window.open(url, "_blank");
            } catch (e) {
              toast.error((e as Error).message);
            }
          }}
          onDeleteAccount={async () => {
            try {
              const { deleteMyAccount } = await import("@/lib/account.functions");
              await deleteMyAccount();
              const { supabase } = await import("@/integrations/supabase/client");
              await supabase.auth.signOut();
              toast.success("Your account has been deleted.");
              window.location.href = "/";
            } catch (e) {
              toast.error((e as Error).message);
            }
          }}
        />
      </div>
        <WorkspaceTabs
          workspace={workspace}
          previewOpen={previewOpen && !templatesOpen}
          templatesOpen={templatesOpen}
          onTemplates={showTemplatesTab}
          onPreview={() => {
            setTemplatesOpen(false);
            if (previewOpen) return;
            track("preview_open");
            setPreviewOpen(true);
          }}
          onChange={(next) => { setTemplatesOpen(false); handleWorkspaceChange(next); }}
          advancedOpen={advancedOpen}
          onToggleAdvanced={() => setAdvancedOpen((v) => !v)}
          pieceControls={workspace === "main" && liveTemplate ? <TemplateBar template={liveTemplate} onSelectPiece={handleSelectPiece} onChangeGauge={() => openTemplateDialog(true)} /> : undefined}
        />

      {templatesOpen && <TemplatesGallery onPick={(k) => openTemplateDialog(false, k)} />}
      {previewOpen && !templatesOpen && <KnittedPreview config={mainConfig} grid={mainHistory.state.colors} symbols={mainHistory.state.symbols} />}
      <div className={`flex-1 flex-col overflow-hidden md:flex-row ${previewOpen || templatesOpen ? "hidden" : "flex"}`} inert={previewOpen || templatesOpen}>
        <div className="hidden md:contents">
          {workspace === "grading" ? (
            <ToolsSidebar
              variant="grading"
              config={config}
              onConfigChange={handleConfigChange}
              selectedColor={selectedColor}
              onSelectColor={setSelectedColor}
              selectedSymbol={selectedSymbol}
              onSelectSymbol={setSelectedSymbol}
              activeSymbols={activeSymbols}
              onAddSymbol={handleAddSymbol}
              onRemoveSymbol={handleRemoveSymbol}
              mode={mode}
              onModeChange={setMode}
              tool={tool}
              onSelectTool={setTool}
              paletteApi={wrappedPaletteApi}
              segmentMode={segmentMode}
              onSegmentModeChange={setSegmentMode}
              segmentSide={segmentSide}
              onSegmentSwitchSide={() => setSegmentSide((s) => (s === "right" ? "left" : "right"))}
            />
          ) : (
            <ToolsSidebar
              config={config}
              onConfigChange={handleConfigChange}
              selectedColor={selectedColor}
              onSelectColor={setSelectedColor}
              selectedSymbol={selectedSymbol}
              onSelectSymbol={setSelectedSymbol}
              activeSymbols={activeSymbols}
              onAddSymbol={handleAddSymbol}
              onRemoveSymbol={handleRemoveSymbol}
              mode={mode}
              onModeChange={setMode}
              tool={tool}
              onSelectTool={setTool}
              paletteApi={wrappedPaletteApi}
              segmentMode={segmentMode}
              onSegmentModeChange={setSegmentMode}
              segmentSide={segmentSide}
              onSegmentSwitchSide={() => setSegmentSide((s) => (s === "right" ? "left" : "right"))}
            />
          )}
        </div>
        <div className="relative flex flex-1 overflow-hidden min-h-0">
          <PatternCanvas
            rectangle={state.rectangle?.shape ?? null}
            onRectangleCommit={handleRectangleCommit}
            onRectangleFinish={finishRectangle}
            onRectangleRemove={removeRectangle}
            covered={previewOpen || templatesOpen}
            config={config}
            onResize={handleCanvasResize}
            grid={grid}
            symbols={symbols}
            tool={tool}
            gradingMode={workspace === "grading" && isOriginalActive}
            mode={mode}
            selectedColor={selectedColor}
            onCellInteract={handleCellInteract}
            onStrokeInteract={handleStrokeInteract}
            selection={selection}
            duplicatedSelection={Boolean(state.duplicate && !state.duplicate.moved)}
            onSelectionChange={setSelection}
            onBeginSelectionStep={beginSelectionStep}
            onCopySelection={handleCopySelection}
            onDuplicateSelection={handleDuplicateSelection}
            onDeleteSelection={handleDeleteSelection}
            onTransformSelection={handleTransformSelection}
            onMoveSelection={handleMoveSelection}
            onResizeSelection={handleResizeSelection}
            includeBackground={includeBackground}
            onIncludeBackgroundChange={setIncludeBackground}
            pasteMode={pasteMode}
            pasteStampSize={stampSize}
            onPasteHover={handlePasteHover}
            onPasteCommit={handlePasteCommit}
            pasteHover={pasteHover}
            pastePreview={clipboard?.colors ?? null}
            pasteSymbolPreview={clipboard?.symbols ?? null}
            textObject={textObject}
            onTextObjectChange={setTextObject}
            onTextPlace={handleTextPlace}
            onTextConfirm={handleTextConfirm}
            onTextCancel={handleTextCancel}
            segmentMode={segmentMode}
            segmentSide={segmentSide}
            guidelines={guidelines}
            selectedGuidelineId={selectedGuidelineId}
            onGuidelinesChange={handleGuidelinesChange}
            onSelectGuideline={setSelectedGuidelineId}
            gradingRegions={
              workspace === "grading" && isOriginalActive
                ? gradingRegions.filter((r) => regionVisibility[r.type])
                : undefined
            }
            activeRegionId={
              workspace === "grading" && isOriginalActive && activeRegionId
                ? (gradingRegions.find((r) => r.id === activeRegionId && regionVisibility[r.type])
                    ? activeRegionId
                    : null)
                : null
            }
            onRegionClick={handleSelectRegion}
            onAnchorAlignmentChange={handleAnchorAlignmentChange}
            onRepeatConfigChange={handleRepeatConfigChange}
            onDeleteActiveRegion={handleDeleteActiveRegion}
            onRegionMenuClose={() => setActiveRegionId(null)}
            onRegionDraftCommit={
              workspace === "grading" ? handleRegionDraftCommit : undefined
            }
            onRegionResize={workspace === "grading" ? handleRegionResize : undefined}
          />
          {workspace === "grading" && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-primary/5 mix-blend-multiply ring-1 ring-inset ring-primary/20"
            />
          )}
        </div>
        {workspace === "grading" && (
          <div className="hidden md:contents">
            <GradingSidebar
              rows={config.rows}
              cols={config.cols}
              hasSelection={selection != null}
              regions={gradingRegions}
              onActivateRegionTool={handleActivateRegionTool}
              activeRegionTool={
                tool === "region-anchor"
                  ? "anchor"
                  : tool === "region-repeat"
                  ? "repeat"
                  : tool === "region-growth"
                  ? "growth"
                  : null
              }
              onRemoveRegion={handleRemoveRegion}
              regionVisibility={regionVisibility}
              onToggleRegionVisibility={handleToggleRegionVisibility}
              onSelectRegion={handleSelectRegion}
              activeRegionId={activeRegionId}
              baseConfig={gradingBaseConfig}
              onUpdateBaseGauge={handleUpdateBaseGauge}
              sizes={gradingSizes}
              activeSizeId={activeGradingSizeId}
              previewCounts={gradingPreviewCounts}
              onSelectSize={handleSelectGradingSize}
              onAddSize={handleAddGradingSize}
              onUpdateSize={handleUpdateGradingSize}
              onRemoveSize={handleRemoveGradingSize}
              sizeChartStatus={Object.fromEntries(
                Object.entries(sizeCharts).map(([id, c]) => [
                  id,
                  { dirty: c.dirty, outOfSync: c.outOfSync },
                ]),
              )}
              onRevertSize={handleRevertGradingSize}
            />
          </div>
        )}
        <div className="contents md:hidden">
          <MobileBottomTools
            config={config}
            onConfigChange={handleConfigChange}
            selectedColor={selectedColor}
            onSelectColor={setSelectedColor}
            selectedSymbol={selectedSymbol}
            onSelectSymbol={setSelectedSymbol}
            activeSymbols={activeSymbols}
            onAddSymbol={handleAddSymbol}
            onRemoveSymbol={handleRemoveSymbol}
            mode={mode}
            onModeChange={setMode}
            tool={tool}
            onSelectTool={setTool}
            paletteApi={wrappedPaletteApi}
            segmentMode={segmentMode}
            onSegmentModeChange={setSegmentMode}
            segmentSide={segmentSide}
            onSegmentSwitchSide={() => setSegmentSide((s) => (s === "right" ? "left" : "right"))}
          />
        </div>
        {advancedOpen && (
          <div className="hidden md:contents">
            <AdvancedSettingsSidebar
              symbols={symbols}
              grid={grid}
              backgroundColor={config.backgroundColor}
              segmentMode={segmentMode}
              exportSettings={exportSettings}
              onExportSettingsChange={setExportSettings}
              symbolDescriptions={symbolDescriptions}
              onSymbolDescriptionsChange={setSymbolDescriptions}
              colorNames={colorNames}
              onColorNamesChange={setColorNames}
            />
          </div>
        )}

      </div>
      {isMobile && !previewOpen && (
        <Sheet open={advancedOpen} onOpenChange={setAdvancedOpen}>
          <SheetContent side="bottom" className="h-[92vh] supports-[height:100dvh]:h-[92dvh] overflow-hidden p-0">
            <SheetTitle className="sr-only">Advanced</SheetTitle>
            <AdvancedSettingsSidebar
              symbols={symbols}
              grid={grid}
              backgroundColor={config.backgroundColor}
              segmentMode={segmentMode}
              exportSettings={exportSettings}
              onExportSettingsChange={setExportSettings}
              symbolDescriptions={symbolDescriptions}
              onSymbolDescriptionsChange={setSymbolDescriptions}
              colorNames={colorNames}
              onColorNamesChange={setColorNames}
            />
          </SheetContent>
        </Sheet>
      )}
      <PatternsDialog
        open={patternsOpen}
        mode={patternsMode}
        onOpenChange={setPatternsOpen}
        currentConfig={config}
        currentGrid={grid}
        currentSymbols={symbols}
        currentGuidelines={guidelines}
        currentTemplate={workspace === "main" ? liveTemplate : null}
        currentId={currentId}
        currentName={currentName ?? ""}
        onSaved={handleSaved}
        onLoad={requestLoad}
        onRequestSignIn={() => setAuthOpen(true)}
        onImportFromStitchFiddle={() => setImportOpen(true)}
        isPremium={isPremium}
        onUpgrade={(reason) => {
          setUpgradeReason(reason);
          setUpgradeOpen(true);
          setPatternsOpen(false);
        }}
      />
      <RemoveColorDialog
        color={pendingRemove?.color ?? null}
        count={pendingRemove?.count ?? 0}
        palette={paletteApi.palette}
        onCancel={() => setPendingRemove(null)}
        onKeep={() => finishRemoveColor(null)}
        onReplace={(hex) => finishRemoveColor(hex)}
      />
      <UpgradeDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        reason={upgradeReason}
      />
      <ImportStitchFiddleDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onReplace={handleImportReplace}
        onOpenAsNew={handleImportAsNew}
        canSaveAsNew={!!user}
        canvasIsEmpty={
          !history.canUndo &&
          grid.every((row) => row.every((c) => c == null)) &&
          symbols.every((row) => row.every((c) => c == null)) &&
          guidelines.length === 0
        }
      />
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        defaultName={currentName ?? ""}
        config={config}
        grid={grid}
        symbols={symbols}
        guidelines={guidelines}
        segmentMode={segmentMode}
        segmentSide={segmentSide}
        exportSettings={exportSettings}
        symbolDescriptions={symbolDescriptions}
        colorNames={colorNames}
      />
      <Dialog open={confirmNewOpen} onOpenChange={setConfirmNewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.topbar.confirmNewTitle}</DialogTitle>
            <DialogDescription>{t.topbar.confirmNewBody}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmNewOpen(false)}>
              {t.topbar.confirmNewCancel}
            </Button>
            <Button
              onClick={() => {
                resetToNewPattern();
                setConfirmNewOpen(false);
              }}
            >
              {t.topbar.confirmNewConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!pendingLoad}
        onOpenChange={(o) => {
          if (!o) setPendingLoad(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.topbar.confirmLoadTitle}</DialogTitle>
            <DialogDescription>
              {pendingLoad ? t.topbar.confirmLoadBody(pendingLoad.name) : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingLoad(null)}>
              {t.topbar.confirmNewCancel}
            </Button>
            <Button
              onClick={() => {
                if (pendingLoad) handleLoad(pendingLoad);
                setPendingLoad(null);
              }}
            >
              {t.topbar.confirmLoadConfirm}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <TemplateDialog
        open={templateDialogOpen}
        onOpenChange={setTemplateDialogOpen}
        kind={templateKind}
        initial={templateInitial}
        replacing={templateReplacing}
        onCreate={handleCreateTemplate}
      />
      <div className="hidden md:contents">
        <FeedbackBanner />
      </div>
    </div>
  );
}
