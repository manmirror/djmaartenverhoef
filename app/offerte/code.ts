// Het beheer van prijzen en offertes zit achter een code. Dat is BEHEER_CODE
// uit de omgevingsvariabelen van Vercel, of anders dezelfde code als de
// booth (VERZOEKJES_CODE), zodat je niets extra's hoeft in te stellen.

import { timingSafeEqual } from "node:crypto";

import { geefIp, teVaak } from "@/app/verzoekjes/store";

export const BEHEER_HEADER = "x-beheer-code";

function juisteCode(): string {
  return process.env.BEHEER_CODE || process.env.VERZOEKJES_CODE || "";
}

function klopt(gegeven: string): boolean {
  const juist = juisteCode();
  if (!juist) return false;
  const a = Buffer.from(gegeven);
  const b = Buffer.from(juist);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** null als de code klopt, anders het antwoord dat terug moet. */
export async function controleerBeheer(request: Request): Promise<Response | null> {
  if (!juisteCode()) {
    console.error("BEHEER_CODE en VERZOEKJES_CODE ontbreken; het beheer blijft dicht.");
    return Response.json({ error: "geen-code" }, { status: 503 });
  }
  if (klopt(request.headers.get(BEHEER_HEADER) ?? "")) return null;
  if (await teVaak(geefIp(request), "beheer", 10)) {
    return Response.json({ error: "te-vaak" }, { status: 429 });
  }
  return Response.json({ error: "fout" }, { status: 401 });
}
