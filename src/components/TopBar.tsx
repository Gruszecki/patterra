import { Save, Sparkles, Undo2, Redo2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

export function TopBar({ onUndo, onRedo, canUndo, canRedo }: Props) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border/60 bg-card/70 px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-2xl shadow-[var(--shadow-soft)]"
          style={{ background: "var(--gradient-yarn)" }}
        >
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <div className="leading-tight">
          <h1 className="font-display text-xl font-semibold text-foreground">Stitchly</h1>
          <p className="text-xs text-muted-foreground">Knitting pattern studio</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
          className="rounded-full border-border/60 bg-card/60 shadow-[var(--shadow-soft)] hover:bg-card disabled:opacity-40"
        >
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
          title="Redo (Ctrl+Shift+Z)"
          className="rounded-full border-border/60 bg-card/60 shadow-[var(--shadow-soft)] hover:bg-card disabled:opacity-40"
        >
          <Redo2 className="h-4 w-4" />
        </Button>
        <Button className="ml-1 rounded-full bg-primary px-5 text-primary-foreground shadow-[var(--shadow-soft)] hover:bg-primary/90">
          <Save className="mr-2 h-4 w-4" />
          Save pattern
        </Button>
      </div>
    </header>
  );
}
