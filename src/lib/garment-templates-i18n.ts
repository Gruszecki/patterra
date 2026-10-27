import type { PieceId } from "./garment-templates";

type Lang = "en" | "pl" | "de" | "es";

export interface TemplateStrings {
  menu: string;
  title: string;
  description: string;
  size: string;
  chest: string;
  length: string;
  sleeve: string;
  gauge: string;
  stitches: string;
  rows: string;
  gaugeNote: string;
  summary: string;
  create: string;
  rebuild: string;
  replaceWarning: string;
  cancel: string;
  pieces: Record<PieceId, string>;
  piece: string;
  madeFor: (size: string, gauge: string) => string;
  changeGauge: string;
  startTitle: string;
  startBody: string;
  startCta: string;
  dismiss: string;
  created: (size: string) => string;
  sweater: string;
}

const en: TemplateStrings = {
  menu: "New from template",
  title: "Sweater template",
  description: "Pick a size and enter your gauge. Patterra builds Front, Back and Sleeve charts in the right shape.",
  size: "Size",
  chest: "Chest",
  length: "Length",
  sleeve: "Sleeve",
  gauge: "Your gauge",
  stitches: "Stitches",
  rows: "Rows",
  gaugeNote: "Chart size depends on your gauge. Knit a swatch and measure it first.",
  summary: "Chart sizes",
  create: "Create sweater",
  rebuild: "Rebuild pieces",
  replaceWarning: "This replaces your current pieces and clears what you painted.",
  cancel: "Cancel",
  pieces: { front: "Front", back: "Back", sleeve: "Sleeve" },
  piece: "Piece",
  madeFor: (s, g) => `Size ${s} · ${g}`,
  changeGauge: "Change size or gauge",
  startTitle: "New here? Start from a sweater",
  startBody: "Choose a size and your gauge — you get ready-shaped pieces to fill with colorwork.",
  startCta: "Choose a template",
  dismiss: "Dismiss",
  created: (s) => `Sweater size ${s} created`,
  sweater: "Sweater",
};

const pl: TemplateStrings = {
  menu: "Nowy z szablonu",
  title: "Szablon swetra",
  description: "Wybierz rozmiar i podaj swoją próbkę. Patterra utworzy schematy przodu, tyłu i rękawa we właściwym kształcie.",
  size: "Rozmiar",
  chest: "Obwód klatki",
  length: "Długość",
  sleeve: "Rękaw",
  gauge: "Twoja próbka",
  stitches: "Oczka",
  rows: "Rzędy",
  gaugeNote: "Wielkość schematu zależy od próbki. Najpierw zrób próbkę i ją zmierz.",
  summary: "Wymiary schematów",
  create: "Utwórz sweter",
  rebuild: "Przebuduj części",
  replaceWarning: "To zastąpi obecne części i usunie to, co namalowano.",
  cancel: "Anuluj",
  pieces: { front: "Przód", back: "Tył", sleeve: "Rękaw" },
  piece: "Część",
  madeFor: (s, g) => `Rozmiar ${s} · ${g}`,
  changeGauge: "Zmień rozmiar lub próbkę",
  startTitle: "Pierwszy raz? Zacznij od swetra",
  startBody: "Wybierz rozmiar i próbkę — dostaniesz gotowe kształty do wypełnienia wzorem.",
  startCta: "Wybierz szablon",
  dismiss: "Zamknij",
  created: (s) => `Utworzono sweter w rozmiarze ${s}`,
  sweater: "Sweter",
};

const de: TemplateStrings = {
  menu: "Neu aus Vorlage",
  title: "Pullover-Vorlage",
  description: "Wähle eine Größe und gib deine Maschenprobe ein. Patterra erstellt Vorderteil, Rückenteil und Ärmel in der richtigen Form.",
  size: "Größe",
  chest: "Brustumfang",
  length: "Länge",
  sleeve: "Ärmel",
  gauge: "Deine Maschenprobe",
  stitches: "Maschen",
  rows: "Reihen",
  gaugeNote: "Die Diagrammgröße hängt von deiner Maschenprobe ab. Stricke zuerst eine Probe und miss sie.",
  summary: "Diagrammgrößen",
  create: "Pullover erstellen",
  rebuild: "Teile neu erstellen",
  replaceWarning: "Dies ersetzt die aktuellen Teile und löscht, was du gemalt hast.",
  cancel: "Abbrechen",
  pieces: { front: "Vorderteil", back: "Rückenteil", sleeve: "Ärmel" },
  piece: "Teil",
  madeFor: (s, g) => `Größe ${s} · ${g}`,
  changeGauge: "Größe oder Maschenprobe ändern",
  startTitle: "Neu hier? Starte mit einem Pullover",
  startBody: "Wähle Größe und Maschenprobe — du bekommst fertig geformte Teile für dein Muster.",
  startCta: "Vorlage wählen",
  dismiss: "Schließen",
  created: (s) => `Pullover Größe ${s} erstellt`,
  sweater: "Pullover",
};

const es: TemplateStrings = {
  menu: "Nuevo desde plantilla",
  title: "Plantilla de jersey",
  description: "Elige una talla e introduce tu muestra. Patterra crea delantero, espalda y manga con la forma correcta.",
  size: "Talla",
  chest: "Pecho",
  length: "Largo",
  sleeve: "Manga",
  gauge: "Tu muestra",
  stitches: "Puntos",
  rows: "Filas",
  gaugeNote: "El tamaño del gráfico depende de tu muestra. Teje una muestra y mídela primero.",
  summary: "Tamaños de los gráficos",
  create: "Crear jersey",
  rebuild: "Reconstruir piezas",
  replaceWarning: "Esto sustituye las piezas actuales y borra lo que hayas pintado.",
  cancel: "Cancelar",
  pieces: { front: "Delantero", back: "Espalda", sleeve: "Manga" },
  piece: "Pieza",
  madeFor: (s, g) => `Talla ${s} · ${g}`,
  changeGauge: "Cambiar talla o muestra",
  startTitle: "¿Eres nuevo? Empieza con un jersey",
  startBody: "Elige talla y muestra — tendrás piezas con forma listas para rellenar.",
  startCta: "Elegir plantilla",
  dismiss: "Cerrar",
  created: (s) => `Jersey talla ${s} creado`,
  sweater: "Jersey",
};

const DICT: Record<Lang, TemplateStrings> = { en, pl, de, es };

export function templateStrings(lang: string): TemplateStrings {
  return DICT[(lang as Lang)] ?? en;
}
