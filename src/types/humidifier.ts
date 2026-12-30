import type { AffiliateLinkOverrides, BuyerInsights } from "@/types/product";

export type HumidifierType =
  | "steam"
  | "hybrid"
  | "evaporative"
  | "ultrasonic";

export type HumidifierRunMode = "standard" | "eco";

export interface HumidifierProduct {
  id: string;
  name: string;
  brand: string;
  searchKeyword?: string;
  imageUrl?: string;
  humidifierType: HumidifierType;
  humidificationMlPerHour: number;
  tankCapacityL: number;
  woodAreaTatami: number;
  prefabAreaTatami: number;
  upfrontPrice: number;
  standardPowerWatts: number;
  ecoPowerWatts: number;
  standbyPowerWatts: number;
  annualConsumableCost: number;
  consumableNote: string;
  filterFree: boolean;
  topFill: boolean;
  minNoiseDb: number;
  dimensionsMm: string;
  weightKg: number;
  maintenanceNote: string;
  bestFor: string[];
  cons: string[];
  buyerInsights?: BuyerInsights;
  affiliateLinks?: AffiliateLinkOverrides;
  specSourceNote: string;
}

export interface HumidifierDefaultSimulation {
  years: number;
  dailyHours: number;
  monthsPerYear: number;
  runMode: HumidifierRunMode;
}

export interface HumidifierCatalog {
  category: string;
  categorySlug: string;
  lastUpdated: string;
  defaultElectricityRate: number;
  defaultSimulation: HumidifierDefaultSimulation;
  disclaimer: string;
  products: HumidifierProduct[];
}

export interface HumidifierSimulationParams {
  years: number;
  dailyHours: number;
  monthsPerYear: number;
  runMode: HumidifierRunMode;
  electricityRate: number;
}

export interface HumidifierFilters {
  maxUpfrontPrice: number | null;
  humidifierType: "all" | HumidifierType;
  minPrefabTatami: number | null;
  requiresFilterFree: boolean;
  requiresTopFill: boolean;
}

export interface HumidifierTcoBreakdown {
  product: HumidifierProduct;
  upfrontCost: number;
  annualConsumableCost: number;
  totalConsumableCost: number;
  activePowerWattsUsed: number;
  annualActiveHours: number;
  annualActiveKwh: number;
  annualElectricityCost: number;
  totalElectricityCost: number;
  totalCost: number;
  monthlyAverageCost: number;
  upfrontRatio: number;
  consumableRatio: number;
  electricityRatio: number;
}
