import type { Metadata } from "next";
import airPurifiersCatalogJson from "@/data/airPurifiers.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { AirPurifierSimulatorApp } from "@/components/AirPurifierSimulatorApp";
import type { AirPurifierCatalog } from "@/types/airPurifier";

export const dynamic = "force-dynamic";

const catalog = airPurifiersCatalogJson as AirPurifierCatalog;

const pageTitle =
  "空気清浄機 実質トータルコスト（TCO）シミュレーター｜〜20畳・21畳〜の人気各10機種を比較";
const pageDescription =
  "価格.com売れ筋（〜20畳の寝室・個室向け10機種／21畳〜のリビング向け10機種・計20機種）の空気清浄機を、本体参考価格＋フィルター等消耗品費＋電気代で比較できる無料シミュレーター。";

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
      siteName: "実質トータルコスト（TCO）シミュレーター",
      title: pageTitle,
      description: pageDescription,
      url: "/air-purifiers",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "空気清浄機 実質トータルコスト（TCO）シミュレーター",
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
