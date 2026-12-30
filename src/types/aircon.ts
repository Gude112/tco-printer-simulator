import type { AffiliateLinkOverrides, BuyerInsights } from "@/types/product";

export type AirconRoomSize = 6 | 10 | 14;

export type AirconRoomSizeFilter = "all" | AirconRoomSize;

export interface AirconProduct {
  id: string;
  name: string;
  brand: string;
  searchKeyword?: string;
  imageUrl?: string;
  roomSizeTatami: AirconRoomSize;
  rankInSize: number;
  modelYear: number;
  voltage: "100V" | "200V";
  plugType: string;
  upfrontPrice: number;
  /** JIS C 9612:2013 期間消費電力量（kWh/年） */
  annualKwh: number;
  /** 通年エネルギー消費効率（APF） */
  apf: number;
  /** 2027年度目標 省エネ基準達成率（%） */
  energyAchievementPct: number;
  /** フィルター自動お掃除機能の有無 */
  hasAutoClean: boolean;
  /** 寒冷地仕様かどうか */
  isColdClimate?: boolean;
  bestFor: string[];
  cons: string[];
  buyerInsights?: BuyerInsights;
  affiliateLinks?: AffiliateLinkOverrides;
  specSourceNote: string;
}

export interface AirconDefaultSimulation {
  years: number;
  usageFactor: number;
  includeInstallFee: boolean;
  installFeeAmount: number;
}

export interface AirconCatalog {
  category: string;
  categorySlug: string;
  lastUpdated: string;
  defaultElectricityRate: number;
  defaultSimulation: AirconDefaultSimulation;
  disclaimer: string;
  products: AirconProduct[];
}

export interface AirconSimulationParams {
  years: number;
  usageFactor: number;
  electricityRate: number;
  includeInstallFee: boolean;
  installFeeAmount: number;
}

export interface AirconFilters {
  roomSize: AirconRoomSizeFilter;
  requiresAutoClean: boolean;
  requiresEnergyStar100: boolean;
}

export interface AirconTcoBreakdown {
  product: AirconProduct;
  upfrontCost: number;
  installCost: number;
  adjustedAnnualKwh: number;
  annualElectricityCost: number;
  totalElectricityCost: number;
  totalCost: number;
  monthlyAverageCost: number;
  upfrontRatio: number;
  installRatio: number;
  electricityRatio: number;
}
