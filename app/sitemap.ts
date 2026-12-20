import type { MetadataRoute } from "next";

import { seo } from "@/content/seo";
import { siteContent } from "@/content/site";

// Alle openbare pagina's, zodat zoekmachines en AI-crawlers ze vinden.
export default function sitemap(): MetadataRoute.Sitemap {
  const url = siteContent.siteUrl;
  return [
    { url: `${url}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${url}/werkgebied`, changeFrequency: "yearly", priority: 0.8 },
    { url: `${url}/prijs`, changeFrequency: "monthly", priority: 0.8 },
    ...seo.feesten.map((feest) => ({
      url: `${url}/${feest.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
  ];
}
