import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Browsers should always check for a newer service worker.
  headers: async () => [
    { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
  ],
};

export default nextConfig;
