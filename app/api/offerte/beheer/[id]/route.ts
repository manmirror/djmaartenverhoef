import { controleerBeheer } from "@/app/offerte/code";
import { verstuurOfferte } from "@/app/offerte/mail";
import {
  bewaarAanvraag,
  leesAanvraag,
  leesPrijzen,
  verwijderAanvraag,
  type Aanvraag,
  type AanvraagStatus,
} from "@/app/offerte/opslag";
import type { Regel } from "@/app/offerte/prijzen";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

const STATUSSEN: AanvraagStatus[] = ["nieuw", "verstuurd", "geboekt", "afgewezen"];

/** Neemt de aanpassingen uit het beheer over: regels, bericht en status. */
function pasAan(aanvraag: Aanvraag, body: Record<string, unknown>): Aanvraag {
  const volgende = { ...aanvraag };
  if (Array.isArray(body.regels)) {
    volgende.regels = body.regels
      .slice(0, 20)
      .map((r) => {
        const regel = (r ?? {}) as Record<string, unknown>;
        const bedrag = Number(String(regel.bedrag ?? "").replace(",", "."));
        return {
          omschrijving: String(regel.omschrijving ?? "").trim().slice(0, 140),
          bedrag: Number.isFinite(bedrag) ? Math.round(bedrag * 100) / 100 : 0,
        } satisfies Regel;
      })
      .filter((r) => r.omschrijving);
  }
  if (typeof body.bericht === "string") volgende.bericht = body.bericht.slice(0, 2000);
  if (STATUSSEN.includes(body.status as AanvraagStatus)) {
    volgende.status = body.status as AanvraagStatus;
  }
  return volgende;
}

async function lees(request: Request, context: Context) {
  const fout = await controleerBeheer(request);
  if (fout) return { fout };
  const { id } = await context.params;
  const aanvraag = await leesAanvraag(id);
  if (!aanvraag) return { fout: Response.json({ error: "niet-gevonden" }, { status: 404 }) };
  let body: Record<string, unknown> = {};
  if (request.method !== "DELETE") {
    try {
      body = await request.json();
    } catch {
      body = {};
    }
  }
  return { aanvraag, body };
}

/** Aanpassingen bewaren zonder te versturen. */
export async function PATCH(request: Request, context: Context) {
  const r = await lees(request, context);
  if ("fout" in r) return r.fout;
  const aanvraag = pasAan(r.aanvraag, r.body);
  await bewaarAanvraag(aanvraag);
  return Response.json({ ok: true, aanvraag });
}

/** De offerte naar de klant sturen: alleen na een klik van Maarten. */
export async function POST(request: Request, context: Context) {
  const r = await lees(request, context);
  if ("fout" in r) return r.fout;
  const aanvraag = pasAan(r.aanvraag, r.body);
  if (aanvraag.regels.length === 0) {
    return Response.json({ error: "leeg" }, { status: 400 });
  }
  const prijzen = await leesPrijzen();
  const uitkomst = await verstuurOfferte(aanvraag, prijzen.geldigDagen, prijzen.offerteVoet);
  if (!uitkomst.ok) {
    await bewaarAanvraag(aanvraag);
    return Response.json({ error: "mail", detail: uitkomst.reden }, { status: 502 });
  }
  const verstuurd: Aanvraag = {
    ...aanvraag,
    status: aanvraag.status === "nieuw" ? "verstuurd" : aanvraag.status,
    verstuurd: new Date().toISOString(),
  };
  await bewaarAanvraag(verstuurd);
  return Response.json({ ok: true, aanvraag: verstuurd });
}

export async function DELETE(request: Request, context: Context) {
  const r = await lees(request, context);
  if ("fout" in r) return r.fout;
  await verwijderAanvraag(r.aanvraag.id);
  return Response.json({ ok: true });
}
