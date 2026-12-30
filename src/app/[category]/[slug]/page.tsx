import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  ExternalLink,
  Info,
  ShieldCheck,
} from "lucide-react";
import { CrossCategoryLinks } from "@/components/CrossCategoryLinks";
import { MethodologyPolicySection } from "@/components/MethodologyPolicySection";
import { SiteFooter } from "@/components/SiteFooter";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import {
  getProductDetailData,
  isValidModelCategory,
} from "@/lib/productDetail";
import { buildOgImagePath } from "@/lib/shareQuery";
import { formatYen } from "@/lib/tco";

export const dynamic = "force-dynamic";

interface ModelDetailPageProps {
  params: {
    category: string;
    slug: string;
  };
}

export function generateMetadata({ params }: ModelDetailPageProps): Metadata {
  if (!isValidModelCategory(params.category)) {
    return { title: "ページが見つかりません｜家電TCO検証ラボ" };
  }
  const runtimeConfig = getServerRuntimeConfig();
  const detail = getProductDetailData(
    params.category,
    params.slug,
    runtimeConfig.affiliateConfig
  );
  if (!detail) {
    return { title: "ページが見つかりません｜家電TCO検証ラボ" };
  }

  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  const canonicalPath = `/${detail.category}/${detail.id}`;
  const title = `${detail.brand} ${detail.name}の${detail.defaultYears}年実質総額・電気代はいくら？【2026年最新】｜家電TCO検証ラボ`;
  const description = `${detail.brand} ${detail.name}（本体参考${formatYen(detail.upfrontPrice)}）を${detail.defaultYears}年間使った実質総額は約${formatYen(detail.defaultTotalCost)}。年数・使用頻度別の試算表、向いている人・注意点、ライバル機種比較を掲載。`;
  const ogImage = buildOgImagePath(detail.category, {
    cond: `${detail.categoryLabel} 個別試算（${detail.defaultYears}年標準）`,
    top: `${detail.brand} ${detail.name}`,
    total: `約${formatYen(detail.defaultTotalCost)}`,
    sub: `本体 ${formatYen(detail.upfrontPrice)} ＋ 維持費`,
  });

  return {
    metadataBase,
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title,
      description,
      url: canonicalPath,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default function ModelDetailPage({ params }: ModelDetailPageProps) {
  if (!isValidModelCategory(params.category)) {
    notFound();
  }

  const runtimeConfig = getServerRuntimeConfig();
  const detail = getProductDetailData(
    params.category,
    params.slug,
    runtimeConfig.affiliateConfig
  );
  if (!detail) {
    notFound();
  }

  const siteUrl = runtimeConfig.siteUrl.replace(/\/+$/, "");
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
        name: detail.categoryLabel,
        item: `${siteUrl}${detail.simulatorHref}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `${detail.brand} ${detail.name}`,
        item: `${siteUrl}/${detail.category}/${detail.id}`,
      },
    ],
  };

  return (
    <div className="min-h-screen pb-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className="border-b border-line-subtle bg-header/90 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-3 py-3 sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink-secondary transition hover:text-accent-text"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-accent-border shadow-[0_0_8px_rgba(59,130,246,0.75)]" />
              <span>家電TCO検証ラボ</span>
            </Link>
            <Link
              href={detail.simulatorHref}
              className="inline-flex items-center gap-1 rounded-lg border border-line-subtle bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{detail.categoryLabel}一覧へ戻る</span>
            </Link>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {detail.specBadges.map((badge) => (
              <span
                key={badge}
                className="rounded-full border border-accent-border/30 bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-text"
              >
                {badge}
              </span>
            ))}
            <span className="text-[11px] text-ink-muted">
              基準日: {detail.lastUpdated}
            </span>
          </div>

          <h1 className="mt-2 text-lg font-bold leading-snug tracking-tight text-ink-primary sm:text-2xl">
            {detail.brand} {detail.name} の{detail.defaultYears}
            年実質総額・維持費試算【2026年最新】
          </h1>

          <div
            role="note"
            className="mt-3 flex items-start gap-2 rounded-lg border border-pr-border bg-pr-bg px-3 py-2 text-[11px] leading-relaxed text-pr-text sm:text-xs"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-pr-badge-text" />
            <p>
              <span className="mr-1.5 inline-block rounded bg-pr-badge-bg px-1.5 py-0.5 text-[10px] font-bold text-pr-badge-text">
                PR
              </span>
              本ページにはアフィリエイトリンク（PR）が含まれます。金額はメーカー公開仕様と標準単価に基づく試算目安であり、最新価格は各販売ページでご確認ください。
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-3 pt-5 sm:px-6">
        {/* 標準条件のサマリーKPI */}
        <section
          aria-label="標準条件の実質総額サマリー"
          className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-accent-border/40 bg-accent-soft/40 p-3.5">
              <p className="text-[11px] font-semibold text-accent-text">
                {detail.defaultYears}年間の実質総額（標準）
              </p>
              <p className="mt-1 text-2xl font-extrabold text-ink-primary tabular-nums">
                {formatYen(detail.defaultTotalCost)}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-secondary tabular-nums">
                月あたり換算 {formatYen(detail.defaultMonthlyCost)}
              </p>
            </div>

            <div className="rounded-xl border border-line-subtle bg-surface-inset p-3.5">
              <p className="text-[11px] font-semibold text-ink-muted">
                本体参考価格
              </p>
              <p className="mt-1 text-xl font-extrabold text-ink-primary tabular-nums">
                {formatYen(detail.upfrontPrice)}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-secondary">
                {detail.typeLabel}
              </p>
            </div>

            <div className="rounded-xl border border-line-subtle bg-surface-inset p-3.5">
              <p className="text-[11px] font-semibold text-ink-muted">
                {detail.defaultYears}年間の維持費合計
              </p>
              <p className="mt-1 text-xl font-extrabold text-ink-primary tabular-nums">
                {formatYen(
                  detail.defaultRunningCost + detail.defaultElectricityCost
                )}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-secondary tabular-nums">
                {detail.runningLabel}: {formatYen(detail.defaultRunningCost)}
                {detail.hasElectricity
                  ? ` ／ 電気代: ${formatYen(detail.defaultElectricityCost)}`
                  : ""}
              </p>
            </div>
          </div>

          {/* PRアフィリエイトリンク */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <a
              href={detail.affiliateLinks.amazon}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-line-strong bg-cta-amazon px-2 py-2.5 text-xs font-bold text-white transition hover:bg-cta-amazon-hover sm:text-sm"
            >
              <span>Amazonで確認</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
            <a
              href={detail.affiliateLinks.rakuten}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-cta-rakuten-hover/60 bg-cta-rakuten px-2 py-2.5 text-xs font-bold text-white transition hover:bg-cta-rakuten-hover sm:text-sm"
            >
              <span>楽天で確認</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
            <a
              href={detail.affiliateLinks.yahoo}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-cta-yahoo-hover/60 bg-cta-yahoo px-2 py-2.5 text-xs font-bold text-white transition hover:bg-cta-yahoo-hover sm:text-sm"
            >
              <span>Yahoo!で確認</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>
        </section>

        {/* 年数×使用頻度別 TCO試算表 */}
        <section
          aria-labelledby="scenario-table-heading"
          className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
        >
          <div className="flex items-center gap-1.5">
            <Calculator className="h-4 w-4 text-accent-text" />
            <h2
              id="scenario-table-heading"
              className="text-sm font-bold text-ink-primary sm:text-base"
            >
              使用年数・頻度別の実質総額（TCO）試算表
            </h2>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[440px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-line-strong text-ink-muted">
                  <th className="py-2 pr-3 font-semibold">使用年数</th>
                  <th className="px-3 py-2 text-right font-semibold">
                    {detail.frequencyLabels.light}
                  </th>
                  <th className="px-3 py-2 text-right font-bold text-accent-text">
                    {detail.frequencyLabels.standard}
                  </th>
                  <th className="py-2 pl-3 text-right font-semibold">
                    {detail.frequencyLabels.heavy}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-divider tabular-nums">
                {detail.scenarioRows.map((row) => (
                  <tr key={row.years} className="hover:bg-surface-hover/50">
                    <td className="py-2.5 pr-3 font-bold text-ink-primary">
                      {row.years}年間
                    </td>
                    <td className="px-3 py-2.5 text-right text-ink-secondary">
                      {formatYen(row.light)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-extrabold text-ink-primary">
                      {formatYen(row.standard)}
                    </td>
                    <td className="py-2.5 pl-3 text-right text-ink-secondary">
                      {formatYen(row.heavy)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3">
            <Link
              href={detail.simulatorHref}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-accent-hover sm:text-sm"
            >
              <span>自分の条件でシミュレーターを試す</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </section>

        {/* 向いている人・注意点・計算根拠・独自分析 */}
        <section className="space-y-3 rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6">
          <h2 className="text-sm font-bold text-ink-primary sm:text-base">
            特徴・注意点・計算根拠
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-tone-pos-border bg-tone-pos-bg p-3">
              <p className="flex items-center gap-1 text-xs font-bold text-tone-pos-text">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                この機種が向いている人
              </p>
              <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-ink-secondary">
                {detail.bestFor.map((item) => (
                  <li key={item}>・{item}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-tone-neg-border bg-tone-neg-bg p-3">
              <p className="flex items-center gap-1 text-xs font-bold text-tone-neg-text">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                注意点（デメリット）
              </p>
              <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-ink-secondary">
                {detail.cons.map((item) => (
                  <li key={item}>・{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-line-subtle bg-surface-inset p-3 text-xs leading-relaxed text-ink-secondary">
            <p className="font-bold text-ink-primary">計算根拠・仕様出典</p>
            <p className="mt-1">{detail.specSourceNote}</p>
          </div>

          {detail.buyerInsights && (
            <div className="space-y-2 rounded-xl border border-line-subtle bg-surface-elevated p-3 text-xs leading-relaxed text-ink-secondary">
              <p className="flex items-center gap-1.5 font-bold text-ink-primary">
                <ShieldCheck className="h-4 w-4 text-tone-pos-text" />
                独自分析（評判傾向・購入前チェック）
              </p>
              {detail.buyerInsights.praisePoints.length > 0 && (
                <div>
                  <p className="font-semibold text-tone-pos-text">評価されやすい傾向</p>
                  <ul className="mt-0.5 list-disc space-y-0.5 pl-4">
                    {detail.buyerInsights.praisePoints.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
              {detail.buyerInsights.regretPoints.length > 0 && (
                <div>
                  <p className="font-semibold text-tone-warn-text">後悔・見落としやすい点</p>
                  <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-ink-muted">
                    {detail.buyerInsights.regretPoints.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}
              {detail.buyerInsights.checkBeforeBuy && (
                <p className="rounded-lg bg-surface-inset px-2.5 py-1.5 text-[11px] text-ink-primary">
                  <span className="font-bold">購入前チェック：</span>
                  {detail.buyerInsights.checkBeforeBuy}
                </p>
              )}
            </div>
          )}
        </section>

        {/* 同価格帯・同タイプのライバル比較 */}
        <section
          aria-labelledby="rivals-heading"
          className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
        >
          <h2
            id="rivals-heading"
            className="text-sm font-bold text-ink-primary sm:text-base"
          >
            同タイプ・同価格帯のライバル機種と比較（{detail.defaultYears}
            年標準）
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[480px] border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-line-strong text-ink-muted">
                  <th className="py-2 pr-3 font-semibold">機種名</th>
                  <th className="px-3 py-2 text-right font-semibold">
                    本体参考価格
                  </th>
                  <th className="px-3 py-2 text-right font-semibold">
                    {detail.defaultYears}年実質総額
                  </th>
                  <th className="py-2 pl-3 text-right font-semibold">
                    本機種との差
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-divider tabular-nums">
                <tr className="bg-accent-soft/30">
                  <td className="py-2.5 pr-3 font-bold text-ink-primary">
                    {detail.brand} {detail.name}（本機種）
                  </td>
                  <td className="px-3 py-2.5 text-right text-ink-secondary">
                    {formatYen(detail.upfrontPrice)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-extrabold text-accent-text">
                    {formatYen(detail.defaultTotalCost)}
                  </td>
                  <td className="py-2.5 pl-3 text-right text-ink-muted">基準</td>
                </tr>
                {detail.rivals.map((rival) => (
                  <tr key={rival.id} className="hover:bg-surface-hover/50">
                    <td className="py-2.5 pr-3 font-semibold text-ink-primary">
                      <Link
                        href={rival.href}
                        className="text-accent-text hover:underline"
                      >
                        {rival.brand} {rival.name}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-right text-ink-secondary">
                      {formatYen(rival.upfrontPrice)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-ink-primary">
                      {formatYen(rival.totalCost)}
                    </td>
                    <td
                      className={`py-2.5 pl-3 text-right font-semibold ${
                        rival.diffFromCurrent < 0
                          ? "text-tone-pos-text"
                          : rival.diffFromCurrent > 0
                            ? "text-tone-neg-text"
                            : "text-ink-muted"
                      }`}
                    >
                      {rival.diffFromCurrent > 0 ? "+" : ""}
                      {formatYen(rival.diffFromCurrent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <MethodologyPolicySection />
        <CrossCategoryLinks currentCategory={detail.category} />
        <SiteFooter
          disclaimer={detail.disclaimer}
          lastUpdated={detail.lastUpdated}
        />
      </main>
    </div>
  );
}
