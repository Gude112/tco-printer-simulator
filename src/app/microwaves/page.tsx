import type { Metadata } from "next";
import microwaveCatalogJson from "@/data/microwaves.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { MicrowaveSimulatorApp } from "@/components/MicrowaveSimulatorApp";
import type { MicrowaveCatalog } from "@/types/microwave";

export const dynamic = "force-dynamic";

const catalog = microwaveCatalogJson as MicrowaveCatalog;

const pageTitle =
  "電子レンジ・オーブンレンジ実質コスト（TCO）比較｜本体＋電気代を試算｜家電TCO検証ラボ";
const pageDescription =
  "単機能レンジからオーブンレンジまで、本体価格と年間の電気代を合算した実質トータルコスト（TCO）で比較。温め頻度に合わせて長期的に得する機種を探せます。";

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
      canonical: "/microwaves",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: pageTitle,
      description: pageDescription,
      url: "/microwaves",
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

export default function MicrowavesPage() {
  const runtimeConfig = getServerRuntimeConfig();

  return (
    <MicrowaveSimulatorApp
      catalog={catalog}
      siteUrl={runtimeConfig.siteUrl}
      affiliateConfig={runtimeConfig.affiliateConfig}
      firebaseConfig={runtimeConfig.firebaseConfig}
    />
  );
}
