import Link from "next/link";

import { phoneDisplay, whatsappBase } from "./links";

type Item = { id: string; question: string; answer: string };

// Woorden in een antwoord die vanzelf een link worden. Het telefoonnummer
// opent WhatsApp.
const LINKS: [string, string][] = [
  ["DJ-calculator", "/prijs"],
  [phoneDisplay, whatsappBase],
];

function metLinks(tekst: string): React.ReactNode {
  for (const [woord, href] of LINKS) {
    const i = tekst.indexOf(woord);
    if (i >= 0) {
      return (
        <>
          {tekst.slice(0, i)}
          {href.startsWith("/") ? (
            <Link href={href}>{woord}</Link>
          ) : (
            <a href={href} target="_blank" rel="noopener">
              {woord}
              <span className="mf-sr"> (opent WhatsApp)</span>
            </a>
          )}
          {metLinks(tekst.slice(i + woord.length))}
        </>
      );
    }
  }
  return tekst;
}

// Veelgestelde vragen als uitklapbare blokken. Werkt zonder JavaScript
// (<details>), en de antwoorden staan gewoon in de HTML, zodat zoekmachines
// en AI-assistenten ze kunnen lezen.
export default function Faq({
  eyebrow,
  heading,
  items,
  light = true,
}: {
  eyebrow: string;
  heading: string;
  items: Item[];
  light?: boolean;
}) {
  return (
    <section className={`mf-faq${light ? " mf-light" : ""}`} id="vragen" aria-labelledby="faq-title">
      <div className="mf-wrap mf-faq-grid">
        <div className="mf-faq-head" data-reveal>
          <p className="mf-eyebrow">{eyebrow}</p>
          <h2 id="faq-title" className="mf-h2">
            {heading}
          </h2>
        </div>
        <div className="mf-faq-list">
          {items.map((item, i) => (
            <details className="mf-faq-item" key={item.id} open={i === 0} data-reveal>
              <summary>
                <h3 className="mf-faq-q">{item.question}</h3>
                <span className="mf-faq-icon" aria-hidden="true" />
              </summary>
              <p className="mf-faq-a">{metLinks(item.answer)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
