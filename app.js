// ============================================================
// Interactive Sequential Map (60fps Playback), Zoomed Attraction
// Explorer (Real Wikimedia Photos), and Live Budget Simulator
// Elena & Gigi · Brasile & Argentina (Settembre 2027)
// ============================================================

(function () {
  'use strict';

  const DATA = window.TRIP_DATA;
  const MONTHS_IT = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

  // Application State
  const state = {
    order: [...DATA.defaultOrder],
    enabled: new Set(DATA.defaultOrder),
    nights: Object.fromEntries(
      Object.values(DATA.stops).map((s) => [s.id, s.defaultNights])
    ),
    perDivisor: 2, // 2 = Couple (x2), 1 = Per person (x1)
    pantanalTier: 'jofre_shared',
    spMode: 'friends',
    flightClass: 'economy',
    includeExtras: true,
    focusedId: null,
    explorerId: null,
    highlightedAttrIdx: -1,
    isPlaying: false,
    playIndex: -1,
    activePreset: 'marina',
    prevMarketMid: null
  };

  // Map & 60fps Animation Handles
  let map = null;
  let svgOverlay = null;
  let svgBaseGroup = null;
  let svgActiveTrail = null;
  let markersMap = new Map();
  let legLabelsLayer = null;
  let attractionMarkers = [];
  let planeMarker = null;
  let planeSvgEl = null;

  let playTimer = null;
  let endFitTimer = null;
  let planeCleanupTimer = null;
  let planeAnimFrame = null;
  let progressAnimFrame = null;
  let dragSrcId = null;
  let lastTrip = null;

  // DOM References
  const el = {
    mapStage: document.getElementById('map-stage'),
    studioPanel: document.getElementById('studio-panel'),
    studioMainView: document.getElementById('studio-main-view'),
    explorerView: document.getElementById('explorer-view'),
    explorerMapBanner: document.getElementById('explorer-map-banner'),
    explorerMapLabel: document.getElementById('explorer-map-label'),
    bannerBackBtn: document.getElementById('banner-back-btn'),

    hdrNights: document.getElementById('hdr-nights'),
    hdrFlights: document.getElementById('hdr-flights'),
    hdrMarketLabel: document.getElementById('hdr-market-label'),
    hdrMarketPrice: document.getElementById('hdr-market-price'),
    hdrAgencyLabel: document.getElementById('hdr-agency-label'),
    hdrAgencyPrice: document.getElementById('hdr-agency-price'),
    btnShare: document.getElementById('btn-share'),
    shareBtnLabel: document.getElementById('share-btn-label'),

    storyCard: document.getElementById('story-card'),
    storyPhotoWrap: document.getElementById('story-photo-wrap'),
    storyImg: document.getElementById('story-img'),
    storyStepIndex: document.getElementById('story-step-index'),
    storyTitle: document.getElementById('story-title'),
    storyDates: document.getElementById('story-dates'),
    storyLeg: document.getElementById('story-leg'),
    storyDesc: document.getElementById('story-desc'),
    storyCostVal: document.getElementById('story-cost-val'),
    storyExpandBtn: document.getElementById('story-expand-btn'),
    storyExpandLabel: document.getElementById('story-expand-label'),
    storyClose: document.getElementById('story-close'),
    storyProgressTrack: document.getElementById('story-progress-track'),
    storyProgressFill: document.getElementById('story-progress-fill'),

    explorerBackBtn: document.getElementById('explorer-back-btn'),
    explorerPrev: document.getElementById('explorer-prev'),
    explorerNext: document.getElementById('explorer-next'),
    explorerPos: document.getElementById('explorer-pos'),
    explorerHeroImg: document.getElementById('explorer-hero-img'),
    explorerMetaTop: document.getElementById('explorer-meta-top'),
    explorerTitle: document.getElementById('explorer-title'),
    explorerTagline: document.getElementById('explorer-tagline'),
    explorerDates: document.getElementById('explorer-dates'),
    explorerCost: document.getElementById('explorer-cost'),
    explorerAirport: document.getElementById('explorer-airport'),
    explorerLeg: document.getElementById('explorer-leg'),
    explorerAttractions: document.getElementById('explorer-attractions'),
    explorerMarina: document.getElementById('explorer-marina'),
    explorerTip: document.getElementById('explorer-tip'),

    btnPrev: document.getElementById('btn-prev'),
    btnPlay: document.getElementById('btn-play'),
    btnNext: document.getElementById('btn-next'),
    btnFit: document.getElementById('btn-fit'),
    iconPlay: document.getElementById('icon-play'),
    iconPause: document.getElementById('icon-pause'),
    playLabel: document.getElementById('play-label'),
    pbProgressText: document.getElementById('pb-progress-text'),

    priceMarketMid: document.getElementById('price-market-mid'),
    priceMarketRange: document.getElementById('price-market-range'),
    priceAgencyMid: document.getElementById('price-agency-mid'),
    priceAgencyRange: document.getElementById('price-agency-range'),
    priceDelta: document.getElementById('price-delta'),
    savingsText: document.getElementById('savings-text'),
    btnOpenSources: document.getElementById('btn-open-sources'),
    btnBreakdownSources: document.getElementById('btn-breakdown-sources'),
    sourcesDetails: document.getElementById('sources-details'),

    optPantanal: document.getElementById('opt-pantanal'),
    optSp: document.getElementById('opt-sp'),
    optFlight: document.getElementById('opt-flight'),
    optExtras: document.getElementById('opt-extras'),

    presetTabs: document.getElementById('preset-tabs'),
    btnReset: document.getElementById('btn-reset'),
    stopsList: document.getElementById('stops-list'),
    alertsList: document.getElementById('alerts-list'),
    breakdownTbody: document.getElementById('breakdown-tbody'),

    dockMarketLabel: document.getElementById('dock-market-label'),
    dockMarketVal: document.getElementById('dock-market-val'),
    dockAgencyVal: document.getElementById('dock-agency-val'),
    dockPlayBtn: document.getElementById('dock-play-btn')
  };

  // ============================================================
  // Formatting & Math Helpers
  // ============================================================
  function round10(amount) {
    return Math.round(amount / 10) * 10;
  }

  function fmtEur(amount) {
    const val = round10(amount);
    const sign = val < 0 ? '−' : '';
    const absStr = Math.abs(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return `${sign}€${absStr}`;
  }

  function displayScale() {
    return state.perDivisor === 1 ? 0.5 : 1;
  }

  function formatDateIT(date) {
    return `${date.getDate()} ${MONTHS_IT[date.getMonth()]}`;
  }

  function addDays(baseDate, days) {
    const d = new Date(baseDate.getTime());
    d.setDate(d.getDate() + days);
    return d;
  }

  function getActiveIds() {
    return state.order.filter((id) => state.enabled.has(id));
  }

  function setStoryVisible(visible) {
    const actuallyShow = visible && !state.explorerId;
    el.storyCard.hidden = !actuallyShow;
    el.mapStage.classList.toggle('has-story', actuallyShow);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // ============================================================
  // Pricing & Calendar Engine
  // ============================================================
  function getStopLandCost(id) {
    const stop = DATA.stops[id];
    const nights = state.nights[id];

    if (id === 'pantanal') {
      const tier = stop.tiers[state.pantanalTier] || stop.tiers.jofre_shared;
      const min = tier.perNight[0] * nights + tier.fixedTransfer[0];
      const max = tier.perNight[1] * nights + tier.fixedTransfer[1];
      return { min, max, mid: (min + max) / 2, markup: stop.agencyMarkupLand };
    }

    if (id === 'sao_paulo') {
      const hotelMin = state.spMode === 'friends' ? 0 : stop.hotelPerNight[0] * nights;
      const hotelMax = state.spMode === 'friends' ? 0 : stop.hotelPerNight[1] * nights;
      const min = hotelMin + stop.activitiesFixed[0];
      const max = hotelMax + stop.activitiesFixed[1];
      return { min, max, mid: (min + max) / 2, markup: stop.agencyMarkupLand };
    }

    const min = stop.hotelPerNight[0] * nights + stop.activitiesFixed[0];
    const max = stop.hotelPerNight[1] * nights + stop.activitiesFixed[1];
    return { min, max, mid: (min + max) / 2, markup: stop.agencyMarkupLand };
  }

  function computeTrip() {
    const activeIds = getActiveIds();
    const departure = new Date(DATA.departureDateISO + 'T12:00:00');
    let cursor = addDays(departure, 1);

    const schedule = new Map();
    let totalNights = 0;

    activeIds.forEach((id, idx) => {
      const n = state.nights[id];
      const start = new Date(cursor.getTime());
      const end = addDays(start, n);
      schedule.set(id, { index: idx, start, end, nights: n });
      cursor = end;
      totalNights += n;
    });

    const majorHubs = new Set(['sao_paulo', 'rio', 'buenos_aires']);
    // Live-calibrated Europe <-> South America Economy (TAP / SWISS+LATAM) & Premium Economy (+€1.786-€1.864 x2)
    let intlMin = state.flightClass === 'premium' ? 4040 : 2250;
    let intlMax = state.flightClass === 'premium' ? 4470 : 2610;
    let intlNote = 'Zurigo/Milano A/R multi-city';

    if (activeIds.length === 0) {
      intlMin = 0;
      intlMax = 0;
      intlNote = 'Nessuna tappa attiva';
    } else {
      const first = activeIds[0];
      const last = activeIds[activeIds.length - 1];
      if (!majorHubs.has(first) && first !== 'lencois') {
        intlMin += 150;
        intlMax += 240;
      }
      if (!majorHubs.has(last)) {
        intlMin += 150;
        intlMax += 240;
      }
      if (first === 'sao_paulo' || last === 'sao_paulo') {
        intlNote = `Hub diretto San Paolo (GRU) · ${DATA.stops[first].airport} / ${DATA.stops[last].airport}`;
      } else {
        intlNote = `Multi-city Europa · ${DATA.stops[first].airport} / ${DATA.stops[last].airport}`;
      }
    }

    const legs = [];
    let internalFlightsMin = 0;
    let internalFlightsMax = 0;

    for (let i = 0; i < activeIds.length - 1; i++) {
      const fromId = activeIds[i];
      const toId = activeIds[i + 1];
      const info = window.getFlightLegInfo(fromId, toId);
      legs.push({
        fromId,
        toId,
        fromCode: window.getAirportCodeForLeg(fromId, toId),
        toCode: window.getAirportCodeForLeg(toId, fromId),
        ...info,
        mid: (info.min + info.max) / 2
      });
      internalFlightsMin += info.min;
      internalFlightsMax += info.max;
    }

    let landMin = 0;
    let landMax = 0;
    let agencyLandMin = 0;
    let agencyLandMax = 0;

    const stopCosts = new Map();
    Object.keys(DATA.stops).forEach((id) => {
      const c = getStopLandCost(id);
      stopCosts.set(id, c);
      if (state.enabled.has(id)) {
        landMin += c.min;
        landMax += c.max;
        agencyLandMin += c.min * (1 + c.markup);
        agencyLandMax += c.max * (1 + c.markup);
      }
    });

    // Technical overnight at Cuiabá if arriving to Pantanal from Lençóis (lodge transfer departs 13:20)
    const needsCuiabaTechNight = legs.some((l) => l.fromId === 'lencois' && l.toId === 'pantanal');
    const cuiabaTechMin = needsCuiabaTechNight ? 76 : 0;
    const cuiabaTechMax = needsCuiabaTechNight ? 112 : 0;

    // Insurance (medico top + annullamento on €10-13k trip: €394-€649) + city meals/taxi/IOF Brasile 3.5%
    let nonFullBoardNights = 0;
    activeIds.forEach((id) => {
      if (id !== 'pantanal') nonFullBoardNights += state.nights[id];
    });
    const mealsMin = state.includeExtras && activeIds.length > 0 ? nonFullBoardNights * 55 + 200 : 0;
    const mealsMax = state.includeExtras && activeIds.length > 0 ? nonFullBoardNights * 80 + 400 : 0;
    const insuranceMin = activeIds.length > 0 ? (state.includeExtras ? 394 : 120) : 0;
    const insuranceMax = activeIds.length > 0 ? (state.includeExtras ? 649 : 160) : 0;

    const bookableMin = intlMin + internalFlightsMin + landMin + cuiabaTechMin + insuranceMin;
    const bookableMax = intlMax + internalFlightsMax + landMax + cuiabaTechMax + insuranceMax;

    const marketMin = bookableMin + mealsMin;
    const marketMax = bookableMax + mealsMax;
    const marketMid = (marketMin + marketMax) / 2;

    // Agency / Italian Tour Operator multiplier (1.35x - 1.60x on bookable net cost, verified live vs Evaneos/GoWorld/CartOrange)
    const agencyMin = bookableMin * 1.35 + mealsMin;
    const agencyMax = bookableMax * 1.56 + mealsMax;
    const agencyMid = (agencyMin + agencyMax) / 2;

    return {
      activeIds,
      schedule,
      legs,
      needsCuiabaTechNight,
      cuiabaTech: { min: cuiabaTechMin, max: cuiabaTechMax },
      totalNights: totalNights + (needsCuiabaTechNight ? 1 : 0),
      departure,
      returnDate: activeIds.length > 0 ? addDays(cursor, 1 + (needsCuiabaTechNight ? 1 : 0)) : departure,
      intl: { min: intlMin, max: intlMax, mid: (intlMin + intlMax) / 2, note: intlNote },
      internalFlights: { min: internalFlightsMin, max: internalFlightsMax, mid: (internalFlightsMin + internalFlightsMax) / 2 },
      stopCosts,
      insurance: { min: insuranceMin, max: insuranceMax },
      meals: { min: mealsMin, max: mealsMax },
      extras: { min: mealsMin + insuranceMin, max: mealsMax + insuranceMax, mid: (mealsMin + insuranceMin + mealsMax + insuranceMax) / 2 },
      market: { min: marketMin, max: marketMax, mid: marketMid },
      agency: { min: agencyMin, max: agencyMax, mid: agencyMid }
    };
  }

  // ============================================================
  // URL State Sharing
  // ============================================================
  function loadStateFromURL() {
    const params = new URLSearchParams(window.location.search);
    let customized = false;

    const o = params.get('o');
    if (o) {
      const uniqueIds = [...new Set(o.split(',').filter((id) => DATA.stops[id]))];
      const missing = DATA.defaultOrder.filter((id) => !uniqueIds.includes(id));
      if (uniqueIds.length > 0) {
        state.order = [...uniqueIds, ...missing];
        customized = true;
      }
    }
    const off = params.get('off');
    if (off !== null) {
      const offSet = new Set(off.split(',').filter(Boolean));
      state.enabled = new Set(state.order.filter((id) => !offSet.has(id)));
      customized = true;
    }
    const n = params.get('n');
    if (n) {
      n.split(',').forEach((pair) => {
        const [id, val] = pair.split(':');
        const num = parseInt(val, 10);
        if (DATA.stops[id] && !Number.isNaN(num)) {
          state.nights[id] = Math.max(DATA.stops[id].minNights, Math.min(DATA.stops[id].maxNights, num));
          customized = true;
        }
      });
    }
    if (params.get('p') && DATA.stops.pantanal.tiers[params.get('p')]) {
      state.pantanalTier = params.get('p');
    }
    if (params.get('sp') === 'hotel' || params.get('sp') === 'friends') {
      state.spMode = params.get('sp');
    }
    if (params.get('f') === 'premium' || params.get('f') === 'economy') {
      state.flightClass = params.get('f');
    }
    if (params.get('ex') === '0') {
      state.includeExtras = false;
    }
    if (params.get('per') === '1') {
      state.perDivisor = 1;
    }
    if (customized) {
      state.activePreset = null;
    }
  }

  function buildShareURL() {
    const url = new URL(window.location.href);
    url.search = '';
    const params = new URLSearchParams();
    params.set('o', state.order.join(','));
    const off = state.order.filter((id) => !state.enabled.has(id));
    if (off.length > 0) params.set('off', off.join(','));
    params.set('n', state.order.map((id) => `${id}:${state.nights[id]}`).join(','));
    params.set('p', state.pantanalTier);
    params.set('sp', state.spMode);
    params.set('f', state.flightClass);
    if (!state.includeExtras) params.set('ex', '0');
    if (state.perDivisor === 1) params.set('per', '1');
    url.search = params.toString();
    return url.toString();
  }

  // ============================================================
  // Leaflet Map + Curved SVG Route Overlay + Attraction Pins
  // ============================================================
  function initMap() {
    map = L.map('map', {
      center: [-18.5, -53.5],
      zoom: 4,
      minZoom: 3,
      maxZoom: 15,
      zoomControl: false,
      attributionControl: true
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 18
    }).addTo(map);

    svgOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgOverlay.setAttribute('class', 'leaflet-zoom-hide route-svg');
    svgOverlay.style.position = 'absolute';
    svgOverlay.style.pointerEvents = 'none';
    svgOverlay.style.overflow = 'visible';

    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
      <marker id="arrow-flight" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 8 5 L 0 9 z" fill="#9C5343" />
      </marker>
      <marker id="arrow-shuttle" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 8 5 L 0 9 z" fill="#42593F" />
      </marker>
      <marker id="arrow-active" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 1 L 8 5 L 0 9 z" fill="#3D2422" />
      </marker>
    `;
    svgOverlay.appendChild(defs);

    svgBaseGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    svgOverlay.appendChild(svgBaseGroup);

    svgActiveTrail = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svgActiveTrail.setAttribute('fill', 'none');
    svgActiveTrail.setAttribute('stroke', '#3D2422');
    svgActiveTrail.setAttribute('stroke-width', '3.8');
    svgActiveTrail.setAttribute('stroke-linecap', 'round');
    svgActiveTrail.style.display = 'none';
    svgOverlay.appendChild(svgActiveTrail);

    map.getPanes().overlayPane.appendChild(svgOverlay);

    legLabelsLayer = L.layerGroup().addTo(map);

    map.on('viewreset zoomend moveend resize', () => {
      drawRouteArcs(lastTrip);
    });
  }

  function computeQuadraticControl(p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);
    const offset = Math.min(82, Math.max(18, dist * 0.22));
    const nx = -dy / (dist || 1);
    const ny = dx / (dist || 1);
    return {
      x: (p1.x + p2.x) / 2 + nx * offset,
      y: (p1.y + p2.y) / 2 + ny * offset
    };
  }

  function evalQuadratic(p1, ctrl, p2, t) {
    const u = 1 - t;
    return {
      x: u * u * p1.x + 2 * u * t * ctrl.x + t * t * p2.x,
      y: u * u * p1.y + 2 * u * t * ctrl.y + t * t * p2.y
    };
  }

  function evalQuadraticAngle(p1, ctrl, p2, t) {
    const dx = 2 * (1 - t) * (ctrl.x - p1.x) + 2 * t * (p2.x - ctrl.x);
    const dy = 2 * (1 - t) * (ctrl.y - p1.y) + 2 * t * (p2.y - ctrl.y);
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  }

  function getArcGeometry(fromId, toId) {
    const from = DATA.stops[fromId];
    const to = DATA.stops[toId];
    const p1 = map.latLngToLayerPoint([from.lat, from.lng]);
    const p2 = map.latLngToLayerPoint([to.lat, to.lng]);
    const pixelDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const ctrl = computeQuadraticControl(p1, p2);
    const tStart = Math.min(0.28, 18 / Math.max(pixelDist, 1));
    const tEnd = Math.max(0.72, 1 - 21 / Math.max(pixelDist, 1));
    const startPt = evalQuadratic(p1, ctrl, p2, tStart);
    const endPt = evalQuadratic(p1, ctrl, p2, tEnd);
    return { p1, p2, ctrl, pixelDist, startPt, endPt };
  }

  function drawRouteArcs(trip) {
    if (!map || !trip) return;
    svgBaseGroup.innerHTML = '';
    legLabelsLayer.clearLayers();

    // Hide inter-city flight arcs while zoomed into a single destination's local attractions
    if (state.explorerId || trip.legs.length === 0) return;

    const pad = 320;
    const topLeft = map.containerPointToLayerPoint([-pad, -pad]);
    const size = map.getSize();
    L.DomUtil.setPosition(svgOverlay, topLeft);
    svgOverlay.setAttribute('width', size.x + pad * 2);
    svgOverlay.setAttribute('height', size.y + pad * 2);
    const tx = `translate(${-topLeft.x}, ${-topLeft.y})`;
    svgBaseGroup.setAttribute('transform', tx);
    svgActiveTrail.setAttribute('transform', tx);

    const activeIds = trip.activeIds;
    const focusedIdx = state.focusedId ? activeIds.indexOf(state.focusedId) : -1;

    trip.legs.forEach((leg, idx) => {
      const { p1, p2, ctrl, pixelDist, startPt, endPt } = getArcGeometry(leg.fromId, leg.toId);
      const isActiveLeg = state.focusedId === leg.toId;
      const isCompletedLeg = state.isPlaying && focusedIdx > idx + 1;
      const isFutureLeg = state.isPlaying && focusedIdx >= 0 && idx >= focusedIdx;
      const isShuttle = leg.type === 'shuttle';

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${startPt.x} ${startPt.y} Q ${ctrl.x} ${ctrl.y} ${endPt.x} ${endPt.y}`);
      path.setAttribute('fill', 'none');

      if (isActiveLeg && !planeAnimFrame) {
        path.setAttribute('stroke', '#3D2422');
        path.setAttribute('stroke-width', '3.4');
        path.setAttribute('stroke-opacity', '0.96');
        path.setAttribute('marker-end', 'url(#arrow-active)');
      } else if (isFutureLeg) {
        path.setAttribute('stroke', '#9C5343');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('stroke-opacity', '0.32');
        path.setAttribute('stroke-dasharray', '5 6');
      } else {
        path.setAttribute('stroke', isCompletedLeg ? '#3D2422' : isShuttle ? '#42593F' : '#9C5343');
        path.setAttribute('stroke-width', isCompletedLeg ? '2.8' : '2.4');
        path.setAttribute('stroke-opacity', isCompletedLeg ? '0.88' : '0.82');
        if (isShuttle && !isCompletedLeg) path.setAttribute('stroke-dasharray', '6 5');
        path.setAttribute('marker-end', isCompletedLeg ? 'url(#arrow-active)' : isShuttle ? 'url(#arrow-shuttle)' : 'url(#arrow-flight)');
      }

      svgBaseGroup.appendChild(path);

      if (pixelDist >= 105 || isActiveLeg) {
        const midPt = evalQuadratic(p1, ctrl, p2, 0.5);
        const midLatLng = map.layerPointToLatLng(L.point(midPt.x, midPt.y));
        const legIcon = L.divIcon({
          className: '',
          html: `<div class="leg-pill ${isActiveLeg ? 'is-active-leg' : ''}">${idx + 1}→${idx + 2} · ${leg.duration}</div>`,
          iconSize: [0, 0]
        });
        L.marker(midLatLng, { icon: legIcon, interactive: false, zIndexOffset: isActiveLeg ? 400 : 100 }).addTo(legLabelsLayer);
      }
    });
  }

  function renderMapMarkers(trip) {
    markersMap.forEach((m) => map.removeLayer(m));
    markersMap.clear();

    // Hide main continent pins while inspecting local attractions of one stop
    if (state.explorerId) return;

    const activeIndexMap = new Map();
    trip.activeIds.forEach((id, i) => activeIndexMap.set(id, i + 1));

    state.order.forEach((id) => {
      const stop = DATA.stops[id];
      const isEnabled = state.enabled.has(id);
      const num = activeIndexMap.get(id);
      const isFocused = state.focusedId === id;
      const isSp = id === 'sao_paulo';

      const classes = ['stop-pin'];
      if (stop.labelSide === 'left') classes.push('label-left');
      if (!isEnabled) classes.push('is-disabled');
      if (isFocused) classes.push('is-active');
      if (isSp) classes.push('is-sp');

      const icon = L.divIcon({
        className: 'stop-marker-root',
        html: `
          <div class="${classes.join(' ')}" data-pin-id="${id}">
            <span class="pin-bubble">${isEnabled ? num : '×'}<span class="pin-ripple"></span></span>
            <span class="pin-label">${stop.shortName}</span>
          </div>
        `,
        iconSize: [0, 0]
      });

      const marker = L.marker([stop.lat, stop.lng], {
        icon,
        zIndexOffset: isFocused ? 500 : isEnabled ? 200 : 50
      }).addTo(map);

      marker.on('click', () => {
        if (!state.enabled.has(id)) {
          toggleStop(id, true);
        } else {
          stopPlayback();
          focusStop(id, true);
        }
      });

      markersMap.set(id, marker);
    });
  }

  function clearAttractionMarkers() {
    attractionMarkers.forEach((m) => map.removeLayer(m));
    attractionMarkers = [];
  }

  function renderAttractionMarkers(stop) {
    clearAttractionMarkers();
    if (!stop || !stop.attractions) return;

    // Compute average lng to choose left/right label placement automatically so nearby pins don't overlap
    const avgLng = stop.attractions.reduce((acc, a) => acc + a.lng, 0) / stop.attractions.length;

    stop.attractions.forEach((attr, idx) => {
      const sideClass = attr.lng < avgLng ? 'label-left' : '';
      const isHighlighted = state.highlightedAttrIdx === idx;
      const icon = L.divIcon({
        className: 'attr-marker-root',
        html: `
          <div class="attr-pin ${sideClass} ${isHighlighted ? 'is-highlighted' : ''}" data-attr-idx="${idx}">
            <span class="attr-pin-bubble">${idx + 1}</span>
            <span class="attr-pin-label">${attr.shortName || attr.name}</span>
          </div>
        `,
        iconSize: [0, 0]
      });

      const m = L.marker([attr.lat, attr.lng], {
        icon,
        zIndexOffset: isHighlighted ? 700 : 350 + idx
      }).addTo(map);

      m.on('click', () => {
        highlightAttraction(idx, true, true);
      });

      attractionMarkers.push(m);
    });
  }

  function highlightAttraction(idx, panMap = true, scrollCard = false) {
    state.highlightedAttrIdx = idx;
    const stop = state.explorerId ? DATA.stops[state.explorerId] : null;
    if (!stop || !stop.attractions[idx]) return;

    document.querySelectorAll('.attr-pin').forEach((pin) => {
      const match = parseInt(pin.dataset.attrIdx, 10) === idx;
      pin.classList.toggle('is-highlighted', match);
    });

    document.querySelectorAll('.attraction-card').forEach((card) => {
      const match = parseInt(card.dataset.attrIdx, 10) === idx;
      card.classList.toggle('is-highlighted', match);
      if (match && scrollCard) {
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    if (panMap) {
      const attr = stop.attractions[idx];
      map.panTo([attr.lat, attr.lng], { animate: true, duration: 0.55, easeLinearity: 0.25 });
    }
  }

  function triggerPinRipple(id) {
    const pinEl = document.querySelector(`.stop-pin[data-pin-id="${id}"]`);
    if (!pinEl) return;
    pinEl.classList.remove('is-arriving');
    void pinEl.offsetWidth;
    pinEl.classList.add('is-arriving');
  }

  function fitMapToActive(trip, animate = true) {
    const ids = trip.activeIds.length > 0 ? trip.activeIds : state.order;
    const coords = ids.map((id) => [DATA.stops[id].lat, DATA.stops[id].lng]);
    if (coords.length === 1) {
      map.flyTo(coords[0], 6, { duration: animate ? 0.65 : 0 });
    } else {
      map.fitBounds(coords, {
        paddingTopLeft: [56, 56],
        paddingBottomRight: [56, 82],
        animate,
        duration: 0.65
      });
    }
  }

  // Persistent plane marker (created ONCE, moved with setLatLng & rotated with GPU CSS transform)
  function ensurePlaneMarker(startLatLng) {
    if (!planeMarker) {
      const icon = L.divIcon({
        className: 'plane-marker',
        html: `<svg class="plane-marker-svg" width="26" height="26" viewBox="0 0 24 24"><path fill="#3D2422" stroke="#FFFFFF" stroke-width="1.3" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });
      planeMarker = L.marker(startLatLng, {
        icon,
        interactive: false,
        zIndexOffset: 950
      }).addTo(map);
      planeSvgEl = planeMarker.getElement()?.querySelector('.plane-marker-svg') || null;
    } else {
      planeMarker.setLatLng(startLatLng);
      planeSvgEl = planeMarker.getElement()?.querySelector('.plane-marker-svg') || null;
    }
  }

  function clearPlaneAnimation() {
    if (planeAnimFrame) {
      cancelAnimationFrame(planeAnimFrame);
      planeAnimFrame = null;
    }
    if (progressAnimFrame) {
      cancelAnimationFrame(progressAnimFrame);
      progressAnimFrame = null;
    }
    if (planeCleanupTimer) {
      clearTimeout(planeCleanupTimer);
      planeCleanupTimer = null;
    }
    if (svgActiveTrail) {
      svgActiveTrail.style.display = 'none';
    }
    if (planeMarker) {
      map.removeLayer(planeMarker);
      planeMarker = null;
      planeSvgEl = null;
    }
    el.storyProgressTrack.hidden = true;
    el.storyProgressFill.style.width = '0%';
  }

  // Smooth 60fps flight glide along curved arc + progressive SVG trail + smooth pan (NO zoom bounce!)
  function animateFlightLegSmooth(fromId, toId, durationMs = 1550, onArrive = null) {
    if (planeAnimFrame) {
      cancelAnimationFrame(planeAnimFrame);
      planeAnimFrame = null;
    }
    if (planeCleanupTimer) {
      clearTimeout(planeCleanupTimer);
      planeCleanupTimer = null;
    }

    const from = DATA.stops[fromId];
    const to = DATA.stops[toId];

    const targetPt = map.project([to.lat, to.lng], map.getZoom());
    const offsetX = window.innerWidth > 980 ? -110 : 0;
    const offsetY = window.innerWidth > 980 ? -15 : -45;
    const panTarget = map.unproject(L.point(targetPt.x + offsetX, targetPt.y + offsetY), map.getZoom());

    map.panTo(panTarget, {
      animate: true,
      duration: Math.max(1.1, durationMs / 1000),
      easeLinearity: 0.22,
      noMoveStart: false
    });

    const geom = getArcGeometry(fromId, toId);
    const dStr = `M ${geom.p1.x} ${geom.p1.y} Q ${geom.ctrl.x} ${geom.ctrl.y} ${geom.p2.x} ${geom.p2.y}`;
    svgActiveTrail.setAttribute('d', dStr);
    const totalLen = svgActiveTrail.getTotalLength();
    svgActiveTrail.setAttribute('stroke-dasharray', `${totalLen}`);
    svgActiveTrail.setAttribute('stroke-dashoffset', `${totalLen}`);
    svgActiveTrail.style.display = 'block';

    ensurePlaneMarker([from.lat, from.lng]);

    const startTime = performance.now();

    function frame(now) {
      const rawT = Math.min(1, (now - startTime) / durationMs);
      const t = easeInOutCubic(rawT);

      const pt = evalQuadratic(geom.p1, geom.ctrl, geom.p2, t);
      const angle = evalQuadraticAngle(geom.p1, geom.ctrl, geom.p2, t);
      const latLng = map.layerPointToLatLng(L.point(pt.x, pt.y));

      if (planeMarker) {
        planeMarker.setLatLng(latLng);
        if (!planeSvgEl) {
          planeSvgEl = planeMarker.getElement()?.querySelector('.plane-marker-svg') || null;
        }
        if (planeSvgEl) {
          planeSvgEl.style.transform = `rotate(${angle + 90}deg)`;
        }
      }

      svgActiveTrail.setAttribute('stroke-dashoffset', `${Math.max(0, totalLen * (1 - t))}`);

      if (rawT < 1) {
        planeAnimFrame = requestAnimationFrame(frame);
      } else {
        planeAnimFrame = null;
        svgActiveTrail.style.display = 'none';
        triggerPinRipple(toId);
        if (onArrive) onArrive();

        if (!state.isPlaying) {
          planeCleanupTimer = setTimeout(() => {
            if (planeMarker && !state.isPlaying) {
              map.removeLayer(planeMarker);
              planeMarker = null;
              planeSvgEl = null;
            }
            planeCleanupTimer = null;
          }, 700);
        }
      }
    }

    planeAnimFrame = requestAnimationFrame(frame);
  }

  function runStoryProgressBar(durationMs) {
    if (progressAnimFrame) cancelAnimationFrame(progressAnimFrame);
    el.storyProgressTrack.hidden = false;
    el.storyProgressFill.style.width = '0%';
    const start = performance.now();

    function tick(now) {
      if (!state.isPlaying) {
        el.storyProgressTrack.hidden = true;
        return;
      }
      const p = Math.min(1, (now - start) / durationMs);
      el.storyProgressFill.style.width = `${p * 100}%`;
      if (p < 1) {
        progressAnimFrame = requestAnimationFrame(tick);
      } else {
        progressAnimFrame = null;
      }
    }
    progressAnimFrame = requestAnimationFrame(tick);
  }

  // ============================================================
  // Sequential Focus & Playback
  // ============================================================
  function populateStoryCard(id, trip) {
    const stop = DATA.stops[id];
    const sched = trip.schedule.get(id);
    const activeIds = trip.activeIds;
    const stepPos = activeIds.indexOf(id);

    el.storyImg.src = stop.image;
    el.storyImg.alt = stop.imageAlt;
    el.storyStepIndex.textContent = `Tappa ${stepPos + 1} di ${activeIds.length} · ${stop.country}`;
    el.storyTitle.textContent = stop.name;
    el.storyDates.textContent = `${formatDateIT(sched.start)} · ${formatDateIT(sched.end)} 2027 · ${sched.nights} ${sched.nights === 1 ? 'notte' : 'notti'}`;

    const incomingLeg = trip.legs.find((l) => l.toId === id);
    const scale = displayScale();
    if (incomingLeg) {
      const fromName = DATA.stops[incomingLeg.fromId].shortName;
      el.storyLeg.textContent = `Arrivo da ${fromName} (${incomingLeg.fromCode} → ${incomingLeg.toCode}): ${incomingLeg.duration} · circa ${fmtEur(incomingLeg.mid * scale)} ${state.perDivisor === 1 ? 'a testa' : 'in due'}`;
    } else {
      el.storyLeg.textContent = `Prima tappa dall'Europa (arrivo via ${stop.airportName} · ${stop.airport})`;
    }

    el.storyDesc.textContent = stop.getSummary(sched.nights);
    const sc = trip.stopCosts.get(id);
    el.storyCostVal.textContent = `${fmtEur(sc.mid * scale)} ${state.perDivisor === 1 ? 'a testa' : 'in due'}`;
    el.storyExpandLabel.textContent = `Espandi attrazioni sulla mappa (${stop.attractions.length})`;
    setStoryVisible(true);
    el.pbProgressText.textContent = `Tappa ${stepPos + 1} di ${activeIds.length}`;
  }

  function focusStop(id, pan = true, prevId = null) {
    if (endFitTimer) {
      clearTimeout(endFitTimer);
      endFitTimer = null;
    }

    if (state.explorerId) {
      closeExplorer(false);
    }

    const trip = lastTrip || computeTrip();
    if (!state.enabled.has(id)) {
      state.focusedId = null;
      setStoryVisible(false);
      renderAll(false);
      return;
    }

    state.focusedId = id;
    const stop = DATA.stops[id];
    state.playIndex = trip.activeIds.indexOf(id);

    populateStoryCard(id, trip);
    renderMapMarkers(trip);
    drawRouteArcs(trip);
    highlightFocusedRow(id);

    if (pan) {
      if (prevId && DATA.stops[prevId]) {
        animateFlightLegSmooth(prevId, id, 1450, () => {
          drawRouteArcs(lastTrip);
        });
      } else {
        clearPlaneAnimation();
        const desiredZoom = Math.max(map.getZoom(), window.innerWidth > 980 ? 5 : 4);
        const targetPt = map.project([stop.lat, stop.lng], desiredZoom);
        const offsetX = window.innerWidth > 980 ? -105 : 0;
        const offsetY = window.innerWidth > 980 ? -15 : -45;
        const targetLatLng = map.unproject(L.point(targetPt.x + offsetX, targetPt.y + offsetY), desiredZoom);

        if (map.getZoom() !== desiredZoom) {
          map.setView(targetLatLng, desiredZoom, { animate: true, duration: 0.7 });
        } else {
          map.panTo(targetLatLng, { animate: true, duration: 0.75, easeLinearity: 0.25 });
        }
        triggerPinRipple(id);
      }
    }
  }

  function highlightFocusedRow(id) {
    document.querySelectorAll('.stop-item').forEach((node) => {
      const match = node.dataset.id === id;
      node.classList.toggle('is-focused', match);
      if (match && window.innerWidth > 980) {
        node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  function stepSequence(delta) {
    if (state.explorerId) {
      stepExplorer(delta);
      return;
    }

    const trip = lastTrip || computeTrip();
    const ids = trip.activeIds;
    if (ids.length === 0) return;

    const currentIdx = state.focusedId ? ids.indexOf(state.focusedId) : -1;
    let nextIdx;
    if (currentIdx === -1) {
      nextIdx = delta > 0 ? 0 : ids.length - 1;
    } else {
      nextIdx = (currentIdx + delta + ids.length) % ids.length;
    }
    const prevId = delta > 0 && currentIdx >= 0 && nextIdx === currentIdx + 1 ? ids[currentIdx] : null;
    focusStop(ids[nextIdx], true, prevId);
  }

  function startPlayback() {
    stopPlayback();
    if (state.explorerId) closeExplorer(false);

    const trip = lastTrip || computeTrip();
    const ids = trip.activeIds;
    if (ids.length === 0) return;

    state.isPlaying = true;
    updatePlaybackButtons();

    const playZoom = window.innerWidth > 980 ? 5 : 4;
    let startIdx = state.focusedId ? ids.indexOf(state.focusedId) : -1;
    if (startIdx < 0 || startIdx >= ids.length - 1) startIdx = 0;

    const firstStop = DATA.stops[ids[startIdx]];
    const firstPt = map.project([firstStop.lat, firstStop.lng], playZoom);
    const offsetX = window.innerWidth > 980 ? -110 : 0;
    const offsetY = window.innerWidth > 980 ? -15 : -45;
    const firstCenter = map.unproject(L.point(firstPt.x + offsetX, firstPt.y + offsetY), playZoom);

    const beginSequence = () => {
      if (!state.isPlaying) return;
      state.focusedId = ids[startIdx];
      populateStoryCard(ids[startIdx], lastTrip);
      renderMapMarkers(lastTrip);
      drawRouteArcs(lastTrip);
      highlightFocusedRow(ids[startIdx]);
      triggerPinRipple(ids[startIdx]);

      const dwellMs = 2400;
      const flightMs = 1650;
      runStoryProgressBar(dwellMs);

      const flyNext = () => {
        if (!state.isPlaying) return;
        const active = getActiveIds();
        const cur = active.indexOf(state.focusedId);
        if (cur >= 0 && cur < active.length - 1) {
          const fromId = active[cur];
          const nextId = active[cur + 1];
          state.focusedId = nextId;
          populateStoryCard(nextId, lastTrip);
          renderMapMarkers(lastTrip);
          drawRouteArcs(lastTrip);
          highlightFocusedRow(nextId);

          el.storyProgressTrack.hidden = true;
          animateFlightLegSmooth(fromId, nextId, flightMs, () => {
            if (!state.isPlaying) return;
            drawRouteArcs(lastTrip);
            runStoryProgressBar(dwellMs);
            playTimer = setTimeout(flyNext, dwellMs);
          });
        } else {
          stopPlayback();
          endFitTimer = setTimeout(() => {
            endFitTimer = null;
            if (!state.isPlaying && !state.explorerId && lastTrip) {
              fitMapToActive(lastTrip, true);
            }
          }, 1200);
        }
      };

      playTimer = setTimeout(flyNext, dwellMs);
    };

    if (map.getZoom() !== playZoom) {
      map.once('moveend', () => {
        drawRouteArcs(lastTrip);
        beginSequence();
      });
      map.setView(firstCenter, playZoom, { animate: true, duration: 0.65 });
    } else {
      map.panTo(firstCenter, { animate: true, duration: 0.65, easeLinearity: 0.25 });
      playTimer = setTimeout(beginSequence, 450);
    }
  }

  function stopPlayback() {
    state.isPlaying = false;
    if (playTimer) {
      clearTimeout(playTimer);
      playTimer = null;
    }
    if (endFitTimer) {
      clearTimeout(endFitTimer);
      endFitTimer = null;
    }
    clearPlaneAnimation();
    updatePlaybackButtons();
    if (lastTrip && !state.explorerId) drawRouteArcs(lastTrip);
  }

  function updatePlaybackButtons() {
    el.btnPlay.classList.toggle('is-playing', state.isPlaying);
    el.iconPlay.hidden = state.isPlaying;
    el.iconPause.hidden = !state.isPlaying;
    el.playLabel.textContent = state.isPlaying ? 'Pausa' : 'Riproduci viaggio';
    el.dockPlayBtn.textContent = state.isPlaying ? 'Pausa' : 'Riproduci';
  }

  // ============================================================
  // Side-by-Side Destination Attraction Explorer + Map Zoom
  // ============================================================
  function openExplorer(id) {
    const stop = DATA.stops[id];
    if (!stop) return;
    stopPlayback();

    state.explorerId = id;
    state.focusedId = id;
    state.highlightedAttrIdx = -1;

    const trip = lastTrip || computeTrip();
    const isEnabled = state.enabled.has(id);
    const activeIds = trip.activeIds;
    const activePos = activeIds.indexOf(id);
    const sched = trip.schedule.get(id);
    const scale = displayScale();
    const unitLabel = state.perDivisor === 1 ? 'a testa' : 'in due';

    // Switch right panel to Explorer view (Map stays 100% live!)
    el.studioMainView.hidden = true;
    el.explorerView.hidden = false;
    el.studioPanel.scrollTop = 0;

    // Hide story card & legend; show zoom banner on map
    setStoryVisible(false);
    el.mapStage.classList.add('has-explorer');
    el.explorerMapLabel.textContent = `${stop.attractions.length} attrazioni · ${stop.name}`;
    el.explorerMapBanner.hidden = false;

    // Populate Explorer panel
    el.explorerHeroImg.src = stop.image;
    el.explorerHeroImg.alt = stop.imageAlt;
    el.explorerMetaTop.textContent = isEnabled
      ? `Tappa ${activePos + 1} di ${activeIds.length} · ${stop.country}`
      : `Tappa esclusa · ${stop.country}`;
    el.explorerTitle.textContent = stop.name;
    el.explorerTagline.textContent = stop.tagline;

    el.explorerDates.textContent = isEnabled && sched
      ? `${formatDateIT(sched.start)} · ${formatDateIT(sched.end)} (${sched.nights}n)`
      : `${state.nights[id]} notti consigliate`;

    const sc = trip.stopCosts.get(id);
    el.explorerCost.textContent = `${fmtEur(sc.mid * scale)} ${unitLabel}`;
    el.explorerAirport.textContent = `${stop.airportName} (${stop.airport})`;

    if (isEnabled) {
      const incomingLeg = trip.legs.find((l) => l.toId === id);
      if (incomingLeg) {
        const fromName = DATA.stops[incomingLeg.fromId].shortName;
        el.explorerLeg.textContent = `Volo da ${fromName} (${incomingLeg.fromCode} → ${incomingLeg.toCode}): ${incomingLeg.duration} (${incomingLeg.stopsLabel}) · circa ${fmtEur(incomingLeg.mid * scale)} ${unitLabel}`;
      } else {
        el.explorerLeg.textContent = `Prima tappa dall'Europa · arrivo via ${stop.airportName} (${stop.airport})`;
      }
      el.explorerLeg.hidden = false;
    } else {
      el.explorerLeg.hidden = true;
    }

    el.explorerAttractions.innerHTML = stop.attractions
      .map(
        (attr, i) => {
          const linksHtml = Array.isArray(attr.links) && attr.links.length > 0
            ? `<div class="attraction-links">${attr.links
                .map(
                  (lk) =>
                    `<a class="attr-link" href="${lk.url}" target="_blank" rel="noopener noreferrer">${lk.label}<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></a>`
                )
                .join('<span class="attr-link-sep" aria-hidden="true">·</span>')}</div>`
            : '';

          return `
        <li class="attraction-card" data-attr-idx="${i}" role="button" tabindex="0">
          <div class="attraction-photo-box">
            <img class="attraction-photo" src="${attr.image}" alt="${attr.name}" loading="lazy" />
            <span class="attraction-num-badge">${i + 1}</span>
          </div>
          <div class="attraction-body">
            <span class="attraction-name">${attr.name}</span>
            <div class="attraction-meta-line">
              <span class="attr-vibe is-${attr.styleTone || 'culture'}">${attr.style || ''}</span>
              <span class="attr-meta-sep" aria-hidden="true">·</span>
              <span class="attr-effort">${attr.effort || ''}</span>
              <span class="attr-meta-sep" aria-hidden="true">·</span>
              <span class="attraction-time">${attr.duration}</span>
            </div>
            <p class="attraction-desc">${attr.desc}</p>
            ${linksHtml}
          </div>
        </li>
      `;
        }
      )
      .join('');

    el.explorerAttractions.querySelectorAll('.attr-link').forEach((linkEl) => {
      linkEl.addEventListener('click', (e) => {
        e.stopPropagation();
      });
    });

    el.explorerAttractions.querySelectorAll('.attraction-card').forEach((card) => {
      const idx = parseInt(card.dataset.attrIdx, 10);
      card.addEventListener('click', () => {
        highlightAttraction(idx, true, false);
        if (window.innerWidth <= 980) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
      card.addEventListener('mouseenter', () => {
        if (window.innerWidth > 980) highlightAttraction(idx, false, false);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          highlightAttraction(idx, true, false);
        }
      });
    });

    el.explorerMarina.textContent = stop.marinaNote.replace(/^Nota Call Marina:\s*/i, '');
    el.explorerTip.textContent = stop.tip;

    const navList = isEnabled && activeIds.length > 0 ? activeIds : state.order;
    const navIdx = navList.indexOf(id);
    el.explorerPos.textContent = `${navIdx + 1} / ${navList.length}`;
    el.pbProgressText.textContent = `${stop.shortName} · ${stop.attractions.length} attrazioni`;

    // Clear inter-city markers/arcs and drop the 5 numbered attraction pins on the map!
    renderMapMarkers(trip);
    drawRouteArcs(trip);
    renderAttractionMarkers(stop);

    // Smoothly zoom the map right onto the bounding box of all 5 attractions!
    const attrCoords = stop.attractions.map((a) => [a.lat, a.lng]);
    map.flyToBounds(attrCoords, {
      paddingTopLeft: [90, 76],
      paddingBottomRight: [90, 92],
      maxZoom: 12,
      duration: 0.95
    });
  }

  function closeExplorer(restoreMapFit = true) {
    if (!state.explorerId) return;
    state.explorerId = null;
    state.highlightedAttrIdx = -1;

    el.explorerView.hidden = true;
    el.studioMainView.hidden = false;
    el.explorerMapBanner.hidden = true;
    el.mapStage.classList.remove('has-explorer');

    clearAttractionMarkers();
    if (lastTrip) {
      renderMapMarkers(lastTrip);
      drawRouteArcs(lastTrip);
      el.pbProgressText.textContent = `${lastTrip.activeIds.length} ${lastTrip.activeIds.length === 1 ? 'tappa attiva' : 'tappe attive'}`;
      if (restoreMapFit) {
        state.focusedId = null;
        setStoryVisible(false);
        fitMapToActive(lastTrip, true);
      }
    }
  }

  function stepExplorer(delta) {
    if (!state.explorerId) return;
    const trip = lastTrip || computeTrip();
    const navList = state.enabled.has(state.explorerId) && trip.activeIds.length > 0 ? trip.activeIds : state.order;
    const idx = navList.indexOf(state.explorerId);
    if (idx === -1) return;
    const nextIdx = (idx + delta + navList.length) % navList.length;
    openExplorer(navList[nextIdx]);
  }

  // ============================================================
  // State Mutations
  // ============================================================
  function toggleStop(id, forceVal) {
    stopPlayback();
    const shouldEnable = typeof forceVal === 'boolean' ? forceVal : !state.enabled.has(id);
    if (shouldEnable) {
      state.enabled.add(id);
    } else {
      state.enabled.delete(id);
      if (state.focusedId === id) {
        state.focusedId = null;
        setStoryVisible(false);
      }
    }
    state.activePreset = null;
    renderAll(true);
    if (state.focusedId && state.enabled.has(state.focusedId) && !state.explorerId) {
      focusStop(state.focusedId, false);
    }
  }

  function changeNights(id, delta) {
    const stop = DATA.stops[id];
    const next = Math.max(stop.minNights, Math.min(stop.maxNights, state.nights[id] + delta));
    if (next === state.nights[id]) return;
    state.nights[id] = next;
    state.activePreset = null;
    renderAll(true);
    if (state.focusedId && state.enabled.has(state.focusedId) && !state.explorerId) {
      focusStop(state.focusedId, false);
    }
  }

  function moveStop(id, dir) {
    stopPlayback();
    const idx = state.order.indexOf(id);
    const target = idx + dir;
    if (target < 0 || target >= state.order.length) return;
    const copy = [...state.order];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    state.order = copy;
    state.activePreset = null;
    renderAll(true);
    if (state.focusedId && state.enabled.has(state.focusedId) && !state.explorerId) {
      focusStop(state.focusedId, false);
    }
  }

  function reorderStop(srcId, dstId) {
    if (!srcId || !dstId || srcId === dstId) return;
    if (!DATA.stops[srcId] || !DATA.stops[dstId]) return;
    const srcOrig = state.order.indexOf(srcId);
    const dstOrig = state.order.indexOf(dstId);
    if (srcOrig === -1 || dstOrig === -1) return;

    stopPlayback();
    const copy = [...state.order];
    copy.splice(srcOrig, 1);
    copy.splice(dstOrig, 0, srcId);
    state.order = copy;
    state.activePreset = null;
    renderAll(true);
    if (state.focusedId && state.enabled.has(state.focusedId) && !state.explorerId) {
      focusStop(state.focusedId, false);
    }
  }

  function applyPreset(presetKey) {
    const p = DATA.presets[presetKey];
    if (!p) return;
    stopPlayback();
    if (state.explorerId) closeExplorer(false);
    state.order = [...p.order];
    state.enabled = new Set(p.enabled);
    Object.assign(state.nights, p.nights);
    state.activePreset = presetKey;
    state.focusedId = null;
    setStoryVisible(false);
    renderAll(true);
    fitMapToActive(lastTrip, true);
  }

  // ============================================================
  // Rendering UI Panels
  // ============================================================
  function renderStopsList(trip) {
    const scale = displayScale();
    const suffix = state.perDivisor === 1 ? 'a testa' : 'in due';
    const activeIds = trip.activeIds;
    const activeIndexMap = new Map();
    activeIds.forEach((id, i) => activeIndexMap.set(id, i + 1));

    const frag = document.createDocumentFragment();

    state.order.forEach((id, orderIdx) => {
      const stop = DATA.stops[id];
      const isEnabled = state.enabled.has(id);
      const sched = trip.schedule.get(id);
      const cost = trip.stopCosts.get(id);
      const activePos = activeIndexMap.get(id);

      const li = document.createElement('li');
      li.className = 'stop-item';
      li.dataset.id = id;
      li.draggable = true;
      if (!isEnabled) li.classList.add('is-disabled');
      if (id === 'sao_paulo') li.classList.add('is-sp');
      if (state.focusedId === id) li.classList.add('is-focused');

      let connectorHtml = '';
      if (isEnabled && activePos > 1) {
        const leg = trip.legs[activePos - 2];
        connectorHtml = `
          <div class="stop-leg-connector">
            <span>Volo ${leg.fromCode} → ${leg.toCode} · ${leg.duration} (${leg.stopsLabel})</span>
            <span class="leg-cost-text">+${fmtEur(leg.mid * scale)}</span>
          </div>
        `;
      }

      const dateStr = isEnabled && sched
        ? `${formatDateIT(sched.start)} · ${formatDateIT(sched.end)}`
        : 'Tappa esclusa';

      const extraNote = id === 'pantanal'
        ? stop.tiers[state.pantanalTier].label
        : id === 'sao_paulo'
          ? (state.spMode === 'friends' ? 'Ospitati da amici · Hub diretto' : 'Boutique hotel · Hub diretto')
          : stop.airportName;

      const costText = isEnabled
        ? `${fmtEur(cost.mid * scale)} (${suffix})`
        : `Risparmi circa ${fmtEur(cost.mid * scale)} + volo`;

      li.innerHTML = `
        ${connectorHtml}
        <div class="stop-row-main">
          <div class="drag-handle" title="Trascina per spostare" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.8"/><circle cx="15" cy="6" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="18" r="1.8"/><circle cx="15" cy="18" r="1.8"/></svg>
          </div>

          <div class="stop-thumb-wrap" role="button" tabindex="0" title="Espandi attrazioni di ${stop.name} sulla mappa">
            <img class="stop-thumb" src="${stop.image}" alt="${stop.imageAlt}" loading="lazy" />
            <span class="stop-order-badge">${isEnabled ? activePos : '×'}</span>
          </div>

          <div class="stop-info" role="button" tabindex="0" title="Mostra sulla mappa">
            <div class="stop-name-line">
              <span class="stop-name">${stop.name}</span>
              <span class="stop-country">${stop.country}</span>
            </div>
            <div class="stop-subline">${dateStr} · ${extraNote}</div>
          </div>

          <div class="stop-controls">
            <div class="nights-stepper" aria-label="Notti a ${stop.name}">
              <button type="button" class="step-btn" data-act="dec" ${!isEnabled || state.nights[id] <= stop.minNights ? 'disabled' : ''} aria-label="Riduci notti">−</button>
              <span class="step-val">${state.nights[id]}n</span>
              <button type="button" class="step-btn" data-act="inc" ${!isEnabled || state.nights[id] >= stop.maxNights ? 'disabled' : ''} aria-label="Aumenta notti">+</button>
            </div>

            <div class="move-btns">
              <button type="button" class="move-btn" data-act="up" ${orderIdx === 0 ? 'disabled' : ''} aria-label="Sposta prima" title="Sposta prima">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="18 15 12 9 6 15"/></svg>
              </button>
              <button type="button" class="move-btn" data-act="down" ${orderIdx === state.order.length - 1 ? 'disabled' : ''} aria-label="Sposta dopo" title="Sposta dopo">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
            </div>

            <label class="switch" title="${isEnabled ? 'Rimuovi tappa' : 'Includi tappa'}">
              <input type="checkbox" ${isEnabled ? 'checked' : ''} aria-label="Includi ${stop.name}" />
              <span class="slider"></span>
            </label>
          </div>
        </div>
        <div class="stop-cost-strip">
          <button type="button" class="stop-detail-link" data-act="detail">Espandi attrazioni e foto (${stop.attractions.length})</button>
          <span class="stop-cost-amount">${costText}</span>
        </div>
      `;

      const openExp = () => openExplorer(id);

      const thumbEl = li.querySelector('.stop-thumb-wrap');
      thumbEl.addEventListener('click', openExp);
      thumbEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openExp();
        }
      });

      const infoEl = li.querySelector('.stop-info');
      infoEl.addEventListener('click', () => {
        if (state.enabled.has(id)) {
          stopPlayback();
          focusStop(id, true);
        } else {
          openExp();
        }
      });
      infoEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (state.enabled.has(id)) {
            stopPlayback();
            focusStop(id, true);
          } else {
            openExp();
          }
        }
      });

      li.querySelector('[data-act="detail"]').addEventListener('click', openExp);

      li.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
        toggleStop(id, e.target.checked);
      });

      li.querySelector('[data-act="dec"]').addEventListener('click', () => changeNights(id, -1));
      li.querySelector('[data-act="inc"]').addEventListener('click', () => changeNights(id, 1));
      li.querySelector('[data-act="up"]').addEventListener('click', (e) => {
        e.currentTarget.blur();
        moveStop(id, -1);
      });
      li.querySelector('[data-act="down"]').addEventListener('click', (e) => {
        e.currentTarget.blur();
        moveStop(id, 1);
      });

      li.addEventListener('dragstart', (e) => {
        dragSrcId = id;
        li.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', id);
      });
      li.addEventListener('dragend', () => {
        dragSrcId = null;
        li.classList.remove('is-dragging');
        document.querySelectorAll('.stop-item.is-drag-over').forEach((n) => n.classList.remove('is-drag-over'));
      });
      li.addEventListener('dragover', (e) => {
        e.preventDefault();
        if (dragSrcId && dragSrcId !== id) li.classList.add('is-drag-over');
      });
      li.addEventListener('dragleave', () => {
        li.classList.remove('is-drag-over');
      });
      li.addEventListener('drop', (e) => {
        e.preventDefault();
        li.classList.remove('is-drag-over');
        const src = dragSrcId || e.dataTransfer.getData('text/plain');
        dragSrcId = null;
        reorderStop(src, id);
      });

      frag.appendChild(li);
    });

    el.stopsList.innerHTML = '';
    el.stopsList.appendChild(frag);
  }

  function renderAlerts(trip) {
    const alerts = [];
    const active = trip.activeIds;

    if (active.length === 0) {
      alerts.push({
        good: false,
        html: '<strong>Nessuna tappa selezionata:</strong> riattiva almeno una tappa dalla lista o cliccando un pin sulla mappa.'
      });
    } else {
      const spIdx = active.indexOf('sao_paulo');
      if (spIdx === active.length - 1 || spIdx === 0) {
        alerts.push({
          good: true,
          html: `<strong>San Paolo come ${spIdx === 0 ? 'prima' : 'ultima'} tappa:</strong> scelta furba! Sfruttate il volo diretto Zurigo (SWISS) o Milano (LATAM) su GRU evitando un volo interno extra.`
        });
      } else if (spIdx > 0) {
        alerts.push({
          good: false,
          html: '<strong>San Paolo nel mezzo del giro:</strong> spostandola come ultima (o prima) tappa risparmiate un volo interno e migliorate l\'incastro col volo diretto dall\'Europa.'
        });
      }

      if (state.enabled.has('lencois')) {
        const sched = trip.schedule.get('lencois');
        const dayOfSept = sched.start.getMonth() === 8 ? sched.start.getDate() : 30;
        if (dayOfSept <= 10) {
          alerts.push({
            good: true,
            html: `<strong>Lençóis Maranhenses dal ${formatDateIT(sched.start)}:</strong> tempismo ideale per settembre, trovate ancora le lagune principali piene. Con TAP Air Portugal c'è il collegamento Zurigo/Milano via Lisbona diretto su São Luís (1 scalo).`
          });
        } else {
          alerts.push({
            good: false,
            html: `<strong>Attenzione alle lagune di Lençóis (${formatDateIT(sched.start)}):</strong> nella seconda metà di settembre l'acqua cala velocemente. Conviene spostarla tra le prime tappe.`
          });
        }
      }

      if (trip.needsCuiabaTechNight) {
        alerts.push({
          good: false,
          html: '<strong>Notte tecnica a Cuiabá (+1 notte, €76-€112):</strong> il transfer dei lodge del Pantanal parte alle 13:20 e i voli comodi da São Luís arrivano la sera prima. Già conteggiata nel totale.'
        });
      }

      if (state.enabled.has('pantanal') && state.pantanalTier !== 'ecolodge' && state.nights.pantanal < 3) {
        alerts.push({
          good: false,
          html: '<strong>Pantanal a Porto Jofre con solo 2 notti:</strong> da Cuiabá servono 5-6 ore di sterrato a tratta. Portatelo a 3 notti per avere 2 giornate piene di safari fluviale.'
        });
      }

      if (state.enabled.has('pantanal') || state.enabled.has('lencois')) {
        alerts.push({
          good: true,
          html: '<strong>Salute e tasse locali:</strong> vaccino febbre gialla consigliato almeno 10 giorni prima per Pantanal e Lençóis. Tassa ambientale Pantanal ($92/persona) già inclusa nella stima.'
        });
      }

      if (trip.legs.length >= 5) {
        alerts.push({
          good: false,
          html: `<strong>Ritmo serrato (${trip.legs.length} voli interni in ${trip.totalNights} notti):</strong> significa circa un giorno su tre dedicato a valigie, aeroporti e transfer. Rimuovere 1-2 tappe rende il viaggio molto più godibile.`
        });
      } else if (trip.legs.length <= 3 && active.length >= 3) {
        alerts.push({
          good: true,
          html: `<strong>Ritmo equilibrato (${trip.legs.length} voli interni in ${trip.totalNights} notti):</strong> un vero viaggio di nozze senza vivere in aeroporto.`
        });
      }
    }

    el.alertsList.innerHTML = alerts
      .map((a) => `<li class="alert-item ${a.good ? 'is-good' : ''}">${a.html}</li>`)
      .join('');
  }

  function renderBreakdown(trip) {
    const scale = displayScale();
    const rows = [];

    if (trip.activeIds.length > 0) {
      rows.push({
        label: `Voli Europa A/R (${state.flightClass === 'premium' ? 'Premium Economy' : 'Economy'})`,
        detail: trip.intl.note,
        val: `${fmtEur(trip.intl.min * scale)} - ${fmtEur(trip.intl.max * scale)}`
      });

      if (trip.legs.length > 0) {
        const legNames = trip.legs.map((l) => `${l.fromCode}→${l.toCode}`).join(', ');
        rows.push({
          label: `Voli interni Sud America (${trip.legs.length} tratte)`,
          detail: legNames,
          val: `${fmtEur(trip.internalFlights.min * scale)} - ${fmtEur(trip.internalFlights.max * scale)}`
        });
      }

      trip.activeIds.forEach((id) => {
        const stop = DATA.stops[id];
        const c = trip.stopCosts.get(id);
        let detail = `${state.nights[id]} notti · hotel 4★ e attività`;
        if (id === 'pantanal') detail = `${state.nights[id]} notti · ${stop.tiers[state.pantanalTier].label}`;
        if (id === 'sao_paulo') detail = `${state.nights[id]} notti · ${state.spMode === 'friends' ? 'ospitati da amici' : 'boutique hotel'}`;
        rows.push({
          label: stop.name,
          detail,
          val: `${fmtEur(c.min * scale)} - ${fmtEur(c.max * scale)}`
        });
      });

      if (trip.needsCuiabaTechNight) {
        rows.push({
          label: 'Notte tecnica a Cuiabá (1 notte)',
          detail: 'Coincidenza SLZ → CGB per transfer lodge delle 13:20',
          val: `${fmtEur(trip.cuiabaTech.min * scale)} - ${fmtEur(trip.cuiabaTech.max * scale)}`
        });
      }

      rows.push({
        label: state.includeExtras ? 'Assicurazione medico top + annullamento' : 'Assicurazione solo medico top',
        detail: state.includeExtras ? 'Polizza completa 22-23 gg (acquistabile entro 12 mesi)' : 'Solo copertura sanitaria (annullamento escluso)',
        val: `${fmtEur(trip.insurance.min * scale)} - ${fmtEur(trip.insurance.max * scale)}`
      });

      if (state.includeExtras) {
        rows.push({
          label: 'Pasti liberi, taxi urbani e IOF Brasile (3,5%)',
          detail: 'Pranzi/cene fuori dal Pantanal più piccoli extra in loco',
          val: `${fmtEur(trip.meals.min * scale)} - ${fmtEur(trip.meals.max * scale)}`
        });
      }
    }

    rows.push({
      label: `Totale stimato (${state.perDivisor === 1 ? 'a testa' : 'coppia x2'})`,
      detail: `Agenzia/TO stimato: ${fmtEur(trip.agency.min * scale)} - ${fmtEur(trip.agency.max * scale)}`,
      val: `${fmtEur(trip.market.min * scale)} - ${fmtEur(trip.market.max * scale)}`,
      isTotal: true
    });

    el.breakdownTbody.innerHTML = rows
      .map(
        (r) => `
        <tr class="${r.isTotal ? 'is-total-row' : ''}">
          <td>${r.label}</td>
          <td>${r.detail}</td>
          <td class="num-col">${r.val}</td>
        </tr>
      `
      )
      .join('');
  }

  function renderPricesAndHeader(trip, showDelta) {
    const scale = displayScale();
    const marketMidRounded = round10(trip.market.mid * scale);
    const agencyMidRounded = round10(trip.agency.mid * scale);
    const savingsRounded = Math.max(0, agencyMidRounded - marketMidRounded);
    const unitTag = state.perDivisor === 1 ? 'x1' : 'x2';

    el.hdrNights.textContent = `${trip.totalNights} notti`;
    el.hdrFlights.textContent = `${trip.legs.length} ${trip.legs.length === 1 ? 'tratta' : 'tratte'}`;
    el.hdrMarketLabel.textContent = `Mercato reale (${unitTag})`;
    el.hdrAgencyLabel.textContent = `Stima agenzia (${unitTag})`;
    el.hdrMarketPrice.textContent = fmtEur(marketMidRounded);
    el.hdrAgencyPrice.textContent = fmtEur(agencyMidRounded);

    el.priceMarketMid.textContent = fmtEur(marketMidRounded);
    el.priceMarketRange.textContent = `Forbice ${fmtEur(trip.market.min * scale)} - ${fmtEur(trip.market.max * scale)}`;
    el.priceAgencyMid.textContent = fmtEur(agencyMidRounded);
    el.priceAgencyRange.textContent = `Forbice ${fmtEur(trip.agency.min * scale)} - ${fmtEur(trip.agency.max * scale)}`;

    el.dockMarketLabel.textContent = `Mercato (${unitTag})`;
    el.dockMarketVal.textContent = fmtEur(marketMidRounded);
    el.dockAgencyVal.textContent = fmtEur(agencyMidRounded);

    if (trip.activeIds.length > 0) {
      el.savingsText.textContent = `Risparmio stimato senza doppio ricarico Tour Operator: circa ${fmtEur(savingsRounded)} (${state.perDivisor === 1 ? 'a testa' : 'in due'})`;
    } else {
      el.savingsText.textContent = 'Seleziona almeno una tappa per calcolare il budget.';
    }

    if (showDelta && state.prevMarketMid !== null) {
      const diff = marketMidRounded - state.prevMarketMid;
      if (Math.abs(diff) >= 20) {
        el.priceDelta.textContent = `${diff > 0 ? '+' : '−'}${fmtEur(Math.abs(diff))}`;
        el.priceDelta.className = `price-delta ${diff < 0 ? 'is-save' : 'is-add'}`;
        el.priceDelta.hidden = false;
      } else {
        el.priceDelta.hidden = true;
      }
    } else {
      el.priceDelta.hidden = true;
    }
    state.prevMarketMid = marketMidRounded;

    if (!state.focusedId && !state.explorerId) {
      el.pbProgressText.textContent = `${trip.activeIds.length} ${trip.activeIds.length === 1 ? 'tappa attiva' : 'tappe attive'}`;
    }

    el.presetTabs.querySelectorAll('.seg-opt').forEach((btn) => {
      const active = btn.dataset.preset === state.activePreset;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function renderAll(showDelta = false) {
    const trip = computeTrip();
    lastTrip = trip;

    renderPricesAndHeader(trip, showDelta);
    renderStopsList(trip);
    renderAlerts(trip);
    renderBreakdown(trip);
    renderMapMarkers(trip);
    drawRouteArcs(trip);
  }

  // ============================================================
  // Event Wiring & Init
  // ============================================================
  function bindEvents() {
    document.querySelectorAll('.budget-head .seg-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = parseInt(btn.dataset.per, 10);
        if (val === state.perDivisor) return;
        state.perDivisor = val;
        state.prevMarketMid = null;
        document.querySelectorAll('.budget-head .seg-opt').forEach((b) => {
          const active = parseInt(b.dataset.per, 10) === val;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-checked', active ? 'true' : 'false');
        });
        renderAll(false);
        if (state.focusedId && state.enabled.has(state.focusedId) && !state.explorerId) {
          focusStop(state.focusedId, false);
        }
      });
    });

    el.optPantanal.addEventListener('change', (e) => {
      state.pantanalTier = e.target.value;
      renderAll(true);
      if (state.focusedId === 'pantanal' && !state.explorerId) focusStop('pantanal', false);
    });

    el.optSp.addEventListener('change', (e) => {
      state.spMode = e.target.value;
      renderAll(true);
      if (state.focusedId === 'sao_paulo' && !state.explorerId) focusStop('sao_paulo', false);
    });

    el.optFlight.addEventListener('change', (e) => {
      state.flightClass = e.target.value;
      renderAll(true);
    });

    el.optExtras.addEventListener('change', (e) => {
      state.includeExtras = e.target.checked;
      renderAll(true);
    });

    el.presetTabs.querySelectorAll('.seg-opt').forEach((btn) => {
      btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
    });

    el.btnReset.addEventListener('click', () => {
      state.pantanalTier = 'jofre_shared';
      state.spMode = 'friends';
      state.flightClass = 'economy';
      state.includeExtras = true;
      el.optPantanal.value = state.pantanalTier;
      el.optSp.value = state.spMode;
      el.optFlight.value = state.flightClass;
      el.optExtras.checked = true;
      applyPreset('marina');
    });

    el.btnPrev.addEventListener('click', () => {
      stopPlayback();
      stepSequence(-1);
    });

    el.btnNext.addEventListener('click', () => {
      stopPlayback();
      stepSequence(1);
    });

    el.btnPlay.addEventListener('click', () => {
      if (state.isPlaying) stopPlayback();
      else startPlayback();
    });

    el.dockPlayBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (state.isPlaying) stopPlayback();
      else startPlayback();
    });

    el.btnFit.addEventListener('click', () => {
      stopPlayback();
      if (state.explorerId) {
        closeExplorer(true);
        return;
      }
      state.focusedId = null;
      setStoryVisible(false);
      renderAll(false);
      fitMapToActive(lastTrip, true);
    });

    el.storyClose.addEventListener('click', (e) => {
      e.stopPropagation();
      stopPlayback();
      state.focusedId = null;
      setStoryVisible(false);
      renderAll(false);
    });

    el.storyExpandBtn.addEventListener('click', () => {
      if (state.focusedId) openExplorer(state.focusedId);
    });

    el.storyPhotoWrap.addEventListener('click', () => {
      if (state.focusedId) openExplorer(state.focusedId);
    });

    el.storyPhotoWrap.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && state.focusedId) {
        e.preventDefault();
        openExplorer(state.focusedId);
      }
    });

    // Side-by-side Explorer navigation
    el.explorerBackBtn.addEventListener('click', () => closeExplorer(true));
    el.bannerBackBtn.addEventListener('click', () => closeExplorer(true));
    el.explorerPrev.addEventListener('click', () => stepExplorer(-1));
    el.explorerNext.addEventListener('click', () => stepExplorer(1));

    const openSourcesSection = () => {
      if (!el.sourcesDetails) return;
      el.sourcesDetails.open = true;
      requestAnimationFrame(() => {
        el.sourcesDetails.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    };
    if (el.btnOpenSources) el.btnOpenSources.addEventListener('click', openSourcesSection);
    if (el.btnBreakdownSources) el.btnBreakdownSources.addEventListener('click', openSourcesSection);

    el.btnShare.addEventListener('click', async () => {
      const shareUrl = buildShareURL();
      try {
        await navigator.clipboard.writeText(shareUrl);
        el.btnShare.classList.add('is-copied');
        el.shareBtnLabel.textContent = 'Link copiato';
        setTimeout(() => {
          el.btnShare.classList.remove('is-copied');
          el.shareBtnLabel.textContent = 'Copia link';
        }, 2200);
      } catch {
        window.history.replaceState({}, '', shareUrl);
        el.shareBtnLabel.textContent = 'URL aggiornato';
        setTimeout(() => {
          el.shareBtnLabel.textContent = 'Copia link';
        }, 2200);
      }
    });

    document.addEventListener('keydown', (e) => {
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (['INPUT', 'SELECT', 'TEXTAREA'].includes(activeEl.tagName) ||
          ['radio', 'tab'].includes(activeEl.getAttribute('role')))
      ) {
        return;
      }

      if (state.explorerId) {
        if (e.key === 'Escape') {
          closeExplorer(true);
        } else if (e.key === 'ArrowRight') {
          stepExplorer(1);
        } else if (e.key === 'ArrowLeft') {
          stepExplorer(-1);
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        stopPlayback();
        stepSequence(1);
      } else if (e.key === 'ArrowLeft') {
        stopPlayback();
        stepSequence(-1);
      } else if (e.key === 'Escape' && state.focusedId) {
        stopPlayback();
        state.focusedId = null;
        setStoryVisible(false);
        renderAll(false);
      }
    });
  }

  function syncControlInputsFromState() {
    el.optPantanal.value = state.pantanalTier;
    el.optSp.value = state.spMode;
    el.optFlight.value = state.flightClass;
    el.optExtras.checked = state.includeExtras;
    document.querySelectorAll('.budget-head .seg-opt').forEach((b) => {
      const active = parseInt(b.dataset.per, 10) === state.perDivisor;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-checked', active ? 'true' : 'false');
    });
  }

  // Boot
  loadStateFromURL();
  syncControlInputsFromState();
  initMap();
  bindEvents();
  renderAll(false);
  fitMapToActive(lastTrip, false);
})();
