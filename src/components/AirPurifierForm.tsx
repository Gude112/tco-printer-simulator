"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from "lucide-react";
import {
  AIR_PURIFIER_MODE_LABELS,
  AIR_PURIFIER_PRESETS,
  AIR_PURIFIER_ROOM_CLASS_LABELS,
  AIR_PURIFIER_TYPE_LABELS,
} from "@/lib/airPurifierTco";
import type {
  AirPurifierFilters,
  AirPurifierMode,
  AirPurifierRoomClassFilter,
  AirPurifierSimulationParams,
  AirPurifierType,
} from "@/types/airPurifier";

interface AirPurifierFormProps {
  params: AirPurifierSimulationParams;
  onChangeParams: (next: AirPurifierSimulationParams) => void;
  filters: AirPurifierFilters;
  onChangeFilters: (next: AirPurifierFilters) => void;
  onReset: () => void;
  isSignedIn?: boolean;
}

const ROOM_CLASS_OPTIONS: AirPurifierRoomClassFilter[] = [
  "all",
  "compact",
  "large",
];

const TYPE_OPTIONS: Array<"all" | AirPurifierType> = [
  "all",
  "standard",
  "humidifying",
  "deodorizer",
  "fan_heater",
];

const MODE_OPTIONS: AirPurifierMode[] = ["silent", "standard", "turbo"];

