// Lightweight i18n system — no external deps. English, Spanish, German, Polish, Turkish.
import { tr } from "./i18n-tr";

export type Language = "en" | "es" | "de" | "pl" | "tr";

export const LANGUAGES: { id: Language; label: string; flag: string; abbr: string }[] = [
  { id: "en", label: "English", flag: "🇬🇧", abbr: "EN" },
  { id: "es", label: "Español", flag: "🇪🇸", abbr: "ES" },
  { id: "de", label: "Deutsch", flag: "🇩🇪", abbr: "DE" },
  { id: "pl", label: "Polski", flag: "🇵🇱", abbr: "PL" },
  { id: "tr", label: "Türkçe", flag: "🇹🇷", abbr: "TR" },
];

export const STORAGE_KEY = "stitchly-language";

export type Dict = {
  app: {
    title: string;
    tagline: string;
  };
  topbar: {
    toggleThemeLight: string;
    toggleThemeDark: string;
    undo: string;
    redo: string;
    paste: string;
    cancelPaste: string;
    patterns: string;
    library: string;
    savePattern: string;
    saveAs: string;
    language: string;
    units: string;
    settings: string;
    pattern: string;
    newPattern: string;
    openLibrary: string;
    confirmNewTitle: string;
    confirmNewBody: string;
    confirmNewConfirm: string;
    confirmNewCancel: string;
    confirmLoadTitle: string;
    confirmLoadBody: (name: string) => string;
    confirmLoadConfirm: string;
  };
  tools: {
    title: string;
    subtitle: string;
    brush: string;
    eraser: string;
    fill: string;
    select: string;
    text: string;
    ruler: string;
    guidelineSolid: string;
    guidelineDashed: string;
    lines: string;
    copy: string;
    paste: string;
    cancelPaste: string;
    colorOnlyHint: string;
    selectHint: string;
    copyHint: string;
    pasteHint: string;
  };
  guidelines: {
    title: string;
    subtitle: string;
    color: string;
    style: string;
    solid: string;
    dashed: string;
    deleteSelected: string;
    clearAll: string;
    hint: string;
  };
  canvas: {
    title: string;
    subtitle: string;
    rows: string;
    columns: string;
    count: string;
    stitchGauge: string;
    rowGauge: string;
    per10cm: string;
    perInch: string;
    stitchShape: string;
    width: string;
    height: string;
    fabricSize: string;
    proportionPreview: string;
    stitchesAbbr: string;
  };
  background: {
    title: string;
    pickColor: string;
    canvasBgAria: string;
    hint: string;
  };
  palette: {
    colors: string;
    symbols: string;
    edit: string;
    done: string;
    add: string;
    addColorTitle: (max: number) => string;
    maxColorsTitle: (max: number) => string;
    countOf: (n: number, max: number) => string;
    reset: string;
    resetTitle: string;
    pickColor: string;
    pickNewColor: string;
    selectYarn: (c: string) => string;
    noStitch: string;
    editColor: (c: string) => string;
    editHint: string;
    saveColor: string;
    removeColor: (c: string) => string;
  };
  symbols: {
    customLabel: string;
    customTileTitle: string;
    customTextLabel: (max: number) => string;
    customPlaceholder: string;
    editHint: string;
    footer: string;
    empty: string;
    addTitle: string;
    addLabel: string;
    removeTitle: (name: string) => string;
    libraryTitle: string;
    librarySubtitle: string;
    alreadyAdded: string;
    libraryGroups: {
      basic: string;
      decreases: string;
      increases: string;
      cables: string;
      texture: string;
    };
  };
  segments: {
    title: string;
    perRow: string;
    description: string;
    off: string;
    single: string;
    alt: string;
    switchSides: string;
    onSideHint: (side: string) => string;
    altSideHint: (side: string) => string;
    switchHint: string;
    sideRight: string;
    sideLeft: string;
    stitchesTitle: (n: number) => string;
  };
  patterns: {
    saveTitle: string;
    loadTitle: string;
    saveDesc: string;
    loadDesc: string;
    nameLabel: string;
    namePlaceholder: string;
    savedHeader: (n: number) => string;
    empty: string;
    current: string;
    load: string;
    delete: (name: string) => string;
    deleteConfirmTitle: string;
    deleteConfirmDesc: (name: string) => string;
    deleteConfirmAction: string;
    cancel: string;
    save: string;
    update: string;
    saveAsNew: string;
    untitled: string;
  };
  toasts: {
    nothingToApply: string;
    textApplied: string;
    saved: (name: string) => string;
    loaded: (name: string) => string;
  };
  text: {
    typePlaceholder: string;
    cancel: string;
    apply: string;
    rotate: string;
  };
  auth: {
    signIn: string;
    signOut: string;
    account: string;
    signInTitle: string;
    signInDesc: string;
    emailLabel: string;
    sendCode: string;
    codeTitle: string;
    codeDesc: (email: string) => string;
    verifying: string;
    useDifferentEmail: string;
    invalidEmail: string;
    codeSent: string;
    signedIn: string;
    saveRequiresAccount: string;
    loadRequiresAccount: string;
    migrated: (n: number) => string;
  };
  export: {
    button: string;
    title: string;
    description: string;
    name: string;
    subtitle: string;
    subtitlePlaceholder: string;
    rowColLabels: string;
    guidelines: string;
    segmentCounts: string;
    enableInSidebar: string;
    gauge: string;
    legend: string;
    stitchCountsPage: string;
    exportPdf: string;
    exportPng: string;
    exportedPdf: string;
    exportLooseLoop: string;
    looseLoopHint: string;
    looseLoopNoStitch: string;
    exportedPng: string;
    exportFailed: string;
    defaultName: string;
  };
  import: {
    button: string;
    title: string;
    description: string;
    dropzone: string;
    dropzoneHint: string;
    notes: string;
    tipsTitle: string;
    tipSize: string;
    tipSymbols: string;
    tipGrid: string;
    tipNumbers: string;
    parsing: string;
    parsingPage: (done: number, total: number) => string;
    parseFailed: string;
    detected: (rows: number, cols: number) => string;
    paletteCount: (n: number) => string;
    chooseDifferent: string;
    openAsNew: string;
    replaceCanvas: string;
    importedAsNew: (name: string) => string;
    importedReplaced: string;
    defaultImportedName: string;
  };
  workspace: {
    aria: string;
    chart: string;
    templates: string;
    sweater: string;
    templatesHint: string;
    grading: string;
    advanced: string;
    preview: string;
    zoomIn: string;
    zoomOut: string;
    fitPreview: string;
  };
  account: {
    freePlan: string;
    premiumPlan: string;
    manageSubscription: string;
    upgradeToPremium: string;
    deleteAccount: string;
    deleteTitle: string;
    deleteDesc: string;
    deleting: string;
  };
  upgrade: {
    title: string;
    defaultReason: string;
    bullets: string[];
    monthly: string;
    yearly: string;
    perMonth: string;
    perYear: string;
    save18: string;
    continueToPayment: string;
  };
  advanced: {
    title: string;
    subtitle: string;
    exportOptions: string;
    legendLabel: string;
    bwLabel: string;
    bwHint: string;
    colorNames: string;
    colorNamesHint: string;
    noColors: string;
    colorNamePlaceholder: string;
    symbolDescriptions: string;
    symbolDescHint: string;
    noSymbols: string;
    customLabel: string;
    customSymbolName: string;
    descPlaceholder: string;
  };
  grading: {
    title: string;
    subtitle: string;
    baseSize: string;
    stitchesWH: string;
    physicalWH: string;
    gauge: string;
    per10cm: string;
    perInch: string;
    stitchesLabel: string;
    rowsLabel: string;
    measure: string;
    ruler: string;
    rulerHint: string;
    assignRegion: string;
    selectOriginalHint: string;
    defineAnchorHint: string;
    defineRegionHint: (name: string) => string;
    pickRegionHint: string;
    regionsCount: (n: number) => string;
    noRegions: string;
    anchorLabel: string;
    repeatLabel: string;
    growthLabel: string;
    anchorHint: string;
    repeatHint: string;
    growthHint: string;
    removeRegion: string;
    targetSizes: string;
    tapToApply: string;
    original: string;
    addSize: string;
    removeSize: string;
    resultingChart: string;
    workspaceNow: (cols: number, rows: number) => string;
    exitGrading: string;
  };
  mobile: {
    moreTools: string;
    advancedExport: string;
    locked: string;
    readOnlyFreePlan: string;
    freePlanSavedBanner: string;
    upgradeReadOnly: string;
    upgradeSaveLimit: string;
  };
  contact: {
    title: string;
    metaDescription: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    send: string;
    sending: string;
    successTitle: string;
    successBody: string;
    requiredError: string;
    invalidEmail: string;
    rateLimitError: string;
    sendError: string;
    navLabel: string;
    bannerTitle: string;
    bannerBody: string;
    bannerCta: string;
    bannerDismiss: string;
    fabLabel: string;
  };
  unsubscribe: {
    title: string;
    metaDescription: string;
    checking: string;
    invalidToken: string;
    alreadyUnsubscribed: string;
    confirmTitle: string;
    confirmBody: string;
    confirmButton: string;
    cancelButton: string;
    successTitle: string;
    successBody: string;
    errorTitle: string;
    errorBody: string;
  };
};

