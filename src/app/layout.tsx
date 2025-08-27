import type { Metadata, Viewport } from "next";
import "./globals.css";
import ReactQueryProvider from "@/providers/ReactQuery";
import { AppContextProvider } from "@/providers/App";
import { LayoutProvider } from "@/providers/Layout";
import LayoutComponent from "@/components/Layout";
import { AuthProvider } from "@/providers/Auth";

export const metadata: Metadata = {
  title: "Phas Stats - Track Your Phasmophobia Statistics",
  description:
    "Track your Phasmophobia gameplay statistics, achievements, and compare with other players. View detailed stats, leaderboards, and progress tracking.",
  keywords:
    "Phasmophobia, statistics, tracker, achievements, leaderboard, gaming stats",
  openGraph: {
    title: "Phas Stats - Track Your Phasmophobia Statistics",
    description:
      "Track your Phasmophobia gameplay statistics, achievements, and compare with other players. View detailed stats, leaderboards, and progress tracking.",
    type: "website",
    locale: "en_US",
    siteName: "Phas Stats",
    images: [
      {
        url: "https://phas-stats.com/logo.png",
        alt: "Phas Stats - Track Your Phasmophobia Statistics",
        width: 1200,
        height: 630,
      },
    ],
  },
  authors: [
    {
      name: "complicat9d",
    },
  ],

  metadataBase: new URL("https://phas-stats.com"),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  twitter: {
    card: "summary_large_image",
    title: "Phas Stats - Track Your Phasmophobia Statistics",
    description:
      "Track your Phasmophobia gameplay statistics, achievements, and compare with other players.",
    images: ["https://phas-stats.com/logo.png"],
  },
  alternates: {
    canonical: "/",
  },
  category: "gaming, statistics",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gray-900">
        <ReactQueryProvider>
          <AuthProvider>
            <AppContextProvider>
              <LayoutProvider>
                <LayoutComponent>{children}</LayoutComponent>
              </LayoutProvider>
            </AppContextProvider>
          </AuthProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
