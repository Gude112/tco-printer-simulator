import type {
  HumidifierFilters,
  HumidifierProduct,
  HumidifierRunMode,
  HumidifierSimulationParams,
  HumidifierTcoBreakdown,
  HumidifierType,
} from "@/types/humidifier";

export const DAYS_PER_MONTH = 30;

export const DEFAULT_HUMIDIFIER_FILTERS: HumidifierFilters = {
  maxUpfrontPrice: null,
  humidifierType: "all",
  minPrefabTatami: null,
  requiresFilterFree: false,
  requiresTopFill: false,
};

export interface HumidifierPreset {
  id: "bedroom" | "living" | "ldk";
  label: string;
  desc: string;
  roomLabel: string;
  dailyHours: number;
  monthsPerYear: number;
  minPrefabTatami: number | null;
}

export const HUMIDIFIER_PRESETS: HumidifierPreset[] = [
  {
    id: "bedroom",
    label: "寝室ライト",
    desc: "6h×4ヶ月",
    roomLabel: "〜8畳推奨",
    dailyHours: 6,
    monthsPerYear: 4,
    minPrefabTatami: null,
  },
  {
    id: "living",
    label: "標準リビング",
    desc: "8h×5ヶ月",
    roomLabel: "12畳〜推奨",
    dailyHours: 8,
    monthsPerYear: 5,
    minPrefabTatami: 12,
  },
  {
    id: "ldk",
    label: "長時間LDK",
    desc: "16h×6ヶ月",
    roomLabel: "16畳〜推奨",
    dailyHours: 16,
    monthsPerYear: 6,
    minPrefabTatami: 16,
  },
];

export const INITIAL_HUMIDIFIER_FILTERS: HumidifierFilters = {
  ...DEFAULT_HUMIDIFIER_FILTERS,
  minPrefabTatami: 12,
};

export const HUMIDIFIER_TYPE_LABELS: Record<HumidifierType, string> = {
  steam: "スチーム式",
  hybrid: "ハイブリッド式",
  evaporative: "気化式",
  ultrasonic: "超音波式",
};

export const HUMIDIFIER_RUN_MODE_LABELS: Record<HumidifierRunMode, string> = {
  standard: "標準運転",
  eco: "エコ・静音運転",
};

/**
 * 加湿器1機種あたりの実質トータルコスト（TCO）を算出する。
 *
 * - 年間稼働時間 = 1日の稼働時間 × (年間使用月数 × 30日)
 * - 運転消費電力W = 運転モードに応じて standardPowerWatts または ecoPowerWatts
 * - 年間電気代 = (運転消費電力W × 年間稼働時間 / 1000) × 電気代単価(円/kWh)
 * - 消耗品費総額 = Math.round(年間消耗品目安額 × 使用年数)
 * - 実質総額 = 本体参考価格 + 丸め後消耗品費総額 + 丸め後電気代総額
 *   ※内訳の合算と実質総額が1円単位で厳密に一致するよう、内訳を四捨五入してから合算する。
 */
export function calculateHumidifierTco(
  product: HumidifierProduct,
  rawParams: HumidifierSimulationParams
): HumidifierTcoBreakdown {
  const years = Math.max(1, rawParams.years);
  const dailyHours = Math.min(24, Math.max(0, rawParams.dailyHours));
  const monthsPerYear = Math.min(12, Math.max(0, rawParams.monthsPerYear));
  const electricityRate = Math.max(0, rawParams.electricityRate);

  const activePowerWattsUsed =
    rawParams.runMode === "eco"
      ? product.ecoPowerWatts
      : product.standardPowerWatts;

  const annualActiveHours = dailyHours * monthsPerYear * DAYS_PER_MONTH;
  const annualActiveKwh = (activePowerWattsUsed * annualActiveHours) / 1000;
  const annualElectricityCost = annualActiveKwh * electricityRate;
  const totalElectricityCost = Math.round(annualElectricityCost * years);

  const annualConsumableCost = Math.max(0, product.annualConsumableCost);
  const totalConsumableCost = Math.round(annualConsumableCost * years);

  const upfrontCost = Math.round(product.upfrontPrice);
  const totalCost = upfrontCost + totalConsumableCost + totalElectricityCost;
  const monthlyAverageCost = Math.round(totalCost / (years * 12));

  const safeTotal = totalCost > 0 ? totalCost : 1;

  return {
    product,
    upfrontCost,
    annualConsumableCost,
    totalConsumableCost,
    activePowerWattsUsed,
    annualActiveHours,
    annualActiveKwh,
    annualElectricityCost,
    totalElectricityCost,
    totalCost,
    monthlyAverageCost,
    upfrontRatio: upfrontCost / safeTotal,
    consumableRatio: totalConsumableCost / safeTotal,
    electricityRatio: totalElectricityCost / safeTotal,
  };
}

export function filterHumidifiers(
  products: HumidifierProduct[],
  filters: HumidifierFilters
): HumidifierProduct[] {
  return products.filter((p) => {
    if (
      filters.maxUpfrontPrice !== null &&
      p.upfrontPrice > filters.maxUpfrontPrice
    ) {
      return false;
    }
    if (
      filters.humidifierType !== "all" &&
      p.humidifierType !== filters.humidifierType
    ) {
      return false;
    }
    if (
      filters.minPrefabTatami !== null &&
      p.prefabAreaTatami < filters.minPrefabTatami
    ) {
      return false;
    }
    if (filters.requiresFilterFree && !p.filterFree) {
      return false;
    }
    if (filters.requiresTopFill && !p.topFill) {
      return false;
    }
    return true;
  });
}

export function rankHumidifiersByTco(
  products: HumidifierProduct[],
  params: HumidifierSimulationParams,
  filters: HumidifierFilters = DEFAULT_HUMIDIFIER_FILTERS
): HumidifierTcoBreakdown[] {
  const filtered = filterHumidifiers(products, filters);
  return filtered
    .map((product) => calculateHumidifierTco(product, params))
    .sort((a, b) => {
      if (a.totalCost !== b.totalCost) {
        return a.totalCost - b.totalCost;
      }
      return a.upfrontCost - b.upfrontCost;
    });
}
