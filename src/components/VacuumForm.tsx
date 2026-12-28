"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import {
  DEFAULT_VACUUM_FILTERS,
  VACUUM_COLLECTION_LABELS,
  VACUUM_PRESETS,
  VACUUM_PRICE_TIER_LABELS,
} from "@/lib/vacuumTco";
import type {
  VacuumCollectionType,
  VacuumFilters,
  VacuumPriceTier,
  VacuumSimulationParams,
} from "@/types/vacuum";

interface VacuumFormProps {
  params: VacuumSimulationParams;
  defaultParams: VacuumSimulationParams;
  filters: VacuumFilters;
  onParamsChange: (next: VacuumSimulationParams) => void;
  onFiltersChange: (next: VacuumFilters) => void;
  matchedCount: number;
  totalCount: number;
  isLoggedIn?: boolean;
}

const PRICE_TIER_CHIPS: VacuumPriceTier[] = ["all", "over10k", "under10k"];
const COLLECTION_CHIPS: VacuumCollectionType[] = ["cyclone", "paper_pack"];

export function VacuumForm({
  params,
  defaultParams,
  filters,
  onParamsChange,
  onFiltersChange,
  matchedCount,
  totalCount,
  isLoggedIn = false,
}: VacuumFormProps) {
  const [showDetails, setShowDetails] = useState(false);

  const activeFilterCount =
    (filters.priceTier !== "all" ? 1 : 0) +
    (filters.collectionType !== "all" ? 1 : 0) +
    (filters.requiresLightweight ? 1 : 0) +
    (filters.requiresAutoEmptyDock ? 1 : 0);

  const handleReset = () => {
    onParamsChange(defaultParams);
    onFiltersChange(DEFAULT_VACUUM_FILTERS);
  };

  const annualHours = (params.minutesPerDay * params.daysPerWeek * 52) / 60;

  return (
    <section
      aria-label="コードレス掃除機の試算条件入力"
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
          掃除頻度の目安プリセット（時間・週回数）
        </p>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {VACUUM_PRESETS.map((preset) => {
            const isSelected =
              params.minutesPerDay === preset.minutesPerDay &&
              params.daysPerWeek === preset.daysPerWeek;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onParamsChange({
                    ...params,
                    minutesPerDay: preset.minutesPerDay,
                    daysPerWeek: preset.daysPerWeek,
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
            価格帯で絞り込み（1万円以上15機種・未満5機種）
          </span>
          <span className="font-semibold text-ink-secondary tabular-nums">
            {matchedCount} / {totalCount} 機種
          </span>
        </div>
        <div
          role="group"
          aria-label="コードレス掃除機の価格帯絞り込み"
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
              {VACUUM_PRICE_TIER_LABELS[tier]}
            </button>
          ))}
        </div>
      </div>

      {/* 集じん方式・機能チップ（常時表示） */}
      <div className="mt-2.5">
        <p className="mb-1.5 text-[11px] font-medium text-ink-muted">
          集じん方式・機能で絞り込み
        </p>
        <div
          role="group"
          aria-label="コードレス掃除機の集じん方式・機能絞り込みチップ"
          className="flex flex-wrap gap-1.5"
        >
          {COLLECTION_CHIPS.map((type) => (
            <QuickChip
              key={type}
              label={VACUUM_COLLECTION_LABELS[type]}
              active={filters.collectionType === type}
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  collectionType:
                    filters.collectionType === type ? "all" : type,
                })
              }
            />
          ))}
          <ToggleChip
            label="軽量1.5kg以下"
            active={filters.requiresLightweight}
            onClick={() =>
              onFiltersChange({
                ...filters,
                requiresLightweight: !filters.requiresLightweight,
              })
            }
          />
          <ToggleChip
            label="自動ゴミ収集"
            active={filters.requiresAutoEmptyDock}
            onClick={() =>
              onFiltersChange({
                ...filters,
                requiresAutoEmptyDock: !filters.requiresAutoEmptyDock,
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
          <span>詳細条件をカスタマイズ（年数・掃除時間・電気代）</span>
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
              htmlFor="vacuum-years-slider"
              className="font-semibold text-ink-secondary"
            >
              使用予定年数
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.years}年間
            </span>
          </div>
          <input
            id="vacuum-years-slider"
            type="range"
            min={1}
            max={7}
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
            <span>5年</span>
            <span>7年</span>
          </div>
        </div>

        {/* 1回の掃除時間 */}
        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="vacuum-minutes-slider"
              className="font-semibold text-ink-secondary"
            >
              1回あたりの掃除時間
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.minutesPerDay}分/回
            </span>
          </div>
          <input
            id="vacuum-minutes-slider"
            type="range"
            min={5}
            max={45}
            step={5}
            value={params.minutesPerDay}
            onChange={(e) =>
              onParamsChange({
                ...params,
                minutesPerDay: Number(e.target.value),
              })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>5分</span>
            <span>15分（標準）</span>
            <span>30分</span>
            <span>45分</span>
          </div>
        </div>

        {/* 週あたりの掃除回数 */}
        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="vacuum-days-slider"
              className="font-semibold text-ink-secondary"
            >
              週あたりの掃除回数
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              週{params.daysPerWeek}回
            </span>
          </div>
          <input
            id="vacuum-days-slider"
            type="range"
            min={1}
            max={7}
            step={1}
            value={params.daysPerWeek}
            onChange={(e) =>
              onParamsChange({
                ...params,
                daysPerWeek: Number(e.target.value),
              })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>週1回</span>
            <span>週4回（標準）</span>
            <span>毎日</span>
          </div>
        </div>

        {/* 電気代単価 */}
        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="vacuum-electricity-rate"
              className="inline-flex items-center gap-1 font-semibold text-ink-secondary"
            >
              <Zap className="h-3.5 w-3.5 text-cost-electricity" />
              電気代単価（円/kWh）
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.electricityRate}円/kWh
            </span>
          </div>
          <input
            id="vacuum-electricity-rate"
            type="number"
            min={10}
            max={80}
            step={1}
            value={params.electricityRate}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val)) {
                onParamsChange({ ...params, electricityRate: val });
              }
            }}
            className="mt-2 w-full rounded-lg border border-line-strong bg-surface-inset px-3 py-1.5 text-sm font-semibold text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
          />
        </div>
      </div>

      {/* サマリー＆フィルタ解除 */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line-divider pt-3">
        <p className="text-xs text-ink-muted tabular-nums">
          年間稼働:{" "}
          <span className="font-bold text-ink-primary">
            約{annualHours.toFixed(1)}時間
          </span>
          （累計 {(annualHours * params.years).toFixed(0)}時間 / {params.years}
          年間）
        </p>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => onFiltersChange(DEFAULT_VACUUM_FILTERS)}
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
