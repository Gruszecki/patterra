import { createFileRoute } from "@tanstack/react-router";
import { TopBar } from "@/components/TopBar";
import { ToolsSidebar } from "@/components/ToolsSidebar";
import { PatternCanvas } from "@/components/PatternCanvas";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Loop & Stitch — Knitting Pattern Studio" },
      {
        name: "description",
        content: "Design cozy, beautiful knitting patterns in a warm, handmade-inspired studio.",
      },
    ],
  }),
});

function Index() {
  return (
    <div className="flex h-screen flex-col">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <ToolsSidebar />
        <PatternCanvas />
      </div>
    </div>
  );
}
