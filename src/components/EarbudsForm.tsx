"use client";

import { useState } from "react";
import {
  BatteryCharging,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  DEFAULT_EARBUDS_FILTERS,
  EARBUDS_FORM_FACTOR_LABELS,
  EARBUDS_PRESETS,
  EARBUDS_PRICE_TIER_LABELS,
} from "@/lib/earbudsTco";
import type {
  EarbudsFilters,
  EarbudsFormFactor,
  EarbudsPriceTier,
  EarbudsSimulationParams,
} from "@/types/earbuds";

interface EarbudsFormProps {
  params: EarbudsSimulationParams;
  defaultParams: EarbudsSimulationParams;
  filters: EarbudsFilters;
  onParamsChange: (next: EarbudsSimulationParams) => void;
  onFiltersChange: (next: EarbudsFilters) => void;
  matchedCount: number;
  totalCount: number;
  isLoggedIn?: boolean;
}

const PRICE_TIER_CHIPS: EarbudsPriceTier[] = ["all", "over10k", "under10k"];
const FORM_FACTOR_CHIPS: EarbudsFormFactor[] = [
  "canal",
  "inner_ear",
  "open_ear",
];

export function EarbudsForm({
  params,
  defaultParams,
  filters,
  onParamsChange,
  onFiltersChange,
  matchedCount,
  totalCount,
  isLoggedIn = false,
}: EarbudsFormProps) {
  const [showDetails, setShowDetails] = useState(false);

  const activeFilterCount =
    (filters.priceTier !== "all" ? 1 : 0) +
    (filters.formFactor !== "all" ? 1 : 0) +
    (filters.requiresAnc ? 1 : 0) +
    (filters.requiresLdac ? 1 : 0) +
    (filters.requiresHighIp ? 1 : 0);

  const handleReset = () => {
    onParamsChange(defaultParams);
    onFiltersChange(DEFAULT_EARBUDS_FILTERS);
  };

  return (
    <section
      aria-label="ワイヤレスイヤホンの試算条件入力"
      className="rounded-2xl border border-line-subtle bg-surface p-3.5 shadow-card sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-accent-text" />
          <h2 className="text-sm font-bold text-ink-primary sm:text-base">
            {isLoggedIn
              ? "あなたの使い方で試算（ログイン中）"
              : "あなたの使い方で試算（ログイン不要）"}
          </h2>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-ink-muted transition hover:bg-surface-elevated hover:text-ink-primary"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          初期値に戻す
        </button>
      </div>

      {/* 利用シーンプリセット（常時表示） */}
      <div className="mt-3">
        <p className="mb-1.5 text-[11px] font-medium text-ink-muted">
          使い方の目安プリセット（再生時間・電池寿命）
        </p>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {EARBUDS_PRESETS.map((preset) => {
            const isSelected =
              Math.abs(params.dailyHours - preset.dailyHours) < 0.05 &&
              params.cycleLife === preset.cycleLife;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onParamsChange({
                    ...params,
                    dailyHours: preset.dailyHours,
                    cycleLife: preset.cycleLife,
                  })
                }
                className={`rounded-lg border px-1.5 py-2 text-center transition ${
                  isSelected
                    ? "border-accent-border bg-accent-soft text-accent-text shadow-sm"
                    : "border-line-subtle bg-surface-elevated text-ink-secondary hover:border-line-strong hover:bg-surface-hover hover:text-ink-primary"
                }`}
              >
                <div className="text-xs font-bold leading-tight">
                  {preset.label}
                </div>
                <div className="mt-0.5 text-[10px] leading-tight opacity-85">
                  {preset.desc}
                </div>
                <div className="text-[10px] font-semibold leading-tight text-accent-text">
                  {preset.subLabel}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 価格帯フィルタ（常時表示） */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-muted">
            価格帯で絞り込み（各トップ10）
          </span>
          <span className="font-semibold text-ink-secondary tabular-nums">
            {matchedCount} / {totalCount} 機種
          </span>
        </div>
        <div
          role="group"
          aria-label="ワイヤレスイヤホンの価格帯絞り込み"
          className="grid grid-cols-3 gap-1.5"
        >
          {PRICE_TIER_CHIPS.map((tier) => (
            <button
              key={tier}
              type="button"
              aria-pressed={filters.priceTier === tier}
              onClick={() => onFiltersChange({ ...filters, priceTier: tier })}
              className={`rounded-full border px-2 py-1.5 text-xs font-bold transition ${
                filters.priceTier === tier
                  ? "border-accent-border bg-accent text-white shadow-sm"
                  : "border-line-subtle bg-surface-elevated text-ink-secondary hover:border-line-strong hover:bg-surface-hover hover:text-ink-primary"
              }`}
            >
              {EARBUDS_PRICE_TIER_LABELS[tier]}
            </button>
          ))}
        </div>
      </div>

      {/* 形状・機能チップ（常時表示） */}
      <div className="mt-2.5">
        <p className="mb-1.5 text-[11px] font-medium text-ink-muted">
          形状・機能で絞り込み
        </p>
        <div
          role="group"
          aria-label="ワイヤレスイヤホンの形状・機能絞り込みチップ"
          className="flex flex-wrap gap-1.5"
        >
          {FORM_FACTOR_CHIPS.map((form) => (
            <QuickChip
              key={form}
              label={EARBUDS_FORM_FACTOR_LABELS[form]}
              active={filters.formFactor === form}
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  formFactor: filters.formFactor === form ? "all" : form,
                })
              }
            />
          ))}
          <ToggleChip
            label="ノイキャン"
            active={filters.requiresAnc}
            onClick={() =>
              onFiltersChange({
                ...filters,
                requiresAnc: !filters.requiresAnc,
              })
            }
          />
          <ToggleChip
            label="LDAC"
            active={filters.requiresLdac}
            onClick={() =>
              onFiltersChange({
                ...filters,
                requiresLdac: !filters.requiresLdac,
              })
            }
          />
          <ToggleChip
            label="防水IP55以上"
            active={filters.requiresHighIp}
            onClick={() =>
              onFiltersChange({
                ...filters,
                requiresHighIp: !filters.requiresHighIp,
              })
            }
          />
        </div>
      </div>

      {/* スマホ用：詳細スライダー開閉ボタン */}
      <div className="mt-3 border-t border-line-divider pt-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          aria-expanded={showDetails}
          className="flex w-full items-center justify-between rounded-lg border border-line-strong bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-primary transition hover:bg-surface-hover"
        >
          <span>詳細条件をカスタマイズ（年数・再生時間・電池寿命）</span>
          {showDetails ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" />
          )}
        </button>
      </div>

      {/* メイン入力スライダー */}
      <div
        className={
          showDetails
            ? "mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1"
            : "mt-4 hidden grid-cols-1 gap-4 sm:grid-cols-2 lg:grid lg:grid-cols-1"
        }
      >
        {/* 使用予定年数 */}
        <div>
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <label
              htmlFor="earbuds-years-slider"
              className="font-semibold text-ink-secondary"
            >
              使用予定年数
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.years}年間
            </span>
          </div>
          <input
            id="earbuds-years-slider"
            type="range"
            min={1}
            max={6}
            step={1}
            value={params.years}
            onChange={(e) =>
              onParamsChange({ ...params, years: Number(e.target.value) })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>1年</span>
            <span>3年</span>
            <span>4年</span>
            <span>6年</span>
          </div>
        </div>

        {/* 1日の再生時間 */}
        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="earbuds-hours-slider"
              className="font-semibold text-ink-secondary"
            >
              1日の再生時間
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.dailyHours.toFixed(1)}時間/日
            </span>
          </div>
          <input
            id="earbuds-hours-slider"
            type="range"
            min={0.5}
            max={12}
            step={0.5}
            value={params.dailyHours}
            onChange={(e) =>
              onParamsChange({
                ...params,
                dailyHours: Number(e.target.value),
              })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>0.5h</span>
            <span>3h（通勤）</span>
            <span>6h</span>
            <span>12h</span>
          </div>
        </div>

        {/* バッテリー想定寿命（充放電サイクル） */}
        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="earbuds-cycle-slider"
              className="inline-flex items-center gap-1 font-semibold text-ink-secondary"
            >
              <BatteryCharging className="h-3.5 w-3.5 text-cost-ink" />
              想定充電サイクル寿命
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.cycleLife}回
            </span>
          </div>
          <input
            id="earbuds-cycle-slider"
            type="range"
            min={300}
            max={800}
            step={50}
            value={params.cycleLife}
            onChange={(e) =>
              onParamsChange({
                ...params,
                cycleLife: Number(e.target.value),
              })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>300回（短命）</span>
            <span>500回（標準）</span>
            <span>800回（長寿命）</span>
          </div>
        </div>
      </div>

      {/* サマリー＆フィルタ解除 */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line-divider pt-3">
        <p className="text-xs text-ink-muted tabular-nums">
          累計再生:{" "}
          <span className="font-bold text-ink-primary">
            {Math.round(params.years * 365 * params.dailyHours).toLocaleString(
              "ja-JP"
            )}
            時間
          </span>
          （{params.years}年間）
        </p>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => onFiltersChange(DEFAULT_EARBUDS_FILTERS)}
            className="text-xs font-semibold text-accent-text hover:underline"
          >
            絞り込みを解除
          </button>
        )}
      </div>
    </section>
  );
}

function QuickChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
        active
          ? "border-accent-border bg-accent text-white shadow-sm"
          : "border-line-subtle bg-surface-elevated text-ink-secondary hover:border-line-strong hover:bg-surface-hover hover:text-ink-primary"
      }`}
    >
      {label}
    </button>
  );
}

function ToggleChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
        active
          ? "border-accent-border bg-accent text-white"
          : "border-line-subtle bg-surface-elevated text-ink-secondary hover:border-line-strong hover:bg-surface-hover hover:text-ink-primary"
      }`}
    >
      {active ? "✓ " : "+ "}
      {label}
    </button>
  );
}
