import type { Metadata } from "next";
import airconsCatalogJson from "@/data/aircons.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { AirconSimulatorApp } from "@/components/AirconSimulatorApp";
import type { AirconCatalog } from "@/types/aircon";

export const dynamic = "force-dynamic";

const catalog = airconsCatalogJson as AirconCatalog;

const pageTitle =
  "エアコン 実質トータルコスト（TCO）シミュレーター｜6畳・10畳・14畳の人気各10機種を比較";
const pageDescription =
  "価格.com売れ筋（6畳用・10畳用・14畳用 各トップ10・計30機種）のエアコンを、本体価格＋標準取付工事費＋10年間のJIS期間電気代で比較できる無料シミュレーター。";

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
      siteName: "実質トータルコスト（TCO）シミュレーター",
      title: pageTitle,
      description: pageDescription,
      url: "/aircons",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "エアコン 実質トータルコスト（TCO）シミュレーター",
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
