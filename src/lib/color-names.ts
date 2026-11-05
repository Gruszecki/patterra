// Estimated colour names for yarn colours the user hasn't named yet.
//
// Every colour in a chart is a hex value, so a plain-language name can be
// derived from it locally: match the hex against a table of named yarn
// colours and return that name. No AI, no network, no cost, and it works
// offline. A name the user typed always wins — this only fills the gap.
//
// Names follow the app language (en / es / de / pl). The tables are plain
// data so exports and the UI can share one source of truth.

import type { Language } from "@/lib/i18n";

/** Named colour families. Each entry is one row in REFERENCE below. */
export type ColorKey =
  | "white"
  | "offWhite"
  | "cream"
  | "ivory"
  | "beige"
  | "sand"
  | "camel"
  | "caramel"
  | "brown"
  | "darkBrown"
  | "chestnut"
  | "terracotta"
  | "rust"
  | "brick"
  | "red"
  | "crimson"
  | "burgundy"
  | "wine"
  | "pink"
  | "rose"
  | "blush"
  | "salmon"
  | "coral"
  | "orange"
  | "amber"
  | "apricot"
  | "peach"
  | "mustard"
  | "gold"
  | "yellow"
  | "butter"
  | "lemon"
  | "lime"
  | "sage"
  | "olive"
  | "moss"
  | "green"
  | "forest"
  | "emerald"
  | "teal"
  | "aqua"
  | "turquoise"
  | "skyBlue"
  | "lightBlue"
  | "blue"
  | "denim"
  | "steel"
  | "navy"
  | "indigo"
  | "lavender"
  | "lilac"
  | "purple"
  | "violet"
  | "plum"
  | "grey"
  | "lightGrey"
  | "darkGrey"
  | "charcoal"
  | "black";

/** Representative hex for each named colour. Nearest match wins. */
const REFERENCE: Record<ColorKey, string> = {
  white: "#ffffff",
  offWhite: "#faf7f2",
  cream: "#f4e4d7",
  ivory: "#fff8e1",
  beige: "#e5d5c0",
  sand: "#dcc9a8",
  camel: "#c19a6b",
  caramel: "#a86b4c",
  brown: "#8b5e3c",
  darkBrown: "#4b2e2e",
  chestnut: "#6b3f2a",
  terracotta: "#d98b6f",
  rust: "#b7410e",
  brick: "#a8442a",
  red: "#d02020",
  crimson: "#9b1b30",
  burgundy: "#6e1423",
  wine: "#4a0e1e",
  pink: "#f4a7c3",
  rose: "#e8b7a6",
  blush: "#f7cfc8",
  salmon: "#fa8072",
  coral: "#ff7f50",
  orange: "#f08000",
  amber: "#e8a33d",
  apricot: "#e9b98a",
  peach: "#f5c6a5",
  mustard: "#d9a521",
  gold: "#d4af37",
  yellow: "#f2e205",
  butter: "#e8d27a",
  lemon: "#f5f0a0",
  lime: "#b6d94c",
  sage: "#c9d6a8",
  olive: "#808000",
  moss: "#8fae7c",
  green: "#2e8b3d",
  forest: "#228b22",
  emerald: "#0f7a52",
  teal: "#1f7a7a",
  aqua: "#7fd4d4",
  turquoise: "#40c4b4",
  skyBlue: "#a7c4d9",
  lightBlue: "#add8e6",
  blue: "#2f6fb0",
  denim: "#6f8fb0",
  steel: "#4a6b8a",
  navy: "#1a2f4a",
  indigo: "#3f4b8f",
  lavender: "#b58bc9",
  lilac: "#c8a2e8",
  purple: "#7b2f8f",
  violet: "#5b2a8f",
  plum: "#6b2a5b",
  grey: "#b0b0b0",
  lightGrey: "#d6d6d6",
  darkGrey: "#6e6e6e",
  charcoal: "#3e3a36",
  black: "#111111",
};

