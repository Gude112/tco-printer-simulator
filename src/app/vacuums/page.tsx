import type { Metadata } from "next";
import vacuumsCatalogJson from "@/data/vacuums.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { VacuumSimulatorApp } from "@/components/VacuumSimulatorApp";
import type { VacuumCatalog } from "@/types/vacuum";

export const dynamic = "force-dynamic";

const catalog = vacuumsCatalogJson as VacuumCatalog;

const pageTitle =
  "コードレス掃除機 実質トータルコスト（TCO）シミュレーター｜1万円以上15機種・1万円未満5機種を比較";
const pageDescription =
  "価格.com上位の1万円以上コードレス掃除機15機種と1万円未満の定番5機種（計20機種）を、本体価格＋紙パック等の消耗品費＋充電電気代で比較できる無料シミュレーター。";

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
      canonical: "/vacuums",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "実質トータルコスト（TCO）シミュレーター",
      title: pageTitle,
      description: pageDescription,
      url: "/vacuums",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "コードレス掃除機 実質トータルコスト（TCO）シミュレーター",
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

export default function VacuumsPage() {
  const runtimeConfig = getServerRuntimeConfig();

  return (
    <VacuumSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
    />
  );
}
