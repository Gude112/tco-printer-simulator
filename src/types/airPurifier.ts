import type { AffiliateLinkOverrides, BuyerInsights } from "@/types/product";

export type AirPurifierRoomClass = "compact" | "large";

export type AirPurifierRoomClassFilter = "all" | AirPurifierRoomClass;

export type AirPurifierType =
  | "standard"
  | "humidifying"
  | "deodorizer"
  | "fan_heater";

export type AirPurifierMode = "silent" | "standard" | "turbo";

export interface AirPurifierProduct {
  id: string;
  name: string;
  brand: string;
  searchKeyword?: string;
  imageUrl?: string;
  roomClass: AirPurifierRoomClass;
  rankInClass: number;
  maxAreaTatami: number;
  areaStandardNote?: string;
  purifierType: AirPurifierType;
  filterTypeLabel: string;
  filterLifeYears: number | null;
  hasHumidifier: boolean;
  tankCapacityL: number | null;
  releaseYear: number;
  upfrontPrice: number;
  /** 運転モード別消費電力（W） */
  powerWattsSilent: number;
  powerWattsStandard: number;
  powerWattsTurbo: number;
  /** 年間消耗品費目安（純正フィルター交換目安÷寿命 等・円） */
  annualConsumableCost: number;
  consumableNote: string;
  bestFor: string[];
  cons: string[];
  buyerInsights?: BuyerInsights;
  affiliateLinks?: AffiliateLinkOverrides;
  specSourceNote: string;
}

export interface AirPurifierDefaultSimulation {
  years: number;
  mode: AirPurifierMode;
  dailyHours: number;
}

export interface AirPurifierCatalog {
  category: string;
  categorySlug: string;
  lastUpdated: string;
  defaultElectricityRate: number;
  defaultSimulation: AirPurifierDefaultSimulation;
  disclaimer: string;
  products: AirPurifierProduct[];
}

export interface AirPurifierSimulationParams {
  years: number;
  mode: AirPurifierMode;
  dailyHours: number;
  electricityRate: number;
}

export interface AirPurifierFilters {
  roomClass: AirPurifierRoomClassFilter;
  purifierType: "all" | AirPurifierType;
  longLifeFilterOnly: boolean;
}

export interface AirPurifierTcoBreakdown {
  product: AirPurifierProduct;
  upfrontCost: number;
  activeWatts: number;
  annualElectricityCost: number;
  totalElectricityCost: number;
  annualConsumableCost: number;
  totalConsumableCost: number;
  totalCost: number;
  monthlyAverageCost: number;
  annualAverageCost: number;
  upfrontRatio: number;
  consumableRatio: number;
  electricityRatio: number;
}
