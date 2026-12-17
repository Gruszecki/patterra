import type { Language } from "@/lib/i18n";

// Search-facing copy for every language that has its own URL. English lives at
// the unprefixed paths; the other languages live under /<lang>/...
export const SITE_URL = "https://patterra.app";
export const LOCALIZED_LANGS = ["pl", "de", "es", "tr"] as const;
export type LocalizedLang = (typeof LOCALIZED_LANGS)[number];
export const SEO_LANGS: readonly Language[] = ["en", ...LOCALIZED_LANGS];

/** Pages that exist in every language, as their English path. */
export const LOCALIZED_PATHS = ["/", "/knitting-chart-maker"] as const;
export type LocalizedPath = (typeof LOCALIZED_PATHS)[number];

export const OG_LOCALE: Record<Language, string> = {
  en: "en_US",
  pl: "pl_PL",
  de: "de_DE",
  es: "es_ES",
  tr: "tr_TR",
};

export function isLocalizedLang(value: unknown): value is LocalizedLang {
  return typeof value === "string" && (LOCALIZED_LANGS as readonly string[]).includes(value);
}

export function localizedPath(lang: Language, path: LocalizedPath): string {
  if (lang === "en") return path;
  return path === "/" ? `/${lang}` : `/${lang}${path}`;
}

export function localizedUrl(lang: Language, path: LocalizedPath): string {
  return `${SITE_URL}${localizedPath(lang, path)}`;
}

/** One alternate per language plus x-default (English), for a page's <head>. */
export function hreflangLinks(path: LocalizedPath) {
  return [
    ...SEO_LANGS.map((l) => ({ rel: "alternate", hrefLang: l as string, href: localizedUrl(l, path) })),
    { rel: "alternate", hrefLang: "x-default", href: localizedUrl("en", path) },
  ];
}

export interface HomeSeo {
  title: string;
  description: string;
  keywords: string;
  imageAlt: string;
  about: string;
  h1: string;
  intro: string;
  h2: string;
  body: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  featureList: string[];
}

