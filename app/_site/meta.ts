import type { Metadata } from "next";

// Gedeelde metadata voor elke pagina: titel, beschrijving, canonieke link en
// de deelafbeelding (voor WhatsApp, Facebook, LinkedIn enz.).
export const ogImage = {
  url: "/images/og-djmaartenverhoef.jpg",
  width: 1200,
  height: 630,
  alt: "DJ Maarten Verhoef achter zijn DJ-set, met de tekst: DJ in Uithoorn, Aalsmeer & Amstelveen, sinds 1994",
};

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "nl_NL",
      url: path,
      siteName: "DJ Maarten Verhoef",
      title,
      description,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
  };
}
