import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Forgeboard",
    short_name: "Forgeboard",
    description: "A browser-only studio for cloud and system architecture diagrams. Works offline.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f1f3f5",
    theme_color: "#0f766e",
    categories: ["productivity", "developer", "graphics"],
    icons: [
      { src: "/app-icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app-icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
