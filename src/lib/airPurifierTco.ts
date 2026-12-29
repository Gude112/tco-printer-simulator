import type {
  AirPurifierFilters,
  AirPurifierMode,
  AirPurifierProduct,
  AirPurifierRoomClassFilter,
  AirPurifierSimulationParams,
  AirPurifierTcoBreakdown,
  AirPurifierType,
} from "@/types/airPurifier";

export const DAYS_PER_YEAR = 365;

export const DEFAULT_AIR_PURIFIER_FILTERS: AirPurifierFilters = {
  roomClass: "all",
  purifierType: "all",
  longLifeFilterOnly: false,
};

export const AIR_PURIFIER_ROOM_CLASS_LABELS: Record<
  AirPurifierRoomClassFilter,
  string
> = {
  all: "全サイズ",
  compact: "〜20畳（寝室・個室）",
  large: "21畳〜（リビング・LDK）",
};

export const AIR_PURIFIER_TYPE_LABELS: Record<
  "all" | AirPurifierType,
  string
> = {
  all: "全タイプ",
  standard: "空気清浄専用",
  humidifying: "加湿空気清浄機",
  deodorizer: "除菌脱臭機",
  fan_heater: "温冷ファン兼用",
};

export const AIR_PURIFIER_MODE_LABELS: Record<AirPurifierMode, string> = {
  silent: "静音モード",
  standard: "標準（自動）",
  turbo: "強・ターボ",
};

export interface AirPurifierPreset {
  id: "bedroom" | "living" | "always_on";
  label: string;
  desc: string;
  subLabel: string;
  dailyHours: number;
  mode: AirPurifierMode;
  recommendedRoomClass: AirPurifierRoomClassFilter;
}

export const AIR_PURIFIER_PRESETS: AirPurifierPreset[] = [
  {
    id: "bedroom",
    label: "寝室・個室（静音）",
    desc: "1日8h・静音運転",
    subLabel: "〜20畳推奨",
    dailyHours: 8,
    mode: "silent",
    recommendedRoomClass: "compact",
  },
  {
    id: "living",
    label: "リビング標準",
    desc: "1日16h・標準運転",
    subLabel: "21畳〜推奨",
    dailyHours: 16,
    mode: "standard",
    recommendedRoomClass: "large",
  },
  {
    id: "always_on",
    label: "24時間つけっぱなし",
    desc: "1日24h・標準運転",
    subLabel: "全サイズ比較",
    dailyHours: 24,
    mode: "standard",
    recommendedRoomClass: "all",
  },
];

export function getActiveWatts(
  product: AirPurifierProduct,
  mode: AirPurifierMode
): number {
  switch (mode) {
    case "silent":
      return Math.max(0, product.powerWattsSilent);
    case "turbo":
      return Math.max(0, product.powerWattsTurbo);
    case "standard":
    default:
      return Math.max(0, product.powerWattsStandard);
  }
}

/**
 * 空気清浄機1機種あたりの実質トータルコスト（TCO）を算出する。
 *
 * - 実質総額 = 本体参考価格 + 丸め後消耗品総額 + 丸め後電気代総額
 * - 年間電気代 = (選択モードのW数 ÷ 1000) × 1日稼働時間 × 365日 × 電気代単価
 * - 消耗品総額 = Math.round(年間消耗品費目安 × 使用年数)
 */
export function calculateAirPurifierTco(
  product: AirPurifierProduct,
  rawParams: AirPurifierSimulationParams
): AirPurifierTcoBreakdown {
  const years = Math.max(1, rawParams.years);
  const dailyHours = Math.min(24, Math.max(0, rawParams.dailyHours));
  const electricityRate = Math.max(0, rawParams.electricityRate);

  const upfrontCost = Math.round(product.upfrontPrice);
  const activeWatts = getActiveWatts(product, rawParams.mode);

  const annualKwh = (activeWatts / 1000) * dailyHours * DAYS_PER_YEAR;
  const annualElectricityCost = annualKwh * electricityRate;
  const totalElectricityCost = Math.round(annualElectricityCost * years);

  const annualConsumableCost = Math.max(0, Math.round(product.annualConsumableCost));
  const totalConsumableCost = Math.round(annualConsumableCost * years);

  const totalCost = upfrontCost + totalConsumableCost + totalElectricityCost;
  const annualAverageCost = Math.round(totalCost / years);
  const monthlyAverageCost = Math.round(totalCost / (years * 12));
  const safeTotal = totalCost > 0 ? totalCost : 1;

  return {
    product,
    upfrontCost,
    activeWatts,
    annualElectricityCost,
    totalElectricityCost,
    annualConsumableCost,
    totalConsumableCost,
    totalCost,
    monthlyAverageCost,
    annualAverageCost,
    upfrontRatio: upfrontCost / safeTotal,
    consumableRatio: totalConsumableCost / safeTotal,
    electricityRatio: totalElectricityCost / safeTotal,
  };
}

export function filterAirPurifiers(
  products: AirPurifierProduct[],
  filters: AirPurifierFilters
): AirPurifierProduct[] {
  return products.filter((p) => {
    if (filters.roomClass !== "all" && p.roomClass !== filters.roomClass) {
      return false;
    }
    if (
      filters.purifierType !== "all" &&
      p.purifierType !== filters.purifierType
    ) {
      return false;
    }
    if (filters.longLifeFilterOnly) {
      // 交換不要（null）または10年以上の長寿命フィルター
      if (p.filterLifeYears !== null && p.filterLifeYears < 10) {
        return false;
      }
    }
    return true;
  });
}

export function rankAirPurifiersByTco(
  products: AirPurifierProduct[],
  params: AirPurifierSimulationParams,
  filters: AirPurifierFilters = DEFAULT_AIR_PURIFIER_FILTERS
): AirPurifierTcoBreakdown[] {
  const filtered = filterAirPurifiers(products, filters);
  return filtered
    .map((product) => calculateAirPurifierTco(product, params))
    .sort((a, b) => {
      if (a.totalCost !== b.totalCost) {
        return a.totalCost - b.totalCost;
      }
      return a.upfrontCost - b.upfrontCost;
    });
}
