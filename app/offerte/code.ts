// Het beheer van prijzen en offertes zit achter een code. Dat is BEHEER_CODE
// uit de omgevingsvariabelen van Vercel, of anders dezelfde code als de
// booth (VERZOEKJES_CODE), zodat je niets extra's hoeft in te stellen.
//
// Code vergeten? Dan stuurt /beheer een herstellink naar het beheer-adres
// (BEHEER_EMAIL, of anders het adres van de offertes en terugbelverzoeken).
// Met die link stel je een nieuwe code in; die staat versleuteld in de
// database en werkt naast de code uit Vercel.

import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

import { geefOpslag } from "@/app/verzoekjes/redis";
import { geefIp, teVaak } from "@/app/verzoekjes/store";
import { siteContent } from "@/content/site";

export const BEHEER_HEADER = "x-beheer-code";

const CODE_SLEUTEL = "beheer:code";
const HERSTEL_PREFIX = "beheer:herstel:";
export const HERSTEL_MINUTEN = 30;
export const MIN_CODE_LENGTE = 10;

function envCode(): string {
  return process.env.BEHEER_CODE || process.env.VERZOEKJES_CODE || "";
}

/** Waar de herstellink heen gaat. */
export function herstelAdres(): string {
  return (
    process.env.BEHEER_EMAIL ||
    process.env.OFFERTE_TO ||
    process.env.CALLBACK_TO ||
    siteContent.email
  );
}

function gelijk(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

async function opgeslagenHash(): Promise<string | null> {
  const redis = geefOpslag();
  if (!redis) return null;
  try {
    const waarde = await redis.get(CODE_SLEUTEL);
    return typeof waarde === "string" && waarde.includes(":") ? waarde : null;
  } catch (fout) {
    console.error("Beheercode lezen mislukte:", fout);
    return null;
  }
}

function hashCode(code: string, zout: Buffer): Buffer {
  return scryptSync(code, zout, 32);
}

async function klopt(gegeven: string): Promise<boolean> {
  if (!gegeven) return false;
  const env = envCode();
  if (env && gelijk(Buffer.from(gegeven), Buffer.from(env))) return true;
  const opgeslagen = await opgeslagenHash();
  if (!opgeslagen) return false;
  const [zout, hash] = opgeslagen.split(":");
  return gelijk(hashCode(gegeven, Buffer.from(zout, "hex")), Buffer.from(hash, "hex"));
}

/** null als de code klopt, anders het antwoord dat terug moet. */
export async function controleerBeheer(request: Request): Promise<Response | null> {
  const gegeven = request.headers.get(BEHEER_HEADER) ?? "";
  if (await klopt(gegeven)) return null;
  if (!envCode() && !(await opgeslagenHash())) {
    console.error("Er is geen beheercode: geen BEHEER_CODE/VERZOEKJES_CODE en geen code in de database.");
    return Response.json({ error: "geen-code" }, { status: 503 });
  }
  if (await teVaak(geefIp(request), "beheer", 10)) {
    return Response.json({ error: "te-vaak" }, { status: 429 });
  }
  return Response.json({ error: "fout" }, { status: 401 });
}

function tokenSleutel(token: string): string {
  return HERSTEL_PREFIX + createHash("sha256").update(token).digest("hex");
}

/** Maakt een eenmalige herstellink-sleutel die een half uur geldig is. */
export async function maakHerstelToken(): Promise<string | null> {
  const redis = geefOpslag();
  if (!redis) return null;
  const token = randomBytes(32).toString("base64url");
  await redis.set(tokenSleutel(token), "1", HERSTEL_MINUTEN * 60);
  return token;
}

/** Zet een nieuwe code als de herstelsleutel geldig is; de sleutel vervalt meteen. */
export async function zetNieuweCode(token: string, code: string): Promise<"ok" | "verlopen" | "geen-database"> {
  const redis = geefOpslag();
  if (!redis) return "geen-database";
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(token)) return "verlopen";
  const sleutel = tokenSleutel(token);
  if (!(await redis.exists(sleutel))) return "verlopen";
  await redis.del(sleutel);
  const zout = randomBytes(16);
  await redis.set(CODE_SLEUTEL, `${zout.toString("hex")}:${hashCode(code, zout).toString("hex")}`);
  return "ok";
}
