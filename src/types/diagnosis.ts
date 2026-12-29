import type { CompareCategorySlug } from "@/types/compare";

export type DiagnosisVerdict = "replace" | "consider" | "keep";

export type DiagnosisUsageLevel = "light" | "standard" | "heavy";

export type DiagnosisBaselineSource =
  | "preset_type"
  | "legacy_model"
  | "manual_override";

export type DiagnosisTypeId =
  | "unknown"
  // printers
  | "cartridge"
  | "tank"
  // humidifiers
  | "steam"
  | "hybrid"
  | "evaporative"
  | "ultrasonic"
  // microwaves
  | "single"
  | "oven"
  | "steam_oven"
  // earbuds
  | "under5k"
  | "mid"
  | "high"
  // vacuums
  | "cordless_cyclone"
  | "cordless_paper_pack"
  | "corded_canister";

export interface DiagnosisTypeOption {
  id: DiagnosisTypeId;
  label: string;
}

export interface LegacyModelEntry {
  id: string;
  category: CompareCategorySlug;
  maker: string;
  modelName: string;
  seriesLabel: string;
  releaseYear: number | null;
  typeId: Exclude<DiagnosisTypeId, "unknown">;
  /** 既存 catalog JSON への参照ID（存在する場合は計算ロジックで直接参照） */
  catalogProductId?: string;
  /** 定格・標準運転の消費電力（W）。未確認の場合は null/undefined */
  powerWatts?: number | null;
  /** 年間消耗品費目安（円）。未確認の場合は null/undefined */
  annualConsumableCost?: number | null;
  sourceNote: string;
  verified: boolean;
}

export interface LegacyModelCatalog {
  lastUpdated: string;
  models: LegacyModelEntry[];
}

export interface DiagnosisInput {
  category: CompareCategorySlug;
  /** 現在の家電を使い始めてからの年数（0〜15） */
  currentAgeYears: number;
  /** 利用頻度レベル（ライト / 標準 / ヘビー） */
  usageLevel: DiagnosisUsageLevel;
  /** 現在のタイプ（方式）。初期値は "unknown"（わからない） */
  currentTypeId: DiagnosisTypeId;
  /** 任意選択：legacyModels.json の機種ID */
  legacyModelId?: string | null;
  /** 電気代単価（円/kWh） */
  electricityRate: number;
  /** 任意の上書き：本体裏ラベルに記載の消費電力（W） */
  overridePowerWatts?: number | null;
  /** 任意の上書き：現在の年間維持費合計（消耗品＋電気代・円） */
  overrideCurrentAnnualCost?: number | null;
  /** 任意の上書き：推奨候補の想定本体価格（円） */
  overrideReplacementPrice?: number | null;
}

export interface DiagnosisYearlyPoint {
  year: number;
  keepTotal: number;
  replaceTotal: number;
}

export interface DiagnosisCandidateSummary {
  id: string;
  brand: string;
  name: string;
  upfrontCost: number;
  annualRunningCost: number;
  annualElectricityCost: number;
  annualTotalRunningCost: number;
  specNote: string;
  amazonUrl: string;
  rakutenUrl: string;
  yahooUrl: string;
}

export interface DiagnosisResult {
  category: CompareCategorySlug;
  categoryLabel: string;
  verdict: DiagnosisVerdict;
  verdictLabel: "買い替え推奨" | "条件付き検討" | "延命推奨";
  verdictSummary: string;
  conditionSummary: string;
  /** 試算精度ソース（将来のAI/ラベル写真補完に対応しやすい拡張フィールド） */
  baselineSource: DiagnosisBaselineSource;
  /** UI表示用の試算精度バッジ */
  baselineBadgeLabel:
    | "方式の代表値で試算"
    | "選択モデル基準で試算"
    | "入力値で補正済み";
  /** 現状維持の年間コスト（維持費のみ・初期費用0） */
  currentAnnualCost: number;
  currentMonthlyCost: number;
  current3yCost: number;
  current5yCost: number;
  /** 現状モデルが何に費用を食っているかの説明 */
  currentModelNote: string;
  /** 推奨される省コスト代表候補 */
  candidate: DiagnosisCandidateSummary;
  /** 買い替え初期費用（上書き反映後） */
  replacementUpfrontCost: number;
  /** 年間ランニングコスト差（現状 − 推奨。正の値なら買い替え後が安い） */
  annualSavings: number;
  /** 月間ランニングコスト差 */
  monthlySavings: number;
  /** 損益分岐までの月数（回収不可・差<=0の場合はnull） */
  paybackMonths: number | null;
  /** 回収予定年月（例: "2028年6月"、回収不可の場合はnull） */
  paybackYearMonth: string | null;
  /** 5年累計での買い替えメリット（現状5年 − (初期費+推奨5年)） */
  fiveYearNetSavings: number;
  /** 回収期間までの1日あたり初期費用換算（回収可の場合） */
  dailyUpfrontDuringPayback: number | null;
  /** 回収後に毎月浮く金額 */
  monthlySavingsAfterPayback: number;
  /** 0〜5年の累積コスト推移 */
  timeline: DiagnosisYearlyPoint[];
  /** 誠実な注意点（買い替えを急がなくていいケース・逆転条件） */
  honestCaveats: string[];
  /** 主CTA（該当カテゴリ／比較ページ） */
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCompareHref: string | null;
  secondaryCompareLabel: string | null;
  lastUpdated: string;
}