export const HOME_SEO: Record<Language, HomeSeo> = {
  en: {
    title: "Patterra — Free Knitting Chart Maker (Colorwork, Fair Isle, Lace)",
    description:
      "Free online knitting chart maker for colorwork, fair isle, intarsia, and lace. Design knitting charts with custom symbols and yarn colors, import from images, and export to PDF — no download required.",
    keywords:
      "knitting chart maker, knitting pattern maker, knitting chart generator, free knitting chart maker, colorwork chart, fair isle chart, intarsia chart, lace chart, knitting chart from image",
    imageAlt: "Patterra knitting chart maker preview",
    about: "About Patterra",
    h1: "Free Knitting Chart Maker",
    intro:
      "Patterra is a free online knitting chart maker for designing colorwork, fair isle, intarsia, lace, and stranded knitting patterns. Create custom knitting charts with your own yarn palette and stitch symbols, import a chart from an image, preview your design on a true-gauge grid, and export print-ready PDFs — all in your browser, with no download required.",
    h2: "Design knitting charts online",
    body: "Build knitting charts of any size, paint with custom yarn colors, drop in stitch symbols, grade patterns across sizes, and share or print the finished chart. Patterra works on desktop and mobile and supports English, Polish, Spanish, German, and Turkish.",
    faqTitle: "Frequently asked questions",
    faq: [
      {
        q: "Is Patterra free?",
        a: "Yes. Patterra is a free online knitting chart maker. You can design colorwork, fair isle, intarsia, and lace charts in your browser without paying or installing anything.",
      },
      {
        q: "Can I create a knitting chart from an image?",
        a: "Yes. You can import a picture and Patterra converts it into a knitting chart that you can edit cell-by-cell with your own yarn palette.",
      },
      {
        q: "Does Patterra support colorwork and fair isle?",
        a: "Yes. Patterra is built for colorwork, fair isle, intarsia, and stranded knitting, with a true-gauge preview so your chart matches the finished fabric.",
      },
      {
        q: "Can I export my knitting chart as a PDF?",
        a: "Yes. Finished charts can be exported as print-ready PDFs with symbols, colors, and a legend.",
      },
    ],
    featureList: [
      "Free knitting chart maker",
      "Colorwork, fair isle, intarsia, and lace charts",
      "Custom stitch symbols and yarn palette",
      "Import knitting chart from image",
      "True-gauge preview",
      "Export pattern to PDF",
      "Grading and resizing tools",
    ],
  },
  pl: {
    title: "Patterra — darmowy kreator schematów dziewiarskich (żakard, fair isle, ażur)",
    description:
      "Darmowy kreator schematów dziewiarskich online: żakard, fair isle, intarsja i ażury. Projektuj schematy na druty z własnymi symbolami i kolorami włóczek, importuj je ze zdjęć i eksportuj do PDF — bez instalacji.",
    keywords:
      "kreator schematów dziewiarskich, schemat na druty, wzór żakardowy, schemat fair isle, schemat dziewiarski ze zdjęcia, darmowy kreator wzorów na druty",
    imageAlt: "Podgląd kreatora schematów dziewiarskich Patterra",
    about: "O Patterze",
    h1: "Darmowy kreator schematów dziewiarskich",
    intro:
      "Patterra to darmowy kreator schematów dziewiarskich online do projektowania wzorów żakardowych, fair isle, intarsji i ażurów. Twórz własne schematy na druty z paletą swoich włóczek i symbolami oczek, importuj schemat ze zdjęcia, sprawdzaj projekt na siatce zgodnej z próbką i eksportuj gotowe do druku pliki PDF — wszystko w przeglądarce, bez instalacji.",
    h2: "Projektuj schematy na druty online",
    body: "Twórz schematy dowolnej wielkości, maluj kolorami swoich włóczek, wstawiaj symbole oczek, przeliczaj wzory na różne rozmiary i udostępniaj lub drukuj gotowy schemat. Patterra działa na komputerze i telefonie — po polsku, angielsku, hiszpańsku, niemiecku i turecku.",
    faqTitle: "Najczęstsze pytania",
    faq: [
      {
        q: "Czy Patterra jest darmowa?",
        a: "Tak. Patterra to darmowy kreator schematów dziewiarskich online. Schematy żakardowe, fair isle, intarsję i ażury zaprojektujesz w przeglądarce, bez opłat i bez instalacji.",
      },
      {
        q: "Czy mogę zrobić schemat dziewiarski ze zdjęcia?",
        a: "Tak. Wgraj obrazek, a Patterra zamieni go w schemat, który możesz poprawiać oczko po oczku we własnej palecie włóczek.",
      },
      {
        q: "Czy Patterra obsługuje żakard i fair isle?",
        a: "Tak. Patterra powstała z myślą o żakardzie, fair isle, intarsji i wzorach wrabianych, z podglądem zgodnym z próbką, dzięki czemu schemat odpowiada gotowej dzianinie.",
      },
      {
        q: "Czy mogę wyeksportować schemat do PDF?",
        a: "Tak. Gotowe schematy wyeksportujesz jako pliki PDF do druku, z symbolami, kolorami i legendą.",
      },
    ],
    featureList: [
      "Darmowy kreator schematów dziewiarskich",
      "Schematy żakardowe, fair isle, intarsja i ażury",
      "Własne symbole oczek i paleta włóczek",
      "Import schematu ze zdjęcia",
      "Podgląd zgodny z próbką",
      "Eksport wzoru do PDF",
      "Narzędzia do zmiany rozmiarów",
    ],
  },
  de: {
    title: "Patterra — Strickmuster und Strickschriften kostenlos online erstellen",
    description:
      "Kostenloser Online-Designer für Strickmuster: Colorwork, Fair Isle, Intarsien und Lace. Erstelle Strickschriften mit eigenen Symbolen und Garnfarben, importiere sie aus Bildern und exportiere sie als PDF – ohne Installation.",
    keywords:
      "Strickmuster erstellen, Strickschrift erstellen, Zählmuster erstellen, Strickmuster Designer, Fair Isle Muster, Strickmuster aus Bild",
    imageAlt: "Vorschau des Strickmuster-Designers Patterra",
    about: "Über Patterra",
    h1: "Kostenloser Strickmuster-Designer",
    intro:
      "Patterra ist ein kostenloser Online-Designer für Strickschriften: Entwirf Colorwork-, Fair-Isle-, Intarsien- und Lace-Muster. Erstelle eigene Zählmuster mit deiner Garnpalette und Maschensymbolen, importiere eine Strickschrift aus einem Bild, prüfe dein Design im Raster passend zur Maschenprobe und exportiere druckfertige PDFs – alles im Browser, ohne Installation.",
    h2: "Strickmuster online entwerfen",
    body: "Erstelle Strickschriften in jeder Größe, male mit deinen Garnfarben, setze Maschensymbole, rechne Muster auf verschiedene Größen um und teile oder drucke das fertige Muster. Patterra läuft auf Computer und Handy – auf Deutsch, Englisch, Polnisch, Spanisch und Türkisch.",
    faqTitle: "Häufige Fragen",
    faq: [
      {
        q: "Ist Patterra kostenlos?",
        a: "Ja. Patterra ist ein kostenloser Online-Designer für Strickmuster. Du kannst Colorwork-, Fair-Isle-, Intarsien- und Lace-Muster im Browser entwerfen, ohne zu bezahlen oder etwas zu installieren.",
      },
      {
        q: "Kann ich ein Strickmuster aus einem Bild erstellen?",
        a: "Ja. Lade ein Bild hoch und Patterra wandelt es in eine Strickschrift um, die du Masche für Masche mit deiner eigenen Garnpalette bearbeiten kannst.",
      },
      {
        q: "Unterstützt Patterra Colorwork und Fair Isle?",
        a: "Ja. Patterra ist für Colorwork, Fair Isle, Intarsien und mehrfarbiges Stricken gemacht – mit einer Vorschau passend zur Maschenprobe, damit dein Muster dem fertigen Gestrick entspricht.",
      },
      {
        q: "Kann ich mein Strickmuster als PDF exportieren?",
        a: "Ja. Fertige Muster lassen sich als druckfertige PDFs mit Symbolen, Farben und Legende exportieren.",
      },
    ],
    featureList: [
      "Kostenloser Strickmuster-Designer",
      "Colorwork-, Fair-Isle-, Intarsien- und Lace-Muster",
      "Eigene Maschensymbole und Garnpalette",
      "Strickschrift aus Bild importieren",
      "Vorschau passend zur Maschenprobe",
      "Muster als PDF exportieren",
      "Werkzeuge für Größenanpassung",
    ],
  },
  es: {
    title: "Patterra — Creador de gráficos de punto gratis (jacquard, fair isle, calados)",
    description:
      "Creador de gráficos de punto online y gratis para jacquard, fair isle, intarsia y calados. Diseña patrones de tejido con tus símbolos y colores de lana, impórtalos desde imágenes y expórtalos a PDF, sin instalar nada.",
    keywords:
      "creador de gráficos de punto, gráficos de tejido, patrones de punto, diagrama de dos agujas, gráfico fair isle, gráfico de punto desde imagen",
    imageAlt: "Vista previa del creador de gráficos de punto Patterra",
    about: "Sobre Patterra",
    h1: "Creador de gráficos de punto gratis",
    intro:
      "Patterra es un creador de gráficos de punto online y gratuito para diseñar patrones de jacquard, fair isle, intarsia y calados. Crea tus propios gráficos de tejido con tu paleta de lanas y símbolos de puntos, importa un gráfico desde una imagen, comprueba tu diseño en una cuadrícula ajustada a tu muestra y exporta PDF listos para imprimir, todo en el navegador y sin instalar nada.",
    h2: "Diseña gráficos de punto online",
    body: "Crea gráficos de cualquier tamaño, pinta con los colores de tus lanas, añade símbolos de puntos, adapta los patrones a distintas tallas y comparte o imprime el gráfico terminado. Patterra funciona en ordenador y móvil, en español, inglés, polaco, alemán y turco.",
    faqTitle: "Preguntas frecuentes",
    faq: [
      {
        q: "¿Patterra es gratis?",
        a: "Sí. Patterra es un creador de gráficos de punto online y gratuito. Puedes diseñar gráficos de jacquard, fair isle, intarsia y calados en el navegador, sin pagar ni instalar nada.",
      },
      {
        q: "¿Puedo crear un gráfico de punto a partir de una imagen?",
        a: "Sí. Importa una imagen y Patterra la convierte en un gráfico que puedes editar casilla a casilla con tu propia paleta de lanas.",
      },
      {
        q: "¿Patterra sirve para jacquard y fair isle?",
        a: "Sí. Patterra está pensada para jacquard, fair isle, intarsia y tejido con hebras, con una vista ajustada a tu muestra para que el gráfico coincida con el tejido terminado.",
      },
      {
        q: "¿Puedo exportar mi gráfico de punto a PDF?",
        a: "Sí. Los gráficos terminados se exportan como PDF listos para imprimir, con símbolos, colores y leyenda.",
      },
    ],
    featureList: [
      "Creador de gráficos de punto gratis",
      "Gráficos de jacquard, fair isle, intarsia y calados",
      "Símbolos de puntos y paleta de lanas propios",
      "Importar gráfico desde una imagen",
      "Vista ajustada a la muestra",
      "Exportar el patrón a PDF",
      "Herramientas para adaptar tallas",
    ],
  },
  tr: {
    title: "Patterra — Ücretsiz Örgü Şeması Oluşturucu (Renkli Örgü, Fair Isle, Dantel)",
    description:
      "Renkli örgü, fair isle, intarsia ve dantel için ücretsiz çevrimiçi örgü şeması oluşturucu. Kendi sembollerin ve iplik renklerinle örgü şemaları tasarla, görsellerden içe aktar ve PDF olarak dışa aktar — indirme gerekmez.",
    keywords:
      "örgü şeması oluşturucu, örgü şeması yapma, örgü deseni tasarlama, fair isle şeması, resimden örgü şeması, ücretsiz örgü şeması programı",
    imageAlt: "Patterra örgü şeması oluşturucu önizlemesi",
    about: "Patterra hakkında",
    h1: "Ücretsiz Örgü Şeması Oluşturucu",
    intro:
      "Patterra; renkli örgü, fair isle, intarsia ve dantel desenleri tasarlamak için ücretsiz bir çevrimiçi örgü şeması oluşturucudur. Kendi iplik paletin ve ilmek sembollerinle örgü şemaları oluştur, bir görselden şema içe aktar, tasarımını örnek ölçüne uygun ızgarada önizle ve baskıya hazır PDF'ler dışa aktar — hepsi tarayıcında, indirme gerekmeden.",
    h2: "Örgü şemalarını çevrimiçi tasarla",
    body: "İstediğin boyutta örgü şemaları oluştur, iplik renklerinle boya, ilmek sembolleri ekle, desenleri farklı bedenlere uyarla ve biten şemayı paylaş ya da yazdır. Patterra bilgisayarda ve telefonda çalışır; Türkçe, İngilizce, Lehçe, İspanyolca ve Almanca destekler.",
    faqTitle: "Sık sorulan sorular",
    faq: [
      {
        q: "Patterra ücretsiz mi?",
        a: "Evet. Patterra ücretsiz bir çevrimiçi örgü şeması oluşturucudur. Renkli örgü, fair isle, intarsia ve dantel şemalarını ödeme yapmadan ve hiçbir şey kurmadan tarayıcında tasarlayabilirsin.",
      },
      {
        q: "Bir görselden örgü şeması oluşturabilir miyim?",
        a: "Evet. Bir resim içe aktar; Patterra onu kendi iplik paletinle kare kare düzenleyebileceğin bir örgü şemasına dönüştürür.",
      },
      {
        q: "Patterra renkli örgüyü ve fair isle'ı destekliyor mu?",
        a: "Evet. Patterra renkli örgü, fair isle ve intarsia için tasarlandı; örnek ölçüne uygun önizleme sayesinde şeman biten örgüyle örtüşür.",
      },
      {
        q: "Örgü şemamı PDF olarak dışa aktarabilir miyim?",
        a: "Evet. Biten şemalar semboller, renkler ve açıklama tablosuyla birlikte baskıya hazır PDF olarak dışa aktarılır.",
      },
    ],
    featureList: [
      "Ücretsiz örgü şeması oluşturucu",
      "Renkli örgü, fair isle, intarsia ve dantel şemaları",
      "Özel ilmek sembolleri ve iplik paleti",
      "Görselden örgü şeması içe aktarma",
      "Örnek ölçüne uygun önizleme",
      "Deseni PDF olarak dışa aktarma",
      "Beden uyarlama araçları",
    ],
  },
};

