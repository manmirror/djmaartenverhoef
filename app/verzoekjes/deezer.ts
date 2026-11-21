// Verzoekjes die niet in de collectie staan, opzoeken bij Deezer. Zo ziet de
// booth toch wat de gast bedoelt ("mr brightsite" → Mr. Brightside, The
// Killers) en meestal ook het tempo.
//
// Uitgangspunt, net als bij de collectie: liever niets dan een verkeerd nummer.
// Wat Deezer terugstuurt moet door dezelfde strenge controle als een nummer uit
// de collectie. Deezer heeft geen sleutel nodig. Gaat het mis, dan werkt alles
// gewoon door, alleen zonder deze aanvulling.

import { normaliseer, pastBij } from "./collectie";
import { leesOnlineOnthouden, onthoudOnline, zetOnline } from "./store";
import type { Online, Verzoek } from "./types";

/** Voor tests kan een nagebootste Deezer worden gebruikt. */
const API = process.env.DEEZER_API ?? "https://api.deezer.com";
const WACHTTIJD_MS = 5000;
/** Hoeveel zoekresultaten we bekijken. */
const RESULTATEN = 15;
/** Hoeveel nummers we hoogstens openen op zoek naar een bpm. */
const MAX_BPM_POGINGEN = 3;
/** Niets gevonden: na een week nog eens proberen, Deezer groeit ook. */
const NIETS_GELDIG_MS = 7 * 24 * 60 * 60 * 1000;
/** Na een storing even niet opnieuw proberen, om Deezer niet te bestoken. */
const STORING_PAUZE_MS = 60 * 1000;

type DeezerTrack = {
  id: number;
  title: string;
  title_short?: string;
  link: string;
  rank?: number;
  bpm?: number;
  artist?: { name?: string };
};

let storingTot = 0;
/** Verzoekjes die nu worden opgezocht, zodat twee verversingen niet dubbel zoeken. */
const bezig = new Set<string>();

async function haal<T>(pad: string): Promise<T> {
  const antwoord = await fetch(`${API}${pad}`, {
    signal: AbortSignal.timeout(WACHTTIJD_MS),
    headers: { Accept: "application/json" },
  });
  if (!antwoord.ok) throw new Error(`Deezer gaf ${antwoord.status}`);
  const data = (await antwoord.json()) as T & { error?: { message?: string } };
  // Deezer meldt fouten (zoals te veel verzoeken) met een gewone 200.
  if (data && typeof data === "object" && "error" in data && data.error) {
    throw new Error(`Deezer: ${data.error.message ?? "fout"}`);
  }
  return data;
}

/**
 * Het tempo van één nummer, of null als Deezer het niet weet (dan staat er 0)
 * of het niet lukt: het nummer zelf hebben we dan al wel.
 */
async function bpmVan(id: number): Promise<number | null> {
  try {
    const track = await haal<DeezerTrack>(`/track/${id}`);
    return typeof track.bpm === "number" && track.bpm > 0
      ? Math.round(track.bpm * 10) / 10
      : null;
  } catch {
    return null;
  }
}

function vraagVan(titel: string, artiest: string): string {
  return `${normaliseer(titel)}|${normaliseer(artiest)}`;
}

/**
 * Wat er eerder voor precies deze vraag gevonden is, zonder Deezer te bellen:
 * het nummer, null als er toen niets was, of undefined als het nog niet (of te
 * lang geleden) is opgezocht.
 */
export async function alOpgezocht(
  titel: string,
  artiest: string
): Promise<Online | null | undefined> {
  const onthouden = await leesOnlineOnthouden(vraagVan(titel, artiest));
  if (onthouden && (onthouden.online || Date.now() - onthouden.tijd < NIETS_GELDIG_MS)) {
    return onthouden.online;
  }
  return undefined;
}

/**
 * Zoekt het nummer bij Deezer. Geeft wat er gevonden is, null als er niets
 * betrouwbaars is, of "fout" als Deezer niet bereikbaar was.
 */
export async function zoekOpDeezer(
  titel: string,
  artiest: string
): Promise<Online | null | "fout"> {
  const vraag = vraagVan(titel, artiest);
  if (vraag === "|") return null;

  const eerder = await alOpgezocht(titel, artiest);
  if (eerder !== undefined) return eerder;
  if (Date.now() < storingTot) return "fout";

  try {
    const zoek = encodeURIComponent(`${titel} ${artiest}`.trim());
    const { data = [] } = await haal<{ data?: DeezerTrack[] }>(
      `/search?q=${zoek}&limit=${RESULTATEN}`
    );

    // Alleen wat door de controle komt, het best passende eerst; bij gelijke
    // stand het bekendste nummer.
    const passend = data
      .map((track) => ({
        track,
        score: pastBij(titel, artiest, { titel: track.title, artiest: track.artist?.name ?? "" }),
      }))
      .filter((kandidaat): kandidaat is { track: DeezerTrack; score: number } =>
        kandidaat.score !== null
      )
      .sort((a, b) =>
        Math.abs(a.score - b.score) > 0.01
          ? b.score - a.score
          : (b.track.rank ?? 0) - (a.track.rank ?? 0)
      );

    const beste = passend[0]?.track;
    if (!beste) {
      await onthoudOnline(vraag, null);
      return null;
    }

    // Deezer kent lang niet altijd het tempo. Dan een andere uitgave van
    // precies hetzelfde nummer (zelfde titel en artiest) proberen.
    const zelfde = (track: DeezerTrack) =>
      normaliseer(track.title_short ?? track.title) ===
        normaliseer(beste.title_short ?? beste.title) &&
      normaliseer(track.artist?.name ?? "") === normaliseer(beste.artist?.name ?? "");
    let bpm: number | null = null;
    for (const { track } of passend.filter(({ track }) => zelfde(track)).slice(0, MAX_BPM_POGINGEN)) {
      bpm = await bpmVan(track.id);
      if (bpm !== null) break;
    }

    const online: Online = {
      titel: beste.title,
      artiest: beste.artist?.name ?? "",
      bpm,
      link: beste.link,
      bron: "deezer",
    };
    await onthoudOnline(vraag, online);
    return online;
  } catch (fout) {
    storingTot = Date.now() + STORING_PAUZE_MS;
    console.error("Deezer niet bereikbaar:", fout);
    return "fout";
  }
}

/**
 * Zoekt verzoekjes zonder match op die nog niet zijn opgezocht, hoogstens
 * `max` tegelijk, en zet de uitkomst erbij. Voor na het antwoord (`after`),
 * zodat niemand erop hoeft te wachten.
 */
export async function vulAanMetDeezer(verzoeken: Verzoek[], max = 5): Promise<void> {
  const teDoen = verzoeken
    .filter((verzoek) => !verzoek.match && verzoek.online === undefined && !bezig.has(verzoek.id))
    .slice(0, max);

  for (const verzoek of teDoen) {
    bezig.add(verzoek.id);
    try {
      const uitkomst = await zoekOpDeezer(verzoek.titel, verzoek.artiest);
      // Bij een storing niets opslaan: dan proberen we het later opnieuw.
      if (uitkomst === "fout") return;
      await zetOnline(verzoek.feest, verzoek.id, uitkomst);
    } finally {
      bezig.delete(verzoek.id);
    }
  }
}
