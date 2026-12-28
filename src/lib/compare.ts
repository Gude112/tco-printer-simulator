import type { AffiliateConfig } from "@/config/affiliate";
import comparePagesJson from "@/data/comparePages.json";
import earbudsCatalogJson from "@/data/earbuds.json";
import humidifierCatalogJson from "@/data/humidifiers.json";
import microwaveCatalogJson from "@/data/microwaves.json";
import printerCatalogJson from "@/data/printers.json";
import vacuumCatalogJson from "@/data/vacuums.json";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import {
  calculateEarbudsTco,
  EARBUDS_PRICE_TIER_LABELS,
} from "@/lib/earbudsTco";
import {
  calculateHumidifierTco,
  HUMIDIFIER_RUN_MODE_LABELS,
  HUMIDIFIER_TYPE_LABELS,
} from "@/lib/humidifierTco";
import {
  calculateMicrowaveTco,
  MICROWAVE_TYPE_LABELS,
} from "@/lib/microwaveTco";
import { calculateProductTco, INK_SYSTEM_LABELS } from "@/lib/tco";
import {
  calculateVacuumTco,
  VACUUM_COLLECTION_LABELS,
} from "@/lib/vacuumTco";
import type {
  CompareCategorySlug,
  ComparePageCatalog,
  ComparePageEntry,
  CompareRow,
  ComputedComparePage,
} from "@/types/compare";
import type { EarbudsCatalog } from "@/types/earbuds";
import type { HumidifierCatalog } from "@/types/humidifier";
import type { MicrowaveCatalog } from "@/types/microwave";
import type { PrinterCatalog } from "@/types/product";
import type { VacuumCatalog } from "@/types/vacuum";

const compareCatalog = comparePagesJson as ComparePageCatalog;
const printerCatalog = printerCatalogJson as PrinterCatalog;
const humidifierCatalog = humidifierCatalogJson as HumidifierCatalog;
const microwaveCatalog = microwaveCatalogJson as MicrowaveCatalog;
const earbudsCatalog = earbudsCatalogJson as EarbudsCatalog;
const vacuumCatalog = vacuumCatalogJson as VacuumCatalog;

export const COMPARE_CATEGORY_LABELS: Record<CompareCategorySlug, string> = {
  printers: "プリンター複合機",
  humidifiers: "加湿器",
  microwaves: "電子レンジ",
  earbuds: "ワイヤレスイヤホン",
  vacuums: "コードレス掃除機",
};

export const COMPARE_CATEGORY_PATHS: Record<CompareCategorySlug, string> = {
  printers: "/",
  humidifiers: "/humidifiers",
  microwaves: "/microwaves",
  earbuds: "/earbuds",
  vacuums: "/vacuums",
};

export function getComparePages(): ComparePageEntry[] {
  return compareCatalog.pages;
}

export function getCompareCatalogLastUpdated(): string {
  return compareCatalog.lastUpdated;
}

export function getComparePageBySlug(slug: string): ComparePageEntry | null {
  return compareCatalog.pages.find((page) => page.slug === slug) ?? null;
}

export function getComparePagesByCategory(
  category: CompareCategorySlug
): ComparePageEntry[] {
  return compareCatalog.pages.filter((page) => page.category === category);
}

export function getCategoryLastUpdated(category: CompareCategorySlug): string {
  switch (category) {
    case "printers":
      return printerCatalog.lastUpdated;
    case "humidifiers":
      return humidifierCatalog.lastUpdated;
    case "microwaves":
      return microwaveCatalog.lastUpdated;
    case "earbuds":
      return earbudsCatalog.lastUpdated;
    case "vacuums":
      return vacuumCatalog.lastUpdated;
  }
}

export function getCategoryDefaultElectricityRate(
  category: CompareCategorySlug
): number | null {
  switch (category) {
    case "printers":
      return printerCatalog.defaultElectricityRate;
    case "humidifiers":
      return humidifierCatalog.defaultElectricityRate;
    case "microwaves":
      return microwaveCatalog.defaultElectricityRate;
    case "earbuds":
      return null;
    case "vacuums":
      return vacuumCatalog.defaultElectricityRate;
  }
}

