import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // standalone output: bundles only what Next.js needs to run.
  // Produces .next/standalone — used by the Docker image.
  // Vercel ignores this and uses its own pipeline; Cloudflare Pages
  // requires 'export' instead (swap when deploying there).
  output: "standalone",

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
};

export default nextConfig;
