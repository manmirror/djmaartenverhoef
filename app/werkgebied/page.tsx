import type { Metadata } from "next";

import ContactBlock from "../_site/ContactBlock";
import Faq from "../_site/Faq";
import JsonLd from "../_site/JsonLd";
import LinkCards from "../_site/LinkCards";
import PageHero from "../_site/PageHero";
import { pageMetadata } from "../_site/meta";
import SiteShell from "../_site/SiteShell";
import { breadcrumbSchema, faqItems, faqSchema } from "../_site/schema";
import { seo } from "@/content/seo";
import { siteContent } from "@/content/site";

const w = seo.werkgebied;

export const metadata: Metadata = pageMetadata({
  title: `${w.title} | DJ Maarten Verhoef`,
  description: w.metaDescription,
  path: "/werkgebied",
});

// Waar Maarten draait: Uithoorn en een straal van zo'n 20 km. De teksten
// staan in content/seo.ts.
export default function WerkgebiedPage() {
  const faq = faqItems(seo.faqPerPagina);

  return (
    <SiteShell>
      <JsonLd data={breadcrumbSchema("Werkgebied", "/werkgebied")} />
      {faq.length > 0 && <JsonLd data={faqSchema(faq)} />}

      <PageHero
        crumb="Werkgebied"
        eyebrow={w.eyebrow}
        heading={w.heading}
        intro={[w.intro]}
        image={siteContent.heroImage ?? "/images/maarten-booth-midnight.jpg"}
        imageAlt={siteContent.heroImageAlt}
        imageFocus={siteContent.heroImageFocus}
      />

      <section className="mf-places mf-light" aria-labelledby="places-title">
        <div className="mf-wrap mf-points-grid">
          <div data-reveal>
            <p className="mf-eyebrow">Straal van ±{seo.radiusKm} km</p>
            <h2 id="places-title" className="mf-h2">
              Hier draai ik.
            </h2>
          </div>
          <div data-reveal>
            <h3 className="mf-points-sub">{w.coreHeading}</h3>
            <ul className="mf-chips mf-chips-lg">
              {w.placesCore.map((place) => (
                <li key={place}>{place}</li>
              ))}
            </ul>
            <h3 className="mf-points-sub">{w.nearbyHeading}</h3>
            <ul className="mf-chips">
              {w.placesNearby.map((place) => (
                <li key={place}>{place}</li>
              ))}
            </ul>
            <h3 className="mf-points-sub">{w.fartherHeading}</h3>
            <p className="mf-points-text">{w.fartherText}</p>
          </div>
        </div>
      </section>

      <section className="mf-about mf-venues-band" aria-labelledby="venues-title">
        <div className="mf-wrap">
          <div className="mf-venues" data-reveal>
            <h2 id="venues-title" className="mf-h3">
              {w.venuesHeading}
            </h2>
            <ul>
              {siteContent.venues.map((venue) => (
                <li key={venue}>{venue}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <LinkCards
        heading="DJ voor"
        links={seo.feesten.map((feest) => ({ href: `/${feest.slug}`, label: feest.title.replace(/ in Uithoorn en omgeving$/, "") }))}
      />

      {faq.length > 0 && (
        <Faq eyebrow={seo.faqEyebrow} heading={seo.faqHeading} items={faq} light={false} />
      )}

      <ContactBlock regionLinked={false} />
    </SiteShell>
  );
}
