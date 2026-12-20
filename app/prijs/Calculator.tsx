"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  duurUren,
  staffelLabel,
  urenTekst,
  type Licht,
  type Pakket,
  type Soort,
  type Staffel,
  type Voorkeur,
} from "@/app/offerte/prijzen";

const VOORKEUR_TEKST: Record<Voorkeur, string> = {
  telefoon: "telefoon",
  whatsapp: "WhatsApp",
  email: "e-mail",
};

type Stap = "soort" | "pakket" | "tijd" | "personen" | "licht" | "gegevens";

const STAP_KOP: Record<Stap, string> = {
  soort: "Wat voor feest is het?",
  pakket: "Alleen een DJ, of ook geluid en licht?",
  tijd: "Wanneer is het feest?",
  personen: "Hoeveel gasten verwacht je?",
  licht: "Wat voor licht wil je?",
  gegevens: "Je overzicht en offerte",
};

const MELDINGEN: Record<string, string> = {
  incomplete: "Vul je naam, telefoonnummer en e-mailadres in.",
  phone: "Dat telefoonnummer lijkt niet te kloppen.",
  email: "Dat e-mailadres lijkt niet te kloppen.",
  datum: "Kies de datum van je feest.",
  tijd: "Kies een begin- en eindtijd.",
  voorkeur: "Kies hoe je op de hoogte gehouden wilt worden.",
  ratelimited: "Je hebt net al een aanvraag verstuurd. Probeer het over een kwartier nog eens.",
};

// Tijden per half uur. Begintijden van 10:00 tot 23:30.
const BEGINTIJDEN = Array.from({ length: 28 }, (_, i) => {
  const minuten = 600 + i * 30;
  return `${String(Math.floor(minuten / 60)).padStart(2, "0")}:${minuten % 60 ? "30" : "00"}`;
});

function eindtijden(begin: string, minUren: number): { tijd: string; uren: number }[] {
  const [u, m] = begin.split(":").map(Number);
  const start = u * 60 + m;
  const lijst = [];
  for (let duur = minUren * 60; duur <= 12 * 60; duur += 30) {
    const t = (start + duur) % 1440;
    lijst.push({
      tijd: `${String(Math.floor(t / 60)).padStart(2, "0")}:${t % 60 ? "30" : "00"}`,
      uren: duur / 60,
    });
  }
  return lijst;
}

