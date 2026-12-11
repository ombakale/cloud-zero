import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { aiUsageStore } from '../ai-usage/store.ts';
import { estimateCostUsd } from '../ai-usage/pricing.ts';
import { buildSampleUsage } from '../ai-usage/sample.ts';
import {
  fetchAnthropicUsage,
  fetchOpenAiUsage,
  isAnthropicConfigured,
  isOpenAiConfigured,
} from '../ai-usage/providers.ts';
import { PROVIDER_LABELS, type AiProvider, type DailyUsage } from '../ai-usage/types.ts';

const router = Router();
const PROVIDERS: AiProvider[] = ['openai', 'anthropic', 'gemini'];

const isProvider = (p: unknown): p is AiProvider => typeof p === 'string' && (PROVIDERS as string[]).includes(p);
const clampDays = (v: unknown, def = 30) => Math.min(365, Math.max(1, Math.floor(Number(v)) || def));
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

function configured() {
  return {
    openai: { mode: 'api', configured: isOpenAiConfigured(), envVar: 'OPENAI_ADMIN_KEY' },
    anthropic: { mode: 'api', configured: isAnthropicConfigured(), envVar: 'ANTHROPIC_ADMIN_KEY' },
    // Google has no usage-reporting API for the Gemini API, so Gemini data arrives via /ingest.
    gemini: { mode: 'ingest', configured: aiUsageStore.all().some((r) => r.provider === 'gemini'), envVar: 'AI_USAGE_INGEST_KEY' },
  };
}

// --- GET /api/ai-usage/status ------------------------------------------------
router.get('/status', (_req: Request, res: Response) => {
  res.json({
    providers: configured(),
    sync: aiUsageStore.getSync(),
    ingestEnabled: !!process.env.AI_USAGE_INGEST_KEY,
    hasRealData: aiUsageStore.hasRealData(),
  });
});

// --- POST /api/ai-usage/sync?days=30 -----------------------------------------
router.post('/sync', async (req: Request, res: Response) => {
  const days = clampDays(req.query.days, 30);
  const jobs: Array<[AiProvider, () => Promise<DailyUsage[]>, boolean]> = [
    ['openai', () => fetchOpenAiUsage(days), isOpenAiConfigured()],
    ['anthropic', () => fetchAnthropicUsage(days), isAnthropicConfigured()],
  ];

  const results: Record<string, { ok: boolean; rows?: number; error?: string; skipped?: string }> = {};
  for (const [provider, run, enabled] of jobs) {
    if (!enabled) {
      results[provider] = { ok: false, skipped: 'API key not configured' };
      continue;
    }
    try {
      const rows = await run();
      aiUsageStore.replaceApiRows(provider, rows);
      aiUsageStore.setSync(provider, { lastSyncAt: new Date().toISOString(), ok: true, rows: rows.length });
      results[provider] = { ok: true, rows: rows.length };
    } catch (err: any) {
      aiUsageStore.setSync(provider, { lastSyncAt: new Date().toISOString(), ok: false, error: err.message });
      results[provider] = { ok: false, error: err.message };
    }
  }
  res.json({ days, results });
});