const en: Dict = {
  app: { title: "Patterra", tagline: "Knitting pattern workspace" },
  topbar: {
    toggleThemeLight: "Switch to light mode",
    toggleThemeDark: "Switch to dark mode",
    undo: "Undo (Ctrl+Z)",
    redo: "Redo (Ctrl+Shift+Z)",
    paste: "Paste (Ctrl/Cmd+V)",
    cancelPaste: "Cancel paste (Esc)",
    patterns: "Patterns",
    library: "Library",
    savePattern: "Save pattern",
    saveAs: "Save as…",
    language: "Language",
    units: "Units",
    settings: "Settings",
    pattern: "Pattern",
    newPattern: "New pattern",
    openLibrary: "Open library…",
    confirmNewTitle: "Start a new pattern?",
    confirmNewBody: "Your current pattern has unsaved changes. Starting a new pattern will discard them.",
    confirmNewConfirm: "Start new",
    confirmNewCancel: "Cancel",
    confirmLoadTitle: "Open this pattern?",
    confirmLoadBody: (name: string) => `Your current pattern has unsaved changes. Opening "${name}" will discard them.`,
    confirmLoadConfirm: "Open pattern",
  },
  tools: {
    title: "Tools",
    subtitle: "Pick something to start stitching",
    brush: "Brush",
    eraser: "Eraser",
    fill: "Fill",
    select: "Select",
    text: "Text",
    ruler: "Ruler",
    guidelineSolid: "Line",
    guidelineDashed: "Dashed",
    lines: "Lines",
    copy: "Copy",
    paste: "Paste",
    cancelPaste: "Cancel",
    colorOnlyHint: "color mode only",
    selectHint: "Drag to select an area · Drag inside to move · Drag a handle to resize · Hold Shift to adjust selection",
    copyHint: "Select an area first",
    pasteHint: "Copy something first",
  },
  guidelines: {
    title: "Guidelines",
    subtitle: "Drag between grid intersections to draw a precise guide.",
    color: "Line color",
    style: "Line style",
    solid: "Solid",
    dashed: "Dashed",
    deleteSelected: "Delete",
    clearAll: "Clear all",
    hint: "Click a line to select it. Press Delete to remove. Holds straight (H/V) and 45° automatically.",
  },
  canvas: {
    title: "Canvas setup",
    subtitle: "Define your pattern dimensions and gauge",
    rows: "Rows",
    columns: "Columns",
    count: "count",
    stitchGauge: "Stitch gauge",
    rowGauge: "Row gauge",
    per10cm: "per 10cm",
    perInch: "per inch",
    stitchShape: "Stitch shape",
    width: "Width",
    height: "Height",
    fabricSize: "Fabric size",
    proportionPreview: "Stitch proportion preview",
    stitchesAbbr: "sts",
  },
  background: {
    title: "Background",
    pickColor: "Pick background color",
    canvasBgAria: "Canvas background color",
    hint: "Empty cells use this color",
  },
  palette: {
    colors: "Colors",
    symbols: "Symbols",
    edit: "Edit",
    done: "Done",
    add: "Add",
    addColorTitle: () => "Add color",
    maxColorsTitle: (max) => `Max ${max} colors`,
    countOf: (n, max) => `${n} / ${max} colors`,
    reset: "Reset",
    resetTitle: "Reset to default palette",
    pickColor: "Pick color",
    pickNewColor: "Pick new color",
    selectYarn: (c) => `Select yarn color ${c}`,
    noStitch: "No stitch",
    editColor: (c) => `Edit color ${c}`,
    editHint: "Double-click a color to change it",
    saveColor: "Save",
    removeColor: (c) => `Remove color ${c}`,
  },
  symbols: {
    customLabel: "custom",
    customTileTitle: "Custom text symbol (up to 3 chars)",
    customTextLabel: (max) => `Custom text (max ${max})`,
    customPlaceholder: "e.g. M1",
    editHint: "Click a cell with a custom symbol to edit its text.",
    footer:
      'Symbols sit on top of background colors. Pick "empty" to erase symbols without changing the cell color.',
    empty: "empty",
    addTitle: "Select symbols from the library",
    addLabel: "Select",
    removeTitle: (name) => `Remove ${name} from palette`,
    libraryTitle: "Symbol library",
    librarySubtitle: "Click to toggle symbols in your palette.",
    alreadyAdded: "Already in palette",
    libraryGroups: {
      basic: "Basic",
      decreases: "Decreases",
      increases: "Increases",
      cables: "Cables (multi-stitch)",
      texture: "Texture",
    },
  },
  segments: {
    title: "Stitch counts",
    perRow: "per row",
    description: "Auto-counts contiguous color segments next to each row.",
    off: "Off",
    single: "Single",
    alt: "Alt",
    switchSides: "Switch sides",
    onSideHint: (side) => `On ${side} — switch sides`,
    altSideHint: (side) => `Bottom row on ${side} — switch starting side`,
    switchHint: "Switch sides",
    sideRight: "right",
    sideLeft: "left",
    stitchesTitle: (n) => `${n} stitches`,
  },
  patterns: {
    saveTitle: "Save pattern",
    loadTitle: "Your patterns",
    saveDesc: "Patterns are saved to your account.",
    loadDesc: "Load or remove patterns saved to your account.",
    nameLabel: "Pattern name",
    namePlaceholder: "My cozy chart",
    savedHeader: (n) => `Saved patterns (${n})`,
    empty: "No patterns saved yet.",
    current: "current",
    load: "Load",
    delete: (name) => `Delete ${name}`,
    deleteConfirmTitle: "Delete pattern?",
    deleteConfirmDesc: (name) => `"${name}" will be permanently deleted. This cannot be undone.`,
    deleteConfirmAction: "Delete",
    cancel: "Cancel",
    save: "Save",
    update: "Update",
    saveAsNew: "Save as new",
    untitled: "Untitled pattern",
  },
  toasts: {
    nothingToApply: "Nothing to apply — text is empty or off-canvas",
    textApplied: "Text applied",
    saved: (name) => `Saved "${name}"`,
    loaded: (name) => `Loaded "${name}"`,
  },
  text: {
    typePlaceholder: "Type text…",
    cancel: "Cancel",
    apply: "Apply",
    rotate: "Rotate",
  },
  auth: {
    signIn: "Sign in",
    signOut: "Sign out",
    account: "Account",
    signInTitle: "Sign in to Patterra",
    signInDesc: "Enter your email and we'll send you a 6-digit sign-in code.",
    emailLabel: "Email",
    sendCode: "Send code",
    codeTitle: "Enter the code",
    codeDesc: (email) => `We sent a 6-digit code to ${email}.`,
    verifying: "Verifying…",
    useDifferentEmail: "Use a different email",
    invalidEmail: "Please enter a valid email address",
    codeSent: "Code sent — check your inbox",
    signedIn: "Signed in",
    saveRequiresAccount: "Sign in to save patterns",
    loadRequiresAccount: "Sign in to view your patterns",
    migrated: (n) => `Imported ${n} pattern${n === 1 ? "" : "s"} from this browser`,
  },
  export: {
    button: "Export",
    title: "Export pattern",
    description: "Generate a clean, printable PDF or a high-resolution PNG of your chart.",
    name: "Project name",
    subtitle: "Subtitle / notes (optional)",
    subtitlePlaceholder: "Designer, gauge notes, yarn used…",
    rowColLabels: "Row & column numbers",
    guidelines: "Include guidelines",
    segmentCounts: "Color segment counts",
    enableInSidebar: "Enable in the sidebar first",
    gauge: "Gauge & dimensions",
    legend: "Legend (colors & symbols)",
    stitchCountsPage: "Stitch counts page",
    exportPdf: "Download PDF",
    exportPng: "Download PNG",
    exportedPdf: "PDF exported",
    exportLooseLoop: "Written PDF for LooseLoop",
    looseLoopHint: "Row-by-row written instructions that LooseLoop can turn into row counters.",
    looseLoopNoStitch: "Not available yet for patterns with No Stitch squares.",
    exportedPng: "PNG exported",
    exportFailed: "Export failed",
    defaultName: "Untitled pattern",
  },
  import: {
    button: "Import from Stitch Fiddle",
    title: "Import from Stitch Fiddle",
    description: "Drop in a Stitch Fiddle PDF chart export — we'll rebuild the grid and palette here.",
    dropzone: "Drop a PDF here or click to browse",
    dropzoneHint: "Stitch Fiddle chart export, .pdf",
    notes: "Only the colored grid is imported. Symbols, guidelines, and arrow markers are skipped. Best results with charts that have row & column numbers turned on.",
    tipsTitle: "For best results in Stitch Fiddle",
    tipSize: "Choose the largest available size (e.g. 12 pages over 6 / 2 / 1) — bigger pages give sharper colors.",
    tipSymbols: "Turn off symbols and stitch markers — overlays distort the imported colors.",
    tipGrid: "Turn off grid lines — extra lines confuse cell detection.",
    tipNumbers: "Keep row & column numbers on — we use them to stitch tiled pages together.",
    parsing: "Reading the chart…",
    parsingPage: (done, total) => `Reading page ${done} of ${total}…`,
    parseFailed: "Couldn't read this PDF as a Stitch Fiddle chart.",
    detected: (rows, cols) => `Detected a ${rows} × ${cols} chart`,
    paletteCount: (n) => `Found ${n} color${n === 1 ? "" : "s"} in the legend`,
    chooseDifferent: "Choose a different file",
    openAsNew: "Save as new",
    replaceCanvas: "Replace current canvas",
    importedAsNew: (name) => `Imported "${name}" into your patterns`,
    importedReplaced: "Chart imported into the canvas",
    defaultImportedName: "Imported from Stitch Fiddle",
  },
  workspace: {
    aria: "Workspace",
    chart: "Chart",
    templates: "Templates",
    sweater: "Sweater",
    templatesHint: "Pick a template to start with a ready-made shape.",
    grading: "Sizing",
    advanced: "Advanced",
    preview: "Preview",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    fitPreview: "Fit to view",
  },
  account: {
    freePlan: "Free plan",
    premiumPlan: "Premium plan",
    manageSubscription: "Manage subscription",
    upgradeToPremium: "Upgrade to Premium",
    deleteAccount: "Delete account",
    deleteTitle: "Delete your account?",
    deleteDesc: "This permanently deletes your account, all your saved patterns, and cancels any active subscription. This action cannot be undone.",
    deleting: "Deleting…",
  },
  upgrade: {
    title: "Upgrade to Premium",
    defaultReason: "Unlock unlimited saved patterns and more.",
    bullets: [
      "Unlimited saved patterns",
      "All editing tools and exports",
      "Pay with card, Google Pay or Apple Pay",
      "Cancel anytime",
    ],
    monthly: "Monthly",
    yearly: "Yearly",
    perMonth: "per month",
    perYear: "per year",
    save18: "Save 18%",
    continueToPayment: "Continue to payment",
  },
  advanced: {
    title: "Advanced",
    subtitle: "More controls for your pattern.",
    exportOptions: "Export options",
    legendLabel: "Symbols & colors legend",
    bwLabel: "Replace colors with symbols (B&W printing)",
    bwHint: "Each color gets a unique symbol; cells render without color fills.",
    colorNames: "Color names",
    colorNamesHint: "Used in the legend instead of the hex value. Gray text is a suggested name — type your own to replace it.",
    noColors: "No colors used in the pattern yet.",
    colorNamePlaceholder: "Name (e.g. cream)",
    symbolDescriptions: "Symbol descriptions",
    symbolDescHint: "Appear next to each symbol in the legend.",
    noSymbols: "No symbols used in the pattern yet.",
    customLabel: "Custom",
    customSymbolName: "Custom symbol",
    descPlaceholder: "Description (e.g. knit through back loop)",
  },
  grading: {
    title: "Grading",
    subtitle: "A non-destructive workspace for sizing variations. Your original chart on the main tab is untouched.",
    baseSize: "Base size",
    stitchesWH: "Stitches (W × H)",
    physicalWH: "Physical (W × H)",
    gauge: "Gauge",
    per10cm: "per 10 cm",
    perInch: "per inch",
    stitchesLabel: "Stitches",
    rowsLabel: "Rows",
    measure: "Measure",
    ruler: "Ruler",
    rulerHint: "Drag on the chart to measure stitches and rows",
    assignRegion: "Assign region",
    selectOriginalHint: "Select the Original size below to assign regions.",
    defineAnchorHint: "Drag on the chart to define an anchor area. Anchor tool can be used multiple times to add several anchors.",
    defineRegionHint: (name) => `Drag on the chart to define the ${name} area.`,
    pickRegionHint: "Pick a region tool, then drag on the chart to define its area:",
    regionsCount: (n) => `Regions (${n})`,
    noRegions: "No regions yet.",
    anchorLabel: "Anchor",
    repeatLabel: "Repeat",
    growthLabel: "Growth",
    anchorHint: "Stays fixed when grading",
    repeatHint: "Tiles horizontally to grow width",
    growthHint: "Rows inserted to grow height",
    removeRegion: "Remove region",
    targetSizes: "Target sizes",
    tapToApply: "Tap a size to apply it to the workspace.",
    original: "Original",
    addSize: "Add size",
    removeSize: "Remove size",
    resultingChart: "Resulting chart",
    workspaceNow: (cols, rows) => `Workspace now: ${cols} × ${rows}. Regions are decorative for now; the resizer stretches the chart uniformly.`,
    exitGrading: "Exit grading",
  },
  mobile: {
    moreTools: "More tools",
    advancedExport: "Advanced (Export options)",
    locked: "Locked",
    readOnlyFreePlan: "Read-only on Free plan",
    freePlanSavedBanner: "Free plan: 3 saved patterns. Upgrade to Premium for unlimited saves.",
    upgradeReadOnly: "This pattern is read-only on the Free plan. Upgrade to Premium to edit it.",
    upgradeSaveLimit: "Free plan allows 3 saved patterns. Upgrade to Premium for unlimited saves.",
  },
  contact: {
    title: "Contact us",
    metaDescription: "Get in touch with Patterra. Questions, feedback, or support — we're here to help.",
    nameLabel: "Name",
    namePlaceholder: "Your name",
    emailLabel: "Email",
    subjectLabel: "Subject",
    subjectPlaceholder: "How can we help?",
    messageLabel: "Message",
    messagePlaceholder: "Tell us what's on your mind…",
    send: "Send message",
    sending: "Sending…",
    successTitle: "Message sent",
    successBody: "Thanks for reaching out. We'll get back to you as soon as we can.",
    requiredError: "This field is required",
    invalidEmail: "Please enter a valid email address",
    rateLimitError: "Please wait a minute before sending another message",
    sendError: "Something went wrong. Please try again later.",
    navLabel: "Contact",
    bannerTitle: "Help shape Patterra",
    bannerBody: "Patterra is new, and your feedback directly shapes it. If something doesn't work or you have an idea, I'd love to hear from you.",
    bannerCta: "Contact",
    bannerDismiss: "Dismiss feedback banner",
    fabLabel: "Open contact form",
  },
  unsubscribe: {
    title: "Unsubscribe",
    metaDescription: "Unsubscribe from Patterra emails.",
    checking: "Checking your subscription…",
    invalidToken: "This unsubscribe link is invalid or has expired.",
    alreadyUnsubscribed: "You're already unsubscribed.",
    confirmTitle: "Unsubscribe from Patterra emails",
    confirmBody: "You won't receive any more app or notification emails from us.",
    confirmButton: "Unsubscribe",
    cancelButton: "Cancel",
    successTitle: "You're unsubscribed",
    successBody: "You will no longer receive emails from Patterra. You can resubscribe anytime by contacting us.",
    errorTitle: "Something went wrong",
    errorBody: "We couldn't process your request. Please try again or contact support.",
  },
};

