import type { Metadata } from "next";
import "./globals.css";
import ReactQueryProvider from "@/providers/ReactQuery";
import { AppContextProvider } from "@/providers/App";
import { LayoutProvider } from "@/providers/Layout";
import LayoutComponent from "@/components/Layout";
import { AuthProvider } from "@/providers/Auth";

export const metadata: Metadata = {
  title: "Phas Stats",
  description: "Track your Phasmophobia achievements and statistics",
  icons: {
    icon: "/logo.jpg",
  },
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
