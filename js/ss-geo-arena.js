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
import { loadGeoDataset } from "./geo/geoLoader.js";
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
  recordFsrsReview,
  getWeakSpotQueue,
  getFogOfWarStats,
  getTargetDiminishingFactor
} from "./geo/geoFsrs.js";
import {
  getCreatureMeta,
  evaluateCreatureEvolution,
  getCreatureDisplayName,
  getSubfieldRelic,
  GEO_BIOME_SKINS
} from "./ss-creatures.js";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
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

/* 3D Orthographic Globe & Equal-Earth Flat Projector */
function projectPoint(lon, lat, projMode, rotLon, rotLat, w, h) {
  const rad = Math.PI / 180;
  if (projMode === "flat") {
    const x = ((lon + 180) / 360) * w;
    const y = ((90 - lat) / 180) * h;
    return { x, y, visible: true };
  }
  const lam = lon * rad, phi = lat * rad;
  const lam0 = rotLon * rad, phi0 = rotLat * rad;
  const cosC = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(lam - lam0);
  const r = Math.min(w, h) * 0.43;
  const x = w * 0.5 + r * Math.cos(phi) * Math.sin(lam - lam0);
  const y = h * 0.5 - r * (Math.cos(phi0) * Math.sin(phi) - Math.sin(phi0) * Math.cos(phi) * Math.cos(lam - lam0));
  return { x, y, visible: cosC >= -0.05 };
}

