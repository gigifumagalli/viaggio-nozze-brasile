// ============================================================
// Interactive Sequential Map & Live Budget Simulator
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
    isPlaying: false,
    playIndex: -1,
    activePreset: 'marina',
    prevMarketMid: null
  };

  // Map & Animation Handles
  let map = null;
  let svgOverlay = null;
  let svgGroup = null;
  let markersMap = new Map();
  let legLabelsLayer = null;
  let planeMarker = null;
  let playTimer = null;
  let endFitTimer = null;
  let planeCleanupTimer = null;
  let planeAnimFrame = null;
  let dragSrcId = null;
  let lastTrip = null;

  // DOM References
  const el = {
    mapStage: document.getElementById('map-stage'),
    hdrNights: document.getElementById('hdr-nights'),
    hdrFlights: document.getElementById('hdr-flights'),
    hdrMarketLabel: document.getElementById('hdr-market-label'),
    hdrMarketPrice: document.getElementById('hdr-market-price'),
    hdrAgencyLabel: document.getElementById('hdr-agency-label'),
    hdrAgencyPrice: document.getElementById('hdr-agency-price'),
    btnShare: document.getElementById('btn-share'),
    shareBtnLabel: document.getElementById('share-btn-label'),

    storyCard: document.getElementById('story-card'),
    storyStepIndex: document.getElementById('story-step-index'),
    storyTitle: document.getElementById('story-title'),
    storyDates: document.getElementById('story-dates'),
    storyLeg: document.getElementById('story-leg'),
    storyDesc: document.getElementById('story-desc'),
    storyMarina: document.getElementById('story-marina'),
    storyCostVal: document.getElementById('story-cost-val'),
    storyNote: document.getElementById('story-note'),
    storyClose: document.getElementById('story-close'),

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
    el.storyCard.hidden = !visible;
    el.mapStage.classList.toggle('has-story', visible);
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
    let intlMin = state.flightClass === 'premium' ? 3700 : 2100;
    let intlMax = state.flightClass === 'premium' ? 4900 : 2850;
    let intlNote = 'Zurigo/Milano A/R multi-city';

    if (activeIds.length === 0) {
      intlMin = 0;
      intlMax = 0;
      intlNote = 'Nessuna tappa attiva';
    } else {
      const first = activeIds[0];
      const last = activeIds[activeIds.length - 1];
      if (!majorHubs.has(first)) {
        intlMin += 170;
        intlMax += 260;
      }
      if (!majorHubs.has(last)) {
        intlMin += 170;
        intlMax += 260;
      }
      if (first === 'sao_paulo' || last === 'sao_paulo') {
        intlMin -= 100;
        intlMax -= 140;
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

    let nonFullBoardNights = 0;
    activeIds.forEach((id) => {
      if (id !== 'pantanal') nonFullBoardNights += state.nights[id];
    });
    const mealsMin = state.includeExtras && activeIds.length > 0 ? nonFullBoardNights * 55 : 0;
    const mealsMax = state.includeExtras && activeIds.length > 0 ? nonFullBoardNights * 85 : 0;
    const insuranceMin = state.includeExtras && activeIds.length > 0 ? 280 : 0;
    const insuranceMax = state.includeExtras && activeIds.length > 0 ? 440 : 0;

    const marketMin = intlMin + internalFlightsMin + landMin + mealsMin + insuranceMin;
    const marketMax = intlMax + internalFlightsMax + landMax + mealsMax + insuranceMax;
    const marketMid = (marketMin + marketMax) / 2;

    const agencyFlightsMin = (intlMin + internalFlightsMin) * 1.18;
    const agencyFlightsMax = (intlMax + internalFlightsMax) * 1.24;
    const agencyFee = activeIds.length > 0 ? 450 : 0;
    const agencyMin = agencyFlightsMin + agencyLandMin + mealsMin + insuranceMin + agencyFee;
    const agencyMax = agencyFlightsMax + agencyLandMax + mealsMax + insuranceMax + agencyFee + 300;
    const agencyMid = (agencyMin + agencyMax) / 2;

    return {
      activeIds,
      schedule,
      legs,
      totalNights,
      departure,
      returnDate: activeIds.length > 0 ? addDays(cursor, 1) : departure,
      intl: { min: intlMin, max: intlMax, mid: (intlMin + intlMax) / 2, note: intlNote },
      internalFlights: { min: internalFlightsMin, max: internalFlightsMax, mid: (internalFlightsMin + internalFlightsMax) / 2 },
      stopCosts,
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
  // Leaflet Map + Curved SVG Route Overlay + Animated Plane
  // ============================================================
  function initMap() {
    map = L.map('map', {
      center: [-18.5, -53.5],
      zoom: 4,
      minZoom: 3,
      maxZoom: 12,
      zoomControl: false,
      attributionControl: true
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    // Key-free Esri World Topo Map (warm editorial relief, rivers, borders, clear South America geography)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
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

    svgGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    svgOverlay.appendChild(svgGroup);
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

  function drawRouteArcs(trip) {
    if (!map || !trip) return;
    svgGroup.innerHTML = '';
    legLabelsLayer.clearLayers();

    if (trip.legs.length === 0) return;

    const topLeft = map.containerPointToLayerPoint([0, 0]);
    const size = map.getSize();
    L.DomUtil.setPosition(svgOverlay, topLeft);
    svgOverlay.setAttribute('width', size.x);
    svgOverlay.setAttribute('height', size.y);
    svgGroup.setAttribute('transform', `translate(${-topLeft.x}, ${-topLeft.y})`);

    trip.legs.forEach((leg, idx) => {
      const from = DATA.stops[leg.fromId];
      const to = DATA.stops[leg.toId];
      const p1 = map.latLngToLayerPoint([from.lat, from.lng]);
      const p2 = map.latLngToLayerPoint([to.lat, to.lng]);
      const pixelDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const ctrl = computeQuadraticControl(p1, p2);

      // Fixed pixel trim (~18px start, ~21px end) so arrowheads always land neatly outside 32px bubbles
      const tStart = Math.min(0.28, 18 / Math.max(pixelDist, 1));
      const tEnd = Math.max(0.72, 1 - 21 / Math.max(pixelDist, 1));
      const startPt = evalQuadratic(p1, ctrl, p2, tStart);
      const endPt = evalQuadratic(p1, ctrl, p2, tEnd);

      const isActiveLeg = state.focusedId === leg.toId;
      const isShuttle = leg.type === 'shuttle';

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${startPt.x} ${startPt.y} Q ${ctrl.x} ${ctrl.y} ${endPt.x} ${endPt.y}`);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', isActiveLeg ? '#3D2422' : isShuttle ? '#42593F' : '#9C5343');
      path.setAttribute('stroke-width', isActiveLeg ? '3.5' : '2.5');
      path.setAttribute('stroke-opacity', isActiveLeg ? '0.96' : '0.82');
      if (isShuttle) {
        path.setAttribute('stroke-dasharray', '6 5');
      }
      path.setAttribute(
        'marker-end',
        isActiveLeg ? 'url(#arrow-active)' : isShuttle ? 'url(#arrow-shuttle)' : 'url(#arrow-flight)'
      );
      svgGroup.appendChild(path);

      // Only draw leg pill when endpoints are far enough apart on screen to avoid marker collisions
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
          <div class="${classes.join(' ')}">
            <span class="pin-bubble">${isEnabled ? num : '×'}</span>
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

  function fitMapToActive(trip, animate = true) {
    const ids = trip.activeIds.length > 0 ? trip.activeIds : state.order;
    const coords = ids.map((id) => [DATA.stops[id].lat, DATA.stops[id].lng]);
    if (coords.length === 1) {
      map.flyTo(coords[0], 7, { duration: animate ? 0.65 : 0 });
    } else {
      map.fitBounds(coords, {
        paddingTopLeft: [56, 56],
        paddingBottomRight: [56, 82],
        animate,
        duration: 0.65
      });
    }
  }

  function clearPlaneAnimation() {
    if (planeAnimFrame) {
      cancelAnimationFrame(planeAnimFrame);
      planeAnimFrame = null;
    }
    if (planeCleanupTimer) {
      clearTimeout(planeCleanupTimer);
      planeCleanupTimer = null;
    }
    if (planeMarker) {
      map.removeLayer(planeMarker);
      planeMarker = null;
    }
  }

  function animatePlaneAlongLeg(fromId, toId, durationMs = 1100) {
    clearPlaneAnimation();

    const from = DATA.stops[fromId];
    const to = DATA.stops[toId];

    const makeIcon = (angleDeg) =>
      L.divIcon({
        className: 'plane-marker',
        html: `<svg width="24" height="24" viewBox="0 0 24 24" style="transform: rotate(${angleDeg + 90}deg);"><path fill="#3D2422" stroke="#FFFFFF" stroke-width="1.2" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

    planeMarker = L.marker([from.lat, from.lng], {
      icon: makeIcon(0),
      interactive: false,
      zIndexOffset: 900
    }).addTo(map);

    const startTime = performance.now();

    function frame(now) {
      if (!planeMarker) return;
      const rawT = Math.min(1, (now - startTime) / durationMs);
      const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      const p1 = map.latLngToLayerPoint([from.lat, from.lng]);
      const p2 = map.latLngToLayerPoint([to.lat, to.lng]);
      const ctrl = computeQuadraticControl(p1, p2);
      const pt = evalQuadratic(p1, ctrl, p2, t);
      const angle = evalQuadraticAngle(p1, ctrl, p2, t);
      const latLng = map.layerPointToLatLng(L.point(pt.x, pt.y));

      planeMarker.setLatLng(latLng);
      planeMarker.setIcon(makeIcon(angle));

      if (rawT < 1) {
        planeAnimFrame = requestAnimationFrame(frame);
      } else {
        planeAnimFrame = null;
        planeCleanupTimer = setTimeout(() => {
          if (planeMarker && !state.isPlaying) {
            map.removeLayer(planeMarker);
            planeMarker = null;
          }
          planeCleanupTimer = null;
        }, 650);
      }
    }

    planeAnimFrame = requestAnimationFrame(frame);
  }

  // ============================================================
  // Sequential Focus & Playback Engine
  // ============================================================
  function focusStop(id, fly = true, prevId = null) {
    if (endFitTimer) {
      clearTimeout(endFitTimer);
      endFitTimer = null;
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
    const sched = trip.schedule.get(id);
    const activeIds = trip.activeIds;
    const stepPos = activeIds.indexOf(id);
    state.playIndex = stepPos;

    el.storyStepIndex.textContent = `Tappa ${stepPos + 1} di ${activeIds.length} · ${stop.country}`;
    el.storyTitle.textContent = stop.name;
    el.storyDates.textContent = `${formatDateIT(sched.start)} · ${formatDateIT(sched.end)} 2027 · ${sched.nights} ${sched.nights === 1 ? 'notte' : 'notti'}`;

    const incomingLeg = trip.legs.find((l) => l.toId === id);
    const scale = displayScale();
    if (incomingLeg) {
      const fromName = DATA.stops[incomingLeg.fromId].shortName;
      el.storyLeg.textContent = `Arrivo da ${fromName} (${incomingLeg.fromCode} → ${incomingLeg.toCode}): ${incomingLeg.duration} (${incomingLeg.stopsLabel}) · circa ${fmtEur(incomingLeg.mid * scale)} ${state.perDivisor === 1 ? 'a testa' : 'in due'}`;
    } else {
      el.storyLeg.textContent = `Prima tappa dall'Europa (arrivo via ${stop.airportName} · ${stop.airport})`;
    }

    el.storyDesc.textContent = stop.getSummary(sched.nights);
    el.storyMarina.textContent = stop.marinaNote;
    const sc = trip.stopCosts.get(id);
    el.storyCostVal.textContent = `${fmtEur(sc.mid * scale)} ${state.perDivisor === 1 ? 'a testa' : 'in due'}`;
    el.storyNote.textContent = stop.tip;
    setStoryVisible(true);

    el.pbProgressText.textContent = `Tappa ${stepPos + 1} di ${activeIds.length}`;

    renderMapMarkers(trip);
    drawRouteArcs(trip);
    highlightFocusedRow(id);

    if (fly) {
      if (prevId && DATA.stops[prevId]) {
        const pFrom = DATA.stops[prevId];
        map.once('moveend', () => {
          if (state.focusedId === id) {
            animatePlaneAlongLeg(prevId, id, 1050);
          }
        });
        map.flyToBounds(
          [
            [pFrom.lat, pFrom.lng],
            [stop.lat, stop.lng]
          ],
          { padding: [86, 86], maxZoom: 6, duration: 0.6 }
        );
      } else {
        clearPlaneAnimation();
        map.flyTo([stop.lat, stop.lng], Math.min(6, stop.zoom), { duration: 0.65 });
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
    const trip = lastTrip || computeTrip();
    const ids = trip.activeIds;
    if (ids.length === 0) return;

    state.isPlaying = true;
    updatePlaybackButtons();

    let idx = state.focusedId ? ids.indexOf(state.focusedId) : -1;
    if (idx < 0 || idx >= ids.length - 1) {
      focusStop(ids[0], true, null);
    }

    const advance = () => {
      if (!state.isPlaying) return;
      const active = getActiveIds();
      const cur = active.indexOf(state.focusedId);
      if (cur >= 0 && cur < active.length - 1) {
        const nextId = active[cur + 1];
        focusStop(nextId, true, active[cur]);
        playTimer = setTimeout(advance, 3200);
      } else {
        stopPlayback();
        endFitTimer = setTimeout(() => {
          endFitTimer = null;
          if (!state.isPlaying && lastTrip) {
            state.focusedId = null;
            setStoryVisible(false);
            renderAll(false);
            fitMapToActive(lastTrip, true);
          }
        }, 1800);
      }
    };

    playTimer = setTimeout(advance, 2600);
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
  }

  function updatePlaybackButtons() {
    el.btnPlay.classList.toggle('is-playing', state.isPlaying);
    el.iconPlay.hidden = state.isPlaying;
    el.iconPause.hidden = !state.isPlaying;
    el.playLabel.textContent = state.isPlaying ? 'Pausa' : 'Riproduci viaggio';
    el.dockPlayBtn.textContent = state.isPlaying ? 'Pausa' : 'Riproduci';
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
    if (state.focusedId && state.enabled.has(state.focusedId)) {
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
    if (state.focusedId && state.enabled.has(state.focusedId)) {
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
    if (state.focusedId && state.enabled.has(state.focusedId)) {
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
    if (state.focusedId && state.enabled.has(state.focusedId)) {
      focusStop(state.focusedId, false);
    }
  }

  function applyPreset(presetKey) {
    const p = DATA.presets[presetKey];
    if (!p) return;
    stopPlayback();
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

          <span class="stop-order-num">${isEnabled ? activePos : '×'}</span>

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
          <span>${isEnabled ? 'Alloggio, transfer e attività stimate' : 'Esclusa dal calcolo'}</span>
          <span class="stop-cost-amount">${costText}</span>
        </div>
      `;

      const infoEl = li.querySelector('.stop-info');
      infoEl.addEventListener('click', () => {
        if (state.enabled.has(id)) {
          stopPlayback();
          focusStop(id, true);
        }
      });
      infoEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (state.enabled.has(id)) {
            stopPlayback();
            focusStop(id, true);
          }
        }
      });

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
            html: `<strong>Lençóis Maranhenses dal ${formatDateIT(sched.start)}:</strong> tempismo ideale per settembre, trovate ancora le lagune principali piene con molta meno folla rispetto ad agosto.`
          });
        } else {
          alerts.push({
            good: false,
            html: `<strong>Attenzione alle lagune di Lençóis (${formatDateIT(sched.start)}):</strong> nella seconda metà di settembre l'acqua cala velocemente. Conviene spostarla tra le prime tappe.`
          });
        }
      }

      if (state.enabled.has('pantanal') && state.pantanalTier !== 'ecolodge' && state.nights.pantanal < 3) {
        alerts.push({
          good: false,
          html: '<strong>Pantanal a Porto Jofre con solo 2 notti:</strong> da Cuiabá servono 5-6 ore di sterrato a tratta. Portatelo a 3 notti oppure scegliete l\'eco-lodge classico più vicino.'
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

      if (state.includeExtras) {
        rows.push({
          label: 'Pasti liberi e assicurazione top',
          detail: 'Pranzi/cene fuori dai lodge più polizza medico-annullamento',
          val: `${fmtEur(trip.extras.min * scale)} - ${fmtEur(trip.extras.max * scale)}`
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

    if (!state.focusedId) {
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
        if (state.focusedId && state.enabled.has(state.focusedId)) {
          focusStop(state.focusedId, false);
        }
      });
    });

    el.optPantanal.addEventListener('change', (e) => {
      state.pantanalTier = e.target.value;
      renderAll(true);
      if (state.focusedId === 'pantanal') focusStop('pantanal', false);
    });

    el.optSp.addEventListener('change', (e) => {
      state.spMode = e.target.value;
      renderAll(true);
      if (state.focusedId === 'sao_paulo') focusStop('sao_paulo', false);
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
      state.focusedId = null;
      setStoryVisible(false);
      renderAll(false);
      fitMapToActive(lastTrip, true);
    });

    el.storyClose.addEventListener('click', () => {
      stopPlayback();
      state.focusedId = null;
      setStoryVisible(false);
      renderAll(false);
    });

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
