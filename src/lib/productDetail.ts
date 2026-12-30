import type { SimulatorCategory } from "@/components/Header";
import type { AffiliateConfig } from "@/config/affiliate";
import airconCatalogJson from "@/data/aircons.json";
import airPurifierCatalogJson from "@/data/airPurifiers.json";
import earbudsCatalogJson from "@/data/earbuds.json";
import humidifierCatalogJson from "@/data/humidifiers.json";
import microwaveCatalogJson from "@/data/microwaves.json";
import printerCatalogJson from "@/data/printers.json";
import vacuumCatalogJson from "@/data/vacuums.json";
import { buildProductAffiliateLinks } from "@/lib/affiliate";
import { calculateAirconTco } from "@/lib/airconTco";
import {
  AIR_PURIFIER_ROOM_CLASS_LABELS,
  AIR_PURIFIER_TYPE_LABELS,
  calculateAirPurifierTco,
} from "@/lib/airPurifierTco";
import {
  calculateEarbudsTco,
  EARBUDS_PRICE_TIER_LABELS,
} from "@/lib/earbudsTco";
import {
  calculateHumidifierTco,
  HUMIDIFIER_TYPE_LABELS,
} from "@/lib/humidifierTco";
import {
  calculateMicrowaveTco,
  MICROWAVE_TYPE_LABELS,
} from "@/lib/microwaveTco";
import { calculateProductTco } from "@/lib/tco";
import {
  calculateVacuumTco,
  VACUUM_COLLECTION_LABELS,
} from "@/lib/vacuumTco";
import type { AirconCatalog } from "@/types/aircon";
import type { AirPurifierCatalog } from "@/types/airPurifier";
import type { EarbudsCatalog } from "@/types/earbuds";
import type { HumidifierCatalog } from "@/types/humidifier";
import type { MicrowaveCatalog } from "@/types/microwave";
import type { BuyerInsights, PrinterCatalog } from "@/types/product";
import type { VacuumCatalog } from "@/types/vacuum";

const printerCatalog = printerCatalogJson as PrinterCatalog;
const humidifierCatalog = humidifierCatalogJson as HumidifierCatalog;
const microwaveCatalog = microwaveCatalogJson as MicrowaveCatalog;
const earbudsCatalog = earbudsCatalogJson as EarbudsCatalog;
const vacuumCatalog = vacuumCatalogJson as VacuumCatalog;
const airconCatalog = airconCatalogJson as AirconCatalog;
const airPurifierCatalog = airPurifierCatalogJson as AirPurifierCatalog;

export const ALL_MODEL_CATEGORIES: SimulatorCategory[] = [
  "printers",
  "humidifiers",
  "microwaves",
  "earbuds",
  "vacuums",
  "aircons",
  "air-purifiers",
];

export const MODEL_CATEGORY_META: Record<
  SimulatorCategory,
  { label: string; simulatorHref: string; defaultYears: number }
> = {
  printers: { label: "プリンター複合機", simulatorHref: "/", defaultYears: 3 },
  humidifiers: {
    label: "加湿器",
    simulatorHref: "/humidifiers",
    defaultYears: 3,
  },
  microwaves: {
    label: "電子レンジ・オーブンレンジ",
    simulatorHref: "/microwaves",
    defaultYears: 7,
  },
  earbuds: {
    label: "ワイヤレスイヤホン",
    simulatorHref: "/earbuds",
    defaultYears: 4,
  },
  vacuums: {
    label: "コードレス掃除機",
    simulatorHref: "/vacuums",
    defaultYears: 5,
  },
  aircons: { label: "エアコン", simulatorHref: "/aircons", defaultYears: 10 },
  "air-purifiers": {
    label: "空気清浄機",
    simulatorHref: "/air-purifiers",
    defaultYears: 5,
  },
};

export interface ModelScenarioRow {
  years: number;
  light: number;
  standard: number;
  heavy: number;
}

export interface ModelRivalSummary {
  id: string;
  href: string;
  brand: string;
  name: string;
  typeLabel: string;
  upfrontPrice: number;
  totalCost: number;
  diffFromCurrent: number;
}

