import { useI18n } from "@/hooks/use-i18n";
import { HOME_SEO } from "@/lib/seo-i18n";

/** Screen-reader and search-engine description of the editor, in the page language. */
export function HomeSeoText() {
  const { lang } = useI18n();
  const seo = HOME_SEO[lang];
  return (
    <section className="sr-only" aria-label={seo.about}>
      <h1>{seo.h1}</h1>
      <p>{seo.intro}</p>
      <h2>{seo.h2}</h2>
      <p>{seo.body}</p>
      <h2>{seo.faqTitle}</h2>
      {seo.faq.map((f) => (
        <div key={f.q}>
          <h3>{f.q}</h3>
          <p>{f.a}</p>
        </div>
      ))}
    </section>
  );
}
