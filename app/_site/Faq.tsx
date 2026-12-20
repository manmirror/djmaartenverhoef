type Item = { id: string; question: string; answer: string };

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
              <p className="mf-faq-a">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
