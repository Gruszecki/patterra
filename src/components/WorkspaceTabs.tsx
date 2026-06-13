import { PenTool, Shirt, Settings2 } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";

export type WorkspaceTab = "main" | "grading";

interface Props {
  workspace: WorkspaceTab;
  onChange: (next: WorkspaceTab) => void;
  advancedOpen: boolean;
  onToggleAdvanced: () => void;
}

export function WorkspaceTabs({ workspace, onChange, advancedOpen, onToggleAdvanced }: Props) {
  const { t } = useI18n();
  return (
    <div
      role="tablist"
      aria-label={t.workspace.aria}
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
        {t.workspace.chart}
      </button>
      <button
        role="tab"
        type="button"
        aria-selected={workspace === "grading"}
        onClick={() => onChange("grading")}
        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
          workspace === "grading"
            ? "bg-card text-foreground shadow-[var(--shadow-soft)]"
            : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
        }`}
      >
        <Shirt className="h-3.5 w-3.5" />
        {t.workspace.grading}
        <span className="ml-1 rounded-sm bg-primary/15 px-1 py-0.5 text-[9px] font-bold leading-none tracking-wider text-primary">
          BETA
        </span>
      </button>
      <button
        type="button"
        aria-pressed={advancedOpen}
        onClick={onToggleAdvanced}
        className={`ml-auto flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
          advancedOpen
            ? "bg-card text-foreground shadow-[var(--shadow-soft)]"
            : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
        }`}
      >
        <Settings2 className="h-3.5 w-3.5" />
        {t.workspace.advanced}
      </button>
    </div>
  );
}
