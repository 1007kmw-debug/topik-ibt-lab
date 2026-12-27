import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://maru-topik.marulab.workers.dev/" },
    { url: "https://maru-topik.marulab.workers.dev/practice" },
  ];
}
