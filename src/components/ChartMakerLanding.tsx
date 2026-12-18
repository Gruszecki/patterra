import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LANGUAGES, type Language } from "@/lib/i18n";
import { LANDING_SEO } from "@/lib/seo-i18n";

function HomeLink({ lang, className, children }: { lang: Language; className: string; children: ReactNode }) {
  if (lang === "en") {
    return (
      <Link to="/" className={className}>
        {children}
      </Link>
    );
  }
  return (
    <Link to="/$lang" params={{ lang }} className={className}>
      {children}
    </Link>
  );
}

export function ChartMakerLanding({ lang }: { lang: Language }) {
  const c = LANDING_SEO[lang];
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <nav className="mb-10 flex flex-wrap items-center justify-between gap-4 text-sm">
          <HomeLink lang={lang} className="text-primary hover:underline">
            ← Patterra
          </HomeLink>
          <div className="flex flex-wrap gap-3">
            {LANGUAGES.map((l) => l.id === "en" ? (
              <Link key={l.id} to="/knitting-chart-maker" hrefLang={l.id} aria-current={lang === l.id ? "page" : undefined} className="text-primary hover:underline">{l.label}</Link>
            ) : (
              <Link key={l.id} to="/$lang/knitting-chart-maker" params={{ lang: l.id }} hrefLang={l.id} aria-current={lang === l.id ? "page" : undefined} className="text-primary hover:underline">{l.label}</Link>
            ))}
          </div>
        </nav>

        <h1 className="font-serif text-4xl font-semibold tracking-tight md:text-5xl">{c.h1}</h1>
        <p className="mt-4 text-lg text-muted-foreground">{c.intro}</p>

        <div className="mt-8 flex flex-wrap gap-3">
          <HomeLink
            lang={lang}
            className="rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            {c.ctaOpen}
          </HomeLink>
          <Link
            to="/blog"
            className="rounded-md border border-border px-5 py-3 text-sm font-semibold hover:bg-muted"
          >
            {c.ctaBlog}
          </Link>
        </div>

        <section className="mt-14 space-y-6">
          <h2 className="font-serif text-2xl font-semibold">{c.whatTitle}</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {c.features.map((f) => (
              <li key={f.title} className="rounded-lg border border-border p-4">
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.body}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14 space-y-4">
          <h2 className="font-serif text-2xl font-semibold">{c.howTitle}</h2>
          <ol className="list-decimal space-y-3 pl-6 text-muted-foreground">
            {c.steps.map((s) => (
              <li key={s.lead}>
                <span className="text-foreground">{s.lead}</span> {s.body}
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14 rounded-lg border border-border bg-muted/30 p-6">
          <h2 className="font-serif text-xl font-semibold">{c.readyTitle}</h2>
          <p className="mt-2 text-muted-foreground">{c.readyBody}</p>
          <HomeLink
            lang={lang}
            className="mt-4 inline-block rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            {c.launch}
          </HomeLink>
        </section>
      </div>
    </main>
  );
}
