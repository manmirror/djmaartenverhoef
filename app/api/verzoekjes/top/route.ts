import { codeAntwoord, controleerCode } from "@/app/verzoekjes/code";
import { kenmerk } from "@/app/verzoekjes/collectie";
import { leesAgenda } from "@/app/verzoekjes/agenda";
import { jaarVan, venster } from "@/app/verzoekjes/feesten";
import { leesOudeVerzoekjesIn } from "@/app/verzoekjes/import";
import { leesMeerdere } from "@/app/verzoekjes/store";
import type { TopNummer } from "@/app/verzoekjes/types";

export const runtime = "nodejs";

/** Zoveel nummers staan er hoogstens in de lijst. */
const MAX_TOP = 100;

/**
 * De jaarlijst: welke nummers het vaakst gevraagd zijn. Zonder `jaar` telt hij
 * alles mee. Alleen met de juiste code.
 */
export async function GET(request: Request) {
  const uitkomst = await controleerCode(request);
  if (uitkomst !== "ok") return codeAntwoord(uitkomst);

  const gevraagd = new URL(request.url).searchParams.get("jaar");
  const jaar = gevraagd ? Number(gevraagd) : null;

  // Testfeesten tellen niet mee: anders staan je proefverzoekjes tussen de echte.
  const alles = await leesAgenda();
  const agenda = alles.filter(
    (feest) => !feest.test && (jaar === null || jaarVan(feest) === jaar)
  );
  await leesOudeVerzoekjesIn(agenda);
  const lijsten = await leesMeerdere(agenda.map((feest) => feest.slug));

  // Per nummer optellen. Verschillende schrijfwijzes van dezelfde plaat
  // belanden via de match onder dezelfde noemer.
  type Teller = TopNummer & { feestSlugs: Set<string> };
  const tellers = new Map<string, Teller>();

  for (const verzoeken of lijsten.values()) {
    for (const verzoek of verzoeken) {
      const sleutel = kenmerk(verzoek);
      let teller = tellers.get(sleutel);
      if (!teller) {
        // Met een match het nummer zoals het in de collectie heet, anders zoals
        // het online gevonden is; dan staan "dancing qeen" en "Dancing Queen"
        // als één regel in de lijst.
        const gevonden = verzoek.match ?? verzoek.online;
        teller = {
          titel: gevonden?.titel ?? verzoek.titel,
          artiest: gevonden?.artiest ?? verzoek.artiest,
          bpm: gevonden?.bpm ?? null,
          aantal: 0,
          gedraaid: 0,
          feesten: 0,
          feestSlugs: new Set(),
        };
        tellers.set(sleutel, teller);
      }
      teller.aantal += 1;
      if (verzoek.status === "gedraaid") teller.gedraaid += 1;
      teller.feestSlugs.add(verzoek.feest);
    }
  }

  const top: TopNummer[] = [...tellers.values()]
    .map(({ feestSlugs, ...rest }) => ({ ...rest, feesten: feestSlugs.size }))
    .sort((a, b) => b.aantal - a.aantal || b.gedraaid - a.gedraaid)
    .slice(0, MAX_TOP);

  const totaal = [...lijsten.values()].reduce((som, lijst) => som + lijst.length, 0);

  return Response.json({
    jaar,
    jaren: [...new Set(alles.filter((feest) => !feest.test).map(jaarVan))].sort(
      (a, b) => b - a
    ),
    // Alleen feesten die al begonnen zijn; de rest heeft nog niets te tellen.
    feesten: agenda.filter((feest) => venster(feest).van <= Date.now()).length,
    totaal,
    top,
  });
}
