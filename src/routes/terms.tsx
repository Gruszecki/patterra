import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ScrollText } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { LEGAL, TERMS_UPDATED } from "@/lib/legal";
import patterraLogo from "@/assets/patterra-logo.png";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service & Privacy Notice — Patterra" },
      {
        name: "description",
        content:
          "Patterra terms of service and privacy notice: how your saved charts are stored, who can access them, plans, payments, and your data rights.",
      },
      { property: "og:title", content: "Terms of Service & Privacy Notice — Patterra" },
      {
        property: "og:description",
        content:
          "Patterra terms of service and privacy notice: how your saved charts are stored, who can access them, plans, payments, and your data rights.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  const { lang } = useI18n();
  const doc = LEGAL[lang] ?? LEGAL.en;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border/60 bg-card/70 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-3xl items-center gap-3 px-4">
          <img src={patterraLogo} alt="Patterra" className="h-8 w-8 object-contain" />
          <span className="font-display text-base font-semibold">Patterra</span>
          <span className="text-xs text-muted-foreground">· {doc.navLabel}</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-10">
        <div className="mb-8 flex items-start gap-3">
          <div className="rounded-full bg-primary/10 p-2.5 text-primary">
            <ScrollText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold">{doc.title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{doc.subtitle}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {doc.updatedLabel}: {TERMS_UPDATED}
            </p>
          </div>
        </div>

        <div className="space-y-8">
          {doc.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="font-display text-lg font-semibold">{s.heading}</h2>
              {s.paragraphs.map((p, i) => (
                <p key={i} className="mt-2 text-sm leading-relaxed text-foreground/90">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-12 border-t border-border/60 pt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            {doc.backLabel}
          </Link>
        </div>
      </main>
    </div>
  );
}
