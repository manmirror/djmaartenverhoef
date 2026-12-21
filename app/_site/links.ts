import { siteContent } from "@/content/site";

// Het nummer staat alleen in de WhatsApp-links, nergens als leesbare tekst.
export const whatsappBase = `https://wa.me/${siteContent.whatsappNumber}`;
export const whatsappWithText = `${whatsappBase}?text=${encodeURIComponent(
  siteContent.whatsappMessage
)}`;