const es: Dict = {
  app: { title: "Patterra", tagline: "Espacio de patrones de tejido" },
  topbar: {
    toggleThemeLight: "Cambiar a modo claro",
    toggleThemeDark: "Cambiar a modo oscuro",
    undo: "Deshacer (Ctrl+Z)",
    redo: "Rehacer (Ctrl+Shift+Z)",
    paste: "Pegar (Ctrl/Cmd+V)",
    cancelPaste: "Cancelar pegado (Esc)",
    patterns: "Patrones",
    library: "Biblioteca",
    savePattern: "Guardar patrón",
    saveAs: "Guardar como…",
    language: "Idioma",
    units: "Unidades",
    settings: "Ajustes",
    pattern: "Patrón",
    newPattern: "Nuevo patrón",
    openLibrary: "Abrir biblioteca…",
    confirmNewTitle: "¿Crear un patrón nuevo?",
    confirmNewBody: "Tu patrón actual tiene cambios sin guardar. Crear uno nuevo los descartará.",
    confirmNewConfirm: "Crear nuevo",
    confirmNewCancel: "Cancelar",
    confirmLoadTitle: "¿Abrir este patrón?",
    confirmLoadBody: (name: string) => `Tu patrón actual tiene cambios sin guardar. Abrir "${name}" los descartará.`,
    confirmLoadConfirm: "Abrir patrón",
  },
  tools: {
    title: "Herramientas",
    subtitle: "Elige una para empezar a tejer",
    brush: "Pincel",
    eraser: "Borrador",
    fill: "Rellenar",
    select: "Seleccionar",
    text: "Texto",
    ruler: "Regla",
    guidelineSolid: "Línea",
    guidelineDashed: "Discontinua",
    lines: "L\u00edneas",
    copy: "Copiar",
    paste: "Pegar",
    cancelPaste: "Cancelar",
    colorOnlyHint: "solo en modo color",
    selectHint: "Arrastra para seleccionar un área · Arrastra dentro para mover · Arrastra un tirador para redimensionar · Mantén Shift para ajustar la selección",
    copyHint: "Selecciona un área primero",
    pasteHint: "Copia algo primero",
  },
  guidelines: {
    title: "Guías",
    subtitle: "Arrastra entre intersecciones para dibujar una guía precisa.",
    color: "Color de línea",
    style: "Estilo",
    solid: "Continua",
    dashed: "Discontinua",
    deleteSelected: "Eliminar",
    clearAll: "Limpiar todo",
    hint: "Haz clic en una línea para seleccionarla. Pulsa Supr para borrar. Se ajusta a horizontal/vertical y 45°.",
  },
  canvas: {
    title: "Configuración del lienzo",
    subtitle: "Define las dimensiones y la muestra de tu patrón",
    rows: "Filas",
    columns: "Columnas",
    count: "cantidad",
    stitchGauge: "Muestra de puntos",
    rowGauge: "Muestra de filas",
    per10cm: "por 10cm",
    perInch: "por pulgada",
    stitchShape: "Forma del punto",
    width: "Ancho",
    height: "Alto",
    fabricSize: "Tamaño del tejido",
    proportionPreview: "Vista previa de proporción del punto",
    stitchesAbbr: "pts",
  },
  background: {
    title: "Fondo",
    pickColor: "Elegir color de fondo",
    canvasBgAria: "Color de fondo del lienzo",
    hint: "Las celdas vacías usan este color",
  },
  palette: {
    colors: "Colores",
    symbols: "Símbolos",
    edit: "Editar",
    done: "Listo",
    add: "Añadir",
    addColorTitle: () => "Añadir color",
    maxColorsTitle: (max) => `Máx. ${max} colores`,
    countOf: (n, max) => `${n} / ${max} colores`,
    reset: "Restablecer",
    resetTitle: "Restablecer paleta por defecto",
    pickColor: "Elegir color",
    pickNewColor: "Elegir nuevo color",
    selectYarn: (c) => `Seleccionar color de hilo ${c}`,
    noStitch: "Sin punto",
    editColor: (c) => `Editar color ${c}`,
    editHint: "Haz doble clic en un color para cambiarlo",
    saveColor: "Guardar",
    removeColor: (c) => `Quitar color ${c}`,
  },
  symbols: {
    customLabel: "personalizado",
    customTileTitle: "Símbolo de texto personalizado (hasta 3 caracteres)",
    customTextLabel: (max) => `Texto personalizado (máx. ${max})`,
    customPlaceholder: "p. ej. M1",
    editHint: "Haz clic en una celda con símbolo personalizado para editar su texto.",
    footer:
      'Los símbolos se superponen al color de fondo. Elige "vacío" para borrar símbolos sin cambiar el color de la celda.',
    empty: "vacío",
    addTitle: "Seleccionar símbolos de la biblioteca",
    addLabel: "Seleccionar",
    removeTitle: (name) => `Quitar ${name} de la paleta`,
    libraryTitle: "Biblioteca de símbolos",
    librarySubtitle: "Haz clic para activar o desactivar símbolos en tu paleta.",
    alreadyAdded: "Ya en la paleta",
    libraryGroups: {
      basic: "Básicos",
      decreases: "Disminuciones",
      increases: "Aumentos",
      cables: "Trenzas (multi-punto)",
      texture: "Textura",
    },
  },
  segments: {
    title: "Contador de puntos",
    perRow: "por fila",
    description: "Cuenta automáticamente los segmentos de color contiguos junto a cada fila.",
    off: "Off",
    single: "Único",
    alt: "Alt",
    switchSides: "Cambiar lado",
    onSideHint: (side) => `En ${side} — cambiar lado`,
    altSideHint: (side) => `Fila inferior en ${side} — cambiar lado inicial`,
    switchHint: "Cambiar lado",
    sideRight: "derecha",
    sideLeft: "izquierda",
    stitchesTitle: (n) => `${n} puntos`,
  },
  patterns: {
    saveTitle: "Guardar patrón",
    loadTitle: "Tus patrones",
    saveDesc: "Los patrones se guardan en tu cuenta.",
    loadDesc: "Carga o elimina patrones guardados en tu cuenta.",
    nameLabel: "Nombre del patrón",
    namePlaceholder: "Mi diseño favorito",
    savedHeader: (n) => `Patrones guardados (${n})`,
    empty: "Aún no hay patrones guardados.",
    current: "actual",
    load: "Cargar",
    delete: (name) => `Eliminar ${name}`,
    deleteConfirmTitle: "¿Eliminar patrón?",
    deleteConfirmDesc: (name) => `«${name}» se eliminará permanentemente. Esta acción no se puede deshacer.`,
    deleteConfirmAction: "Eliminar",
    cancel: "Cancelar",
    save: "Guardar",
    update: "Actualizar",
    saveAsNew: "Guardar como nuevo",
    untitled: "Patrón sin título",
  },
  toasts: {
    nothingToApply: "Nada que aplicar — el texto está vacío o fuera del lienzo",
    textApplied: "Texto aplicado",
    saved: (name) => `Guardado "${name}"`,
    loaded: (name) => `Cargado "${name}"`,
  },
  text: {
    typePlaceholder: "Escribe texto…",
    cancel: "Cancelar",
    apply: "Aplicar",
    rotate: "Rotar",
  },
  auth: {
    signIn: "Iniciar sesión",
    signOut: "Cerrar sesión",
    account: "Cuenta",
    signInTitle: "Inicia sesión en Patterra",
    signInDesc: "Introduce tu correo y te enviaremos un código de 6 dígitos.",
    emailLabel: "Correo electrónico",
    sendCode: "Enviar código",
    codeTitle: "Introduce el código",
    codeDesc: (email) => `Hemos enviado un código de 6 dígitos a ${email}.`,
    verifying: "Verificando…",
    useDifferentEmail: "Usar otro correo",
    invalidEmail: "Introduce un correo válido",
    codeSent: "Código enviado — revisa tu bandeja",
    signedIn: "Sesión iniciada",
    saveRequiresAccount: "Inicia sesión para guardar patrones",
    loadRequiresAccount: "Inicia sesión para ver tus patrones",
    migrated: (n) => `Se importaron ${n} patrón${n === 1 ? "" : "es"} de este navegador`,
  },
  export: {
    button: "Exportar",
    title: "Exportar patrón",
    description: "Genera un PDF imprimible o un PNG de alta resolución de tu gráfico.",
    name: "Nombre del proyecto",
    subtitle: "Subtítulo / notas (opcional)",
    subtitlePlaceholder: "Diseñador, notas de muestra, hilo usado…",
    rowColLabels: "Números de fila y columna",
    guidelines: "Incluir guías",
    segmentCounts: "Recuento de segmentos de color",
    enableInSidebar: "Actívalo primero en la barra lateral",
    gauge: "Muestra y dimensiones",
    legend: "Leyenda (colores y símbolos)",
    stitchCountsPage: "Página de recuento de puntos",
    exportPdf: "Descargar PDF",
    exportPng: "Descargar PNG",
    exportedPdf: "PDF exportado",
    exportLooseLoop: "PDF escrito para LooseLoop",
    looseLoopHint: "Instrucciones fila a fila que LooseLoop convierte en contadores.",
    looseLoopNoStitch: "Aún no disponible para patrones con casillas Sin punto.",
    exportedPng: "PNG exportado",
    exportFailed: "Error al exportar",
    defaultName: "Patrón sin título",
  },
  import: {
    button: "Importar de Stitch Fiddle",
    title: "Importar de Stitch Fiddle",
    description: "Suelta un PDF exportado por Stitch Fiddle — reconstruiremos la cuadrícula y la paleta aquí.",
    dropzone: "Suelta un PDF aquí o haz clic para buscar",
    dropzoneHint: "Exportación de gráfico de Stitch Fiddle, .pdf",
    notes: "Solo se importa la cuadrícula de colores. Los símbolos, guías y marcadores se ignoran. Mejor con gráficos que tengan números de filas y columnas.",
    tipsTitle: "Para mejores resultados en Stitch Fiddle",
    tipSize: "Elige el mayor tamaño disponible (p. ej. 12 páginas en lugar de 6 / 2 / 1) — más páginas dan colores más nítidos.",
    tipSymbols: "Desactiva los símbolos y marcadores — las superposiciones distorsionan los colores importados.",
    tipGrid: "Desactiva las líneas de la cuadrícula — confunden la detección de celdas.",
    tipNumbers: "Mantén activados los números de filas y columnas — los usamos para unir las páginas.",
    parsing: "Leyendo el gráfico…",
    parsingPage: (done, total) => `Leyendo página ${done} de ${total}…`,
    parseFailed: "No se pudo leer este PDF como un gráfico de Stitch Fiddle.",
    detected: (rows, cols) => `Detectado un gráfico de ${rows} × ${cols}`,
    paletteCount: (n) => `Se encontraron ${n} color${n === 1 ? "" : "es"} en la leyenda`,
    chooseDifferent: "Elegir otro archivo",
    openAsNew: "Guardar como nuevo",
    replaceCanvas: "Reemplazar el lienzo actual",
    importedAsNew: (name) => `Se importó «${name}» a tus patrones`,
    importedReplaced: "Gráfico importado al lienzo",
    defaultImportedName: "Importado de Stitch Fiddle",
  },
  workspace: {
    aria: "Espacio de trabajo",
    chart: "Gráfico",
    templates: "Plantillas",
    sweater: "Jersey",
    templatesHint: "Elige una plantilla para empezar con una forma lista.",
    grading: "Tallaje",
    advanced: "Avanzado",
    preview: "Vista previa",
    zoomIn: "Acercar",
    zoomOut: "Alejar",
    fitPreview: "Ajustar a la vista",
  },
  account: {
    freePlan: "Plan gratuito",
    premiumPlan: "Plan Premium",
    manageSubscription: "Gestionar suscripción",
    upgradeToPremium: "Pasar a Premium",
    deleteAccount: "Eliminar cuenta",
    deleteTitle: "¿Eliminar tu cuenta?",
    deleteDesc: "Esto elimina permanentemente tu cuenta, todos tus patrones guardados y cancela cualquier suscripción activa. Esta acción no se puede deshacer.",
    deleting: "Eliminando…",
  },
  upgrade: {
    title: "Pasar a Premium",
    defaultReason: "Desbloquea patrones guardados ilimitados y mucho más.",
    bullets: [
      "Patrones guardados ilimitados",
      "Todas las herramientas de edición y exportación",
      "Paga con tarjeta, Google Pay o Apple Pay",
      "Cancela cuando quieras",
    ],
    monthly: "Mensual",
    yearly: "Anual",
    perMonth: "al mes",
    perYear: "al año",
    save18: "Ahorra 18%",
    continueToPayment: "Continuar al pago",
  },
  advanced: {
    title: "Avanzado",
    subtitle: "Más controles para tu patrón.",
    exportOptions: "Opciones de exportación",
    legendLabel: "Leyenda de símbolos y colores",
    bwLabel: "Reemplazar colores con símbolos (impresión B/N)",
    bwHint: "Cada color recibe un símbolo único; las celdas se imprimen sin color de fondo.",
    colorNames: "Nombres de colores",
    colorNamesHint: "Se usan en la leyenda en lugar del valor hexadecimal. El texto gris es un nombre sugerido: escribe el tuyo para cambiarlo.",
    noColors: "Aún no se usan colores en el patrón.",
    colorNamePlaceholder: "Nombre (p. ej. crema)",
    symbolDescriptions: "Descripciones de símbolos",
    symbolDescHint: "Aparecen junto a cada símbolo en la leyenda.",
    noSymbols: "Aún no se usan símbolos en el patrón.",
    customLabel: "Personalizado",
    customSymbolName: "Símbolo personalizado",
    descPlaceholder: "Descripción (p. ej. punto del derecho por detrás)",
  },
  grading: {
    title: "Escalado",
    subtitle: "Un espacio no destructivo para variaciones de talla. Tu gráfico original en la pestaña principal no se modifica.",
    baseSize: "Talla base",
    stitchesWH: "Puntos (An × Al)",
    physicalWH: "Físico (An × Al)",
    gauge: "Muestra",
    per10cm: "por 10 cm",
    perInch: "por pulgada",
    stitchesLabel: "Puntos",
    rowsLabel: "Vueltas",
    measure: "Medir",
    ruler: "Regla",
    rulerHint: "Arrastra sobre el gráfico para medir puntos y vueltas",
    assignRegion: "Asignar región",
    selectOriginalHint: "Selecciona la talla Original abajo para asignar regiones.",
    defineAnchorHint: "Arrastra sobre el gráfico para definir un área de anclaje. Puedes usar la herramienta de anclaje varias veces para añadir varios.",
    defineRegionHint: (name) => `Arrastra sobre el gráfico para definir el área de ${name}.`,
    pickRegionHint: "Elige una herramienta de región, luego arrastra sobre el gráfico para definir su área:",
    regionsCount: (n) => `Regiones (${n})`,
    noRegions: "Aún no hay regiones.",
    anchorLabel: "Anclaje",
    repeatLabel: "Repetición",
    growthLabel: "Crecimiento",
    anchorHint: "Permanece fijo al escalar",
    repeatHint: "Se repite horizontalmente para ampliar el ancho",
    growthHint: "Se insertan vueltas para ampliar el alto",
    removeRegion: "Eliminar región",
    targetSizes: "Tallas objetivo",
    tapToApply: "Toca una talla para aplicarla al espacio de trabajo.",
    original: "Original",
    addSize: "Añadir talla",
    removeSize: "Eliminar talla",
    resultingChart: "Gráfico resultante",
    workspaceNow: (cols, rows) => `Espacio actual: ${cols} × ${rows}. Las regiones son decorativas por ahora; el redimensionador estira el gráfico uniformemente.`,
    exitGrading: "Salir del escalado",
  },
  mobile: {
    moreTools: "Más herramientas",
    advancedExport: "Avanzado (Opciones de exportación)",
    locked: "Bloqueado",
    readOnlyFreePlan: "Solo lectura en el plan gratuito",
    freePlanSavedBanner: "Plan gratuito: 3 patrones guardados. Pasa a Premium para guardados ilimitados.",
    upgradeReadOnly: "Este patrón es de solo lectura en el plan gratuito. Pasa a Premium para editarlo.",
    upgradeSaveLimit: "El plan gratuito permite 3 patrones guardados. Pasa a Premium para guardados ilimitados.",
  },
  contact: {
    title: "Contacto",
    metaDescription: "Ponte en contacto con Patterra. Dudas, sugerencias o soporte — estamos aquí para ayudarte.",
    nameLabel: "Nombre",
    namePlaceholder: "Tu nombre",
    emailLabel: "Correo electrónico",
    subjectLabel: "Asunto",
    subjectPlaceholder: "¿En qué podemos ayudarte?",
    messageLabel: "Mensaje",
    messagePlaceholder: "Cuéntanos qué necesitas…",
    send: "Enviar mensaje",
    sending: "Enviando…",
    successTitle: "Mensaje enviado",
    successBody: "Gracias por escribirnos. Te responderemos lo antes posible.",
    requiredError: "Este campo es obligatorio",
    invalidEmail: "Introduce una dirección de correo válida",
    rateLimitError: "Espera un minuto antes de enviar otro mensaje",
    sendError: "Algo salió mal. Inténtalo de nuevo más tarde.",
    navLabel: "Contacto",
    bannerTitle: "Ayuda a dar forma a Patterra",
    bannerBody: "Patterra es nuevo, y tus comentarios lo moldean directamente. Si algo no funciona o tienes una idea, me encantaría saberlo.",
    bannerCta: "Contactar",
    bannerDismiss: "Cerrar aviso de comentarios",
    fabLabel: "Abrir formulario de contacto",
  },
  unsubscribe: {
    title: "Darse de baja",
    metaDescription: "Cancela tu suscripción a los correos de Patterra.",
    checking: "Comprobando tu suscripción…",
    invalidToken: "Este enlace de baja no es válido o ha caducado.",
    alreadyUnsubscribed: "Ya estás dado de baja.",
    confirmTitle: "Darse de baja de los correos de Patterra",
    confirmBody: "No recibirás más correos de aplicación ni notificaciones nuestras.",
    confirmButton: "Darse de baja",
    cancelButton: "Cancelar",
    successTitle: "Estás dado de baja",
    successBody: "Ya no recibirás correos de Patterra. Puedes volver a suscribirte en cualquier momento contactándonos.",
    errorTitle: "Algo salió mal",
    errorBody: "No pudimos procesar tu solicitud. Inténtalo de nuevo o contacta con soporte.",
  },
};

