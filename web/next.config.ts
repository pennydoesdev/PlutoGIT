import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Allow deploying to Cloudflare Pages with Edge runtime
  // output: 'export',  // Uncomment for GitHub Pages static export
};

export default nextConfig;
