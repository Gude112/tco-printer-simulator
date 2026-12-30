interface CategoryJsonLdItem {
  name: string;
  url: string;
}

interface CategoryJsonLdProps {
  siteUrl: string;
  pagePath: string;
  appName: string;
  description: string;
  categoryLabel: string;
  dateModified: string;
  items: CategoryJsonLdItem[];
}

export function CategoryJsonLd({
  siteUrl,
  pagePath,
  appName,
  description,
  categoryLabel,
  dateModified,
  items,
}: CategoryJsonLdProps) {
  const base = siteUrl.replace(/\/+$/, "");
  const fullUrl = pagePath === "/" ? `${base}/` : `${base}${pagePath}`;

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: appName,
    description,
    url: fullUrl,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "All",
    inLanguage: "ja",
    dateModified,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "JPY",
    },
  };

  const breadcrumbList =
    pagePath === "/"
      ? [
          {
            "@type": "ListItem",
            position: 1,
            name: "ホーム（プリンター複合機）",
            item: `${base}/`,
          },
        ]
      : [
          {
            "@type": "ListItem",
            position: 1,
            name: "ホーム",
            item: `${base}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: categoryLabel,
            item: fullUrl,
          },
        ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbList,
  };

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${categoryLabel} 実質総額ランキング`,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 10).map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      url: `${base}${item.url}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(webAppJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itemListJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
