import { useState } from "react";
import { Sparkles, X, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface CloudZeroLogoProps {
  size?: "sm" | "md" | "lg";
  subtitle?: string;
  showWordmark?: boolean;
}

export function CloudZeroLogo({
  size = "md",
  subtitle,
  showWordmark = true,
}: CloudZeroLogoProps) {
  const orbSize =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-10 w-10" : "h-9 w-9";
  const textSize =
    size === "sm" ? "text-[15px]" : size === "lg" ? "text-lg" : "text-[16px]";

  return (
    <div className="flex items-center gap-2.5 select-none">
      {/* Glossy Purple-Blue Gradient Orb */}
      <div
        className={`relative ${orbSize} shrink-0 rounded-full flex items-center justify-center shadow-[0_6px_18px_-3px_rgba(91,78,245,0.45)]`}
        style={{
          background:
            "radial-gradient(circle at 30% 25%, #9B8CFF 0%, #635BFF 45%, #3B49DF 85%, #2D32B8 100%)",
        }}
      >
        {/* Subtle inner specular highlight */}
        <div
          className="absolute inset-[1.5px] rounded-full opacity-40 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.75), transparent 55%)",
          }}
        />
        {/* Concentric Eye / Zero Ring Motif */}
        <svg
          viewBox="0 0 24 24"
          className="w-[54%] h-[54%] text-white relative z-10"
          fill="none"
        >
          <circle
            cx="12"
            cy="12"
            r="6.2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeOpacity="0.85"
          />
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex items-baseline gap-2.5">
          <span
            className={`${textSize} font-bold tracking-tight text-[#14142B] dark:text-white`}
          >
            CloudZero
          </span>
          {subtitle && (
            <span className="text-[12px] font-medium text-[#6E6D7A] dark:text-zinc-400">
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
      {/* Expanded Quick Tour Popover */}
      {isOpen && (
        <div className="w-[300px] rounded-2xl bg-white dark:bg-[#151523] border border-[#ECEAF5] dark:border-white/10 shadow-[0_20px_50px_-12px_rgba(20,20,43,0.22)] p-4 text-left animate-in fade-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-[#7C6BFF] to-[#5B4EF5] flex items-center justify-center text-white cz-force-white">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#14142B] dark:text-white">
                  Kira AI Guide
                </p>
                <p className="text-[10px] text-[#6E6D7A]">
                  Quick navigation &amp; portal help
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-[#9E9DAE] hover:text-[#14142B] p-1 rounded-lg cursor-pointer"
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
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#FAF9FD] hover:bg-[#F1EFFF] border border-[#ECEAF5] text-[#14142B] font-medium transition-colors cursor-pointer"
            >
              <span>AWS Spend &amp; Governance</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#5B4EF5]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate("/azure");
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#FAF9FD] hover:bg-[#F1EFFF] border border-[#ECEAF5] text-[#14142B] font-medium transition-colors cursor-pointer"
            >
              <span>Azure Analytics &amp; Budgets</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#5B4EF5]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate("/overview");
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#FAF9FD] hover:bg-[#F1EFFF] border border-[#ECEAF5] text-[#14142B] font-medium transition-colors cursor-pointer"
            >
              <span>Multi-Cloud Command Center</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#5B4EF5]" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate("/connect");
              }}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#FAF9FD] hover:bg-[#F1EFFF] border border-[#ECEAF5] text-[#14142B] font-medium transition-colors cursor-pointer"
            >
              <span>Connect Cloud Account</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#5B4EF5]" />
            </button>
          </div>
        </div>
      )}

      {/* Speech Bubble */}
      {showBubble && !isOpen && (
        <div className="relative flex items-start gap-2.5 rounded-2xl bg-white dark:bg-[#151523] border border-[#ECEAF5] dark:border-white/10 px-3.5 py-2.5 shadow-[0_12px_30px_-8px_rgba(20,20,43,0.16)] max-w-[245px]">
          <div className="relative h-7 w-7 shrink-0 rounded-full bg-gradient-to-tr from-[#7C6BFF] to-[#5B4EF5] flex items-center justify-center text-white mt-0.5 cz-force-white">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#10B981] ring-2 ring-white" />
          </div>
          <div className="text-left pr-3">
            <p className="text-[11.5px] font-bold text-[#14142B] dark:text-white leading-tight">
              Hi, I&apos;m Kira! <span aria-hidden="true">👋</span>
            </p>
            <p className="text-[10.5px] text-[#6E6D7A] dark:text-zinc-400 leading-snug mt-0.5">
              Need a quick tour of the app or forms?
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBubble(false)}
            className="absolute top-2 right-2 text-[#9E9DAE] hover:text-[#14142B] p-0.5 cursor-pointer"
            aria-label="Dismiss Kira prompt"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Dark Pill Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="cz-force-white group flex items-center gap-2.5 rounded-full bg-[#11111D] hover:bg-[#1B1B2D] text-white pl-2.5 pr-4 py-2 shadow-[0_14px_30px_-8px_rgba(17,17,29,0.45)] border border-white/10 transition-all cursor-pointer"
      >
        <div className="relative h-7 w-7 rounded-full bg-gradient-to-tr from-[#7C6BFF] to-[#5B4EF5] flex items-center justify-center">
          <Sparkles className="h-3.5 w-3.5 text-white" />
          <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#10B981] ring-2 ring-[#11111D]" />
        </div>
        <div className="text-left leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-white">Ask Kira</span>
            <span className="rounded bg-[#5B4EF5] px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wide text-white">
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