export function AirPurifierForm({
  params,
  onChangeParams,
  filters,
  onChangeFilters,
  onReset,
  isSignedIn = false,
}: AirPurifierFormProps) {
  const [mobileSlidersOpen, setMobileSlidersOpen] = useState(false);

  return (
    <section
      aria-label="空気清浄機シミュレーション条件"
      className="space-y-4 rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <SlidersHorizontal className="h-4 w-4 shrink-0 text-accent-text" />
          <h2 className="text-sm font-bold text-ink-primary">
            {isSignedIn
              ? "あなたの使い方で試算（ログイン中）"
              : "あなたの使い方で試算（ログイン不要）"}
          </h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line-subtle bg-surface-elevated px-2 py-1 text-[11px] font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
        >
          <RotateCcw className="h-3 w-3" />
          <span>初期値に戻す</span>
        </button>
      </div>

      {/* プリセット */}
      <div>
        <p className="mb-1.5 text-[11px] font-bold text-ink-secondary">
          使い方の目安プリセット
        </p>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3 lg:grid-cols-1">
          {AIR_PURIFIER_PRESETS.map((preset) => {
            const active =
              params.dailyHours === preset.dailyHours &&
              params.mode === preset.mode &&
              filters.roomClass === preset.recommendedRoomClass;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onChangeParams({
                    ...params,
                    dailyHours: preset.dailyHours,
                    mode: preset.mode,
                  });
                  onChangeFilters({
                    ...filters,
                    roomClass: preset.recommendedRoomClass,
                  });
                }}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  active
                    ? "border-accent-border bg-accent-soft text-accent-text"
                    : "border-line-subtle bg-surface-elevated text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold">{preset.label}</span>
                  <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                    {preset.subLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-ink-muted">
                  {preset.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 畳数区分（常時表示チップ） */}
      <div>
        <p className="mb-1.5 text-[11px] font-bold text-ink-secondary">
          部屋の広さ（畳数区分）
        </p>
        <div className="flex flex-wrap gap-1.5">
          {ROOM_CLASS_OPTIONS.map((rc) => {
            const active = filters.roomClass === rc;
            return (
              <button
                key={rc}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeFilters({ ...filters, roomClass: rc })}
                className={`rounded-full border px-2.5 py-1 text-xs font-bold transition ${
                  active
                    ? "border-accent-border bg-accent text-white shadow-sm"
                    : "border-line-subtle bg-surface-elevated text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
                }`}
              >
                {AIR_PURIFIER_ROOM_CLASS_LABELS[rc]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 運転モード */}
      <div>
        <p className="mb-1.5 text-[11px] font-bold text-ink-secondary">
          想定運転モード
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {MODE_OPTIONS.map((mode) => {
            const active = params.mode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeParams({ ...params, mode })}
                className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? "border-accent-border bg-accent-soft text-accent-text"
                    : "border-line-subtle bg-surface-elevated text-ink-secondary hover:bg-surface-hover"
                }`}
              >
                {AIR_PURIFIER_MODE_LABELS[mode]}
              </button>
            );
          })}
        </div>
      </div>

      {/* タイプ絞り込みチップ */}
      <div>
        <p className="mb-1.5 text-[11px] font-bold text-ink-secondary">
          タイプで絞り込み
        </p>
        <div className="flex flex-wrap gap-1.5">
          {TYPE_OPTIONS.map((type) => {
            const active = filters.purifierType === type;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  onChangeFilters({ ...filters, purifierType: type })
                }
                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                  active
                    ? "border-accent-border bg-accent-soft text-accent-text"
                    : "border-line-subtle bg-surface-elevated text-ink-secondary hover:bg-surface-hover"
                }`}
              >
                {AIR_PURIFIER_TYPE_LABELS[type]}
              </button>
            );
          })}
        </div>
        <label className="mt-2.5 flex cursor-pointer items-center gap-2 rounded-lg border border-line-subtle bg-surface-inset px-2.5 py-1.5 text-[11px] font-semibold text-ink-secondary">
          <input
            type="checkbox"
            checked={filters.longLifeFilterOnly}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                longLifeFilterOnly: e.target.checked,
              })
            }
            className="h-3.5 w-3.5 rounded border-line-strong accent-accent"
          />
          <span>長寿命フィルターのみ（10年 / 交換不要）</span>
        </label>
      </div>

      {/* スライダー群：スマホは初期閉じアコーディオン、PC(lg以上)は常時表示 */}
      <div className="border-t border-line-divider pt-3">
        <button
          type="button"
          onClick={() => setMobileSlidersOpen((v) => !v)}
          aria-expanded={mobileSlidersOpen}
          className="flex w-full items-center justify-between rounded-lg border border-line-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-secondary lg:hidden"
        >
          <span>詳細条件をカスタマイズ（年数・時間・電気代）</span>
          {mobileSlidersOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0" />
          )}
        </button>

        <div
          className={`mt-3 space-y-4 lg:mt-0 lg:block ${
            mobileSlidersOpen ? "block" : "hidden"
          }`}
        >
          <div>
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="air-purifier-years"
                className="font-bold text-ink-secondary"
              >
                使用予定年数
              </label>
              <span className="font-bold text-accent-text tabular-nums">
                {params.years}年
              </span>
            </div>
            <input
              id="air-purifier-years"
              type="range"
              min={1}
              max={10}
              step={1}
              value={params.years}
              onChange={(e) =>
                onChangeParams({ ...params, years: Number(e.target.value) })
              }
              className="tco-slider mt-2"
            />
            <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
              <span>1年</span>
              <span>5年</span>
              <span>10年</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="air-purifier-hours"
                className="font-bold text-ink-secondary"
              >
                1日あたりの稼働時間
              </label>
              <span className="font-bold text-accent-text tabular-nums">
                {params.dailyHours}時間/日
              </span>
            </div>
            <input
              id="air-purifier-hours"
              type="range"
              min={1}
              max={24}
              step={1}
              value={params.dailyHours}
              onChange={(e) =>
                onChangeParams({
                  ...params,
                  dailyHours: Number(e.target.value),
                })
              }
              className="tco-slider mt-2"
            />
            <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
              <span>1h</span>
              <span>12h</span>
              <span>24h</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="air-purifier-rate"
              className="block text-xs font-bold text-ink-secondary"
            >
              電気代単価（円/kWh）
            </label>
            <input
              id="air-purifier-rate"
              type="number"
              min={10}
              max={80}
              step={1}
              value={params.electricityRate}
              onChange={(e) => {
                const next = Number(e.target.value);
                if (Number.isFinite(next)) {
                  onChangeParams({ ...params, electricityRate: next });
                }
              }}
              className="mt-1.5 w-full rounded-lg border border-line-strong bg-surface-inset px-3 py-1.5 text-sm font-semibold text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
            />
            <p className="mt-1 text-[10px] text-ink-muted">
              目安：31円/kWh（全国平均単価目安）
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
