import type { Metadata } from "next";
import airconsCatalogJson from "@/data/aircons.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { AirconSimulatorApp } from "@/components/AirconSimulatorApp";
import { DEFAULT_AIRCON_FILTERS, rankAirconsByTco } from "@/lib/airconTco";
import {
  buildOgImagePath,
  parseAirconSearchParams,
  type RawSearchParams,
} from "@/lib/shareQuery";
import { formatYen } from "@/lib/tco";
import type { AirconCatalog, AirconSimulationParams } from "@/types/aircon";

export const dynamic = "force-dynamic";

const catalog = airconsCatalogJson as AirconCatalog;

const pageTitle =
  "【2026年最新】エアコン30機種の10年実質総額・冷暖房電気代比較（TCO試算）｜家電TCO検証ラボ";
const pageDescription =
  "6畳・10畳・14畳用の人気エアコン30機種を、本体価格＋標準取付工事費＋10年分の冷暖房電気代込み実質総額（TCO）で自動比較。省エネ上位機の元が取れるか一目でわかります。";

function getDefaultParams(): AirconSimulationParams {
  return {
    years: catalog.defaultSimulation.years,
    usageFactor: catalog.defaultSimulation.usageFactor,
    electricityRate: catalog.defaultElectricityRate,
    includeInstallFee: catalog.defaultSimulation.includeInstallFee,
    installFeeAmount: catalog.defaultSimulation.installFeeAmount,
  };
}

interface AirconsPageProps {
  searchParams?: RawSearchParams;
}

export function generateMetadata({ searchParams }: AirconsPageProps): Metadata {
  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  const { params, roomSize, hasQuery } = parseAirconSearchParams(
    searchParams,
    getDefaultParams(),
    DEFAULT_AIRCON_FILTERS.roomSize
  );

  let ogImage = buildOgImagePath("aircons");
  let ogTitle = pageTitle;
  let ogDescription = pageDescription;

  if (hasQuery) {
    const [top] = rankAirconsByTco(catalog.products, params, {
      ...DEFAULT_AIRCON_FILTERS,
      roomSize,
    });
    if (top) {
      const cond = `条件：${top.product.roomSizeTatami}畳用・頻度${params.usageFactor.toFixed(1)}倍・${params.years}年間`;
      const total = `約${formatYen(top.totalCost)}`;
      ogImage = buildOgImagePath("aircons", {
        cond,
        top: `${top.product.brand} ${top.product.name}`,
        total,
        sub: `本体${params.includeInstallFee ? "＋工事費" : ""}＋電気代`,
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
      canonical: "/aircons",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: ogTitle,
      description: ogDescription,
      url: "/aircons",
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

export default function AirconsPage({ searchParams }: AirconsPageProps) {
  const runtimeConfig = getServerRuntimeConfig();
  const { params, roomSize, hasQuery } = parseAirconSearchParams(
    searchParams,
    getDefaultParams(),
    DEFAULT_AIRCON_FILTERS.roomSize
  );

  return (
    <AirconSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
      initialParams={hasQuery ? params : undefined}
      initialRoomSize={hasQuery ? roomSize : undefined}
    />
  );
}
