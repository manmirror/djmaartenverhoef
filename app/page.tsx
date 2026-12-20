import Image from "next/image";
import Link from "next/link";

import ChatCard from "./ChatCard";
import Corner from "./Corner";
import StyleOrbit from "./StyleOrbit";
import WhatsAppIcon from "./WhatsAppIcon";
import Faq from "./_site/Faq";
import JsonLd from "./_site/JsonLd";
import ContactBlock from "./_site/ContactBlock";
import PrimaryCta from "./_site/PrimaryCta";
import Steps from "./_site/Steps";
import SiteShell from "./_site/SiteShell";
import { whatsappWithText } from "./_site/links";
import { faqItems, faqSchema } from "./_site/schema";
import { buildEmbed } from "./embeds";
import { seo } from "@/content/seo";
import { siteContent } from "@/content/site";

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

// Welke hero-labels doorlinken naar een eigen pagina.
const heroLabelLinks: Record<string, string> = {
  "Verjaardagen & jubilea": "dj-verjaardag",
  Bruiloften: "dj-bruiloft",
  Bedrijfsfeesten: "dj-bedrijfsfeest",
};

export default function Home() {
  const settings = siteContent;


  // Alleen ingevulde reviews tonen — geen lege of verzonnen quotes op de site.
  const filledReviews = settings.reviews.filter((review) => review.quote.trim());

  // De over-tekst: een alinea die eindigt op ":" is de kop boven de lijst
  // met locaties ("Vaste gast op onder meer:").
  const aboutParagraphs = settings.aboutText.split("\n").filter(Boolean);
  const venuesIntro = aboutParagraphs.find((p) => p.trim().endsWith(":"));
  const aboutBody = aboutParagraphs.filter((p) => p !== venuesIntro);

  // De uitspraak per zin op een eigen regel.
  const statementLines = settings.statementText.match(/[^.!?]+[.!?]+/g) ?? [
    settings.statementText,
  ];

  const faq = faqItems();

  return (
    <SiteShell home>
      {faq.length > 0 && <JsonLd data={faqSchema(faq)} />}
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
                  {settings.heroLabels.map((label) => {
                    const feest = heroLabelLinks[label];
                    return (
                      <li key={label}>{feest ? <Link href={`/${feest}`}>{label}</Link> : label}</li>
                    );
                  })}
                </ul>
              </div>

              <div className="mf-hero-actions" data-hero-cta>
                <PrimaryCta className="mf-btn-lg" />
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
        <Steps />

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

              <div className="mf-about-cta"><PrimaryCta /></div>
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
            <StyleOrbit
              eyebrow="Muziekstijlen"
              heading={settings.chatHeading}
              headingId="styles-title"
              styles={settings.orbitStyles}
            />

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

        {/* VEELGESTELDE VRAGEN */}
        {faq.length > 0 && (
          <Faq eyebrow={seo.faqEyebrow} heading={seo.faqHeading} items={faq} light={false} />
        )}

        {/* CONTACT */}
        <ContactBlock />
    </SiteShell>
  );
}
