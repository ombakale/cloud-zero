export type AiProvider = 'openai' | 'anthropic' | 'gemini' | 'other';

/** One day of usage for one provider + model. This is the unit everything is aggregated on. */
export interface DailyUsage {
  date: string; // YYYY-MM-DD (UTC)
  provider: AiProvider;
  model: string;
  inputTokens: number;
  outputTokens: number;
  cachedTokens: number; // subset of input tokens served from / written to cache
  requests: number;
  source: 'api' | 'ingest';
}

export interface ProviderBudget {
  monthlyTokens?: number;
  monthlyUsd?: number;
}

export interface SyncStatus {
  lastSyncAt?: string;
  ok?: boolean;
  error?: string;
  rows?: number;
}

export interface AiUsageStore {
  /** Rows pulled from provider usage APIs. Replaced per provider on every sync. */
  api: DailyUsage[];
  /** Rows received through POST /ingest. Accumulated. */
  ingest: DailyUsage[];
  budgets: Partial<Record<AiProvider, ProviderBudget>>;
  sync: Partial<Record<AiProvider, SyncStatus>>;
}

export const PROVIDER_LABELS: Record<AiProvider, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic (Claude)',
  gemini: 'Google Gemini',
  other: 'Other',
};
