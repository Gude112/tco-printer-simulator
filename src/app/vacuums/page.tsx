import type { Metadata } from "next";
import vacuumsCatalogJson from "@/data/vacuums.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { VacuumSimulatorApp } from "@/components/VacuumSimulatorApp";
import {
  buildOgImagePath,
  parseVacuumSearchParams,
  type RawSearchParams,
} from "@/lib/shareQuery";
import { formatYen } from "@/lib/tco";
import { rankVacuumsByTco } from "@/lib/vacuumTco";
import type { VacuumCatalog, VacuumSimulationParams } from "@/types/vacuum";

export const dynamic = "force-dynamic";

const catalog = vacuumsCatalogJson as VacuumCatalog;

const pageTitle =
  "掃除機の実質コスト（TCO）比較シミュレーター｜本体＋バッテリー・紙パック代を試算｜家電TCO検証ラボ";
const pageDescription =
  "コードレス・キャニスター掃除機を本体価格＋バッテリー交換・紙パック等の維持費まで含めた実質総額（TCO）で比較。掃除頻度に合わせて維持費の安い機種がわかります。";

function getDefaultParams(): VacuumSimulationParams {
  return {
    years: catalog.defaultSimulation.years,
    minutesPerDay: catalog.defaultSimulation.minutesPerDay,
    daysPerWeek: catalog.defaultSimulation.daysPerWeek,
    electricityRate: catalog.defaultElectricityRate,
  };
}

interface VacuumsPageProps {
  searchParams?: RawSearchParams;
}

export function generateMetadata({ searchParams }: VacuumsPageProps): Metadata {
  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  const { params, hasQuery } = parseVacuumSearchParams(
    searchParams,
    getDefaultParams()
  );

  let ogImage = buildOgImagePath("vacuums");
  let ogTitle = pageTitle;
  let ogDescription = pageDescription;

  if (hasQuery) {
    const [top] = rankVacuumsByTco(catalog.products, params);
    if (top) {
      const cond = `条件：1回${params.minutesPerDay}分×週${params.daysPerWeek}回・${params.years}年間`;
      const total = `約${formatYen(top.totalCost)}`;
      ogImage = buildOgImagePath("vacuums", {
        cond,
        top: `${top.product.brand} ${top.product.name}`,
        total,
        sub: "本体＋消耗品費＋電気代",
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
      canonical: "/vacuums",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: ogTitle,
      description: ogDescription,
      url: "/vacuums",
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

export default function VacuumsPage({ searchParams }: VacuumsPageProps) {
  const runtimeConfig = getServerRuntimeConfig();
  const { params, hasQuery } = parseVacuumSearchParams(
    searchParams,
    getDefaultParams()
  );

  return (
    <VacuumSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
      initialParams={hasQuery ? params : undefined}
    />
  );
}
