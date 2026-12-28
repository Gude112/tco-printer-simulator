import type { Metadata } from "next";
import microwaveCatalogJson from "@/data/microwaves.json";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import { MicrowaveSimulatorApp } from "@/components/MicrowaveSimulatorApp";
import type { MicrowaveCatalog } from "@/types/microwave";

export const dynamic = "force-dynamic";

const catalog = microwaveCatalogJson as MicrowaveCatalog;

const pageTitle =
  "電子レンジ・オーブンレンジ 実質トータルコスト（TCO）シミュレーター｜単機能・オーブン・スチームを比較";
const pageDescription =
  "価格.com売れ筋トップ15機種の本体価格と年間消費電力量ベースの電気代を合算し、単機能・オーブン・スチームや容量別（〜20L / 21〜27L / 30L〜）に実質コスパを比較できる無料シミュレーター。";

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
      siteName: "実質トータルコスト（TCO）シミュレーター",
      title: pageTitle,
      description: pageDescription,
      url: "/microwaves",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: "電子レンジ・オーブンレンジ 実質トータルコスト（TCO）シミュレーター",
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
