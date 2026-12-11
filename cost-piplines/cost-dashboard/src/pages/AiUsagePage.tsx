import { useCallback, useEffect, useMemo, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CheckCircle2, Cpu, RefreshCw, Info } from "lucide-react";

type ProviderId = "openai" | "anthropic" | "gemini";

interface Totals {
  inputTokens: number;
  outputTokens: number;
  cachedTokens: number;
  requests: number;
  costUsd: number;
  unpricedTokens: number;
}
interface ProviderRow extends Totals {
  provider: ProviderId;
  label: string;
  monthTokens: number;
  monthCostUsd: number;
  budget: { monthlyTokens?: number; monthlyUsd?: number };
  pctTokens: number | null;
  pctUsd: number | null;
  budgetStatus: "none" | "ok" | "warning" | "over";
}
interface ModelRow extends Totals {
  provider: ProviderId;
  model: string;
}
interface Summary {
  days: number;
  isSample: boolean;
  pricingNote: string;
  totals: Totals;
  providers: ProviderRow[];
  models: ModelRow[];
  daily: Array<{ date: string; openai: number; anthropic: number; gemini: number; costUsd: number }>;
  sync: Record<string, { lastSyncAt?: string; ok?: boolean; error?: string }>;
  sources: Record<ProviderId, { mode: "api" | "ingest"; configured: boolean; envVar: string }>;
}

const COLORS: Record<ProviderId, string> = {
  openai: "#10b981",
  anthropic: "#f59e0b",
  gemini: "#60a5fa",
};
const NAMES: Record<ProviderId, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  gemini: "Gemini",
};

const compact = (n: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 }).format(n);
const usd = (n: number) =>
  new Intl.NumberFormat("en", { style: "currency", currency: "USD", maximumFractionDigits: n < 10 ? 2 : 0 }).format(n);

