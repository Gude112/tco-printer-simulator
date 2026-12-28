import type { Metadata } from "next";
import earbudsCatalogJson from "@/data/earbuds.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { EarbudsSimulatorApp } from "@/components/EarbudsSimulatorApp";
import type { EarbudsCatalog } from "@/types/earbuds";

export const dynamic = "force-dynamic";

const catalog = earbudsCatalogJson as EarbudsCatalog;

const pageTitle =
  "ワイヤレスイヤホン 実質トータルコスト（TCO）シミュレーター｜1万円以上・1万円未満の人気各10機種を比較";
const pageDescription =
  "価格.com売れ筋（1万円以上トップ10＋1万円未満トップ10）の完全ワイヤレスイヤホン20機種を、本体価格とバッテリー劣化による買い替え想定コストで比較できる無料シミュレーター。";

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
      siteName: "実質トータルコスト（TCO）シミュレーター",
      title: pageTitle,
      description: pageDescription,
      url: "/earbuds",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "ワイヤレスイヤホン 実質トータルコスト（TCO）シミュレーター",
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
