import { seo } from "@/content/seo";
import { siteContent } from "@/content/site";

import { whatsappBase } from "../_site/links";

// /llms.txt: een korte samenvatting in platte tekst voor AI-assistenten
// (ChatGPT, Claude, Perplexity). Wordt opgebouwd uit dezelfde teksten als de
// site, zodat hij nooit verouderd raakt.
export const dynamic = "force-static";

export function GET() {
  const url = siteContent.siteUrl;
  const places = [...seo.werkgebied.placesCore, ...seo.werkgebied.placesNearby].join(", ");
  const faq = seo.faq
    .filter((item) => item.answer.trim())
    .map((item) => `### ${item.question}\n${item.answer}`)
    .join("\n\n");

  const body = `# ${siteContent.heroName}

> ${seo.businessDescription}

- Website: ${url}/
- Boeken en beschikbaarheid: via WhatsApp (${whatsappBase}) of per e-mail
- E-mail: ${siteContent.email}
- Gevestigd in: ${seo.homeTown}
- Werkgebied: ${places}, en verder in een straal van ongeveer ${seo.radiusKm} km rond ${seo.homeTown}
- Actief sinds: 1994
- Muziekstijlen: ${siteContent.orbitStyles.join(", ")}
- Gedraaid op onder meer: ${siteContent.venues.join(", ")}

## Pagina's

- [Home](${url}/): over Maarten, werkwijze, muziek en contact
- [Werkgebied](${url}/werkgebied): plaatsen rond ${seo.homeTown}
- [Offerte aanvragen](${url}/prijs): in een paar stappen een offerte op maat aanvragen
${seo.feesten.map((feest) => `- [${feest.title}](${url}/${feest.slug}): ${feest.metaDescription}`).join("\n")}

## Veelgestelde vragen

${faq}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
