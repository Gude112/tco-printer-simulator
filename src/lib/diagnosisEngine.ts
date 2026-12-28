import type { AffiliateConfig } from "@/config/affiliate";
import earbudsCatalogJson from "@/data/earbuds.json";
import humidifierCatalogJson from "@/data/humidifiers.json";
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
import { calculateHumidifierTco } from "@/lib/humidifierTco";
import { calculateMicrowaveTco } from "@/lib/microwaveTco";
import { calculateProductTco, formatYen } from "@/lib/tco";
import { calculateVacuumTco } from "@/lib/vacuumTco";
import type { CompareCategorySlug } from "@/types/compare";
import type {
  DiagnosisCandidateSummary,
  DiagnosisInput,
  DiagnosisResult,
  DiagnosisUsageLevel,
  DiagnosisVerdict,
  DiagnosisYearlyPoint,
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

/** 判定閾値（単体テスト・UI説明の両方で参照） */
export const DIAGNOSIS_THRESHOLDS = {
  replaceMaxMonths: 36,
  replaceMinFiveYearSavings: 5000,
  considerMaxMonths: 60,
} as const;

export function getDefaultDiagnosisInput(
  category: CompareCategorySlug
): DiagnosisInput {
  return {
    category,
    currentAgeYears: category === "microwaves" ? 7 : 3,
    usageLevel: "standard",
    electricityRate: 31,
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

interface BaselineComputation {
  conditionSummary: string;
  currentAnnualCost: number;
  currentModelNote: string;
  candidate: DiagnosisCandidateSummary;
  honestCaveats: string[];
}

function buildBaseline(
  input: DiagnosisInput,
  affiliateConfig: AffiliateConfig
): BaselineComputation {
  const safeRate = Math.max(0, Number.isFinite(input.electricityRate) ? input.electricityRate : 31);
  const usage = input.usageLevel;

  if (input.category === "printers") {
    const monthlyMono = usage === "light" ? 10 : usage === "heavy" ? 250 : 120;
    const monthlyColor = usage === "light" ? 5 : usage === "heavy" ? 80 : 30;
    const params = {
      years: 1,
      monthlyMonoPages: monthlyMono,
      monthlyColorPages: monthlyColor,
      electricityRate: safeRate,
    };

    const currentModel =
      printerCatalog.products.find((p) => p.id === "canon-pixus-ts3730") ??
      printerCatalog.products[0];
    const targetModel =
      printerCatalog.products.find((p) => p.id === "canon-g3390") ??
      printerCatalog.products[0];

    const cur = calculateProductTco(currentModel, params);
    const tgt = calculateProductTco(targetModel, params);
    const links = buildProductAffiliateLinks(targetModel, affiliateConfig);

    return {
      conditionSummary: `月${monthlyMono + monthlyColor}枚（モノクロ${monthlyMono}・カラー${monthlyColor}）/ 電気代${safeRate}円/kWh`,
      currentAnnualCost: cur.totalInkCost + cur.totalElectricityCost,
      currentModelNote: `標準カートリッジ機相当（${currentModel.name} 基準：カラー約${currentModel.colorCostPerPage}円/枚）`,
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
        "現在のプリンターが正常に動き印刷枚数が減る予定なら、故障・インク切れまで延命する判断も合理的です。",
      ],
    };
  }

  if (input.category === "humidifiers") {
    const dailyHours = usage === "light" ? 6 : usage === "heavy" ? 16 : 8;
    const monthsPerYear = usage === "light" ? 4 : usage === "heavy" ? 6 : 5;
    const params = {
      years: 1,
      dailyHours,
      monthsPerYear,
      runMode: "standard" as const,
      electricityRate: safeRate,
    };

    const currentModel =
      humidifierCatalog.products.find((p) => p.id === "zojirushi-ee-df50") ??
      humidifierCatalog.products[0];
    const targetModel =
      humidifierCatalog.products.find((p) => p.id === "panasonic-fe-kxy05") ??
      humidifierCatalog.products[0];

    const cur = calculateHumidifierTco(currentModel, params);
    const tgt = calculateHumidifierTco(targetModel, params);
    const links = buildProductAffiliateLinks(targetModel, affiliateConfig);

    return {
      conditionSummary: `1日${dailyHours}時間×年${monthsPerYear}ヶ月（標準運転）/ 電気代${safeRate}円/kWh`,
      currentAnnualCost: cur.totalConsumableCost + cur.totalElectricityCost,
      currentModelNote: `スチーム式相当（${currentModel.name} 基準：消費電力${currentModel.standardPowerWatts}W）`,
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
        "気化式は電気代を大幅に削減できる一方、スチーム式に比べて定期的なフィルター洗浄の手間が増えます。",
        "1日6時間未満の短時間利用や、部屋が乾燥しにくい地域では回収期間が延びます。",
      ],
    };
  }

  if (input.category === "microwaves") {
    const usageFactor = usage === "light" ? 0.7 : usage === "heavy" ? 1.5 : 1.0;
    const params = {
      years: 1,
      usageFactor,
      electricityRate: safeRate,
    };

    const currentModel =
      microwaveCatalog.products.find((p) => p.id === "toshiba-er-d3000c") ??
      microwaveCatalog.products[0];
    const targetModel =
      microwaveCatalog.products.find((p) => p.id === "sharp-re-td186") ??
      microwaveCatalog.products[0];

    const cur = calculateMicrowaveTco(currentModel, params);
    const tgt = calculateMicrowaveTco(targetModel, params);
    const links = buildProductAffiliateLinks(targetModel, affiliateConfig);

    return {
      conditionSummary: `使用頻度係数${usageFactor.toFixed(1)}倍 / 電気代${safeRate}円/kWh`,
      currentAnnualCost: cur.totalElectricityCost,
      currentModelNote: `多機能スチームオーブン基準（${currentModel.name}：${currentModel.annualKwh}kWh/年）`,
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
        "今使っているレンジが故障・温めムラ悪化・異音などを起こしている場合の『買い替え先比較』としてご活用ください。",
      ],
    };
  }

  if (input.category === "earbuds") {
    const dailyHours = usage === "light" ? 1.5 : usage === "heavy" ? 6 : 3;
    const cycleLife = 500;
    const params = {
      years: 5,
      dailyHours,
      cycleLife,
    };

    const currentModel =
      earbudsCatalog.products.find((p) => p.id === "apple-airpods-pro-3") ??
      earbudsCatalog.products[0];
    const targetModel =
      earbudsCatalog.products.find((p) => p.id === "anker-soundcore-p42i") ??
      earbudsCatalog.products[0];

    const cur = calculateEarbudsTco(currentModel, params);
    const tgt = calculateEarbudsTco(targetModel, params);
    const links = buildProductAffiliateLinks(targetModel, affiliateConfig);

    return {
      conditionSummary: `1日${dailyHours.toFixed(1)}時間 / 電池寿命${cycleLife}サイクル換算（電気代除外）`,
      currentAnnualCost: Math.round(cur.totalCost / 5),
      currentModelNote: `上位ANC機基準（${currentModel.name}：単体${currentModel.singleBatteryHours}h・5年で${cur.unitsNeeded}台想定）`,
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
        "ノイズキャンセリング強度や音質・装着感に満足している場合、バッテリーがまだ持つなら急いで買い替える必要はありません。",
        "充電回数が減ると寿命年数が延びるため、年換算コストの差は縮まります。",
      ],
    };
  }

  // vacuums
  const minutesPerDay = usage === "light" ? 10 : usage === "heavy" ? 25 : 15;
  const daysPerWeek = usage === "light" ? 3 : usage === "heavy" ? 7 : 4;
  const params = {
    years: 1,
    minutesPerDay,
    daysPerWeek,
    electricityRate: safeRate,
  };

  const currentModel =
    vacuumCatalog.products.find((p) => p.id === "panasonic-mc-nx600km") ??
    vacuumCatalog.products[0];
  const targetModel =
    vacuumCatalog.products.find((p) => p.id === "iris-scd-220") ??
    vacuumCatalog.products[0];

  const cur = calculateVacuumTco(currentModel, params);
  const tgt = calculateVacuumTco(targetModel, params);
  const links = buildProductAffiliateLinks(targetModel, affiliateConfig);

  return {
    conditionSummary: `1回${minutesPerDay}分×週${daysPerWeek}回 / 電気代${safeRate}円/kWh`,
    currentAnnualCost: cur.totalConsumableCost + cur.totalElectricityCost,
    currentModelNote: `ドック付き紙パック型基準（${currentModel.name}：消耗品年${formatYen(currentModel.annualConsumableCost)}）`,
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
  };
}

export function runHiddenCostDiagnosis(
  input: DiagnosisInput,
  affiliateConfig: AffiliateConfig,
  baseDate: Date = new Date()
): DiagnosisResult {
  const safeAge = Math.max(
    0,
    Math.min(20, Number.isFinite(input.currentAgeYears) ? input.currentAgeYears : 0)
  );
  const baseline = buildBaseline(input, affiliateConfig);

  const currentAnnualCost =
    input.overrideCurrentAnnualCost !== undefined &&
    input.overrideCurrentAnnualCost !== null &&
    Number.isFinite(input.overrideCurrentAnnualCost) &&
    input.overrideCurrentAnnualCost >= 0
      ? Math.round(input.overrideCurrentAnnualCost)
      : Math.round(baseline.currentAnnualCost);

  const replacementUpfrontCost =
    input.overrideReplacementPrice !== undefined &&
    input.overrideReplacementPrice !== null &&
    Number.isFinite(input.overrideReplacementPrice) &&
    input.overrideReplacementPrice >= 0
      ? Math.round(input.overrideReplacementPrice)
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
    currentAnnualCost,
    currentMonthlyCost,
    current3yCost,
    current5yCost,
    currentModelNote: baseline.currentModelNote,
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
