import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { ArrowLeft, Copy, Search, Sparkles, User as UserIcon, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { useAuth } from "@/hooks/use-auth";
import {
  listAllPatternsAdmin,
  listAllUsersAdmin,
  getUserPatternsAdmin,
  getUsageStatsAdmin,
  type AdminPattern,
  type AdminUser,
} from "@/lib/admin.functions";
import { renderPatternThumbnail } from "@/lib/pattern-thumbnail";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin — Patterra" },
      { name: "description", content: "Manage Patterra users and review saved knitting charts." },
      { property: "og:title", content: "Admin — Patterra" },
      { property: "og:description", content: "Manage Patterra users and review saved knitting charts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminRoute,
});

const adminQueryClient = new QueryClient();

function AdminRoute() {
  return (
    <QueryClientProvider client={adminQueryClient}>
      <AdminPage />
    </QueryClientProvider>
  );
}

function formatDate(d: string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleString();
}

function AdminPage() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { isAdmin, checked } = useIsAdmin();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      navigate({ to: "/" });
      return;
    }
    if (checked && !isAdmin) {
      navigate({ to: "/" });
    }
  }, [user, loading, checked, isAdmin, navigate]);

  if (loading || !checked) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="flex h-16 items-center justify-between border-b border-border/60 bg-card/70 px-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate({ to: "/" })} aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="font-display text-xl font-semibold">Admin</h1>
        </div>
        <span className="text-xs text-muted-foreground">{user?.email}</span>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <Tabs defaultValue="charts">
          <TabsList>
            <TabsTrigger value="charts">Charts</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="usage">Usage</TabsTrigger>
          </TabsList>
          <TabsContent value="charts" className="mt-6">
            <ChartsTab />
          </TabsContent>
          <TabsContent value="users" className="mt-6">
            <UsersTab />
          </TabsContent>
          <TabsContent value="usage" className="mt-6">
            <UsageTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border/60 bg-card/60 p-4 shadow-[var(--shadow-soft)]">
      <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
    </div>
  );
}

const DETAIL_LABELS: Record<string, string> = {
  brush: "Brush", eraser: "Eraser", fill: "Fill", select: "Selection", text: "Text",
  rectangle: "Rectangle", circle: "Circle", ruler: "Ruler", "guideline-solid": "Solid line tool", "guideline-dashed": "Dashed line tool",
  "region-anchor": "Anchor region", "region-repeat": "Repeat region", "region-growth": "Growth region",
  flip_h: "Flip horizontal", flip_v: "Flip vertical", rotate: "Rotate",
  move_selection: "Move selection", resize_scale: "Resize selection (scale)",
  resize_tile: "Resize selection (tile)", copy: "Copy", paste: "Paste",
  delete_selection: "Delete selection", guideline_solid: "Solid line drawn",
  guideline_dashed: "Dashed line drawn",
  export_looseloop: "LooseLoop PDF exported",
};

const EVENT_LABELS: Record<string, string> = {
  tool_select: "Tool selected",
  action: "Tool actions",
  canvas_resize: "Canvas resized",
  export: "Export opened",
  pattern_save: "Pattern saved",
  quick_tour_open: "Quick Tour opened",
  quick_tour_complete: "Quick Tour completed",
  grading_open: "Sizing (Beta) opened",
  preview_open: "Preview opened",
  template_open: "Template dialog opened",
  template_create: "Template created",
  stitch_fiddle_import: "Stitch Fiddle import",
  contact_open: "Contact opened",
  auth_signin: "Sign-in",
  auth_signup: "Sign-up",
};

