import type { DailyUsage } from './types.ts';

/** Deterministic fake data so the dashboard can be previewed before any keys are configured. */
export function buildSampleUsage(days = 60): DailyUsage[] {
  const models: Array<{ provider: DailyUsage['provider']; model: string; base: number }> = [
    { provider: 'openai', model: 'gpt-4o', base: 900_000 },
    { provider: 'openai', model: 'gpt-4o-mini', base: 2_400_000 },
    { provider: 'openai', model: 'o3', base: 250_000 },
    { provider: 'anthropic', model: 'claude-sonnet-4-20250514', base: 1_100_000 },
    { provider: 'anthropic', model: 'claude-3-5-haiku-20241022', base: 1_800_000 },
    { provider: 'anthropic', model: 'claude-opus-4-20250514', base: 120_000 },
    { provider: 'gemini', model: 'gemini-2.5-pro', base: 700_000 },
    { provider: 'gemini', model: 'gemini-2.5-flash', base: 2_000_000 },
  ];
  const rows: DailyUsage[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    const date = d.toISOString().slice(0, 10);
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6 ? 0.45 : 1;
    models.forEach((m, mi) => {
      const wave = 1 + 0.25 * Math.sin((i + mi * 3) / 4);
      const trend = 1 + (days - i) / (days * 3);
      const input = Math.round(m.base * weekend * wave * trend);
      rows.push({
        date,
        provider: m.provider,
        model: m.model,
        inputTokens: input,
        outputTokens: Math.round(input * 0.28),
        cachedTokens: Math.round(input * 0.3),
        requests: Math.max(1, Math.round(input / 2200)),
        source: 'api',
      });
    });
  }
  return rows;
}
