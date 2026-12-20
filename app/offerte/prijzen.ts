// De prijzen en de berekening van een offerte. Gedeeld door de calculator op
// de site, de server en het beheer, zodat iedereen precies hetzelfde rekent.
//
// Alle bedragen zijn in euro's EXCLUSIEF btw. Particulieren zien de prijs
// inclusief btw, zakelijke klanten exclusief.

export type Soort = "particulier" | "zakelijk";
export type Pakket = "dj" | "compleet";
export type Licht = "standaard" | "extra";

export type Staffel = {
  /** Bovengrens in personen; null = "en meer". */
  totPersonen: number | null;
  /** Prijs van het geluid voor deze groepsgrootte. */
  prijs: number;
};

export type Prijzen = {
  /** Alleen als dit aan staat, ziet de bezoeker bedragen. */
  toonPrijzen: boolean;
  djUurParticulier: number;
  djUurZakelijk: number;
  minimumUren: number;
  geluid: Staffel[];
  lichtStandaard: number;
  lichtExtra: number;
  /** Vaste kosten per feest, bijvoorbeeld voorrijden en opbouw. */
  vasteKosten: number;
  vasteKostenLabel: string;
  btwPercentage: number;
  /** Zoveel dagen is een offerte geldig. */
  geldigDagen: number;
  /** Komt onderaan elke offerte, bv. voorwaarden of wat er inbegrepen is. */
  offerteVoet: string;
};

// Beginwaarden: bewust allemaal 0 en verborgen. Maarten vult de echte prijzen
// in via /beheer; tot die tijd ziet de bezoeker geen bedragen.
export const STANDAARD_PRIJZEN: Prijzen = {
  toonPrijzen: false,
  djUurParticulier: 0,
  djUurZakelijk: 0,
  minimumUren: 4,
  geluid: [
    { totPersonen: 75, prijs: 0 },
    { totPersonen: 150, prijs: 0 },
    { totPersonen: 300, prijs: 0 },
    { totPersonen: null, prijs: 0 },
  ],
  lichtStandaard: 0,
  lichtExtra: 0,
  vasteKosten: 0,
  vasteKostenLabel: "Voorrijden, opbouw en afbouw",
  btwPercentage: 21,
  geldigDagen: 14,
  offerteVoet: "",
};

function getal(waarde: unknown, standaard: number, min = 0, max = 100000): number {
  const n = typeof waarde === "number" ? waarde : Number(String(waarde ?? "").replace(",", "."));
  if (!Number.isFinite(n)) return standaard;
  return Math.min(max, Math.max(min, Math.round(n * 100) / 100));
}

/** Maakt van wat er binnenkomt (database of formulier) altijd geldige prijzen. */
export function normaliseerPrijzen(invoer: unknown): Prijzen {
  const p = (invoer && typeof invoer === "object" ? invoer : {}) as Record<string, unknown>;
  const s = STANDAARD_PRIJZEN;

  const staffelIn = Array.isArray(p.geluid) ? p.geluid : s.geluid;
  const geluid = staffelIn
    .slice(0, 8)
    .map((rij) => {
      const r = (rij ?? {}) as Record<string, unknown>;
      const tot = r.totPersonen;
      return {
        totPersonen:
          tot === null || tot === "" || tot === undefined ? null : getal(tot, 0, 1, 10000),
        prijs: getal(r.prijs, 0),
      };
    })
    // Van klein naar groot, met "en meer" altijd achteraan.
    .sort((a, b) => (a.totPersonen ?? Infinity) - (b.totPersonen ?? Infinity));
  // Er moet altijd een laatste rij "en meer" zijn.
  if (geluid.length === 0 || geluid[geluid.length - 1].totPersonen !== null) {
    geluid.push({ totPersonen: null, prijs: geluid.at(-1)?.prijs ?? 0 });
  }
  // Maar ook maar één.
  const eersteOpen = geluid.findIndex((rij) => rij.totPersonen === null);
  geluid.splice(eersteOpen + 1);

  return {
    toonPrijzen: Boolean(p.toonPrijzen),
    djUurParticulier: getal(p.djUurParticulier, s.djUurParticulier),
    djUurZakelijk: getal(p.djUurZakelijk, s.djUurZakelijk),
    minimumUren: getal(p.minimumUren, s.minimumUren, 1, 12),
    geluid,
    lichtStandaard: getal(p.lichtStandaard, s.lichtStandaard),
    lichtExtra: getal(p.lichtExtra, s.lichtExtra),
    vasteKosten: getal(p.vasteKosten, s.vasteKosten),
    vasteKostenLabel:
      String(p.vasteKostenLabel ?? s.vasteKostenLabel).trim().slice(0, 80) || s.vasteKostenLabel,
    btwPercentage: getal(p.btwPercentage, s.btwPercentage, 0, 50),
    geldigDagen: getal(p.geldigDagen, s.geldigDagen, 1, 365),
    offerteVoet: String(p.offerteVoet ?? "").slice(0, 2000),
  };
}

