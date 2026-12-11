import type { DailyUsage } from './types.ts';

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const isoDay = (d: Date) => d.toISOString().slice(0, 10);

export function isOpenAiConfigured(): boolean {
  return !!process.env.OPENAI_ADMIN_KEY;
}

export function isAnthropicConfigured(): boolean {
  return !!process.env.ANTHROPIC_ADMIN_KEY;
}

async function getJson(url: string, headers: Record<string, string>): Promise<any> {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} from ${new URL(url).host}: ${body.slice(0, 300)}`);
  }
  return res.json();
}

/**
 * OpenAI organization Usage API. Requires an *Admin* key (sk-admin-...), not a normal project key.
 * GET /v1/organization/usage/completions, daily buckets, grouped by model.
 */
export async function fetchOpenAiUsage(days: number): Promise<DailyUsage[]> {
  const key = process.env.OPENAI_ADMIN_KEY;
  if (!key) throw new Error('OPENAI_ADMIN_KEY is not set');

  const start = Math.floor(Date.now() / 1000) - days * 86400;
  const rows = new Map<string, DailyUsage>();
  let page: string | undefined;

  for (let guard = 0; guard < 50; guard++) {
    const qs = new URLSearchParams({ start_time: String(start), bucket_width: '1d', limit: '31' });
    qs.append('group_by', 'model');
    if (page) qs.set('page', page);

    const json = await getJson(`https://api.openai.com/v1/organization/usage/completions?${qs}`, {
      Authorization: `Bearer ${key}`,
    });

    for (const bucket of json.data ?? []) {
      const date = isoDay(new Date(num(bucket.start_time) * 1000));
      for (const r of bucket.results ?? []) {
        const model = r.model || 'unknown';
        const k = `${date}|${model}`;
        const row =
          rows.get(k) ??
          ({ date, provider: 'openai', model, inputTokens: 0, outputTokens: 0, cachedTokens: 0, requests: 0, source: 'api' } as DailyUsage);
        row.inputTokens += num(r.input_tokens);
        row.outputTokens += num(r.output_tokens);
        row.cachedTokens += num(r.input_cached_tokens);
        row.requests += num(r.num_model_requests);
        rows.set(k, row);
      }
    }

    if (json.has_more && json.next_page) page = json.next_page;
    else break;
  }
  return [...rows.values()];
}

/**
 * Anthropic Usage & Cost Admin API. Requires an *Admin* key (sk-ant-admin...), org accounts only.
 * GET /v1/organizations/usage_report/messages, daily buckets, grouped by model.
 */
export async function fetchAnthropicUsage(days: number): Promise<DailyUsage[]> {
  const key = process.env.ANTHROPIC_ADMIN_KEY;
  if (!key) throw new Error('ANTHROPIC_ADMIN_KEY is not set');

  const startingAt = new Date(Date.now() - days * 86400_000);
  startingAt.setUTCHours(0, 0, 0, 0);
  const rows = new Map<string, DailyUsage>();
  let page: string | undefined;

  for (let guard = 0; guard < 50; guard++) {
    const qs = new URLSearchParams({ starting_at: startingAt.toISOString(), bucket_width: '1d', limit: '31' });
    qs.append('group_by[]', 'model');
    if (page) qs.set('page', page);

    const json = await getJson(`https://api.anthropic.com/v1/organizations/usage_report/messages?${qs}`, {
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
    });

    for (const bucket of json.data ?? []) {
      const date = String(bucket.starting_at || '').slice(0, 10);
      if (!date) continue;
      for (const r of bucket.results ?? []) {
        const model = r.model || 'unknown';
        const k = `${date}|${model}`;
        const row =
          rows.get(k) ??
          ({ date, provider: 'anthropic', model, inputTokens: 0, outputTokens: 0, cachedTokens: 0, requests: 0, source: 'api' } as DailyUsage);

        // Field names differ slightly across API versions, so read defensively.
        const cacheRead = num(r.cache_read_input_tokens) || num(r.cache_read_tokens);
        const cacheCreate =
          num(r.cache_creation_input_tokens) ||
          num(r.cache_creation?.ephemeral_5m_input_tokens) + num(r.cache_creation?.ephemeral_1h_input_tokens);
        const uncached = num(r.uncached_input_tokens);

        // Anthropic reports uncached/cache-read/cache-write separately; total input is their sum.
        row.inputTokens += uncached + cacheRead + cacheCreate;
        row.cachedTokens += cacheRead;
        row.outputTokens += num(r.output_tokens);
        row.requests += num(r.request_count) || num(r.server_tool_use?.web_search_requests);
        rows.set(k, row);
      }
    }

    if (json.has_more && json.next_page) page = json.next_page;
    else break;
  }
  return [...rows.values()];
}