export function mountGeoArena(hostEl, { profile, preset, onGeoComplete, onOpenSanctum, onLaunchClassicGeo }) {
  const engine = window.VCS_CREATURE_ENGINE;
  ensureGeoProgress(profile);

  /* Dual-GPU Context Protection: pause heavy ambient aurora shaders beneath map */
  window.VCS_FX_STAGE?.setLowYieldMode(true);
  window.VCS_FX_STAGE?.setBiomeAtmosphere(profile.creatures?.geo?.biomeSkin || "default");

  let dataset = null;
  let loadError = null;
  let pillar = preset?.pillar || (preset?.mode === "atlas_drill" ? "atlas" : "expedition");
  let expMode = preset?.expMode || "silhouette"; // silhouette | heatglobe | borderbridge | matrix | bearing | tradewinds
  let atlasFlavor = preset?.flavor || "find"; // name | find | flag | capital | physical | vermont | explore
  let atlasRegion = preset?.region || "world";
  let repairWeakSpots = Boolean(preset?.repairWeakSpots);
  let speedSprint = false;
  let projection = "globe"; // "globe" | "flat"
  let rotLon = 12;
  let rotLat = 18;
  let roundStreak = 0;
  let perkUsedThisRound = false;
  let perkHintText = "";
  let inspectedCountry = null;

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

  function reactTerrapin(kind) {
    const svg = hostEl.querySelector(".ss-geo-terrapin svg");
    if (svg && engine) engine.triggerCreatureReaction(svg);
    if (engine) engine.playSfx(kind || "hit");
  }

  function emitReward({ targetId, activityKey, bloomLevel, rightCount, totalCount, isBounty = false, biomeUnlock = null }) {
    const dim = targetId ? getTargetDiminishingFactor(profile, targetId) : { mult: 1, label: null };
    if (targetId) {
      recordFsrsReview(profile, targetId, rightCount > 0 ? (roundStreak >= 3 ? 4 : 3) : 1);
    }
    const baseXp = Math.round(40 * dim.mult);
    const bonusCoins = isBounty && rightCount > 0 ? 50 : 0;
    onGeoComplete({
      activityKey: activityKey || `geo_${pillar}_${expMode}`,
      bloomLevel: bloomLevel || 3,
      rightCount,
      totalCount,
      baseXp: Math.max(8, baseXp),
      baseCoins: Math.round(22 * dim.mult) + bonusCoins,
      biomeUnlock: rightCount > 0 ? biomeUnlock : null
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

  function renderGlobeSvg({ highlightIso3 = [], heatMap = {}, arcPts = [], showBeacons = true, interactive = true } = {}) {
    const w = 520, h = 280;
    const sp = ensureGeoProgress(profile);
    const masteredSet = new Set(sp.geoMastered || []);
    const highlightSet = new Set(highlightIso3);
    const countries = dataset?.countries || [];

    const bg = projection === "globe"
      ? `<defs><radialGradient id="vcs-globe-ocean" cx="42%" cy="35%" r="60%"><stop offset="0%" stop-color="#0f3460"/><stop offset="70%" stop-color="#091d3a"/><stop offset="100%" stop-color="#040d1d"/></radialGradient></defs>
         <circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * 0.43}" fill="url(#vcs-globe-ocean)" stroke="rgba(56,189,248,0.45)" stroke-width="1.8"/>`
      : `<rect width="${w}" height="${h}" rx="12" fill="#071a33" stroke="rgba(56,189,248,0.3)" stroke-width="1.5"/>`;

    const graticule = [];
    for (let lon = -150; lon <= 180; lon += 30) {
      const pts = [];
      for (let lat = -75; lat <= 75; lat += 15) {
        const p = projectPoint(lon, lat, projection, rotLon, rotLat, w, h);
        if (p.visible) pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      }
      if (pts.length > 1) graticule.push(`<polyline points="${pts.join(" ")}" fill="none" stroke="rgba(148,163,184,0.12)" stroke-width="0.8"/>`);
    }

    const nodes = [];
    for (const c of countries) {
      const p = projectPoint(c.point_on_feature[0], c.point_on_feature[1], projection, rotLon, rotLat, w, h);
      if (!p.visible) continue;
      const isMicro = c.area_km2 < 5000;
      const isMastered = masteredSet.has(c.iso_a3);
      const isHi = highlightSet.has(c.iso_a3);
      const heat = heatMap[c.iso_a3];
      const r = isHi ? 8 : isMicro ? 5.2 : Math.min(9.5, Math.max(3.6, Math.log10(c.area_km2 + 10) * 1.35));
      const fill = heat || (isHi ? "#fde047" : isMastered ? "#2dd4bf" : "rgba(148,163,184,0.58)");
      const stroke = isHi ? "#ffffff" : isMicro ? "#facc15" : "rgba(7,17,30,0.75)";
      /* Microstate Hit-Box Rescue: transparent 22px radius (44px diameter) touch target */
      const hitCircle = interactive && (isMicro || showBeacons)
        ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isMicro ? 14 : 9}" fill="transparent" data-globe-iso="${c.iso_a3}" style="cursor:pointer;"><title>${esc(c.name)} (${esc(c.capital)})</title></circle>`
        : "";
      nodes.push(
        `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${isHi ? 2.2 : 1.1}" pointer-events="none"/>${hitCircle}`
      );
    }

    /* Antimeridian-safe Great-Circle Geodesic Arc */
    let arcSvg = "";
    if (arcPts.length > 1) {
      const segs = [];
      let cur = [];
      for (let i = 0; i < arcPts.length; i++) {
        const pt = projectPoint(arcPts[i][0], arcPts[i][1], projection, rotLon, rotLat, w, h);
        if (!pt.visible || (cur.length && Math.hypot(pt.x - cur[cur.length - 1][0], pt.y - cur[cur.length - 1][1]) > 140)) {
          if (cur.length > 1) segs.push(cur.map((q) => q.join(",")).join(" "));
          cur = pt.visible ? [[Number(pt.x.toFixed(1)), Number(pt.y.toFixed(1))]] : [];
        } else {
          cur.push([Number(pt.x.toFixed(1)), Number(pt.y.toFixed(1))]);
        }
      }
      if (cur.length > 1) segs.push(cur.map((q) => q.join(",")).join(" "));
      arcSvg = segs.map((pts) => `<polyline points="${pts}" fill="none" stroke="#fde047" stroke-width="2.6" stroke-dasharray="6 4" stroke-linecap="round"/>`).join("");
    }

    return `
      <div style="position:relative;">
        <svg id="vcs-geo-globe" viewBox="0 0 ${w} ${h}" style="width:100%;max-height:290px;display:block;border-radius:12px;background:#040d1d;cursor:${projection === "globe" ? "grab" : "crosshair"};touch-action:none;">
          ${bg}${graticule.join("")}${nodes.join("")}${arcSvg}
        </svg>
        <div style="position:absolute;top:8px;right:8px;display:flex;gap:0.35rem;">
          <button type="button" class="ss-btn ss-btn--sm" id="geo-toggle-proj" style="min-height:32px;padding:0.2rem 0.6rem;font-size:0.72rem;">
            ${projection === "globe" ? "🌍 3D Globe" : "🗺️ Flat Equal-Earth"}
          </button>
        </div>
        <div style="position:absolute;bottom:8px;left:10px;font-size:0.68rem;color:var(--ss-muted);pointer-events:none;">
          ${projection === "globe" ? "Drag to rotate 3D Globe · Teal = Fog-of-War Mastered · Gold Ring = Microstate Beacon" : "Flat Regional Projection · Click any territory beacon"}
        </div>
      </div>
    `;
  }

  function renderTerrapinDock() {
    const cSlot = profile.creatures.geo;
    const dStat = profile.domainStats.geo;
    const evo = evaluateCreatureEvolution("geo", cSlot, dStat);
    const meta = getCreatureMeta("geo");
    const dispName = getCreatureDisplayName("geo", cSlot);
    const branchObj = cSlot.branch ? meta.branches[cSlot.branch] : null;
    const fog = getFogOfWarStats(profile, dataset?.countries?.length || 198);
    const svg = engine
      ? engine.renderCreatureSvg("geo", {
          stage: cSlot.stage, branch: branchObj, biomeSkin: cSlot.biomeSkin || "default",
          equipped: cSlot.equipped, equippedRelic: getSubfieldRelic(cSlot.equippedRelic),
          halos: profile.halos, width: 164, height: 164, lod: "card"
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
          <span>🌫️ Fog-of-War Atlas</span>
          <strong>${fog.count}/${fog.total} (${fog.pct}%)</strong>
        </div>
        <div class="ss-bar-track" style="margin-bottom:0.65rem;"><div class="ss-bar-fill" style="width:${fog.pct}%;background:#2dd4bf;"></div></div>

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
          <button type="button" class="ss-chip ${expMode === "silhouette" ? "is-active" : ""}" data-exp-mode="silhouette">🗺️ Silhouette Voyager</button>
          <button type="button" class="ss-chip ${expMode === "heatglobe" ? "is-active" : ""}" data-exp-mode="heatglobe">🌡️ Heat-Globe</button>
          <button type="button" class="ss-chip ${expMode === "borderbridge" ? "is-active" : ""}" data-exp-mode="borderbridge">🌉 Border Bridge</button>
          <button type="button" class="ss-chip ${expMode === "matrix" ? "is-active" : ""}" data-exp-mode="matrix">▦ Matrix Guild (3×3)</button>
          <button type="button" class="ss-chip ${expMode === "bearing" ? "is-active" : ""}" data-exp-mode="bearing">🧭 True Bearing</button>
          <button type="button" class="ss-chip ${expMode === "tradewinds" ? "is-active" : ""}" data-exp-mode="tradewinds">⛵ Trade Winds</button>
        </div>
        <div class="ss-card">
          ${expMode === "silhouette" ? renderSilhouetteInner(false) : ""}
          ${expMode === "heatglobe" ? renderHeatGlobeInner() : ""}
          ${expMode === "borderbridge" ? renderBorderBridgeInner() : ""}
          ${expMode === "matrix" ? renderMatrixInner() : ""}
          ${expMode === "bearing" ? renderBearingInner(false) : ""}
          ${expMode === "tradewinds" ? renderTradeInner(false) : ""}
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
        <svg viewBox="0 0 100 100" style="width:150px;height:150px;background:rgba(15,23,42,0.85);border:1px solid var(--ss-border);border-radius:14px;">
          <path d="${st.target.silhouette_path}" fill="#2dd4bf" stroke="#fde047" stroke-width="2" ${st.rotateHard ? 'transform="rotate(42 50 50)"' : ""}/>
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
    return `
      <span class="ss-kicker">Heat-Globe Deduction · Unlimited Guesses · OKLCH Thermal Gradient</span>
      ${renderGlobeSvg({ highlightIso3: st.solved ? [st.target.iso_a3] : [], heatMap })}
      <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;margin-top:0.65rem;">
        ${!st.solved ? `
          <input id="heat-input" list="vcs-country-datalist" class="ss-input" style="max-width:240px;" placeholder="Type or click globe...">
          <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="heat-guess-btn">Check Heat</button>
          <span style="font-size:0.78rem;color:var(--ss-muted);">Closest: <strong>${st.closestKm < Infinity ? `${st.closestKm.toLocaleString()} km` : "—"}</strong></span>
        ` : `
          <span class="ss-pill ss-pill--gold">🔥 Found ${esc(st.target.name)} in ${st.guesses.length} guesses!</span>
          <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="heat-next-btn">New Mystery Country →</button>
        `}
      </div>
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
      ${renderGlobeSvg({ highlightIso3: [...st.chain, st.end] })}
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
      ${renderGlobeSvg({ highlightIso3: [st.a.iso_a3, ...(st.locked ? [st.b.iso_a3] : [])], arcPts: st.arc, interactive: false })}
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
        <span class="ss-kicker">Study &amp; Explore Atlas · Zero Timer · Click Any Territory Beacon</span>
        ${renderGlobeSvg({ highlightIso3: [c.iso_a3] })}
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
        : `<h3 style="margin:0.2rem 0 0.6rem;">${st.kind === "name" ? "Identify the highlighted territory on the globe:" : `Locate <span style="color:#fde047;">${esc(st.target.name)}</span> (${esc(st.target.subregion)}):`}</h3>`;

    return `
      ${st.isWeakRepair ? `<span class="ss-badge ss-badge--bloom" style="margin-bottom:0.4rem;">🎯 FSRS Weak-Spot Repair (+50 Bonus 🪙)</span>` : ""}
      ${promptHtml}
      ${st.kind === "name" || st.kind === "find" ? renderGlobeSvg({ highlightIso3: st.kind === "name" || st.answered ? [st.target.iso_a3] : [] }) : ""}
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
      ${renderGlobeSvg({ highlightIso3: st.answered ? [st.targetCountry.iso_a3] : [] })}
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

    hostEl.innerHTML = `
      ${datalist}
      <div class="ss-geo-layout">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">
            <div>
              <span class="ss-kicker">GEO Zone · Unified Spatial RPG Arena</span>
              <h2 class="ss-title" style="margin:0;">4 Pillars · 3D Globe · Live Terrapin-Atlas Sync</h2>
            </div>
            <button type="button" class="ss-btn ss-btn--sm" id="geo-classic-atlas">🗺️ Classic Equal Earth Atlas</button>
          </div>

          <div class="ss-chip-row" style="margin-bottom:0.75rem;">
            <button type="button" class="ss-chip ${pillar === "daily" ? "is-active" : ""}" data-geo-pillar="daily">🌟 1. Daily Voyage</button>
            <button type="button" class="ss-chip ${pillar === "expedition" ? "is-active" : ""}" data-geo-pillar="expedition">🧭 2. Expedition Modes (6)</button>
            <button type="button" class="ss-chip ${pillar === "atlas" ? "is-active" : ""}" data-geo-pillar="atlas">📚 3. Atlas Drills (FSRS)</button>
            <button type="button" class="ss-chip ${pillar === "relic" ? "is-active" : ""}" data-geo-pillar="relic">🏛️ 4. Time &amp; Place Relic</button>
          </div>

          ${renderPillarContent()}
        </div>
        ${renderTerrapinDock()}
      </div>
    `;

    wireEvents();
  }

  function wireEvents() {
    hostEl.querySelectorAll("[data-geo-pillar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        pillar = btn.dataset.geoPillar;
        if (pillar !== "relic") window.VCS_FX_STAGE?.setMood("EXPLORE");
        if (pillar === "daily" && !dailyState) initDailyVoyage();
        if (pillar === "atlas") initAtlasDrill();
        if (pillar === "relic") initRelic();
        render();
      });
    });

    hostEl.querySelectorAll("[data-exp-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        expMode = btn.dataset.expMode;
        if (expMode === "silhouette") initSilhouette();
        else if (expMode === "heatglobe") initHeatGlobe();
        else if (expMode === "borderbridge") initBorderBridge();
        else if (expMode === "matrix") initMatrix();
        else if (expMode === "bearing") initBearing();
        else if (expMode === "tradewinds") initTradeWinds();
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
      projection = projection === "globe" ? "flat" : "globe";
      render();
    });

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

    /* Drag-to-rotate 3D Globe (zero-leak pointerup attached only during active drag) */
    const globeSvg = hostEl.querySelector("#vcs-geo-globe");
    if (globeSvg && projection === "globe") {
      let dragging = false, sx = 0, sy = 0, lastMove = 0;
      const onUp = () => { dragging = false; window.removeEventListener("pointerup", onUp); };
      globeSvg.addEventListener("pointerdown", (e) => {
        if (e.target.dataset?.globeIso) return;
        dragging = true; sx = e.clientX; sy = e.clientY;
        window.addEventListener("pointerup", onUp);
      });
      globeSvg.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const now = performance.now();
        if (now - lastMove < 28) return;
        lastMove = now;
        rotLon = ((rotLon - (e.clientX - sx) * 0.45 + 540) % 360) - 180;
        rotLat = Math.max(-65, Math.min(65, rotLat + (e.clientY - sy) * 0.35));
        sx = e.clientX; sy = e.clientY;
        render();
      });
    }

    /* Clickable territory beacons on globe */
    hostEl.querySelectorAll("[data-globe-iso]").forEach((el) => {
      el.addEventListener("click", (e) => {
        const iso3 = el.dataset.globeIso;
        const c = dataset.byIso3.get(iso3);
        if (!c) return;
        window.VCS_FX_STAGE?.triggerPinSonar(e.clientX, e.clientY, 88);
        window.VCS_AUDIO?.playGeoPin(true);
        if (pillar === "atlas" && atlasFlavor === "explore") {
          inspectedCountry = c;
          render();
        } else if (pillar === "expedition" && expMode === "heatglobe" && heatState && !heatState.solved) {
          submitHeatGuess(c);
        } else if (pillar === "atlas" && atlasState && !atlasState.answered && atlasState.kind === "find") {
          const btn = hostEl.querySelector(`[data-atlas-pick="${iso3}"]`);
          if (btn) btn.click();
        } else if (pillar === "relic" && relicState && !relicState.answered) {
          const btn = hostEl.querySelector(`[data-relic-pick="${iso3}"]`);
          if (btn) btn.click();
        }
      });
    });

    /* Compass Pulse Perk */
    hostEl.querySelector("#geo-perk-pulse")?.addEventListener("click", () => {
      perkUsedThisRound = true;
      const t = (pillar === "expedition" && expMode === "silhouette" && silState?.target) ||
        (pillar === "expedition" && expMode === "heatglobe" && heatState?.target) ||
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

    /* Heat-Globe */
    function submitHeatGuess(match) {
      if (!match || !heatState || heatState.solved) return;
      const km = match.iso_a3 === heatState.target.iso_a3 ? 0 : distanceKm(match.point_on_feature, heatState.target.point_on_feature);
      heatState.guesses.push({ iso_a3: match.iso_a3, name: match.name, km, color: heatColorOklch(km) });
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

    /* Atlas Drills */
    hostEl.querySelectorAll("[data-atlas-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!atlasState || atlasState.answered) return;
        atlasState.answered = btn.dataset.atlasPick;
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
          biomeUnlock: atlasState.kind === "vermont" ? "alpine" : null
        });
        render();
      });
    });
    hostEl.querySelector("#atlas-next-btn")?.addEventListener("click", () => { initAtlasDrill(); render(); });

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
        const sp = ensureGeoProgress(profile);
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
    if (pillar === "daily") initDailyVoyage();
    else if (pillar === "expedition") initSilhouette();
    else if (pillar === "atlas") initAtlasDrill();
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