// ---- tijden ----

/** "21:30" → 1290 minuten. */
export function naarMinuten(tijd: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(tijd);
  if (!m) return null;
  const uur = Number(m[1]);
  const min = Number(m[2]);
  if (uur > 23 || min > 59) return null;
  return uur * 60 + min;
}

/** Duur in uren; een eindtijd vóór de begintijd valt op de volgende dag. */
export function duurUren(begin: string, eind: string): number | null {
  const b = naarMinuten(begin);
  const e = naarMinuten(eind);
  if (b === null || e === null) return null;
  const minuten = (e - b + 1440) % 1440;
  return minuten === 0 ? 24 : minuten / 60;
}

/** Een groep personen als tekst: "tot 75 personen", "75 tot 150", "300+". */
export function staffelLabel(staffel: Staffel[], index: number): string {
  const rij = staffel[index];
  const vorige = index > 0 ? staffel[index - 1].totPersonen : null;
  if (rij.totPersonen === null) return `Meer dan ${vorige ?? 0} personen`;
  if (vorige === null) return `Tot ${rij.totPersonen} personen`;
  return `${vorige} tot ${rij.totPersonen} personen`;
}

// ---- de berekening ----

export type Keuzes = {
  soort: Soort;
  pakket: Pakket;
  begin: string;
  eind: string;
  /** Index in de geluid-staffel. */
  personen: number;
  licht: Licht | null;
};

export type Regel = { omschrijving: string; bedrag: number };

export type Berekening = {
  regels: Regel[];
  subtotaal: number;
  btw: number;
  totaal: number;
  uren: number;
  gefactureerdeUren: number;
};

const rond = (n: number) => Math.round(n * 100) / 100;

export function urenTekst(uren: number): string {
  return `${String(uren).replace(".", ",")} uur`;
}

export function berekenOfferte(k: Keuzes, p: Prijzen): Berekening | null {
  const uren = duurUren(k.begin, k.eind);
  if (uren === null) return null;
  // Per half uur, en nooit minder dan het minimum.
  const gefactureerdeUren = Math.max(p.minimumUren, Math.ceil(uren * 2) / 2);
  const uurprijs = k.soort === "zakelijk" ? p.djUurZakelijk : p.djUurParticulier;

  const regels: Regel[] = [
    {
      omschrijving: `DJ, ${urenTekst(gefactureerdeUren)} (${k.begin} tot ${k.eind})`,
      bedrag: rond(gefactureerdeUren * uurprijs),
    },
  ];

  if (k.pakket === "compleet") {
    const index = Math.min(Math.max(0, k.personen), p.geluid.length - 1);
    regels.push({
      omschrijving: `Geluid, ${staffelLabel(p.geluid, index).toLowerCase()}`,
      bedrag: p.geluid[index].prijs,
    });
    regels.push(
      k.licht === "extra"
        ? { omschrijving: "Licht: extra uitlichting", bedrag: p.lichtExtra }
        : { omschrijving: "Licht: standaard", bedrag: p.lichtStandaard }
    );
  }

  if (p.vasteKosten > 0) {
    regels.push({ omschrijving: p.vasteKostenLabel, bedrag: p.vasteKosten });
  }

  return { ...totalen(regels, p.btwPercentage), uren, gefactureerdeUren };
}

/** Subtotaal, btw en totaal van een lijst regels (ook na aanpassen in het beheer). */
export function totalen(regels: Regel[], btwPercentage: number) {
  const subtotaal = rond(regels.reduce((som, r) => som + r.bedrag, 0));
  const btw = rond((subtotaal * btwPercentage) / 100);
  return { regels, subtotaal, btw, totaal: rond(subtotaal + btw) };
}

export function euro(bedrag: number): string {
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(bedrag);
}
