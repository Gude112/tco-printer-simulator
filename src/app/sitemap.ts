import type { MetadataRoute } from "next";
import airconCatalogJson from "@/data/aircons.json";
import airPurifierCatalogJson from "@/data/airPurifiers.json";
import earbudsCatalogJson from "@/data/earbuds.json";
import humidifierCatalogJson from "@/data/humidifiers.json";
import microwaveCatalogJson from "@/data/microwaves.json";
import printerCatalogJson from "@/data/printers.json";
import vacuumCatalogJson from "@/data/vacuums.json";
import { getRuntimeSiteUrl } from "@/config/runtime";
import { getCompareCatalogLastUpdated, getComparePages } from "@/lib/compare";
import { getAllModelSitemapEntries } from "@/lib/productDetail";
import type { AirconCatalog } from "@/types/aircon";
import type { AirPurifierCatalog } from "@/types/airPurifier";
import type { EarbudsCatalog } from "@/types/earbuds";
import type { HumidifierCatalog } from "@/types/humidifier";
import type { MicrowaveCatalog } from "@/types/microwave";
import type { PrinterCatalog } from "@/types/product";
import type { VacuumCatalog } from "@/types/vacuum";

export const dynamic = "force-dynamic";

const airconCatalog = airconCatalogJson as AirconCatalog;
const airPurifierCatalog = airPurifierCatalogJson as AirPurifierCatalog;
const printerCatalog = printerCatalogJson as PrinterCatalog;
const humidifierCatalog = humidifierCatalogJson as HumidifierCatalog;
const microwaveCatalog = microwaveCatalogJson as MicrowaveCatalog;
const earbudsCatalog = earbudsCatalogJson as EarbudsCatalog;
const vacuumCatalog = vacuumCatalogJson as VacuumCatalog;

interface SitemapCategoryEntry {
  path: string;
  lastUpdated: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}

const SITEMAP_CATEGORIES: SitemapCategoryEntry[] = [
  {
    path: "/",
    lastUpdated: printerCatalog.lastUpdated,
    changeFrequency: "monthly",
    priority: 1,
  },
  {
    path: "/humidifiers",
    lastUpdated: humidifierCatalog.lastUpdated,
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    path: "/microwaves",
    lastUpdated: microwaveCatalog.lastUpdated,
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    path: "/earbuds",
    lastUpdated: earbudsCatalog.lastUpdated,
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    path: "/vacuums",
    lastUpdated: vacuumCatalog.lastUpdated,
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    path: "/aircons",
    lastUpdated: airconCatalog.lastUpdated,
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    path: "/air-purifiers",
    lastUpdated: airPurifierCatalog.lastUpdated,
    changeFrequency: "monthly",
    priority: 0.9,
  },
];

function parseLastModified(value: string): Date {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getRuntimeSiteUrl().replace(/\/+$/, "");
  const compareLastUpdated = parseLastModified(getCompareCatalogLastUpdated());

  const categoryEntries: MetadataRoute.Sitemap = SITEMAP_CATEGORIES.map(
    (entry) => ({
      url: `${siteUrl}${entry.path}`,
      lastModified: parseLastModified(entry.lastUpdated),
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
    })
  );

  const compareEntries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/diagnosis`,
      lastModified: compareLastUpdated,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${siteUrl}/compare`,
      lastModified: compareLastUpdated,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    ...getComparePages().map((page) => ({
      url: `${siteUrl}/compare/${page.slug}`,
      lastModified: compareLastUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];

  const modelEntries: MetadataRoute.Sitemap = getAllModelSitemapEntries().map(
    (entry) => ({
      url: `${siteUrl}${entry.path}`,
      lastModified: parseLastModified(entry.lastUpdated),
      changeFrequency: "monthly",
      priority: 0.7,
    })
  );

  return [...categoryEntries, ...compareEntries, ...modelEntries];
}
