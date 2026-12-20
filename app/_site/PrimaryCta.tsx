import WhatsAppIcon from "../WhatsAppIcon";
import { whatsappWithText } from "./links";
import { siteContent } from "@/content/site";

// De hoofdknop "Check mijn beschikbaarheid": opent WhatsApp met het vooraf
// ingevulde bericht. Overal op de site dezelfde knop.
export default function PrimaryCta({
  className = "",
  label = siteContent.primaryCtaLabel,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <a
      className={`mf-btn mf-btn-primary${className ? ` ${className}` : ""}`}
      href={whatsappWithText}
      target="_blank"
      rel="noopener"
    >
      <WhatsAppIcon className="mf-btn-icon" />
      {label}
      <span className="mf-sr">(opent WhatsApp)</span>
    </a>
  );
}
