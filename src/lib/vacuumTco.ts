import type {
  VacuumCollectionType,
  VacuumFilters,
  VacuumPriceTier,
  VacuumProduct,
  VacuumSimulationParams,
  VacuumTcoBreakdown,
} from "@/types/vacuum";

export const WEEKS_PER_YEAR = 52;

export const DEFAULT_VACUUM_FILTERS: VacuumFilters = {
  priceTier: "all",
  collectionType: "all",
  requiresLightweight: false,
  requiresAutoEmptyDock: false,
};

export interface VacuumPreset {
  id: "light" | "standard" | "family";
  label: string;
  desc: string;
  subLabel: string;
  minutesPerDay: number;
  daysPerWeek: number;
}

export const VACUUM_PRESETS: VacuumPreset[] = [
  {
    id: "light",
    label: "一人暮らし",
    desc: "10分×週3回",
    subLabel: "さっと手軽掃除",
    minutesPerDay: 10,
    daysPerWeek: 3,
  },
  {
    id: "standard",
    label: "標準",
    desc: "15分×週4回",
    subLabel: "一般的な家庭",
    minutesPerDay: 15,
    daysPerWeek: 4,
  },
  {
    id: "family",
    label: "ファミリー",
    desc: "25分×週7回",
    subLabel: "毎日しっかり",
    minutesPerDay: 25,
    daysPerWeek: 7,
  },
];

export const VACUUM_COLLECTION_LABELS: Record<VacuumCollectionType, string> = {
  cyclone: "サイクロン式",
  paper_pack: "紙パック式",
};

export const VACUUM_PRICE_TIER_LABELS: Record<VacuumPriceTier, string> = {
  all: "すべて",
  over10k: "1万円以上",
  under10k: "1万円未満",
};

/**
 * コードレス掃除機1機種あたりの実質トータルコスト（TCO）を算出する。
 *
 * - 年間掃除時間(分) = 1回の掃除時間(分) × 週あたり回数 × 52週
 * - 年間充電回数 = 年間掃除時間(分) ÷ 1充電あたりの標準運転時間(分)
 * - 電気代総額 = Math.round(年間充電回数 × 1回充電電力量(kWh) × 電気代単価 × 使用年数)
 * - 消耗品費総額 = Math.round(年間紙パック・ドック代 × 使用年数)
 * - 実質総額 = 本体参考価格 + 消耗品費総額 + 電気代総額
 */
export function calculateVacuumTco(
  product: VacuumProduct,
  rawParams: VacuumSimulationParams
): VacuumTcoBreakdown {
  const years = Math.max(1, rawParams.years);
  const minutesPerDay = Math.min(60, Math.max(1, rawParams.minutesPerDay));
  const daysPerWeek = Math.min(7, Math.max(1, rawParams.daysPerWeek));
  const electricityRate = Math.max(0, rawParams.electricityRate);

  const annualCleaningMinutes = minutesPerDay * daysPerWeek * WEEKS_PER_YEAR;
  const annualCleaningHours = annualCleaningMinutes / 60;
  const safeRuntime = Math.max(5, product.runtimeMinutes);
  const annualCharges = annualCleaningMinutes / safeRuntime;
  const annualElectricityKwh = annualCharges * product.kwhPerCharge;
  const totalElectricityCost = Math.round(
    annualElectricityKwh * electricityRate * years
  );

  const annualConsumableCost = Math.max(0, product.annualConsumableCost);
  const totalConsumableCost = Math.round(annualConsumableCost * years);

  const upfrontCost = Math.round(product.upfrontPrice);
  const totalCost = upfrontCost + totalConsumableCost + totalElectricityCost;
  const monthlyAverageCost = Math.round(totalCost / (years * 12));

  const safeTotal = totalCost > 0 ? totalCost : 1;

  return {
    product,
    upfrontCost,
    annualCleaningHours,
    annualCharges,
    annualElectricityKwh,
    totalElectricityCost,
    annualConsumableCost,
    totalConsumableCost,
    totalCost,
    monthlyAverageCost,
    upfrontRatio: upfrontCost / safeTotal,
    consumableRatio: totalConsumableCost / safeTotal,
    electricityRatio: totalElectricityCost / safeTotal,
  };
}

export function filterVacuums(
  products: VacuumProduct[],
  filters: VacuumFilters
): VacuumProduct[] {
  return products.filter((p) => {
    if (filters.priceTier !== "all" && p.priceTier !== filters.priceTier) {
      return false;
    }
    if (
      filters.collectionType !== "all" &&
      p.collectionType !== filters.collectionType
    ) {
      return false;
    }
    if (filters.requiresLightweight && p.stickWeightKg > 1.5) {
      return false;
    }
    if (filters.requiresAutoEmptyDock && !p.hasAutoEmptyDock) {
      return false;
    }
    return true;
  });
}

export function rankVacuumsByTco(
  products: VacuumProduct[],
  params: VacuumSimulationParams,
  filters: VacuumFilters = DEFAULT_VACUUM_FILTERS
): VacuumTcoBreakdown[] {
  const filtered = filterVacuums(products, filters);
  return filtered
    .map((product) => calculateVacuumTco(product, params))
    .sort((a, b) => {
      if (a.totalCost !== b.totalCost) {
        return a.totalCost - b.totalCost;
      }
      return a.upfrontCost - b.upfrontCost;
    });
}
