"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import type { AffiliateConfig } from "@/config/affiliate";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  AIR_PURIFIER_ROOM_CLASS_LABELS,
  AIR_PURIFIER_TYPE_LABELS,
} from "@/lib/airPurifierTco";
import { trackAffiliateClick } from "@/lib/analytics";
import { formatYen } from "@/lib/tco";
import type { AirPurifierTcoBreakdown } from "@/types/airPurifier";

interface AirPurifierCardProps {
  breakdown: AirPurifierTcoBreakdown;
  rank: number;
  years: number;
  bestTotalCost: number;
  maxTotalCost: number;
  affiliateConfig: AffiliateConfig;
  isSaved: boolean;
  isSaving: boolean;
  onSave: (breakdown: AirPurifierTcoBreakdown) => void;
  isCustom?: boolean;
}

export function AirPurifierCard({
  breakdown,
  rank,
  years,
  bestTotalCost,
  maxTotalCost,
  affiliateConfig,
  isSaved,
  isSaving,
  onSave,
  isCustom = false,
}: AirPurifierCardProps) {
  const [showBasis, setShowBasis] = useState(false);
  const [showInsights, setShowInsights] = useState(false);

  const { product } = breakdown;
  const isTopRank = rank === 1;
  const diffFromBest = breakdown.totalCost - bestTotalCost;
  const barWidthPct =
    maxTotalCost > 0
      ? Math.max(12, Math.round((breakdown.totalCost / maxTotalCost) * 100))
      : 100;

  const links = buildProductAffiliateLinks(
    {
      name: product.name,
      brand: product.brand,
      searchKeyword: product.searchKeyword,
      affiliateLinks: product.affiliateLinks,
    },
    affiliateConfig
  );

  const filterBadge =
    product.filterLifeYears === null
      ? "フィルター交換不要"
      : `フィルター目安${product.filterLifeYears}年`;

  return (
    <article
      className={`rounded-2xl border bg-surface p-4 shadow-card transition sm:p-5 ${
        isCustom
          ? "border-accent-border/70 ring-1 ring-accent-border/30"
          : isTopRank
            ? "border-rank-gold/60 ring-1 ring-rank-gold/25"
            : "border-line-subtle hover:border-line-strong"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                isTopRank
                  ? "bg-rank-gold text-rank-gold-ink shadow-sm"
                  : "border border-line-subtle bg-surface-elevated text-ink-secondary"
              }`}
            >
              {rank}位{isTopRank ? "・条件内で最安" : ""}
            </span>
            {isCustom && (
              <span className="rounded-md border border-accent-border bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent-text">
                カスタム追加
              </span>
            )}
            <span className="rounded-md border border-accent-border/30 bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent-text">
              {AIR_PURIFIER_ROOM_CLASS_LABELS[product.roomClass]}
            </span>
            <span className="rounded-md border border-line-subtle bg-surface-elevated px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
              {AIR_PURIFIER_TYPE_LABELS[product.purifierType]}
            </span>
            <span className="rounded-md border border-tone-pos-border bg-tone-pos-bg px-2 py-0.5 text-[11px] font-semibold text-tone-pos-text">
              {filterBadge}
            </span>
          </div>

          <p className="mt-1.5 text-[11px] font-semibold text-ink-muted">
            {product.brand} ／ 最大{product.maxAreaTatami}畳
            {product.areaStandardNote ? `（${product.areaStandardNote}）` : ""}
            {product.hasHumidifier && product.tankCapacityL
              ? ` ／ 加湿${product.tankCapacityL}L`
              : ""}
          </p>
          <h3 className="mt-0.5 text-base font-bold leading-snug text-ink-primary sm:text-lg">
            {isCustom ? (
              product.name
            ) : (
              <Link
                href={`/air-purifiers/${product.id}`}
                className="transition hover:text-accent-text hover:underline"
              >
                {product.name}
              </Link>
            )}
          </h3>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[11px] font-semibold text-ink-muted">
            {years}年間の実質総額
          </p>
          <p className="text-2xl font-extrabold tracking-tight text-ink-primary tabular-nums">
            {formatYen(breakdown.totalCost)}
          </p>
          <p className="text-[11px] font-medium text-ink-secondary tabular-nums">
            年あたり {formatYen(breakdown.annualAverageCost)}（{years * 12}
            ヶ月換算 月{formatYen(breakdown.monthlyAverageCost)}）
          </p>
          {!isTopRank && (
            <p className="mt-0.5 text-[11px] font-semibold text-tone-neg-text tabular-nums">
              1位との差 +{formatYen(diffFromBest)}
            </p>
          )}
        </div>
      </div>

      {/* コスト内訳 積み上げバーグラフ（本体・消耗品・電気代） */}
      <div className="mt-3.5">
        <div className="flex items-center justify-between text-[11px] font-semibold text-ink-muted">
          <span>コスト内訳（本体＋消耗品＋電気代）</span>
          <span className="tabular-nums">{years}年間合計</span>
        </div>

        <div
          className="mt-1.5 h-5 w-full overflow-hidden rounded-full border border-line-divider bg-surface-inset"
          role="img"
          aria-label={`本体${formatYen(breakdown.upfrontCost)}、消耗品${formatYen(breakdown.totalConsumableCost)}、電気代${formatYen(breakdown.totalElectricityCost)}`}
        >
          <div
            className="flex h-full overflow-hidden rounded-full transition-all duration-300"
            style={{ width: `${barWidthPct}%` }}
          >
            <div
              className="h-full bg-cost-upfront"
              style={{ width: `${breakdown.upfrontRatio * 100}%` }}
              title={`本体参考価格: ${formatYen(breakdown.upfrontCost)}`}
            />
            <div
              className="h-full bg-cost-ink"
              style={{ width: `${breakdown.consumableRatio * 100}%` }}
              title={`消耗品総額: ${formatYen(breakdown.totalConsumableCost)}`}
            />
            <div
              className="h-full bg-cost-electricity"
              style={{ width: `${breakdown.electricityRatio * 100}%` }}
              title={`電気代総額: ${formatYen(breakdown.totalElectricityCost)}`}
            />
          </div>
        </div>

        <dl className="mt-2 grid grid-cols-3 gap-1.5 text-center sm:gap-2">
          <div className="rounded-lg border border-cost-upfront-border/60 bg-cost-upfront-bg px-1.5 py-1.5">
            <dt className="flex items-center justify-center gap-1 text-[10px] font-semibold text-cost-upfront-text sm:text-xs">
              <span className="inline-block h-2 w-2 rounded-full bg-cost-upfront" />
              本体参考
            </dt>
            <dd className="mt-0.5 text-xs font-bold text-ink-primary tabular-nums sm:text-sm">
              {formatYen(breakdown.upfrontCost)}
            </dd>
          </div>

          <div className="rounded-lg border border-cost-ink-border/60 bg-cost-ink-bg px-1.5 py-1.5">
            <dt className="flex items-center justify-center gap-1 text-[10px] font-semibold text-cost-ink-text sm:text-xs">
              <span className="inline-block h-2 w-2 rounded-full bg-cost-ink" />
              消耗品({years}年)
            </dt>
            <dd className="mt-0.5 text-xs font-bold text-ink-primary tabular-nums sm:text-sm">
              {formatYen(breakdown.totalConsumableCost)}
            </dd>
          </div>

          <div className="rounded-lg border border-cost-electricity-border/60 bg-cost-electricity-bg px-1.5 py-1.5">
            <dt className="flex items-center justify-center gap-1 text-[10px] font-semibold text-cost-electricity-text sm:text-xs">
              <span className="inline-block h-2 w-2 rounded-full bg-cost-electricity" />
              電気代({breakdown.activeWatts}W)
            </dt>
            <dd className="mt-0.5 text-xs font-bold text-ink-primary tabular-nums sm:text-sm">
              {formatYen(breakdown.totalElectricityCost)}
            </dd>
          </div>
        </dl>
      </div>

      {/* この機種が向いている人・注意点（デメリット） */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-tone-pos-border bg-tone-pos-bg p-2.5">
          <p className="flex items-center gap-1 text-xs font-bold text-tone-pos-text">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-tone-pos-text" />
            この機種が向いている人
          </p>
          <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-ink-secondary">
            {product.bestFor.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-tone-pos-text" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-tone-neg-border bg-tone-neg-bg p-2.5">
          <p className="flex items-center gap-1 text-xs font-bold text-tone-neg-text">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-tone-neg-text" />
            注意点（デメリット）
          </p>
          <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-ink-secondary">
            {product.cons.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-tone-neg-text" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 折りたたみ：計算根拠・前提条件 ＋ 独自分析（共通仕様） */}
      <div className="mt-3 space-y-2">
        <button
          type="button"
          onClick={() => setShowBasis((v) => !v)}
          aria-expanded={showBasis}
          className="flex w-full items-center justify-between rounded-xl border border-line-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
        >
          <span className="inline-flex items-center gap-1.5">
            <Calculator className="h-3.5 w-3.5 text-accent-text" />
            <span>計算根拠・前提条件を見る</span>
          </span>
          {showBasis ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" />
          )}
        </button>

        {showBasis && (
          <div className="rounded-xl border border-line-subtle bg-surface-inset p-3 text-xs leading-relaxed text-ink-secondary">
            <p>
              <span className="font-semibold text-ink-primary">消耗品前提：</span>
              {product.consumableNote}
            </p>
            <p className="mt-1">
              <span className="font-semibold text-ink-primary">仕様・価格根拠：</span>
              {product.specSourceNote}
            </p>
            <p className="mt-1 tabular-nums">
              <span className="font-semibold text-ink-primary">消費電力：</span>
              静音 {product.powerWattsSilent}W ／ 標準 {product.powerWattsStandard}W ／ 強 {product.powerWattsTurbo}W
            </p>
          </div>
        )}

        {product.buyerInsights && (
          <>
            <button
              type="button"
              onClick={() => setShowInsights((v) => !v)}
              aria-expanded={showInsights}
              className="flex w-full items-center justify-between rounded-xl border border-line-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
            >
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-tone-pos-text" />
                <span>独自分析（評判傾向・落とし穴）を見る</span>
              </span>
              {showInsights ? (
                <ChevronUp className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" />
              )}
            </button>
            {showInsights && (
              <div className="space-y-2 rounded-xl border border-line-subtle bg-surface-inset p-3 text-xs leading-relaxed text-ink-secondary">
                {product.buyerInsights.praisePoints.length > 0 && (
                  <ul className="list-disc space-y-0.5 pl-4">
                    {product.buyerInsights.praisePoints.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                )}
                {product.buyerInsights.regretPoints.length > 0 && (
                  <ul className="list-disc space-y-0.5 pl-4 text-ink-muted">
                    {product.buyerInsights.regretPoints.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                )}
                {product.buyerInsights.checkBeforeBuy && (
                  <p className="text-[11px] font-medium text-ink-primary">
                    購入前チェック：{product.buyerInsights.checkBeforeBuy}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* 個別詳細ページリンク */}
      {!isCustom && (
        <div className="mt-3">
          <Link
            href={`/air-purifiers/${product.id}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-accent-text transition hover:underline"
          >
            <span>詳細・年数別試算とライバル比較を見る</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* アクションエリア：PRアフィリエイトリンク ＋ お気に入り比較に保存 */}
      {!isCustom && (
        <div className="mt-3.5 space-y-2 border-t border-line-divider pt-3.5">
          <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <span className="rounded bg-pr-badge-bg px-1.5 py-0.5 text-[10px] font-bold text-pr-badge-text">
              PR
            </span>
            <span>最新の実売価格を確認（外部サイト）</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
            <a
              href={links.amazon}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() =>
                trackAffiliateClick({
                  category: "air-purifiers",
                  productId: product.id,
                  mall: "amazon",
                })
              }
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-line-strong bg-cta-amazon px-2 py-2.5 text-xs font-bold text-white transition hover:bg-cta-amazon-hover sm:gap-1.5 sm:px-3 sm:text-sm"
            >
              <span className="sm:hidden">Amazon</span>
              <span className="hidden sm:inline">Amazonで確認</span>
              <ExternalLink className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
            </a>

            <a
              href={links.rakuten}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() =>
                trackAffiliateClick({
                  category: "air-purifiers",
                  productId: product.id,
                  mall: "rakuten",
                })
              }
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-cta-rakuten-hover/60 bg-cta-rakuten px-2 py-2.5 text-xs font-bold text-white transition hover:bg-cta-rakuten-hover sm:gap-1.5 sm:px-3 sm:text-sm"
            >
              <span className="sm:hidden">楽天</span>
              <span className="hidden sm:inline">楽天で確認</span>
              <ExternalLink className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
            </a>

            <a
              href={links.yahoo}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() =>
                trackAffiliateClick({
                  category: "air-purifiers",
                  productId: product.id,
                  mall: "yahoo",
                })
              }
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-cta-yahoo-hover/60 bg-cta-yahoo px-2 py-2.5 text-xs font-bold text-white transition hover:bg-cta-yahoo-hover sm:gap-1.5 sm:px-3 sm:text-sm"
            >
              <span className="sm:hidden">Yahoo!</span>
              <span className="hidden sm:inline">Yahoo!で確認</span>
              <ExternalLink className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
            </a>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => onSave(breakdown)}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
              isSaved
                ? "border-accent-border bg-accent-soft text-accent-text"
                : "border-line-strong bg-surface-elevated text-ink-primary hover:bg-surface-hover"
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-4 w-4 shrink-0 text-accent-text" />
                <span>比較に保存済み</span>
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4 shrink-0 text-ink-muted" />
                <span>お気に入り比較に保存</span>
              </>
            )}
          </button>
        </div>
      )}
    </article>
  );
}
