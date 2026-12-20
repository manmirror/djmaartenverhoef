import { controleerBeheer } from "@/app/offerte/code";
import {
  bewaarPrijzen,
  leesAanvragen,
  leesPrijzen,
  opslagBeschikbaar,
} from "@/app/offerte/opslag";
import { normaliseerPrijzen } from "@/app/offerte/prijzen";

export const runtime = "nodejs";

/** Prijzen en aanvragen voor het beheer. */
export async function GET(request: Request) {
  const fout = await controleerBeheer(request);
  if (fout) return fout;
  const [prijzen, aanvragen] = await Promise.all([leesPrijzen(), leesAanvragen()]);
  return Response.json({
    prijzen,
    aanvragen,
    database: opslagBeschikbaar(),
    mail: Boolean(process.env.RESEND_API_KEY),
  });
}

/** Nieuwe prijzen bewaren. */
export async function PUT(request: Request) {
  const fout = await controleerBeheer(request);
  if (fout) return fout;
  let body: { prijzen?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  if (!opslagBeschikbaar()) return Response.json({ error: "geen-database" }, { status: 503 });
  const prijzen = normaliseerPrijzen(body.prijzen);
  await bewaarPrijzen(prijzen);
  return Response.json({ ok: true, prijzen });
}
