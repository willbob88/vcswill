/* ==========================================================================
   VCS BOSS TOWER & AAA MYTHICAL BEAST BATTLE ENGINE (PROMPT 34)
   - 21 Vermont Commons School Faculty & Staff Bosses across 4 progressive
     Tiers, each summoning a bespoke comic-book-meets-Pokemon Mythical Beast
     with floating levitation, living conic auras, 3-5 orbiting twinkling
     charms, and burning flame-trailed eyes that surge during combat.
   - Knowledge-powered turn-based combat pulling from Quick Checks, Project
     Zero, Study Decks, GEO Zone, and EXP Bank; emits `vcs:telemetry`.
   - HiDPI Dual-Canvas engine (parallax embers + elemental beams, capped at
     150 particles, auto-pauses when closed or `document.hidden`).
   - Operant engine: ~20% Overdrive Crits (2.5x DMG), 3-hit Liquid-Plasma
     Ultimate Mythic Finisher, Near-Miss Boss Loot Vault Spinner, <25% HP
     +10% Fury Boost Rematch, Daily Boss Bounty badge, & `isTurnAnimating` lock.
   ========================================================================== */
window.VCS_BOSS_ARENA = (function () {
  "use strict";

  var STORAGE_KEY = "vcs_boss_arena_v1";
  var DATA = window.VCS_BOSS_DATA || null;
  var MAX_FX_PARTICLES = 150;

  /* Runtime & Guard State */
  var bState = null;
  var overlayEl = null;
  var bgCanvas = null, bgCtx = null;
  var fxCanvas = null, fxCtx = null;
  var bgStars = [];
  var fxParticles = [];
  var activeBeams = [];
  var animRafId = null;
  var animLastT = 0;

  var isOpen = false;
  var isTurnAnimating = false;
  var isLootSpinning = false;
  var activeBattle = null;
  var activeTimers = [];

  var ICONS = {
    swords: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 3.5L16.5 3.5L16.5 5.5L8.5 13.5L6.5 11.5L14.5 3.5Z"/><path d="M5.5 3.5L3.5 3.5L3.5 5.5L11.5 13.5L13.5 11.5L5.5 3.5Z"/><path d="M4 16L7 13M16 16L13 13"/></svg>'
  };

  /* ------------------------------------------------------------------------
     1. SAFE STORAGE, UTILITIES & CLEAN TIMER REGISTRY
     ------------------------------------------------------------------------ */
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function addTimer(fn, ms) {
    var id = setTimeout(function () {
      activeTimers = activeTimers.filter(function (x) { return x !== id; });
      fn();
    }, ms);
    activeTimers.push(id);
    return id;
  }

  function clearAllTimers() {
    activeTimers.forEach(function (id) { clearTimeout(id); });
    activeTimers = [];
  }

  function getLocalDateKey() {
    if (window.VCS_STATE && typeof window.VCS_STATE.getLocalDateKey === "function") {
      return window.VCS_STATE.getLocalDateKey();
    }
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function isQuietMotion() {
    if (window.VCS_JUICE && typeof window.VCS_JUICE.isQuietMotion === "function") {
      return window.VCS_JUICE.isQuietMotion();
    }
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function playChime(arg) {
    if (window.VCS_JUICE && typeof window.VCS_JUICE.playChime === "function") {
      window.VCS_JUICE.playChime(arg);
    }
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function defaultBossState() {
    return {
      version: 1,
      defeated: {},
      trophies: {},
      dailyBountyDate: "",
      freeChallengeAll: false,
      totalWins: 0,
      totalBattles: 0
    };
  }

  function loadBossState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultBossState();
      var p = JSON.parse(raw);
      if (!p || typeof p !== "object") return defaultBossState();
      return {
        version: 1,
        defeated: p.defeated && typeof p.defeated === "object" ? p.defeated : {},
        trophies: p.trophies && typeof p.trophies === "object" ? p.trophies : {},
        dailyBountyDate: typeof p.dailyBountyDate === "string" ? p.dailyBountyDate : "",
        freeChallengeAll: Boolean(p.freeChallengeAll),
        totalWins: Math.max(0, Number(p.totalWins) || 0),
        totalBattles: Math.max(0, Number(p.totalBattles) || 0)
      };
    } catch (e) {
      return defaultBossState();
    }
  }

  function saveBossState(emitSync) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bState));
    } catch (e) { /* ignore */ }
    updateNavBadge();
    if (emitSync) {
      try {
        window.dispatchEvent(new CustomEvent("vcs:state-changed", {
          detail: { source: "boss-arena", bosses: bState }
        }));
      } catch (e) { /* ignore */ }
    }
  }

  function getDefeatedCount() {
    return Object.keys((bState && bState.defeated) || {}).length;
  }

  function getDailyBountyBoss() {
    if (!DATA || !DATA.BOSSES.length) return null;
    var key = getLocalDateKey();
    var hash = 0;
    for (var i = 0; i < key.length; i++) hash = ((hash << 5) - hash) + key.charCodeAt(i);
    return DATA.BOSSES[Math.abs(hash) % DATA.BOSSES.length];
  }

  function isDailyBountyActive() {
    if (window.VCS_STATE && typeof window.VCS_STATE.getSharedBossState === "function") {
      return window.VCS_STATE.getSharedBossState().dailyBountyActive;
    }
    return bState && bState.dailyBountyDate !== getLocalDateKey();
  }

  function awardBossRewards(xpGain, coinGain, opts) {
    opts = opts || {};
    var safeXp = Math.max(0, Math.round(xpGain || 0));
    var safeCoins = Math.max(0, Math.round(coinGain || 0));
    var updated = null;
    if (window.VCS_STATE && typeof window.VCS_STATE.updateState === "function") {
      updated = window.VCS_STATE.updateState(function (st) {
        st.xp = Math.max(0, (Number(st.xp) || 0) + safeXp);
        st.coins = Math.max(0, (Number(st.coins) || 0) + safeCoins);
        var pet = window.VCS_STATE.getActivePet ? window.VCS_STATE.getActivePet(st) : null;
        if (pet) pet.xp = Math.max(0, (Number(pet.xp) || 0) + safeXp);
        if (opts.bonusDrop) st.waterDrops = Math.max(0, (Number(st.waterDrops) || 0) + opts.bonusDrop);
        return st;
      });
    }
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncHeader === "function" && updated) {
      window.VCS_SHELL.syncHeader(updated);
    }
    try {
      window.dispatchEvent(new CustomEvent("vcs:state-changed", {
        detail: { state: updated, source: "boss-arena" }
      }));
      if (opts.emitPass) {
        window.dispatchEvent(new CustomEvent("vcs:quickcheck-pass", {
          detail: { skillId: opts.bossId || "vcs-boss", xp: safeXp, coins: safeCoins, anchorEl: opts.anchorEl || document.getElementById("ba-nav-btn") }
        }));
      }
    } catch (e) { /* ignore */ }
    if (opts.flyCoins && window.VCS_PET_ARENA && typeof window.VCS_PET_ARENA.launchFlyingCoins === "function") {
      try { window.VCS_PET_ARENA.launchFlyingCoins(opts.anchorEl || document.getElementById("ba-nav-btn"), 8); } catch (e) { /* ignore */ }
    }
  }

  /* ------------------------------------------------------------------------
     2. BESPOKE MYTHICAL BEAST INLINE SVG GENERATOR (13 SILHOUETTES + CHARMS
        + LIVING AURAS + BURNING FLAME EYES)
     ------------------------------------------------------------------------ */
  function renderCharmSvg(kind, color, accent) {
    var inner = "";
    switch (kind) {
      case "crescent-moon":
        inner = '<path d="M12 4 A7 7 0 1 0 12 18 A5 5 0 1 1 12 4 Z" fill="' + accent + '" stroke="#ffffff" stroke-width="0.9"/>';
        break;
      case "hourglass":
        inner = '<path d="M6 4 H16 L11 11 L16 18 H6 L11 11 Z" fill="' + color + '" stroke="#ffffff" stroke-width="1"/>';
        break;
      case "lightning-rune":
        inner = '<polygon points="12,2 6,12 11,12 9,20 17,9 12,9" fill="' + accent + '" stroke="#ffffff" stroke-width="0.9"/>';
        break;
      case "rune-stone":
        inner = '<polygon points="11,3 17,8 15,18 7,18 5,8" fill="' + color + '" stroke="' + accent + '" stroke-width="1.3"/><path d="M11 7 V15 M8 10 L14 13" stroke="#ffffff" stroke-width="1.2"/>';
        break;
      case "crown-sigil":
        inner = '<polygon points="4,16 5,7 9,11 11,5 13,11 17,7 18,16" fill="' + accent + '" stroke="#ffffff" stroke-width="0.9"/>';
        break;
      case "prismatic-orb":
        inner = '<circle cx="11" cy="11" r="6.5" fill="' + color + '" stroke="#ffffff" stroke-width="1.2"/><polygon points="11,5 13,11 11,17 9,11" fill="#ffffff"/>';
        break;
      default:
        /* 4-point star-crystal / sigil */
        inner = '<polygon points="11,2 13.8,8.2 20,11 13.8,13.8 11,20 8.2,13.8 2,11 8.2,8.2" fill="' + accent + '" stroke="#ffffff" stroke-width="0.9"/>';
    }
    return '<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true">' +
      inner +
      '<path class="ba-charm-glint" d="M17 2 L17.9 4.2 L20 5 L17.9 5.8 L17 8 L16.1 5.8 L14 5 L16.1 4.2 Z" fill="#ffffff"/>' +
    '</svg>';
  }

  function renderBurningEyesSvg(p, twinFlames, uid) {
    var flameColor = p.eye || "#fde047";
    var outerColor = p.primary || "#f97316";
    var tailH = twinFlames ? 26 : 18;
    return '<g filter="url(#' + uid + '-glow)">' +
      /* Left & Right animated eye flame trails */
      '<path class="ba-eye-flame" d="M62 74 Q51 ' + (70 - tailH) + ' 58 ' + (56 - tailH * 0.4) + ' Q66 ' + (65 - tailH * 0.5) + ' 69 74 Z" fill="' + outerColor + '"/>' +
      '<path class="ba-eye-flame" d="M98 74 Q109 ' + (70 - tailH) + ' 102 ' + (56 - tailH * 0.4) + ' Q94 ' + (65 - tailH * 0.5) + ' 91 74 Z" fill="' + outerColor + '"/>' +
      '<path class="ba-eye-flame" d="M64 74 Q58 ' + (64 - tailH * 0.35) + ' 64 ' + (60 - tailH * 0.25) + ' Q68 68 68 74 Z" fill="' + flameColor + '"/>' +
      '<path class="ba-eye-flame" d="M96 74 Q102 ' + (64 - tailH * 0.35) + ' 96 ' + (60 - tailH * 0.25) + ' Q92 68 92 74 Z" fill="' + flameColor + '"/>' +
      /* Luminous Irises & White-Hot Pupils */
      '<ellipse cx="68" cy="76" rx="7.2" ry="5.5" fill="' + flameColor + '" stroke="#090714" stroke-width="1.8"/>' +
      '<ellipse cx="92" cy="76" rx="7.2" ry="5.5" fill="' + flameColor + '" stroke="#090714" stroke-width="1.8"/>' +
      '<circle cx="68.5" cy="76" r="2.8" fill="#ffffff"/>' +
      '<circle cx="91.5" cy="76" r="2.8" fill="#ffffff"/>' +
    '</g>';
  }

  function renderBeastSilhouetteSvg(boss, size, isPlayerFallback) {
    var p = boss.pal || { primary: "#f97316", secondary: "#fde047", dark: "#1e1b4b", aura: "#f97316", eye: "#fef08a" };
    var uid = "ba-svg-" + (boss.id || "pet") + "-" + Math.floor(Math.random() * 9999);
    var sil = boss.silhouette || "dragon";
    var wings = "";
    var crest = "";
    var body = "";
    var tail = "";

    /* Dramatic silhouette parts per mythical archetype */
    if (sil === "leviathan") {
      /* Three-Winged Celestial Leviathan (Final Boss Dr. Mahaffey!) */
      wings =
        '<path d="M52 78 C10 38 6 70 28 96 L56 96 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="3"/>' +
        '<path d="M108 78 C150 38 154 70 132 96 L104 96 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="3"/>' +
        '<path d="M56 64 C24 14 48 10 72 52 Z" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3"/>' +
        '<path d="M104 64 C136 14 112 10 88 52 Z" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3"/>' +
        '<path d="M62 104 C28 110 22 134 52 128 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="2.6"/>' +
        '<path d="M98 104 C132 110 138 134 108 128 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="2.6"/>';
      crest = '<polygon points="80,14 90,46 80,54 70,46" fill="#fef08a" stroke="#090714" stroke-width="2.5"/>';
      body = '<path d="M50 74 C50 48 110 48 110 74 C112 108 98 136 80 144 C62 136 48 108 50 74 Z" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3.2"/>';
      tail = '<path d="M80 140 C98 152 132 146 138 122 C122 132 102 134 86 126 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="2.6"/>';
    } else if (sil === "dragon" || sil === "chimera") {
      wings =
        '<path d="M54 84 C12 44 10 86 34 112 L58 102 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="3"/>' +
        '<path d="M106 84 C148 44 150 86 126 112 L102 102 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="3"/>';
      crest =
        '<path d="M62 56 L44 26 L68 48 Z" fill="' + p.secondary + '" stroke="#090714" stroke-width="2.6"/>' +
        '<path d="M98 56 L116 26 L92 48 Z" fill="' + p.secondary + '" stroke="#090714" stroke-width="2.6"/>' +
        (sil === "chimera" ? '<polygon points="70,48 74,34 80,44 86,34 90,48" fill="#fde047" stroke="#090714" stroke-width="2"/>' : '');
      body = '<path d="M52 72 C52 46 108 46 108 72 C110 104 96 134 80 140 C64 134 50 104 52 72 Z" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3.2"/>';
      tail = '<path d="M96 126 C126 134 142 114 136 94 L126 108 L112 116 Z" fill="' + p.secondary + '" stroke="#090714" stroke-width="2.6"/>';
    } else if (sil === "griffin" || sil === "phoenix" || sil === "pegasus") {
      wings =
        '<path d="M56 80 C8 26 16 84 44 108 L58 98 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="3"/>' +
        '<path d="M104 80 C152 26 144 84 116 108 L102 98 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="3"/>';
      crest = '<path d="M68 50 L80 22 L92 50 Z" fill="' + p.secondary + '" stroke="#090714" stroke-width="2.5"/>';
      body = '<ellipse cx="80" cy="92" rx="30" ry="42" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3.2"/>' +
        '<polygon points="75,86 85,86 80,98" fill="#fde047" stroke="#090714" stroke-width="2"/>';
      tail = '<path d="M66 130 L80 152 L94 130 Z" fill="' + p.secondary + '" stroke="#090714" stroke-width="2.5"/>';
    } else if (sil === "stag") {
      crest =
        '<path d="M64 56 C52 38 40 34 32 22 M48 40 L48 22 M54 46 L36 42" fill="none" stroke="' + p.secondary + '" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M96 56 C108 38 120 34 128 22 M112 40 L112 22 M106 46 L124 42" fill="none" stroke="' + p.secondary + '" stroke-width="4.5" stroke-linecap="round"/>';
      body = '<path d="M54 74 C54 48 106 48 106 74 L102 128 C94 140 66 140 58 128 Z" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3.2"/>';
      tail = '<circle cx="80" cy="112" r="10" fill="' + p.secondary + '" opacity="0.38"/>';
    } else if (sil === "serpent") {
      wings = '<path d="M52 72 C24 54 22 92 48 96 Z M108 72 C136 54 138 92 112 96 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="2.8"/>';
      crest = '<path d="M66 52 L80 28 L94 52 Z" fill="' + p.secondary + '" stroke="#090714" stroke-width="2.4"/>';
      body = '<path d="M54 74 C54 46 106 46 106 74 C106 96 86 104 98 122 C110 140 66 148 56 128 C48 112 68 100 54 74 Z" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3.2"/>';
    } else if (sil === "bear" || sil === "sphinx") {
      wings = sil === "sphinx"
        ? '<path d="M54 84 C16 48 18 96 48 112 Z M106 84 C144 48 142 96 112 112 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="3"/>'
        : '<path d="M40 84 Q34 114 52 126 L62 116 Z M120 84 Q126 114 108 126 L98 116 Z" fill="' + p.secondary + '" stroke="#090714" stroke-width="2.8"/>';
      crest = '<circle cx="56" cy="54" r="11" fill="' + p.primary + '" stroke="#090714" stroke-width="3"/><circle cx="104" cy="54" r="11" fill="' + p.primary + '" stroke="#090714" stroke-width="3"/>';
      body = '<rect x="46" y="54" width="68" height="82" rx="30" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3.2"/>';
    } else {
      /* Fox, Wolf, Feline (Lynx, Panther, Jaguar, Kitsune) */
      wings = sil === "fox"
        ? '<path d="M48 114 C14 96 16 58 46 78 C24 72 22 104 46 124 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="2.8"/>' +
          '<path d="M112 114 C146 96 144 58 114 78 C136 72 138 104 114 124 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="2.8"/>'
        : '<path d="M54 82 C20 52 24 94 50 104 Z M106 82 C140 52 136 94 110 104 Z" fill="url(#' + uid + '-g2)" stroke="#090714" stroke-width="2.8"/>';
      crest =
        '<polygon points="56,64 46,28 74,52" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3"/>' +
        '<polygon points="104,64 114,28 86,52" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3"/>';
      body = '<path d="M50 74 C50 48 110 48 110 74 C112 108 98 136 80 140 C62 136 48 108 50 74 Z" fill="url(#' + uid + '-g1)" stroke="#090714" stroke-width="3.2"/>';
      tail = '<path d="M98 126 C128 138 144 104 128 84 C124 104 114 114 102 116 Z" fill="' + p.secondary + '" stroke="#090714" stroke-width="2.6"/>';
    }

    /* Dramatic rim highlight + rune chest sigil */
    var chestRune =
      '<path d="M64 104 L80 96 L96 104 L80 124 Z" fill="rgba(255,255,255,0.2)" stroke="' + p.secondary + '" stroke-width="1.6"/>' +
      '<path d="M58 62 Q80 48 102 62" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2.4" stroke-linecap="round"/>';

    return '<svg viewBox="0 0 160 160" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="' + uid + '-g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + p.primary + '"/><stop offset="65%" stop-color="' + p.dark + '"/><stop offset="100%" stop-color="' + p.secondary + '"/></linearGradient>' +
        '<linearGradient id="' + uid + '-g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + p.secondary + '"/><stop offset="100%" stop-color="' + p.primary + '"/></linearGradient>' +
        '<filter id="' + uid + '-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>' +
      wings + tail + body + crest + chestRune +
      renderBurningEyesSvg(p, Boolean(boss.twinFlameEyes || isPlayerFallback), uid) +
    '</svg>';
  }

  function renderCombatantStageHtml(boss, opts) {
    opts = opts || {};
    var size = opts.size || 184;
    var rx = Math.round(size * 0.42);
    var p = boss.pal || { primary: "#f97316", secondary: "#fde047", aura: "#f97316" };
    var charmCount = opts.compact ? 3 : (boss.tier >= 3 ? 5 : 4);

    var charmsHtml = "";
    for (var i = 0; i < charmCount; i++) {
      var back = i % 2 === 0 ? " ba-charm--back" : "";
      var dur = (5.4 + i * 0.85).toFixed(2) + "s";
      var delay = (-i * 1.45).toFixed(2) + "s";
      charmsHtml +=
        '<div class="ba-charm' + back + '" style="--ba-rx:' + rx + 'px;--ba-dur:' + dur + ';--ba-delay:' + delay + ';--ba-gdelay:' + (i * 0.6).toFixed(1) + 's;">' +
          renderCharmSvg(boss.charm, p.primary, p.secondary) +
        '</div>';
    }

    var motesHtml = "";
    var mCount = opts.compact ? 3 : 5;
    for (var m = 0; m < mCount; m++) {
      motesHtml += '<span class="ba-mote" style="--ba-mx-pos:' + (22 + m * 14) + '%;--ba-mdur:' + (2.3 + m * 0.4).toFixed(1) + 's;--ba-mdelay:' + (m * 0.5).toFixed(1) + 's;"></span>';
    }

    var innerSvg = opts.customSvg || renderBeastSilhouetteSvg(boss, Math.round(size * 0.84), Boolean(opts.isPlayer));
    return '<div class="ba-beast-stage" style="--ba-size:' + size + 'px;--ba-aura:' + p.aura + ';--ba-aura2:' + p.secondary + ';">' +
      '<div class="ba-aura-pulse" aria-hidden="true"></div>' +
      '<div class="ba-aura-ring" aria-hidden="true"></div>' +
      motesHtml +
      '<div class="ba-ground-shadow" aria-hidden="true"></div>' +
      charmsHtml +
      '<div class="ba-levitate">' + innerSvg + '</div>' +
    '</div>';
  }

  function getPlayerPetCombatant() {
    var st = window.VCS_STATE && window.VCS_STATE.getState ? window.VCS_STATE.getState() : null;
    var pet = st && window.VCS_STATE.getActivePet ? window.VCS_STATE.getActivePet(st) : null;
    var sp = (pet && pet.species) || "lumifox";
    var name = (pet && pet.name) || "Lumi";
    var lv = (pet && pet.level) || 1;
    var stage = lv >= 10 ? 4 : lv >= 8 ? 3 : lv >= 4 ? 2 : 1;

    var customSvg = null;
    if (window.VCS_BEASTS && typeof window.VCS_BEASTS.renderBeastSvg === "function") {
      try {
        customSvg = window.VCS_BEASTS.renderBeastSvg(sp, { size: 158, stage: stage, rarity: (pet && pet.rarity) || "rare" });
      } catch (e) { customSvg = null; }
    }

    var palMap = {
      lumifox:     { primary: "#ff7e36", secondary: "#fde047", dark: "#381c36", aura: "#ff6b1a", eye: "#fde047", beam: "#fbbf24" },
      otter:       { primary: "#38bdf8", secondary: "#818cf8", dark: "#172554", aura: "#0ea5e9", eye: "#67e8f9", beam: "#38bdf8" },
      turtle:      { primary: "#34d399", secondary: "#f59e0b", dark: "#064e3b", aura: "#10b981", eye: "#bef264", beam: "#34d399" },
      owlgriffin:  { primary: "#a855f7", secondary: "#fde047", dark: "#2e1065", aura: "#a855f7", eye: "#fef08a", beam: "#c084fc" },
      maplesprite: { primary: "#ef4444", secondary: "#fbbf24", dark: "#450a0a", aura: "#f97316", eye: "#fef08a", beam: "#f97316" },
      lynx:        { primary: "#2dd4bf", secondary: "#38bdf8", dark: "#0f172a", aura: "#14b8a6", eye: "#99f6e4", beam: "#2dd4bf" }
    };
    var silMap = { lumifox: "fox", otter: "serpent", turtle: "bear", owlgriffin: "griffin", maplesprite: "stag", lynx: "feline" };

    return {
      id: "player-" + sp,
      name: name + " (Lv. " + lv + ")",
      species: sp,
      silhouette: silMap[sp] || "fox",
      charm: "star-crystal",
      tier: 3,
      pal: palMap[sp] || palMap.lumifox,
      customSvg: customSvg
    };
  }

  /* ------------------------------------------------------------------------
     3. DUAL HIDPI CANVAS ENGINE (PARALLAX STARFIELD + ELEMENTAL BEAMS, <=150)
     ------------------------------------------------------------------------ */
  function resizeCanvases() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth || 1280;
    var h = window.innerHeight || 720;
    if (bgCanvas && bgCtx) {
      bgCanvas.width = Math.round(w * dpr);
      bgCanvas.height = Math.round(h * dpr);
      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (fxCanvas && fxCtx) {
      fxCanvas.width = Math.round(w * dpr);
      fxCanvas.height = Math.round(h * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function seedBgStars() {
    bgStars = [];
    var w = window.innerWidth || 1280;
    var h = window.innerHeight || 720;
    var cols = ["#fde047", "#fb923c", "#38bdf8", "#c084fc", "#ffffff"];
    for (var i = 0; i < 42; i++) {
      bgStars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.2,
        vy: -(8 + Math.random() * 20),
        vx: (Math.random() - 0.5) * 10,
        alpha: 0.25 + Math.random() * 0.55,
        color: cols[i % cols.length]
      });
    }
  }

  function spawnFxBurst(x, y, count, palette) {
    if (!isOpen || document.hidden || isQuietMotion()) return;
    var cols = palette || ["#fde047", "#f97316", "#ef4444", "#ffffff"];
    var n = Math.min(count || 24, Math.max(0, MAX_FX_PARTICLES - fxParticles.length));
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 90 + Math.random() * 290;
      fxParticles.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 2.5 + Math.random() * 5,
        color: cols[i % cols.length],
        life: 0,
        maxLife: 0.48 + Math.random() * 0.45
      });
    }
  }

  function fireElementalBeam(fromEl, toEl, color1, color2, isCrit, isUltimate) {
    if (!isOpen || document.hidden || isQuietMotion() || !fromEl || !toEl) return;
    var r1 = fromEl.getBoundingClientRect();
    var r2 = toEl.getBoundingClientRect();
    var x1 = r1.left + r1.width * 0.5;
    var y1 = r1.top + r1.height * 0.46;
    var x2 = r2.left + r2.width * 0.5;
    var y2 = r2.top + r2.height * 0.46;

    activeBeams.push({
      x1: x1, y1: y1, x2: x2, y2: y2,
      c1: color1 || "#38bdf8",
      c2: color2 || "#fde047",
      width: isUltimate ? 28 : (isCrit ? 18 : 11),
      life: 0,
      dur: isUltimate ? 0.58 : 0.38,
      impacted: false,
      isUltimate: Boolean(isUltimate),
      isCrit: Boolean(isCrit)
    });
  }

  function startAnimLoop() {
    if (animRafId || !isOpen || document.hidden || isQuietMotion()) return;
    if (!bgStars.length) seedBgStars();
    animLastT = performance.now();
    animRafId = requestAnimationFrame(stepAnimLoop);
  }

  function stopAnimLoop() {
    if (animRafId) {
      cancelAnimationFrame(animRafId);
      animRafId = null;
    }
    if (bgCtx && bgCanvas) bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    if (fxCtx && fxCanvas) fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  }

  function stepAnimLoop(now) {
    animRafId = null;
    if (!isOpen || document.hidden || isQuietMotion()) {
      stopAnimLoop();
      return;
    }
    var dt = Math.min((now - animLastT) / 1000, 0.05);
    animLastT = now;
    var w = window.innerWidth || 1280;
    var h = window.innerHeight || 720;

    /* 1. Parallax ember/starfield background */
    if (bgCtx) {
      bgCtx.clearRect(0, 0, w, h);
      for (var i = 0; i < bgStars.length; i++) {
        var s = bgStars[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.y < -6) { s.y = h + 6; s.x = Math.random() * w; }
        if (s.x < -6) s.x = w + 6;
        if (s.x > w + 6) s.x = -6;
        bgCtx.globalAlpha = s.alpha;
        bgCtx.fillStyle = s.color;
        bgCtx.beginPath();
        bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        bgCtx.fill();
      }
      bgCtx.globalAlpha = 1;
    }

    /* 2. Elemental Projectile Beams & Impact Particles */
    if (fxCtx) {
      fxCtx.clearRect(0, 0, w, h);
      fxCtx.save();
      fxCtx.globalCompositeOperation = "lighter";

      var nextBeams = [];
      for (var b = 0; b < activeBeams.length; b++) {
        var bm = activeBeams[b];
        bm.life += dt;
        var u = Math.min(1, bm.life / bm.dur);
        var headU = Math.min(1, u * 1.45);
        var tailU = Math.max(0, u * 1.45 - 0.55);
        var hx = bm.x1 + (bm.x2 - bm.x1) * headU;
        var hy = bm.y1 + (bm.y2 - bm.y1) * headU;
        var tx = bm.x1 + (bm.x2 - bm.x1) * tailU;
        var ty = bm.y1 + (bm.y2 - bm.y1) * tailU;

        var alpha = 1 - Math.max(0, (u - 0.65) / 0.35);
        fxCtx.globalAlpha = Math.max(0, alpha);

        /* Outer glow beam */
        fxCtx.strokeStyle = bm.c1;
        fxCtx.lineWidth = bm.width;
        fxCtx.lineCap = "round";
        fxCtx.beginPath();
        fxCtx.moveTo(tx, ty);
        fxCtx.lineTo(hx, hy);
        fxCtx.stroke();

        /* White-hot inner plasma core */
        fxCtx.strokeStyle = "#ffffff";
        fxCtx.lineWidth = bm.width * 0.42;
        fxCtx.beginPath();
        fxCtx.moveTo(tx, ty);
        fxCtx.lineTo(hx, hy);
        fxCtx.stroke();

        if (headU >= 0.96 && !bm.impacted) {
          bm.impacted = true;
          spawnFxBurst(bm.x2, bm.y2, bm.isUltimate ? 55 : (bm.isCrit ? 36 : 22), [bm.c1, bm.c2, "#ffffff", "#fde047"]);
        }
        if (bm.life < bm.dur) nextBeams.push(bm);
      }
      activeBeams = nextBeams;

      var nextP = [];
      for (var j = 0; j < fxParticles.length; j++) {
        var pt = fxParticles[j];
        pt.life += dt;
        if (pt.life >= pt.maxLife) continue;
        pt.vy += 320 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        fxCtx.globalAlpha = Math.max(0, 1 - pt.life / pt.maxLife);
        fxCtx.fillStyle = pt.color;
        fxCtx.beginPath();
        fxCtx.arc(pt.x, pt.y, pt.size * 0.6, 0, Math.PI * 2);
        fxCtx.fill();
        nextP.push(pt);
      }
      fxParticles = nextP;
      fxCtx.restore();
    }

    animRafId = requestAnimationFrame(stepAnimLoop);
  }

  function showDamagePop(targetEl, text, tone) {
    var x = window.innerWidth * 0.65;
    var y = window.innerHeight * 0.28;
    if (targetEl && targetEl.getBoundingClientRect) {
      var r = targetEl.getBoundingClientRect();
      x = r.left + r.width * 0.5;
      y = r.top + r.height * 0.22;
    }
    var el = document.createElement("div");
    el.className = "ba-dmg-pop" + (tone ? " ba-dmg-pop--" + tone : "");
    el.textContent = text;
    el.style.left = Math.round(Math.max(85, Math.min(window.innerWidth - 85, x))) + "px";
    el.style.top = Math.round(Math.max(60, Math.min(window.innerHeight - 60, y))) + "px";
    document.body.appendChild(el);
    var cleaned = false;
    function rm() { if (!cleaned) { cleaned = true; if (el.parentNode) el.parentNode.removeChild(el); } }
    el.addEventListener("animationend", rm, { once: true });
    addTimer(rm, 1050);
  }

  /* ------------------------------------------------------------------------
     4. UNIFIED KNOWLEDGE QUESTION GENERATOR (SKILLS + PZ + DECKS + GEO + EXP)
     ------------------------------------------------------------------------ */
  function gatherAllQuestionPool() {
    var pool = [];

    /* 1. Core 72 Skill Quick Checks (mcq, spot-the-fix, scenario-choice) */
    if (window.VCS_SKILLS_DATA && Array.isArray(window.VCS_SKILLS_DATA.skills)) {
      window.VCS_SKILLS_DATA.skills.forEach(function (sk) {
        (sk.pool || []).forEach(function (q, qi) {
          if (q && Array.isArray(q.choices) && q.choices.length >= 3 && typeof q.answer === "number") {
            pool.push({
              key: "sk-" + sk.id + "-" + qi,
              source: "Skills Hub · G" + sk.gradeGroup,
              zone: sk.domain || "thinking",
              q: (q.scenario ? q.scenario + " — " : "") + q.q,
              choices: q.choices.slice(0, 4),
              answer: q.answer,
              explain: q.explain || "Review the skill guide steps to lock in this rule."
            });
          }
        });
      });
    }

    /* 2. Harvard Project Zero Thinking Routines (83 routines) */
    if (window.VCS_PZ_ROUTINES && Array.isArray(window.VCS_PZ_ROUTINES.ROUTINES)) {
      window.VCS_PZ_ROUTINES.ROUTINES.forEach(function (r) {
        if (r && r.quiz && Array.isArray(r.quiz.choices)) {
          pool.push({
            key: "pz-" + r.id,
            source: "Project Zero · " + r.title,
            zone: "thinking",
            q: r.quiz.q,
            choices: r.quiz.choices.slice(0, 4),
            answer: r.quiz.answer,
            explain: r.quiz.feedback || r.title
          });
        }
      });
    }

    /* 3. Social Studies Study Decks (auto-generated 4-choice term questions) */
    if (window.VCS_SS_DECKS && Array.isArray(window.VCS_SS_DECKS.DECKS)) {
      window.VCS_SS_DECKS.DECKS.forEach(function (dk) {
        (dk.cards || []).forEach(function (card, ci) {
          var others = shuffle(dk.cards.filter(function (c) { return c.term !== card.term; })).slice(0, 3);
          if (others.length < 3) return;
          pool.push({
            key: "dk-" + dk.id + "-" + ci,
            source: "Study Deck · " + dk.gradeLabel,
            zone: "decks",
            q: "Which Social Studies concept matches: \"" + card.def + "\"?",
            choices: [card.term].concat(others.map(function (o) { return o.term; })),
            answer: 0,
            explain: card.term + ": " + card.def
          });
        });
      });
    }

    /* 4. GEO Zone Data (Capitals, Languages, Physical, Culture) */
    if (window.VCS_GEO_DATA) {
      var GD = window.VCS_GEO_DATA;
      (GD.LANGUAGE_SCRIPT_QS || []).concat(GD.PHYSICAL_GEO_QS || [], GD.CULTURE_CURRENCY_QS || []).forEach(function (item, i) {
        pool.push({
          key: "geo-q-" + i,
          source: "GEO Zone",
          zone: "geo",
          q: item.q,
          choices: item.choices.slice(0, 4),
          answer: item.answer,
          explain: item.explain
        });
      });
      (GD.COUNTRIES || []).slice(0, 20).forEach(function (c) {
        var dists = shuffle(GD.COUNTRIES.filter(function (o) { return o.id !== c.id; })).slice(0, 3);
        pool.push({
          key: "geo-cap-" + c.id,
          source: "GEO Zone · Capitals",
          zone: "geo",
          q: "What is the capital city of " + c.name + "?",
          choices: [c.capital].concat(dists.map(function (d) { return d.capital; })),
          answer: 0,
          explain: c.capital + " is the capital of " + c.name + " (" + c.continent + ")."
        });
      });
    }

    /* 5. EXP Bank (on pets.html / merged expansion) */
    var seenKeys = {};
    pool.forEach(function (item) { if (item && item.key) seenKeys[item.key] = true; });
    var expList = Array.isArray(window.VCS_EXP_BANK)
      ? window.VCS_EXP_BANK
      : (window.VCS_EXP_BANK && Array.isArray(window.VCS_EXP_BANK.questions) ? window.VCS_EXP_BANK.questions : []);
    expList.forEach(function (eq, ei) {
      var k = "exp-" + (eq.id || ei);
      if (eq && Array.isArray(eq.choices) && !seenKeys[k]) {
        seenKeys[k] = true;
        pool.push({
          key: k,
          source: (eq.source && eq.source.framework) ? ("Expansion · " + eq.source.framework) : ("Training Missions · " + (eq.ssDomain || "Social Studies")),
          zone: eq.skillDomain || "thinking",
          q: eq.q,
          choices: eq.choices.slice(0, 4),
          answer: eq.answer,
          damageType: eq.bossDamageType || "",
          explain: eq.explain || "Strong critical thinking!"
        });
      }
    });

    /* 6. Curriculum Expansion v2.0 Boss Phases (Prompt 36, deduplicated) */
    if (window.VCS_CURRICULUM_EXPANSION && Array.isArray(window.VCS_CURRICULUM_EXPANSION.EXPANSION_QUESTIONS)) {
      window.VCS_CURRICULUM_EXPANSION.EXPANSION_QUESTIONS.forEach(function (item) {
        var k = "exp-" + item.id;
        if (seenKeys[k]) return;
        seenKeys[k] = true;
        var bp = window.VCS_CURRICULUM_EXPANSION.asBossPhase(item);
        pool.push({
          key: k,
          source: "G" + item.grade + " · " + (item.source ? item.source.framework : item.topic),
          zone: item.domain === "Geography" ? "geo" : "thinking",
          q: bp.prompt,
          choices: bp.options.slice(0, 4),
          answer: bp.correctIndex,
          damageType: bp.damageType || item.bossDamageType || "Crit",
          explain: item.hint + (item.source ? " (" + item.source.institution + ")" : "")
        });
      });
    }

    return pool;
  }

  function pickNextCombatQuestion(usedKeys) {
    var pool = gatherAllQuestionPool();
    var unseen = pool.filter(function (q) { return !usedKeys[q.key]; });
    var src = unseen.length ? unseen : pool;
    var chosen = src[Math.floor(Math.random() * src.length)];
    if (!chosen) {
      chosen = {
        key: "fallback-1",
        source: "VCS Core",
        zone: "thinking",
        q: "Which practice strengthens an evidence-based Social Studies claim?",
        choices: ["Corroborating multiple primary sources", "Ignoring counter-evidence", "Using only anonymous blogs", "Copying text without citation"],
        answer: 0,
        explain: "Corroborating multiple credible sources makes your historical argument rock-solid."
      };
    }
    usedKeys[chosen.key] = true;
    /* Shuffle choice order cleanly */
    var tagged = chosen.choices.map(function (txt, idx) { return { txt: txt, ok: idx === chosen.answer }; });
    var mixed = shuffle(tagged);
    var ans = 0;
    mixed.forEach(function (m, i) { if (m.ok) ans = i; });
    return {
      key: chosen.key,
      source: chosen.source,
      zone: chosen.zone,
      q: chosen.q,
      choices: mixed.map(function (m) { return m.txt; }),
      answer: ans,
      explain: chosen.explain
    };
  }

  /* ------------------------------------------------------------------------
     5. TOP-NAV "BOSS BATTLES" BUTTON & PET ARENA BOSS TAB BANNER
     ------------------------------------------------------------------------ */
  function updateNavBadge() {
    var badge = document.getElementById("ba-nav-badge");
    var btn = document.getElementById("ba-nav-btn");
    var active = isDailyBountyActive();
    if (badge) {
      if (active) {
        badge.textContent = "1";
        badge.hidden = false;
      } else {
        badge.hidden = true;
      }
    }
    if (btn) {
      btn.title = active
        ? "1 Daily Boss Bounty ready to claim (+50 bonus coins)"
        : "Boss Battles — 21 VCS Faculty & Staff Boss Tower";
    }
  }

  function injectNavButton() {
    if (document.getElementById("ba-nav-btn")) {
      updateNavBadge();
      return true;
    }
    var stripHost = document.getElementById("vcs-arena-launchers");
    var nav = stripHost || document.querySelector(".vcs-dest-tabs");
    if (!nav) return false;
    if (!stripHost) nav.classList.add("ba-has-nav");

    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "ba-nav-btn";
    btn.className = "vcs-dest-tab ba-nav-btn";
    btn.setAttribute("data-dest", "bosses");
    btn.setAttribute("aria-label", "Open VCS Faculty and Staff Boss Battles Tower");
    btn.innerHTML =
      ICONS.swords +
      '<span>Boss Battles</span>' +
      '<span class="ba-nav-btn-clip" aria-hidden="true"><span class="ba-nav-shimmer"></span></span>' +
      '<span class="ba-nav-badge" id="ba-nav-badge" hidden>1</span>';

    btn.addEventListener("click", function () { openBossTower(); });
    nav.appendChild(btn);
    updateNavBadge();
    return true;
  }

  function injectPetArenaBossBanner() {
    var panel = document.getElementById("panel-bosses");
    if (!panel || panel.hidden) return;
    var existing = panel.querySelector("#ba-inline-tower-banner");
    var shared = window.VCS_STATE && typeof window.VCS_STATE.getSharedBossState === "function"
      ? window.VCS_STATE.getSharedBossState()
      : { towerCount: getDefeatedCount(), towerTotal: 21, arenaCount: 0, arenaTotal: 6, combinedDefeated: getDefeatedCount(), combinedTotal: 27, dailyBountyActive: isDailyBountyActive(), badges: [] };

    var html =
      '<div>' +
        '<span class="ba-kicker">UNIFIED BOSS RECORD · ' + shared.combinedDefeated + ' / ' + shared.combinedTotal + ' TOTAL DEFEATED · ' + (shared.dailyBountyActive ? 'DAILY BOUNTY ACTIVE (+50c)' : '✓ DAILY BOUNTY CLAIMED') + '</span>' +
        '<h3>VCS Faculty Boss Tower (' + shared.towerCount + ' / ' + shared.towerTotal + ' Defeated)</h3>' +
        '<p style="margin:0;font-size:0.84rem;color:#cbd5e1;">Shared progress with Pet Arena Bosses (' + shared.arenaCount + '/' + shared.arenaTotal + ' defeated · ' + shared.badges.length + ' Relics &amp; Emblems). Battle 21 VCS faculty companions with Ultimate Pet Finishers!</p>' +
      '</div>' +
      '<button type="button" class="ba-battle-cta" id="ba-open-from-pets" style="width:auto;padding:0.65rem 1.25rem;">⚔️ Enter VCS Boss Tower &rarr;</button>';

    if (existing) {
      existing.innerHTML = html;
      var btnEx = existing.querySelector("#ba-open-from-pets");
      if (btnEx) btnEx.addEventListener("click", function () { openBossTower(); });
      return;
    }

    var banner = document.createElement("div");
    banner.id = "ba-inline-tower-banner";
    banner.className = "ba-inline-banner";
    banner.innerHTML = html;
    panel.insertBefore(banner, panel.firstChild);
    banner.querySelector("#ba-open-from-pets").addEventListener("click", function () { openBossTower(); });
  }

  /* ------------------------------------------------------------------------
     6. RENDER VCS TOWER ROSTER (ALL 21 BOSSES ACROSS 4 TIERS)
     ------------------------------------------------------------------------ */
  function getNextTierHint(defeatedCount) {
    if (!DATA) return "";
    for (var i = 0; i < DATA.TIERS.length; i++) {
      if (defeatedCount < DATA.TIERS[i].unlockAt) {
        return "Next Unlock: Tier " + DATA.TIERS[i].tier + " (" + (DATA.TIERS[i].unlockAt - defeatedCount) + " more)!";
      }
    }
    return defeatedCount >= 21 ? "★ ALL 21 VCS BOSSES CONQUERED!" : "All 4 Tiers Unlocked!";
  }

  function renderTopBarHtml() {
    var defeated = getDefeatedCount();
    var shared = window.VCS_STATE && typeof window.VCS_STATE.getSharedBossState === "function"
      ? window.VCS_STATE.getSharedBossState()
      : { towerCount: defeated, arenaCount: 0, combinedDefeated: defeated, combinedTotal: 27 };
    var pct = Math.round((defeated / 21) * 100);
    var hint = getNextTierHint(defeated);
    return '<header class="ba-glass ba-topbar" style="position:sticky;top:0;z-index:20;">' +
      '<div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;">' +
        '<button type="button" class="ba-hud-btn" id="ba-back-skills-btn" aria-label="Return to Skills Hub">&larr; Back to Skills</button>' +
        '<div>' +
          '<span class="ba-kicker">Vermont Commons School · RPG Gauntlet · ' + shared.combinedDefeated + '/' + shared.combinedTotal + ' Total Bosses</span>' +
          '<h1 class="ba-title">VCS Faculty &amp; Staff Boss Tower</h1>' +
        '</div>' +
      '</div>' +
      '<div class="ba-gauntlet-wrap">' +
        '<div class="ba-gauntlet-head">' +
          '<span>' + defeated + ' / 21 Tower' + (shared.arenaCount > 0 ? ' · ' + shared.arenaCount + '/6 Arena' : '') + '</span>' +
          '<span style="color:#fde047;">' + esc(hint) + '</span>' +
        '</div>' +
        '<div class="ba-bar-track">' +
          '<div class="ba-bar-fill" style="transform:scaleX(' + (pct / 100).toFixed(3) + ')"></div>' +
          (defeated < 21 ? '<div class="ba-zeig-gap"></div>' : '') +
        '</div>' +
      '</div>' +
      '<div class="ba-top-actions">' +
        '<button type="button" class="ba-hud-btn" id="ba-switch-pet-bosses" title="Back to Skill-Clustered Pet Arena Bosses">&larr; Back to Pet Arena Bosses</button>' +
        '<button type="button" class="ba-hud-btn' + (bState.freeChallengeAll ? ' is-active' : '') + '" id="ba-freeplay-toggle" title="Toggle Free Challenge to battle any Tier immediately">' +
          (bState.freeChallengeAll ? "🔓 All Tiers Open" : "🔒 Tier Progression") +
        '</button>' +
        '<button type="button" class="ba-hud-btn ba-hud-btn--close" id="ba-close-btn" aria-label="Close Boss Battles">&times;</button>' +
      '</div>' +
    '</header>';
  }

  function renderTowerView() {
    if (!overlayEl || !DATA) return;
    activeBattle = null;
    isTurnAnimating = false;
    isLootSpinning = false;
    clearAllTimers();

    var defeatedCount = getDefeatedCount();
    var bountyBoss = getDailyBountyBoss();
    var bountyOpen = isDailyBountyActive();

    var bountyHtml = bountyBoss && bountyOpen
      ? '<div class="ba-glass ba-daily-strip">' +
          '<div>' +
            '<span class="ba-kicker">Daily Boss Bounty Active (+50 Bonus Coins!)</span>' +
            '<strong style="font-size:0.96rem;color:#ffffff;">Today\'s Featured Showdown: ' + esc(bountyBoss.name) + ' &amp; ' + esc(bountyBoss.beastName) + '</strong>' +
          '</div>' +
          '<button type="button" class="ba-battle-cta" id="ba-bounty-go" style="width:auto;padding:0.55rem 1.15rem;">⚔️ Challenge Bounty Boss</button>' +
        '</div>'
      : '';

    var botwInfo = (window.VCS_ROTATION && typeof window.VCS_ROTATION.getBossOfTheWeek === "function")
      ? window.VCS_ROTATION.getBossOfTheWeek()
      : null;
    var botwId = botwInfo && botwInfo.boss ? botwInfo.boss.id : "";

    var tiersHtml = DATA.TIERS.map(function (t) {
      var tierBosses = DATA.BOSSES.filter(function (b) { return b.tier === t.tier; });
      var unlocked = bState.freeChallengeAll || defeatedCount >= t.unlockAt;
      var tierDefeated = tierBosses.filter(function (b) { return Boolean(bState.defeated[b.id]); }).length;
      var remBosses = Math.max(1, t.unlockAt - defeatedCount);
      var emberCls = t.tier >= 3 ? " ba-tier-block--embers" : "";

      return '<section class="ba-glass ba-tier-block' + emberCls + '" data-tier="' + t.tier + '">' +
        '<div class="ba-tier-head">' +
          '<div>' +
            '<span class="ba-kicker" style="color:' + t.accent + ';">' + esc(t.subtitle) + '</span>' +
            '<h2 style="font-family:Fraunces,Georgia,serif;font-size:1.22rem;">' + esc(t.name) + '</h2>' +
          '</div>' +
          '<span class="ba-elem-pill" style="--ba-boss-accent:' + t.accent + ';">' +
            (unlocked ? (tierDefeated + ' / ' + tierBosses.length + ' Defeated') : ('Unlocks at ' + t.unlockAt + ' Wins (or toggle All Tiers Open)')) +
          '</span>' +
        '</div>' +
        '<div class="ba-boss-grid">' +
          tierBosses.map(function (b) {
            var rec = bState.defeated[b.id];
            var stars = rec ? rec.stars : 0;
            var starStr = (stars >= 1 ? "★" : "☆") + (stars >= 2 ? "★" : "☆") + (stars >= 3 ? "★" : "☆");
            var isBotw = b.id === botwId;
            var cardCls = "ba-boss-card" + (rec ? " is-defeated" : "") + (b.prismatic ? " is-prismatic" : "") + (isBotw ? " v2-botw-card" : "");
            return '<article class="' + cardCls + '" style="--ba-boss-accent:' + b.pal.primary + ';">' +
              (isBotw ? '<span class="v2-botw-badge">★ Boss of the Week · +' + (botwInfo.bonusXpPct || 50) + '% Bonus</span>' : '') +
              '<div class="ba-boss-card-top">' +
                '<span class="ba-elem-pill">#' + b.num + ' · ' + esc(b.element) + '</span>' +
                '<span class="ba-stars" aria-label="' + stars + ' of 3 mastery stars">' + starStr + '</span>' +
              '</div>' +
              '<div class="ba-card-preview">' + renderCombatantStageHtml(b, { size: 126, compact: true }) + '</div>' +
              '<div class="ba-boss-name">' + esc(b.name) + '</div>' +
              '<div class="ba-boss-title">' + esc(b.title) + '</div>' +
              '<div class="ba-boss-beast">Beast: <strong>' + esc(b.beastName) + '</strong></div>' +
              '<div class="ba-boss-stats-row"><span>HP ' + b.maxHp + '</span><span>+' + b.coins + 'c · +' + b.xp + ' XP</span></div>' +
              (unlocked
                ? '<button type="button" class="ba-battle-cta" data-ba-fight="' + b.id + '">' + (rec ? "⚔️ Rematch Boss" : "⚔️ Challenge Boss") + '</button>' +
                ''
                : '<button type="button" class="ba-battle-cta ba-battle-cta--locked" data-ba-locked="' + t.unlockAt + '">🔒 Defeat ' + remBosses + ' More ' + (remBosses === 1 ? 'Boss' : 'Bosses') + '</button>') +
            '</article>';
          }).join("") +
        '</div>' +
      '</section>';
    }).join("");

    var raidHostHtml = (window.VCS_ENGAGEMENT && typeof window.VCS_ENGAGEMENT.renderRaidBarHtml === "function")
      ? '<div data-v2-raid-host="full">' + window.VCS_ENGAGEMENT.renderRaidBarHtml(false) + '</div>'
      : '';

    var shell = document.getElementById("ba-shell");
    if (!shell) return;
    shell.innerHTML = renderTopBarHtml() + raidHostHtml + bountyHtml + tiersHtml;

    bindCommonTopbarEvents();

    var bountyBtn = document.getElementById("ba-bounty-go");
    if (bountyBtn && bountyBoss) {
      bountyBtn.addEventListener("click", function () { startBattle(bountyBoss.id, false); });
    }

    shell.querySelectorAll("[data-ba-fight]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        startBattle(btn.getAttribute("data-ba-fight"), false);
      });
    });

    /* Subtle 3D perspective hover tilt on Boss Selection cards */
    if (!isQuietMotion()) {
      shell.querySelectorAll(".ba-boss-card").forEach(function (card) {
        card.addEventListener("mousemove", function (ev) {
          var r = card.getBoundingClientRect();
          var rx = ((ev.clientY - r.top) / r.height - 0.5) * -11;
          var ry = ((ev.clientX - r.left) / r.width - 0.5) * 11;
          card.style.transform = "rotateX(" + rx.toFixed(1) + "deg) rotateY(" + ry.toFixed(1) + "deg) translateY(-3px)";
        });
        card.addEventListener("mouseleave", function () { card.style.transform = ""; });
      });
    }
  }

  function bindCommonTopbarEvents() {
    var backBtn = document.getElementById("ba-back-skills-btn");
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        var onPets = (window.location.pathname || "").toLowerCase().indexOf("pets.html") !== -1;
        closeBossTower();
        if (onPets) window.location.href = "index.html";
      });
    }
    var switchPetBtn = document.getElementById("ba-switch-pet-bosses");
    if (switchPetBtn) {
      switchPetBtn.addEventListener("click", function () {
        closeBossTower();
        if (window.VCS_PETS_ROUTER && typeof window.VCS_PETS_ROUTER.navigate === "function") {
          window.VCS_PETS_ROUTER.navigate("bosses", { history: "push" });
        } else {
          window.location.href = "pets.html?tab=bosses";
        }
      });
    }
    var closeBtn = document.getElementById("ba-close-btn");
    if (closeBtn) closeBtn.addEventListener("click", closeBossTower);
    var freeBtn = document.getElementById("ba-freeplay-toggle");
    if (freeBtn) {
      freeBtn.addEventListener("click", function () {
        bState.freeChallengeAll = !bState.freeChallengeAll;
        saveBossState(false);
        if (activeBattle) renderBattleView();
        else renderTowerView();
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. AAA TURN-BASED BATTLE STAGE, COMBAT LOGIC & MYTHIC FINISHER
     ------------------------------------------------------------------------ */
  function startBattle(bossId, withFuryBoost) {
    if (!DATA || !DATA.byId[bossId]) return;
    var boss = DATA.byId[bossId];
    var player = getPlayerPetCombatant();

    bState.totalBattles += 1;
    saveBossState(false);

    var usedKeys = {};
    activeBattle = {
      boss: boss,
      player: player,
      bossHp: boss.maxHp,
      bossMaxHp: boss.maxHp,
      playerHp: 100,
      playerMaxHp: 100,
      ultCharge: 0, /* 0..3 hits -> 100% Mythic Finisher! */
      combo: 0,
      turns: 0,
      furyBoost: Boolean(withFuryBoost),
      quip: boss.quips.intro,
      usedKeys: usedKeys,
      q: pickNextCombatQuestion(usedKeys),
      done: false
    };

    isTurnAnimating = false;
    isLootSpinning = false;
    renderBattleView();
  }

  function renderBattleView() {
    var shell = document.getElementById("ba-shell");
    if (!shell || !activeBattle) return;

    var b = activeBattle.boss;
    var p = activeBattle.player;
    var q = activeBattle.q;
    var bossPct = Math.max(0, activeBattle.bossHp / activeBattle.bossMaxHp);
    var playerPct = Math.max(0, activeBattle.playerHp / activeBattle.playerMaxHp);
    var ultPct = Math.min(1, activeBattle.ultCharge / 3);
    var ultReady = activeBattle.ultCharge >= 3;

    shell.innerHTML =
      renderTopBarHtml() +
      '<div class="ba-arena-wrap" id="ba-arena-wrap" style="--ba-boss-accent:' + b.pal.primary + ';">' +
        /* COMBAT STAGE */
        '<section class="ba-glass ba-combat-stage" aria-label="Boss Battle Arena">' +
          '<div class="ba-spotlight ba-spotlight--left" aria-hidden="true"></div>' +
          '<div class="ba-spotlight ba-spotlight--right" aria-hidden="true"></div>' +

          /* LEFT: PLAYER'S MYTHICAL COMPANION */
          '<div class="ba-fighter">' +
            '<div class="ba-fighter-hud">' +
              '<div class="ba-fighter-head">' +
                '<span class="ba-fighter-name">' + esc(p.name) + (activeBattle.furyBoost ? ' <span style="color:#fb923c;">(+10% Fury!)</span>' : '') + '</span>' +
                '<span class="ba-fighter-hp-num" id="ba-player-hp-txt">' + activeBattle.playerHp + ' / ' + activeBattle.playerMaxHp + ' HP</span>' +
              '</div>' +
              '<div class="ba-hp-track"><div class="ba-hp-fill ba-hp-fill--player" id="ba-player-hp-fill" style="transform:scaleX(' + playerPct.toFixed(3) + ')"></div></div>' +
            '</div>' +
            '<div class="ba-fighter-sprite" id="ba-player-sprite">' +
              renderCombatantStageHtml(p, { size: 176, customSvg: p.customSvg, isPlayer: true }) +
            '</div>' +
          '</div>' +

          /* CENTER: VS BADGE & DYNAMIC BOSS QUIP BUBBLE */
          '<div class="ba-vs-col">' +
            '<div class="ba-vs-badge">VS</div>' +
            '<div class="ba-quip-bubble" id="ba-quip-bubble">"' + esc(activeBattle.quip) + '"</div>' +
            '<span class="ba-elem-pill">' + esc(b.element) + '</span>' +
          '</div>' +

          /* RIGHT: VCS FACULTY BOSS & MYTHICAL BEAST */
          '<div class="ba-fighter">' +
            '<div class="ba-fighter-hud">' +
              '<div class="ba-fighter-head">' +
                '<span class="ba-fighter-name">' + esc(b.name) + '</span>' +
                '<span class="ba-fighter-hp-num" id="ba-boss-hp-txt">' + activeBattle.bossHp + ' / ' + activeBattle.bossMaxHp + ' HP</span>' +
              '</div>' +
              '<div class="ba-hp-track"><div class="ba-hp-fill ba-hp-fill--boss" id="ba-boss-hp-fill" style="transform:scaleX(' + bossPct.toFixed(3) + ')"></div></div>' +
              '<div style="font-size:0.7rem;color:#fdba74;margin-top:0.22rem;font-weight:700;">' + esc(b.title) + ' · ' + esc(b.beastName) + '</div>' +
            '</div>' +
            '<div class="ba-fighter-sprite" id="ba-boss-sprite">' +
              renderCombatantStageHtml(b, { size: 184 }) +
            '</div>' +
          '</div>' +
        '</section>' +

        /* LIQUID-PLASMA ULTIMATE PET FINISHER BAR */
        '<div class="ba-glass ba-ult-strip">' +
          '<div class="ba-ult-meter-wrap">' +
            '<div class="ba-gauntlet-head">' +
              '<span>Ultimate Pet Finisher Charge (' + activeBattle.ultCharge + ' / 3 Hits)</span>' +
              '<span style="color:#38bdf8;">' + Math.round(ultPct * 100) + '%</span>' +
            '</div>' +
            '<div class="ba-bar-track"><div class="ba-ult-fill" id="ba-ult-fill" style="transform:scaleX(' + ultPct.toFixed(3) + ')"></div></div>' +
          '</div>' +
          '<button type="button" class="ba-ult-btn' + (ultReady ? ' is-ready' : '') + '" id="ba-ult-btn"' + (ultReady ? '' : ' disabled') + '>' +
            (ultReady ? '🔥 UNLEASH MYTHIC FINISHER!' : '⚡ Charge 3 Hits for Finisher') +
          '</button>' +
        '</div>' +

        /* KNOWLEDGE-POWERED ATTACK DECK */
        '<section class="ba-glass ba-q-panel" aria-label="Knowledge Attack Panel">' +
          '<div class="ba-q-meta">' +
            '<span>Attack Source: ' + esc(q.source) + '</span>' +
            '<span>Combo: ' + activeBattle.combo + 'x · Keys 1–4</span>' +
          '</div>' +
          '<h2 class="ba-q-prompt">' + esc(q.q) + '</h2>' +
          '<div class="ba-choices" id="ba-choices">' +
            q.choices.map(function (c, i) {
              return '<button type="button" class="ba-choice-btn" data-ba-choice="' + i + '">' +
                '<span class="ba-keycap">' + (i + 1) + '</span><span>' + esc(c) + '</span>' +
              '</button>';
            }).join("") +
          '</div>' +
          '<div class="ba-feedback" id="ba-feedback" aria-live="polite">' +
            '<span>Answer accurately to fire an elemental blast! 20% chance for a 2.5x OVERDRIVE CRIT!</span>' +
          '</div>' +
          '<button type="button" class="ba-muted-link" id="ba-retreat-btn" style="align-self:center;">Retreat to VCS Tower</button>' +
        '</section>' +
      '</div>';

    bindCommonTopbarEvents();

    shell.querySelectorAll("[data-ba-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        executeTurnAnswer(Number(btn.getAttribute("data-ba-choice")), btn);
      });
    });

    var ultBtn = document.getElementById("ba-ult-btn");
    if (ultBtn) {
      ultBtn.addEventListener("click", executeUltimateFinisher);
    }

    var retBtn = document.getElementById("ba-retreat-btn");
    if (retBtn) {
      retBtn.addEventListener("click", function () {
        if (!isTurnAnimating) renderTowerView();
      });
    }
  }

  function triggerEyeSurge(el) {
    if (!el) return;
    el.classList.remove("is-eye-surge");
    void el.offsetWidth;
    el.classList.add("is-eye-surge");
    addTimer(function () { if (el) el.classList.remove("is-eye-surge"); }, 820);
  }

  function syncCombatBars() {
    if (!activeBattle) return;
    var bPct = Math.max(0, activeBattle.bossHp / activeBattle.bossMaxHp);
    var pPct = Math.max(0, activeBattle.playerHp / activeBattle.playerMaxHp);
    var uPct = Math.min(1, activeBattle.ultCharge / 3);

    var bFill = document.getElementById("ba-boss-hp-fill");
    var bTxt = document.getElementById("ba-boss-hp-txt");
    if (bFill) bFill.style.transform = "scaleX(" + bPct.toFixed(3) + ")";
    if (bTxt) bTxt.textContent = Math.max(0, activeBattle.bossHp) + " / " + activeBattle.bossMaxHp + " HP";

    var pFill = document.getElementById("ba-player-hp-fill");
    var pTxt = document.getElementById("ba-player-hp-txt");
    if (pFill) pFill.style.transform = "scaleX(" + pPct.toFixed(3) + ")";
    if (pTxt) pTxt.textContent = Math.max(0, activeBattle.playerHp) + " / " + activeBattle.playerMaxHp + " HP";

    var uFill = document.getElementById("ba-ult-fill");
    if (uFill) uFill.style.transform = "scaleX(" + uPct.toFixed(3) + ")";
  }

  function triggerHitStop(arenaEl, targetSprite, strongShake) {
    if (isQuietMotion() || !arenaEl) return;
    arenaEl.classList.add("is-hitstop");
    if (targetSprite) targetSprite.classList.add("is-hitstop-flash");
    addTimer(function () {
      if (arenaEl) {
        arenaEl.classList.remove("is-hitstop", "is-arena-shake", "is-micro-shake");
        void arenaEl.offsetWidth;
        arenaEl.classList.add(strongShake ? "is-arena-shake" : "is-micro-shake");
      }
      if (targetSprite) {
        targetSprite.classList.remove("is-hitstop-flash");
        targetSprite.classList.add("is-hit-recoil");
      }
    }, 36);
  }

  function executeUltimateFinisher() {
    if (!activeBattle || activeBattle.done || isTurnAnimating || activeBattle.ultCharge < 3) return;
    isTurnAnimating = true;
    activeBattle.ultCharge = 0;

    var ultBtn = document.getElementById("ba-ult-btn");
    if (ultBtn) { ultBtn.disabled = true; ultBtn.classList.remove("is-ready"); }
    document.querySelectorAll("#ba-choices .ba-choice-btn").forEach(function (b) { b.disabled = true; });

    var arena = document.getElementById("ba-arena-wrap");
    var pSprite = document.getElementById("ba-player-sprite");
    var bSprite = document.getElementById("ba-boss-sprite");
    var quipEl = document.getElementById("ba-quip-bubble");
    var fb = document.getElementById("ba-feedback");

    var dmg = Math.round(activeBattle.bossMaxHp * 0.46 * (activeBattle.furyBoost ? 1.1 : 1));
    activeBattle.bossHp = Math.max(0, activeBattle.bossHp - dmg);
    activeBattle.quip = activeBattle.boss.quips.playerCrit;

    triggerEyeSurge(pSprite);
    if (pSprite) pSprite.classList.add("is-lunge-right");
    if (arena) arena.classList.add("is-crit-zoom");
    fireElementalBeam(pSprite, bSprite, "#fde047", "#ec4899", true, true);
    playChime("celebrate");

    addTimer(function () {
      triggerHitStop(arena, bSprite, true);
      showDamagePop(bSprite, "🔥 MYTHIC FINISHER! -" + dmg + " DMG!", "crit");
      if (quipEl) quipEl.textContent = '"' + activeBattle.quip + '"';
      if (fb) {
        fb.className = "ba-feedback is-right";
        fb.innerHTML = '<span><strong>🔥 MYTHIC PET FINISHER UNLEASHED!</strong> Dealt a devastating <strong>-' + dmg + ' DMG</strong>!</span>';
      }
      syncCombatBars();
    }, 220);

    addTimer(function () {
      isTurnAnimating = false;
      if (!activeBattle) return;
      if (activeBattle.bossHp <= 0) {
        finishBattleVictory();
      } else {
        activeBattle.q = pickNextCombatQuestion(activeBattle.usedKeys);
        renderBattleView();
      }
    }, 1180);
  }

  function executeTurnAnswer(choiceIdx, btnEl) {
    if (!activeBattle || activeBattle.done || isTurnAnimating) return;
    isTurnAnimating = true;
    activeBattle.turns += 1;

    var q = activeBattle.q;
    var isRight = choiceIdx === q.answer;
    var btns = document.querySelectorAll("#ba-choices .ba-choice-btn");
    btns.forEach(function (b, idx) {
      b.disabled = true;
      if (idx === q.answer) b.classList.add("is-correct");
      else if (idx === choiceIdx && !isRight) b.classList.add("is-wrong");
    });

    /* Record directly into Prompt 33 Stats & Teacher Analytics telemetry */
    try {
      window.dispatchEvent(new CustomEvent("vcs:telemetry", {
        detail: {
          zone: q.zone || "thinking",
          correct: isRight,
          firstTry: true,
          itemId: "boss-" + activeBattle.boss.id,
          itemLabel: "Boss: " + activeBattle.boss.name
        }
      }));
    } catch (e) { /* ignore */ }

    var arena = document.getElementById("ba-arena-wrap");
    var pSprite = document.getElementById("ba-player-sprite");
    var bSprite = document.getElementById("ba-boss-sprite");
    var quipEl = document.getElementById("ba-quip-bubble");
    var fb = document.getElementById("ba-feedback");

    if (isRight) {
      activeBattle.combo += 1;
      activeBattle.ultCharge = Math.min(3, activeBattle.ultCharge + 1);

      /* Variable-Ratio ~20% OVERDRIVE CRIT (2.5x Damage!) */
      var isCrit = Math.random() < 0.2;
      var baseDmg = Math.round(activeBattle.bossMaxHp / 4.2);
      var mult = (isCrit ? 2.5 : 1.0) * (activeBattle.furyBoost ? 1.1 : 1.0);
      var dmg = Math.round(baseDmg * mult);
      activeBattle.bossHp = Math.max(0, activeBattle.bossHp - dmg);
      var isLethal = activeBattle.bossHp <= 0;

      if (isCrit) {
        activeBattle.quip = activeBattle.boss.quips.playerCrit;
        if (arena) arena.classList.add("is-crit-zoom");
      }

      triggerEyeSurge(pSprite);
      if (pSprite) pSprite.classList.add("is-lunge-right");
      fireElementalBeam(pSprite, bSprite, activeBattle.player.pal.beam, activeBattle.player.pal.secondary, isCrit, false);
      playChime(isCrit ? "celebrate" : Math.min(6, activeBattle.combo));

      addTimer(function () {
        triggerHitStop(arena, bSprite, isCrit || isLethal);
        showDamagePop(bSprite, (isCrit ? "⚡ CRIT! 2.5x " : "") + "-" + dmg + " DMG!", isCrit ? "crit" : "");
        if (quipEl) quipEl.textContent = '"' + activeBattle.quip + '"';
        if (fb) {
          fb.className = "ba-feedback is-right";
          fb.innerHTML = '<span><strong>' + (isCrit ? '⚡ OVERDRIVE CRIT (2.5x DMG)! ' : 'Direct Hit! ') + '</strong>' + esc(q.explain) + '</span>';
        }
        syncCombatBars();
      }, 195);

      addTimer(function () {
        isTurnAnimating = false;
        if (!activeBattle) return;
        if (activeBattle.bossHp <= 0) {
          finishBattleVictory();
        } else {
          activeBattle.q = pickNextCombatQuestion(activeBattle.usedKeys);
          renderBattleView();
        }
      }, isCrit ? 1280 : 1020);
    } else {
      activeBattle.combo = 0;
      activeBattle.quip = activeBattle.boss.quips.bossAttack;
      var bossDmg = activeBattle.boss.atk;
      activeBattle.playerHp = Math.max(0, activeBattle.playerHp - bossDmg);

      triggerEyeSurge(bSprite);
      if (bSprite) bSprite.classList.add("is-lunge-left");
      fireElementalBeam(bSprite, pSprite, activeBattle.boss.pal.beam, activeBattle.boss.pal.secondary, false, false);
      playChime("miss");

      addTimer(function () {
        triggerHitStop(arena, pSprite, true);
        showDamagePop(pSprite, "-" + bossDmg + " HP!", "boss");
        if (quipEl) quipEl.textContent = '"' + activeBattle.quip + '"';
        if (fb) {
          fb.className = "ba-feedback is-wrong";
          fb.innerHTML = '<span><strong>Counter-Attack! </strong>Correct answer: <em>' + esc(q.choices[q.answer]) + '</em> — ' + esc(q.explain) + '</span>';
        }
        syncCombatBars();
      }, 205);

      addTimer(function () {
        isTurnAnimating = false;
        if (!activeBattle) return;
        if (activeBattle.playerHp <= 0) {
          finishBattleDefeat();
        } else {
          activeBattle.q = pickNextCombatQuestion(activeBattle.usedKeys);
          renderBattleView();
        }
      }, 1520);
    }
  }

  /* ------------------------------------------------------------------------
     8. VICTORY (NEAR-MISS BOSS LOOT VAULT) & DEFEAT (<25% HP FURY REMATCH)
     ------------------------------------------------------------------------ */
  function finishBattleVictory() {
    if (!activeBattle || activeBattle.done) return;
    activeBattle.done = true;

    var boss = activeBattle.boss;
    var stars = activeBattle.playerHp >= 75 ? 3 : (activeBattle.playerHp >= 40 ? 2 : 1);
    var prev = bState.defeated[boss.id];
    var bestStars = prev ? Math.max(prev.stars || 1, stars) : stars;
    bState.defeated[boss.id] = {
      stars: bestStars,
      bestTurns: prev ? Math.min(prev.bestTurns || 99, activeBattle.turns) : activeBattle.turns,
      defeatedAt: getLocalDateKey(),
      emblem: Boolean(prev && prev.emblem)
    };
    bState.totalWins += 1;

    var bountyBonus = 0;
    if (isDailyBountyActive()) {
      bState.dailyBountyDate = getLocalDateKey();
      bountyBonus = 50;
    }
    saveBossState(true);
    if (window.VCS_STATE && typeof window.VCS_STATE.recordSharedBossWin === "function") {
      window.VCS_STATE.recordSharedBossWin("tower", boss.id, {
        claimDailyBounty: bountyBonus > 0
      });
    }

    var totalCoins = boss.coins + bountyBonus;
    awardBossRewards(boss.xp, totalCoins, {
      emitPass: true,
      flyCoins: true,
      bonusDrop: 2,
      bossId: "boss-" + boss.id,
      anchorEl: document.getElementById("ba-nav-btn")
    });
    playChime("celebrate");
    spawnFxBurst(window.innerWidth * 0.5, window.innerHeight * 0.35, 55, ["#fde047", "#34d399", "#38bdf8", "#ec4899"]);

    var nextBoss = DATA.BOSSES.find(function (x) { return x.num === boss.num + 1; }) || DATA.BOSSES[0];

    /* Build 34-tile Near-Miss Boss Loot Vault Strip (Holographic Boss Emblem at slot 26!) */
    var LOOT = [
      { kind: "coins", title: "+35 Bonus Coins", sub: "Boss Vault", coins: 35, xp: 0 },
      { kind: "xp",    title: "+45 XP Surge",    sub: "Pet & Explorer", coins: 0, xp: 45 },
      { kind: "charm", title: "Rare Pet Charm",  sub: "+45c · +1 Drop", coins: 45, xp: 20, drop: 1 },
      { kind: "coins", title: "+50 Bonus Coins", sub: "Golden Stash", coins: 50, xp: 0 },
      { kind: "xp",    title: "+60 XP Surge",    sub: "Arcane Tome", coins: 15, xp: 60 },
      { kind: "holo",  title: "HOLOGRAPHIC EMBLEM", sub: "+110c · Boss Trophy!", coins: 110, xp: 80, drop: 2, emblem: true }
    ];
    var strip = [];
    for (var i = 0; i < 34; i++) strip.push(i === 26 ? LOOT[5] : LOOT[i % 5]);

    var shell = document.getElementById("ba-shell");
    if (!shell) return;
    var starIcons = (stars >= 1 ? "★" : "☆") + (stars >= 2 ? "★" : "☆") + (stars >= 3 ? "★" : "☆");

    shell.innerHTML =
      renderTopBarHtml() +
      '<section class="ba-glass ba-end-card">' +
        '<span class="ba-kicker">VCS Boss Defeated! · ' + starIcons + '</span>' +
        '<h2 style="font-family:Fraunces,Georgia,serif;font-size:1.75rem;">Victory Over ' + esc(boss.name) + '!</h2>' +
        '<div class="ba-quip-bubble" style="max-width:560px;">"' + esc(boss.quips.defeat) + '"</div>' +
        '<div style="font-family:JetBrains Mono,monospace;font-size:0.95rem;font-weight:800;color:#fde047;">+' + totalCoins + ' Star Coins' + (bountyBonus ? ' (includes +50 Daily Bounty!)' : '') + ' · +' + boss.xp + ' XP · +2 Water Drops</div>' +

        /* NEAR-MISS BOSS LOOT VAULT SPINNER */
        '<div style="width:100%;max-width:680px;margin-top:0.25rem;">' +
          '<span class="ba-kicker">Boss Loot Vault · 1 Free Victory Spin</span>' +
          '<div class="ba-spinner-window" id="ba-loot-window">' +
            '<div class="ba-spinner-pointer" aria-hidden="true"></div>' +
            '<div class="ba-spinner-track" id="ba-loot-track">' +
              strip.map(function (t) {
                return '<div class="ba-loot-tile' + (t.kind === "holo" ? ' ba-loot-tile--holo' : '') + '">' +
                  '<strong>' + esc(t.title) + '</strong><span>' + esc(t.sub) + '</span>' +
                '</div>';
              }).join("") +
            '</div>' +
          '</div>' +
          '<div id="ba-loot-result" style="font-size:0.86rem;font-weight:800;color:#fef08a;min-height:24px;margin:0.45rem 0;">Spin the Boss Loot Vault for bonus Coins, XP, or the Holographic Boss Emblem!</div>' +
          '<button type="button" class="ba-battle-cta" id="ba-loot-spin-btn" style="max-width:340px;">🎁 SPIN BOSS LOOT VAULT</button>' +
        '</div>' +

        /* ZERO-FRICTION LOOP CTAS */
        '<div class="ba-end-actions" style="margin-top:0.5rem;">' +
          '<button type="button" class="ba-battle-cta" id="ba-next-boss-btn" style="flex:1 1 220px;">⚔️ Challenge Next Boss: ' + esc(nextBoss.name) + '</button>' +
          '<button type="button" class="ba-hud-btn" id="ba-victory-trophy-btn" style="flex:0 1 auto;">🏆 View Trophy Room</button>' +
          '<a class="ba-hud-btn" href="pets.html?tab=bosses" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center;flex:0 1 auto;">🐾 Pet Arena Bosses</a>' +
        '</div>' +
        '<button type="button" class="ba-muted-link" id="ba-back-tower">Return to VCS Tower</button>' +
      '</section>';

    bindCommonTopbarEvents();

    var lootUsed = false;
    var spinBtn = document.getElementById("ba-loot-spin-btn");
    if (spinBtn) {
      spinBtn.addEventListener("click", function () {
        if (isLootSpinning || lootUsed) return;
        isLootSpinning = true;
        lootUsed = true;
        spinBtn.disabled = true;
        spinBtn.textContent = "Spinning Loot Vault...";

        var track = document.getElementById("ba-loot-track");
        var winEl = document.getElementById("ba-loot-window");
        if (!track || !winEl) { isLootSpinning = false; return; }

        track.querySelectorAll(".ba-loot-tile.is-winner").forEach(function (t) { t.classList.remove("is-winner"); });
        track.style.transition = "none";
        track.style.transform = "translate3d(0, 0, 0)";
        void track.getBoundingClientRect();

        var tiles = track.querySelectorAll(".ba-loot-tile");
        var winCenter = winEl.clientWidth / 2;
        var isJackpot = Math.random() < 0.16;
        var targetIdx = isJackpot ? 26 : 27;
        var landed = strip[targetIdx];
        var targetTileEl = tiles[targetIdx];
        var stopX = targetTileEl
          ? (targetTileEl.offsetLeft + targetTileEl.offsetWidth / 2 - winCenter)
          : (8 + targetIdx * 132 + 62 - winCenter);

        var reduced = isQuietMotion();
        var dur = reduced ? 200 : 3200;
        var settled = false;
        var tickIds = [];

        function clearTicks() {
          tickIds.forEach(function (id) { clearTimeout(id); });
          tickIds = [];
        }

        function settleLootSpin() {
          if (settled) return;
          settled = true;
          clearTicks();
          track.removeEventListener("transitionend", onLootEnd);
          try {
            if (targetTileEl) targetTileEl.classList.add("is-winner");
            if (landed.emblem) {
              bState.trophies[boss.id] = { bossName: boss.name, unlockedAt: getLocalDateKey() };
              if (bState.defeated[boss.id]) bState.defeated[boss.id].emblem = true;
              saveBossState(true);
            }
            awardBossRewards(landed.xp || 0, landed.coins || 0, { bonusDrop: landed.drop || 0, flyCoins: isJackpot, anchorEl: winEl });
            playChime("celebrate");
            spawnFxBurst(window.innerWidth * 0.5, window.innerHeight * 0.48, isJackpot ? 45 : 22);
            var resEl = document.getElementById("ba-loot-result");
            if (resEl) {
              resEl.textContent = isJackpot
                ? "★ GRAND BONUS! Unlocked " + boss.name + "'s HOLOGRAPHIC BOSS EMBLEM (" + landed.sub + ")!"
                : "Boss Reward Claimed: " + landed.title + " (" + landed.sub + ")!";
            }
            if (spinBtn && document.body.contains(spinBtn)) {
              spinBtn.textContent = "✓ Reward Claimed!";
            }
          } finally {
            isLootSpinning = false;
          }
        }

        function onLootEnd(ev) {
          if (ev && ev.target === track && ev.propertyName === "transform") settleLootSpin();
        }

        try {
          track.addEventListener("transitionend", onLootEnd);
          track.style.transition = "transform " + dur + "ms cubic-bezier(0.08, 0.88, 0.14, 1)";
          track.style.transform = "translate3d(-" + Math.round(stopX) + "px, 0, 0)";
          playChime(3);
          if (!reduced && window.VCS_JUICE && typeof window.VCS_JUICE.playChime === "function") {
            for (var tk = 1; tk <= 18; tk++) {
              (function (s) {
                var f = s / 18;
                tickIds.push(setTimeout(function () {
                  if (isLootSpinning) window.VCS_JUICE.playChime("tick", { pitch: 0.9 + f * 0.25 });
                }, Math.round(dur * (1 - Math.pow(1 - f, 2.3)))));
              })(tk);
            }
          }
          addTimer(settleLootSpin, dur + 100);
        } catch (err) {
          settleLootSpin();
        }
      });
    }

    var nextBtn = document.getElementById("ba-next-boss-btn");
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (!isLootSpinning) startBattle(nextBoss.id, false);
      });
    }
    var trophyBtn = document.getElementById("ba-victory-trophy-btn");
    if (trophyBtn) {
      trophyBtn.addEventListener("click", function () {
        if (isLootSpinning) return;
        closeBossTower();
        if (window.VCS_SHELL && typeof window.VCS_SHELL.openTrophyRoom === "function") {
          window.VCS_SHELL.openTrophyRoom("trophies");
        } else if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.open === "function") {
          window.VCS_STATS_AWARDS.open("trophies");
        }
      });
    }
    var backBtn = document.getElementById("ba-back-tower");
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        if (!isLootSpinning) renderTowerView();
      });
    }
  }

  function finishBattleDefeat() {
    if (!activeBattle || activeBattle.done) return;
    activeBattle.done = true;

    var boss = activeBattle.boss;
    var remPct = Math.max(1, Math.round((activeBattle.bossHp / activeBattle.bossMaxHp) * 100));
    var soClose = remPct <= 25;

    var shell = document.getElementById("ba-shell");
    if (!shell) return;
    shell.innerHTML =
      renderTopBarHtml() +
      '<section class="ba-glass ba-end-card">' +
        '<span class="ba-kicker">' + (soClose ? "SO CLOSE — FURY BOOST UNLOCKED!" : "Battle Ended") + '</span>' +
        '<h2 style="font-family:Fraunces,Georgia,serif;font-size:1.65rem;">' + esc(boss.name) + ' Held the Floor!</h2>' +
        (soClose
          ? '<div class="ba-fury-alert">SO CLOSE! ' + esc(boss.name) + ' had only ' + remPct + '% HP left! Rematch Now with +10% Fury Boost!</div>'
          : '<p style="color:#cbd5e1;max-width:520px;margin:0;">' + esc(boss.name) + ' had ' + remPct + '% HP remaining. Every miss reveals the right rule—jump straight back in stronger!</p>') +
        '<div class="ba-end-actions" style="max-width:460px;">' +
          '<button type="button" class="ba-battle-cta" id="ba-rematch-btn">' +
            (soClose ? '🔥 Rematch Now with +10% Fury Boost!' : '⚔️ Rematch ' + esc(boss.name)) +
          '</button>' +
        '</div>' +
        '<button type="button" class="ba-muted-link" id="ba-retreat-defeat">Retreat</button>' +
      '</section>';

    bindCommonTopbarEvents();
    var reBtn = document.getElementById("ba-rematch-btn");
    if (reBtn) reBtn.addEventListener("click", function () { startBattle(boss.id, soClose); });
    var retBtn = document.getElementById("ba-retreat-defeat");
    if (retBtn) retBtn.addEventListener("click", renderTowerView);
  }

  /* ------------------------------------------------------------------------
     9. MOUNT OVERLAY, KEYBOARD SHORTCUTS & LIFECYCLE
     ------------------------------------------------------------------------ */
  function buildOverlayDom() {
    if (overlayEl) return;
    overlayEl = document.createElement("div");
    overlayEl.id = "ba-overlay";
    overlayEl.className = "ba-overlay";
    overlayEl.hidden = true;
    overlayEl.setAttribute("role", "dialog");
    overlayEl.setAttribute("aria-modal", "true");
    overlayEl.setAttribute("aria-label", "VCS Faculty and Staff Boss Tower");

    overlayEl.innerHTML =
      '<canvas id="ba-bg-canvas" aria-hidden="true"></canvas>' +
      '<canvas id="ba-fx-canvas" aria-hidden="true"></canvas>' +
      '<div class="ba-shell" id="ba-shell"></div>';

    document.body.appendChild(overlayEl);
    bgCanvas = document.getElementById("ba-bg-canvas");
    bgCtx = bgCanvas ? bgCanvas.getContext("2d") : null;
    fxCanvas = document.getElementById("ba-fx-canvas");
    fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
    resizeCanvases();

    var rimRaf = null;
    overlayEl.addEventListener("mousemove", function (ev) {
      if (isQuietMotion() || rimRaf) return;
      rimRaf = requestAnimationFrame(function () {
        rimRaf = null;
        if (!overlayEl) return;
        overlayEl.querySelectorAll(".ba-glass").forEach(function (panel) {
          var r = panel.getBoundingClientRect();
          panel.style.setProperty("--ba-mx", Math.round(ev.clientX - r.left) + "px");
          panel.style.setProperty("--ba-my", Math.round(ev.clientY - r.top) + "px");
        });
      });
    });
  }

  function isBossUrlActive() {
    var hash = (window.location.hash || "").toLowerCase();
    var overlay = (new URLSearchParams(window.location.search || "").get("overlay") || "").toLowerCase();
    return hash === "#boss-tower" || hash === "#boss-battles" || overlay === "bosses" || overlay === "boss-tower" || overlay === "boss-battles";
  }

  function cleanBossUrl() {
    try {
      var u = new URL(window.location.href);
      var changed = false;
      var h = (u.hash || "").toLowerCase();
      if (h === "#boss-tower" || h === "#boss-battles") { u.hash = ""; changed = true; }
      var ov = (u.searchParams.get("overlay") || "").toLowerCase();
      if (ov === "bosses" || ov === "boss-tower" || ov === "boss-battles") { u.searchParams.delete("overlay"); changed = true; }
      if (changed) window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) { /* ignore */ }
  }

  function openBossTower(bossId, opts) {
    if (!DATA) return;
    var o = (opts && typeof opts === "object") ? opts : {};
    var targetBossId = (typeof bossId === "string") ? bossId : null;
    if (bossId && typeof bossId === "object") {
      o = bossId;
      targetBossId = o.bossId || null;
    }
    if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.close === "function") {
      window.VCS_GEO_ZONE.close({ fromHistory: true });
    }
    bState = loadBossState();
    buildOverlayDom();
    isOpen = true;
    overlayEl.hidden = false;
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock(true);
    } else if (document.body) {
      document.body.style.overflow = "hidden";
    }
    resizeCanvases();
    startAnimLoop();

    if (!o.fromHistory && !isBossUrlActive()) {
      try {
        var u = new URL(window.location.href);
        u.searchParams.delete("overlay");
        u.hash = "boss-tower";
        window.history.pushState({ vcsOverlay: "boss-tower" }, "", u.pathname + u.search + u.hash);
      } catch (e) { /* ignore */ }
    }

    if (targetBossId && DATA.byId[targetBossId]) startBattle(targetBossId, false);
    else renderTowerView();

    requestAnimationFrame(function () {
      if (overlayEl && isOpen) overlayEl.classList.add("is-open");
    });
  }

  function closeBossTower(opts) {
    var o = (opts && typeof opts === "object" && !("target" in opts)) ? opts : {};
    var wasOpen = isOpen;
    clearAllTimers();
    stopAnimLoop();
    fxParticles = [];
    activeBeams = [];
    activeBattle = null;
    isTurnAnimating = false;
    isLootSpinning = false;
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
      window.VCS_NOTIFY.onModalClosed("ba-overlay");
    }
    if ((wasOpen || isBossUrlActive()) && !o.fromHistory) {
      cleanBossUrl();
    }
  }

  function syncOverlayFromLocation() {
    if (isBossUrlActive()) {
      if (!isOpen) openBossTower(null, { fromHistory: true });
    } else if (isOpen) {
      closeBossTower({ fromHistory: true });
    }
  }

  function refreshFromSync() {
    bState = loadBossState();
    updateNavBadge();
    if (isOpen && !activeBattle) renderTowerView();
  }

  document.addEventListener("keydown", function (ev) {
    if (!isOpen) return;
    if (ev.key === "Escape" && !isLootSpinning) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      closeBossTower();
      return;
    }
    if (activeBattle && !activeBattle.done && !isTurnAnimating && ev.key >= "1" && ev.key <= "4") {
      var idx = Number(ev.key) - 1;
      var btn = document.querySelector('#ba-choices .ba-choice-btn[data-ba-choice="' + idx + '"]');
      if (btn && !btn.disabled) {
        ev.preventDefault();
        executeTurnAnswer(idx, btn);
      }
    }
  }, true);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopAnimLoop();
      document.body.classList.add("ba-paused");
    } else {
      document.body.classList.remove("ba-paused");
      if (isOpen) startAnimLoop();
    }
  });

  window.addEventListener("resize", function () {
    if (isOpen) resizeCanvases();
  });

  window.addEventListener("popstate", syncOverlayFromLocation);
  window.addEventListener("hashchange", syncOverlayFromLocation);

  window.addEventListener("vcs:state-changed", function (ev) {
    if (ev && ev.detail && ev.detail.source === "boss-arena") return;
    refreshFromSync();
  });

  function init() {
    bState = loadBossState();
    if (!injectNavButton()) {
      setTimeout(injectNavButton, 200);
      setTimeout(injectNavButton, 650);
    }

    /* Watch Pet Arena Bosses tab so we also inject the VCS Boss Tower entry banner cleanly */
    var panelBosses = document.getElementById("panel-bosses");
    if (panelBosses) {
      injectPetArenaBossBanner();
      var obs = new MutationObserver(function () { injectPetArenaBossBanner(); });
      obs.observe(panelBosses, { attributes: true, childList: true });
    }

    if (isBossUrlActive()) {
      setTimeout(function () { openBossTower(null, { fromHistory: true }); }, 200);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    open: openBossTower,
    close: closeBossTower,
    startBattle: startBattle,
    refresh: refreshFromSync,
    getState: function () { return loadBossState(); }
  };
})();
