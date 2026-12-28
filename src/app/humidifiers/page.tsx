import type { Metadata } from "next";
import humidifierCatalogJson from "@/data/humidifiers.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { HumidifierSimulatorApp } from "@/components/HumidifierSimulatorApp";
import type { HumidifierCatalog } from "@/types/humidifier";

export const dynamic = "force-dynamic";

const catalog = humidifierCatalogJson as HumidifierCatalog;

const pageTitle =
  "加湿器 実質トータルコスト（TCO）シミュレーター｜スチーム・ハイブリッド・気化・超音波を比較";
const pageDescription =
  "本体価格だけでなく、使用年数・稼働時間に応じた電気代とフィルター等の消耗品費を合算して実質コスパの良い加湿器を比較できる無料シミュレーター。";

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
      siteName: "実質トータルコスト（TCO）シミュレーター",
      title: pageTitle,
      description: pageDescription,
      url: "/humidifiers",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "加湿器 実質トータルコスト（TCO）シミュレーター",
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
