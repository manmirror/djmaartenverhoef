// Alle teksten, afbeeldingen en muziek voor djmaartenverhoef.nl staan hier.
//
// Teksten aanpassen: verander gewoon de tekst tussen de aanhalingstekens.
// Afbeeldingen toevoegen: zet het bestand in /public/images/ en vul hieronder
//   het pad in als "/images/jouw-bestand.jpg" (laat op `null` staan om de
//   foto weg te laten).
// Muziek toevoegen: zet het bestand in /public/music/ en vul hieronder het
//   pad in als "/music/jouw-track.mp3" (of laat leeg en vul `externalUrl` in
//   voor een link naar SoundCloud/Spotify).

export const siteContent = {
  // Het adres waar de site op staat. Komt onder meer in de QR-codes terecht.
  siteUrl: "https://djmaartenverhoef.nl",

  eyebrow: "DJ · Uithoorn e.o. · sinds 1994",
  // De hoofdkop bovenaan: eerst de naam (klein), dan de slogan (groot).
  heroName: "DJ Maarten Verhoef",
  heroTitle: "Van eerste plaat tot lichten aan.",
  tagline:
    "Van intieme cafés tot Koningsdag op het plein — al ruim 30 jaar lees ik elke zaal (en plein) en hou ik de dansvloer vol.",

  // Voor welke feesten je Maarten boekt; staat in de hero onder de tekst.
  heroLabelsIntro: "Voor",
  heroLabels: [
    "Verjaardagen & jubilea",
    "Privéfeesten",
    "Bruiloften",
    "Bedrijfsfeesten",
    "Kroeg & festival",
  ],
  // Grote sfeerfoto in de hero. Zet bv. "/images/hero.jpg", of laat op null.
  // maarten-booth-midnight.jpg is maarten-booth.jpg met de warme Midnight
  // Fever-kleuren (paars licht naar raspberry); het origineel staat er ook nog.
  heroImage: "/images/maarten-booth-midnight.jpg" as string | null,
  // Wat er op de foto staat, voor schermlezers en zoekmachines.
  heroImageAlt: "Maarten lachend achter zijn Pioneer DJ-set, in warm roze licht",
  // Welk deel van de foto in beeld blijft als hij bijgesneden wordt, als
  // "links-rechts boven-onder": "50% 50%" is het midden.
  heroImageFocus: "50% 45%",
  // Tekstvlak linksonder aan de foto.
  heroOverlayEyebrow: "Al ruim 30 jaar",
  heroOverlayTitle: "Dansvloer vol.",
  // Korte geruststelling onder de boekingsknop in de hero.
  heroCardText: "Direct antwoord, geen booker ertussen",

  // ---- KNOPPEN ----
  // De hoofdknop: overal op de site hetzelfde, opent WhatsApp met het
  // vooraf ingevulde bericht hieronder.
  primaryCtaLabel: "Check mijn beschikbaarheid",
  // Tweede knop in de hero, naar de muziek.
  musicCtaLabel: "Beluister mijn muziek",

  // Losse uitspraak-band onder de over-sectie.
  statementEyebrow: "Waarom een dj",
  statementText:
    "Niemand onthoudt de setlist. Iedereen onthoudt de avond. Daar draait het om.",

  // Internationaal formaat zonder + of spaties, bv. 31621211313
  whatsappNumber: "31621211313",
  // Vooraf ingevulde tekst voor de WhatsApp-knop in de contact-sectie
  whatsappMessage: "Hoi Maarten, ik wil graag een offerte aanvragen voor...",
  email: "feest@djmaartenverhoef.nl",

  sequenceHeading: "Van eerste contact tot lichten aan.",
  // De stappen onder die kop. `number` is "01 — NAAM": het nummer en de
  // naam worden apart getoond.
  steps: [
    {
      number: "01 — AFSTEMMEN",
      line: "Eerst even kennismaken.",
      text: "Datum, locatie, tijden, geluid, licht en natuurlijk de muziek. We bespreken wat je zoekt, wat er nodig is en wat het gaat kosten.",
    },
    {
      number: "02 — LEZEN",
      line: "De zaal bepaalt de richting.",
      text: "Geen avond is hetzelfde. Ik start met een plan, maar lees de zaal en pas mijn muziekkeuze aan op wat er op de dansvloer gebeurt.",
    },
    {
      number: "03 — VERZOEKEN",
      line: "Jij vraagt. Ik draai. Soms.",
      text: "Verzoekje? Altijd welkom. Past ’ie in de avond, dan draai ik ’m. Maar garanties zijn er niet — de dansvloer gaat voor.",
    },
    {
      number: "04 — DANSEN",
      line: "Tot de lichten aangaan.",
      text: "De juiste platen, op het juiste moment. Opbouwen, doortrekken en zorgen dat de dansvloer blijft staan tot het echt klaar is.",
    },
  ],

  aboutHeading: "Meer dan 30 jaar op de dansvloer.",
  // Elke nieuwe regel (Enter) wordt een eigen alinea.
  aboutText:
    "Sinds de jaren '90 draait Maarten in en rond Uithoorn — van kroeg tot koningsdag. Zijn stijl is veelzijdig: electro, dance, pop, R&B, disco en Nederlandstalig, vloeiend door elkaar gemengd zodat elke generatie op de vloer blijft staan.\nVaste gast op onder meer:",
  // Zet bv. "/images/maarten-optreden.jpg", of laat op null voor de placeholder.
  aboutPhoto: "/images/maarten-draait.jpg" as string | null,
  // Wat er op de foto staat, voor schermlezers en zoekmachines.
  aboutPhotoAlt: "Maarten achter de draaitafels, met koptelefoon op en een blauw colbert aan",
  // Welk deel van de foto in beeld blijft als hij bijgesneden wordt: "50% 0%"
  // houdt de bovenkant (het hoofd) vast en snijdt van onderen af.
  aboutPhotoFocus: "50% 0%",
  venues: [
    "Koningsdag Uithoorn",
    "Uithoorn Crossfit",
    "CrossFit Culemborg",
    "Ibiza Night aan de Amstel, Uithoorn",
    "Café Bloemenbeppie, Amsterdam",
    "Hockeyclub Qui Vive, De Kwakel",
    "Sportvereniging Legmeervogels, Uithoorn",
    "De Vink, Vinkeveen",
    "Sjiek aan de Amstel, Uithoorn",
    "Het Fort, De Kwakel",
    "BuentingSport, Amstelveen",
    "A.F.C. Nautilus, Amstelveen",
    "HIC Hockey Amstelveen",
    "Verpleeghuis Vreugdehof, Amsterdam",
    "Hoeve Landzicht, Nieuwer ter Aar",
  ],

  // Muziekstijlen: draaien langzaam in een cirkel om de kop.
  chatHeading: "Eén dj, meerdere stijlen.",
  orbitStyles: [
    "Electro",
    "Dance",
    "Pop",
    "R&B",
    "Disco",
    "Nederlandstalig",
    "Classics",
    "Feest",
  ],
  // Het appje-blok naast de stijlen.
  reachHeading: "Eén appje bij je vandaan.",
  reachButtonLabel: "Stuur een appje",
  chatText:
    "Geen omweg via een booker of formulier-limbo. Je appt, en binnen no time weet je waar je aan toe bent.",
  // Kleine kop bovenin het chat-kaartje (wordt in hoofdletters getoond).
  chatCardLabel: "Altijd dichtbij",
  // Optionele rondjes-foto's naast de berichten, bv. "/images/maarten.jpg".
  // Op null: een silhouet voor de klant en een gekleurd rondje met initiaal voor Maarten.
  chatAvatarThem: null as string | null,
  chatAvatarMe: null as string | null,
  chatAvatarMeInitial: "M",
  // Het gesprek dat zich in het kaartje afspeelt. "them" = klant, "me" = Maarten.
  chatMessages: [
    { from: "them", text: "Hey! 👋 Ben je nog vrij op 14 juni?" },
    { from: "me", text: "Zeker weten! 🎉 Wat voor feest wordt het?" },
    { from: "them", text: "50-jarig huwelijksfeest, zo'n 80 gasten." },
    { from: "me", text: "Leuk! Zullen we morgen even bellen?" },
  ] as { from: "them" | "me"; text: string }[],

  // ---- REVIEWS ----
  // LET OP: vul hier alleen échte reviews in van echte klanten.
  // Zolang `quote` leeg is, wordt het hele reviewblok niet getoond.
  reviewsEyebrow: "Reviews",
  reviewsHeading: "Dit zeggen tevreden klanten",
  reviews: [
    {
      quote: "",
      name: "",
      role: "",
      // Optionele foto bij de review, bv. "/images/bruiloft.jpg"
      image: null as string | null,
      // Aantal sterren (1 t/m 5)
      stars: 5,
    },
  ],
  // Optioneel kaartje met je Google-beoordeling; laat `rating` leeg om te verbergen.
  googleReview: {
    rating: "",
    label: "Google reviews",
    url: "",
  },

  // Het media-blok met sfeerbeelden. Op false is het blok weg, net als de
  // links ernaar bovenin en onderin; de inhoud hieronder blijft bewaard, dus
  // op true staat alles weer terug.
  toonMedia: false,
  mediaHeading: "Media",
  mediaSubtext: "Sfeerbeelden van optredens door de jaren heen.",
  mediaItems: [
    {
      label: "Koningsdag",
      image: null as string | null,
      tall: true,
    },
    {
      label: "café De River",
      image: null as string | null,
      tall: false,
    },
    {
      label: "Bruiloft",
      image: null as string | null,
      tall: false,
    },
    {
      label: "Ibiza Night a/d Amstel",
      image: null as string | null,
      tall: true,
    },
    {
      label: "Bloemenbeppie",
      image: null as string | null,
      tall: false,
    },
    {
      label: "Qui Vive",
      image: null as string | null,
      tall: false,
    },
  ],

  musicHeading: "Muziek",
  musicSubtext: "Beluister recente sets — van rustig tot rauw.",
  // Muziek afspelen op de site zelf:
  //  - `embedUrl`: het adres van je SoundCloud-track of -set, zoals het in de
  //    adresbalk staat als je de track op soundcloud.com opent. Dus:
  //      "https://soundcloud.com/maartenverhoef/naam-van-de-track"
  //    Een speler-link (w.soundcloud.com/player/?url=...) werkt ook; die wordt
  //    automatisch omgezet. Twee dingen die NIET werken:
  //      * de complete <iframe>-code uit SoundCloud: de dubbele quotes daarin
  //        breken deze regel. Gebruik alleen het adres.
  //      * deel-links (on.soundcloud.com/...): open die eerst in je browser en
  //        kopieer dan het adres uit de adresbalk.
  //    Spotify-links werken op dezelfde manier als SoundCloud.
  //  - `audioFile`: een eigen mp3 uit /public/music/ (bv. "/music/set.mp3").
  //  - `externalUrl`: alleen een link naar buiten, zonder speler.
  // Het eerste veld dat is ingevuld wordt gebruikt.
  tracks: [
    {
      title: "Startup Set - Koningsdag Uithoorn aan de Amstel 2025",
      embedUrl:
        "https://soundcloud.com/maartenverhoef/startup-set-koningsdag-uithoorn-aan-de-amstel-2025",
      audioFile: null as string | null,
      externalUrl: null as string | null,
    },
  ],

  contactHeading: "Zullen we het even hebben over jouw feest?",
  contactText:
    "Geen formulier, geen omweg. App gewoon je datum en het type feest — je hoort binnen no time of Maarten beschikbaar is.",

  // ---- VERZOEKJES (djmaartenverhoef.nl/verzoekjes) ----
  // De pagina waar gasten tijdens een feest een nummer kunnen aanvragen.
  // De QR-code die daarnaar wijst staat op djmaartenverhoef.nl/verzoekjes/qr.
  verzoekjes: {
    kop: "Verzoekje?",
    intro:
      "Welk nummer wil je horen? Vul het hieronder in — Maarten ziet het direct in de booth.",
    titelLabel: "Welk nummer?",
    titelPlaceholder: "Titel van het nummer",
    artiestLabel: "Artiest — mag je leeg laten",
    artiestPlaceholder: "Van wie is het nummer?",
    vanLabel: "Naam of lief berichtje — mag je leeg laten",
    vanPlaceholder: "Bijv. Lisa, of: voor het bruidspaar!",
    knop: "Stuur mijn verzoekje",
    knopBezig: "Versturen…",
    geluktKop: "Staat in de booth! 🎉",
    geluktTekst:
      "Of hij voorbijkomt beslist de dansvloer — maar Maarten heeft je verzoekje gezien.",
    dubbelKop: "Die staat er al op! 👌",
    dubbelTekst: "Iemand was je voor. Hij staat in de booth, dus hij is gezien.",
    nogEen: "Nog een verzoekje",
    foutTekst: "Dat lukte niet. Probeer het nog een keer.",
    voetTekst: "Geen verzoekje maar een feest te boeken?",
    voetLink: "Bekijk de site",

    // Boven de kop, met de naam van het feest erachter.
    voorFeest: "Verzoekjes voor",
    // Als iemand de code scant voordat het feest begonnen is. {datum} wordt
    // vervangen door de datum van het feest.
    tevroegKop: "Nog even geduld",
    tevroegTekst:
      "Dit feest is op {datum}. Vanaf die middag kun je hier je nummer aanvragen.",
    // Als Maarten de verzoekjes in de booth op Uit heeft gezet.
    uitKop: "Even geen verzoekjes",
    uitTekst: "Er staan nu geen verzoekjes open. Probeer het straks nog eens.",
    // Als het feest voorbij is.
    voorbijKop: "Dit feest is geweest",
    voorbijTekst: "Bedankt voor het dansen! De lijst is gesloten.",
    // Als iemand op /verzoekjes komt terwijl er geen feest aan de gang is.
    geenFeestKop: "Geen feest op dit moment",
    geenFeestTekst:
      "Er draait nu nergens een feest waar je een verzoekje voor kunt sturen.",
    geenFeestVolgende: "Het eerstvolgende feest is op {datum}.",

    // De printbare poster met de QR-code.
    posterKop: "Verzoekje?",
    posterRegel: "Scan de code en vraag je nummer aan",
    posterVoet: "DJ Maarten Verhoef",
  },

  // ---- FOOTER ----
  footerName: "DJ Maarten Verhoef",
  footerLinks: [
    { label: "Over", href: "#over" },
    { label: "Media", href: "#media" },
    { label: "Muziek", href: "#muziek" },
    { label: "Contact", href: "#contact" },
  ],
  // Laat `href` leeg om een icoon te verbergen.
  footerSocials: [
    { network: "instagram", href: "" },
    { network: "facebook", href: "" },
  ] as { network: "instagram" | "facebook" | "linkedin" | "tiktok"; href: string }[],
  // Terugbelblokje: opent WhatsApp met de ingevulde naam en het nummer erin.
  callbackHeading: "Graag even bellen?",
  callbackNameLabel: "Naam*",
  callbackPhoneLabel: "Telefoon*",
  callbackButtonLabel: "Bel me terug!",
  callbackSendingLabel: "Versturen…",
  callbackSuccessMessage:
    "Gelukt! Je verzoek is verstuurd — Maarten belt je zo snel mogelijk terug.",
  callbackErrorMessage: "Er ging iets mis met versturen. Probeer het nog eens, of",
  callbackErrorLinkLabel: "app Maarten direct →",
  footerCopyright: "© 2026 djmaartenverhoef.nl",
};