const de: Dict = {
  app: { title: "Patterra", tagline: "Strickmuster-Arbeitsbereich" },
  topbar: {
    toggleThemeLight: "Zum hellen Modus wechseln",
    toggleThemeDark: "Zum dunklen Modus wechseln",
    undo: "Rückgängig (Strg+Z)",
    redo: "Wiederholen (Strg+Umschalt+Z)",
    paste: "Einfügen (Strg/Cmd+V)",
    cancelPaste: "Einfügen abbrechen (Esc)",
    patterns: "Muster",
    library: "Bibliothek",
    savePattern: "Muster speichern",
    saveAs: "Speichern unter…",
    language: "Sprache",
    units: "Einheiten",
    settings: "Einstellungen",
    pattern: "Muster",
    newPattern: "Neues Muster",
    openLibrary: "Bibliothek öffnen…",
    confirmNewTitle: "Neues Muster starten?",
    confirmNewBody: "Dein aktuelles Muster hat ungespeicherte Änderungen. Beim Starten eines neuen Musters gehen sie verloren.",
    confirmNewConfirm: "Neu starten",
    confirmNewCancel: "Abbrechen",
    confirmLoadTitle: "Dieses Muster öffnen?",
    confirmLoadBody: (name: string) => `Dein aktuelles Muster hat ungespeicherte Änderungen. Beim Öffnen von „${name}" gehen sie verloren.`,
    confirmLoadConfirm: "Muster öffnen",
  },
  tools: {
    title: "Werkzeuge",
    subtitle: "Wähle etwas aus, um zu beginnen",
    brush: "Pinsel",
    eraser: "Radierer",
    fill: "Füllen",
    select: "Auswählen",
    text: "Text",
    ruler: "Lineal",
    guidelineSolid: "Linie",
    guidelineDashed: "Gestrichelt",
    lines: "Linien",
    copy: "Kopieren",
    paste: "Einfügen",
    cancelPaste: "Abbrechen",
    colorOnlyHint: "nur im Farbmodus",
    selectHint: "Ziehen, um einen Bereich auszuwählen · Innen ziehen zum Verschieben · Griff ziehen zum Skalieren · Shift halten, um die Auswahl anzupassen",
    copyHint: "Bereich zuerst auswählen",
    pasteHint: "Zuerst etwas kopieren",
  },
  guidelines: {
    title: "Hilfslinien",
    subtitle: "Ziehe zwischen Gitterpunkten, um eine präzise Linie zu zeichnen.",
    color: "Linienfarbe",
    style: "Linienstil",
    solid: "Durchgezogen",
    dashed: "Gestrichelt",
    deleteSelected: "Löschen",
    clearAll: "Alle löschen",
    hint: "Klicke eine Linie an, um sie auszuwählen. Drücke Entf zum Löschen. Rastet auf H/V und 45° ein.",
  },
  canvas: {
    title: "Leinwand-Setup",
    subtitle: "Lege Maße und Maschenprobe deines Musters fest",
    rows: "Reihen",
    columns: "Spalten",
    count: "Anzahl",
    stitchGauge: "Maschenprobe",
    rowGauge: "Reihenprobe",
    per10cm: "pro 10cm",
    perInch: "pro Zoll",
    stitchShape: "Maschenform",
    width: "Breite",
    height: "Höhe",
    fabricSize: "Stoffgröße",
    proportionPreview: "Vorschau der Maschenproportion",
    stitchesAbbr: "M",
  },
  background: {
    title: "Hintergrund",
    pickColor: "Hintergrundfarbe wählen",
    canvasBgAria: "Hintergrundfarbe der Leinwand",
    hint: "Leere Zellen verwenden diese Farbe",
  },
  palette: {
    colors: "Farben",
    symbols: "Symbole",
    edit: "Bearbeiten",
    done: "Fertig",
    add: "Hinzufügen",
    addColorTitle: () => "Farbe hinzufügen",
    maxColorsTitle: (max) => `Max. ${max} Farben`,
    countOf: (n, max) => `${n} / ${max} Farben`,
    reset: "Zurücksetzen",
    resetTitle: "Auf Standardpalette zurücksetzen",
    pickColor: "Farbe wählen",
    pickNewColor: "Neue Farbe wählen",
    selectYarn: (c) => `Garnfarbe ${c} auswählen`,
    noStitch: "Keine Masche",
    editColor: (c) => `Farbe ${c} bearbeiten`,
    editHint: "Doppelklicke auf eine Farbe, um sie zu ändern",
    saveColor: "Speichern",
    removeColor: (c) => `Farbe ${c} entfernen`,
  },
  symbols: {
    customLabel: "eigenes",
    customTileTitle: "Eigenes Textsymbol (bis zu 3 Zeichen)",
    customTextLabel: (max) => `Eigener Text (max. ${max})`,
    customPlaceholder: "z. B. M1",
    editHint:
      "Klicke auf eine Zelle mit eigenem Symbol, um den Text zu bearbeiten.",
    footer:
      'Symbole liegen über den Hintergrundfarben. Wähle "leer", um Symbole zu löschen, ohne die Zellfarbe zu ändern.',
    empty: "leer",
    addTitle: "Symbole aus der Bibliothek auswählen",
    addLabel: "Auswählen",
    removeTitle: (name) => `${name} aus Palette entfernen`,
    libraryTitle: "Symbolbibliothek",
    librarySubtitle: "Klicke, um Symbole in deiner Palette ein- oder auszuschalten.",
    alreadyAdded: "Bereits in der Palette",
    libraryGroups: {
      basic: "Grundlagen",
      decreases: "Abnahmen",
      increases: "Zunahmen",
      cables: "Zöpfe (mehrere Maschen)",
      texture: "Textur",
    },
  },
  segments: {
    title: "Maschenzählung",
    perRow: "pro Reihe",
    description: "Zählt automatisch zusammenhängende Farbsegmente neben jeder Reihe.",
    off: "Aus",
    single: "Einzeln",
    alt: "Wechselnd",
    switchSides: "Seite wechseln",
    onSideHint: (side) => `Auf ${side} — Seite wechseln`,
    altSideHint: (side) => `Unterste Reihe auf ${side} — Startseite wechseln`,
    switchHint: "Seite wechseln",
    sideRight: "rechts",
    sideLeft: "links",
    stitchesTitle: (n) => `${n} Maschen`,
  },
  patterns: {
    saveTitle: "Muster speichern",
    loadTitle: "Deine Muster",
    saveDesc: "Muster werden in deinem Konto gespeichert.",
    loadDesc: "Lade oder entferne Muster aus deinem Konto.",
    nameLabel: "Mustername",
    namePlaceholder: "Mein gemütliches Muster",
    savedHeader: (n) => `Gespeicherte Muster (${n})`,
    empty: "Noch keine Muster gespeichert.",
    current: "aktuell",
    load: "Laden",
    delete: (name) => `${name} löschen`,
    deleteConfirmTitle: "Muster löschen?",
    deleteConfirmDesc: (name) => `„${name}“ wird endgültig gelöscht. Dies kann nicht rückgängig gemacht werden.`,
    deleteConfirmAction: "Löschen",
    cancel: "Abbrechen",
    save: "Speichern",
    update: "Aktualisieren",
    saveAsNew: "Als neu speichern",
    untitled: "Unbenanntes Muster",
  },
  toasts: {
    nothingToApply: "Nichts anzuwenden — Text ist leer oder außerhalb der Leinwand",
    textApplied: "Text angewendet",
    saved: (name) => `"${name}" gespeichert`,
    loaded: (name) => `"${name}" geladen`,
  },
  text: {
    typePlaceholder: "Text eingeben…",
    cancel: "Abbrechen",
    apply: "Anwenden",
    rotate: "Drehen",
  },
  auth: {
    signIn: "Anmelden",
    signOut: "Abmelden",
    account: "Konto",
    signInTitle: "Bei Patterra anmelden",
    signInDesc: "Gib deine E-Mail an und wir senden dir einen 6-stelligen Code.",
    emailLabel: "E-Mail",
    sendCode: "Code senden",
    codeTitle: "Code eingeben",
    codeDesc: (email) => `Wir haben einen 6-stelligen Code an ${email} gesendet.`,
    verifying: "Wird überprüft…",
    useDifferentEmail: "Andere E-Mail verwenden",
    invalidEmail: "Bitte gib eine gültige E-Mail ein",
    codeSent: "Code gesendet — prüfe dein Postfach",
    signedIn: "Angemeldet",
    saveRequiresAccount: "Melde dich an, um Muster zu speichern",
    loadRequiresAccount: "Melde dich an, um deine Muster zu sehen",
    migrated: (n) => `${n} Muster aus diesem Browser importiert`,
  },
  export: {
    button: "Exportieren",
    title: "Muster exportieren",
    description: "Erzeuge ein druckfertiges PDF oder ein hochauflösendes PNG deines Charts.",
    name: "Projektname",
    subtitle: "Untertitel / Notizen (optional)",
    subtitlePlaceholder: "Designerin, Maschenprobe, verwendetes Garn…",
    rowColLabels: "Reihen- & Spaltennummern",
    guidelines: "Hilfslinien einbeziehen",
    segmentCounts: "Farbsegment-Zählung",
    enableInSidebar: "Aktiviere es zuerst in der Seitenleiste",
    gauge: "Maschenprobe & Maße",
    legend: "Legende (Farben & Symbole)",
    stitchCountsPage: "Maschenzahl-Seite",
    exportPdf: "PDF herunterladen",
    exportPng: "PNG herunterladen",
    exportedPdf: "PDF exportiert",
    exportLooseLoop: "Text-PDF für LooseLoop",
    looseLoopHint: "Reihe-für-Reihe-Anleitung, die LooseLoop in Reihenzähler umwandelt.",
    looseLoopNoStitch: "Noch nicht verfügbar für Muster mit „Keine Masche“-Feldern.",
    exportedPng: "PNG exportiert",
    exportFailed: "Export fehlgeschlagen",
    defaultName: "Unbenanntes Muster",
  },
  import: {
    button: "Aus Stitch Fiddle importieren",
    title: "Aus Stitch Fiddle importieren",
    description: "Lege ein Stitch-Fiddle-PDF hier ab — wir rekonstruieren das Raster und die Palette.",
    dropzone: "PDF hier ablegen oder klicken zum Auswählen",
    dropzoneHint: "Stitch-Fiddle-Chart-Export, .pdf",
    notes: "Es wird nur das farbige Raster importiert. Symbole, Hilfslinien und Pfeilmarkierungen werden ignoriert. Am besten mit Charts, bei denen Reihen- und Spaltennummern aktiviert sind.",
    tipsTitle: "Für beste Ergebnisse in Stitch Fiddle",
    tipSize: "Wähle die größte verfügbare Größe (z. B. 12 Seiten statt 6 / 2 / 1) — mehr Seiten ergeben schärfere Farben.",
    tipSymbols: "Symbole und Stichmarkierungen deaktivieren — Überlagerungen verfälschen die importierten Farben.",
    tipGrid: "Rasterlinien deaktivieren — zusätzliche Linien stören die Zellerkennung.",
    tipNumbers: "Reihen- und Spaltennummern aktiviert lassen — wir verwenden sie, um die Seiten zusammenzufügen.",
    parsing: "Chart wird gelesen…",
    parsingPage: (done, total) => `Seite ${done} von ${total} wird gelesen…`,
    parseFailed: "Dieses PDF konnte nicht als Stitch-Fiddle-Chart gelesen werden.",
    detected: (rows, cols) => `Chart mit ${rows} × ${cols} erkannt`,
    paletteCount: (n) => `${n} Farbe${n === 1 ? "" : "n"} in der Legende gefunden`,
    chooseDifferent: "Andere Datei wählen",
    openAsNew: "Als neu speichern",
    replaceCanvas: "Aktuelle Leinwand ersetzen",
    importedAsNew: (name) => `„${name}" zu deinen Mustern importiert`,
    importedReplaced: "Chart in die Leinwand importiert",
    defaultImportedName: "Aus Stitch Fiddle importiert",
  },
  workspace: {
    aria: "Arbeitsbereich",
    chart: "Chart",
    templates: "Vorlagen",
    sweater: "Pullover",
    templatesHint: "Wähle eine Vorlage, um mit einer fertigen Form zu starten.",
    grading: "Größen",
    advanced: "Erweitert",
    preview: "Vorschau",
    zoomIn: "Vergrößern",
    zoomOut: "Verkleinern",
    fitPreview: "Ansicht anpassen",
  },
  account: {
    freePlan: "Kostenloses Konto",
    premiumPlan: "Premium-Konto",
    manageSubscription: "Abo verwalten",
    upgradeToPremium: "Auf Premium upgraden",
    deleteAccount: "Konto löschen",
    deleteTitle: "Konto löschen?",
    deleteDesc: "Dies löscht dein Konto, alle gespeicherten Muster und kündigt jedes aktive Abo dauerhaft. Diese Aktion kann nicht rückgängig gemacht werden.",
    deleting: "Wird gelöscht…",
  },
  upgrade: {
    title: "Auf Premium upgraden",
    defaultReason: "Schalte unbegrenzt viele gespeicherte Muster und mehr frei.",
    bullets: [
      "Unbegrenzt viele gespeicherte Muster",
      "Alle Bearbeitungs- und Exportfunktionen",
      "Zahlung mit Karte, Google Pay oder Apple Pay",
      "Jederzeit kündbar",
    ],
    monthly: "Monatlich",
    yearly: "Jährlich",
    perMonth: "pro Monat",
    perYear: "pro Jahr",
    save18: "Spare 18 %",
    continueToPayment: "Weiter zur Zahlung",
  },
  advanced: {
    title: "Erweitert",
    subtitle: "Mehr Einstellungen für dein Muster.",
    exportOptions: "Export-Optionen",
    legendLabel: "Legende für Symbole & Farben",
    bwLabel: "Farben durch Symbole ersetzen (S/W-Druck)",
    bwHint: "Jede Farbe erhält ein eigenes Symbol; Zellen werden ohne Farbfüllung gedruckt.",
    colorNames: "Farbnamen",
    colorNamesHint: "Werden in der Legende statt des Hex-Werts verwendet. Der graue Text ist ein Namensvorschlag — eigenen Namen eingeben, um ihn zu ersetzen.",
    noColors: "Im Muster werden noch keine Farben verwendet.",
    colorNamePlaceholder: "Name (z. B. creme)",
    symbolDescriptions: "Symbol-Beschreibungen",
    symbolDescHint: "Erscheinen neben jedem Symbol in der Legende.",
    noSymbols: "Im Muster werden noch keine Symbole verwendet.",
    customLabel: "Eigene",
    customSymbolName: "Eigenes Symbol",
    descPlaceholder: "Beschreibung (z. B. rechts verschränkt)",
  },
  grading: {
    title: "Gradierung",
    subtitle: "Ein nicht-destruktiver Arbeitsbereich für Größenvarianten. Dein Original-Chart im Haupttab bleibt unverändert.",
    baseSize: "Basisgröße",
    stitchesWH: "Maschen (B × H)",
    physicalWH: "Maße (B × H)",
    gauge: "Maschenprobe",
    per10cm: "pro 10 cm",
    perInch: "pro Zoll",
    stitchesLabel: "Maschen",
    rowsLabel: "Reihen",
    measure: "Messen",
    ruler: "Lineal",
    rulerHint: "Im Chart ziehen, um Maschen und Reihen zu messen",
    assignRegion: "Bereich zuweisen",
    selectOriginalHint: "Wähle unten die Original-Größe, um Bereiche zuzuweisen.",
    defineAnchorHint: "Im Chart ziehen, um einen Anker-Bereich zu definieren. Das Anker-Werkzeug kann mehrfach verwendet werden.",
    defineRegionHint: (name) => `Im Chart ziehen, um den ${name}-Bereich zu definieren.`,
    pickRegionHint: "Wähle ein Bereichs-Werkzeug und ziehe dann im Chart, um den Bereich zu definieren:",
    regionsCount: (n) => `Bereiche (${n})`,
    noRegions: "Noch keine Bereiche.",
    anchorLabel: "Anker",
    repeatLabel: "Wiederholung",
    growthLabel: "Wachstum",
    anchorHint: "Bleibt beim Gradieren fixiert",
    repeatHint: "Wird horizontal gekachelt, um die Breite zu vergrößern",
    growthHint: "Reihen werden eingefügt, um die Höhe zu vergrößern",
    removeRegion: "Bereich entfernen",
    targetSizes: "Zielgrößen",
    tapToApply: "Tippe auf eine Größe, um sie anzuwenden.",
    original: "Original",
    addSize: "Größe hinzufügen",
    removeSize: "Größe entfernen",
    resultingChart: "Resultierendes Chart",
    workspaceNow: (cols, rows) => `Arbeitsbereich aktuell: ${cols} × ${rows}. Bereiche sind aktuell dekorativ; die Größenanpassung streckt das Chart gleichmäßig.`,
    exitGrading: "Gradierung verlassen",
  },
  mobile: {
    moreTools: "Weitere Werkzeuge",
    advancedExport: "Erweitert (Export-Optionen)",
    locked: "Gesperrt",
    readOnlyFreePlan: "Im kostenlosen Plan nur lesbar",
    freePlanSavedBanner: "Kostenloser Plan: 3 gespeicherte Muster. Upgrade auf Premium für unbegrenzte Speicherplätze.",
    upgradeReadOnly: "Dieses Muster ist im kostenlosen Plan nur lesbar. Upgrade auf Premium, um es zu bearbeiten.",
    upgradeSaveLimit: "Der kostenlose Plan erlaubt 3 gespeicherte Muster. Upgrade auf Premium für unbegrenzte Speicherplätze.",
  },
  contact: {
    title: "Kontakt",
    metaDescription: "Nimm Kontakt mit Patterra auf. Fragen, Feedback oder Support — wir helfen dir gerne.",
    nameLabel: "Name",
    namePlaceholder: "Dein Name",
    emailLabel: "E-Mail",
    subjectLabel: "Betreff",
    subjectPlaceholder: "Wobei können wir helfen?",
    messageLabel: "Nachricht",
    messagePlaceholder: "Erzähl uns, was dir auf dem Herzen liegt…",
    send: "Nachricht senden",
    sending: "Wird gesendet…",
    successTitle: "Nachricht gesendet",
    successBody: "Danke für deine Nachricht. Wir melden uns so schnell wie möglich bei dir.",
    requiredError: "Dieses Feld ist erforderlich",
    invalidEmail: "Bitte gib eine gültige E-Mail-Adresse ein",
    rateLimitError: "Bitte warte eine Minute, bevor du eine weitere Nachricht sendest",
    sendError: "Etwas ist schiefgelaufen. Bitte versuche es später noch einmal.",
    navLabel: "Kontakt",
    bannerTitle: "Hilf mit, Patterra zu gestalten",
    bannerBody: "Patterra ist neu, und dein Feedback prägt es direkt. Wenn etwas nicht funktioniert oder du eine Idee hast, freue ich mich über deine Nachricht.",
    bannerCta: "Kontakt",
    bannerDismiss: "Feedback-Banner schließen",
    fabLabel: "Kontaktformular öffnen",
  },
  unsubscribe: {
    title: "Abmelden",
    metaDescription: "Melde dich von Patterra-E-Mails ab.",
    checking: "Abonnement wird geprüft…",
    invalidToken: "Dieser Abmeldelink ist ungültig oder abgelaufen.",
    alreadyUnsubscribed: "Du bist bereits abgemeldet.",
    confirmTitle: "Von Patterra-E-Mails abmelden",
    confirmBody: "Du erhältst keine App- oder Benachrichtigungs-E-Mails mehr von uns.",
    confirmButton: "Abmelden",
    cancelButton: "Abbrechen",
    successTitle: "Du bist abgemeldet",
    successBody: "Du wirst keine E-Mails mehr von Patterra erhalten. Du kannst dich jederzeit wieder anmelden, indem du uns kontaktierst.",
    errorTitle: "Etwas ist schiefgelaufen",
    errorBody: "Wir konnten deine Anfrage nicht bearbeiten. Bitte versuche es erneut oder kontaktiere den Support.",
  },
};

