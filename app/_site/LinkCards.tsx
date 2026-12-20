import Link from "next/link";

// Doorlinken naar de andere pagina's: soorten feesten en het werkgebied.
export default function LinkCards({
  heading,
  links,
}: {
  heading: string;
  links: { href: string; label: string }[];
}) {
  return (
    <section className="mf-linkcards" aria-labelledby="linkcards-title">
      <div className="mf-wrap">
        <h2 id="linkcards-title" className="mf-h3">
          {heading}
        </h2>
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href}>
                {link.label}
                <span aria-hidden="true"> →</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
