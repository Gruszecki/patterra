import { PenTool, Shirt, Settings2, Eye, LayoutTemplate } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { Button } from "@/components/ui/button";
import type { ReactNode } from "react";

export type WorkspaceTab = "main" | "grading";

interface Props {
  workspace: WorkspaceTab;
  onChange: (next: WorkspaceTab) => void;
  previewOpen: boolean;
  onPreview: () => void;
  advancedOpen: boolean;
  onToggleAdvanced: () => void;
  pieceControls?: ReactNode;
  templatesOpen?: boolean;
  onTemplates?: () => void;
}

export function WorkspaceTabs({ workspace, onChange, previewOpen, onPreview, advancedOpen, onToggleAdvanced, pieceControls, templatesOpen, onTemplates }: Props) {
  const { t } = useI18n();
  return (
    <div
      className="flex flex-wrap items-center gap-1 border-b border-border/60 bg-sidebar/40 px-2 py-1.5 backdrop-blur-sm sm:px-4"
    >
      <div role="tablist" aria-label={t.workspace.aria} className="flex items-center gap-1">
      {onTemplates && (
        <button
          role="tab"
          type="button"
          aria-selected={!!templatesOpen}
          onClick={onTemplates}
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
            templatesOpen
              ? "bg-card text-foreground shadow-[var(--shadow-soft)]"
              : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
          }`}
        >
          <LayoutTemplate className="h-3.5 w-3.5" />
          {t.workspace.templates}
        </button>
      )}
      <button
        role="tab"
        type="button"
        aria-selected={!templatesOpen && !previewOpen && workspace === "main"}
        onClick={() => onChange("main")}
        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
          !templatesOpen && !previewOpen && workspace === "main"
            ? "bg-card text-foreground shadow-[var(--shadow-soft)]"
            : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
        }`}
      >
        <PenTool className="h-3.5 w-3.5" />
        {t.workspace.chart}
      </button>
      <Button variant="ghost" size="sm" role="tab" aria-selected={previewOpen} onClick={onPreview}
        className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${previewOpen ? "bg-card text-foreground shadow-[var(--shadow-soft)]" : "text-muted-foreground hover:bg-card/60 hover:text-foreground"}`}>
        <Eye className="h-3.5 w-3.5" />
        {t.workspace.preview}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        role="tab"
        type="button"
        aria-selected={!previewOpen && workspace === "grading"}
        onClick={() => onChange("grading")}
        className={`hidden items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors md:flex ${
          !previewOpen && workspace === "grading"
            ? "bg-card text-foreground shadow-[var(--shadow-soft)]"
            : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
        }`}
      >
        <Shirt className="h-3.5 w-3.5" />
        {t.workspace.grading}
        <span className="ml-1 rounded-sm bg-primary/15 px-1 py-0.5 text-[9px] font-bold leading-none tracking-wider text-primary">
          BETA
        </span>
      </Button>
      </div>
      {!previewOpen && !templatesOpen && (
      <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-1">
      {pieceControls}
      <Button
        variant="ghost"
        size="sm"
        type="button"
        aria-pressed={advancedOpen}
        onClick={onToggleAdvanced}
        className={`hidden items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition-colors sm:px-3 md:flex ${
          advancedOpen
            ? "bg-card text-foreground shadow-[var(--shadow-soft)]"
            : "text-muted-foreground hover:bg-card/60 hover:text-foreground"
        }`}
      >
        <Settings2 className="h-3.5 w-3.5" />
        {t.workspace.advanced}
      </Button>
      </div>
      )}
    </div>
  );
}
