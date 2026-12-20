"use client";

import { useState } from "react";

type Props = {
  eyebrow: string;
  heading: string;
  headingId: string;
  styles: string[];
};

// De muziekstijlen draaien langzaam in een ovale baan om de kop, net als op
// de vorige site. De labels blijven rechtop staan. Met de knop (en met de
// muis erop) staat de beweging stil; bij "minder beweging" draait hij niet.
// Schermlezers krijgen de stijlen gewoon als lijst.
export default function StyleOrbit({ eyebrow, heading, headingId, styles }: Props) {
  const [paused, setPaused] = useState(false);

  return (
    <div className={`mf-orbit${paused ? " is-paused" : ""}`} data-reveal>
      <div className="mf-orbit-center">
        <p className="mf-eyebrow">{eyebrow}</p>
        <h2 id={headingId} className="mf-orbit-heading">
          {heading}
        </h2>
      </div>

      <ul className="mf-orbit-ring" aria-label="Muziekstijlen">
        {styles.map((style, i) => (
          <li
            key={style}
            className="mf-orbit-item"
            style={{ ["--angle" as string]: `${(360 / styles.length) * i}deg` }}
          >
            {style}
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="mf-orbit-toggle"
        aria-pressed={paused}
        onClick={() => setPaused((value) => !value)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          {paused ? (
            <path d="M4 2.5v11l9-5.5-9-5.5Z" fill="currentColor" />
          ) : (
            <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" />
          )}
        </svg>
        <span>{paused ? "Laat draaien" : "Pauzeer"}</span>
        <span className="mf-sr"> de draaiende stijlen</span>
      </button>
    </div>
  );
}