export interface ProductDetailData {
  category: SimulatorCategory;
  categoryLabel: string;
  simulatorHref: string;
  lastUpdated: string;
  disclaimer: string;
  id: string;
  brand: string;
  name: string;
  typeLabel: string;
  specBadges: string[];
  upfrontPrice: number;
  defaultYears: number;
  defaultTotalCost: number;
  defaultMonthlyCost: number;
  defaultRunningCost: number;
  runningLabel: string;
  defaultElectricityCost: number;
  hasElectricity: boolean;
  frequencyLabels: { light: string; standard: string; heavy: string };
  scenarioRows: ModelScenarioRow[];
  bestFor: string[];
  cons: string[];
  specSourceNote: string;
  buyerInsights?: BuyerInsights;
  rivals: ModelRivalSummary[];
  affiliateLinks: { amazon: string; rakuten: string; yahoo: string };
}

export function isValidModelCategory(
  value: string
): value is SimulatorCategory {
  return (ALL_MODEL_CATEGORIES as string[]).includes(value);
}

export function getAllModelSitemapEntries(): Array<{
  path: string;
  lastUpdated: string;
}> {
  const entries: Array<{ path: string; lastUpdated: string }> = [];
  for (const p of printerCatalog.products) {
    entries.push({
      path: `/printers/${p.id}`,
      lastUpdated: printerCatalog.lastUpdated,
    });
  }
  for (const p of humidifierCatalog.products) {
    entries.push({
      path: `/humidifiers/${p.id}`,
      lastUpdated: humidifierCatalog.lastUpdated,
    });
  }
  for (const p of microwaveCatalog.products) {
    entries.push({
      path: `/microwaves/${p.id}`,
      lastUpdated: microwaveCatalog.lastUpdated,
    });
  }
  for (const p of earbudsCatalog.products) {
    entries.push({
      path: `/earbuds/${p.id}`,
      lastUpdated: earbudsCatalog.lastUpdated,
    });
  }
  for (const p of vacuumCatalog.products) {
    entries.push({
      path: `/vacuums/${p.id}`,
      lastUpdated: vacuumCatalog.lastUpdated,
    });
  }
  for (const p of airconCatalog.products) {
    entries.push({
      path: `/aircons/${p.id}`,
      lastUpdated: airconCatalog.lastUpdated,
    });
  }
  for (const p of airPurifierCatalog.products) {
    entries.push({
      path: `/air-purifiers/${p.id}`,
      lastUpdated: airPurifierCatalog.lastUpdated,
    });
  }
  return entries;
}

function pickRivals<T extends { id: string; upfrontPrice: number }>(
  all: T[],
  current: T,
  sameTypeFn: (item: T) => boolean,
  count = 3
): T[] {
  const others = all.filter((item) => item.id !== current.id);
  const scored = others
    .map((item) => ({
      item,
      sameType: sameTypeFn(item) ? 0 : 1,
      priceDiff: Math.abs(item.upfrontPrice - current.upfrontPrice),
    }))
    .sort((a, b) => {
      if (a.sameType !== b.sameType) return a.sameType - b.sameType;
      return a.priceDiff - b.priceDiff;
    });
  return scored.slice(0, count).map((s) => s.item);
}

