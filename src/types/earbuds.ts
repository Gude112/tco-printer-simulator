import type { AffiliateLinkOverrides, BuyerInsights } from "@/types/product";

export type EarbudsFormFactor = "canal" | "inner_ear" | "open_ear";

export type EarbudsPriceTier = "all" | "over10k" | "under10k";

export interface EarbudsProduct {
  id: string;
  name: string;
  brand: string;
  searchKeyword?: string;
  imageUrl?: string;
  priceTier: "over10k" | "under10k";
  rankInTier: number;
  formFactor: EarbudsFormFactor;
  upfrontPrice: number;
  singleBatteryHours: number;
  caseBatteryHours: number;
  hasAnc: boolean;
  supportsLdac: boolean;
  ipRating: string;
  ipLevel: number;
  supportsMultipoint: boolean;
  supportsWirelessCharging: boolean;
  codecs: string;
  earbudWeightG: number;
  bestFor: string[];
  cons: string[];
  buyerInsights?: BuyerInsights;
  affiliateLinks?: AffiliateLinkOverrides;
  specSourceNote: string;
}

export interface EarbudsDefaultSimulation {
  years: number;
  dailyHours: number;
  cycleLife: number;
}

export interface EarbudsCatalog {
  category: string;
  categorySlug: string;
  lastUpdated: string;
  defaultSimulation: EarbudsDefaultSimulation;
  disclaimer: string;
  products: EarbudsProduct[];
}

export interface EarbudsSimulationParams {
  years: number;
  dailyHours: number;
  cycleLife: number;
}

export interface EarbudsFilters {
  priceTier: EarbudsPriceTier;
  formFactor: "all" | EarbudsFormFactor;
  requiresAnc: boolean;
  requiresLdac: boolean;
  requiresHighIp: boolean;
}

export interface EarbudsTcoBreakdown {
  product: EarbudsProduct;
  upfrontCost: number;
  cyclesPerYear: number;
  estimatedLifespanYears: number;
  unitsNeeded: number;
  replacementCount: number;
  totalReplacementCost: number;
  totalCost: number;
  monthlyAverageCost: number;
  costPerHour: number;
  upfrontRatio: number;
  replacementRatio: number;
}
