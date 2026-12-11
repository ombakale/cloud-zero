import { useEffect, useMemo, useState } from "react";
import { useCsv } from "@/lib/useCsv";
import type { MomChange, BudgetOverviewRow, GovernanceSummary } from "@/lib/types";
import {
  ShieldCheck,
  Building2,
  PieChart,
  DollarSign,
  Wallet,
  Calendar,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

const fmt = (n: unknown) => {
  const num = typeof n === "number" ? n : Number(n || 0);
  const safe = isNaN(num) ? 0 : num;
  return `$${safe.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

interface KpiCardsProps {
  selectedMonth: string;
  basePath?: string;
}

export function KpiCards({ selectedMonth, basePath = "/data" }: KpiCardsProps) {
  const { data: mom } = useCsv<MomChange>(`${basePath}/mom_change.csv`);
  const { data: budgets } = useCsv<BudgetOverviewRow>(
    `${basePath}/budgets_overview.csv`
  );
  const [summary, setSummary] = useState<GovernanceSummary | null>(null);

  useEffect(() => {
    let active = true;
    let account = "account-1";
    const accountMatch = basePath.match(/accounts\/([^/]+)/);
    if (accountMatch) account = accountMatch[1];

    const monthParam = selectedMonth
      ? `&month=${encodeURIComponent(selectedMonth)}`
      : "";
    fetch(
      `/api/aws/dataset/governance_summary?account=${encodeURIComponent(
        account
      )}${monthParam}`
    )
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (!active || !data) return;
        setSummary(Array.isArray(data) ? data[0] : data);
      })
      .catch(() => {
        fetch(`${basePath}/governance_summary.json`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (active && data) setSummary(data);
          })
          .catch(() => {
            if (active) setSummary(null);
          });
      });

    return () => {
      active = false;
    };
  }, [basePath, selectedMonth]);

  const activeRow = useMemo(() => {
    if (!mom || mom.length === 0) return null;
    if (!selectedMonth) return mom[mom.length - 1];
    return mom.find((x) => x && x.Month === selectedMonth) || mom[mom.length - 1];
  }, [mom, selectedMonth]);

  const totalBudget = useMemo(() => {
    if (!budgets || budgets.length === 0) return 0;
    return budgets.reduce(
      (sum, b) => sum + Number(b?.Limit ?? b?.["Budget Limit"] ?? 0),
      0
    );
  }, [budgets]);

  const currentTotal = Number(activeRow?.["Total Cost"]) || 0;
  const prevTotal = Number(activeRow?.["Previous Month Cost"]) || 0;
  const pctChange = Number(activeRow?.["MoM % Change"]) || 0;

  const totalAccounts = summary?.totalAccounts ?? 0;
  const activeAccounts = summary?.activeAccounts ?? 0;
  const closedAccounts = summary?.closedAccounts ?? 0;
  const withBudget = summary?.accountsWithBudgets ?? 0;
  const noBudget = summary?.accountsWithoutBudgets ?? 0;
  const coveragePct =
    summary?.coveragePercent ??
    (totalAccounts > 0 ? Math.round((withBudget / totalAccounts) * 100) : 0);
  const uncovPct = Math.max(0, 100 - Math.round(coveragePct));
  const suspendedCount = summary?.suspendedChargingCount ?? 0;
  const suspendedSpend = summary?.suspendedSpendTotal ?? 0;

  const periodLabel = useMemo(() => {
    if (!selectedMonth) return "Current Month";
    const [year, month] = selectedMonth.split("-");
    const d = new Date(Number(year), Number(month) - 1, 1);
    return isNaN(d.getTime())
      ? selectedMonth
      : d.toLocaleString("default", { month: "short", year: "numeric" });
  }, [selectedMonth]);

  return (
    <section className="space-y-4">
      {/* Section Header matching Obscura CloudZero screenshot */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-[#ece4f8] border border-indigo-500/20 flex items-center justify-center text-indigo-600 shrink-0">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-[15.5px] font-bold tracking-tight text-foreground">
              AWS Organization &amp; Budget Governance
            </h2>
            <p className="text-[11.5px] text-muted-foreground">
              Account inventory, budget enforcement, and unbudgeted financial exposure
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-card border border-border px-3.5 py-1.5 text-[11.5px] font-semibold text-foreground">
          Reporting Period: <span className="text-indigo-600 font-mono">{periodLabel}</span>
        </div>
      </div>

      {/* 7-Column KPI Cards Row */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {/* 1. ORG ACCOUNTS */}
        <div className="cz-kpi-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6D7A] truncate">
              ORG ACCOUNTS
            </span>
            <span className="h-6 w-6 rounded-lg bg-[#F1EFFF] text-[#5B4EF5] flex items-center justify-center shrink-0">
              <Building2 className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 text-[22px] font-bold tracking-tight text-[#14142B] tabular-nums">
            {totalAccounts > 0 ? totalAccounts : "—"}
          </div>
          <div className="mt-3 pt-2 border-t border-[#F0EEF8] flex items-center justify-between text-[11px]">
            <span className="text-[#10B981] font-medium flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              {activeAccounts} active
            </span>
            <span className="text-[#9E9DAE]">{closedAccounts} closed</span>
          </div>
        </div>

        {/* 2. BUDGET COVERAGE */}
        <div className="cz-kpi-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6D7A] truncate">
              BUDGET COVERAGE
            </span>
            <span className="h-6 w-6 rounded-lg bg-[#ECFDF5] text-[#10B981] flex items-center justify-center shrink-0">
              <PieChart className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[22px] font-bold tracking-tight text-[#14142B] tabular-nums">
              {Math.round(coveragePct)}%
            </span>
            <span className="text-[11px] font-medium text-[#9E9DAE] tabular-nums">
              {withBudget}/{totalAccounts}
            </span>
          </div>
          <div className="mt-3 pt-2 border-t border-[#F0EEF8] flex items-center justify-between text-[11px]">
            <span className="text-[#10B981] font-medium">{withBudget} with budget</span>
            <span className="text-[#F59E0B] font-medium">{noBudget} no budget</span>
          </div>
        </div>

        {/* 3. CURRENT MONTH SPEND */}
        <div className="cz-kpi-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6D7A] truncate">
              CURRENT MONTH S...
            </span>
            <span className="h-6 w-6 rounded-lg bg-[#EFF6FF] text-[#3B82F6] flex items-center justify-center shrink-0">
              <DollarSign className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 text-[22px] font-bold tracking-tight text-[#14142B] tabular-nums">
            {fmt(currentTotal)}
          </div>
          <div className="mt-3 pt-2 border-t border-[#F0EEF8] text-[11px] text-[#6E6D7A]">
            Total AWS pro-rated
          </div>
        </div>

        {/* 4. TOTAL BUDGET */}
        <div className="cz-kpi-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6D7A] truncate">
              TOTAL BUDGET
            </span>
            <span className="h-6 w-6 rounded-lg bg-[#F5F3FF] text-[#7C3AED] flex items-center justify-center shrink-0">
              <Wallet className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 text-[22px] font-bold tracking-tight text-[#14142B] tabular-nums">
            {fmt(totalBudget)}
          </div>
          <div className="mt-3 pt-2 border-t border-[#F0EEF8] flex items-center justify-between text-[11px]">
            <span className="text-[#6E6D7A]">Limits in force</span>
            <span className="text-[#E11D48] font-semibold">Uncov: {uncovPct}%</span>
          </div>
        </div>

        {/* 5. PREVIOUS PERIOD */}
        <div className="cz-kpi-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6D7A] truncate">
              PREVIOUS PERIOD
            </span>
            <span className="h-6 w-6 rounded-lg bg-[#F1F5F9] text-[#475569] flex items-center justify-center shrink-0">
              <Calendar className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 text-[22px] font-bold tracking-tight text-[#14142B] tabular-nums">
            {prevTotal > 0 ? fmt(prevTotal) : "—"}
          </div>
          <div className="mt-3 pt-2 border-t border-[#F0EEF8] text-[11px] text-[#6E6D7A]">
            Prior month total
          </div>
        </div>

        {/* 6. MOM VARIANCE */}
        <div className="cz-kpi-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6D7A] truncate">
              MOM VARIANCE
            </span>
            <span className="h-6 w-6 rounded-lg bg-[#FFF1F2] text-[#E11D48] flex items-center justify-center shrink-0">
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 text-[22px] font-bold tracking-tight text-[#E11D48] tabular-nums">
            {activeRow
              ? `${pctChange > 0 ? "+" : ""}${pctChange.toFixed(1)}%`
              : "—"}
          </div>
          <div className="mt-3 pt-2 border-t border-[#F0EEF8] text-[11px] text-[#6E6D7A]">
            {pctChange >= 0 ? "Increased vs prior" : "Decreased vs prior"}
          </div>
        </div>

        {/* 7. SUSPENDED LEAKAGE */}
        <div className="cz-kpi-card p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#6E6D7A] truncate">
              SUSPENDED LEAKA...
            </span>
            <span className="h-6 w-6 rounded-lg bg-[#F1F5F9] text-[#64748B] flex items-center justify-center shrink-0">
              <AlertTriangle className="h-3.5 w-3.5" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-[22px] font-bold tracking-tight text-[#14142B] tabular-nums">
              {suspendedCount}
            </span>
            <span className="text-[11px] text-[#6E6D7A]">still charging</span>
          </div>
          <div className="mt-3 pt-2 border-t border-[#F0EEF8] flex items-center justify-between text-[11px]">
            <span className="text-[#6E6D7A]">Historical Total:</span>
            <span className="text-[#E11D48] font-semibold tabular-nums">
              {fmt(suspendedSpend)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
