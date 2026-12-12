import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { NavigationFeedback } from "@/components/shared/navigation-feedback";
import { Toaster } from "@/components/ui/sonner";
import { siteConfig } from "@/content/site";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  title: {
    default: "KKN Sukamenak 120 — Universitas Siliwangi",
    template: "%s | KKN Sukamenak 120",
  },
  description: siteConfig.description,
  icons: {
    icon: "/images/logo-bulat.png",
    shortcut: "/images/logo-bulat.png",
    apple: "/images/logo-bulat.png",
  },
  openGraph: {
    title: "KKN Sukamenak 120 — Universitas Siliwangi",
    description: siteConfig.description,
    siteName: siteConfig.name,
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/images/logo-bulat.png",
        width: 320,
        height: 320,
        alt: "Logo KKN Sukamenak 120",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "KKN Sukamenak 120 — Universitas Siliwangi",
    description: siteConfig.description,
    images: ["/images/logo-bulat.png"],
  },
  robots: {
    index: process.env.VERCEL_ENV !== "preview",
    follow: process.env.VERCEL_ENV !== "preview",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  alternateName: ["KKN120 Sukamenak", "KKN120Sukamenak"],
  url: siteConfig.url,
  inLanguage: "id-ID",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${playfairDisplay.variable}`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <NavigationFeedback />
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
