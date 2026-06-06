import type { Metadata } from "next";
import { Inter } from "next/font/google";
import AegisBadge from "@/components/AegisBadge";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Regulatory Tracker",
  description: "Live dashboard tracking global AI governance frameworks, regulations, and compliance standards.",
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
