import type { Metadata } from "next";
import { DiagnosisApp } from "@/components/DiagnosisApp";
import { getRuntimeSiteUrl, getServerRuntimeConfig } from "@/config/runtime";
import type { CompareCategorySlug } from "@/types/compare";

export const dynamic = "force-dynamic";

const VALID_CATEGORIES = new Set<CompareCategorySlug>([
  "printers",
  "humidifiers",
  "microwaves",
  "earbuds",
  "vacuums",
]);

const pageTitle =
  "隠れコスト＆買い替え損益分岐診断（30秒）｜家電TCO検証ラボ";
const pageDescription =
  "今使っているプリンター・加湿器・電子レンジ・イヤホン・掃除機の維持費（電気代・消耗品・電池劣化）と、買い替えた場合の損益分岐点（回収予定年月）を30秒で診断できます。";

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
      canonical: "/diagnosis",
    },
    openGraph: {
      type: "website",
      locale: "ja_JP",
      siteName: "家電TCO検証ラボ",
      title: pageTitle,
      description: pageDescription,
      url: "/diagnosis",
      images: [{ url: "/og-image.png", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: ["/og-image.png"],
    },
  };
}

interface DiagnosisPageProps {
  searchParams?: {
    category?: string;
  };
}

export default function DiagnosisPage({ searchParams }: DiagnosisPageProps) {
  const runtimeConfig = getServerRuntimeConfig();
  const siteUrl = runtimeConfig.siteUrl.replace(/\/+$/, "");

  const rawCategory = searchParams?.category as CompareCategorySlug | undefined;
  const initialCategory: CompareCategorySlug =
    rawCategory && VALID_CATEGORIES.has(rawCategory) ? rawCategory : "printers";

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "ホーム",
        item: `${siteUrl}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "隠れコスト＆買い替え損益分岐診断",
        item: `${siteUrl}/diagnosis`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <DiagnosisApp
        siteUrl={runtimeConfig.siteUrl}
        affiliateConfig={runtimeConfig.affiliateConfig}
        initialCategory={initialCategory}
      />
    </>
  );
}
