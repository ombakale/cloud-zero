import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { AiProvider, AiUsageStore, DailyUsage, ProviderBudget, SyncStatus } from './types.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../../data');
const FILE = path.join(DATA_DIR, 'ai-usage.json');

const EMPTY = (): AiUsageStore => ({ api: [], ingest: [], budgets: {}, sync: {} });

class AiUsageDataStore {
  private data: AiUsageStore = EMPTY();

  constructor() {
    try {
      if (fs.existsSync(FILE)) this.data = { ...EMPTY(), ...JSON.parse(fs.readFileSync(FILE, 'utf-8')) };
    } catch (err: any) {
      console.warn('⚠️ Could not read ai-usage store, starting empty:', err.message);
    }
  }

  private save() {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err: any) {
      console.error('❌ Failed to save ai-usage store:', err.message);
    }
  }

  all(): DailyUsage[] {
    return [...this.data.api, ...this.data.ingest];
  }

  hasRealData(): boolean {
    return this.data.api.length + this.data.ingest.length > 0;
  }

  replaceApiRows(provider: AiProvider, rows: DailyUsage[]) {
    this.data.api = [...this.data.api.filter((r) => r.provider !== provider), ...rows];
    this.save();
  }

  addIngest(row: DailyUsage) {
    const hit = this.data.ingest.find((r) => r.date === row.date && r.provider === row.provider && r.model === row.model);
    if (hit) {
      hit.inputTokens += row.inputTokens;
      hit.outputTokens += row.outputTokens;
      hit.cachedTokens += row.cachedTokens;
      hit.requests += row.requests;
    } else {
      this.data.ingest.push(row);
    }
    this.save();
  }

  setSync(provider: AiProvider, status: SyncStatus) {
    this.data.sync[provider] = status;
    this.save();
  }

  getSync() {
    return this.data.sync;
  }

  getBudgets() {
    return this.data.budgets;
  }

  setBudget(provider: AiProvider, budget: ProviderBudget) {
    this.data.budgets[provider] = budget;
    this.save();
  }
}

export const aiUsageStore = new AiUsageDataStore();
