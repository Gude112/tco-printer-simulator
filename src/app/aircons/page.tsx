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
  "エアコン実質コスト（TCO）比較シミュレーター｜本体＋10年分の冷暖房電気代を試算｜家電TCO検証ラボ";
const pageDescription =
  "省エネ上位機とスタンダード機のエアコンを、本体価格＋長期の冷暖房電気代を含めた実質総額（TCO）で比較。稼働時間や畳数に合わせて元が取れる1台を自動試算します。";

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
