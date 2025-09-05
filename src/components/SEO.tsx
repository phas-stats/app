import Head from "next/head";
import { config } from "@/config";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalUrl?: string;
}

export default function SEO({
  title = "Phas Stats",
  description = "Track your Phasmophobia gameplay statistics",
  keywords = "Phasmophobia, statistics, tracker",
  canonicalUrl,
}: SEOProps) {
  const siteDomain = process.env.NEXT_SITE_DOMAIN;
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      {canonicalUrl && (
        <link rel="canonical" href={`${siteDomain}${canonicalUrl}`} />
      )}
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </Head>
  );
}
