import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Fotos con licencia libre de Wikimedia Commons (platos y lugares), con su autor en la ficha.
    remotePatterns: [
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "thumb.wikimedia.org" },
    ],
  },
};

export default nextConfig;
