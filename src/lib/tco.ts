import type {
  InkSystem,
  PrinterProduct,
  ProductFilters,
  SimulationParams,
  TcoBreakdown,
} from "@/types/product";

export const HOURS_PER_YEAR = 24 * 365; // 8,760時間（常時待機前提）

export const DEFAULT_FILTERS: ProductFilters = {
  maxUpfrontPrice: null,
  requiresA3: false,
  requiresAutoDuplex: false,
  requiresAdf: false,
  inkSystem: "all",
};

export const INK_SYSTEM_LABELS: Record<InkSystem, string> = {
  tank: "大容量タンク式",
  cartridge_high_capacity: "大容量カートリッジ",
  cartridge_standard: "標準カートリッジ",
};

/**
 * 1機種あたりの実質トータルコスト（TCO）を算出する。
 *
 * - 年間インク代 = (月間モノクロ枚数 × モノクロ1枚単価 + 月間カラー枚数 × カラー1枚単価) × 12
 * - 年間印刷稼働時間 = (年間モノクロ枚数 / モノクロipm + 年間カラー枚数 / カラーipm) / 60
 * - 年間待機時間 = 8,760時間 - 年間印刷稼働時間（常時待機前提）
 * - 年間電気代 = ((稼働W × 稼働時間 + 待機W × 待機時間) / 1000) × 電気代単価(円/kWh)
 * - 実質総額 = 本体参考価格 + 丸め後インク代総額 + 丸め後電気代総額
 *   ※内訳の合計と実質総額が1円単位で厳密に一致するよう、内訳を四捨五入してから合算する。
 */
export function calculateProductTco(
  product: PrinterProduct,
  rawParams: SimulationParams
): TcoBreakdown {
  const years = Math.max(1, rawParams.years);
  const monthlyMonoPages = Math.max(0, rawParams.monthlyMonoPages);
  const monthlyColorPages = Math.max(0, rawParams.monthlyColorPages);
  const electricityRate = Math.max(0, rawParams.electricityRate);

  const annualMonoPages = monthlyMonoPages * 12;
  const annualColorPages = monthlyColorPages * 12;

  const annualMonoInkCost = annualMonoPages * product.monoCostPerPage;
  const annualColorInkCost = annualColorPages * product.colorCostPerPage;
  const annualInkCost = annualMonoInkCost + annualColorInkCost;
  const totalInkCost = Math.round(annualInkCost * years);

  const monoMinutesPerYear =
    product.monoSpeedIpm > 0 ? annualMonoPages / product.monoSpeedIpm : 0;
  const colorMinutesPerYear =
    product.colorSpeedIpm > 0 ? annualColorPages / product.colorSpeedIpm : 0;

  const annualActiveHours = Math.min(
    HOURS_PER_YEAR,
    (monoMinutesPerYear + colorMinutesPerYear) / 60
  );
  const annualStandbyHours = Math.max(0, HOURS_PER_YEAR - annualActiveHours);

  const annualActiveKwh = (product.activePowerWatts * annualActiveHours) / 1000;
  const annualStandbyKwh =
    (product.standbyPowerWatts * annualStandbyHours) / 1000;
  const annualElectricityCost =
    (annualActiveKwh + annualStandbyKwh) * electricityRate;
  const totalElectricityCost = Math.round(annualElectricityCost * years);

  const upfrontCost = Math.round(product.upfrontPrice);
  const totalCost = upfrontCost + totalInkCost + totalElectricityCost;
  const monthlyAverageCost = Math.round(totalCost / (years * 12));

  const safeTotal = totalCost > 0 ? totalCost : 1;

  return {
    product,
    upfrontCost,
    annualMonoInkCost,
    annualColorInkCost,
    annualInkCost,
    totalInkCost,
    annualActiveHours,
    annualStandbyHours,
    annualActiveKwh,
    annualStandbyKwh,
    annualElectricityCost,
    totalElectricityCost,
    totalCost,
    monthlyAverageCost,
    upfrontRatio: upfrontCost / safeTotal,
    inkRatio: totalInkCost / safeTotal,
    electricityRatio: totalElectricityCost / safeTotal,
  };
}

export function filterProducts(
  products: PrinterProduct[],
  filters: ProductFilters
): PrinterProduct[] {
  return products.filter((p) => {
    if (
      filters.maxUpfrontPrice !== null &&
      p.upfrontPrice > filters.maxUpfrontPrice
    ) {
      return false;
    }
    if (filters.requiresA3 && !p.supportsA3) {
      return false;
    }
    if (filters.requiresAutoDuplex && !p.autoDuplex) {
      return false;
    }
    if (filters.requiresAdf && !p.hasAdf) {
      return false;
    }
    if (filters.inkSystem !== "all" && p.inkSystem !== filters.inkSystem) {
      return false;
    }
    return true;
  });
}

export function rankProductsByTco(
  products: PrinterProduct[],
  params: SimulationParams,
  filters: ProductFilters = DEFAULT_FILTERS
): TcoBreakdown[] {
  const filtered = filterProducts(products, filters);
  return filtered
    .map((product) => calculateProductTco(product, params))
    .sort((a, b) => {
      if (a.totalCost !== b.totalCost) {
        return a.totalCost - b.totalCost;
      }
      return a.upfrontCost - b.upfrontCost;
    });
}

export function formatYen(amount: number): string {
  return `¥${Math.round(amount).toLocaleString("ja-JP")}`;
}
