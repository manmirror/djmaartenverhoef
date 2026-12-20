import { siteContent } from "@/content/site";

// 31621211313 → "06 21 21 13 13", zodat bezoekers het nummer ook kunnen lezen.
export function formatPhone(international: string) {
  const local = international.startsWith("31") ? `0${international.slice(2)}` : international;
  return [local.slice(0, 2), ...(local.slice(2).match(/.{1,2}/g) ?? [])].join(" ");
}

export const whatsappBase = `https://wa.me/${siteContent.whatsappNumber}`;
export const whatsappWithText = `${whatsappBase}?text=${encodeURIComponent(
  siteContent.whatsappMessage
)}`;
export const phoneDisplay = formatPhone(siteContent.whatsappNumber);
