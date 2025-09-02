"use client";

import Script from "next/script";

export function JsonLd() {
  const jsonLdSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Phas Stats",
    description:
      "Comprehensive Phasmophobia statistics tracking and leaderboard platform",
    applicationCategory: "GameApplication",
    operatingSystem: "Web Browser",
    author: {
      "@type": "Person",
      name: "complicat9d",
      url: "https://github.com/complicat9d",
    },
    sameAs: ["https://reddit.com/r/phasstats"],
    keywords: "Phasmophobia, statistics, gaming, leaderboards, achievements",
    inLanguage: "en-US",
  };
  return (
    <Script
      id="json-ld"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
      strategy="afterInteractive"
    />
  );
}
