import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pay Alone",
    short_name: "Pay Alone",
    description: "A wallet that blind, elderly and non-reading people can operate alone.",
    start_url: "/wallet",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0f3b30",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
