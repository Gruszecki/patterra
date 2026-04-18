import { Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function TopBar() {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border/60 bg-card/70 px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl shadow-[var(--shadow-soft)]" style={{ background: "var(--gradient-yarn)" }}>
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <div className="leading-tight">
          <h1 className="font-display text-xl font-semibold text-foreground">Loop & Stitch</h1>
          <p className="text-xs text-muted-foreground">Knitting pattern studio</p>
        </div>
      </div>

      <Button
        className="rounded-full bg-primary px-5 text-primary-foreground shadow-[var(--shadow-soft)] hover:bg-primary/90"
      >
        <Save className="mr-2 h-4 w-4" />
        Save pattern
      </Button>
    </header>
  );
}