const NAMES: Record<Language, Record<ColorKey, string>> = {
  en: {
    white: "white",
    offWhite: "off-white",
    cream: "cream",
    ivory: "ivory",
    beige: "beige",
    sand: "sand",
    camel: "camel",
    caramel: "caramel",
    brown: "brown",
    darkBrown: "dark brown",
    chestnut: "chestnut",
    terracotta: "terracotta",
    rust: "rust",
    brick: "brick red",
    red: "red",
    crimson: "crimson",
    burgundy: "burgundy",
    wine: "wine",
    pink: "pink",
    rose: "rose",
    blush: "blush pink",
    salmon: "salmon",
    coral: "coral",
    orange: "orange",
    amber: "amber",
    apricot: "apricot",
    peach: "peach",
    mustard: "mustard",
    gold: "gold",
    yellow: "yellow",
    butter: "butter yellow",
    lemon: "lemon",
    lime: "lime",
    sage: "sage green",
    olive: "olive",
    moss: "moss green",
    green: "green",
    forest: "forest green",
    emerald: "emerald",
    teal: "teal",
    aqua: "aqua",
    turquoise: "turquoise",
    skyBlue: "sky blue",
    lightBlue: "light blue",
    blue: "blue",
    denim: "denim blue",
    steel: "steel blue",
    navy: "navy",
    indigo: "indigo",
    lavender: "lavender",
    lilac: "lilac",
    purple: "purple",
    violet: "violet",
    plum: "plum",
    grey: "grey",
    lightGrey: "light grey",
    darkGrey: "dark grey",
    charcoal: "charcoal",
    black: "black",
  },
  pl: {
    white: "biały",
    offWhite: "kremowobiały",
    cream: "kremowy",
    ivory: "kość słoniowa",
    beige: "beżowy",
    sand: "piaskowy",
    camel: "wielbłądzi",
    caramel: "karmelowy",
    brown: "brązowy",
    darkBrown: "ciemny brąz",
    chestnut: "kasztanowy",
    terracotta: "terakota",
    rust: "rdza",
    brick: "ceglasty",
    red: "czerwony",
    crimson: "karmazynowy",
    burgundy: "bordowy",
    wine: "winny",
    pink: "różowy",
    rose: "różany",
    blush: "jasny róż",
    salmon: "łososiowy",
    coral: "koralowy",
    orange: "pomarańczowy",
    amber: "bursztynowy",
    apricot: "morelowy",
    peach: "brzoskwiniowy",
    mustard: "musztardowy",
    gold: "złoty",
    yellow: "żółty",
    butter: "maślany żółty",
    lemon: "cytrynowy",
    lime: "limonkowy",
    sage: "szałwiowa zieleń",
    olive: "oliwkowy",
    moss: "zielony mchu",
    green: "zielony",
    forest: "leśna zieleń",
    emerald: "szmaragdowy",
    teal: "morski",
    aqua: "wodny błękit",
    turquoise: "turkusowy",
    skyBlue: "błękit nieba",
    lightBlue: "jasnoniebieski",
    blue: "niebieski",
    denim: "dżinsowy",
    steel: "stalowy",
    navy: "granatowy",
    indigo: "indygo",
    lavender: "lawendowy",
    lilac: "liliowy",
    purple: "purpurowy",
    violet: "fioletowy",
    plum: "śliwkowy",
    grey: "szary",
    lightGrey: "jasnoszary",
    darkGrey: "ciemnoszary",
    charcoal: "grafitowy",
    black: "czarny",
  },
  de: {
    white: "weiß",
    offWhite: "off-weiß",
    cream: "creme",
    ivory: "elfenbein",
    beige: "beige",
    sand: "sand",
    camel: "kamel",
    caramel: "karamell",
    brown: "braun",
    darkBrown: "dunkelbraun",
    chestnut: "kastanie",
    terracotta: "terakotta",
    rust: "rost",
    brick: "ziegelrot",
    red: "rot",
    crimson: "karmesin",
    burgundy: "bordeaux",
    wine: "wein",
    pink: "rosa",
    rose: "rose",
    blush: "puderrosa",
    salmon: "lachs",
    coral: "koralle",
    orange: "orange",
    amber: "bernstein",
    apricot: "aprikose",
    peach: "pfirsich",
    mustard: "senf",
    gold: "gold",
    yellow: "gelb",
    butter: "butergelb",
    lemon: "zitrone",
    lime: "limette",
    sage: "salbei",
    olive: "olive",
    moss: "moosgrün",
    green: "grün",
    forest: "tannengrün",
    emerald: "smaragd",
    teal: "petrol",
    aqua: "aqua",
    turquoise: "türkis",
    skyBlue: "himmelblau",
    lightBlue: "hellblau",
    blue: "blau",
    denim: "denimblau",
    steel: "stahlblau",
    navy: "marineblau",
    indigo: "indigo",
    lavender: "lavendel",
    lilac: "flieder",
    purple: "violett",
    violet: "veilchen",
    plum: "pflaume",
    grey: "grau",
    lightGrey: "hellgrau",
    darkGrey: "dunkelgrau",
    charcoal: "anthrazit",
    black: "schwarz",
  },
  es: {
    white: "blanco",
    offWhite: "blanco roto",
    cream: "crema",
    ivory: "marfil",
    beige: "beige",
    sand: "arena",
    camel: "camello",
    caramel: "caramelo",
    brown: "marrón",
    darkBrown: "marrón oscuro",
    chestnut: "castaño",
    terracotta: "terracota",
    rust: "óxido",
    brick: "rojo ladrillo",
    red: "rojo",
    crimson: "carmesí",
    burgundy: "burdeos",
    wine: "vino",
    pink: "rosa",
    rose: "rosado",
    blush: "rosa empolvado",
    salmon: "salmón",
    coral: "coral",
    orange: "naranja",
    amber: "ámbar",
    apricot: "albaricoque",
    peach: "melocotón",
    mustard: "mostaza",
    gold: "dorado",
    yellow: "amarillo",
    butter: "amarillo mantequilla",
    lemon: "limón",
    lime: "lima",
    sage: "verde salvia",
    olive: "oliva",
    moss: "verde musgo",
    green: "verde",
    forest: "verde bosque",
    emerald: "esmeralda",
    teal: "verde azulado",
    aqua: "aqua",
    turquoise: "turquesa",
    skyBlue: "azul cielo",
    lightBlue: "azul claro",
    blue: "azul",
    denim: "azul vaquero",
    steel: "azul acero",
    navy: "azul marino",
    indigo: "índigo",
    lavender: "lavanda",
    lilac: "lila",
    purple: "púrpura",
    violet: "violeta",
    plum: "ciruela",
    grey: "gris",
    lightGrey: "gris claro",
    darkGrey: "gris oscuro",
    charcoal: "antracita",
    black: "negro",
  },
};

  tr: {
    white: "beyaz",
    offWhite: "kırık beyaz",
    cream: "krem",
    ivory: "fildişi",
    beige: "bej",
    sand: "kum",
    camel: "deve tüyü",
    caramel: "karamel",
    brown: "kahverengi",
    darkBrown: "koyu kahverengi",
    chestnut: "kestane",
    terracotta: "terakota",
    rust: "pas",
    brick: "kiremit",
    red: "kırmızı",
    crimson: "al",
    burgundy: "bordo",
    wine: "şarap",
    pink: "pembe",
    rose: "gül",
    blush: "açık pembe",
    salmon: "somon",
    coral: "mercan",
    orange: "turuncu",
    amber: "kehribar",
    apricot: "kayısı",
    peach: "şeftali",
    mustard: "hardal",
    gold: "altın",
    yellow: "sarı",
    butter: "tereyağı sarısı",
    lemon: "limon",
    lime: "lime",
    sage: "adaçayı yeşili",
    olive: "zeytin",
    moss: "yosun yeşili",
    green: "yeşil",
    forest: "orman yeşili",
    emerald: "zümrüt",
    teal: "petrol yeşili",
    aqua: "su yeşili",
    turquoise: "turkuaz",
    skyBlue: "gök mavisi",
    lightBlue: "açık mavi",
    blue: "mavi",
    denim: "kot mavisi",
    steel: "çelik mavisi",
    navy: "lacivert",
    indigo: "çivit",
    lavender: "lavanta",
    lilac: "leylak",
    purple: "mor",
    violet: "menekşe",
    plum: "erik",
    grey: "gri",
    lightGrey: "açık gri",
    darkGrey: "koyu gri",
    charcoal: "antrasit",
    black: "siyah",
  },
};