export function AiUsagePage() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/ai-usage/summary?days=${days}`);
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      setData(await res.json());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load usage");
    }
  }, [days]);

  useEffect(() => {
    load();
  }, [load]);

  const sync = async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const res = await fetch(`/api/ai-usage/sync?days=${Math.max(days, 30)}`, { method: "POST" });
      const json = await res.json();
      const parts = Object.entries(json.results ?? {}).map(([p, r]) => {
        const x = r as { ok: boolean; rows?: number; error?: string; skipped?: string };
        return `${NAMES[p as ProviderId] ?? p}: ${x.ok ? `${x.rows} rows` : x.skipped ?? x.error}`;
      });
      setSyncMsg(parts.join(" · "));
      await load();
    } catch (e) {
      setSyncMsg(e instanceof Error ? e.message : "Sync failed");
    } finally {
      setSyncing(false);
    }
  };

  const pie = useMemo(
    () =>
      (data?.providers ?? [])
        .map((p) => ({ name: NAMES[p.provider], value: p.inputTokens + p.outputTokens, id: p.provider }))
        .filter((p) => p.value > 0),
    [data]
  );

  const totalTokens = data ? data.totals.inputTokens + data.totals.outputTokens : 0;

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-[#0a0a0a] text-white font-sans antialiased">
        <Navbar />
        <main className="mx-auto max-w-[1600px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="vision-icon-box h-10 w-10 shrink-0 text-white flex items-center justify-center">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight">AI Token Usage</h1>
                <p className="text-xs text-[#a1a1aa]">OpenAI, Anthropic and Gemini: tokens, estimated cost and budgets</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="rounded-xl border border-white/10 bg-[#141414] px-3 py-2 text-xs font-semibold text-white focus:outline-none"
                title="Time window"
              >
                {[7, 14, 30, 60, 90].map((d) => (
                  <option key={d} value={d} className="bg-[#0a0a0a]">
                    Last {d} days
                  </option>
                ))}
              </select>
              <button
                onClick={sync}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.05] hover:bg-white/[0.1] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
                Sync from providers
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
              Could not load AI usage: {error}. Is the API server running?
            </div>
          )}
          {syncMsg && <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs text-[#a1a1aa]">{syncMsg}</div>}

          {data?.isSample && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <b>Showing sample data.</b> Nothing real has been collected yet. Set <code>OPENAI_ADMIN_KEY</code> and/or{" "}
                <code>ANTHROPIC_ADMIN_KEY</code> on the server and click “Sync from providers”, and send Gemini usage to{" "}
                <code>POST /api/ai-usage/ingest</code>.
              </div>
            </div>
          )}

          {data && (
            <>
              {/* KPIs */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                <Kpi label="Total tokens" value={compact(totalTokens)} />
                <Kpi label="Input tokens" value={compact(data.totals.inputTokens)} />
                <Kpi label="Output tokens" value={compact(data.totals.outputTokens)} />
                <Kpi label="Requests" value={compact(data.totals.requests)} />
                <Kpi
                  label="Est. cost"
                  value={usd(data.totals.costUsd)}
                  hint={data.totals.unpricedTokens > 0 ? `${compact(data.totals.unpricedTokens)} tokens unpriced` : undefined}
                />
              </div>

              {/* Charts */}
              <div className="grid gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                  <h2 className="text-sm font-bold">Daily tokens by provider</h2>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data.daily}>
                        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                        <XAxis dataKey="date" tick={{ fill: "#a1a1aa", fontSize: 10 }} tickFormatter={(d: string) => d.slice(5)} minTickGap={24} />
                        <YAxis tick={{ fill: "#a1a1aa", fontSize: 10 }} tickFormatter={compact} width={48} />
                        <ChartTooltip
                          contentStyle={{ background: "#141414", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }}
                          formatter={(v) => compact(Number(v))}
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        {(Object.keys(COLORS) as ProviderId[]).map((p) => (
                          <Area key={p} type="monotone" dataKey={p} name={NAMES[p]} stackId="1" stroke={COLORS[p]} fill={COLORS[p]} fillOpacity={0.35} />
                        ))}
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
                <Card>
                  <h2 className="text-sm font-bold">Share of tokens</h2>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={pie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                          {pie.map((p) => (
                            <Cell key={p.id} fill={COLORS[p.id]} stroke="none" />
                          ))}
                        </Pie>
                        <ChartTooltip
                          contentStyle={{ background: "#141414", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, fontSize: 12 }}
                          formatter={(v) => compact(Number(v))}
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>

              {/* Providers + budgets */}
              <div className="grid gap-4 md:grid-cols-3">
                {data.providers.map((p) => (
                  <ProviderCard key={p.provider} p={p} source={data.sources[p.provider]} sync={data.sync[p.provider]} onSaved={load} />
                ))}
              </div>

              {/* Models table */}
              <Card className="p-0">
                <div className="p-5 pb-2">
                  <h2 className="text-sm font-bold">Usage by model</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-left text-[10px] uppercase tracking-wider text-[#a1a1aa]">
                        <th className="px-5 py-2">Model</th>
                        <th className="px-3 py-2">Provider</th>
                        <th className="px-3 py-2 text-right">Input</th>
                        <th className="px-3 py-2 text-right">Output</th>
                        <th className="px-3 py-2 text-right">Cached</th>
                        <th className="px-3 py-2 text-right">Requests</th>
                        <th className="px-5 py-2 text-right">Est. cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.models.length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-5 py-6 text-center text-[#a1a1aa]">
                            No usage in this window.
                          </td>
                        </tr>
                      )}
                      {data.models.map((m) => (
                        <tr key={`${m.provider}-${m.model}`} className="border-b border-white/[0.05] hover:bg-white/[0.03]">
                          <td className="px-5 py-2 font-mono">{m.model}</td>
                          <td className="px-3 py-2">
                            <span style={{ color: COLORS[m.provider] }}>{NAMES[m.provider]}</span>
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums">{compact(m.inputTokens)}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{compact(m.outputTokens)}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{compact(m.cachedTokens)}</td>
                          <td className="px-3 py-2 text-right tabular-nums">{compact(m.requests)}</td>
                          <td className="px-5 py-2 text-right tabular-nums">{m.unpricedTokens > 0 && m.costUsd === 0 ? "unpriced" : usd(m.costUsd)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
              <p className="text-[11px] text-[#71717a]">{data.pricingNote}</p>
            </>
          )}
        </main>
      </div>
    </TooltipProvider>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card size="sm">
      <span className="text-[10px] font-bold uppercase tracking-wider text-[#a1a1aa]">{label}</span>
      <span className="text-2xl font-bold tabular-nums">{value}</span>
      {hint && <span className="text-[10px] text-amber-300">{hint}</span>}
    </Card>
  );
}

function ProviderCard({
  p,
  source,
  sync,
  onSaved,
}: {
  p: ProviderRow;
  source?: { mode: "api" | "ingest"; configured: boolean; envVar: string };
  sync?: { lastSyncAt?: string; ok?: boolean; error?: string };
  onSaved: () => void;
}) {
  const [tokens, setTokens] = useState(p.budget.monthlyTokens ? String(p.budget.monthlyTokens) : "");
  const [dollars, setDollars] = useState(p.budget.monthlyUsd ? String(p.budget.monthlyUsd) : "");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await fetch(`/api/ai-usage/budgets/${p.provider}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthlyTokens: Number(tokens) || undefined, monthlyUsd: Number(dollars) || undefined }),
      });
      onSaved();
    } finally {
      setSaving(false);
    }
  };

  const pct = Math.max(p.pctTokens ?? 0, p.pctUsd ?? 0);
  const barColor = p.budgetStatus === "over" ? "#f43f5e" : p.budgetStatus === "warning" ? "#f59e0b" : "#5B4EF5";

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold" style={{ color: COLORS[p.provider] }}>
          {p.label}
        </h3>
        {source?.mode === "ingest" ? (
          <Badge variant="outline" className="text-[10px]">Reported by apps</Badge>
        ) : source?.configured ? (
          <Badge variant="outline" className="text-[10px] text-emerald-300">API connected</Badge>
        ) : (
          <Badge variant="outline" className="text-[10px] text-amber-300">Key not set</Badge>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <Stat label="Tokens (window)" value={compact(p.inputTokens + p.outputTokens)} />
        <Stat label="Est. cost (window)" value={usd(p.costUsd)} />
        <Stat label="Tokens (this month)" value={compact(p.monthTokens)} />
        <Stat label="Est. cost (this month)" value={usd(p.monthCostUsd)} />
      </div>

      {sync?.lastSyncAt && (
        <p className={`text-[10px] ${sync.ok ? "text-[#71717a]" : "text-rose-300"}`}>
          {sync.ok ? `Last synced ${new Date(sync.lastSyncAt).toLocaleString()}` : `Last sync failed: ${sync.error}`}
        </p>
      )}

      <div className="space-y-2 border-t border-white/10 pt-3">
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#a1a1aa]">
          <span>Monthly budget</span>
          {p.budgetStatus === "over" || p.budgetStatus === "warning" ? (
            <span className="flex items-center gap-1" style={{ color: barColor }}>
              <AlertTriangle className="h-3 w-3" /> {pct.toFixed(0)}% used
            </span>
          ) : p.budgetStatus === "ok" ? (
            <span className="flex items-center gap-1 text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> {pct.toFixed(0)}% used
            </span>
          ) : null}
        </div>
        {p.budgetStatus !== "none" && (
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full" style={{ width: `${Math.min(100, pct)}%`, background: barColor }} />
          </div>
        )}
        <div className="flex gap-2">
          <input
            value={tokens}
            onChange={(e) => setTokens(e.target.value)}
            placeholder="Tokens / month"
            inputMode="numeric"
            className="w-full rounded-lg border border-white/10 bg-[#0a0a0a] px-2 py-1.5 text-xs focus:outline-none focus:border-[#5B4EF5]/50"
          />
          <input
            value={dollars}
            onChange={(e) => setDollars(e.target.value)}
            placeholder="USD / month"
            inputMode="decimal"
            className="w-full rounded-lg border border-white/10 bg-[#0a0a0a] px-2 py-1.5 text-xs focus:outline-none focus:border-[#5B4EF5]/50"
          />
          <button
            onClick={save}
            disabled={saving}
            className="shrink-0 rounded-lg bg-[#5B4EF5] px-3 py-1.5 text-xs font-bold text-[#0a0a0a] disabled:opacity-50"
          >
            Save
          </button>
        </div>
      </div>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] text-[#a1a1aa]">{label}</div>
      <div className="text-sm font-bold tabular-nums">{value}</div>
    </div>
  );
}

export default AiUsagePage;
