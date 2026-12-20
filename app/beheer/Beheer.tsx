"use client";

import { useCallback, useEffect, useState } from "react";

import type { Aanvraag, AanvraagStatus } from "@/app/offerte/opslag";
import {
  MINIMUM_UREN_VAST,
  VOORKEUR_LABEL,
  aantalTekst,
  berekenOfferte,
  maakRegel,
  euro,
  staffelLabel,
  tariefTekst,
  totalen,
  urenTekst,
  duurUren,
  type Prijzen,
  type Regel,
} from "@/app/offerte/prijzen";

const HEADER = "x-beheer-code";
const SLEUTEL = "beheer-code";

const STATUS_TEKST: Record<AanvraagStatus, string> = {
  nieuw: "Nieuw",
  verstuurd: "Offerte verstuurd",
  geboekt: "Geboekt",
  afgewezen: "Afgewezen",
};

type Data = { prijzen: Prijzen; aanvragen: Aanvraag[]; database: boolean; mail: boolean };

function datumKort(datum: string) {
  const d = new Date(`${datum}T12:00`);
  return Number.isNaN(d.getTime())
    ? datum
    : d.toLocaleDateString("nl-NL", { weekday: "short", day: "numeric", month: "long", year: "numeric" });
}

export default function Beheer() {
  const [code, setCode] = useState<string | null>(null);
  const [invoer, setInvoer] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [fout, setFout] = useState("");
  const [tab, setTab] = useState<"aanvragen" | "prijzen">("aanvragen");
  const [open, setOpen] = useState<string | null>(null);
  const [herstel, setHerstel] = useState<string | null>(null);

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("herstel");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (token) setHerstel(token);
    try {
      setCode(localStorage.getItem(SLEUTEL) ?? "");
    } catch {
      setCode("");
    }
  }, []);

  const laad = useCallback(async (c: string) => {
    const antwoord = await fetch("/api/offerte/beheer", { headers: { [HEADER]: c } });
    if (antwoord.status === 401) {
      setFout("Die code klopt niet.");
      setCode("");
      try {
        localStorage.removeItem(SLEUTEL);
      } catch {}
      return;
    }
    if (!antwoord.ok) {
      const d = await antwoord.json().catch(() => ({}));
      setFout(
        d.error === "geen-code"
          ? "Er is nog geen code ingesteld. Zet BEHEER_CODE (of VERZOEKJES_CODE) in Vercel."
          : d.error === "te-vaak"
            ? "Te vaak een foute code. Probeer het over een kwartier opnieuw."
            : "Laden mislukte."
      );
      return;
    }
    setFout("");
    setData(await antwoord.json());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (code) void laad(code);
  }, [code, laad]);

  if (code === null) return null;

  if (herstel) {
    return (
      <NieuweCode
        token={herstel}
        klaar={(nieuw) => {
          try {
            localStorage.setItem(SLEUTEL, nieuw);
          } catch {}
          window.history.replaceState(null, "", "/beheer");
          setHerstel(null);
          setFout("");
          setInvoer("");
          setCode(nieuw);
        }}
        annuleer={() => {
          window.history.replaceState(null, "", "/beheer");
          setHerstel(null);
        }}
      />
    );
  }

  if (!code) {
    return (
      <form
        className="mf-admin-login"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            localStorage.setItem(SLEUTEL, invoer);
          } catch {}
          setCode(invoer);
        }}
      >
        <h1 className="mf-h2">Beheer</h1>
        <div className="mf-field">
          <label htmlFor="beheer-code">Code</label>
          <input id="beheer-code" type="password" value={invoer} onChange={(e) => setInvoer(e.target.value)} autoComplete="current-password" />
        </div>
        {fout && <p className="mf-callback-error" role="alert">{fout}</p>}
        <button className="mf-btn mf-btn-primary" type="submit">Open</button>
        <CodeVergeten />
      </form>
    );
  }

  const vergrendel = () => {
    try {
      localStorage.removeItem(SLEUTEL);
    } catch {}
    setData(null);
    setCode("");
    setInvoer("");
  };

  return (
    <div>
      <header className="mf-admin-head">
        <h1 className="mf-h2">Beheer</h1>
        <div className="mf-admin-tabs">
          <button aria-pressed={tab === "aanvragen"} className={tab === "aanvragen" ? "is-active" : ""} onClick={() => setTab("aanvragen")}>
            Aanvragen{data ? ` (${data.aanvragen.filter((a) => a.status === "nieuw").length} nieuw)` : ""}
          </button>
          <button aria-pressed={tab === "prijzen"} className={tab === "prijzen" ? "is-active" : ""} onClick={() => setTab("prijzen")}>
            Prijzen
          </button>
          <button className="mf-admin-lock" onClick={vergrendel}>Vergrendel</button>
        </div>
      </header>

      {fout && <p className="mf-callback-error" role="alert">{fout}</p>}
      {data && !data.database && (
        <p className="mf-admin-warn">
          Er is geen database gekoppeld. Aanvragen komen alleen per mail binnen en prijzen kunnen niet bewaard worden. Zie VERZOEKJES.md, stap 1.
        </p>
      )}
      {data && !data.mail && (
        <p className="mf-admin-warn">RESEND_API_KEY ontbreekt: er kan geen mail verstuurd worden.</p>
      )}

      {!data ? (
        <p>Laden…</p>
      ) : tab === "prijzen" ? (
        <PrijzenForm code={code} prijzen={data.prijzen} opgeslagen={(prijzen) => setData({ ...data, prijzen })} />
      ) : (
        <div className="mf-admin-list">
          {data.aanvragen.length === 0 && <p>Nog geen aanvragen.</p>}
          {data.aanvragen.map((a) => (
            <article key={a.id} className={`mf-admin-card${open === a.id ? " is-open" : ""}`}>
              <button className="mf-admin-card-head" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? null : a.id)}>
                <span className={`mf-admin-status is-${a.status}`}>{STATUS_TEKST[a.status]}</span>
                <strong>{a.voornaam} {a.achternaam}</strong>
                <span>{datumKort(a.datum)}</span>
                <span className="mf-admin-muted">{a.nummer}</span>
              </button>
              {open === a.id && (
                <AanvraagDetail
                  code={code}
                  aanvraag={a}
                  prijzen={data.prijzen}
                  bijgewerkt={(nieuw) =>
                    setData({
                      ...data,
                      aanvragen: nieuw
                        ? data.aanvragen.map((x) => (x.id === nieuw.id ? nieuw : x))
                        : data.aanvragen.filter((x) => x.id !== a.id),
                    })
                  }
                />
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function AanvraagDetail({
  code,
  aanvraag,
  prijzen,
  bijgewerkt,
}: {
  code: string;
  aanvraag: Aanvraag;
  prijzen: Prijzen;
  bijgewerkt: (a: Aanvraag | null) => void;
}) {
  type Invoer = { omschrijving: string; aantal: string; prijs: string; btw: string };
  const naarInvoer = (r: Regel): Invoer => ({
    omschrijving: r.omschrijving,
    aantal: aantalTekst(r.aantal),
    prijs: String(r.prijs).replace(".", ","),
    btw: String(r.btw),
  });
  const [regels, setRegels] = useState<Invoer[]>(aanvraag.regels.map(naarInvoer));
  const zet = (i: number, veld: keyof Invoer, waarde: string) =>
    setRegels(regels.map((x, j) => (j === i ? { ...x, [veld]: waarde } : x)));
  const [bericht, setBericht] = useState(aanvraag.bericht);
  const [status, setStatus] = useState<AanvraagStatus>(aanvraag.status);
  const [melding, setMelding] = useState("");
  const [bezig, setBezig] = useState(false);

  const alsGetal = (w: string) => Number(w.replace(",", ".")) || 0;
  const alsRegels: Regel[] = regels
    .filter((r) => r.omschrijving.trim())
    .map((r) => maakRegel(r.omschrijving, alsGetal(r.aantal), alsGetal(r.prijs), alsGetal(r.btw)));
  const t = totalen(alsRegels);
  // De tarieven die je per regel kunt kiezen; een afwijkend oud tarief blijft kiesbaar.
  const tarieven = [...new Set([0, prijzen.btwDj, prijzen.btwPercentage, ...alsRegels.map((r) => r.btw)])].sort((a, b) => a - b);
  const uren = duurUren(aanvraag.keuzes.begin, aanvraag.keuzes.eind);

  async function stuur(methode: "PATCH" | "POST" | "DELETE") {
    setBezig(true);
    setMelding("");
    try {
      const antwoord = await fetch(`/api/offerte/beheer/${aanvraag.id}`, {
        method: methode,
        headers: { [HEADER]: code, "Content-Type": "application/json" },
        body: methode === "DELETE" ? undefined : JSON.stringify({ regels: alsRegels, bericht, status }),
      });
      const d = await antwoord.json().catch(() => ({}));
      if (!antwoord.ok) {
        setMelding(
          d.error === "mail"
            ? `Mail niet verstuurd: ${d.detail ?? "onbekende fout"}`
            : d.error === "leeg"
              ? "Een offerte zonder regels kan niet verstuurd worden."
              : "Dat lukte niet."
        );
        return;
      }
      if (methode === "DELETE") {
        bijgewerkt(null);
        return;
      }
      bijgewerkt(d.aanvraag);
      setStatus(d.aanvraag.status);
      setMelding(methode === "POST" ? `Offerte verstuurd naar ${aanvraag.email}.` : "Bewaard.");
    } catch {
      setMelding("Geen verbinding.");
    } finally {
      setBezig(false);
    }
  }

  function herbereken() {
    const nieuw = berekenOfferte(aanvraag.keuzes, prijzen);
    if (nieuw) setRegels(nieuw.regels.map(naarInvoer));
  }

  return (
    <div className="mf-admin-detail">
      <div className="mf-admin-cols">
        <dl className="mf-admin-dl">
          <dt>Feest</dt>
          <dd>{datumKort(aanvraag.datum)}, {aanvraag.keuzes.begin} tot {aanvraag.keuzes.eind}{uren ? ` (${urenTekst(uren)})` : ""}</dd>
          <dt>Soort</dt>
          <dd>{aanvraag.keuzes.soort === "zakelijk" ? "Zakelijk" : "Particulier"}</dd>
          <dt>Wat</dt>
          <dd>
            {aanvraag.keuzes.pakket === "dj"
              ? "Alleen DJ"
              : `DJ met geluid en ${aanvraag.keuzes.licht === "extra" ? "extra uitlichting" : "standaard licht"}`}
          </dd>
          <dt>Gasten</dt>
          <dd>{aanvraag.personenLabel}</dd>
          {aanvraag.plaats && (<><dt>Plaats</dt><dd>{aanvraag.plaats}</dd></>)}
          {aanvraag.opmerking && (<><dt>Opmerking</dt><dd className="mf-admin-pre">{aanvraag.opmerking}</dd></>)}
        </dl>
        <dl className="mf-admin-dl">
          <dt>Naam</dt>
          <dd>{aanvraag.voornaam} {aanvraag.achternaam}</dd>
          <dt>Telefoon</dt>
          <dd><a href={`tel:${aanvraag.telefoon.replace(/[^\d+]/g, "")}`}>{aanvraag.telefoon}</a></dd>
          <dt>E-mail</dt>
          <dd><a href={`mailto:${aanvraag.email}`}>{aanvraag.email}</a></dd>
          {aanvraag.voorkeur && (<><dt>Contact via</dt><dd><strong>{VOORKEUR_LABEL[aanvraag.voorkeur]}</strong></dd></>)}
          <dt>Ontvangen</dt>
          <dd>{new Date(aanvraag.ontvangen).toLocaleString("nl-NL")}</dd>
          {aanvraag.verstuurd && (<><dt>Offerte verstuurd</dt><dd>{new Date(aanvraag.verstuurd).toLocaleString("nl-NL")}</dd></>)}
        </dl>
      </div>

      <h3 className="mf-admin-h3">Offerte {aanvraag.nummer}</h3>
      <p className="mf-admin-muted">Prijzen per stuk of per uur, exclusief btw. Pas aan wat nodig is; de klant ziet precies deze regels.</p>
      <div className="mf-admin-lines">
        <div className="mf-admin-line mf-admin-regel mf-admin-regel-kop" aria-hidden="true">
          <span>Omschrijving</span>
          <span>Aantal</span>
          <span>Prijs per stuk/uur</span>
          <span>Btw</span>
          <span>Totaal</span>
          <span />
        </div>
        {regels.map((r, i) => {
          const id = `r-${aanvraag.id}-${i}`;
          return (
            <div className="mf-admin-line mf-admin-regel" key={i}>
              <label className="mf-sr" htmlFor={`${id}-o`}>Omschrijving regel {i + 1}</label>
              <input id={`${id}-o`} value={r.omschrijving} onChange={(e) => zet(i, "omschrijving", e.target.value)} />
              <label className="mf-sr" htmlFor={`${id}-a`}>Aantal regel {i + 1}</label>
              <input id={`${id}-a`} inputMode="decimal" value={r.aantal} onChange={(e) => zet(i, "aantal", e.target.value)} />
              <label className="mf-sr" htmlFor={`${id}-p`}>Prijs per stuk of uur, regel {i + 1}</label>
              <span className="mf-admin-input">
                <span aria-hidden="true">€</span>
                <input id={`${id}-p`} inputMode="decimal" value={r.prijs} onChange={(e) => zet(i, "prijs", e.target.value)} />
              </span>
              <label className="mf-sr" htmlFor={`${id}-b`}>Btw-tarief regel {i + 1}</label>
              <select id={`${id}-b`} value={String(alsGetal(r.btw))} onChange={(e) => zet(i, "btw", e.target.value)}>
                {tarieven.map((tarief) => (
                  <option key={tarief} value={String(tarief)}>{tariefTekst(tarief)}</option>
                ))}
              </select>
              <span className="mf-admin-regel-totaal">{euro(alsGetal(r.aantal) * alsGetal(r.prijs))}</span>
              <button type="button" className="mf-admin-x" aria-label={`Verwijder regel ${i + 1}`} onClick={() => setRegels(regels.filter((_, j) => j !== i))}>×</button>
            </div>
          );
        })}
      </div>
      <div className="mf-admin-row">
        <button type="button" className="mf-btn mf-btn-outline mf-admin-small" onClick={() => setRegels([...regels, { omschrijving: "", aantal: "1", prijs: "0", btw: String(prijzen.btwPercentage) }])}>+ Regel</button>
        <button type="button" className="mf-btn mf-btn-outline mf-admin-small" onClick={herbereken}>Herbereken met huidige prijzen</button>
      </div>
      <table className="mf-admin-totals">
        <tbody>
          <tr><td>Subtotaal</td><td>{euro(t.subtotaal)}</td></tr>
          {t.btwPerTarief.map((b) => (
            <tr key={b.tarief}><td>Btw {tariefTekst(b.tarief)} over {euro(b.grondslag)}</td><td>{euro(b.btw)}</td></tr>
          ))}
          <tr><th>Totaal</th><th>{euro(t.totaal)}</th></tr>
        </tbody>
      </table>

      <div className="mf-field">
        <label htmlFor={`bericht-${aanvraag.id}`}>Persoonlijk bericht boven de offerte</label>
        <textarea id={`bericht-${aanvraag.id}`} rows={3} value={bericht} placeholder="Bedankt voor je aanvraag! Hieronder vind je mijn offerte." onChange={(e) => setBericht(e.target.value)} />
      </div>
      <div className="mf-field mf-admin-status-field">
        <label htmlFor={`status-${aanvraag.id}`}>Status</label>
        <select id={`status-${aanvraag.id}`} value={status} onChange={(e) => setStatus(e.target.value as AanvraagStatus)}>
          {Object.entries(STATUS_TEKST).map(([waarde, tekst]) => (
            <option key={waarde} value={waarde}>{tekst}</option>
          ))}
        </select>
      </div>

      {melding && <p className="mf-admin-melding" role="status">{melding}</p>}

      <div className="mf-admin-row">
        <button type="button" className="mf-btn mf-btn-outline" disabled={bezig} onClick={() => stuur("PATCH")}>Bewaar</button>
        <button
          type="button"
          className="mf-btn mf-btn-primary"
          disabled={bezig}
          onClick={() => {
            if (window.confirm(`Offerte van ${euro(t.totaal)} (incl. btw) versturen naar ${aanvraag.email}?`)) void stuur("POST");
          }}
        >
          {aanvraag.verstuurd ? "Verstuur opnieuw" : "Akkoord, verstuur offerte"}
        </button>
        <button
          type="button"
          className="mf-admin-delete"
          disabled={bezig}
          onClick={() => {
            if (window.confirm(`Aanvraag van ${aanvraag.voornaam} ${aanvraag.achternaam} definitief verwijderen?`)) void stuur("DELETE");
          }}
        >
          Verwijder aanvraag
        </button>
      </div>
    </div>
  );
}

function PrijzenForm({
  code,
  prijzen,
  opgeslagen,
}: {
  code: string;
  prijzen: Prijzen;
  opgeslagen: (p: Prijzen) => void;
}) {
  const [p, setP] = useState(prijzen);
  const [melding, setMelding] = useState("");
  const [bezig, setBezig] = useState(false);

  const getal = (naam: keyof Prijzen, label: string, achter = "€") => (
    <div className="mf-field">
      <label htmlFor={`p-${naam}`}>{label}</label>
      <div className="mf-admin-input">
        {achter === "€" && <span aria-hidden="true">€</span>}
        <input
          id={`p-${naam}`}
          inputMode="decimal"
          value={String(p[naam] as number)}
          onChange={(e) => setP({ ...p, [naam]: e.target.value as unknown as number })}
        />
        {achter !== "€" && <span aria-hidden="true">{achter}</span>}
      </div>
    </div>
  );

  async function bewaar(e: React.FormEvent) {
    e.preventDefault();
    setBezig(true);
    setMelding("");
    const antwoord = await fetch("/api/offerte/beheer", {
      method: "PUT",
      headers: { [HEADER]: code, "Content-Type": "application/json" },
      body: JSON.stringify({ prijzen: p }),
    }).catch(() => null);
    setBezig(false);
    if (!antwoord?.ok) {
      setMelding("Bewaren mislukte.");
      return;
    }
    const d = await antwoord.json();
    setP(d.prijzen);
    opgeslagen(d.prijzen);
    setMelding("Prijzen bewaard. De calculator rekent er direct mee.");
  }

  return (
    <form className="mf-admin-prices" onSubmit={bewaar}>
      <p className="mf-admin-muted">Alle bedragen exclusief btw. Bezoekers van de site zien geen prijzen: ze staan alleen in de offerte die jij verstuurt.</p>


      <h2 className="mf-admin-h3">DJ</h2>
      <div className="mf-admin-grid">
        {getal("djUurParticulier", "Uurprijs particulier")}
        {getal("djUurZakelijk", "Uurprijs zakelijk")}
        {getal("minimumUren", "Minimaal aantal uren", "uur")}
        <p className="mf-admin-muted">Minimaal {MINIMUM_UREN_VAST} uur; een lager getal wordt bij bewaren {MINIMUM_UREN_VAST}.</p>
      </div>

      <h2 className="mf-admin-h3">Geluid, per aantal gasten</h2>
      <div className="mf-admin-staffel">
        {p.geluid.map((rij, i) => (
          <div className="mf-admin-line" key={i}>
            <label className="mf-sr" htmlFor={`g-${i}-tot`}>Tot aantal personen, rij {i + 1}</label>
            {rij.totPersonen === null ? (
              <span className="mf-admin-muted">{staffelLabel(p.geluid, i)}</span>
            ) : (
              <span className="mf-admin-input">
                <span aria-hidden="true">tot</span>
                <input
                  id={`g-${i}-tot`}
                  inputMode="numeric"
                  value={String(rij.totPersonen)}
                  onChange={(e) => setP({ ...p, geluid: p.geluid.map((x, j) => (j === i ? { ...x, totPersonen: e.target.value as unknown as number } : x)) })}
                />
                <span aria-hidden="true">personen</span>
              </span>
            )}
            <label className="mf-sr" htmlFor={`g-${i}-prijs`}>Prijs geluid, {staffelLabel(p.geluid, i)}</label>
            <span className="mf-admin-input">
              <span aria-hidden="true">€</span>
              <input
                id={`g-${i}-prijs`}
                inputMode="decimal"
                value={String(rij.prijs)}
                onChange={(e) => setP({ ...p, geluid: p.geluid.map((x, j) => (j === i ? { ...x, prijs: e.target.value as unknown as number } : x)) })}
              />
            </span>
            {rij.totPersonen !== null && p.geluid.length > 2 ? (
              <button type="button" className="mf-admin-x" aria-label={`Verwijder rij ${i + 1}`} onClick={() => setP({ ...p, geluid: p.geluid.filter((_, j) => j !== i) })}>×</button>
            ) : (
              <span />
            )}
          </div>
        ))}
      </div>
      <button
        type="button"
        className="mf-btn mf-btn-outline mf-admin-small"
        onClick={() => {
          const grenzen = p.geluid.filter((r) => r.totPersonen !== null).map((r) => Number(r.totPersonen));
          const volgende = (grenzen.at(-1) ?? 0) + 100;
          setP({ ...p, geluid: [...p.geluid.slice(0, -1), { totPersonen: volgende, prijs: 0 }, p.geluid[p.geluid.length - 1]] });
        }}
      >
        + Groep
      </button>

      <h2 className="mf-admin-h3">Licht</h2>
      <div className="mf-admin-grid">
        {getal("lichtStandaard", "Standaard licht")}
        {getal("lichtExtra", "Extra uitlichting")}
      </div>

      <h2 className="mf-admin-h3">Overig</h2>
      <div className="mf-admin-grid">
        <div className="mf-field">
          <label htmlFor="p-vasteKostenLabel">Vaste kosten: omschrijving</label>
          <input id="p-vasteKostenLabel" value={p.vasteKostenLabel} onChange={(e) => setP({ ...p, vasteKostenLabel: e.target.value })} />
        </div>
        {getal("vasteKosten", "Vaste kosten per feest (0 = niet tonen)")}
        {getal("btwDj", "Btw op de DJ (optreden)", "%")}
        {getal("btwPercentage", "Btw op geluid, licht en overige kosten", "%")}
        {getal("geldigDagen", "Offerte geldig", "dagen")}
      </div>
      <div className="mf-field">
        <label htmlFor="p-voet">Tekst onderaan elke offerte (bv. wat er inbegrepen is, voorwaarden)</label>
        <textarea id="p-voet" rows={4} value={p.offerteVoet} onChange={(e) => setP({ ...p, offerteVoet: e.target.value })} />
      </div>

      {melding && <p className="mf-admin-melding" role="status">{melding}</p>}
      <button type="submit" className="mf-btn mf-btn-primary" disabled={bezig}>{bezig ? "Bewaren…" : "Bewaar prijzen"}</button>
    </form>
  );
}

function CodeVergeten() {
  const [stand, setStand] = useState<"dicht" | "open" | "bezig" | "verstuurd">("dicht");
  const [fout, setFout] = useState("");

  if (stand === "dicht") {
    return (
      <button type="button" className="mf-admin-link" onClick={() => setStand("open")}>
        Code vergeten?
      </button>
    );
  }
  if (stand === "verstuurd") {
    return (
      <p className="mf-admin-melding" role="status">
        Check je mail. Er is een link verstuurd naar het e-mailadres van het beheer; die is een half uur geldig en werkt één keer.
      </p>
    );
  }

  const stuur = async () => {
    setStand("bezig");
    setFout("");
    const antwoord = await fetch("/api/offerte/beheer/herstel", { method: "POST" }).catch(() => null);
    if (antwoord?.ok) {
      setStand("verstuurd");
      return;
    }
    const d = antwoord ? await antwoord.json().catch(() => ({})) : {};
    setFout(
      d.error === "te-vaak"
        ? "Je hebt al een paar keer een link aangevraagd. Probeer het over een kwartier opnieuw."
        : d.error === "geen-mail"
          ? "Er kan geen mail verstuurd worden: RESEND_API_KEY ontbreekt in Vercel."
          : d.error === "geen-database"
            ? "Er is geen database gekoppeld, dus een nieuwe code kan niet bewaard worden."
            : "Versturen mislukte. Probeer het later opnieuw."
    );
    setStand("open");
  };

  return (
    <div className="mf-admin-vergeten">
      <p>We sturen een link naar het e-mailadres van het beheer. Daarmee stel je een nieuwe code in.</p>
      {fout && <p className="mf-callback-error" role="alert">{fout}</p>}
      <button type="button" className="mf-btn mf-btn-outline" onClick={stuur} disabled={stand === "bezig"}>
        {stand === "bezig" ? "Versturen…" : "Stuur herstellink"}
      </button>
    </div>
  );
}

const CODE_TEKENS = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function maakCode(): string {
  const getallen = crypto.getRandomValues(new Uint32Array(16));
  const tekens = Array.from(getallen, (n) => CODE_TEKENS[n % CODE_TEKENS.length]).join("");
  return tekens.match(/.{4}/g)!.join("-");
}

function NieuweCode({ token, klaar, annuleer }: { token: string; klaar: (code: string) => void; annuleer: () => void }) {
  const [nieuw, setNieuw] = useState("");
  const [fout, setFout] = useState("");
  const [bezig, setBezig] = useState(false);

  const bewaar = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = nieuw.trim();
    if (code.length < 10) {
      setFout("Kies een code van minstens 10 tekens, of laat er een maken.");
      return;
    }
    setBezig(true);
    setFout("");
    const antwoord = await fetch("/api/offerte/beheer/herstel/nieuw", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token, code }),
    }).catch(() => null);
    setBezig(false);
    if (antwoord?.ok) {
      klaar(code);
      return;
    }
    const d = antwoord ? await antwoord.json().catch(() => ({})) : {};
    setFout(
      d.error === "verlopen"
        ? "Deze link is verlopen of al gebruikt. Vraag een nieuwe aan via “Code vergeten?”."
        : d.error === "te-vaak"
          ? "Te veel pogingen. Probeer het over een kwartier opnieuw."
          : d.error === "te-kort"
            ? "Kies een code van minstens 10 tekens."
            : "Bewaren mislukte. Probeer het opnieuw."
    );
  };

  return (
    <form className="mf-admin-login" onSubmit={bewaar}>
      <h1 className="mf-h2">Nieuwe code</h1>
      <p>Kies een nieuwe code voor het beheer, of laat er een maken. Bewaar hem op een veilige plek, bijvoorbeeld in je wachtwoordbeheerder.</p>
      <div className="mf-field">
        <label htmlFor="beheer-nieuw">Nieuwe code (minstens 10 tekens)</label>
        <input
          id="beheer-nieuw"
          type="text"
          value={nieuw}
          onChange={(e) => setNieuw(e.target.value)}
          autoComplete="new-password"
          autoCapitalize="off"
          spellCheck={false}
        />
      </div>
      <button type="button" className="mf-btn mf-btn-outline" onClick={() => setNieuw(maakCode())}>
        Maak een code voor me
      </button>
      {fout && <p className="mf-callback-error" role="alert">{fout}</p>}
      <button className="mf-btn mf-btn-primary" type="submit" disabled={bezig}>
        {bezig ? "Bewaren…" : "Bewaar en open beheer"}
      </button>
      <button type="button" className="mf-admin-link" onClick={annuleer}>
        Annuleren
      </button>
    </form>
  );
}
