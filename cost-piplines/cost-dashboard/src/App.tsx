import { useState, useEffect, useMemo, Component, ReactNode, ErrorInfo } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar, type Provider, type AccountOption } from "@/components/Navbar";
import { KpiCards } from "@/components/KpiCards";
import { DataTables } from "@/components/DataTables";
import { OrganizationGovernanceSection } from "@/components/OrganizationGovernanceSection";
import { ChartsSection } from "@/components/ChartsSection";
import { AzureDashboard } from "@/components/azure/AzureDashboard";
import { useCsv } from "@/lib/useCsv";
import type { MonthTotal, AzureMonthlyTotal } from "@/lib/types";
import {
  CalendarDays,
  ChevronDown,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { AskKiraWidget } from "@/components/CloudZeroBrand";
import { ThemeToggle } from "@/components/ThemeToggle";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center rounded-2xl border border-rose-500/30 bg-rose-500/10 my-8 shadow-lg backdrop-blur-md">
          <h2 className="text-base font-bold text-rose-400 mb-2">
            Something went wrong rendering this section
          </h2>
          <p className="text-xs text-[#a1a1aa] mb-4">
            {this.state.error?.message || "An unexpected error occurred."}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="vision-button-primary px-4 py-2 text-xs font-semibold rounded-xl text-white cursor-pointer"
          >
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const DEFAULT_AWS_ACCOUNTS: AccountOption[] = [
  {
    id: "account-1",
    name: "AWS Account 1 (5076-7238-5186)",
    accountId: "5076-7238-5186",
    accountName: "AWS Account 1",
    path: "/data",
  },
  {
    id: "account-2",
    name: "AWS Account 2 (5131-6780-3309)",
    accountId: "5131-6780-3309",
    accountName: "AWS Account 2",
    path: "/data/accounts/account-2",
  },
];

const DEFAULT_AZURE_ACCOUNTS: AccountOption[] = [
  {
    id: "account-1",
    name: "Coforge Global IT (da60cf86-4c9b-4a5c-b60d-ffcfff067740)",
    accountId: "da60cf86-4c9b-4a5c-b60d-ffcfff067740",
    accountName: "Coforge Global IT",
    path: "/data/azure",
  },
  {
    id: "account-2",
    name: "Coforge Secondary (b727a530-a0d5-4fb8-bd40-d8f9763e97db)",
    accountId: "b727a530-a0d5-4fb8-bd40-d8f9763e97db",
    accountName: "Coforge Secondary",
    path: "/data/azure/accounts/account-2",
  },
];

const formatAwsAccount = (acc: AccountOption): AccountOption => {
  const rawName = (acc.name || "")
    .replace(/\s*\(Primary\)/gi, "")
    .replace(/\s*\(Secondary\)/gi, "")
    .trim();
  let accountName = acc.accountName
    ? acc.accountName
        .replace(/\s*\(Primary\)/gi, "")
        .replace(/\s*\(Secondary\)/gi, "")
        .trim()
    : "";
  let accountId = acc.accountId || "";

  const match = rawName.match(/\(([^)]+)\)/);
  if (match) {
    accountId = match[1];
    accountName = rawName.replace(/\s*\([^)]+\)/, "").trim();
  } else if (!accountName) {
    accountName = rawName;
  }

  return {
    ...acc,
    name: accountId && accountName ? `${accountName} (${accountId})` : rawName,
    accountName: accountName || rawName,
    accountId: accountId || acc.id,
  };
};

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const isAzure =
    location.pathname.startsWith("/azure") ||
    new URLSearchParams(location.search).get("provider") === "azure";
  const [activeProvider, setActiveProvider] = useState<Provider>(
    isAzure ? "azure" : "aws"
  );

  useEffect(() => {
    const isAzureRoute =
      location.pathname.startsWith("/azure") ||
      new URLSearchParams(location.search).get("provider") === "azure";
    setActiveProvider(isAzureRoute ? "azure" : "aws");
  }, [location.pathname, location.search]);

  const [awsAccounts, setAwsAccounts] = useState<AccountOption[]>(DEFAULT_AWS_ACCOUNTS);
  const initialAwsAcc =
    new URLSearchParams(location.search).get("account") || "account-1";
  const [selectedAwsAccount, setSelectedAwsAccount] = useState<string>(initialAwsAcc);
  const [azureAccounts, setAzureAccounts] = useState<AccountOption[]>(DEFAULT_AZURE_ACCOUNTS);
  const [selectedAzureAccount, setSelectedAzureAccount] = useState<string>("account-1");

  // Fetch AWS accounts from API
  useEffect(() => {
    fetch("/api/aws/accounts")
      .then((res) => {
        if (res.ok) return res.json();
        return fetch("/data/accounts.json").then((r) => (r.ok ? r.json() : null));
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const formatted = data.map(formatAwsAccount);
          setAwsAccounts(formatted);
          if (!formatted.some((a) => a.id === selectedAwsAccount)) {
            setSelectedAwsAccount(formatted[0].id);
          }
        }
      })
      .catch(() => {});
  }, []);

  // Fetch Azure accounts from API
  useEffect(() => {
    fetch("/api/azure/accounts")
      .then((res) => {
        if (res.ok) return res.json();
        return fetch("/data/azure/accounts.json").then((r) => (r.ok ? r.json() : null));
      })
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setAzureAccounts(data);
          if (!data.some((a) => a.id === selectedAzureAccount)) {
            setSelectedAzureAccount(data[0].id);
          }
        }
      })
      .catch(() => {});
  }, []);

  const currentAwsAccount = useMemo(() => {
    return awsAccounts.find((a) => a.id === selectedAwsAccount) || awsAccounts[0];
  }, [awsAccounts, selectedAwsAccount]);

  const currentAzureAccount = useMemo(() => {
    return azureAccounts.find((a) => a.id === selectedAzureAccount) || azureAccounts[0];
  }, [azureAccounts, selectedAzureAccount]);

  const awsBasePath = currentAwsAccount?.path || "/data";
  const azureBasePath = currentAzureAccount?.path || "/data/azure";

  // Monthly totals
  const { data: awsMonthly } = useCsv<MonthTotal>(
    `${awsBasePath}/monthly_totals_last_6_months.csv`
  );
  const { data: azureMonthly } = useCsv<AzureMonthlyTotal>(
    `${azureBasePath}/azure_usage_monthly_totals.csv`
  );

  const awsMonths = useMemo(() => {
    const sorted = awsMonthly
      .filter((m) => m && m.Month)
      .map((m) => m.Month)
      .sort();
    return sorted.slice(-6);
  }, [awsMonthly]);

  const azureMonths = useMemo(
    () => azureMonthly.map((m) => m.Month).sort(),
    [azureMonthly]
  );

  const months = activeProvider === "aws" ? awsMonths : azureMonths;
  const [selectedMonth, setSelectedMonth] = useState<string>("");

  useEffect(() => {
    if (months.length > 0 && !months.includes(selectedMonth)) {
      setSelectedMonth(months[months.length - 1]);
    }
  }, [months, selectedMonth]);

  const handleProviderChange = (provider: Provider) => {
    setActiveProvider(provider);
    setSelectedMonth("");
  };

  const formatMonthName = (mStr: string) => {
    if (!mStr) return "Latest Billing Period";
    const [year, month] = mStr.split("-");
    const date = new Date(Number(year), Number(month) - 1, 1);
    return date.toLocaleString("default", { month: "long", year: "numeric" });
  };

  const [controlsOpen, setControlsOpen] = useState(false);

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-[#FCFCFE] text-[#14142B] font-sans antialiased selection:bg-[#5B4EF5] selection:text-white relative">
        {/* Top Navbar */}
        <Navbar
          activeProvider={activeProvider}
          onProviderChange={handleProviderChange}
        />

        {/* Floating "Controls" Pill (left edge, matching CloudZero screenshot) */}
        <div className="fixed left-3 top-[68px] z-40">
          <button
            type="button"
            onClick={() => setControlsOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full bg-white border border-[#ECEAF5] hover:border-[#D7D2FE] px-3 py-1.5 text-[11.5px] font-semibold text-[#14142B] shadow-[0_4px_14px_rgba(20,20,43,0.07)] transition-all cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#5B4EF5]" />
            <span>Controls</span>
          </button>

          {controlsOpen && (
            <div className="mt-2 w-64 rounded-2xl bg-white border border-[#ECEAF5] p-4 shadow-[0_18px_40px_-12px_rgba(20,20,43,0.16)] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#14142B]">
                  Workspace Controls
                </span>
                <button
                  type="button"
                  onClick={() => setControlsOpen(false)}
                  className="text-[#9E9DAE] hover:text-[#14142B] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {months.length > 0 && (
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#6E6D7A] mb-1">
                    Reporting Period
                  </label>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF9FD] border border-[#E5E3F1] px-2.5 py-1.5 text-xs font-semibold text-[#14142B] outline-none"
                  >
                    {months.map((m) => (
                      <option key={m} value={m}>
                        {formatMonthName(m)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-medium text-[#6E6D7A]">Theme</span>
                <ThemeToggle />
              </div>
            </div>
          )}
        </div>

        {/* ================================================================= */}
        {/* MAIN ANALYTICS DASHBOARD BODY                                     */}
        {/* ================================================================= */}
        <main className="mx-auto max-w-[1600px] space-y-6 px-4 py-5 sm:px-6 lg:px-8">
          {/* Hero Spend & Governance Banner Card */}
          <div className="relative overflow-hidden rounded-[18px] bg-white border border-[#ECEAF5] shadow-[0_2px_14px_rgba(20,20,43,0.03)]">
            {/* Top Indigo-Purple Gradient Accent Bar */}
            <div
              className="h-[3.5px] w-full"
              style={{
                background:
                  "linear-gradient(90deg, #7C6BFF 0%, #5B4EF5 50%, #818CF8 100%)",
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              {/* Left: [AWS] Spend & Governance Overview */}
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-bold text-[#5B4EF5] tracking-tight">
                    [{activeProvider === "aws" ? "AWS" : "AZURE"}]
                  </span>
                  <h1 className="text-[16px] font-bold tracking-tight text-[#14142B]">
                    Spend &amp; Governance Overview
                  </h1>
                </div>
                <p className="text-[12px] text-[#6E6D7A] mt-0.5">
                  Active scope &middot;{" "}
                  {activeProvider === "aws"
                    ? currentAwsAccount?.accountName ||
                      currentAwsAccount?.name ||
                      "AWS Account 1 (Primary)"
                    : currentAzureAccount?.accountName ||
                      currentAzureAccount?.name ||
                      "Azure Subscription (Primary)"}
                </p>
              </div>

              {/* Right: Account Dropdown Pill + Reporting Period Pill */}
              <div className="flex flex-wrap items-center gap-2.5">
                {months.length > 0 && (
                  <div className="relative flex items-center gap-1.5 rounded-full bg-[#FAF9FD] border border-[#E5E3F1] px-3.5 py-1.5 text-xs font-semibold text-[#14142B]">
                    <CalendarDays className="h-3.5 w-3.5 text-[#5B4EF5] shrink-0" />
                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className="appearance-none bg-transparent pr-4 text-xs font-semibold text-[#14142B] focus:outline-none cursor-pointer"
                      title="Select Billing Month"
                    >
                      {months.map((m) => (
                        <option key={m} value={m}>
                          {formatMonthName(m)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6E6D7A]" />
                  </div>
                )}

                {activeProvider === "aws" && awsAccounts.length > 0 && (
                  <div className="relative flex items-center rounded-full bg-[#FAF9FD] border border-[#E5E3F1] px-4 py-1.5">
                    <select
                      value={selectedAwsAccount}
                      onChange={(e) => setSelectedAwsAccount(e.target.value)}
                      className="appearance-none bg-transparent pr-5 text-xs font-semibold text-[#14142B] focus:outline-none cursor-pointer"
                      title="Select AWS Account"
                    >
                      {awsAccounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.accountName || acc.name} ({acc.id})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6E6D7A]" />
                  </div>
                )}

                {activeProvider === "azure" && azureAccounts.length > 0 && (
                  <div className="relative flex items-center rounded-full bg-[#FAF9FD] border border-[#E5E3F1] px-4 py-1.5">
                    <select
                      value={selectedAzureAccount}
                      onChange={(e) => setSelectedAzureAccount(e.target.value)}
                      className="appearance-none bg-transparent pr-5 text-xs font-semibold text-[#14142B] focus:outline-none cursor-pointer max-w-[240px] truncate"
                      title="Select Azure Account"
                    >
                      {azureAccounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.accountName || acc.name} ({acc.id})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6E6D7A]" />
                  </div>
                )}
              </div>
            </div>
          </div>

          <ErrorBoundary>
            {activeProvider === "aws" ? (
              <>
                <KpiCards selectedMonth={selectedMonth} basePath={awsBasePath} />
                <ChartsSection selectedMonth={selectedMonth} basePath={awsBasePath} />
                <DataTables selectedMonth={selectedMonth} basePath={awsBasePath} />
                <OrganizationGovernanceSection
                  selectedMonth={selectedMonth}
                  basePath={awsBasePath}
                />
              </>
            ) : (
              <AzureDashboard selectedMonth={selectedMonth} basePath={azureBasePath} />
            )}
          </ErrorBoundary>
        </main>

        <AskKiraWidget />
      </div>
    </TooltipProvider>
  );
}
