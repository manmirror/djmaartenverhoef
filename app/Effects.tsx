"use client";

import { useEffect } from "react";

// Rustige onthulling van blokken tijdens het scrollen. De inhoud is standaard
// gewoon zichtbaar: pas als dit script draait krijgt <html> de klasse
// "mf-motion", en alleen dan (en alleen zonder "reduced motion") starten de
// blokken iets lager en doorzichtig. Faalt het script, dan staat alles er.
export default function Effects() {
  useEffect(() => {
    const root = document.documentElement;
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || typeof IntersectionObserver === "undefined") return;

    // Wat al in beeld staat bij het laden meteen tonen, zonder animatie.
    const viewport = window.innerHeight;
    items.forEach((el) => {
      if (el.getBoundingClientRect().top < viewport * 0.92) el.classList.add("is-in");
    });
    root.classList.add("mf-motion");

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -5% 0px" }
    );
    items.forEach((el) => {
      if (!el.classList.contains("is-in")) io.observe(el);
    });

    return () => {
      io.disconnect();
      root.classList.remove("mf-motion");
    };
  }, []);

  return null;
}
