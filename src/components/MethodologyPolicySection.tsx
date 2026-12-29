"use client";

import { useState } from "react";
import {
  Calculator,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Scale,
} from "lucide-react";
import {
  COMPARE_CATEGORY_LABELS,
  getCategoryDefaultElectricityRate,
  getCategoryLastUpdated,
} from "@/lib/compare";
import { AMAZON_ASSOCIATE_DISCLOSURE } from "@/config/disclosures";
import type { CompareCategorySlug } from "@/types/compare";

interface MethodologyPolicySectionProps {
  category?: CompareCategorySlug;
  defaultOpen?: boolean;
}

const FORMULA_SUMMARIES: Record<CompareCategorySlug, string> = {
  printers:
    "実質総額 ＝ 本体参考価格 ＋（月間モノクロ枚数×モノクロ単価 ＋ 月間カラー枚数×カラー単価）×12×使用年数 ＋ 常時待機（年8,760h）を含む電気代総額",
  humidifiers:
    "実質総額 ＝ 本体参考価格 ＋（年間純正消耗品費目安×使用年数）＋（消費電力W×1日稼働時間×年間使用月数×30日÷1000×電気代単価×使用年数）",
  microwaves:
    "実質総額 ＝ 本体参考価格 ＋（省エネ法基準の年間消費電力量kWh×使用頻度係数×電気代単価×使用年数）※定期消耗品なし",
  earbuds:
    "実質総額 ＝ 1台目本体参考価格 ＋ 本体参考価格×（必要台数−1）［必要台数＝ceil(使用年数÷電池寿命年数)、電池寿命年数＝想定充電サイクル÷年間充放電回数］※電気代は極小のため除外",
  vacuums:
    "実質総額 ＝ 本体参考価格 ＋（年間紙パック・ドック用消耗品費×使用年数）＋（年間充電回数×1回充電電力量kWh×電気代単価×使用年数）",
};

const ALL_CATEGORIES: CompareCategorySlug[] = [
  "printers",
  "humidifiers",
  "microwaves",
  "earbuds",
  "vacuums",
];

export function MethodologyPolicySection({
  category,
  defaultOpen = false,
}: MethodologyPolicySectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const lastUpdated = category
    ? getCategoryLastUpdated(category)
    : getCategoryLastUpdated("printers");
  const electricityRate = category
    ? getCategoryDefaultElectricityRate(category)
    : getCategoryDefaultElectricityRate("printers");

  return (
    <section
      id="methodology-policy"
      aria-labelledby="methodology-policy-heading"
      className="rounded-2xl border border-line-subtle bg-surface p-4 shadow-card sm:p-5"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 shrink-0 text-accent-text" />
          <div>
            <h2
              id="methodology-policy-heading"
              className="text-sm font-bold text-ink-primary sm:text-base"
            >
              計算根拠・データ前提・評価の中立性ポリシー
            </h2>
            <p className="text-[11px] text-ink-muted">
              データ基準日: {lastUpdated}
              {electricityRate !== null
                ? ` / 初期電気代単価: ${electricityRate}円/kWh`
                : ""}
              ・報酬による順位操作なし
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-ink-muted" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted" />
        )}
      </button>

      {open && (
        <div className="mt-4 space-y-3.5 border-t border-line-divider pt-3.5 text-xs leading-relaxed text-ink-secondary sm:text-sm">
          {/* 1. 算出ロジックの概要 */}
          <div className="rounded-xl border border-line-subtle bg-surface-inset p-3">
            <p className="flex items-center gap-1.5 font-bold text-ink-primary">
              <Calculator className="h-3.5 w-3.5 shrink-0 text-accent-text" />
              1. 算出ロジックの概要
            </p>
            {category ? (
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                <span className="font-semibold text-ink-primary">
                  {COMPARE_CATEGORY_LABELS[category]}：
                </span>
                {FORMULA_SUMMARIES[category]}
              </p>
            ) : (
              <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                {ALL_CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <span className="font-semibold text-ink-primary">
                      {COMPARE_CATEGORY_LABELS[cat]}：
                    </span>
                    {FORMULA_SUMMARIES[cat]}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-[11px] text-ink-muted">
              ※内訳の合計と実質総額が1円単位で一致するよう、各内訳を四捨五入してから合算しています。
            </p>
          </div>

          {/* 2. 前提条件とデータ更新日 */}
          <div className="rounded-xl border border-line-subtle bg-surface-inset p-3">
            <p className="flex items-center gap-1.5 font-bold text-ink-primary">
              <CalendarClock className="h-3.5 w-3.5 shrink-0 text-accent-text" />
              2. 前提条件とデータ更新日
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-ink-secondary">
              <li>
                ローカルJSONカタログ基準日：
                <span className="font-semibold text-ink-primary">
                  {lastUpdated}
                </span>
                （メーカー公式仕様・公開参考価格ベース）
              </li>
              {electricityRate !== null ? (
                <li>
                  電気代単価の初期値：
                  <span className="font-semibold text-ink-primary">
                    {electricityRate}円/kWh
                  </span>
                  （スライダー／入力欄で自由に変更可能）
                </li>
              ) : (
                <li>
                  イヤホンの充電電気代は年数十円以下のため試算対象から除外し、バッテリー劣化サイクルによる買い替え想定台数を反映しています。
                </li>
              )}
              <li>
                選択肢が多すぎると比較が大変になるため、各カテゴリの比較対象は売れ筋上位モデルに絞って掲載しています。
              </li>
              <li>
                実売価格・セール値引き・使用環境（室温・湿度・印刷パターン・電池劣化等）により実際の支出は変動するため、各販売ページの最新価格とあわせてご判断ください。
              </li>
            </ul>
          </div>

          {/* 3. 評価の中立性ポリシー */}
          <div className="rounded-xl border border-accent-border/40 bg-accent-soft/40 p-3">
            <p className="flex items-center gap-1.5 font-bold text-ink-primary">
              <Scale className="h-3.5 w-3.5 shrink-0 text-accent-text" />
              3. 評価の中立性ポリシー（PR・アフィリエイトの扱い）
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-ink-secondary">
              <li>
                当サイトはステルスマーケティングや案件レビューを根拠にせず、メーカー公開スペックと透明な計算式のみから実質総額を算出しています。
              </li>
              <li>
                {AMAZON_ASSOCIATE_DISCLOSURE}
                「Amazonで確認」「楽天で確認」「Yahoo!で確認」リンクにはアフィリエイトプログラム（PR）が含まれています。
              </li>
              <li>
                <span className="font-semibold text-ink-primary">
                  適格販売により収入を得ていますが、広告・報酬の有無や料率は計算ロジック・比較結果・ランキング順位に一切影響しません。
                </span>
              </li>
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
