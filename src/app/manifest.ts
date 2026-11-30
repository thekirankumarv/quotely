import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Quotely",
    short_name: "Quotely",
    description: "Branded quotations and GST invoices, shared as a link or a PDF.",
    start_url: "/app",
    display: "standalone",
    background_color: "#f4f5f8",
    theme_color: "#131b2e",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
