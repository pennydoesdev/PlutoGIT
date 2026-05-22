import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Allow GitHub avatar images to be rendered by next/image.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        pathname: "/**",
      },
    ],
  },

  // Uncomment for GitHub Pages static export (no API routes):
  // output: 'export',
};

export default nextConfig;
