import { after } from "next/server";

import { codeAntwoord, controleerCode } from "@/app/verzoekjes/code";
import { collectieAantal } from "@/app/verzoekjes/collectie";
import { leesAgenda } from "@/app/verzoekjes/agenda";
import { feestVoorBooth, naarInfo, venster, vindIn } from "@/app/verzoekjes/feesten";
import { vulAanMetDeezer } from "@/app/verzoekjes/deezer";
import { leesOudeVerzoekjesIn } from "@/app/verzoekjes/import";
import { openstandVan } from "@/app/verzoekjes/schakelaar";
import {
  leesSchakelaars,
  leesVerzoeken,
  opslagActief,
  opslagInfo,
} from "@/app/verzoekjes/store";

export const runtime = "nodejs";

/**
 * De lijst voor de boothpagina. Zonder `feest` kiest hij zelf: het feest dat op
 * Aan staat, anders het feest dat nu aan de gang is, anders het feest dat het
 * dichtst bij vandaag ligt. Alleen met de juiste code.
 */
export async function GET(request: Request) {
  const uitkomst = await controleerCode(request);
  if (uitkomst !== "ok") return codeAntwoord(uitkomst);

  const nu = Date.now();
  const schakelaars = await leesSchakelaars();
  const gevraagd = new URL(request.url).searchParams.get("feest");
  const alles = await leesAgenda();
  const opAan = schakelaars.aan ? vindIn(alles, schakelaars.aan.feest) : null;
  // Een gevraagd feest dat er niet (meer) is, bijvoorbeeld net verwijderd:
  // dan gewoon het feest dat de booth anders ook zou kiezen.
  const feest =
    (gevraagd ? vindIn(alles, gevraagd) : null) ?? opAan ?? feestVoorBooth(alles, nu);

  const agenda = alles.map((ander) => ({
    ...naarInfo(ander, nu),
    ...openstandVan(ander, schakelaars, nu),
  }));


  if (!feest) {
    return Response.json({
      feest: null,
      verzoeken: [],
      agenda,
      opslag: opslagActief(),
      opslagInfo: opslagInfo(),
      collectie: collectieAantal(),
    });
  }

  await leesOudeVerzoekjesIn([feest]);
  const tijden = venster(feest);
  const verzoeken = await leesVerzoeken(feest.slug);

  // Verzoekjes zonder match die nog niet online zijn opgezocht (ouder dan deze
  // functie, of toen Deezer even niet bereikbaar was): een paar per verversing.
  after(() => vulAanMetDeezer(verzoeken));

  return Response.json({
    feest: {
      ...naarInfo(feest, nu),
      ...openstandVan(feest, schakelaars, nu),
      venster: tijden,
      // Waar we staan ten opzichte van het agendavenster, voor de uitleg bij
      // de schakelaar. Hier uitgerekend, zodat de klok van het apparaat in
      // de booth er niet toe doet.
      fase: nu < tijden.van ? "voor" : nu >= tijden.tot ? "na" : "tijdens",
    },
    verzoeken,
    agenda,
    opslag: opslagActief(),
    opslagInfo: opslagInfo(),
    collectie: collectieAantal(),
  });
}
