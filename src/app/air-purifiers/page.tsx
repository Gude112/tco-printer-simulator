import type { Metadata } from "next";
import airPurifiersCatalogJson from "@/data/airPurifiers.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { AirPurifierSimulatorApp } from "@/components/AirPurifierSimulatorApp";
import type { AirPurifierCatalog } from "@/types/airPurifier";

export const dynamic = "force-dynamic";

const catalog = airPurifiersCatalogJson as AirPurifierCatalog;

const pageTitle =
  "空気清浄機の実質コスト（TCO）比較シミュレーター｜本体＋電気代・フィルター交換費を試算｜家電TCO検証ラボ";
const pageDescription =
  "空気清浄機・加湿空気清浄機を、本体価格＋24時間運転の電気代＋集じん・脱臭・加湿フィルター交換費の実質総額（TCO）で比較。長く使うほどお得な機種がわかります。";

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
      canonical: "/air-purifiers",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: pageTitle,
      description: pageDescription,
      url: "/air-purifiers",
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

export default function AirPurifiersPage() {
  const runtimeConfig = getServerRuntimeConfig();

  return (
    <AirPurifierSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
    />
  );
}
