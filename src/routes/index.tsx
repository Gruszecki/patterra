import { createFileRoute } from "@tanstack/react-router";
import { EditorPage } from "@/components/EditorPage";
import { buildHomeHead } from "@/lib/seo-head";

export const Route = createFileRoute("/")({
  head: () => buildHomeHead("en"),
  component: EditorPage,
});
