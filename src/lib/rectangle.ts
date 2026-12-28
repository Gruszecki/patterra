export type ShapeKind = "rectangle" | "circle";
export interface Rectangle { kind?: ShapeKind; x: number; y: number; width: number; height: number; color: string; filled: boolean }
export interface ActiveRectangle { shape: Rectangle; base: (string | null)[][] }
export type RectangleHandle = "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";
// Row spans keep even tiny ellipses connected and symmetric on the cell grid.
export function shapeContains(shape: Rectangle, x: number, y: number): boolean {
  const col = x - shape.x, row = y - shape.y;
  if (col < 0 || row < 0 || col >= shape.width || row >= shape.height) return false;
  if (shape.kind !== "circle") return true;
  const ny = (row + 0.5 - shape.height / 2) / (shape.height / 2);
  const half = Math.max(shape.width % 2 === 0 ? 0.5 : 0, shape.width / 2 * Math.sqrt(Math.max(0, 1 - ny * ny)));
  return Math.abs(col + 0.5 - shape.width / 2) <= half + 1e-9;
}
export function shapePaints(shape: Rectangle, x: number, y: number): boolean {
  return shapeContains(shape, x, y) && (shape.filled ||
    !shapeContains(shape, x - 1, y) || !shapeContains(shape, x + 1, y) ||
    !shapeContains(shape, x, y - 1) || !shapeContains(shape, x, y + 1));
}
export function paintRectangle(base: (string | null)[][], shape: Rectangle) {
  return base.map((row, y) => row.map((value, x) => {
    return shapePaints(shape, x, y) ? shape.color : value;
  }));
}
export function drawRectangle(x: number, y: number, endX: number, endY: number, cols: number, rows: number, color: string, lock: boolean): Rectangle {
  let width = Math.abs(endX - x) + 1;
  let height = Math.abs(endY - y) + 1;
  if (lock) width = height = Math.min(Math.max(width, height), endX < x ? x + 1 : cols - x, endY < y ? y + 1 : rows - y);
  return { x: endX < x ? x - width + 1 : x, y: endY < y ? y - height + 1 : y, width, height, color, filled: true };
}
export function moveRectangle(shape: Rectangle, dx: number, dy: number, cols: number, rows: number): Rectangle {
  return { ...shape, x: Math.max(0, Math.min(cols - shape.width, shape.x + dx)), y: Math.max(0, Math.min(rows - shape.height, shape.y + dy)) };
}
export function resizeRectangle(shape: Rectangle, handle: RectangleHandle, dx: number, dy: number, cols: number, rows: number, lock: boolean): Rectangle {
  const west = handle.includes("w"), east = handle.includes("e"), north = handle.includes("n"), south = handle.includes("s");
  const maxWidth = west ? shape.x + shape.width : cols - shape.x;
  const maxHeight = north ? shape.y + shape.height : rows - shape.y;
  let width = Math.max(1, Math.min(maxWidth, shape.width + (west ? -dx : east ? dx : 0)));
  let height = Math.max(1, Math.min(maxHeight, shape.height + (north ? -dy : south ? dy : 0)));
  if (lock) {
    const scaleX = width / shape.width, scaleY = height / shape.height;
    let scale = east || west ? scaleX : scaleY;
    if ((east || west) && (north || south)) scale = Math.abs(scaleX - 1) > Math.abs(scaleY - 1) ? scaleX : scaleY;
    scale = Math.min(scale, maxWidth / shape.width, maxHeight / shape.height);
    width = Math.max(1, Math.round(shape.width * scale));
    height = Math.max(1, Math.round(shape.height * scale));
  }
  return { ...shape, x: west ? shape.x + shape.width - width : shape.x, y: north ? shape.y + shape.height - height : shape.y, width, height };
}
const labels = {
  en: { rectangle: "Rectangle", filled: "Filled", outline: "Outline", done: "Finish rectangle", resize: "Resize rectangle", remove: "Remove rectangle" },
  pl: { rectangle: "Prostokąt", filled: "Wypełniony", outline: "Obramowanie", done: "Zakończ prostokąt", resize: "Zmień rozmiar prostokąta", remove: "Usuń prostokąt" },
  de: { rectangle: "Rechteck", filled: "Gefüllt", outline: "Umriss", done: "Rechteck abschließen", resize: "Rechteck skalieren", remove: "Rechteck entfernen" },
  es: { rectangle: "Rectángulo", filled: "Relleno", outline: "Contorno", done: "Finalizar rectángulo", resize: "Redimensionar rectángulo", remove: "Eliminar rectángulo" },
  tr: { rectangle: "Dikdörtgen", filled: "Dolu", outline: "Çerçeve", done: "Dikdörtgeni tamamla", resize: "Dikdörtgeni boyutlandır", remove: "Dikdörtgeni kaldır" },
};
export function rectangleLabels(lang: string) { return labels[lang as keyof typeof labels] ?? labels.en; }

// cellAspect is cell width / cell height: equal cell counts are not a visible circle.
export function drawShape(kind: ShapeKind, x: number, y: number, endX: number, endY: number, cols: number, rows: number, color: string, lock: boolean, cellAspect = 1): Rectangle {
  const shape = drawRectangle(x, y, endX, endY, cols, rows, color, kind === "rectangle" && lock);
  if (kind === "rectangle") return shape;
  if (!lock) return { ...shape, kind };
  const maxW = endX < x ? x + 1 : cols - x;
  const maxH = endY < y ? y + 1 : rows - y;
  const diameter = Math.min(Math.max(shape.width * cellAspect, shape.height), maxW * cellAspect, maxH);
  const width = Math.max(1, Math.min(maxW, Math.round(diameter / cellAspect)));
  const height = Math.max(1, Math.min(maxH, Math.round(diameter)));
  return { ...shape, kind, width, height, x: endX < x ? x - width + 1 : x, y: endY < y ? y - height + 1 : y };
}
const circleText = {
  en: { shapes: "Shapes", circle: "Circle", done: "Finish circle", resize: "Resize circle", remove: "Remove circle" },
  pl: { shapes: "Kształty", circle: "Koło", done: "Zakończ koło", resize: "Zmień rozmiar koła", remove: "Usuń koło" },
  de: { shapes: "Formen", circle: "Kreis", done: "Kreis abschließen", resize: "Kreis skalieren", remove: "Kreis entfernen" },
  es: { shapes: "Formas", circle: "Círculo", done: "Finalizar círculo", resize: "Redimensionar círculo", remove: "Eliminar círculo" },
  tr: { shapes: "Şekiller", circle: "Daire", done: "Daireyi tamamla", resize: "Daireyi boyutlandır", remove: "Daireyi kaldır" },
};
export function shapeLabels(lang: string, kind: ShapeKind = "rectangle") {
  const circle = circleText[lang as keyof typeof circleText] ?? circleText.en;
  const rectangle = rectangleLabels(lang);
  return { ...rectangle, shapes: circle.shapes, circle: circle.circle,
    ...(kind === "circle" ? { done: circle.done, resize: circle.resize, remove: circle.remove } : {}) };
}
