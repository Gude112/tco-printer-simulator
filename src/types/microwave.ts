import type { AffiliateLinkOverrides, BuyerInsights } from "@/types/product";

export type MicrowaveType = "single" | "oven" | "steam";

export type MicrowaveCapacityRange = "all" | "under20" | "21to27" | "30plus";

export interface MicrowaveProduct {
  id: string;
  name: string;
  brand: string;
  searchKeyword?: string;
  imageUrl?: string;
  microwaveType: MicrowaveType;
  capacityL: number;
  isTwoTier: boolean;
  upfrontPrice: number;
  annualKwh: number;
  rangePowerWatts: number;
  ovenPowerWatts: number | null;
  maxOvenTempC: number | null;
  dimensionsMm: string;
  weightKg: number;
  sensorType: string;
  maintenanceNote: string;
  bestFor: string[];
  cons: string[];
  buyerInsights?: BuyerInsights;
  affiliateLinks?: AffiliateLinkOverrides;
  specSourceNote: string;
}

export interface MicrowaveDefaultSimulation {
  years: number;
  usageFactor: number;
}

export interface MicrowaveCatalog {
  category: string;
  categorySlug: string;
  lastUpdated: string;
  defaultElectricityRate: number;
  defaultSimulation: MicrowaveDefaultSimulation;
  disclaimer: string;
  products: MicrowaveProduct[];
}

export interface MicrowaveSimulationParams {
  years: number;
  usageFactor: number;
  electricityRate: number;
}

export interface MicrowaveFilters {
  maxUpfrontPrice: number | null;
  microwaveType: "all" | MicrowaveType;
  capacityRange: MicrowaveCapacityRange;
  requiresTwoTier: boolean;
}

export interface MicrowaveTcoBreakdown {
  product: MicrowaveProduct;
  upfrontCost: number;
  adjustedAnnualKwh: number;
  annualElectricityCost: number;
  totalElectricityCost: number;
  totalCost: number;
  monthlyAverageCost: number;
  upfrontRatio: number;
  electricityRatio: number;
}
