import Script from "next/script";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/playfair-display/wght.css";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "./globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "Vive Pucallpa · La Amazonía se vive",
  description:
    "Plataforma bilingüe para conocer, vivir y hacer negocios en Pucallpa: lugares, gastronomía, servicios, negocios y eventos. / The Amazon, lived: a bilingual guide to Pucallpa, Peru.",
  openGraph: {
    title: "Vive Pucallpa",
    description: "La Amazonía se vive · The Amazon, lived.",
    locale: "es_PE",
    alternateLocale: ["en_US"],
    type: "website",
  },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/vive-192.png", apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Vive Pucallpa", statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#174C3C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body suppressHydrationWarning>
        {/* Atrapa el aviso «se puede instalar» apenas llega, antes de que cargue React. */}
        <Script id="vp-install" strategy="beforeInteractive">
          {"window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__vpInstall=e;});"}
        </Script>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
