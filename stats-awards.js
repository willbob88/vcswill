/* ==========================================================================
   VCS STATS, 3D TROPHY ROOM & TELEMETRY ENGINE (PROMPT 33)
   - Anti-idle 1s active time heartbeat (only ticks when !document.hidden AND
     user interacted within 60s; flushes every 15s + beforeunload).
   - Right vs. Wrong & First-Try vs. Multi-Try telemetry across Reading,
     Writing, Thinking, GEO Zone, and Study Decks via `vcs:telemetry`.
   - Frosted-glass obsidian Hall of Fame with rolling odometers, 5-axis inline
     SVG Radar Chart, Dynamic Grade Decay / Promotion Tension, Zeigarnik
     "Almost There" Pinboard, 3-Tier 3D Collectible Trophy Room (Ribbons,
     Medals & Crests, Bronze->Silver->Gold->Prismatic Grand Trophies), 5 Secret
     Trophies, Xbox/PS Holographic Achievement Banners & 2s Forging Cinematic.
   - Spam-click locked award claiming (`isAnimating`) & Teacher Analytics API.
   ========================================================================== */
window.VCS_STATS_AWARDS = (function () {
  "use strict";

  var STORAGE_KEY = "vcs_stats_awards_v1";
  var SESSION_FLAG_KEY = "vcs_sa_session_counted_v1";
  var IDLE_LIMIT_MS = 60000;
  var FLUSH_INTERVAL_SEC = 15;

  var store = null;
  var lastInteractionMs = Date.now();
  var pendingActiveSec = 0;
  var sessionActiveSec = 0;
  var heartbeatId = null;

  var overlayEl = null;
  var isOpen = false;
  var activeTab = "overview"; /* "overview" | "trophies" */
  var isAnimating = false;
  var toastQueue = [];
  var activeToastEl = null;
  var toastTimerId = null;
  var forgeRafId = null;
  var forgeBackdropEl = null;

  var ICONS = {
    trophy: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5H14V8.5C14 11 12.2 12.8 10 12.8C7.8 12.8 6 11 6 8.5V3.5Z"/><path d="M6 5H3.5C3.5 7.6 4.5 9 6 9.3"/><path d="M14 5H16.5C16.5 7.6 15.5 9 14 9.3"/><path d="M10 12.8V16"/><path d="M7 16.5H13"/></svg>'
  };

  /* ------------------------------------------------------------------------
     1. SAFE STORAGE, FORMATTING & SNAPSHOT HELPERS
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

  function formatActiveTime(totalSeconds) {
    var s = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    var hrs = Math.floor(s / 3600);
    var mins = Math.floor((s % 3600) / 60);
    if (hrs > 0) return hrs + "h " + mins + "m";
    if (mins > 0) return mins + "m";
    return s + "s";
  }

  function defaultStore() {
    return {
      version: 1,
      stats: {
        activeSeconds: 0,
        totalCorrect: 0,
        totalWrong: 0,
        accuracyPct: 0,
        firstTryPasses: 0,
        multiTryPasses: 0,
        bestStreak: 0,
        currentStreak: 0,
        sessionsCount: 0,
        fastestMatchSec: null,
        perfectGeoExpeditions: 0,
        highWaterAccuracy: 0,
        lastActive: Date.now(),
        byZone: {
          reading:  { correct: 0, wrong: 0 },
          writing:  { correct: 0, wrong: 0 },
          thinking: { correct: 0, wrong: 0 },
          geo:      { correct: 0, wrong: 0 },
          decks:    { correct: 0, wrong: 0 }
        },
        itemAttempts: {}
      },
      awards: {}
    };
  }

  function normalizeStore(raw) {
    var def = defaultStore();
    if (!raw || typeof raw !== "object") return def;
    var rs = raw.stats && typeof raw.stats === "object" ? raw.stats : {};
    var zones = ["reading", "writing", "thinking", "geo", "decks"];
    var byZone = {};
    zones.forEach(function (z) {
      var src = (rs.byZone && rs.byZone[z]) || {};
      byZone[z] = {
        correct: Math.max(0, Number(src.correct) || 0),
        wrong: Math.max(0, Number(src.wrong) || 0)
      };
    });
    var tc = Math.max(0, Number(rs.totalCorrect) || 0);
    var tw = Math.max(0, Number(rs.totalWrong) || 0);
    var acc = (tc + tw) > 0 ? Math.round((tc / (tc + tw)) * 1000) / 10 : 0;

    return {
      version: 1,
      stats: {
        activeSeconds: Math.max(0, Number(rs.activeSeconds) || 0),
        totalCorrect: tc,
        totalWrong: tw,
        accuracyPct: acc,
        firstTryPasses: Math.max(0, Number(rs.firstTryPasses) || 0),
        multiTryPasses: Math.max(0, Number(rs.multiTryPasses) || 0),
        bestStreak: Math.max(0, Number(rs.bestStreak) || 0),
        currentStreak: Math.max(0, Number(rs.currentStreak) || 0),
        sessionsCount: Math.max(0, Number(rs.sessionsCount) || 0),
        fastestMatchSec: rs.fastestMatchSec != null && Number(rs.fastestMatchSec) > 0 ? Number(rs.fastestMatchSec) : null,
        perfectGeoExpeditions: Math.max(0, Number(rs.perfectGeoExpeditions) || 0),
        highWaterAccuracy: Math.max(0, Number(rs.highWaterAccuracy) || 0),
        lastActive: Number(rs.lastActive) || Date.now(),
        byZone: byZone,
        itemAttempts: rs.itemAttempts && typeof rs.itemAttempts === "object" ? rs.itemAttempts : {}
      },
      awards: raw.awards && typeof raw.awards === "object" ? raw.awards : {}
    };
  }

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultStore();
      return normalizeStore(JSON.parse(raw));
    } catch (e) {
      return defaultStore();
    }
  }

  function persistStore(emitSync) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (e) { /* ignore */ }
    updateAllRedDots();
    if (emitSync) {
      try {
        window.dispatchEvent(new CustomEvent("vcs:state-changed", {
          detail: { source: "stats-awards", stats: store.stats, awards: store.awards }
        }));
      } catch (e) { /* ignore */ }
    }
  }

  function getExternalCounts() {
    var verifiedSkills = 0;
    var geoConquered = 0;
    var geoMasteredLang = false;
    try {
      if (window.VCS_STATE && typeof window.VCS_STATE.getState === "function") {
        var core = window.VCS_STATE.getState();
        verifiedSkills = Object.keys((core && core.verifiedSkills) || {}).length;
      }
    } catch (e) { /* ignore */ }
    try {
      var rawGeo = localStorage.getItem("vcs_geo_zone_v1");
      if (rawGeo) {
        var g = JSON.parse(rawGeo);
        geoConquered = Object.keys((g && g.conquered) || {}).length;
        geoMasteredLang = Boolean(g && g.masteredModes && g.masteredModes.languages);
      }
    } catch (e) { /* ignore */ }
    return {
      verifiedSkills: verifiedSkills,
      geoConquered: geoConquered,
      geoMasteredLang: geoMasteredLang
    };
  }

  function getEffectiveActiveSeconds() {
    return (store ? store.stats.activeSeconds : 0) + pendingActiveSec;
  }

  /* ------------------------------------------------------------------------
     2. ACCURACY GRADE RATING & DYNAMIC DECAY / PROMOTION TENSION
     ------------------------------------------------------------------------ */
  function computeAccuracyGrade(correct, wrong) {
    var total = correct + wrong;
    if (total === 0) {
      return {
        grade: "—",
        cls: "sa-grade--b",
        pct: 0,
        promoteText: "Answer your first question accurately to earn a Rank!",
        decayText: "Zero misses so far — careful reading unlocks S & S+!"
      };
    }
    var pct = Math.round((correct / total) * 1000) / 10;
    var tiers = [
      { name: "S+", min: 96, cls: "sa-grade--sp" },
      { name: "S",  min: 90, cls: "sa-grade--s"  },
      { name: "A",  min: 82, cls: "sa-grade--a"  },
      { name: "B",  min: 72, cls: "sa-grade--b"  },
      { name: "C",  min: 0,  cls: "sa-grade--c"  }
    ];
    var curIdx = tiers.length - 1;
    for (var i = 0; i < tiers.length; i++) {
      if (pct >= tiers[i].min) { curIdx = i; break; }
    }
    var cur = tiers[curIdx];
    var promoteText = "Peak S+ Precision — defend your 96%+ crown!";
    if (curIdx > 0) {
      var nextT = tiers[curIdx - 1];
      var targetRatio = nextT.min / 100;
      var needed = Math.max(1, Math.ceil((targetRatio * total - correct) / (1 - targetRatio)));
      promoteText = "Just " + needed + " right answer" + (needed === 1 ? "" : "s") + " to promote to " + nextT.name + " (" + nextT.min + "%)!";
    }

    var decayText = "Build accuracy above 72% to promote to B Rank!";
    if (cur.min > 0) {
      var floorRatio = cur.min / 100;
      var maxWrongBeforeDrop = Math.floor((correct / floorRatio) - total) + 1;
      var belowName = tiers[curIdx + 1] ? tiers[curIdx + 1].name : "C";
      var dropsIn = Math.max(1, maxWrongBeforeDrop);
      decayText = "⚠ " + dropsIn + " wrong answer" + (dropsIn === 1 ? "" : "s") + " from dropping to " + (cur.name === "A" ? "A- / B" : belowName);
    }

    return {
      grade: cur.name,
      cls: cur.cls,
      pct: pct,
      promoteText: promoteText,
      decayText: decayText
    };
  }

  /* ------------------------------------------------------------------------
     3. 21 COLLECTIBLE AWARDS CATALOG (RIBBONS, MEDALS, GRAND TROPHIES, SECRETS)
     ------------------------------------------------------------------------ */
  function getTotalSkillCount() {
    if (window.VCS_SKILLS_DATA && Array.isArray(window.VCS_SKILLS_DATA.skills) && window.VCS_SKILLS_DATA.skills.length) {
      return window.VCS_SKILLS_DATA.skills.length;
    }
    return 72;
  }

  function getAwardCatalog() {
    var totalSkills = getTotalSkillCount();
    return [
      /* TIER 1: RIBBONS (Easy Early Wins) */
      {
        id: "rib-first-blood", tier: "ribbon", name: "First Blood",
        hint: "Pass 1 Quick Check",
        desc: "Answer your very first Quick Check, GEO question, or Study Deck quiz correctly.",
        coins: 20, xp: 30, color1: "#ef4444", color2: "#f59e0b",
        progress: function (st) { return { cur: Math.min(1, st.totalCorrect), target: 1, unit: "right answer" }; }
      },
      {
        id: "rib-sharp-eye", tier: "ribbon", name: "Sharp Eye",
        hint: "Reach a 5-answer streak",
        desc: "Chain 5 correct answers in a row without guessing.",
        coins: 20, xp: 30, color1: "#38bdf8", color2: "#6366f1",
        progress: function (st) { return { cur: Math.min(5, st.bestStreak), target: 5, unit: "streak" }; }
      },
      {
        id: "rib-15m-scholar", tier: "ribbon", name: "15-Minute Scholar",
        hint: "Study 15 active minutes",
        desc: "Log 15 minutes of active, non-idle study time.",
        coins: 25, xp: 35, color1: "#10b981", color2: "#0ea5e9",
        progress: function (st) {
          var mins = Math.floor(getEffectiveActiveSeconds() / 60);
          return { cur: Math.min(15, mins), target: 15, unit: "mins" };
        }
      },
      {
        id: "rib-map-explorer", tier: "ribbon", name: "Map Explorer",
        hint: "Light up 5 GEO nations",
        desc: "Illuminate 5 or more nations on the GEO Zone World Map.",
        coins: 25, xp: 30, color1: "#0d9488", color2: "#eab308",
        progress: function (st, ext) { return { cur: Math.min(5, ext.geoConquered), target: 5, unit: "nations" }; }
      },
      {
        id: "rib-deck-rookie", tier: "ribbon", name: "Deck Rookie",
        hint: "Answer 5 Study Deck Qs",
        desc: "Answer 5 Study Deck quiz questions or finish a Timed Match.",
        coins: 20, xp: 30, color1: "#a855f7", color2: "#ec4899",
        progress: function (st) {
          var d = (st.byZone.decks.correct || 0) + (st.fastestMatchSec ? 5 : 0);
          return { cur: Math.min(5, d), target: 5, unit: "deck pts" };
        }
      },
      {
        id: "rib-balanced", tier: "ribbon", name: "Triple Domain Spark",
        hint: "Score in 3 study zones",
        desc: "Score accurately across at least 3 different study domains.",
        coins: 25, xp: 35, color1: "#f59e0b", color2: "#ec4899",
        progress: function (st) {
          var cnt = ["reading", "writing", "thinking", "geo", "decks"].filter(function (z) {
            return (st.byZone[z] && st.byZone[z].correct > 0);
          }).length;
          return { cur: Math.min(3, cnt), target: 3, unit: "domains" };
        }
      },

      /* TIER 2: MEDALS & CRESTS (Skill & Accuracy Mastery) */
      {
        id: "med-sniper", tier: "medal", name: "Sniper Medal",
        hint: "Hold 90%+ over 25 Qs",
        desc: "Hold 90%+ overall accuracy across at least 25 answered questions.",
        coins: 40, xp: 50, color1: "#facc15", color2: "#ef4444",
        progress: function (st) {
          var tot = st.totalCorrect + st.totalWrong;
          if (tot >= 25 && st.accuracyPct >= 90) return { cur: 90, target: 90, unit: "% acc" };
          if (tot < 25) return { cur: tot, target: 25, unit: "Qs (90%+)" };
          return { cur: Math.floor(st.accuracyPct), target: 90, unit: "% acc" };
        }
      },
      {
        id: "med-first-try", tier: "medal", name: "First-Try Master",
        hint: "Earn 10 first-try passes",
        desc: "Earn 10 First-Try passes with zero guessing.",
        coins: 35, xp: 45, color1: "#34d399", color2: "#0284c7",
        progress: function (st) { return { cur: Math.min(10, st.firstTryPasses), target: 10, unit: "1st-try passes" }; }
      },
      {
        id: "med-polyglot", tier: "medal", name: "Polyglot Crest",
        hint: "Master GEO Languages mode",
        desc: "Master the GEO Zone Languages & Scripts Expedition (80%+).",
        coins: 40, xp: 50, color1: "#ec4899", color2: "#8b5cf6",
        progress: function (st, ext) { return { cur: ext.geoMasteredLang ? 1 : 0, target: 1, unit: "mastery" }; }
      },
      {
        id: "med-zero-miss", tier: "medal", name: "Zero-Mistake Expedition",
        hint: "Score 100% in GEO run",
        desc: "Complete a full 10-question GEO Zone expedition at 100% accuracy.",
        coins: 45, xp: 55, color1: "#38bdf8", color2: "#fde047",
        progress: function (st) { return { cur: Math.min(1, st.perfectGeoExpeditions), target: 1, unit: "perfect run" }; }
      },
      {
        id: "med-speed-match", tier: "medal", name: "Lightning Matcher",
        hint: "Finish Match under 25s",
        desc: "Clear a Social Studies Timed Match board in under 25 seconds.",
        coins: 35, xp: 45, color1: "#f97316", color2: "#facc15",
        progress: function (st) {
          var ok = st.fastestMatchSec != null && st.fastestMatchSec <= 25;
          return { cur: ok ? 1 : 0, target: 1, unit: "sub-25s run" };
        }
      },
      {
        id: "med-hour-hero", tier: "medal", name: "Dedicated Scholar",
        hint: "Study 60 active minutes",
        desc: "Accumulate 60 active minutes of focused study.",
        coins: 40, xp: 55, color1: "#6366f1", color2: "#38bdf8",
        progress: function (st) {
          var m = Math.floor(getEffectiveActiveSeconds() / 60);
          return { cur: Math.min(60, m), target: 60, unit: "mins" };
        }
      },

      /* TIER 3: GRAND TROPHIES (Bronze -> Silver -> Gold -> Prismatic Shelf Upgrades) */
      {
        id: "tr-cartographer", tier: "trophy", name: "Grand Cartographer",
        hint: "Light up 10+ GEO nations",
        desc: "Illuminate nations on the World Map (Bronze 10 · Silver 20 · Gold 32 · Prismatic 40+).",
        coins: 65, xp: 80,
        metalLevels: [10, 20, 32, 40],
        progress: function (st, ext) {
          var v = ext.geoConquered;
          var next = v < 10 ? 10 : v < 20 ? 20 : v < 32 ? 32 : 40;
          return { cur: Math.min(next, v), target: next, raw: v, unit: "nations" };
        }
      },
      {
        id: "tr-vcs-legend", tier: "trophy", name: totalSkills + "/" + totalSkills + " VCS Legend",
        hint: "Verify 8+ VCS Skills",
        desc: "Verify core VCS Skills (Bronze 8 · Silver 20 · Gold 48 · Prismatic " + totalSkills + ").",
        coins: 75, xp: 95,
        metalLevels: [8, 20, 48, totalSkills],
        progress: function (st, ext) {
          var v = ext.verifiedSkills;
          var next = v < 8 ? 8 : v < 20 ? 20 : v < 48 ? 48 : totalSkills;
          return { cur: Math.min(next, v), target: next, raw: v, unit: "skills" };
        }
      },
      {
        id: "tr-hour-sage", tier: "trophy", name: "10-Hour Sage",
        hint: "Log 30+ study minutes",
        desc: "Log active study time (Bronze 30m · Silver 2h · Gold 5h · Prismatic 10h).",
        coins: 70, xp: 90,
        metalLevels: [30, 120, 300, 600],
        progress: function () {
          var mins = Math.floor(getEffectiveActiveSeconds() / 60);
          var next = mins < 30 ? 30 : mins < 120 ? 120 : mins < 300 ? 300 : 600;
          return { cur: Math.min(next, mins), target: next, raw: mins, unit: "mins" };
        }
      },
      {
        id: "tr-perfectionist", tier: "trophy", name: "95% Perfectionist",
        hint: "Hold 85%+ over 20 Qs",
        desc: "Elite precision across volume (Bronze 85%/20Q · Silver 90%/40Q · Gold 93%/75Q · Prismatic 95%/100Q).",
        coins: 80, xp: 100,
        metalLevels: [1, 2, 3, 4],
        progress: function (st) {
          var tot = st.totalCorrect + st.totalWrong;
          var acc = st.accuracyPct;
          var lv = 0;
          if (tot >= 20 && acc >= 85) lv = 1;
          if (tot >= 40 && acc >= 90) lv = 2;
          if (tot >= 75 && acc >= 93) lv = 3;
          if (tot >= 100 && acc >= 95) lv = 4;
          return { cur: lv >= 1 ? lv : Math.min(19, tot), target: lv >= 1 ? Math.min(4, lv + 1) : 20, raw: lv, unit: lv >= 1 ? "tier" : "Qs" };
        }
      },

      /* MYSTERY / SECRET TROPHIES (5 Silhouetted Curiosity-Gap Collectibles) */
      {
        id: "sec-flawless-geo", tier: "secret", name: "Phantom Navigator",
        hint: "Ace a GEO expedition",
        desc: "Completed a 10-question GEO Zone expedition at 100% accuracy.",
        coins: 45, xp: 55,
        progress: function (st) { return { cur: Math.min(1, st.perfectGeoExpeditions), target: 1, unit: "perfect GEO" }; }
      },
      {
        id: "sec-focus-10", tier: "secret", name: "Deep Flow Scholar",
        hint: "Study 10 mins non-stop",
        desc: "Maintained 10 active, non-idle minutes inside a single study session.",
        coins: 40, xp: 50,
        progress: function () { return { cur: Math.min(10, Math.floor(sessionActiveSec / 60)), target: 10, unit: "session mins" }; }
      },
      {
        id: "sec-streak-15", tier: "secret", name: "Unstoppable Comet",
        hint: "Hit a 15-answer streak",
        desc: "Reached a blazing 15-question accuracy streak!",
        coins: 50, xp: 60,
        progress: function (st) { return { cur: Math.min(15, st.bestStreak), target: 15, unit: "streak" }; }
      },
      {
        id: "sec-speed-15", tier: "secret", name: "Chrono Matcher",
        hint: "Clear Match under 15s",
        desc: "Mastered a 6-pair Timed Match board in under 15 seconds.",
        coins: 45, xp: 55,
        progress: function (st) {
          var ok = st.fastestMatchSec != null && st.fastestMatchSec <= 15;
          return { cur: ok ? 1 : 0, target: 1, unit: "sub-15s match" };
        }
      },
      {
        id: "sec-omni-scholar", tier: "secret", name: "Renaissance Polymath",
        hint: "Score in all 5 zones",
        desc: "Conquered questions across every single domain on vcswill.com!",
        coins: 55, xp: 65,
        progress: function (st) {
          var c = ["reading", "writing", "thinking", "geo", "decks"].filter(function (z) {
            return st.byZone[z] && st.byZone[z].correct > 0;
          }).length;
          return { cur: c, target: 5, unit: "domains" };
        }
      }
    ];
  }

  function computeTrophyMetalTier(award, prog) {
    if (award.tier !== "trophy" || !award.metalLevels) return 0;
    var val = prog.raw != null ? prog.raw : prog.cur;
    var tier = 0;
    for (var i = 0; i < award.metalLevels.length; i++) {
      if (val >= award.metalLevels[i]) tier = i + 1;
    }
    return tier; /* 0=locked, 1=bronze, 2=silver, 3=gold, 4=prismatic */
  }

  function isAwardUnlocked(award, st, ext) {
    var p = award.progress(st, ext);
    if (award.tier === "trophy") {
      return computeTrophyMetalTier(award, p) >= 1;
    }
    return p.cur >= p.target;
  }

  /* ------------------------------------------------------------------------
     4. CUSTOM INLINE SVG ARTWORKS (RIBBONS, MEDALS, GRAND TROPHIES, SECRETS)
     ------------------------------------------------------------------------ */
  function renderAwardSvg(award, metalLevel, isLocked) {
    var uid = "sa-g-" + award.id;
    if (award.tier === "secret" && isLocked) {
      return '<svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true">' +
        '<defs><radialGradient id="' + uid + '" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#a855f7"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs>' +
        '<circle cx="40" cy="40" r="30" fill="url(#' + uid + ')" stroke="#c084fc" stroke-width="2" stroke-dasharray="5 3"/>' +
        '<text x="40" y="48" text-anchor="middle" fill="#f5d0fe" font-family="Fraunces,Georgia,serif" font-size="26" font-weight="800">?</text>' +
      '</svg>';
    }

    if (award.tier === "ribbon") {
      var c1 = award.color1 || "#38bdf8";
      var c2 = award.color2 || "#6366f1";
      return '<svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + c1 + '"/><stop offset="100%" stop-color="' + c2 + '"/></linearGradient>' +
          '<filter id="' + uid + '-b" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="2.2" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        '</defs>' +
        '<polygon points="24,42 18,72 32,64 38,72 40,48" fill="' + c2 + '" opacity="0.9"/>' +
        '<polygon points="56,42 62,72 48,64 42,72 40,48" fill="' + c1 + '" opacity="0.9"/>' +
        '<circle cx="40" cy="34" r="22" fill="url(#' + uid + ')" stroke="#fef08a" stroke-width="2.2" filter="url(#' + uid + '-b)"/>' +
        '<polygon points="40,21 43.8,30.2 53.5,31 46,37.4 48.3,47 40,41.8 31.7,47 34,37.4 26.5,31 36.2,30.2" fill="#fef9c3"/>' +
      '</svg>';
    }

    if (award.tier === "medal" || award.tier === "secret") {
      var m1 = award.color1 || "#facc15";
      var m2 = award.color2 || "#a855f7";
      return '<svg viewBox="0 0 80 80" width="72" height="72" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + m1 + '"/><stop offset="100%" stop-color="' + m2 + '"/></linearGradient>' +
          '<filter id="' + uid + '-b" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="2.6" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        '</defs>' +
        '<polygon points="40,8 66,22 66,54 40,70 14,54 14,22" fill="url(#' + uid + ')" stroke="#fef08a" stroke-width="2.4" filter="url(#' + uid + '-b)"/>' +
        '<polygon points="40,16 58,26 58,50 40,61 22,50 22,26" fill="rgba(15,23,42,0.52)" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/>' +
        '<path d="M40 23 L45 35 L58 39 L45 43 L40 55 L35 43 L22 39 L35 35 Z" fill="#ffffff"/>' +
      '</svg>';
    }

    /* Grand Trophy Chalice (Bronze -> Silver -> Gold -> Prismatic) */
    var palettes = {
      0: ["#64748b", "#334155", "#94a3b8"],
      1: ["#f59e0b", "#92400e", "#fcd34d"],
      2: ["#f8fafc", "#64748b", "#e2e8f0"],
      3: ["#fef08a", "#d97706", "#ffffff"],
      4: ["#fde047", "#ec4899", "#38bdf8"]
    };
    var pal = palettes[metalLevel || 0] || palettes[1];
    return '<svg viewBox="0 0 80 80" width="76" height="76" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="' + pal[0] + '"/><stop offset="55%" stop-color="' + pal[1] + '"/><stop offset="100%" stop-color="' + pal[2] + '"/>' +
        '</linearGradient>' +
        '<filter id="' + uid + '-b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '</defs>' +
      '<path d="M22 18 H12 C12 31 17 38 25 40" fill="none" stroke="url(#' + uid + ')" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M58 18 H68 C68 31 63 38 55 40" fill="none" stroke="url(#' + uid + ')" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M21 14 H59 V31 C59 44 50 51 40 51 C30 51 21 44 21 31 Z" fill="url(#' + uid + ')" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.4" filter="url(#' + uid + '-b)"/>' +
      '<rect x="36" y="50" width="8" height="12" rx="2" fill="url(#' + uid + ')"/>' +
      '<rect x="24" y="62" width="32" height="8" rx="3" fill="url(#' + uid + ')" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/>' +
      '<polygon points="40,21 42.8,28 50,28.5 44.5,33.2 46.2,40 40,36.2 33.8,40 35.5,33.2 30,28.5 37.2,28" fill="#ffffff" fill-opacity="0.92"/>' +
    '</svg>';
  }

  /* ------------------------------------------------------------------------
     5. AWARD EVALUATION, CINEMATIC TOASTS, GRAND FORGING & CLAIM LOCK
     ------------------------------------------------------------------------ */
  function showToastElement(next, onDone) {
    var el = document.createElement("div");
    el.className = "sa-xbox-toast" + (next.isPb ? " sa-xbox-toast--pb" : "");
    el.setAttribute("role", "status");
    var topPx = (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.getHeaderOffsetPx === "function")
      ? window.VCS_NOTIFY.getHeaderOffsetPx()
      : 72;
    el.style.top = topPx + "px";
    el.innerHTML =
      '<div class="sa-xbox-toast-icon">' + (next.iconSvg || ICONS.trophy) + '</div>' +
      '<div class="sa-xbox-toast-body">' +
        '<span class="sa-xbox-toast-kicker">' + esc(next.kicker) + '</span>' +
        '<span class="sa-xbox-toast-title">' + esc(next.title) + '</span>' +
        '<span class="sa-xbox-toast-sub">' + esc(next.sub) + '</span>' +
      '</div>';
    document.body.appendChild(el);
    activeToastEl = el;
    playChime(next.isPb ? 6 : "celebrate");

    if (toastTimerId) clearTimeout(toastTimerId);
    toastTimerId = setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      if (activeToastEl === el) activeToastEl = null;
      if (typeof onDone === "function") onDone();
    }, 3600);
  }

  function hideActiveToastElement() {
    if (toastTimerId) { clearTimeout(toastTimerId); toastTimerId = null; }
    if (activeToastEl && activeToastEl.parentNode) {
      activeToastEl.parentNode.removeChild(activeToastEl);
    }
    activeToastEl = null;
  }

  function queueBanner(banner) {
    if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.enqueueToast === "function") {
      window.VCS_NOTIFY.enqueueToast({
        priority: banner && banner.isPb ? 75 : 70,
        show: function (done) {
          showToastElement(banner, done);
        },
        hide: hideActiveToastElement
      });
      return;
    }
    toastQueue.push(banner);
    if (!activeToastEl) drainToastQueue();
  }

  function drainToastQueue() {
    if (!toastQueue.length) return;
    var next = toastQueue.shift();
    showToastElement(next, drainToastQueue);
  }

  function openGrandForgeNow(award, metalLevel, onDone) {
    if (forgeBackdropEl) {
      if (typeof onDone === "function") onDone();
      return;
    }
    var metalNames = ["", "Bronze", "Silver", "Gold", "Prismatic Holographic"];
    var metalLabel = metalNames[metalLevel] || "Grand";

    var bd = document.createElement("div");
    bd.className = "sa-forge-backdrop";
    bd.setAttribute("role", "dialog");
    bd.setAttribute("aria-modal", "true");
    bd.setAttribute("aria-label", "Grand Trophy Forged");
    bd.innerHTML =
      '<canvas id="sa-forge-canvas" aria-hidden="true"></canvas>' +
      '<div class="sa-forge-rays" aria-hidden="true"></div>' +
      '<div class="sa-forge-card">' +
        '<span class="sa-kicker">' + esc(metalLabel) + ' Grand Trophy Forged!</span>' +
        '<div style="margin:0.35rem 0;">' + renderAwardSvg(award, metalLevel, false) + '</div>' +
        '<h2>' + esc(award.name) + '</h2>' +
        '<p class="sa-section-sub" style="text-align:center;">' + esc(award.desc) + '</p>' +
        '<div style="font-family:JetBrains Mono,monospace;font-size:0.86rem;font-weight:800;color:#fde047;">Bonus Ready to Claim: +' + award.coins + ' Coins · +' + award.xp + ' XP</div>' +
        '<button type="button" class="sa-weakest-cta" id="sa-forge-ok" style="margin-top:0.4rem;">Claim in Trophy Room</button>' +
      '</div>';

    document.body.appendChild(bd);
    forgeBackdropEl = bd;
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock(true);
    }
    playChime("celebrate");

    /* 2-second Canvas Physics Confetti */
    if (!isQuietMotion()) {
      var cvs = document.getElementById("sa-forge-canvas");
      var ctx = cvs && cvs.getContext("2d");
      if (cvs && ctx) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var w = window.innerWidth;
        var h = window.innerHeight;
        cvs.width = Math.round(w * dpr);
        cvs.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var colors = ["#fde047", "#ec4899", "#38bdf8", "#34d399", "#a855f7", "#ffffff"];
        var conf = [];
        for (var i = 0; i < 90; i++) {
          var ang = Math.random() * Math.PI * 2;
          var spd = 120 + Math.random() * 340;
          conf.push({
            x: w / 2, y: h / 2,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 140,
            sz: 4 + Math.random() * 5, rot: Math.random() * 6, vrot: (Math.random() - 0.5) * 10,
            color: colors[i % colors.length], life: 0, maxLife: 1.6 + Math.random() * 0.6
          });
        }
        var lastT = performance.now();
        function step(now) {
          if (!forgeBackdropEl || document.hidden) { forgeRafId = null; return; }
          var dt = Math.min((now - lastT) / 1000, 0.05);
          lastT = now;
          ctx.clearRect(0, 0, w, h);
          var alive = false;
          for (var j = 0; j < conf.length; j++) {
            var p = conf[j];
            p.life += dt;
            if (p.life >= p.maxLife) continue;
            alive = true;
            p.vy += 420 * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rot += p.vrot * dt;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.sz, -p.sz * 0.5, p.sz * 2, p.sz);
            ctx.restore();
          }
          if (alive) forgeRafId = requestAnimationFrame(step);
          else forgeRafId = null;
        }
        forgeRafId = requestAnimationFrame(step);
      }
    }

    function closeForge(openRoom) {
      if (forgeRafId) { cancelAnimationFrame(forgeRafId); forgeRafId = null; }
      if (forgeBackdropEl && forgeBackdropEl.parentNode) forgeBackdropEl.parentNode.removeChild(forgeBackdropEl);
      forgeBackdropEl = null;
      if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
        window.VCS_SHELL.syncScrollLock();
      }
      if (typeof onDone === "function") onDone();
      if (openRoom) openStatsModal("trophies");
    }

    var okBtn = document.getElementById("sa-forge-ok");
    if (okBtn) okBtn.addEventListener("click", function () { closeForge(true); });
    bd.addEventListener("click", function (ev) { if (ev.target === bd) closeForge(false); });
  }

  function launchGrandForgeCinematic(award, metalLevel) {
    if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.enqueueModal === "function") {
      window.VCS_NOTIFY.enqueueModal({
        id: "sa-forge-" + award.id + "-" + metalLevel,
        priority: 80,
        show: function (done) {
          openGrandForgeNow(award, metalLevel, done);
        }
      });
      return;
    }
    openGrandForgeNow(award, metalLevel);
  }

  function evaluateAllAwards(silent) {
    var catalog = getAwardCatalog();
    var ext = getExternalCounts();
    var today = getLocalDateKey();
    var changed = false;

    catalog.forEach(function (aw) {
      var prog = aw.progress(store.stats, ext);
      var unlocked = isAwardUnlocked(aw, store.stats, ext);
      if (!unlocked) return;

      var metalLv = aw.tier === "trophy" ? computeTrophyMetalTier(aw, prog) : 1;
      var rec = store.awards[aw.id];
      if (!rec) {
        store.awards[aw.id] = { unlockedAt: today, claimed: false, tierLevel: metalLv };
        changed = true;
        if (!silent) {
          if (aw.tier === "trophy") {
            launchGrandForgeCinematic(aw, metalLv);
          } else {
            queueBanner({
              kicker: aw.tier === "secret" ? "Secret Trophy Unlocked!" : (aw.tier === "medal" ? "Medal Unlocked!" : "Ribbon Unlocked!"),
              title: aw.name,
              sub: "Claim +" + aw.coins + " Coins · +" + aw.xp + " XP in Stats & Trophies!",
              iconSvg: renderAwardSvg(aw, metalLv, false)
            });
          }
        }
      } else if (aw.tier === "trophy" && metalLv > (rec.tierLevel || 1)) {
        rec.tierLevel = metalLv;
        rec.claimed = false; /* Allow claiming upgrade bonus once per metal tier! */
        changed = true;
        if (!silent) launchGrandForgeCinematic(aw, metalLv);
      }
    });

    if (changed) persistStore(true);
    return changed;
  }

  function claimAwardBonus(awardId, btnEl) {
    if (isAnimating) return;
    var rec = store.awards[awardId];
    if (!rec || rec.claimed) return;
    var aw = getAwardCatalog().find(function (a) { return a.id === awardId; });
    if (!aw) return;

    isAnimating = true;
    rec.claimed = true; /* Guard synchronously BEFORE rewarding to prevent double-claims! */
    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = "Claiming...";
    }

    var updated = null;
    if (window.VCS_STATE && typeof window.VCS_STATE.updateState === "function") {
      updated = window.VCS_STATE.updateState(function (st) {
        st.coins = Math.max(0, (Number(st.coins) || 0) + aw.coins);
        st.xp = Math.max(0, (Number(st.xp) || 0) + aw.xp);
        return st;
      });
    }
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncHeader === "function" && updated) {
      window.VCS_SHELL.syncHeader(updated);
    }

    persistStore(true);
    playChime("celebrate");

    if (window.VCS_PET_ARENA && typeof window.VCS_PET_ARENA.launchFlyingCoins === "function") {
      try { window.VCS_PET_ARENA.launchFlyingCoins(btnEl || document.getElementById("vcs-header-coins"), 7); } catch (e) { /* ignore */ }
    }

    queueBanner({
      kicker: "Award Bonus Claimed!",
      title: aw.name + " · +" + aw.coins + " Coins & +" + aw.xp + " XP",
      sub: "Added permanently to your Explorer profile!",
      iconSvg: renderAwardSvg(aw, rec.tierLevel || 1, false)
    });

    setTimeout(function () {
      isAnimating = false;
      if (isOpen && overlayEl) renderOverlayBody(overlayEl, false);
      if (embeddedHostEl && !embeddedHostEl.hidden && document.body.contains(embeddedHostEl)) {
        renderOverlayBody(embeddedHostEl, true);
      }
    }, 420);
  }

  function getUnclaimedAwardCount() {
    var n = 0;
    Object.keys(store.awards || {}).forEach(function (id) {
      if (store.awards[id] && !store.awards[id].claimed) n += 1;
    });
    return n;
  }

  /* ------------------------------------------------------------------------
     6. ANTI-IDLE 1-SECOND HEARTBEAT & UNIFIED TELEMETRY HANDLER
     ------------------------------------------------------------------------ */
  function markUserInteraction() {
    lastInteractionMs = Date.now();
  }

  function flushActiveSeconds(emitSync) {
    if (pendingActiveSec <= 0) return;
    store.stats.activeSeconds += pendingActiveSec;
    store.stats.lastActive = Date.now();
    pendingActiveSec = 0;
    persistStore(Boolean(emitSync));
    evaluateAllAwards(false);
  }

  function startActiveHeartbeat() {
    if (heartbeatId) clearInterval(heartbeatId);
    ["click", "keydown", "scroll", "touchstart", "pointerdown"].forEach(function (evt) {
      window.addEventListener(evt, markUserInteraction, { passive: true });
    });

    heartbeatId = setInterval(function () {
      var now = Date.now();
      var isActive = !document.hidden && (now - lastInteractionMs <= IDLE_LIMIT_MS);
      if (isActive) {
        pendingActiveSec += 1;
        sessionActiveSec += 1;
        if (pendingActiveSec >= FLUSH_INTERVAL_SEC) {
          flushActiveSeconds(true);
        }
      }
    }, 1000);

    window.addEventListener("beforeunload", function () {
      flushActiveSeconds(false);
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) flushActiveSeconds(true);
      else lastInteractionMs = Date.now();
    });
  }

  function triggerPersonalBestCrit(title, detail) {
    if (window.VCS_STATE && typeof window.VCS_STATE.updateState === "function") {
      var updated = window.VCS_STATE.updateState(function (st) {
        st.coins = Math.max(0, (Number(st.coins) || 0) + 15);
        return st;
      });
      if (window.VCS_SHELL && typeof window.VCS_SHELL.syncHeader === "function" && updated) {
        window.VCS_SHELL.syncHeader(updated);
      }
    }
    queueBanner({
      isPb: true,
      kicker: "NEW PERSONAL BEST! +15 Bonus Coins",
      title: title,
      sub: detail
    });
  }

  function handleTelemetryEvent(ev) {
    var d = (ev && ev.detail) || {};
    var st = store.stats;
    st.lastActive = Date.now();
    markUserInteraction();

    /* Match time completion */
    if (d.matchCompleted && Number(d.matchSec) > 0) {
      var sec = Number(d.matchSec);
      var prevFast = st.fastestMatchSec;
      if (prevFast == null || sec < prevFast) {
        st.fastestMatchSec = sec;
        if (prevFast != null) {
          triggerPersonalBestCrit("Fastest Match: " + sec.toFixed(1) + "s!", "Beat your previous record of " + prevFast.toFixed(1) + "s!");
        }
      }
      persistStore(true);
      evaluateAllAwards(false);
      if (isOpen) renderOverlayBody();
      return;
    }

    /* GEO Zone Expedition completion */
    if (d.expeditionDone) {
      if (d.perfectExpedition) {
        st.perfectGeoExpeditions = (st.perfectGeoExpeditions || 0) + 1;
      }
      persistStore(true);
      evaluateAllAwards(false);
      if (isOpen) renderOverlayBody();
      return;
    }

    /* Standard Right / Wrong answer telemetry */
    if (typeof d.correct !== "boolean") return;
    var zoneKey = st.byZone[d.zone] ? d.zone : "thinking";
    var itemId = String(d.itemId || (zoneKey + "-item"));
    var itemLabel = String(d.itemLabel || itemId);

    if (!st.itemAttempts[itemId]) {
      st.itemAttempts[itemId] = { label: itemLabel, zone: zoneKey, wrongBeforePass: 0, wrongTotal: 0, passed: false };
    }
    var rec = st.itemAttempts[itemId];
    rec.label = itemLabel;

    if (d.correct) {
      st.totalCorrect += 1;
      st.byZone[zoneKey].correct += 1;
      st.currentStreak += 1;

      if (d.firstTry && rec.wrongBeforePass === 0) {
        st.firstTryPasses += 1;
      } else {
        st.multiTryPasses += 1;
      }
      rec.passed = true;

      var prevBestStreak = st.bestStreak;
      if (st.currentStreak > st.bestStreak) {
        st.bestStreak = st.currentStreak;
        if (prevBestStreak >= 4 && st.bestStreak % 5 === 0) {
          triggerPersonalBestCrit("Best Streak: " + st.bestStreak + " in a Row!", "Shattered your previous streak record!");
        }
      }
    } else {
      st.totalWrong += 1;
      st.byZone[zoneKey].wrong += 1;
      st.currentStreak = 0;
      rec.wrongTotal += 1;
      if (!rec.passed) rec.wrongBeforePass += 1;
    }

    var total = st.totalCorrect + st.totalWrong;
    st.accuracyPct = total > 0 ? Math.round((st.totalCorrect / total) * 1000) / 10 : 0;

    if (total >= 10 && st.accuracyPct > (st.highWaterAccuracy || 0) && d.correct) {
      var prevHw = st.highWaterAccuracy || 0;
      st.highWaterAccuracy = st.accuracyPct;
      if (prevHw >= 70 && st.accuracyPct - prevHw >= 2) {
        triggerPersonalBestCrit("Accuracy High-Water: " + st.accuracyPct + "%!", "Your sharpest precision rating yet!");
      }
    }

    persistStore(true);
    evaluateAllAwards(false);
    if (isOpen) renderOverlayBody();
  }

  /* ------------------------------------------------------------------------
     7. INLINE SVG 5-AXIS RADAR CHART & ZEIGARNIK PINBOARD RENDERING
     ------------------------------------------------------------------------ */
  function getDomainBreakdown() {
    var meta = [
      { id: "reading",  label: "Reading" },
      { id: "writing",  label: "Writing" },
      { id: "thinking", label: "Thinking" },
      { id: "geo",      label: "GEO Zone" },
      { id: "decks",    label: "Study Decks" }
    ];
    return meta.map(function (m) {
      var z = (store.stats.byZone && store.stats.byZone[m.id]) || { correct: 0, wrong: 0 };
      var tot = z.correct + z.wrong;
      var pct = tot > 0 ? Math.round((z.correct / tot) * 100) : 0;
      return { id: m.id, label: m.label, correct: z.correct, wrong: z.wrong, total: tot, pct: pct };
    });
  }

  function renderRadarSvg(domains) {
    var cx = 140, cy = 135, maxR = 88;
    var n = domains.length;
    function pt(idx, frac) {
      var ang = (-Math.PI / 2) + (idx * 2 * Math.PI / n);
      return [
        Math.round((cx + Math.cos(ang) * maxR * frac) * 10) / 10,
        Math.round((cy + Math.sin(ang) * maxR * frac) * 10) / 10
      ];
    }

    var rings = [0.25, 0.5, 0.75, 1].map(function (f) {
      var pts = [];
      for (var i = 0; i < n; i++) pts.push(pt(i, f).join(","));
      return '<polygon points="' + pts.join(" ") + '" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="1"/>';
    }).join("");

    var axes = domains.map(function (d, i) {
      var edge = pt(i, 1);
      var lbl = pt(i, 1.24);
      return '<line x1="' + cx + '" y1="' + cy + '" x2="' + edge[0] + '" y2="' + edge[1] + '" stroke="rgba(148,163,184,0.2)" stroke-width="1"/>' +
        '<text x="' + lbl[0] + '" y="' + (lbl[1] + 4) + '" text-anchor="middle" fill="#e2e8f0" font-family="Plus Jakarta Sans,sans-serif" font-size="10.5" font-weight="800">' + esc(d.label) + '</text>';
    }).join("");

    var polyPts = domains.map(function (d, i) {
      var frac = Math.max(0.12, d.pct / 100);
      return pt(i, frac).join(",");
    }).join(" ");

    var dots = domains.map(function (d, i) {
      var p = pt(i, Math.max(0.12, d.pct / 100));
      return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.2" fill="#fde047" stroke="#0b1024" stroke-width="1.5"/>';
    }).join("");

    return '<svg class="sa-radar-svg" viewBox="0 0 280 270" role="img" aria-label="5-Domain Accuracy Radar Chart">' +
      '<defs><linearGradient id="sa-rad-fill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55"/><stop offset="100%" stop-color="#a855f7" stop-opacity="0.45"/></linearGradient></defs>' +
      rings + axes +
      '<polygon points="' + polyPts + '" fill="url(#sa-rad-fill)" stroke="#38bdf8" stroke-width="2.2"/>' +
      dots +
    '</svg>';
  }

  function getClosestLockedAwards() {
    var catalog = getAwardCatalog();
    var ext = getExternalCounts();
    var candidates = [];

    catalog.forEach(function (aw) {
      if (aw.tier === "secret") return;
      var p = aw.progress(store.stats, ext);
      if (isAwardUnlocked(aw, store.stats, ext)) return;
      var frac = p.target > 0 ? Math.min(0.99, Math.max(0, p.cur / p.target)) : 0;
      var rem = Math.max(1, p.target - p.cur);
      candidates.push({
        award: aw,
        cur: p.cur,
        target: p.target,
        frac: frac,
        pct: Math.round(frac * 100),
        gapText: "Just " + rem + " more " + p.unit + " left!"
      });
    });

    candidates.sort(function (a, b) { return b.frac - a.frac; });
    return candidates.slice(0, 3);
  }

  function animateOdometers(container) {
    if (!container || isQuietMotion()) return;
    container.querySelectorAll("[data-sa-odo]").forEach(function (el) {
      var target = Number(el.getAttribute("data-sa-odo"));
      var suffix = el.getAttribute("data-sa-suffix") || "";
      var decimals = Number(el.getAttribute("data-sa-dec") || 0);
      if (!isFinite(target)) return;
      var t0 = performance.now();
      var dur = 480;
      function step(now) {
        var u = Math.min(1, (now - t0) / dur);
        var val = target * (1 - Math.pow(1 - u, 3));
        el.textContent = (decimals ? val.toFixed(decimals) : String(Math.round(val))) + suffix;
        if (u < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function jumpToWeakestDomain(weakestId) {
    closeStatsModal();
    if (weakestId === "geo") {
      if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.open === "function") {
        window.VCS_GEO_ZONE.open();
      }
      return;
    }
    if (weakestId === "decks") {
      var deckTab = document.querySelector('[data-sh-tab="decks"]');
      if (deckTab) {
        deckTab.click();
        deckTab.scrollIntoView({ behavior: isQuietMotion() ? "auto" : "smooth", block: "center" });
      } else {
        window.location.href = "index.html?hub=decks#finder";
      }
      return;
    }
    /* Reading / Writing / Thinking */
    var skillTab = document.querySelector('[data-sh-tab="core"]');
    if (skillTab) skillTab.click();
    var filterBtn = document.querySelector('[data-skill-filter="' + weakestId + '"]');
    if (filterBtn) filterBtn.click();
    var targetCard = document.querySelector('.skill-item[data-domain="' + weakestId + '"]:not(.is-done-card)') ||
      document.querySelector('.skill-item[data-domain="' + weakestId + '"]');
    if (targetCard) {
      targetCard.open = true;
      targetCard.scrollIntoView({ behavior: isQuietMotion() ? "auto" : "smooth", block: "center" });
    } else if (window.location.pathname.indexOf("pets.html") !== -1) {
      window.location.href = "index.html#finder";
    }
  }

  /* ------------------------------------------------------------------------
     8. RENDER OBSIDIAN HALL OF FAME & 3D TROPHY ROOM OVERLAY
     ------------------------------------------------------------------------ */
  var embeddedHostEl = null;

  function renderOverlayBody(targetHost, isEmbedded) {
    var host = targetHost || overlayEl;
    if (!host) return;
    evaluateAllAwards(true);

    var st = store.stats;
    var ext = getExternalCounts();
    var gradeInfo = computeAccuracyGrade(st.totalCorrect, st.totalWrong);
    var domains = getDomainBreakdown();
    var closest = getClosestLockedAwards();
    var catalog = getAwardCatalog();
    var unclaimed = getUnclaimedAwardCount();
    var unlockedTotal = Object.keys(store.awards || {}).length;

    /* Identify Strongest Domain (gold) & Weakest Target (cyan) */
    var strongest = domains[0];
    var weakest = domains[0];
    domains.forEach(function (d) {
      if (d.pct > strongest.pct || (d.pct === strongest.pct && d.correct > strongest.correct)) strongest = d;
      if (d.pct < weakest.pct || (d.pct === weakest.pct && d.total < weakest.total)) weakest = d;
    });

    var SYM_CHECK_LG = '<span class="sa-sym-ico" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M4.2 10.6L8.1 14.4L16 6.2" stroke="#34d399" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    var SYM_CROSS_LG = '<span class="sa-sym-ico" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 20 20" fill="none"><path d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5" stroke="#f87171" stroke-width="2.6" stroke-linecap="round"/></svg></span>';
    var SYM_CHECK_SM = '<span class="sa-sym-ico" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 20 20" fill="none"><path d="M4.2 10.6L8.1 14.4L16 6.2" stroke="#34d399" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    var SYM_CROSS_SM = '<span class="sa-sym-ico" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 20 20" fill="none"><path d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5" stroke="#f87171" stroke-width="2.8" stroke-linecap="round"/></svg></span>';

    var pinboardHtml = closest.length
      ? '<section class="sa-glass sa-pinboard" aria-label="Almost There Next Milestones">' +
          '<div class="sa-section-head">' +
            '<div>' +
              '<span class="sa-kicker">Almost There · Next Milestones</span>' +
              '<h2 style="font-size:1.08rem;">Your 3 Closest Unlocks</h2>' +
            '</div>' +
            '<span class="sa-section-sub">Finish the dashed bar to claim bonus Coins &amp; XP!</span>' +
          '</div>' +
          '<div class="sa-pin-grid">' +
            closest.map(function (c) {
              return '<div class="sa-pin-card">' +
                '<div class="sa-pin-top"><span>' + esc(c.award.name) + '</span><span class="sa-pin-reward">+' + c.award.coins + 'c</span></div>' +
                '<div class="sa-bar-track">' +
                  '<div class="sa-bar-fill" style="transform:scaleX(' + Math.max(0.06, c.frac).toFixed(3) + ')"></div>' +
                  '<div class="sa-zeig-gap"></div>' +
                '</div>' +
                '<div class="sa-pin-gap-text">' + c.cur + ' / ' + c.target + ' (' + c.pct + '%) — ' + esc(c.gapText) + '</div>' +
              '</div>';
            }).join("") +
          '</div>' +
        '</section>'
      : '';

    var overviewHtml =
      '<div class="sa-kpi-grid">' +
        '<div class="sa-glass sa-kpi-card">' +
          '<span class="sa-kpi-label">Accuracy Rating</span>' +
          '<div class="sa-kpi-row">' +
            '<span class="sa-kpi-val" data-sa-odo="' + gradeInfo.pct + '" data-sa-dec="1" data-sa-suffix="%">' + gradeInfo.pct.toFixed(1) + '%</span>' +
            '<span class="sa-grade-badge ' + gradeInfo.cls + '">' + esc(gradeInfo.grade) + '</span>' +
          '</div>' +
          '<span class="sa-kpi-sub">First-Try Passes: ' + st.firstTryPasses + ' · Retries: ' + st.multiTryPasses + '</span>' +
        '</div>' +
        '<div class="sa-glass sa-kpi-card">' +
          '<span class="sa-kpi-label">Active Study Time</span>' +
          '<div class="sa-kpi-row">' +
            '<span class="sa-kpi-val">' + esc(formatActiveTime(getEffectiveActiveSeconds())) + '</span>' +
          '</div>' +
          '<span class="sa-kpi-sub">Active timer · Sessions: ' + st.sessionsCount + '</span>' +
        '</div>' +
        '<div class="sa-glass sa-kpi-card">' +
          '<span class="sa-kpi-label">Right : Wrong Ratio</span>' +
          '<div class="sa-kpi-row">' +
            '<span class="sa-kpi-val" aria-label="' + st.totalCorrect + ' right, ' + st.totalWrong + ' wrong"><span style="color:#34d399;">' + st.totalCorrect + ' ' + SYM_CHECK_LG + '</span> / <span style="color:#f87171;">' + st.totalWrong + ' ' + SYM_CROSS_LG + '</span></span>' +
          '</div>' +
          '<span class="sa-kpi-sub">' + (st.fastestMatchSec ? ('Fastest Match: ' + st.fastestMatchSec.toFixed(1) + 's') : 'Complete a Match to log PB!') + '</span>' +
        '</div>' +
        '<div class="sa-glass sa-kpi-card">' +
          '<span class="sa-kpi-label">Best Combo Streak</span>' +
          '<div class="sa-kpi-row">' +
            '<span class="sa-kpi-val" data-sa-odo="' + st.bestStreak + '" data-sa-suffix="x">' + st.bestStreak + 'x</span>' +
          '</div>' +
          '<span class="sa-kpi-sub">Live Streak: ' + st.currentStreak + ' · Trophies: ' + unlockedTotal + '/' + catalog.length + '</span>' +
        '</div>' +
      '</div>' +

      /* Dynamic Grade Decay / Promotion Tension Meter */
      '<div class="sa-glass sa-tension-card">' +
        '<div>' +
          '<span class="sa-kicker">Precision Rank Pressure</span>' +
          '<strong style="font-size:0.95rem;color:#ffffff;">Careful reading protects your Grade Rank — careless guessing drops it!</strong>' +
        '</div>' +
        '<div class="sa-tension-pills">' +
          '<span class="sa-tension-pill sa-tension-pill--up">' + esc(gradeInfo.promoteText) + '</span>' +
          '<span class="sa-tension-pill sa-tension-pill--risk">' + esc(gradeInfo.decayText) + '</span>' +
        '</div>' +
      '</div>' +

      /* 5-Axis Radar Chart + Category Mastery Bars */
      '<div class="sa-domain-grid">' +
        '<div class="sa-glass sa-radar-card">' +
          '<span class="sa-kicker">5-Axis Mastery Radar</span>' +
          '<h3 style="font-size:1.05rem;">Accuracy Across Every Zone</h3>' +
          '<div class="sa-radar-wrap">' + renderRadarSvg(domains) + '</div>' +
        '</div>' +
        '<div class="sa-glass sa-bars-card">' +
          '<div class="sa-section-head" style="margin-bottom:0.2rem;">' +
            '<div>' +
              '<span class="sa-kicker">Reading, Writing &amp; Thinking</span>' +
              '<h3 style="font-size:1.05rem;">Strongest Area vs. Next Target</h3>' +
            '</div>' +
          '</div>' +
          '<div class="sa-domain-list">' +
            domains.map(function (d) {
              var isStrong = d.id === strongest.id && d.correct > 0;
              var isWeak = d.id === weakest.id;
              return '<div class="sa-domain-row' + (isStrong ? ' is-strongest' : (isWeak ? ' is-target' : '')) + '">' +
                '<div class="sa-domain-head">' +
                  '<span>' + esc(d.label) + ' <span style="color:#cbd5e1;font-weight:600;">(' + d.correct + ' ' + SYM_CHECK_SM + ' / ' + d.wrong + ' ' + SYM_CROSS_SM + ')</span></span>' +
                  '<div style="display:flex;align-items:center;gap:0.4rem;">' +
                    (isStrong ? '<span class="sa-domain-tag sa-domain-tag--gold">★ Strongest</span>' : '') +
                    (isWeak ? '<span class="sa-domain-tag sa-domain-tag--cyan">⚡ Next Target</span>' : '') +
                    '<span style="font-family:JetBrains Mono,monospace;color:#ffffff;">' + d.pct + '%</span>' +
                  '</div>' +
                '</div>' +
                '<div class="sa-bar-track"><div class="sa-bar-fill" style="transform:scaleX(' + (d.pct / 100).toFixed(3) + ')"></div></div>' +
              '</div>';
            }).join("") +
          '</div>' +
          '<button type="button" class="sa-weakest-cta" id="sa-weakest-cta">⚡ Practice My Weakest Area (' + esc(weakest.label) + ')</button>' +
        '</div>' +
      '</div>';

    /* 3-Tier 3D Trophy Room + Secret Trophies */
    function renderTierSection(tierKey, kicker, heading, sub) {
      var items = catalog.filter(function (a) { return a.tier === tierKey; });
      var metalNames = ["Locked", "Bronze", "Silver", "Gold", "Prismatic"];
      var metalCls = ["", "sa-metal--bronze", "sa-metal--silver", "sa-metal--gold", "sa-metal--prismatic"];

      return '<section class="sa-glass sa-tier-section sa-tier-section--' + tierKey + '">' +
        '<div class="sa-section-head">' +
          '<div>' +
            '<span class="sa-kicker">' + esc(kicker) + '</span>' +
            '<h3 style="font-size:1.12rem;">' + esc(heading) + '</h3>' +
            '<p class="sa-section-sub">' + esc(sub) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="sa-trophy-grid">' +
          items.map(function (aw) {
            var p = aw.progress(st, ext);
            var rec = store.awards[aw.id];
            var unlocked = Boolean(rec);
            var metalLv = aw.tier === "trophy" ? computeTrophyMetalTier(aw, p) : (unlocked ? 1 : 0);
            var isSecretLocked = aw.tier === "secret" && !unlocked;
            var cardCls = "sa-award-card sa-award-card--" + aw.tier +
              (unlocked ? " is-unlocked" : " is-locked") +
              (aw.tier === "trophy" && metalCls[metalLv] ? " " + metalCls[metalLv] : "");

            var badgeLabel = aw.tier === "trophy"
              ? metalNames[metalLv]
              : (isSecretLocked ? "Mystery" : (unlocked ? "Unlocked" : p.cur + "/" + p.target));

            var actionHtml = unlocked
              ? (rec.claimed
                  ? '<span class="sa-claimed-tag">' + SYM_CHECK_SM + ' Claimed · ' + esc(rec.unlockedAt || "") + '</span>'
                  : '<button type="button" class="sa-claim-btn" data-sa-claim="' + aw.id + '">CLAIM +' + aw.coins + 'c · +' + aw.xp + ' XP</button>')
              : '<span style="font-family:JetBrains Mono,monospace;font-size:0.68rem;color:#cbd5e1;margin-top:auto;">Reward: +' + aw.coins + 'c · +' + aw.xp + ' XP</span>';

            var descText = unlocked ? aw.desc : (isSecretLocked ? ("Hint: " + aw.hint) : (aw.hint || aw.desc));

            return '<div class="' + cardCls + '">' +
              '<span class="sa-award-tier-pill">' + esc(badgeLabel) + '</span>' +
              '<div class="sa-award-art">' +
                (aw.tier === "medal" && unlocked ? '<div class="sa-rune-halo" aria-hidden="true"></div>' : '') +
                renderAwardSvg(aw, metalLv, !unlocked) +
              '</div>' +
              '<div class="sa-award-name">' + (isSecretLocked ? "??? Secret Trophy" : esc(aw.name)) + '</div>' +
              '<div class="sa-award-desc">' + esc(descText) + '</div>' +
              actionHtml +
            '</div>';
          }).join("") +
        '</div>' +
      '</section>';
    }

    var trophiesHtml =
      renderTierSection("ribbon", "Tier 1 · Micro-Milestones", "Satin Ribbons", "Fast early wins with diagonal metallic sheen.") +
      renderTierSection("medal", "Tier 2 · Skill & Accuracy Mastery", "Medals & Rune Crests", "Hexagonal shields with rotating celestial halos.") +
      renderTierSection("trophy", "Tier 3 · Long-Term Prestige", "Grand Trophies (Bronze → Silver → Gold → Prismatic)", "Sculpted chalices that visually upgrade on your shelf as your stats climb!") +
      renderTierSection("secret", "Curiosity Vault", "??? Mystery & Secret Trophies", "Hidden feats unlocked by exceptional focus, speed, or perfection.");

    var headerActions = isEmbedded
      ? '<a class="sa-tab-btn" href="index.html" style="text-decoration:none;display:inline-flex;align-items:center;">&larr; Back to Skills</a>'
      : '<button type="button" class="sa-tab-btn" id="sa-back-skills-btn">&larr; Back to Skills</button>' +
        '<button type="button" class="sa-hud-close" id="sa-close-btn" aria-label="Close Stats and Trophy Room">&times;</button>';

    var weeklyGoal = (window.VCS_ROTATION && typeof window.VCS_ROTATION.getWeeklyFeaturedGoal === "function")
      ? window.VCS_ROTATION.getWeeklyFeaturedGoal()
      : null;
    var weeklyGoalHtml = weeklyGoal
      ? '<section class="sa-glass v2-weekly-goal" aria-label="Weekly Featured Goal">' +
          '<div>' +
            '<span class="sa-kicker" style="color:#7dd3fc;">Weekly Featured Goal</span>' +
            '<strong style="display:block;font-size:1rem;color:#ffffff;">' + esc(weeklyGoal.title) + '</strong>' +
            '<span style="font-size:0.8rem;color:#e2e8f0;">' + esc(weeklyGoal.desc) + '</span>' +
          '</div>' +
          '<button type="button" class="v2-weekly-goal-cta" data-v2-goal-hub="' + esc(weeklyGoal.hub) + '">' + esc(weeklyGoal.ctaLabel || "Jump In →") + '</button>' +
        '</section>'
      : '';

    host.innerHTML =
      '<div class="sa-shell' + (isEmbedded ? ' sa-shell--embedded' : '') + '">' +
        '<header class="sa-glass sa-header"' + (isEmbedded ? '' : ' style="position:sticky;top:0;z-index:20;"') + '>' +
          '<div class="sa-header-left">' +
            '<div style="width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#d97706,#a855f7);display:flex;align-items:center;justify-content:center;color:#ffffff;flex-shrink:0;">' + ICONS.trophy + '</div>' +
            '<div>' +
              '<span class="sa-kicker">Hall of Fame · Player Telemetry</span>' +
              '<h1 class="sa-title">Stats &amp; 3D Trophy Room</h1>' +
            '</div>' +
          '</div>' +
          '<div class="sa-header-tabs">' +
            '<button type="button" class="sa-tab-btn' + (activeTab === "overview" ? " is-active" : "") + '" data-sa-tab="overview">RPG Telemetry</button>' +
            '<button type="button" class="sa-tab-btn' + (activeTab === "trophies" ? " is-active" : "") + '" data-sa-tab="trophies">Trophy Room (' + unlockedTotal + '/' + catalog.length + ')' +
              (unclaimed > 0 ? ' <span class="sa-red-dot sa-red-dot--inline">' + unclaimed + '</span>' : '') +
            '</button>' +
            '<button type="button" class="sa-tab-btn" id="sa-snapshot-btn" title="Generate screenshot/print-ready reflection summary card">📸 Growth Snapshot</button>' +
            headerActions +
          '</div>' +
        '</header>' +
        weeklyGoalHtml +
        pinboardHtml +
        (activeTab === "overview" ? overviewHtml : trophiesHtml) +
      '</div>';

    host._saWeakestId = weakest ? weakest.id : "reading";
    host._saIsEmbedded = Boolean(isEmbedded);

    /* Single delegated click listener on stable host so dynamic re-renders never lose clicks */
    if (!host._saDelegated) {
      host._saDelegated = true;
      host.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
        if (!btn || !host.contains(btn)) return;

        if (btn.id === "sa-snapshot-btn") {
          if (window.VCS_GROWTH_SNAPSHOT && typeof window.VCS_GROWTH_SNAPSHOT.open === "function") {
            window.VCS_GROWTH_SNAPSHOT.open();
          }
          return;
        }

        if (btn.hasAttribute("data-v2-goal-hub")) {
          var hub = btn.getAttribute("data-v2-goal-hub");
          closeStatsModal();
          if (hub === "geo" && window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.open === "function") {
            window.VCS_GEO_ZONE.open();
          } else if (hub === "exp") {
            window.location.href = "pets.html?tab=exp";
          } else if (hub === "pz") {
            var pzBtn = document.getElementById("sh-tab-pz");
            if (pzBtn) pzBtn.click();
            else window.location.href = "index.html?hub=pz";
          } else if (hub === "decks") {
            var dkBtn = document.getElementById("sh-tab-decks");
            if (dkBtn) dkBtn.click();
            else window.location.href = "index.html?hub=decks";
          } else {
            if ((window.location.pathname || "").toLowerCase().indexOf("pets.html") !== -1) {
              window.location.href = "index.html";
            }
          }
          return;
        }

        if (btn.hasAttribute("data-sa-tab")) {
          activeTab = btn.getAttribute("data-sa-tab");
          renderOverlayBody(host, host._saIsEmbedded);
          return;
        }
        if (btn.id === "sa-close-btn") {
          closeStatsModal();
          return;
        }
        if (btn.id === "sa-back-skills-btn") {
          var onPets = (window.location.pathname || "").toLowerCase().indexOf("pets.html") !== -1;
          closeStatsModal();
          if (onPets) window.location.href = "index.html";
          return;
        }
        if (btn.id === "sa-weakest-cta") {
          jumpToWeakestDomain(host._saWeakestId || "reading");
          return;
        }
        if (btn.hasAttribute("data-sa-claim")) {
          claimAwardBonus(btn.getAttribute("data-sa-claim"), btn);
        }
      });
    }

    if (activeTab === "overview") animateOdometers(host);

    if (!isQuietMotion()) {
      host.querySelectorAll(".sa-award-card.is-unlocked").forEach(function (card) {
        card.addEventListener("mousemove", function (ev) {
          var rect = card.getBoundingClientRect();
          var rx = ((ev.clientY - rect.top) / rect.height - 0.5) * -14;
          var ry = ((ev.clientX - rect.left) / rect.width - 0.5) * 14;
          card.style.transform = "rotateX(" + rx.toFixed(1) + "deg) rotateY(" + ry.toFixed(1) + "deg) translateY(-3px)";
        });
        card.addEventListener("mouseleave", function () { card.style.transform = ""; });
      });
    }
  }

  function renderEmbedded(hostEl, subTab) {
    if (!hostEl) return;
    embeddedHostEl = hostEl;
    store = loadStore();
    if (subTab === "overview" || subTab === "trophies") activeTab = subTab;
    hostEl.classList.add("sa-embedded-host");
    renderOverlayBody(hostEl, true);
  }

  function getSummary() {
    var s = loadStore();
    var catalog = getAwardCatalog();
    var aw = (s && s.awards) || {};
    var keys = Object.keys(aw);
    var unclaimed = keys.filter(function (k) { return aw[k] && !aw[k].claimed; }).length;
    return {
      unlocked: keys.length,
      total: catalog.length,
      unclaimed: unclaimed
    };
  }

  function ensureOverlayDom() {
    if (overlayEl) return;
    overlayEl = document.createElement("div");
    overlayEl.id = "sa-overlay";
    overlayEl.className = "sa-overlay";
    overlayEl.hidden = true;
    overlayEl.setAttribute("role", "dialog");
    overlayEl.setAttribute("aria-modal", "true");
    overlayEl.setAttribute("aria-label", "Stats and 3D Trophy Room");

    var rimRaf = null;
    overlayEl.addEventListener("mousemove", function (ev) {
      if (isQuietMotion() || rimRaf) return;
      rimRaf = requestAnimationFrame(function () {
        rimRaf = null;
        if (!overlayEl) return;
        overlayEl.querySelectorAll(".sa-glass").forEach(function (panel) {
          var r = panel.getBoundingClientRect();
          panel.style.setProperty("--sa-mx", Math.round(ev.clientX - r.left) + "px");
          panel.style.setProperty("--sa-my", Math.round(ev.clientY - r.top) + "px");
        });
      });
    });

    document.body.appendChild(overlayEl);
  }

  function isStatsUrlActive() {
    var hash = (window.location.hash || "").toLowerCase();
    var ov = (new URLSearchParams(window.location.search || "").get("overlay") || "").toLowerCase();
    return hash === "#trophies" || hash === "#stats" || ov === "stats" || ov === "trophies";
  }

  function cleanStatsUrl() {
    try {
      var u = new URL(window.location.href);
      var changed = false;
      var h = (u.hash || "").toLowerCase();
      if (h === "#trophies" || h === "#stats") { u.hash = ""; changed = true; }
      var ov = (u.searchParams.get("overlay") || "").toLowerCase();
      if (ov === "stats" || ov === "trophies") { u.searchParams.delete("overlay"); changed = true; }
      if (changed) window.history.replaceState(null, "", u.pathname + u.search + u.hash);
    } catch (e) { /* ignore */ }
  }

  function openStatsModal(tabName, opts) {
    var o = opts || {};
    store = loadStore();
    ensureOverlayDom();
    if (tabName === "overview" || tabName === "trophies") activeTab = tabName;
    isOpen = true;
    overlayEl.hidden = false;
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock(true);
    } else if (document.body) {
      document.body.style.overflow = "hidden";
    }
    if (!o.fromHistory && window.history && typeof window.history.pushState === "function") {
      try {
        if (!isStatsUrlActive()) {
          var u = new URL(window.location.href);
          u.hash = "#trophies";
          window.history.pushState({ vcsOverlay: "stats" }, "", u.pathname + u.search + u.hash);
        }
      } catch (e) { /* ignore */ }
    }
    renderOverlayBody(overlayEl, false);
    requestAnimationFrame(function () {
      if (overlayEl) overlayEl.classList.add("is-open");
    });
  }

  function closeStatsModal(opts) {
    var o = opts || {};
    isOpen = false;
    if (overlayEl) {
      overlayEl.classList.remove("is-open");
      overlayEl.hidden = true;
    }
    if (!o.fromHistory) cleanStatsUrl();
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock();
    } else if (document.body) {
      document.body.style.overflow = "";
    }
    if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.onModalClosed === "function") {
      window.VCS_NOTIFY.onModalClosed("sa-stats");
    }
  }

  /* ------------------------------------------------------------------------
     9. MOUNT ENTRY TRIGGERS (TRAINING MISSIONS CHAMBER + LIVE RED DOTS & BADGES)
     ------------------------------------------------------------------------ */
  function updateAllRedDots() {
    var count = getUnclaimedAwardCount();
    var sum = getSummary();
    document.querySelectorAll("[data-sa-red-dot]").forEach(function (dot) {
      if (count > 0) {
        dot.textContent = count > 9 ? "9+" : String(count);
        dot.hidden = false;
      } else {
        dot.hidden = true;
      }
    });
    var stripBtn = document.getElementById("sa-strip-trigger");
    if (stripBtn) {
      stripBtn.title = count > 0
        ? (count === 1 ? "1 trophy reward ready to claim (" + sum.unlocked + "/" + sum.total + " unlocked)" : count + " trophy rewards ready to claim (" + sum.unlocked + "/" + sum.total + " unlocked)")
        : "Open Stats & 3D Trophy Room (" + sum.unlocked + "/" + sum.total + " unlocked)";
    }
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncHeaderTrophies === "function") {
      window.VCS_SHELL.syncHeaderTrophies();
    }
    try {
      window.dispatchEvent(new CustomEvent("vcs:awardschange", { detail: sum }));
    } catch (e) { /* ignore */ }
  }

  function injectEntryTriggers() {
    /* 0. Always-visible "Stats & Trophies" button in Row 2 Arena Launcher strip (visible on EVERY pets.html tab & index.html!) */
    var stripHost = document.getElementById("vcs-arena-launchers");
    if (stripHost && !document.getElementById("sa-strip-trigger")) {
      var stripBtn = document.createElement("button");
      stripBtn.type = "button";
      stripBtn.id = "sa-strip-trigger";
      stripBtn.className = "vcs-dest-tab sa-strip-trigger";
      stripBtn.setAttribute("aria-label", "Open Stats and 3D Trophy Room");
      stripBtn.innerHTML = ICONS.trophy + '<span>Stats &amp; Trophies</span><span class="sa-red-dot" data-sa-red-dot hidden></span>';
      stripBtn.addEventListener("click", function () { openStatsModal("overview"); });
      stripHost.appendChild(stripBtn);
    }

    /* 1. Glowing "Stats & Trophies" button inside Training Missions Hub */
    var ezRankCard = document.querySelector("#ez-command-chamber .ez-rank-card");
    if (ezRankCard && !document.getElementById("sa-exp-trigger")) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "sa-exp-trigger";
      btn.className = "sa-trigger-btn";
      btn.style.width = "100%";
      btn.style.marginTop = "0.45rem";
      btn.innerHTML = ICONS.trophy + '<span>Stats &amp; Trophies</span><span class="sa-red-dot" data-sa-red-dot hidden></span>';
      btn.addEventListener("click", function () { openStatsModal("overview"); });
      ezRankCard.appendChild(btn);
    }

    /* 2. Compact trigger inside Standards Training Arena filter panel (pets.html?tab=exp) */
    var expLeft = document.querySelector("#view-exp .exp-left-panel");
    if (expLeft && !document.getElementById("sa-exp-arena-trigger")) {
      var btn2 = document.createElement("button");
      btn2.type = "button";
      btn2.id = "sa-exp-arena-trigger";
      btn2.className = "sa-trigger-btn";
      btn2.style.width = "100%";
      btn2.innerHTML = ICONS.trophy + '<span>Stats &amp; Trophies</span><span class="sa-red-dot" data-sa-red-dot hidden></span>';
      btn2.addEventListener("click", function () { openStatsModal("overview"); });
      expLeft.appendChild(btn2);
    }

    /* 3. Sync unified header Trophies tab badge & Level/XP counter */
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncHeaderTrophies === "function") {
      window.VCS_SHELL.syncHeaderTrophies();
    }

    updateAllRedDots();
  }

  /* ------------------------------------------------------------------------
     10. TEACHER ANALYTICS SNAPSHOT & CSV EXPORT HELPERS (PART 4)
     ------------------------------------------------------------------------ */
  function extractStudentRow(normId, doc) {
    var d = doc || {};
    var p = d.progress || {};
    var st = p.stats || {};
    var aw = p.awards || {};
    var gz = p.geoZone || {};

    var tc = Number(st.totalCorrect) || 0;
    var tw = Number(st.totalWrong) || 0;
    var acc = (tc + tw) > 0 ? Math.round((tc / (tc + tw)) * 1000) / 10 : 0;
    var skillsDone = Array.isArray(p.completedSkills)
      ? p.completedSkills.length
      : Object.keys((p.coreProfile && p.coreProfile.verifiedSkills) || {}).length;
    var geoLit = Object.keys(gz.conquered || {}).length;
    var geoPct = Math.round((geoLit / 45) * 100);
    var trophiesCount = Object.keys(aw).length;

    /* Anti-Guessing Alerts: flag any skill/zone with >= 3 wrong attempts before passing */
    var flags = [];
    var items = st.itemAttempts || {};
    Object.keys(items).forEach(function (k) {
      var it = items[k];
      if (it && ((it.wrongBeforePass || 0) >= 3 || (!it.passed && (it.wrongTotal || 0) >= 3))) {
        flags.push({
          id: k,
          label: it.label || k,
          zone: it.zone || "general",
          wrongBeforePass: Math.max(it.wrongBeforePass || 0, it.wrongTotal || 0)
        });
      }
    });

    var lastMs = Number(st.lastActive) ||
      (d.updatedAt && typeof d.updatedAt.toMillis === "function" ? d.updatedAt.toMillis() : Number(d.updatedAt) || 0);

    return {
      normId: normId,
      nickname: d.displayName || normId,
      lastActiveMs: lastMs,
      lastActiveStr: lastMs ? new Date(lastMs).toLocaleString() : "—",
      activeSeconds: Number(st.activeSeconds) || 0,
      activeTimeStr: formatActiveTime(st.activeSeconds || 0),
      accuracyPct: acc,
      totalCorrect: tc,
      totalWrong: tw,
      ratioStr: tc + " / " + tw,
      firstTryPasses: Number(st.firstTryPasses) || 0,
      multiTryPasses: Number(st.multiTryPasses) || 0,
      skillsDone: skillsDone,
      geoPct: geoPct,
      trophiesCount: trophiesCount,
      guessingFlags: flags
    };
  }

  function buildCsvFromRows(rows) {
    function csvCell(v) {
      var s = String(v == null ? "" : v);
      if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
      return s;
    }
    var headers = [
      "Nickname", "Last Active", "Active Time", "Active Seconds",
      "Accuracy %", "Correct", "Wrong", "First-Try Passes", "Multi-Try Passes",
      "Skills Completed", "GEO Conquest %", "Trophies Earned", "Guessing Alerts"
    ];
    var lines = [headers.map(csvCell).join(",")];
    (rows || []).forEach(function (r) {
      var flagStr = (r.guessingFlags || []).map(function (f) { return f.label + " (" + f.wrongBeforePass + " wrong)"; }).join("; ");
      lines.push([
        r.nickname, r.lastActiveStr, r.activeTimeStr, r.activeSeconds,
        r.accuracyPct + "%", r.totalCorrect, r.totalWrong, r.firstTryPasses, r.multiTryPasses,
        r.skillsDone, r.geoPct + "%", r.trophiesCount, flagStr || "None"
      ].map(csvCell).join(","));
    });
    return lines.join("\r\n");
  }

  function downloadRosterCsv(rows) {
    var csv = buildCsvFromRows(rows);
    var filename = "vcs_stats_" + getLocalDateKey() + ".csv";
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 250);
    return filename;
  }

  /* ------------------------------------------------------------------------
     11. BOOT, EXTERNAL SYNC REFRESH & ESCAPE KEY
     ------------------------------------------------------------------------ */
  function refreshFromSync() {
    store = loadStore();
    evaluateAllAwards(true);
    updateAllRedDots();
    if (isOpen && overlayEl) renderOverlayBody(overlayEl, false);
    if (embeddedHostEl && !embeddedHostEl.hidden && document.body.contains(embeddedHostEl)) {
      renderOverlayBody(embeddedHostEl, true);
    }
  }

  function init() {
    store = loadStore();
    try {
      if (!sessionStorage.getItem(SESSION_FLAG_KEY)) {
        sessionStorage.setItem(SESSION_FLAG_KEY, "1");
        store.stats.sessionsCount = (store.stats.sessionsCount || 0) + 1;
        store.stats.lastActive = Date.now();
        persistStore(false);
      }
    } catch (e) { /* ignore */ }

    startActiveHeartbeat();
    window.addEventListener("vcs:telemetry", handleTelemetryEvent);
    window.addEventListener("vcs:state-changed", function (ev) {
      if (ev && ev.detail && ev.detail.source === "stats-awards") return;
      refreshFromSync();
      setTimeout(injectEntryTriggers, 120);
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && isOpen) {
        ev.preventDefault();
        closeStatsModal();
      }
    });

    window.addEventListener("popstate", function () {
      if (isStatsUrlActive()) {
        if (!isOpen) openStatsModal("trophies", { fromHistory: true });
      } else if (isOpen) {
        closeStatsModal({ fromHistory: true });
      }
    });

    injectEntryTriggers();
    setTimeout(injectEntryTriggers, 350);
    setTimeout(injectEntryTriggers, 1100);
    if (isStatsUrlActive()) {
      setTimeout(function () { openStatsModal("trophies", { fromHistory: true }); }, 140);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    open: openStatsModal,
    close: closeStatsModal,
    renderEmbedded: renderEmbedded,
    getSummary: getSummary,
    refresh: refreshFromSync,
    flushActiveSeconds: flushActiveSeconds,
    getStore: function () { return loadStore(); },
    getUnclaimedCount: getUnclaimedAwardCount,
    formatActiveTime: formatActiveTime,
    extractStudentRow: extractStudentRow,
    buildCsvFromRows: buildCsvFromRows,
    downloadRosterCsv: downloadRosterCsv,
    getHeartbeatInfo: function () {
      return {
        pendingActiveSec: pendingActiveSec,
        sessionActiveSec: sessionActiveSec,
        idleMs: Date.now() - lastInteractionMs,
        isIdlePaused: document.hidden || (Date.now() - lastInteractionMs > IDLE_LIMIT_MS)
      };
    }
  };
})();
