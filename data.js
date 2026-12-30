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
      airport: 'SLZ',
      airportName: 'São Luís',
      lat: -2.747,
      lng: -42.826,
      zoom: 7,
      labelSide: 'right',
      defaultNights: 3,
      minNights: 3,
      maxNights: 5,
      hotelPerNight: [150, 220],
      activitiesFixed: [420, 680],
      agencyMarkupLand: 0.40,
      getSummary: (n) => `1 notte a São Luís più ${n - 1} notti a Barreirinhas o Santo Amaro con escursioni in 4x4 tra dune e lagune. Jericoacoara esclusa come suggerito in call.`,
      marinaNote: 'Nota Call Marina: la cita come tappa cara per i 4x4, ma sul posto i tour condivisi costano 20-30 euro a persona e il transfer privato circa 180-220 euro a tratta.',
      tip: 'A inizio settembre le lagune grandi hanno ancora acqua e pochi turisti: meglio tenerla tra le prime tappe.'
    },

    pantanal: {
      id: 'pantanal',
      name: 'Pantanal Nord',
      shortName: 'Pantanal',
      country: 'Brasile',
      airport: 'CGB',
      airportName: 'Cuiabá',
      lat: -17.345,
      lng: -56.785,
      zoom: 7,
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
      tip: 'Per Porto Jofre servono almeno 3 notti: il tragitto sterrato da Cuiabá dura 5-6 ore a tratta.'
    },

    iguazu: {
      id: 'iguazu',
      name: 'Cascate di Iguazú',
      shortName: 'Iguazú',
      country: 'Brasile / Argentina',
      airport: 'IGU',
      airportArg: 'IGR',
      airportName: 'Foz do Iguaçu / Puerto Iguazú',
      lat: -25.695,
      lng: -54.436,
      zoom: 9,
      labelSide: 'right',
      defaultNights: 2,
      minNights: 2,
      maxNights: 3,
      hotelPerNight: [170, 260],
      activitiesFixed: [240, 420],
      agencyMarkupLand: 0.36,
      getSummary: (n) => `${n} notti per visitare con calma sia il lato brasiliano panoramico sia il lato argentino con la Garganta del Diablo e le passerelle.`,
      marinaNote: 'Nota Call Marina: tappa breve e semplicissima da gestire in autonomia senza pacchetti intermediati.',
      tip: 'Foz do Iguaçu (IGU) collega il Brasile, mentre Puerto Iguazú (IGR) ha voli diretti economici per Buenos Aires e Salta.'
    },

    salta: {
      id: 'salta',
      name: 'Salta e Nord-Ovest Argentino',
      shortName: 'Salta & NOA',
      country: 'Argentina',
      airport: 'SLA',
      airportName: 'Salta',
      lat: -24.782,
      lng: -65.423,
      zoom: 7,
      labelSide: 'left',
      defaultNights: 4,
      minNights: 3,
      maxNights: 6,
      hotelPerNight: [130, 210],
      activitiesFixed: [260, 420],
      agencyMarkupLand: 0.36,
      getSummary: (n) => `${n} notti in road trip con auto a noleggio tra Salta, Quebrada de Humahuaca (Montagne dei Sette Colori, Purmamarca) e i vigneti di Cafayate.`,
      marinaNote: 'Nota Call Marina: avete confermato che guidare qui vi piace; in autonomia è la tappa col miglior rapporto qualità/prezzo.',
      tip: 'Da Salta a Purmamarca ci sono circa 3 ore di strada asfaltata panoramica, ideale con auto compatta o SUV leggero.'
    },

    buenos_aires: {
      id: 'buenos_aires',
      name: 'Buenos Aires',
      shortName: 'Buenos Aires',
      country: 'Argentina',
      airport: 'AEP',
      airportName: 'Aeroparque / Ezeiza',
      lat: -34.603,
      lng: -58.381,
      zoom: 10,
      labelSide: 'right',
      defaultNights: 3,
      minNights: 2,
      maxNights: 4,
      hotelPerNight: [145, 225],
      activitiesFixed: [160, 300],
      agencyMarkupLand: 0.34,
      getSummary: (n) => `${n} notti tra Palermo, Recoleta e San Telmo, librerie storiche, parrillas e una serata tango, in piena libertà senza guida.`,
      marinaNote: 'Nota Call Marina: conferma che si visita in autonomia; tramite Tour Operator si paga solo un ricarico extra sugli hotel.',
      tip: 'Ha voli diretti comodi da Iguazú (IGR), Salta (SLA) e Rio (GIG), più rientri diretti verso l\'Europa.'
    },

    rio: {
      id: 'rio',
      name: 'Rio de Janeiro',
      shortName: 'Rio de Janeiro',
      country: 'Brasile',
      airport: 'GIG',
      airportName: 'Rio Galeão',
      lat: -22.906,
      lng: -43.172,
      zoom: 10,
      labelSide: 'right',
      defaultNights: 3,
      minNights: 2,
      maxNights: 5,
      hotelPerNight: [185, 280],
      activitiesFixed: [190, 320],
      agencyMarkupLand: 0.35,
      getSummary: (n) => `${n} notti tra Ipanema, Santa Teresa, Cristo Redentore e Pan di Zucchero al tramonto, organizzate in totale libertà.`,
      marinaNote: 'Nota Call Marina: tappa individuale ideale da prenotare scegliendo direttamente un boutique hotel a Ipanema o Santa Teresa.',
      tip: 'Collegata a San Paolo ogni 20 minuti con ponte aereo rapidissimo di 1 ora (circa 65 euro a persona).'
    },

    sao_paulo: {
      id: 'sao_paulo',
      name: 'San Paolo',
      shortName: 'San Paolo',
      country: 'Brasile',
      airport: 'GRU',
      airportName: 'Guarulhos (Hub diretto ZRH/MXP)',
      lat: -23.550,
      lng: -46.633,
      zoom: 10,
      labelSide: 'left',
      defaultNights: 2,
      minNights: 1,
      maxNights: 4,
      hotelPerNight: [160, 240],
      activitiesFixed: [60, 120],
      agencyMarkupLand: 0.30,
      getSummary: (n) => `${n} notti dedicate agli amici di famiglia e all'amica della sorella, con volo diretto verso Zurigo o Milano.`,
      marinaNote: 'Nota Call Marina: in call temeva servisse un volo in più, ma GRU è l\'hub diretto di SWISS (Zurigo) e LATAM (Milano), quindi come ultima o prima tappa non aggiunge voli interni.',
      tip: 'Tenerla come ultima tappa (o prima) ottimizza il biglietto intercontinentale ed evita scali inutili.'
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
