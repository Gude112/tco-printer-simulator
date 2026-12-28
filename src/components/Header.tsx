"use client";

import Link from "next/link";
import { Bookmark, Droplets, Info, LogIn, LogOut, Printer } from "lucide-react";

export type SimulatorCategory = "printers" | "humidifiers";

interface HeaderProps {
  categoryName: string;
  lastUpdated: string;
  savedCount: number;
  onOpenSaved: () => void;
  firebaseEnabled: boolean;
  userEmail: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  activeCategory?: SimulatorCategory;
  subtitle?: string;
}

const CATEGORY_TABS: Array<{
  id: SimulatorCategory;
  href: string;
  label: string;
}> = [
  { id: "printers", href: "/", label: "プリンター複合機" },
  { id: "humidifiers", href: "/humidifiers", label: "加湿器" },
];

export function Header({
  categoryName,
  lastUpdated,
  savedCount,
  onOpenSaved,
  firebaseEnabled,
  userEmail,
  onSignIn,
  onSignOut,
  activeCategory = "printers",
  subtitle = "本体＋インク代＋電気代を合算し、使い方に合う本当のコスパを比較",
}: HeaderProps) {
  const CategoryIcon = activeCategory === "humidifiers" ? Droplets : Printer;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-4xl px-3 py-3 sm:px-6 sm:py-4 lg:max-w-6xl">
        {/* サイト共通ブランド名 ＋ カテゴリ切替タブ */}
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-600 transition hover:text-blue-700"
          >
            <span className="inline-block h-2 w-2 rounded-full bg-blue-600" />
            <span>家電TCO検証ラボ</span>
          </Link>

          <nav
            aria-label="比較カテゴリ切替"
            className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 sm:w-80"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = tab.id === activeCategory;
              const TabIcon = tab.id === "humidifiers" ? Droplets : Printer;
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition sm:text-sm ${
                    isActive
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <TabIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                <CategoryIcon className="h-3.5 w-3.5 shrink-0" />
                {categoryName}
              </span>
              <span className="text-[11px] text-slate-500">
                データ更新: {lastUpdated}
              </span>
            </div>
            <h1 className="mt-1.5 text-lg font-bold tracking-tight text-slate-900 sm:text-2xl">
              実質トータルコスト（TCO）試算
            </h1>
            <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
              {subtitle}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onOpenSaved}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 sm:px-3 sm:py-2 sm:text-sm"
            >
              <Bookmark className="h-4 w-4 text-blue-600" />
              <span>比較一覧</span>
              <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-blue-600 px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                {savedCount}
              </span>
            </button>

            {firebaseEnabled &&
              (userEmail ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  title={userEmail}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">ログアウト</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Googleログイン</span>
                </button>
              ))}
          </div>
        </div>

        {/* 透明性・PR明記バナー（削除・改変禁止） */}
        <div
          role="note"
          className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-[11px] leading-relaxed text-amber-950 sm:text-xs"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>
            <span className="mr-1.5 inline-block rounded bg-amber-200/80 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
              PR
            </span>
            本ページにはアフィリエイトリンク（PR）が含まれます。計算はメーカー公開スペックと標準単価に基づく参考値であり、最終価格は各販売ページでご確認ください。
          </p>
        </div>
      </div>
    </header>
  );
}
