import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { RootLayout as SiteChromeLayout } from "../components/SiteChrome";

export const viewport: Viewport = {
  themeColor: "#f5f2ea",
};

export const metadata: Metadata = {
  title: "The Boredom Project | Custom Websites for Small Businesses",
  description:
    "Custom-built websites for independent businesses. One-off payment, you own the finished site, no subscriptions.",
  icons: {
    icon: "/BPLogo.png",
  },
  openGraph: {
    type: "website",
    title: "The Boredom Project",
    description:
      "Custom-built websites for independent businesses. One-off payment, you own the finished site.",
    images: ["https://theboredomproject.au/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-AU">
      <head>
        {/* Google tag (gtag.js) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-0S9QZVBB72"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-0S9QZVBB72');
          `}
        </Script>
      </head>
      <body>
        <SiteChromeLayout>{children}</SiteChromeLayout>
      </body>
    </html>
  );
}
