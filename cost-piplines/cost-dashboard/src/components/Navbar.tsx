import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  LayoutGrid,
  BarChart3,
  Layers,
  Box,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { CloudZeroLogo } from "@/components/CloudZeroBrand";

export type Provider = "aws" | "azure";

export interface AccountOption {
  id: string;
  name: string;
  path: string;
  accountId?: string;
  accountName?: string;
}

export interface NavbarProps {
  activeProvider?: Provider;
  onProviderChange?: (provider: Provider) => void;
  months?: string[];
  selectedMonth?: string;
  onMonthChange?: (month: string) => void;
  awsAccounts?: AccountOption[];
  selectedAwsAccount?: string;
  onAwsAccountChange?: (accountId: string) => void;
  azureAccounts?: AccountOption[];
  selectedAzureAccount?: string;
  onAzureAccountChange?: (accountId: string) => void;
}

export function Navbar({
  activeProvider = "aws",
  onProviderChange,
}: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const pathname = location.pathname;
  const isAzureRoute =
    activeProvider === "azure" || pathname.startsWith("/azure");

  const effectiveProvider: Provider =
    isAzureRoute &&
    !pathname.startsWith("/aws") &&
    !pathname.startsWith("/linked-accounts")
      ? "azure"
      : "aws";

  const isMultiCloud = pathname === "/overview";
  const isOverview =
    pathname === "/aws" ||
    pathname === "/dashboard" ||
    pathname === "/azure";
  const isLinkedAccounts =
    pathname.startsWith("/linked-accounts") ||
    pathname.startsWith("/azure/subscriptions") ||
    pathname.startsWith("/azure/linked-accounts");
  const isInventory = pathname.startsWith("/ai-usage");

  const contextSubtitle = isMultiCloud
    ? "Multi-Cloud"
    : isInventory
    ? "Resource Inventory"
    : effectiveProvider === "azure"
    ? "Azure Analytics"
    : "AWS Analytics";

  const initials = (user?.name || user?.email || "OB")
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  const handleSwitchProvider = (provider: Provider) => {
    onProviderChange?.(provider);
    navigate(provider === "azure" ? "/azure" : "/aws");
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItemClass = (active: boolean) =>
    `flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all whitespace-nowrap ${
      active
        ? "bg-card text-indigo-600 shadow-xs ring-1 ring-border/70"
        : "text-muted-foreground hover:text-foreground hover:bg-card/50"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-card/85 backdrop-blur-xl px-4 sm:px-6 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-4">
        {/* Brand + Segmented Nav */}
        <div className="flex items-center gap-5 min-w-0">
          <Link
            to={effectiveProvider === "azure" ? "/azure" : "/aws"}
            className="flex items-center gap-3 group shrink-0"
            title="CloudZero"
          >
            <CloudZeroLogo size="sm" subtitle={contextSubtitle} />
          </Link>

          <nav className="hidden md:flex items-center gap-1 bg-muted/75 p-1 rounded-xl border border-border/70">
            <Link to="/overview" className={navItemClass(isMultiCloud)}>
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Multi-Cloud</span>
            </Link>

            <Link
              to={effectiveProvider === "azure" ? "/azure" : "/aws"}
              className={navItemClass(isOverview)}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Overview</span>
            </Link>

            <Link
              to={
                effectiveProvider === "azure"
                  ? "/azure/subscriptions"
                  : "/linked-accounts"
              }
              className={navItemClass(isLinkedAccounts)}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>
                {effectiveProvider === "azure"
                  ? "Subscriptions"
                  : "Linked Accounts"}
              </span>
            </Link>

            <Link to="/ai-usage" className={navItemClass(isInventory)}>
              <Box className="w-3.5 h-3.5" />
              <span>Inventory</span>
            </Link>
          </nav>
        </div>

        {/* Right Controls: Provider Toggle + User Initials + Logout */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex items-center gap-1 bg-muted/80 p-1 rounded-xl border border-border/70 h-9">
            <button
              type="button"
              onClick={() => handleSwitchProvider("aws")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                effectiveProvider === "aws" && !isMultiCloud
                  ? "bg-card text-indigo-600 shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              <span>AWS</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchProvider("azure")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                effectiveProvider === "azure" && !isMultiCloud
                  ? "bg-card text-sky-600 shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
              <span>Azure</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/overview")}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                isMultiCloud
                  ? "bg-card text-emerald-600 shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>GCP</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate("/connect")}
            title={user?.email || "Connect Cloud Account"}
            className="h-8 w-8 rounded-full bg-[#ece4f8] hover:bg-indigo-100 text-[#2e2466] text-[11px] font-bold flex items-center justify-center transition-colors cursor-pointer ring-1 ring-border/70"
          >
            {initials}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="h-8 w-8 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
