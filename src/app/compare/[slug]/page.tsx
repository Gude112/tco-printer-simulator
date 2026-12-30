import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Info,
  SlidersHorizontal,
} from "lucide-react";
import { MethodologyPolicySection } from "@/components/MethodologyPolicySection";
import { RelatedCompareLinks } from "@/components/RelatedCompareLinks";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import {
  COMPARE_CATEGORY_PATHS,
  computeComparePage,
  getComparePageBySlug,
} from "@/lib/compare";
import { formatYen } from "@/lib/tco";

export const dynamic = "force-dynamic";

interface CompareDetailPageProps {
  params: {
    slug: string;
  };
}

export function generateMetadata({
  params,
}: CompareDetailPageProps): Metadata {
  const entry = getComparePageBySlug(params.slug);
  if (!entry) {
    return { title: "ページが見つかりません｜家電TCO検証ラボ" };
  }

  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  const canonicalPath = `/compare/${entry.slug}`;
  const ogImageUrl = `/og?category=${encodeURIComponent(entry.category)}&title=${encodeURIComponent(entry.metaTitle)}`;
  return {
    metadataBase,
    title: entry.metaTitle,
    description: entry.metaDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: entry.metaTitle,
      description: entry.metaDescription,
      url: canonicalPath,
      images: [
        { url: ogImageUrl, width: 1200, height: 630, alt: entry.metaTitle },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: entry.metaTitle,
      description: entry.metaDescription,
      images: [ogImageUrl],
    },
  };
}