const pl: Dict = {
  app: { title: "Patterra", tagline: "Przestrzeń wzorów dziewiarskich" },
  topbar: {
    toggleThemeLight: "Przełącz na tryb jasny",
    toggleThemeDark: "Przełącz na tryb ciemny",
    undo: "Cofnij (Ctrl+Z)",
    redo: "Ponów (Ctrl+Shift+Z)",
    paste: "Wklej (Ctrl/Cmd+V)",
    cancelPaste: "Anuluj wklejanie (Esc)",
    patterns: "Wzory",
    library: "Biblioteka",
    savePattern: "Zapisz wzór",
    saveAs: "Zapisz jako…",
    language: "Język",
    units: "Jednostki",
    settings: "Ustawienia",
    pattern: "Wzór",
    newPattern: "Nowy wzór",
    openLibrary: "Otwórz bibliotekę…",
    confirmNewTitle: "Rozpocząć nowy wzór?",
    confirmNewBody: "Bieżący wzór ma niezapisane zmiany. Rozpoczęcie nowego wzoru je odrzuci.",
    confirmNewConfirm: "Rozpocznij nowy",
    confirmNewCancel: "Anuluj",
    confirmLoadTitle: "Otworzyć ten wzór?",
    confirmLoadBody: (name: string) => `Bieżący wzór ma niezapisane zmiany. Otwarcie „${name}" je odrzuci.`,
    confirmLoadConfirm: "Otwórz wzór",
  },
  tools: {
    title: "Narzędzia",
    subtitle: "Wybierz coś, by zacząć",
    brush: "Pędzel",
    eraser: "Gumka",
    fill: "Wypełnij",
    select: "Zaznacz",
    text: "Tekst",
    ruler: "Linijka",
    guidelineSolid: "Linia",
    guidelineDashed: "Przerywana",
    lines: "Linie",
    copy: "Kopiuj",
    paste: "Wklej",
    cancelPaste: "Anuluj",
    colorOnlyHint: "tylko w trybie koloru",
    selectHint: "Przeciągnij, aby zaznaczyć obszar · Przeciągnij w środku, aby przesunąć · Przeciągnij uchwyt, aby zmienić rozmiar · Przytrzymaj Shift, aby dopasować zaznaczenie",
    copyHint: "Najpierw zaznacz obszar",
    pasteHint: "Najpierw coś skopiuj",
  },
  guidelines: {
    title: "Linie pomocnicze",
    subtitle: "Przeciągnij między punktami siatki, aby narysować precyzyjną linię.",
    color: "Kolor linii",
    style: "Styl linii",
    solid: "Ciągła",
    dashed: "Przerywana",
    deleteSelected: "Usuń",
    clearAll: "Wyczyść",
    hint: "Kliknij linię, aby ją zaznaczyć. Wciśnij Delete, aby usunąć. Linie zatrzaskują się na H/V i 45°.",
  },
  canvas: {
    title: "Ustawienia płótna",
    subtitle: "Określ wymiary i próbkę swojego wzoru",
    rows: "Rzędy",
    columns: "Kolumny",
    count: "ilość",
    stitchGauge: "Próbka oczek",
    rowGauge: "Próbka rzędów",
    per10cm: "na 10 cm",
    perInch: "na cal",
    stitchShape: "Kształt oczka",
    width: "Szerokość",
    height: "Wysokość",
    fabricSize: "Wymiary tkaniny",
    proportionPreview: "Podgląd proporcji oczka",
    stitchesAbbr: "oczek",
  },
  background: {
    title: "Tło",
    pickColor: "Wybierz kolor tła",
    canvasBgAria: "Kolor tła płótna",
    hint: "Puste komórki używają tego koloru",
  },
  palette: {
    colors: "Kolory",
    symbols: "Symbole",
    edit: "Edytuj",
    done: "Gotowe",
    add: "Dodaj",
    addColorTitle: () => "Dodaj kolor",
    maxColorsTitle: (max) => `Maks. ${max} kolorów`,
    countOf: (n, max) => `${n} / ${max} kolorów`,
    reset: "Resetuj",
    resetTitle: "Przywróć domyślną paletę",
    pickColor: "Wybierz kolor",
    pickNewColor: "Wybierz nowy kolor",
    selectYarn: (c) => `Wybierz kolor włóczki ${c}`,
    noStitch: "Brak oczka",
    editColor: (c) => `Edytuj kolor ${c}`,
    editHint: "Kliknij dwukrotnie kolor, aby go zmienić",
    saveColor: "Zapisz",
    removeColor: (c) => `Usuń kolor ${c}`,
  },
  symbols: {
    customLabel: "własny",
    customTileTitle: "Własny symbol tekstowy (do 3 znaków)",
    customTextLabel: (max) => `Własny tekst (maks. ${max})`,
    customPlaceholder: "np. M1",
    editHint: "Kliknij komórkę z własnym symbolem, aby edytować tekst.",
    footer:
      'Symbole znajdują się nad kolorami tła. Wybierz "puste", aby usunąć symbole bez zmiany koloru komórki.',
    empty: "puste",
    addTitle: "Wybierz symbole z biblioteki",
    addLabel: "Wybierz",
    removeTitle: (name) => `Usuń ${name} z palety`,
    libraryTitle: "Biblioteka symboli",
    librarySubtitle: "Kliknij, aby włączyć lub wyłączyć symbol w palecie.",
    alreadyAdded: "Już w palecie",
    libraryGroups: {
      basic: "Podstawowe",
      decreases: "Ujęcia",
      increases: "Naddatki",
      cables: "Warkocze (wielo-oczkowe)",
      texture: "Faktura",
    },
  },
  segments: {
    title: "Liczenie oczek",
    perRow: "na rząd",
    description: "Automatycznie liczy ciągłe segmenty kolorów obok każdego rzędu.",
    off: "Wył.",
    single: "Jedna strona",
    alt: "Na zmianę",
    switchSides: "Zmień stronę",
    onSideHint: (side) => `Po ${side} — zmień stronę`,
    altSideHint: (side) => `Dolny rząd po ${side} — zmień stronę startową`,
    switchHint: "Zmień stronę",
    sideRight: "prawej",
    sideLeft: "lewej",
    stitchesTitle: (n) => `${n} oczek`,
  },
  patterns: {
    saveTitle: "Zapisz wzór",
    loadTitle: "Twoje wzory",
    saveDesc: "Wzory są zapisywane na Twoim koncie.",
    loadDesc: "Wczytaj lub usuń wzory zapisane na Twoim koncie.",
    nameLabel: "Nazwa wzoru",
    namePlaceholder: "Mój przytulny wzór",
    savedHeader: (n) => `Zapisane wzory (${n})`,
    empty: "Brak zapisanych wzorów.",
    current: "bieżący",
    load: "Wczytaj",
    delete: (name) => `Usuń ${name}`,
    deleteConfirmTitle: "Usunąć wzór?",
    deleteConfirmDesc: (name) => `„${name}” zostanie trwale usunięty. Tej operacji nie można cofnąć.`,
    deleteConfirmAction: "Usuń",
    cancel: "Anuluj",
    save: "Zapisz",
    update: "Aktualizuj",
    saveAsNew: "Zapisz jako nowy",
    untitled: "Wzór bez nazwy",
  },
  toasts: {
    nothingToApply: "Nic do zastosowania — tekst jest pusty lub poza płótnem",
    textApplied: "Tekst zastosowany",
    saved: (name) => `Zapisano „${name}”`,
    loaded: (name) => `Wczytano „${name}”`,
  },
  text: {
    typePlaceholder: "Wpisz tekst…",
    cancel: "Anuluj",
    apply: "Zastosuj",
    rotate: "Obróć",
  },
  auth: {
    signIn: "Zaloguj się",
    signOut: "Wyloguj się",
    account: "Konto",
    signInTitle: "Zaloguj się do Patterra",
    signInDesc: "Podaj e-mail, a wyślemy Ci 6-cyfrowy kod logowania.",
    emailLabel: "E-mail",
    sendCode: "Wyślij kod",
    codeTitle: "Wprowadź kod",
    codeDesc: (email) => `Wysłaliśmy 6-cyfrowy kod na adres ${email}.`,
    verifying: "Weryfikacja…",
    useDifferentEmail: "Użyj innego e-maila",
    invalidEmail: "Podaj prawidłowy adres e-mail",
    codeSent: "Kod wysłany — sprawdź skrzynkę",
    signedIn: "Zalogowano",
    saveRequiresAccount: "Zaloguj się, aby zapisać wzór",
    loadRequiresAccount: "Zaloguj się, aby zobaczyć swoje wzory",
    migrated: (n) => `Zaimportowano wzory z tej przeglądarki: ${n}`,
  },
  export: {
    button: "Eksportuj",
    title: "Eksportuj wzór",
    description: "Wygeneruj gotowy do druku PDF lub PNG w wysokiej rozdzielczości.",
    name: "Nazwa projektu",
    subtitle: "Podtytuł / notatki (opcjonalnie)",
    subtitlePlaceholder: "Projektantka, próbka, użyta włóczka…",
    rowColLabels: "Numery rzędów i kolumn",
    guidelines: "Dołącz linie pomocnicze",
    segmentCounts: "Liczba segmentów kolorów",
    enableInSidebar: "Najpierw włącz w panelu bocznym",
    gauge: "Próbka i wymiary",
    legend: "Legenda (kolory i symbole)",
    stitchCountsPage: "Strona ze zliczeniami oczek",
    exportPdf: "Pobierz PDF",
    exportPng: "Pobierz PNG",
    exportedPdf: "PDF wyeksportowany",
    exportLooseLoop: "PDF z opisem dla LooseLoop",
    looseLoopHint: "Opis rząd po rzędzie, który LooseLoop zamieni na liczniki rzędów.",
    looseLoopNoStitch: "Jeszcze niedostępne dla wzorów z polami „Brak oczka”.",
    exportedPng: "PNG wyeksportowany",
    exportFailed: "Eksport nie powiódł się",
    defaultName: "Wzór bez nazwy",
  },
  import: {
    button: "Importuj ze Stitch Fiddle",
    title: "Importuj ze Stitch Fiddle",
    description: "Upuść tu plik PDF wyeksportowany ze Stitch Fiddle — odtworzymy siatkę i paletę.",
    dropzone: "Upuść PDF tutaj lub kliknij, aby wybrać",
    dropzoneHint: "Eksport wzoru ze Stitch Fiddle, .pdf",
    notes: "Importowana jest tylko kolorowa siatka. Symbole, linie pomocnicze i strzałki są pomijane. Najlepsze wyniki dla wzorów z włączonymi numerami rzędów i kolumn.",
    tipsTitle: "Dla najlepszych efektów w Stitch Fiddle",
    tipSize: "Wybierz największy dostępny rozmiar (np. 12 stron zamiast 6 / 2 / 1) — więcej stron daje wyraźniejsze kolory.",
    tipSymbols: "Wyłącz symbole i znaczniki oczek — nakładki zniekształcają importowane kolory.",
    tipGrid: "Wyłącz linie siatki — dodatkowe linie utrudniają wykrywanie komórek.",
    tipNumbers: "Pozostaw włączone numery rzędów i kolumn — używamy ich do łączenia stron w całość.",
    parsing: "Wczytywanie wzoru…",
    parsingPage: (done, total) => `Wczytywanie strony ${done} z ${total}…`,
    parseFailed: "Nie udało się odczytać tego PDF jako wzoru ze Stitch Fiddle.",
    detected: (rows, cols) => `Wykryto wzór ${rows} × ${cols}`,
    paletteCount: (n) => `Znaleziono ${n} ${n === 1 ? "kolor" : "kolorów"} w legendzie`,
    chooseDifferent: "Wybierz inny plik",
    openAsNew: "Zapisz jako nowy",
    replaceCanvas: "Zastąp bieżące płótno",
    importedAsNew: (name) => `Zaimportowano „${name}" do twoich wzorów`,
    importedReplaced: "Wzór zaimportowany do płótna",
    defaultImportedName: "Zaimportowano ze Stitch Fiddle",
  },
  workspace: {
    aria: "Obszar roboczy",
    chart: "Wzór",
    templates: "Szablony",
    sweater: "Sweter",
    templatesHint: "Wybierz szablon, aby zacząć od gotowego kształtu.",
    grading: "Rozmiarowanie",
    advanced: "Zaawansowane",
    preview: "Podgląd",
    zoomIn: "Powiększ",
    zoomOut: "Pomniejsz",
    fitPreview: "Dopasuj do widoku",
  },
  account: {
    freePlan: "Plan darmowy",
    premiumPlan: "Plan Premium",
    manageSubscription: "Zarządzaj subskrypcją",
    upgradeToPremium: "Przejdź na Premium",
    deleteAccount: "Usuń konto",
    deleteTitle: "Usunąć Twoje konto?",
    deleteDesc: "Spowoduje to trwałe usunięcie Twojego konta, wszystkich zapisanych wzorów oraz anulowanie aktywnych subskrypcji. Tej operacji nie można cofnąć.",
    deleting: "Usuwanie…",
  },
  upgrade: {
    title: "Przejdź na Premium",
    defaultReason: "Odblokuj nieograniczoną liczbę zapisanych wzorów i więcej.",
    bullets: [
      "Nieograniczona liczba zapisanych wzorów",
      "Wszystkie narzędzia edycji i eksportu",
      "Płatność kartą, Google Pay lub Apple Pay",
      "Anuluj w dowolnym momencie",
    ],
    monthly: "Miesięcznie",
    yearly: "Rocznie",
    perMonth: "miesięcznie",
    perYear: "rocznie",
    save18: "Oszczędź 18%",
    continueToPayment: "Przejdź do płatności",
  },
  advanced: {
    title: "Zaawansowane",
    subtitle: "Więcej ustawień dla Twojego wzoru.",
    exportOptions: "Opcje eksportu",
    legendLabel: "Legenda symboli i kolorów",
    bwLabel: "Zastąp kolory symbolami (druk czarno-biały)",
    bwHint: "Każdy kolor otrzymuje unikalny symbol; komórki są drukowane bez wypełnienia kolorem.",
    colorNames: "Nazwy kolorów",
    colorNamesHint: "Używane w legendzie zamiast wartości hex. Szary tekst to proponowana nazwa — wpisz własną, aby ją zastąpić.",
    noColors: "We wzorze nie użyto jeszcze żadnych kolorów.",
    colorNamePlaceholder: "Nazwa (np. kremowy)",
    symbolDescriptions: "Opisy symboli",
    symbolDescHint: "Pojawiają się obok każdego symbolu w legendzie.",
    noSymbols: "We wzorze nie użyto jeszcze żadnych symboli.",
    customLabel: "Własny",
    customSymbolName: "Własny symbol",
    descPlaceholder: "Opis (np. oczko prawe przez tylną nitkę)",
  },
  grading: {
    title: "Gradacja",
    subtitle: "Nieinwazyjny obszar do tworzenia wariantów rozmiarowych. Twój oryginalny wzór w głównej zakładce pozostaje nietknięty.",
    baseSize: "Rozmiar bazowy",
    stitchesWH: "Oczka (Szer × Wys)",
    physicalWH: "Wymiary (Szer × Wys)",
    gauge: "Próbka",
    per10cm: "na 10 cm",
    perInch: "na cal",
    stitchesLabel: "Oczka",
    rowsLabel: "Rzędy",
    measure: "Pomiar",
    ruler: "Linijka",
    rulerHint: "Przeciągnij na wzorze, aby zmierzyć oczka i rzędy",
    assignRegion: "Przypisz obszar",
    selectOriginalHint: "Wybierz poniżej rozmiar Oryginalny, aby przypisywać obszary.",
    defineAnchorHint: "Przeciągnij na wzorze, aby zdefiniować obszar zakotwiczenia. Narzędzia zakotwiczenia można użyć wielokrotnie, aby dodać kilka kotwic.",
    defineRegionHint: (name) => `Przeciągnij na wzorze, aby zdefiniować obszar „${name}".`,
    pickRegionHint: "Wybierz narzędzie obszaru, a następnie przeciągnij na wzorze, aby określić jego zasięg:",
    regionsCount: (n) => `Obszary (${n})`,
    noRegions: "Brak obszarów.",
    anchorLabel: "Zakotwiczenie",
    repeatLabel: "Powtórzenie",
    growthLabel: "Wzrost",
    anchorHint: "Pozostaje nieruchome podczas gradacji",
    repeatHint: "Powtarza się poziomo, aby zwiększyć szerokość",
    growthHint: "Wstawia rzędy, aby zwiększyć wysokość",
    removeRegion: "Usuń obszar",
    targetSizes: "Rozmiary docelowe",
    tapToApply: "Dotknij rozmiar, aby zastosować go w obszarze roboczym.",
    original: "Oryginał",
    addSize: "Dodaj rozmiar",
    removeSize: "Usuń rozmiar",
    resultingChart: "Wzór wynikowy",
    workspaceNow: (cols, rows) => `Obszar roboczy: ${cols} × ${rows}. Obszary są na razie wyłącznie poglądowe; zmiana rozmiaru rozciąga wzór równomiernie.`,
    exitGrading: "Wyjdź z gradacji",
  },
  mobile: {
    moreTools: "Więcej narzędzi",
    advancedExport: "Zaawansowane (Opcje eksportu)",
    locked: "Zablokowany",
    readOnlyFreePlan: "Tylko do odczytu w planie darmowym",
    freePlanSavedBanner: "Plan darmowy: 3 zapisane wzory. Przejdź na Premium, aby zapisywać bez limitu.",
    upgradeReadOnly: "Ten wzór jest tylko do odczytu w planie darmowym. Przejdź na Premium, aby go edytować.",
    upgradeSaveLimit: "Plan darmowy pozwala zapisać 3 wzory. Przejdź na Premium, aby zapisywać bez limitu.",
  },
  contact: {
    title: "Kontakt",
    metaDescription: "Skontaktuj się z Patterra. Pytania, opinie lub wsparcie — jesteśmy do usług.",
    nameLabel: "Imię",
    namePlaceholder: "Twoje imię",
    emailLabel: "E-mail",
    subjectLabel: "Temat",
    subjectPlaceholder: "W czym możemy pomóc?",
    messageLabel: "Wiadomość",
    messagePlaceholder: "Napisz, co Cię interesuje…",
    send: "Wyślij wiadomość",
    sending: "Wysyłanie…",
    successTitle: "Wiadomość wysłana",
    successBody: "Dziękujemy za kontakt. Odpowiemy najszybciej jak to możliwe.",
    requiredError: "To pole jest wymagane",
    invalidEmail: "Podaj prawidłowy adres e-mail",
    rateLimitError: "Poczekaj minutę przed wysłaniem kolejnej wiadomości",
    sendError: "Coś poszło nie tak. Spróbuj ponownie później.",
    navLabel: "Kontakt",
    bannerTitle: "Pomóż kształtować Patterra",
    bannerBody: "Patterra jest nowa, a Twoja opinia bezpośrednio ją tworzy. Jeśli coś nie działa lub masz pomysł, chętnie się o tym dowiem.",
    bannerCta: "Kontakt",
    bannerDismiss: "Zamknij baner opinii",
    fabLabel: "Otwórz formularz kontaktowy",
  },
  unsubscribe: {
    title: "Wypisz się",
    metaDescription: "Wypisz się z wiadomości e-mail od Patterra.",
    checking: "Sprawdzanie subskrypcji…",
    invalidToken: "Ten link do wypisania się jest nieprawidłowy lub wygasł.",
    alreadyUnsubscribed: "Jesteś już wypisany.",
    confirmTitle: "Wypisz się z wiadomości e-mail Patterra",
    confirmBody: "Nie będziesz już otrzymywać od nas wiadomości aplikacyjnych ani powiadomień.",
    confirmButton: "Wypisz się",
    cancelButton: "Anuluj",
    successTitle: "Jesteś wypisany",
    successBody: "Nie będziesz już otrzymywać wiadomości e-mail od Patterra. Możesz ponownie zapisać się do subskrypcji, kontaktując się z nami.",
    errorTitle: "Coś poszło nie tak",
    errorBody: "Nie mogliśmy przetworzyć Twojego żądania. Spróbuj ponownie lub skontaktuj się z pomocą techniczną.",
  },
};

export const DICTIONARIES: Record<Language, Dict> = { en, es, de, pl, tr };

export function detectInitialLanguage(): Language {
  if (typeof window === "undefined") return "en";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === "en" || stored === "es" || stored === "de" || stored === "pl" || stored === "tr") return stored;
  const nav = (window.navigator?.language || "en").toLowerCase();
  if (nav.startsWith("es")) return "es";
  if (nav.startsWith("de")) return "de";
  if (nav.startsWith("pl")) return "pl";
  if (nav.startsWith("tr")) return "tr";
  return "en";
}
