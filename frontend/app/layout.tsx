import type { Metadata } from "next";
import { Inter } from "next/font/google";
import AegisBadge from "@/components/AegisBadge";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const BASE_URL = "https://ai-regs.jesseboudreau.com";

export const metadata: Metadata = {
  title: {
    default: "AI Regulatory Tracker",
    template: "%s | AI Regulatory Tracker",
  },
  description: "Track 42+ AI regulations across 7 jurisdictions. Daily briefings, framework analysis, and instant regulatory Q&A — built for legal and compliance teams.",
  metadataBase: new URL(BASE_URL),
  openGraph: {
    type: "website",
    url: BASE_URL,
    siteName: "AI Regulatory Tracker",
    title: "AI Regulatory Tracker — Track Every AI Law Before It Applies to You",
    description: "42+ frameworks. 7 regions. Daily AI-generated briefings and instant regulatory Q&A. The fastest way for compliance teams to stay current.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "AI Regulatory Tracker" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Regulatory Tracker",
    description: "42+ AI frameworks. 7 regions. Daily briefings. Instant regulatory Q&A.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    apple: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="min-h-full flex flex-col font-[var(--font-inter)]">
        {children}
        <AegisBadge />
      </body>
    </html>
  );
}
