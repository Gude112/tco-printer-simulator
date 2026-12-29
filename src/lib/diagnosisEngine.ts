import type { AffiliateConfig } from "@/config/affiliate";
import earbudsCatalogJson from "@/data/earbuds.json";
import humidifierCatalogJson from "@/data/humidifiers.json";
import legacyModelsJson from "@/data/legacyModels.json";
import microwaveCatalogJson from "@/data/microwaves.json";
import printerCatalogJson from "@/data/printers.json";
import vacuumCatalogJson from "@/data/vacuums.json";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  COMPARE_CATEGORY_LABELS,
  COMPARE_CATEGORY_PATHS,
  getCategoryLastUpdated,
  getComparePagesByCategory,
} from "@/lib/compare";
import { calculateEarbudsTco } from "@/lib/earbudsTco";
import { calculateHumidifierTco, DAYS_PER_MONTH } from "@/lib/humidifierTco";
import { calculateMicrowaveTco } from "@/lib/microwaveTco";
import { calculateProductTco, formatYen } from "@/lib/tco";
import { calculateVacuumTco, WEEKS_PER_YEAR } from "@/lib/vacuumTco";
import type { CompareCategorySlug } from "@/types/compare";
import type {
  DiagnosisBaselineSource,
  DiagnosisCandidateSummary,
  DiagnosisInput,
  DiagnosisResult,
  DiagnosisTypeId,
  DiagnosisTypeOption,
  DiagnosisUsageLevel,
  DiagnosisVerdict,
  DiagnosisYearlyPoint,
  LegacyModelCatalog,
  LegacyModelEntry,
} from "@/types/diagnosis";
import type { EarbudsCatalog } from "@/types/earbuds";
import type { HumidifierCatalog } from "@/types/humidifier";
import type { MicrowaveCatalog } from "@/types/microwave";
import type { PrinterCatalog } from "@/types/product";
import type { VacuumCatalog } from "@/types/vacuum";

const printerCatalog = printerCatalogJson as PrinterCatalog;
const humidifierCatalog = humidifierCatalogJson as HumidifierCatalog;
const microwaveCatalog = microwaveCatalogJson as MicrowaveCatalog;
const earbudsCatalog = earbudsCatalogJson as EarbudsCatalog;
const vacuumCatalog = vacuumCatalogJson as VacuumCatalog;
const legacyCatalog = legacyModelsJson as LegacyModelCatalog;

export const DIAGNOSIS_USAGE_LABELS: Record<DiagnosisUsageLevel, string> = {
  light: "ライト（少なめ）",
  standard: "標準（一般的）",
  heavy: "ヘビー（多め）",
};

export const DIAGNOSIS_VERDICT_LABELS: Record<
  DiagnosisVerdict,
  "買い替え推奨" | "条件付き検討" | "延命推奨"
> = {
  replace: "買い替え推奨",
  consider: "条件付き検討",
  keep: "延命推奨",
};

export const DIAGNOSIS_BASELINE_BADGE_LABELS: Record<
  DiagnosisBaselineSource,
  "方式の代表値で試算" | "選択モデル基準で試算" | "入力値で補正済み"
> = {
  preset_type: "方式の代表値で試算",
  legacy_model: "選択モデル基準で試算",
  manual_override: "入力値で補正済み",
};

export const DIAGNOSIS_TYPE_OPTIONS: Record<
  CompareCategorySlug,
  DiagnosisTypeOption[]
> = {
  humidifiers: [
    { id: "unknown", label: "わからない（代表値）" },
    { id: "steam", label: "スチーム式" },
    { id: "hybrid", label: "ハイブリッド式" },
    { id: "evaporative", label: "気化式" },
    { id: "ultrasonic", label: "超音波式" },
  ],
  printers: [
    { id: "unknown", label: "わからない（代表値）" },
    { id: "cartridge", label: "カートリッジ式" },
    { id: "tank", label: "大容量タンク式" },
  ],
  microwaves: [
    { id: "unknown", label: "わからない（代表値）" },
    { id: "single", label: "単機能" },
    { id: "oven", label: "オーブンレンジ" },
    { id: "steam_oven", label: "スチームオーブン" },
  ],
  earbuds: [
    { id: "unknown", label: "わからない（代表値）" },
    { id: "under5k", label: "廉価（〜5千円）" },
    { id: "mid", label: "中価格（〜2万円）" },
    { id: "high", label: "高価格（2万円〜）" },
  ],
  vacuums: [
    { id: "unknown", label: "わからない（代表値）" },
    { id: "cordless_cyclone", label: "コードレス（サイクロン）" },
    { id: "cordless_paper_pack", label: "コードレス（紙パック）" },
    { id: "corded_canister", label: "有線キャニスター" },
  ],
};

