import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export type ThemeMode = "dark" | "light";

export function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  const saved = localStorage.getItem("cz-theme");
  if (saved === "light" || saved === "dark") return saved;
  return "light";
}

export function applyTheme(theme: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.remove("light");
    root.classList.add("dark");
    root.style.colorScheme = "dark";
  } else {
    root.classList.remove("dark");
    root.classList.add("light");
    root.style.colorScheme = "light";
  }
  localStorage.setItem("cz-theme", theme);
  window.dispatchEvent(new CustomEvent("wm-theme-change", { detail: theme }));
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<ThemeMode>;
      if (custom.detail) {
        setTheme(custom.detail);
      }
    };
    window.addEventListener("wm-theme-change", handler);
    return () => window.removeEventListener("wm-theme-change", handler);
  }, []);

  const toggle = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
      aria-label="Toggle Dark/Light Theme"
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#ECEAF5] bg-[#FAF9FD] hover:bg-[#F1EFFF] hover:border-[#D7D2FE] px-3 py-1.5 text-xs font-semibold text-[#14142B] transition-all cursor-pointer ${className}`}
    >
      {theme === "dark" ? (
        <>
          <Sun className="w-3.5 h-3.5 text-[#7C6BFF]" />
          <span className="hidden sm:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-3.5 h-3.5 text-[#5B4EF5]" />
          <span className="hidden sm:inline">Dark</span>
        </>
      )}
    </button>
  );
}

export default ThemeToggle;
