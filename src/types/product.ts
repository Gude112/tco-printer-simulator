export type InkSystem =
  | "tank"
  | "cartridge_high_capacity"
  | "cartridge_standard";

export interface AffiliateLinks {
  amazon: string;
  rakuten: string;
  yahoo?: string;
}

export interface AffiliateLinkOverrides {
  amazon?: string;
  rakuten?: string;
  yahoo?: string;
}

export interface ResolvedAffiliateLinks {
  amazon: string;
  rakuten: string;
  yahoo: string;
}

export interface BuyerInsights {
  praisePoints: string[];
  regretPoints: string[];
  checkBeforeBuy: string;
}

export interface PrinterProduct {
  id: string;
  name: string;
  brand: string;
  searchKeyword?: string;
  imageUrl?: string;
  inkSystem: InkSystem;
  inkModel: string;
  maxPaperSize: string;
  supportsA3: boolean;
  autoDuplex: boolean;
  hasAdf: boolean;
  upfrontPrice: number;
  monoCostPerPage: number;
  colorCostPerPage: number;
  monoSpeedIpm: number;
  colorSpeedIpm: number;
  activePowerWatts: number;
  standbyPowerWatts: number;
  dimensionsMm: string;
  weightKg: number;
  maintenanceNote: string;
  bestFor: string[];
  cons: string[];
  buyerInsights?: BuyerInsights;
  affiliateLinks?: AffiliateLinkOverrides;
  specSourceNote: string;
}

export interface DefaultSimulation {
  years: number;
  monthlyMonoPages: number;
  monthlyColorPages: number;
}

export interface PrinterCatalog {
  category: string;
  categorySlug: string;
  lastUpdated: string;
  defaultElectricityRate: number;
  defaultSimulation: DefaultSimulation;
  disclaimer: string;
  products: PrinterProduct[];
}

export interface SimulationParams {
  years: number;
  monthlyMonoPages: number;
  monthlyColorPages: number;
  electricityRate: number;
}

export interface ProductFilters {
  maxUpfrontPrice: number | null;
  requiresA3: boolean;
  requiresAutoDuplex: boolean;
  requiresAdf: boolean;
  inkSystem: "all" | InkSystem;
}

export interface TcoBreakdown {
  product: PrinterProduct;
  upfrontCost: number;
  annualMonoInkCost: number;
  annualColorInkCost: number;
  annualInkCost: number;
  totalInkCost: number;
  annualActiveHours: number;
  annualStandbyHours: number;
  annualActiveKwh: number;
  annualStandbyKwh: number;
  annualElectricityCost: number;
  totalElectricityCost: number;
  totalCost: number;
  monthlyAverageCost: number;
  upfrontRatio: number;
  inkRatio: number;
  electricityRatio: number;
}

import type { AirconSimulationParams } from "@/types/aircon";
import type { EarbudsSimulationParams } from "@/types/earbuds";
import type { HumidifierSimulationParams } from "@/types/humidifier";
import type { MicrowaveSimulationParams } from "@/types/microwave";
import type { VacuumSimulationParams } from "@/types/vacuum";

export interface SavedComparison {
  id: string;
  createdAt: string;
  categorySlug: string;
  productId: string;
  productName: string;
  brand: string;
  params?: SimulationParams;
  humidifierParams?: HumidifierSimulationParams;
  microwaveParams?: MicrowaveSimulationParams;
  earbudsParams?: EarbudsSimulationParams;
  vacuumParams?: VacuumSimulationParams;
  airconParams?: AirconSimulationParams;
  paramsSummary?: string;
  consumableLabel?: string;
  upfrontCost: number;
  totalInkCost: number;
  totalElectricityCost: number;
  totalCost: number;
  monthlyAverageCost: number;
  affiliateLinks: AffiliateLinks;
  specSourceNote: string;
}
