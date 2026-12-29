import type {
  AirconFilters,
  AirconProduct,
  AirconRoomSizeFilter,
  AirconSimulationParams,
  AirconTcoBreakdown,
} from "@/types/aircon";

export const DEFAULT_INSTALL_FEE = 16500;

export const DEFAULT_AIRCON_FILTERS: AirconFilters = {
  roomSize: 6,
  requiresAutoClean: false,
  requiresEnergyStar100: false,
};

export interface AirconPreset {
  id: "light" | "standard" | "heavy";
  label: string;
  desc: string;
  subLabel: string;
  usageFactor: number;
}

export const AIRCON_PRESETS: AirconPreset[] = [
  {
    id: "light",
    label: "控えめ利用",
    desc: "標準の0.7倍",
    subLabel: "夏冬のみ・短時間",
    usageFactor: 0.7,
  },
  {
    id: "standard",
    label: "標準",
    desc: "標準の1.0倍",
    subLabel: "JIS基準相当",
    usageFactor: 1.0,
  },
  {
    id: "heavy",
    label: "長時間運転",
    desc: "標準の1.4倍",
    subLabel: "在宅・ペット等",
    usageFactor: 1.4,
  },
];

export const AIRCON_ROOM_SIZE_LABELS: Record<AirconRoomSizeFilter, string> = {
  all: "全畳数",
  6: "6畳用",
  10: "10畳用",
  14: "14畳用",
};

/**
 * エアコン1機種あたりの実質トータルコスト（TCO）を算出する。
 *
 * - 実質総額 = 本体参考価格 + 標準取付工事費目安（ON時） + 丸め後電気代総額
 * - 補正後年間消費電力量 = JIS期間消費電力量(kWh/年) × 使用頻度係数
 * - 電気代総額 = Math.round(補正後年間消費電力量 × 電気代単価 × 使用年数)
 */
export function calculateAirconTco(
  product: AirconProduct,
  rawParams: AirconSimulationParams
): AirconTcoBreakdown {
  const years = Math.max(1, rawParams.years);
  const usageFactor = Math.min(2.5, Math.max(0.3, rawParams.usageFactor));
  const electricityRate = Math.max(0, rawParams.electricityRate);

  const upfrontCost = Math.round(product.upfrontPrice);
  const installCost = rawParams.includeInstallFee
    ? Math.max(0, Math.round(rawParams.installFeeAmount))
    : 0;

  const adjustedAnnualKwh = product.annualKwh * usageFactor;
  const annualElectricityCost = adjustedAnnualKwh * electricityRate;
  const totalElectricityCost = Math.round(annualElectricityCost * years);

  const totalCost = upfrontCost + installCost + totalElectricityCost;
  const monthlyAverageCost = Math.round(totalCost / (years * 12));
  const safeTotal = totalCost > 0 ? totalCost : 1;

  return {
    product,
    upfrontCost,
    installCost,
    adjustedAnnualKwh,
    annualElectricityCost,
    totalElectricityCost,
    totalCost,
    monthlyAverageCost,
    upfrontRatio: upfrontCost / safeTotal,
    installRatio: installCost / safeTotal,
    electricityRatio: totalElectricityCost / safeTotal,
  };
}

export function filterAircons(
  products: AirconProduct[],
  filters: AirconFilters
): AirconProduct[] {
  return products.filter((p) => {
    if (filters.roomSize !== "all" && p.roomSizeTatami !== filters.roomSize) {
      return false;
    }
    if (filters.requiresAutoClean && !p.hasAutoClean) {
      return false;
    }
    if (filters.requiresEnergyStar100 && p.energyAchievementPct < 100) {
      return false;
    }
    return true;
  });
}

export function rankAirconsByTco(
  products: AirconProduct[],
  params: AirconSimulationParams,
  filters: AirconFilters = DEFAULT_AIRCON_FILTERS
): AirconTcoBreakdown[] {
  const filtered = filterAircons(products, filters);
  return filtered
    .map((product) => calculateAirconTco(product, params))
    .sort((a, b) => {
      if (a.totalCost !== b.totalCost) {
        return a.totalCost - b.totalCost;
      }
      return a.upfrontCost - b.upfrontCost;
    });
}
