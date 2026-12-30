import type { Metadata } from "next";
import airPurifiersCatalogJson from "@/data/airPurifiers.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { AirPurifierSimulatorApp } from "@/components/AirPurifierSimulatorApp";
import {
  AIR_PURIFIER_MODE_LABELS,
  AIR_PURIFIER_ROOM_CLASS_LABELS,
  DEFAULT_AIR_PURIFIER_FILTERS,
  rankAirPurifiersByTco,
} from "@/lib/airPurifierTco";
import {
  buildOgImagePath,
  parseAirPurifierSearchParams,
  type RawSearchParams,
} from "@/lib/shareQuery";
import { formatYen } from "@/lib/tco";
import type {
  AirPurifierCatalog,
  AirPurifierSimulationParams,
} from "@/types/airPurifier";

export const dynamic = "force-dynamic";

const catalog = airPurifiersCatalogJson as AirPurifierCatalog;

const pageTitle =
  "【2026年最新】空気清浄機20機種の5年実質総額・電気代・フィルター代込み比較（TCO試算）｜家電TCO検証ラボ";
const pageDescription =
  "〜20畳・21畳〜の人気空気清浄機・加湿空気清浄機20機種を、本体価格＋24時間電気代＋フィルター交換費込みの5年実質総額（TCO）で自動比較。長く使うほどお得な1台がわかります。";

function getDefaultParams(): AirPurifierSimulationParams {
  return {
    years: catalog.defaultSimulation.years,
    mode: catalog.defaultSimulation.mode,
    dailyHours: catalog.defaultSimulation.dailyHours,
    electricityRate: catalog.defaultElectricityRate,
  };
}

interface AirPurifiersPageProps {
  searchParams?: RawSearchParams;
}

export function generateMetadata({
  searchParams,
}: AirPurifiersPageProps): Metadata {
  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  const { params, roomClass, hasQuery } = parseAirPurifierSearchParams(
    searchParams,
    getDefaultParams(),
    DEFAULT_AIR_PURIFIER_FILTERS.roomClass
  );

  let ogImage = buildOgImagePath("air-purifiers");
  let ogTitle = pageTitle;
  let ogDescription = pageDescription;

  if (hasQuery) {
    const [top] = rankAirPurifiersByTco(catalog.products, params, {
      ...DEFAULT_AIR_PURIFIER_FILTERS,
      roomClass,
    });
    if (top) {
      const modeLabel = AIR_PURIFIER_MODE_LABELS[params.mode];
      const cond = `条件：${AIR_PURIFIER_ROOM_CLASS_LABELS[roomClass]}・1日${params.dailyHours}時間・${modeLabel}・${params.years}年間`;
      const total = `約${formatYen(top.totalCost)}`;
      ogImage = buildOgImagePath("air-purifiers", {
        cond,
        top: `${top.product.brand} ${top.product.name}`,
        total,
        sub: "本体＋電気代＋フィルター費",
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
      canonical: "/air-purifiers",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: ogTitle,
      description: ogDescription,
      url: "/air-purifiers",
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

export default function AirPurifiersPage({
  searchParams,
}: AirPurifiersPageProps) {
  const runtimeConfig = getServerRuntimeConfig();
  const { params, roomClass, hasQuery } = parseAirPurifierSearchParams(
    searchParams,
    getDefaultParams(),
    DEFAULT_AIR_PURIFIER_FILTERS.roomClass
  );

  return (
    <AirPurifierSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
      initialParams={hasQuery ? params : undefined}
      initialRoomClass={hasQuery ? roomClass : undefined}
    />
  );
}
