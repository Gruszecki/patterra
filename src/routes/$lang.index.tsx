import { createFileRoute, notFound } from "@tanstack/react-router";
import { EditorPage } from "@/components/EditorPage";
import { NotFoundPage } from "@/components/NotFoundPage";
import { NOT_FOUND_HEAD, buildHomeHead } from "@/lib/seo-head";
import { isLocalizedLang } from "@/lib/seo-i18n";

// The editor in a non-English language: /pl, /de, /es, /tr.
export const Route = createFileRoute("/$lang/")({
  loader: ({ params }) => {
    if (!isLocalizedLang(params.lang)) throw notFound();
    return null;
  },
  head: ({ params }) => (isLocalizedLang(params.lang) ? buildHomeHead(params.lang) : NOT_FOUND_HEAD),
  component: EditorPage,
  notFoundComponent: NotFoundPage,
});