export default function CompareDetailPage({ params }: CompareDetailPageProps) {
  const entry = getComparePageBySlug(params.slug);
  if (!entry) {
    notFound();
  }

  const runtimeConfig = getServerRuntimeConfig();
  const siteUrl = runtimeConfig.siteUrl.replace(/\/+$/, "");
  const computed = computeComparePage(entry, runtimeConfig.affiliateConfig);

  const canonicalUrl = `${siteUrl}/compare/${entry.slug}`;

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
      {
        "@type": "ListItem",
        position: 3,
        name: entry.title,
        item: canonicalUrl,
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entry.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const maxTotalCost =
    computed.rows.length > 0
      ? Math.max(...computed.rows.map((r) => r.totalCost))
      : 1;

  return (
    <div className="min-h-screen pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="border-b border-line-subtle bg-header/90 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-3 py-3 sm:px-6 sm:py-4 lg:max-w-5xl">
          <div className="flex items-center justify-between gap-2">
            {/* パンくず */}
            <nav
              aria-label="パンくずリスト"
              className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-muted"
            >
              <Link href="/" className="hover:text-accent-text hover:underline">
                ホーム
              </Link>
              <span>/</span>
              <Link
                href="/compare"
                className="hover:text-accent-text hover:underline"
              >
                条件別比較一覧
              </Link>
              <span>/</span>
              <span className="truncate font-semibold text-ink-secondary">
                {entry.badgeLabel}
              </span>
            </nav>
            <ThemeToggle compact />
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-accent-border/30 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-text">
                {entry.badgeLabel}
              </span>
              <span className="text-[11px] text-ink-muted">
                データ基準日: {computed.lastUpdated}
              </span>
            </div>
            <Link
              href={COMPARE_CATEGORY_PATHS[entry.category]}
              className="inline-flex items-center gap-1 rounded-lg border border-line-subtle bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{computed.categoryLabel}シミュレーター</span>
            </Link>
          </div>

          <h1 className="mt-2 text-lg font-bold tracking-tight text-ink-primary sm:text-2xl">
            {entry.title}
          </h1>
          <p className="mt-1 text-xs text-ink-muted sm:text-sm">
            試算条件：{computed.conditionSummary}
          </p>

          <div
            role="note"
            className="mt-3 flex items-start gap-2 rounded-lg border border-pr-border bg-pr-bg px-3 py-2 text-[11px] leading-relaxed text-pr-text sm:text-xs"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-pr-badge-text" />
            <p>
              <span className="mr-1.5 inline-block rounded bg-pr-badge-bg px-1.5 py-0.5 text-[10px] font-bold text-pr-badge-text">
                PR
              </span>
              本ページにはアフィリエイトリンク（PR）が含まれます。比較金額・順位は公開スペックと計算式のみで算出しており、報酬による操作は一切ありません。
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-3 pt-5 sm:px-6 lg:max-w-5xl">
        {/* 結論サマリー */}
        <section
          aria-labelledby="summary-heading"
          className="rounded-2xl border border-accent-border/40 bg-surface p-4 shadow-card sm:p-6"
        >
          <h2
            id="summary-heading"
            className="text-base font-bold text-ink-primary sm:text-lg"
          >
            結論サマリー
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {entry.summary}
          </p>

          {computed.cheapestRow && computed.mostExpensiveRow && (
            <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded-xl border border-line-subtle bg-surface-inset p-3">
                <p className="text-[11px] font-medium text-ink-muted">
                  この条件での最安モデル
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-ink-primary">
                  {computed.cheapestRow.brand} {computed.cheapestRow.name}
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-accent-text tabular-nums">
                  {formatYen(computed.cheapestRow.totalCost)}
                </p>
              </div>
              <div className="rounded-xl border border-line-subtle bg-surface-inset p-3">
                <p className="text-[11px] font-medium text-ink-muted">
                  比較対象内の最高額モデル
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-ink-primary">
                  {computed.mostExpensiveRow.brand}{" "}
                  {computed.mostExpensiveRow.name}
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-ink-primary tabular-nums">
                  {formatYen(computed.mostExpensiveRow.totalCost)}
                </p>
              </div>
              <div className="rounded-xl border border-line-subtle bg-surface-inset p-3">
                <p className="text-[11px] font-medium text-ink-muted">
                  最安〜最高額の差（{computed.primaryYears}年間）
                </p>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  月あたり約{" "}
                  {formatYen(
                    Math.round(
                      computed.diffFromCheapestToHighest /
                        (computed.primaryYears * 12)
                    )
                  )}{" "}
                  の差
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-tone-neg-text tabular-nums">
                  {formatYen(computed.diffFromCheapestToHighest)}
                </p>
              </div>
            </div>
          )}

          <ul className="mt-4 space-y-1.5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {entry.keyTakeaways.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-tone-pos-text" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 実数値比較テーブル */}
        <section
          aria-labelledby="table-heading"
          className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="table-heading"
              className="text-base font-bold text-ink-primary sm:text-lg"
            >
              代表機種の{computed.primaryYears}年間 実質総額比較表
            </h2>
            <span className="text-[11px] text-ink-muted">
              既存JSONデータ＋計算式で自動算出
            </span>
          </div>

          <div className="mt-3.5 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-line-subtle text-[11px] text-ink-muted">
                  <th className="py-2 pr-2 font-semibold">順位・機種</th>
                  <th className="px-2 py-2 font-semibold">本体参考</th>
                  <th className="px-2 py-2 font-semibold">
                    {computed.rows[0]?.runningCostLabel ?? "維持費"}
                  </th>
                  {computed.rows[0]?.hasElectricity && (
                    <th className="px-2 py-2 font-semibold">電気代</th>
                  )}
                  <th className="px-2 py-2 font-semibold">
                    {computed.primaryYears}年総額
                  </th>
                  {computed.secondaryYears && (
                    <th className="px-2 py-2 font-semibold">
                      参考：{computed.secondaryYears}年
                    </th>
                  )}
                  <th className="py-2 pl-2 font-semibold">最新価格（PR）</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-divider">
                {computed.rows.map((row, idx) => {
                  const barPct = Math.max(
                    10,
                    Math.round((row.totalCost / maxTotalCost) * 100)
                  );
                  return (
                    <tr key={row.productId} className="align-top">
                      <td className="py-3 pr-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-[10px] font-bold tabular-nums ${
                              idx === 0
                                ? "bg-rank-gold text-rank-gold-ink"
                                : "border border-line-subtle bg-surface-elevated text-ink-secondary"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="rounded bg-surface-elevated px-1.5 py-0.5 text-[10px] font-semibold text-ink-secondary">
                            {row.typeLabel}
                          </span>
                        </div>
                        <p className="mt-1 font-bold text-ink-primary">
                          {row.brand} {row.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          {row.detailNote}
                        </p>
                        <div className="mt-1.5 h-2 w-full max-w-[200px] overflow-hidden rounded-full bg-surface-inset">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${barPct}%` }}
                          />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 font-semibold text-ink-primary tabular-nums">
                        {formatYen(row.upfrontCost)}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 font-semibold text-ink-primary tabular-nums">
                        {formatYen(row.runningCost)}
                      </td>
                      {row.hasElectricity && (
                        <td className="whitespace-nowrap px-2 py-3 font-semibold text-ink-primary tabular-nums">
                          {formatYen(row.electricityCost)}
                        </td>
                      )}
                      <td className="whitespace-nowrap px-2 py-3 tabular-nums">
                        <p className="text-sm font-extrabold text-ink-primary">
                          {formatYen(row.totalCost)}
                        </p>
                        <p className="text-[10px] text-ink-muted">
                          年{formatYen(row.annualAverageCost)}（月
                          {formatYen(row.monthlyAverageCost)}）
                        </p>
                      </td>
                      {computed.secondaryYears && (
                        <td className="whitespace-nowrap px-2 py-3 font-semibold text-ink-secondary tabular-nums">
                          {row.secondaryTotalCost !== undefined
                            ? formatYen(row.secondaryTotalCost)
                            : "-"}
                        </td>
                      )}
                      <td className="whitespace-nowrap py-3 pl-2">
                        <div className="flex flex-wrap gap-1">
                          <a
                            href={row.amazonUrl}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            className="inline-flex items-center gap-0.5 rounded-md bg-cta-amazon px-2 py-1 text-[10px] font-bold text-cta-amazon-ink hover:bg-cta-amazon-hover"
                          >
                            Amazon
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                          <a
                            href={row.rakutenUrl}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            className="inline-flex items-center gap-0.5 rounded-md bg-cta-rakuten px-2 py-1 text-[10px] font-bold text-white hover:bg-cta-rakuten-hover"
                          >
                            楽天
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                          <a
                            href={row.yahooUrl}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            className="inline-flex items-center gap-0.5 rounded-md bg-cta-yahoo px-2 py-1 text-[10px] font-bold text-white hover:bg-cta-yahoo-hover"
                          >
                            Yahoo!
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* シミュレーター誘導CTA */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-border/40 bg-accent-soft/50 p-3.5">
            <div className="flex items-start gap-2">
              <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" />
              <p className="text-xs leading-relaxed text-ink-primary">
                使用年数・電気代単価・利用頻度をご自身の家庭に合わせて変更し、全機種の最新ランキングを確認できます。
              </p>
            </div>
            <Link
              href={entry.ctaHref}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-accent-hover sm:text-sm"
            >
              <span>{entry.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </section>

        {/* 前提条件・注意点 */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card">
            <h2 className="text-sm font-bold text-ink-primary">
              この比較の前提条件
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary">
              {entry.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-tone-neg-border bg-tone-neg-bg p-4 shadow-card">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-tone-neg-text">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              結論が変わるケース・注意点
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-ink-secondary">
              {entry.caveats.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* よくある質問（FAQ） */}
        <section
          aria-labelledby="faq-heading"
          className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 shrink-0 text-accent-text" />
            <h2
              id="faq-heading"
              className="text-base font-bold text-ink-primary sm:text-lg"
            >
              よくある質問（FAQ）
            </h2>
          </div>
          <dl className="mt-3.5 space-y-3">
            {entry.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-line-subtle bg-surface-inset p-3.5"
              >
                <dt className="text-xs font-bold text-ink-primary sm:text-sm">
                  Q. {faq.question}
                </dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                  A. {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* 計算根拠・中立性ポリシー */}
        <MethodologyPolicySection category={entry.category} defaultOpen={false} />

        {/* 関連比較リンク */}
        <RelatedCompareLinks category={entry.category} />

        <SiteFooter
          disclaimer="当ページの比較数値はメーカー公開スペックと当サイト標準単価に基づく参考値です。最新の販売価格・在庫・仕様・消耗品価格は各販売店およびメーカー公式サイトをご確認ください。"
          lastUpdated={computed.lastUpdated}
        />
      </main>
    </div>
  );
}
