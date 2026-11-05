import type { MeasureKey, TemplateKind } from "./garment-templates";

interface KindStrings { name: string; title: string; description: string; create: string }

type Lang = "en" | "pl" | "de" | "es" | "tr";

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
  pieces: Record<string, string>;
  kinds: Record<TemplateKind, KindStrings>;
  measures: Record<MeasureKey, string>;
  piece: string;
  madeFor: (size: string, gauge: string) => string;
  changeGauge: string;
  startTitle: string;
  startBody: string;
  startCta: string;
  dismiss: string;
  created: (name: string, size: string) => string;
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
  pieces: { front: "Front", back: "Back", sleeve: "Sleeve", hat: "Hat", hood: "Hood", hand: "Hand", thumb: "Thumb" },
  piece: "Piece",
  madeFor: (s, g) => `Size ${s} · ${g}`,
  changeGauge: "Change size or gauge",
  startTitle: "New: Slipover template",
  startBody: "A sleeveless vest is waiting in the Templates tab — pick a size and your gauge to get Front and Back shapes ready for your colorwork.",
  startCta: "Open Templates",
  dismiss: "Dismiss",
  created: (n, s) => `${n} size ${s} created`,
  sweater: "Sweater",
  kinds: {
    sweater: { name: "Sweater", title: "Sweater template", description: "Pick a size and enter your gauge. Patterra builds Front, Back and Sleeve charts in the right shape.", create: "Create sweater" },
    slipover: { name: "Slipover", title: "Slipover template", description: "A sleeveless vest with V-neck and deep armholes. Patterra builds Front and Back charts.", create: "Create slipover" },
    hat: { name: "Hat", title: "Hat template", description: "A beanie knit in the round with a ribbed brim and rounded crown.", create: "Create hat" },
    neckWarmer: { name: "Neck warmer", title: "Neck warmer template", description: "A ribbed collar with a longer bib in front. Patterra builds Front and Back charts.", create: "Create neck warmer" },
    hood: { name: "Hood", title: "Hood template", description: "A hood with a ribbed cowl at the bottom and a rounded top seam.", create: "Create hood" },
    mittens: { name: "Mittens", title: "Mittens template", description: "Mittens with a ribbed cuff and rounded tip. Patterra builds Hand and Thumb charts.", create: "Create mittens" },
  },
  measures: { chest: "Chest", length: "Length", sleeve: "Sleeve", head: "Head", height: "Height", neck: "Neck", hand: "Hand" },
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
  pieces: { front: "Przód", back: "Tył", sleeve: "Rękaw", hat: "Czapka", hood: "Kaptur", hand: "Dłoń", thumb: "Kciuk" },
  piece: "Część",
  madeFor: (s, g) => `Rozmiar ${s} · ${g}`,
  changeGauge: "Zmień rozmiar lub próbkę",
  startTitle: "Nowość: szablon kamizelki",
  startBody: "Kamizelka bez rękawów czeka w zakładce Szablony — wybierz rozmiar i próbkę, a dostaniesz przód i tył gotowe do wypełnienia wzorem.",
  startCta: "Otwórz szablony",
  dismiss: "Zamknij",
  created: (n, s) => `Utworzono: ${n}, rozmiar ${s}`,
  sweater: "Sweter",
  kinds: {
    sweater: { name: "Sweter", title: "Szablon swetra", description: "Wybierz rozmiar i podaj swoją próbkę. Patterra utworzy schematy przodu, tyłu i rękawa we właściwym kształcie.", create: "Utwórz sweter" },
    slipover: { name: "Kamizelka", title: "Szablon kamizelki", description: "Kamizelka bez rękawów z dekoltem w serek i głębokimi podkrojami. Patterra utworzy przód i tył.", create: "Utwórz kamizelkę" },
    hat: { name: "Czapka", title: "Szablon czapki", description: "Czapka na okrągło ze ściągaczem i zaokrąglonym denkiem.", create: "Utwórz czapkę" },
    neckWarmer: { name: "Komin", title: "Szablon komina", description: "Golf ze ściągaczem i dłuższym przodem. Patterra utworzy przód i tył.", create: "Utwórz komin" },
    hood: { name: "Kaptur", title: "Szablon kaptura", description: "Kaptur z kominem ze ściągacza i zaokrąglonym szwem na górze.", create: "Utwórz kaptur" },
    mittens: { name: "Rękawiczki", title: "Szablon rękawiczek", description: "Rękawiczki z jednym palcem, ściągaczem i zaokrąglonym końcem. Patterra utworzy dłoń i kciuk.", create: "Utwórz rękawiczki" },
  },
  measures: { chest: "Obwód klatki", length: "Długość", sleeve: "Rękaw", head: "Obwód głowy", height: "Wysokość", neck: "Obwód szyi", hand: "Obwód dłoni" },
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
  pieces: { front: "Vorderteil", back: "Rückenteil", sleeve: "Ärmel", hat: "Mütze", hood: "Kapuze", hand: "Hand", thumb: "Daumen" },
  piece: "Teil",
  madeFor: (s, g) => `Größe ${s} · ${g}`,
  changeGauge: "Größe oder Maschenprobe ändern",
  startTitle: "Neu: Pullunder-Vorlage",
  startBody: "Die ärmellose Weste wartet im Vorlagen-Tab — wähle Größe und Maschenprobe und erhalte Vorder- und Rückenteil für dein Muster.",
  startCta: "Vorlagen öffnen",
  dismiss: "Schließen",
  created: (n, s) => `${n} Größe ${s} erstellt`,
  sweater: "Pullover",
  kinds: {
    sweater: { name: "Pullover", title: "Pullover-Vorlage", description: "Wähle eine Größe und gib deine Maschenprobe ein. Patterra erstellt Vorderteil, Rückenteil und Ärmel in der richtigen Form.", create: "Pullover erstellen" },
    slipover: { name: "Pullunder", title: "Pullunder-Vorlage", description: "Ärmellose Weste mit V-Ausschnitt und tiefen Armausschnitten. Patterra erstellt Vorder- und Rückenteil.", create: "Pullunder erstellen" },
    hat: { name: "Mütze", title: "Mützen-Vorlage", description: "Rundgestrickte Mütze mit Rippenbündchen und runder Spitze.", create: "Mütze erstellen" },
    neckWarmer: { name: "Halswärmer", title: "Halswärmer-Vorlage", description: "Gerippter Kragen mit längerem Latz vorne. Patterra erstellt Vorder- und Rückenteil.", create: "Halswärmer erstellen" },
    hood: { name: "Kapuze", title: "Kapuzen-Vorlage", description: "Kapuze mit geripptem Schlauchschal unten und runder Naht oben.", create: "Kapuze erstellen" },
    mittens: { name: "Fäustlinge", title: "Fäustlings-Vorlage", description: "Fäustlinge mit Rippenbündchen und runder Spitze. Patterra erstellt Hand und Daumen.", create: "Fäustlinge erstellen" },
  },
  measures: { chest: "Brustumfang", length: "Länge", sleeve: "Ärmel", head: "Kopfumfang", height: "Höhe", neck: "Halsumfang", hand: "Handumfang" },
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
  pieces: { front: "Delantero", back: "Espalda", sleeve: "Manga", hat: "Gorro", hood: "Capucha", hand: "Mano", thumb: "Pulgar" },
  piece: "Pieza",
  madeFor: (s, g) => `Talla ${s} · ${g}`,
  changeGauge: "Cambiar talla o muestra",
  startTitle: "Nuevo: plantilla de chaleco",
  startBody: "El chaleco sin mangas te espera en la pestaña Plantillas — elige talla y muestra y tendrás delantero y espalda listos para rellenar.",
  startCta: "Abrir plantillas",
  dismiss: "Cerrar",
  created: (n, s) => `${n} talla ${s} creado`,
  sweater: "Jersey",
  kinds: {
    sweater: { name: "Jersey", title: "Plantilla de jersey", description: "Elige una talla e introduce tu muestra. Patterra crea delantero, espalda y manga con la forma correcta.", create: "Crear jersey" },
    slipover: { name: "Chaleco", title: "Plantilla de chaleco", description: "Chaleco sin mangas con cuello en V y sisas profundas. Patterra crea delantero y espalda.", create: "Crear chaleco" },
    hat: { name: "Gorro", title: "Plantilla de gorro", description: "Gorro en redondo con borde de punto elástico y copa redondeada.", create: "Crear gorro" },
    neckWarmer: { name: "Cuello", title: "Plantilla de cuello", description: "Cuello elástico con babero más largo delante. Patterra crea delantero y espalda.", create: "Crear cuello" },
    hood: { name: "Capucha", title: "Plantilla de capucha", description: "Capucha con cuello elástico abajo y costura redondeada arriba.", create: "Crear capucha" },
    mittens: { name: "Manoplas", title: "Plantilla de manoplas", description: "Manoplas con puño elástico y punta redondeada. Patterra crea mano y pulgar.", create: "Crear manoplas" },
  },
  measures: { chest: "Pecho", length: "Largo", sleeve: "Manga", head: "Cabeza", height: "Alto", neck: "Cuello", hand: "Mano" },
};

