import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { siteUrl } from "@/lib/site";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "House of Colors | Contemporary Nigerian fashion", template: "%s | House of Colors" },
  description: "Contemporary Nigerian clothing in considered colour, inspired by Lagos light and architecture.",
  openGraph: { siteName: "House of Colors", locale: "en_NG", type: "website", images: ["/images/house-of-colors/campaign.webp"] },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NG" className={archivo.variable}>
      <body>
        <a className="button skip-link" href="#content">Skip to content</a>
        <Header />
        <main id="content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
