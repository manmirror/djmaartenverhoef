import Link from "next/link";

import type { Metadata } from "next";
import { notFound } from "next/navigation";

import ContactBlock from "../_site/ContactBlock";
import Faq from "../_site/Faq";
import JsonLd from "../_site/JsonLd";
import LinkCards from "../_site/LinkCards";
import PageHero from "../_site/PageHero";
import { pageMetadata } from "../_site/meta";
import SiteShell from "../_site/SiteShell";
import Steps from "../_site/Steps";
import { breadcrumbSchema, faqItems, faqSchema, serviceSchema } from "../_site/schema";
import { seo } from "@/content/seo";
import { siteContent } from "@/content/site";

// Eén pagina per soort feest: /dj-verjaardag, /dj-jubileum, /dj-bruiloft en
// /dj-bedrijfsfeest. De teksten staan in content/seo.ts.

// Alleen de feesten uit content/seo.ts; elk ander adres geeft een 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return seo.feesten.map((feest) => ({ feest: feest.slug }));
}

function findFeest(slug: string) {
  return seo.feesten.find((feest) => feest.slug === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ feest: string }>;
}): Promise<Metadata> {
  const feest = findFeest((await params).feest);
  if (!feest) return {};
  return pageMetadata({
    title: `${feest.title} | DJ Maarten Verhoef`,
    description: feest.metaDescription,
    path: `/${feest.slug}`,
  });
}

export default async function FeestPage({ params }: { params: Promise<{ feest: string }> }) {
  const feest = findFeest((await params).feest);
  if (!feest) notFound();

  const faq = faqItems(seo.faqPerPagina);
  const others = seo.feesten.filter((other) => other.slug !== feest.slug);

  return (
    <SiteShell>
      <JsonLd data={serviceSchema(feest)} />
      <JsonLd data={breadcrumbSchema(feest.menuLabel, `/${feest.slug}`)} />
      {faq.length > 0 && <JsonLd data={faqSchema(faq)} />}

      <PageHero
        crumb={feest.menuLabel}
        eyebrow={feest.eyebrow}
        heading={feest.heading}
        intro={feest.intro}
        image={siteContent.aboutPhoto ?? "/images/maarten-draait.jpg"}
        imageAlt={siteContent.aboutPhotoAlt}
        imageFocus={siteContent.aboutPhotoFocus}
      />

      <section className="mf-points mf-light" aria-labelledby="points-title">
        <div className="mf-wrap mf-points-grid">
          <div data-reveal>
            <p className="mf-eyebrow">Wat je kunt verwachten</p>
            <h2 id="points-title" className="mf-h2">
              Muziek die bij jouw gasten past.
            </h2>
          </div>
          <div data-reveal>
            <ul className="mf-points-list">
              {feest.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <h3 className="mf-points-sub">Muziekstijlen</h3>
            <ul className="mf-chips">
              {siteContent.orbitStyles.map((style) => (
                <li key={style}>{style}</li>
              ))}
            </ul>
            <p className="mf-points-more">
              <Link href="/#muziek">Beluister een set</Link> ·{" "}
              <Link href="/werkgebied">Bekijk het werkgebied</Link>
            </p>
          </div>
        </div>
      </section>

      <Steps />

      {faq.length > 0 && (
        <Faq eyebrow={seo.faqEyebrow} heading={seo.faqHeading} items={faq} light={false} />
      )}

      <ContactBlock />

      <LinkCards
        heading={seo.otherFeestenHeading}
        links={[
          ...others.map((other) => ({ href: `/${other.slug}`, label: other.title.replace(/ in Uithoorn en omgeving$/, "") })),
          { href: "/werkgebied", label: "Werkgebied: Uithoorn en omgeving" },
        ]}
      />
    </SiteShell>
  );
}
