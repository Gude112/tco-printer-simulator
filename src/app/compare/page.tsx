import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileBarChart2, Info } from "lucide-react";
import { MethodologyPolicySection } from "@/components/MethodologyPolicySection";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getRuntimeSiteUrl } from "@/config/runtime";
import {
  COMPARE_CATEGORY_LABELS,
  COMPARE_CATEGORY_PATHS,
  getCompareCatalogLastUpdated,
  getComparePages,
  getComparePagesByCategory,
} from "@/lib/compare";
import type { CompareCategorySlug } from "@/types/compare";

export const dynamic = "force-dynamic";

const CATEGORY_ORDER: CompareCategorySlug[] = [
  "printers",
  "humidifiers",
  "microwaves",
  "earbuds",
  "vacuums",
];

const pageTitle =
  "条件別コスト比較一覧（13テーマ）｜家電TCO検証ラボ";
const pageDescription =
  "プリンター・加湿器・電子レンジ・ワイヤレスイヤホン・コードレス掃除機の5カテゴリから、検索需要の高い13の条件別トータルコスト比較をメーカー公開スペックから算出してまとめました。";

export function generateMetadata(): Metadata {
  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  return {
    metadataBase,
    title: pageTitle,
    description: pageDescription,
    alternates: {
      canonical: "/compare",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: pageTitle,
      description: pageDescription,
      url: "/compare",
      images: [
        {
          url: "/og?category=compare",
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: ["/og?category=compare"],
    },
  };
}

export default function CompareIndexPage() {
  const lastUpdated = getCompareCatalogLastUpdated();
  const totalPages = getComparePages().length;
  const siteUrl = getRuntimeSiteUrl().replace(/\/+$/, "");

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "ホーム",
        item: `${siteUrl}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "条件別比較一覧",
        item: `${siteUrl}/compare`,
      },
    ],
  };

  return (
    <div className="min-h-screen pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <header className="border-b border-line-subtle bg-header/90 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-3 py-3 sm:px-6 sm:py-4 lg:max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink-secondary transition hover:text-accent-text"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-accent-border shadow-[0_0_8px_rgba(59,130,246,0.75)]" />
              <span>家電TCO検証ラボ</span>
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1 rounded-lg border border-line-subtle bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>シミュレーターへ戻る</span>
              </Link>
              <ThemeToggle compact />
            </div>
          </div>

          <div className="mt-3">
            <span className="inline-flex items-center gap-1 rounded-full border border-accent-border/30 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-text">
              <FileBarChart2 className="h-3.5 w-3.5 shrink-0" />
              条件別コスト比較（全{totalPages}テーマ）
            </span>
            <h1 className="mt-2 text-lg font-bold tracking-tight text-ink-primary sm:text-2xl">
              家電の条件別トータルコスト比較一覧
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
              すべての数値は当サイトの公開JSONデータとTCO計算ロジックから自動算出しています。気になるテーマから比較表と損益分岐点の目安をご確認いただけます。
            </p>
          </div>

          <div
            role="note"
            className="mt-3 flex items-start gap-2 rounded-lg border border-pr-border bg-pr-bg px-3 py-2 text-[11px] leading-relaxed text-pr-text sm:text-xs"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-pr-badge-text" />
            <p>
              <span className="mr-1.5 inline-block rounded bg-pr-badge-bg px-1.5 py-0.5 text-[10px] font-bold text-pr-badge-text">
                PR
              </span>
              各比較ページの販売リンクにはアフィリエイトリンク（PR）が含まれます。報酬の有無は比較結果・順位に一切影響しません。
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-3 pt-5 sm:px-6 lg:max-w-5xl">
        {CATEGORY_ORDER.map((category) => {
          const pages = getComparePagesByCategory(category);
          if (pages.length === 0) return null;
          return (
            <section
              key={category}
              aria-labelledby={`cat-${category}`}
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2
                  id={`cat-${category}`}
                  className="text-base font-bold text-ink-primary sm:text-lg"
                >
                  {COMPARE_CATEGORY_LABELS[category]}（{pages.length}件）
                </h2>
                <Link
                  href={COMPARE_CATEGORY_PATHS[category]}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent-text hover:underline"
                >
                  <span>シミュレーターを開く</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {pages.map((page) => (
                  <Link
                    key={page.slug}
                    href={`/compare/${page.slug}`}
                    className="group flex flex-col justify-between rounded-2xl border border-line-subtle bg-surface p-4 shadow-card transition hover:border-accent-border/70 hover:bg-surface-elevated"
                  >
                    <div>
                      <span className="inline-block rounded bg-accent-soft px-2 py-0.5 text-[10px] font-semibold text-accent-text">
                        {page.badgeLabel}
                      </span>
                      <h3 className="mt-2 text-sm font-bold leading-snug text-ink-primary group-hover:text-accent-text">
                        {page.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                        {page.summary}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-accent-text">
                      比較結果を見る
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}

        <MethodologyPolicySection defaultOpen={false} />

        <SiteFooter
          disclaimer="当ページの比較数値はメーカー公開スペックと当サイト標準単価に基づく試算値です。最新の販売価格・仕様は各販売店およびメーカー公式サイトをご確認ください。"
          lastUpdated={lastUpdated}
        />
      </main>
    </div>
  );
}
