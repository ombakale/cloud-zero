import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Cloud,
  Wallet,
  Shield,
  Layers,
  ChevronRight,
  Mail,
  Lock,
  ArrowRight,
  User,
} from "lucide-react";
import { CloudZeroLogo, AskKiraWidget } from "@/components/CloudZeroBrand";
import { useAuth } from "@/lib/auth";

const CAPABILITIES = [
  {
    id: "multi-cloud",
    label: "Multi-Cloud Monitoring",
    icon: Cloud,
    description: "Unified AWS, Azure & GCP spend telemetry in real time.",
  },
  {
    id: "budget-alerts",
    label: "Budget Alerts",
    icon: Wallet,
    description: "Automated threshold enforcement and anomaly alerts.",
  },
  {
    id: "zero-trust",
    label: "Zero-Trust Read-Only Access",
    icon: Shield,
    description: "Scoped IAM & RBAC connectors with zero write permissions.",
  },
  {
    id: "virtual-tagging",
    label: "Virtual Tagging",
    icon: Layers,
    description: "Map unallocated infrastructure to teams and cost centers.",
  },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { loginBasic, signupBasic } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeCapability, setActiveCapability] = useState<string>("multi-cloud");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signin") {
        await loginBasic(email || "admin@cloudzero.io", password || "password");
      } else {
        await signupBasic(
          name || "CloudZero User",
          email || "user@cloudzero.io",
          password || "password"
        );
      }
      navigate("/aws");
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async () => {
    setLoading(true);
    try {
      await loginBasic("sso@cloudzero.io", "sso");
      navigate("/aws");
    } finally {
      setLoading(false);
    }
  };

  const activeCapObj =
    CAPABILITIES.find((c) => c.id === activeCapability) || CAPABILITIES[0];

  return (
    <div className="relative min-h-screen bg-[#FFFFFF] text-[#14142B] font-sans antialiased overflow-x-hidden flex flex-col">
      {/* Top-Center Soft Lavender Radial Glow */}
      <div
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[420px] w-[900px] rounded-full blur-[90px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(124, 107, 255, 0.22) 0%, rgba(165, 180, 252, 0.12) 45%, transparent 75%)",
        }}
      />

      {/* Top-Left Brand Header */}
      <header className="relative z-10 w-full px-6 sm:px-10 pt-7 pb-4">
        <div className="mx-auto max-w-[1280px] flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="cursor-pointer focus:outline-none"
          >
            <CloudZeroLogo size="md" />
          </button>
        </div>
      </header>

      {/* Main Two-Column Auth Layout */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 sm:px-10 py-8">
        <div className="mx-auto w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* LEFT: Tilted Back Card + Vibrant Purple-Indigo Capabilities Card */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-[400px] py-4">
              {/* Tilted Back Card */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -left-7 top-7 bottom-5 w-[170px] -rotate-[7deg] rounded-[20px] bg-white border border-[#ECEAF5] shadow-[0_18px_40px_-14px_rgba(20,20,43,0.12)] overflow-hidden"
              >
                <div className="bg-[#12111F] px-3.5 py-2.5">
                  <span className="text-[10px] font-bold tracking-[0.12em] uppercase text-white/90">
                    CLOUDZERO
                  </span>
                </div>
                <div className="p-4 space-y-2.5">
                  <div className="h-2 w-20 rounded-full bg-[#F1EFF8]" />
                  <div className="h-2 w-14 rounded-full bg-[#F6F5FA]" />
                </div>
              </div>

              {/* Front Gradient Feature Card */}
              <div
                className="relative z-10 rounded-[24px] p-7 text-white shadow-[0_28px_60px_-16px_rgba(91,78,245,0.45)] border border-white/25 overflow-hidden"
                style={{
                  background:
                    "linear-gradient(145deg, #7B69FF 0%, #5B4EF5 48%, #7DA8FF 100%)",
                }}
              >
                {/* Soft inner ambient glow */}
                <div
                  className="pointer-events-none absolute -bottom-16 -right-12 h-52 w-52 rounded-full opacity-55 blur-2xl"
                  style={{
                    background:
                      "radial-gradient(circle, #93C5FD 0%, transparent 70%)",
                  }}
                />

                <p className="relative z-10 text-[13px] font-medium text-white/90 leading-snug mb-5">
                  Click to explore
                  <br />
                  platform capabilities.
                </p>

                <div className="relative z-10 space-y-2.5">
                  {CAPABILITIES.map((cap) => {
                    const Icon = cap.icon;
                    const isSelected = activeCapability === cap.id;
                    return (
                      <button
                        key={cap.id}
                        type="button"
                        onClick={() => setActiveCapability(cap.id)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-[13px] font-medium transition-all cursor-pointer border ${
                          isSelected
                            ? "bg-white/25 border-white/40 shadow-sm"
                            : "bg-white/12 hover:bg-white/20 border-white/15"
                        }`}
                      >
                        <span className="flex items-center gap-3 text-white">
                          <Icon className="h-4 w-4 text-white/90 shrink-0" />
                          <span>{cap.label}</span>
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 text-white/75" />
                      </button>
                    );
                  })}
                </div>

                {/* Selected capability micro-caption + bottom wordmark */}
                <div className="relative z-10 mt-6 flex items-end justify-between gap-4">
                  <span className="text-[17px] font-bold tracking-tight text-white">
                    CloudZero
                  </span>
                  <span className="text-[10.5px] text-white/80 text-right max-w-[190px] leading-tight">
                    {activeCapObj.description}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Sign In / Create Account Card */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start">
            <div className="w-full max-w-[400px]">
              <h1 className="text-[26px] font-bold tracking-tight text-[#14142B]">
                {mode === "signin" ? "Sign in to CloudZero" : "Create your account"}
              </h1>
              <p className="text-[13px] text-[#6E6D7A] mt-1.5 mb-5 leading-relaxed">
                Enter your email &amp; password or continue with Google or GitHub.
              </p>

              {/* Soft Lavender Card Container */}
              <div className="rounded-[22px] bg-[#F8F7FC] border border-[#ECEAF5] p-6 shadow-[0_10px_34px_-12px_rgba(20,20,43,0.06)]">
                {/* Pill Tab Switcher */}
                <div className="grid grid-cols-2 rounded-full bg-[#EFEFF5] p-1 mb-5">
                  <button
                    type="button"
                    onClick={() => setMode("signin")}
                    className={`rounded-full py-2 text-xs font-semibold transition-all cursor-pointer ${
                      mode === "signin"
                        ? "bg-[#0F0F14] text-white shadow-sm cz-force-white"
                        : "text-[#5A5968] hover:text-[#14142B]"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("signup")}
                    className={`rounded-full py-2 text-xs font-semibold transition-all cursor-pointer ${
                      mode === "signup"
                        ? "bg-[#0F0F14] text-white shadow-sm cz-force-white"
                        : "text-[#5A5968] hover:text-[#14142B]"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === "signup" && (
                    <div>
                      <label className="block text-xs font-semibold text-[#1E1E2E] mb-1.5">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E9DAE]" />
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Morgan"
                          className="w-full rounded-xl bg-white border border-[#E6E4F0] focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/15 pl-10 pr-3.5 py-2.5 text-[13px] text-[#14142B] placeholder:text-[#9E9DAE] outline-none transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#1E1E2E] mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E9DAE]" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full rounded-xl bg-white border border-[#E6E4F0] focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/15 pl-10 pr-3.5 py-2.5 text-[13px] text-[#14142B] placeholder:text-[#9E9DAE] outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#1E1E2E] mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9E9DAE]" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl bg-white border border-[#E6E4F0] focus:border-[#635BFF] focus:ring-2 focus:ring-[#635BFF]/15 pl-10 pr-3.5 py-2.5 text-[13px] text-[#14142B] placeholder:text-[#9E9DAE] outline-none transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="cz-btn-primary cz-force-white w-full rounded-full py-2.5 text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 mt-1"
                  >
                    <span>
                      {loading
                        ? "Authenticating..."
                        : mode === "signin"
                        ? "Sign In"
                        : "Create Account"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                {/* Divider */}
                <div className="my-5 flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#E6E4F0]" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#9E9DAE]">
                    OR CONTINUE WITH
                  </span>
                  <div className="h-px flex-1 bg-[#E6E4F0]" />
                </div>

                {/* Social Providers */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleSocialLogin}
                    className="flex items-center justify-center gap-2 rounded-full bg-white border border-[#E6E4F0] hover:border-[#D7D2FE] hover:bg-[#FAF9FD] py-2.5 text-xs font-semibold text-[#1E1E2E] transition-all cursor-pointer shadow-xs"
                  >
                    {/* Google G */}
                    <svg className="h-4 w-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSocialLogin}
                    className="flex items-center justify-center gap-2 rounded-full bg-white border border-[#E6E4F0] hover:border-[#D7D2FE] hover:bg-[#FAF9FD] py-2.5 text-xs font-semibold text-[#1E1E2E] transition-all cursor-pointer shadow-xs"
                  >
                    {/* GitHub Octocat */}
                    <svg
                      className="h-4 w-4 text-[#14142B]"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                      />
                    </svg>
                    <span>GitHub</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <AskKiraWidget />
    </div>
  );
}
