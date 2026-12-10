import type { Metadata, Viewport } from "next";

// El panel es una app instalable aparte: su propio manifiesto, ícono y color.
export const metadata: Metadata = {
  manifest: "/devpucallpa.webmanifest",
  icons: { icon: "/icons/dev-192.png", apple: "/icons/dev-apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "VP Dev", statusBarStyle: "black-translucent" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#1b2622" };

export default function DevLayout({ children }: { children: React.ReactNode }) {
  return children;
}
