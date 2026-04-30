import { forwardRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { YarnBallSphere } from "./YarnBallSphere";

interface Props {
  onClick: () => void;
  label: string;
}

/**
 * Top-bar trigger for the yarn-ball menu. Renders a small hand-drawn yarn
 * ball — the same illustration as the full menu sphere, rendered compact.
 */
export const YarnBallButton = forwardRef<HTMLButtonElement, Props>(function YarnBallButton(
  { onClick, label },
  ref,
) {
  return (
    <Button
      ref={ref}
      variant="outline"
      size="icon"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "relative ml-1 h-10 w-10 overflow-hidden rounded-full border-border/60 bg-card/60 p-0 shadow-[var(--shadow-soft)] hover:bg-card",
      )}
    >
      <YarnBallSphere size={36} compact className="pointer-events-none" />
    </Button>
  );
});