/**
 * 有線キャニスター掃除機の代表基準値（vacuums.json に有線モデルがないため定数で根拠を明示）。
 * - 消費電力: 一般的な家庭用有線紙パック式の定格消費電力目安 1,000W
 * - 年間消耗品費: 既存 paper_pack モデルの紙パック年額目安（¥1,200/年）を流用
 */
export const CORDED_CANISTER_BASELINE = {
  powerWatts: 1000,
  annualConsumableCost: 1200,
} as const;

/** 判定閾値（単体テスト・UI説明の両方で参照） */
export const DIAGNOSIS_THRESHOLDS = {
  replaceMaxMonths: 36,
  replaceMinFiveYearSavings: 5000,
  considerMaxMonths: 60,
} as const;

export function getLegacyModels(): LegacyModelEntry[] {
  return legacyCatalog.models;
}

export function getLegacyModelsByCategory(
  category: CompareCategorySlug
): LegacyModelEntry[] {
  return legacyCatalog.models.filter((m) => m.category === category);
}

export function getLegacyModelById(
  id: string | null | undefined
): LegacyModelEntry | null {
  if (!id) return null;
  return legacyCatalog.models.find((m) => m.id === id) ?? null;
}

export function getDefaultDiagnosisInput(
  category: CompareCategorySlug
): DiagnosisInput {
  return {
    category,
    currentAgeYears: category === "microwaves" ? 7 : 3,
    usageLevel: "standard",
    currentTypeId: "unknown",
    legacyModelId: null,
    electricityRate: 31,
    overridePowerWatts: null,
    overrideCurrentAnnualCost: null,
    overrideReplacementPrice: null,
  };
}

export function formatPaybackYearMonth(
  monthsFromNow: number,
  baseDate: Date = new Date()
): string {
  const safeMonths = Math.max(1, Math.ceil(monthsFromNow));
  const target = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth() + safeMonths,
    1
  );
  return `${target.getFullYear()}年${target.getMonth() + 1}月`;
}

export function resolveDiagnosisVerdict(
  annualSavings: number,
  paybackMonths: number | null,
  fiveYearNetSavings: number
): DiagnosisVerdict {
  if (annualSavings <= 0 || paybackMonths === null) {
    return "keep";
  }
  if (
    paybackMonths <= DIAGNOSIS_THRESHOLDS.replaceMaxMonths &&
    fiveYearNetSavings >= DIAGNOSIS_THRESHOLDS.replaceMinFiveYearSavings
  ) {
    return "replace";
  }
  if (
    paybackMonths <= DIAGNOSIS_THRESHOLDS.considerMaxMonths &&
    fiveYearNetSavings > 0
  ) {
    return "consider";
  }
  return "keep";
}

function getEffectiveTypeId(
  category: CompareCategorySlug,
  requested: DiagnosisTypeId,
  selectedLegacy: LegacyModelEntry | null
): DiagnosisTypeId {
  if (selectedLegacy && selectedLegacy.category === category) {
    return selectedLegacy.typeId;
  }
  if (requested !== "unknown") {
    return requested;
  }
  // 「わからない」選択時の現実的な代表タイプ（従来のデフォルトと整合）
  switch (category) {
    case "printers":
      return "cartridge";
    case "humidifiers":
      return "steam";
    case "microwaves":
      return "steam_oven";
    case "earbuds":
      return "high";
    case "vacuums":
      return "cordless_paper_pack";
  }
}

interface BaselineComputation {
  conditionSummary: string;
  currentAnnualCost: number;
  currentAnnualConsumableCost: number;
  currentAnnualElectricityCost: number;
  /** W数上書き時に使用する年間稼働時間（時間/年） */
  annualOperatingHours: number;
  currentModelNote: string;
  candidate: DiagnosisCandidateSummary;
  honestCaveats: string[];
  usedLegacyModel: boolean;
}

