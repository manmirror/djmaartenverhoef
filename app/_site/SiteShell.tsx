import Image from "next/image";
import Link from "next/link";

import CallbackForm from "../CallbackForm";
import Effects from "../Effects";
import SiteNav from "../SiteNav";
import StickyCta from "../StickyCta";
import JsonLd from "./JsonLd";
import { whatsappBase, whatsappWithText } from "./links";
import { businessSchema } from "./schema";
import { seo } from "@/content/seo";
import { siteContent } from "@/content/site";

import "../home.css";

const SOCIAL_ICONS: Record<string, string> = {
  instagram:
    "M12 2.2c3.2 0 3.6 0 4.9.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s0 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58 0-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.8 3.8 0 0 1-1.38-.9 3.8 3.8 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.21 15.58 2.2 15.2 2.2 12s0-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.21 8.8 2.2 12 2.2Zm0 3.05a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5Zm0 11.13a4.38 4.38 0 1 1 0-8.76 4.38 4.38 0 0 1 0 8.76Zm6.99-11.4a1.58 1.58 0 1 1-3.15 0 1.58 1.58 0 0 1 3.15 0Z",
  facebook:
    "M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.91h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94Z",
  linkedin:
    "M6.94 5.5a1.94 1.94 0 1 1-3.88 0 1.94 1.94 0 0 1 3.88 0ZM3.2 8.98h3.6V21H3.2V8.98Zm5.86 0h3.45v1.64h.05c.48-.87 1.66-1.79 3.41-1.79 3.65 0 4.33 2.3 4.33 5.3V21h-3.6v-5.34c0-1.27-.02-2.91-1.83-2.91-1.83 0-2.11 1.39-2.11 2.82V21h-3.6V8.98Z",
  tiktok:
    "M16.5 2h-3v13.2a2.7 2.7 0 1 1-2.7-2.7c.28 0 .55.04.8.12V9.5a6 6 0 1 0 5 5.91V9.06a7.3 7.3 0 0 0 4 1.2V7.2a4.3 4.3 0 0 1-4.1-4.2V2Z",
};

type Props = {
  children: React.ReactNode;
  // Op de homepage wijzen de menulinks naar #over enz.; op andere pagina's
  // naar /#over, zodat je vanaf elke pagina terug kunt.
  home?: boolean;
};

// Kopbalk, voet, vaste boekingsknop en scroll-effecten: gedeeld door alle
// pagina's in de Midnight Fever-stijl.
export default function SiteShell({ children, home = false }: Props) {
  const settings = siteContent;
  const prefix = home ? "" : "/";
  const visibleSocials = settings.footerSocials.filter((social) => social.href);

  const navLinks = [
    { label: "Home", href: home ? "#home" : "/" },
    { label: "Over", href: `${prefix}#over` },
    ...(settings.toonMedia ? [{ label: "Media", href: `${prefix}#media` }] : []),
    { label: "Muziek", href: `${prefix}#muziek` },
    { label: "Werkgebied", href: "/werkgebied" },
    { label: "Offerte", href: "/prijs" },
    { label: "Contact", href: `${prefix}#contact` },
  ];

  return (
    <div className="mf">
      <JsonLd data={businessSchema()} />
      <a className="mf-skip" href="#inhoud">
        Direct naar de inhoud
      </a>

      <header className="mf-header">
        <div className="mf-wrap mf-header-inner">
          <a className="mf-logo" href={home ? "#home" : "/"}>
            <Image
              src="/brand/logo-horizontaal-donker.svg"
              alt={home ? "DJ Maarten Verhoef — naar boven" : "DJ Maarten Verhoef — naar de homepage"}
              width={222}
              height={34}
              unoptimized
              loading="eager"
            />
          </a>
          <SiteNav links={navLinks} ctaLabel={settings.primaryCtaLabel} ctaHref={whatsappWithText} />
        </div>
      </header>

      <main id="inhoud">{children}</main>

      <footer className="mf-footer">
        <div className="mf-wrap mf-footer-grid">
          <div className="mf-footer-brand">
            <Image
              src="/brand/logo-hoofd-donker.svg"
              alt="DJ Maarten Verhoef"
              width={309}
              height={140}
              unoptimized
            />
          </div>

          <nav className="mf-footer-nav" aria-label="Footer">
            <div className="mf-footer-group">
              <p className="mf-footer-name">{settings.footerName}</p>
              <ul>
                {settings.footerLinks
                  .filter((link) => settings.toonMedia || link.href !== "#media")
                  .map((link) => (
                    <li key={link.href}>
                      <a href={`${prefix}${link.href}`}>{link.label}</a>
                    </li>
                  ))}
                <li>
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </li>
              </ul>
            </div>
            <div className="mf-footer-group">
              <p className="mf-footer-name">DJ voor</p>
              <ul>
                {seo.feesten.map((feest) => (
                  <li key={feest.slug}>
                    <Link href={`/${feest.slug}`}>{feest.menuLabel}</Link>
                  </li>
                ))}
                <li>
                  <Link href="/werkgebied">Werkgebied</Link>
                </li>
                <li>
                  <Link href="/prijs">Offerte aanvragen</Link>
                </li>
              </ul>
            </div>
            {visibleSocials.length > 0 && (
              <div className="mf-footer-socials">
                {visibleSocials.map((social) => (
                  <a
                    key={social.network}
                    href={social.href}
                    target="_blank"
                    rel="noopener"
                    aria-label={social.network}
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22" aria-hidden="true">
                      <path d={SOCIAL_ICONS[social.network]} />
                    </svg>
                  </a>
                ))}
              </div>
            )}
          </nav>

          <div className="mf-footer-callback" data-hide-sticky>
            <CallbackForm
              heading={settings.callbackHeading}
              nameLabel={settings.callbackNameLabel}
              phoneLabel={settings.callbackPhoneLabel}
              buttonLabel={settings.callbackButtonLabel}
              sendingLabel={settings.callbackSendingLabel}
              successMessage={settings.callbackSuccessMessage}
              errorMessage={settings.callbackErrorMessage}
              errorLinkLabel={settings.callbackErrorLinkLabel}
              whatsappHref={whatsappBase}
            />
          </div>
        </div>

        <div className="mf-wrap">
          <p className="mf-footer-legal">{settings.footerCopyright}</p>
        </div>
      </footer>

      <StickyCta label={settings.primaryCtaLabel} href={whatsappWithText} />
      <Effects />
    </div>
  );
}
