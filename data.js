// ============================================================
// Data & Cost Model · Proposta Marina (Call 2) · Settembre 2027
// Wedding date: Sabato 28 agosto 2027 · Default departure: 2 settembre 2027
// All costs stored as COUPLE (x2) in EUR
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
      imageAlt: 'Dune bianche e lagune turchesi del Parco Nazionale dei Lençóis Maranhenses al tramonto',
      airport: 'SLZ',
      airportName: 'São Luís',
      lat: -2.747,
      lng: -42.826,
      zoom: 6,
      labelSide: 'right',
      defaultNights: 3,
      minNights: 3,
      maxNights: 5,
      hotelPerNight: [150, 220],
      activitiesFixed: [420, 680],
      agencyMarkupLand: 0.40,
      getSummary: (n) => `1 notte a São Luís più ${n - 1} notti a Barreirinhas o Santo Amaro con escursioni in 4x4 tra dune e lagune. Jericoacoara esclusa come suggerito in call.`,
      marinaNote: 'Nota Call Marina: la cita come tappa cara per i 4x4, ma sul posto i tour condivisi costano 20-30 euro a persona e il transfer privato circa 180-220 euro a tratta.',
      tip: 'A inizio settembre le lagune grandi hanno ancora acqua e pochi turisti. Con TAP Air Portugal c\'è il volo Zurigo/Milano via Lisbona diretto su São Luís (1 solo scalo).',
      attractions: [
        {
          name: 'Circuito Lagoa Bonita al tramonto',
          duration: 'Mezza giornata in 4x4',
          desc: 'Salita sulla duna panoramica più celebre del parco, bagno nelle lagune d\'acqua dolce e tramonto spettacolare sulle creste di sabbia bianca.'
        },
        {
          name: 'Circuito Lagoa Azul e Lagoa da Esperança',
          duration: 'Mezza giornata in 4x4',
          desc: 'Le lagune più ampie e fotogeniche vicine a Barreirinhas, tra le ultime a prosciugarsi a fine estate.'
        },
        {
          name: 'Santo Amaro do Maranhão (opzione consigliata a settembre)',
          duration: '1 giornata o base notturna',
          desc: 'Lato più tranquillo e autentico del parco: le sue lagune sono più profonde e restano piene più a lungo anche a settembre.'
        },
        {
          name: 'Navigazione sul Rio Preguiças e villaggio di Atins',
          duration: 'Giornata intera in barca',
          desc: 'Risalita del fiume tra mangrovie e piccole dune (Vassouras, faro di Mandacaru) fino al villaggio di sabbia di Atins sull\'oceano.'
        },
        {
          name: 'Centro storico di São Luís (Patrimonio UNESCO)',
          duration: 'Mezza giornata',
          desc: 'Facciate coloniali ricoperte di azulejos portoghesi, musica reggae locale e ristoranti tipici nella notte di arrivo o partenza.'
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
      imageAlt: 'Giaguaro selvatico lungo le rive del fiume nel Pantanal Nord al tramonto',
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
          label: 'Porto Jofre giaguaro (barca condivisa)',
          perNight: [1150, 1450],
          fixedTransfer: [750, 1050]
        },
        jofre_private: {
          label: 'Porto Jofre giaguaro (barca privata)',
          perNight: [1650, 2050],
          fixedTransfer: [950, 1300]
        },
        ecolodge: {
          label: 'Eco-lodge Transpantaneira (classico)',
          perNight: [500, 720],
          fixedTransfer: [380, 560]
        }
      },
      agencyMarkupLand: 0.35,
      getSummary: (n) => `${n} notti in lodge naturalistico lungo la Transpantaneira e i fiumi di Porto Jofre, con pensione completa, transfer da Cuiabá e safari guidati.`,
      marinaNote: 'Nota Call Marina: è la voce più onerosa del preventivo, paragonata a un safari in Sudafrica. Settembre è alta stagione secca per il giaguaro.',
      tip: 'Per Porto Jofre servono almeno 3 notti: il tragitto sterrato da Cuiabá dura 5-6 ore a tratta.',
      attractions: [
        {
          name: 'Safari fluviale a Porto Jofre (Encontro das Águas)',
          duration: 'Giornate intere in barca',
          desc: 'Navigazione lungo i fiumi Cuiabá, Piquiri e Três Irmãos dove i giaguari cacciano caimani e riposano sulle rive sabbiose.'
        },
        {
          name: 'Strada panoramica Transpantaneira',
          duration: 'Trasferimento safari da Cuiabá',
          desc: '145 km di pista rialzata con oltre 120 ponti in legno attraversati da capibara, caimani, jabiru e centinaia di uccelli acquatici.'
        },
        {
          name: 'Avvistamento lontre giganti e ara giacinto',
          duration: 'Mattina e tardo pomeriggio',
          desc: 'Oltre al giaguaro, il Pantanal Nord ospita famiglie di lontre giganti di fiume e le rarissime ara blu giacinto.'
        },
        {
          name: 'Safari notturno in 4x4 nella savana allagata',
          duration: 'Uscita serale dal lodge',
          desc: 'Ricerca con faro di ocelot, formichieri giganti, tapiri e volpi dei boschi quando la temperatura scende.'
        },
        {
          name: 'Tramonto in canoa e passeggiate nei lodge',
          duration: 'Tardo pomeriggio',
          desc: 'Silenzio assoluto tra ninfee e riflessi dorati sull\'acqua prima della cena al lodge in pensione completa.'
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
      imageAlt: 'Panorama delle Cascate di Iguazú avvolte nella foresta subtropicale con arcobaleno nella nebbia',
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
      hotelPerNight: [170, 260],
      activitiesFixed: [240, 420],
      agencyMarkupLand: 0.36,
      getSummary: (n) => `${n} notti per visitare con calma sia il lato brasiliano panoramico sia il lato argentino con la Garganta del Diablo e le passerelle.`,
      marinaNote: 'Nota Call Marina: tappa breve e semplicissima da gestire in autonomia senza pacchetti intermediati.',
      tip: 'Foz do Iguaçu (IGU) collega il Brasile, mentre Puerto Iguazú (IGR) ha voli diretti economici per Buenos Aires e Salta.',
      attractions: [
        {
          name: 'Garganta del Diablo (lato argentino)',
          duration: 'Mezza giornata',
          desc: 'Trenino ecologico e passerella sospesa fin sopra il baratro alto 80 metri: il punto più impressionante dell\'intero parco.'
        },
        {
          name: 'Circuito Superior e Circuito Inferior (lato argentino)',
          duration: '3-4 ore a piedi',
          desc: 'Sentieri tra tucani, coati e farfalle per camminare letteralmente in mezzo e sotto decine di cascate.'
        },
        {
          name: 'Sentiero panoramico del lato brasiliano',
          duration: 'Mezza giornata',
          desc: 'Vista frontale grandangolare su tutti i 275 salti fino alla passerella sospesa a pochi metri dagli spruzzi.'
        },
        {
          name: 'Navigazione Gran Aventura sotto le cascate',
          duration: '2 ore (opzionale)',
          desc: 'Gommone potente che risale il canyon del fiume Iguazú fino a sfiorare i getti d\'acqua (si esce fradici ma entusiasti).'
        },
        {
          name: 'Parque das Aves (lato brasiliano)',
          duration: '1,5 ore',
          desc: 'Riserva di recupero fauna a due passi dall\'ingresso del parco, con grandi voliere walk-in tra ara e tucani.'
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
      imageAlt: 'Cerro de los Siete Colores a Purmamarca con cactus cardón e strada panoramica nel Nord-Ovest Argentino',
      airport: 'SLA',
      airportName: 'Salta',
      lat: -24.782,
      lng: -65.423,
      zoom: 6,
      labelSide: 'left',
      defaultNights: 4,
      minNights: 3,
      maxNights: 6,
      hotelPerNight: [130, 210],
      activitiesFixed: [260, 420],
      agencyMarkupLand: 0.36,
      getSummary: (n) => `${n} notti in road trip con auto a noleggio tra Salta, Quebrada de Humahuaca (Montagne dei Sette Colori, Purmamarca) e i vigneti di Cafayate.`,
      marinaNote: 'Nota Call Marina: avete confermato che guidare qui vi piace; in autonomia è la tappa col miglior rapporto qualità/prezzo.',
      tip: 'Da Salta a Purmamarca ci sono circa 3 ore di strada asfaltata panoramica, ideale con auto compatta o SUV leggero.',
      attractions: [
        {
          name: 'Purmamarca e Cerro de los Siete Colores',
          duration: '1 notte consigliata',
          desc: 'Villaggio in adobe ai piedi della celebre montagna striata di ocra, terracotta e verde, bellissima soprattutto alla luce del mattino.'
        },
        {
          name: 'Salinas Grandes via Cuesta de Lipán',
          duration: 'Mezza giornata in auto',
          desc: 'Salita panoramica a tornanti fino a 4.170 metri per poi scendere su una distesa accecante di sale bianco.'
        },
        {
          name: 'Quebrada de Humahuaca e Hornocal (14 Colori)',
          duration: 'Giornata intera',
          desc: 'Valle andina Patrimonio UNESCO tra Tilcara, mercatini artigianali e lo spettacolare belvedere della Serranía de Hornocal.'
        },
        {
          name: 'Quebrada de las Conchas e vigneti di Cafayate',
          duration: '1-2 giorni a sud di Salta',
          desc: 'Canyon di roccia rossa (Garganta del Diablo e Anfiteatro) fino alle bodegas d\'alta quota famose per il Torrontés e il Malbec.'
        },
        {
          name: 'Centro coloniale di Salta e serata di peña',
          duration: '1 serata',
          desc: 'Plaza 9 de Julio, empanadas salteñas e musica folkloristica dal vivo in una peña storica.'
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
      imageAlt: 'Viale alberato di Buenos Aires con balconi Belle Époque, jacaranda e caffè all\'aperto',
      airport: 'AEP',
      airportName: 'Aeroparque / Ezeiza',
      lat: -34.603,
      lng: -58.381,
      zoom: 7,
      labelSide: 'right',
      defaultNights: 3,
      minNights: 2,
      maxNights: 4,
      hotelPerNight: [145, 225],
      activitiesFixed: [160, 300],
      agencyMarkupLand: 0.34,
      getSummary: (n) => `${n} notti tra Palermo, Recoleta e San Telmo, librerie storiche, parrillas e una serata tango, in piena libertà senza guida.`,
      marinaNote: 'Nota Call Marina: conferma che si visita in autonomia; tramite Tour Operator si paga solo un ricarico extra sugli hotel.',
      tip: 'Ha voli diretti comodi da Iguazú (IGR), Salta (SLA) e Rio (GIG), più rientri diretti verso l\'Europa.',
      attractions: [
        {
          name: 'Palermo Soho e Palermo Hollywood',
          duration: 'Mezza giornata + serate',
          desc: 'Quartieri alberati pieni di boutique hotel, design locale, gelaterie artigianali e alcune delle migliori parrillas della città.'
        },
        {
          name: 'Recoleta e libreria El Ateneo Grand Splendid',
          duration: 'Mezza giornata',
          desc: 'Architettura parigina, il cimitero monumentale di Recoleta e uno storico teatro trasformato nella libreria più bella del mondo.'
        },
        {
          name: 'San Telmo e mercato coperto',
          duration: 'Mezza giornata',
          desc: 'Strade acciottolate, antiquari, Plaza Dorrego e il vivace Mercado de San Telmo per empanadas e caffè.'
        },
        {
          name: 'Caminito e quartiere di La Boca',
          duration: '2 ore al mattino',
          desc: 'Le famose case in lamiera colorata del vecchio porto degli immigrati italiani e lo stadio La Bombonera.'
        },
        {
          name: 'Milonga locale o spettacolo di tango',
          duration: '1 serata',
          desc: 'Dalla milonga autentica di quartiere a uno spettacolo storico con cena a San Telmo o Puerto Madero.'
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
      imageAlt: 'Panorama di Rio de Janeiro al tramonto con Pan di Zucchero e Baia di Guanabara',
      airport: 'GIG',
      airportName: 'Rio Galeão',
      lat: -22.906,
      lng: -43.172,
      zoom: 7,
      labelSide: 'right',
      defaultNights: 3,
      minNights: 2,
      maxNights: 5,
      hotelPerNight: [185, 280],
      activitiesFixed: [190, 320],
      agencyMarkupLand: 0.35,
      getSummary: (n) => `${n} notti tra Ipanema, Santa Teresa, Cristo Redentore e Pan di Zucchero al tramonto, organizzate in totale libertà.`,
      marinaNote: 'Nota Call Marina: tappa individuale ideale da prenotare scegliendo direttamente un boutique hotel a Ipanema o Santa Teresa.',
      tip: 'Collegata a San Paolo ogni 20 minuti con ponte aereo rapidissimo di 1 ora (circa 65 euro a persona).',
      attractions: [
        {
          name: 'Cristo Redentore sul Monte Corcovado',
          duration: '2-3 ore al mattino presto',
          desc: 'Salita col trenino attraverso la foresta di Tijuca fino ai 710 metri del belvedere su tutta la baia di Rio.'
        },
        {
          name: 'Pan di Zucchero (Pão de Açúcar) al tramonto',
          duration: '2-3 ore nel tardo pomeriggio',
          desc: 'Due tratte in funivia sul Morro da Urca e sul picco principale: il miglior tramonto di Rio con le luci della città che si accendono.'
        },
        {
          name: 'Spiaggia di Ipanema e scogliera di Arpoador',
          duration: 'Pomeriggio relax',
          desc: 'Vita da spiaggia carioca, água de coco, passeggiata sul lungomare e l\'applauso collettivo al tramonto da Arpoador.'
        },
        {
          name: 'Santa Teresa e Scalinata Selarón',
          duration: 'Mezza giornata',
          desc: 'Quartiere collinare di atelier, ville storiche, tram giallo storico e la celebre scalinata in maioliche colorate.'
        },
        {
          name: 'Jardim Botânico e Lagoa Rodrigo de Freitas',
          duration: '2-3 ore',
          desc: 'Viali di palme imperiali giganti, orchidee e scimmiette nel verde ai piedi del Corcovado.'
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
      imageAlt: 'Parco Ibirapuera di San Paolo con laghetto, architettura di Niemeyer e skyline al tramonto',
      airport: 'GRU',
      airportName: 'Guarulhos (Hub diretto ZRH/MXP)',
      lat: -23.550,
      lng: -46.633,
      zoom: 7,
      labelSide: 'left',
      defaultNights: 2,
      minNights: 1,
      maxNights: 4,
      hotelPerNight: [160, 240],
      activitiesFixed: [60, 120],
      agencyMarkupLand: 0.30,
      getSummary: (n) => `${n} notti dedicate agli amici di famiglia e all'amica della sorella, con volo diretto verso Zurigo o Milano.`,
      marinaNote: 'Nota Call Marina: in call temeva servisse un volo in più, ma GRU è l\'hub diretto di SWISS (Zurigo) e LATAM (Milano), quindi come ultima o prima tappa non aggiunge voli interni.',
      tip: 'Tenerla come ultima tappa (o prima) ottimizza il biglietto intercontinentale ed evita scali inutili.',
      attractions: [
        {
          name: 'Tempo libero con gli amici di famiglia e l\'amica della sorella',
          duration: 'Il cuore della tappa',
          desc: 'Cene, chiacchiere e una San Paolo vissuta davvero da locali grazie a chi ci abita.'
        },
        {
          name: 'Parco Ibirapuera e padiglioni di Oscar Niemeyer',
          duration: 'Mezza giornata',
          desc: 'Il grande polmone verde progettato da Niemeyer e Burle Marx con musei d\'arte contemporanea e laghi.'
        },
        {
          name: 'Avenida Paulista e MASP',
          duration: '2-3 ore',
          desc: 'Il cuore pulsante della città e l\'iconico museo sospeso di Lina Bo Bardi con vista sulla skyline.'
        },
        {
          name: 'Vila Madalena e Beco do Batman',
          duration: 'Pomeriggio o aperitivo',
          desc: 'Quartiere creativo pieno di gallerie, street art famosa nel mondo, bar curati e negozi indipendenti.'
        },
        {
          name: 'Scena gastronomica di Jardins e Pinheiros',
          duration: 'Cena speciale di fine viaggio',
          desc: 'San Paolo è la capitale culinaria del Sud America: cucina brasiliana contemporanea, giapponese nikkei e grandi pasticcerie.'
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

  const routes = {
    'rio__sao_paulo':          { min: 130, max: 210, duration: '1h 05m', stopsLabel: 'ponte aereo diretto', type: 'shuttle' },
    'buenos_aires__salta':     { min: 190, max: 310, duration: '2h 15m', stopsLabel: 'diretto',             type: 'flight' },
    'buenos_aires__iguazu':    { min: 170, max: 280, duration: '1h 55m', stopsLabel: 'diretto lato AR',     type: 'flight' },
    'iguazu__salta':           { min: 210, max: 340, duration: '2h 05m', stopsLabel: 'diretto lato AR',     type: 'flight' },
    'iguazu__rio':             { min: 200, max: 320, duration: '2h 10m', stopsLabel: 'diretto',             type: 'flight' },
    'iguazu__sao_paulo':       { min: 170, max: 270, duration: '1h 45m', stopsLabel: 'diretto',             type: 'flight' },
    'buenos_aires__rio':       { min: 320, max: 480, duration: '3h 10m', stopsLabel: 'diretto',             type: 'flight' },
    'buenos_aires__sao_paulo': { min: 290, max: 440, duration: '2h 50m', stopsLabel: 'diretto',             type: 'flight' },
    'pantanal__sao_paulo':     { min: 210, max: 330, duration: '2h 15m', stopsLabel: 'diretto',             type: 'flight' },
    'pantanal__rio':           { min: 260, max: 400, duration: '3h 30m', stopsLabel: '1 scalo',             type: 'flight' },
    'lencois__sao_paulo':      { min: 260, max: 410, duration: '3h 25m', stopsLabel: 'diretto o 1 scalo',   type: 'flight' },
    'lencois__rio':            { min: 280, max: 430, duration: '3h 35m', stopsLabel: '1 scalo',             type: 'flight' },
    'lencois__pantanal':       { min: 320, max: 490, duration: '5h 10m', stopsLabel: '1 scalo',             type: 'flight' },
    'iguazu__pantanal':        { min: 330, max: 510, duration: '5h 00m', stopsLabel: '1 scalo',             type: 'flight' },
    'iguazu__lencois':         { min: 340, max: 520, duration: '5h 40m', stopsLabel: '1 scalo',             type: 'flight' },
    'buenos_aires__pantanal':  { min: 440, max: 640, duration: '6h 15m', stopsLabel: '1 scalo via GRU',     type: 'flight' },
    'buenos_aires__lencois':   { min: 460, max: 680, duration: '7h 00m', stopsLabel: '1 scalo via GRU',     type: 'flight' },
    'pantanal__salta':         { min: 480, max: 700, duration: '7h 30m', stopsLabel: 'multi-scalo',         type: 'flight' },
    'lencois__salta':          { min: 520, max: 740, duration: '8h 30m', stopsLabel: 'multi-scalo',         type: 'flight' },
    'rio__salta':              { min: 420, max: 620, duration: '6h 00m', stopsLabel: '1 scalo via AEP/GRU', type: 'flight' },
    'salta__sao_paulo':        { min: 390, max: 580, duration: '5h 30m', stopsLabel: '1 scalo via AEP',     type: 'flight' }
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
