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
    ? "AI Inventory"
    : effectiveProvider === "azure"
    ? "Azure Analytics"
    : "AWS Analytics";

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "OB";

  const handleSwitchProvider = (provider: Provider) => {
    onProviderChange?.(provider);
    navigate(provider === "azure" ? "/azure" : "/aws");
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#ECEAF5] dark:border-white/10 bg-white/95 dark:bg-[#0d0d16]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1640px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: CloudZero Logo + Context Subtitle */}
        <div className="flex items-center gap-4">
          <Link
            to={effectiveProvider === "azure" ? "/azure" : "/aws"}
            className="transition-opacity hover:opacity-90"
            title="CloudZero"
          >
            <CloudZeroLogo size="sm" subtitle={contextSubtitle} />
          </Link>
        </div>

        {/* Center: Pill Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1.5 text-[12.5px]">
          <Link
            to="/overview"
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
              isMultiCloud
                ? "bg-[#F2F0FF] text-[#5B4EF5] border border-[#D8D3FE] font-semibold"
                : "text-[#5A5968] hover:text-[#14142B] hover:bg-[#F7F6FA] border border-transparent font-medium"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Multi-Cloud</span>
          </Link>

          <Link
            to={effectiveProvider === "azure" ? "/azure" : "/aws"}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
              isOverview
                ? "bg-[#F2F0FF] text-[#5B4EF5] border border-[#D8D3FE] font-semibold"
                : "text-[#5A5968] hover:text-[#14142B] hover:bg-[#F7F6FA] border border-transparent font-medium"
            }`}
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
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
              isLinkedAccounts
                ? "bg-[#F2F0FF] text-[#5B4EF5] border border-[#D8D3FE] font-semibold"
                : "text-[#5A5968] hover:text-[#14142B] hover:bg-[#F7F6FA] border border-transparent font-medium"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>
              {effectiveProvider === "azure" ? "Subscriptions" : "Linked Accounts"}
            </span>
          </Link>

          <Link
            to="/ai-usage"
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition-all ${
              isInventory
                ? "bg-[#F2F0FF] text-[#5B4EF5] border border-[#D8D3FE] font-semibold"
                : "text-[#5A5968] hover:text-[#14142B] hover:bg-[#F7F6FA] border border-transparent font-medium"
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>Inventory</span>
          </Link>
        </nav>

        {/* Right: Provider Dots Pill + Avatar + Sign Out */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1 rounded-full bg-[#FAF9FD] border border-[#ECEAF5] px-2 py-1 text-[11.5px] font-semibold">
            <button
              type="button"
              onClick={() => handleSwitchProvider("aws")}
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                effectiveProvider === "aws" && !isMultiCloud
                  ? "bg-white text-[#14142B] shadow-2xs"
                  : "text-[#6E6D7A] hover:text-[#14142B]"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" />
              <span>AWS</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchProvider("azure")}
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                effectiveProvider === "azure" && !isMultiCloud
                  ? "bg-white text-[#14142B] shadow-2xs"
                  : "text-[#6E6D7A] hover:text-[#14142B]"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
              <span>Azure</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/overview")}
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer ${
                isMultiCloud
                  ? "bg-white text-[#14142B] shadow-2xs"
                  : "text-[#6E6D7A] hover:text-[#14142B]"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              <span>GCP</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate("/connect")}
            title={user?.email || "Connect Cloud Account"}
            className="h-8 w-8 rounded-full bg-[#ECE9FE] hover:bg-[#E0DCFE] text-[#5B4EF5] text-[11px] font-bold flex items-center justify-center transition-colors cursor-pointer"
          >
            {initials}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="h-8 w-8 rounded-full hover:bg-[#F7F6FA] text-[#6E6D7A] hover:text-[#14142B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Mobile Subnav */}
      <div className="flex md:hidden overflow-x-auto border-t border-[#ECEAF5] px-4 py-2 gap-2 scrollbar-none bg-white">
        <Link
          to="/overview"
          className={`px-3 py-1 text-xs font-semibold rounded-full shrink-0 ${
            isMultiCloud
              ? "bg-[#F2F0FF] text-[#5B4EF5] border border-[#D8D3FE]"
              : "text-[#6E6D7A]"
          }`}
        >
          Multi-Cloud
        </Link>
        <Link
          to={effectiveProvider === "azure" ? "/azure" : "/aws"}
          className={`px-3 py-1 text-xs font-semibold rounded-full shrink-0 ${
            isOverview
              ? "bg-[#F2F0FF] text-[#5B4EF5] border border-[#D8D3FE]"
              : "text-[#6E6D7A]"
          }`}
        >
          Overview
        </Link>
        <Link
          to={
            effectiveProvider === "azure"
              ? "/azure/subscriptions"
              : "/linked-accounts"
          }
          className={`px-3 py-1 text-xs font-semibold rounded-full shrink-0 ${
            isLinkedAccounts
              ? "bg-[#F2F0FF] text-[#5B4EF5] border border-[#D8D3FE]"
              : "text-[#6E6D7A]"
          }`}
        >
          {effectiveProvider === "azure" ? "Subscriptions" : "Linked Accounts"}
        </Link>
        <Link
          to="/ai-usage"
          className={`px-3 py-1 text-xs font-semibold rounded-full shrink-0 ${
            isInventory
              ? "bg-[#F2F0FF] text-[#5B4EF5] border border-[#D8D3FE]"
              : "text-[#6E6D7A]"
          }`}
        >
          Inventory
        </Link>
      </div>
    </header>
  );
}

export default Navbar;