// --- GET /api/ai-usage/summary?days=30[&sample=1] ----------------------------
router.get('/summary', (req: Request, res: Response) => {
  const days = clampDays(req.query.days, 30);
  const wantSample = req.query.sample === '1';
  const isSample = wantSample || !aiUsageStore.hasRealData();
  const all = isSample ? buildSampleUsage(Math.max(days, 62)) : aiUsageStore.all();

  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (days - 1)));
  const fromKey = dayKey(from);
  const monthPrefix = dayKey(now).slice(0, 7);
  const rows = all.filter((r) => r.date >= fromKey);

  const cost = (r: DailyUsage) => estimateCostUsd(r.provider, r.model, r.inputTokens, r.outputTokens, r.cachedTokens);

  const totals = { inputTokens: 0, outputTokens: 0, cachedTokens: 0, requests: 0, costUsd: 0, unpricedTokens: 0 };
  const byModel = new Map<string, any>();
  const byDay = new Map<string, any>();
  const byProvider = new Map<AiProvider, any>(
    PROVIDERS.map((p) => [p, { provider: p, label: PROVIDER_LABELS[p], inputTokens: 0, outputTokens: 0, cachedTokens: 0, requests: 0, costUsd: 0, unpricedTokens: 0 }])
  );

  for (const r of rows) {
    const c = cost(r);
    const tok = r.inputTokens + r.outputTokens;
    const bump = (o: any) => {
      o.inputTokens += r.inputTokens;
      o.outputTokens += r.outputTokens;
      o.cachedTokens += r.cachedTokens;
      o.requests += r.requests;
      if (c == null) o.unpricedTokens += tok;
      else o.costUsd += c;
    };
    bump(totals);
    const prov = byProvider.get(r.provider) ?? byProvider.get('openai')!;
    bump(prov);

    const mk = `${r.provider}|${r.model}`;
    if (!byModel.has(mk)) byModel.set(mk, { provider: r.provider, model: r.model, inputTokens: 0, outputTokens: 0, cachedTokens: 0, requests: 0, costUsd: 0, unpricedTokens: 0 });
    bump(byModel.get(mk));

    if (!byDay.has(r.date)) byDay.set(r.date, { date: r.date, openai: 0, anthropic: 0, gemini: 0, other: 0, costUsd: 0 });
    const d = byDay.get(r.date);
    d[r.provider] += tok;
    if (c != null) d.costUsd += c;
  }

  // Fill gaps so the chart has a continuous x-axis.
  const daily: any[] = [];
  for (let i = 0; i < days; i++) {
    const k = dayKey(new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate() + i)));
    daily.push(byDay.get(k) ?? { date: k, openai: 0, anthropic: 0, gemini: 0, other: 0, costUsd: 0 });
  }

  // Month-to-date vs budgets (independent of the selected window).
  const budgets = aiUsageStore.getBudgets();
  const providers = [...byProvider.values()].map((p) => {
    const mtd = all.filter((r) => r.provider === p.provider && r.date.startsWith(monthPrefix));
    const monthTokens = mtd.reduce((s, r) => s + r.inputTokens + r.outputTokens, 0);
    const monthCostUsd = mtd.reduce((s, r) => s + (cost(r) ?? 0), 0);
    const b = budgets[p.provider as AiProvider] ?? {};
    const pctTokens = b.monthlyTokens ? (monthTokens / b.monthlyTokens) * 100 : null;
    const pctUsd = b.monthlyUsd ? (monthCostUsd / b.monthlyUsd) * 100 : null;
    const worst = Math.max(pctTokens ?? 0, pctUsd ?? 0);
    const status = pctTokens == null && pctUsd == null ? 'none' : worst >= 100 ? 'over' : worst >= 80 ? 'warning' : 'ok';
    return { ...p, monthTokens, monthCostUsd, budget: b, pctTokens, pctUsd, budgetStatus: status };
  });

  res.json({
    days,
    isSample,
    generatedAt: new Date().toISOString(),
    pricingNote: 'Costs are estimates from a static price table, not your invoice.',
    totals,
    providers,
    models: [...byModel.values()].sort((a, b) => b.inputTokens + b.outputTokens - (a.inputTokens + a.outputTokens)),
    daily,
    sync: aiUsageStore.getSync(),
    sources: configured(),
  });
});

// --- GET/PUT /api/ai-usage/budgets -------------------------------------------
router.get('/budgets', (_req: Request, res: Response) => res.json(aiUsageStore.getBudgets()));

router.put('/budgets/:provider', (req: Request, res: Response) => {
  const provider = req.params.provider;
  if (!isProvider(provider)) return res.status(400).json({ error: 'Unknown provider' });
  const pos = (v: unknown) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : undefined);
  const budget = { monthlyTokens: pos(req.body?.monthlyTokens), monthlyUsd: pos(req.body?.monthlyUsd) };
  aiUsageStore.setBudget(provider, budget);
  res.json({ provider, budget });
});

// --- POST /api/ai-usage/ingest -----------------------------------------------
// For apps to report their own usage (required for Gemini). Accepts a single event or an array.
// Field names from each vendor's response are accepted as-is, e.g. Gemini's usageMetadata.
function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

const n = (...vals: unknown[]) => {
  for (const v of vals) if (typeof v === 'number' && Number.isFinite(v) && v >= 0) return v;
  return 0;
};

router.post('/ingest', (req: Request, res: Response) => {
  const expected = process.env.AI_USAGE_INGEST_KEY;
  if (!expected) return res.status(503).json({ error: 'Ingest is disabled. Set AI_USAGE_INGEST_KEY on the server.' });
  const given = String(req.headers['x-ingest-key'] || '');
  if (!safeEqual(given, expected)) return res.status(401).json({ error: 'Invalid ingest key' });

  const events = Array.isArray(req.body) ? req.body : [req.body];
  if (events.length > 1000) return res.status(413).json({ error: 'Max 1000 events per request' });

  let accepted = 0;
  const rejected: string[] = [];
  for (const e of events) {
    if (!e || !isProvider(e.provider) || typeof e.model !== 'string' || !e.model) {
      rejected.push('Each event needs provider (openai|anthropic|gemini) and model');
      continue;
    }
    const ts = e.timestamp ? new Date(e.timestamp) : new Date();
    if (Number.isNaN(ts.getTime())) {
      rejected.push(`Invalid timestamp for ${e.model}`);
      continue;
    }
    const u = e.usageMetadata ?? e.usage ?? e;
    aiUsageStore.addIngest({
      date: dayKey(ts),
      provider: e.provider,
      model: e.model,
      inputTokens: n(e.inputTokens, u.promptTokenCount, u.prompt_tokens, u.input_tokens),
      outputTokens: n(e.outputTokens, u.candidatesTokenCount, u.completion_tokens, u.output_tokens),
      cachedTokens: n(e.cachedTokens, u.cachedContentTokenCount, u.cache_read_input_tokens),
      requests: n(e.requests) || 1,
      source: 'ingest',
    });
    accepted++;
  }
  res.status(rejected.length && !accepted ? 400 : 200).json({ accepted, rejected: [...new Set(rejected)] });
});

export default router;
