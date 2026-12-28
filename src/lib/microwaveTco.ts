import type {
  MicrowaveCapacityRange,
  MicrowaveFilters,
  MicrowaveProduct,
  MicrowaveSimulationParams,
  MicrowaveTcoBreakdown,
  MicrowaveType,
} from "@/types/microwave";

export const DEFAULT_MICROWAVE_FILTERS: MicrowaveFilters = {
  maxUpfrontPrice: null,
  microwaveType: "all",
  capacityRange: "all",
  requiresTwoTier: false,
};

export interface MicrowavePreset {
  id: "light" | "standard" | "heavy";
  label: string;
  desc: string;
  subLabel: string;
  usageFactor: number;
}

export const MICROWAVE_PRESETS: MicrowavePreset[] = [
  {
    id: "light",
    label: "温め中心",
    desc: "標準の0.7倍",
    subLabel: "冷蔵・冷凍の解凍メイン",
    usageFactor: 0.7,
  },
  {
    id: "standard",
    label: "標準",
    desc: "標準の1.0倍",
    subLabel: "省エネ基準の目安相当",
    usageFactor: 1.0,
  },
  {
    id: "heavy",
    label: "調理多め",
    desc: "標準の1.5倍",
    subLabel: "オーブン・グリル活用",
    usageFactor: 1.5,
  },
];

export const MICROWAVE_TYPE_LABELS: Record<MicrowaveType, string> = {
  single: "単機能レンジ",
  oven: "オーブンレンジ",
  steam: "スチームオーブン",
};

export const MICROWAVE_CAPACITY_RANGE_LABELS: Record<
  MicrowaveCapacityRange,
  string
> = {
  all: "すべて",
  under20: "〜20L",
  "21to27": "21〜27L",
  "30plus": "30L〜",
};

/**
 * 電子レンジ・オーブンレンジ1機種あたりの実質トータルコスト（TCO）を算出する。
 *
 * A案（シンプルかつ根拠が明確なモデル）：
 * - 実質総額 = 本体参考価格 + 丸め後電気代総額（定期消耗品なし）
 * - 年間消費電力量(補正後) = JIS/省エネ法 年間消費電力量(kWh/年) × 使用頻度係数
 * - 年間電気代 = 補正後年間消費電力量 × 電気代単価(円/kWh)
 * - 電気代総額 = Math.round(年間電気代 × 使用年数)
 */
export function calculateMicrowaveTco(
  product: MicrowaveProduct,
  rawParams: MicrowaveSimulationParams
): MicrowaveTcoBreakdown {
  const years = Math.max(1, rawParams.years);
  const usageFactor = Math.min(2.5, Math.max(0.3, rawParams.usageFactor));
  const electricityRate = Math.max(0, rawParams.electricityRate);

  const adjustedAnnualKwh = product.annualKwh * usageFactor;
  const annualElectricityCost = adjustedAnnualKwh * electricityRate;
  const totalElectricityCost = Math.round(annualElectricityCost * years);

  const upfrontCost = Math.round(product.upfrontPrice);
  const totalCost = upfrontCost + totalElectricityCost;
  const monthlyAverageCost = Math.round(totalCost / (years * 12));

  const safeTotal = totalCost > 0 ? totalCost : 1;

  return {
    product,
    upfrontCost,
    adjustedAnnualKwh,
    annualElectricityCost,
    totalElectricityCost,
    totalCost,
    monthlyAverageCost,
    upfrontRatio: upfrontCost / safeTotal,
    electricityRatio: totalElectricityCost / safeTotal,
  };
}

export function matchesCapacityRange(
  capacityL: number,
  range: MicrowaveCapacityRange
): boolean {
  switch (range) {
    case "under20":
      return capacityL <= 20;
    case "21to27":
      return capacityL >= 21 && capacityL <= 27;
    case "30plus":
      return capacityL >= 30;
    case "all":
    default:
      return true;
  }
}

export function filterMicrowaves(
  products: MicrowaveProduct[],
  filters: MicrowaveFilters
): MicrowaveProduct[] {
  return products.filter((p) => {
    if (
      filters.maxUpfrontPrice !== null &&
      p.upfrontPrice > filters.maxUpfrontPrice
    ) {
      return false;
    }
    if (
      filters.microwaveType !== "all" &&
      p.microwaveType !== filters.microwaveType
    ) {
      return false;
    }
    if (!matchesCapacityRange(p.capacityL, filters.capacityRange)) {
      return false;
    }
    if (filters.requiresTwoTier && !p.isTwoTier) {
      return false;
    }
    return true;
  });
}

export function rankMicrowavesByTco(
  products: MicrowaveProduct[],
  params: MicrowaveSimulationParams,
  filters: MicrowaveFilters = DEFAULT_MICROWAVE_FILTERS
): MicrowaveTcoBreakdown[] {
  const filtered = filterMicrowaves(products, filters);
  return filtered
    .map((product) => calculateMicrowaveTco(product, params))
    .sort((a, b) => {
      if (a.totalCost !== b.totalCost) {
        return a.totalCost - b.totalCost;
      }
      return a.upfrontCost - b.upfrontCost;
    });
}
