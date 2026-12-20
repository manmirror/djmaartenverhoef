// De e-mails rond een offerte: een melding aan Maarten bij een nieuwe
// aanvraag, en de offerte zelf aan de klant (pas na zijn akkoord).

import { Resend } from "resend";

import { siteContent } from "@/content/site";

import type { Aanvraag } from "./opslag";
import {
  VOORKEUR_LABEL,
  aantalTekst,
  euro,
  tariefTekst,
  totalen,
  urenTekst,
  duurUren,
  type BtwTarief,
  type Regel,
} from "./prijzen";

/** "5 x € 75,00 = € 375,00" */
function regelTekst(r: Regel) {
  return `${r.omschrijving}: ${aantalTekst(r.aantal)} x ${euro(r.prijs)} = ${euro(r.bedrag)} (btw ${tariefTekst(r.btw)})`;
}

/** "Btw 9% over € 375,00" */
function btwLabel(t: BtwTarief) {
  return `Btw ${tariefTekst(t.tarief)} over ${euro(t.grondslag)}`;
}

// Zelfde afzender en ontvanger als het terugbelformulier.
const FROM = process.env.CALLBACK_FROM || "Website <formulier@djmaartenverhoef.nl>";
const TO = process.env.OFFERTE_TO || process.env.CALLBACK_TO || siteContent.email;

export type MailUitkomst = { ok: true } | { ok: false; reden: string };

async function verstuur(bericht: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo: string;
}): Promise<MailUitkomst> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reden: "RESEND_API_KEY ontbreekt" };
  const { error } = await new Resend(apiKey).emails.send({ from: FROM, ...bericht });
  if (error) return { ok: false, reden: error.message ?? error.name };
  return { ok: true };
}

