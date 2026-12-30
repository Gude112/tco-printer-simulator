import type { Metadata } from "next";
import earbudsCatalogJson from "@/data/earbuds.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { EarbudsSimulatorApp } from "@/components/EarbudsSimulatorApp";
import type { EarbudsCatalog } from "@/types/earbuds";

export const dynamic = "force-dynamic";

const catalog = earbudsCatalogJson as EarbudsCatalog;

const pageTitle =
  "ワイヤレスイヤホン実質コスト（TCO）比較｜バッテリー劣化・買い替え費も試算｜家電TCO検証ラボ";
const pageDescription =
  "人気ワイヤレスイヤホンを本体価格＋バッテリー寿命による買い替え想定費用で比較。1日の再生時間や使用予定年数から実質総額（TCO）を自動計算します。";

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
      canonical: "/earbuds",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: pageTitle,
      description: pageDescription,
      url: "/earbuds",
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

export default function EarbudsPage() {
  const runtimeConfig = getServerRuntimeConfig();

  return (
    <EarbudsSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
    />
  );
}
