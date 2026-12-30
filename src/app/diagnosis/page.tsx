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
  "家電TCOかんたん診断｜使い方に合う実質最安家電をチェック｜家電TCO検証ラボ";
const pageDescription =
  "家族構成や使用頻度から、本体価格だけでなく電気代・消耗品費まで含めて本当にコスパの良い家電を診断します。";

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
      images: [
        {
          url: "/og?category=diagnosis",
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
      images: ["/og?category=diagnosis"],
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
