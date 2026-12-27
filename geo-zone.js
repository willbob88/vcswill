/* ==========================================================================
   VCS GEO ZONE — STANDALONE GEOGRAPHY MASTERY ARENA & CARTOGRAPHY ENGINE
   - Non-destructive integration: adds glowing "GEO Zone" button to top nav
     next to EXP Zone & Pet Arena; hooks directly into VCS_STATE (+XP/+Coins),
     VCS_PET_ARENA flying coins, VCS_EXP_ZONE, and auth-sync (vcs:state-changed).
   - Versioned localStorage state (`vcs_geo_zone_v1`) wrapped in try/catch.
   - 8 Geography Expeditions + Study Atlas (Explore Mode) + Fog-of-War to
     Illuminated World Map with Territory Ignition & 1.5s Amber Error Teaching.
   - Live Combo Multiplier (1.0x -> 3.0x GLOBAL OVERDRIVE), Momentum Fuse,
     ~15% Variable-Ratio Golden Discovery Crits, Near-Miss Atlas Chest Spinner,
     5 Cartographer Ranks, 12 3D Holographic Passport Stamps, & HiDPI Canvas FX.
   ========================================================================== */
window.VCS_GEO_ZONE = (function () {
  "use strict";

  var STORAGE_KEY = "vcs_geo_zone_v1";
  var DATA = window.VCS_GEO_DATA || null;
  var MAX_PARTICLES = 130;
  var FUSE_DURATION_MS = 15000;
  var ROUND_LENGTH = 10;

  /* Runtime State & Guard Flags */
  var state = null;
  var overlayEl = null;
  var fxCanvas = null;
  var fxCtx = null;
  var particles = [];
  var fxRafId = null;
  var fxLastTime = 0;

  var isOpen = false;
  var isStudyAtlas = false;
  var isTransitioning = false;
  var isSpinning = false;
  var activeSubModal = null;

  var selectedRegion = "world";
  var selectedGeoGrade = "all";
  var mapProjection = "equalEarth";
  var selectedAtlasTarget = null;
  var round = null;
  var fuseRafId = null;
  var fuseStartMs = 0;
  var stepTimerId = null;
  var amberTimerId = null;
  var toastTimerId = null;
  var zoomRafId = null;
  var currentViewBox = [0, 0, 1000, 500];
  var freshStampIds = {};

  /* ChromeOS-safe crisp inline SVG icons */
  var ICONS = {
    globe: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M2.8 10H17.2"/><path d="M10 2.5C12.2 4.7 13.4 7.3 13.4 10C13.4 12.7 12.2 15.3 10 17.5C7.8 15.3 6.6 12.7 6.6 10C6.6 7.3 7.8 4.7 10 2.5Z"/></svg>',
    atlas: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5.2L7.7 3.5L12.3 5.2L17 3.5V14.8L12.3 16.5L7.7 14.8L3 16.5V5.2Z"/><path d="M7.7 3.5V14.8M12.3 5.2V16.5"/></svg>',
    passport: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2.5" width="12" height="15" rx="2"/><circle cx="10" cy="9" r="3"/><path d="M7.5 14.2H12.5"/></svg>',
    chest: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="15" height="11" rx="2"/><path d="M2.5 10H17.5"/><rect x="8.5" y="8.6" width="3" height="3.2" rx="0.7" fill="currentColor"/></svg>'
  };

  /* ------------------------------------------------------------------------
     1. SAFE STORAGE, UTILITIES & GLOBAL REWARD HOOKS
     ------------------------------------------------------------------------ */
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getLocalDateKey() {
    if (window.VCS_STATE && typeof window.VCS_STATE.getLocalDateKey === "function") {
      return window.VCS_STATE.getLocalDateKey();
    }
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function defaultGeoState() {
    return {
      version: 1,
      conquered: {},
      conqueredWater: {},
      masteredModes: {},
      geoPoints: 0,
      bestAccuracy: {},
      chestSpins: 1,
      stamps: {},
      dailyDoneDate: "",
      lastMode: "continents",
      lastRegion: "world",
      totalCorrect: 0,
      totalAnswered: 0
    };
  }

  function loadGeoState() {
    var base = defaultGeoState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return base;
      return {
        version: 1,
        conquered: parsed.conquered && typeof parsed.conquered === "object" ? parsed.conquered : {},
        conqueredWater: parsed.conqueredWater && typeof parsed.conqueredWater === "object" ? parsed.conqueredWater : {},
        masteredModes: parsed.masteredModes && typeof parsed.masteredModes === "object" ? parsed.masteredModes : {},
        geoPoints: Number(parsed.geoPoints) || 0,
        bestAccuracy: parsed.bestAccuracy && typeof parsed.bestAccuracy === "object" ? parsed.bestAccuracy : {},
        chestSpins: Math.max(0, Number(parsed.chestSpins != null ? parsed.chestSpins : 1) || 0),
        stamps: parsed.stamps && typeof parsed.stamps === "object" ? parsed.stamps : {},
        dailyDoneDate: typeof parsed.dailyDoneDate === "string" ? parsed.dailyDoneDate : "",
        lastMode: typeof parsed.lastMode === "string" ? parsed.lastMode : "continents",
        lastRegion: typeof parsed.lastRegion === "string" ? parsed.lastRegion : "world",
        totalCorrect: Number(parsed.totalCorrect) || 0,
        totalAnswered: Number(parsed.totalAnswered) || 0
      };
    } catch (e) {
      return base;
    }
  }

  function saveGeoState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* ignore quota / private mode */ }
    updateNavBadge();
  }

  function isQuietMotion() {
    if (window.VCS_JUICE && typeof window.VCS_JUICE.isQuietMotion === "function") {
      return window.VCS_JUICE.isQuietMotion();
    }
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function playGeoChime(arg) {
    if (window.VCS_JUICE && typeof window.VCS_JUICE.playChime === "function") {
      window.VCS_JUICE.playChime(arg);
    }
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function getRank(pts) {
    var ranks = DATA ? DATA.RANKS : [];
    var current = ranks[0] || { lv: 1, minPts: 0, title: "Lost Traveler", c1: "#38bdf8", c2: "#6366f1" };
    for (var i = 0; i < ranks.length; i++) {
      if (pts >= ranks[i].minPts) current = ranks[i];
    }
    return current;
  }

  function renderRankCrestSvg(rank) {
    var c1 = (rank && rank.c1) || "#38bdf8";
    var c2 = (rank && rank.c2) || "#6366f1";
    var lv = (rank && rank.lv) || 1;
    var gid = "gz-crest-g-" + lv;
    return '<svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="' + c1 + '"/><stop offset="100%" stop-color="' + c2 + '"/>' +
      '</linearGradient></defs>' +
      '<circle cx="24" cy="24" r="21" fill="rgba(15,23,42,0.85)" stroke="url(#' + gid + ')" stroke-width="2.4"/>' +
      '<circle cx="24" cy="24" r="16" stroke="' + c1 + '" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="3 2.5"/>' +
      '<polygon points="24,6 28.5,20 42,24 28.5,28 24,42 19.5,28 6,24 19.5,20" fill="url(#' + gid + ')" fill-opacity="0.9"/>' +
      '<circle cx="24" cy="24" r="5" fill="#0f172a" stroke="#fef08a" stroke-width="1.6"/>' +
      '<text x="24" y="26.5" text-anchor="middle" fill="#fef08a" font-family="JetBrains Mono, monospace" font-size="8" font-weight="800">' + lv + '</text>' +
    '</svg>';
  }

  function getWorldConquestStats() {
    var total = DATA ? DATA.COUNTRIES.length : 44;
    var lit = 0;
    if (DATA) {
      DATA.COUNTRIES.forEach(function (c) {
        if (state.conquered[c.id]) lit += 1;
      });
    }
    var pct = total ? Math.round((lit / total) * 100) : 0;
    return { lit: lit, total: total, pct: pct };
  }

  function getRegionStats(regionId) {
    var list = DATA ? DATA.COUNTRIES.filter(function (c) { return c.region === regionId; }) : [];
    var lit = list.filter(function (c) { return Boolean(state.conquered[c.id]); }).length;
    var total = list.length;
    var pct = total ? Math.round((lit / total) * 100) : 0;
    return { lit: lit, total: total, left: Math.max(0, total - lit), pct: pct };
  }

  function awardGlobalRewards(xpGain, coinGain, opts) {
    opts = opts || {};
    var safeXp = Math.max(0, Math.round(xpGain || 0));
    var safeCoins = Math.max(0, Math.round(coinGain || 0));
    var updated = null;

    if (window.VCS_STATE && typeof window.VCS_STATE.updateState === "function") {
      updated = window.VCS_STATE.updateState(function (st) {
        st.xp = Math.max(0, (Number(st.xp) || 0) + safeXp);
        st.coins = Math.max(0, (Number(st.coins) || 0) + safeCoins);
        if (opts.bonusDrop) {
          st.waterDrops = Math.max(0, (Number(st.waterDrops) || 0) + opts.bonusDrop);
        }
        return st;
      });
    }

    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncHeader === "function" && updated) {
      window.VCS_SHELL.syncHeader(updated);
    }

    try {
      window.dispatchEvent(new CustomEvent("vcs:state-changed", {
        detail: { state: updated, source: "geo-zone" }
      }));
    } catch (e) { /* ignore */ }

    if (opts.emitPassEvent) {
      try {
        window.dispatchEvent(new CustomEvent("vcs:quickcheck-pass", {
          detail: {
            skillId: opts.skillId || "geo-expedition",
            xp: safeXp,
            coins: safeCoins,
            anchorEl: opts.anchorEl || document.getElementById("gz-nav-btn")
          }
        }));
      } catch (e) { /* ignore */ }
    }

    if (opts.goldenCoins && window.VCS_PET_ARENA && typeof window.VCS_PET_ARENA.launchFlyingCoins === "function") {
      try {
        window.VCS_PET_ARENA.launchFlyingCoins(opts.anchorEl || document.getElementById("gz-nav-btn"), 7);
      } catch (e) { /* ignore */ }
    }
  }

  /* ------------------------------------------------------------------------
     2. HIDPI CANVAS PARTICLE ENGINE (130-PARTICLE CAP, AUTO-PAUSE)
     ------------------------------------------------------------------------ */
  function resizeFxCanvas() {
    if (!fxCanvas || !fxCtx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth || 1280;
    var h = window.innerHeight || 720;
    fxCanvas.width = Math.round(w * dpr);
    fxCanvas.height = Math.round(h * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnCanvasBurst(x, y, count, palette) {
    if (!isOpen || document.hidden || isQuietMotion() || !fxCtx) return;
    var colors = palette || ["#38bdf8", "#34d399", "#fde047", "#ffffff"];
    var n = Math.min(count || 18, Math.max(0, MAX_PARTICLES - particles.length));
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 70 + Math.random() * 210;
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 2.5 + Math.random() * 4.5,
        color: colors[i % colors.length],
        alpha: 1,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.55,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        rect: i % 3 === 0
      });
    }
    ensureFxLoop();
  }

  function ensureFxLoop() {
    if (fxRafId || !isOpen || document.hidden || !particles.length) return;
    fxLastTime = performance.now();
    fxRafId = requestAnimationFrame(stepFxLoop);
  }

  function stopFxLoop() {
    if (fxRafId) {
      cancelAnimationFrame(fxRafId);
      fxRafId = null;
    }
    if (fxCtx && fxCanvas) {
      fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
  }

  function stepFxLoop(now) {
    fxRafId = null;
    if (!isOpen || document.hidden || !fxCtx) {
      stopFxLoop();
      return;
    }
    var dt = Math.min((now - fxLastTime) / 1000, 0.05);
    fxLastTime = now;

    var w = window.innerWidth || 1280;
    var h = window.innerHeight || 720;
    fxCtx.clearRect(0, 0, w, h);

    var next = [];
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) continue;
      p.vy += 320 * dt;
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      p.alpha = 1 - (p.life / p.maxLife);

      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.alpha);
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.fillStyle = p.color;
      if (p.rect) {
        fxCtx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
      } else {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.size * 0.62, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
      next.push(p);
    }
    particles = next;
    if (particles.length) {
      fxRafId = requestAnimationFrame(stepFxLoop);
    }
  }

  function getScreenCoordsOfSvgPoint(svgX, svgY) {
    var svg = document.getElementById("gz-world-svg");
    if (!svg) return { x: window.innerWidth * 0.4, y: window.innerHeight * 0.45 };
    var rect = svg.getBoundingClientRect();
    var vb = currentViewBox;
    var nx = (svgX - vb[0]) / (vb[2] || 1000);
    var ny = (svgY - vb[1]) / (vb[3] || 500);
    return {
      x: rect.left + Math.max(0.05, Math.min(0.95, nx)) * rect.width,
      y: rect.top + Math.max(0.05, Math.min(0.95, ny)) * rect.height
    };
  }

  function showFloatPop(x, y, text, isGold) {
    var el = document.createElement("div");
    el.className = "gz-float-pop" + (isGold ? " gz-float-pop--gold" : "");
    el.textContent = text;
    el.style.left = Math.round(Math.max(90, Math.min(window.innerWidth - 90, x))) + "px";
    el.style.top = Math.round(Math.max(70, Math.min(window.innerHeight - 60, y))) + "px";
    document.body.appendChild(el);
    var removed = false;
    function cleanup() {
      if (removed) return;
      removed = true;
      if (el.parentNode) el.parentNode.removeChild(el);
    }
    el.addEventListener("animationend", cleanup, { once: true });
    setTimeout(cleanup, 1100);
  }

  function triggerGoldenBloom() {
    if (isQuietMotion()) return;
    var el = document.createElement("div");
    el.className = "gz-golden-flash";
    document.body.appendChild(el);
    var removed = false;
    function cleanup() {
      if (removed) return;
      removed = true;
      if (el.parentNode) el.parentNode.removeChild(el);
    }
    el.addEventListener("animationend", cleanup, { once: true });
    setTimeout(cleanup, 750);
  }

  /* ------------------------------------------------------------------------
     3. TOP NAVIGATION BUTTON INJECTION & NOTIFICATION BADGE
     ------------------------------------------------------------------------ */
  function getUnclaimedAttentionCount() {
    var count = 0;
    if (state.chestSpins > 0) count += state.chestSpins;
    if (state.dailyDoneDate !== getLocalDateKey()) count += 1;
    return count;
  }

  function updateNavBadge() {
    var badge = document.getElementById("gz-nav-badge");
    var btn = document.getElementById("gz-nav-btn");
    var count = getUnclaimedAttentionCount();
    if (badge) {
      if (count > 0) {
        badge.textContent = count > 9 ? "9+" : String(count);
        badge.hidden = false;
      } else {
        badge.hidden = true;
      }
    }
    if (btn) {
      btn.title = count > 0
        ? (count === 1 ? "1 GEO reward ready to claim" : count + " GEO rewards ready to claim")
        : "GEO Zone — Interactive World Map & Geography Expeditions";
    }
  }

  function injectNavButton() {
    if (document.getElementById("gz-nav-btn")) {
      updateNavBadge();
      return true;
    }
    var stripHost = document.getElementById("vcs-arena-launchers");
    var nav = stripHost || document.querySelector(".vcs-dest-tabs");
    if (!nav) return false;
    if (!stripHost) nav.classList.add("gz-has-nav");

    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "gz-nav-btn";
    btn.className = "vcs-dest-tab gz-nav-btn";
    btn.setAttribute("data-dest", "geo");
    btn.setAttribute("aria-label", "Open GEO Zone Geography Mastery Arena");
    btn.innerHTML =
      ICONS.globe +
      '<span>GEO Zone</span>' +
      '<span class="gz-nav-btn-clip" aria-hidden="true"><span class="gz-nav-shimmer"></span></span>' +
      '<span class="gz-nav-badge" id="gz-nav-badge" hidden>1</span>';

    btn.addEventListener("click", function () {
      openGeoZone();
    });
    nav.appendChild(btn);
    updateNavBadge();
    return true;
  }

  /* ------------------------------------------------------------------------
     4. INTERACTIVE NATURAL EARTH WORLD MAP (EQUAL EARTH + MERCATOR TOGGLE)
     ------------------------------------------------------------------------ */
  function getCountryXY(c) {
    if (!c) return [500, 250];
    if (DATA && typeof DATA.getCountryGeom === "function") {
      var g = DATA.getCountryGeom(c, mapProjection);
      return [g.cx, g.cy];
    }
    return [c.cx, c.cy];
  }

  function getWaterXY(item) {
    if (!item) return [500, 250];
    if (DATA && typeof DATA.getWaterPos === "function") {
      return DATA.getWaterPos(item, mapProjection);
    }
    return [item.x, item.y];
  }

  function buildExpeditionRoutesHtml() {
    if (!DATA || !Array.isArray(DATA.EXPEDITION_ROUTES)) return "";
    var out = [];
    DATA.EXPEDITION_ROUTES.forEach(function (pair, idx) {
      var c1 = DATA.countryById[pair[0]];
      var c2 = DATA.countryById[pair[1]];
      if (!c1 || !c2) return;
      var p1 = getCountryXY(c1);
      var p2 = getCountryXY(c2);
      var mx = (p1[0] + p2[0]) / 2;
      var my = (p1[1] + p2[1]) / 2;
      var dx = p2[0] - p1[0];
      var dy = p2[1] - p1[1];
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 620) return;
      var lift = Math.min(34, dist * 0.14);
      var ctrlX = Math.round(mx * 10) / 10;
      var ctrlY = Math.round((my - lift) * 10) / 10;
      var bothLit = state.conquered[c1.id] && state.conquered[c2.id];
      out.push(
        '<path class="gz-route-arc' + (bothLit ? ' is-lit' : '') + '" ' +
        'd="M' + p1[0] + ' ' + p1[1] + ' Q' + ctrlX + ' ' + ctrlY + ' ' + p2[0] + ' ' + p2[1] + '" ' +
        'style="animation-delay:' + ((idx % 6) * -0.9).toFixed(1) + 's"/>'
      );
    });
    return out.join("");
  }

  function buildMissionPinsHtml() {
    if (!DATA) return "";
    var hideNames = round && !round.done && (round.modeId === "pinpoint" || round.modeId === "continents");
    var refCid = round && !round.done && round.questions && round.questions[round.idx] ? round.questions[round.idx].refCountryId : "";
    var out = [];
    DATA.COUNTRIES.forEach(function (c) {
      var isLit = Boolean(state.conquered[c.id]);
      var isRef = Boolean(refCid && refCid === c.id);
      if (!isLit && !isRef) return;
      var xy = getCountryXY(c);
      out.push(
        '<g class="gz-mission-pin' + (isRef ? ' is-active-mission' : '') + '" transform="translate(' + xy[0] + ' ' + xy[1] + ')" pointer-events="none">' +
          '<circle class="gz-pin-pulse" r="' + (isRef ? 8.5 : 5.2) + '"/>' +
          '<circle class="gz-pin-core" r="' + (isRef ? 3.2 : 2.1) + '"/>' +
          (!hideNames && isRef ? '<title>' + esc(c.name) + '</title>' : '') +
        '</g>'
      );
    });
    return out.join("");
  }

  function buildWorldMapSvgHtml() {
    if (!DATA) return "";
    var grat = typeof DATA.getGraticule === "function" ? DATA.getGraticule(mapProjection) : null;
    var bgLandD = mapProjection === "mercator" ? (DATA.BG_LAND_MERCATOR_D || DATA.BG_LAND_D || "") : (DATA.BG_LAND_D || "");
    var antD = mapProjection === "mercator" ? (DATA.ANTARCTICA_MERCATOR_D || DATA.ANTARCTICA_D || "") : (DATA.ANTARCTICA_D || "");
    var lines = [];

    /* Curved Equal Earth / Mercator Ocean Globe Backdrop + Sheen */
    if (grat && grat.globePath) {
      lines.push('<path class="gz-globe-ocean" d="' + grat.globePath + '"/>');
      lines.push('<path class="gz-ocean-sheen" d="' + grat.globePath + '" clip-path="url(#gz-globe-clip)"/>');
    }

    /* Faint ocean bathymetry contours clipped to globe */
    var pacPos = DATA.project ? DATA.project(-142, 0, mapProjection) : [120, 250];
    var atlPos = DATA.project ? DATA.project(-36, 12, mapProjection) : [390, 220];
    var indPos = DATA.project ? DATA.project(76, -22, mapProjection) : [700, 325];
    lines.push('<g clip-path="url(#gz-globe-clip)">');
    lines.push('<ellipse class="gz-bathymetry" cx="' + pacPos[0] + '" cy="' + pacPos[1] + '" rx="92" ry="60"/>');
    lines.push('<ellipse class="gz-bathymetry" cx="' + atlPos[0] + '" cy="' + atlPos[1] + '" rx="64" ry="86"/>');
    lines.push('<ellipse class="gz-bathymetry" cx="' + indPos[0] + '" cy="' + indPos[1] + '" rx="78" ry="56"/>');

    /* Projected Cartographic Graticule + Equator / Tropics / Prime Meridian */
    if (grat) {
      grat.gridPaths.forEach(function (d) {
        lines.push('<path class="gz-grid-line" d="' + d + '"/>');
      });
      lines.push('<path class="gz-tropic-line" d="' + grat.tropicCancerPath + '"/>');
      lines.push('<text class="gz-tropic-label" x="' + grat.labels.cancer.x + '" y="' + grat.labels.cancer.y + '">TROPIC OF CANCER 23.5°N</text>');
      lines.push('<path class="gz-tropic-line" d="' + grat.tropicCapricornPath + '"/>');
      lines.push('<text class="gz-tropic-label" x="' + grat.labels.capricorn.x + '" y="' + grat.labels.capricorn.y + '">TROPIC OF CAPRICORN 23.5°S</text>');
      lines.push('<path class="gz-axis-line" d="' + grat.equatorPath + '"/>');
      lines.push('<text class="gz-axis-label" x="' + grat.labels.equator.x + '" y="' + grat.labels.equator.y + '">EQUATOR 0°</text>');
      lines.push('<path class="gz-axis-line" d="' + grat.primeMeridianPath + '"/>');
      lines.push('<text class="gz-axis-label" x="' + grat.labels.primeMeridian.x + '" y="' + grat.labels.primeMeridian.y + '">PRIME MERIDIAN 0°</text>');
    }
    lines.push('</g>');

    /* Accurate Natural Earth 110m Background Landmasses (Greenland, Iceland, Ireland, Philippines, Caribbean, etc.) */
    if (bgLandD) {
      lines.push('<path id="gz-bg-land" class="gz-bg-land" d="' + bgLandD + '" aria-hidden="true"/>');
    }

    /* Natural Earth Antarctica */
    var antLit = state.conqueredWater && state.conqueredWater.CONT_AN ? " is-mastered" : "";
    lines.push(
      '<path id="gz-antarctica" class="gz-antarctica' + antLit + '" d="' + antD + '" ' +
      'data-territory="ANTARCTICA" role="button" tabindex="0" aria-label="Antarctica"/>'
    );

    /* 45 Interactive Natural Earth Nations (pathLength=100 for stroke-dashoffset ignition) */
    var ISLAND_HIT_IDS = { CU: 13, GB: 14, GR: 13, KR: 13, JP: 18, ID: 20, MG: 14, NZ: 18 };
    DATA.COUNTRIES.forEach(function (c) {
      var lit = state.conquered[c.id] ? " is-mastered" : "";
      var g = DATA.getCountryGeom ? DATA.getCountryGeom(c, mapProjection) : { d: c.d, cx: c.cx, cy: c.cy };
      if (ISLAND_HIT_IDS[c.id]) {
        lines.push(
          '<circle cx="' + g.cx + '" cy="' + g.cy + '" r="' + ISLAND_HIT_IDS[c.id] + '" ' +
          'fill="rgba(56,189,248,0.001)" style="cursor:pointer" data-country="' + c.id + '" aria-hidden="true"/>'
        );
      }
      lines.push(
        '<path class="gz-country' + lit + '" id="gz-c-' + c.id + '" d="' + g.d + '" ' +
        'pathLength="100" data-country="' + c.id + '" role="button" tabindex="0" aria-label="' + esc(c.name) + '"/>'
      );
    });

    /* Animated Dashed Expedition Paths & Mission Pins */
    lines.push('<g id="gz-routes-layer" pointer-events="none">' + buildExpeditionRoutesHtml() + '</g>');
    lines.push('<g id="gz-pins-layer" pointer-events="none">' + buildMissionPinsHtml() + '</g>');

    /* Outer Globe Rim Highlight */
    if (grat && grat.globePath) {
      lines.push('<path class="gz-globe-rim" d="' + grat.globePath + '" pointer-events="none"/>');
    }

    /* Ocean & Sea Sonar Nodes (shown in Continents & Oceans mode and Study Atlas) */
    var showWater = isStudyAtlas || (round && round.modeId === "continents");
    var waterHtml = '<g id="gz-water-layer"' + (showWater ? '' : ' style="display:none"') + '>';
    DATA.WATER_AND_CONTINENTS.forEach(function (w) {
      if (w.kind === "continent") return;
      var wLit = state.conqueredWater[w.id] ? " is-mastered" : "";
      var showLabel = isStudyAtlas;
      var wxy = getWaterXY(w);
      waterHtml +=
        '<g class="gz-water-node' + wLit + '" id="gz-w-' + w.id + '" data-water="' + w.id + '" role="button" tabindex="0" aria-label="' + esc(w.name) + '">' +
          '<circle class="gz-water-ring" cx="' + wxy[0] + '" cy="' + wxy[1] + '" r="' + (w.r || 26) + '"/>' +
          '<circle cx="' + wxy[0] + '" cy="' + wxy[1] + '" r="3.4" fill="#38bdf8"/>' +
          (showLabel ? '<text class="gz-water-label" x="' + wxy[0] + '" y="' + (wxy[1] + 14) + '">' + esc(w.name.replace(" Ocean", "").replace(" Sea", "")) + '</text>' : '') +
        '</g>';
    });
    waterHtml += '</g>';

    return '<svg id="gz-world-svg" viewBox="' + currentViewBox.join(" ") + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive Natural Earth World Map (' + (mapProjection === "mercator" ? "Mercator" : "Equal Earth") + ' projection)">' +
      '<defs>' +
        (grat && grat.globePath ? '<clipPath id="gz-globe-clip"><path d="' + grat.globePath + '"/></clipPath>' : '') +
        '<radialGradient id="gz-ocean-grad" cx="50%" cy="44%" r="65%">' +
          '<stop offset="0%" stop-color="#0f2a52"/><stop offset="60%" stop-color="#081834"/><stop offset="100%" stop-color="#040d1f"/>' +
        '</radialGradient>' +
        '<linearGradient id="gz-sheen-grad" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="rgba(125,211,252,0)"/><stop offset="48%" stop-color="rgba(125,211,252,0.09)"/><stop offset="100%" stop-color="rgba(56,189,248,0)"/>' +
        '</linearGradient>' +
        '<linearGradient id="gz-mastered-grad" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#059669"/><stop offset="65%" stop-color="#10b981"/><stop offset="100%" stop-color="#facc15"/>' +
        '</linearGradient>' +
        '<linearGradient id="gz-ignition-grad" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#34d399"/><stop offset="100%" stop-color="#fef08a"/>' +
        '</linearGradient>' +
      '</defs>' +
      lines.join("") +
      waterHtml +
      '<g id="gz-ping-layer" pointer-events="none"></g>' +
    '</svg>';
  }

  function refreshMissionPinsLayer() {
    var pins = document.getElementById("gz-pins-layer");
    if (pins) pins.innerHTML = buildMissionPinsHtml();
    var routes = document.getElementById("gz-routes-layer");
    if (routes) routes.innerHTML = buildExpeditionRoutesHtml();
  }

  function setMapProjection(projMode) {
    var next = projMode === "mercator" ? "mercator" : "equalEarth";
    if (next === mapProjection) return;
    mapProjection = next;
    if (overlayEl) {
      overlayEl.querySelectorAll(".gz-proj-btn").forEach(function (btn) {
        var active = btn.getAttribute("data-proj") === mapProjection;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    }
    var vp = overlayEl ? overlayEl.querySelector(".gz-map-viewport") : null;
    if (vp) {
      var targetVb = (DATA && typeof DATA.getRegionViewBox === "function")
        ? DATA.getRegionViewBox(selectedRegion, mapProjection).split(" ").map(Number)
        : [0, 0, 1000, 500];
      currentViewBox = targetVb;
      var oldSvg = document.getElementById("gz-world-svg");
      if (oldSvg && oldSvg.parentNode) oldSvg.parentNode.removeChild(oldSvg);
      vp.insertAdjacentHTML("beforeend", buildWorldMapSvgHtml());
      wireMapInteractions();
      if (round && !round.done && round.questions && round.questions[round.idx] && round.questions[round.idx].refCountryId) {
        var refEl = document.getElementById("gz-c-" + round.questions[round.idx].refCountryId);
        if (refEl) refEl.classList.add("is-ref-focus");
      }
      if (isStudyAtlas && selectedAtlasTarget && selectedAtlasTarget.kind === "country") {
        var selEl = document.getElementById("gz-c-" + selectedAtlasTarget.item.id);
        if (selEl) selEl.classList.add("is-selected-atlas");
      }
    }
    playGeoChime("click");
  }

  function animateViewBoxTo(regionId) {
    if (!DATA) return;
    var vbStr = typeof DATA.getRegionViewBox === "function"
      ? DATA.getRegionViewBox(regionId, mapProjection)
      : ((DATA.REGIONS.find(function (r) { return r.id === regionId; }) || DATA.REGIONS[0]).viewBox);
    var target = vbStr.split(" ").map(Number);
    var svg = document.getElementById("gz-world-svg");
    if (!svg) {
      currentViewBox = target;
      return;
    }
    if (zoomRafId) {
      cancelAnimationFrame(zoomRafId);
      zoomRafId = null;
    }
    if (isQuietMotion()) {
      currentViewBox = target;
      svg.setAttribute("viewBox", target.join(" "));
      return;
    }
    var start = currentViewBox.slice();
    var t0 = performance.now();
    var dur = 380;
    function step(now) {
      var u = Math.min(1, (now - t0) / dur);
      var ease = 1 - Math.pow(1 - u, 3);
      var cur = [
        start[0] + (target[0] - start[0]) * ease,
        start[1] + (target[1] - start[1]) * ease,
        start[2] + (target[2] - start[2]) * ease,
        start[3] + (target[3] - start[3]) * ease
      ];
      currentViewBox = cur;
      svg.setAttribute("viewBox", cur.map(function (v) { return Math.round(v * 10) / 10; }).join(" "));
      if (u < 1) {
        zoomRafId = requestAnimationFrame(step);
      } else {
        zoomRafId = null;
      }
    }
    zoomRafId = requestAnimationFrame(step);
  }

  function spawnMapRadarPing(svgX, svgY, cyan) {
    var layer = document.getElementById("gz-ping-layer");
    if (!layer || isQuietMotion()) return;
    var ns = "http://www.w3.org/2000/svg";
    var c = document.createElementNS(ns, "circle");
    c.setAttribute("cx", String(svgX));
    c.setAttribute("cy", String(svgY));
    c.setAttribute("r", "12");
    c.setAttribute("class", "gz-ping-circle" + (cyan ? " gz-ping-circle--cyan" : ""));
    layer.appendChild(c);
    setTimeout(function () {
      if (c.parentNode) c.parentNode.removeChild(c);
    }, 850);
  }

  function igniteCountryOnMap(countryId, isGolden) {
    if (!countryId || !DATA || !DATA.countryById[countryId]) return false;
    var wasNew = !state.conquered[countryId];
    state.conquered[countryId] = true;
    var c = DATA.countryById[countryId];
    var xy = getCountryXY(c);
    var pathEl = document.getElementById("gz-c-" + countryId);
    if (pathEl) {
      pathEl.classList.remove("is-igniting", "is-amber-teach");
      void pathEl.getBoundingClientRect();
      pathEl.classList.add("is-mastered", "is-igniting");
      setTimeout(function () {
        if (pathEl) pathEl.classList.remove("is-igniting");
      }, 950);
    }
    refreshMissionPinsLayer();
    spawnMapRadarPing(xy[0], xy[1], false);
    spawnMapRadarPing(xy[0], xy[1], true);
    var scr = getScreenCoordsOfSvgPoint(xy[0], xy[1]);
    spawnCanvasBurst(scr.x, scr.y, isGolden ? 34 : 20, isGolden ? ["#fde047", "#f59e0b", "#ffffff", "#34d399"] : ["#38bdf8", "#34d399", "#fde047", "#ffffff"]);
    return wasNew;
  }

  function igniteWaterOrContinentOnMap(item, isGolden) {
    if (!item) return false;
    var wasNew = !state.conqueredWater[item.id];
    state.conqueredWater[item.id] = true;
    if (item.kind === "continent" && Array.isArray(item.matchIds)) {
      item.matchIds.forEach(function (cid) {
        var el = cid === "ANTARCTICA" ? document.getElementById("gz-antarctica") : document.getElementById("gz-c-" + cid);
        if (el) {
          el.classList.add("is-igniting");
          if (cid === "ANTARCTICA") el.classList.add("is-mastered");
          setTimeout(function () { if (el) el.classList.remove("is-igniting"); }, 950);
        }
      });
    } else {
      var wEl = document.getElementById("gz-w-" + item.id);
      if (wEl) wEl.classList.add("is-mastered");
    }
    var wxy = getWaterXY(item);
    spawnMapRadarPing(wxy[0], wxy[1], false);
    var scr = getScreenCoordsOfSvgPoint(wxy[0], wxy[1]);
    spawnCanvasBurst(scr.x, scr.y, isGolden ? 32 : 18);
    return wasNew;
  }

  function pulseAmberTargetOnMap(countryId, waterItem) {
    clearMapHighlights();
    if (waterItem) {
      if (waterItem.kind === "continent" && Array.isArray(waterItem.matchIds)) {
        waterItem.matchIds.forEach(function (cid) {
          var el = cid === "ANTARCTICA" ? document.getElementById("gz-antarctica") : document.getElementById("gz-c-" + cid);
          if (el) el.classList.add("is-amber-teach");
        });
      } else {
        var wEl = document.getElementById("gz-w-" + waterItem.id);
        if (wEl) wEl.classList.add("is-amber-teach");
      }
      var wxy = getWaterXY(waterItem);
      spawnMapRadarPing(wxy[0], wxy[1], false);
    } else if (countryId) {
      var el2 = document.getElementById("gz-c-" + countryId);
      if (el2) el2.classList.add("is-amber-teach");
      var c = DATA && DATA.countryById[countryId];
      if (c) {
        var cxy = getCountryXY(c);
        spawnMapRadarPing(cxy[0], cxy[1], false);
      }
    }
    if (amberTimerId) clearTimeout(amberTimerId);
    amberTimerId = setTimeout(clearAmberHighlights, 1550);
  }

  function clearAmberHighlights() {
    if (!overlayEl) return;
    overlayEl.querySelectorAll(".is-amber-teach").forEach(function (el) {
      el.classList.remove("is-amber-teach");
    });
  }

  function clearMapHighlights() {
    if (!overlayEl) return;
    overlayEl.querySelectorAll(".is-amber-teach, .is-ref-focus, .is-selected-atlas").forEach(function (el) {
      el.classList.remove("is-amber-teach", "is-ref-focus", "is-selected-atlas");
    });
  }

  function syncWaterLayerVisibility() {
    var layer = document.getElementById("gz-water-layer");
    if (!layer) return;
    var show = isStudyAtlas || (round && round.modeId === "continents");
    layer.style.display = show ? "" : "none";
    /* Refresh ocean label text only in Study Atlas so Mode 1 doesn't give away answers */
    layer.querySelectorAll(".gz-water-node").forEach(function (node) {
      var existing = node.querySelector(".gz-water-label");
      if (isStudyAtlas) {
        if (!existing) {
          var id = node.getAttribute("data-water");
          var item = DATA.WATER_AND_CONTINENTS.find(function (x) { return x.id === id; });
          if (item) {
            var wxy = getWaterXY(item);
            var ns = "http://www.w3.org/2000/svg";
            var t = document.createElementNS(ns, "text");
            t.setAttribute("class", "gz-water-label");
            t.setAttribute("x", String(wxy[0]));
            t.setAttribute("y", String(wxy[1] + 14));
            t.textContent = item.name.replace(" Ocean", "").replace(" Sea", "");
            node.appendChild(t);
          }
        }
      } else if (existing) {
        existing.parentNode.removeChild(existing);
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. ALL 8 GEOGRAPHY EXPEDITION QUESTION GENERATORS (10 QUESTIONS EACH)
     ------------------------------------------------------------------------ */
  function getCountryPoolForRegion(regionId, minSize) {
    if (!DATA) return [];
    if (!regionId || regionId === "world") return DATA.COUNTRIES.slice();
    var primary = DATA.COUNTRIES.filter(function (c) { return c.region === regionId; });
    if (primary.length >= (minSize || 10)) return primary;
    /* For Oceania (AU, NZ), always include AU & NZ plus Pacific Rim neighbors */
    var pacificIds = ["ID", "JP", "KR", "CN", "TH", "VN", "US", "CL", "PE", "IN"];
    var extras = pacificIds
      .map(function (id) { return DATA.countryById[id]; })
      .filter(function (c) { return c && primary.indexOf(c) === -1; });
    return primary.concat(extras);
  }

  function shuffleChoicesWithAnswer(choices, correctIdx) {
    var tagged = choices.map(function (val, idx) {
      return { val: val, ok: idx === correctIdx };
    });
    var mixed = shuffle(tagged);
    var ans = 0;
    mixed.forEach(function (item, idx) { if (item.ok) ans = idx; });
    return {
      choices: mixed.map(function (item) { return item.val; }),
      answer: ans
    };
  }

  function buildRoundQuestions(modeId, regionId) {
    if (!DATA) return [];
    var qs = [];

    if (modeId === "continents") {
      var targets = shuffle(DATA.WATER_AND_CONTINENTS).slice(0, ROUND_LENGTH);
      targets.forEach(function (t) {
        qs.push({
          type: "map-water",
          prompt: "Tap " + t.name + " on the glowing world map!",
          subHint: t.kind === "continent" ? "Click any landmass inside this continent" : "Click the glowing sonar circle on the water",
          waterTarget: t,
          explain: t.fact
        });
      });
      return qs;
    }

    if (modeId === "pinpoint") {
      var pool = getCountryPoolForRegion(regionId, ROUND_LENGTH);
      /* Prioritize regional countries first, especially Oceania's AU & NZ */
      var regionalFirst = regionId !== "world"
        ? shuffle(pool.filter(function (c) { return c.region === regionId; }))
            .concat(shuffle(pool.filter(function (c) { return c.region !== regionId; })))
        : shuffle(pool);
      regionalFirst.slice(0, ROUND_LENGTH).forEach(function (c) {
        qs.push({
          type: "map-country",
          prompt: "Locate and tap " + c.name + " on the map!",
          subHint: "Region: " + c.continent + " · Capital: " + c.capital,
          countryId: c.id,
          explain: c.name + " (" + c.capital + "): " + c.fact
        });
      });
      return qs;
    }

    if (modeId === "flags") {
      var fPool = shuffle(getCountryPoolForRegion(regionId, ROUND_LENGTH)).slice(0, ROUND_LENGTH);
      fPool.forEach(function (c, idx) {
        var distractors = shuffle(DATA.COUNTRIES.filter(function (o) { return o.id !== c.id; })).slice(0, 3);
        var opts = [c].concat(distractors);
        var isReverse = idx % 2 === 1;
        if (!isReverse) {
          var s1 = shuffleChoicesWithAnswer(opts.map(function (o) { return o.name; }), 0);
          qs.push({
            type: "flag-std",
            prompt: "Which nation does this flag represent?",
            flagCode: c.id,
            choices: s1.choices,
            answer: s1.answer,
            countryId: c.id,
            explain: "That is the flag of " + c.name + " (" + c.continent + "). " + c.fact
          });
        } else {
          var s2 = shuffleChoicesWithAnswer(opts.map(function (o) { return o.id; }), 0);
          qs.push({
            type: "flag-rev",
            prompt: "Reverse Flag Challenge: Pick the flag of " + c.name + "!",
            choices: s2.choices,
            answer: s2.answer,
            countryId: c.id,
            explain: c.name + "'s capital is " + c.capital + ". " + c.fact
          });
        }
      });
      return qs;
    }

    if (modeId === "capitals") {
      var cPool = shuffle(getCountryPoolForRegion(regionId, ROUND_LENGTH)).slice(0, ROUND_LENGTH);
      cPool.forEach(function (c) {
        var dists = shuffle(DATA.COUNTRIES.filter(function (o) { return o.id !== c.id && o.capital !== c.capital; })).slice(0, 3);
        var s = shuffleChoicesWithAnswer([c.capital].concat(dists.map(function (d) { return d.capital; })), 0);
        qs.push({
          type: "mcq",
          prompt: "What is the capital city of " + c.name + "?",
          refCountryId: c.id,
          countryId: c.id,
          choices: s.choices,
          answer: s.answer,
          explain: c.capital + " is the capital of " + c.name + " (" + c.continent + ")."
        });
      });
      return qs;
    }

    if (modeId === "languages") {
      var lItems = shuffle(DATA.LANGUAGE_SCRIPT_QS).slice(0, ROUND_LENGTH);
      lItems.forEach(function (item) {
        var s = shuffleChoicesWithAnswer(item.choices, item.answer);
        qs.push({
          type: "mcq",
          prompt: item.q,
          refCountryId: item.countryId,
          countryId: item.countryId,
          choices: s.choices,
          answer: s.answer,
          explain: item.explain
        });
      });
      return qs;
    }

    if (modeId === "physical") {
      var allPhys = DATA.PHYSICAL_GEO_QS || [];
      var pPool = selectedGeoGrade === "all"
        ? shuffle(allPhys)
        : shuffle(allPhys.filter(function (x) { return x.grade === selectedGeoGrade; }))
            .concat(shuffle(allPhys.filter(function (x) { return x.grade !== selectedGeoGrade; })));
      var pItems = pPool.slice(0, ROUND_LENGTH);
      pItems.forEach(function (item) {
        var s = shuffleChoicesWithAnswer(item.choices, item.answer);
        qs.push({
          type: "mcq",
          prompt: item.q,
          refCountryId: item.countryId,
          countryId: item.countryId,
          choices: s.choices,
          answer: s.answer,
          explain: item.explain
        });
      });
      return qs;
    }

    if (modeId === "borders") {
      var withNeighbors = shuffle(DATA.COUNTRIES.filter(function (c) { return c.neighbors && c.neighbors.length > 0; }));
      var landlocked = shuffle(DATA.COUNTRIES.filter(function (c) { return c.landlocked; }));
      var coastal = DATA.COUNTRIES.filter(function (c) { return !c.landlocked; });

      /* Mix 7 Border Neighbor questions + 3 Landlocked Nation questions */
      withNeighbors.slice(0, 7).forEach(function (c) {
        var trueNeighborId = c.neighbors[Math.floor(Math.random() * c.neighbors.length)];
        var trueNeighbor = DATA.countryById[trueNeighborId];
        if (!trueNeighbor) return;
        var nonNeighbors = shuffle(DATA.COUNTRIES.filter(function (o) {
          return o.id !== c.id && c.neighbors.indexOf(o.id) === -1;
        })).slice(0, 3);
        var s = shuffleChoicesWithAnswer([trueNeighbor.name].concat(nonNeighbors.map(function (n) { return n.name; })), 0);
        qs.push({
          type: "mcq",
          prompt: "Which country shares a direct land border with " + c.name + "?",
          refCountryId: c.id,
          countryId: trueNeighbor.id,
          choices: s.choices,
          answer: s.answer,
          explain: trueNeighbor.name + " directly borders " + c.name + "!"
        });
      });

      landlocked.slice(0, 3).forEach(function (ll) {
        var dists = shuffle(coastal.filter(function (o) { return o.id !== ll.id; })).slice(0, 3);
        var s = shuffleChoicesWithAnswer([ll.name].concat(dists.map(function (d) { return d.name; })), 0);
        qs.push({
          type: "mcq",
          prompt: "Spatial Challenge: Which of these four nations is completely LANDLOCKED (no ocean coastline)?",
          countryId: ll.id,
          choices: s.choices,
          answer: s.answer,
          explain: ll.name + " is landlocked in " + ll.continent + ". " + ll.fact
        });
      });
      return shuffle(qs).slice(0, ROUND_LENGTH);
    }

    if (modeId === "culture") {
      var cuItems = shuffle(DATA.CULTURE_CURRENCY_QS).slice(0, ROUND_LENGTH);
      cuItems.forEach(function (item) {
        var s = shuffleChoicesWithAnswer(item.choices, item.answer);
        qs.push({
          type: "mcq",
          prompt: item.q,
          refCountryId: item.countryId,
          countryId: item.countryId,
          choices: s.choices,
          answer: s.answer,
          explain: item.explain
        });
      });
      return qs;
    }

    return qs;
  }

  /* ------------------------------------------------------------------------
     6. EXPEDITION ENGINE, COMBO MULTIPLIER, FUSE & GOLDEN DISCOVERY CRITS
     ------------------------------------------------------------------------ */
  function getComboInfo(streak) {
    if (streak >= 6) return { mult: 3.0, tier: 4, label: "3.0x GLOBAL OVERDRIVE" };
    if (streak >= 4) return { mult: 2.0, tier: 3, label: "2.0x STREAK" };
    if (streak >= 2) return { mult: 1.5, tier: 2, label: "1.5x STREAK" };
    return { mult: 1.0, tier: 1, label: "1.0x FOCUS" };
  }

  function stopFuseTimer() {
    if (fuseRafId) {
      cancelAnimationFrame(fuseRafId);
      fuseRafId = null;
    }
  }

  function startFuseTimer() {
    stopFuseTimer();
    fuseStartMs = performance.now();
    var fillEl = document.getElementById("gz-fuse-fill");
    if (!fillEl) return;
    fillEl.classList.remove("is-urgent");
    fillEl.style.transform = "scaleX(1)";
    if (isQuietMotion()) return;

    function tick(now) {
      if (!isOpen || !round || round.done || isTransitioning) {
        fuseRafId = null;
        return;
      }
      var rem = Math.max(0, 1 - (now - fuseStartMs) / FUSE_DURATION_MS);
      var el = document.getElementById("gz-fuse-fill");
      if (el) {
        el.style.transform = "scaleX(" + rem.toFixed(4) + ")";
        el.classList.toggle("is-urgent", rem < 0.28);
      }
      if (rem > 0) {
        fuseRafId = requestAnimationFrame(tick);
      } else {
        fuseRafId = null;
      }
    }
    fuseRafId = requestAnimationFrame(tick);
  }

  function startExpedition(modeId, regionOverride) {
    if (isTransitioning) return;
    isStudyAtlas = false;
    selectedAtlasTarget = null;
    if (regionOverride) selectedRegion = regionOverride;
    if (modeId === "continents") selectedRegion = "world";

    var qs = buildRoundQuestions(modeId, selectedRegion);
    if (!qs.length) return;

    state.lastMode = modeId;
    state.lastRegion = selectedRegion;
    saveGeoState();

    round = {
      modeId: modeId,
      regionId: selectedRegion,
      questions: qs,
      idx: 0,
      correct: 0,
      streak: 0,
      maxStreak: 0,
      newTerritories: 0,
      earnedXp: 0,
      earnedCoins: 0,
      goldenCrits: 0,
      done: false
    };

    animateViewBoxTo(selectedRegion);
    syncRegionButtons();
    syncStudyAtlasBtn();
    syncWaterLayerVisibility();
    renderActiveQuestion();
  }

  function renderActiveQuestion() {
    if (!round) return;
    clearMapHighlights();
    var q = round.questions[round.idx];
    if (!q) {
      finishExpedition();
      return;
    }

    if (q.refCountryId) {
      var refEl = document.getElementById("gz-c-" + q.refCountryId);
      if (refEl) refEl.classList.add("is-ref-focus");
    }
    refreshMissionPinsLayer();

    var modeMeta = DATA.MODES.find(function (m) { return m.id === round.modeId; }) || { title: "Expedition" };
    var combo = getComboInfo(round.streak);
    var side = document.getElementById("gz-side-panel");
    if (!side) return;

    var bodyHtml = "";
    if (q.type === "map-water" || q.type === "map-country") {
      bodyHtml =
        '<div class="gz-map-tap-callout">' +
          '<span>Click directly on the illuminated World Map to answer!</span>' +
        '</div>' +
        (q.subHint ? '<p class="gz-panel-sub" style="text-align:center;">Hint: ' + esc(q.subHint) + '</p>' : '');
    } else if (q.type === "flag-std") {
      bodyHtml =
        '<div class="gz-q-visual">' + DATA.renderFlagSvg(q.flagCode, 118) + '</div>' +
        '<div class="gz-choices" id="gz-choices">' +
          q.choices.map(function (label, i) {
            return '<button type="button" class="gz-choice-btn" data-choice="' + i + '">' +
              '<span class="gz-keycap">' + (i + 1) + '</span><span>' + esc(label) + '</span>' +
            '</button>';
          }).join("") +
        '</div>';
    } else if (q.type === "flag-rev") {
      bodyHtml =
        '<div class="gz-choices gz-choices--flags" id="gz-choices">' +
          q.choices.map(function (code, i) {
            return '<button type="button" class="gz-choice-btn" data-choice="' + i + '" aria-label="Flag option ' + (i + 1) + '">' +
              '<span class="gz-keycap">' + (i + 1) + '</span>' +
              DATA.renderFlagSvg(code, 76) +
            '</button>';
          }).join("") +
        '</div>';
    } else {
      bodyHtml =
        '<div class="gz-choices" id="gz-choices">' +
          q.choices.map(function (label, i) {
            return '<button type="button" class="gz-choice-btn" data-choice="' + i + '">' +
              '<span class="gz-keycap">' + (i + 1) + '</span><span>' + esc(label) + '</span>' +
            '</button>';
          }).join("") +
        '</div>';
    }

    side.innerHTML =
      '<div class="gz-round-hud">' +
        '<span class="gz-q-counter">' + esc(modeMeta.title) + ' · Q ' + (round.idx + 1) + ' / ' + round.questions.length + '</span>' +
        '<span class="gz-combo-pill" id="gz-combo-pill" data-tier="' + combo.tier + '">' + esc(combo.label) + '</span>' +
      '</div>' +
      '<div class="gz-fuse-track" title="Momentum Fuse — stay quick to maximize overdrive!"><div class="gz-fuse-fill" id="gz-fuse-fill"></div></div>' +
      '<div class="gz-q-card">' +
        '<h2 class="gz-q-prompt">' + esc(q.prompt) + '</h2>' +
        bodyHtml +
      '</div>' +
      '<div class="gz-feedback-box" id="gz-feedback-box" aria-live="polite">' +
        '<span>Correct answers illuminate nations permanently &amp; build your 3.0x Overdrive!</span>' +
      '</div>' +
      '<button type="button" class="gz-muted-link" id="gz-abort-round">Return to Expeditions</button>';

    side.querySelectorAll(".gz-choice-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        submitChoiceAnswer(Number(btn.getAttribute("data-choice")), btn);
      });
    });

    var abortBtn = document.getElementById("gz-abort-round");
    if (abortBtn) {
      abortBtn.addEventListener("click", function () {
        cancelActiveRound();
        renderLauncherPanel();
      });
    }

    startFuseTimer();
  }

  function submitChoiceAnswer(choiceIdx, btnEl) {
    if (!round || round.done || isTransitioning) return;
    var q = round.questions[round.idx];
    if (!q || q.type === "map-water" || q.type === "map-country") return;

    isTransitioning = true;
    stopFuseTimer();

    var allBtns = document.querySelectorAll("#gz-choices .gz-choice-btn");
    allBtns.forEach(function (b) { b.disabled = true; });

    var isCorrect = choiceIdx === q.answer;
    if (btnEl) btnEl.classList.add(isCorrect ? "is-correct" : "is-wrong");
    if (!isCorrect && allBtns[q.answer]) {
      allBtns[q.answer].classList.add("is-correct");
    }

    processAnswerOutcome(isCorrect, q, btnEl);
  }

  function handleMapClickForRound(clickedCountryId, clickedWaterId) {
    if (!round || round.done || isTransitioning) return;
    var q = round.questions[round.idx];
    if (!q) return;

    if (q.type === "map-water") {
      isTransitioning = true;
      stopFuseTimer();
      var t = q.waterTarget;
      var isCorrect = false;
      if (t.kind === "continent" && Array.isArray(t.matchIds)) {
        isCorrect = Boolean(clickedCountryId && t.matchIds.indexOf(clickedCountryId) !== -1);
      } else {
        isCorrect = Boolean(clickedWaterId && clickedWaterId === t.id);
      }
      var anchor = clickedWaterId
        ? document.getElementById("gz-w-" + clickedWaterId)
        : (clickedCountryId === "ANTARCTICA" ? document.getElementById("gz-antarctica") : document.getElementById("gz-c-" + clickedCountryId));
      processAnswerOutcome(isCorrect, q, anchor);
      return;
    }

    if (q.type === "map-country" && clickedCountryId && clickedCountryId !== "ANTARCTICA") {
      isTransitioning = true;
      stopFuseTimer();
      var ok = clickedCountryId === q.countryId;
      var el = document.getElementById("gz-c-" + clickedCountryId);
      processAnswerOutcome(ok, q, el);
    }
  }

  function processAnswerOutcome(isCorrect, q, anchorEl) {
    state.totalAnswered += 1;
    var fb = document.getElementById("gz-feedback-box");

    try {
      window.dispatchEvent(new CustomEvent("vcs:telemetry", {
        detail: {
          zone: "geo",
          correct: isCorrect,
          firstTry: true,
          itemId: "geo-" + round.modeId,
          itemLabel: "GEO: " + round.modeId,
          geoMode: round.modeId
        }
      }));
    } catch (e) { /* ignore */ }

    if (isCorrect) {
      round.correct += 1;
      round.streak += 1;
      if (round.streak > round.maxStreak) round.maxStreak = round.streak;
      state.totalCorrect += 1;

      var combo = getComboInfo(round.streak);
      var isGolden = Math.random() < 0.15;
      var xpGain = Math.round(15 * combo.mult);
      var coinGain = Math.round(10 * combo.mult) * (isGolden ? 2 : 1);
      round.earnedXp += xpGain;
      round.earnedCoins += coinGain;
      if (isGolden) round.goldenCrits += 1;
      state.geoPoints += xpGain;

      var unlockedNew = false;
      if (q.type === "map-water" && q.waterTarget) {
        unlockedNew = igniteWaterOrContinentOnMap(q.waterTarget, isGolden);
      } else if (q.countryId) {
        unlockedNew = igniteCountryOnMap(q.countryId, isGolden);
      }
      if (unlockedNew) round.newTerritories += 1;

      saveGeoState();
      refreshTopConquestAndContinents();

      awardGlobalRewards(xpGain, coinGain, {
        goldenCoins: isGolden,
        anchorEl: anchorEl || document.getElementById("gz-world-svg")
      });

      playGeoChime(isGolden ? "celebrate" : Math.min(6, round.streak));

      /* Pop-up float coordinates */
      var popPos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.36 };
      if (q.waterTarget) {
        var wxy = getWaterXY(q.waterTarget);
        popPos = getScreenCoordsOfSvgPoint(wxy[0], wxy[1]);
      } else if (q.countryId && DATA.countryById[q.countryId]) {
        var cc = DATA.countryById[q.countryId];
        var cxy = getCountryXY(cc);
        popPos = getScreenCoordsOfSvgPoint(cxy[0], cxy[1]);
      } else if (anchorEl && anchorEl.getBoundingClientRect) {
        var r = anchorEl.getBoundingClientRect();
        popPos = { x: r.left + r.width / 2, y: r.top };
      }

      if (isGolden) {
        triggerGoldenBloom();
        showFloatPop(popPos.x, popPos.y, "GOLDEN DISCOVERY! +" + coinGain + "c · +" + xpGain + " XP", true);
      } else {
        showFloatPop(popPos.x, popPos.y, "+" + xpGain + " XP · +" + coinGain + " Coins", false);
      }

      if (fb) {
        fb.className = "gz-feedback-box is-right";
        fb.innerHTML = '<span><strong>' + (isGolden ? "GOLDEN DISCOVERY (2x Coins)! " : "Spot on! ") + '</strong>' + esc(q.explain) + '</span>';
      }
    } else {
      round.streak = 0;
      playGeoChime("miss");
      pulseAmberTargetOnMap(q.countryId, q.waterTarget);
      saveGeoState();

      if (fb) {
        fb.className = "gz-feedback-box is-miss";
        var targetName = q.waterTarget ? q.waterTarget.name : (q.countryId && DATA.countryById[q.countryId] ? DATA.countryById[q.countryId].name : "");
        fb.innerHTML = '<span><strong>Look at the glowing amber highlight' + (targetName ? ' (' + esc(targetName) + ')' : '') + ': </strong>' + esc(q.explain) + '</span>';
      }
    }

    var delay = isCorrect ? 1050 : 1650;
    if (stepTimerId) clearTimeout(stepTimerId);
    stepTimerId = setTimeout(function () {
      stepTimerId = null;
      isTransitioning = false;
      if (!round || !isOpen) return;
      round.idx += 1;
      if (round.idx >= round.questions.length) {
        finishExpedition();
      } else {
        renderActiveQuestion();
      }
    }, delay);
  }

  function evaluatePassportStamps() {
    var today = getLocalDateKey();
    var newlyUnlocked = [];
    var conquest = getWorldConquestStats();

    var checks = [
      { id: "stamp-americas", ok: getRegionStats("americas").lit >= 6 },
      { id: "stamp-europe",   ok: getRegionStats("europe").lit >= 6 },
      { id: "stamp-africa",   ok: getRegionStats("africa").lit >= 6 },
      { id: "stamp-asia",     ok: getRegionStats("asia").lit >= 6 },
      { id: "stamp-oceania",  ok: getRegionStats("oceania").lit >= 2 },
      { id: "stamp-oceans",   ok: Boolean(state.masteredModes.continents) },
      { id: "stamp-flags",    ok: Boolean(state.masteredModes.flags) },
      { id: "stamp-capitals", ok: Boolean(state.masteredModes.capitals) },
      { id: "stamp-polyglot", ok: Boolean(state.masteredModes.languages) },
      { id: "stamp-physical", ok: Boolean(state.masteredModes.physical) },
      { id: "stamp-borders",  ok: Boolean(state.masteredModes.borders) },
      { id: "stamp-atlas",    ok: conquest.pct >= 50 }
    ];

    checks.forEach(function (ch) {
      if (ch.ok && !state.stamps[ch.id]) {
        state.stamps[ch.id] = today;
        freshStampIds[ch.id] = true;
        var meta = DATA.PASSPORT_STAMPS.find(function (s) { return s.id === ch.id; });
        if (meta) newlyUnlocked.push(meta);
      }
    });
    return newlyUnlocked;
  }

  function showStampSlamToast(stampMeta) {
    if (!stampMeta) return;
    var existing = document.querySelector(".gz-stamp-toast");
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    var toast = document.createElement("div");
    toast.className = "gz-stamp-toast";
    toast.setAttribute("role", "status");
    toast.innerHTML =
      '<span style="display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;border:2px dashed ' + stampMeta.color + ';color:' + stampMeta.color + ';font-size:0.62rem;font-weight:800;font-family:JetBrains Mono,monospace;">NEW</span>' +
      '<div><strong style="display:block;font-size:0.86rem;color:#fde047;">PASSPORT STAMP UNLOCKED!</strong>' +
      '<span style="font-size:0.8rem;color:#e2e8f0;">' + esc(stampMeta.title) + '</span></div>';
    document.body.appendChild(toast);
    if (toastTimerId) clearTimeout(toastTimerId);
    toastTimerId = setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3600);
  }

  function pickRecommendedNextMode(currentModeId) {
    var modes = DATA ? DATA.MODES : [];
    for (var i = 0; i < modes.length; i++) {
      if (modes[i].id !== currentModeId && !state.masteredModes[modes[i].id]) {
        return modes[i];
      }
    }
    var curIdx = modes.findIndex(function (m) { return m.id === currentModeId; });
    return modes[(curIdx + 1) % modes.length] || modes[0];
  }

  function finishExpedition() {
    if (!round) return;
    round.done = true;
    stopFuseTimer();
    clearMapHighlights();

    var acc = Math.round((round.correct / Math.max(1, round.questions.length)) * 100);
    var prevBest = Number(state.bestAccuracy[round.modeId] || 0);
    var beatPb = acc > prevBest;
    if (beatPb) state.bestAccuracy[round.modeId] = acc;

    var unlockedChest = false;
    if (acc >= 80) {
      state.masteredModes[round.modeId] = true;
      state.chestSpins += 1;
      unlockedChest = true;
    }

    var today = getLocalDateKey();
    var dailyBonus = 0;
    if (state.dailyDoneDate !== today) {
      state.dailyDoneDate = today;
      dailyBonus = 25;
      round.earnedCoins += dailyBonus;
    }

    var newStamps = evaluatePassportStamps();
    saveGeoState();
    refreshTopConquestAndContinents();

    try {
      window.dispatchEvent(new CustomEvent("vcs:telemetry", {
        detail: {
          zone: "geo",
          expeditionDone: true,
          geoMode: round.modeId,
          accuracyPct: acc,
          perfectExpedition: acc === 100 && round.questions.length >= 10
        }
      }));
    } catch (e) { /* ignore */ }

    /* Hook into Pet Arena / EXP Zone / Auth Sync cleanly once per completed expedition */
    awardGlobalRewards(dailyBonus ? 20 : 0, dailyBonus, {
      emitPassEvent: true,
      skillId: "geo-" + round.modeId,
      bonusDrop: acc >= 80 ? 1 : 0,
      anchorEl: document.getElementById("gz-nav-btn")
    });

    playGeoChime("celebrate");
    spawnCanvasBurst(window.innerWidth * 0.5, window.innerHeight * 0.35, 42, ["#38bdf8", "#34d399", "#fde047", "#a855f7"]);

    if (newStamps.length) {
      showStampSlamToast(newStamps[0]);
    }

    var nextMode = pickRecommendedNextMode(round.modeId);
    var side = document.getElementById("gz-side-panel");
    if (!side) return;

    side.innerHTML =
      '<div class="gz-panel-header">' +
        '<div>' +
          '<span class="gz-kicker">Expedition Complete</span>' +
          '<h2 style="font-family:Fraunces,Georgia,serif;font-size:1.35rem;">' + (acc >= 80 ? "Territory Conquered!" : "Expedition Logged!") + '</h2>' +
        '</div>' +
        (beatPb ? '<span class="gz-pb-badge">PERSONAL BEST BEAT!</span>' : '') +
      '</div>' +
      '<div class="gz-summary-stats">' +
        '<div class="gz-stat-tile"><strong>' + acc + '%</strong><span>Accuracy (' + round.correct + '/' + round.questions.length + ')</span></div>' +
        '<div class="gz-stat-tile"><strong>+' + round.newTerritories + '</strong><span>New Territory Illuminated</span></div>' +
        '<div class="gz-stat-tile"><strong>+' + round.earnedCoins + 'c</strong><span>+' + round.earnedXp + ' XP Earned</span></div>' +
      '</div>' +
      (unlockedChest
        ? '<button type="button" class="gz-hud-btn gz-hud-btn--gold" id="gz-summary-chest-btn" style="width:100%;min-height:48px;">' +
            ICONS.chest + ' <span>80%+ Mastery! Open Atlas Chest (' + state.chestSpins + ' Free Spin' + (state.chestSpins === 1 ? '' : 's') + ')</span>' +
          '</button>'
        : '<p class="gz-panel-sub" style="text-align:center;">Score <strong>80%+</strong> on any 10-question expedition to unlock a free <strong>Atlas Chest</strong> spin!</p>') +
      (newStamps.length
        ? '<div class="gz-daily-banner"><div><strong>New Passport Stamp Earned!</strong><span>' + esc(newStamps.map(function (s) { return s.title; }).join(" · ")) + '</span></div>' +
            '<button type="button" class="gz-hud-btn" id="gz-summary-passport-btn">View</button></div>'
        : '') +
      '<button type="button" class="gz-primary-cta" id="gz-next-exp-cta">Next Expedition: ' + esc(nextMode.title) + ' (+XP &amp; Coins)</button>' +
      '<button type="button" class="gz-muted-link" id="gz-return-launcher">Return to Map</button>';

    var chestBtn = document.getElementById("gz-summary-chest-btn");
    if (chestBtn) chestBtn.addEventListener("click", openAtlasChestModal);
    var passBtn = document.getElementById("gz-summary-passport-btn");
    if (passBtn) passBtn.addEventListener("click", openPassportModal);
    var nextBtn = document.getElementById("gz-next-exp-cta");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        startExpedition(nextMode.id, selectedRegion);
      });
    }
    var backBtn = document.getElementById("gz-return-launcher");
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        round = null;
        syncWaterLayerVisibility();
        renderLauncherPanel();
      });
    }
  }

  function cancelActiveRound() {
    stopFuseTimer();
    if (stepTimerId) { clearTimeout(stepTimerId); stepTimerId = null; }
    if (amberTimerId) { clearTimeout(amberTimerId); amberTimerId = null; }
    isTransitioning = false;
    round = null;
    clearMapHighlights();
    syncWaterLayerVisibility();
  }

  /* ------------------------------------------------------------------------
     7. LAUNCHER PANEL & STUDY ATLAS (EXPLORE MODE)
     ------------------------------------------------------------------------ */
  function renderLauncherPanel() {
    var side = document.getElementById("gz-side-panel");
    if (!side || !DATA) return;

    var dailyReady = state.dailyDoneDate !== getLocalDateKey();
    var recMode = pickRecommendedNextMode("");

    var gradeOpts = [
      { id: "all", label: "All Grades" },
      { id: "6", label: "Grade 6" },
      { id: "8", label: "Grade 8" },
      { id: "9", label: "Grade 9" }
    ];

    side.innerHTML =
      '<div class="gz-panel-header">' +
        '<div>' +
          '<span class="gz-kicker">8 Geography Expeditions</span>' +
          '<h2 style="font-family:Fraunces,Georgia,serif;font-size:1.25rem;">Choose Your Mission</h2>' +
        '</div>' +
      '</div>' +
      '<div class="gz-grade-bar" role="group" aria-label="Filter GEO expeditions by grade">' +
        '<span class="gz-grade-label">Grade Focus:</span>' +
        gradeOpts.map(function (g) {
          return '<button type="button" class="gz-grade-pill' + (selectedGeoGrade === g.id ? ' is-active' : '') + '" data-gz-grade="' + g.id + '">' + esc(g.label) + '</button>';
        }).join("") +
      '</div>' +
      (dailyReady
        ? '<div class="gz-daily-banner">' +
            '<div><strong>Daily Geo Challenge Ready (+25 Bonus Coins!)</strong><span>Complete any 10-question expedition today.</span></div>' +
            '<button type="button" class="gz-hud-btn gz-hud-btn--gold" id="gz-daily-go-btn">Play</button>' +
          '</div>'
        : '') +
      '<div class="gz-mode-grid">' +
        DATA.MODES.map(function (m) {
          var mastered = Boolean(state.masteredModes[m.id]);
          var best = state.bestAccuracy[m.id];
          return '<button type="button" class="gz-mode-card' + (mastered ? ' is-mastered' : '') + '" data-mode="' + m.id + '">' +
            '<div class="gz-mode-top">' +
              '<span class="gz-mode-tag">' + esc(m.tag) + '</span>' +
              (mastered
                ? '<span class="gz-mode-badge">✓ ' + (best || 80) + '%</span>'
                : (best ? '<span class="gz-mode-tag">Best ' + best + '%</span>' : '')) +
            '</div>' +
            '<span class="gz-mode-title">' + esc(m.title) + '</span>' +
            '<span class="gz-mode-desc">' + esc(m.desc) + '</span>' +
          '</button>';
        }).join("") +
      '</div>';

    side.querySelectorAll("[data-gz-grade]").forEach(function (gBtn) {
      gBtn.addEventListener("click", function () {
        selectedGeoGrade = gBtn.getAttribute("data-gz-grade") || "all";
        renderLauncherPanel();
      });
    });

    var dailyBtn = document.getElementById("gz-daily-go-btn");
    if (dailyBtn) {
      dailyBtn.addEventListener("click", function () {
        startExpedition(recMode.id, selectedRegion);
      });
    }

    side.querySelectorAll(".gz-mode-card").forEach(function (card) {
      card.addEventListener("click", function () {
        startExpedition(card.getAttribute("data-mode"), selectedRegion);
      });
    });
  }

  function toggleStudyAtlas(forceVal) {
    cancelActiveRound();
    isStudyAtlas = typeof forceVal === "boolean" ? forceVal : !isStudyAtlas;
    syncStudyAtlasBtn();
    syncWaterLayerVisibility();
    if (isStudyAtlas) {
      renderStudyAtlasPanel(selectedAtlasTarget);
    } else {
      clearMapHighlights();
      renderLauncherPanel();
    }
  }

  function syncStudyAtlasBtn() {
    var btn = document.getElementById("gz-atlas-toggle");
    if (!btn) return;
    btn.classList.toggle("is-active", isStudyAtlas);
    btn.setAttribute("aria-pressed", String(isStudyAtlas));
  }

  function renderStudyAtlasPanel(target) {
    var side = document.getElementById("gz-side-panel");
    if (!side || !DATA) return;

    if (!target) {
      side.innerHTML =
        '<div class="gz-panel-header">' +
          '<div>' +
            '<span class="gz-kicker">Explore Mode Active</span>' +
            '<h2 style="font-family:Fraunces,Georgia,serif;font-size:1.25rem;">Study Atlas Inspector</h2>' +
          '</div>' +
        '</div>' +
        '<div class="gz-atlas-card">' +
          '<p class="gz-panel-sub">Click any <strong>country</strong>, <strong>ocean</strong>, or <strong>sea</strong> on the map to inspect its inline vector Flag, Capital, Primary Language(s), Currency, Neighbors, and a quick geographic fact before starting a challenge!</p>' +
          '<button type="button" class="gz-primary-cta" id="gz-atlas-sample-btn">Inspect Japan (Sample)</button>' +
        '</div>' +
        '<button type="button" class="gz-muted-link" id="gz-exit-atlas">Exit Study Atlas</button>';

      var samp = document.getElementById("gz-atlas-sample-btn");
      if (samp) samp.addEventListener("click", function () { inspectAtlasCountry("JP"); });
      var ex = document.getElementById("gz-exit-atlas");
      if (ex) ex.addEventListener("click", function () { toggleStudyAtlas(false); });
      return;
    }

    if (target.kind === "country") {
      var c = target.item;
      var lit = Boolean(state.conquered[c.id]);
      var neighborNames = (c.neighbors || [])
        .map(function (nid) { return DATA.countryById[nid] ? DATA.countryById[nid].name : nid; })
        .join(", ") || "Island / Maritime Nation";

      side.innerHTML =
        '<div class="gz-panel-header">' +
          '<div>' +
            '<span class="gz-kicker">Study Atlas · ' + esc(c.continent) + '</span>' +
            '<h2 style="font-family:Fraunces,Georgia,serif;font-size:1.3rem;">' + esc(c.name) + '</h2>' +
          '</div>' +
          '<span class="gz-mode-badge" style="' + (lit ? '' : 'background:rgba(30,41,59,0.8);color:#94a3b8;border-color:rgba(148,163,184,0.35);') + '">' +
            (lit ? "✓ Illuminated" : "Uncharted") +
          '</span>' +
        '</div>' +
        '<div class="gz-atlas-card">' +
          '<div class="gz-atlas-hero">' +
            DATA.renderFlagSvg(c.id, 84) +
            '<div>' +
              '<div style="font-size:0.8rem;color:#93c5fd;font-weight:700;">' + (c.landlocked ? "Landlocked Nation" : "Coastal / Maritime Nation") + '</div>' +
              '<div style="font-size:0.78rem;color:#cbd5e1;margin-top:0.2rem;">Neighbors: ' + esc(neighborNames) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="gz-atlas-facts">' +
            '<div class="gz-atlas-kv"><span>Capital</span><strong>' + esc(c.capital) + '</strong></div>' +
            '<div class="gz-atlas-kv"><span>Language(s)</span><strong>' + esc(c.language) + '</strong></div>' +
            '<div class="gz-atlas-kv"><span>Continent</span><strong>' + esc(c.continent) + '</strong></div>' +
            '<div class="gz-atlas-kv"><span>Currency</span><strong>' + esc(c.currency) + '</strong></div>' +
          '</div>' +
          '<div class="gz-atlas-dyk"><strong>Did You Know?</strong> ' + esc(c.fact) + '</div>' +
          '<button type="button" class="gz-primary-cta" id="gz-atlas-challenge-btn">Challenge ' + esc(c.continent) + ' Pinpoint (+XP &amp; Coins)</button>' +
        '</div>' +
        '<button type="button" class="gz-muted-link" id="gz-exit-atlas">Back to All 8 Expeditions</button>';

      var ch = document.getElementById("gz-atlas-challenge-btn");
      if (ch) ch.addEventListener("click", function () { startExpedition("pinpoint", c.region); });
      var ex2 = document.getElementById("gz-exit-atlas");
      if (ex2) ex2.addEventListener("click", function () { toggleStudyAtlas(false); });
      return;
    }

    /* Ocean / Sea / Antarctica Inspector */
    var w = target.item;
    side.innerHTML =
      '<div class="gz-panel-header">' +
        '<div>' +
          '<span class="gz-kicker">Study Atlas · ' + esc(w.kind.toUpperCase()) + '</span>' +
          '<h2 style="font-family:Fraunces,Georgia,serif;font-size:1.3rem;">' + esc(w.name) + '</h2>' +
        '</div>' +
      '</div>' +
      '<div class="gz-atlas-card">' +
        '<div class="gz-atlas-dyk"><strong>Did You Know?</strong> ' + esc(w.fact) + '</div>' +
        '<button type="button" class="gz-primary-cta" id="gz-atlas-oceans-btn">Play Continents &amp; Oceans (+XP &amp; Coins)</button>' +
      '</div>' +
      '<button type="button" class="gz-muted-link" id="gz-exit-atlas">Back to All 8 Expeditions</button>';

    var ob = document.getElementById("gz-atlas-oceans-btn");
    if (ob) ob.addEventListener("click", function () { startExpedition("continents", "world"); });
    var ex3 = document.getElementById("gz-exit-atlas");
    if (ex3) ex3.addEventListener("click", function () { toggleStudyAtlas(false); });
  }

  function inspectAtlasCountry(countryId) {
    if (!DATA || !DATA.countryById[countryId]) return;
    clearMapHighlights();
    var el = document.getElementById("gz-c-" + countryId);
    if (el) el.classList.add("is-selected-atlas");
    selectedAtlasTarget = { kind: "country", item: DATA.countryById[countryId] };
    renderStudyAtlasPanel(selectedAtlasTarget);
  }

  function inspectAtlasWater(waterId) {
    if (!DATA) return;
    var item = DATA.WATER_AND_CONTINENTS.find(function (x) { return x.id === waterId; });
    if (!item) return;
    clearMapHighlights();
    selectedAtlasTarget = { kind: "water", item: item };
    renderStudyAtlasPanel(selectedAtlasTarget);
  }

  /* ------------------------------------------------------------------------
     8. SUB-MODALS: MY PASSPORT (3D HOLOGRAPHIC STAMPS) & NEAR-MISS ATLAS CHEST
     ------------------------------------------------------------------------ */
  function closeSubModal() {
    if (activeSubModal && activeSubModal.parentNode) {
      activeSubModal.parentNode.removeChild(activeSubModal);
    }
    activeSubModal = null;
    isSpinning = false;
  }

  function openPassportModal() {
    closeSubModal();
    if (!DATA) return;
    evaluatePassportStamps();
    saveGeoState();

    var unlockedCount = Object.keys(state.stamps).length;
    var backdrop = document.createElement("div");
    backdrop.className = "gz-submodal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "My Geography Passport");

    backdrop.innerHTML =
      '<div class="gz-submodal">' +
        '<div class="gz-submodal-head">' +
          '<div>' +
            '<span class="gz-kicker">Cartographer Credentials</span>' +
            '<h2 style="font-family:Fraunces,Georgia,serif;font-size:1.35rem;">My Passport (' + unlockedCount + ' / ' + DATA.PASSPORT_STAMPS.length + ' Stamps)</h2>' +
          '</div>' +
          '<button type="button" class="gz-hud-btn gz-hud-btn--close" id="gz-close-submodal" aria-label="Close Passport">&times;</button>' +
        '</div>' +
        '<div class="gz-passport-grid">' +
          DATA.PASSPORT_STAMPS.map(function (st) {
            var date = state.stamps[st.id];
            var unlocked = Boolean(date);
            var fresh = unlocked && freshStampIds[st.id];
            return '<div class="gz-stamp-card ' + (unlocked ? 'is-unlocked' : 'is-locked') + (fresh ? ' is-fresh-slam' : '') + '">' +
              '<div class="gz-stamp-ink" style="color:' + st.color + ';">' + (unlocked ? esc(st.title.split(":")[0]) : "LOCKED") + '</div>' +
              '<div class="gz-stamp-title">' + esc(st.title) + '</div>' +
              '<div class="gz-stamp-sub">' + esc(st.sub) + '</div>' +
              '<div class="gz-stamp-date">' + (unlocked ? "STAMPED " + esc(date) : "Complete mission to stamp") + '</div>' +
            '</div>';
          }).join("") +
        '</div>' +
      '</div>';

    /* Clear one-shot slam flags after viewing */
    freshStampIds = {};

    backdrop.addEventListener("click", function (ev) {
      if (ev.target === backdrop) closeSubModal();
    });
    document.body.appendChild(backdrop);
    activeSubModal = backdrop;

    var closeBtn = document.getElementById("gz-close-submodal");
    if (closeBtn) closeBtn.addEventListener("click", closeSubModal);

    /* Subtle 3D perspective cursor tilt on unlocked holographic stamp cards */
    if (!isQuietMotion()) {
      backdrop.querySelectorAll(".gz-stamp-card.is-unlocked").forEach(function (card) {
        card.addEventListener("mousemove", function (ev) {
          var rect = card.getBoundingClientRect();
          var rx = ((ev.clientY - rect.top) / rect.height - 0.5) * -14;
          var ry = ((ev.clientX - rect.left) / rect.width - 0.5) * 14;
          card.style.transform = "rotateX(" + rx.toFixed(1) + "deg) rotateY(" + ry.toFixed(1) + "deg) translateY(-2px)";
        });
        card.addEventListener("mouseleave", function () {
          card.style.transform = "";
        });
      });
    }
  }

  function openAtlasChestModal() {
    closeSubModal();
    var backdrop = document.createElement("div");
    backdrop.className = "gz-submodal-backdrop gz-submodal-backdrop--chest";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Atlas Chest Reward Spinner");

    var REWARDS = [
      { kind: "coins",     title: "+25 Star Coins",   sub: "Atlas Pouch",    coins: 25,  xp: 0  },
      { kind: "xp",        title: "+35 Explorer XP",  sub: "Cartography",    coins: 0,   xp: 35 },
      { kind: "treat",     title: "Rare Pet Treat",   sub: "+30c & +1 Drop", coins: 30,  xp: 15, drop: 1 },
      { kind: "coins",     title: "+40 Star Coins",   sub: "Gold Compass",   coins: 40,  xp: 0  },
      { kind: "xp",        title: "+50 Explorer XP",  sub: "Star Chart",     coins: 10,  xp: 50 },
      { kind: "legendary", title: "LEGENDARY STAMP",  sub: "+120c · +80 XP", coins: 120, xp: 80, drop: 2 }
    ];

    /* Build 36-tile strip with gleaming LEGENDARY slot at index 26! */
    var strip = [];
    for (var i = 0; i < 36; i++) {
      if (i === 26) {
        strip.push(REWARDS[5]);
      } else {
        strip.push(REWARDS[i % 5]);
      }
    }

    backdrop.innerHTML =
      '<div class="gz-submodal">' +
        '<div class="gz-submodal-head">' +
          '<div>' +
            '<span class="gz-kicker">Expedition Mastery Reward</span>' +
            '<h2 style="font-family:Fraunces,Georgia,serif;font-size:1.35rem;">Atlas Chest Spinner</h2>' +
          '</div>' +
          '<button type="button" class="gz-hud-btn gz-hud-btn--close" id="gz-close-chest" aria-label="Close Atlas Chest">&times;</button>' +
        '</div>' +
        '<p class="gz-panel-sub">Spins available: <strong id="gz-chest-spins-left" style="color:#fde047;">' + state.chestSpins + '</strong> · Score 80%+ on any Geography Expedition to earn more free spins!</p>' +
        '<div class="gz-spinner-window" id="gz-spinner-window">' +
          '<div class="gz-spinner-pointer" aria-hidden="true"></div>' +
          '<div class="gz-spinner-track" id="gz-spinner-track">' +
            strip.map(function (t) {
              return '<div class="gz-spin-tile gz-spin-tile--' + t.kind + '">' +
                '<strong>' + esc(t.title) + '</strong><span>' + esc(t.sub) + '</span>' +
              '</div>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="gz-chest-result" id="gz-chest-result" aria-live="polite">' +
          (state.chestSpins > 0 ? "Tap SPIN to launch the Atlas Reward Strip!" : "Complete an 80%+ Geography Expedition to earn your next free spin!") +
        '</div>' +
        '<button type="button" class="gz-primary-cta" id="gz-spin-btn"' + (state.chestSpins > 0 ? '' : ' disabled style="opacity:0.5;animation:none;cursor:not-allowed;"') + '>' +
          (state.chestSpins > 0 ? "SPIN ATLAS CHEST (1 Free Spin)" : "Earn 80%+ in an Expedition to Unlock") +
        '</button>' +
      '</div>';

    backdrop.addEventListener("click", function (ev) {
      if (ev.target === backdrop && !isSpinning) closeSubModal();
    });
    document.body.appendChild(backdrop);
    activeSubModal = backdrop;

    var closeBtn = document.getElementById("gz-close-chest");
    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        if (!isSpinning) closeSubModal();
      });
    }

    var spinBtn = document.getElementById("gz-spin-btn");
    if (spinBtn) {
      spinBtn.addEventListener("click", function () {
        if (isSpinning || state.chestSpins <= 0) return;
        isSpinning = true;
        state.chestSpins = Math.max(0, state.chestSpins - 1);
        saveGeoState();
        refreshTopConquestAndContinents();

        spinBtn.disabled = true;
        spinBtn.textContent = "Spinning Atlas Strip...";
        var spinsLeftEl = document.getElementById("gz-chest-spins-left");
        if (spinsLeftEl) spinsLeftEl.textContent = String(state.chestSpins);

        var track = document.getElementById("gz-spinner-track");
        var winEl = document.getElementById("gz-spinner-window");
        if (!track || !winEl) { isSpinning = false; return; }

        /* Reset track cleanly before spinning */
        track.querySelectorAll(".gz-spin-tile.is-winner").forEach(function (t) { t.classList.remove("is-winner"); });
        track.style.transition = "none";
        track.style.transform = "translate3d(0, 0, 0)";
        void track.getBoundingClientRect();

        var tiles = track.querySelectorAll(".gz-spin-tile");
        var winCenter = winEl.clientWidth / 2;

        /* Determine winning tile BEFORE animating and center it squarely under pointer */
        var isJackpot = Math.random() < 0.16;
        var targetIndex = isJackpot ? 26 : 27;
        var landedPrize = strip[targetIndex];
        var targetTileEl = tiles[targetIndex];
        var stopX = targetTileEl
          ? (targetTileEl.offsetLeft + targetTileEl.offsetWidth / 2 - winCenter)
          : (8 + targetIndex * 132 + 62 - winCenter);

        var reduced = isQuietMotion();
        var spinDur = reduced ? 200 : 3400;
        var settled = false;
        var tickIds = [];

        function clearTicks() {
          tickIds.forEach(function (id) { clearTimeout(id); });
          tickIds = [];
        }

        function settleAtlasSpin() {
          if (settled) return;
          settled = true;
          clearTicks();
          track.removeEventListener("transitionend", onAtlasEnd);
          try {
            if (targetTileEl) targetTileEl.classList.add("is-winner");
            state.geoPoints += landedPrize.xp || 15;
            saveGeoState();
            refreshTopConquestAndContinents();

            awardGlobalRewards(landedPrize.xp || 0, landedPrize.coins || 0, {
              bonusDrop: landedPrize.drop || 0,
              goldenCoins: isJackpot,
              anchorEl: winEl
            });

            playGeoChime("celebrate");
            spawnCanvasBurst(window.innerWidth * 0.5, window.innerHeight * 0.45, isJackpot ? 45 : 24);

            var resEl = document.getElementById("gz-chest-result");
            if (resEl) {
              resEl.textContent = isJackpot
                ? "LEGENDARY WORLD STAMP BONUS! Claimed " + landedPrize.title + " (" + landedPrize.sub + ")!"
                : "Atlas Chest Reward! You claimed " + landedPrize.title + " (" + landedPrize.sub + ")!";
            }
          } finally {
            isSpinning = false;
            if (spinBtn && document.body.contains(spinBtn)) {
              if (state.chestSpins > 0) {
                spinBtn.disabled = false;
                spinBtn.textContent = "SPIN AGAIN (" + state.chestSpins + " Left)";
              } else {
                spinBtn.disabled = true;
                spinBtn.style.opacity = "0.5";
                spinBtn.style.animation = "none";
                spinBtn.textContent = "Earn 80%+ in an Expedition for More Spins";
              }
            }
          }
        }

        function onAtlasEnd(ev) {
          if (ev && ev.target === track && ev.propertyName === "transform") settleAtlasSpin();
        }

        try {
          track.addEventListener("transitionend", onAtlasEnd);
          track.style.transition = "transform " + spinDur + "ms cubic-bezier(0.08, 0.88, 0.14, 1)";
          track.style.transform = "translate3d(-" + Math.round(stopX) + "px, 0, 0)";
          playGeoChime(2);
          if (!reduced && window.VCS_JUICE && typeof window.VCS_JUICE.playChime === "function") {
            for (var tk = 1; tk <= 18; tk++) {
              (function (s) {
                var f = s / 18;
                tickIds.push(setTimeout(function () {
                  if (isSpinning) window.VCS_JUICE.playChime("tick", { pitch: 0.9 + f * 0.25 });
                }, Math.round(spinDur * (1 - Math.pow(1 - f, 2.3)))));
              })(tk);
            }
          }
          setTimeout(settleAtlasSpin, spinDur + 100);
        } catch (err) {
          settleAtlasSpin();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     9. MOUNT OVERLAY, WIRE EVENTS, KEYBOARD SHORTCUTS & CLEAN TEARDOWN
     ------------------------------------------------------------------------ */
  function renderContinentsStripHtml() {
    var regions = [
      { id: "americas", label: "Americas" },
      { id: "europe",   label: "Europe" },
      { id: "africa",   label: "Africa" },
      { id: "asia",     label: "Asia" },
      { id: "oceania",  label: "Oceania" }
    ];
    return regions.map(function (r) {
      var s = getRegionStats(r.id);
      var scale = (s.pct / 100).toFixed(3);
      var done = s.left === 0;
      return '<button type="button" class="gz-cont-bar-card' + (done ? ' is-complete' : '') + '" data-cont-zoom="' + r.id + '">' +
        '<div class="gz-cont-head"><span>' + r.label + '</span><span class="gz-cont-pct">' + s.pct + '%</span></div>' +
        '<div class="gz-bar-track">' +
          '<div class="gz-bar-fill" style="transform:scaleX(' + scale + ')"></div>' +
          (!done ? '<div class="gz-zeig-gap"></div>' : '') +
        '</div>' +
        '<div class="gz-cont-sub">' + (done ? "★ Conquered!" : "Just " + s.left + " left!") + '</div>' +
      '</button>';
    }).join("");
  }

  function refreshTopConquestAndContinents() {
    if (!overlayEl) return;
    var rank = getRank(state.geoPoints);
    var conq = getWorldConquestStats();

    var crest = document.getElementById("gz-rank-crest");
    if (crest) crest.innerHTML = renderRankCrestSvg(rank);
    var rTitle = document.getElementById("gz-rank-title");
    if (rTitle) rTitle.textContent = "Geo Rank · Lv. " + rank.lv + " " + rank.title;
    var pctEl = document.getElementById("gz-world-pct");
    if (pctEl) pctEl.textContent = conq.pct + "% (" + conq.lit + "/" + conq.total + ")";
    var barEl = document.getElementById("gz-world-bar-fill");
    if (barEl) barEl.style.transform = "scaleX(" + (conq.pct / 100).toFixed(3) + ")";
    var gapEl = document.getElementById("gz-world-zeig-gap");
    if (gapEl) gapEl.hidden = conq.pct >= 100;

    var passCount = document.getElementById("gz-passport-count");
    if (passCount) passCount.textContent = Object.keys(state.stamps).length + "/" + (DATA ? DATA.PASSPORT_STAMPS.length : 12);
    var chestCount = document.getElementById("gz-chest-count");
    if (chestCount) chestCount.textContent = String(state.chestSpins);

    var contStrip = document.getElementById("gz-continents-strip");
    if (contStrip) {
      contStrip.innerHTML = renderContinentsStripHtml();
      contStrip.querySelectorAll("[data-cont-zoom]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          setRegionFocus(btn.getAttribute("data-cont-zoom"));
        });
      });
    }
    updateNavBadge();
  }

  function syncRegionButtons() {
    if (!overlayEl) return;
    overlayEl.querySelectorAll(".gz-region-pill").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-region") === selectedRegion);
    });
  }

  function setRegionFocus(regionId) {
    selectedRegion = regionId || "world";
    syncRegionButtons();
    animateViewBoxTo(selectedRegion);
  }

  function wireMapInteractions() {
    var svg = document.getElementById("gz-world-svg");
    var tip = document.getElementById("gz-map-tooltip");
    if (!svg) return;

    svg.addEventListener("mouseover", function (ev) {
      if (!tip) return;
      var target = ev.target.closest("[data-country], [data-water], [data-territory]");
      if (!target) {
        tip.classList.remove("is-visible");
        return;
      }
      /* In Pinpoint or Continents quiz mode, don't reveal unmastered names on hover! */
      var hideNames = round && !round.done && (round.modeId === "pinpoint" || round.modeId === "continents");
      var cid = target.getAttribute("data-country");
      var wid = target.getAttribute("data-water");
      var tid = target.getAttribute("data-territory");

      if (cid && DATA.countryById[cid]) {
        var c = DATA.countryById[cid];
        tip.textContent = hideNames ? (state.conquered[cid] ? "Illuminated Territory" : "Uncharted Territory — Tap to select") : c.name + " · " + c.capital;
        tip.classList.add("is-visible");
      } else if (wid) {
        var w = DATA.WATER_AND_CONTINENTS.find(function (x) { return x.id === wid; });
        tip.textContent = hideNames ? "Ocean / Sea Zone — Tap to select" : (w ? w.name : "Water Zone");
        tip.classList.add("is-visible");
      } else if (tid === "ANTARCTICA") {
        tip.textContent = hideNames ? "Southern Landmass — Tap to select" : "Antarctica";
        tip.classList.add("is-visible");
      }
    });

    svg.addEventListener("mouseleave", function () {
      if (tip) tip.classList.remove("is-visible");
    });

    function activateSvgTarget(target) {
      if (!target) return;
      var cid = target.getAttribute("data-country");
      var wid = target.getAttribute("data-water");
      var tid = target.getAttribute("data-territory");

      if (round && !round.done && (round.modeId === "continents" || round.modeId === "pinpoint")) {
        handleMapClickForRound(cid || tid, wid);
        return;
      }

      /* Clicking the map outside map-tap rounds opens Study Atlas inspection! */
      if (!isStudyAtlas && (!round || round.done)) {
        isStudyAtlas = true;
        syncStudyAtlasBtn();
        syncWaterLayerVisibility();
      }
      if (isStudyAtlas) {
        if (cid) inspectAtlasCountry(cid);
        else if (wid) inspectAtlasWater(wid);
        else if (tid === "ANTARCTICA") inspectAtlasWater("CONT_AN");
      }
    }

    svg.addEventListener("click", function (ev) {
      var target = ev.target.closest("[data-country], [data-water], [data-territory]");
      activateSvgTarget(target);
    });

    svg.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " ") {
        var target = ev.target.closest("[data-country], [data-water], [data-territory]");
        if (target) {
          ev.preventDefault();
          activateSvgTarget(target);
        }
      }
    });
  }

  function buildOverlayDom() {
    if (overlayEl || !DATA) return;

    overlayEl = document.createElement("div");
    overlayEl.id = "gz-overlay";
    overlayEl.className = "gz-overlay";
    overlayEl.hidden = true;
    overlayEl.setAttribute("role", "dialog");
    overlayEl.setAttribute("aria-modal", "true");
    overlayEl.setAttribute("aria-label", "GEO Zone Cartography Command Deck");

    var rank = getRank(state.geoPoints);
    var conq = getWorldConquestStats();

    overlayEl.innerHTML =
      '<canvas id="gz-fx-canvas" aria-hidden="true"></canvas>' +
      '<div class="gz-shell">' +
        '<header class="gz-glass gz-topbar" style="position:sticky;top:0;z-index:20;">' +
          '<div class="gz-brand-group">' +
            '<button type="button" class="gz-hud-btn gz-hud-btn--back" id="gz-back-skills-btn" aria-label="Return to Skills Hub">&larr; Back to Skills</button>' +
            '<div class="gz-rank-crest" id="gz-rank-crest">' + renderRankCrestSvg(rank) + '</div>' +
            '<div class="gz-rank-meta">' +
              '<span class="gz-kicker">GEO Zone · Illuminate the World</span>' +
              '<h1 class="gz-rank-title" id="gz-rank-title">Geo Rank · Lv. ' + rank.lv + ' ' + esc(rank.title) + '</h1>' +
            '</div>' +
          '</div>' +
          '<div class="gz-conquest-wrap">' +
            '<div class="gz-conquest-head">' +
              '<span>World Conquest</span>' +
              '<span class="gz-conquest-pct" id="gz-world-pct">' + conq.pct + '% (' + conq.lit + '/' + conq.total + ')</span>' +
            '</div>' +
            '<div class="gz-bar-track">' +
              '<div class="gz-bar-fill" id="gz-world-bar-fill" style="transform:scaleX(' + (conq.pct / 100).toFixed(3) + ')"></div>' +
              '<div class="gz-zeig-gap" id="gz-world-zeig-gap"' + (conq.pct >= 100 ? ' hidden' : '') + '></div>' +
            '</div>' +
          '</div>' +
          '<div class="gz-top-actions">' +
            '<button type="button" class="gz-hud-btn" id="gz-atlas-toggle" aria-pressed="false">' + ICONS.atlas + '<span>Study Atlas</span></button>' +
            '<button type="button" class="gz-hud-btn" id="gz-passport-btn">' + ICONS.passport + '<span>My Passport</span><span class="gz-pill-count" id="gz-passport-count">' + Object.keys(state.stamps).length + '/' + DATA.PASSPORT_STAMPS.length + '</span></button>' +
            '<button type="button" class="gz-hud-btn gz-hud-btn--gold" id="gz-chest-btn">' + ICONS.chest + '<span>Atlas Chest</span><span class="gz-pill-count" id="gz-chest-count">' + state.chestSpins + '</span></button>' +
            '<button type="button" class="gz-hud-btn gz-hud-btn--close" id="gz-close-btn" aria-label="Close GEO Zone">&times;</button>' +
          '</div>' +
        '</header>' +

        '<div class="gz-stage">' +
          '<section class="gz-glass gz-map-card" aria-label="Illuminated World Map">' +
            '<div class="gz-map-toolbar">' +
              '<div class="gz-region-pills" role="group" aria-label="Zoom world map region">' +
                DATA.REGIONS.map(function (r) {
                  return '<button type="button" class="gz-region-pill' + (r.id === selectedRegion ? ' is-active' : '') + '" data-region="' + r.id + '">' + esc(r.label) + '</button>';
                }).join("") +
              '</div>' +
              '<div class="gz-toolbar-right">' +
                '<div class="gz-proj-toggle" role="group" aria-label="Compare map projections" title="Compare true relative land area (Equal Earth) with Mercator distortion">' +
                  '<button type="button" class="gz-proj-btn' + (mapProjection === "equalEarth" ? ' is-active' : '') + '" data-proj="equalEarth" aria-pressed="' + String(mapProjection === "equalEarth") + '">Equal Earth</button>' +
                  '<button type="button" class="gz-proj-btn' + (mapProjection === "mercator" ? ' is-active' : '') + '" data-proj="mercator" aria-pressed="' + String(mapProjection === "mercator") + '">Mercator</button>' +
                '</div>' +
                '<div class="gz-map-legend">' +
                  '<span><i class="gz-legend-dot gz-legend-dot--fog"></i>Uncharted</span>' +
                  '<span><i class="gz-legend-dot gz-legend-dot--lit"></i>Illuminated</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="gz-map-viewport">' +
              '<div class="gz-map-tooltip" id="gz-map-tooltip" aria-hidden="true"></div>' +
              buildWorldMapSvgHtml() +
            '</div>' +
            '<div class="gz-continents-strip" id="gz-continents-strip">' +
              renderContinentsStripHtml() +
            '</div>' +
          '</section>' +

          '<aside class="gz-glass gz-side-panel" id="gz-side-panel" aria-label="Expedition Controls"></aside>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlayEl);

    fxCanvas = document.getElementById("gz-fx-canvas");
    fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
    resizeFxCanvas();

    /* Cursor-tracking rim lighting on .gz-glass panels (RAF-throttled) */
    var glassRaf = null;
    overlayEl.addEventListener("mousemove", function (ev) {
      if (isQuietMotion() || glassRaf) return;
      glassRaf = requestAnimationFrame(function () {
        glassRaf = null;
        if (!overlayEl) return;
        overlayEl.querySelectorAll(".gz-glass").forEach(function (panel) {
          var rect = panel.getBoundingClientRect();
          panel.style.setProperty("--gz-mx", Math.round(ev.clientX - rect.left) + "px");
          panel.style.setProperty("--gz-my", Math.round(ev.clientY - rect.top) + "px");
        });
      });
    });

    /* Header, Projection & Region Controls */
    document.getElementById("gz-back-skills-btn").addEventListener("click", function () {
      var onPets = (window.location.pathname || "").toLowerCase().indexOf("pets.html") !== -1;
      closeGeoZone();
      if (onPets) window.location.href = "index.html";
    });
    document.getElementById("gz-atlas-toggle").addEventListener("click", function () { toggleStudyAtlas(); });
    document.getElementById("gz-passport-btn").addEventListener("click", openPassportModal);
    document.getElementById("gz-chest-btn").addEventListener("click", openAtlasChestModal);
    document.getElementById("gz-close-btn").addEventListener("click", closeGeoZone);

    overlayEl.querySelectorAll(".gz-region-pill").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setRegionFocus(btn.getAttribute("data-region"));
      });
    });
    overlayEl.querySelectorAll(".gz-proj-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setMapProjection(btn.getAttribute("data-proj"));
      });
    });
    overlayEl.querySelectorAll("[data-cont-zoom]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setRegionFocus(btn.getAttribute("data-cont-zoom"));
      });
    });

    wireMapInteractions();
  }

  function isGeoUrlActive() {
    var hash = (window.location.hash || "").toLowerCase();
    var overlay = (new URLSearchParams(window.location.search || "").get("overlay") || "").toLowerCase();
    return hash === "#geo-zone" || overlay === "geo" || overlay === "geo-zone";
  }

  function cleanGeoUrl() {
    try {
      var u = new URL(window.location.href);
      var changed = false;
      if ((u.hash || "").toLowerCase() === "#geo-zone") { u.hash = ""; changed = true; }
      var ov = (u.searchParams.get("overlay") || "").toLowerCase();
      if (ov === "geo" || ov === "geo-zone") { u.searchParams.delete("overlay"); changed = true; }
      if (changed) window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) { /* ignore */ }
  }

  function openGeoZone(opts) {
    if (!DATA) return;
    var o = opts || {};
    if (window.VCS_BOSS_ARENA && typeof window.VCS_BOSS_ARENA.close === "function") {
      window.VCS_BOSS_ARENA.close({ fromHistory: true });
    }
    state = loadGeoState();
    buildOverlayDom();
    if (!overlayEl) return;

    isOpen = true;
    document.body.classList.remove("gz-paused");
    overlayEl.hidden = false;
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock(true);
    } else if (document.body) {
      document.body.style.overflow = "hidden";
    }
    resizeFxCanvas();

    if (!o.fromHistory && !isGeoUrlActive()) {
      try {
        var u = new URL(window.location.href);
        u.searchParams.delete("overlay");
        u.hash = "geo-zone";
        window.history.pushState({ vcsOverlay: "geo" }, "", u.pathname + u.search + u.hash);
      } catch (e) { /* ignore */ }
    }

    /* Refresh mastered classes on every SVG path (handles cloud-sync hydration!) */
    DATA.COUNTRIES.forEach(function (c) {
      var el = document.getElementById("gz-c-" + c.id);
      if (el) el.classList.toggle("is-mastered", Boolean(state.conquered[c.id]));
    });
    DATA.WATER_AND_CONTINENTS.forEach(function (w) {
      if (w.kind === "continent") return;
      var wEl = document.getElementById("gz-w-" + w.id);
      if (wEl) wEl.classList.toggle("is-mastered", Boolean(state.conqueredWater[w.id]));
    });
    var antEl = document.getElementById("gz-antarctica");
    if (antEl) antEl.classList.toggle("is-mastered", Boolean(state.conqueredWater.CONT_AN));
    refreshMissionPinsLayer();

    refreshTopConquestAndContinents();

    if (o.mode) {
      startExpedition(o.mode, o.region || "world");
    } else if (!round || round.done) {
      isStudyAtlas = false;
      syncStudyAtlasBtn();
      syncWaterLayerVisibility();
      renderLauncherPanel();
    }

    requestAnimationFrame(function () {
      if (overlayEl && isOpen) overlayEl.classList.add("is-open");
    });
  }

  function closeGeoZone(opts) {
    var o = (opts && typeof opts === "object" && !("target" in opts)) ? opts : {};
    var wasOpen = isOpen;
    closeSubModal();
    cancelActiveRound();
    stopFxLoop();
    particles = [];
    isOpen = false;
    if (overlayEl) {
      overlayEl.classList.remove("is-open");
      overlayEl.hidden = true;
    }
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock();
    } else if (document.body) {
      document.body.style.overflow = "";
    }
    if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.onModalClosed === "function") {
      window.VCS_NOTIFY.onModalClosed("gz-overlay");
    }
    if ((wasOpen || isGeoUrlActive()) && !o.fromHistory) {
      cleanGeoUrl();
    }
  }

  function syncOverlayFromLocation() {
    if (isGeoUrlActive()) {
      if (!isOpen) openGeoZone({ fromHistory: true });
    } else if (isOpen) {
      closeGeoZone({ fromHistory: true });
    }
  }

  function refreshFromExternalSync() {
    state = loadGeoState();
    updateNavBadge();
    if (isOpen && overlayEl && DATA) {
      DATA.COUNTRIES.forEach(function (c) {
        var el = document.getElementById("gz-c-" + c.id);
        if (el) el.classList.toggle("is-mastered", Boolean(state.conquered[c.id]));
      });
      refreshMissionPinsLayer();
      refreshTopConquestAndContinents();
    }
  }

  /* Global Keyboard Shortcuts (Escape to close in capture phase, 1-4 for rapid-fire choices) */
  document.addEventListener("keydown", function (ev) {
    if (!isOpen) return;
    if (ev.key === "Escape") {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (activeSubModal && !isSpinning) {
        closeSubModal();
      } else if (!isSpinning) {
        closeGeoZone();
      }
      return;
    }
    if (activeSubModal || !round || round.done || isTransitioning) return;
    if (ev.key >= "1" && ev.key <= "4") {
      var idx = Number(ev.key) - 1;
      var btn = document.querySelector('#gz-choices .gz-choice-btn[data-choice="' + idx + '"]');
      if (btn && !btn.disabled) {
        ev.preventDefault();
        submitChoiceAnswer(idx, btn);
      }
    }
  }, true);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopFxLoop();
      document.body.classList.add("gz-paused");
    } else {
      document.body.classList.remove("gz-paused");
      if (isOpen && particles.length) ensureFxLoop();
    }
  });

  window.addEventListener("resize", function () {
    if (isOpen) resizeFxCanvas();
  });

  window.addEventListener("popstate", syncOverlayFromLocation);
  window.addEventListener("hashchange", syncOverlayFromLocation);

  window.addEventListener("vcs:state-changed", function (ev) {
    if (ev && ev.detail && ev.detail.source === "geo-zone") return;
    refreshFromExternalSync();
  });

  function init() {
    state = loadGeoState();
    if (!injectNavButton()) {
      setTimeout(injectNavButton, 180);
      setTimeout(injectNavButton, 600);
    }
    if (isGeoUrlActive()) {
      setTimeout(function () { openGeoZone({ fromHistory: true }); }, 180);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    open: openGeoZone,
    close: closeGeoZone,
    refresh: refreshFromExternalSync,
    startExpedition: startExpedition,
    getState: function () { return loadGeoState(); }
  };
})();
