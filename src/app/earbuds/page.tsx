import type { Metadata } from "next";
import earbudsCatalogJson from "@/data/earbuds.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { EarbudsSimulatorApp } from "@/components/EarbudsSimulatorApp";
import { rankEarbudsByTco } from "@/lib/earbudsTco";
import {
  buildOgImagePath,
  parseEarbudsSearchParams,
  type RawSearchParams,
} from "@/lib/shareQuery";
import { formatYen } from "@/lib/tco";
import type { EarbudsCatalog, EarbudsSimulationParams } from "@/types/earbuds";

export const dynamic = "force-dynamic";

const catalog = earbudsCatalogJson as EarbudsCatalog;

const pageTitle =
  "ワイヤレスイヤホン実質コスト（TCO）比較｜バッテリー劣化・買い替え費も試算｜家電TCO検証ラボ";
const pageDescription =
  "人気ワイヤレスイヤホンを本体価格＋バッテリー寿命による買い替え想定費用で比較。1日の再生時間や使用予定年数から実質総額（TCO）を自動計算します。";

function getDefaultParams(): EarbudsSimulationParams {
  return {
    years: catalog.defaultSimulation.years,
    dailyHours: catalog.defaultSimulation.dailyHours,
    cycleLife: catalog.defaultSimulation.cycleLife,
  };
}

interface EarbudsPageProps {
  searchParams?: RawSearchParams;
}

export function generateMetadata({ searchParams }: EarbudsPageProps): Metadata {
  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }

  const { params, hasQuery } = parseEarbudsSearchParams(
    searchParams,
    getDefaultParams()
  );

  let ogImage = buildOgImagePath("earbuds");
  let ogTitle = pageTitle;
  let ogDescription = pageDescription;

  if (hasQuery) {
    const [top] = rankEarbudsByTco(catalog.products, params);
    if (top) {
      const cond = `条件：1日${params.dailyHours.toFixed(1)}時間・${params.years}年間・電池寿命${params.cycleLife}回`;
      const total = `約${formatYen(top.totalCost)}`;
      ogImage = buildOgImagePath("earbuds", {
        cond,
        top: `${top.product.brand} ${top.product.name}`,
        total,
        sub: `買い替え込・計${top.unitsNeeded}台`,
      });
      ogTitle = `最安は「${top.product.brand} ${top.product.name}」${total}（${params.years}年間）｜家電TCO検証ラボ`;
      ogDescription = `${cond}の試算結果：最安は${top.product.brand} ${top.product.name}（実質総額${total}・計${top.unitsNeeded}台）。${pageDescription}`;
    }
  }

  return {
    metadataBase,
    title: pageTitle,
    description: pageDescription,
    alternates: {
      canonical: "/earbuds",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: ogTitle,
      description: ogDescription,
      url: "/earbuds",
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

export default function EarbudsPage({ searchParams }: EarbudsPageProps) {
  const runtimeConfig = getServerRuntimeConfig();
  const { params, hasQuery } = parseEarbudsSearchParams(
    searchParams,
    getDefaultParams()
  );

  return (
    <EarbudsSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
      initialParams={hasQuery ? params : undefined}
    />
  );
}
