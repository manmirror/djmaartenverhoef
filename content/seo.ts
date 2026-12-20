// Teksten voor vindbaarheid: werkgebied, de pagina's per soort feest en de
// veelgestelde vragen. Ook ChatGPT, Claude en Google lezen dit, dus houd
// het feitelijk en eerlijk: alleen wat echt klopt.
//
// Hier staan ook de titel en beschrijving die zoekmachines tonen.

export const seo = {
  // Titel en beschrijving van de homepage in Google en bij delen.
  homeTitle: "DJ Maarten Verhoef | Allround DJ in Uithoorn, Aalsmeer & Amstelveen",
  homeDescription:
    "Allround DJ uit Uithoorn, sinds 1994. Voor verjaardagen, jubilea, bruiloften en bedrijfsfeesten in Uithoorn, Aalsmeer, Amstelveen, Mijdrecht en omgeving. App je datum voor beschikbaarheid.",

  // Korte beschrijving van Maarten voor zoekmachines en AI (structured data).
  businessDescription:
    "DJ Maarten Verhoef is een allround DJ uit Uithoorn, actief sinds 1994. Hij draait op verjaardagen, jubilea, privéfeesten, bruiloften, bedrijfsfeesten, in cafés en op evenementen in Uithoorn en een straal van ongeveer 20 km daaromheen, waaronder Aalsmeer, Kudelstaart, Amstelveen, Mijdrecht, Amstelhoek en De Kwakel. Zijn muziek is een mix van electro, dance, pop, R&B, disco, Nederlandstalig en classics, afgestemd op het publiek.",

  // Waar Maarten woont/werkt: midden van het werkgebied.
  homeTown: "Uithoorn",
  geo: { latitude: 52.2372, longitude: 4.8269 },
  radiusKm: 20,

  // ---- WERKGEBIED (/werkgebied) ----
  werkgebied: {
    title: "DJ in Uithoorn en omgeving",
    metaDescription:
      "DJ Maarten Verhoef draait in Uithoorn en zo'n 20 km daaromheen: Aalsmeer, Kudelstaart, Amstelveen, Mijdrecht, Amstelhoek, De Kwakel, Vinkeveen en meer.",
    eyebrow: "Werkgebied",
    heading: "DJ in Uithoorn en 20 km daaromheen.",
    intro:
      "Ik woon en werk in Uithoorn. Daar draai ik al sinds 1994, en vanuit hier ben je snel overal in de buurt. De meeste feesten die ik doe zijn binnen een straal van zo'n 20 kilometer.",
    // Plaatsen in het werkgebied. De eerste groep is het hart van de regio.
    placesCore: [
      "Uithoorn",
      "De Kwakel",
      "Aalsmeer",
      "Kudelstaart",
      "Amstelveen",
      "Mijdrecht",
      "Amstelhoek",
    ],
    placesNearby: [
      "Vinkeveen",
      "Wilnis",
      "De Hoef",
      "Nes aan de Amstel",
      "Ouderkerk aan de Amstel",
      "Abcoude",
      "Hoofddorp",
      "Nieuw-Vennep",
      "Badhoevedorp",
    ],
    coreHeading: "Het hart van de regio",
    nearbyHeading: "Ook binnen ongeveer 20 km",
    fartherHeading: "Verder weg?",
    fartherText:
      "Staat jouw plaats er niet bij? App me gewoon. Ook buiten de regio draai ik geregeld, bijvoorbeeld bij CrossFit Culemborg.",
    venuesHeading: "Hier draaide ik onder meer",
  },

  // ---- PAGINA'S PER SOORT FEEST ----
  // `slug` is het adres: djmaartenverhoef.nl/<slug>
  feesten: [
    {
      slug: "dj-verjaardag",
      menuLabel: "Verjaardag",
      title: "DJ voor je verjaardag in Uithoorn en omgeving",
      metaDescription:
        "Een DJ voor je verjaardag in Uithoorn, Aalsmeer, Amstelveen of Mijdrecht? DJ Maarten Verhoef zorgt voor muziek voor jong en oud en een volle dansvloer.",
      eyebrow: "Verjaardag · 30, 40, 50, 60 of 70",
      heading: "DJ voor je verjaardag.",
      intro: [
        "Jouw verjaardag, jouw mensen, jouw muziek. Op een verjaardag staan vrienden, familie en buren van verschillende leeftijden samen in één zaal. Dan moet de muziek voor iedereen kloppen.",
        "Ik begin rustig, met muziek waar je nog bij kunt praten, en bouw de avond op tot de dansvloer vol staat. Van disco en classics tot dance en Nederlandstalig: ik voel aan wat jouw gasten willen horen.",
      ],
      points: [
        "Muziek voor jong en oud, vloeiend door elkaar gemengd",
        "Jouw lievelingsnummers krijgen een plek in de avond",
        "Gasten sturen hun verzoekje via een QR-code; ik zie het direct in de booth",
        "Al ruim 30 jaar ervaring met feesten in en rond Uithoorn",
      ],
    },
    {
      slug: "dj-jubileum",
      menuLabel: "Jubileum",
      title: "DJ voor je jubileum in Uithoorn en omgeving",
      metaDescription:
        "Een DJ voor je huwelijks- of bedrijfsjubileum in Uithoorn, Aalsmeer, Amstelveen of Mijdrecht? DJ Maarten Verhoef draait de hits van toen en nu.",
      eyebrow: "Huwelijksjubileum · bedrijfsjubileum · 25, 40 of 50 jaar",
      heading: "DJ voor je jubileum.",
      intro: [
        "25, 40 of 50 jaar: een jubileum vier je met de mensen die er al die jaren bij waren. Daar hoort muziek bij die herinneringen terugbrengt, en die de kleinkinderen ook de dansvloer op krijgt.",
        "Ik zoek de platen bij jullie verhaal: de hits van toen, aangevuld met muziek van nu. Hebben jullie een nummer dat bij jullie hoort? Vertel het me, dan krijgt het een mooi moment in de avond.",
      ],
      points: [
        "De hits van toen, gemengd met muziek van nu",
        "Jullie eigen nummer op het juiste moment",
        "Gasten sturen hun verzoekje via een QR-code; ik zie het direct in de booth",
        "Al ruim 30 jaar ervaring met feesten in en rond Uithoorn",
      ],
    },
    {
      slug: "dj-bruiloft",
      menuLabel: "Bruiloft",
      title: "DJ voor jullie bruiloft in Uithoorn en omgeving",
      metaDescription:
        "Een bruiloft-DJ in Uithoorn, Aalsmeer, Amstelveen of Mijdrecht? DJ Maarten Verhoef stemt de muziek af op jullie wensen en houdt de dansvloer vol.",
      eyebrow: "Feestavond · openingsdans · tot de laatste plaat",
      heading: "DJ voor jullie bruiloft.",
      intro: [
        "Jullie trouwdag verdient een feest waar iedereen aan meedoet: van de vrienden van het bruidspaar tot opa en oma.",
        "We bespreken vooraf jullie wensen: een openingsdans, nummers die niet mogen ontbreken en nummers die je liever niet hoort. Op de avond zelf lees ik de zaal en zorg ik dat de dansvloer tot het eind gevuld blijft.",
      ],
      points: [
        "Jullie wensen vooraf samen doorgenomen",
        "Muziek voor alle generaties op één dansvloer",
        "Gasten sturen hun verzoekje via een QR-code; ik zie het direct in de booth",
        "Al ruim 30 jaar ervaring met feesten in en rond Uithoorn",
      ],
    },
    {
      slug: "dj-bedrijfsfeest",
      menuLabel: "Bedrijfsfeest",
      title: "DJ voor je bedrijfsfeest in Uithoorn en omgeving",
      metaDescription:
        "Een DJ voor je personeelsfeest, borrel of kerstfeest in Uithoorn, Aalsmeer, Amstelveen of Mijdrecht? DJ Maarten Verhoef: persoonlijk en professioneel.",
      eyebrow: "Personeelsfeest · borrel · jubileum · kerstfeest",
      heading: "DJ voor je bedrijfsfeest.",
      intro: [
        "Een personeelsfeest of bedrijfsborrel heeft een gemengd gezelschap: collega's van 20 tot 65 die elkaar vooral van het werk kennen. Muziek helpt om er samen een avond van te maken.",
        "Ik begin met sfeer tijdens de borrel en schakel op als de dansvloer erom vraagt. Afspraken over tijden en het programma, zoals speeches, maken we vooraf. Zo hoef jij je op de avond nergens zorgen over te maken.",
      ],
      points: [
        "Van achtergrondmuziek bij de borrel tot een volle dansvloer",
        "Tijden en programma vooraf duidelijk afgesproken",
        "Gasten sturen hun verzoekje via een QR-code; ik zie het direct in de booth",
        "Al ruim 30 jaar ervaring met feesten in en rond Uithoorn",
      ],
    },
  ],

  // Kop boven de lijst met andere feesten, onderaan een feestpagina.
  otherFeestenHeading: "Ook voor",

  // ---- VEELGESTELDE VRAGEN ----
  // Staan op de homepage. `id` wordt gebruikt om ze op andere pagina's te
  // kiezen (zie `faqPerPagina`).
  faqEyebrow: "Veelgestelde vragen",
  faqHeading: "Goed om te weten.",
  faq: [
    {
      id: "waar",
      question: "Waar draai je?",
      answer:
        "Vooral in en rond Uithoorn, in een straal van zo'n 20 km: onder meer in Aalsmeer, Kudelstaart, Amstelveen, Mijdrecht, Amstelhoek, De Kwakel en Vinkeveen. Verder weg kan ook; app me gerust.",
    },
    {
      id: "feesten",
      question: "Wat voor feesten doe je?",
      answer:
        "Verjaardagen, jubilea en andere privéfeesten, maar ook bruiloften, bedrijfsfeesten, kroegavonden en evenementen zoals Koningsdag.",
    },
    {
      id: "muziek",
      question: "Wat voor muziek draai je?",
      answer:
        "Ik draai eclectisch en het liefst alles door elkaar. Van Top 40, dance, pop en R&B tot disco, Nederlandstalige hits en tijdloze classics. Ik combineer verschillende muziekstijlen en generaties, afgestemd op jouw publiek. Voor ieder wat wils! Benieuwd naar mijn draaistijl? Beluister mijn DJ-sets en ontdek het zelf.",
    },
    {
      id: "verzoekjes",
      question: "Kunnen gasten verzoekjes doen?",
      answer:
        "Ja. Gasten sturen hun verzoekje via een QR-code op het feest, en ik zie het direct in de booth. Past het in de avond, dan draai ik het. Garanties zijn er niet: de dansvloer gaat voor.",
    },
    {
      id: "kosten",
      question: "Wat kost een DJ?",
      answer:
        "Dat hangt af van de datum, de locatie, de draaitijden en wat er aan licht en geluid nodig is. Stuur me gerust een appje met je wensen of gebruik mijn DJ-calculator voor een snelle prijsindicatie. Zo weet je direct waar je aan toe bent!",
    },
    {
      id: "boeken",
      question: "Hoe boek ik je?",
      answer:
        "App je datum, locatie en het soort feest naar 06 21 21 13 13. Liever bellen? Laat onderaan de pagina je naam en nummer achter, dan bel ik je terug.",
    },
    {
      id: "ervaring",
      question: "Hoe lang draai je al?",
      answer:
        "Sinds 1994. In ruim 30 jaar heb ik gedraaid op feesten, in cafés, bij sportclubs en op Koningsdag in Uithoorn.",
    },
  ],
  // Welke vragen op de feest- en werkgebiedpagina's staan.
  faqPerPagina: ["waar", "verzoekjes", "kosten", "boeken"],
};

export type Feest = (typeof seo.feesten)[number];
