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
  "プリンター実質コスト（TCO）比較シミュレーター｜本体＋インク代・電気代を試算｜家電TCO検証ラボ";
const defaultDescription =
  "家庭用・SOHO向けプリンター複合機を、本体価格だけでなくインク代・電気代まで含めた実質総額（TCO）で自動比較。印刷枚数や使用年数に合わせて本当に安い1台がわかります。";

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
