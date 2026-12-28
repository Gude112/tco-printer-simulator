"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Filter,
  RotateCcw,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import {
  DEFAULT_MICROWAVE_FILTERS,
  MICROWAVE_CAPACITY_RANGE_LABELS,
  MICROWAVE_PRESETS,
} from "@/lib/microwaveTco";
import type {
  MicrowaveCapacityRange,
  MicrowaveFilters,
  MicrowaveSimulationParams,
  MicrowaveType,
} from "@/types/microwave";

interface MicrowaveFormProps {
  params: MicrowaveSimulationParams;
  defaultParams: MicrowaveSimulationParams;
  filters: MicrowaveFilters;
  onParamsChange: (next: MicrowaveSimulationParams) => void;
  onFiltersChange: (next: MicrowaveFilters) => void;
  matchedCount: number;
  totalCount: number;
  isLoggedIn?: boolean;
}

const QUICK_TYPE_CHIPS: Array<{ value: MicrowaveType; label: string }> = [
  { value: "single", label: "単機能" },
  { value: "oven", label: "オーブン" },
  { value: "steam", label: "スチーム" },
];

const CAPACITY_CHIPS: Array<{ value: MicrowaveCapacityRange; label: string }> = [
  { value: "under20", label: MICROWAVE_CAPACITY_RANGE_LABELS.under20 },
  { value: "21to27", label: MICROWAVE_CAPACITY_RANGE_LABELS["21to27"] },
  { value: "30plus", label: MICROWAVE_CAPACITY_RANGE_LABELS["30plus"] },
];

