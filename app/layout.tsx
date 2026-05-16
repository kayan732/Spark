import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Grain from "@/components/Grain";
import Navbar from "@/components/Navbar";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Spark — AI-Driven Advertising & Marketing Agency",
  description:
    "Spark is an AI-driven advertising and marketing agency crafting creative campaigns, AI-powered ads, and full-funnel growth for D2C brands.",
  metadataBase: new URL("https://spark.agency"),
  openGraph: {
    title: "Spark — AI-Driven Advertising & Marketing Agency",
    description:
      "Creative campaigns, AI-powered ads, and specialized D2C growth — engineered for performance.",
    type: "website",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#0E0E10",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="font-body bg-ink-900 text-bone antialiased">
        <SmoothScroll>
          <Navbar />
          {children}
        </SmoothScroll>
        <Grain />
      </body>
    </html>
  );
}
