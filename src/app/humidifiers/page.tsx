import type { Metadata } from "next";
import humidifierCatalogJson from "@/data/humidifiers.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { HumidifierSimulatorApp } from "@/components/HumidifierSimulatorApp";
import {
  HUMIDIFIER_RUN_MODE_LABELS,
  rankHumidifiersByTco,
} from "@/lib/humidifierTco";
import {
  buildOgImagePath,
  parseHumidifierSearchParams,
  type RawSearchParams,
} from "@/lib/shareQuery";
import { formatYen } from "@/lib/tco";
import type {
  HumidifierCatalog,
  HumidifierSimulationParams,
} from "@/types/humidifier";

export const dynamic = "force-dynamic";

const catalog = humidifierCatalogJson as HumidifierCatalog;

const pageTitle =
  "【2026年最新】加湿器20機種の3年実質総額・電気代・消耗品込み比較（TCO試算）｜家電TCO検証ラボ";
const pageDescription =
  "スチーム式・ハイブリッド式・気化式・超音波式の人気加湿器20機種を、本体価格＋電気代＋フィルター等消耗品込みの3年・5年実質総額（TCO）で比較。使い方に合う最安モデルを自動試算します。";

function getDefaultParams(): HumidifierSimulationParams {
  return {
    years: catalog.defaultSimulation.years,
    dailyHours: catalog.defaultSimulation.dailyHours,
    monthsPerYear: catalog.defaultSimulation.monthsPerYear,
    runMode: catalog.defaultSimulation.runMode,
    electricityRate: catalog.defaultElectricityRate,
  };
}

interface HumidifiersPageProps {
  searchParams?: RawSearchParams;
}

export function generateMetadata({
  searchParams,
}: HumidifiersPageProps): Metadata {
  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  const { params, hasQuery } = parseHumidifierSearchParams(
    searchParams,
    getDefaultParams()
  );

  let ogImage = buildOgImagePath("humidifiers");
  let ogTitle = pageTitle;
  let ogDescription = pageDescription;

  if (hasQuery) {
    const [top] = rankHumidifiersByTco(catalog.products, params);
    if (top) {
      const modeLabel = HUMIDIFIER_RUN_MODE_LABELS[params.runMode];
      const cond = `条件：1日${params.dailyHours}時間×年${params.monthsPerYear}ヶ月・${params.years}年間（${modeLabel}）`;
      const total = `約${formatYen(top.totalCost)}`;
      ogImage = buildOgImagePath("humidifiers", {
        cond,
        top: `${top.product.brand} ${top.product.name}`,
        total,
        sub: "本体＋電気代＋消耗品費",
      });
      ogTitle = `最安は「${top.product.brand} ${top.product.name}」${total}（${params.years}年間）｜家電TCO検証ラボ`;
      ogDescription = `${cond}の試算結果：最安は${top.product.brand} ${top.product.name}（実質総額${total}）。${pageDescription}`;
    }
  }

  return {
    metadataBase,
    title: pageTitle,
    description: pageDescription,
    alternates: {
      canonical: "/humidifiers",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: ogTitle,
      description: ogDescription,
      url: "/humidifiers",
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

export default function HumidifiersPage({
  searchParams,
}: HumidifiersPageProps) {
  const runtimeConfig = getServerRuntimeConfig();
  const { params, hasQuery } = parseHumidifierSearchParams(
    searchParams,
    getDefaultParams()
  );

  return (
    <HumidifierSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
      initialParams={hasQuery ? params : undefined}
    />
  );
}
