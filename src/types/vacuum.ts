import type { AffiliateLinkOverrides, BuyerInsights } from "@/types/product";

export type VacuumCollectionType = "cyclone" | "paper_pack";

export type VacuumPriceTier = "all" | "over10k" | "under10k";

export interface VacuumProduct {
  id: string;
  name: string;
  brand: string;
  searchKeyword?: string;
  imageUrl?: string;
  priceTier: "over10k" | "under10k";
  rankInTier: number;
  collectionType: VacuumCollectionType;
  upfrontPrice: number;
  stickWeightKg: number;
  runtimeMinutes: number;
  chargeHours: number;
  kwhPerCharge: number;
  annualConsumableCost: number;
  consumableNote: string;
  hasAutoEmptyDock: boolean;
  hasLedLight: boolean;
  bestFor: string[];
  cons: string[];
  buyerInsights?: BuyerInsights;
  affiliateLinks?: AffiliateLinkOverrides;
  specSourceNote: string;
}

export interface VacuumDefaultSimulation {
  years: number;
  minutesPerDay: number;
  daysPerWeek: number;
}

export interface VacuumCatalog {
  category: string;
  categorySlug: string;
  lastUpdated: string;
  defaultElectricityRate: number;
  defaultSimulation: VacuumDefaultSimulation;
  disclaimer: string;
  products: VacuumProduct[];
}

export interface VacuumSimulationParams {
  years: number;
  minutesPerDay: number;
  daysPerWeek: number;
  electricityRate: number;
}

export interface VacuumFilters {
  priceTier: VacuumPriceTier;
  collectionType: "all" | VacuumCollectionType;
  requiresLightweight: boolean;
  requiresAutoEmptyDock: boolean;
}

export interface VacuumTcoBreakdown {
  product: VacuumProduct;
  upfrontCost: number;
  annualCleaningHours: number;
  annualCharges: number;
  annualElectricityKwh: number;
  totalElectricityCost: number;
  annualConsumableCost: number;
  totalConsumableCost: number;
  totalCost: number;
  monthlyAverageCost: number;
  upfrontRatio: number;
  consumableRatio: number;
  electricityRatio: number;
}
