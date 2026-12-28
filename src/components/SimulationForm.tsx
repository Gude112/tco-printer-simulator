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
import { DEFAULT_FILTERS, INK_SYSTEM_LABELS } from "@/lib/tco";
import type {
  InkSystem,
  ProductFilters,
  SimulationParams,
} from "@/types/product";

interface SimulationFormProps {
  params: SimulationParams;
  defaultParams: SimulationParams;
  filters: ProductFilters;
  onParamsChange: (next: SimulationParams) => void;
  onFiltersChange: (next: ProductFilters) => void;
  matchedCount: number;
  totalCount: number;
  isLoggedIn?: boolean;
}

const USAGE_PRESETS: Array<{
  label: string;
  desc: string;
  mono: number;
  color: number;
}> = [
  { label: "ライト", desc: "月10枚", mono: 8, color: 2 },
  { label: "標準家庭", desc: "月150枚", mono: 120, color: 30 },
  { label: "学習・SOHO", desc: "月400枚", mono: 300, color: 100 },
];

const QUICK_INK_CHIPS: Array<{ value: InkSystem; label: string }> = [
  { value: "tank", label: "大容量タンク" },
  { value: "cartridge_high_capacity", label: "大容量カートリッジ" },
  { value: "cartridge_standard", label: "標準カートリッジ" },
];

