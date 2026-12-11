import { useState } from "react";
import { Sparkles, X, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface CloudZeroLogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "auto" | "light" | "dark";
  subtitle?: string;
  showWordmark?: boolean;
}

export function CloudZeroLogo({
  size = "md",
  variant = "auto",
  subtitle,
  showWordmark = true,
}: CloudZeroLogoProps) {
  const iconDims =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-10 w-10" : "h-9 w-9";
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-xl" : "text-lg";

  const textColor =
    variant === "light"
      ? "text-white"
      : variant === "dark"
      ? "text-[#121118]"
      : "text-foreground";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Sleek Geometric CloudZero Crest (Obscura Aura) */}
      <div
        className={`${iconDims} relative shrink-0 rounded-xl overflow-hidden shadow-[0_6px_18px_rgba(79,70,229,0.28)] ring-1 ring-black/10 obscura-aura flex items-center justify-center`}
      >
        <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5">
          <path
            d="M8.5 18.5C8.5 14.3579 11.8579 11 16 11C19.3137 11 22.1268 13.1492 23.1246 16.125"
            stroke="white"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M23.5 15.5C23.5 19.6421 20.1421 23 16 23C12.6863 23 9.8732 20.8508 8.8754 17.875"
            stroke="white"
            strokeOpacity="0.6"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="16" cy="17" r="2.2" fill="white" />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex items-center gap-2.5">
          <span
            className={`${textSize} font-display font-bold tracking-[-0.035em] leading-none ${textColor}`}
          >
            CloudZero
          </span>
          {subtitle && (
            <span className="hidden lg:inline-block pl-2.5 border-l border-border text-[11px] font-medium text-muted-foreground">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function AskKiraWidget() {
  const navigate = useNavigate();
  const [showBubble, setShowBubble] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2.5">
      {isOpen && (
        <div className="w-[300px] rounded-2xl bg-white dark:bg-[#120f1e] border border-black/[0.08] dark:border-white/10 shadow-[0_20px_50px_-12px_rgba(18,17,24,0.22)] p-4 text-left">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full obscura-aura flex items-center justify-center text-white cz-force-white">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#121118] dark:text-white">
                  Kira AI Guide
                </p>
                <p className="text-[10px] text-[#686375]">
                  Quick navigation &amp; portal help
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-[#686375] hover:text-[#121118] p-1 rounded-lg cursor-pointer"
              aria-label="Close Kira Guide"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-1.5 text-xs">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate("/aws");
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#f6f1f5] hover:bg-[#ece4f8] border border-black/[0.06] text-[#121118] font-medium transition-colors cursor-pointer"
            >
              <span>AWS Spend &amp; Governance</span>
              <ArrowRight className="h-3.5 w-3.5 text-indigo-600" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate("/azure");
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#f6f1f5] hover:bg-[#ece4f8] border border-black/[0.06] text-[#121118] font-medium transition-colors cursor-pointer"
            >
              <span>Azure Analytics &amp; Budgets</span>
              <ArrowRight className="h-3.5 w-3.5 text-indigo-600" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate("/overview");
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#f6f1f5] hover:bg-[#ece4f8] border border-black/[0.06] text-[#121118] font-medium transition-colors cursor-pointer"
            >
              <span>Multi-Cloud Command Center</span>
              <ArrowRight className="h-3.5 w-3.5 text-indigo-600" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate("/connect");
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#f6f1f5] hover:bg-[#ece4f8] border border-black/[0.06] text-[#121118] font-medium transition-colors cursor-pointer"
            >
              <span>Connect Cloud Account</span>
              <ArrowRight className="h-3.5 w-3.5 text-indigo-600" />
            </button>
          </div>
        </div>
      )}

      {showBubble && !isOpen && (
        <div className="relative flex items-start gap-2.5 rounded-2xl bg-white dark:bg-[#120f1e] border border-black/[0.08] dark:border-white/10 px-3.5 py-2.5 shadow-[0_12px_30px_-8px_rgba(18,17,24,0.16)] max-w-[245px]">
          <div className="relative h-7 w-7 shrink-0 rounded-full obscura-aura flex items-center justify-center text-white mt-0.5 cz-force-white">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          </div>
          <div className="text-left pr-3">
            <p className="text-[11.5px] font-bold text-[#121118] dark:text-white leading-tight">
              Hi, I&apos;m Kira! <span aria-hidden="true">👋</span>
            </p>
            <p className="text-[10.5px] text-[#686375] dark:text-zinc-400 leading-snug mt-0.5">
              Need a quick tour of the app or forms?
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBubble(false)}
            className="absolute top-2 right-2 text-[#686375] hover:text-[#121118] p-0.5 cursor-pointer"
            aria-label="Dismiss Kira prompt"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="cz-force-white group flex items-center gap-2.5 rounded-full bg-[#121118] hover:bg-[#1c1a26] text-white pl-2.5 pr-4 py-2 shadow-[0_14px_30px_-8px_rgba(18,17,24,0.45)] border border-white/10 transition-all cursor-pointer"
      >
        <div className="relative h-7 w-7 rounded-full obscura-aura flex items-center justify-center">
          <Sparkles className="h-3.5 w-3.5 text-white" />
          <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-[#121118]" />
        </div>
        <div className="text-left leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-white">Ask Kira</span>
            <span className="rounded bg-indigo-600 px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wide text-white">
              AI
            </span>
          </div>
          <p className="text-[10px] text-white/65 font-medium">
            Forms &amp; Portal Guide
          </p>
        </div>
      </button>
    </div>
  );
}
