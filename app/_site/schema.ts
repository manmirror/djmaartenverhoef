import { seo, type Feest } from "@/content/seo";
import { siteContent } from "@/content/site";

// Bouwt de JSON-LD die Google, Bing, ChatGPT en Claude lezen. Alles komt uit
// content/site.ts en content/seo.ts, zodat de site en de data altijd gelijk zijn.

const url = siteContent.siteUrl;
export const businessId = `${url}/#dj`;

const places = [...seo.werkgebied.placesCore, ...seo.werkgebied.placesNearby];

export function businessSchema() {
  const sameAs = siteContent.footerSocials.map((s) => s.href).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "EntertainmentBusiness",
    "@id": businessId,
    name: siteContent.heroName,
    alternateName: "DJ Maarten",
    description: seo.businessDescription,
    slogan: siteContent.heroTitle,
    url: `${url}/`,
    telephone: `+${siteContent.whatsappNumber}`,
    email: siteContent.email,
    image: `${url}${siteContent.heroImage ?? ""}`,
    logo: `${url}/brand/logo-hoofd-donker.svg`,
    foundingDate: "1994",
    founder: { "@type": "Person", name: "Maarten Verhoef", jobTitle: "DJ" },
    // Alleen de plaats: het huisadres staat bewust niet online.
    address: {
      "@type": "PostalAddress",
      addressLocality: seo.homeTown,
      addressCountry: "NL",
    },
    areaServed: [
      {
        "@type": "GeoCircle",
        geoMidpoint: {
          "@type": "GeoCoordinates",
          latitude: seo.geo.latitude,
          longitude: seo.geo.longitude,
        },
        geoRadius: seo.radiusKm * 1000,
      },
      ...places.map((name) => ({ "@type": "City", name })),
    ],
    knowsAbout: siteContent.orbitStyles,
    knowsLanguage: "nl",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "DJ voor feesten",
      itemListElement: seo.feesten.map((feest) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: feest.title,
          url: `${url}/${feest.slug}`,
          serviceType: "DJ",
          provider: { "@id": businessId },
        },
      })),
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "boekingen",
      telephone: `+${siteContent.whatsappNumber}`,
      email: siteContent.email,
      availableLanguage: "nl",
    },
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function serviceSchema(feest: Feest) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: feest.title,
    description: feest.metaDescription,
    serviceType: "DJ",
    url: `${url}/${feest.slug}`,
    provider: { "@id": businessId },
    areaServed: places.map((name) => ({ "@type": "City", name })),
  };
}

export function breadcrumbSchema(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${url}/` },
      { "@type": "ListItem", position: 2, name, item: `${url}${path}` },
    ],
  };
}

export function faqItems(ids?: string[]) {
  const filled = seo.faq.filter((item) => item.answer.trim());
  return ids ? filled.filter((item) => ids.includes(item.id)) : filled;
}
