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
import { STANDAARD_PRIJZEN } from "../offerte/prijzen";
import Calculator from "./Calculator";

export const metadata: Metadata = pageMetadata({
  title: "Wat kost een DJ? Bereken je prijs | DJ Maarten Verhoef",
  description:
    "Bereken in een paar stappen wat een DJ voor jouw feest ongeveer kost, met of zonder geluid en licht, en vraag direct een offerte aan bij DJ Maarten Verhoef.",
  path: "/prijs",
});

// De prijscalculator. De prijzen komen uit het beheer (/beheer) en kunnen
// elk moment veranderen, dus deze pagina wordt per bezoek opgebouwd.
export default async function PrijsPagina() {
  await connection();
  const prijzen = await leesPrijzen();
  // Staan de prijzen nog niet aan, dan sturen we ook geen bedragen mee.
  const voorBezoeker = prijzen.toonPrijzen
    ? prijzen
    : {
        ...STANDAARD_PRIJZEN,
        minimumUren: prijzen.minimumUren,
        geluid: prijzen.geluid.map((rij) => ({ ...rij, prijs: 0 })),
      };

  return (
    <SiteShell>
      <JsonLd data={breadcrumbSchema("Prijs berekenen", "/prijs")} />
      <section className="mf-page-hero mf-calc-hero" aria-labelledby="page-title">
        <div className="mf-wrap">
          <nav aria-label="Kruimelpad" className="mf-crumbs">
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Prijs berekenen</li>
            </ol>
          </nav>
          <p className="mf-eyebrow">Prijs berekenen</p>
          <h1 id="page-title" className="mf-page-title">
            Wat kost een DJ?
          </h1>
          <p className="mf-hero-lead">
            {prijzen.toonPrijzen
              ? "Beantwoord een paar vragen en zie direct wat je ongeveer kwijt bent. Klopt het? Vraag dan meteen je offerte aan."
              : "Beantwoord een paar vragen over je feest en vraag direct een offerte op maat aan."}
          </p>
          <div data-hero-cta>
            <Corner className="mf-page-hero-corner" />
          </div>
        </div>
      </section>

      <section className="mf-calc-section mf-light" aria-label="Prijscalculator" data-hide-sticky>
        <div className="mf-wrap">
          <noscript>
            <p className="mf-calc-hint">
              De calculator werkt met JavaScript. Staat dat uit? App dan je datum, tijden en het soort feest naar Maarten.
            </p>
          </noscript>
          <Calculator prijzen={voorBezoeker} whatsappHref={whatsappWithText} />
        </div>
      </section>
    </SiteShell>
  );
}
