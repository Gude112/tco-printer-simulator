"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  SlidersHorizontal,
  Wrench,
  Zap,
} from "lucide-react";
import {
  AIRCON_PRESETS,
  AIRCON_ROOM_SIZE_LABELS,
  DEFAULT_AIRCON_FILTERS,
} from "@/lib/airconTco";
import type {
  AirconFilters,
  AirconRoomSizeFilter,
  AirconSimulationParams,
} from "@/types/aircon";

interface AirconFormProps {
  params: AirconSimulationParams;
  defaultParams: AirconSimulationParams;
  filters: AirconFilters;
  onParamsChange: (next: AirconSimulationParams) => void;
  onFiltersChange: (next: AirconFilters) => void;
  matchedCount: number;
  totalCount: number;
  isLoggedIn?: boolean;
}

const ROOM_SIZE_CHIPS: AirconRoomSizeFilter[] = [6, 10, 14, "all"];

export function AirconForm({
  params,
  defaultParams,
  filters,
  onParamsChange,
  onFiltersChange,
  matchedCount,
  totalCount,
  isLoggedIn = false,
}: AirconFormProps) {
  const [showDetails, setShowDetails] = useState(false);

  const activeFilterCount =
    (filters.roomSize !== 6 ? 1 : 0) +
    (filters.requiresAutoClean ? 1 : 0) +
    (filters.requiresEnergyStar100 ? 1 : 0);

  const handleReset = () => {
    onParamsChange(defaultParams);
    onFiltersChange(DEFAULT_AIRCON_FILTERS);
  };

  return (
    <section
      aria-label="エアコンの試算条件入力"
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

      {/* 畳数選択（常時表示・必須導線） */}
      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-medium text-ink-muted">
            部屋の広さ（畳数ごとにトップ10）
          </span>
          <span className="font-semibold text-ink-secondary tabular-nums">
            {matchedCount} / {totalCount} 機種
          </span>
        </div>
        <div
          role="group"
          aria-label="エアコンの畳数絞り込み"
          className="grid grid-cols-4 gap-1.5"
        >
          {ROOM_SIZE_CHIPS.map((size) => (
            <button
              key={String(size)}
              type="button"
              aria-pressed={filters.roomSize === size}
              onClick={() => onFiltersChange({ ...filters, roomSize: size })}
              className={`rounded-full border px-1.5 py-1.5 text-xs font-bold transition ${
                filters.roomSize === size
                  ? "border-accent-border bg-accent text-white shadow-sm"
                  : "border-line-subtle bg-surface-elevated text-ink-secondary hover:border-line-strong hover:bg-surface-hover hover:text-ink-primary"
              }`}
            >
              {AIRCON_ROOM_SIZE_LABELS[size]}
            </button>
          ))}
        </div>
      </div>

      {/* 利用頻度プリセット（常時表示） */}
      <div className="mt-3">
        <p className="mb-1.5 text-[11px] font-medium text-ink-muted">
          使い方の目安プリセット（JIS基準比）
        </p>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {AIRCON_PRESETS.map((preset) => {
            const isSelected =
              Math.abs(params.usageFactor - preset.usageFactor) < 0.05;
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

      {/* 省エネ・機能チップ（常時表示） */}
      <div className="mt-2.5">
        <p className="mb-1.5 text-[11px] font-medium text-ink-muted">
          機能・省エネ条件で絞り込み
        </p>
        <div
          role="group"
          aria-label="エアコンの機能・省エネ絞り込みチップ"
          className="flex flex-wrap gap-1.5"
        >
          <ToggleChip
            label="お掃除機能あり"
            active={filters.requiresAutoClean}
            onClick={() =>
              onFiltersChange({
                ...filters,
                requiresAutoClean: !filters.requiresAutoClean,
              })
            }
          />
          <ToggleChip
            label="省エネ基準100%以上"
            active={filters.requiresEnergyStar100}
            onClick={() =>
              onFiltersChange({
                ...filters,
                requiresEnergyStar100: !filters.requiresEnergyStar100,
              })
            }
          />
        </div>
      </div>

      {/* 標準取付工事費 ON/OFF */}
      <div className="mt-3 flex items-center justify-between rounded-lg border border-line-subtle bg-surface-inset px-3 py-2">
        <label
          htmlFor="aircon-install-toggle"
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-ink-primary"
        >
          <Wrench className="h-3.5 w-3.5 shrink-0 text-cost-ink" />
          <span>標準取付工事費（¥{params.installFeeAmount.toLocaleString("ja-JP")}）を含める</span>
        </label>
        <input
          id="aircon-install-toggle"
          type="checkbox"
          checked={params.includeInstallFee}
          onChange={(e) =>
            onParamsChange({ ...params, includeInstallFee: e.target.checked })
          }
          className="h-4 w-4 cursor-pointer accent-blue-500"
        />
      </div>

      {/* スマホ用：詳細スライダー開閉ボタン */}
      <div className="mt-3 border-t border-line-divider pt-2.5 lg:hidden">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          aria-expanded={showDetails}
          className="flex w-full items-center justify-between rounded-lg border border-line-strong bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-primary transition hover:bg-surface-hover"
        >
          <span>詳細条件をカスタマイズ（年数・頻度・電気代・工事費）</span>
          {showDetails ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" />
          )}
        </button>
      </div>

      {/* 詳細スライダー群 */}
      <div
        className={
          showDetails
            ? "mt-3.5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1"
            : "mt-4 hidden grid-cols-1 gap-4 sm:grid-cols-2 lg:grid lg:grid-cols-1"
        }
      >
        <div>
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <label
              htmlFor="aircon-years-slider"
              className="font-semibold text-ink-secondary"
            >
              使用予定年数
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.years}年間
            </span>
          </div>
          <input
            id="aircon-years-slider"
            type="range"
            min={3}
            max={15}
            step={1}
            value={params.years}
            onChange={(e) =>
              onParamsChange({ ...params, years: Number(e.target.value) })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>3年</span>
            <span>10年（標準）</span>
            <span>15年</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <label
              htmlFor="aircon-usage-slider"
              className="font-semibold text-ink-secondary"
            >
              使用頻度係数（JIS基準比）
            </label>
            <span className="font-bold text-accent-text tabular-nums">
              {params.usageFactor.toFixed(1)}倍
            </span>
          </div>
          <input
            id="aircon-usage-slider"
            type="range"
            min={0.5}
            max={2.0}
            step={0.1}
            value={params.usageFactor}
            onChange={(e) =>
              onParamsChange({ ...params, usageFactor: Number(e.target.value) })
            }
            className="tco-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
            <span>0.5倍</span>
            <span>1.0倍（標準）</span>
            <span>2.0倍</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
            <label
              htmlFor="aircon-electricity-rate"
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
            id="aircon-electricity-rate"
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

        <div>
          <label
            htmlFor="aircon-install-fee"
            className="block text-xs font-semibold text-ink-secondary sm:text-sm"
          >
            標準取付工事費の目安（円）
          </label>
          <input
            id="aircon-install-fee"
            type="number"
            min={0}
            max={100000}
            step={1000}
            value={params.installFeeAmount}
            onChange={(e) => {
              const val = Number(e.target.value);
              if (Number.isFinite(val) && val >= 0) {
                onParamsChange({ ...params, installFeeAmount: val });
              }
            }}
            className="mt-2 w-full rounded-lg border border-line-strong bg-surface-inset px-3 py-1.5 text-sm font-semibold text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
          />
        </div>
      </div>

      {/* フッターサマリー */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line-divider pt-3">
        <p className="text-xs text-ink-muted tabular-nums">
          試算期間：{params.years}年間 / 工事費：
          {params.includeInstallFee
            ? `含む（¥${params.installFeeAmount.toLocaleString("ja-JP")}）`
            : "含まない"}
        </p>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => onFiltersChange(DEFAULT_AIRCON_FILTERS)}
            className="text-xs font-semibold text-accent-text hover:underline"
          >
            6畳・初期条件へ戻す
          </button>
        )}
      </div>
    </section>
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