export function MicrowaveForm({
  params,
  defaultParams,
  filters,
  onParamsChange,
  onFiltersChange,
  matchedCount,
  totalCount,
  isLoggedIn = false,
}: MicrowaveFormProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const activeFilterCount =
    (filters.maxUpfrontPrice !== null ? 1 : 0) +
    (filters.microwaveType !== "all" ? 1 : 0) +
    (filters.capacityRange !== "all" ? 1 : 0) +
    (filters.requiresTwoTier ? 1 : 0);

  const extraFilterCount = filters.maxUpfrontPrice !== null ? 1 : 0;
  const isAllSelected = activeFilterCount === 0;

  const handleReset = () => {
    onParamsChange(defaultParams);
    onFiltersChange(DEFAULT_MICROWAVE_FILTERS);
  };

  return (
    <section
      aria-label="電子レンジの試算条件入力"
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

      {/* 使用頻度プリセット（常時表示） */}
      <div className="mt-3">
        <p className="mb-1.5 text-[11px] font-medium text-ink-muted">
          使い方の目安プリセット（年間消費電力量の補正係数）
        </p>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {MICROWAVE_PRESETS.map((preset) => {
            const isSelected = Math.abs(params.usageFactor - preset.usageFactor) < 0.01;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onParamsChange({
                    ...params,
                    usageFactor: preset.usageFactor,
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

      {/* 主要絞り込みチップ：タイプ・2段（常時表示） */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-muted">
            タイプで絞り込み
          </span>
          <span className="font-semibold text-ink-secondary tabular-nums">
            {matchedCount} / {totalCount} 機種
          </span>
        </div>
        <div
          role="group"
          aria-label="電子レンジのタイプ絞り込みチップ"
          className="flex flex-wrap gap-1.5"
        >
          <QuickChip
            label="すべて"
            active={isAllSelected}
            onClick={() => onFiltersChange(DEFAULT_MICROWAVE_FILTERS)}
          />
          {QUICK_TYPE_CHIPS.map((chip) => (
            <QuickChip
              key={chip.value}
              label={chip.label}
              active={filters.microwaveType === chip.value}
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  microwaveType:
                    filters.microwaveType === chip.value ? "all" : chip.value,
                })
              }
            />
          ))}
          <ToggleChip
            label="2段オーブン"
            active={filters.requiresTwoTier}
            onClick={() =>
              onFiltersChange({
                ...filters,
                requiresTwoTier: !filters.requiresTwoTier,
              })
            }
          />
        </div>
      </div>

      {/* 容量絞り込みチップ（常時表示） */}
      <div className="mt-2.5">
        <p className="mb-1.5 text-[11px] font-medium text-ink-muted">
          庫内容量で絞り込み
        </p>
        <div
          role="group"
          aria-label="電子レンジの容量絞り込みチップ"
          className="flex flex-wrap gap-1.5"
        >
          {CAPACITY_CHIPS.map((chip) => (
            <QuickChip
              key={chip.value}
              label={chip.label}
              active={filters.capacityRange === chip.value}
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  capacityRange:
                    filters.capacityRange === chip.value ? "all" : chip.value,
                })
              }
            />
          ))}
        </div>
      </div>

      {/* スマホ用：詳細スライダー開閉ボタン（PC lg以上では常時展開） */}
      <div className="mt-3 border-t border-line-divider pt-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          aria-expanded={showDetails}
          className="flex w-full items-center justify-between rounded-lg border border-line-strong bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-primary transition hover:bg-surface-hover"
        >
          <span>詳細条件をカスタマイズ（年数・電気代・使用頻度）</span>
          {showDetails ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" />
          )}
        </button>
      </div>

      {/* メイン入力スライダー（PCでは常時表示、スマホでは詳細アコーディオン内） */}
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
              htmlFor="microwave-years-slider"
              className="font-semibold text-ink-secondary"
            >
              使用予定年数
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.years}年間
            </span>
          </div>
          <input
            id="microwave-years-slider"
            type="range"
            min={1}
            max={10}
            step={1}
            value={params.years}
            onChange={(e) =>
              onParamsChange({ ...params, years: Number(e.target.value) })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>1年</span>
            <span>5年</span>
            <span>7年</span>
            <span>10年</span>
          </div>
        </div>

        {/* 電気代単価 */}
        <div>
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <label
              htmlFor="microwave-electricity-rate"
              className="inline-flex items-center gap-1 font-semibold text-ink-secondary"
            >
              <Zap className="h-3.5 w-3.5 text-cost-electricity" />
              電気代単価
            </label>
            <span className="text-[11px] text-ink-muted">目安: 31円/kWh</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="microwave-electricity-rate"
              type="number"
              min={0}
              max={200}
              step={1}
              value={params.electricityRate}
              onChange={(e) =>
                onParamsChange({
                  ...params,
                  electricityRate: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-24 rounded-lg border border-line-strong bg-surface-inset px-3 py-1.5 text-sm font-semibold text-ink-primary tabular-nums focus:border-accent-border focus:outline-none focus:ring-2 focus:ring-accent-border/30"
            />
            <span className="text-xs font-medium text-ink-muted">円 / kWh</span>
          </div>
        </div>

        {/* 使用頻度係数 */}
        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="microwave-usage-slider"
              className="font-semibold text-ink-secondary"
            >
              使用頻度の目安（補正係数）
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.usageFactor.toFixed(1)}倍
            </span>
          </div>
          <input
            id="microwave-usage-slider"
            type="range"
            min={0.3}
            max={2.5}
            step={0.1}
            value={params.usageFactor}
            onChange={(e) =>
              onParamsChange({
                ...params,
                usageFactor: Number(e.target.value),
              })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>0.3倍（少）</span>
            <span>1.0倍（標準）</span>
            <span>2.5倍（多）</span>
          </div>
        </div>
      </div>

      {/* サマリー ＋ 予算絞り込み開閉 */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line-divider pt-3">
        <p className="text-xs text-ink-muted tabular-nums">
          試算条件:{" "}
          <span className="font-bold text-ink-primary">
            {params.years}年間・標準の{params.usageFactor.toFixed(1)}倍
          </span>
        </p>

        <button
          type="button"
          onClick={() => setShowMoreFilters((v) => !v)}
          aria-expanded={showMoreFilters}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
        >
          <Filter className="h-3.5 w-3.5 text-ink-muted" />
          <span>本体予算で絞る</span>
          {extraFilterCount > 0 && (
            <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white">
              {extraFilterCount}
            </span>
          )}
        </button>
      </div>

      {showMoreFilters && (
        <div className="mt-3 space-y-2.5 rounded-xl border border-line-subtle bg-surface-inset p-3">
          <div>
            <label
              htmlFor="microwave-budget-filter"
              className="mb-1 block text-[11px] font-semibold text-ink-muted"
            >
              本体価格の上限
            </label>
            <select
              id="microwave-budget-filter"
              value={filters.maxUpfrontPrice ?? ""}
              onChange={(e) =>
                onFiltersChange({
                  ...filters,
                  maxUpfrontPrice:
                    e.target.value === "" ? null : Number(e.target.value),
                })
              }
              className="w-full rounded-lg border border-line-strong bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-ink-primary focus:border-accent-border focus:outline-none"
            >
              <option value="">上限なし</option>
              <option value="30000">30,000円以下</option>
              <option value="45000">45,000円以下</option>
              <option value="60000">60,000円以下</option>
              <option value="80000">80,000円以下</option>
              <option value="100000">100,000円以下</option>
            </select>
          </div>
          <div className="flex items-center justify-between text-[11px] text-ink-muted">
            <span>
              該当機種: {matchedCount} / {totalCount} 機種
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => onFiltersChange(DEFAULT_MICROWAVE_FILTERS)}
                className="font-semibold text-accent-text hover:underline"
              >
                絞り込みを解除
              </button>
            )}
          </div>
        </div>
      )}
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
