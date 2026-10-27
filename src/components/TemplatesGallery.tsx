import { useI18n } from "@/hooks/use-i18n";
import { GALLERY_TEMPLATE_KINDS, type TemplateKind } from "@/lib/garment-templates";
import { templateStrings } from "@/lib/garment-templates-i18n";
import { TEMPLATE_IMAGES } from "@/lib/template-images";

interface Props {
  onPick: (kind: TemplateKind) => void;
}

export function TemplatesGallery({ onPick }: Props) {
  const { t, lang } = useI18n();
  const s = templateStrings(lang);
  return (
    <div className="flex-1 overflow-auto p-4 sm:p-8">
      <p className="mb-4 text-sm text-muted-foreground">{t.workspace.templatesHint}</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {GALLERY_TEMPLATE_KINDS.map((kind) => (
          <button
            key={kind}
            type="button"
            onClick={() => onPick(kind)}
            className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card text-left shadow-[var(--shadow-soft)] transition hover:border-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="aspect-square bg-muted/40 p-2">
              <img src={TEMPLATE_IMAGES[kind]} alt={s.kinds[kind].name} loading="lazy" className={`h-full w-full transition ${kind === "sweater" ? "object-cover scale-[1.35] group-hover:scale-[1.4]" : "object-contain group-hover:scale-[1.03]"}`} />
            </div>
            <div className="border-t border-border px-3 py-2 text-sm font-medium text-foreground">{s.kinds[kind].name}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
