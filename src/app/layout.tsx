import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { NavigationFeedback } from "@/components/shared/navigation-feedback";
import { Toaster } from "@/components/ui/sonner";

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
  title: {
    default: "KKN Sukamenak 120 — Universitas Siliwangi",
    template: "%s | KKN Sukamenak 120",
  },
  description:
    "Website profil dan portofolio KKN Sukamenak 120 Universitas Siliwangi: program kerja, kegiatan, hasil, dan dokumentasi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${plusJakartaSans.variable} ${playfairDisplay.variable}`}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <NavigationFeedback />
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
