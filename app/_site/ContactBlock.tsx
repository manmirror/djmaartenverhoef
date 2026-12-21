import Link from "next/link";

import Corner from "../Corner";
import PrimaryCta from "./PrimaryCta";
import { whatsappWithText } from "./links";
import { siteContent } from "@/content/site";

// Het contactblok onderaan elke pagina: kop, tekst, hoofdknop en gegevens.
export default function ContactBlock({
  heading = siteContent.contactHeading,
  text = siteContent.contactText,
  regionLinked = true,
}: {
  heading?: string;
  text?: string;
  // Op de werkgebiedpagina zelf geen link naar die pagina.
  regionLinked?: boolean;
}) {
  const settings = siteContent;
  return (
    <section
      className="mf-contact"
      id="contact"
      aria-labelledby="contact-title"
      data-hide-sticky
    >
      <div className="mf-wrap mf-contact-grid">
        <div className="mf-contact-copy" data-reveal>
          <Corner className="mf-contact-corner" />
          <h2 id="contact-title" className="mf-contact-title">
            {heading}
          </h2>
          <p className="mf-contact-text">{text}</p>
          <div className="mf-contact-actions">
            <PrimaryCta className="mf-btn-lg" />
            <Link className="mf-btn mf-btn-outline mf-btn-lg" href="/prijs">
              Vraag een offerte aan
            </Link></div>
        </div>

        <dl className="mf-contact-details" data-reveal>
          <div>
            <dt>WhatsApp</dt>
            <dd>
              <a href={whatsappWithText} target="_blank" rel="noopener">
                Stuur me een appje
                <span className="mf-sr"> (opent WhatsApp)</span>
              </a>
            </dd>
          </div>
          <div>
            <dt>E-mail</dt>
            <dd>
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </dd>
          </div>
          <div>
            <dt>Regio</dt>
            <dd>
              {regionLinked ? (
                <Link href="/werkgebied">Uithoorn en 20 km rondom</Link>
              ) : (
                "Uithoorn en 20 km rondom"
              )}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
