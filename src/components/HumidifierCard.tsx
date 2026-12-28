"use client";

import { useState } from "react";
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
import {
  HUMIDIFIER_RUN_MODE_LABELS,
  HUMIDIFIER_TYPE_LABELS,
} from "@/lib/humidifierTco";
import { formatYen } from "@/lib/tco";
import type {
  HumidifierSimulationParams,
  HumidifierTcoBreakdown,
} from "@/types/humidifier";

interface HumidifierCardProps {
  rank: number;
  breakdown: HumidifierTcoBreakdown;
  bestTotalCost: number;
  maxTotalCost: number;
  params: HumidifierSimulationParams;
  affiliateConfig: AffiliateConfig;
  lastUpdated: string;
  isSaved: boolean;
  isSaving: boolean;
  onSave: (breakdown: HumidifierTcoBreakdown) => void;
}

export function HumidifierCard({
  rank,
  breakdown,
  bestTotalCost,
  maxTotalCost,
  params,
  affiliateConfig,
  lastUpdated,
  isSaved,
  isSaving,
  onSave,
}: HumidifierCardProps) {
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
  const consumableSegmentPct = breakdown.consumableRatio * 100;
  const electricitySegmentPct = breakdown.electricityRatio * 100;
  const isTopRank = rank === 1;

  return (
    <article
      className={`rounded-2xl border bg-white p-3.5 shadow-sm transition sm:p-5 ${
        isTopRank
          ? "border-blue-500 ring-1 ring-blue-100"
          : "border-slate-200"
      }`}
    >
      {/* 上部：順位・製品名・実質総額 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                isTopRank
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {rank}位{isTopRank ? "・条件内で最安" : ""}
            </span>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
              {HUMIDIFIER_TYPE_LABELS[product.humidifierType]}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {product.brand}
            </span>
          </div>

          <h3 className="mt-1.5 text-base font-bold text-slate-900 sm:text-lg">
            {product.name}
          </h3>

          {/* スペックバッジ */}
          <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-slate-600">
            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 tabular-nums">
              洋室〜{product.prefabAreaTatami}畳 / 木造〜
              {product.woodAreaTatami}畳
            </span>
            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 tabular-nums">
              {product.humidificationMlPerHour}mL/h・{product.tankCapacityL}L
            </span>
            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 tabular-nums">
              運転時 {breakdown.activePowerWattsUsed}W
            </span>
            {product.filterFree && (
              <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-emerald-800">
                フィルター不要
              </span>
            )}
            {product.topFill && (
              <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5">
                上部給水
              </span>
            )}
            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 tabular-nums">
              最小{product.minNoiseDb}dB
            </span>
          </div>
        </div>

        {/* 総額ハイライト */}
        <div className="flex flex-col gap-1 rounded-xl bg-slate-50 px-3 py-2 sm:shrink-0 sm:items-end sm:bg-transparent sm:p-0">
          <div className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-end sm:gap-0">
            <p className="text-[11px] font-medium text-slate-500">
              {params.years}年間の実質総額（目安）
            </p>
            <p className="text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
              {formatYen(breakdown.totalCost)}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 sm:flex-col sm:items-end">
            <p className="text-[11px] font-semibold text-slate-600 tabular-nums sm:text-xs">
              年あたり {formatYen(Math.round(breakdown.totalCost / Math.max(1, params.years)))}
              （{Math.max(1, params.years) * 12}ヶ月換算 月
              {formatYen(breakdown.monthlyAverageCost)}）
            </p>
            {diffFromBest > 0 && (
              <p className="text-[11px] font-semibold text-rose-600 tabular-nums">
                1位との差 +{formatYen(diffFromBest)}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 積み上げ横棒グラフ（本体 / 消耗品費 / 電気代） */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span className="font-semibold text-slate-700">
            コスト内訳（バーの長さ＝総額比）
          </span>
          <span className="tabular-nums">{params.years}年間合計</span>
        </div>

        <div
          className="mt-1.5 h-5 w-full overflow-hidden rounded-full bg-slate-100"
          role="img"
          aria-label={`本体${formatYen(breakdown.upfrontCost)}、消耗品費${formatYen(breakdown.totalConsumableCost)}、電気代${formatYen(breakdown.totalElectricityCost)}`}
        >
          <div
            className="flex h-full overflow-hidden rounded-full transition-all duration-300"
            style={{ width: `${relativeBarWidth}%` }}
          >
            <div
              className="h-full bg-blue-600"
              style={{ width: `${upfrontSegmentPct}%` }}
              title={`本体価格: ${formatYen(breakdown.upfrontCost)}`}
            />
            <div
              className="h-full bg-amber-500"
              style={{ width: `${consumableSegmentPct}%` }}
              title={`消耗品費: ${formatYen(breakdown.totalConsumableCost)}`}
            />
            <div
              className="h-full bg-emerald-500"
              style={{ width: `${electricitySegmentPct}%` }}
              title={`電気代: ${formatYen(breakdown.totalElectricityCost)}`}
            />
          </div>
        </div>

        {/* 内訳数値 */}
        <dl className="mt-2 grid grid-cols-3 gap-1.5 text-center sm:gap-2">
          <div className="rounded-lg bg-blue-50/70 px-1.5 py-1.5">
            <dt className="flex items-center justify-center gap-1 text-[10px] font-semibold text-blue-900 sm:text-xs">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-600" />
              本体参考
            </dt>
            <dd className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums sm:text-sm">
              {formatYen(breakdown.upfrontCost)}
            </dd>
          </div>

          <div className="rounded-lg bg-amber-50/80 px-1.5 py-1.5">
            <dt className="flex items-center justify-center gap-1 text-[10px] font-semibold text-amber-900 sm:text-xs">
              <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
              消耗品費
            </dt>
            <dd className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums sm:text-sm">
              {formatYen(breakdown.totalConsumableCost)}
            </dd>
          </div>

          <div className="rounded-lg bg-emerald-50/80 px-1.5 py-1.5">
            <dt className="flex items-center justify-center gap-1 text-[10px] font-semibold text-emerald-900 sm:text-xs">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
              電気代
            </dt>
            <dd className="mt-0.5 text-xs font-bold text-slate-900 tabular-nums sm:text-sm">
              {formatYen(breakdown.totalElectricityCost)}
            </dd>
          </div>
        </dl>
      </div>

      {/* 向いている人・注意点 */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-2.5">
          <p className="flex items-center gap-1 text-xs font-bold text-emerald-900">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            この機種が向いている人
          </p>
          <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-700">
            {product.bestFor.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-2.5">
          <p className="flex items-center gap-1 text-xs font-bold text-rose-900">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
            注意点（デメリット）
          </p>
          <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-700">
            {product.cons.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-rose-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 計算根拠アコーディオン */}
      <div className="mt-3 border-t border-slate-100 pt-2.5">
        <button
          type="button"
          onClick={() => setShowBasis((v) => !v)}
          aria-expanded={showBasis}
          className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <span>計算根拠・前提条件を見る</span>
          {showBasis ? (
            <ChevronUp className="h-4 w-4 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500" />
          )}
        </button>

        {showBasis && (
          <div className="mt-2 space-y-2 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
            <div>
              <p className="font-bold text-slate-900">1. 実質総額の計算式</p>
              <p className="mt-0.5 font-mono text-[11px] text-slate-800">
                本体 {formatYen(breakdown.upfrontCost)} ＋ 消耗品費{" "}
                {formatYen(breakdown.totalConsumableCost)} ＋ 電気代{" "}
                {formatYen(breakdown.totalElectricityCost)} ＝{" "}
                {formatYen(breakdown.totalCost)}
              </p>
            </div>

            <div>
              <p className="font-bold text-slate-900">
                2. 電気代の前提（{HUMIDIFIER_RUN_MODE_LABELS[params.runMode]}）
              </p>
              <p className="mt-0.5 tabular-nums">
                消費電力 {breakdown.activePowerWattsUsed}W × 年間稼働{" "}
                {breakdown.annualActiveHours.toLocaleString("ja-JP")}時間（1日
                {params.dailyHours}h × {params.monthsPerYear}ヶ月 × 30日）＝ 年間{" "}
                {breakdown.annualActiveKwh.toFixed(1)} kWh ×{" "}
                {params.electricityRate}円/kWh × {params.years}年 ＝{" "}
                {formatYen(breakdown.totalElectricityCost)}
              </p>
              <p className="text-[11px] text-slate-500">
                標準運転時: {product.standardPowerWatts}W / エコ・静音時:{" "}
                {product.ecoPowerWatts}W
              </p>
            </div>

            <div>
              <p className="font-bold text-slate-900">3. 消耗品費の前提</p>
              <p className="mt-0.5 tabular-nums">
                年間目安 {formatYen(breakdown.annualConsumableCost)} ×{" "}
                {params.years}年 ＝ {formatYen(breakdown.totalConsumableCost)}
              </p>
              <p className="text-[11px] text-slate-500">
                内訳: {product.consumableNote}
              </p>
            </div>

            <div className="border-t border-slate-200 pt-2 text-[11px] text-slate-600">
              <p>
                サイズ / 重量: {product.dimensionsMm} mm / 約{product.weightKg}{" "}
                kg
              </p>
              <p>メンテナンス: {product.maintenanceNote}</p>
              <p>
                参照元: {product.specSourceNote}（データ基準日: {lastUpdated}）
              </p>
              <p className="mt-1 text-slate-500">
                ※金額は参考目安です。実売価格や実消費電力は使用環境により変動するため、最終価格はリンク先でご確認ください。
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 購入前の評判傾向・落とし穴（仕様・構造に基づく独自分析） */}
      {product.buyerInsights && (
        <div className="mt-2 border-t border-slate-100 pt-2">
          <button
            type="button"
            onClick={() => setShowInsights((v) => !v)}
            aria-expanded={showInsights}
            className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-blue-800 transition hover:bg-blue-50/70"
          >
            <span>購入前の評判傾向・落とし穴を見る（独自分析）</span>
            {showInsights ? (
              <ChevronUp className="h-4 w-4 shrink-0 text-blue-600" />
            ) : (
              <ChevronDown className="h-4 w-4 shrink-0 text-blue-600" />
            )}
          </button>

          {showInsights && (
            <div className="mt-2 space-y-2.5 rounded-xl border border-blue-100 bg-blue-50/30 p-3 text-xs leading-relaxed text-slate-700">
              <div>
                <p className="font-bold text-emerald-900">
                  よく評価されるポイント（仕様・構造上の強み）
                </p>
                <ul className="mt-1 space-y-1">
                  {product.buyerInsights.praisePoints.map((point) => (
                    <li key={point} className="flex items-start gap-1.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-bold text-rose-900">
                  後悔しやすい落とし穴（見落としがちな点）
                </p>
                <ul className="mt-1 space-y-1">
                  {product.buyerInsights.regretPoints.map((point) => (
                    <li key={point} className="flex items-start gap-1.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-blue-200 bg-white px-2.5 py-2 text-[11px] text-slate-800">
                <span className="font-bold text-blue-800">購入前チェック：</span>
                {product.buyerInsights.checkBeforeBuy}
              </div>

              <p className="text-[10px] leading-relaxed text-slate-500">
                ※外部口コミの転載ではなく、メーカー公開仕様・構造特性に基づく編集部独自のチェックポイントです。購入者レビューの実物は下の各販売サイトでご確認ください。
              </p>
            </div>
          )}
        </div>
      )}

      {/* アクションエリア：PRアフィリエイトリンク ＋ お気に入り比較に保存 */}
      <div className="mt-3.5 space-y-2 border-t border-slate-100 pt-3.5">
        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
            PR
          </span>
          <span>最新の実売価格を確認（外部サイト）</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <a
            href={affiliateLinks.amazon}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 px-2 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800 sm:gap-1.5 sm:px-3 sm:text-sm"
          >
            <span className="sm:hidden">Amazon</span>
            <span className="hidden sm:inline">Amazonで確認</span>
            <ExternalLink className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
          </a>

          <a
            href={affiliateLinks.rakuten}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-rose-600 px-2 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700 sm:gap-1.5 sm:px-3 sm:text-sm"
          >
            <span className="sm:hidden">楽天</span>
            <span className="hidden sm:inline">楽天で確認</span>
            <ExternalLink className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" />
          </a>

          <a
            href={affiliateLinks.yahoo}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-sky-600 px-2 py-2.5 text-xs font-bold text-white transition hover:bg-sky-700 sm:gap-1.5 sm:px-3 sm:text-sm"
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
              ? "border-blue-600 bg-blue-50 text-blue-700"
              : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
          }`}
        >
          {isSaved ? (
            <>
              <BookmarkCheck className="h-4 w-4 shrink-0 text-blue-600" />
              <span>比較に保存済み</span>
            </>
          ) : (
            <>
              <Bookmark className="h-4 w-4 shrink-0 text-slate-600" />
              <span>お気に入り比較に保存</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
