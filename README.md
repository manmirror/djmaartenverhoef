# DJ Maarten Verhoef — djmaartenverhoef.nl

Next.js (App Router, TypeScript) versie van de statische promosite voor DJ Maarten Verhoef, geconverteerd vanuit het oorspronkelijke HTML/CSS/JS-prototype.

## Ontwikkelen

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) om de site te bekijken.

## Structuur

- `content/site.ts` — **alle teksten, afbeeldingen en muziek van de site in één bestand.** Hier pas je dingen aan.
- `content/seo.ts` — titel en beschrijving voor Google, het werkgebied, de pagina's per soort feest en de veelgestelde vragen
- `public/images/` — map voor afbeeldingen; verwijs ernaar vanuit `content/site.ts` als `/images/bestandsnaam.jpg`
- `public/music/` — map voor muziekbestanden; verwijs ernaar vanuit `content/site.ts` als `/music/bestandsnaam.mp3`
- `public/brand/` — de Nightshift 1.0-logo's (SVG): horizontaal, hoofdlogo licht/donker, monochroom, met slogan en het MV-monogram
- `app/page.tsx` — de homepage (hero, stappen, over, uitspraak, stijlen, muziek, veelgestelde vragen, contact)
- `app/werkgebied/page.tsx` — de pagina /werkgebied (Uithoorn en 20 km rondom)
- `app/[feest]/page.tsx` — de pagina's /dj-verjaardag, /dj-jubileum, /dj-bruiloft en /dj-bedrijfsfeest
- `app/_site/` — gedeelde onderdelen: kopbalk en footer (`SiteShell`), stappen, contactblok, veelgestelde vragen, en de gestructureerde gegevens voor Google en AI (`schema.ts`)
- `app/prijs/` — de offertecalculator op /prijs
- `app/beheer/` — het beheer op /beheer: prijzen invullen en offertes nakijken en versturen
- `app/offerte/` — de berekening, de opslag en de mails van de offertes; `app/api/offerte/` de bijbehorende API
- `app/robots.ts`, `app/sitemap.ts`, `app/llms.txt/` — robots.txt (ook ChatGPT, Claude en Perplexity mogen de site lezen), sitemap.xml en een korte samenvatting voor AI-assistenten op /llms.txt
- `app/home.css` — de Midnight Fever-stijl van de homepage (kleuren, typografie, layout); bovenin staan de merkkleuren en contrastregels
- `app/globals.css` — basisstijl en de stijl van de verzoekjespagina's
- `app/layout.tsx` — root layout, lettertypes (Barlow Condensed + Manrope) en metadata
- `app/SiteNav.tsx`, `app/StickyCta.tsx`, `app/StyleOrbit.tsx`, `app/Effects.tsx` — menu, vaste boekingsknop op mobiel, de draaiende muziekstijlen en de rustige scroll-animaties
- `app/icon.svg`, `app/apple-icon.png`, `app/favicon.ico` — favicon op basis van het MV-monogram

## Huisstijl: Midnight Fever

De site volgt het brandbook *DJ Maarten Verhoef — Midnight Fever 2.0* (logo Nightshift 1.0):

- **Kleuren:** Midnight Black `#171717`, Warm Ivory `#F3E9DA`, Raspberry `#BB234D`, Amber Glow `#F6A34B`. Amber is alleen voor de hoofdknop ("Check mijn beschikbaarheid") en kleine accenten. Raspberry nooit als tekst op zwart (te weinig contrast).
- **Letters:** Barlow Condensed Bold voor koppen, Manrope voor tekst, menu en knoppen.
- **Logo:** altijd het bestand uit `public/brand/`, nooit overtypen. De SVG's zijn uit de vectoren van het brandbook-PDF gehaald; heb je het officiële Nightshift-logopakket, vervang ze dan door die bestanden (zelfde bestandsnamen).
- **Hero-foto:** `maarten-booth-midnight.jpg` is `maarten-booth.jpg` met een kleurcorrectie: het paarse licht is naar warm raspberry verschoven, huidtinten zijn niet aangepast.

### Gewenste extra foto's

Er zijn nu twee echte foto's. Voor de drie beeldcategorieën uit het brandbook zijn deze nog welkom (eigen foto's, met toestemming van wie erop staat):