const tr: TemplateStrings = {
  menu: "Şablondan yeni",
  title: "Kazak şablonu",
  description: "Bir beden seçin ve örgü sıklığınızı girin. Patterra Ön, Arka ve Kol şemalarını doğru şekilde oluşturur.",
  size: "Beden",
  chest: "Göğüs",
  length: "Uzunluk",
  sleeve: "Kol",
  gauge: "Örgü sıklığınız",
  stitches: "İlmekler",
  rows: "Sıralar",
  gaugeNote: "Şema boyutu örgü sıklığınıza bağlıdır. Önce bir örnek parça örün ve ölçün.",
  summary: "Şema boyutları",
  create: "Kazak oluştur",
  rebuild: "Parçaları yeniden oluştur",
  replaceWarning: "Bu, mevcut parçalarınızı değiştirir ve boyadıklarınızı siler.",
  cancel: "İptal",
  pieces: { front: "Ön", back: "Arka", sleeve: "Kol", hat: "Bere", hood: "Kapüşon", hand: "El", thumb: "Başparmak" },
  piece: "Parça",
  madeFor: (s, g) => `Beden ${s} · ${g}`,
  changeGauge: "Bedeni veya örgü sıklığını değiştir",
  startTitle: "Yeni: Süveter şablonu",
  startBody: "Kolsuz yelek Şablonlar sekmesinde sizi bekliyor — bir beden ve örgü sıklığınızı seçin, renk çalışmanız için hazır Ön ve Arka şekilleri elde edin.",
  startCta: "Şablonları aç",
  dismiss: "Kapat",
  created: (n, s) => `${n}, ${s} bedeni oluşturuldu`,
  sweater: "Kazak",
  kinds: {
    sweater: { name: "Kazak", title: "Kazak şablonu", description: "Bir beden seçin ve örgü sıklığınızı girin. Patterra Ön, Arka ve Kol şemalarını doğru şekilde oluşturur.", create: "Kazak oluştur" },
    slipover: { name: "Süveter", title: "Süveter şablonu", description: "V yakalı ve derin kol oyuntulu kolsuz yelek. Patterra Ön ve Arka şemalarını oluşturur.", create: "Süveter oluştur" },
    hat: { name: "Bere", title: "Bere şablonu", description: "Lastikli kenar ve yuvarlak tepeli, yuvarlak örülen bere.", create: "Bere oluştur" },
    neckWarmer: { name: "Boyunluk", title: "Boyunluk şablonu", description: "Önde daha uzun bir önlüğü olan lastikli yaka. Patterra Ön ve Arka şemalarını oluşturur.", create: "Boyunluk oluştur" },
    hood: { name: "Kapüşon", title: "Kapüşon şablonu", description: "Altta lastikli boyunluk ve üstte yuvarlak dikişli kapüşon.", create: "Kapüşon oluştur" },
    mittens: { name: "Eldiven", title: "Eldiven şablonu", description: "Lastikli manşet ve yuvarlak uçlu eldivenler. Patterra El ve Başparmak şemalarını oluşturur.", create: "Eldiven oluştur" },
  },
  measures: { chest: "Göğüs", length: "Uzunluk", sleeve: "Kol", head: "Baş çevresi", height: "Yükseklik", neck: "Boyun çevresi", hand: "El çevresi" },
};

const DICT: Record<Lang, TemplateStrings> = { en, pl, de, es, tr };

export function templateStrings(lang: string): TemplateStrings {
  return DICT[(lang as Lang)] ?? en;
}
