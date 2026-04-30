import { forwardRef } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  onClick: () => void;
  label: string;
}

/**
 * Top-bar trigger for the yarn-ball menu. Renders a small inline-SVG yarn
 * ball that hints at the full 3D ball without paying the cost of a WebGL
 * canvas at icon size.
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
      <svg
        viewBox="0 0 40 40"
        width="32"
        height="32"
        aria-hidden
        className="pointer-events-none"
      >
        <defs>
          <radialGradient id="yarn-btn-base" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#f3d4b5" />
            <stop offset="60%" stopColor="#d68a64" />
            <stop offset="100%" stopColor="#8a4a30" />
          </radialGradient>
        </defs>
        <circle cx="20" cy="20" r="15" fill="url(#yarn-btn-base)" />
        {/* a few wound strands hinted as ellipses */}
        <g
          fill="none"
          stroke="#7a3a25"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.85"
        >
          <ellipse cx="20" cy="20" rx="14" ry="6" transform="rotate(-25 20 20)" />
          <ellipse cx="20" cy="20" rx="14" ry="9" transform="rotate(15 20 20)" />
          <ellipse cx="20" cy="20" rx="6" ry="14" transform="rotate(-10 20 20)" />
        </g>
        <ellipse cx="15" cy="14" rx="5" ry="3" fill="#fff1de" opacity="0.45" />
      </svg>
    </Button>
  );
});
