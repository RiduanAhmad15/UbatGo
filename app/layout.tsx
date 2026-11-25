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

// Fallback policy for hosts that cannot send headers (GitHub Pages). Cloudflare also sends it as a header via public/_headers.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={nunito.variable}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body className="min-h-screen bg-page font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
