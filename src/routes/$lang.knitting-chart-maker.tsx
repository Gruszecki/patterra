import { createFileRoute, notFound } from "@tanstack/react-router";
import { ChartMakerLanding } from "@/components/ChartMakerLanding";
import { NotFoundPage } from "@/components/NotFoundPage";
import { NOT_FOUND_HEAD, buildLandingHead } from "@/lib/seo-head";
import { isLocalizedLang } from "@/lib/seo-i18n";

export const Route = createFileRoute("/$lang/knitting-chart-maker")({
  loader: ({ params }) => {
    if (!isLocalizedLang(params.lang)) throw notFound();
    return null;
  },
  head: ({ params }) => (isLocalizedLang(params.lang) ? buildLandingHead(params.lang) : NOT_FOUND_HEAD),
  component: LocalizedLandingPage,
  notFoundComponent: NotFoundPage,
});

function LocalizedLandingPage() {
  const { lang } = Route.useParams();
  return isLocalizedLang(lang) ? <ChartMakerLanding lang={lang} /> : <NotFoundPage />;
}
