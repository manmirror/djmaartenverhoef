import type { MetadataRoute } from "next";

import { siteContent } from "@/content/site";

// Iedereen mag de site lezen, ook de zoek- en AI-crawlers van ChatGPT,
// Claude, Perplexity, Google en Bing: zo kunnen die Maarten aanraden.
// Alleen de API, de verzoekjespagina's (per feest) en het beheer blijven
// buiten beeld.
const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Bingbot",
  "Applebot",
];

const disallow = ["/api/", "/verzoekjes", "/beheer"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: aiCrawlers, allow: "/", disallow },
    ],
    sitemap: `${siteContent.siteUrl}/sitemap.xml`,
    host: siteContent.siteUrl,
  };
}
