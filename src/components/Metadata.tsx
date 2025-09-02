// components/metadata.ts
import { Metadata } from "next";
import { config } from "@/config";

export const mainMetadata: Metadata = {
  title: {
    template: "%s - Phas Stats",
    default: "Phas Stats",
  },
  description:
    "Comprehensive Phasmophobia statistics tracker. Monitor your gameplay progress, achievements, ghost hunting performance, and compare with global leaderboards. Perfect for ghost hunters!",
  keywords:
    "Phasmophobia stats, ghost hunting statistics, Phasmophobia tracker, gaming achievements, leaderboards, ghost types, evidence tracking, gameplay analytics",
  icons: {
    icon: "/logo.jpg",
  },
  openGraph: {
    title: "Phas Stats - Ultimate Phasmophobia Statistics Tracker",
    description:
      "Track and analyze your Phasmophobia gameplay with detailed statistics, achievement tracking, and global leaderboards. Improve your ghost hunting skills!",
    type: "website",
    locale: "en_US",
    siteName: "Phas Stats",
    url: config.SITE_DOMAIN,
    images: [
      {
        url: `${config.SITE_DOMAIN}/og-image.jpg`,
        alt: "Phas Stats - Comprehensive Phasmophobia Statistics Dashboard",
        width: 1200,
        height: 630,
        type: "image/jpeg",
      },
    ],
  },

  authors: [
    {
      name: "complicat9d",
      url: "https://github.com/complicat9d",
    },
  ],

  metadataBase: new URL(config.SITE_DOMAIN),

  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
      noimageindex: false,
      notranslate: false,
    },
  },

  alternates: {
    canonical: "/",
  },

  category: "gaming, statistics, video games, horror games, ghost hunting",
};
