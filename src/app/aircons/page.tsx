import type { Metadata } from "next";
import airconsCatalogJson from "@/data/aircons.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { AirconSimulatorApp } from "@/components/AirconSimulatorApp";
import type { AirconCatalog } from "@/types/aircon";

export const dynamic = "force-dynamic";

const catalog = airconsCatalogJson as AirconCatalog;

const pageTitle =
  "エアコン実質コスト（TCO）比較シミュレーター｜本体＋10年分の冷暖房電気代を試算｜家電TCO検証ラボ";
const pageDescription =
  "省エネ上位機とスタンダード機のエアコンを、本体価格＋長期の冷暖房電気代を含めた実質総額（TCO）で比較。稼働時間や畳数に合わせて元が取れる1台を自動試算します。";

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
      canonical: "/aircons",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: pageTitle,
      description: pageDescription,
      url: "/aircons",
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

export default function AirconsPage() {
  const runtimeConfig = getServerRuntimeConfig();

  return (
    <AirconSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
    />
  );
}
