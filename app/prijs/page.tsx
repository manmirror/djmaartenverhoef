import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import Corner from "../Corner";
import JsonLd from "../_site/JsonLd";
import SiteShell from "../_site/SiteShell";
import { whatsappWithText } from "../_site/links";
import { pageMetadata } from "../_site/meta";
import { breadcrumbSchema } from "../_site/schema";
import { leesPrijzen } from "../offerte/opslag";
import Calculator from "./Calculator";

export const metadata: Metadata = pageMetadata({
  title: "Wat kost een DJ? Vraag een offerte aan | DJ Maarten Verhoef",
  description:
    "Vertel in een paar stappen wat voor feest je geeft, met of zonder geluid en licht, en ontvang een offerte op maat van DJ Maarten Verhoef.",
  path: "/prijs",
});

// De offertecalculator. De instellingen komen uit het beheer (/beheer) en
// kunnen elk moment veranderen, dus deze pagina wordt per bezoek opgebouwd.
export default async function PrijsPagina() {
  await connection();
  const prijzen = await leesPrijzen();
  // Bezoekers zien geen prijzen, dus er gaan ook geen bedragen naar de
  // browser: alleen het minimum aantal uren, de groepen gasten en of er vaste
  // kosten (zoals voorrijden) bij komen.
  const groepen = prijzen.geluid.map((rij) => ({ totPersonen: rij.totPersonen, prijs: 0 }));
  const extraDienst = prijzen.vasteKosten > 0 ? prijzen.vasteKostenLabel : null;

  return (
    <SiteShell>
      <JsonLd data={breadcrumbSchema("Offerte aanvragen", "/prijs")} />
      <section className="mf-page-hero mf-calc-hero" aria-labelledby="page-title">
        <div className="mf-wrap">
          <nav aria-label="Kruimelpad" className="mf-crumbs">
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Offerte aanvragen</li>
            </ol>
          </nav>
          <p className="mf-eyebrow">Offerte aanvragen</p>
          <h1 id="page-title" className="mf-page-title">
            Wat kost een DJ?
          </h1>
          <p className="mf-hero-lead">
            Beantwoord een paar vragen over je feest en ontvang een offerte op maat, met de prijs erin.
          </p>
          <div data-hero-cta>
            <Corner className="mf-page-hero-corner" />
          </div>
        </div>
      </section>

      <section className="mf-calc-section mf-light" aria-label="Offerte aanvragen" data-hide-sticky>
        <div className="mf-wrap">
          <noscript>
            <p className="mf-calc-hint">
              De calculator werkt met JavaScript. Staat dat uit? App dan je datum, tijden en het soort feest naar Maarten.
            </p>
          </noscript>
          <Calculator
            minimumUren={prijzen.minimumUren}
            groepen={groepen}
            extraDienst={extraDienst}
            whatsappHref={whatsappWithText}
          />
        </div>
      </section>
    </SiteShell>
  );
}
