"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Info,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MethodologyPolicySection } from "@/components/MethodologyPolicySection";
import { ResultExportBar } from "@/components/ResultExportBar";
import { SiteFooter } from "@/components/SiteFooter";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { AffiliateConfig } from "@/config/affiliate";
import {
  trackDiagnosisComplete,
  trackDiagnosisCtaClick,
  trackDiagnosisStart,
} from "@/lib/analytics";
import { COMPARE_CATEGORY_LABELS } from "@/lib/compare";
import {
  DIAGNOSIS_TYPE_OPTIONS,
  DIAGNOSIS_USAGE_LABELS,
  getDefaultDiagnosisInput,
  getLegacyModelsByCategory,
  runHiddenCostDiagnosis,
} from "@/lib/diagnosisEngine";
import { formatYen } from "@/lib/tco";
import type { CompareCategorySlug } from "@/types/compare";
import type {
  DiagnosisInput,
  DiagnosisUsageLevel,
  DiagnosisYearlyPoint,
} from "@/types/diagnosis";

interface DiagnosisAppProps {
  siteUrl: string;
  affiliateConfig: AffiliateConfig;
  initialCategory?: CompareCategorySlug;
}

const CATEGORIES: CompareCategorySlug[] = [
  "printers",
  "humidifiers",
  "microwaves",
  "earbuds",
  "vacuums",
];

const USAGE_LEVELS: DiagnosisUsageLevel[] = ["light", "standard", "heavy"];

