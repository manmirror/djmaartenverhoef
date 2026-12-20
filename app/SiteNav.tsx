"use client";

import { useEffect, useRef, useState } from "react";

import WhatsAppIcon from "./WhatsAppIcon";

type Link = { label: string; href: string };

type Props = {
  links: Link[];
  ctaLabel: string;
  ctaHref: string;
};

// De menulinks en de boekingsknop in de kopbalk. Op een breed scherm staan de
// links gewoon naast elkaar; op een telefoon zitten ze achter een duidelijke
// knop "Menu". Zonder JavaScript blijven de links op een telefoon zichtbaar,
// onder het logo, zodat de navigatie altijd werkt.
export default function SiteNav({ links, ctaLabel, ctaHref }: Props) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Pas na het laden het inklapbare menu aanzetten (zie de CSS: .is-ready).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReady(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={`mf-nav${ready ? " is-ready" : ""}${open ? " is-open" : ""}`}>
      <button
        ref={buttonRef}
        type="button"
        className="mf-menu-btn"
        aria-expanded={open}
        aria-controls="mf-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="mf-menu-icon" aria-hidden="true">
          <span />
          <span />
        </span>
        {open ? "Sluiten" : "Menu"}
      </button>

      <ul className="mf-menu" id="mf-menu">
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      <a
        className="mf-btn mf-btn-primary mf-nav-cta"
        href={ctaHref}
        target="_blank"
        rel="noopener"
      >
        <WhatsAppIcon className="mf-btn-icon" />
        {ctaLabel}
        <span className="mf-sr">(opent WhatsApp)</span>
      </a>
    </div>
  );
}
