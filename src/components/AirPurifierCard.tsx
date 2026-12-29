"use client";

import { Bookmark, BookmarkCheck, ExternalLink, Info } from "lucide-react";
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
}: AirPurifierCardProps) {
  const { product } = breakdown;
  const diffFromBest = breakdown.totalCost - bestTotalCost;
  const barWidthPct =
    maxTotalCost > 0
      ? Math.max(8, Math.round((breakdown.totalCost / maxTotalCost) * 100))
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
    <article className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card transition hover:border-line-strong sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${
                rank === 1
                  ? "bg-accent text-white"
                  : rank <= 3
                    ? "bg-accent-soft text-accent-text"
                    : "bg-surface-elevated text-ink-secondary"
              }`}
            >
              {rank}位
            </span>
            <span className="rounded border border-line-subtle bg-surface-elevated px-1.5 py-0.5 text-[10px] font-semibold text-ink-secondary">
              {AIR_PURIFIER_ROOM_CLASS_LABELS[product.roomClass]}
            </span>
            <span className="rounded border border-line-subtle bg-surface-inset px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
              {AIR_PURIFIER_TYPE_LABELS[product.purifierType]}
            </span>
            <span className="rounded border border-tone-pos-border bg-tone-pos-bg px-1.5 py-0.5 text-[10px] font-semibold text-tone-pos-text">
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
          <h3 className="text-base font-bold leading-snug text-ink-primary sm:text-lg">
            {product.name}
          </h3>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[10px] font-semibold text-ink-muted">
            {years}年間の実質総額
          </p>
          <p className="text-2xl font-extrabold tracking-tight text-ink-primary tabular-nums">
            {formatYen(breakdown.totalCost)}
          </p>
          <p className="text-[11px] font-medium text-ink-secondary tabular-nums">
            年あたり {formatYen(breakdown.annualAverageCost)}（{years * 12}
            ヶ月換算 月{formatYen(breakdown.monthlyAverageCost)}）
          </p>
          {rank === 1 ? (
            <p className="mt-0.5 text-[10px] font-bold text-tone-pos-text">
              条件内で最安
            </p>
          ) : (
            <p className="mt-0.5 text-[10px] font-semibold text-tone-neg-text tabular-nums">
              1位との差 +{formatYen(diffFromBest)}
            </p>
          )}
        </div>
      </div>

      {/* コスト内訳バー */}
      <div className="mt-3.5">
        <div
          className="flex h-3 w-full overflow-hidden rounded-full bg-surface-inset"
          style={{ width: `${barWidthPct}%` }}
          aria-label={`本体${Math.round(breakdown.upfrontRatio * 100)}%、消耗品${Math.round(breakdown.consumableRatio * 100)}%、電気代${Math.round(breakdown.electricityRatio * 100)}%`}
        >
          <div
            className="bg-cost-upfront"
            style={{ width: `${breakdown.upfrontRatio * 100}%` }}
          />
          <div
            className="bg-cost-ink"
            style={{ width: `${breakdown.consumableRatio * 100}%` }}
          />
          <div
            className="bg-cost-electricity"
            style={{ width: `${breakdown.electricityRatio * 100}%` }}
          />
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] tabular-nums">
          <div className="rounded-lg border border-line-subtle bg-surface-inset px-2 py-1.5">
            <span className="flex items-center gap-1 text-[10px] text-ink-muted">
              <span className="h-2 w-2 rounded-full bg-cost-upfront" />
              本体参考価格
            </span>
            <p className="mt-0.5 font-bold text-ink-primary">
              {formatYen(breakdown.upfrontCost)}
            </p>
          </div>
          <div className="rounded-lg border border-line-subtle bg-surface-inset px-2 py-1.5">
            <span className="flex items-center gap-1 text-[10px] text-ink-muted">
              <span className="h-2 w-2 rounded-full bg-cost-ink" />
              消耗品（{years}年）
            </span>
            <p className="mt-0.5 font-bold text-ink-primary">
              {formatYen(breakdown.totalConsumableCost)}
            </p>
          </div>
          <div className="rounded-lg border border-line-subtle bg-surface-inset px-2 py-1.5">
            <span className="flex items-center gap-1 text-[10px] text-ink-muted">
              <span className="h-2 w-2 rounded-full bg-cost-electricity" />
              電気代（{breakdown.activeWatts}W）
            </span>
            <p className="mt-0.5 font-bold text-ink-primary">
              {formatYen(breakdown.totalElectricityCost)}
            </p>
          </div>
        </div>
      </div>

      {/* 特徴・注意点 */}
      <div className="mt-3 grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
        <div className="rounded-lg bg-surface-elevated p-2.5">
          <p className="font-bold text-tone-pos-text">向いている使い方</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ink-secondary">
            {product.bestFor.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg bg-surface-elevated p-2.5">
          <p className="font-bold text-tone-neg-text">注意点</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ink-secondary">
            {product.cons.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-2 flex items-start gap-1 text-[10px] leading-relaxed text-ink-muted">
        <Info className="mt-0.5 h-3 w-3 shrink-0" />
        <span>
          {product.consumableNote} ／ {product.specSourceNote}
        </span>
      </p>

      {/* アクションボタン */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line-divider pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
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
            className="inline-flex items-center gap-1 rounded-lg bg-cta-amazon px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-cta-amazon-hover"
          >
            Amazonで確認
            <ExternalLink className="h-3 w-3" />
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
            className="inline-flex items-center gap-1 rounded-lg bg-cta-rakuten px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-cta-rakuten-hover"
          >
            楽天で確認
            <ExternalLink className="h-3 w-3" />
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
            className="inline-flex items-center gap-1 rounded-lg bg-cta-yahoo px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-cta-yahoo-hover"
          >
            Yahoo!で確認
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <button
          type="button"
          disabled={isSaving}
          onClick={() => onSave(breakdown)}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition ${
            isSaved
              ? "border-tone-pos-border bg-tone-pos-bg text-tone-pos-text"
              : "border-line-strong bg-surface-elevated text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
          }`}
        >
          {isSaved ? (
            <BookmarkCheck className="h-3.5 w-3.5" />
          ) : (
            <Bookmark className="h-3.5 w-3.5" />
          )}
          <span>{isSaved ? "保存済み" : "比較を保存"}</span>
        </button>
      </div>
    </article>
  );
}
