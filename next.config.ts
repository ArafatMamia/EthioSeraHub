import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Netlify Blobs reads its context from the function runtime; keep the package
  // out of the webpack bundle so it resolves there.
  serverExternalPackages: ["@netlify/blobs"],
};

export default nextConfig;