function buildBaseline(
  input: DiagnosisInput,
  affiliateConfig: AffiliateConfig,
  selectedLegacy: LegacyModelEntry | null
): BaselineComputation {
  const safeRate = Math.max(
    0,
    Number.isFinite(input.electricityRate) ? input.electricityRate : 31
  );
  const usage = input.usageLevel;
  const effectiveType = getEffectiveTypeId(
    input.category,
    input.currentTypeId,
    selectedLegacy
  );

  // 将来拡張ポイント：ここで AI/ラベル写真から補完された baseline を受け取れるようにする
  // e.g. if (input.aiInferredBaseline) { ... }

  if (input.category === "printers") {
    const monthlyMono = usage === "light" ? 10 : usage === "heavy" ? 250 : 120;
    const monthlyColor = usage === "light" ? 5 : usage === "heavy" ? 80 : 30;
    const params = {
      years: 1,
      monthlyMonoPages: monthlyMono,
      monthlyColorPages: monthlyColor,
      electricityRate: safeRate,
    };

    const currentProduct =
      (selectedLegacy?.catalogProductId
        ? printerCatalog.products.find(
            (p) => p.id === selectedLegacy.catalogProductId
          )
        : undefined) ??
      (effectiveType === "tank"
        ? printerCatalog.products.find((p) => p.id === "canon-g3390")
        : printerCatalog.products.find((p) => p.id === "canon-pixus-ts3730")) ??
      printerCatalog.products[0];

    const targetModel =
      printerCatalog.products.find((p) => p.id === "canon-g3390") ??
      printerCatalog.products[0];

    const cur = calculateProductTco(currentProduct, params);
    const tgt = calculateProductTco(targetModel, params);
    const links = buildProductAffiliateLinks(targetModel, affiliateConfig);
    const isUnknown = !selectedLegacy && input.currentTypeId === "unknown";

    return {
      conditionSummary: `月${monthlyMono + monthlyColor}枚（モノクロ${monthlyMono}・カラー${monthlyColor}）/ 電気代${safeRate}円/kWh`,
      currentAnnualCost: cur.totalInkCost + cur.totalElectricityCost,
      currentAnnualConsumableCost: cur.totalInkCost,
      currentAnnualElectricityCost: cur.totalElectricityCost,
      annualOperatingHours: cur.annualActiveHours,
      currentModelNote: selectedLegacy
        ? `選択モデル：${selectedLegacy.maker} ${selectedLegacy.modelName}（カラー約${currentProduct.colorCostPerPage}円/枚）`
        : `${effectiveType === "tank" ? "大容量タンク式" : "標準カートリッジ式"}${isUnknown ? "（代表値）" : ""}：${currentProduct.name} 基準（カラー約${currentProduct.colorCostPerPage}円/枚）`,
      candidate: {
        id: targetModel.id,
        brand: targetModel.brand,
        name: targetModel.name,
        upfrontCost: tgt.upfrontCost,
        annualRunningCost: tgt.totalInkCost,
        annualElectricityCost: tgt.totalElectricityCost,
        annualTotalRunningCost: tgt.totalInkCost + tgt.totalElectricityCost,
        specNote: `大容量タンク式（モノクロ${targetModel.monoCostPerPage}円・カラー${targetModel.colorCostPerPage}円/枚）`,
        amazonUrl: links.amazon,
        rakutenUrl: links.rakuten,
        yahooUrl: links.yahoo,
      },
      honestCaveats: [
        "年賀状や手続き書類など月10〜20枚以下の印刷量では、タンク式の本体代を回収できず標準機の方が安く収まります。",
        "既に大容量タンク式をお使いの場合や正常に動作している場合は、故障・寿命まで延命する判断が合理的です。",
      ],
      usedLegacyModel: Boolean(selectedLegacy),
    };
  }

  if (input.category === "humidifiers") {
    const dailyHours = usage === "light" ? 6 : usage === "heavy" ? 16 : 8;
    const monthsPerYear = usage === "light" ? 4 : usage === "heavy" ? 6 : 5;
    const annualHours = dailyHours * monthsPerYear * DAYS_PER_MONTH;
    const params = {
      years: 1,
      dailyHours,
      monthsPerYear,
      runMode: "standard" as const,
      electricityRate: safeRate,
    };

    const defaultByType: Record<string, string> = {
      steam: "zojirushi-ee-df50",
      hybrid: "dainichi-hd-rxt525",
      evaporative: "panasonic-fe-kxy05",
      ultrasonic: "iris-ahm-uu28b",
    };
    const currentProduct =
      (selectedLegacy?.catalogProductId
        ? humidifierCatalog.products.find(
            (p) => p.id === selectedLegacy.catalogProductId
          )
        : undefined) ??
      humidifierCatalog.products.find(
        (p) => p.id === (defaultByType[effectiveType] ?? "zojirushi-ee-df50")
      ) ??
      humidifierCatalog.products[0];

    const targetModel =
      humidifierCatalog.products.find((p) => p.id === "panasonic-fe-kxy05") ??
      humidifierCatalog.products[0];

    const cur = calculateHumidifierTco(currentProduct, params);
    const tgt = calculateHumidifierTco(targetModel, params);
    const links = buildProductAffiliateLinks(targetModel, affiliateConfig);
    const isUnknown = !selectedLegacy && input.currentTypeId === "unknown";
    const typeLabelMap: Record<string, string> = {
      steam: "スチーム式",
      hybrid: "ハイブリッド式",
      evaporative: "気化式",
      ultrasonic: "超音波式",
    };

    return {
      conditionSummary: `1日${dailyHours}時間×年${monthsPerYear}ヶ月（標準運転）/ 電気代${safeRate}円/kWh`,
      currentAnnualCost: cur.totalConsumableCost + cur.totalElectricityCost,
      currentAnnualConsumableCost: cur.totalConsumableCost,
      currentAnnualElectricityCost: cur.totalElectricityCost,
      annualOperatingHours: annualHours,
      currentModelNote: selectedLegacy
        ? `選択モデル：${selectedLegacy.maker} ${selectedLegacy.modelName}（${currentProduct.standardPowerWatts}W・消耗品年${formatYen(currentProduct.annualConsumableCost)}）`
        : `${typeLabelMap[effectiveType] ?? "スチーム式"}${isUnknown ? "（代表値）" : ""}：${currentProduct.name} 基準（${currentProduct.standardPowerWatts}W・消耗品年${formatYen(currentProduct.annualConsumableCost)}）`,
      candidate: {
        id: targetModel.id,
        brand: targetModel.brand,
        name: targetModel.name,
        upfrontCost: tgt.upfrontCost,
        annualRunningCost: tgt.totalConsumableCost,
        annualElectricityCost: tgt.totalElectricityCost,
        annualTotalRunningCost:
          tgt.totalConsumableCost + tgt.totalElectricityCost,
        specNote: `ヒーターレス気化式（${targetModel.standardPowerWatts}W・洋室${targetModel.prefabAreaTatami}畳）`,
        amazonUrl: links.amazon,
        rakutenUrl: links.rakuten,
        yahooUrl: links.yahoo,
      },
      honestCaveats: [
        "超音波式・気化式をお使いの場合、すでに電気代が低いため省エネ目的での買い替えメリットは小さくなります。",
        "気化式は電気代を大幅に削減できる一方、スチーム式に比べて定期的なフィルター洗浄の手間が増えます。",
      ],
      usedLegacyModel: Boolean(selectedLegacy),
    };
  }

  if (input.category === "microwaves") {
    const usageFactor = usage === "light" ? 0.7 : usage === "heavy" ? 1.5 : 1.0;
    const params = { years: 1, usageFactor, electricityRate: safeRate };

    const defaultByType: Record<string, string> = {
      single: "sharp-re-td186",
      oven: "hitachi-mro-f6c",
      steam_oven: "toshiba-er-d3000c",
    };
    const currentProduct =
      (selectedLegacy?.catalogProductId
        ? microwaveCatalog.products.find(
            (p) => p.id === selectedLegacy.catalogProductId
          )
        : undefined) ??
      microwaveCatalog.products.find(
        (p) => p.id === (defaultByType[effectiveType] ?? "toshiba-er-d3000c")
      ) ??
      microwaveCatalog.products[0];

    const targetModel =
      microwaveCatalog.products.find((p) => p.id === "sharp-re-td186") ??
      microwaveCatalog.products[0];

    const cur = calculateMicrowaveTco(currentProduct, params);
    const tgt = calculateMicrowaveTco(targetModel, params);
    const links = buildProductAffiliateLinks(targetModel, affiliateConfig);
    const isUnknown = !selectedLegacy && input.currentTypeId === "unknown";
    const typeLabelMap: Record<string, string> = {
      single: "単機能レンジ",
      oven: "オーブンレンジ",
      steam_oven: "スチームオーブン",
    };

    return {
      conditionSummary: `使用頻度係数${usageFactor.toFixed(1)}倍 / 電気代${safeRate}円/kWh`,
      currentAnnualCost: cur.totalElectricityCost,
      currentAnnualConsumableCost: 0,
      currentAnnualElectricityCost: cur.totalElectricityCost,
      // 電子レンジの定格W数を入力した場合の年間稼働目安（1日15分×365日×係数）
      annualOperatingHours: 0.25 * 365 * usageFactor,
      currentModelNote: selectedLegacy
        ? `選択モデル：${selectedLegacy.maker} ${selectedLegacy.modelName}（省エネ基準${currentProduct.annualKwh}kWh/年）`
        : `${typeLabelMap[effectiveType] ?? "スチームオーブン"}${isUnknown ? "（代表値）" : ""}：${currentProduct.name} 基準（${currentProduct.annualKwh}kWh/年）`,
      candidate: {
        id: targetModel.id,
        brand: targetModel.brand,
        name: targetModel.name,
        upfrontCost: tgt.upfrontCost,
        annualRunningCost: 0,
        annualElectricityCost: tgt.totalElectricityCost,
        annualTotalRunningCost: tgt.totalElectricityCost,
        specNote: `単機能レンジ（${targetModel.capacityL}L・${targetModel.annualKwh}kWh/年）`,
        amazonUrl: links.amazon,
        rakutenUrl: links.rakuten,
        yahooUrl: links.yahoo,
      },
      honestCaveats: [
        "電子レンジは機種間の年間電気代差が数百円程度のため、電気代だけで本体代を回収することは基本的にありません。",
        "故障・温めムラ悪化・異音などを起こしている場合の『買い替え先比較』としてご活用ください。",
      ],
      usedLegacyModel: Boolean(selectedLegacy),
    };
  }

  if (input.category === "earbuds") {
    const dailyHours = usage === "light" ? 1.5 : usage === "heavy" ? 6 : 3;
    const cycleLife = 500;
    const params = { years: 5, dailyHours, cycleLife };

    const defaultByType: Record<string, string> = {
      under5k: "anker-soundcore-p30i",
      mid: "sony-wf-c710n",
      high: "apple-airpods-pro-3",
    };
    const currentProduct =
      (selectedLegacy?.catalogProductId
        ? earbudsCatalog.products.find(
            (p) => p.id === selectedLegacy.catalogProductId
          )
        : undefined) ??
      earbudsCatalog.products.find(
        (p) => p.id === (defaultByType[effectiveType] ?? "apple-airpods-pro-3")
      ) ??
      earbudsCatalog.products[0];

    const targetModel =
      earbudsCatalog.products.find((p) => p.id === "anker-soundcore-p42i") ??
      earbudsCatalog.products[0];

    const cur = calculateEarbudsTco(currentProduct, params);
    const tgt = calculateEarbudsTco(targetModel, params);
    const links = buildProductAffiliateLinks(targetModel, affiliateConfig);
    const isUnknown = !selectedLegacy && input.currentTypeId === "unknown";
    const typeLabelMap: Record<string, string> = {
      under5k: "廉価（〜5千円）",
      mid: "中価格（〜2万円）",
      high: "高価格（2万円〜）",
    };

    return {
      conditionSummary: `1日${dailyHours.toFixed(1)}時間 / 電池寿命${cycleLife}サイクル換算（電気代除外）`,
      currentAnnualCost: Math.round(cur.totalCost / 5),
      currentAnnualConsumableCost: Math.round(cur.totalCost / 5),
      currentAnnualElectricityCost: 0,
      annualOperatingHours: dailyHours * 365,
      currentModelNote: selectedLegacy
        ? `選択モデル：${selectedLegacy.maker} ${selectedLegacy.modelName}（単体${currentProduct.singleBatteryHours}h・5年で${cur.unitsNeeded}台想定）`
        : `${typeLabelMap[effectiveType] ?? "高価格（2万円〜）"}${isUnknown ? "（代表値）" : ""}：${currentProduct.name} 基準（5年で${cur.unitsNeeded}台想定）`,
      candidate: {
        id: targetModel.id,
        brand: targetModel.brand,
        name: targetModel.name,
        upfrontCost: tgt.upfrontCost,
        annualRunningCost: Math.round(tgt.totalReplacementCost / 5),
        annualElectricityCost: 0,
        annualTotalRunningCost: Math.round(tgt.totalReplacementCost / 5),
        specNote: `1万円未満・単体${targetModel.singleBatteryHours}h再生（5年で${tgt.unitsNeeded}台想定）`,
        amazonUrl: links.amazon,
        rakutenUrl: links.rakuten,
        yahooUrl: links.yahoo,
      },
      honestCaveats: [
        "廉価モデルや電池持ちに満足している中価格モデルなら、急いで買い替える必要はありません。",
        "充電回数が減ると寿命年数が延びるため、年換算コストの差は縮まります。",
      ],
      usedLegacyModel: Boolean(selectedLegacy),
    };
  }

  // vacuums
  const minutesPerDay = usage === "light" ? 10 : usage === "heavy" ? 25 : 15;
  const daysPerWeek = usage === "light" ? 3 : usage === "heavy" ? 7 : 4;
  const annualHours = (minutesPerDay * daysPerWeek * WEEKS_PER_YEAR) / 60;
  const params = {
    years: 1,
    minutesPerDay,
    daysPerWeek,
    electricityRate: safeRate,
  };

  const targetModel =
    vacuumCatalog.products.find((p) => p.id === "iris-scd-220") ??
    vacuumCatalog.products[0];
  const tgt = calculateVacuumTco(targetModel, params);
  const links = buildProductAffiliateLinks(targetModel, affiliateConfig);
  const isUnknown = !selectedLegacy && input.currentTypeId === "unknown";

  if (!selectedLegacy && effectiveType === "corded_canister") {
    const elec = Math.round(
      (CORDED_CANISTER_BASELINE.powerWatts * annualHours * safeRate) / 1000
    );
    const cons = CORDED_CANISTER_BASELINE.annualConsumableCost;
    return {
      conditionSummary: `1回${minutesPerDay}分×週${daysPerWeek}回 / 電気代${safeRate}円/kWh`,
      currentAnnualCost: cons + elec,
      currentAnnualConsumableCost: cons,
      currentAnnualElectricityCost: elec,
      annualOperatingHours: annualHours,
      currentModelNote: `有線キャニスター代表値（定格${CORDED_CANISTER_BASELINE.powerWatts}W・紙パック年${formatYen(cons)}目安）`,
      candidate: {
        id: targetModel.id,
        brand: targetModel.brand,
        name: targetModel.name,
        upfrontCost: tgt.upfrontCost,
        annualRunningCost: tgt.totalConsumableCost,
        annualElectricityCost: tgt.totalElectricityCost,
        annualTotalRunningCost:
          tgt.totalConsumableCost + tgt.totalElectricityCost,
        specNote: `1万円未満サイクロン式（消耗品¥0・重量${targetModel.stickWeightKg}kg）`,
        amazonUrl: links.amazon,
        rakutenUrl: links.rakuten,
        yahooUrl: links.yahoo,
      },
      honestCaveats: [
        "有線キャニスターは吸引力と寿命が長いため、紙パック代と電気代だけでコードレスへの買い替え費を回収するのは簡単ではありません。",
        "取り回しの軽さや充電式の手軽さに価値を感じるかを含めてご判断ください。",
      ],
      usedLegacyModel: false,
    };
  }

  const defaultByType: Record<string, string> = {
    cordless_cyclone: "panasonic-mc-sb34j",
    cordless_paper_pack: "panasonic-mc-nx600km",
  };
  const currentProduct =
    (selectedLegacy?.catalogProductId
      ? vacuumCatalog.products.find(
          (p) => p.id === selectedLegacy.catalogProductId
        )
      : undefined) ??
    vacuumCatalog.products.find(
      (p) => p.id === (defaultByType[effectiveType] ?? "panasonic-mc-nx600km")
    ) ??
    vacuumCatalog.products[0];

  const cur = calculateVacuumTco(currentProduct, params);
  return {
    conditionSummary: `1回${minutesPerDay}分×週${daysPerWeek}回 / 電気代${safeRate}円/kWh`,
    currentAnnualCost: cur.totalConsumableCost + cur.totalElectricityCost,
    currentAnnualConsumableCost: cur.totalConsumableCost,
    currentAnnualElectricityCost: cur.totalElectricityCost,
    annualOperatingHours: annualHours,
    currentModelNote: selectedLegacy
      ? `選択モデル：${selectedLegacy.maker} ${selectedLegacy.modelName}（消耗品年${formatYen(currentProduct.annualConsumableCost)}）`
      : `${effectiveType === "cordless_cyclone" ? "コードレス（サイクロン）" : "コードレス（紙パック）"}${isUnknown ? "（代表値）" : ""}：${currentProduct.name} 基準（消耗品年${formatYen(currentProduct.annualConsumableCost)}）`,
    candidate: {
      id: targetModel.id,
      brand: targetModel.brand,
      name: targetModel.name,
      upfrontCost: tgt.upfrontCost,
      annualRunningCost: tgt.totalConsumableCost,
      annualElectricityCost: tgt.totalElectricityCost,
      annualTotalRunningCost:
        tgt.totalConsumableCost + tgt.totalElectricityCost,
      specNote: `1万円未満サイクロン式（消耗品¥0・重量${targetModel.stickWeightKg}kg）`,
      amazonUrl: links.amazon,
      rakutenUrl: links.rakuten,
      yahooUrl: links.yahoo,
    },
    honestCaveats: [
      "コードレス掃除機は消耗品・電気代が小さいため、正常に吸えているなら買い替えで元を取るには時間がかかります。",
      "紙パック式・自動ゴミ収集ドックの快適さや、吸引力の落ちたバッテリー交換費と比較してご判断ください。",
    ],
    usedLegacyModel: Boolean(selectedLegacy),
  };
}

