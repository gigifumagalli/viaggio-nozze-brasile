// ============================================================
// Data & Cost Model · Proposta Marina (Call 2) · Settembre 2027
// Wedding date: Sabato 28 agosto 2027 · Default departure: 2 settembre 2027
// All costs stored as COUPLE (x2) in EUR
// All photos: verified real photographs from Wikimedia Commons (CC)
// ============================================================

window.TRIP_DATA = {
  departureDateISO: '2027-09-02', // 5 giorni dopo il matrimonio del 28 agosto 2027

  // Default sequence: geographically logical + seasonal optimization (Lençóis first) + San Paolo LAST
  defaultOrder: [
    'lencois',
    'pantanal',
    'iguazu',
    'salta',
    'buenos_aires',
    'rio',
    'sao_paulo'
  ],

  stops: {
    lencois: {
      id: 'lencois',
      name: 'Lençóis Maranhenses',
      shortName: 'Lençóis',
      country: 'Brasile',
      tagline: 'Dune bianche sconfinate e lagune turchesi d\'acqua dolce',
      image: 'images/lencois.jpg',
      imageAlt: 'Dune bianche e lagune del Parco Nazionale dei Lençóis Maranhenses',
      airport: 'SLZ',
      airportName: 'São Luís',
      lat: -2.747,
      lng: -42.826,
      zoom: 6,
      labelSide: 'right',
      defaultNights: 3,
      minNights: 3,
      maxNights: 5,
      hotelPerNight: [82, 145],
      activitiesFixed: [300, 500],
      agencyMarkupLand: 0.40,
      getSummary: (n) => `1 notte a São Luís più ${n - 1} notti a Barreirinhas o Santo Amaro con escursioni in 4x4 tra dune e lagune. Jericoacoara esclusa come suggerito in call.`,
      marinaNote: 'Nota Call Marina: la cita come tappa cara per i 4x4, ma sul posto i tour condivisi costano 20-30 euro a persona e il transfer privato circa 180-220 euro a tratta.',
      tip: 'A inizio settembre le lagune grandi hanno ancora acqua e pochi turisti. Con TAP Air Portugal c\'è il volo Zurigo/Milano via Lisbona diretto su São Luís (1 solo scalo).',
      attractions: [
        {
          name: 'Circuito Lagoa Bonita al tramonto',
          shortName: 'Lagoa Bonita',
          style: 'Avventura',
          styleTone: 'adventure',
          effort: 'Impegno medio (salita su duna ripida)',
          duration: 'Mezza giornata in 4x4',
          lat: -2.573,
          lng: -43.133,
          image: 'images/attr/lencois_1.jpg',
          desc: 'Salita sulla duna panoramica più celebre del parco, bagno nelle lagune d\'acqua dolce e tramonto spettacolare sulle creste di sabbia bianca.',
          links: [
            { label: 'Melhores Destinos (Lagoa Bonita)', url: 'https://guia.melhoresdestinos.com.br/circuito-lagoa-bonita-lencois-maranhenses.html' },
            { label: 'BucketListly Blog', url: 'https://www.bucketlistly.blog/posts/lencois-maranhenses-complete-travel-guide' }
          ]
        },
        {
          name: 'Circuito Lagoa Azul e Lagoa da Esperança',
          shortName: 'Lagoa Azul',
          style: 'Relax & natura',
          styleTone: 'relax',
          effort: 'Impegno basso-medio',
          duration: 'Mezza giornata in 4x4',
          lat: -2.648,
          lng: -43.149,
          image: 'images/attr/lencois_2.jpg',
          desc: 'Le lagune più ampie e fotogeniche vicine a Barreirinhas, tra le ultime a prosciugarsi a fine estate.',
          links: [
            { label: 'PlanetaEXO Guide', url: 'https://planetaexo.com/blog/lencois-maranhenses-national-park-travel-guide' },
            { label: 'Danae Explore', url: 'https://danae-explore.com/en/guide-to-visiting-lencois-maranhenses/' }
          ]
        },
        {
          name: 'Santo Amaro do Maranhão',
          shortName: 'Santo Amaro',
          style: 'Relax & natura',
          styleTone: 'relax',
          effort: 'Impegno basso-medio',
          duration: '1 giornata o base notturna',
          lat: -2.502,
          lng: -43.254,
          image: 'images/attr/lencois_3.jpg',
          desc: 'Lato più tranquillo e autentico del parco: le sue lagune sono più profonde e restano piene più a lungo anche a settembre.',
          links: [
            { label: 'Ciao Dora Guide', url: 'https://ciaodora.com/lencois-maranhenses-guide/' },
            { label: 'PlanetaEXO Guide', url: 'https://planetaexo.com/blog/lencois-maranhenses-national-park-travel-guide' }
          ]
        },
        {
          name: 'Rio Preguiças e villaggio di Atins',
          shortName: 'Rio Preguiças & Atins',
          style: 'Relax & natura',
          styleTone: 'relax',
          effort: 'Impegno basso (in barca)',
          duration: 'Giornata intera in barca',
          lat: -2.574,
          lng: -42.743,
          image: 'images/attr/lencois_4.jpg',
          desc: 'Risalita del fiume tra mangrovie, piccole dune di Vassouras e faro di Mandacaru fino al villaggio di sabbia di Atins sull\'oceano.',
          links: [
            { label: 'PlanetaEXO Itinerario', url: 'https://planetaexo.com/trips/a/lencois-maranhenses-full-itinerary' },
            { label: 'Ciao Dora Guide', url: 'https://ciaodora.com/lencois-maranhenses-guide/' }
          ]
        },
        {
          name: 'Centro storico di São Luís (UNESCO)',
          shortName: 'São Luís (Centro)',
          style: 'Cultura & città',
          styleTone: 'culture',
          effort: 'Impegno basso',
          duration: 'Mezza giornata',
          lat: -2.529,
          lng: -44.306,
          image: 'images/attr/lencois_5.jpg',
          desc: 'Facciate coloniali ricoperte di azulejos portoghesi, vicoli storici e ristoranti tipici nella notte di arrivo o partenza.',
          links: [
            { label: 'BucketListly Blog', url: 'https://www.bucketlistly.blog/posts/lencois-maranhenses-complete-travel-guide' },
            { label: 'PlanetaEXO Come arrivare', url: 'https://planetaexo.com/blog/how-to-get-to-lencois-maranhenses' }
          ]
        }
      ]
    },

    pantanal: {
      id: 'pantanal',
      name: 'Pantanal Nord',
      shortName: 'Pantanal',
      country: 'Brasile',
      tagline: 'Il miglior safari fluviale al mondo per avvistare il giaguaro',
      image: 'images/pantanal.jpg',
      imageAlt: 'Panoramica aerea delle lagune e zone umide del Pantanal',
      airport: 'CGB',
      airportName: 'Cuiabá',
      lat: -17.345,
      lng: -56.785,
      zoom: 6,
      labelSide: 'left',
      defaultNights: 3,
      minNights: 2,
      maxNights: 4,
      tiers: {
        jofre_shared: {
          label: 'Porto Jofre giaguaro · barca condivisa (Jaguar Eco Lodge)',
          perNight: [1020, 1140],
          fixedTransfer: [530, 550] // incl. tassa ambientale $92 pp (~€174)
        },
        jofre_private: {
          label: 'Porto Jofre giaguaro · barca privata (Jaguar Eco Lodge)',
          perNight: [1570, 1660],
          fixedTransfer: [560, 600] // incl. tassa ambientale $92 pp (~€174)
        },
        ecolodge: {
          label: 'Araras Eco Lodge · Transpantaneira (alta stagione)',
          perNight: [1200, 1270],
          fixedTransfer: [475, 515] // listino 2.067 USD pp + 92 USD tassa (~€4.075)
        }
      },
      agencyMarkupLand: 0.35,
      getSummary: (n) => `${n} notti in lodge naturalistico lungo la Transpantaneira e i fiumi di Porto Jofre, con pensione completa, transfer da Cuiabá e safari guidati.`,
      marinaNote: 'Nota Call Marina: è la voce più onerosa del preventivo, paragonata a un safari in Sudafrica. Settembre è alta stagione secca per il giaguaro.',
      tip: 'Per Porto Jofre servono almeno 3 notti: il tragitto sterrato da Cuiabá dura 5-6 ore a tratta.',
      attractions: [
        {
          name: 'Safari fluviale a Porto Jofre (Encontro das Águas)',
          shortName: 'Porto Jofre (Giaguari)',
          style: 'Natura & safari',
          styleTone: 'adventure',
          effort: 'Impegno basso (ore in barca al sole)',
          duration: 'Giornate intere in barca',
          lat: -17.362,
          lng: -56.774,
          image: 'images/attr/pantanal_1.jpg',
          desc: 'Navigazione lungo i fiumi Cuiabá, Piquiri e Três Irmãos dove i giaguari cacciano caimani e riposano sulle rive sabbiose.',
          links: [
            { label: 'National Geographic', url: 'https://www.nationalgeographic.com/travel/article/exploring-pantanal-brazil' },
            { label: 'PlanetaEXO Jaguar Safari', url: 'https://planetaexo.com/trips/a/pantanal-jaguar-safari-porto-jofre-cuiaba' }
          ]
        },
        {
          name: 'Portale e strada panoramica Transpantaneira',
          shortName: 'Transpantaneira',
          style: 'Avventura',
          styleTone: 'adventure',
          effort: 'Impegno medio (5-6h di sterrato)',
          duration: 'Trasferimento safari da Poconé',
          lat: -16.385,
          lng: -56.632,
          image: 'images/attr/pantanal_2.jpg',
          desc: '145 km di pista rialzata con oltre 120 ponti in legno attraversati da capibara, caimani, jabiru e uccelli acquatici.',
          links: [
            { label: 'Moon Travel Guides', url: 'https://www.moontravelguides.com/travel/trip-ideas/pocone-and-porto-jofre-the-rodovia-transpantaneira/' },
            { label: 'Lonely Planet Road Trips', url: 'https://www.lonelyplanet.com/articles/best-road-trips-in-brazil' }
          ]
        },
        {
          name: 'Rio Três Irmãos · Ara Giacinto e Lontre Giganti',
          shortName: 'Rio Três Irmãos',
          style: 'Natura & safari',
          styleTone: 'adventure',
          effort: 'Impegno basso (in barca)',
          duration: 'Mattina e tardo pomeriggio',
          lat: -17.285,
          lng: -56.655,
          image: 'images/attr/pantanal_3.jpg',
          desc: 'Oltre al giaguaro, il parco ospita famiglie di lontre giganti di fiume e le rarissime ara blu giacinto in volo.',
          links: [
            { label: 'National Geographic', url: 'https://www.nationalgeographic.com/travel/article/exploring-pantanal-brazil' },
            { label: 'PlanetaEXO Guida Pantanal', url: 'https://planetaexo.com/blog/pantanal-wetlands-adventure-2027' }
          ]
        },
        {
          name: 'Riserva Pixaim · Capibara e Caimani',
          shortName: 'Rio Pixaim',
          style: 'Avventura',
          styleTone: 'adventure',
          effort: 'Impegno basso-medio',
          duration: 'Safari in 4x4 e notturno',
          lat: -16.738,
          lng: -56.855,
          image: 'images/attr/pantanal_4.jpg',
          desc: 'Cuore della Transpantaneira centrale, ideale per avvistamenti ravvicinati di capibara, caimani e fauna notturna.',
          links: [
            { label: 'Moon Travel Guides', url: 'https://www.moontravelguides.com/travel/trip-ideas/pocone-and-porto-jofre-the-rodovia-transpantaneira/' },
            { label: 'PlanetaEXO Guida Pantanal', url: 'https://planetaexo.com/blog/pantanal-wetlands-adventure-2027' }
          ]
        },
        {
          name: 'Eco-lodge e tucani lungo la savana allagata',
          shortName: 'Lodge Transpantaneira',
          style: 'Relax & natura',
          styleTone: 'relax',
          effort: 'Impegno basso',
          duration: 'Alba e tramonto',
          lat: -16.585,
          lng: -56.742,
          image: 'images/attr/pantanal_5.jpg',
          desc: 'Osservazione di tucani toco, passeggiate sulle passerelle sopraelevate e canoa al tramonto tra le ninfee.',
          links: [
            { label: 'National Geographic', url: 'https://www.nationalgeographic.com/travel/article/exploring-pantanal-brazil' },
            { label: 'Moon Travel Guides', url: 'https://www.moontravelguides.com/travel/trip-ideas/pocone-and-porto-jofre-the-rodovia-transpantaneira/' }
          ]
        }
      ]
    },

    iguazu: {
      id: 'iguazu',
      name: 'Cascate di Iguazú',
      shortName: 'Iguazú',
      country: 'Brasile / Argentina',
      tagline: '275 salti d\'acqua immersi nella foresta pluviale subtropicale',
      image: 'images/iguazu.jpg',
      imageAlt: 'Vista aerea delle Cascate di Iguazú tra Brasile e Argentina',
      airport: 'IGU',
      airportArg: 'IGR',
      airportName: 'Foz do Iguaçu / Puerto Iguazú',
      lat: -25.695,
      lng: -54.436,
      zoom: 7,
      labelSide: 'right',
      defaultNights: 2,
      minNights: 2,
      maxNights: 3,
      hotelPerNight: [76, 123],
      activitiesFixed: [346, 360],
      agencyMarkupLand: 0.36,
      getSummary: (n) => `${n} notti per visitare con calma sia il lato brasiliano panoramico sia il lato argentino con la Garganta del Diablo e le passerelle.`,
      marinaNote: 'Nota Call Marina: tappa breve e semplicissima da gestire in autonomia senza pacchetti intermediati.',
      tip: 'Foz do Iguaçu (IGU) collega il Brasile, mentre Puerto Iguazú (IGR) ha voli diretti economici per Buenos Aires e Salta.',
      attractions: [
        {
          name: 'Garganta del Diablo (lato argentino)',
          shortName: 'Garganta del Diablo',
          style: 'Natura & panorami',
          styleTone: 'relax',
          effort: 'Impegno basso (trenino + passerella piana)',
          duration: 'Mezza giornata',
          lat: -25.6953,
          lng: -54.4367,
          image: 'images/attr/iguazu_1.jpg',
          desc: 'Trenino ecologico e passerella sospesa fin sopra il baratro alto 80 metri: il punto più impressionante dell\'intero parco.',
          links: [
            { label: 'Lonely Planet', url: 'https://www.lonelyplanet.com/points-of-interest/garganta-del-diablo/1528173' },
            { label: 'Parco Iguazú Ufficiale', url: 'https://iguazuargentina.com/' }
          ]
        },
        {
          name: 'Circuito Superior e Inferior (lato argentino)',
          shortName: 'Circuiti lato AR',
          style: 'Natura & cammino',
          styleTone: 'adventure',
          effort: 'Impegno medio (3-4h a piedi)',
          duration: '3-4 ore a piedi',
          lat: -25.6858,
          lng: -54.4442,
          image: 'images/attr/iguazu_2.jpg',
          desc: 'Sentieri immersi nella foresta tra tucani, coati e farfalle per camminare in mezzo e sotto decine di cascate.',
          links: [
            { label: 'Lonely Planet', url: 'https://www.lonelyplanet.com/points-of-interest/parque-nacional-iguazu/1146060' },
            { label: 'Lonely Planet Italia', url: 'https://www.lonelyplanetitalia.it/articoli/consigli-di-viaggio/lo-spettacolo-delle-cascate-dell-iguazu' }
          ]
        },
        {
          name: 'Sentiero panoramico (lato brasiliano)',
          shortName: 'Belvedere lato BR',
          style: 'Relax & panorami',
          styleTone: 'relax',
          effort: 'Impegno basso (1,5 km facili)',
          duration: 'Mezza giornata',
          lat: -25.6872,
          lng: -54.4332,
          image: 'images/attr/iguazu_3.jpg',
          desc: 'Vista frontale grandangolare su tutti i 275 salti fino alla passerella sospesa a pochi metri dagli spruzzi.',
          links: [
            { label: 'Cataratas do Iguaçu Ufficiale', url: 'https://cataratasdoiguacu.com.br/' },
            { label: 'Lonely Planet Italia', url: 'https://www.lonelyplanetitalia.it/articoli/consigli-di-viaggio/lo-spettacolo-delle-cascate-dell-iguazu' }
          ]
        },
        {
          name: 'Navigazione Gran Aventura sotto le cascate',
          shortName: 'Barca Gran Aventura',
          style: 'Avventura',
          styleTone: 'adventure',
          effort: 'Impegno medio (rapide e spruzzi)',
          duration: '2 ore (opzionale)',
          lat: -25.6780,
          lng: -54.4515,
          image: 'images/attr/iguazu_4.jpg',
          desc: 'Gommone potente che risale il canyon del fiume Iguazú fino a sfiorare i getti d\'acqua (si esce fradici ma entusiasti).',
          links: [
            { label: 'Parco Iguazú Ufficiale', url: 'https://iguazuargentina.com/' },
            { label: 'Lonely Planet', url: 'https://www.lonelyplanet.com/points-of-interest/parque-nacional-iguazu/1146060' }
          ]
        },
        {
          name: 'Parque das Aves (lato brasiliano)',
          shortName: 'Parque das Aves',
          style: 'Relax & natura',
          styleTone: 'relax',
          effort: 'Impegno basso',
          duration: '1,5 ore',
          lat: -25.6143,
          lng: -54.4828,
          image: 'images/attr/iguazu_5.jpg',
          desc: 'Riserva di recupero fauna a due passi dall\'ingresso del parco brasiliano, con grandi voliere walk-in tra ara e tucani.',
          links: [
            { label: 'Lonely Planet', url: 'https://www.lonelyplanet.com/points-of-interest/parque-das-aves/1023230' },
            { label: 'Sito Ufficiale Parque das Aves', url: 'https://www.parquedasaves.com.br/en/' }
          ]
        }
      ]
    },

    salta: {
      id: 'salta',
      name: 'Salta e Nord-Ovest Argentino',
      shortName: 'Salta & NOA',
      country: 'Argentina',
      tagline: 'Road trip andino tra montagne arcobaleno, deserti di sale e vigneti d\'alta quota',
      image: 'images/salta.jpg',
      imageAlt: 'Cerro de los Siete Colores a Purmamarca nel Nord-Ovest Argentino',
      airport: 'SLA',
      airportName: 'Salta',
      lat: -24.782,
      lng: -65.423,
      zoom: 6,
      labelSide: 'left',
      defaultNights: 4,
      minNights: 3,
      maxNights: 6,
      hotelPerNight: [167, 234],
      activitiesFixed: [200, 390],
      agencyMarkupLand: 0.36,
      getSummary: (n) => `${n} notti in road trip con auto a noleggio tra Salta, Quebrada de Humahuaca (Montagne dei Sette Colori, Purmamarca) e i vigneti di Cafayate.`,
      marinaNote: 'Nota Call Marina: avete confermato che guidare qui vi piace; in autonomia è la tappa col miglior rapporto qualità/prezzo.',
      tip: 'Da Salta a Purmamarca ci sono circa 3 ore di strada asfaltata panoramica, ideale con auto compatta o SUV leggero.',
      attractions: [
        {
          name: 'Purmamarca e Cerro de los Siete Colores',
          shortName: 'Purmamarca',
          style: 'Relax & panorami',
          styleTone: 'relax',
          effort: 'Impegno basso (2.300 m)',
          duration: '1 notte consigliata',
          lat: -23.7468,
          lng: -65.4995,
          image: 'images/attr/salta_1.jpg',
          desc: 'Villaggio in adobe ai piedi della celebre montagna striata di ocra, terracotta e verde, bellissima alla luce del mattino.',
          links: [
            { label: 'Sol Salute Blog', url: 'https://solsalute.com/northwest-argentina-travel/' },
            { label: 'Flitter Fever Road Trip', url: 'https://www.flitterfever.com/salta-jujuy-road-trip/' }
          ]
        },
        {
          name: 'Salinas Grandes via Cuesta de Lipán',
          shortName: 'Salinas Grandes',
          style: 'Road trip & avventura',
          styleTone: 'adventure',
          effort: 'Impegno medio (passo a 4.170 m)',
          duration: 'Mezza giornata in auto',
          lat: -23.6003,
          lng: -65.8705,
          image: 'images/attr/salta_2.jpg',
          desc: 'Salita panoramica a tornanti fino a 4.170 metri per poi scendere su una distesa accecante di sale bianco.',
          links: [
            { label: 'Danae Explore NOA', url: 'https://danae-explore.com/en/northern-argentina-itinerary-salta-jujuy/' },
            { label: 'Flitter Fever Road Trip', url: 'https://www.flitterfever.com/salta-jujuy-road-trip/' }
          ]
        },
        {
          name: 'Quebrada de Humahuaca e Hornocal (14 Colori)',
          shortName: 'Hornocal (14 Colori)',
          style: 'Avventura',
          styleTone: 'adventure',
          effort: 'Impegno medio-alto (belvedere 4.350 m)',
          duration: 'Giornata intera',
          lat: -23.2015,
          lng: -65.3490,
          image: 'images/attr/salta_3.jpg',
          desc: 'Valle andina Patrimonio UNESCO tra Tilcara, mercatini artigianali e il belvedere della Serranía de Hornocal.',
          links: [
            { label: 'Sol Salute Blog', url: 'https://solsalute.com/northwest-argentina-travel/' },
            { label: 'Danae Explore NOA', url: 'https://danae-explore.com/en/northern-argentina-itinerary-salta-jujuy/' }
          ]
        },
        {
          name: 'Quebrada de las Conchas e vigneti di Cafayate',
          shortName: 'Cafayate & Vigneti',
          style: 'Relax & enogastronomia',
          styleTone: 'relax',
          effort: 'Impegno basso (strada asfaltata)',
          duration: '1-2 giorni a sud di Salta',
          lat: -26.0731,
          lng: -65.9761,
          image: 'images/attr/salta_4.jpg',
          desc: 'Canyon di roccia rossa fino alle bodegas d\'alta quota famose in tutto il mondo per il Torrontés e il Malbec.',
          links: [
            { label: 'Sol Salute Blog', url: 'https://solsalute.com/northwest-argentina-travel/' },
            { label: 'Flitter Fever Road Trip', url: 'https://www.flitterfever.com/salta-jujuy-road-trip/' }
          ]
        },
        {
          name: 'Centro coloniale di Salta e serata di peña',
          shortName: 'Salta Centro',
          style: 'Cultura & relax',
          styleTone: 'culture',
          effort: 'Impegno basso',
          duration: '1 serata',
          lat: -24.7892,
          lng: -65.4103,
          image: 'images/attr/salta_5.jpg',
          desc: 'Plaza 9 de Julio, empanadas salteñas e musica folkloristica dal vivo in una peña storica.',
          links: [
            { label: 'Flitter Fever Road Trip', url: 'https://www.flitterfever.com/salta-jujuy-road-trip/' },
            { label: 'Danae Explore NOA', url: 'https://danae-explore.com/en/northern-argentina-itinerary-salta-jujuy/' }
          ]
        }
      ]
    },

    buenos_aires: {
      id: 'buenos_aires',
      name: 'Buenos Aires',
      shortName: 'Buenos Aires',
      country: 'Argentina',
      tagline: 'Eleganza europea, librerie storiche, parrillas e tango al tramonto',
      image: 'images/buenos_aires.jpg',
      imageAlt: 'Obelisco e Avenida 9 de Julio a Buenos Aires',
      airport: 'AEP',
      airportName: 'Aeroparque / Ezeiza',
      lat: -34.603,
      lng: -58.381,
      zoom: 7,
      labelSide: 'right',
      defaultNights: 3,
      minNights: 2,
      maxNights: 4,
      hotelPerNight: [156, 301],
      activitiesFixed: [264, 377],
      agencyMarkupLand: 0.34,
      getSummary: (n) => `${n} notti tra Palermo, Recoleta e San Telmo, librerie storiche, parrillas e una serata tango, in piena libertà senza guida.`,
      marinaNote: 'Nota Call Marina: conferma che si visita in autonomia; tramite Tour Operator si paga solo un ricarico extra sugli hotel.',
      tip: 'Ha voli diretti comodi da Iguazú (IGR), Salta (SLA) e Rio (GIG), più rientri diretti verso l\'Europa.',
      attractions: [
        {
          name: 'Palermo Soho e Bosques de Palermo',
          shortName: 'Palermo',
          style: 'Relax & città',
          styleTone: 'relax',
          effort: 'Impegno basso',
          duration: 'Mezza giornata + serate',
          lat: -34.5825,
          lng: -58.4235,
          image: 'images/attr/ba_1.jpg',
          desc: 'Quartieri alberati pieni di boutique hotel, design locale, parchi e alcune delle migliori parrillas della città.',
          links: [
            { label: 'Turismo Buenos Aires (Palermo)', url: 'https://turismo.buenosaires.gob.ar/en/recorrido/palermo' },
            { label: 'Lonely Planet Italia', url: 'https://www.lonelyplanetitalia.it/articoli/citta-del-mondo/cosa-vedere-cosa-fare-a-buenos-aires-argentina' }
          ]
        },
        {
          name: 'Recoleta e libreria El Ateneo Grand Splendid',
          shortName: 'El Ateneo / Recoleta',
          style: 'Cultura & città',
          styleTone: 'culture',
          effort: 'Impegno basso',
          duration: 'Mezza giornata',
          lat: -34.5959,
          lng: -58.3942,
          image: 'images/attr/ba_2.jpg',
          desc: 'Architettura parigina e uno storico teatro d\'inizio Novecento trasformato nella libreria più scenografica del mondo.',
          links: [
            { label: 'Turismo Buenos Aires', url: 'https://turismo.buenosaires.gob.ar/en/otros-establecimientos/el-ateneo-grand-splendid-bookstore' },
            { label: 'Argentina Excepción', url: 'https://www.argentina-excepcion.com/en/magazine/ateneo-grand-splendid-buenos-aires' }
          ]
        },
        {
          name: 'San Telmo, Plaza Dorrego e mercato antiquario',
          shortName: 'San Telmo',
          style: 'Cultura & città',
          styleTone: 'culture',
          effort: 'Impegno basso-medio (folla la domenica)',
          duration: 'Mezza giornata',
          lat: -34.6206,
          lng: -58.3718,
          image: 'images/attr/ba_3.jpg',
          desc: 'Strade acciottolate, antiquari storici, ballerini di tango in piazza e il Mercado de San Telmo per empanadas e caffè.',
          links: [
            { label: 'Sol Salute (San Telmo)', url: 'https://solsalute.com/blog/san-telmo-market/' },
            { label: 'The Thorough Tripper', url: 'https://thethoroughtripper.com/san-telmo-market-buenos-aires/' }
          ]
        },
        {
          name: 'Caminito e quartiere di La Boca',
          shortName: 'Caminito / La Boca',
          style: 'Cultura & città',
          styleTone: 'culture',
          effort: 'Impegno basso',
          duration: '2 ore al mattino',
          lat: -34.6394,
          lng: -58.3627,
          image: 'images/attr/ba_4.jpg',
          desc: 'Le famose case in lamiera colorata del vecchio porto degli immigrati italiani a due passi dalla Bombonera.',
          links: [
            { label: 'Lonely Planet (Caminito)', url: 'https://www.lonelyplanet.com/points-of-interest/el-caminito/394595' },
            { label: 'Turismo Buenos Aires', url: 'https://turismo.buenosaires.gob.ar/en/otros-establecimientos/caminito' }
          ]
        },
        {
          name: 'Puerto Madero, Puente de la Mujer e serata tango',
          shortName: 'Puerto Madero',
          style: 'Relax & serata',
          styleTone: 'relax',
          effort: 'Impegno basso',
          duration: 'Tramonto e cena',
          lat: -34.6079,
          lng: -58.3649,
          image: 'images/attr/ba_5.jpg',
          desc: 'Passeggiata serale sul waterfront moderno di Calatrava prima di una cena con spettacolo di tango.',
          links: [
            { label: 'Turismo Buenos Aires', url: 'https://turismo.buenosaires.gob.ar/en/recorrido/puerto-madero' },
            { label: 'Lonely Planet Top Experiences', url: 'https://www.lonelyplanet.com/articles/top-buenos-aires-experiences' }
          ]
        }
      ]
    },

    rio: {
      id: 'rio',
      name: 'Rio de Janeiro',
      shortName: 'Rio de Janeiro',
      country: 'Brasile',
      tagline: 'Foresta atlantica, oceano dorato e panorami tra i più iconici del pianeta',
      image: 'images/rio.jpg',
      imageAlt: 'Panorama di Rio de Janeiro con Cristo Redentore e Pan di Zucchero',
      airport: 'GIG',
      airportName: 'Rio Galeão',
      lat: -22.906,
      lng: -43.172,
      zoom: 7,
      labelSide: 'right',
      defaultNights: 3,
      minNights: 2,
      maxNights: 5,
      hotelPerNight: [174, 280],
      activitiesFixed: [116, 150],
      agencyMarkupLand: 0.35,
      getSummary: (n) => `${n} notti tra Ipanema, Santa Teresa, Cristo Redentore e Pan di Zucchero al tramonto, organizzate in totale libertà.`,
      marinaNote: 'Nota Call Marina: tappa individuale ideale da prenotare scegliendo direttamente un boutique hotel a Ipanema o Santa Teresa.',
      tip: 'Collegata a San Paolo ogni 20 minuti con ponte aereo rapidissimo di 1 ora (circa 65 euro a persona).',
      attractions: [
        {
          name: 'Cristo Redentore sul Monte Corcovado',
          shortName: 'Cristo Redentore',
          style: 'Cultura & panorami',
          styleTone: 'culture',
          effort: 'Impegno basso (trenino comodo)',
          duration: '2-3 ore al mattino presto',
          lat: -22.9519,
          lng: -43.2105,
          image: 'images/attr/rio_1.jpg',
          desc: 'Salita col trenino attraverso la foresta di Tijuca fino ai 710 metri del belvedere su tutta la baia di Rio.',
          links: [
            { label: 'Lonely Planet (Cristo)', url: 'https://www.lonelyplanet.com/points-of-interest/cristo-redentor/1692535' },
            { label: 'Trem do Corcovado Ufficiale', url: 'https://www.tremdocorcovado.rio/' }
          ]
        },
        {
          name: 'Pan di Zucchero (Pão de Açúcar) al tramonto',
          shortName: 'Pan di Zucchero',
          style: 'Relax & panorami',
          styleTone: 'relax',
          effort: 'Impegno basso (funivia)',
          duration: '2-3 ore nel pomeriggio',
          lat: -22.9492,
          lng: -43.1546,
          image: 'images/attr/rio_2.jpg',
          desc: 'Due tratte in funivia sul Morro da Urca e sul picco principale: il miglior tramonto di Rio con le luci della città che si accendono.',
          links: [
            { label: 'Bondinho Pão de Açúcar', url: 'https://www.bondinho.com.br/en' },
            { label: 'Lonely Planet Rio', url: 'https://www.lonelyplanet.com/articles/top-things-to-do-in-rio-de-janeiro' }
          ]
        },
        {
          name: 'Spiagge di Ipanema, Arpoador e Copacabana',
          shortName: 'Ipanema & Arpoador',
          style: 'Relax',
          styleTone: 'relax',
          effort: 'Impegno basso',
          duration: 'Pomeriggio relax',
          lat: -22.9876,
          lng: -43.1920,
          image: 'images/attr/rio_3.jpg',
          desc: 'Vita da spiaggia carioca, água de coco, passeggiata sul lungomare e l\'applauso collettivo al tramonto dalla roccia di Arpoador.',
          links: [
            { label: 'Lonely Planet Rio', url: 'https://www.lonelyplanet.com/articles/top-things-to-do-in-rio-de-janeiro' },
            { label: 'Going to Rio Blog', url: 'https://goingtorio.com/blog/rio-de-janeiro-itinerary' }
          ]
        },
        {
          name: 'Santa Teresa e Scalinata Selarón',
          shortName: 'Scalinata Selarón',
          style: 'Cultura & città',
          styleTone: 'culture',
          effort: 'Impegno medio (salite e scalini)',
          duration: 'Mezza giornata',
          lat: -22.9153,
          lng: -43.1792,
          image: 'images/attr/rio_4.jpg',
          desc: 'Quartiere collinare di atelier, ville storiche, tram giallo e la celebre scalinata ricoperta di maioliche da tutto il mondo.',
          links: [
            { label: 'Nomadic Chica (Selarón)', url: 'https://www.nomadicchica.com/brazil-escadaria-selaron-in-rio-de-janeiro/' },
            { label: 'Going to Rio Blog', url: 'https://goingtorio.com/blog/rio-de-janeiro-itinerary' }
          ]
        },
        {
          name: 'Jardim Botânico (Viale delle Palme Imperiali)',
          shortName: 'Jardim Botânico',
          style: 'Relax & natura',
          styleTone: 'relax',
          effort: 'Impegno basso',
          duration: '2-3 ore',
          lat: -22.9675,
          lng: -43.2248,
          image: 'images/attr/rio_5.jpg',
          desc: 'Lo storico viale di palme imperiali giganti, orchidee e scimmiette nel verde ai piedi del Corcovado.',
          links: [
            { label: 'Lonely Planet', url: 'https://www.lonelyplanet.com/points-of-interest/jardim-botanico/394939' },
            { label: 'Sito Ufficiale Jardim Botânico', url: 'https://www.gov.br/jbrj/pt-br' }
          ]
        }
      ]
    },

    sao_paulo: {
      id: 'sao_paulo',
      name: 'San Paolo',
      shortName: 'San Paolo',
      country: 'Brasile',
      tagline: 'Incontro con gli amici, architettura modernista e grande gastronomia prima del rientro diretto',
      image: 'images/sao_paulo.jpg',
      imageAlt: 'Vista aerea del Parco Ibirapuera e della skyline di San Paolo',
      airport: 'GRU',
      airportName: 'Guarulhos (Hub diretto ZRH/MXP)',
      lat: -23.550,
      lng: -46.633,
      zoom: 7,
      labelSide: 'left',
      defaultNights: 2,
      minNights: 1,
      maxNights: 4,
      hotelPerNight: [113, 297],
      activitiesFixed: [60, 120],
      agencyMarkupLand: 0.30,
      getSummary: (n) => `${n} notti dedicate agli amici di famiglia e all'amica della sorella, con volo diretto verso Zurigo o Milano.`,
      marinaNote: 'Nota Call Marina: in call temeva servisse un volo in più, ma GRU è l\'hub diretto di SWISS (Zurigo) e LATAM (Milano), quindi come ultima o prima tappa non aggiunge voli interni.',
      tip: 'Tenerla come ultima tappa (o prima) ottimizza il biglietto intercontinentale ed evita scali inutili.',
      attractions: [
        {
          name: 'Parco Ibirapuera e Auditório di Oscar Niemeyer',
          shortName: 'Parco Ibirapuera',
          style: 'Relax & cultura',
          styleTone: 'relax',
          effort: 'Impegno basso',
          duration: 'Mezza giornata',
          lat: -23.5874,
          lng: -46.6576,
          image: 'images/attr/sp_1.jpg',
          desc: 'Il grande polmone verde di San Paolo progettato da Niemeyer e Burle Marx con musei d\'arte contemporanea e laghi.',
          links: [
            { label: 'Parco Ibirapuera Ufficiale', url: 'https://ibirapuera.org/' },
            { label: 'Lonely Planet San Paolo', url: 'https://www.lonelyplanet.com/articles/top-things-to-do-in-sao-paulo' }
          ]
        },
        {
          name: 'MASP · Museo d\'Arte di San Paolo',
          shortName: 'MASP',
          style: 'Cultura & città',
          styleTone: 'culture',
          effort: 'Impegno basso',
          duration: '2-3 ore',
          lat: -23.5614,
          lng: -46.6559,
          image: 'images/attr/sp_2.jpg',
          desc: 'L\'iconico museo sospeso sui pilastri rossi progettato da Lina Bo Bardi nel cuore di Avenida Paulista.',
          links: [
            { label: 'MASP Sito Ufficiale', url: 'https://masp.org.br/en' },
            { label: 'Lonely Planet San Paolo', url: 'https://www.lonelyplanet.com/articles/top-things-to-do-in-sao-paulo' }
          ]
        },
        {
          name: 'Vila Madalena e Beco do Batman',
          shortName: 'Beco do Batman',
          style: 'Cultura & città',
          styleTone: 'culture',
          effort: 'Impegno basso',
          duration: 'Pomeriggio o aperitivo',
          lat: -23.5567,
          lng: -46.6865,
          image: 'images/attr/sp_3.jpg',
          desc: 'Quartiere creativo pieno di gallerie, vicoli di street art famosi nel mondo, bar curati e negozi indipendenti.',
          links: [
            { label: 'Caffeinated Excursions', url: 'https://caffeinatedexcursions.com/tips-for-visiting-vila-madalena-home-of-sao-paulos-batman-alley/' },
            { label: 'Like a Local Guide', url: 'https://likealocalguide.com/sao-paulo/beco-do-batman/' }
          ]
        },
        {
          name: 'Mercado Municipal di San Paolo',
          shortName: 'Mercado Municipal',
          style: 'Gastronomia & città',
          styleTone: 'relax',
          effort: 'Impegno basso',
          duration: 'Pranzo / 2 ore',
          lat: -23.5419,
          lng: -46.6295,
          image: 'images/attr/sp_4.jpg',
          desc: 'Storico mercato coperto dalle grandi vetrate, celebre per la frutta tropicale esotica e lo street food paulista.',
          links: [
            { label: 'Mercado Municipal Ufficiale', url: 'https://www.mercadomunicipalsp.com/' },
            { label: 'Lonely Planet Weekend', url: 'https://www.lonelyplanet.com/articles/ultimate-weekend-sao-paulo' }
          ]
        },
        {
          name: 'Avenida Paulista, Jardins e cene con gli amici',
          shortName: 'Avenida Paulista',
          style: 'Relax & gastronomia',
          styleTone: 'relax',
          effort: 'Impegno basso',
          duration: 'Serate di chiusura viaggio',
          lat: -23.5665,
          lng: -46.6635,
          image: 'images/attr/sp_5.jpg',
          desc: 'Tempo con gli amici di famiglia e l\'amica della sorella tra i ristoranti di Jardins e Pinheiros prima del volo diretto per casa.',
          links: [
            { label: 'Lonely Planet Weekend', url: 'https://www.lonelyplanet.com/articles/ultimate-weekend-sao-paulo' },
            { label: 'Guida San Paolo (IT)', url: 'https://www.saopaulo-trip.com/it/' }
          ]
        }
      ]
    }
  },

  presets: {
    marina: {
      label: 'Proposta Marina (7 tappe)',
      order: ['lencois', 'pantanal', 'iguazu', 'salta', 'buenos_aires', 'rio', 'sao_paulo'],
      enabled: ['lencois', 'pantanal', 'iguazu', 'salta', 'buenos_aires', 'rio', 'sao_paulo'],
      nights: { lencois: 3, pantanal: 3, iguazu: 2, salta: 4, buenos_aires: 3, rio: 3, sao_paulo: 2 }
    },
    brazil_only: {
      label: 'Solo Brasile (5 tappe)',
      order: ['lencois', 'pantanal', 'iguazu', 'rio', 'sao_paulo', 'buenos_aires', 'salta'],
      enabled: ['lencois', 'pantanal', 'iguazu', 'rio', 'sao_paulo'],
      nights: { lencois: 4, pantanal: 3, iguazu: 2, rio: 4, sao_paulo: 2, buenos_aires: 3, salta: 4 }
    },
    br_ar_light: {
      label: 'Brasile + Arg. (senza Pantanal)',
      order: ['lencois', 'iguazu', 'salta', 'buenos_aires', 'rio', 'sao_paulo', 'pantanal'],
      enabled: ['lencois', 'iguazu', 'salta', 'buenos_aires', 'rio', 'sao_paulo'],
      nights: { lencois: 3, iguazu: 2, salta: 4, buenos_aires: 3, rio: 3, sao_paulo: 2, pantanal: 3 }
    },
    brazil_essential: {
      label: 'Brasile essenziale (4 tappe)',
      order: ['lencois', 'iguazu', 'rio', 'sao_paulo', 'pantanal', 'salta', 'buenos_aires'],
      enabled: ['lencois', 'iguazu', 'rio', 'sao_paulo'],
      nights: { lencois: 4, iguazu: 2, rio: 4, sao_paulo: 3, pantanal: 3, salta: 4, buenos_aires: 3 }
    }
  }
};

