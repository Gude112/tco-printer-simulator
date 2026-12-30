import type { Metadata } from "next";
import catalogJson from "@/data/printers.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { TcoSimulatorApp } from "@/components/TcoSimulatorApp";
import {
  buildOgImagePath,
  parsePrinterSearchParams,
  type RawSearchParams,
} from "@/lib/shareQuery";
import { formatYen, rankProductsByTco } from "@/lib/tco";
import type { PrinterCatalog, SimulationParams } from "@/types/product";

export const dynamic = "force-dynamic";

const catalog = catalogJson as PrinterCatalog;

const defaultTitle =
  "【2026年最新】プリンター20機種の3年実質総額・インク代・電気代比較（TCO試算）｜家電TCO検証ラボ";
const defaultDescription =
  "家庭用・SOHO向けプリンター複合機20機種を、本体価格だけでなく純正インク代・電気代込みの3年・5年実質総額（TCO）で自動比較。印刷枚数に合う最安機種がすぐわかります。";

function getDefaultPrinterParams(): SimulationParams {
  return {
    monthlyMonoPages: catalog.defaultSimulation.monthlyMonoPages,
    monthlyColorPages: catalog.defaultSimulation.monthlyColorPages,
    years: catalog.defaultSimulation.years,
    electricityRate: catalog.defaultElectricityRate,
  };
}

interface HomePageProps {
  searchParams?: RawSearchParams;
}

export function generateMetadata({ searchParams }: HomePageProps): Metadata {
  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  const { params, hasQuery } = parsePrinterSearchParams(
    searchParams,
    getDefaultPrinterParams()
  );

  let ogImage = buildOgImagePath("printers");
  let ogTitle = defaultTitle;
  let ogDescription = defaultDescription;

  if (hasQuery) {
    const [top] = rankProductsByTco(catalog.products, params);
    if (top) {
      const totalMonthly = params.monthlyMonoPages + params.monthlyColorPages;
      const cond = `条件：月${totalMonthly}枚・${params.years}年間・電気代${params.electricityRate}円/kWh`;
      const total = `約${formatYen(top.totalCost)}`;
      ogImage = buildOgImagePath("printers", {
        cond,
        top: `${top.product.brand} ${top.product.name}`,
        total,
        sub: "本体＋インク代＋電気代",
      });
      ogTitle = `最安は「${top.product.name}」${total}（月${totalMonthly}枚・${params.years}年）｜家電TCO検証ラボ`;
      ogDescription = `月${totalMonthly}枚・${params.years}年間の試算結果：最安は${top.product.brand} ${top.product.name}（実質総額${total}）。${defaultDescription}`;
    }
  }

  return {
    metadataBase,
    title: defaultTitle,
    description: defaultDescription,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: ogTitle,
      description: ogDescription,
      url: "/",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: [ogImage],
    },
  };
}

export default function HomePage({ searchParams }: HomePageProps) {
  const runtimeConfig = getServerRuntimeConfig();
  const { params, hasQuery } = parsePrinterSearchParams(
    searchParams,
    getDefaultPrinterParams()
  );

  return (
    <TcoSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
      initialParams={hasQuery ? params : undefined}
    />
  );
}
