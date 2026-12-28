import type { MetadataRoute } from "next";
import catalogJson from "@/data/printers.json";
import { getRuntimeSiteUrl } from "@/config/runtime";
import type { PrinterCatalog } from "@/types/product";

export const dynamic = "force-dynamic";

const catalog = catalogJson as PrinterCatalog;

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getRuntimeSiteUrl().replace(/\/+$/, "");
  const lastModified = new Date(catalog.lastUpdated);

  const validLastModified = Number.isNaN(lastModified.getTime())
    ? new Date()
    : lastModified;

  return [
    {
      url: `${siteUrl}/`,
      lastModified: validLastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteUrl}/humidifiers`,
      lastModified: validLastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];
}
