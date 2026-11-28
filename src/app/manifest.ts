import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "enVision",
    short_name: "enVision",
    description: "Pin your goals, picture them, and check them off as the year unfolds.",
    start_url: "/",
    display: "standalone",
    background_color: "#f1e8c7",
    theme_color: "#f1e8c7",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
