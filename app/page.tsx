import Image from "next/image";

import CallbackForm from "./CallbackForm";
import ChatCard from "./ChatCard";
import Corner from "./Corner";
import Effects from "./Effects";
import SiteNav from "./SiteNav";
import StickyCta from "./StickyCta";
import WhatsAppIcon from "./WhatsAppIcon";
import { buildEmbed } from "./embeds";
import { siteContent } from "@/content/site";

import "./home.css";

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

// 31621211313 → "06 21 21 13 13", zodat bezoekers het nummer ook kunnen lezen.
function formatPhone(international: string) {
  const local = international.startsWith("31") ? `0${international.slice(2)}` : international;
  return [local.slice(0, 2), ...(local.slice(2).match(/.{1,2}/g) ?? [])].join(" ");
}

// De naam van de dienst achter een muzieklink, voor de uitwijklink.
function serviceName(url: string) {
  if (/spotify\.com/i.test(url)) return "Spotify";
  if (/soundcloud\.com/i.test(url)) return "SoundCloud";
  return "de website";
}

function PlayIcon() {
  return (
    <svg className="mf-btn-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 8.2v7.6l6-3.8-6-3.8Z" fill="currentColor" />
    </svg>
  );
}

export default function Home() {
  const settings = siteContent;
  const visibleSocials = settings.footerSocials.filter((social) => social.href);

  const whatsappBase = `https://wa.me/${settings.whatsappNumber}`;
  const whatsappWithText = `${whatsappBase}?text=${encodeURIComponent(
    settings.whatsappMessage
  )}`;
  const phoneDisplay = formatPhone(settings.whatsappNumber);

  // Alleen ingevulde reviews tonen — geen lege of verzonnen quotes op de site.
  const filledReviews = settings.reviews.filter((review) => review.quote.trim());

  const navLinks = [
    { label: "Home", href: "#home" },
    { label: "Over", href: "#over" },
    ...(settings.toonMedia ? [{ label: "Media", href: "#media" }] : []),
    { label: "Muziek", href: "#muziek" },
    { label: "Contact", href: "#contact" },
  ];

  // De over-tekst: een alinea die eindigt op ":" is de kop boven de lijst
  // met locaties ("Vaste gast op onder meer:").
  const aboutParagraphs = settings.aboutText.split("\n").filter(Boolean);
  const venuesIntro = aboutParagraphs.find((p) => p.trim().endsWith(":"));
  const aboutBody = aboutParagraphs.filter((p) => p !== venuesIntro);

  // De uitspraak per zin op een eigen regel.
  const statementLines = settings.statementText.match(/[^.!?]+[.!?]+/g) ?? [
    settings.statementText,
  ];

  // De stijlen als tracklist: de eerste helft is kant A, de rest kant B.
  const half = Math.ceil(settings.orbitStyles.length / 2);
  const sides = [
    { label: "Kant A", prefix: "A", items: settings.orbitStyles.slice(0, half) },
    { label: "Kant B", prefix: "B", items: settings.orbitStyles.slice(half) },
  ];

  const primaryCta = (extraClass = "") => (
    <a
      className={`mf-btn mf-btn-primary${extraClass ? ` ${extraClass}` : ""}`}
      href={whatsappWithText}
      target="_blank"
      rel="noopener"
    >
      <WhatsAppIcon className="mf-btn-icon" />
      {settings.primaryCtaLabel}
      <span className="mf-sr">(opent WhatsApp)</span>
    </a>
  );

  return (
    <div className="mf">
      <a className="mf-skip" href="#inhoud">
        Direct naar de inhoud
      </a>

      <header className="mf-header">
        <div className="mf-wrap mf-header-inner">
          <a className="mf-logo" href="#home">
            <Image
              src="/brand/logo-horizontaal-donker.svg"
              alt="DJ Maarten Verhoef — naar boven"
              width={222}
              height={34}
              unoptimized
              loading="eager"
            />
          </a>
          <SiteNav
            links={navLinks}
            ctaLabel={settings.primaryCtaLabel}
            ctaHref={whatsappWithText}
          />
        </div>
      </header>

      <main id="inhoud">
        {/* HERO */}
        <section className="mf-hero" id="home" aria-labelledby="hero-title">
          <div className="mf-hero-grid">
            <div className="mf-hero-copy">
              <p className="mf-eyebrow">{settings.eyebrow}</p>
              <h1 id="hero-title" className="mf-hero-title">
                <span className="mf-hero-name">{settings.heroName}</span>
                <span className="mf-hero-slogan">{settings.heroTitle}</span>
              </h1>
              <p className="mf-hero-lead">{settings.tagline}</p>

              <div className="mf-hero-events">
                <span className="mf-hero-events-intro">{settings.heroLabelsIntro}</span>
                <ul>
                  {settings.heroLabels.map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ul>
              </div>

              <div className="mf-hero-actions" data-hero-cta>
                {primaryCta("mf-btn-lg")}
                <a className="mf-btn mf-btn-outline mf-btn-lg" href="#muziek">
                  <PlayIcon />
                  {settings.musicCtaLabel}
                </a>
              </div>
              <p className="mf-hero-reassure">{settings.heroCardText}</p>

              <Corner className="mf-hero-corner is-top" />
              <Corner variant="bottom" className="mf-hero-corner is-bottom" />
            </div>

            <figure className="mf-hero-media">
              <div className="mf-hero-photo">
                {settings.heroImage && (
                  <Image
                    src={settings.heroImage}
                    alt={settings.heroImageAlt}
                    fill
                    sizes="(max-width: 1023px) 100vw, 56vw"
                    // Bovenaan de pagina, dus meteen laden in plaats van pas als
                    // je ernaartoe scrolt.
                    loading="eager"
                    fetchPriority="high"
                    style={{ objectPosition: settings.heroImageFocus }}
                  />
                )}
              </div>
              <figcaption className="mf-hero-caption">
                <span>{settings.heroOverlayEyebrow}</span>
                <strong>{settings.heroOverlayTitle}</strong>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* STAPPEN */}
        <section className="mf-process mf-light" aria-labelledby="process-title">
          <div className="mf-wrap mf-process-grid">
            <div className="mf-process-head" data-reveal>
              <p className="mf-eyebrow">In vier stappen</p>
              <h2 id="process-title" className="mf-h2">
                {settings.sequenceHeading}
              </h2>
              <Corner variant="bottom" className="mf-process-corner" />
            </div>
            <ol className="mf-steps">
              {settings.steps.map((step) => {
                const [num, label] = step.number.split(/\s+—\s+/);
                return (
                  <li className="mf-step" key={step.number} data-reveal>
                    <span className="mf-step-num" aria-hidden="true">
                      {num}
                    </span>
                    <div className="mf-step-body">
                      <p className="mf-step-label">
                        <span className="mf-sr">Stap {num}: </span>
                        {label}
                      </p>
                      <h3 className="mf-step-title">{step.line}</h3>
                      <p>{step.text}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* OVER */}
        <section className="mf-about" id="over" aria-labelledby="about-title">
          <div className="mf-wrap mf-about-grid">
            <figure className="mf-about-media" data-reveal>
              <div className="mf-about-photo">
                {settings.aboutPhoto && (
                  <Image
                    src={settings.aboutPhoto}
                    alt={settings.aboutPhotoAlt}
                    fill
                    sizes="(max-width: 899px) 100vw, 46vw"
                    style={{ objectPosition: settings.aboutPhotoFocus }}
                  />
                )}
              </div>
              <p className="mf-about-since" aria-hidden="true">
                <span>Sinds</span>
                <strong>1994</strong>
              </p>
              <Corner variant="bottom" className="mf-about-corner" />
            </figure>

            <div className="mf-about-copy" data-reveal>
              <p className="mf-eyebrow">Over Maarten</p>
              <h2 id="about-title" className="mf-h2">
                {settings.aboutHeading}
              </h2>
              {aboutBody.map((paragraph, i) => (
                <p className="mf-about-text" key={i}>
                  {paragraph}
                </p>
              ))}

              {settings.venues.length > 0 && (
                <div className="mf-venues">
                  {venuesIntro && <h3 className="mf-venues-head">{venuesIntro}</h3>}
                  <ul>
                    {settings.venues.map((venue) => (
                      <li key={venue}>{venue}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mf-about-cta">{primaryCta()}</div>
            </div>
          </div>
        </section>

        {/* UITSPRAAK */}
        <section className="mf-quote" aria-labelledby="quote-label">
          <div className="mf-wrap">
            <figure className="mf-quote-inner" data-reveal>
              <p className="mf-eyebrow" id="quote-label">
                {settings.statementEyebrow}
              </p>
              <blockquote className="mf-quote-text">
                <p>
                  {statementLines.map((line, i) => (
                    <span key={i} style={{ ["--i" as string]: i }}>
                      {line.trim()}{" "}
                    </span>
                  ))}
                </p>
              </blockquote>
            </figure>
          </div>
        </section>

        {/* STIJLEN + APPJE */}
        <section className="mf-styles" aria-labelledby="styles-title">
          <div className="mf-wrap mf-styles-grid">
            <div className="mf-tracklist" data-reveal>
              <p className="mf-eyebrow">Muziekstijlen</p>
              <h2 id="styles-title" className="mf-h2">
                {settings.chatHeading}
              </h2>
              <div className="mf-sides">
                {sides.map((side) => (
                  <div className="mf-side" key={side.label}>
                    <h3 className="mf-side-label">{side.label}</h3>
                    <ol>
                      {side.items.map((style, i) => (
                        <li key={style}>
                          <span className="mf-side-num" aria-hidden="true">
                            {side.prefix}
                            {i + 1}
                          </span>
                          {style}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </div>

            <div className="mf-reach">
              <ChatCard
                label={settings.chatCardLabel}
                messages={settings.chatMessages}
                avatarThem={settings.chatAvatarThem}
                avatarMe={settings.chatAvatarMe}
                avatarMeInitial={settings.chatAvatarMeInitial}
              />
              <div className="mf-reach-copy" data-reveal>
                <h3 className="mf-h3">{settings.reachHeading}</h3>
                <p>{settings.chatText}</p>
                <a
                  className="mf-btn mf-btn-primary"
                  href={whatsappWithText}
                  target="_blank"
                  rel="noopener"
                >
                  <WhatsAppIcon className="mf-btn-icon" />
                  {settings.reachButtonLabel}
                  <span className="mf-sr">(opent WhatsApp)</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* REVIEWS — alleen als er échte reviews zijn ingevuld */}
        {filledReviews.length > 0 && (
          <section className="mf-reviews mf-light" aria-labelledby="reviews-title">
            <div className="mf-wrap">
              <p className="mf-eyebrow">{settings.reviewsEyebrow}</p>
              <h2 id="reviews-title" className="mf-h2">
                {settings.reviewsHeading}
              </h2>
              <div className="mf-review-list">
                {filledReviews.map((review, i) => (
                  <figure className="mf-review" key={i} data-reveal>
                    <p
                      className="mf-review-stars"
                      aria-label={`${review.stars} van 5 sterren`}
                    >
                      {"★".repeat(Math.max(1, Math.min(5, review.stars)))}
                    </p>
                    <blockquote>
                      <p>“{review.quote}”</p>
                    </blockquote>
                    <figcaption>
                      <strong>{review.name}</strong>
                      {review.role && <span>{review.role}</span>}
                    </figcaption>
                  </figure>
                ))}
                {settings.googleReview.rating && (
                  <a
                    className="mf-review-google"
                    href={settings.googleReview.url || undefined}
                    target={settings.googleReview.url ? "_blank" : undefined}
                    rel="noopener"
                  >
                    <strong>{settings.googleReview.rating}</strong>
                    <span>{settings.googleReview.label}</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* MEDIA — staat uit zolang toonMedia op false staat */}
        {settings.toonMedia && (
          <section className="mf-media" id="media" aria-labelledby="media-title">
            <div className="mf-wrap">
              <h2 id="media-title" className="mf-h2">
                {settings.mediaHeading}
              </h2>
              <p className="mf-section-intro">{settings.mediaSubtext}</p>
              <ul className="mf-media-grid">
                {settings.mediaItems.map((item, i) => (
                  <li key={i} className={`mf-media-item${item.tall ? " is-tall" : ""}`}>
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.label}
                        fill
                        sizes="(max-width: 767px) 50vw, 33vw"
                      />
                    )}
                    <span>{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* MUZIEK */}
        <section className="mf-music mf-light" id="muziek" aria-labelledby="music-title">
          <div className="mf-wrap mf-music-grid">
            <div className="mf-music-head" data-reveal>
              <div className="mf-eq" aria-hidden="true">
                {Array.from({ length: 7 }, (_, i) => (
                  <span key={i} style={{ ["--i" as string]: i }} />
                ))}
              </div>
              <h2 id="music-title" className="mf-h2">
                {settings.musicHeading}
              </h2>
              <p className="mf-section-intro">{settings.musicSubtext}</p>
            </div>

            <div className="mf-tracks">
              {settings.tracks.map((track, i) => {
                const embed = buildEmbed(track.embedUrl);
                const listenUrl = track.externalUrl || track.embedUrl;
                return (
                  <article className="mf-track" key={i} data-reveal>
                    <p className="mf-track-kicker">Nu te beluisteren</p>
                    <h3 className="mf-track-title">{track.title}</h3>
                    {embed ? (
                      <div className="mf-track-player">
                        <iframe
                          src={embed.src}
                          height={embed.height}
                          title={`${track.title} — ${embed.title}`}
                          loading="lazy"
                          allow="autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture"
                        />
                      </div>
                    ) : track.audioFile ? (
                      <audio className="mf-track-audio" controls preload="none" src={track.audioFile} />
                    ) : null}
                    {listenUrl && (
                      <p className="mf-track-fallback">
                        {embed ? "Speelt de speler niet af? " : ""}
                        <a href={listenUrl} target="_blank" rel="noopener">
                          Beluister op {serviceName(listenUrl)}
                          <span aria-hidden="true"> →</span>
                        </a>
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section
          className="mf-contact"
          id="contact"
          aria-labelledby="contact-title"
          data-hide-sticky
        >
          <div className="mf-wrap mf-contact-grid">
            <div className="mf-contact-copy" data-reveal>
              <Corner className="mf-contact-corner" />
              <h2 id="contact-title" className="mf-contact-title">
                {settings.contactHeading}
              </h2>
              <p className="mf-contact-text">{settings.contactText}</p>
              <div className="mf-contact-actions">{primaryCta("mf-btn-lg")}</div>
            </div>

            <dl className="mf-contact-details" data-reveal>
              <div>
                <dt>WhatsApp of bellen</dt>
                <dd>
                  <a href={`tel:+${settings.whatsappNumber}`}>{phoneDisplay}</a>
                </dd>
              </div>
              <div>
                <dt>E-mail</dt>
                <dd>
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </dd>
              </div>
              <div>
                <dt>Regio</dt>
                <dd>Uithoorn en omgeving</dd>
              </div>
            </dl>
          </div>
        </section>
      </main>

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
            <p className="mf-footer-name">{settings.footerName}</p>
            <ul>
              {settings.footerLinks
                .filter((link) => settings.toonMedia || link.href !== "#media")
                .map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              <li>
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
            </ul>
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