const KEYS = Object.keys(REFERENCE) as ColorKey[];

/** "rgb(1, 2, 3)" and 3-digit hex are both accepted by the colour picker. */
function parseHex(hex: string): [number, number, number] | null {
  let h = (hex || "").trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length !== 6 || /[^0-9a-f]/i.test(h)) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Perceptual-ish RGB distance ("redmean"): cheaper than converting to Lab
 * and good enough to pick the nearest named colour.
 */
function distance(a: [number, number, number], b: [number, number, number]): number {
  const rmean = (a[0] + b[0]) / 2;
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(
    (2 + rmean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rmean) / 256) * db * db,
  );
}

const PRECOMPUTED = KEYS.map((key) => ({
  key,
  rgb: parseHex(REFERENCE[key]) as [number, number, number],
}));

/** The named colour closest to `hex`, or null when `hex` isn't a colour. */
export function nearestColorKey(hex: string): ColorKey | null {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  let best: ColorKey | null = null;
  let bestD = Infinity;
  for (const c of PRECOMPUTED) {
    const d = distance(rgb, c.rgb);
    if (d < bestD) {
      bestD = d;
      best = c.key;
    }
  }
  return best;
}

/**
 * Estimated plain-language name for a hex colour, in `lang`.
 * Returns "" for anything that isn't a hex colour so callers can fall back
 * to showing the hex itself.
 */
export function estimateColorName(hex: string, lang: Language): string {
  const key = nearestColorKey(hex);
  if (!key) return "";
  return NAMES[lang]?.[key] ?? NAMES.en[key] ?? "";
}
