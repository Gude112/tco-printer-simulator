import type { EarbudsSimulationParams } from "@/types/earbuds";
import type { HumidifierSimulationParams } from "@/types/humidifier";
import type { MicrowaveSimulationParams } from "@/types/microwave";
import type { SimulationParams } from "@/types/product";
import type { VacuumSimulationParams } from "@/types/vacuum";

export type CompareCategorySlug =
  | "printers"
  | "humidifiers"
  | "microwaves"
  | "earbuds"
  | "vacuums";

export interface CompareFaqItem {
  question: string;
  answer: string;
}

export interface ComparePageBase {
  slug: string;
  category: CompareCategorySlug;
  title: string;
  metaTitle: string;
  metaDescription: string;
  badgeLabel: string;
  summary: string;
  keyTakeaways: string[];
  productIds: string[];
  assumptions: string[];
  caveats: string[];
  ctaLabel: string;
  ctaHref: string;
  faqs: CompareFaqItem[];
}

export type ComparePageEntry =
  | (ComparePageBase & {
      category: "printers";
      params: SimulationParams;
      secondaryYears?: number;
    })
  | (ComparePageBase & {
      category: "humidifiers";
      params: HumidifierSimulationParams;
      secondaryYears?: number;
    })
  | (ComparePageBase & {
      category: "microwaves";
      params: MicrowaveSimulationParams;
      secondaryYears?: number;
    })
  | (ComparePageBase & {
      category: "earbuds";
      params: EarbudsSimulationParams;
      secondaryYears?: number;
    })
  | (ComparePageBase & {
      category: "vacuums";
      params: VacuumSimulationParams;
      secondaryYears?: number;
    });

export interface ComparePageCatalog {
  lastUpdated: string;
  pages: ComparePageEntry[];
}

export interface CompareRow {
  productId: string;
  name: string;
  brand: string;
  typeLabel: string;
  upfrontCost: number;
  runningCost: number;
  runningCostLabel: string;
  electricityCost: number;
  hasElectricity: boolean;
  totalCost: number;
  monthlyAverageCost: number;
  annualAverageCost: number;
  secondaryTotalCost?: number;
  detailNote: string;
  amazonUrl: string;
  rakutenUrl: string;
  yahooUrl: string;
}

export interface ComputedComparePage {
  entry: ComparePageEntry;
  categoryLabel: string;
  lastUpdated: string;
  conditionSummary: string;
  primaryYears: number;
  secondaryYears?: number;
  rows: CompareRow[];
  cheapestRow: CompareRow;
  mostExpensiveRow: CompareRow;
  diffFromCheapestToHighest: number;
}
