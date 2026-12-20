import { checkBotId } from "botid/server";
import { randomUUID } from "node:crypto";

import { meldNieuweAanvraag } from "@/app/offerte/mail";
import {
  bewaarAanvraag,
  leesPrijzen,
  nieuwNummer,
  opslagBeschikbaar,
  type Aanvraag,
} from "@/app/offerte/opslag";
import { berekenOfferte, duurUren, staffelLabel, type Keuzes } from "@/app/offerte/prijzen";
import { geefIp, teVaak } from "@/app/verzoekjes/store";
import { siteContent } from "@/content/site";

export const runtime = "nodejs";

// Een offerteaanvraag uit de prijscalculator op /prijs. De prijs wordt hier
// opnieuw berekend met de prijzen uit het beheer: wat de browser stuurt aan
// bedragen telt niet.

const tekst = (waarde: unknown, max: number) => String(waarde ?? "").trim().slice(0, max);

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  // Honeypot: onzichtbaar veld, alleen bots vullen het in.
  if (body.website) return Response.json({ ok: true, nummer: "" });

  const soort = body.soort === "zakelijk" ? "zakelijk" : body.soort === "particulier" ? "particulier" : null;
  const pakket = body.pakket === "compleet" ? "compleet" : body.pakket === "dj" ? "dj" : null;
  const licht = body.licht === "extra" ? "extra" : "standaard";
  const begin = tekst(body.begin, 5);
  const eind = tekst(body.eind, 5);
  const datum = tekst(body.datum, 10);
  const voornaam = tekst(body.voornaam, 60);
  const achternaam = tekst(body.achternaam, 80);
  const telefoon = tekst(body.telefoon, 40);
  const email = tekst(body.email, 120);
  const plaats = tekst(body.plaats, 100);
  const opmerking = tekst(body.opmerking, 1500);
  const voorkeur =
    body.voorkeur === "telefoon" || body.voorkeur === "whatsapp" || body.voorkeur === "email"
      ? body.voorkeur
      : null;

  if (!soort || !pakket || !voornaam || !achternaam || !telefoon || !email || !voorkeur) {
    return Response.json({ error: "incomplete" }, { status: 400 });
  }
  if ((telefoon.match(/\d/g) ?? []).length < 8) {
    return Response.json({ error: "phone" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return Response.json({ error: "email" }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) {
    return Response.json({ error: "datum" }, { status: 400 });
  }

  const prijzen = await leesPrijzen();
  const uren = duurUren(begin, eind);
  if (uren === null || uren < prijzen.minimumUren) {
    return Response.json({ error: "tijd" }, { status: 400 });
  }
  const personen = Math.min(
    Math.max(0, Math.floor(Number(body.personen) || 0)),
    prijzen.geluid.length - 1
  );

  if (await teVaak(geefIp(request), "offerte", 5)) {
    return Response.json({ error: "ratelimited" }, { status: 429 });
  }

  // De bot-controle draait alleen op Vercel; kan hij niet draaien, dan laten
  // we de aanvraag door (honeypot en rem blijven gelden).
  // Hooguit een paar seconden wachten: een haperende controle mag een echte
  // klant niet laten hangen.
  try {
    const verification = await Promise.race([
      checkBotId(),
      new Promise<never>((_, weiger) =>
        setTimeout(() => weiger(new Error("bot-controle duurde te lang")), 5000)
      ),
    ]);
    if (verification.isBot) return Response.json({ error: "bot" }, { status: 403 });
  } catch (error) {
    console.warn("Bot-controle kon niet draaien, aanvraag toch doorgelaten:", error);
  }

  const keuzes: Keuzes = { soort, pakket, begin, eind, personen, licht: pakket === "compleet" ? licht : null };
  const berekening = berekenOfferte(keuzes, prijzen);
  if (!berekening) return Response.json({ error: "tijd" }, { status: 400 });

  const aanvraag: Aanvraag = {
    id: randomUUID(),
    nummer: await nieuwNummer(),
    ontvangen: new Date().toISOString(),
    status: "nieuw",
    keuzes,
    datum,
    personenLabel: staffelLabel(prijzen.geluid, personen),
    plaats,
    opmerking,
    voorkeur,
    voornaam,
    achternaam,
    telefoon,
    email,
    regels: berekening.regels,
    btwPercentage: prijzen.btwPercentage,
    bericht: "",
    verstuurd: null,
  };

  let bewaard = false;
  if (opslagBeschikbaar()) {
    try {
      await bewaarAanvraag(aanvraag);
      bewaard = true;
    } catch (fout) {
      console.error("Offerteaanvraag kon niet bewaard worden:", fout);
    }
  }

  const mail = await meldNieuweAanvraag(aanvraag, bewaard ? `${siteContent.siteUrl}/beheer` : null);
  if (!mail.ok) console.error("Melding offerteaanvraag niet verstuurd:", mail.reden);

  // Alleen als hij nergens terechtkomt, krijgt de bezoeker een foutmelding.
  if (!bewaard && !mail.ok) {
    return Response.json({ error: "send" }, { status: 502 });
  }
  return Response.json({ ok: true, nummer: aanvraag.nummer });
}
