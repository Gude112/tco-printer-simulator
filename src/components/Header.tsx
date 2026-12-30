"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  Bookmark,
  Droplets,
  Fan,
  Headphones,
  Info,
  LogIn,
  LogOut,
  Microwave,
  Printer,
  Snowflake,
  Wind,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { formatReferencePriceMonth } from "@/lib/dateFormat";

export type SimulatorCategory =
  | "printers"
  | "humidifiers"
  | "microwaves"
  | "earbuds"
  | "vacuums"
  | "aircons"
  | "air-purifiers";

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
  heading?: string;
  subtitle?: string;
}

const DEFAULT_CATEGORY_HEADINGS: Record<SimulatorCategory, string> = {
  printers:
    "【2026年最新】プリンター20機種の3年実質総額・インク代・電気代比較（TCO試算）",
  humidifiers:
    "【2026年最新】加湿器20機種の3年実質総額・電気代・消耗品込み比較（TCO試算）",
  microwaves:
    "【2026年最新】電子レンジ15機種の7年実質総額・電気代比較（TCO試算）",
  earbuds:
    "【2026年最新】ワイヤレスイヤホン20機種の4年実質総額・買い替え費込み比較（TCO試算）",
  vacuums:
    "【2026年最新】コードレス掃除機20機種の5年実質総額・消耗品・電気代比較（TCO試算）",
  aircons:
    "【2026年最新】エアコン30機種の10年実質総額・冷暖房電気代比較（TCO試算）",
  "air-purifiers":
    "【2026年最新】空気清浄機20機種の5年実質総額・電気代・フィルター代込み比較（TCO試算）",
};

const CATEGORY_TABS: Array<{
  id: SimulatorCategory;
  href: string;
  label: string;
  shortLabel?: string;
}> = [
  { id: "printers", href: "/", label: "プリンター複合機", shortLabel: "プリンター" },
  { id: "humidifiers", href: "/humidifiers", label: "加湿器" },
  { id: "microwaves", href: "/microwaves", label: "電子レンジ" },
  { id: "earbuds", href: "/earbuds", label: "イヤホン" },
  { id: "vacuums", href: "/vacuums", label: "掃除機" },
  { id: "aircons", href: "/aircons", label: "エアコン" },
  { id: "air-purifiers", href: "/air-purifiers", label: "空気清浄機" },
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
  heading,
  subtitle = "本体＋インク代＋電気代を合算し、使い方に合う本当のコスパを比較",
}: HeaderProps) {
  const activeTabRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "auto",
    });
  }, [activeCategory]);

  const resolvedHeading = heading ?? DEFAULT_CATEGORY_HEADINGS[activeCategory];
  const CategoryIcon =
    activeCategory === "humidifiers"
      ? Droplets
      : activeCategory === "microwaves"
        ? Microwave
        : activeCategory === "earbuds"
          ? Headphones
          : activeCategory === "vacuums"
            ? Wind
            : activeCategory === "aircons"
              ? Snowflake
              : activeCategory === "air-purifiers"
                ? Fan
                : Printer;

  return (
    <header className="border-b border-line-subtle bg-header/95 backdrop-blur-md">
      <div className="mx-auto max-w-4xl px-3 py-3 sm:px-6 sm:py-4 lg:max-w-6xl">
        {/* 最上段：ブランド名 ＋ ダーク/ライト切替トグル */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-ink-primary transition hover:text-accent-text sm:text-sm"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-accent shadow-sm" />
            <span>家電TCO検証ラボ</span>
          </Link>

          <ThemeToggle />
        </div>

        {/* カテゴリ切替タブ（スマホは横スクロール＋アクティブ自動中央揃え） */}
        <nav
          aria-label="比較カテゴリ切替"
          className="no-scrollbar -mx-3 mb-3 flex items-center gap-1.5 overflow-x-auto px-3 pb-0.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:rounded-xl sm:border sm:border-line-subtle sm:bg-surface-elevated sm:p-1"
        >
          {CATEGORY_TABS.map((tab) => {
            const isActive = tab.id === activeCategory;
            const TabIcon =
              tab.id === "humidifiers"
                ? Droplets
                : tab.id === "microwaves"
                  ? Microwave
                  : tab.id === "earbuds"
                    ? Headphones
                    : tab.id === "vacuums"
                      ? Wind
                      : tab.id === "aircons"
                        ? Snowflake
                        : tab.id === "air-purifiers"
                          ? Fan
                          : Printer;
            return (
              <Link
                key={tab.id}
                ref={isActive ? activeTabRef : null}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition sm:rounded-lg sm:border-0 sm:px-3 sm:text-sm ${
                  isActive
                    ? "border-accent bg-accent text-white shadow-sm"
                    : "border-line-subtle bg-surface-elevated text-ink-secondary hover:bg-surface-hover hover:text-ink-primary sm:bg-transparent sm:text-ink-muted"
                }`}
              >
                <TabIcon className="h-3.5 w-3.5 shrink-0" />
                {tab.shortLabel ? (
                  <>
                    <span className="sm:hidden">{tab.shortLabel}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                  </>
                ) : (
                  <span>{tab.label}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-accent-border/30 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-text">
                <CategoryIcon className="h-3.5 w-3.5 shrink-0" />
                {categoryName}
              </span>
              <span className="rounded-full border border-line-subtle bg-surface-elevated px-2 py-0.5 text-[10px] font-semibold text-ink-secondary">
                {userEmail
                  ? "ログイン中（クラウド同期）"
                  : "ログイン不要・ブラウザ内保存OK"}
              </span>
              <span className="text-[11px] text-ink-muted">
                {formatReferencePriceMonth(lastUpdated)}（更新: {lastUpdated}）
              </span>
            </div>
            <h1 className="mt-1.5 text-base font-bold leading-snug tracking-tight text-ink-primary sm:text-xl">
              {resolvedHeading}
            </h1>
            <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">
              {subtitle}
            </p>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1.5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onOpenSaved}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-ink-primary shadow-sm transition hover:bg-surface-hover sm:px-3 sm:py-2 sm:text-sm"
            >
              <Bookmark className="h-4 w-4 text-accent-text" />
              <span>比較一覧</span>
              <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-accent px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                {savedCount}
              </span>
            </button>

            {firebaseEnabled &&
              (userEmail ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  title={userEmail}
                  className="inline-flex items-center gap-1 rounded-lg border border-line-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:bg-surface-elevated hover:text-ink-primary"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">ログアウト</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-1 rounded-lg border border-line-subtle bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-line-strong hover:bg-surface-elevated hover:text-ink-primary"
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
          className="mt-3 flex items-start gap-2 rounded-lg border border-pr-border bg-pr-bg px-3 py-2 text-[11px] leading-relaxed text-pr-text sm:text-xs"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-pr-badge-text" />
          <p>
            <span className="mr-1.5 inline-block rounded bg-pr-badge-bg px-1.5 py-0.5 text-[10px] font-bold text-pr-badge-text">
              PR
            </span>
            本ページにはアフィリエイトリンク（PR）が含まれます。計算はメーカー公開スペックと標準単価に基づく参考値であり、最終価格は各販売ページでご確認ください。
          </p>
        </div>
      </div>
    </header>
  );
}
