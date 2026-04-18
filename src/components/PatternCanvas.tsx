export function PatternCanvas() {
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <div
        className="relative flex h-full w-full max-w-5xl items-center justify-center overflow-hidden rounded-3xl border border-border/60 bg-card/70 shadow-[var(--shadow-cozy)] backdrop-blur-sm"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.9 0.018 70 / 0.5) 1px, transparent 1px), linear-gradient(90deg, oklch(0.9 0.018 70 / 0.5) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      >
        <div className="text-center">
          <div
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full shadow-[var(--shadow-soft)]"
            style={{ background: "var(--gradient-warm)" }}
          >
            <span className="text-3xl">🧶</span>
          </div>
          <h2 className="mt-5 font-display text-2xl font-semibold text-foreground">
            Your canvas awaits
          </h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Pick a tool from the side panel and begin weaving your pattern, one cozy stitch at a time.
          </p>
        </div>
      </div>
    </main>
  );
}