export function SimulationForm({
  params,
  defaultParams,
  filters,
  onParamsChange,
  onFiltersChange,
  matchedCount,
  totalCount,
  isLoggedIn = false,
}: SimulationFormProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  const activeFilterCount =
    (filters.maxUpfrontPrice !== null ? 1 : 0) +
    (filters.requiresA3 ? 1 : 0) +
    (filters.requiresAutoDuplex ? 1 : 0) +
    (filters.requiresAdf ? 1 : 0) +
    (filters.inkSystem !== "all" ? 1 : 0);

  const isAllSelected = activeFilterCount === 0;
  const totalMonthlyPages = params.monthlyMonoPages + params.monthlyColorPages;

  const handleReset = () => {
    onParamsChange(defaultParams);
    onFiltersChange(DEFAULT_FILTERS);
  };

  return (
    <section
      aria-label="試算条件の入力"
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

      {/* かんたんプリセット（常時表示） */}
      <div className="mt-3">
        <p className="mb-1.5 text-[11px] font-medium text-ink-muted">
          印刷枚数の目安プリセット
        </p>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {USAGE_PRESETS.map((preset) => {
            const isSelected =
              params.monthlyMonoPages === preset.mono &&
              params.monthlyColorPages === preset.color;
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onParamsChange({
                    ...params,
                    monthlyMonoPages: preset.mono,
                    monthlyColorPages: preset.color,
                  })
                }
                className={`rounded-lg border px-2 py-1.5 text-center transition ${
                  isSelected
                    ? "border-accent-border bg-accent-soft text-accent-text shadow-sm"
                    : "border-line-subtle bg-surface-elevated text-ink-secondary hover:border-line-strong hover:bg-surface-hover hover:text-ink-primary"
                }`}
              >
                <div className="text-xs font-bold leading-tight">
                  {preset.label}
                </div>
                <div className="text-[11px] opacity-85">{preset.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 主要絞り込みチップ（常時表示・ワンタップ操作） */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-muted">
            方式・必須機能で絞り込み
          </span>
          <span className="font-semibold text-ink-secondary tabular-nums">
            {matchedCount} / {totalCount} 機種
          </span>
        </div>
        <div
          role="group"
          aria-label="プリンターの主要絞り込みチップ"
          className="flex flex-wrap gap-1.5"
        >
          <QuickChip
            label="すべて"
            active={isAllSelected}
            onClick={() => onFiltersChange(DEFAULT_FILTERS)}
          />
          {QUICK_INK_CHIPS.map((chip) => (
            <QuickChip
              key={chip.value}
              label={chip.label}
              active={filters.inkSystem === chip.value}
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  inkSystem:
                    filters.inkSystem === chip.value ? "all" : chip.value,
                })
              }
            />
          ))}
          <QuickChip
            label="A3対応"
            active={filters.requiresA3}
            onClick={() =>
              onFiltersChange({ ...filters, requiresA3: !filters.requiresA3 })
            }
          />
          <QuickChip
            label="自動両面"
            active={filters.requiresAutoDuplex}
            onClick={() =>
              onFiltersChange({
                ...filters,
                requiresAutoDuplex: !filters.requiresAutoDuplex,
              })
            }
          />
          <QuickChip
            label="ADF"
            active={filters.requiresAdf}
            onClick={() =>
              onFiltersChange({
                ...filters,
                requiresAdf: !filters.requiresAdf,
              })
            }
          />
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
          <span>詳細条件をカスタマイズ（年数・電気代・印刷枚数）</span>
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
              htmlFor="years-slider"
              className="font-semibold text-ink-secondary"
            >
              使用予定年数
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.years}年間
            </span>
          </div>
          <input
            id="years-slider"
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
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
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
              htmlFor="electricity-rate"
              className="inline-flex items-center gap-1 font-semibold text-ink-secondary"
            >
              <Zap className="h-3.5 w-3.5 text-cost-electricity" />
              電気代単価
            </label>
            <span className="text-[11px] text-ink-muted">目安: 31円/kWh</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="electricity-rate"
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

        {/* 月間モノクロ印刷枚数 */}
        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="mono-slider"
              className="font-semibold text-ink-secondary"
            >
              月間モノクロ印刷
            </label>
            <div className="flex items-center gap-1">
              <input
                aria-label="月間モノクロ印刷枚数"
                type="number"
                min={0}
                max={3000}
                step={5}
                value={params.monthlyMonoPages}
                onChange={(e) =>
                  onParamsChange({
                    ...params,
                    monthlyMonoPages: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-16 rounded border border-line-strong bg-surface-inset px-1.5 py-0.5 text-right text-xs font-bold text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
              />
              <span className="text-xs text-ink-muted">枚/月</span>
            </div>
          </div>
          <input
            id="mono-slider"
            type="range"
            min={0}
            max={600}
            step={5}
            value={Math.min(600, params.monthlyMonoPages)}
            onChange={(e) =>
              onParamsChange({
                ...params,
                monthlyMonoPages: Number(e.target.value),
              })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>0枚</span>
            <span>300枚</span>
            <span>600枚+</span>
          </div>
        </div>

        {/* 月間カラー印刷枚数 */}
        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="color-slider"
              className="font-semibold text-ink-secondary"
            >
              月間カラー印刷
            </label>
            <div className="flex items-center gap-1">
              <input
                aria-label="月間カラー印刷枚数"
                type="number"
                min={0}
                max={2000}
                step={5}
                value={params.monthlyColorPages}
                onChange={(e) =>
                  onParamsChange({
                    ...params,
                    monthlyColorPages: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="w-16 rounded border border-line-strong bg-surface-inset px-1.5 py-0.5 text-right text-xs font-bold text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
              />
              <span className="text-xs text-ink-muted">枚/月</span>
            </div>
          </div>
          <input
            id="color-slider"
            type="range"
            min={0}
            max={300}
            step={5}
            value={Math.min(300, params.monthlyColorPages)}
            onChange={(e) =>
              onParamsChange({
                ...params,
                monthlyColorPages: Number(e.target.value),
              })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>0枚</span>
            <span>150枚</span>
            <span>300枚+</span>
          </div>
        </div>
      </div>

      {/* 合計印刷枚数サマリー ＋ 予算絞り込み開閉 */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line-divider pt-3">
        <p className="text-xs text-ink-muted tabular-nums">
          合計{" "}
          <span className="font-bold text-ink-primary">
            月{totalMonthlyPages.toLocaleString("ja-JP")}枚
          </span>
          （{params.years}年間で{" "}
          {(totalMonthlyPages * 12 * params.years).toLocaleString("ja-JP")}枚）
        </p>

        <button
          type="button"
          onClick={() => setShowMoreFilters((v) => !v)}
          aria-expanded={showMoreFilters}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
        >
          <Filter className="h-3.5 w-3.5 text-ink-muted" />
          <span>本体予算で絞る</span>
          {filters.maxUpfrontPrice !== null && (
            <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white">
              1
            </span>
          )}
        </button>
      </div>

      {/* 予算・詳細絞り込みパネル */}
      {showMoreFilters && (
        <div className="mt-3 space-y-3 rounded-xl border border-line-subtle bg-surface-inset p-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label
                htmlFor="budget-filter"
                className="mb-1 block text-[11px] font-semibold text-ink-muted"
              >
                本体価格の上限
              </label>
              <select
                id="budget-filter"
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
                <option value="10000">10,000円以下</option>
                <option value="26000">26,000円以下</option>
                <option value="32000">32,000円以下</option>
                <option value="40000">40,000円以下</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="ink-system-filter"
                className="mb-1 block text-[11px] font-semibold text-ink-muted"
              >
                インク方式
              </label>
              <select
                id="ink-system-filter"
                value={filters.inkSystem}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    inkSystem: e.target.value as "all" | InkSystem,
                  })
                }
                className="w-full rounded-lg border border-line-strong bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-ink-primary focus:border-accent-border focus:outline-none"
              >
                <option value="all">すべて</option>
                {(Object.keys(INK_SYSTEM_LABELS) as InkSystem[]).map((key) => (
                  <option key={key} value={key}>
                    {INK_SYSTEM_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-ink-muted">
            <span>
              該当機種: {matchedCount} / {totalCount} 機種
            </span>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={() => onFiltersChange(DEFAULT_FILTERS)}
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