export function computeComparePage(
  entry: ComparePageEntry,
  affiliateConfig: AffiliateConfig
): ComputedComparePage {
  let rows: CompareRow[] = [];
  let conditionSummary = "";
  const primaryYears = entry.params.years;
  const secondaryYears = entry.secondaryYears;

  if (entry.category === "printers") {
    const map = new Map(printerCatalog.products.map((p) => [p.id, p]));
    conditionSummary = `${entry.params.years}年間 / モノクロ月${entry.params.monthlyMonoPages}枚・カラー月${entry.params.monthlyColorPages}枚 / 電気代${entry.params.electricityRate}円/kWh`;
    rows = entry.productIds
      .map((id) => map.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => {
        const b = calculateProductTco(p, entry.params);
        const sec = secondaryYears
          ? calculateProductTco(p, { ...entry.params, years: secondaryYears })
              .totalCost
          : undefined;
        const links = buildProductAffiliateLinks(p, affiliateConfig);
        return {
          productId: p.id,
          name: p.name,
          brand: p.brand,
          typeLabel: INK_SYSTEM_LABELS[p.inkSystem],
          upfrontCost: b.upfrontCost,
          runningCost: b.totalInkCost,
          runningCostLabel: "インク代総額",
          electricityCost: b.totalElectricityCost,
          hasElectricity: true,
          totalCost: b.totalCost,
          monthlyAverageCost: b.monthlyAverageCost,
          annualAverageCost: Math.round(b.totalCost / primaryYears),
          secondaryTotalCost: sec,
          detailNote: `モノクロ${p.monoCostPerPage}円・カラー${p.colorCostPerPage}円/枚${p.supportsA3 ? "・A3対応" : ""}`,
          amazonUrl: links.amazon,
          rakutenUrl: links.rakuten,
          yahooUrl: links.yahoo,
        };
      });
  } else if (entry.category === "humidifiers") {
    const map = new Map(humidifierCatalog.products.map((p) => [p.id, p]));
    const modeLabel = HUMIDIFIER_RUN_MODE_LABELS[entry.params.runMode];
    conditionSummary = `${entry.params.years}年間 / 1日${entry.params.dailyHours}時間×年${entry.params.monthsPerYear}ヶ月（${modeLabel}） / 電気代${entry.params.electricityRate}円/kWh`;
    rows = entry.productIds
      .map((id) => map.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => {
        const b = calculateHumidifierTco(p, entry.params);
        const sec = secondaryYears
          ? calculateHumidifierTco(p, {
              ...entry.params,
              years: secondaryYears,
            }).totalCost
          : undefined;
        const links = buildProductAffiliateLinks(p, affiliateConfig);
        return {
          productId: p.id,
          name: p.name,
          brand: p.brand,
          typeLabel: HUMIDIFIER_TYPE_LABELS[p.humidifierType],
          upfrontCost: b.upfrontCost,
          runningCost: b.totalConsumableCost,
          runningCostLabel: "消耗品費総額",
          electricityCost: b.totalElectricityCost,
          hasElectricity: true,
          totalCost: b.totalCost,
          monthlyAverageCost: b.monthlyAverageCost,
          annualAverageCost: Math.round(b.totalCost / primaryYears),
          secondaryTotalCost: sec,
          detailNote: `洋室${p.prefabAreaTatami}畳 / 運転${b.activePowerWattsUsed}W / 消耗品年¥${p.annualConsumableCost.toLocaleString("ja-JP")}`,
          amazonUrl: links.amazon,
          rakutenUrl: links.rakuten,
          yahooUrl: links.yahoo,
        };
      });
  } else if (entry.category === "microwaves") {
    const map = new Map(microwaveCatalog.products.map((p) => [p.id, p]));
    conditionSummary = `${entry.params.years}年間 / 使用頻度係数${entry.params.usageFactor.toFixed(1)}倍 / 電気代${entry.params.electricityRate}円/kWh`;
    rows = entry.productIds
      .map((id) => map.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => {
        const b = calculateMicrowaveTco(p, entry.params);
        const sec = secondaryYears
          ? calculateMicrowaveTco(p, {
              ...entry.params,
              years: secondaryYears,
            }).totalCost
          : undefined;
        const links = buildProductAffiliateLinks(p, affiliateConfig);
        return {
          productId: p.id,
          name: p.name,
          brand: p.brand,
          typeLabel: MICROWAVE_TYPE_LABELS[p.microwaveType],
          upfrontCost: b.upfrontCost,
          runningCost: 0,
          runningCostLabel: "定期消耗品",
          electricityCost: b.totalElectricityCost,
          hasElectricity: true,
          totalCost: b.totalCost,
          monthlyAverageCost: b.monthlyAverageCost,
          annualAverageCost: Math.round(b.totalCost / primaryYears),
          secondaryTotalCost: sec,
          detailNote: `容量${p.capacityL}L / 基準${p.annualKwh}kWh/年`,
          amazonUrl: links.amazon,
          rakutenUrl: links.rakuten,
          yahooUrl: links.yahoo,
        };
      });
  } else if (entry.category === "earbuds") {
    const map = new Map(earbudsCatalog.products.map((p) => [p.id, p]));
    conditionSummary = `${entry.params.years}年間 / 1日${entry.params.dailyHours.toFixed(1)}時間 / 想定電池寿命${entry.params.cycleLife}サイクル`;
    rows = entry.productIds
      .map((id) => map.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => {
        const b = calculateEarbudsTco(p, entry.params);
        const sec = secondaryYears
          ? calculateEarbudsTco(p, { ...entry.params, years: secondaryYears })
              .totalCost
          : undefined;
        const links = buildProductAffiliateLinks(p, affiliateConfig);
        return {
          productId: p.id,
          name: p.name,
          brand: p.brand,
          typeLabel: EARBUDS_PRICE_TIER_LABELS[p.priceTier],
          upfrontCost: b.upfrontCost,
          runningCost: b.totalReplacementCost,
          runningCostLabel: `買い替え想定（${b.replacementCount}回）`,
          electricityCost: 0,
          hasElectricity: false,
          totalCost: b.totalCost,
          monthlyAverageCost: b.monthlyAverageCost,
          annualAverageCost: Math.round(b.totalCost / primaryYears),
          secondaryTotalCost: sec,
          detailNote: `単体${p.singleBatteryHours}h再生 / 寿命約${b.estimatedLifespanYears.toFixed(1)}年・計${b.unitsNeeded}台 / 約${b.costPerHour.toFixed(1)}円/時`,
          amazonUrl: links.amazon,
          rakutenUrl: links.rakuten,
          yahooUrl: links.yahoo,
        };
      });
  } else {
    const map = new Map(vacuumCatalog.products.map((p) => [p.id, p]));
    conditionSummary = `${entry.params.years}年間 / 1回${entry.params.minutesPerDay}分×週${entry.params.daysPerWeek}回 / 電気代${entry.params.electricityRate}円/kWh`;
    rows = entry.productIds
      .map((id) => map.get(id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => {
        const b = calculateVacuumTco(p, entry.params);
        const sec = secondaryYears
          ? calculateVacuumTco(p, { ...entry.params, years: secondaryYears })
              .totalCost
          : undefined;
        const links = buildProductAffiliateLinks(p, affiliateConfig);
        return {
          productId: p.id,
          name: p.name,
          brand: p.brand,
          typeLabel: VACUUM_COLLECTION_LABELS[p.collectionType],
          upfrontCost: b.upfrontCost,
          runningCost: b.totalConsumableCost,
          runningCostLabel: "消耗品費総額",
          electricityCost: b.totalElectricityCost,
          hasElectricity: true,
          totalCost: b.totalCost,
          monthlyAverageCost: b.monthlyAverageCost,
          annualAverageCost: Math.round(b.totalCost / primaryYears),
          secondaryTotalCost: sec,
          detailNote: `重量${p.stickWeightKg.toFixed(2)}kg / 標準${p.runtimeMinutes}分 / ${p.hasAutoEmptyDock ? "自動ゴミ収集あり" : "ドックなし"}`,
          amazonUrl: links.amazon,
          rakutenUrl: links.rakuten,
          yahooUrl: links.yahoo,
        };
      });
  }

  rows.sort((a, b) => {
    if (a.totalCost !== b.totalCost) return a.totalCost - b.totalCost;
    return a.upfrontCost - b.upfrontCost;
  });

  const cheapestRow = rows[0];
  const mostExpensiveRow = rows[rows.length - 1];

  return {
    entry,
    categoryLabel: COMPARE_CATEGORY_LABELS[entry.category],
    lastUpdated: getCategoryLastUpdated(entry.category),
    conditionSummary,
    primaryYears,
    secondaryYears,
    rows,
    cheapestRow,
    mostExpensiveRow,
    diffFromCheapestToHighest:
      cheapestRow && mostExpensiveRow
        ? mostExpensiveRow.totalCost - cheapestRow.totalCost
        : 0,
  };
}