function CrossoverChart({
  timeline,
  paybackYearMonth,
  paybackMonths,
}: {
  timeline: DiagnosisYearlyPoint[];
  paybackYearMonth: string | null;
  paybackMonths: number | null;
}) {
  const width = 620;
  const height = 240;
  const padL = 62;
  const padR = 24;
  const padT = 24;
  const padB = 38;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxVal = Math.max(
    1,
    ...timeline.flatMap((p) => [p.keepTotal, p.replaceTotal])
  );
  const niceMax = Math.ceil(maxVal / 10000) * 10000;

  const xOf = (year: number) => padL + (year / 5) * plotW;
  const yOf = (val: number) => padT + plotH - (val / niceMax) * plotH;

  const keepPath = timeline
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xOf(p.year)} ${yOf(p.keepTotal)}`)
    .join(" ");
  const replacePath = timeline
    .map(
      (p, i) => `${i === 0 ? "M" : "L"} ${xOf(p.year)} ${yOf(p.replaceTotal)}`
    )
    .join(" ");

  const paybackYear =
    paybackMonths !== null && paybackMonths <= 60 ? paybackMonths / 12 : null;
  const paybackVal =
    paybackYear !== null
      ? (timeline[5].keepTotal / 5) * paybackYear
      : null;

  const yTicks = [0, niceMax / 2, niceMax];

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full min-w-[300px]"
        role="img"
        aria-label="0年から5年までの現状維持と買い替えの累積コスト比較グラフ"
      >
        {/* Grid lines */}
        {yTicks.map((tick) => {
          const y = yOf(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="rgba(56,75,107,0.45)"
                strokeDasharray="4 4"
              />
              <text
                x={padL - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#94a3b8"
              >
                {tick === 0 ? "¥0" : `¥${(tick / 10000).toFixed(tick % 10000 === 0 ? 0 : 1)}万`}
              </text>
            </g>
          );
        })}

        {/* X ticks */}
        {timeline.map((p) => (
          <text
            key={p.year}
            x={xOf(p.year)}
            y={height - 12}
            textAnchor="middle"
            fontSize="11"
            fill="#94a3b8"
          >
            {p.year === 0 ? "今" : `${p.year}年後`}
          </text>
        ))}

        {/* Lines */}
        <path
          d={keepPath}
          fill="none"
          stroke="#fb8495"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={replacePath}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Points */}
        {timeline.map((p) => (
          <g key={`pts-${p.year}`}>
            <circle cx={xOf(p.year)} cy={yOf(p.keepTotal)} r="3.5" fill="#fb8495" />
            <circle
              cx={xOf(p.year)}
              cy={yOf(p.replaceTotal)}
              r="3.5"
              fill="#3b82f6"
            />
          </g>
        ))}

        {/* Payback marker */}
        {paybackYear !== null && paybackVal !== null && (
          <g>
            <line
              x1={xOf(paybackYear)}
              y1={padT}
              x2={xOf(paybackYear)}
              y2={padT + plotH}
              stroke="#eab344"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <circle
              cx={xOf(paybackYear)}
              cy={yOf(paybackVal)}
              r="6"
              fill="#eab344"
              stroke="#0b1120"
              strokeWidth="2"
            />
            <rect
              x={Math.min(width - 140, Math.max(padL + 4, xOf(paybackYear) - 62))}
              y={padT - 2}
              width="124"
              height="20"
              rx="10"
              fill="#eab344"
            />
            <text
              x={Math.min(width - 78, Math.max(padL + 66, xOf(paybackYear)))}
              y={padT + 12}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="700"
              fill="#0f172a"
            >
              {paybackYearMonth ? `${paybackYearMonth}ごろ逆転` : "逆転ポイント"}
            </text>
          </g>
        )}
      </svg>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-ink-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#fb8495]" />
          今のまま使い続ける累積コスト
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#3b82f6]" />
          省コスト候補へ買い替え後の累積コスト
        </span>
        {paybackYear !== null && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#eab344]" />
            損益分岐点（逆転）
          </span>
        )}
      </div>
    </div>
  );
}

export function DiagnosisApp({
  siteUrl,
  affiliateConfig,
  initialCategory = "printers",
}: DiagnosisAppProps) {
  const [input, setInput] = useState<DiagnosisInput>(() =>
    getDefaultDiagnosisInput(initialCategory)
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [hasDiagnosed, setHasDiagnosed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const typeOptions = DIAGNOSIS_TYPE_OPTIONS[input.category];
  const legacyModels = useMemo(
    () => getLegacyModelsByCategory(input.category),
    [input.category]
  );

  const result = useMemo(
    () => runHiddenCostDiagnosis(input, affiliateConfig),
    [input, affiliateConfig]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleCategorySelect = (category: CompareCategorySlug) => {
    const next = getDefaultDiagnosisInput(category);
    setInput(next);
    trackDiagnosisStart(category);
  };

  const handleRunDiagnosis = () => {
    setHasDiagnosed(true);
    trackDiagnosisComplete(result.category, result.verdict);
    const el = document.getElementById("diagnosis-result");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const verdictStyle =
    result.verdict === "replace"
      ? "border-tone-pos-border bg-tone-pos-bg text-tone-pos-text"
      : result.verdict === "consider"
        ? "border-pr-border bg-pr-bg text-pr-badge-text"
        : "border-line-strong bg-surface-elevated text-ink-primary";

  const baselineBadgeStyle =
    result.baselineSource === "manual_override"
      ? "border-accent-border/40 bg-accent-soft text-accent-text"
      : result.baselineSource === "legacy_model"
        ? "border-tone-pos-border bg-tone-pos-bg text-tone-pos-text"
        : "border-line-strong bg-surface-elevated text-ink-secondary";

  const exportUrl = `${siteUrl.replace(/\/+$/, "")}/diagnosis`;

  return (
    <div className="min-h-screen pb-12">
      <header className="border-b border-line-subtle bg-header/90 backdrop-blur-md">
        <div className="mx-auto max-w-4xl px-3 py-3 sm:px-6 sm:py-4 lg:max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink-secondary transition hover:text-accent-text"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-accent-border shadow-[0_0_8px_rgba(59,130,246,0.75)]" />
              <span>家電TCO検証ラボ</span>
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1 rounded-lg border border-line-subtle bg-surface-elevated px-2.5 py-1.5 text-xs font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>シミュレーターへ戻る</span>
              </Link>
              <ThemeToggle compact />
            </div>
          </div>

          <div className="mt-3">
            <span className="inline-flex items-center gap-1 rounded-full border border-accent-border/30 bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-text">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              30秒で完了・ログイン不要
            </span>
            <h1 className="mt-2 text-lg font-bold tracking-tight text-ink-primary sm:text-2xl">
              隠れコスト＆買い替え損益分岐診断
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
              細かい型番が分からなくても大丈夫。今の家電の使い方を選ぶだけで、「維持費のムダ」と「買い替えで元が取れる年月」を正直に診断します。
            </p>
          </div>

          <div
            role="note"
            className="mt-3 flex items-start gap-2 rounded-lg border border-pr-border bg-pr-bg px-3 py-2 text-[11px] leading-relaxed text-pr-text sm:text-xs"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-pr-badge-text" />
            <p>
              <span className="mr-1.5 inline-block rounded bg-pr-badge-bg px-1.5 py-0.5 text-[10px] font-bold text-pr-badge-text">
                PR
              </span>
              推奨候補の販売リンクにはアフィリエイトリンク（PR）が含まれますが、元が取れない場合は「延命推奨（今は買い替えない）」と判定します。
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-3 pt-5 sm:px-6 lg:max-w-5xl">
        {/* 3ステップ・ライト入力フォーム */}
        <section
          aria-labelledby="diagnosis-input-heading"
          className="space-y-4 rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-6"
        >
          <h2
            id="diagnosis-input-heading"
            className="text-sm font-bold text-ink-primary sm:text-base"
          >
            3ステップでざっくり診断
          </h2>

          {/* Step 1: カテゴリ選択 */}
          <div>
            <p className="mb-2 text-xs font-bold text-accent-text">
              STEP 1：診断したい家電を選ぶ
            </p>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {CATEGORIES.map((cat) => {
                const active = input.category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleCategorySelect(cat)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                      active
                        ? "border-accent-border bg-accent text-white shadow-sm"
                        : "border-line-subtle bg-surface-elevated text-ink-secondary hover:border-line-strong hover:bg-surface-hover hover:text-ink-primary"
                    }`}
                  >
                    {COMPARE_CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: 現在のタイプ・機種・使用状況 */}
          <div className="space-y-4 border-t border-line-divider pt-4">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <p className="mb-1.5 text-xs font-bold text-accent-text">
                  STEP 2：現在のタイプ（方式）
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {typeOptions.map((opt) => {
                    const active = input.currentTypeId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setInput((prev) => ({
                            ...prev,
                            currentTypeId: opt.id,
                            legacyModelId: null,
                          }))
                        }
                        className={`rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                          active
                            ? "border-accent-border bg-accent-soft text-accent-text"
                            : "border-line-subtle bg-surface-elevated text-ink-secondary hover:border-line-strong hover:bg-surface-hover hover:text-ink-primary"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="diag-legacy-model"
                  className="mb-1.5 block text-xs font-bold text-ink-secondary"
                >
                  現在の機種を選ぶ（任意・該当なしでもOK）
                </label>
                <select
                  id="diag-legacy-model"
                  value={input.legacyModelId ?? ""}
                  onChange={(e) => {
                    const selectedId = e.target.value || null;
                    const found = selectedId
                      ? legacyModels.find((m) => m.id === selectedId)
                      : null;
                    setInput((prev) => ({
                      ...prev,
                      legacyModelId: selectedId,
                      currentTypeId: found ? found.typeId : prev.currentTypeId,
                    }));
                  }}
                  className="w-full rounded-lg border border-line-strong bg-surface-inset px-3 py-1.5 text-xs font-semibold text-ink-primary focus:border-accent-border focus:outline-none sm:text-sm"
                >
                  <option value="">該当なし（方式の代表値で試算）</option>
                  {legacyModels.map((model) => (
                    <option key={model.id} value={model.id}>
                      {model.maker} {model.modelName}（{model.seriesLabel}）
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[10px] text-ink-muted">
                  選択すると該当モデルの方式・消費電力・維持費目安を反映します。
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <p className="mb-1.5 text-xs font-bold text-ink-secondary">
                  使用頻度
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {USAGE_LEVELS.map((level) => {
                    const active = input.usageLevel === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setInput((prev) => ({ ...prev, usageLevel: level }))
                        }
                        className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition ${
                          active
                            ? "border-accent-border bg-accent-soft text-accent-text"
                            : "border-line-subtle bg-surface-elevated text-ink-secondary hover:bg-surface-hover"
                        }`}
                      >
                        {DIAGNOSIS_USAGE_LABELS[level]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="diag-age-slider"
                    className="font-bold text-ink-secondary"
                  >
                    現在の使用年数
                  </label>
                  <span className="font-bold text-accent-text tabular-nums">
                    {input.currentAgeYears}年
                  </span>
                </div>
                <input
                  id="diag-age-slider"
                  type="range"
                  min={0}
                  max={12}
                  step={1}
                  value={input.currentAgeYears}
                  onChange={(e) =>
                    setInput((prev) => ({
                      ...prev,
                      currentAgeYears: Number(e.target.value),
                    }))
                  }
                  className="tco-slider mt-3"
                />
                <div className="mt-1 flex justify-between text-[10px] text-ink-faint tabular-nums">
                  <span>0年</span>
                  <span>5年</span>
                  <span>12年</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="diag-elec-rate"
                  className="block text-xs font-bold text-ink-secondary"
                >
                  電気代単価（円/kWh）
                </label>
                <input
                  id="diag-elec-rate"
                  type="number"
                  min={10}
                  max={80}
                  step={1}
                  value={input.electricityRate}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (Number.isFinite(val)) {
                      setInput((prev) => ({ ...prev, electricityRate: val }));
                    }
                  }}
                  className="mt-2 w-full rounded-lg border border-line-strong bg-surface-inset px-3 py-2 text-sm font-semibold text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
                />
                <p className="mt-1 text-[10px] text-ink-muted">
                  初期値：31円/kWh（全国目安）
                </p>
              </div>
            </div>
          </div>

          {/* Step 3: 任意の上書き調整トグル */}
          <div className="border-t border-line-divider pt-3">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className="flex w-full items-center justify-between rounded-lg border border-line-subtle bg-surface-elevated px-3 py-2 text-xs font-semibold text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary"
            >
              <span>
                STEP 3（任意）：ラベルの消費電力（W）・年間維持費・本体価格で補正
              </span>
              {showAdvanced ? (
                <ChevronUp className="h-4 w-4 shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" />
              )}
            </button>

            {showAdvanced && (
              <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-line-subtle bg-surface-inset p-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="diag-override-watts"
                    className="block text-[11px] font-semibold text-ink-secondary"
                  >
                    消費電力（W）
                  </label>
                  <input
                    id="diag-override-watts"
                    type="number"
                    min={0}
                    max={3000}
                    step={10}
                    placeholder="例: 410"
                    value={input.overridePowerWatts ?? ""}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        overridePowerWatts:
                          e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-sm text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
                  />
                  <p className="mt-1 text-[10px] text-ink-muted">
                    本体裏ラベルに記載のW数
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="diag-override-annual"
                    className="block text-[11px] font-semibold text-ink-secondary"
                  >
                    今の年間維持費（消耗品＋電気代・円）
                  </label>
                  <input
                    id="diag-override-annual"
                    type="number"
                    min={0}
                    step={500}
                    placeholder={`自動目安: ${result.currentAnnualCost}`}
                    value={input.overrideCurrentAnnualCost ?? ""}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        overrideCurrentAnnualCost:
                          e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-sm text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="diag-override-price"
                    className="block text-[11px] font-semibold text-ink-secondary"
                  >
                    買い替え先の想定本体価格（円）
                  </label>
                  <input
                    id="diag-override-price"
                    type="number"
                    min={0}
                    step={1000}
                    placeholder={`自動目安: ${result.candidate.upfrontCost}`}
                    value={input.overrideReplacementPrice ?? ""}
                    onChange={(e) =>
                      setInput((prev) => ({
                        ...prev,
                        overrideReplacementPrice:
                          e.target.value === "" ? null : Number(e.target.value),
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-sm text-ink-primary tabular-nums focus:border-accent-border focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleRunDiagnosis}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-accent-hover sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {hasDiagnosed
                ? "診断結果を更新して見る"
                : "この条件でざっくり診断する"}
            </span>
          </button>
        </section>

        {/* 診断結果パネル */}
        <section
          id="diagnosis-result"
          aria-labelledby="diagnosis-result-heading"
          className="space-y-4 rounded-2xl border border-accent-border/40 bg-surface p-4 shadow-card sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-ink-muted">
                診断結果（{result.categoryLabel} / {result.conditionSummary}）
              </p>
              <h2
                id="diagnosis-result-heading"
                className="mt-0.5 text-base font-bold text-ink-primary sm:text-lg"
              >
                あなたの隠れコスト診断
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-testid="baseline-badge"
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold ${baselineBadgeStyle}`}
              >
                {result.baselineBadgeLabel}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-extrabold sm:text-sm ${verdictStyle}`}
              >
                {result.verdict === "replace" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : result.verdict === "consider" ? (
                  <Clock className="h-4 w-4" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                判定：{result.verdictLabel}
              </span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
            {result.verdictSummary}
          </p>

          {/* 損失回避の可視化 ＋ 日割り/月割りリフレーミング */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div className="rounded-xl border border-tone-neg-border bg-tone-neg-bg p-3">
              <p className="text-[11px] font-semibold text-tone-neg-text">
                今のまま使い続ける隠れコスト
              </p>
              <p className="mt-1 text-2xl font-extrabold text-ink-primary tabular-nums">
                {formatYen(result.current5yCost)}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-secondary tabular-nums">
                今後5年間（毎月 約{formatYen(result.currentMonthlyCost)}）
              </p>
            </div>

            <div className="rounded-xl border border-line-subtle bg-surface-inset p-3">
              <p className="text-[11px] font-semibold text-ink-muted">
                初期費用の回収予定（損益分岐）
              </p>
              <p className="mt-1 flex items-baseline gap-1.5 text-2xl font-extrabold text-accent-text tabular-nums">
                <CalendarCheck2 className="h-5 w-5 shrink-0 self-center" />
                {result.paybackMonths !== null && result.paybackMonths <= 120
                  ? `${result.paybackMonths}ヶ月`
                  : "回収不能"}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-secondary">
                {result.paybackYearMonth
                  ? `${result.paybackYearMonth}ごろに逆転予定`
                  : "5年以内の回収は困難"}
              </p>
            </div>

            <div className="rounded-xl border border-line-subtle bg-surface-inset p-3">
              <p className="text-[11px] font-semibold text-ink-muted">
                5年間の実質収支（買い替え時）
              </p>
              <p
                className={`mt-1 text-2xl font-extrabold tabular-nums ${
                  result.fiveYearNetSavings > 0
                    ? "text-tone-pos-text"
                    : "text-ink-primary"
                }`}
              >
                {result.fiveYearNetSavings >= 0 ? "+" : ""}
                {formatYen(result.fiveYearNetSavings)}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-secondary tabular-nums">
                {result.dailyUpfrontDuringPayback !== null
                  ? `回収まで1日約${formatYen(result.dailyUpfrontDuringPayback)}換算`
                  : "現状維持が経済的"}
              </p>
            </div>
          </div>

          {/* 逆転カレンダー（軽量SVG累積チャート） */}
          <div className="rounded-xl border border-line-subtle bg-surface-inset p-3.5 sm:p-4">
            <h3 className="mb-2 text-xs font-bold text-ink-primary sm:text-sm">
              0〜5年の累積コスト推移（逆転タイミング）
            </h3>
            <CrossoverChart
              timeline={result.timeline}
              paybackYearMonth={result.paybackYearMonth}
              paybackMonths={result.paybackMonths}
            />
          </div>

          {/* 比較した代表モデル */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-line-subtle bg-surface-elevated p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <p className="font-bold text-ink-muted">現状の想定ベース</p>
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${baselineBadgeStyle}`}
                >
                  {result.baselineBadgeLabel}
                </span>
              </div>
              <p className="mt-1 font-bold text-ink-primary">
                {result.currentModelNote}
              </p>
              <p className="mt-1 text-ink-secondary tabular-nums">
                年間維持費：{formatYen(result.currentAnnualCost)}（3年：
                {formatYen(result.current3yCost)}）
              </p>
            </div>

            <div className="rounded-xl border border-accent-border/40 bg-accent-soft/40 p-3 text-xs">
              <p className="font-bold text-accent-text">比較した省コスト候補</p>
              <p className="mt-1 font-bold text-ink-primary">
                {result.candidate.brand} {result.candidate.name}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-secondary">
                {result.candidate.specNote}
              </p>
              <p className="mt-1 text-ink-secondary tabular-nums">
                本体 {formatYen(result.replacementUpfrontCost)} ／ 年間維持{" "}
                {formatYen(result.candidate.annualTotalRunningCost)}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <a
                  href={result.candidate.amazonUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={() =>
                    trackDiagnosisCtaClick(result.category, "amazon")
                  }
                  className="inline-flex items-center gap-0.5 rounded-md bg-cta-amazon px-2 py-1 text-[10px] font-bold text-cta-amazon-ink hover:bg-cta-amazon-hover"
                >
                  Amazon
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
                <a
                  href={result.candidate.rakutenUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={() =>
                    trackDiagnosisCtaClick(result.category, "rakuten")
                  }
                  className="inline-flex items-center gap-0.5 rounded-md bg-cta-rakuten px-2 py-1 text-[10px] font-bold text-white hover:bg-cta-rakuten-hover"
                >
                  楽天
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
                <a
                  href={result.candidate.yahooUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={() =>
                    trackDiagnosisCtaClick(result.category, "yahoo")
                  }
                  className="inline-flex items-center gap-0.5 rounded-md bg-cta-yahoo px-2 py-1 text-[10px] font-bold text-white hover:bg-cta-yahoo-hover"
                >
                  Yahoo!
                  <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
            </div>
          </div>

          {/* 誠実な注意点（買い替えを急がなくていいケース） */}
          <div className="rounded-xl border border-tone-neg-border bg-tone-neg-bg p-3 text-xs leading-relaxed text-ink-secondary">
            <p className="flex items-center gap-1.5 font-bold text-tone-neg-text">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              買い替えを急がなくてよいケース・逆転しなくなる条件
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              {result.honestCaveats.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          {/* 主CTA・関連比較リンク */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href={result.primaryCtaHref}
              onClick={() =>
                trackDiagnosisCtaClick(result.category, "simulator")
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-accent-hover sm:text-sm"
            >
              <span>{result.primaryCtaLabel}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>

            {result.secondaryCompareHref && result.secondaryCompareLabel && (
              <Link
                href={result.secondaryCompareHref}
                onClick={() =>
                  trackDiagnosisCtaClick(result.category, "compare_article")
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface-elevated px-3.5 py-2.5 text-xs font-bold text-ink-primary transition hover:bg-surface-hover"
              >
                <span>{result.secondaryCompareLabel}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent-text" />
              </Link>
            )}
          </div>

          {/* 副CTA：Step 2の引用コピー・Markdown表コピー・PNG出力を再利用 */}
          <div className="border-t border-line-divider pt-3">
            <p className="mb-2 text-[11px] font-semibold text-ink-muted">
              診断結果を家族会議・メモ・SNSで共有する
            </p>
            <ResultExportBar
              context={{
                category: result.category,
                categoryLabel: `${result.categoryLabel} 隠れコスト診断`,
                conditionSummary: result.conditionSummary,
                years: 5,
                pageUrl: exportUrl,
                sourceDate: result.lastUpdated,
                items: [
                  {
                    brand: "省コスト候補",
                    name: `${result.candidate.brand} ${result.candidate.name}`,
                    upfrontCost: result.replacementUpfrontCost,
                    runningCost: result.candidate.annualRunningCost * 5,
                    runningCostLabel: "維持費5年",
                    electricityCost: result.candidate.annualElectricityCost * 5,
                    hasElectricity: result.category !== "earbuds",
                    totalCost:
                      result.replacementUpfrontCost +
                      result.candidate.annualTotalRunningCost * 5,
                  },
                  {
                    brand: "現状維持",
                    name: "今の家電を使い続けた場合",
                    upfrontCost: 0,
                    runningCost: result.current5yCost,
                    runningCostLabel: "維持費5年",
                    electricityCost: 0,
                    hasElectricity: false,
                    totalCost: result.current5yCost,
                  },
                ].sort((a, b) => a.totalCost - b.totalCost),
              }}
              onNotify={showToast}
            />
          </div>
        </section>

        {/* 計算根拠・中立性ポリシー */}
        <MethodologyPolicySection category={result.category} />

        <SiteFooter
          disclaimer="当診断はメーカー公開スペックと標準単価に基づく参考試算です。故障リスクや実際の電気代・消耗品費は使用環境により異なるため、最終判断の目安としてご活用ください。"
          lastUpdated={result.lastUpdated}
        />
      </main>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full border border-line-strong bg-surface-elevated px-4 py-2 text-xs font-semibold text-ink-primary shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
