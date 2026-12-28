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
  DAYS_PER_MONTH,
  DEFAULT_HUMIDIFIER_FILTERS,
  HUMIDIFIER_PRESETS,
  HUMIDIFIER_RUN_MODE_LABELS,
  HUMIDIFIER_TYPE_LABELS,
  INITIAL_HUMIDIFIER_FILTERS,
} from "@/lib/humidifierTco";
import type {
  HumidifierFilters,
  HumidifierRunMode,
  HumidifierSimulationParams,
  HumidifierType,
} from "@/types/humidifier";

interface HumidifierFormProps {
  params: HumidifierSimulationParams;
  defaultParams: HumidifierSimulationParams;
  filters: HumidifierFilters;
  onParamsChange: (next: HumidifierSimulationParams) => void;
  onFiltersChange: (next: HumidifierFilters) => void;
  matchedCount: number;
  totalCount: number;
  isLoggedIn?: boolean;
}

const QUICK_TYPE_CHIPS: Array<{ value: HumidifierType; label: string }> = [
  { value: "steam", label: "スチーム" },
  { value: "hybrid", label: "ハイブリッド" },
  { value: "evaporative", label: "気化" },
  { value: "ultrasonic", label: "超音波" },
];

export function HumidifierForm({
  params,
  defaultParams,
  filters,
  onParamsChange,
  onFiltersChange,
  matchedCount,
  totalCount,
  isLoggedIn = false,
}: HumidifierFormProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const activeFilterCount =
    (filters.maxUpfrontPrice !== null ? 1 : 0) +
    (filters.humidifierType !== "all" ? 1 : 0) +
    (filters.minPrefabTatami !== null ? 1 : 0) +
    (filters.requiresFilterFree ? 1 : 0) +
    (filters.requiresTopFill ? 1 : 0);

  const extraFilterCount =
    (filters.maxUpfrontPrice !== null ? 1 : 0) +
    (filters.requiresFilterFree ? 1 : 0) +
    (filters.requiresTopFill ? 1 : 0);

  const isAllSelected = activeFilterCount === 0;
  const annualHours = params.dailyHours * params.monthsPerYear * DAYS_PER_MONTH;

  const handleReset = () => {
    onParamsChange(defaultParams);
    onFiltersChange(INITIAL_HUMIDIFIER_FILTERS);
  };

  return (
    <section
      aria-label="加湿器の試算条件入力"
      className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900 sm:text-base">
            {isLoggedIn
              ? "あなたの使い方で試算（ログイン中）"
              : "あなたの使い方で試算（ログイン不要）"}
          </h2>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          初期値に戻す
        </button>
      </div>

      {/* 部屋サイズ連動プリセット（常時表示） */}
      <div className="mt-3">
        <p className="mb-1.5 text-[11px] font-medium text-slate-500">
          部屋の広さ・稼働時間の目安プリセット
        </p>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {HUMIDIFIER_PRESETS.map((preset) => {
            const isSelected =
              params.dailyHours === preset.dailyHours &&
              params.monthsPerYear === preset.monthsPerYear &&
              filters.minPrefabTatami === preset.minPrefabTatami;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  onParamsChange({
                    ...params,
                    dailyHours: preset.dailyHours,
                    monthsPerYear: preset.monthsPerYear,
                  });
                  onFiltersChange({
                    ...filters,
                    minPrefabTatami: preset.minPrefabTatami,
                  });
                }}
                className={`rounded-lg border px-1.5 py-2 text-center transition ${
                  isSelected
                    ? "border-blue-600 bg-blue-50 text-blue-800"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <div className="text-xs font-bold leading-tight">
                  {preset.label}
                </div>
                <div className="mt-0.5 text-[10px] leading-tight opacity-85">
                  {preset.desc}
                </div>
                <div className="text-[10px] font-semibold leading-tight text-blue-700/90">
                  {preset.roomLabel}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 運転モード切替（常時表示） */}
      <div className="mt-3">
        <p className="mb-1.5 text-[11px] font-medium text-slate-500">
          運転モードの前提（ハイブリッド式の電気代に大きく影響）
        </p>
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
          {(["standard", "eco"] as HumidifierRunMode[]).map((mode) => {
            const isSelected = params.runMode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onParamsChange({ ...params, runMode: mode })}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                  isSelected
                    ? "border-blue-600 bg-blue-50 text-blue-800"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {HUMIDIFIER_RUN_MODE_LABELS[mode]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 主要絞り込みチップ（常時表示・ワンタップ操作） */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-medium text-slate-500">
            方式・畳数で絞り込み
          </span>
          <span className="font-semibold text-slate-600 tabular-nums">
            {matchedCount} / {totalCount} 機種
          </span>
        </div>
        <div
          role="group"
          aria-label="加湿器の主要絞り込みチップ"
          className="flex flex-wrap gap-1.5"
        >
          <QuickChip
            label="すべて"
            active={isAllSelected}
            onClick={() => onFiltersChange(DEFAULT_HUMIDIFIER_FILTERS)}
          />
          <QuickChip
            label="12畳〜"
            active={filters.minPrefabTatami === 12}
            onClick={() =>
              onFiltersChange({
                ...filters,
                minPrefabTatami: filters.minPrefabTatami === 12 ? null : 12,
              })
            }
          />
          {filters.minPrefabTatami !== null &&
            filters.minPrefabTatami !== 12 && (
              <QuickChip
                label={`${filters.minPrefabTatami}畳〜 ✕`}
                active
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    minPrefabTatami: null,
                  })
                }
              />
            )}
          {QUICK_TYPE_CHIPS.map((chip) => (
            <QuickChip
              key={chip.value}
              label={chip.label}
              active={filters.humidifierType === chip.value}
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  humidifierType:
                    filters.humidifierType === chip.value ? "all" : chip.value,
                })
              }
            />
          ))}
        </div>
      </div>

      {/* スマホ用：詳細スライダー開閉ボタン（PC lg以上では常時展開） */}
      <div className="mt-3 border-t border-slate-100 pt-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          aria-expanded={showDetails}
          className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <span>詳細条件をカスタマイズ（年数・電気代・稼働時間）</span>
          {showDetails ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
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
              htmlFor="humidifier-years-slider"
              className="font-semibold text-slate-700"
            >
              使用予定年数
            </label>
            <span className="font-bold text-blue-700 tabular-nums">
              {params.years}年間
            </span>
          </div>
          <input
            id="humidifier-years-slider"
            type="range"
            min={1}
            max={5}
            step={1}
            value={params.years}
            onChange={(e) =>
              onParamsChange({ ...params, years: Number(e.target.value) })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-400 tabular-nums">
            <span>1年</span>
            <span>2年</span>
            <span>3年</span>
            <span>4年</span>
            <span>5年</span>
          </div>
        </div>

        {/* 電気代単価 */}
        <div>
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <label
              htmlFor="humidifier-electricity-rate"
              className="inline-flex items-center gap-1 font-semibold text-slate-700"
            >
              <Zap className="h-3.5 w-3.5 text-emerald-600" />
              電気代単価
            </label>
            <span className="text-[11px] text-slate-500">目安: 31円/kWh</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="humidifier-electricity-rate"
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
              className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <span className="text-xs font-medium text-slate-600">円 / kWh</span>
          </div>
        </div>

        {/* 1日の稼働時間 */}
        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="humidifier-hours-slider"
              className="font-semibold text-slate-700"
            >
              1日の稼働時間
            </label>
            <div className="flex items-center gap-1">
              <input
                aria-label="1日の稼働時間"
                type="number"
                min={1}
                max={24}
                step={1}
                value={params.dailyHours}
                onChange={(e) =>
                  onParamsChange({
                    ...params,
                    dailyHours: Math.min(
                      24,
                      Math.max(0, Number(e.target.value) || 0)
                    ),
                  })
                }
                className="w-16 rounded border border-slate-300 px-1.5 py-0.5 text-right text-xs font-bold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
              />
              <span className="text-xs text-slate-600">時間/日</span>
            </div>
          </div>
          <input
            id="humidifier-hours-slider"
            type="range"
            min={1}
            max={24}
            step={1}
            value={params.dailyHours}
            onChange={(e) =>
              onParamsChange({ ...params, dailyHours: Number(e.target.value) })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-400 tabular-nums">
            <span>1時間</span>
            <span>8時間</span>
            <span>16時間</span>
            <span>24時間</span>
          </div>
        </div>

        {/* 年間の使用月数 */}
        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="humidifier-months-slider"
              className="font-semibold text-slate-700"
            >
              年間の加湿シーズン
            </label>
            <div className="flex items-center gap-1">
              <input
                aria-label="年間の加湿シーズン月数"
                type="number"
                min={1}
                max={12}
                step={1}
                value={params.monthsPerYear}
                onChange={(e) =>
                  onParamsChange({
                    ...params,
                    monthsPerYear: Math.min(
                      12,
                      Math.max(1, Number(e.target.value) || 1)
                    ),
                  })
                }
                className="w-16 rounded border border-slate-300 px-1.5 py-0.5 text-right text-xs font-bold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
              />
              <span className="text-xs text-slate-600">ヶ月/年</span>
            </div>
          </div>
          <input
            id="humidifier-months-slider"
            type="range"
            min={1}
            max={12}
            step={1}
            value={params.monthsPerYear}
            onChange={(e) =>
              onParamsChange({
                ...params,
                monthsPerYear: Number(e.target.value),
              })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-400 tabular-nums">
            <span>1ヶ月</span>
            <span>5ヶ月（冬）</span>
            <span>12ヶ月</span>
          </div>
        </div>
      </div>

      {/* 稼働時間サマリー ＋ 追加絞り込み開閉 */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-600 tabular-nums">
          年間{" "}
          <span className="font-bold text-slate-900">
            {annualHours.toLocaleString("ja-JP")}時間稼働
          </span>
          （{params.years}年間で{" "}
          {(annualHours * params.years).toLocaleString("ja-JP")}時間）
        </p>

        <button
          type="button"
          onClick={() => setShowMoreFilters((v) => !v)}
          aria-expanded={showMoreFilters}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          <Filter className="h-3.5 w-3.5 text-slate-500" />
          <span>お手入れ・予算で絞る</span>
          {extraFilterCount > 0 && (
            <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
              {extraFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* 詳細絞り込みパネル */}
      {showMoreFilters && (
        <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold text-slate-600">
              お手入れ・給水トグル
            </p>
            <div className="flex flex-wrap gap-2">
              <ToggleChip
                label="フィルター交換不要"
                active={filters.requiresFilterFree}
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    requiresFilterFree: !filters.requiresFilterFree,
                  })
                }
              />
              <ToggleChip
                label="上から給水対応"
                active={filters.requiresTopFill}
                onClick={() =>
                  onFiltersChange({
                    ...filters,
                    requiresTopFill: !filters.requiresTopFill,
                  })
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label
                htmlFor="humidifier-type-filter"
                className="mb-1 block text-[11px] font-semibold text-slate-600"
              >
                加湿方式
              </label>
              <select
                id="humidifier-type-filter"
                value={filters.humidifierType}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    humidifierType: e.target.value as "all" | HumidifierType,
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                <option value="all">すべて</option>
                {(Object.keys(HUMIDIFIER_TYPE_LABELS) as HumidifierType[]).map(
                  (key) => (
                    <option key={key} value={key}>
                      {HUMIDIFIER_TYPE_LABELS[key]}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="humidifier-room-filter"
                className="mb-1 block text-[11px] font-semibold text-slate-600"
              >
                適用畳数（プレハブ洋室）
              </label>
              <select
                id="humidifier-room-filter"
                value={filters.minPrefabTatami ?? ""}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    minPrefabTatami:
                      e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                <option value="">指定なし（すべて）</option>
                <option value="10">10畳以上（寝室・個室）</option>
                <option value="12">12畳以上（標準リビング）</option>
                <option value="14">14畳以上（広めリビング）</option>
                <option value="16">16畳以上（広いLDK）</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="humidifier-budget-filter"
                className="mb-1 block text-[11px] font-semibold text-slate-600"
              >
                本体価格の上限
              </label>
              <select
                id="humidifier-budget-filter"
                value={filters.maxUpfrontPrice ?? ""}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    maxUpfrontPrice:
                      e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
              >
                <option value="">上限なし</option>
                <option value="10000">10,000円以下</option>
                <option value="22000">22,000円以下</option>
                <option value="26000">26,000円以下</option>
                <option value="30000">30,000円以下</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>
              該当機種: {matchedCount} / {totalCount} 機種
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => onFiltersChange(DEFAULT_HUMIDIFIER_FILTERS)}
                className="font-semibold text-blue-600 hover:underline"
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
          ? "border-blue-600 bg-blue-600 text-white shadow-sm"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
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
          ? "border-blue-600 bg-blue-600 text-white"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
      }`}
    >
      {active ? "✓ " : "+ "}
      {label}
    </button>
  );
}
