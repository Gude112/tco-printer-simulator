"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from "lucide-react";
import type { AffiliateConfig } from "@/config/affiliate";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import { trackAffiliateClick } from "@/lib/analytics";
import { formatYen, INK_SYSTEM_LABELS } from "@/lib/tco";
import type { SimulationParams, TcoBreakdown } from "@/types/product";

interface ProductCardProps {
  rank: number;
  breakdown: TcoBreakdown;
  bestTotalCost: number;
  maxTotalCost: number;
  params: SimulationParams;
  affiliateConfig: AffiliateConfig;
  lastUpdated: string;
  isSaved: boolean;
  isSaving: boolean;
  isCustom?: boolean;
  onSave: (breakdown: TcoBreakdown) => void;
}

export function ProductCard({
  rank,
  breakdown,
  bestTotalCost,
  maxTotalCost,
  params,
  affiliateConfig,
  lastUpdated,
  isSaved,
  isSaving,
  isCustom = false,
  onSave,
}: ProductCardProps) {
  const [showBasis, setShowBasis] = useState(false);
  const [showInsights, setShowInsights] = useState(false);

  const { product } = breakdown;
  const affiliateLinks = buildProductAffiliateLinks(product, affiliateConfig);
  const diffFromBest = breakdown.totalCost - bestTotalCost;
  const relativeBarWidth =
    maxTotalCost > 0
      ? Math.max(12, Math.round((breakdown.totalCost / maxTotalCost) * 100))
      : 100;

  const upfrontSegmentPct = breakdown.upfrontRatio * 100;
  const inkSegmentPct = breakdown.inkRatio * 100;
  const electricitySegmentPct = breakdown.electricityRatio * 100;

  const isTopRank = rank === 1;

  return (
    <article
      className={`rounded-2xl border bg-surface p-3.5 transition sm:p-5 ${
        isTopRank
          ? "border-accent-border/70 shadow-card-top"
          : "border-line-subtle shadow-card"
      }`}
    >
      {/* 上部：順位・製品名・実質総額 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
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
            <span className="rounded-md border border-line-subtle bg-surface-elevated px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
              {INK_SYSTEM_LABELS[product.inkSystem]}
            </span>
            <span className="text-xs font-semibold text-ink-muted">
              {product.brand}
            </span>
          </div>

          <h3 className="mt-1.5 flex flex-wrap items-center gap-1.5 text-base font-bold text-ink-primary sm:text-lg">
            {isCustom && (
              <span className="rounded-md border border-accent-border bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent-text">
                カスタム追加
              </span>
            )}
            {isCustom ? (
              <span>{product.name}</span>
            ) : (
              <Link
                href={`/printers/${product.id}`}
                className="transition hover:text-accent-text hover:underline"
              >
                {product.name}
              </Link>
            )}
          </h3>
          {!isCustom && (
            <Link
              href={`/printers/${product.id}`}
              className="mt-0.5 inline-block text-[11px] font-semibold text-accent-text transition hover:underline"
            >
              詳細・年数別試算とライバル比較を見る →
            </Link>
          )}

          {/* スペックバッジ */}
          <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-ink-muted">
            <span className="rounded border border-line-subtle bg-surface-inset px-1.5 py-0.5">
              最大 {product.maxPaperSize}
            </span>
            {product.autoDuplex && (
              <span className="rounded border border-line-subtle bg-surface-inset px-1.5 py-0.5">
                自動両面
              </span>
            )}
            {product.hasAdf && (
              <span className="rounded border border-line-subtle bg-surface-inset px-1.5 py-0.5">
                ADF搭載
              </span>
            )}
            <span className="rounded border border-line-subtle bg-surface-inset px-1.5 py-0.5 tabular-nums">
              モノクロ{product.monoCostPerPage}円 / カラー
              {product.colorCostPerPage}円
            </span>
          </div>
        </div>

        {/* 総額ハイライト */}
        <div className="flex flex-col gap-1 rounded-xl border border-line-divider bg-surface-inset px-3 py-2 sm:shrink-0 sm:items-end sm:border-0 sm:bg-transparent sm:p-0">
          <div className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-end sm:gap-0">
            <p className="text-[11px] font-medium text-ink-muted">
              {params.years}年間の実質総額（目安）
            </p>
            <p className="text-2xl font-extrabold tracking-tight text-ink-primary tabular-nums sm:text-3xl">
              {formatYen(breakdown.totalCost)}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 sm:flex-col sm:items-end">
            <p className="text-[11px] font-semibold text-ink-muted tabular-nums sm:text-xs">
              年あたり {formatYen(Math.round(breakdown.totalCost / Math.max(1, params.years)))}
              （{Math.max(1, params.years) * 12}ヶ月換算 月
              {formatYen(breakdown.monthlyAverageCost)}）
            </p>
            {diffFromBest > 0 && (
              <p className="text-[11px] font-semibold text-tone-neg-text tabular-nums">
                1位との差 +{formatYen(diffFromBest)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 積み上げ横棒グラフ（本体 / インク代 / 電気代） */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-[11px] text-ink-muted">
          <span className="font-semibold text-ink-secondary">
            コスト内訳（バーの長さ＝総額比）
          </span>
          <span className="tabular-nums">{params.years}年間合計</span>
        </div>

        <div
          className="mt-1.5 h-5 w-full overflow-hidden rounded-full border border-line-divider bg-surface-inset"
          role="img"
          aria-label={`本体${formatYen(breakdown.upfrontCost)}、インク代${formatYen(breakdown.totalInkCost)}、電気代${formatYen(breakdown.totalElectricityCost)}`}
        >
          <div
            className="flex h-full overflow-hidden rounded-full transition-all duration-300"
            style={{ width: `${relativeBarWidth}%` }}
          >
            <div
              className="h-full bg-cost-upfront"
              style={{ width: `${upfrontSegmentPct}%` }}
              title={`本体価格: ${formatYen(breakdown.upfrontCost)}`}
            />
            <div
              className="h-full bg-cost-ink"
              style={{ width: `${inkSegmentPct}%` }}
              title={`インク代: ${formatYen(breakdown.totalInkCost)}`}
            />
            <div
              className="h-full bg-cost-electricity"
              style={{ width: `${electricitySegmentPct}%` }}
              title={`電気代: ${formatYen(breakdown.totalElectricityCost)}`}
            />
          </div>
        </div>

        {/* 内訳数値 */}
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
              インク代
            </dt>
            <dd className="mt-0.5 text-xs font-bold text-ink-primary tabular-nums sm:text-sm">
              {formatYen(breakdown.totalInkCost)}
            </dd>
          </div>

          <div className="rounded-lg border border-cost-electricity-border/60 bg-cost-electricity-bg px-1.5 py-1.5">
            <dt className="flex items-center justify-center gap-1 text-[10px] font-semibold text-cost-electricity-text sm:text-xs">
              <span className="inline-block h-2 w-2 rounded-full bg-cost-electricity" />
              電気代
            </dt>
            <dd className="mt-0.5 text-xs font-bold text-ink-primary tabular-nums sm:text-sm">
              {formatYen(breakdown.totalElectricityCost)}
            </dd>
          </div>
        </dl>
      </div>

      {/* 向いている人・注意点 */}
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

      {/* 計算根拠アコーディオン */}
      <div className="mt-3 border-t border-line-divider pt-2.5">
        <button
          type="button"
          onClick={() => setShowBasis((v) => !v)}
          aria-expanded={showBasis}
          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-ink-secondary transition hover:bg-surface-elevated hover:text-ink-primary"
        >
          <span>計算根拠・前提条件を見る</span>
          {showBasis ? (
            <ChevronUp className="h-4 w-4 text-ink-muted" />
          ) : (
            <ChevronDown className="h-4 w-4 text-ink-muted" />
          )}
        </button>

        {showBasis && (
          <div className="mt-2 space-y-2 rounded-xl border border-line-subtle bg-surface-inset p-3 text-xs leading-relaxed text-ink-secondary">
            <div>
              <p className="font-bold text-ink-primary">1. 実質総額の計算式</p>
              <p className="mt-0.5 font-mono text-[11px] text-ink-primary">
                本体 {formatYen(breakdown.upfrontCost)} ＋ インク代{" "}
                {formatYen(breakdown.totalInkCost)} ＋ 電気代{" "}
                {formatYen(breakdown.totalElectricityCost)} ＝{" "}
                {formatYen(breakdown.totalCost)}
              </p>
            </div>

            <div>
              <p className="font-bold text-ink-primary">2. インク代の前提</p>
              <p className="mt-0.5 tabular-nums">
                ({params.monthlyMonoPages}枚/月 × 12 ×{" "}
                {product.monoCostPerPage}円 ＋ {params.monthlyColorPages}枚/月 ×
                12 × {product.colorCostPerPage}円) × {params.years}年 ＝{" "}
                {formatYen(breakdown.totalInkCost)}
              </p>
              <p className="text-[11px] text-ink-muted">
                対象インク: {product.inkModel}
              </p>
            </div>

            <div>
              <p className="font-bold text-ink-primary">
                3. 電気代の前提（常時待機モデル）
              </p>
              <p className="mt-0.5 tabular-nums">
                年間印刷稼働 {breakdown.annualActiveHours.toFixed(1)}時間 ×{" "}
                {product.activePowerWatts}W ＋ 年間待機{" "}
                {breakdown.annualStandbyHours.toFixed(1)}時間 ×{" "}
                {product.standbyPowerWatts}W ＝ 年間{" "}
                {(
                  breakdown.annualActiveKwh + breakdown.annualStandbyKwh
                ).toFixed(2)}{" "}
                kWh × {params.electricityRate}円/kWh × {params.years}年 ＝{" "}
                {formatYen(breakdown.totalElectricityCost)}
              </p>
              <p className="text-[11px] text-ink-muted">
                印刷速度（モノクロ{product.monoSpeedIpm}ipm / カラー
                {product.colorSpeedIpm}ipm）から稼働時間を算出し、残りを待機時間（年8,760時間）として計上。
              </p>
            </div>

            <div className="border-t border-line-divider pt-2 text-[11px] text-ink-muted">
              <p>サイズ / 重量: {product.dimensionsMm} mm / 約{product.weightKg} kg</p>
              <p>メンテナンス: {product.maintenanceNote}</p>
              <p>
                参照元: {product.specSourceNote}（データ基準日: {lastUpdated}）
              </p>
              <p className="mt-1 text-ink-faint">
                ※金額は参考目安です。実売価格や実インク消費量は印刷内容・設定により変動するため、最終価格はリンク先でご確認ください。
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 購入前の評判傾向・落とし穴（仕様・構造に基づく独自分析） */}
      {product.buyerInsights && (
        <div className="mt-2 border-t border-line-divider pt-2">
          <button
            type="button"
            onClick={() => setShowInsights((v) => !v)}
            aria-expanded={showInsights}
            className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-accent-text transition hover:bg-accent-soft/60"
          >
            <span>購入前の評判傾向・落とし穴を見る（独自分析）</span>
            {showInsights ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-accent-text" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-accent-text" />
            )}
          </button>

          {showInsights && (
            <div className="mt-2 space-y-2.5 rounded-xl border border-line-subtle bg-surface-inset p-3 text-xs leading-relaxed text-ink-secondary">
              <div>
                <p className="font-bold text-tone-pos-text">
                  よく評価されるポイント（仕様・構造上の強み）
                </p>
                <ul className="mt-1 space-y-1">
                  {product.buyerInsights.praisePoints.map((point) => (
                    <li key={point} className="flex items-start gap-1.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-tone-pos-text" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-bold text-tone-neg-text">
                  後悔しやすい落とし穴（見落としがちな点）
                </p>
                <ul className="mt-1 space-y-1">
                  {product.buyerInsights.regretPoints.map((point) => (
                    <li key={point} className="flex items-start gap-1.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-tone-neg-text" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-accent-border/40 bg-accent-soft/70 px-2.5 py-2 text-[11px] text-ink-primary">
                <span className="font-bold text-accent-text">購入前チェック：</span>
                {product.buyerInsights.checkBeforeBuy}
              </div>

              <p className="text-[10px] leading-relaxed text-ink-faint">
                ※外部口コミの転載ではなく、メーカー公開仕様・構造特性に基づく編集部独自のチェックポイントです。購入者レビューの実物は下の各販売サイトでご確認ください。
              </p>
            </div>
          )}
        </div>
      )}

      {/* アクションエリア：PRアフィリエイトリンク ＋ お気に入り比較に保存 */}
      <div className="mt-3.5 space-y-2 border-t border-line-divider pt-3.5">
        <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
          <span className="rounded bg-pr-badge-bg px-1.5 py-0.5 text-[10px] font-bold text-pr-badge-text">
            PR
          </span>
          <span>最新の実売価格を確認（外部サイト）</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <a
            href={affiliateLinks.amazon}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() =>
              trackAffiliateClick({
                category: "printers",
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
            href={affiliateLinks.rakuten}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() =>
              trackAffiliateClick({
                category: "printers",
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
            href={affiliateLinks.yahoo}
            target="_blank"
            rel="noopener noreferrer sponsored"
            onClick={() =>
              trackAffiliateClick({
                category: "printers",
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
    </article>
  );
}
