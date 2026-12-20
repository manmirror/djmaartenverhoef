// Bewaart de prijzen en de offerteaanvragen in dezelfde database als de
// verzoekjes (Upstash/Redis, zie VERZOEKJES.md).

import { geefOpslag } from "@/app/verzoekjes/redis";

import {
  normaliseerPrijzen,
  normaliseerRegel,
  type Keuzes,
  type Prijzen,
  type Regel,
  type Voorkeur,
} from "./prijzen";

const PRIJZEN = "offerte:prijzen";
const AANVRAGEN = "offerte:aanvragen";

export type AanvraagStatus = "nieuw" | "verstuurd" | "geboekt" | "afgewezen";

export type Aanvraag = {
  id: string;
  nummer: string;
  ontvangen: string; // ISO-tijd
  status: AanvraagStatus;
  keuzes: Keuzes;
  datum: string; // JJJJ-MM-DD
  personenLabel: string;
  plaats: string;
  opmerking: string;
  /** Hoe de klant op de hoogte gehouden wil worden. */
  voorkeur?: Voorkeur | null;
  voornaam: string;
  achternaam: string;
  telefoon: string;
  email: string;
  /** De offerte zoals berekend bij de aanvraag; Maarten kan hem aanpassen. */
  regels: Regel[];
  btwPercentage: number;
  /** Persoonlijk berichtje boven de offerte. */
  bericht: string;
  verstuurd: string | null;
};

export function opslagBeschikbaar(): boolean {
  return geefOpslag() !== null;
}

function leesJson(waarde: unknown): unknown {
  if (waarde === null || waarde === undefined) return null;
  // Upstash zet JSON zelf al om; node-redis geeft een tekst.
  if (typeof waarde === "string") {
    try {
      return JSON.parse(waarde);
    } catch {
      return null;
    }
  }
  return waarde;
}

export async function leesPrijzen(): Promise<Prijzen> {
  const redis = geefOpslag();
  if (!redis) return normaliseerPrijzen(null);
  try {
    return normaliseerPrijzen(leesJson(await redis.get(PRIJZEN)));
  } catch (fout) {
    console.error("Prijzen konden niet gelezen worden:", fout);
    return normaliseerPrijzen(null);
  }
}

export async function bewaarPrijzen(prijzen: Prijzen): Promise<void> {
  const redis = geefOpslag();
  if (!redis) throw new Error("geen-database");
  await redis.set(PRIJZEN, JSON.stringify(prijzen));
}

/** Een oplopend nummer per jaar: OF-2026-001. */
export async function nieuwNummer(): Promise<string> {
  const jaar = new Date().getFullYear();
  const redis = geefOpslag();
  const volgnummer = redis
    ? await redis.incr(`offerte:teller:${jaar}`)
    : Math.floor(Date.now() / 1000) % 100000;
  return `OF-${jaar}-${String(volgnummer).padStart(3, "0")}`;
}

export async function bewaarAanvraag(aanvraag: Aanvraag): Promise<void> {
  const redis = geefOpslag();
  if (!redis) throw new Error("geen-database");
  await redis.hset(AANVRAGEN, { [aanvraag.id]: JSON.stringify(aanvraag) });
}

/** Oudere aanvragen hadden regels met alleen een bedrag. */
function bijgewerkt(a: Aanvraag | null): Aanvraag | null {
  if (!a?.id) return null;
  return {
    ...a,
    regels: (a.regels ?? []).map((regel) => normaliseerRegel(regel, a.btwPercentage ?? 21)).filter((r): r is Regel => r !== null),
  };
}

export async function leesAanvraag(id: string): Promise<Aanvraag | null> {
  const redis = geefOpslag();
  if (!redis) return null;
  return bijgewerkt(leesJson(await redis.hget(AANVRAGEN, id)) as Aanvraag | null);
}

export async function leesAanvragen(): Promise<Aanvraag[]> {
  const redis = geefOpslag();
  if (!redis) return [];
  const alles = (await redis.hgetall(AANVRAGEN)) ?? {};
  return Object.values(alles)
    .map((waarde) => bijgewerkt(leesJson(waarde) as Aanvraag | null))
    .filter((a): a is Aanvraag => a !== null)
    .sort((a, b) => b.ontvangen.localeCompare(a.ontvangen));
}

export async function verwijderAanvraag(id: string): Promise<boolean> {
  const redis = geefOpslag();
  if (!redis) return false;
  return (await redis.hdel(AANVRAGEN, id)) > 0;
}