function vandaag(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

type Props = {
  minimumUren: number;
  /** De groepen gasten (zonder prijzen: die ziet de bezoeker niet). */
  groepen: Staffel[];
  /** Vaste dienst die altijd meekomt, bv. "Voorrijden, opbouw en afbouw". */
  extraDienst: string | null;
  whatsappHref: string;
};

export default function Calculator({ minimumUren, groepen, extraDienst, whatsappHref }: Props) {
  const [soort, setSoort] = useState<Soort | null>(null);
  const [pakket, setPakket] = useState<Pakket | null>(null);
  const [datum, setDatum] = useState("");
  const [begin, setBegin] = useState("20:00");
  const [eind, setEind] = useState("");
  const [personen, setPersonen] = useState<number | null>(null);
  const [licht, setLicht] = useState<Licht | null>(null);
  const [voorkeur, setVoorkeur] = useState<Voorkeur | null>(null);
  const [gegevens, setGegevens] = useState({
    voornaam: "",
    achternaam: "",
    telefoon: "",
    email: "",
    plaats: "",
    opmerking: "",
    website: "",
  });

  const stappen: Stap[] = useMemo(
    () =>
      pakket === "dj"
        ? ["soort", "pakket", "tijd", "personen", "gegevens"]
        : ["soort", "pakket", "tijd", "personen", "licht", "gegevens"],
    [pakket]
  );
  const [index, setIndex] = useState(0);
  const stap = stappen[Math.min(index, stappen.length - 1)];
  const [melding, setMelding] = useState("");
  const [bezig, setBezig] = useState(false);
  const [klaar, setKlaar] = useState<string | null>(null);
  const kopRef = useRef<HTMLHeadingElement>(null);
  const eersteRender = useRef(true);

  const eindOpties = eindtijden(begin, minimumUren);
  // Past de gekozen eindtijd niet meer bij de begintijd, dan de eerste die past.
  const eindGeldig = eindOpties.some((o) => o.tijd === eind) ? eind : "";

  useEffect(() => {
    if (eersteRender.current) {
      eersteRender.current = false;
      return;
    }
    // Na een stap de focus op de nieuwe vraag, zodat een schermlezer meeleest.
    kopRef.current?.focus();
  }, [index, klaar]);

  const keuzes =
    soort && pakket && eindGeldig && personen !== null
      ? {
          soort,
          pakket,
          begin,
          eind: eindGeldig,
          personen,
          licht: pakket === "compleet" ? (licht ?? "standaard") : null,
        }
      : null;
  const duur = eindGeldig ? duurUren(begin, eindGeldig) : null;

  // Wat er in de offerte komt, zonder prijzen.
  const diensten: string[] = [];
  if (pakket) {
    const uren = duur === null ? null : Math.max(minimumUren, Math.ceil(duur * 2) / 2);
    diensten.push(uren ? `DJ, ${urenTekst(uren)}` : "DJ");
    if (pakket === "compleet") {
      diensten.push(
        personen !== null
          ? `Geluid, ${staffelLabel(groepen, personen).toLowerCase()}`
          : "Geluidsinstallatie"
      );
      diensten.push(licht === "extra" ? "Extra uitlichting" : "Standaard licht");
    }
    if (extraDienst) diensten.push(extraDienst);
  }

  function controleer(): string {
    if (stap === "soort" && !soort) return "Kies particulier of zakelijk.";
    if (stap === "pakket" && !pakket) return "Kies wat je nodig hebt.";
    if (stap === "tijd") {
      if (!datum) return "Kies de datum van je feest.";
      if (datum < vandaag()) return "Die datum is al geweest.";
      if (!eindGeldig) return `Kies een eindtijd. Een feest duurt minimaal ${minimumUren} uur.`;
    }
    if (stap === "personen" && personen === null) return "Kies hoeveel gasten er ongeveer komen.";
    if (stap === "licht" && !licht) return "Kies standaard licht of extra uitlichting.";
    if (stap === "gegevens") {
      if (!gegevens.voornaam.trim() || !gegevens.achternaam.trim()) return "Vul je voor- en achternaam in.";
      if ((gegevens.telefoon.match(/\d/g) ?? []).length < 8) return MELDINGEN.phone;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(gegevens.email.trim())) return MELDINGEN.email;
      if (!voorkeur) return MELDINGEN.voorkeur;
    }
    return "";
  }

  function volgende() {
    const fout = controleer();
    setMelding(fout);
    if (!fout) setIndex((i) => Math.min(i + 1, stappen.length - 1));
  }

  function vorige() {
    setMelding("");
    setIndex((i) => Math.max(0, i - 1));
  }

  async function verstuur(event: React.FormEvent) {
    event.preventDefault();
    if (stap !== "gegevens") {
      volgende();
      return;
    }
    if (!keuzes) return;
    const fout = controleer();
    setMelding(fout);
    if (fout) return;
    setBezig(true);
    try {
      const antwoord = await fetch("/api/offerte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...keuzes, datum, voorkeur, ...gegevens }),
      });
      const data = await antwoord.json().catch(() => ({}));
      if (antwoord.ok && data.ok) {
        setKlaar(data.nummer || "");
      } else {
        setMelding(
          MELDINGEN[data.error] ??
            "Er ging iets mis met versturen. Probeer het nog eens, of app Maarten direct."
        );
      }
    } catch {
      setMelding("Er ging iets mis met versturen. Probeer het nog eens, of app Maarten direct.");
    } finally {
      setBezig(false);
    }
  }

  const veld = (naam: keyof typeof gegevens) => ({
    value: gegevens[naam],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setGegevens((g) => ({ ...g, [naam]: e.target.value })),
  });

  if (klaar !== null) {
    return (
      <div className="mf-calc-done" role="status">
        <h2 className="mf-h2" ref={kopRef} tabIndex={-1}>
          Dank je wel{gegevens.voornaam ? `, ${gegevens.voornaam}` : ""}!
        </h2>
        <p>
          Je aanvraag{klaar ? ` (${klaar})` : ""} is binnen. Maarten kijkt of hij op{" "}
          {datum && new Date(`${datum}T12:00`).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}{" "}
          vrij is en stuurt je de offerte per mail naar <strong>{gegevens.email}</strong>.
          {voorkeur && voorkeur !== "email" && <> Verder houdt hij je op de hoogte via {VOORKEUR_TEKST[voorkeur]}.</>}
        </p>
        <p>
          Haast? <a href={whatsappHref} target="_blank" rel="noopener">App Maarten direct<span className="mf-sr"> (opent WhatsApp)</span></a>.
        </p>
      </div>
    );
  }

  return (
    <div className="mf-calc">
      <form className="mf-calc-form" onSubmit={verstuur} noValidate>
        <p className="mf-calc-progress">
          Stap {index + 1} van {stappen.length}
        </p>
        <div className="mf-calc-bar" aria-hidden="true">
          <span style={{ width: `${((index + 1) / stappen.length) * 100}%` }} />
        </div>

        <fieldset className="mf-calc-step" key={stap} aria-labelledby="calc-q">
          <h2 id="calc-q" className="mf-calc-q" ref={kopRef} tabIndex={-1}>
            {STAP_KOP[stap]}
          </h2>

          {stap === "soort" && (
            <div className="mf-choices">
              <Keuze naam="soort" waarde="particulier" gekozen={soort} kies={setSoort} titel="Particulier" tekst="Verjaardag, jubileum, bruiloft of ander privéfeest" />
              <Keuze naam="soort" waarde="zakelijk" gekozen={soort} kies={setSoort} titel="Zakelijk" tekst="Personeelsfeest, borrel, bedrijfsjubileum of evenement" />
            </div>
          )}

          {stap === "pakket" && (
            <div className="mf-choices">
              <Keuze naam="pakket" waarde="dj" gekozen={pakket} kies={setPakket} titel="Alleen een DJ" tekst="De locatie heeft zelf geluid en licht" />
              <Keuze naam="pakket" waarde="compleet" gekozen={pakket} kies={setPakket} titel="DJ met geluid en licht" tekst="Ik neem de geluidsinstallatie en verlichting mee" />
            </div>
          )}

          {stap === "tijd" && (
            <div className="mf-calc-fields">
              <div className="mf-field">
                <label htmlFor="calc-datum">Datum</label>
                <input id="calc-datum" type="date" min={vandaag()} value={datum} onChange={(e) => setDatum(e.target.value)} required />
              </div>
              <div className="mf-calc-times">
                <div className="mf-field">
                  <label htmlFor="calc-begin">Begintijd</label>
                  <select id="calc-begin" value={begin} onChange={(e) => setBegin(e.target.value)}>
                    {BEGINTIJDEN.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="mf-field">
                  <label htmlFor="calc-eind">Eindtijd</label>
                  <select id="calc-eind" value={eindGeldig} onChange={(e) => setEind(e.target.value)}>
                    <option value="">Kies…</option>
                    {eindOpties.map((o) => (
                      <option key={o.tijd} value={o.tijd}>
                        {o.tijd} ({urenTekst(o.uren)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="mf-calc-hint">Minimaal {minimumUren} uur. Een eindtijd na middernacht kan gewoon.</p>
            </div>
          )}

          {stap === "personen" && (
            <div className="mf-choices mf-choices-compact">
              {groepen.map((_, i) => (
                <Keuze key={i} naam="personen" waarde={i} gekozen={personen} kies={setPersonen} titel={staffelLabel(groepen, i)} />
              ))}
            </div>
          )}

          {stap === "licht" && (
            <div className="mf-choices">
              <Keuze naam="licht" waarde="standaard" gekozen={licht} kies={setLicht} titel="Standaard licht" tekst="Sfeervolle verlichting voor de dansvloer" />
              <Keuze naam="licht" waarde="extra" gekozen={licht} kies={setLicht} titel="Extra uitlichting" tekst="Meer licht en effecten, ook voor de zaal" />
            </div>
          )}

          {stap === "gegevens" && (
            <div className="mf-calc-fields">
              <p className="mf-calc-hint">Vul je gegevens in. Maarten checkt je datum en stuurt je een offerte op maat.</p>
              <div className="mf-calc-times">
                <div className="mf-field">
                  <label htmlFor="calc-voornaam">Voornaam <span aria-hidden="true">*</span></label>
                  <input id="calc-voornaam" autoComplete="given-name" required {...veld("voornaam")} />
                </div>
                <div className="mf-field">
                  <label htmlFor="calc-achternaam">Achternaam <span aria-hidden="true">*</span></label>
                  <input id="calc-achternaam" autoComplete="family-name" required {...veld("achternaam")} />
                </div>
              </div>
              <div className="mf-calc-times">
                <div className="mf-field">
                  <label htmlFor="calc-telefoon">Telefoonnummer <span aria-hidden="true">*</span></label>
                  <input id="calc-telefoon" type="tel" inputMode="tel" autoComplete="tel" required {...veld("telefoon")} />
                </div>
                <div className="mf-field">
                  <label htmlFor="calc-email">E-mailadres <span aria-hidden="true">*</span></label>
                  <input id="calc-email" type="email" autoComplete="email" required {...veld("email")} />
                </div>
              </div>
              <div className="mf-field">
                <label htmlFor="calc-plaats">Plaats of locatie van het feest</label>
                <input id="calc-plaats" autoComplete="off" {...veld("plaats")} />
              </div>
              <div className="mf-field">
                <label htmlFor="calc-opmerking">Nog iets wat Maarten moet weten?</label>
                <textarea id="calc-opmerking" rows={3} {...veld("opmerking")} />
              </div>
              <fieldset className="mf-calc-voorkeur">
                <legend>
                  Hoe wil je op de hoogte gehouden worden? <span aria-hidden="true">*</span>
                </legend>
                <div className="mf-choices mf-choices-drie">
                  <Keuze naam="voorkeur" waarde="telefoon" gekozen={voorkeur} kies={setVoorkeur} titel="Telefoon" />
                  <Keuze naam="voorkeur" waarde="whatsapp" gekozen={voorkeur} kies={setVoorkeur} titel="WhatsApp" />
                  <Keuze naam="voorkeur" waarde="email" gekozen={voorkeur} kies={setVoorkeur} titel="E-mail" />
                </div>
              </fieldset>
              <div className="mf-honeypot" aria-hidden="true">
                <label htmlFor="calc-website">Website</label>
                <input id="calc-website" tabIndex={-1} autoComplete="off" {...veld("website")} />
              </div>
              <p className="mf-calc-hint">
                * verplicht. Je gegevens gebruikt Maarten alleen om je een offerte te sturen en contact met je op te nemen over je feest.
              </p>
            </div>
          )}
        </fieldset>

        {melding && (
          <p className="mf-callback-error" role="alert">
            {melding}
          </p>
        )}

        <div className="mf-calc-nav">
          {index > 0 && (
            <button type="button" className="mf-btn mf-btn-outline" onClick={vorige}>
              Vorige
            </button>
          )}
          {stap === "gegevens" ? (
            <button key="verstuur" type="submit" className="mf-btn mf-btn-primary" disabled={bezig}>
              {bezig ? "Versturen…" : "Vraag offerte aan"}
            </button>
          ) : (
            // Eigen key: anders hergebruikt React deze knop als verstuurknop en
            // verstuurt dezelfde klik het formulier meteen.
            <button key="volgende" type="button" className="mf-btn mf-btn-primary" onClick={volgende}>
              Volgende
            </button>
          )}
        </div>
      </form>

      <aside className="mf-calc-summary" aria-labelledby="calc-summary-title">
        <h2 id="calc-summary-title" className="mf-calc-summary-title">Jouw feest</h2>
        <dl>
          <div><dt>Soort</dt><dd>{soort ? (soort === "zakelijk" ? "Zakelijk" : "Particulier") : "—"}</dd></div>
          <div><dt>Wat</dt><dd>{pakket ? (pakket === "dj" ? "Alleen DJ" : "DJ met geluid en licht") : "—"}</dd></div>
          <div>
            <dt>Wanneer</dt>
            <dd>
              {datum ? new Date(`${datum}T12:00`).toLocaleDateString("nl-NL", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "—"}
              {eindGeldig && duur ? <><br />{begin} tot {eindGeldig} ({urenTekst(duur)})</> : null}
            </dd>
          </div>
          <div><dt>Gasten</dt><dd>{personen !== null ? staffelLabel(groepen, personen) : "—"}</dd></div>
          {pakket === "compleet" && (
            <div><dt>Licht</dt><dd>{licht ? (licht === "extra" ? "Extra uitlichting" : "Standaard") : "—"}</dd></div>
          )}
        </dl>

        {diensten.length > 0 && (
          <div className="mf-calc-services">
            <h3 className="mf-calc-services-title">Wat je krijgt</h3>
            <ul>
              {diensten.map((dienst) => (
                <li key={dienst}>{dienst}</li>
              ))}
            </ul>
          </div>
        )}
        <p className="mf-calc-hint">
          Laat je gegevens achter, dan ontvang je per mail een offerte op maat, met de prijs erin.
        </p>
      </aside>
    </div>
  );
}

function Keuze<T extends string | number>({
  naam,
  waarde,
  gekozen,
  kies,
  titel,
  tekst,
}: {
  naam: string;
  waarde: T;
  gekozen: T | null;
  kies: (waarde: T) => void;
  titel: string;
  tekst?: string;
}) {
  const id = `calc-${naam}-${waarde}`;
  return (
    <label className={`mf-choice${gekozen === waarde ? " is-checked" : ""}`} htmlFor={id}>
      <input
        id={id}
        type="radio"
        name={naam}
        checked={gekozen === waarde}
        onChange={() => kies(waarde)}
      />
      <span className="mf-choice-mark" aria-hidden="true" />
      <span className="mf-choice-text">
        <strong>{titel}</strong>
        {tekst && <span>{tekst}</span>}
      </span>
    </label>
  );
}
