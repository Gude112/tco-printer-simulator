import type {
  EarbudsFilters,
  EarbudsFormFactor,
  EarbudsPriceTier,
  EarbudsProduct,
  EarbudsSimulationParams,
  EarbudsTcoBreakdown,
} from "@/types/earbuds";

export const DEFAULT_EARBUDS_FILTERS: EarbudsFilters = {
  priceTier: "all",
  formFactor: "all",
  requiresAnc: false,
  requiresLdac: false,
  requiresHighIp: false,
};

export interface EarbudsPreset {
  id: "light" | "commute" | "heavy";
  label: string;
  desc: string;
  subLabel: string;
  dailyHours: number;
  cycleLife: number;
}

export const EARBUDS_PRESETS: EarbudsPreset[] = [
  {
    id: "light",
    label: "ライト利用",
    desc: "1.5h/日・600回",
    subLabel: "長寿命・緩やか劣化",
    dailyHours: 1.5,
    cycleLife: 600,
  },
  {
    id: "commute",
    label: "標準（通勤）",
    desc: "3.0h/日・500回",
    subLabel: "標準的な劣化目安",
    dailyHours: 3.0,
    cycleLife: 500,
  },
  {
    id: "heavy",
    label: "ヘビー利用",
    desc: "6.0h/日・400回",
    subLabel: "通話・会議多め",
    dailyHours: 6.0,
    cycleLife: 400,
  },
];

export const EARBUDS_FORM_FACTOR_LABELS: Record<EarbudsFormFactor, string> = {
  canal: "カナル型",
  inner_ear: "インナーイヤー",
  open_ear: "オープンイヤー",
};

export const EARBUDS_PRICE_TIER_LABELS: Record<EarbudsPriceTier, string> = {
  all: "すべて",
  over10k: "1万円以上",
  under10k: "1万円未満",
};

/**
 * 完全ワイヤレスイヤホン1機種あたりの実質トータルコスト（TCO）を算出する。
 *
 * A案（本体価格 ＋ バッテリー劣化に応じた買い替え想定コスト）：
 * - 年間充放電サイクル = (1日の再生時間 × 365日) ÷ 単体連続再生時間
 * - 想定寿命年数 = clamp(cycleLife ÷ 年間充放電サイクル, 1, 8)
 * - 必要台数 = Math.max(1, Math.ceil(使用年数 ÷ 想定寿命年数))
 * - 買い替え想定コスト = 本体参考価格 × (必要台数 - 1)
 * - 実質総額 = 本体参考価格（1台目） + 買い替え想定コスト
 */
export function calculateEarbudsTco(
  product: EarbudsProduct,
  rawParams: EarbudsSimulationParams
): EarbudsTcoBreakdown {
  const years = Math.max(1, rawParams.years);
  const dailyHours = Math.min(12, Math.max(0.5, rawParams.dailyHours));
  const cycleLife = Math.min(1000, Math.max(200, rawParams.cycleLife));

  const safeSingleHours = Math.max(1, product.singleBatteryHours);
  const cyclesPerYear = (dailyHours * 365) / safeSingleHours;
  const estimatedLifespanYears = Math.min(
    8,
    Math.max(1, cycleLife / cyclesPerYear)
  );
  const unitsNeeded = Math.max(1, Math.ceil(years / estimatedLifespanYears));
  const replacementCount = unitsNeeded - 1;

  const upfrontCost = Math.round(product.upfrontPrice);
  const totalReplacementCost = upfrontCost * replacementCount;
  const totalCost = upfrontCost + totalReplacementCost;
  const monthlyAverageCost = Math.round(totalCost / (years * 12));
  const totalUsageHours = years * 365 * dailyHours;
  const costPerHour = totalUsageHours > 0 ? totalCost / totalUsageHours : 0;

  const safeTotal = totalCost > 0 ? totalCost : 1;

  return {
    product,
    upfrontCost,
    cyclesPerYear,
    estimatedLifespanYears,
    unitsNeeded,
    replacementCount,
    totalReplacementCost,
    totalCost,
    monthlyAverageCost,
    costPerHour,
    upfrontRatio: upfrontCost / safeTotal,
    replacementRatio: totalReplacementCost / safeTotal,
  };
}

export function filterEarbuds(
  products: EarbudsProduct[],
  filters: EarbudsFilters
): EarbudsProduct[] {
  return products.filter((p) => {
    if (filters.priceTier !== "all" && p.priceTier !== filters.priceTier) {
      return false;
    }
    if (filters.formFactor !== "all" && p.formFactor !== filters.formFactor) {
      return false;
    }
    if (filters.requiresAnc && !p.hasAnc) {
      return false;
    }
    if (filters.requiresLdac && !p.supportsLdac) {
      return false;
    }
    if (filters.requiresHighIp && p.ipLevel < 55) {
      return false;
    }
    return true;
  });
}

export function rankEarbudsByTco(
  products: EarbudsProduct[],
  params: EarbudsSimulationParams,
  filters: EarbudsFilters = DEFAULT_EARBUDS_FILTERS
): EarbudsTcoBreakdown[] {
  const filtered = filterEarbuds(products, filters);
  return filtered
    .map((product) => calculateEarbudsTco(product, params))
    .sort((a, b) => {
      if (a.totalCost !== b.totalCost) {
        return a.totalCost - b.totalCost;
      }
      return a.upfrontCost - b.upfrontCost;
    });
}