1. **Het publiek** — mensen die dansen en lachen op een verjaardag of jubileum (liggend, minimaal 2000 px breed).
2. **De details** — handen op de mixer, apparatuur, licht (liggend of vierkant).
3. **De DJ in actie met publiek** — Maarten achter de booth met de zaal in beeld.

Zet ze in `public/images/`; dan kunnen ze in de hero, bij de stappen of bij de muziek een plek krijgen.

## Vindbaarheid (Google, ChatGPT, Claude)

De site vertelt zoekmachines en AI-assistenten wie Maarten is, waar hij draait en voor welke feesten:

- Elke pagina heeft een eigen titel, beschrijving en canonieke link, plus een deelafbeelding (`public/images/og-djmaartenverhoef.jpg`).
- Op elke pagina staat gestructureerde data (JSON-LD): een `EntertainmentBusiness` met een cirkel van 20 km rond Uithoorn en de plaatsen uit het werkgebied, de veelgestelde vragen als `FAQPage`, en per soort feest een `Service`.
- Alleen de plaats Uithoorn staat erin, geen huisadres.
- Een vraag in `content/seo.ts` met een leeg antwoord wordt niet getoond. Vul alleen in wat klopt.

## Prijscalculator en offertes

Op **/prijs** beantwoorden bezoekers zes vragen: particulier of zakelijk, alleen DJ of ook geluid en licht, datum en tijden (standaard minimaal 3 uur, in te stellen in /beheer), aantal gasten, soort licht en tot slot hun gegevens (voornaam, achternaam, telefoon, e-mail). Ze zien een opsomming van de diensten, zonder prijzen, en vragen een offerte aan. Prijzen staan alleen in de offerte die je verstuurt; er gaan ook geen bedragen naar de browser.

Op **/beheer** (achter de code `BEHEER_CODE`, of anders dezelfde code als de booth: `VERZOEKJES_CODE`).

**Code vergeten?** Op het inlogscherm stuurt "Code vergeten?" een eenmalige link (30 minuten geldig) naar `BEHEER_EMAIL`, of als die ontbreekt naar `OFFERTE_TO` / `CALLBACK_TO`. Met die link stel je een nieuwe code in of laat je er een maken. Die code staat versleuteld in de database en werkt naast de code uit Vercel. Hiervoor zijn de database en `RESEND_API_KEY` nodig. Het adres staat bewust niet in de code, omdat de repository openbaar is.

Wat je er kunt doen:

- **Prijzen:** uurprijs particulier en zakelijk, minimum aantal uren, geluid per aantal gasten, standaard licht, extra uitlichting, vaste kosten, btw, geldigheid en een tekst onderaan elke offerte. Alle bedragen exclusief btw.
- **Aanvragen:** elke aanvraag met de berekende offerte. Pas regels en bedragen aan, voeg een persoonlijk bericht toe en klik op *Akkoord, verstuur offerte*. Pas dan gaat de offerte per mail naar de klant. Er wordt nooit iets automatisch verstuurd.

Bij een nieuwe aanvraag krijg je een mail (naar `OFFERTE_TO`, of anders `CALLBACK_TO` of het adres uit `content/site.ts`). Nodig in Vercel: de database (zie VERZOEKJES.md, stap 1) en `RESEND_API_KEY`, die er voor het terugbelformulier al staan.

## Content aanpassen

Open `content/site.ts`:

- **Teksten**: pas de tekst tussen aanhalingstekens aan (koppen, tagline, contactinfo, WhatsApp-bericht, enz.).
- **Afbeeldingen**: zet het bestand in `public/images/`, en zet het pad bij het juiste veld (bv. `aboutPhoto: "/images/optreden.jpg"`, of bij een item in `mediaItems`). Laat op `null` staan om de foto weg te laten.
- **Muziek**: zet het bestand in `public/music/` en vul `audioFile` in bij de track (bv. `"/music/zomerset-2026.mp3"`) voor een echte afspeelbalk, of vul `externalUrl` in voor een link naar SoundCloud/Spotify.

Na het opslaan van `content/site.ts` (en het pushen naar GitHub, als de site op Vercel staat) verschijnt de wijziging automatisch live.

## Build

```bash
npm run build
npm run start
```
