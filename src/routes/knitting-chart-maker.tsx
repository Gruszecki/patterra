import { createFileRoute } from "@tanstack/react-router";
import { ChartMakerLanding } from "@/components/ChartMakerLanding";
import { buildLandingHead } from "@/lib/seo-head";

export const Route = createFileRoute("/knitting-chart-maker")({
  head: () => buildLandingHead("en"),
  component: KnittingChartMakerPage,
});

function KnittingChartMakerPage() {
  return <ChartMakerLanding lang="en" />;
}
