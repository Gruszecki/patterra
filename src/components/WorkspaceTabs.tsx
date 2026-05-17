import { Layers, Sparkles } from "lucide-react";

export type WorkspaceTab = "main" | "grading";

interface Props {
  workspace: WorkspaceTab;
  onChange: (next: WorkspaceTab) => void;
}

export function WorkspaceTabs({ workspace, onChange }: Props) {
  return (
    <div
      role="tablist"
      aria-label="Workspace"
      className="flex items-center gap-1 border-b border-border/60 bg-sidebar/40 px-4 py-1.5 backdrop-blur-sm"
    >
      <button
        role="tab"
        type="button"
        aria-selected={workspace === "main"}
        onClick={() => onChange("main")}
        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
          workspace === "main"
            ? "bg-card text-foreground shadow-[var(--shadow-soft)]"
            : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
        }`}
      >
        <Layers className="h-3.5 w-3.5" />
        Chart
      </button>
      <button
        role="tab"
        type="button"
        aria-selected={workspace === "grading"}
        onClick={() => onChange("grading")}
        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
          workspace === "grading"
            ? "bg-primary/15 text-primary shadow-[var(--shadow-soft)]"
            : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
        }`}
        title="Open a duplicate of this chart for sizing variations"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Grading
      </button>
    </div>
  );
}