export function getProductDetailData(
  category: SimulatorCategory,
  slug: string,
  affiliateConfig: AffiliateConfig
): ProductDetailData | null {
  const meta = MODEL_CATEGORY_META[category];

  if (category === "printers") {
    const product = printerCatalog.products.find((p) => p.id === slug);
    if (!product) return null;
    const rate = printerCatalog.defaultElectricityRate;
    const defParams = {
      years: 3,
      monthlyMonoPages: printerCatalog.defaultSimulation.monthlyMonoPages,
      monthlyColorPages: printerCatalog.defaultSimulation.monthlyColorPages,
      electricityRate: rate,
    };
    const defRes = calculateProductTco(product, defParams);
    const yearsList = [1, 3, 5, 7];
    const scenarioRows: ModelScenarioRow[] = yearsList.map((years) => ({
      years,
      light: calculateProductTco(product, {
        years,
        monthlyMonoPages: 15,
        monthlyColorPages: 5,
        electricityRate: rate,
      }).totalCost,
      standard: calculateProductTco(product, {
        years,
        monthlyMonoPages: 60,
        monthlyColorPages: 40,
        electricityRate: rate,
      }).totalCost,
      heavy: calculateProductTco(product, {
        years,
        monthlyMonoPages: 180,
        monthlyColorPages: 120,
        electricityRate: rate,
      }).totalCost,
    }));
    const rivals = pickRivals(
      printerCatalog.products,
      product,
      (p) => p.inkSystem === product.inkSystem
    ).map((r) => {
      const rRes = calculateProductTco(r, defParams);
      return {
        id: r.id,
        href: `/printers/${r.id}`,
        brand: r.brand,
        name: r.name,
        typeLabel: r.inkSystem === "tank" ? "大容量タンク式" : "カートリッジ式",
        upfrontPrice: r.upfrontPrice,
        totalCost: rRes.totalCost,
        diffFromCurrent: rRes.totalCost - defRes.totalCost,
      };
    });

    return {
      category,
      categoryLabel: meta.label,
      simulatorHref: meta.simulatorHref,
      lastUpdated: printerCatalog.lastUpdated,
      disclaimer: printerCatalog.disclaimer,
      id: product.id,
      brand: product.brand,
      name: product.name,
      typeLabel:
        product.inkSystem === "tank" ? "大容量タンク式" : "カートリッジ式",
      specBadges: [
        product.inkSystem === "tank" ? "大容量タンク" : "カートリッジ",
        `モノクロ ${product.monoCostPerPage}円/枚`,
        `カラー ${product.colorCostPerPage}円/枚`,
      ],
      upfrontPrice: product.upfrontPrice,
      defaultYears: 3,
      defaultTotalCost: defRes.totalCost,
      defaultMonthlyCost: defRes.monthlyAverageCost,
      defaultRunningCost: defRes.totalInkCost,
      runningLabel: "純正インク代",
      defaultElectricityCost: defRes.totalElectricityCost,
      hasElectricity: true,
      frequencyLabels: {
        light: "控えめ（月20枚）",
        standard: "標準（月100枚）",
        heavy: "多め（月300枚）",
      },
      scenarioRows,
      bestFor: product.bestFor,
      cons: product.cons,
      specSourceNote: product.specSourceNote,
      buyerInsights: product.buyerInsights,
      rivals,
      affiliateLinks: buildProductAffiliateLinks(product, affiliateConfig),
    };
  }

  if (category === "humidifiers") {
    const product = humidifierCatalog.products.find((p) => p.id === slug);
    if (!product) return null;
    const rate = humidifierCatalog.defaultElectricityRate;
    const defParams = {
      years: 3,
      dailyHours: humidifierCatalog.defaultSimulation.dailyHours,
      monthsPerYear: humidifierCatalog.defaultSimulation.monthsPerYear,
      runMode: humidifierCatalog.defaultSimulation.runMode,
      electricityRate: rate,
    };
    const defRes = calculateHumidifierTco(product, defParams);
    const scenarioRows: ModelScenarioRow[] = [1, 3, 5, 7].map((years) => ({
      years,
      light: calculateHumidifierTco(product, {
        years,
        dailyHours: 6,
        monthsPerYear: 4,
        runMode: "eco",
        electricityRate: rate,
      }).totalCost,
      standard: calculateHumidifierTco(product, {
        years,
        dailyHours: 8,
        monthsPerYear: 5,
        runMode: "standard",
        electricityRate: rate,
      }).totalCost,
      heavy: calculateHumidifierTco(product, {
        years,
        dailyHours: 16,
        monthsPerYear: 6,
        runMode: "standard",
        electricityRate: rate,
      }).totalCost,
    }));
    const rivals = pickRivals(
      humidifierCatalog.products,
      product,
      (p) => p.humidifierType === product.humidifierType
    ).map((r) => {
      const rRes = calculateHumidifierTco(r, defParams);
      return {
        id: r.id,
        href: `/humidifiers/${r.id}`,
        brand: r.brand,
        name: r.name,
        typeLabel: HUMIDIFIER_TYPE_LABELS[r.humidifierType],
        upfrontPrice: r.upfrontPrice,
        totalCost: rRes.totalCost,
        diffFromCurrent: rRes.totalCost - defRes.totalCost,
      };
    });

    return {
      category,
      categoryLabel: meta.label,
      simulatorHref: meta.simulatorHref,
      lastUpdated: humidifierCatalog.lastUpdated,
      disclaimer: humidifierCatalog.disclaimer,
      id: product.id,
      brand: product.brand,
      name: product.name,
      typeLabel: HUMIDIFIER_TYPE_LABELS[product.humidifierType],
      specBadges: [
        HUMIDIFIER_TYPE_LABELS[product.humidifierType],
        `洋室〜${product.prefabAreaTatami}畳`,
        `標準 ${product.standardPowerWatts}W`,
      ],
      upfrontPrice: product.upfrontPrice,
      defaultYears: 3,
      defaultTotalCost: defRes.totalCost,
      defaultMonthlyCost: defRes.monthlyAverageCost,
      defaultRunningCost: defRes.totalConsumableCost,
      runningLabel: "消耗品費（フィルター等）",
      defaultElectricityCost: defRes.totalElectricityCost,
      hasElectricity: true,
      frequencyLabels: {
        light: "控えめ（6h×4ヶ月/エコ）",
        standard: "標準（8h×5ヶ月）",
        heavy: "多め（16h×6ヶ月）",
      },
      scenarioRows,
      bestFor: product.bestFor,
      cons: product.cons,
      specSourceNote: product.specSourceNote,
      buyerInsights: product.buyerInsights,
      rivals,
      affiliateLinks: buildProductAffiliateLinks(product, affiliateConfig),
    };
  }

  if (category === "microwaves") {
    const product = microwaveCatalog.products.find((p) => p.id === slug);
    if (!product) return null;
    const rate = microwaveCatalog.defaultElectricityRate;
    const defParams = {
      years: 7,
      usageFactor: microwaveCatalog.defaultSimulation.usageFactor,
      electricityRate: rate,
    };
    const defRes = calculateMicrowaveTco(product, defParams);
    const scenarioRows: ModelScenarioRow[] = [1, 3, 5, 7, 10].map((years) => ({
      years,
      light: calculateMicrowaveTco(product, {
        years,
        usageFactor: 0.7,
        electricityRate: rate,
      }).totalCost,
      standard: calculateMicrowaveTco(product, {
        years,
        usageFactor: 1.0,
        electricityRate: rate,
      }).totalCost,
      heavy: calculateMicrowaveTco(product, {
        years,
        usageFactor: 1.5,
        electricityRate: rate,
      }).totalCost,
    }));
    const rivals = pickRivals(
      microwaveCatalog.products,
      product,
      (p) => p.microwaveType === product.microwaveType
    ).map((r) => {
      const rRes = calculateMicrowaveTco(r, defParams);
      return {
        id: r.id,
        href: `/microwaves/${r.id}`,
        brand: r.brand,
        name: r.name,
        typeLabel: MICROWAVE_TYPE_LABELS[r.microwaveType],
        upfrontPrice: r.upfrontPrice,
        totalCost: rRes.totalCost,
        diffFromCurrent: rRes.totalCost - defRes.totalCost,
      };
    });

    return {
      category,
      categoryLabel: meta.label,
      simulatorHref: meta.simulatorHref,
      lastUpdated: microwaveCatalog.lastUpdated,
      disclaimer: microwaveCatalog.disclaimer,
      id: product.id,
      brand: product.brand,
      name: product.name,
      typeLabel: MICROWAVE_TYPE_LABELS[product.microwaveType],
      specBadges: [
        MICROWAVE_TYPE_LABELS[product.microwaveType],
        `庫内 ${product.capacityL}L`,
        `年間 ${product.annualKwh}kWh`,
      ],
      upfrontPrice: product.upfrontPrice,
      defaultYears: 7,
      defaultTotalCost: defRes.totalCost,
      defaultMonthlyCost: defRes.monthlyAverageCost,
      defaultRunningCost: 0,
      runningLabel: "定期消耗品なし",
      defaultElectricityCost: defRes.totalElectricityCost,
      hasElectricity: true,
      frequencyLabels: {
        light: "控えめ（0.7倍）",
        standard: "標準（1.0倍）",
        heavy: "多め（1.5倍）",
      },
      scenarioRows,
      bestFor: product.bestFor,
      cons: product.cons,
      specSourceNote: product.specSourceNote,
      buyerInsights: product.buyerInsights,
      rivals,
      affiliateLinks: buildProductAffiliateLinks(product, affiliateConfig),
    };
  }

  if (category === "earbuds") {
    const product = earbudsCatalog.products.find((p) => p.id === slug);
    if (!product) return null;
    const defParams = {
      years: 4,
      dailyHours: earbudsCatalog.defaultSimulation.dailyHours,
      cycleLife: earbudsCatalog.defaultSimulation.cycleLife,
    };
    const defRes = calculateEarbudsTco(product, defParams);
    const scenarioRows: ModelScenarioRow[] = [1, 3, 4, 5].map((years) => ({
      years,
      light: calculateEarbudsTco(product, {
        years,
        dailyHours: 1.0,
        cycleLife: defParams.cycleLife,
      }).totalCost,
      standard: calculateEarbudsTco(product, {
        years,
        dailyHours: 2.5,
        cycleLife: defParams.cycleLife,
      }).totalCost,
      heavy: calculateEarbudsTco(product, {
        years,
        dailyHours: 5.0,
        cycleLife: defParams.cycleLife,
      }).totalCost,
    }));
    const rivals = pickRivals(
      earbudsCatalog.products,
      product,
      (p) => p.priceTier === product.priceTier
    ).map((r) => {
      const rRes = calculateEarbudsTco(r, defParams);
      return {
        id: r.id,
        href: `/earbuds/${r.id}`,
        brand: r.brand,
        name: r.name,
        typeLabel: EARBUDS_PRICE_TIER_LABELS[r.priceTier],
        upfrontPrice: r.upfrontPrice,
        totalCost: rRes.totalCost,
        diffFromCurrent: rRes.totalCost - defRes.totalCost,
      };
    });

    return {
      category,
      categoryLabel: meta.label,
      simulatorHref: meta.simulatorHref,
      lastUpdated: earbudsCatalog.lastUpdated,
      disclaimer: earbudsCatalog.disclaimer,
      id: product.id,
      brand: product.brand,
      name: product.name,
      typeLabel: EARBUDS_PRICE_TIER_LABELS[product.priceTier],
      specBadges: [
        EARBUDS_PRICE_TIER_LABELS[product.priceTier],
        `単体 ${product.singleBatteryHours}h`,
        `ケース込 ${product.caseBatteryHours}h`,
      ],
      upfrontPrice: product.upfrontPrice,
      defaultYears: 4,
      defaultTotalCost: defRes.totalCost,
      defaultMonthlyCost: defRes.monthlyAverageCost,
      defaultRunningCost: defRes.totalReplacementCost,
      runningLabel: `買い替え想定費（計${defRes.unitsNeeded}台）`,
      defaultElectricityCost: 0,
      hasElectricity: false,
      frequencyLabels: {
        light: "控えめ（1日1h）",
        standard: "標準（1日2.5h）",
        heavy: "多め（1日5h）",
      },
      scenarioRows,
      bestFor: product.bestFor,
      cons: product.cons,
      specSourceNote: product.specSourceNote,
      buyerInsights: product.buyerInsights,
      rivals,
      affiliateLinks: buildProductAffiliateLinks(product, affiliateConfig),
    };
  }

  if (category === "vacuums") {
    const product = vacuumCatalog.products.find((p) => p.id === slug);
    if (!product) return null;
    const rate = vacuumCatalog.defaultElectricityRate;
    const defParams = {
      years: 5,
      minutesPerDay: vacuumCatalog.defaultSimulation.minutesPerDay,
      daysPerWeek: vacuumCatalog.defaultSimulation.daysPerWeek,
      electricityRate: rate,
    };
    const defRes = calculateVacuumTco(product, defParams);
    const scenarioRows: ModelScenarioRow[] = [1, 3, 5, 7].map((years) => ({
      years,
      light: calculateVacuumTco(product, {
        years,
        minutesPerDay: 10,
        daysPerWeek: 2,
        electricityRate: rate,
      }).totalCost,
      standard: calculateVacuumTco(product, {
        years,
        minutesPerDay: 15,
        daysPerWeek: 4,
        electricityRate: rate,
      }).totalCost,
      heavy: calculateVacuumTco(product, {
        years,
        minutesPerDay: 25,
        daysPerWeek: 7,
        electricityRate: rate,
      }).totalCost,
    }));
    const rivals = pickRivals(
      vacuumCatalog.products,
      product,
      (p) => p.collectionType === product.collectionType
    ).map((r) => {
      const rRes = calculateVacuumTco(r, defParams);
      return {
        id: r.id,
        href: `/vacuums/${r.id}`,
        brand: r.brand,
        name: r.name,
        typeLabel: VACUUM_COLLECTION_LABELS[r.collectionType],
        upfrontPrice: r.upfrontPrice,
        totalCost: rRes.totalCost,
        diffFromCurrent: rRes.totalCost - defRes.totalCost,
      };
    });

    return {
      category,
      categoryLabel: meta.label,
      simulatorHref: meta.simulatorHref,
      lastUpdated: vacuumCatalog.lastUpdated,
      disclaimer: vacuumCatalog.disclaimer,
      id: product.id,
      brand: product.brand,
      name: product.name,
      typeLabel: VACUUM_COLLECTION_LABELS[product.collectionType],
      specBadges: [
        VACUUM_COLLECTION_LABELS[product.collectionType],
        `標準質量 ${product.stickWeightKg}kg`,
        `最長 ${product.runtimeMinutes}分`,
      ],
      upfrontPrice: product.upfrontPrice,
      defaultYears: 5,
      defaultTotalCost: defRes.totalCost,
      defaultMonthlyCost: defRes.monthlyAverageCost,
      defaultRunningCost: defRes.totalConsumableCost,
      runningLabel: "紙パック・消耗品費",
      defaultElectricityCost: defRes.totalElectricityCost,
      hasElectricity: true,
      frequencyLabels: {
        light: "控えめ（10分×週2）",
        standard: "標準（15分×週4）",
        heavy: "多め（25分×毎日）",
      },
      scenarioRows,
      bestFor: product.bestFor,
      cons: product.cons,
      specSourceNote: product.specSourceNote,
      buyerInsights: product.buyerInsights,
      rivals,
      affiliateLinks: buildProductAffiliateLinks(product, affiliateConfig),
    };
  }

  if (category === "aircons") {
    const product = airconCatalog.products.find((p) => p.id === slug);
    if (!product) return null;
    const rate = airconCatalog.defaultElectricityRate;
    const defParams = {
      years: 10,
      usageFactor: airconCatalog.defaultSimulation.usageFactor,
      electricityRate: rate,
      includeInstallFee: airconCatalog.defaultSimulation.includeInstallFee,
      installFeeAmount: airconCatalog.defaultSimulation.installFeeAmount,
    };
    const defRes = calculateAirconTco(product, defParams);
    const scenarioRows: ModelScenarioRow[] = [1, 3, 5, 10].map((years) => ({
      years,
      light: calculateAirconTco(product, {
        ...defParams,
        years,
        usageFactor: 0.7,
      }).totalCost,
      standard: calculateAirconTco(product, {
        ...defParams,
        years,
        usageFactor: 1.0,
      }).totalCost,
      heavy: calculateAirconTco(product, {
        ...defParams,
        years,
        usageFactor: 1.4,
      }).totalCost,
    }));
    const rivals = pickRivals(
      airconCatalog.products,
      product,
      (p) => p.roomSizeTatami === product.roomSizeTatami
    ).map((r) => {
      const rRes = calculateAirconTco(r, defParams);
      return {
        id: r.id,
        href: `/aircons/${r.id}`,
        brand: r.brand,
        name: r.name,
        typeLabel: `${r.roomSizeTatami}畳用`,
        upfrontPrice: r.upfrontPrice,
        totalCost: rRes.totalCost,
        diffFromCurrent: rRes.totalCost - defRes.totalCost,
      };
    });

    return {
      category,
      categoryLabel: meta.label,
      simulatorHref: meta.simulatorHref,
      lastUpdated: airconCatalog.lastUpdated,
      disclaimer: airconCatalog.disclaimer,
      id: product.id,
      brand: product.brand,
      name: product.name,
      typeLabel: `${product.roomSizeTatami}畳用`,
      specBadges: [
        `${product.roomSizeTatami}畳用`,
        `JIS期間 ${product.annualKwh}kWh`,
        `APF ${product.apf}`,
      ],
      upfrontPrice: product.upfrontPrice,
      defaultYears: 10,
      defaultTotalCost: defRes.totalCost,
      defaultMonthlyCost: defRes.monthlyAverageCost,
      defaultRunningCost: defRes.installCost,
      runningLabel: "標準取付工事費目安",
      defaultElectricityCost: defRes.totalElectricityCost,
      hasElectricity: true,
      frequencyLabels: {
        light: "控えめ（0.7倍）",
        standard: "標準（1.0倍）",
        heavy: "多め（1.4倍）",
      },
      scenarioRows,
      bestFor: product.bestFor,
      cons: product.cons,
      specSourceNote: product.specSourceNote,
      buyerInsights: product.buyerInsights,
      rivals,
      affiliateLinks: buildProductAffiliateLinks(product, affiliateConfig),
    };
  }

  if (category === "air-purifiers") {
    const product = airPurifierCatalog.products.find((p) => p.id === slug);
    if (!product) return null;
    const rate = airPurifierCatalog.defaultElectricityRate;
    const defParams = {
      years: 5,
      mode: airPurifierCatalog.defaultSimulation.mode,
      dailyHours: airPurifierCatalog.defaultSimulation.dailyHours,
      electricityRate: rate,
    };
    const defRes = calculateAirPurifierTco(product, defParams);
    const scenarioRows: ModelScenarioRow[] = [1, 3, 5, 7].map((years) => ({
      years,
      light: calculateAirPurifierTco(product, {
        years,
        mode: "silent",
        dailyHours: 8,
        electricityRate: rate,
      }).totalCost,
      standard: calculateAirPurifierTco(product, {
        years,
        mode: "standard",
        dailyHours: 16,
        electricityRate: rate,
      }).totalCost,
      heavy: calculateAirPurifierTco(product, {
        years,
        mode: "standard",
        dailyHours: 24,
        electricityRate: rate,
      }).totalCost,
    }));
    const rivals = pickRivals(
      airPurifierCatalog.products,
      product,
      (p) => p.roomClass === product.roomClass
    ).map((r) => {
      const rRes = calculateAirPurifierTco(r, defParams);
      return {
        id: r.id,
        href: `/air-purifiers/${r.id}`,
        brand: r.brand,
        name: r.name,
        typeLabel: AIR_PURIFIER_ROOM_CLASS_LABELS[r.roomClass],
        upfrontPrice: r.upfrontPrice,
        totalCost: rRes.totalCost,
        diffFromCurrent: rRes.totalCost - defRes.totalCost,
      };
    });

    return {
      category,
      categoryLabel: meta.label,
      simulatorHref: meta.simulatorHref,
      lastUpdated: airPurifierCatalog.lastUpdated,
      disclaimer: airPurifierCatalog.disclaimer,
      id: product.id,
      brand: product.brand,
      name: product.name,
      typeLabel: `${AIR_PURIFIER_ROOM_CLASS_LABELS[product.roomClass]} / ${AIR_PURIFIER_TYPE_LABELS[product.purifierType]}`,
      specBadges: [
        `最大${product.maxAreaTatami}畳`,
        AIR_PURIFIER_TYPE_LABELS[product.purifierType],
        `標準 ${product.powerWattsStandard}W`,
      ],
      upfrontPrice: product.upfrontPrice,
      defaultYears: 5,
      defaultTotalCost: defRes.totalCost,
      defaultMonthlyCost: defRes.monthlyAverageCost,
      defaultRunningCost: defRes.totalConsumableCost,
      runningLabel: "消耗品費（フィルター等）",
      defaultElectricityCost: defRes.totalElectricityCost,
      hasElectricity: true,
      frequencyLabels: {
        light: "控えめ（8h・静音）",
        standard: "標準（16h・標準）",
        heavy: "多め（24h・標準）",
      },
      scenarioRows,
      bestFor: product.bestFor,
      cons: product.cons,
      specSourceNote: `${product.consumableNote} ／ ${product.specSourceNote}`,
      buyerInsights: product.buyerInsights,
      rivals,
      affiliateLinks: buildProductAffiliateLinks(product, affiliateConfig),
    };
  }

  return null;
}
