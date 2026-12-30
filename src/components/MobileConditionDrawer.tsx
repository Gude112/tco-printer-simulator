"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";

interface MobileConditionDrawerProps {
  summaryText: string;
  children: ReactNode;
}

/**
 * スマホ幅（<768px）では条件設定パネルを初期折りたたみ＆上部追従サマリーバーで提供し、
 * タブレット以上（>=768px）では通常表示、PC（>=1024px）では左サイドバー追従（sticky＋内部スクロール）にするラッパー。
 */
export function MobileConditionDrawer({
  summaryText,
  children,
}: MobileConditionDrawerProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:pr-0.5">
      {/* スマホ用：上部追従コンパクトサマリーバー */}
      <div className="sticky top-0 z-30 -mx-3 mb-2 border-b border-line-subtle bg-header/90 px-3 py-2 shadow-sm backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-line-strong bg-surface/95 px-3 py-2 text-left text-xs font-bold text-ink-primary shadow-sm transition hover:bg-surface-hover"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-accent-text" />
            <span className="truncate">{summaryText}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent-text">
            <span>{open ? "閉じる" : "条件を変更"}</span>
            {open ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </span>
        </button>
      </div>

      {/* 本体：スマホは open 時のみ表示、md 以上は常時表示 */}
      <div className={open ? "block" : "hidden md:block"}>
        {children}

        {open && (
          <div className="mt-2 md:hidden">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="w-full rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-accent-hover"
            >
              この条件でランキングを見る
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
