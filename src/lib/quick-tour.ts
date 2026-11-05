import type { Language } from "@/lib/i18n";
import brushRecording from "@/assets/quick-tour/Brush.mp4.asset.json";
import eraserRecording from "@/assets/quick-tour/Eraser.mp4.asset.json";
import fillRecording from "@/assets/quick-tour/Fill.mp4.asset.json";
import repeatRecording from "@/assets/quick-tour/Repeat.mp4.asset.json";

export const TOUR_TOOLS = ["brush", "eraser", "fill", "select"] as const;
export type TourTool = (typeof TOUR_TOOLS)[number];

export const TOUR_RECORDINGS: Partial<Record<TourTool, string>> = {
  brush: brushRecording.url,
  eraser: eraserRecording.url,
  fill: fillRecording.url,
  select: repeatRecording.url,
};

interface TourCopy {
  title: string;
  intro: string;
  next: string;
  back: string;
  done: string;
  pause: string;
  play: string;
  preview: string;
  tools: Record<TourTool, { title: string; description: string; steps: string[] }>;
}

export const QUICK_TOUR: Record<Language, TourCopy> = {
  en: {
    title: "Quick Tour", intro: "A few stitches. Endless possibilities.",
    next: "Next", back: "Back", done: "Start creating", pause: "Pause preview", play: "Play preview", preview: "Animated preview",
    tools: {
      brush: { title: "Brush", description: "Build your motif, one stitch at a time.", steps: ["Choose a yarn color from the palette.", "Choose Brush, then click or drag across the chart to paint stitches."] },
      eraser: { title: "Eraser", description: "Make room for a new idea.", steps: ["Choose Eraser.", "Click or drag over stitches to clear them back to the background."] },
      fill: { title: "Fill", description: "Change a whole connected area in one click.", steps: ["Choose a yarn color, then Fill.", "Click an area to replace all connected stitches of the same color."] },
      select: { title: "Select & repeat", description: "Turn a small motif into a repeating pattern.", steps: ["In Chart, choose Select and drag a rectangle around your motif.", "Hold Ctrl (⌘ on Mac) while dragging a selection resize handle to repeat the motif across a larger area."] },
    },
  },
  pl: {
    title: "Szybki przewodnik", intro: "Kilka oczek. Nieskończone możliwości.",
    next: "Dalej", back: "Wstecz", done: "Zacznij tworzyć", pause: "Wstrzymaj podgląd", play: "Odtwórz podgląd", preview: "Animowany podgląd",
    tools: {
      brush: { title: "Pędzel", description: "Twórz motyw oczko po oczku.", steps: ["Wybierz kolor włóczki z palety.", "Wybierz Pędzel, a następnie klikaj lub przeciągaj po schemacie, aby malować oczka."] },
      eraser: { title: "Gumka", description: "Zrób miejsce na nowy pomysł.", steps: ["Wybierz Gumkę.", "Klikaj lub przeciągaj po oczkach, aby przywrócić kolor tła."] },
      fill: { title: "Wypełnienie", description: "Zmień cały połączony obszar jednym kliknięciem.", steps: ["Wybierz kolor włóczki, a następnie Wypełnienie.", "Kliknij obszar, aby zmienić wszystkie połączone oczka tego samego koloru."] },
      select: { title: "Zaznacz i powtórz", description: "Zmień mały motyw w powtarzalny wzór.", steps: ["W zakładce Schemat wybierz Zaznacz i przeciągnij prostokąt wokół motywu.", "Przytrzymaj Ctrl (⌘ na Macu) i przeciągnij uchwyt zmiany rozmiaru zaznaczenia, aby powielić motyw na większym obszarze."] },
    },
  },
  de: {
    title: "Kurztour", intro: "Ein paar Maschen. Unendliche Möglichkeiten.",
    next: "Weiter", back: "Zurück", done: "Jetzt gestalten", pause: "Vorschau pausieren", play: "Vorschau abspielen", preview: "Animierte Vorschau",
    tools: {
      brush: { title: "Pinsel", description: "Gestalte dein Motiv, Masche für Masche.", steps: ["Wähle eine Garnfarbe aus der Palette.", "Wähle den Pinsel und klicke oder ziehe über das Diagramm, um Maschen zu malen."] },
      eraser: { title: "Radierer", description: "Schaffe Platz für eine neue Idee.", steps: ["Wähle den Radierer.", "Klicke oder ziehe über Maschen, um sie auf den Hintergrund zurückzusetzen."] },
      fill: { title: "Füllen", description: "Ändere einen zusammenhängenden Bereich mit einem Klick.", steps: ["Wähle eine Garnfarbe und dann Füllen.", "Klicke auf einen Bereich, um alle verbundenen Maschen derselben Farbe zu ersetzen."] },
      select: { title: "Auswählen & wiederholen", description: "Mache aus einem kleinen Motiv ein sich wiederholendes Muster.", steps: ["Wähle im Diagramm Auswählen und ziehe ein Rechteck um dein Motiv.", "Halte Strg (⌘ auf dem Mac) gedrückt und ziehe einen Größenanfasser der Auswahl, um das Motiv auf einer größeren Fläche zu wiederholen."] },
    },
  },
  es: {
    title: "Guía rápida", intro: "Unos puntos. Posibilidades infinitas.",
    next: "Siguiente", back: "Atrás", done: "Empezar a crear", pause: "Pausar vista previa", play: "Reproducir vista previa", preview: "Vista previa animada",
    tools: {
      brush: { title: "Pincel", description: "Crea tu motivo, punto a punto.", steps: ["Elige un color de hilo de la paleta.", "Selecciona Pincel y haz clic o arrastra sobre el gráfico para pintar puntos."] },
      eraser: { title: "Borrador", description: "Haz espacio para una nueva idea.", steps: ["Selecciona Borrador.", "Haz clic o arrastra sobre los puntos para devolverlos al fondo."] },
      fill: { title: "Rellenar", description: "Cambia una zona conectada con un solo clic.", steps: ["Elige un color de hilo y luego Rellenar.", "Haz clic en una zona para reemplazar todos los puntos conectados del mismo color."] },
      select: { title: "Seleccionar y repetir", description: "Convierte un pequeño motivo en un patrón repetido.", steps: ["En Gráfico, elige Seleccionar y arrastra un rectángulo alrededor del motivo.", "Mantén Ctrl (⌘ en Mac) mientras arrastras un control de tamaño de la selección para repetir el motivo en una zona más grande."] },
    },
  },
  tr: {
    title: "Hızlı Tur", intro: "Birkaç ilmek. Sonsuz olasılık.",
    next: "İleri", back: "Geri", done: "Oluşturmaya başla", pause: "Önizlemeyi duraklat", play: "Önizlemeyi oynat", preview: "Animasyonlu önizleme",
    tools: {
      brush: { title: "Fırça", description: "Motifinizi ilmek ilmek oluşturun.", steps: ["Palet'ten bir ip rengi seçin.", "Fırça'yı seçin, ardından ilmekleri boyamak için şema üzerinde tıklayın veya sürükleyin."] },
      eraser: { title: "Silgi", description: "Yeni bir fikre yer açın.", steps: ["Silgi'yi seçin.", "İlmekleri arka plana döndürmek için üzerlerinde tıklayın veya sürükleyin."] },
      fill: { title: "Doldur", description: "Bağlı bir alanın tamamını tek tıklamayla değiştirin.", steps: ["Bir ip rengi seçin, ardından Doldur'u seçin.", "Aynı renkteki tüm bağlı ilmekleri değiştirmek için bir alana tıklayın."] },
      select: { title: "Seç ve tekrarla", description: "Küçük bir motifi tekrarlayan bir modele dönüştürün.", steps: ["Şema'da Seç'i seçin ve motifinizin etrafına bir dikdörtgen sürükleyin.", "Motifi daha geniş bir alana tekrarlamak için seçim boyutlandırma tutamacını sürüklerken Ctrl'ü (Mac'te ⌘) basılı tutun."] },
    },
  },
};