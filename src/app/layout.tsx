import type { Viewport } from "next";
import "./globals.css";
import ReactQueryProvider from "@/providers/ReactQuery";
import { AppContextProvider } from "@/providers/App";
import { LayoutProvider } from "@/providers/Layout";
import LayoutComponent from "@/components/Layout";
import { AuthProvider } from "@/providers/Auth";
import { mainMetadata } from "@/components/Metadata";
import { JsonLd } from "@/components/JsonLd";
import { config } from "@/config";

export const metadata = mainMetadata;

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
      <meta
        name="google-site-verification"
        content="6SC8yWjpMxM2e9sqS5kNf7lMQEmXtuK9kH9Ds34PneE"
      />
      <meta name="yandex-verification" content="7f7979d1d27a7c46" />
      <body className="bg-gray-900">
        <ReactQueryProvider>
          <AuthProvider>
            <AppContextProvider defaultAppId={config.APP_ID}>
              <LayoutProvider>
                <LayoutComponent>
                  <JsonLd />
                  {children}
                </LayoutComponent>
              </LayoutProvider>
            </AppContextProvider>
          </AuthProvider>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
