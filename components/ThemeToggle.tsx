"use client";

import { useEffect, useSyncExternalStore } from "react";

type Theme = "dark" | "light";

const THEME_OVERRIDE_KEY = "theme-override";
const THEME_EVENT = "portfolio-theme-change";

// Night mode (dark) runs from 7:00 PM (19:00) through 6:59 AM local time.
function getScheduledTheme(now = new Date()): Theme {
  const hour = now.getHours();
  return hour >= 19 || hour < 7 ? "dark" : "light";
}

function getPeriodKey(now = new Date()): string {
  const theme = getScheduledTheme(now);
  const anchor = new Date(now);
  if (now.getHours() < 7) {
    anchor.setDate(anchor.getDate() - 1);
  }
  return `${anchor.getFullYear()}-${anchor.getMonth()}-${anchor.getDate()}-${theme}`;
}

function applyTheme(theme: Theme) {
  if (theme === "light") {
    document.documentElement.classList.add("light");
    document.documentElement.setAttribute("data-theme", "light");
  } else {
    document.documentElement.classList.remove("light");
    document.documentElement.setAttribute("data-theme", "dark");
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", theme === "light" ? "#f8fafc" : "#0c0f1d");
  }
}

function subscribeTheme(onStoreChange: () => void) {
  window.addEventListener(THEME_EVENT, onStoreChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onStoreChange);
  };
}

function getThemeSnapshot(): Theme {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

function getServerThemeSnapshot(): null {
  return null;
}

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    let lastPeriodKey = getPeriodKey();

    const syncByTime = () => {
      const currentPeriodKey = getPeriodKey();
      if (currentPeriodKey === lastPeriodKey) return;

      lastPeriodKey = currentPeriodKey;
      try {
        sessionStorage.removeItem(THEME_OVERRIDE_KEY);
      } catch {
        // Ignore storage errors (e.g. restricted browsing contexts)
      }

      const scheduled = getScheduledTheme();
      if (getThemeSnapshot() !== scheduled) {
        applyTheme(scheduled);
        window.dispatchEvent(new CustomEvent(THEME_EVENT));
      }
    };

    const intervalId = window.setInterval(syncByTime, 60_000);
    document.addEventListener("visibilitychange", syncByTime);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", syncByTime);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme: Theme = getThemeSnapshot() === "light" ? "dark" : "light";

    applyTheme(nextTheme);
    try {
      sessionStorage.setItem(THEME_OVERRIDE_KEY, nextTheme);
    } catch {
      // Ignore storage errors
    }

    window.dispatchEvent(new CustomEvent(THEME_EVENT));
  };

  // Before mount, render equal size placeholder to prevent hydration mismatch
  if (!theme) {
    return (
      <div
        className={`w-10 h-10 rounded-xl bg-white/5 border border-white/10 ${className}`}
        aria-hidden="true"
      />
    );
  }

  const isLight = theme === "light";

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`relative group flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300 cursor-pointer ${
        isLight
          ? "bg-slate-200/80 hover:bg-slate-300 text-indigo-600 border border-slate-300 shadow-sm"
          : "bg-white/5 hover:bg-white/10 text-amber-400 border border-white/10 hover:border-amber-400/40 shadow-md shadow-black/20"
      } ${className}`}
      aria-label={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}
      title={isLight ? "Switch to Dark Mode" : "Switch to Light Mode"}
    >
      <span className="sr-only">{isLight ? "Dark Mode" : "Light Mode"}</span>

      {/* Sun / Moon Icons */}
      <div className="relative w-5 h-5 flex items-center justify-center pointer-events-none">
        {/* Sun Icon (Visible in Dark Mode -> prompts click to Light Mode) */}
        <svg
          className={`w-5 h-5 transition-all duration-500 transform ${
            isLight
              ? "opacity-0 rotate-90 scale-0 absolute"
              : "opacity-100 rotate-0 scale-100 text-amber-400 group-hover:rotate-45"
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>

        {/* Moon Icon (Visible in Light Mode -> prompts click to Dark Mode) */}
        <svg
          className={`w-5 h-5 transition-all duration-500 transform ${
            isLight
              ? "opacity-100 rotate-0 scale-100 text-indigo-600 group-hover:-rotate-12"
              : "opacity-0 -rotate-90 scale-0 absolute"
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
          />
        </svg>
      </div>
    </button>
  );
}
