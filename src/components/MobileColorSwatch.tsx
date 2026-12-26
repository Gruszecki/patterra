import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { createColorLongPress, colorHoldHints } from "@/lib/color-long-press";
import { useI18n } from "@/hooks/use-i18n";

type Props = ComponentProps<"button"> & { onHold: () => void; canRemove: boolean };

export function MobileColorSwatch({ onHold, canRemove, onClick, ...props }: Props) {
  const { lang } = useI18n();
  const holdRef = useRef(onHold);
  holdRef.current = onHold;
  const readyRef = useRef(false);
  const [ready, setReady] = useState(false);
  const press = useMemo(() => createColorLongPress(() => {
    readyRef.current = true;
    setReady(true);
  }), []);
  useEffect(() => () => press.cancel(), [press]);
  return (
    <button
      {...props}
      data-hold-ready={ready}
      title={colorHoldHints[lang] ?? colorHoldHints.en}
      style={{ ...props.style, userSelect: "none", WebkitTouchCallout: "none" }}
      onPointerDown={(e) => {
        readyRef.current = false;
        setReady(false);
        if (canRemove && e.pointerType === "touch" && e.isPrimary) press.start(e.clientX, e.clientY);
        else press.cancel();
      }}
      onPointerMove={(e) => {
        if (press.move(e.clientX, e.clientY)) {
          readyRef.current = false;
          setReady(false);
        }
      }}
      onPointerUp={(e) => {
        press.cancel();
        if (readyRef.current) {
          e.preventDefault();
          readyRef.current = false;
          setReady(false);
          holdRef.current();
        }
      }}
      onPointerCancel={() => {
        press.cancel();
        readyRef.current = false;
        setReady(false);
      }}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        if (press.consumeClick()) { e.preventDefault(); return; }
        onClick?.(e);
      }}
    />
  );
}