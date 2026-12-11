import type { AiProvider } from './types.ts';

/**
 * USD per 1M tokens. These are ESTIMATES used to turn token counts into a dollar figure.
 * Provider prices change and vary by tier/region/batch, so treat the output as approximate
 * and edit this table (or extend it) to match your contract. Matching is by longest prefix
 * of the lowercased model id, so "gpt-4o-2024-08-06" matches "gpt-4o".
 */
interface Price {
  input: number;
  output: number;
  /** Price for cached input tokens. Defaults to 10% of input when omitted. */
  cached?: number;
}

const PRICES: Record<string, Price> = {
  // OpenAI
  'gpt-4o-mini': { input: 0.15, output: 0.6, cached: 0.075 },
  'gpt-4o': { input: 2.5, output: 10, cached: 1.25 },
  'gpt-4.1-nano': { input: 0.1, output: 0.4, cached: 0.025 },
  'gpt-4.1-mini': { input: 0.4, output: 1.6, cached: 0.1 },
  'gpt-4.1': { input: 2, output: 8, cached: 0.5 },
  'o4-mini': { input: 1.1, output: 4.4, cached: 0.275 },
  'o3-mini': { input: 1.1, output: 4.4, cached: 0.55 },
  'o3': { input: 2, output: 8, cached: 0.5 },
  'o1': { input: 15, output: 60, cached: 7.5 },
  // Anthropic
  'claude-opus-4': { input: 15, output: 75, cached: 1.5 },
  'claude-sonnet-4': { input: 3, output: 15, cached: 0.3 },
  'claude-3-7-sonnet': { input: 3, output: 15, cached: 0.3 },
  'claude-3-5-sonnet': { input: 3, output: 15, cached: 0.3 },
  'claude-haiku-4': { input: 1, output: 5, cached: 0.1 },
  'claude-3-5-haiku': { input: 0.8, output: 4, cached: 0.08 },
  'claude-3-haiku': { input: 0.25, output: 1.25, cached: 0.03 },
  // Google Gemini
  'gemini-2.5-pro': { input: 1.25, output: 10, cached: 0.31 },
  'gemini-2.5-flash-lite': { input: 0.1, output: 0.4, cached: 0.025 },
  'gemini-2.5-flash': { input: 0.3, output: 2.5, cached: 0.075 },
  'gemini-2.0-flash-lite': { input: 0.075, output: 0.3 },
  'gemini-2.0-flash': { input: 0.1, output: 0.4, cached: 0.025 },
  'gemini-1.5-pro': { input: 1.25, output: 5, cached: 0.3125 },
  'gemini-1.5-flash': { input: 0.075, output: 0.3, cached: 0.01875 },
};

const SORTED_KEYS = Object.keys(PRICES).sort((a, b) => b.length - a.length);

export function findPrice(model: string): Price | null {
  const id = model.toLowerCase();
  const key = SORTED_KEYS.find((k) => id.startsWith(k));
  return key ? PRICES[key] : null;
}

/**
 * Estimated cost in USD. `cachedTokens` is treated as a subset of `inputTokens`.
 * Returns null when the model is unknown so callers can show "unpriced" instead of $0.
 */
export function estimateCostUsd(
  _provider: AiProvider,
  model: string,
  inputTokens: number,
  outputTokens: number,
  cachedTokens: number
): number | null {
  const p = findPrice(model);
  if (!p) return null;
  const cached = Math.min(cachedTokens, inputTokens);
  const fresh = inputTokens - cached;
  const cachedRate = p.cached ?? p.input * 0.1;
  return (fresh * p.input + cached * cachedRate + outputTokens * p.output) / 1_000_000;
}
