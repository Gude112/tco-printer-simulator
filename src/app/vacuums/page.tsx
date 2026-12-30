import type { Metadata } from "next";
import vacuumsCatalogJson from "@/data/vacuums.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { VacuumSimulatorApp } from "@/components/VacuumSimulatorApp";
import type { VacuumCatalog } from "@/types/vacuum";

export const dynamic = "force-dynamic";

const catalog = vacuumsCatalogJson as VacuumCatalog;

const pageTitle =
  "掃除機の実質コスト（TCO）比較シミュレーター｜本体＋バッテリー・紙パック代を試算｜家電TCO検証ラボ";
const pageDescription =
  "コードレス・キャニスター掃除機を本体価格＋バッテリー交換・紙パック等の維持費まで含めた実質総額（TCO）で比較。掃除頻度に合わせて維持費の安い機種がわかります。";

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
      siteName: "家電TCO検証ラボ",
      title: pageTitle,
      description: pageDescription,
      url: "/vacuums",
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
