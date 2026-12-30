import type { Metadata } from "next";
import humidifierCatalogJson from "@/data/humidifiers.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { HumidifierSimulatorApp } from "@/components/HumidifierSimulatorApp";
import type { HumidifierCatalog } from "@/types/humidifier";

export const dynamic = "force-dynamic";

const catalog = humidifierCatalogJson as HumidifierCatalog;

const pageTitle =
  "加湿器の実質コスト（TCO）比較シミュレーター｜本体＋電気代・フィルター代を試算｜家電TCO検証ラボ";
const pageDescription =
  "スチーム式・ハイブリッド式・気化式などの人気加湿器を、本体価格＋電気代＋消耗品費の実質総額（TCO）で比較。運転時間や使い方に合うコスパ最強機を自動試算します。";

export function generateMetadata(): Metadata {
  const siteUrl = getRuntimeSiteUrl();
  let metadataBase: URL;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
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
      title: pageTitle,
      description: pageDescription,
      url: "/humidifiers",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: ["/og-image.png"],
    },
  };
}

export default function HumidifiersPage() {
  const runtimeConfig = getServerRuntimeConfig();

  return (
    <HumidifierSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
    />
  );
}
