import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import Script from "next/script";
import "@/app/globals.css";
import { ADSENSE_CLIENT, SITE_NAME, SITE_URL } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ClientEffects from "@/components/ClientEffects";
import ChatWidget from "@/components/ChatWidget";

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["600", "900"],
  display: "swap",
  variable: "--font-hanken",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Guía de Cometas Recreativas, Acrobáticas y de Tracción`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Especialistas en español en cometas infantiles, acrobáticas de 2 y 4 líneas, power kites de tracción, carretes, líneas Dyneema y construcción artesanal. Incluye recomendador interactivo y comparativas reales de Amazon.",
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={hankenGrotesk.variable}>
      <head>
        <Script
          id="google-adsense-auto"
          async
          strategy="afterInteractive"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-[#ece0d8] text-[#100d0c] antialiased">
        <Header />
        <main>{children}</main>
        <Footer />
        <ClientEffects />
        <ChatWidget />
      </body>
    </html>
  );
}