export function datumTekst(datum: string): string {
  const d = new Date(`${datum}T12:00:00`);
  if (Number.isNaN(d.getTime())) return datum;
  return new Intl.DateTimeFormat("nl-NL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function telefoonTekst(): string {
  const n = siteContent.whatsappNumber;
  const lokaal = n.startsWith("31") ? `0${n.slice(2)}` : n;
  return [lokaal.slice(0, 2), ...(lokaal.slice(2).match(/.{1,2}/g) ?? [])].join(" ");
}

function soortTekst(a: Aanvraag) {
  return a.keuzes.soort === "zakelijk" ? "Zakelijk" : "Particulier";
}

function pakketTekst(a: Aanvraag) {
  if (a.keuzes.pakket === "dj") return "Alleen DJ";
  return `DJ met geluid en ${a.keuzes.licht === "extra" ? "extra uitlichting" : "standaard licht"}`;
}

/** De gegevens van het feest als regels "Label: waarde". */
function feestRegels(a: Aanvraag): [string, string][] {
  const uren = duurUren(a.keuzes.begin, a.keuzes.eind);
  return [
    ["Datum", datumTekst(a.datum)],
    ["Tijd", `${a.keuzes.begin} tot ${a.keuzes.eind}${uren ? ` (${urenTekst(uren)})` : ""}`],
    ["Soort feest", soortTekst(a)],
    ["Wat", pakketTekst(a)],
    ["Gasten", a.personenLabel],
    ...(a.plaats ? ([["Plaats", a.plaats]] as [string, string][]) : []),
  ];
}

export function meldNieuweAanvraag(a: Aanvraag, beheerUrl: string | null) {
  const t = totalen(a.regels);
  const tekst = [
    `Nieuwe offerteaanvraag ${a.nummer} van ${a.voornaam} ${a.achternaam}.`,
    "",
    ...feestRegels(a).map(([k, v]) => `${k}: ${v}`),
    "",
    `Naam: ${a.voornaam} ${a.achternaam}`,
    `Telefoon: ${a.telefoon}`,
    `E-mail: ${a.email}`,
    ...(a.voorkeur ? [`Op de hoogte houden via: ${VOORKEUR_LABEL[a.voorkeur]}`] : []),
    ...(a.opmerking ? ["", "Opmerking:", a.opmerking] : []),
    "",
    "Berekende offerte (excl. btw):",
    ...t.regels.map((r) => `- ${regelTekst(r)}`),
    `Subtotaal: ${euro(t.subtotaal)}`,
    ...t.btwPerTarief.map((b) => `${btwLabel(b)}: ${euro(b.btw)}`),
    `Totaal: ${euro(t.totaal)}`,
    "",
    beheerUrl
      ? `Bekijk, pas aan en verstuur de offerte: ${beheerUrl}`
      : "Let op: er is geen database gekoppeld, dus deze aanvraag staat alleen in deze mail.",
  ].join("\n");

  return verstuur({
    to: TO,
    replyTo: a.email,
    subject: `Offerteaanvraag ${a.nummer}: ${a.voornaam} ${a.achternaam}, ${datumTekst(a.datum)}`,
    text: tekst,
  });
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function offerteMail(a: Aanvraag, geldigDagen: number, voet: string) {
  const t = totalen(a.regels);
  const geldigTot = new Date(Date.now() + geldigDagen * 86400000);
  const geldigTekst = new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(geldigTot);
  const telefoon = telefoonTekst();
  const zakelijk = a.keuzes.soort === "zakelijk";

  const tekst = [
    `Beste ${a.voornaam},`,
    "",
    a.bericht || "Bedankt voor je aanvraag! Hieronder vind je mijn offerte.",
    "",
    `OFFERTE ${a.nummer}`,
    ...feestRegels(a).map(([k, v]) => `${k}: ${v}`),
    "",
    ...t.regels.map(regelTekst),
    "",
    `Subtotaal (excl. btw): ${euro(t.subtotaal)}`,
    ...t.btwPerTarief.map((b) => `${btwLabel(b)}: ${euro(b.btw)}`),
    `Totaal${zakelijk ? " (incl. btw)" : ""}: ${euro(t.totaal)}`,
    "",
    `Deze offerte is geldig tot en met ${geldigTekst}.`,
    ...(voet ? ["", voet] : []),
    "",
    `Akkoord? Antwoord op deze mail of app me op ${telefoon}. Dan zet ik de datum voor je vast.`,
    "",
    "Groet,",
    "Maarten Verhoef",
    "DJ Maarten Verhoef",
    `${siteContent.siteUrl.replace(/^https?:\/\//, "")} · ${telefoon}`,
  ].join("\n");

  const cel = "padding:8px 0;border-top:1px solid #e3d8c8;";
  const getal = `${cel}text-align:right;white-space:nowrap;padding-left:12px;`;
  const regelRij = (r: Regel) =>
    `<tr><td style="${cel}">${esc(r.omschrijving)}</td><td style="${getal}">${aantalTekst(r.aantal)}</td><td style="${getal}">${euro(r.prijs)}</td><td style="${getal}">${tariefTekst(r.btw)}</td><td style="${getal}">${euro(r.bedrag)}</td></tr>`;
  const rij = (links: string, rechts: string) =>
    `<tr><td colspan="4" style="${cel}">${links}</td><td style="${getal}">${rechts}</td></tr>`;
  const kop = "padding:0 0 6px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#4a4440;font-weight:700;";

  const html = `<!doctype html><html lang="nl"><body style="margin:0;background:#f3e9da;font-family:Arial,Helvetica,sans-serif;color:#171717;">
<div style="max-width:600px;margin:0 auto;background:#ffffff;">
<div style="background:#171717;color:#f3e9da;padding:28px 32px;border-bottom:6px solid #bb234d;">
<div style="font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#f6a34b;font-weight:700;">Offerte ${esc(a.nummer)}</div>
<div style="font-size:28px;font-weight:700;margin-top:6px;">DJ Maarten Verhoef</div>
</div>
<div style="padding:28px 32px;font-size:16px;line-height:1.55;">
<p style="margin:0 0 14px;">Beste ${esc(a.voornaam)},</p>
<p style="margin:0 0 22px;white-space:pre-line;">${esc(a.bericht || "Bedankt voor je aanvraag! Hieronder vind je mijn offerte.")}</p>
<table style="width:100%;border-collapse:collapse;font-size:15px;margin-bottom:22px;">
${feestRegels(a).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#4a4440;width:120px;">${esc(k)}</td><td style="padding:4px 0;">${esc(v)}</td></tr>`).join("")}
</table>
<table style="width:100%;border-collapse:collapse;font-size:15px;">
<tr><th style="${kop}text-align:left;">Omschrijving</th><th style="${kop}text-align:right;padding-left:12px;">Aantal</th><th style="${kop}text-align:right;padding-left:12px;">Prijs</th><th style="${kop}text-align:right;padding-left:12px;">Btw</th><th style="${kop}text-align:right;padding-left:12px;">Totaal</th></tr>
${t.regels.map(regelRij).join("")}
${rij("Subtotaal (excl. btw)", euro(t.subtotaal))}
${t.btwPerTarief.map((b) => rij(esc(btwLabel(b)), euro(b.btw))).join("")}
<tr><td colspan="4" style="padding:12px 0;border-top:2px solid #171717;font-weight:700;font-size:18px;">Totaal${zakelijk ? " (incl. btw)" : ""}</td><td style="padding:12px 0;border-top:2px solid #171717;text-align:right;font-weight:700;font-size:18px;white-space:nowrap;">${euro(t.totaal)}</td></tr>
</table>
<p style="margin:10px 0 0;font-size:13px;color:#4a4440;">Prijzen per stuk of per uur, exclusief btw.</p>
<p style="margin:16px 0 0;font-size:14px;color:#4a4440;">Deze offerte is geldig tot en met ${esc(geldigTekst)}.</p>
${voet ? `<p style="margin:12px 0 0;font-size:14px;color:#4a4440;white-space:pre-line;">${esc(voet)}</p>` : ""}
<p style="margin:26px 0 0;padding:16px 18px;background:#f3e9da;border-left:4px solid #f6a34b;">Akkoord? Antwoord op deze mail of app me op <strong>${esc(telefoon)}</strong>. Dan zet ik de datum voor je vast.</p>
<p style="margin:26px 0 0;">Groet,<br>Maarten Verhoef</p>
</div>
<div style="background:#171717;color:#cdc3b5;padding:18px 32px;font-size:13px;">DJ Maarten Verhoef · ${esc(siteContent.siteUrl.replace(/^https?:\/\//, ""))} · ${esc(telefoon)} · ${esc(siteContent.email)}</div>
</div></body></html>`;

  return { tekst, html, onderwerp: `Offerte ${a.nummer}: DJ op ${datumTekst(a.datum)}` };
}

export function verstuurOfferte(a: Aanvraag, geldigDagen: number, voet: string) {
  const mail = offerteMail(a, geldigDagen, voet);
  return verstuur({
    to: a.email,
    replyTo: siteContent.email,
    subject: mail.onderwerp,
    text: mail.tekst,
    html: mail.html,
  });
}

/** De herstellink voor een nieuwe beheercode. */
export function verstuurHerstelMail(aan: string, link: string, minuten: number): Promise<MailUitkomst> {
  return verstuur({
    to: aan,
    replyTo: aan,
    subject: "Nieuwe code voor het beheer van djmaartenverhoef.nl",
    text: [
      "Hoi Maarten,",
      "",
      "Er is een nieuwe code aangevraagd voor het beheer van djmaartenverhoef.nl (prijzen en offertes).",
      "",
      `Open deze link binnen ${minuten} minuten om een nieuwe code in te stellen of te laten maken:`,
      link,
      "",
      "De link werkt één keer. Heb je dit niet zelf aangevraagd? Dan kun je deze mail negeren: je huidige code blijft gewoon werken.",
    ].join("\n"),
  });
}