function BarRow({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-40 shrink-0 truncate text-sm text-muted-foreground">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted/60">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${max > 0 ? Math.max(2, (value / max) * 100) : 0}%` }}
        />
      </div>
      <span className="w-12 shrink-0 text-right text-sm font-medium tabular-nums">{value}</span>
    </div>
  );
}

function UsageTab() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "usage"],
    queryFn: () => getUsageStatsAdmin(),
  });

  const toolRows = useMemo(
    () =>
      Object.entries(data?.toolCounts30d ?? {}).sort((a, b) => b[1] - a[1]),
    [data],
  );
  const actionRows = useMemo(
    () => Object.entries(data?.actionCounts30d ?? {}).sort((a, b) => b[1] - a[1]),
    [data],
  );
  const featureRows = useMemo(
    () =>
      Object.entries(data?.counts30d ?? {})
        .filter(([event]) => event !== "tool_select" && event !== "action")
        .sort((a, b) => b[1] - a[1]),
    [data],
  );
  const dailyRows = useMemo(
    () => Object.entries(data?.daily ?? {}).sort((a, b) => a[0].localeCompare(b[0])),
    [data],
  );

  if (isLoading) {
    return <div className="py-12 text-center text-muted-foreground">Loading usage stats…</div>;
  }
  if (error) {
    return <div className="py-12 text-center text-destructive">{(error as Error).message}</div>;
  }

  const maxTool = toolRows[0]?.[1] ?? 0;
  const maxFeature = featureRows[0]?.[1] ?? 0;
  const maxDaily = Math.max(0, ...dailyRows.map(([, v]) => v));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Events (30d)" value={data?.totalEvents ?? 0} />
        <StatCard label="Exports (30d)" value={data?.counts30d.export ?? 0} />
        <StatCard label="Saves (30d)" value={data?.counts30d.pattern_save ?? 0} />
        <StatCard label="Sign-ins (30d)" value={data?.counts30d.auth_signin ?? 0} />
      </div>

      <section className="rounded-xl border border-border/60 bg-card/60 p-5 shadow-[var(--shadow-soft)]">
        <h2 className="font-display text-lg font-semibold">Most-used tools (30 days)</h2>
        <p className="mb-4 mt-1 text-xs text-muted-foreground">
          Counts every time a tool becomes active.
        </p>
        <div className="space-y-2.5">
          {toolRows.length === 0 && (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          )}
          {toolRows.map(([tool, count]) => (
            <BarRow key={tool} label={DETAIL_LABELS[tool] ?? tool} value={count} max={maxTool} />
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border/60 bg-card/60 p-5 shadow-[var(--shadow-soft)]">
        <h2 className="font-display text-lg font-semibold">Tool actions (30 days)</h2>
        <p className="mb-4 mt-1 text-xs text-muted-foreground">
          Flips, moves, copy/paste and lines drawn. Repeated moves count once per few seconds.
        </p>
        <div className="space-y-2.5">
          {actionRows.length === 0 && (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          )}
          {actionRows.map(([a, count]) => (
            <BarRow key={a} label={DETAIL_LABELS[a] ?? a} value={count} max={actionRows[0][1]} />
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-border/60 bg-card/60 p-5 shadow-[var(--shadow-soft)]">
        <h2 className="font-display text-lg font-semibold">Feature adoption (30 days)</h2>
        <p className="mb-4 mt-1 text-xs text-muted-foreground">
          7-day counts in parentheses where they differ.
        </p>
        <div className="space-y-2.5">
          {featureRows.length === 0 && (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          )}
          {featureRows.map(([event, count]) => {
            const count7 = data?.counts7d[event] ?? 0;
            return (
              <BarRow
                key={event}
                label={`${EVENT_LABELS[event] ?? event}${count7 !== count ? ` (${count7} / 7d)` : ""}`}
                value={count}
                max={maxFeature}
              />
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-border/60 bg-card/60 p-5 shadow-[var(--shadow-soft)]">
        <h2 className="font-display text-lg font-semibold">Daily activity (30 days)</h2>
        <p className="mb-4 mt-1 text-xs text-muted-foreground">All tracked events per day.</p>
        <div className="flex h-32 items-end gap-1">
          {dailyRows.length === 0 && (
            <p className="text-sm text-muted-foreground">No data yet.</p>
          )}
          {dailyRows.map(([day, count]) => (
            <div
              key={day}
              title={`${day}: ${count} events`}
              className="flex-1 rounded-t bg-primary/80"
              style={{ height: `${maxDaily > 0 ? Math.max(3, (count / maxDaily) * 100) : 0}%` }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function ChartThumb({ pattern, onClick }: { pattern: AdminPattern; onClick: () => void }) {
  const [url, setUrl] = useState<string>("");
  useEffect(() => {
    try {
      setUrl(renderPatternThumbnail(pattern as never, 240));
    } catch {
      setUrl("");
    }
  }, [pattern]);
  return (
    <button
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card/60 text-left shadow-[var(--shadow-soft)] transition hover:shadow-md"
    >
      <div className="flex aspect-square items-center justify-center bg-muted/30 p-2">
        {url ? (
          <img src={url} alt={pattern.name} className="max-h-full max-w-full object-contain" />
        ) : (
          <div className="text-xs text-muted-foreground">no preview</div>
        )}
      </div>
      <div className="border-t border-border/60 p-3">
        <div className="truncate text-sm font-medium">{pattern.name}</div>
        <div className="mt-0.5 truncate text-xs text-muted-foreground">{pattern.user_email ?? pattern.user_id}</div>
        <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{pattern.rows}×{pattern.cols}</span>
          <span>{new Date(pattern.updated_at).toLocaleDateString()}</span>
        </div>
      </div>
    </button>
  );
}

function ChartLightbox({ pattern, onClose }: { pattern: AdminPattern | null; onClose: () => void }) {
  const url = useMemo(() => (pattern ? renderPatternThumbnail(pattern as never, 900) : ""), [pattern]);
  return (
    <Dialog open={!!pattern} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="truncate pr-8">{pattern?.name}</DialogTitle>
        </DialogHeader>
        {pattern ? (
          <div className="space-y-3">
            <div className="flex items-center justify-center rounded-lg bg-muted/30 p-4">
              {url ? (
                <img src={url} alt={pattern.name} className="max-h-[70vh] supports-[height:100dvh]:max-h-[70dvh] max-w-full object-contain" />
              ) : (
                <div className="text-sm text-muted-foreground">Preview unavailable</div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground sm:grid-cols-4">
              <div><span className="font-medium text-foreground">Owner:</span> {pattern.user_email ?? pattern.user_id}</div>
              <div><span className="font-medium text-foreground">Size:</span> {pattern.rows}×{pattern.cols}</div>
              <div><span className="font-medium text-foreground">Created:</span> {formatDate(pattern.created_at)}</div>
              <div><span className="font-medium text-foreground">Updated:</span> {formatDate(pattern.updated_at)}</div>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function ChartsTab() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "patterns"],
    queryFn: () => listAllPatternsAdmin(),
  });
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"updated" | "created" | "name">("updated");
  const [selected, setSelected] = useState<AdminPattern | null>(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    let out = needle
      ? data.filter(
          (p) =>
            p.name.toLowerCase().includes(needle) ||
            (p.user_email ?? "").toLowerCase().includes(needle),
        )
      : data;
    out = [...out].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      const key = sort === "created" ? "created_at" : "updated_at";
      return new Date(b[key]).getTime() - new Date(a[key]).getTime();
    });
    return out;
  }, [data, q, sort]);

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recentCount = data?.filter((p) => new Date(p.created_at).getTime() > sevenDaysAgo).length ?? 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total charts" value={data?.length ?? 0} />
        <StatCard label="Created (7d)" value={recentCount} />
        <StatCard label="Unique owners" value={new Set(data?.map((p) => p.user_id)).size || 0} />
        <StatCard label="Showing" value={filtered.length} />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by chart or email…" className="pl-9" />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="updated">Newest updated</option>
          <option value="created">Newest created</option>
          <option value="name">Name (A–Z)</option>
        </select>
      </div>

      {isLoading ? (
        <div className="py-10 text-center text-muted-foreground">Loading charts…</div>
      ) : error ? (
        <div className="py-10 text-center text-destructive">Failed to load charts</div>
      ) : filtered.length === 0 ? (
        <div className="py-10 text-center text-muted-foreground">No charts.</div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {filtered.map((p) => (
            <ChartThumb key={p.id} pattern={p} onClick={() => setSelected(p)} />
          ))}
        </div>
      )}

      <ChartLightbox pattern={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function UsersTab() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => listAllUsersAdmin(),
  });
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<AdminUser | null>(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    const needle = q.trim().toLowerCase();
    const out = needle
      ? data.filter((u) => (u.email ?? "").toLowerCase().includes(needle) || u.id.includes(needle))
      : data;
    return [...out].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [data, q]);

  const premiumCount = data?.filter((u) => u.tier === "premium").length ?? 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Total users" value={data?.length ?? 0} />
        <StatCard label="Premium" value={premiumCount} />
        <StatCard label="With charts" value={data?.filter((u) => u.pattern_count > 0).length ?? 0} />
        <StatCard label="Showing" value={filtered.length} />
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search users by email…" className="pl-9" />
      </div>

      {isLoading ? (
        <div className="py-10 text-center text-muted-foreground">Loading users…</div>
      ) : error ? (
        <div className="py-10 text-center text-destructive">Failed to load users</div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border/60 bg-card/60 shadow-[var(--shadow-soft)]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead className="text-right">Charts</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Last sign-in</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((u) => (
                <TableRow
                  key={u.id}
                  className="cursor-pointer"
                  onClick={() => setSelected(u)}
                >
                  <TableCell className="font-medium">{u.email ?? "—"}</TableCell>
                  <TableCell>
                    {u.tier === "premium" ? (
                      <Badge className="gap-1"><Sparkles className="h-3 w-3" />Premium</Badge>
                    ) : (
                      <Badge variant="secondary">Free</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">{u.pattern_count}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatDate(u.created_at)}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatDate(u.last_sign_in_at)}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (u.email) {
                          navigator.clipboard.writeText(u.email);
                          toast.success("Email copied");
                        }
                      }}
                      aria-label="Copy email"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <UserDetailDialog user={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function UserDetailDialog({ user, onClose }: { user: AdminUser | null; onClose: () => void }) {
  const { data: patterns } = useQuery({
    queryKey: ["admin", "user-patterns", user?.id],
    queryFn: () => getUserPatternsAdmin({ data: { userId: user!.id } }),
    enabled: !!user,
  });
  const [selected, setSelected] = useState<AdminPattern | null>(null);

  return (
    <Dialog open={!!user} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserIcon className="h-4 w-4" />
            {user?.email ?? user?.id}
          </DialogTitle>
        </DialogHeader>
        {user ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <div><div className="text-xs text-muted-foreground">Plan</div><div>{user.tier} ({user.status})</div></div>
              <div><div className="text-xs text-muted-foreground">Joined</div><div>{formatDate(user.created_at)}</div></div>
              <div><div className="text-xs text-muted-foreground">Last sign-in</div><div>{formatDate(user.last_sign_in_at)}</div></div>
              <div><div className="text-xs text-muted-foreground">Charts</div><div>{user.pattern_count}</div></div>
              <div><div className="text-xs text-muted-foreground">Renews</div><div>{formatDate(user.current_period_end)}</div></div>
              <div className="truncate"><div className="text-xs text-muted-foreground">User ID</div><div className="truncate font-mono text-xs">{user.id}</div></div>
            </div>
            <div>
              <div className="mb-2 text-sm font-medium">Charts</div>
              {patterns && patterns.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {patterns.map((p) => (
                    <ChartThumb key={p.id} pattern={p} onClick={() => setSelected(p)} />
                  ))}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">No charts.</div>
              )}
            </div>
          </div>
        ) : null}
        <ChartLightbox pattern={selected} onClose={() => setSelected(null)} />
      </DialogContent>
    </Dialog>
  );
}
