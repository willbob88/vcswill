/* ==========================================================================
   VERMONT CREATURE SCHOOL — UNIFIED 4-PILLAR GEO ZONE ARENA
   Single-Location Geography RPG Suite:
     - Pillar 1: Daily Voyage (Shared UTC date seed — 5-round flagship)
     - Pillar 2: Expedition Modes (Silhouette Voyager, Heat-Globe Deduction,
                 Border Bridge BFS, Matrix Guild 3x3, True Bearing, Trade Winds)
     - Pillar 3: Atlas Drills (FSRS Spaced Repetition Weak-Spot Radar, 5 Flavors,
                 10 Regional Packs incl. Vermont & New England, Study/Explore Atlas)
     - Pillar 4: Time & Place Relic (History-Geo Bridge + Bordering Partial Credit)
   Features:
     - Interactive 3D Orthographic Globe + Equal-Earth Flat Projection toggle
     - Microstate & Island Hit-Box Rescue (32px desktop / 44px touch beacons)
     - Antimeridian (±180°) safe great-circle arcs
     - Dual-GPU Context Protection (Low-Yield Overlay Mode on GlobalFXStage)
     - Live Terrapin-Atlas Dock, Fog-of-War Atlas, Biome Skins, FSRS tuples
   ========================================================================== */