export function runHiddenCostDiagnosis(
  input: DiagnosisInput,
  affiliateConfig: AffiliateConfig,
  baseDate: Date = new Date()
): DiagnosisResult {
  const safeAge = Math.max(
    0,
    Math.min(
      20,
      Number.isFinite(input.currentAgeYears) ? input.currentAgeYears : 0
    )
  );
  const safeRate = Math.max(
    0,
    Number.isFinite(input.electricityRate) ? input.electricityRate : 31
  );

  const selectedLegacyRaw = getLegacyModelById(input.legacyModelId);
  const selectedLegacy =
    selectedLegacyRaw && selectedLegacyRaw.category === input.category
      ? selectedLegacyRaw
      : null;

  const baseline = buildBaseline(input, affiliateConfig, selectedLegacy);

  // 優先順位: 手動上書き（年間維持費 / ラベルW数） > 選択モデル > 方式代表値
  const hasManualAnnualCost =
    input.overrideCurrentAnnualCost !== undefined &&
    input.overrideCurrentAnnualCost !== null &&
    Number.isFinite(input.overrideCurrentAnnualCost) &&
    input.overrideCurrentAnnualCost >= 0;

  const hasManualPowerWatts =
    input.overridePowerWatts !== undefined &&
    input.overridePowerWatts !== null &&
    Number.isFinite(input.overridePowerWatts) &&
    input.overridePowerWatts >= 0;

  const hasManualReplacementPrice =
    input.overrideReplacementPrice !== undefined &&
    input.overrideReplacementPrice !== null &&
    Number.isFinite(input.overrideReplacementPrice) &&
    input.overrideReplacementPrice >= 0;

  let currentAnnualCost = Math.round(baseline.currentAnnualCost);
  let currentModelNote = baseline.currentModelNote;

  if (hasManualAnnualCost) {
    currentAnnualCost = Math.round(input.overrideCurrentAnnualCost!);
    currentModelNote = `手動入力の年間維持費（${formatYen(currentAnnualCost)}/年）で補正`;
  } else if (hasManualPowerWatts) {
    const manualElec = Math.round(
      (input.overridePowerWatts! * baseline.annualOperatingHours * safeRate) /
        1000
    );
    currentAnnualCost = Math.round(
      baseline.currentAnnualConsumableCost + manualElec
    );
    currentModelNote = `${baseline.currentModelNote} ＋ ラベル消費電力 ${Math.round(input.overridePowerWatts!)}W で電気代を再計算（年${formatYen(manualElec)}）`;
  }

  const baselineSource: DiagnosisBaselineSource =
    hasManualAnnualCost || hasManualPowerWatts || hasManualReplacementPrice
      ? "manual_override"
      : baseline.usedLegacyModel
        ? "legacy_model"
        : "preset_type";

  const baselineBadgeLabel = DIAGNOSIS_BASELINE_BADGE_LABELS[baselineSource];

  const replacementUpfrontCost = hasManualReplacementPrice
    ? Math.round(input.overrideReplacementPrice!)
    : Math.round(baseline.candidate.upfrontCost);

  const candidateAnnualRunning = baseline.candidate.annualTotalRunningCost;
  const annualSavings = currentAnnualCost - candidateAnnualRunning;
  const monthlySavings = Math.round(annualSavings / 12);

  let paybackMonths: number | null = null;
  if (annualSavings > 0) {
    if (replacementUpfrontCost === 0) {
      paybackMonths = 1;
    } else {
      paybackMonths = Math.ceil((replacementUpfrontCost / annualSavings) * 12);
    }
  }

  const paybackYearMonth =
    paybackMonths !== null && paybackMonths <= 120
      ? formatPaybackYearMonth(paybackMonths, baseDate)
      : null;

  const currentMonthlyCost = Math.round(currentAnnualCost / 12);
  const current3yCost = currentAnnualCost * 3;
  const current5yCost = currentAnnualCost * 5;
  const replace5yCost = replacementUpfrontCost + candidateAnnualRunning * 5;
  const fiveYearNetSavings = current5yCost - replace5yCost;

  const verdict = resolveDiagnosisVerdict(
    annualSavings,
    paybackMonths,
    fiveYearNetSavings
  );
  const verdictLabel = DIAGNOSIS_VERDICT_LABELS[verdict];

  const categoryLabel = COMPARE_CATEGORY_LABELS[input.category];
  const primaryCtaHref = COMPARE_CATEGORY_PATHS[input.category];
  const relatedCompare = getComparePagesByCategory(input.category)[0] ?? null;

  const verdictSummary =
    verdict === "replace"
      ? `現在の使い方（${safeAge}年使用中）では、省コスト候補（${baseline.candidate.name}）へ切り替えると約${paybackMonths}ヶ月（${paybackYearMonth ?? "—"}ごろ）で初期費用を回収し、5年間で${formatYen(fiveYearNetSavings)}のプラスが見込めます。`
      : verdict === "consider"
        ? `年間で約${formatYen(annualSavings)}安くなりますが、初期費用の回収に約${paybackMonths}ヶ月（${paybackYearMonth ?? "—"}ごろ）かかる見込みです。今の本体が不調なタイミングやセール時の検討がおすすめです。`
        : annualSavings <= 0
          ? `現状維持の方が年間コストが同額以下のため、無理に買い替えても費用面では元が取れません。故障や使い勝手の不満が出るまで延命するのが合理的です。`
          : `回収までに約${paybackMonths}ヶ月かかり、5年以内には初期費用を回収できません。故障や寿命が来るまでは現状維持（延命）をおすすめします。`;

  const timeline: DiagnosisYearlyPoint[] = [0, 1, 2, 3, 4, 5].map((year) => ({
    year,
    keepTotal: currentAnnualCost * year,
    replaceTotal: replacementUpfrontCost + candidateAnnualRunning * year,
  }));

  const dailyUpfrontDuringPayback =
    paybackMonths !== null && paybackMonths > 0
      ? Math.max(1, Math.round(replacementUpfrontCost / (paybackMonths * 30)))
      : null;

  return {
    category: input.category,
    categoryLabel,
    verdict,
    verdictLabel,
    verdictSummary,
    conditionSummary: `${baseline.conditionSummary}（現在${safeAge}年使用）`,
    baselineSource,
    baselineBadgeLabel,
    currentAnnualCost,
    currentMonthlyCost,
    current3yCost,
    current5yCost,
    currentModelNote,
    candidate: {
      ...baseline.candidate,
      upfrontCost: replacementUpfrontCost,
    },
    replacementUpfrontCost,
    annualSavings,
    monthlySavings,
    paybackMonths,
    paybackYearMonth,
    fiveYearNetSavings,
    dailyUpfrontDuringPayback,
    monthlySavingsAfterPayback: Math.max(0, monthlySavings),
    timeline,
    honestCaveats: baseline.honestCaveats,
    primaryCtaLabel: `${categoryLabel}シミュレーターで全機種を比較する`,
    primaryCtaHref,
    secondaryCompareHref: relatedCompare
      ? `/compare/${relatedCompare.slug}`
      : null,
    secondaryCompareLabel: relatedCompare ? relatedCompare.title : null,
    lastUpdated: getCategoryLastUpdated(input.category),
  };
}
