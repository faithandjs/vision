import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bundle this instead of loading it at runtime: it require()s an ES module
  // (jose, through jwks-rsa), which Vercel's Node doesn't allow.
  transpilePackages: ["firebase-admin"],
  // Browsers should always check for a newer service worker.
  headers: async () => [
    { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
  ],
};

export default nextConfig;
