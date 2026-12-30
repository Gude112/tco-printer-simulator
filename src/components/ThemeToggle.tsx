"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "tco-theme";
type ThemeMode = "light" | "dark";

interface ThemeToggleProps {
  compact?: boolean;
}

/**
 * ライトモード（標準）とダークモードを切り替える常設トグル。
 * 切替状態は localStorage("tco-theme") に保存し、ページ遷移・リロード後も維持する。
 */
export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "dark") {
        document.documentElement.classList.add("dark");
        setTheme("dark");
      } else {
        document.documentElement.classList.remove("dark");
        setTheme("light");
      }
    } catch {
      setTheme("light");
    }
  }, []);

  const toggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    if (next === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors in private browsing
    }
  };

  const isDark = mounted && theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "ライトモードへ切り替え" : "ダークモードへ切り替え"}
      title={isDark ? "ライトモードへ切り替え" : "ダークモードへ切り替え"}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line-strong bg-surface-elevated font-semibold text-ink-primary transition hover:bg-surface-hover ${
        compact ? "px-2 py-1.5 text-xs" : "px-2.5 py-1.5 text-xs"
      }`}
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-400" />
          {!compact && <span className="hidden sm:inline">ライト</span>}
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-accent-text" />
          {!compact && <span className="hidden sm:inline">ダーク</span>}
        </>
      )}
    </button>
  );
}
