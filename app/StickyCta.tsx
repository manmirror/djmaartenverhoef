"use client";

import { useEffect, useState } from "react";

import WhatsAppIcon from "./WhatsAppIcon";

type Props = { label: string; href: string };

// Vaste boekingsknop onderin op een telefoon. Verschijnt pas als de knop in
// de hero uit beeld is, en verdwijnt weer zodra de contactsectie of het
// terugbelformulier in beeld komt, of zodra iemand een veld invult (dan staat
// het toetsenbord in beeld). Zo dekt hij nooit iets belangrijks af.
export default function StickyCta({ label, href }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const hero = document.querySelector("[data-hero-cta]");
    const blockers = Array.from(document.querySelectorAll("[data-hide-sticky]"));
    const inView = new Map<Element, boolean>();
    let typing = false;
    // Zolang de hero nog niet gemeten is: niet tonen.
    if (hero) inView.set(hero, true);

    const update = () => {
      const heroVisible = hero ? inView.get(hero) : false;
      const blocked = blockers.some((el) => inView.get(el));
      setVisible(!heroVisible && !blocked && !typing);
    };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => inView.set(entry.target, entry.isIntersecting));
      update();
    });
    if (hero) io.observe(hero);
    blockers.forEach((el) => io.observe(el));

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      typing = !!target?.matches("input, textarea, select");
      update();
    };
    const onFocusOut = () => {
      typing = false;
      update();
    };
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);

    return () => {
      io.disconnect();
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return (
    <div className={`mf-sticky${visible ? " is-visible" : ""}`} aria-hidden={!visible}>
      <a
        className="mf-btn mf-btn-primary mf-btn-block"
        href={href}
        target="_blank"
        rel="noopener"
        tabIndex={visible ? undefined : -1}
      >
        <WhatsAppIcon className="mf-btn-icon" />
        {label}
        <span className="mf-sr">(opent WhatsApp)</span>
      </a>
    </div>
  );
}
