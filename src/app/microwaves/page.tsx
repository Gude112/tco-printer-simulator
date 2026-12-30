import type { Metadata } from "next";
import microwaveCatalogJson from "@/data/microwaves.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { MicrowaveSimulatorApp } from "@/components/MicrowaveSimulatorApp";
import { rankMicrowavesByTco } from "@/lib/microwaveTco";
import {
  buildOgImagePath,
  parseMicrowaveSearchParams,
  type RawSearchParams,
} from "@/lib/shareQuery";
import { formatYen } from "@/lib/tco";
import type {
  MicrowaveCatalog,
  MicrowaveSimulationParams,
} from "@/types/microwave";

export const dynamic = "force-dynamic";

const catalog = microwaveCatalogJson as MicrowaveCatalog;

const pageTitle =
  "電子レンジ・オーブンレンジ実質コスト（TCO）比較｜本体＋電気代を試算｜家電TCO検証ラボ";
const pageDescription =
  "単機能レンジからオーブンレンジまで、本体価格と年間の電気代を合算した実質トータルコスト（TCO）で比較。温め頻度に合わせて長期的に得する機種を探せます。";

function getDefaultParams(): MicrowaveSimulationParams {
  return {
    years: catalog.defaultSimulation.years,
    usageFactor: catalog.defaultSimulation.usageFactor,
    electricityRate: catalog.defaultElectricityRate,
  };
}

interface MicrowavesPageProps {
  searchParams?: RawSearchParams;
}

export function generateMetadata({
  searchParams,
}: MicrowavesPageProps): Metadata {
  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  const { params, hasQuery } = parseMicrowaveSearchParams(
    searchParams,
    getDefaultParams()
  );

  let ogImage = buildOgImagePath("microwaves");
  let ogTitle = pageTitle;
  let ogDescription = pageDescription;

  if (hasQuery) {
    const [top] = rankMicrowavesByTco(catalog.products, params);
    if (top) {
      const cond = `条件：頻度${params.usageFactor.toFixed(1)}倍・${params.years}年間・電気代${params.electricityRate}円/kWh`;
      const total = `約${formatYen(top.totalCost)}`;
      ogImage = buildOgImagePath("microwaves", {
        cond,
        top: `${top.product.brand} ${top.product.name}`,
        total,
        sub: "本体＋電気代",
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
      canonical: "/microwaves",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: ogTitle,
      description: ogDescription,
      url: "/microwaves",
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

export default function MicrowavesPage({ searchParams }: MicrowavesPageProps) {
  const runtimeConfig = getServerRuntimeConfig();
  const { params, hasQuery } = parseMicrowaveSearchParams(
    searchParams,
    getDefaultParams()
  );

  return (
    <MicrowaveSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
      initialParams={hasQuery ? params : undefined}
    />
  );
}
