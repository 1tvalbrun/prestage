import type { MetadataRoute } from "next";
import { HOME_DESCRIPTION } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Prestage",
    short_name: "Prestage",
    description: HOME_DESCRIPTION,
    start_url: "/",
    display: "browser",
    background_color: "#F5F4F0",
    theme_color: "#F5F4F0",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
