import { forwardRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  onClick: () => void;
  label: string;
}

/**
 * Top-bar trigger for the yarn-ball menu. Renders a small spherical "yarn ball"
 * icon using the same CSS gradients as the full sphere.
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
      <span aria-hidden className="yarn-sphere absolute inset-1 block rounded-full" />
    </Button>
  );
});
