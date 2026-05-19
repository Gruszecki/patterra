import { PenTool, Shirt } from "lucide-react";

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
        <PenTool className="h-3.5 w-3.5" />
        Chart
      </button>
      <button
        role="tab"
        type="button"
        aria-selected={false}
        aria-disabled={true}
        disabled
        onClick={(e) => e.preventDefault()}
        className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground/60 cursor-not-allowed"
        title="Grading is coming soon"
      >
        <Shirt className="h-3.5 w-3.5" />
        Grading
        <span className="ml-1 rounded-full bg-muted/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          Coming soon
        </span>
      </button>
    </div>
  );
}