export interface LandingSeo {
  title: string;
  description: string;
  h1: string;
  intro: string;
  ctaOpen: string;
  ctaBlog: string;
  whatTitle: string;
  features: { title: string; body: string }[];
  howTitle: string;
  steps: { lead: string; body: string }[];
  readyTitle: string;
  readyBody: string;
  launch: string;
}

export const LANDING_SEO: Record<Language, LandingSeo> = {
  en: {
    title: "Knitting Chart Maker — Free Online Pattern Designer | Patterra",
    description:
      "Create knitting charts online for free. Design colorwork, fair isle, and lace patterns, grade across sizes, and export to PDF. No download required.",
    h1: "Knitting Chart Maker",
    intro:
      "Design knitting charts in your browser — colorwork, fair isle, lace, and intarsia. Grade across sizes, count stitches automatically, and export print-ready PDFs. Free to start, no installation.",
    ctaOpen: "Open the chart maker →",
    ctaBlog: "Read the knitting blog",
    whatTitle: "What you can do",
    features: [
      { title: "Draw stitch by stitch", body: "Brush, fill, and symbol tools made for grid-based knitting charts." },
      { title: "Colorwork & fair isle", body: "Full color palette with yarn-style swatches and quick recoloring." },
      { title: "Grade across sizes", body: "Scale a pattern to XS–XXL while keeping stitch ratios correct." },
      { title: "Export to PDF", body: "Print-ready charts with row counts, legend, and stitch totals." },
    ],
    howTitle: "How it works",
    steps: [
      { lead: "Set your canvas.", body: "Pick stitch and row counts; Patterra previews the finished dimensions in your gauge." },
      { lead: "Design the chart.", body: "Use the brush, symbol palette, and color tools. Rulers and grid overlays keep things aligned." },
      { lead: "Grade for sizes.", body: "Open the Sizing workspace and Patterra resizes the chart proportionally." },
      { lead: "Export.", body: "Save as PDF or PNG with stitch counts and a legend included." },
    ],
    readyTitle: "Ready to design your chart?",
    readyBody: "Patterra runs entirely in your browser. No download, no sign-up to start.",
    launch: "Launch Patterra →",
  },
  pl: {
    title: "Kreator schematów dziewiarskich — darmowy projektant wzorów online | Patterra",
    description:
      "Twórz schematy dziewiarskie online za darmo. Projektuj żakard, fair isle i ażury, przeliczaj wzory na rozmiary i eksportuj do PDF. Bez instalacji.",
    h1: "Kreator schematów dziewiarskich",
    intro:
      "Projektuj schematy na druty w przeglądarce — żakard, fair isle, ażury i intarsję. Przeliczaj wzory na rozmiary, licz oczka automatycznie i eksportuj pliki PDF gotowe do druku. Zaczynasz za darmo, bez instalacji.",
    ctaOpen: "Otwórz kreator schematów →",
    ctaBlog: "Blog dziewiarski (po angielsku)",
    whatTitle: "Co możesz zrobić",
    features: [
      { title: "Rysuj oczko po oczku", body: "Pędzel, wypełnienie i symbole stworzone do schematów dziewiarskich na siatce." },
      { title: "Żakard i fair isle", body: "Pełna paleta kolorów z próbkami włóczek i szybką zamianą kolorów." },
      { title: "Przeliczaj na rozmiary", body: "Skaluj wzór od XS do XXL z zachowaniem proporcji oczek." },
      { title: "Eksport do PDF", body: "Schematy gotowe do druku, z numeracją rzędów, legendą i sumą oczek." },
    ],
    howTitle: "Jak to działa",
    steps: [
      { lead: "Ustaw płótno.", body: "Wybierz liczbę oczek i rzędów; Patterra pokaże gotowe wymiary dla Twojej próbki." },
      { lead: "Zaprojektuj schemat.", body: "Używaj pędzla, palety symboli i kolorów. Linijki i siatka pomagają zachować porządek." },
      { lead: "Przelicz rozmiary.", body: "Otwórz zakładkę z rozmiarami, a Patterra proporcjonalnie przeskaluje schemat." },
      { lead: "Wyeksportuj.", body: "Zapisz jako PDF lub PNG razem z liczbą oczek i legendą." },
    ],
    readyTitle: "Chcesz zaprojektować swój schemat?",
    readyBody: "Patterra działa w całości w przeglądarce. Bez pobierania i bez rejestracji na start.",
    launch: "Uruchom Patterrę →",
  },
  de: {
    title: "Strickmuster-Designer — Strickschriften kostenlos online erstellen | Patterra",
    description:
      "Erstelle Strickschriften kostenlos online. Entwirf Colorwork-, Fair-Isle- und Lace-Muster, rechne sie auf Größen um und exportiere sie als PDF. Ohne Installation.",
    h1: "Strickmuster-Designer",
    intro:
      "Entwirf Strickschriften im Browser – Colorwork, Fair Isle, Lace und Intarsien. Rechne Muster auf Größen um, zähle Maschen automatisch und exportiere druckfertige PDFs. Kostenlos starten, ohne Installation.",
    ctaOpen: "Strickmuster-Designer öffnen →",
    ctaBlog: "Zum Strickblog (auf Englisch)",
    whatTitle: "Das kannst du machen",
    features: [
      { title: "Masche für Masche zeichnen", body: "Pinsel, Füllen und Symbole – gemacht für Strickschriften im Raster." },
      { title: "Colorwork & Fair Isle", body: "Volle Farbpalette mit Garnmustern und schnellem Umfärben." },
      { title: "Auf Größen umrechnen", body: "Skaliere ein Muster von XS bis XXL und behalte die Maschenverhältnisse bei." },
      { title: "Als PDF exportieren", body: "Druckfertige Muster mit Reihenzählung, Legende und Maschensummen." },
    ],
    howTitle: "So funktioniert es",
    steps: [
      { lead: "Lege deine Fläche fest.", body: "Wähle Maschen- und Reihenzahl; Patterra zeigt die fertigen Maße für deine Maschenprobe." },
      { lead: "Entwirf das Muster.", body: "Nutze Pinsel, Symbolpalette und Farben. Lineale und Raster halten alles in Linie." },
      { lead: "Rechne auf Größen um.", body: "Öffne den Größenbereich und Patterra passt das Muster proportional an." },
      { lead: "Exportiere.", body: "Speichere als PDF oder PNG – mit Maschenzahlen und Legende." },
    ],
    readyTitle: "Bereit für dein eigenes Muster?",
    readyBody: "Patterra läuft komplett im Browser. Kein Download, keine Anmeldung zum Start.",
    launch: "Patterra starten →",
  },
  es: {
    title: "Creador de gráficos de punto — diseña patrones online gratis | Patterra",
    description:
      "Crea gráficos de punto online y gratis. Diseña patrones de jacquard, fair isle y calados, adáptalos a varias tallas y expórtalos a PDF. Sin instalar nada.",
    h1: "Creador de gráficos de punto",
    intro:
      "Diseña gráficos de punto en tu navegador: jacquard, fair isle, calados e intarsia. Adapta los patrones a varias tallas, cuenta los puntos automáticamente y exporta PDF listos para imprimir. Empieza gratis, sin instalar nada.",
    ctaOpen: "Abrir el creador de gráficos →",
    ctaBlog: "Leer el blog de punto (en inglés)",
    whatTitle: "Qué puedes hacer",
    features: [
      { title: "Dibuja punto a punto", body: "Pincel, relleno y símbolos pensados para gráficos de punto en cuadrícula." },
      { title: "Jacquard y fair isle", body: "Paleta de colores completa con muestras de lana y cambio rápido de color." },
      { title: "Adapta a varias tallas", body: "Escala un patrón de XS a XXL manteniendo las proporciones de los puntos." },
      { title: "Exporta a PDF", body: "Gráficos listos para imprimir, con número de vueltas, leyenda y total de puntos." },
    ],
    howTitle: "Cómo funciona",
    steps: [
      { lead: "Configura tu lienzo.", body: "Elige el número de puntos y vueltas; Patterra muestra las medidas finales según tu muestra." },
      { lead: "Diseña el gráfico.", body: "Usa el pincel, la paleta de símbolos y los colores. Las reglas y la cuadrícula lo mantienen todo alineado." },
      { lead: "Adapta las tallas.", body: "Abre la zona de tallas y Patterra redimensiona el gráfico de forma proporcional." },
      { lead: "Exporta.", body: "Guarda en PDF o PNG con el recuento de puntos y la leyenda." },
    ],
    readyTitle: "¿Lista para diseñar tu gráfico?",
    readyBody: "Patterra funciona por completo en tu navegador. Sin descargas ni registro para empezar.",
    launch: "Abrir Patterra →",
  },
  tr: {
    title: "Örgü Şeması Oluşturucu — Ücretsiz Çevrimiçi Desen Tasarımı | Patterra",
    description:
      "Çevrimiçi ve ücretsiz örgü şemaları oluştur. Renkli örgü, fair isle ve dantel desenleri tasarla, bedenlere uyarla ve PDF olarak dışa aktar. İndirme gerekmez.",
    h1: "Örgü Şeması Oluşturucu",
    intro:
      "Örgü şemalarını tarayıcında tasarla — renkli örgü, fair isle, dantel ve intarsia. Desenleri bedenlere uyarla, ilmekleri otomatik say ve baskıya hazır PDF'ler dışa aktar. Ücretsiz başla, kurulum yok.",
    ctaOpen: "Şema oluşturucuyu aç →",
    ctaBlog: "Örgü blogunu oku (İngilizce)",
    whatTitle: "Neler yapabilirsin",
    features: [
      { title: "İlmek ilmek çiz", body: "Kareli örgü şemaları için tasarlanmış fırça, doldurma ve sembol araçları." },
      { title: "Renkli örgü ve fair isle", body: "İplik örnekleriyle tam renk paleti ve hızlı renk değiştirme." },
      { title: "Bedenlere uyarla", body: "İlmek oranlarını koruyarak deseni XS–XXL arasında ölçekle." },
      { title: "PDF olarak dışa aktar", body: "Sıra sayıları, açıklama tablosu ve ilmek toplamlarıyla baskıya hazır şemalar." },
    ],
    howTitle: "Nasıl çalışır",
    steps: [
      { lead: "Tuvalini ayarla.", body: "İlmek ve sıra sayısını seç; Patterra örnek ölçüne göre biten boyutları gösterir." },
      { lead: "Şemayı tasarla.", body: "Fırçayı, sembol paletini ve renkleri kullan. Cetveller ve ızgara her şeyi hizalı tutar." },
      { lead: "Bedenlere uyarla.", body: "Beden alanını aç; Patterra şemayı orantılı olarak yeniden boyutlandırır." },
      { lead: "Dışa aktar.", body: "İlmek sayıları ve açıklama tablosuyla birlikte PDF veya PNG olarak kaydet." },
    ],
    readyTitle: "Şemanı tasarlamaya hazır mısın?",
    readyBody: "Patterra tamamen tarayıcında çalışır. Başlamak için indirme veya kayıt gerekmez.",
    launch: "Patterra'yı başlat →",
  },
};