// Realistic flight pricing & routing matrix between consecutive South American stops (COUPLE x2, EUR, incl. checked bag)
window.getFlightLegInfo = function(fromId, toId) {
  const pair = [fromId, toId].sort().join('__');

  // Live-calibrated South America flight matrix (COUPLE x2, EUR, incl. 2 checked bags 23 kg)
  const routes = {
    'rio__sao_paulo':          { min: 200, max: 300, duration: '1h 05m', stopsLabel: 'ponte aereo diretto', type: 'shuttle' },
    'buenos_aires__salta':     { min: 290, max: 360, duration: '2h 15m', stopsLabel: 'diretto',             type: 'flight' },
    'buenos_aires__iguazu':    { min: 230, max: 340, duration: '1h 55m', stopsLabel: 'diretto lato AR',     type: 'flight' },
    'iguazu__salta':           { min: 285, max: 555, duration: '2h 05m', stopsLabel: 'via IGR o scalo',     type: 'flight' },
    'iguazu__rio':             { min: 260, max: 390, duration: '2h 10m', stopsLabel: 'diretto',             type: 'flight' },
    'iguazu__sao_paulo':       { min: 230, max: 340, duration: '1h 45m', stopsLabel: 'diretto',             type: 'flight' },
    'buenos_aires__rio':       { min: 600, max: 695, duration: '3h 10m', stopsLabel: '1 scalo (rari diretti)', type: 'flight' },
    'buenos_aires__sao_paulo': { min: 380, max: 520, duration: '2h 50m', stopsLabel: 'diretto',             type: 'flight' },
    'pantanal__sao_paulo':     { min: 270, max: 400, duration: '2h 15m', stopsLabel: 'diretto',             type: 'flight' },
    'pantanal__rio':           { min: 320, max: 470, duration: '3h 30m', stopsLabel: '1 scalo',             type: 'flight' },
    'lencois__sao_paulo':      { min: 320, max: 470, duration: '3h 25m', stopsLabel: 'diretto o 1 scalo',   type: 'flight' },
    'lencois__rio':            { min: 340, max: 500, duration: '3h 35m', stopsLabel: '1 scalo',             type: 'flight' },
    'lencois__pantanal':       { min: 420, max: 545, duration: '5h 10m', stopsLabel: '1 scalo (+notte CGB)', type: 'flight' },
    'iguazu__pantanal':        { min: 315, max: 415, duration: '5h 00m', stopsLabel: '1 scalo via GRU/BSB', type: 'flight' },
    'iguazu__lencois':         { min: 390, max: 560, duration: '5h 40m', stopsLabel: '1 scalo',             type: 'flight' },
    'buenos_aires__pantanal':  { min: 520, max: 710, duration: '6h 15m', stopsLabel: '1 scalo via GRU',     type: 'flight' },
    'buenos_aires__lencois':   { min: 540, max: 740, duration: '7h 00m', stopsLabel: '1 scalo via GRU',     type: 'flight' },
    'pantanal__salta':         { min: 540, max: 760, duration: '7h 30m', stopsLabel: 'multi-scalo',         type: 'flight' },
    'lencois__salta':          { min: 580, max: 800, duration: '8h 30m', stopsLabel: 'multi-scalo',         type: 'flight' },
    'rio__salta':              { min: 480, max: 670, duration: '6h 00m', stopsLabel: '1 scalo via AEP/GRU', type: 'flight' },
    'salta__sao_paulo':        { min: 450, max: 640, duration: '5h 30m', stopsLabel: '1 scalo via AEP',     type: 'flight' }
  };

  if (routes[pair]) return routes[pair];
  return { min: 300, max: 460, duration: '4h 30m', stopsLabel: '1 scalo', type: 'flight' };
};

window.getAirportCodeForLeg = function(stopId, otherStopId) {
  const stop = window.TRIP_DATA.stops[stopId];
  if (!stop) return '';
  if (stopId === 'iguazu' && (otherStopId === 'salta' || otherStopId === 'buenos_aires')) {
    return stop.airportArg || 'IGR';
  }
  return stop.airport;
};
