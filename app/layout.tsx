import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });

export const metadata: Metadata = {
  title: "UbatGo – Understand Your Medicine, Fast",
  description: "Learn about medicines in simple language. Educational only – UbatGo does not diagnose, prescribe or recommend doses.",
  applicationName: "UbatGo",
  authors: [{ name: "MohamedR" }],
};

export const viewport: Viewport = { themeColor: "#0EA76B", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={nunito.variable}>
      <body className="min-h-screen bg-page font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
