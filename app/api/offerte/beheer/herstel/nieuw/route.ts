// Stelt met een herstellink een nieuwe beheercode in.

import { MIN_CODE_LENGTE, zetNieuweCode } from "@/app/offerte/code";
import { geefIp, teVaak } from "@/app/verzoekjes/store";

export async function POST(request: Request) {
  if (await teVaak(geefIp(request), "herstel-nieuw", 10)) {
    return Response.json({ error: "te-vaak" }, { status: 429 });
  }
  let body: { token?: unknown; code?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }
  const token = typeof body.token === "string" ? body.token : "";
  const code = typeof body.code === "string" ? body.code.trim() : "";
  if (code.length < MIN_CODE_LENGTE || code.length > 200) {
    return Response.json({ error: "te-kort" }, { status: 400 });
  }
  const uitkomst = await zetNieuweCode(token, code).catch((fout) => {
    console.error("Nieuwe beheercode zetten mislukte:", fout);
    return "fout" as const;
  });
  if (uitkomst === "ok") return Response.json({ ok: true });
  if (uitkomst === "verlopen") return Response.json({ error: "verlopen" }, { status: 400 });
  if (uitkomst === "geen-database") return Response.json({ error: "geen-database" }, { status: 503 });
  return Response.json({ error: "fout" }, { status: 500 });
}