import { loadGeoDataset } from "./geo/geoLoader.js?v=17";
import {
  BG_LAND_D,
  ANTARCTICA_D,
  COUNTRY_POLYGONS,
  CAMERA_PRESETS,
  projectEqualEarth,
  getGlobeGeoRings
} from "./geo/geoVectorAtlas.js?v=19";
import {
  distanceKm,
  kmToMiles,
  bearingDeg,
  bearingVarianceDeg,
  bearingToArrow,
  interpolateGreatCircle,
  bfsBorderPath,
  heatColorOklch,
  getUtcDateKey,
  createSeededRng,
  matchMatrixRule
} from "./geo/geoMath.js";
import {
  ensureGeoProgress,
  normalizeIso3,
  markCountryIlluminated,
  recordFsrsReview,
  getWeakSpotQueue,
  getFogOfWarStats,
  getGeoContinentProgress,
  getGeoSanctuaryPedestalTier,
  getGradeGeoStandards,
  getTargetDiminishingFactor
} from "./geo/geoFsrs.js?v=29";
import {
  getCreatureMeta,
  evaluateCreatureEvolution,
  getCreatureDisplayName,
  getSubfieldRelic,
  resolveCreaturePrestige,
  GEO_BIOME_SKINS
} from "./ss-creatures.js?v=29";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const RESET_ICON_SVG = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`;

/* Color-blind-safe thermal scale (Blue -> Cyan -> Gold -> Orange -> Red -> Exact Emerald) */
function thermalColor(km) {
  if (km <= 0) return "#4ade80";
  if (km <= 1200) return "#ef4444";
  if (km <= 2800) return "#f97316";
  if (km <= 5800) return "#facc15";
  if (km <= 9800) return "#22d3ee";
  return "#3b82f6";
}

function thermalLabel(km) {
  if (km <= 0) return "🎯 EXACT";
  if (km <= 1200) return "🔥 Scorching";
  if (km <= 2800) return "🟠 Hot";
  if (km <= 5800) return "🟡 Warm";
  if (km <= 9800) return "🧊 Cool";
  return "❄️ Freezing";
}

const DAILY_LB_KEY = "vcs_geo_daily_lb_v1";

function loadDailyLeaderboard(dateKey) {
  try {
    const all = JSON.parse(localStorage.getItem(DAILY_LB_KEY) || "{}");
    return Array.isArray(all[dateKey]) ? all[dateKey] : [];
  } catch { return []; }
}

function recordDailyLeaderboard(dateKey, name, score) {
  try {
    const all = JSON.parse(localStorage.getItem(DAILY_LB_KEY) || "{}");
    const list = Array.isArray(all[dateKey]) ? all[dateKey] : [];
    const existing = list.find((r) => r.name === name);
    if (existing) existing.score = Math.max(existing.score, score);
    else list.push({ name, score });
    list.sort((a, b) => b.score - a.score);
    all[dateKey] = list.slice(0, 12);
    localStorage.setItem(DAILY_LB_KEY, JSON.stringify(all));
  } catch { /* ignore */ }
}

/* 3D Orthographic Globe Projector with zoom + exact front-hemisphere polygon clipping */
function projectGlobePoint(lon, lat, rotLon, rotLat, w, h, zoom = 1) {
  const rad = Math.PI / 180;
  const lam = lon * rad, phi = lat * rad;
  const lam0 = rotLon * rad, phi0 = rotLat * rad;
  const dLam = lam - lam0;
  const cosPhi = Math.cos(phi), sinPhi = Math.sin(phi);
  const cosPhi0 = Math.cos(phi0), sinPhi0 = Math.sin(phi0);
  const cosC = sinPhi0 * sinPhi + cosPhi0 * cosPhi * Math.cos(dLam);
  const r = Math.min(w, h) * 0.44 * zoom;
  const x = w * 0.5 + r * cosPhi * Math.sin(dLam);
  const y = h * 0.5 - r * (cosPhi0 * sinPhi - sinPhi0 * cosPhi * Math.cos(dLam));
  return { x, y, visible: cosC >= 0, cosC };
}

function projectGlobeRingsToPath(rings, rotLon, rotLat, w, h, zoom = 1) {
  if (!rings || !rings.length) return "";
  const rad = Math.PI / 180;
  const lam0 = rotLon * rad, phi0 = rotLat * rad;
  const cosPhi0 = Math.cos(phi0), sinPhi0 = Math.sin(phi0);
  const cx = w * 0.5, cy = h * 0.5;
  const r = Math.min(w, h) * 0.44 * zoom;
  const parts = [];

  for (let ri = 0; ri < rings.length; ri++) {
    const ring = rings[ri];
    const n = ring.length;
    if (n < 3) continue;
    const verts = new Array(n);
    let anyFront = false;
    for (let i = 0; i < n; i++) {
      const lam = ring[i][0] * rad;
      const phi = ring[i][1] * rad;
      const dLam = lam - lam0;
      const cosPhi = Math.cos(phi), sinPhi = Math.sin(phi);
      const vx = cosPhi * Math.sin(dLam);
      const vy = cosPhi0 * sinPhi - sinPhi0 * cosPhi * Math.cos(dLam);
      const vz = sinPhi0 * sinPhi + cosPhi0 * cosPhi * Math.cos(dLam);
      if (vz >= 0) anyFront = true;
      verts[i] = [vx, vy, vz];
    }
    if (!anyFront) continue;

    /* Sutherland-Hodgman clip against z >= 0 plane */
    const clipped = [];
    for (let i = 0; i < n; i++) {
      const a = verts[i];
      const b = verts[(i + 1) % n];
      const aIn = a[2] >= 0;
      const bIn = b[2] >= 0;
      if (aIn) {
        clipped.push([a[0], a[1], false]);
      }
      if (aIn !== bIn) {
        const t = a[2] / (a[2] - b[2] || 1e-9);
        let ix = a[0] + (b[0] - a[0]) * t;
        let iy = a[1] + (b[1] - a[1]) * t;
        const len = Math.hypot(ix, iy) || 1;
        ix /= len;
        iy /= len;
        clipped.push([ix, iy, true]);
      }
    }
    if (clipped.length < 3) continue;

    let d = "";
    for (let i = 0; i < clipped.length; i++) {
      const p = clipped[i];
      const prev = clipped[(i - 1 + clipped.length) % clipped.length];
      /* Smoothly hug the spherical limb between consecutive horizon intersection points */
      if (i > 0 && p[2] && prev[2]) {
        let a1 = Math.atan2(prev[1], prev[0]);
        let a2 = Math.atan2(p[1], p[0]);
        let diff = a2 - a1;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) > 0.14 && Math.abs(diff) < Math.PI * 0.92) {
          const steps = Math.max(2, Math.min(10, Math.ceil(Math.abs(diff) / 0.18)));
          for (let s = 1; s < steps; s++) {
            const ang = a1 + (diff * s) / steps;
            const ax = (cx + r * Math.cos(ang)).toFixed(1);
            const ay = (cy - r * Math.sin(ang)).toFixed(1);
            d += `L${ax} ${ay}`;
          }
        }
      }
      const sx = (cx + r * p[0]).toFixed(1);
      const sy = (cy - r * p[1]).toFixed(1);
      d += (i === 0 ? "M" : "L") + sx + " " + sy;
    }
    parts.push(d + "Z");
  }
  return parts.join("");
}

export function mountGeoArena(hostEl, { profile, preset, onGeoComplete, onOpenSanctum, onLaunchClassicGeo }) {
  const engine = window.VCS_CREATURE_ENGINE;
  ensureGeoProgress(profile);

  /* Dual-GPU Context Protection: pause heavy ambient aurora shaders beneath map */
  window.VCS_FX_STAGE?.setLowYieldMode(true);
  window.VCS_FX_STAGE?.setBiomeAtmosphere(profile.creatures?.geo?.biomeSkin || "default");

  let dataset = null;
  let loadError = null;
  /* Phase 3 Premier Overhaul: GeoZone ALWAYS opens directly on the Interactive World Map (never Heat Maps) */
  let pillar = preset?.pillar || "atlas";
  let expeditionMode = preset?.expeditionMode || "heatglobe"; // heatglobe | silhouette | borderbridge | matrix | bearing | tradewinds
  let atlasFlavor = preset?.flavor || "find"; // find | name | flag | capital | physical | vermont | explore
  let atlasRegion = preset?.region || "world";
  let repairWeakSpots = Boolean(preset?.repairWeakSpots);
  let speedSprint = false;
  let projection = "atlas"; // "atlas" (Natural Earth Equal-Earth Choropleth) | "globe" (3D Orthographic)
  let showMasteryOverlay = true;
  let cam = { x: 0, y: 0, w: 1000, h: 500, preset: "world" };
  let rotLon = 12;
  let rotLat = 18;
  let globeZoom = 1.0;
  let roundStreak = 0;
  let perkUsedThisRound = false;
  let perkHintText = "";
  let inspectedCountry = null;
  let justIlluminatedIso3 = null;
  let lastMapOpts = {};

  /* Mode-specific runtime state */
  let dailyState = null;
  let silState = null;
  let heatState = null;
  let bridgeState = null;
  let matrixState = null;
  let bearingState = null;
  let tradeState = null;
  let atlasState = null;
  let relicState = null;

  function clampCamera(nextX, nextY, nextW, nextH) {
    const w = Math.max(155, Math.min(1000, nextW));
    const h = Math.max(77.5, Math.min(500, nextH));
    const x = Math.max(0, Math.min(1000 - w, nextX));
    const y = Math.max(0, Math.min(500 - h, nextY));
    return { x, y, w, h };
  }

  function applyCameraPreset(presetId) {
    const found = CAMERA_PRESETS.find((p) => p.id === presetId) || CAMERA_PRESETS[0];
    const [x, y, w, h] = found.vb;
    cam = { ...clampCamera(x, y, w, h), preset: found.id };
    if (found.globe) {
      rotLon = found.globe.lon;
      rotLat = found.globe.lat;
      globeZoom = found.globe.zoom;
    }
  }

  function reactTerrapin(kind) {
    const svg = hostEl.querySelector(".ss-geo-terrapin svg");
    if (svg && engine) engine.triggerCreatureReaction(svg);
    if (engine) engine.playSfx(kind || "hit");
  }

  function triggerIlluminateFeedback(iso3, clickPt = null) {
    if (!iso3) return;
    justIlluminatedIso3 = iso3;
    const fx = window.VCS_FX_STAGE;
    if (fx) {
      let cx = clickPt?.x;
      let cy = clickPt?.y;
      if (typeof cx !== "number" || typeof cy !== "number") {
        const rect = hostEl.querySelector("#vcs-geo-globe")?.getBoundingClientRect();
        if (rect) {
          cx = rect.left + rect.width * 0.5;
          cy = rect.top + rect.height * 0.48;
        }
      }
      if (typeof cx === "number" && typeof cy === "number") {
        if (typeof fx.triggerCountryIlluminateBurst === "function") {
          fx.triggerCountryIlluminateBurst(cx, cy, 0x2dd4bf);
        } else if (typeof fx.triggerPinSonar === "function") {
          fx.triggerPinSonar(cx, cy, 98);
        }
      }
    }
  }

  function emitReward({ targetId, activityKey, bloomLevel, rightCount, totalCount, isBounty = false, biomeUnlock = null, clickPt = null }) {
    const canonicalIso3 = targetId ? normalizeIso3(targetId, dataset) : null;
    const dim = targetId ? getTargetDiminishingFactor(profile, canonicalIso3 || targetId) : { mult: 1, label: null };
    if (targetId) {
      recordFsrsReview(profile, canonicalIso3 || targetId, rightCount > 0 ? (roundStreak >= 3 ? 4 : 3) : 1, Date.now(), {
        grade: profile.grade || "8",
        dataset
      });
    }
    let illumResult = null;
    if (rightCount > 0 && canonicalIso3) {
      illumResult = markCountryIlluminated(profile, canonicalIso3, profile.grade || "8", dataset);
      triggerIlluminateFeedback(canonicalIso3, clickPt);
    }
    const gradeStd = getGradeGeoStandards(profile.grade || "8");
    const continentProg = getGeoContinentProgress(profile, dataset);
    const baseXp = Math.round(40 * dim.mult);
    const bonusCoins = isBounty && rightCount > 0 ? 50 : 0;
    onGeoComplete({
      activityKey: activityKey || `geo_${pillar}_${atlasFlavor}`,
      bloomLevel: bloomLevel || 3,
      rightCount,
      totalCount,
      baseXp: Math.max(8, baseXp),
      baseCoins: Math.round(22 * dim.mult) + bonusCoins,
      biomeUnlock: rightCount > 0 ? biomeUnlock : null,
      illuminatedIso3: illumResult?.iso3 || null,
      newlyIlluminated: Boolean(illumResult?.newlyIlluminated),
      completedContinents: continentProg.completedContinents,
      standardsAlignments: gradeStd.alignments
    });
  }

  function pickRegionCountries(regionKey) {
    if (!dataset) return [];
    if (regionKey === "world") return dataset.countries;
    return dataset.countries.filter((c) =>
      c.continent.toLowerCase() === regionKey || (c.regions || []).includes(regionKey)
    );
  }

  function initSilhouette(forcedCountry) {
    const pool = dataset.countries.filter((c) => c.area_km2 > 15000);
    const target = forcedCountry || pool[Math.floor(Math.random() * pool.length)];
    perkUsedThisRound = false; perkHintText = "";
    silState = { target, guesses: [], solved: false, failed: false, bonusStep: 0, bonusDone: false, rotateHard: false };
  }

  function initHeatGlobe() {
    const target = dataset.countries[Math.floor(Math.random() * dataset.countries.length)];
    perkUsedThisRound = false; perkHintText = "";
    heatState = { target, guesses: [], closestKm: Infinity, solved: false };
  }

  function initBorderBridge() {
    const pairs = [["FRA","POL"],["ESP","ITA"],["USA","PAN"],["EGY","ZAF"],["CHN","TUR"],["DEU","GRC"],["BRA","CHL"],["IND","VNM"]];
    const [a, b] = pairs[Math.floor(Math.random() * pairs.length)];
    const optimal = bfsBorderPath(dataset.byIso3, a, b) || [a, b];
    perkUsedThisRound = false; perkHintText = "";
    bridgeState = { start: a, end: b, optimal, chain: [a], solved: false };
  }

  function initMatrix() {
    const tpl = dataset.matrixPool[Math.floor(Math.random() * dataset.matrixPool.length)];
    matrixState = { tpl, cells: {}, selectedCell: null, totalScore: 0, completedCount: 0 };
  }

  function initBearing(forcedA, forcedB) {
    const list = dataset.countries;
    const a = forcedA || list[Math.floor(Math.random() * list.length)];
    let b = forcedB || list[Math.floor(Math.random() * list.length)];
    while (b.iso_a3 === a.iso_a3) b = list[Math.floor(Math.random() * list.length)];
    const trueDeg = bearingDeg(a.point_on_feature, b.point_on_feature);
    rotLon = a.point_on_feature[0];
    rotLat = Math.max(-45, Math.min(45, a.point_on_feature[1]));
    bearingState = { a, b, trueDeg, guessDeg: 90, locked: false, variance: null, arc: [] };
  }

  function initTradeWinds(forcedCountry) {
    const pool = dataset.countries.filter((c) => dataset.indicators[c.iso_a3]?.gdp_per_capita != null);
    const target = forcedCountry || pool[Math.floor(Math.random() * pool.length)];
    const options = [target];
    while (options.length < 4) {
      const cand = pool[Math.floor(Math.random() * pool.length)];
      if (!options.some((o) => o.iso_a3 === cand.iso_a3)) options.push(cand);
    }
    options.sort(() => Math.random() - 0.5);
    tradeState = { target, ind: dataset.indicators[target.iso_a3], options, answered: null };
  }

  function initAtlasDrill() {
    if (atlasFlavor === "physical") {
      const target = dataset.physicalFeatures[Math.floor(Math.random() * dataset.physicalFeatures.length)];
      const opts = [target, ...dataset.physicalFeatures.filter((f) => f.id !== target.id).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
      atlasState = { kind: "physical", target, options: opts, answered: null };
      return;
    }
    if (atlasFlavor === "vermont") {
      const target = dataset.vermontLocal[Math.floor(Math.random() * dataset.vermontLocal.length)];
      const opts = [target, ...dataset.vermontLocal.filter((f) => f.id !== target.id).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
      projection = "flat";
      atlasState = { kind: "vermont", target, options: opts, answered: null };
      return;
    }
    const pool = pickRegionCountries(atlasRegion);
    const weakIds = repairWeakSpots ? getWeakSpotQueue(profile, pool.map((c) => c.iso_a3)) : [];
    const target = (weakIds.length && dataset.byIso3.get(weakIds[0])) || pool[Math.floor(Math.random() * pool.length)] || dataset.countries[0];
    const opts = [target, ...pool.filter((c) => c.iso_a3 !== target.iso_a3).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
    rotLon = target.point_on_feature[0];
    rotLat = Math.max(-45, Math.min(45, target.point_on_feature[1]));
    atlasState = { kind: atlasFlavor, target, options: opts, answered: null, isWeakRepair: repairWeakSpots };
  }

  function initRelic(forcedRelic) {
    const target = forcedRelic || dataset.historicalRelics[Math.floor(Math.random() * dataset.historicalRelics.length)];
    const cObj = dataset.byIso3.get(target.iso_a3) || dataset.countries[0];
    const neighbors = (cObj.borders || []).map((id) => dataset.byIso3.get(id)).filter(Boolean);
    const distractors = dataset.countries.filter((c) => c.iso_a3 !== cObj.iso_a3 && !neighbors.some((n) => n.iso_a3 === c.iso_a3)).sort(() => Math.random() - 0.5);
    const options = [cObj, ...(neighbors.slice(0, 1)), ...distractors].slice(0, 4).sort(() => Math.random() - 0.5);
    relicState = { relic: target, targetCountry: cObj, options, eraGuess: 1500, answered: null, score: 0 };
  }

  function initDailyVoyage() {
    const dateKey = getUtcDateKey();
    const rng = createSeededRng(`vcs-daily-voyage-${dateKey}`);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const c1 = pick(dataset.countries.filter((c) => c.area_km2 > 20000));
    const c2 = pick(dataset.countries);
    const c3a = pick(dataset.countries);
    let c3b = pick(dataset.countries);
    if (c3b.iso_a3 === c3a.iso_a3) c3b = dataset.countries[0];
    const c4 = pick(dataset.countries.filter((c) => dataset.indicators[c.iso_a3]?.gdp_per_capita != null));
    const r5 = pick(dataset.historicalRelics);
    dailyState = {
      dateKey,
      step: 0,
      totalScore: 0,
      completed: false,
      rounds: [
        { type: "silhouette", label: "1. Silhouette", target: c1 },
        { type: "pin", label: "2. Borderless Pin", target: c2 },
        { type: "bearing", label: "3. True Bearing", a: c3a, b: c3b },
        { type: "trade", label: "4. Trade Clues", target: c4 },
        { type: "relic", label: "5. Time & Place Relic", relic: r5 }
      ]
    };
    loadDailyStep(0);
  }

  function loadDailyStep(idx) {
    const r = dailyState.rounds[idx];
    if (!r) return;
    if (r.type === "silhouette") initSilhouette(r.target);
    else if (r.type === "pin") { atlasFlavor = "find"; initAtlasDrill(); atlasState.target = r.target; }
    else if (r.type === "bearing") initBearing(r.a, r.b);
    else if (r.type === "trade") initTradeWinds(r.target);
    else if (r.type === "relic") initRelic(r.relic);
  }

  function renderGlobeSvg({
    highlightIso3 = [],
    heatMap = {},
    arcPts = [],
    candidateIso3 = [],
    mode = "explore", /* "heat" | "explore" | "quiz" | "bridge" | "bearing" */
    allowHoverNames = true,
    interactive = true
  } = {}) {
    lastMapOpts = { highlightIso3, heatMap, arcPts, candidateIso3, mode, allowHoverNames, interactive };
    const sp = ensureGeoProgress(profile, dataset);
    const masteredSet = new Set(sp.geoZoneMastery?.illuminatedCountries || sp.geoMastered || []);
    const highlightSet = new Set(highlightIso3);
    const candidateSet = new Set(candidateIso3);
    const countries = dataset?.countries || [];
    const byIso2 = new Map();
    for (const c of countries) {
      if (c.iso_a2) byIso2.set(c.iso_a2.toUpperCase(), c);
    }

    const useAtlas = projection !== "globe";
    const zoom = useAtlas ? (1000 / Math.max(155, cam.w)) : globeZoom;
    const invScale = 1 / Math.sqrt(Math.max(0.8, zoom));

    /* Regional Camera Preset Toolbar (placed cleanly ABOVE the map canvas so nothing covers Europe/Caribbean) */
    const cameraBar = `
      <div class="vcs-map-cam-bar" role="toolbar" aria-label="Map Region Quick Zoom">
        ${CAMERA_PRESETS.map((p) => `
          <button type="button" class="vcs-cam-pill ${cam.preset === p.id ? "is-active" : ""}" data-map-cam="${p.id}">
            ${p.icon} ${p.label}
          </button>
        `).join("")}
        <button type="button" class="vcs-cam-pill ${showMasteryOverlay ? "is-active" : ""}" id="geo-toggle-mastery" title="Toggle Permanent Illuminated Countries Layer">
          ✨ Illuminated (${masteredSet.size})
        </button>
      </div>
    `;

    let mapBody = "";
    let svgViewBox = `${cam.x.toFixed(1)} ${cam.y.toFixed(1)} ${cam.w.toFixed(1)} ${cam.h.toFixed(1)}`;

    if (useAtlas) {
      /* 1. Equal-Earth Ocean + Clean Graticule + Natural Earth 110m World Landmass */
      const gratLines = [];
      for (let lat = -60; lat <= 60; lat += 30) {
        const pts = [];
        for (let lon = -180; lon <= 180; lon += 15) {
          const [gx, gy] = projectEqualEarth(lon, lat);
          pts.push(`${gx},${gy}`);
        }
        gratLines.push(`<polyline points="${pts.join(" ")}" fill="none" stroke="rgba(148,163,184,0.11)" stroke-width="${(0.8 * invScale).toFixed(2)}"/>`);
      }
      for (let lon = -150; lon <= 150; lon += 30) {
        const pts = [];
        for (let lat = -75; lat <= 75; lat += 15) {
          const [gx, gy] = projectEqualEarth(lon, lat);
          pts.push(`${gx},${gy}`);
        }
        gratLines.push(`<polyline points="${pts.join(" ")}" fill="none" stroke="rgba(148,163,184,0.10)" stroke-width="${(0.75 * invScale).toFixed(2)}"/>`);
      }

      /* 2. 45 Major Natural Earth Country Choropleth Polygons — Permanent Illumination Glow in ALL World Map Views! */
      const polyMarkup = [];
      const polyIso3Set = new Set();
      for (const [iso2, geom] of Object.entries(COUNTRY_POLYGONS)) {
        const c = byIso2.get(iso2);
        if (!c) continue;
        polyIso3Set.add(c.iso_a3);
        const heat = heatMap[c.iso_a3];
        const isHi = highlightSet.has(c.iso_a3);
        const isMastered = showMasteryOverlay && mode !== "heat" && masteredSet.has(c.iso_a3);
        const fill = heat
          ? heat
          : isHi
            ? (isMastered ? "#34d399" : "#fde047")
            : isMastered
              ? "url(#vcs-illum-grad)"
              : "rgba(30, 58, 95, 0.46)";
        const stroke = (heat || isHi)
          ? "#ffffff"
          : isMastered
            ? "#5eead4"
            : "rgba(148, 163, 184, 0.34)";
        const sw = ((heat || isHi) ? 1.55 : isMastered ? 1.15 : 0.65) * invScale;
        polyMarkup.push(
          `<path d="${geom.d}" class="vcs-map-poly ${isMastered ? "is-illuminated" : ""}" ${isMastered ? 'data-illuminated="true"' : ""} fill="${fill}" stroke="${stroke}" stroke-width="${sw.toFixed(2)}" ${interactive ? `data-globe-iso="${c.iso_a3}" data-hover-name="${esc(c.name)}" data-hover-sub="${esc(c.subregion || c.continent)}"` : ""}/>`
        );
      }

      /* 3. Permanent Illuminated Beacons (153 non-polygon nations) + Click-Assist Microstate Hitboxes */
      const pinMarkup = [];
      for (const c of countries) {
        const hasPoly = polyIso3Set.has(c.iso_a3);
        const heat = heatMap[c.iso_a3];
        const isHi = highlightSet.has(c.iso_a3);
        const isCand = candidateSet.has(c.iso_a3);
        const isMastered = showMasteryOverlay && mode !== "heat" && masteredSet.has(c.iso_a3);
        const isJustLit = justIlluminatedIso3 === c.iso_a3 && mode !== "heat";

        let showVisiblePin = false;
        let showSilentHit = false;
        if (isHi || heat) {
          showVisiblePin = !hasPoly || isHi;
        } else if (isMastered && !hasPoly) {
          /* Permanently illuminated beacon for all 153 non-polygon nations — never hidden or culled! */
          showVisiblePin = true;
        } else if (mode === "heat") {
          showVisiblePin = !hasPoly && zoom >= 2.4 && (c.area_km2 >= 5000 || zoom >= 3.6);
          showSilentHit = !hasPoly && !showVisiblePin && interactive;
        } else if (mode === "quiz") {
          /* Keep unmastered quiz candidates unspoiled while keeping generous clickable microstate hitboxes */
          showVisiblePin = false;
          showSilentHit = !hasPoly && interactive;
        } else if (mode === "explore") {
          if (!hasPoly) {
            if (zoom >= 3.2) showVisiblePin = true;
            else if (zoom >= 1.9) showVisiblePin = c.area_km2 >= 12000;
            else showVisiblePin = c.area_km2 >= 140000;
            showSilentHit = !showVisiblePin && interactive;
          }
        }
        if (!showVisiblePin && !showSilentHit && !isJustLit) continue;

        const [px, py] = projectEqualEarth(c.point_on_feature[0], c.point_on_feature[1]);
        if (px < cam.x - 20 || px > cam.x + cam.w + 20 || py < cam.y - 20 || py > cam.y + cam.h + 20) continue;

        const hitR = Math.max(8.0, (isCand ? 13.5 : 10.5) * invScale);
        if (isJustLit) {
          pinMarkup.push(`<circle cx="${px}" cy="${py}" r="${(10.5 * invScale).toFixed(1)}" fill="none" stroke="#5eead4" stroke-width="${(2.2 * invScale).toFixed(2)}" class="vcs-illum-pulse-ring" pointer-events="none"/>`);
        }
        if (showVisiblePin) {
          const baseR = isHi ? 6.2 : heat ? 5.6 : isMastered ? 4.4 : 3.2;
          const r = Math.max(2.4, baseR * invScale);
          const fill = heat || (isHi ? "#fde047" : isMastered ? "#2dd4bf" : "#94a3b8");
          const stroke = (isHi || heat || isMastered) ? "#ffffff" : "#07111e";
          if (heat || isHi || isMastered) {
            pinMarkup.push(`<circle cx="${px}" cy="${py}" r="${(r * 2.25).toFixed(1)}" fill="${fill}" opacity="${isMastered ? "0.34" : "0.26"}" pointer-events="none"/>`);
          }
          pinMarkup.push(
            `<circle cx="${px}" cy="${py}" r="${r.toFixed(1)}" class="vcs-map-beacon ${isMastered ? "is-illuminated" : ""}" ${isMastered ? `data-illuminated="true" data-beacon-iso="${c.iso_a3}"` : ""} fill="${fill}" stroke="${stroke}" stroke-width="${(1.15 * invScale).toFixed(2)}" pointer-events="none"/>`
          );
        }
        if (interactive && !hasPoly) {
          pinMarkup.push(
            `<circle cx="${px}" cy="${py}" r="${hitR.toFixed(1)}" fill="transparent" class="vcs-map-hit" ${isMastered ? 'data-illuminated="true"' : ""} data-globe-iso="${c.iso_a3}" data-hover-name="${esc(c.name)}" data-hover-sub="${esc(c.subregion || c.continent)}"/>`
          );
        }
      }

      /* 4. Antimeridian-safe Great-Circle Geodesic Arc */
      let arcSvg = "";
      if (arcPts.length > 1) {
        const segs = [];
        let cur = [];
        for (let i = 0; i < arcPts.length; i++) {
          const [ax, ay] = projectEqualEarth(arcPts[i][0], arcPts[i][1]);
          if (cur.length && Math.hypot(ax - cur[cur.length - 1][0], ay - cur[cur.length - 1][1]) > 220) {
            if (cur.length > 1) segs.push(cur.map((q) => q.join(",")).join(" "));
            cur = [[ax, ay]];
          } else {
            cur.push([ax, ay]);
          }
        }
        if (cur.length > 1) segs.push(cur.map((q) => q.join(",")).join(" "));
        arcSvg = segs.map((pts) => `<polyline points="${pts}" fill="none" stroke="#fde047" stroke-width="${(2.8 * invScale).toFixed(2)}" stroke-dasharray="${(7 * invScale).toFixed(1)} ${(4.5 * invScale).toFixed(1)}" stroke-linecap="round" pointer-events="none"/>`).join("");
      }

      mapBody = `
        <defs>
          <radialGradient id="vcs-atlas-ocean" cx="50%" cy="46%" r="65%">
            <stop offset="0%" stop-color="#0c2847"/>
            <stop offset="72%" stop-color="#071930"/>
            <stop offset="100%" stop-color="#040d1d"/>
          </radialGradient>
          <linearGradient id="vcs-illum-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.88"/>
            <stop offset="100%" stop-color="#10b981" stop-opacity="0.72"/>
          </linearGradient>
          <filter id="vcs-illum-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.2" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        <rect x="0" y="0" width="1000" height="500" fill="url(#vcs-atlas-ocean)"/>
        ${gratLines.join("")}
        <path d="${ANTARCTICA_D}" fill="#102236" stroke="rgba(148,163,184,0.22)" stroke-width="${(0.6 * invScale).toFixed(2)}" pointer-events="none"/>
        <path d="${BG_LAND_D}" class="vcs-map-land" fill="#162d47" stroke="rgba(45,212,191,0.38)" stroke-width="${(0.85 * invScale).toFixed(2)}" pointer-events="none"/>
        ${polyMarkup.join("")}
        ${pinMarkup.join("")}
        ${arcSvg}
      `;
    } else {
      /* Full Natural Earth 3D Orthographic Globe (Continents, Country Borders, Clickable Polygons & Permanent Illumination) */
      const w = 640, h = 320;
      const cx = w * 0.5, cy = h * 0.5;
      const globeR = Math.min(w, h) * 0.44 * globeZoom;
      svgViewBox = `0 0 ${w} ${h}`;
      const geoRings = getGlobeGeoRings();

      const graticule = [];
      for (let lon = -150; lon <= 180; lon += 30) {
        let seg = [];
        for (let lat = -80; lat <= 80; lat += 10) {
          const p = projectGlobePoint(lon, lat, rotLon, rotLat, w, h, globeZoom);
          if (p.visible) seg.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
          else { if (seg.length > 1) graticule.push(`<polyline points="${seg.join(" ")}" fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="0.7"/>`); seg = []; }
        }
        if (seg.length > 1) graticule.push(`<polyline points="${seg.join(" ")}" fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="0.7"/>`);
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        let seg = [];
        for (let lon = -180; lon <= 180; lon += 10) {
          const p = projectGlobePoint(lon, lat, rotLon, rotLat, w, h, globeZoom);
          if (p.visible) seg.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
          else { if (seg.length > 1) graticule.push(`<polyline points="${seg.join(" ")}" fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="0.7"/>`); seg = []; }
        }
        if (seg.length > 1) graticule.push(`<polyline points="${seg.join(" ")}" fill="none" stroke="rgba(148,163,184,0.14)" stroke-width="0.7"/>`);
      }

      const antD = projectGlobeRingsToPath(geoRings.antarctica, rotLon, rotLat, w, h, globeZoom);
      const landD = projectGlobeRingsToPath(geoRings.bgLand, rotLon, rotLat, w, h, globeZoom);

      const polyMarkup = [];
      const polyIso3Set = new Set();
      for (const [iso2, rings] of Object.entries(geoRings.countries)) {
        const c = byIso2.get(iso2);
        if (!c) continue;
        polyIso3Set.add(c.iso_a3);
        const pd = projectGlobeRingsToPath(rings, rotLon, rotLat, w, h, globeZoom);
        if (!pd) continue;
        const heat = heatMap[c.iso_a3];
        const isHi = highlightSet.has(c.iso_a3);
        const isMastered = showMasteryOverlay && mode !== "heat" && masteredSet.has(c.iso_a3);
        const fill = heat
          ? heat
          : isHi
            ? (isMastered ? "#34d399" : "#fde047")
            : isMastered
              ? "url(#vcs-illum-grad)"
              : "rgba(30, 64, 102, 0.62)";
        const stroke = (heat || isHi) ? "#ffffff" : isMastered ? "#5eead4" : "rgba(148, 163, 184, 0.42)";
        const sw = (heat || isHi) ? 1.45 : isMastered ? 1.15 : 0.7;
        polyMarkup.push(
          `<path d="${pd}" class="vcs-map-poly ${isMastered ? "is-illuminated" : ""}" ${isMastered ? 'data-illuminated="true"' : ""} fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${interactive ? `data-globe-iso="${c.iso_a3}" data-hover-name="${esc(c.name)}" data-hover-sub="${esc(c.subregion || c.continent)}"` : ""}/>`
        );
      }

      const nodes = [];
      for (const c of countries) {
        const hasPoly = polyIso3Set.has(c.iso_a3);
        const heat = heatMap[c.iso_a3];
        const isHi = highlightSet.has(c.iso_a3);
        const isCand = candidateSet.has(c.iso_a3);
        const isMastered = showMasteryOverlay && mode !== "heat" && masteredSet.has(c.iso_a3);
        let showPin = false;
        let showSilentHit = false;
        if (isHi || heat) {
          showPin = !hasPoly || isHi;
        } else if (isMastered && !hasPoly) {
          showPin = true;
        } else if (mode === "quiz") {
          showPin = false;
          showSilentHit = !hasPoly && interactive;
        } else if (mode === "explore") {
          showPin = !hasPoly && (globeZoom >= 1.8 || c.area_km2 >= 180000);
          showSilentHit = !hasPoly && !showPin && interactive;
        } else if (mode === "heat") {
          showSilentHit = !hasPoly && interactive;
        }
        if (!showPin && !showSilentHit) continue;
        const p = projectGlobePoint(c.point_on_feature[0], c.point_on_feature[1], rotLon, rotLat, w, h, globeZoom);
        if (!p.visible) continue;
        const hitR = isCand ? 12 : 9;
        if (showPin) {
          const r = (isHi || heat) ? 5.2 : isMastered ? 4.2 : 3.2;
          const fill = heat || (isHi ? "#fde047" : isMastered ? "#2dd4bf" : "rgba(148,163,184,0.75)");
          if (isHi || heat || isMastered) {
            nodes.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(r * 2.2).toFixed(1)}" fill="${fill}" opacity="${isMastered ? "0.34" : "0.26"}" pointer-events="none"/>`);
          }
          nodes.push(`<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" class="vcs-map-beacon ${isMastered ? "is-illuminated" : ""}" ${isMastered ? `data-illuminated="true" data-beacon-iso="${c.iso_a3}"` : ""} fill="${fill}" stroke="${(isHi || heat || isMastered) ? "#fff" : "#07111e"}" stroke-width="1.1" pointer-events="none"/>`);
        }
        if (interactive && !hasPoly) {
          nodes.push(
            `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${hitR}" fill="transparent" class="vcs-map-hit" ${isMastered ? 'data-illuminated="true"' : ""} data-globe-iso="${c.iso_a3}" data-hover-name="${esc(c.name)}" data-hover-sub="${esc(c.subregion || c.continent)}"/>`
          );
        }
      }

      let arcSvg = "";
      if (arcPts.length > 1) {
        const pts = arcPts.map((pt) => projectGlobePoint(pt[0], pt[1], rotLon, rotLat, w, h, globeZoom)).filter((p) => p.visible).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`);
        if (pts.length > 1) arcSvg = `<polyline points="${pts.join(" ")}" fill="none" stroke="#fde047" stroke-width="2.4" stroke-dasharray="6 4" stroke-linecap="round" pointer-events="none"/>`;
      }

      mapBody = `
        <defs>
          <radialGradient id="vcs-globe-ocean" cx="40%" cy="34%" r="64%">
            <stop offset="0%" stop-color="#113b6e"/>
            <stop offset="68%" stop-color="#091f3e"/>
            <stop offset="100%" stop-color="#040d1d"/>
          </radialGradient>
          <radialGradient id="vcs-globe-shine" cx="34%" cy="28%" r="62%">
            <stop offset="0%" stop-color="rgba(186,230,253,0.16)"/>
            <stop offset="55%" stop-color="rgba(56,189,248,0.03)"/>
            <stop offset="100%" stop-color="rgba(2,6,23,0.34)"/>
          </radialGradient>
          <linearGradient id="vcs-illum-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#10b981" stop-opacity="0.74"/>
          </linearGradient>
          <filter id="vcs-illum-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.0" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <clipPath id="vcs-globe-clip">
            <circle cx="${cx}" cy="${cy}" r="${globeR.toFixed(1)}"/>
          </clipPath>
        </defs>
        <rect x="0" y="0" width="${w}" height="${h}" fill="#040d1d"/>
        <circle cx="${cx}" cy="${cy}" r="${(globeR + 3).toFixed(1)}" fill="none" stroke="rgba(45,212,191,0.22)" stroke-width="4" pointer-events="none"/>
        <circle cx="${cx}" cy="${cy}" r="${globeR.toFixed(1)}" fill="url(#vcs-globe-ocean)" stroke="rgba(56,189,248,0.52)" stroke-width="1.6"/>
        <g clip-path="url(#vcs-globe-clip)">
          ${graticule.join("")}
          ${antD ? `<path d="${antD}" fill="#102236" stroke="rgba(148,163,184,0.24)" stroke-width="0.65" pointer-events="none"/>` : ""}
          ${landD ? `<path d="${landD}" class="vcs-map-land" fill="#173352" stroke="rgba(45,212,191,0.44)" stroke-width="0.85" pointer-events="none"/>` : ""}
          ${polyMarkup.join("")}
          ${nodes.join("")}
          ${arcSvg}
          <circle cx="${cx}" cy="${cy}" r="${globeR.toFixed(1)}" fill="url(#vcs-globe-shine)" pointer-events="none"/>
        </g>
      `;
    }

    const thermalLegend = mode === "heat" ? `
      <div class="vcs-thermal-legend" aria-label="Heat Map Proximity Legend">
        <span class="vcs-tl-item"><i style="background:#3b82f6;"></i>Freezing (&gt;9,800 km)</span>
        <span class="vcs-tl-item"><i style="background:#22d3ee;"></i>Cool</span>
        <span class="vcs-tl-item"><i style="background:#facc15;"></i>Warm</span>
        <span class="vcs-tl-item"><i style="background:#f97316;"></i>Hot</span>
        <span class="vcs-tl-item"><i style="background:#ef4444;"></i>Scorching (&lt;1,200 km)</span>
        <span class="vcs-tl-item"><i style="background:#4ade80;"></i>Exact</span>
      </div>
    ` : `
      <div class="vcs-map-status-bar">
        <span>${useAtlas ? `Interactive World Map (Equal-Earth) · Zoom ${zoom.toFixed(1)}× · Drag to pan, click nations to illuminate` : `3D Orthographic Globe · Zoom ${globeZoom.toFixed(1)}× · Drag to rotate, click nations to illuminate`}</span>
        <span>${showMasteryOverlay ? `✨ Emerald Glow = Permanently Illuminated (${masteredSet.size}/198) · Gold = Active` : "Gold = Active"}</span>
      </div>
    `;

    return `
      <div class="vcs-map-shell">
        ${cameraBar}
        <div class="vcs-map-viewport">
          <svg id="vcs-geo-globe" data-geo-map-mode="${esc(mode)}" data-illuminated-count="${masteredSet.size}" viewBox="${svgViewBox}" class="vcs-map-svg" style="cursor:${useAtlas ? (zoom > 1.05 ? "grab" : "crosshair") : "grab"};touch-action:none;">
            ${mapBody}
          </svg>
          <div id="vcs-map-hover-pill" class="vcs-map-hover-pill" hidden></div>
          <div class="vcs-map-controls">
            <button type="button" class="ss-btn ss-btn--sm vcs-map-ctrl-btn" id="geo-zoom-in" title="Zoom In" aria-label="Zoom In">+</button>
            <button type="button" class="ss-btn ss-btn--sm vcs-map-ctrl-btn" id="geo-zoom-out" title="Zoom Out" aria-label="Zoom Out">−</button>
            <button type="button" class="ss-btn ss-btn--sm vcs-map-ctrl-btn" id="geo-zoom-reset" title="Reset World View" aria-label="Reset World View">${RESET_ICON_SVG}</button>
            <button type="button" class="ss-btn ss-btn--sm vcs-map-ctrl-btn" id="geo-toggle-proj" title="Switch Map Projection">
              ${useAtlas ? "🌍 3D" : "🗺️ World Map"}
            </button>
          </div>
        </div>
        ${thermalLegend}
      </div>
    `;
  }

  function renderTerrapinDock() {
    const cSlot = profile.creatures.geo;
    const dStat = profile.domainStats.geo;
    const evo = evaluateCreatureEvolution("geo", cSlot, dStat);
    const meta = getCreatureMeta("geo");
    const dispName = cSlot.customName || getCreatureDisplayName("geo", cSlot);
    const branchObj = cSlot.branch ? meta.branches[cSlot.branch] : null;
    const fog = getFogOfWarStats(profile, dataset?.countries?.length || 198);
    const contProg = getGeoContinentProgress(profile, dataset);
    const ped = getGeoSanctuaryPedestalTier(profile, dataset);
    const prestige = resolveCreaturePrestige(profile, "geo", fog.count, contProg.completedContinents.length);
    const svg = engine
      ? engine.renderCreatureSvg("geo", {
          stage: cSlot.stage, branch: branchObj, biomeSkin: cSlot.biomeSkin || "default",
          eclipse: Boolean(cSlot.eclipseMode), magicCircle: meta.magicCircle,
          equipped: cSlot.equipped, equippedRelic: getSubfieldRelic(cSlot.equippedRelic),
          halos: prestige.orbitingGems, edgeBorderTier: prestige.edgeBorderTier,
          pedestalTier: prestige.pedestalTier, prestigeAura: prestige.prestigeAura,
          ascendedShiny: prestige.ascendedShiny, asymMarkings: prestige.asymMarkings,
          flamingEyes: prestige.flamingEyes,
          displayName: dispName, width: 164, height: 164, lod: "card"
        })
      : "";
    const biomeObj = GEO_BIOME_SKINS.find((b) => b.id === (cSlot.biomeSkin || "default")) || GEO_BIOME_SKINS[0];

    return `
      <aside class="ss-card ss-card--gold ss-geo-terrapin">
        <span class="ss-kicker">GEO Zone Companion</span>
        <div style="text-align:center;margin:0.2rem 0;">${svg}</div>
        <h3 style="margin:0.15rem 0 0.1rem;font-size:1rem;text-align:center;">${esc(dispName)}</h3>
        <div style="text-align:center;font-size:0.74rem;color:var(--ss-muted);margin-bottom:0.55rem;">
          Stage ${cSlot.stage} · ${esc(biomeObj.name)} Biome
        </div>
        <div style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:0.2rem;">
          <span>Geo EXP: <strong>${cSlot.xp}</strong></span>
          <span>${evo.progressPct}% to St.${Math.min(5, cSlot.stage + 1)}</span>
        </div>
        <div class="ss-bar-track" style="margin-bottom:0.65rem;"><div class="ss-bar-fill" style="width:${evo.progressPct}%"></div></div>

        <div style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:0.2rem;">
          <span>✨ Illuminated World Map</span>
          <strong id="geo-illuminated-counter">${fog.count}/${fog.total} (${fog.pct}%)</strong>
        </div>
        <div class="ss-bar-track" style="margin-bottom:0.3rem;"><div class="ss-bar-fill" style="width:${fog.pct}%;background:linear-gradient(90deg,#2dd4bf,#10b981);"></div></div>
        <div style="font-size:0.7rem;color:var(--ss-muted);margin-bottom:0.45rem;">
          Grade ${esc(profile.grade || "8")} Lit: <strong>${fog.gradeCount}</strong> · Continents Complete: <strong>${contProg.completedContinents.length}/5</strong>
        </div>

        <div id="geo-pedestal-tracker" style="margin-bottom:0.55rem;padding:0.42rem 0.52rem;border-radius:10px;background:rgba(15,23,42,0.68);border:1px solid rgba(45,212,191,0.32);">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.7rem;gap:0.25rem;">
            <span style="color:#fde047;font-weight:700;">${ped.current.icon} ${esc(ped.current.name)}</span>
            <span style="color:var(--ss-muted);font-size:0.66rem;">${ped.next ? `Next: ${ped.next.min} lit` : "MAX ALTAR"}</span>
          </div>
          <div class="ss-bar-track" style="height:5px;margin:0.25rem 0 0;"><div class="ss-bar-fill" style="width:${ped.progressPct}%;background:linear-gradient(90deg,#fde047,#2dd4bf);"></div></div>
        </div>

        <div style="display:grid;gap:0.22rem;margin-bottom:0.65rem;padding:0.45rem;border-radius:10px;background:rgba(15,23,42,0.58);border:1px solid var(--ss-border);">
          ${contProg.continents.map((ct) => `
            <div style="display:grid;grid-template-columns:72px 1fr 34px;align-items:center;gap:0.35rem;font-size:0.68rem;">
              <span style="white-space:nowrap;">${ct.icon} ${esc(ct.continent)}</span>
              <div class="ss-bar-track" style="height:5px;margin:0;"><div class="ss-bar-fill" style="width:${ct.pct}%;background:${ct.completed ? "#fde047" : "#2dd4bf"};"></div></div>
              <span style="text-align:right;color:${ct.completed ? "#fde047" : "var(--ss-muted)"};font-weight:700;">${ct.count}/${ct.total}</span>
            </div>
          `).join("")}
        </div>

        <div style="display:flex;flex-direction:column;gap:0.3rem;font-size:0.74rem;margin-bottom:0.65rem;">
          <button type="button" class="ss-btn ss-btn--sm" id="geo-perk-pulse" ${perkUsedThisRound ? "disabled" : ""}>
            🧭 Compass Pulse ${perkUsedThisRound ? "(Used)" : "Hint"}
          </button>
          <div class="ss-badge ss-badge--prov">💨 Trade Wind: ${cSlot.stage >= 3 ? "+10% Coins Active!" : "Unlocks Stage 3"}</div>
          ${roundStreak > 0 ? `<div class="ss-badge ss-badge--bloom">🔥 GEO Streak: ${roundStreak}</div>` : ""}
        </div>
        ${perkHintText ? `<div style="font-size:0.74rem;color:#fde047;margin-bottom:0.55rem;padding:0.4rem;border-radius:8px;background:rgba(250,204,21,0.1);">${esc(perkHintText)}</div>` : ""}
        <button type="button" class="ss-btn ss-btn--sm" style="width:100%;" id="geo-open-sanctum">Change Biome / Evolve &rarr;</button>
      </aside>
    `;
  }

  function renderPillarContent() {
    if (loadError) {
      return `<div class="ss-card"><p style="color:#fb7185;">Could not load GEO dataset: ${esc(loadError)}</p></div>`;
    }
    if (!dataset) {
      return `<div class="ss-card"><p style="color:var(--ss-muted);">Loading 3D Globe &amp; Self-Healing Cartography Engine...</p></div>`;
    }

    /* PILLAR 1: DAILY VOYAGE */
    if (pillar === "daily") {
      if (!dailyState) initDailyVoyage();
      const lb = loadDailyLeaderboard(dailyState.dateKey);
      if (dailyState.completed) {
        return `
          <div class="ss-card ss-card--gold" style="text-align:center;">
            <span class="ss-kicker">Daily Voyage Complete · ${esc(dailyState.dateKey)} UTC</span>
            <h2 class="ss-title">🏆 Daily Voyager Score: ${dailyState.totalScore}</h2>
            <p style="color:var(--ss-muted);">Daily Streak: <strong>${profile.studyProgress.geoDaily.streak}d</strong> · Shared Class Seed</p>
            <div style="max-width:340px;margin:0.85rem auto;text-align:left;">
              <strong style="font-size:0.8rem;">Class Daily Leaderboard (Nickname Only)</strong>
              ${lb.map((r, i) => `<div style="display:flex;justify-content:space-between;padding:0.25rem 0;font-size:0.8rem;border-bottom:1px solid rgba(148,163,184,0.15);"><span>#${i + 1} ${esc(r.name)}</span><strong>${r.score}</strong></div>`).join("")}
            </div>
            <button type="button" class="ss-btn ss-btn--teal" id="geo-daily-replay">Replay Today's Seed</button>
          </div>
        `;
      }
      const cur = dailyState.rounds[dailyState.step];
      return `
        <div class="ss-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.65rem;">
            <span class="ss-kicker">Daily Voyage · UTC ${esc(dailyState.dateKey)} · Round ${dailyState.step + 1}/5</span>
            <span class="ss-pill ss-pill--gold">Score: ${dailyState.totalScore}</span>
          </div>
          <div class="ss-chip-row" style="margin-bottom:0.75rem;">
            ${dailyState.rounds.map((r, i) => `<span class="ss-badge ${i === dailyState.step ? "ss-badge--bloom" : i < dailyState.step ? "ss-badge--prov" : ""}">${esc(r.label)}</span>`).join("")}
          </div>
          ${cur.type === "silhouette" ? renderSilhouetteInner(true) : ""}
          ${cur.type === "pin" ? renderAtlasInner(true) : ""}
          ${cur.type === "bearing" ? renderBearingInner(true) : ""}
          ${cur.type === "trade" ? renderTradeInner(true) : ""}
          ${cur.type === "relic" ? renderRelicInner(true) : ""}
        </div>
      `;
    }

    /* PILLAR 2: EXPEDITION MODES (6 LOOPS) */
    if (pillar === "expedition") {
      return `
        <div class="ss-chip-row" style="margin-bottom:0.75rem;">
          <button type="button" class="ss-chip ${expeditionMode === "silhouette" ? "is-active" : ""}" data-expedition-mode="silhouette">🗺️ Silhouette Voyager</button>
          <button type="button" class="ss-chip ${expeditionMode === "heatglobe" ? "is-active" : ""}" data-expedition-mode="heatglobe">🌡️ Heat-Globe</button>
          <button type="button" class="ss-chip ${expeditionMode === "borderbridge" ? "is-active" : ""}" data-expedition-mode="borderbridge">🌉 Border Bridge</button>
          <button type="button" class="ss-chip ${expeditionMode === "matrix" ? "is-active" : ""}" data-expedition-mode="matrix">▦ Matrix Guild (3×3)</button>
          <button type="button" class="ss-chip ${expeditionMode === "bearing" ? "is-active" : ""}" data-expedition-mode="bearing">🧭 True Bearing</button>
          <button type="button" class="ss-chip ${expeditionMode === "tradewinds" ? "is-active" : ""}" data-expedition-mode="tradewinds">⛵ Trade Winds</button>
        </div>
        <div class="ss-card">
          ${expeditionMode === "silhouette" ? renderSilhouetteInner(false) : ""}
          ${expeditionMode === "heatglobe" ? renderHeatGlobeInner() : ""}
          ${expeditionMode === "borderbridge" ? renderBorderBridgeInner() : ""}
          ${expeditionMode === "matrix" ? renderMatrixInner() : ""}
          ${expeditionMode === "bearing" ? renderBearingInner(false) : ""}
          ${expeditionMode === "tradewinds" ? renderTradeInner(false) : ""}
        </div>
      `;
    }

    /* PILLAR 3: ATLAS DRILLS (FSRS + 5 FLAVORS + VERMONT + EXPLORE) */
    if (pillar === "atlas") {
      const weakCount = getWeakSpotQueue(profile, []).length;
      return `
        <div class="ss-chip-row" style="margin-bottom:0.55rem;">
          <button type="button" class="ss-chip ${atlasFlavor === "find" ? "is-active" : ""}" data-atlas-flavor="find">📍 Find on Map</button>
          <button type="button" class="ss-chip ${atlasFlavor === "name" ? "is-active" : ""}" data-atlas-flavor="name">🏷️ Name on Map</button>
          <button type="button" class="ss-chip ${atlasFlavor === "flag" ? "is-active" : ""}" data-atlas-flavor="flag">🚩 Flag Sprint</button>
          <button type="button" class="ss-chip ${atlasFlavor === "capital" ? "is-active" : ""}" data-atlas-flavor="capital">🏛️ Capital Clash</button>
          <button type="button" class="ss-chip ${atlasFlavor === "physical" ? "is-active" : ""}" data-atlas-flavor="physical">⛰️ Physical Features</button>
          <button type="button" class="ss-chip ${atlasFlavor === "vermont" ? "is-active" : ""}" data-atlas-flavor="vermont">🍁 Vermont &amp; NE Lab</button>
          <button type="button" class="ss-chip ${atlasFlavor === "explore" ? "is-active" : ""}" data-atlas-flavor="explore">🔎 Study/Explore Atlas</button>
        </div>
      <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;margin-bottom:0.75rem;">
          <select id="geo-region-select" class="ss-select" style="width:auto;padding:0.35rem 0.65rem;font-size:0.8rem;">
            ${[
              ["world","🌐 All World (198)"],["europe","🇪🇺 Europe"],["asia","🌏 Asia"],["africa","🌍 Africa"],
              ["americas","🌎 Americas"],["oceania","🏝️ Oceania"],["mena","🕌 MENA"],
              ["silk_road","🐫 Silk Road Corridor"],["atlantic_world","⛵ Atlantic World (1500s–1800s)"]
            ].map(([k, l]) => `<option value="${k}" ${atlasRegion === k ? "selected" : ""}>${l}</option>`).join("")}
          </select>
          <button type="button" class="ss-btn ${repairWeakSpots ? "ss-btn--gold" : "ss-btn--sm"}" id="geo-fsrs-repair">
            🎯 Repair Weak Spots (${weakCount} due · +50 Bonus 🪙)
          </button>
          <label style="font-size:0.76rem;color:var(--ss-muted);display:inline-flex;align-items:center;gap:0.3rem;cursor:pointer;">
            <input type="checkbox" id="geo-speed-toggle" ${speedSprint ? "checked" : ""}> Timed Speed Sprint (Opt-In)
          </label>
          ${speedSprint ? `<span class="ss-pill ss-pill--rose" id="geo-sprint-badge">⏱️ 15s Sprint</span>` : ""}
        </div>
        <div class="ss-card">${renderAtlasInner(false)}</div>
      `;
    }

    /* PILLAR 4: TIME & PLACE RELIC (activates Focus Curtain readability scrim) */
    window.VCS_FX_STAGE?.setMood("FOCUS_READING");
    return `<div class="ss-card">${renderRelicInner(false)}</div>`;
  }

  function renderSilhouetteInner(isDaily) {
    if (!silState) initSilhouette();
    const st = silState;
    return `
      <span class="ss-kicker">Silhouette Voyager · 6 Guesses + Geodesic Bearing</span>
      <div style="display:grid;grid-template-columns:160px 1fr;gap:1rem;align-items:center;margin:0.65rem 0;">
        <svg viewBox="0 0 100 100" style="width:154px;height:154px;background:radial-gradient(circle at 50% 42%, #0e2a4a, #071426 78%);border:1.5px solid rgba(45,212,191,0.35);border-radius:14px;">
          <g stroke="rgba(148,163,184,0.12)" stroke-width="0.6" pointer-events="none">
            <line x1="25" y1="0" x2="25" y2="100"/><line x1="50" y1="0" x2="50" y2="100"/><line x1="75" y1="0" x2="75" y2="100"/>
            <line x1="0" y1="25" x2="100" y2="25"/><line x1="0" y1="50" x2="100" y2="50"/><line x1="0" y1="75" x2="100" y2="75"/>
          </g>
          <path d="${st.target.silhouette_path}" fill="#2dd4bf" fill-opacity="0.88" stroke="#fde047" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round" ${st.rotateHard ? 'transform="rotate(42 50 50)"' : ""}/>
        </svg>
        <div>
          <p style="margin:0 0 0.5rem;font-size:0.86rem;color:var(--ss-muted);">Identify this territory. Each guess shows exact great-circle distance, compass arrow, and proximity %.</p>
          ${!st.solved && !st.failed ? `
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
              <input id="sil-input" list="vcs-country-datalist" class="ss-input" style="max-width:240px;" placeholder="Type country name...">
              <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="sil-guess-btn">Guess (${6 - st.guesses.length} left)</button>
            </div>
          ` : `
            <div style="padding:0.6rem;border-radius:10px;background:rgba(45,212,191,0.14);border:1px solid #2dd4bf;margin-bottom:0.5rem;">
              <strong>${st.solved ? "✅ Discovered:" : "📍 Answer:"} ${esc(st.target.name)}</strong> · Capital: ${esc(st.target.capital)}
            </div>
            <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="${isDaily ? "geo-daily-next" : "sil-next-btn"}">${isDaily ? "Next Daily Round →" : "Next Silhouette →"}</button>
          `}
        </div>
      </div>
      ${st.guesses.length ? `
        <div style="display:flex;flex-direction:column;gap:0.3rem;margin-top:0.5rem;">
          ${st.guesses.map((g) => `
            <div style="display:flex;justify-content:space-between;padding:0.35rem 0.65rem;border-radius:8px;background:rgba(15,23,42,0.75);font-size:0.8rem;">
              <strong>${esc(g.name)}</strong>
              <span>${g.km === 0 ? "🎯 EXACT!" : `${g.km.toLocaleString()} km (${kmToMiles(g.km).toLocaleString()} mi) · ${g.arrow} · ${g.pct}%`}</span>
            </div>
          `).join("")}
        </div>
      ` : ""}
    `;
  }

  function renderHeatGlobeInner() {
    if (!heatState) initHeatGlobe();
    const st = heatState;
    const heatMap = {};
    st.guesses.forEach((g) => { heatMap[g.iso_a3] = g.color; });
    const sortedGuesses = [...st.guesses].sort((a, b) => a.km - b.km);
    return `
      <span class="ss-kicker">Heat-Globe Deduction · Click Any Country or Search Below · Color-Blind-Safe Thermal Map</span>
      ${renderGlobeSvg({
        highlightIso3: st.solved ? [st.target.iso_a3] : [],
        heatMap,
        mode: "heat",
        allowHoverNames: true
      })}
      <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;margin-top:0.65rem;">
        ${!st.solved ? `
          <input id="heat-input" list="vcs-country-datalist" class="ss-input" style="max-width:250px;" placeholder="Type country name or click map...">
          <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="heat-guess-btn">Check Heat</button>
          <span style="font-size:0.78rem;color:var(--ss-muted);">Guesses: <strong>${st.guesses.length}</strong> · Closest: <strong>${st.closestKm < Infinity ? `${st.closestKm.toLocaleString()} km` : "—"}</strong></span>
        ` : `
          <span class="ss-pill ss-pill--gold">🎯 Found ${esc(st.target.name)} in ${st.guesses.length} ${st.guesses.length === 1 ? "guess" : "guesses"}!</span>
          <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="heat-next-btn">New Mystery Country →</button>
        `}
      </div>
      ${sortedGuesses.length ? `
        <div style="margin-top:0.65rem;">
          <div style="font-size:0.72rem;color:var(--ss-muted);margin-bottom:0.35rem;">Closest-First Thermal Triangulation Log:</div>
          <div style="display:grid;gap:0.3rem;max-height:190px;overflow-y:auto;">
            ${sortedGuesses.slice(0, 8).map((g) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;padding:0.35rem 0.65rem;border-radius:8px;background:rgba(15,23,42,0.78);border-left:4px solid ${g.color};font-size:0.8rem;">
                <span><strong>${esc(g.name)}</strong> <span style="font-size:0.72rem;color:var(--ss-muted);">${g.label || thermalLabel(g.km)}</span></span>
                <span style="font-family:'JetBrains Mono',monospace;font-size:0.76rem;">
                  ${g.km === 0 ? "🎯 0 km · EXACT!" : `${g.km.toLocaleString()} km (${kmToMiles(g.km).toLocaleString()} mi) · ${g.arrow || ""}`}
                </span>
              </div>
            `).join("")}
          </div>
        </div>
      ` : `<p style="margin:0.55rem 0 0;font-size:0.78rem;color:var(--ss-muted);">Tip: Start with a country in Europe, Africa, or Asia — each guess lights up warmer as you close in on the mystery nation!</p>`}
    `;
  }

  function renderBorderBridgeInner() {
    if (!bridgeState) initBorderBridge();
    const st = bridgeState;
    const startObj = dataset.byIso3.get(st.start);
    const endObj = dataset.byIso3.get(st.end);
    const curObj = dataset.byIso3.get(st.chain[st.chain.length - 1]);
    const par = Math.max(1, st.optimal.length - 1);
    return `
      <span class="ss-kicker">Border Bridge · Shortest Land-Border Chain (BFS Par: ${par} hops)</span>
      <h3 style="margin:0.2rem 0 0.55rem;">Travel from <span style="color:#2dd4bf;">${esc(startObj.name)}</span> &rarr; <span style="color:#fde047;">${esc(endObj.name)}</span></h3>
      ${renderGlobeSvg({ highlightIso3: [...st.chain, st.end], mode: "bridge", allowHoverNames: true })}
      <div style="margin:0.6rem 0;font-size:0.82rem;">
        Current Chain: <strong>${st.chain.map((id) => esc(dataset.byIso3.get(id)?.name || id)).join(" → ")}</strong>
      </div>
      ${!st.solved ? `
        <div style="font-size:0.76rem;color:var(--ss-muted);margin-bottom:0.35rem;">Select a land neighbor of <strong>${esc(curObj.name)}</strong>:</div>
        <div class="ss-chip-row">
          ${(curObj.borders || []).map((nbId) => {
            const nb = dataset.byIso3.get(nbId);
            return nb ? `<button type="button" class="ss-chip" data-bridge-step="${nb.iso_a3}">${esc(nb.name)}</button>` : "";
          }).join("")}
        </div>
      ` : `
        <div style="padding:0.65rem;border-radius:10px;background:rgba(74,222,128,0.14);border:1px solid #4ade80;margin-bottom:0.5rem;">
          🏆 Connected in <strong>${st.chain.length - 1} hops</strong> (Optimal Par: ${par})!
          ${st.chain.length - 1 <= par ? " 🥇 Perfect Route Medal!" : ""}
        </div>
        <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="bridge-next-btn">Next Border Route →</button>
      `}
    `;
  }

  function renderMatrixInner() {
    if (!matrixState) initMatrix();
    const st = matrixState;
    return `
      <span class="ss-kicker">Matrix Guild Trial (3×3) · Rarity Scoring · Every Cell Verified ≥ 2 Solutions</span>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.55rem;">
        <strong>${esc(st.tpl.title)}</strong>
        <span class="ss-pill ss-pill--gold">Score: ${st.totalScore} · ${st.completedCount}/9</span>
      </div>
      <div style="display:grid;grid-template-columns:110px repeat(3,1fr);gap:0.4rem;font-size:0.76rem;">
        <div></div>
        ${st.tpl.cols.map((c) => `<div style="text-align:center;font-weight:700;color:#38bdf8;padding:0.3rem;">${esc(c.label)}</div>`).join("")}
        ${st.tpl.rows.map((r, ri) => `
          <div style="display:flex;align-items:center;font-weight:700;color:#fde047;">${esc(r.label)}</div>
          ${st.tpl.cols.map((c, ci) => {
            const key = `${ri}_${ci}`;
            const val = st.cells[key];
            const isSel = st.selectedCell === key;
            return `<button type="button" class="ss-card" data-mx-cell="${key}" style="padding:0.55rem 0.35rem;text-align:center;cursor:pointer;min-height:56px;border-color:${val ? "#4ade80" : isSel ? "#fde047" : "var(--ss-border)"};">
              ${val ? `<strong style="color:#4ade80;">${esc(val.name)}</strong><div style="font-size:0.66rem;color:#fde047;">+${val.pts} pts</div>` : `<span style="color:var(--ss-muted);">${isSel ? "Selected" : "Tap"}</span>`}
            </button>`;
          }).join("")}
        `).join("")}
      </div>
      ${st.selectedCell ? `
        <div style="display:flex;gap:0.45rem;margin-top:0.65rem;flex-wrap:wrap;">
          <input id="mx-input" list="vcs-country-datalist" class="ss-input" style="max-width:240px;" placeholder="Enter matching country...">
          <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="mx-submit-btn">Lock Cell</button>
        </div>
      ` : ""}
    `;
  }

  function renderBearingInner(isDaily) {
    if (!bearingState) initBearing();
    const st = bearingState;
    return `
      <span class="ss-kicker">True Bearing · Great-Circle Compass Aim (≤ 5° = Critical!)</span>
      <h3 style="margin:0.2rem 0 0.5rem;">Aim from <span style="color:#2dd4bf;">${esc(st.a.name)}</span> toward <span style="color:#fde047;">${esc(st.b.name)}</span></h3>
      ${renderGlobeSvg({ highlightIso3: [st.a.iso_a3, ...(st.locked ? [st.b.iso_a3] : [])], arcPts: st.arc, mode: "bearing", allowHoverNames: false, interactive: false })}
      <div style="display:flex;gap:0.75rem;align-items:center;flex-wrap:wrap;margin-top:0.65rem;">
        <label style="font-size:0.84rem;">Compass Heading: <strong id="bearing-readout" style="color:#fde047;">${st.guessDeg}° ${bearingToArrow(st.guessDeg)}</strong></label>
        <input type="range" id="bearing-slider" min="0" max="359" value="${st.guessDeg}" style="flex:1;min-width:160px;" ${st.locked ? "disabled" : ""}>
        ${!st.locked
          ? `<button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="bearing-lock-btn">Lock Bearing</button>`
          : `<span class="ss-pill ss-pill--gold">True: ${st.trueDeg}° · Off by ${st.variance}° ${st.variance <= 5 ? "🎯 CRITICAL!" : ""}</span>
             <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="${isDaily ? "geo-daily-next" : "bearing-next-btn"}">${isDaily ? "Next Daily Round →" : "Next Bearing →"}</button>`}
      </div>
    `;
  }

  function renderTradeInner(isDaily) {
    if (!tradeState) initTradeWinds();
    const st = tradeState;
    const ind = st.ind || {};
    return `
      <span class="ss-kicker">Trade Winds · World Bank Indicators API v2 (${ind.source_year || 2024})</span>
      <div class="ss-grid-2" style="margin:0.55rem 0 0.75rem;font-size:0.8rem;">
        <div class="ss-card" style="padding:0.6rem;">
          <div>Region: <strong>${esc(st.target.subregion)}</strong></div>
          <div>GDP / Capita: <strong>${ind.gdp_per_capita != null ? `$${ind.gdp_per_capita.toLocaleString()}` : "Unreported (null)"}</strong></div>
          <div>Urbanization: <strong>${ind.urban_pct != null ? `${ind.urban_pct}%` : "Unreported"}</strong></div>
          <div>Renewable Energy: <strong>${ind.renewable_pct != null ? `${ind.renewable_pct}%` : "Unreported"}</strong></div>
        </div>
        <div class="ss-card" style="padding:0.6rem;">
          <div>Agriculture Share: <strong>${ind.ag_pct ?? "—"}%</strong></div>
          <div>Industry Share: <strong>${ind.industry_pct ?? "—"}%</strong></div>
          <div>Services Share: <strong>${ind.services_pct ?? "—"}%</strong></div>
          <div>Life Expectancy: <strong>${ind.life_expectancy != null ? `${ind.life_expectancy} yrs` : "Unreported"}</strong></div>
        </div>
      </div>
      <div class="ss-grid-2">
        ${st.options.map((o) => `
          <button type="button" class="ss-choice-btn" data-trade-pick="${o.iso_a3}" ${st.answered ? "disabled" : ""}
            style="${st.answered ? (o.iso_a3 === st.target.iso_a3 ? "border-color:#4ade80;" : st.answered === o.iso_a3 ? "border-color:#fb7185;" : "") : ""}">
            ${esc(o.name)} (${esc(o.capital)})
          </button>
        `).join("")}
      </div>
      ${st.answered ? `<button type="button" class="ss-btn ss-btn--gold ss-btn--sm" style="margin-top:0.65rem;" id="${isDaily ? "geo-daily-next" : "trade-next-btn"}">${isDaily ? "Next Daily Round →" : "Next Economic Profile →"}</button>` : ""}
    `;
  }

  function renderAtlasInner(isDaily) {
    if (atlasFlavor === "explore" && !isDaily) {
      const c = inspectedCountry || dataset.byIso3.get("USA") || dataset.countries[0];
      const ind = dataset.indicators[c.iso_a3] || {};
      return `
        <span class="ss-kicker">Study &amp; Explore Atlas · Zero Timer · Click Any Country or Zoom into Regions</span>
        ${renderGlobeSvg({ highlightIso3: [c.iso_a3], mode: "explore", allowHoverNames: true })}
        <div class="ss-card" style="margin-top:0.65rem;display:flex;gap:0.85rem;align-items:center;flex-wrap:wrap;">
          <img src="${esc(c.flag_path)}" alt="Flag of ${esc(c.name)}" width="72" height="48" style="border-radius:6px;border:1px solid var(--ss-border);">
          <div style="flex:1;min-width:200px;font-size:0.82rem;">
            <strong style="font-size:1rem;">${esc(c.name)}</strong> · Capital: ${esc(c.capital)} · ${esc(c.subregion)}
            <div style="color:var(--ss-muted);margin-top:0.2rem;">
              Borders: ${c.borders.length ? c.borders.map((b) => esc(dataset.byIso3.get(b)?.name || b)).join(", ") : "Island / No land borders"}
            </div>
            <div style="color:var(--ss-muted);">
              GDP/cap: ${ind.gdp_per_capita != null ? `$${ind.gdp_per_capita.toLocaleString()}` : "Unreported"} · Urban: ${ind.urban_pct ?? "—"}% · Status: ${esc(c.recognition_status)}
            </div>
            ${c.recognition_note ? `<div style="color:#fde047;font-size:0.74rem;margin-top:0.2rem;">ℹ️ ${esc(c.recognition_note)}</div>` : ""}
          </div>
        </div>
      `;
    }
    if (!atlasState) initAtlasDrill();
    const st = atlasState;
    if (st.kind === "physical" || st.kind === "vermont") {
      return `
        <span class="ss-kicker">${st.kind === "vermont" ? "Vermont & New England Local Lab" : "Physical Geography Features"}</span>
        <p style="font-size:0.9rem;margin:0.3rem 0 0.65rem;">${esc(st.target.fact)}</p>
        <div class="ss-grid-2">
          ${st.options.map((o) => `
            <button type="button" class="ss-choice-btn" data-atlas-pick="${o.id}" ${st.answered ? "disabled" : ""}
              style="${st.answered ? (o.id === st.target.id ? "border-color:#4ade80;" : st.answered === o.id ? "border-color:#fb7185;" : "") : ""}">
              ${esc(o.name)}
            </button>
          `).join("")}
        </div>
        ${st.answered ? `<button type="button" class="ss-btn ss-btn--gold ss-btn--sm" style="margin-top:0.65rem;" id="atlas-next-btn">Next Feature →</button>` : ""}
      `;
    }

    const promptHtml = st.kind === "flag"
      ? `<div style="text-align:center;margin:0.4rem 0 0.7rem;"><img src="${esc(st.target.flag_path)}" alt="Mystery Flag" width="120" height="80" style="border-radius:8px;border:1.5px solid var(--ss-border);"></div>`
      : st.kind === "capital"
        ? `<h3 style="margin:0.2rem 0 0.6rem;">What is the capital of <span style="color:#fde047;">${esc(st.target.name)}</span>?</h3>`
        : `<h3 style="margin:0.2rem 0 0.6rem;">${st.kind === "name" ? "Identify the highlighted territory on the map:" : `Locate <span style="color:#fde047;">${esc(st.target.name)}</span> (${esc(st.target.subregion)}):`}</h3>`;

    return `
      ${st.isWeakRepair ? `<span class="ss-badge ss-badge--bloom" style="margin-bottom:0.4rem;">🎯 FSRS Weak-Spot Repair (+50 Bonus Coins)</span>` : ""}
      ${promptHtml}
      ${st.kind === "name" || st.kind === "find" ? renderGlobeSvg({
        highlightIso3: st.kind === "name" || st.answered ? [st.target.iso_a3] : [],
        candidateIso3: st.options.map((o) => o.iso_a3),
        mode: "quiz",
        allowHoverNames: false
      }) : ""}
      <div class="ss-grid-2" style="margin-top:0.65rem;">
        ${st.options.map((o) => `
          <button type="button" class="ss-choice-btn" data-atlas-pick="${o.iso_a3}" ${st.answered ? "disabled" : ""}
            style="${st.answered ? (o.iso_a3 === st.target.iso_a3 ? "border-color:#4ade80;" : st.answered === o.iso_a3 ? "border-color:#fb7185;" : "") : ""}">
            ${st.kind === "capital" ? esc(o.capital) : esc(o.name)}
          </button>
        `).join("")}
      </div>
      ${st.answered ? `<button type="button" class="ss-btn ss-btn--gold ss-btn--sm" style="margin-top:0.65rem;" id="${isDaily ? "geo-daily-next" : "atlas-next-btn"}">${isDaily ? "Next Daily Round →" : "Next Drill →"}</button>` : ""}
    `;
  }

  function renderRelicInner(isDaily) {
    if (!relicState) initRelic();
    const st = relicState;
    const rel = st.relic;
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.5rem;">
        <span class="ss-badge ss-badge--c3">🕰️ Historical Era Context: ${esc(rel.era_label)}</span>
        <span class="ss-badge ss-badge--prov">Overlay: ${esc(rel.historical_overlay)} · ${esc(rel.license)}</span>
      </div>
      <h3 style="margin:0.15rem 0 0.45rem;">${esc(rel.title)}</h3>
      <blockquote style="margin:0 0 0.6rem;padding:0.65rem 0.85rem;border-left:3px solid var(--ss-gold);background:rgba(15,23,42,0.72);border-radius:8px;font-size:0.86rem;">
        “${esc(rel.excerpt)}”
        <div style="font-size:0.72rem;color:var(--ss-muted);margin-top:0.35rem;">Scaffold: ${esc(rel.reading_scaffold)} · Source: ${esc(rel.source_name)}</div>
      </blockquote>
      ${renderGlobeSvg({
        highlightIso3: st.answered ? [st.targetCountry.iso_a3] : [],
        candidateIso3: st.options.map((o) => o.iso_a3),
        mode: "quiz",
        allowHoverNames: false
      })}
      <div style="margin:0.6rem 0;font-size:0.8rem;display:flex;gap:0.6rem;align-items:center;flex-wrap:wrap;">
        <label>Era Year Estimate: <strong id="relic-era-val">${st.eraGuess} CE</strong></label>
        <input type="range" id="relic-era-slider" min="700" max="1950" step="10" value="${st.eraGuess}" style="flex:1;min-width:150px;" ${st.answered ? "disabled" : ""}>
      </div>
      <div class="ss-grid-2">
        ${st.options.map((o) => `
          <button type="button" class="ss-choice-btn" data-relic-pick="${o.iso_a3}" ${st.answered ? "disabled" : ""}
            style="${st.answered ? (o.iso_a3 === st.targetCountry.iso_a3 ? "border-color:#4ade80;" : st.answered === o.iso_a3 ? "border-color:#fb7185;" : "") : ""}">
            ${esc(o.name)}
          </button>
        `).join("")}
      </div>
      ${st.answered ? `
        <div style="margin-top:0.55rem;font-size:0.82rem;color:#fde047;">
          Score: <strong>${st.score} pts</strong> · Origin: ${esc(st.targetCountry.name)} (${rel.era_year} CE) · Bordering-Country Partial Credit Active!
        </div>
        <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" style="margin-top:0.5rem;" id="${isDaily ? "geo-daily-next" : "relic-next-btn"}">${isDaily ? "Finish Daily Voyage →" : "Next Historical Relic →"}</button>
      ` : ""}
    `;
  }

  function render() {
    const datalist = dataset
      ? `<datalist id="vcs-country-datalist">${dataset.countries.map((c) => `<option value="${esc(c.name)}">`).join("")}</datalist>`
      : "";
    const geoSlot = profile.creatures?.geo;
    const geoName = geoSlot?.customName || getCreatureDisplayName("geo", geoSlot);
    const gradeStd = getGradeGeoStandards(profile.grade || "8");
    const isHeatView = pillar === "expedition" && expeditionMode === "heatglobe";

    window.VCS_CREATURE_CANVAS_REGISTRY?.destroyAllIn(hostEl);
    hostEl.innerHTML = `
      ${datalist}
      <div class="ss-geo-layout">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.55rem;">
            <div>
              <span class="ss-kicker">GEO Zone · Flagship Interactive World Map &amp; Spatial RPG</span>
              <h2 class="ss-title" style="margin:0;">World Map Atlas · Permanent Country Illumination · ${esc(geoName)}</h2>
            </div>
            <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
              <button type="button" class="ss-btn ss-btn--sm ${isHeatView ? "ss-btn--teal" : ""}" id="geo-quick-heatmap-toggle">
                ${isHeatView ? "🌍 Back to World Map" : "🌡️ Heat Map Overlay"}
              </button>
              <button type="button" class="ss-btn ss-btn--sm" id="geo-classic-atlas">🗺️ Classic Equal Earth Atlas</button>
            </div>
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.4rem;padding:0.45rem 0.65rem;border-radius:10px;background:rgba(15,23,42,0.72);border:1px solid var(--ss-border);margin-bottom:0.65rem;font-size:0.74rem;">
            <span style="color:var(--ss-text);font-weight:700;">📘 ${esc(gradeStd.label)}</span>
            <div style="display:flex;gap:0.28rem;flex-wrap:wrap;">
              ${gradeStd.codes.map((code) => `<span class="ss-badge ss-badge--c3" style="font-size:0.66rem;">${esc(code)}</span>`).join("")}
            </div>
          </div>

          <div class="ss-chip-row" style="margin-bottom:0.75rem;">
            <button type="button" class="ss-chip ${pillar === "atlas" ? "is-active" : ""}" data-geo-pillar="atlas">🌍 1. World Map</button>
            <button type="button" class="ss-chip ${pillar === "expedition" ? "is-active" : ""}" data-geo-pillar="expedition">🌡️ 2. Heat Maps &amp; Expeditions</button>
            <button type="button" class="ss-chip ${pillar === "daily" ? "is-active" : ""}" data-geo-pillar="daily">🌟 3. Daily Voyage</button>
            <button type="button" class="ss-chip ${pillar === "relic" ? "is-active" : ""}" data-geo-pillar="relic">🏛️ 4. Time &amp; Place Relic</button>
          </div>

          ${renderPillarContent()}
        </div>
        ${renderTerrapinDock()}
      </div>
    `;

    window.VCS_CREATURE_CANVAS_REGISTRY?.mountAll(hostEl);
    wireEvents();
  }

  function wireEvents() {
    hostEl.querySelector("#geo-quick-heatmap-toggle")?.addEventListener("click", () => {
      if (pillar === "expedition" && expeditionMode === "heatglobe") {
        pillar = "atlas";
        if (!atlasState) initAtlasDrill();
      } else {
        pillar = "expedition";
        expeditionMode = "heatglobe";
        if (!heatState) initHeatGlobe();
      }
      window.VCS_FX_STAGE?.setMood("EXPLORE");
      render();
    });

    hostEl.querySelectorAll("[data-geo-pillar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pillar = btn.dataset.geoPillar;
        if (pillar !== "relic") window.VCS_FX_STAGE?.setMood("EXPLORE");
        if (pillar === "daily" && !dailyState) initDailyVoyage();
        if (pillar === "atlas" && !atlasState) initAtlasDrill();
        if (pillar === "expedition" && expeditionMode === "heatglobe" && !heatState) initHeatGlobe();
        if (pillar === "relic" && !relicState) initRelic();
        render();
      });
    });

    hostEl.querySelectorAll("[data-expedition-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        expeditionMode = btn.dataset.expeditionMode;
        if (expeditionMode === "silhouette") initSilhouette();
        else if (expeditionMode === "heatglobe") initHeatGlobe();
        else if (expeditionMode === "borderbridge") initBorderBridge();
        else if (expeditionMode === "matrix") initMatrix();
        else if (expeditionMode === "bearing") initBearing();
        else if (expeditionMode === "tradewinds") initTradeWinds();
        render();
      });
    });

    hostEl.querySelectorAll("[data-atlas-flavor]").forEach((btn) => {
      btn.addEventListener("click", () => {
        atlasFlavor = btn.dataset.atlasFlavor;
        initAtlasDrill();
        render();
      });
    });

    hostEl.querySelector("#geo-region-select")?.addEventListener("change", (e) => {
      atlasRegion = e.target.value;
      initAtlasDrill();
      render();
    });
    hostEl.querySelector("#geo-fsrs-repair")?.addEventListener("click", () => {
      repairWeakSpots = !repairWeakSpots;
      initAtlasDrill();
      render();
    });
    hostEl.querySelector("#geo-speed-toggle")?.addEventListener("change", (e) => {
      speedSprint = e.target.checked;
      render();
    });

    hostEl.querySelector("#geo-classic-atlas")?.addEventListener("click", () => onLaunchClassicGeo?.());
    hostEl.querySelector("#geo-open-sanctum")?.addEventListener("click", () => onOpenSanctum?.("geo"));
    hostEl.querySelector("#geo-toggle-proj")?.addEventListener("click", () => {
      projection = projection === "globe" ? "atlas" : "globe";
      render();
    });
    hostEl.querySelector("#geo-toggle-mastery")?.addEventListener("click", () => {
      showMasteryOverlay = !showMasteryOverlay;
      render();
    });

    /* Regional Camera Presets & Zoom Buttons */
    hostEl.querySelectorAll("[data-map-cam]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyCameraPreset(btn.dataset.mapCam);
        window.VCS_AUDIO?.playClick();
        render();
      });
    });
    function zoomMapBy(factor) {
      if (projection === "globe") {
        globeZoom = Math.max(0.85, Math.min(3.0, Math.round(globeZoom * factor * 100) / 100));
        cam.preset = "custom";
        render();
        return;
      }
      const cx = cam.x + cam.w * 0.5;
      const cy = cam.y + cam.h * 0.5;
      const nextW = cam.w / factor;
      const nextH = cam.h / factor;
      cam = { ...clampCamera(cx - nextW * 0.5, cy - nextH * 0.5, nextW, nextH), preset: "custom" };
      render();
    }
    hostEl.querySelector("#geo-zoom-in")?.addEventListener("click", () => zoomMapBy(1.35));
    hostEl.querySelector("#geo-zoom-out")?.addEventListener("click", () => zoomMapBy(1 / 1.35));
    hostEl.querySelector("#geo-zoom-reset")?.addEventListener("click", () => { applyCameraPreset("world"); render(); });

    const COUNTRY_ALIASES = {
      uk: "GBR", britain: "GBR", "great britain": "GBR", england: "GBR",
      usa: "USA", us: "USA", america: "USA", "united states of america": "USA",
      "ivory coast": "CIV", "cote d'ivoire": "CIV", "czech republic": "CZE",
      burma: "MMR", swaziland: "SWZ", holland: "NLD", "south korea": "KOR",
      "north korea": "PRK", uae: "ARE", drc: "COD", "cape verde": "CPV",
      turkiye: "TUR", "türkiye": "TUR"
    };
    function findCountryByQuery(raw) {
      const q = String(raw || "").trim().toLowerCase();
      if (!q || !dataset) return null;
      if (COUNTRY_ALIASES[q]) return dataset.byIso3.get(COUNTRY_ALIASES[q]) || null;
      return dataset.countries.find((c) =>
        c.name.toLowerCase() === q ||
        c.iso_a3.toLowerCase() === q ||
        c.iso_a2.toLowerCase() === q ||
        (c.alt_names || []).includes(q)
      ) || null;
    }

    /* 60fps Direct-DOM Pan, Wheel Zoom & Quiz-Safe Hover Inspector */
    const globeSvg = hostEl.querySelector("#vcs-geo-globe");
    const hoverPill = hostEl.querySelector("#vcs-map-hover-pill");
    let didPanDrag = false;

    const updateHoverPill = (target) => {
      if (!hoverPill) return;
      if (target?.dataset?.globeIso) {
        const label = lastMapOpts.allowHoverNames
          ? `${target.dataset.hoverName || ""}${target.dataset.hoverSub ? ` · ${target.dataset.hoverSub}` : ""}`
          : "Click to select territory";
        hoverPill.textContent = label;
        hoverPill.hidden = false;
      } else {
        hoverPill.hidden = true;
      }
    };

    if (globeSvg && projection !== "globe") {
      let panning = false, sx = 0, sy = 0, startCamX = 0, startCamY = 0;
      const onPanUp = () => {
        if (!panning) return;
        panning = false;
        window.removeEventListener("pointerup", onPanUp);
        if (didPanDrag) render(); /* Refresh culled semantic-zoom markers after pan */
      };
      globeSvg.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        didPanDrag = false;
        panning = true;
        sx = e.clientX; sy = e.clientY;
        startCamX = cam.x; startCamY = cam.y;
        window.addEventListener("pointerup", onPanUp);
      });
      globeSvg.addEventListener("pointermove", (e) => {
        if (panning) {
          const dxPx = e.clientX - sx;
          const dyPx = e.clientY - sy;
          if (!didPanDrag && Math.hypot(dxPx, dyPx) >= 6) didPanDrag = true;
          if (didPanDrag) {
            const rect = globeSvg.getBoundingClientRect();
            const scaleX = cam.w / Math.max(1, rect.width);
            const scaleY = cam.h / Math.max(1, rect.height);
            const next = clampCamera(startCamX - dxPx * scaleX, startCamY - dyPx * scaleY, cam.w, cam.h);
            cam = { ...next, preset: "custom" };
            globeSvg.setAttribute("viewBox", `${cam.x.toFixed(1)} ${cam.y.toFixed(1)} ${cam.w.toFixed(1)} ${cam.h.toFixed(1)}`);
          }
          return;
        }
        updateHoverPill(e.target);
      });
      globeSvg.addEventListener("pointerleave", () => { if (hoverPill) hoverPill.hidden = true; });
      globeSvg.addEventListener("wheel", (e) => {
        if (!e.ctrlKey && Math.abs(e.deltaY) < 4) return;
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.25 : 0.8;
        const rect = globeSvg.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
        const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
        const anchorX = cam.x + relX * cam.w;
        const anchorY = cam.y + relY * cam.h;
        const nextW = cam.w / factor;
        const nextH = cam.h / factor;
        cam = { ...clampCamera(anchorX - relX * nextW, anchorY - relY * nextH, nextW, nextH), preset: "custom" };
        render();
      }, { passive: false });
    } else if (globeSvg && projection === "globe") {
      /* Drag-to-rotate + Wheel-to-zoom 3D Orthographic Globe */
      let dragging = false, sx = 0, sy = 0, startX = 0, startY = 0, lastMove = 0;
      const onUp = () => { dragging = false; window.removeEventListener("pointerup", onUp); };
      globeSvg.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        didPanDrag = false;
        dragging = true;
        sx = startX = e.clientX;
        sy = startY = e.clientY;
        window.addEventListener("pointerup", onUp);
      });
      globeSvg.addEventListener("pointermove", (e) => {
        if (!dragging) {
          updateHoverPill(e.target);
          return;
        }
        if (!didPanDrag && Math.hypot(e.clientX - startX, e.clientY - startY) >= 6) didPanDrag = true;
        if (!didPanDrag) return;
        const now = performance.now();
        if (now - lastMove < 26) return;
        lastMove = now;
        const sens = 0.45 / Math.sqrt(globeZoom);
        rotLon = ((rotLon - (e.clientX - sx) * sens + 540) % 360) - 180;
        rotLat = Math.max(-70, Math.min(70, rotLat + (e.clientY - sy) * sens * 0.85));
        sx = e.clientX; sy = e.clientY;
        cam.preset = "custom";
        render();
      });
      globeSvg.addEventListener("pointerleave", () => { if (hoverPill) hoverPill.hidden = true; });
      globeSvg.addEventListener("wheel", (e) => {
        if (!e.ctrlKey && Math.abs(e.deltaY) < 4) return;
        e.preventDefault();
        zoomMapBy(e.deltaY < 0 ? 1.2 : 0.84);
      }, { passive: false });
    }

    function submitAtlasPick(pickedKey, clickPt = null) {
      if (!atlasState || atlasState.answered) return;
      atlasState.answered = pickedKey;
      const targetKey = atlasState.target.iso_a3 || atlasState.target.id;
      const hit = atlasState.answered === targetKey;
      if (hit) { roundStreak++; reactTerrapin("crit"); window.VCS_AUDIO?.playCorrect(roundStreak); }
      else { roundStreak = 0; reactTerrapin("damage"); window.VCS_AUDIO?.playWrong(); }
      if (pillar === "daily") dailyState.totalScore += hit ? 850 : 150;
      emitReward({
        targetId: targetKey,
        activityKey: `atlas_${atlasState.kind}_${targetKey}`,
        bloomLevel: 2,
        rightCount: hit ? 1 : 0,
        totalCount: 1,
        isBounty: Boolean(atlasState.isWeakRepair),
        biomeUnlock: atlasState.kind === "vermont" ? "alpine" : null,
        clickPt
      });
      render();
    }

    /* Clickable territory polygons & semantic-zoom pins (guarded by 6px drag threshold) */
    hostEl.querySelectorAll("[data-globe-iso]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (didPanDrag) { didPanDrag = false; return; }
        const iso3 = el.dataset.globeIso;
        const c = dataset.byIso3.get(iso3);
        if (!c) return;
        const clickPt = { x: e.clientX, y: e.clientY };
        window.VCS_FX_STAGE?.triggerPinSonar(e.clientX, e.clientY, 88);
        window.VCS_AUDIO?.playGeoPin(true);
        if (pillar === "atlas" && atlasFlavor === "explore") {
          inspectedCountry = c;
          render();
        } else if (pillar === "expedition" && expeditionMode === "heatglobe" && heatState && !heatState.solved) {
          submitHeatGuess(c);
        } else if (pillar === "atlas" && atlasState && !atlasState.answered && (atlasState.kind === "find" || atlasState.kind === "name")) {
          submitAtlasPick(iso3, clickPt);
        } else if (pillar === "daily" && dailyState?.rounds?.[dailyState.step]?.type === "pin" && atlasState && !atlasState.answered) {
          submitAtlasPick(iso3, clickPt);
        } else if (pillar === "relic" && relicState && !relicState.answered) {
          const btn = hostEl.querySelector(`[data-relic-pick="${iso3}"]`);
          if (btn) btn.click();
        }
      });
    });

    /* Compass Pulse Perk */
    hostEl.querySelector("#geo-perk-pulse")?.addEventListener("click", () => {
      perkUsedThisRound = true;
      const t = (pillar === "expedition" && expeditionMode === "silhouette" && silState?.target) ||
        (pillar === "expedition" && expeditionMode === "heatglobe" && heatState?.target) ||
        (pillar === "atlas" && atlasState?.target) ||
        (pillar === "relic" && relicState?.targetCountry);
      perkHintText = t
        ? `Compass Pulse: Target is in ${t.subregion || t.county || t.region} (Capital starts with "${(t.capital || t.name || "?")[0]}")`
        : "Compass Pulse active!";
      reactTerrapin("hit");
      render();
    });

    /* Silhouette Voyager */
    function submitSilhouette() {
      const match = findCountryByQuery(hostEl.querySelector("#sil-input")?.value);
      if (!match || !silState) return;
      const km = match.iso_a3 === silState.target.iso_a3 ? 0 : distanceKm(match.point_on_feature, silState.target.point_on_feature);
      const deg = bearingDeg(match.point_on_feature, silState.target.point_on_feature);
      const pct = Math.max(0, Math.min(100, Math.round(100 - (km / 20000) * 100)));
      silState.guesses.push({ name: match.name, km, arrow: bearingToArrow(deg), pct });
      if (km === 0) {
        silState.solved = true; roundStreak++; reactTerrapin("crit");
        window.VCS_AUDIO?.playCorrect(roundStreak);
        if (pillar === "daily") dailyState.totalScore += Math.max(400, 1000 - (silState.guesses.length - 1) * 120);
        emitReward({ targetId: silState.target.iso_a3, activityKey: `sil_${silState.target.iso_a3}`, bloomLevel: 3, rightCount: 1, totalCount: 1, biomeUnlock: "alpine" });
      } else if (silState.guesses.length >= 6) {
        silState.failed = true; roundStreak = 0; reactTerrapin("damage");
        emitReward({ targetId: silState.target.iso_a3, activityKey: `sil_${silState.target.iso_a3}`, bloomLevel: 3, rightCount: 0, totalCount: 1 });
      }
      render();
    }
    hostEl.querySelector("#sil-guess-btn")?.addEventListener("click", submitSilhouette);
    hostEl.querySelector("#sil-input")?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submitSilhouette(); } });
    hostEl.querySelector("#sil-next-btn")?.addEventListener("click", () => { initSilhouette(); render(); });

    /* Heat-Globe (Color-Blind-Safe Thermal + Bearing Arrow + Deduplicated Guesses) */
    function submitHeatGuess(match) {
      if (!match || !heatState || heatState.solved) return;
      if (heatState.guesses.some((g) => g.iso_a3 === match.iso_a3)) return;
      const km = match.iso_a3 === heatState.target.iso_a3 ? 0 : distanceKm(match.point_on_feature, heatState.target.point_on_feature);
      const deg = km === 0 ? 0 : bearingDeg(match.point_on_feature, heatState.target.point_on_feature);
      heatState.guesses.push({
        iso_a3: match.iso_a3,
        name: match.name,
        km,
        arrow: km === 0 ? "🎯" : bearingToArrow(deg),
        color: thermalColor(km),
        label: thermalLabel(km)
      });
      heatState.closestKm = Math.min(heatState.closestKm, km);
      if (km === 0) {
        heatState.solved = true; roundStreak++; reactTerrapin("crit");
        window.VCS_AUDIO?.playCorrect(roundStreak);
        emitReward({ targetId: heatState.target.iso_a3, activityKey: `heat_${heatState.target.iso_a3}`, bloomLevel: 3, rightCount: 1, totalCount: 1, biomeUnlock: "silk_road" });
      }
      render();
    }
    const triggerHeatInput = () => submitHeatGuess(findCountryByQuery(hostEl.querySelector("#heat-input")?.value));
    hostEl.querySelector("#heat-guess-btn")?.addEventListener("click", triggerHeatInput);
    hostEl.querySelector("#heat-input")?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); triggerHeatInput(); } });
    hostEl.querySelector("#heat-next-btn")?.addEventListener("click", () => { initHeatGlobe(); render(); });

    /* Border Bridge */
    hostEl.querySelectorAll("[data-bridge-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!bridgeState || bridgeState.solved) return;
        const nb = btn.dataset.bridgeStep;
        bridgeState.chain.push(nb);
        window.VCS_AUDIO?.playClick();
        if (nb === bridgeState.end) {
          bridgeState.solved = true; roundStreak++; reactTerrapin("crit");
          window.VCS_AUDIO?.playFanfare();
          emitReward({ targetId: bridgeState.end, activityKey: `bridge_${bridgeState.start}_${bridgeState.end}`, bloomLevel: 4, rightCount: 1, totalCount: 1, biomeUnlock: "silk_road" });
        }
        render();
      });
    });
    hostEl.querySelector("#bridge-next-btn")?.addEventListener("click", () => { initBorderBridge(); render(); });

    /* Matrix Guild 3x3 */
    hostEl.querySelectorAll("[data-mx-cell]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!matrixState || matrixState.cells[btn.dataset.mxCell]) return;
        matrixState.selectedCell = btn.dataset.mxCell;
        render();
      });
    });
    function submitMatrixCell() {
      if (!matrixState || !matrixState.selectedCell) return;
      const c = findCountryByQuery(hostEl.querySelector("#mx-input")?.value);
      const [ri, ci] = matrixState.selectedCell.split("_").map(Number);
      const row = matrixState.tpl.rows[ri], col = matrixState.tpl.cols[ci];
      if (c && matchMatrixRule(c, row.rule) && matchMatrixRule(c, col.rule)) {
        /* Rarity scoring: smaller area = rarer pick = higher bonus! */
        const pts = c.area_km2 < 50000 ? 220 : c.area_km2 < 250000 ? 160 : 110;
        matrixState.cells[matrixState.selectedCell] = { name: c.name, pts };
        matrixState.totalScore += pts;
        matrixState.completedCount++;
        matrixState.selectedCell = null;
        roundStreak++; reactTerrapin("crit");
        window.VCS_AUDIO?.playCorrect(roundStreak);
        emitReward({ targetId: c.iso_a3, activityKey: `mx_${matrixState.tpl.id}_${ri}_${ci}`, bloomLevel: 4, rightCount: 1, totalCount: 1 });
        render();
      } else {
        window.VCS_AUDIO?.playWrong();
      }
    }
    hostEl.querySelector("#mx-submit-btn")?.addEventListener("click", submitMatrixCell);
    hostEl.querySelector("#mx-input")?.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submitMatrixCell(); } });

    /* True Bearing */
    hostEl.querySelector("#bearing-slider")?.addEventListener("input", (e) => {
      if (!bearingState) return;
      bearingState.guessDeg = Number(e.target.value);
      const ro = hostEl.querySelector("#bearing-readout");
      if (ro) ro.textContent = `${bearingState.guessDeg}° ${bearingToArrow(bearingState.guessDeg)}`;
    });
    hostEl.querySelector("#bearing-lock-btn")?.addEventListener("click", () => {
      if (!bearingState || bearingState.locked) return;
      bearingState.locked = true;
      bearingState.variance = bearingVarianceDeg(bearingState.guessDeg, bearingState.trueDeg);
      bearingState.arc = interpolateGreatCircle(bearingState.a.point_on_feature, bearingState.b.point_on_feature, 28);
      const hit = bearingState.variance <= 25;
      if (hit) { roundStreak++; reactTerrapin("crit"); window.VCS_AUDIO?.playCorrect(roundStreak); }
      else { roundStreak = 0; reactTerrapin("damage"); window.VCS_AUDIO?.playWrong(); }
      if (pillar === "daily") dailyState.totalScore += Math.max(100, 1000 - bearingState.variance * 10);
      emitReward({ targetId: bearingState.b.iso_a3, activityKey: `bearing_${bearingState.a.iso_a3}_${bearingState.b.iso_a3}`, bloomLevel: 3, rightCount: hit ? 1 : 0, totalCount: 1, biomeUnlock: "maritime" });
      render();
    });
    hostEl.querySelector("#bearing-next-btn")?.addEventListener("click", () => { initBearing(); render(); });

    /* Trade Winds */
    hostEl.querySelectorAll("[data-trade-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!tradeState || tradeState.answered) return;
        tradeState.answered = btn.dataset.tradePick;
        const hit = tradeState.answered === tradeState.target.iso_a3;
        if (hit) { roundStreak++; reactTerrapin("crit"); window.VCS_AUDIO?.playCorrect(roundStreak); }
        else { roundStreak = 0; reactTerrapin("damage"); window.VCS_AUDIO?.playWrong(); }
        if (pillar === "daily") dailyState.totalScore += hit ? 900 : 150;
        emitReward({ targetId: tradeState.target.iso_a3, activityKey: `trade_${tradeState.target.iso_a3}`, bloomLevel: 4, rightCount: hit ? 1 : 0, totalCount: 1, biomeUnlock: "maritime" });
        render();
      });
    });
    hostEl.querySelector("#trade-next-btn")?.addEventListener("click", () => { initTradeWinds(); render(); });

    /* World Map & Atlas Drill Choice Buttons (unified with direct map clicks) */
    hostEl.querySelectorAll("[data-atlas-pick]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        submitAtlasPick(btn.dataset.atlasPick, { x: e.clientX, y: e.clientY });
      });
    });
    hostEl.querySelector("#atlas-next-btn")?.addEventListener("click", () => { justIlluminatedIso3 = null; initAtlasDrill(); render(); });

    /* Time & Place Relic */
    hostEl.querySelector("#relic-era-slider")?.addEventListener("input", (e) => {
      if (!relicState) return;
      relicState.eraGuess = Number(e.target.value);
      const el = hostEl.querySelector("#relic-era-val");
      if (el) el.textContent = `${relicState.eraGuess} CE`;
    });
    hostEl.querySelectorAll("[data-relic-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!relicState || relicState.answered) return;
        relicState.answered = btn.dataset.relicPick;
        const exact = relicState.answered === relicState.targetCountry.iso_a3;
        const adjacent = (relicState.targetCountry.borders || []).includes(relicState.answered);
        const eraBonus = Math.max(0, 200 - Math.abs(relicState.eraGuess - relicState.relic.era_year));
        relicState.score = exact ? 1000 + eraBonus : adjacent ? 700 + Math.round(eraBonus * 0.5) : 150;
        const hit = exact || adjacent;
        if (hit) { roundStreak++; reactTerrapin("crit"); window.VCS_AUDIO?.playCorrect(roundStreak); }
        else { roundStreak = 0; reactTerrapin("damage"); window.VCS_AUDIO?.playWrong(); }
        if (pillar === "daily") dailyState.totalScore += relicState.score;
        emitReward({ targetId: relicState.targetCountry.iso_a3, activityKey: relicState.relic.id, bloomLevel: 4, rightCount: hit ? 1 : 0, totalCount: 1, biomeUnlock: "silk_road" });
        render();
      });
    });
    hostEl.querySelector("#relic-next-btn")?.addEventListener("click", () => { initRelic(); render(); });

    /* Daily Voyage Progression */
    hostEl.querySelector("#geo-daily-next")?.addEventListener("click", () => {
      if (!dailyState) return;
      dailyState.step++;
      if (dailyState.step >= dailyState.rounds.length) {
        dailyState.completed = true;
        const sp = ensureGeoProgress(profile, dataset);
        if (sp.geoDaily.lastUtcDate !== dailyState.dateKey) {
          sp.geoDaily.lastUtcDate = dailyState.dateKey;
          sp.geoDaily.streak = (sp.geoDaily.streak || 0) + 1;
        }
        sp.geoDaily.bestScore = Math.max(sp.geoDaily.bestScore || 0, dailyState.totalScore);
        recordDailyLeaderboard(dailyState.dateKey, profile.displayName || "Explorer", dailyState.totalScore);
        window.VCS_AUDIO?.playFanfare();
        window.VCS_FX_STAGE?.triggerEvolutionBurst();
      } else {
        loadDailyStep(dailyState.step);
      }
      render();
    });
    hostEl.querySelector("#geo-daily-replay")?.addEventListener("click", () => { initDailyVoyage(); render(); });
  }

  /* Initial async load via self-healing geoLoader */
  render();
  loadGeoDataset().then((bundle) => {
    dataset = bundle;
    ensureGeoProgress(profile, dataset);
    if (pillar === "daily") initDailyVoyage();
    else if (pillar === "expedition") {
      if (expeditionMode === "heatglobe") initHeatGlobe();
      else initSilhouette();
    } else if (pillar === "atlas") initAtlasDrill();
    else initRelic();
    render();
  }).catch((err) => {
    loadError = err?.message || "Failed to load GEO dataset";
    render();
  });
}

export function mountGeoZoneArena(opts = {}) {
  return mountGeoArena(opts.hostEl, opts);
}
