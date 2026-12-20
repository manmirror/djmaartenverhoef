// "Code vergeten?" op /beheer: stuurt een eenmalige herstellink naar het
// beheer-adres. Het adres staat vast op de server; wie dit aanvraagt kan
// dus nooit kiezen waar de link heen gaat.

import { HERSTEL_MINUTEN, herstelAdres, maakHerstelToken } from "@/app/offerte/code";
import { verstuurHerstelMail } from "@/app/offerte/mail";
import { geefIp, teVaak } from "@/app/verzoekjes/store";

export async function POST(request: Request) {
  if (await teVaak(geefIp(request), "herstel", 3)) {
    return Response.json({ error: "te-vaak" }, { status: 429 });
  }
  if (!process.env.RESEND_API_KEY) {
    return Response.json({ error: "geen-mail" }, { status: 503 });
  }
  const token = await maakHerstelToken().catch((fout) => {
    console.error("Herstelsleutel maken mislukte:", fout);
    return null;
  });
  if (!token) return Response.json({ error: "geen-database" }, { status: 503 });

  const link = `${new URL(request.url).origin}/beheer?herstel=${token}`;
  const uitkomst = await verstuurHerstelMail(herstelAdres(), link, HERSTEL_MINUTEN);
  if (!uitkomst.ok) {
    console.error("Herstelmail niet verstuurd:", uitkomst.reden);
    return Response.json({ error: "mail-mislukt" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
