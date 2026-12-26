export function createColorLongPress(onHold: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let start: { x: number; y: number } | null = null;
  let held = false;
  const cancel = () => {
    clearTimeout(timer);
    timer = undefined;
    start = null;
  };
  return {
    start(x: number, y: number) {
      cancel();
      held = false;
      start = { x, y };
      timer = setTimeout(() => {
        timer = undefined;
        held = true;
        onHold();
      }, 500);
    },
    move(x: number, y: number) {
      if (start && Math.hypot(x - start.x, y - start.y) > 8) {
        cancel();
        held = false;
        return true;
      }
      return false;
    },
    cancel,
    consumeClick() {
      const result = held;
      held = false;
      return result;
    },
  };
}

export const colorHoldHints: Record<string, string> = {
  en: "Touch and hold a color to remove it",
  pl: "Przytrzymaj kolor, aby go usunąć",
  de: "Farbe gedrückt halten, um sie zu entfernen",
  es: "Mantén pulsado un color para quitarlo",
  tr: "Kaldırmak için bir renge basılı tutun",
};