import Image from "next/image";
import Link from "next/link";

import Corner from "../Corner";
import PrimaryCta from "./PrimaryCta";

// Kop van een vervolgpagina (werkgebied, soorten feesten): kruimelpad,
// grote kop, inleiding, hoofdknop en een echte foto.
export default function PageHero({
  crumb,
  eyebrow,
  heading,
  intro,
  image,
  imageAlt,
  imageFocus = "50% 30%",
}: {
  crumb: string;
  eyebrow: string;
  heading: string;
  intro: string[];
  image: string;
  imageAlt: string;
  imageFocus?: string;
}) {
  return (
    <section className="mf-page-hero" aria-labelledby="page-title">
      <div className="mf-wrap mf-page-hero-grid">
        <div className="mf-page-hero-copy">
          <nav aria-label="Kruimelpad" className="mf-crumbs">
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">{crumb}</li>
            </ol>
          </nav>
          <p className="mf-eyebrow">{eyebrow}</p>
          <h1 id="page-title" className="mf-page-title">
            {heading}
          </h1>
          {intro.map((paragraph, i) => (
            <p className={i === 0 ? "mf-hero-lead" : "mf-page-text"} key={i}>
              {paragraph}
            </p>
          ))}
          <div className="mf-hero-actions" data-hero-cta>
            <PrimaryCta className="mf-btn-lg" />
          </div>
          <Corner className="mf-page-hero-corner" />
        </div>
        <figure className="mf-page-hero-media">
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes="(max-width: 1023px) 100vw, 42vw"
            loading="eager"
            fetchPriority="high"
            style={{ objectPosition: imageFocus }}
          />
        </figure>
      </div>
    </section>
  );
}
