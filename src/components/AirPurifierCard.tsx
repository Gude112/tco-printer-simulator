"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
} from "lucide-react";
import { MallAffiliateButtons } from "@/components/MallAffiliateButtons";
import { ProductThumbnailSlot } from "@/components/ProductThumbnailSlot";
import { RankBadge } from "@/components/RankBadge";
import type { AffiliateConfig } from "@/config/affiliate";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  AIR_PURIFIER_ROOM_CLASS_LABELS,
  AIR_PURIFIER_TYPE_LABELS,
} from "@/lib/airPurifierTco";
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <ProductThumbnailSlot
            imageUrl={product.imageUrl}
            alt={`${product.brand} ${product.name}`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <RankBadge rank={rank} />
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
            {!isCustom && (
              <Link
                href={`/air-purifiers/${product.id}`}
                className="mt-0.5 inline-block text-[11px] font-semibold text-accent-text transition hover:underline"
              >
                詳細・年数別試算とライバル比較を見る →
              </Link>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-line-divider bg-surface-inset px-3 py-2 sm:shrink-0 sm:items-end sm:border-0 sm:bg-transparent sm:p-0 sm:text-right">
          <div className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-end sm:gap-0">
            <p className="text-[11px] font-semibold text-ink-muted">
              {years}年間の実質総額（目安）
            </p>
            <p className="text-2xl font-extrabold tracking-tight text-ink-primary tabular-nums sm:text-3xl">
              {formatYen(breakdown.totalCost)}
            </p>
          </div>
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

      {/* アクションエリア：PRアフィリエイトリンク ＋ お気に入り比較に保存 */}
      {!isCustom && (
        <div className="mt-3.5 space-y-2.5 border-t border-line-divider pt-3.5">
          <MallAffiliateButtons
            links={links}
            category="air-purifiers"
            productId={product.id}
          />

          <button
            type="button"
            disabled={isSaving}
            onClick={() => onSave(breakdown)}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              isSaved
                ? "border-accent-border bg-accent-soft text-accent-text"
                : "border-line-subtle bg-transparent text-ink-secondary hover:border-line-strong hover:bg-surface-elevated hover:text-ink-primary"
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
