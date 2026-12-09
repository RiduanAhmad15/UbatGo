import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";


export const metadata: Metadata = {
  title: "UbatGo – Understand Your Medicine, Fast",
  description: "Check medicine info, symptoms, joint injuries and your health results in simple language. Educational only – UbatGo does not diagnose, prescribe or recommend doses.",
  applicationName: "UbatGo",
  authors: [{ name: "Mohd Riduan" }],
};

export const viewport: Viewport = { themeColor: "#4A6B9D", width: "device-width", initialScale: 1 };

// Fallback policy for hosts that cannot send headers (GitHub Pages). Cloudflare also sends it as a header via public/_headers.
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; upgrade-insecure-requests";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
        <meta name="referrer" content="strict-origin-when-cross-origin" />
      </head>
      <body className="min-h-screen bg-page font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
