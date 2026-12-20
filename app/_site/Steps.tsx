import Corner from "../Corner";
import { siteContent } from "@/content/site";

// De vier stappen, van eerste contact tot lichten aan.
export default function Steps() {
  const settings = siteContent;
  return (
    <section className="mf-process mf-light" aria-labelledby="process-title">
      <div className="mf-wrap mf-process-grid">
        <div className="mf-process-head" data-reveal>
          <p className="mf-eyebrow">In vier stappen</p>
          <h2 id="process-title" className="mf-h2">
            {settings.sequenceHeading}
          </h2>
          <Corner variant="bottom" className="mf-process-corner" />
        </div>
        <ol className="mf-steps">
          {settings.steps.map((step) => {
            const [num, label] = step.number.split(/\s+—\s+/);
            return (
              <li className="mf-step" key={step.number} data-reveal>
                <span className="mf-step-num" aria-hidden="true">
                  {num}
                </span>
                <div className="mf-step-body">
                  <p className="mf-step-label">
                    <span className="mf-sr">Stap {num}: </span>
                    {label}
                  </p>
                  <h3 className="mf-step-title">{step.line}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
