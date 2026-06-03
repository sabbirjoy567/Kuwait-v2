import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  allowedDevOrigins: [
    "preview-chat-a5820863-f8e1-4f20-bd05-f61662f81c33.space-z.ai",
    ".space-z.ai",
    "localhost",
  ],
};

export default nextConfig;
