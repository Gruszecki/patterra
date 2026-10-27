import sweaterImg from "@/assets/sweater-template.jpg";
import { useI18n } from "@/hooks/use-i18n";

interface Props {
  onPickSweater: () => void;
}

export function TemplatesGallery({ onPickSweater }: Props) {
  const { t } = useI18n();
  const items = [{ id: "sweater", name: t.workspace.sweater, img: sweaterImg, onPick: onPickSweater }];
  return (
    <div className="flex-1 overflow-auto p-4 sm:p-8">
      <p className="mb-4 text-sm text-muted-foreground">{t.workspace.templatesHint}</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            onClick={it.onPick}
            className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card text-left shadow-[var(--shadow-soft)] transition hover:border-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="aspect-square bg-muted/40 p-2">
              <img src={it.img} alt={it.name} className="h-full w-full object-contain transition group-hover:scale-[1.03]" />
            </div>
            <div className="border-t border-border px-3 py-2 text-sm font-medium text-foreground">{it.name}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
