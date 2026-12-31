/* ==========================================================================
   VCS AUTOMATIC CONTENT ROTATION & GAMIFICATION ENGINE (Phase 2)
   Zero-maintenance client-side automation powered by `site-schedule.json`:
     1. Calendar-Based Daily Rotation (midnight reset): Featured Project Zero
        routine, GEO Zone challenge, and Quick Check warm-up.
     2. No-Repeat Shuffling (`vcs_seen_bank_v1`): Prioritizes unseen Study Deck
        cards and Training Missions / Quick Check items on each student's device.
     3. Scheduled Content Drops (`releaseDate: "YYYY-MM-DD"`): Automatically
        unlocks pre-loaded curriculum items on the exact calendar date.
     4. Auto-Rotating "Boss of the Week", Double EXP Weekends / Bonus Event
        banners, and Weekly Featured Goals in the Stats & Trophy Room.
   ========================================================================== */
window.VCS_ROTATION = (function () {
  "use strict";

  var SEEN_STORAGE_KEY = "vcs_seen_bank_v1";

  /* Synchronous fallback defaults (overridden seamlessly when site-schedule.json loads) */
  var schedule = {
    automation: {
      dailyRotation: true,
      noRepeatShuffle: true,
      scheduledDrops: true,
      bossOfTheWeek: true,
      doubleExpWeekends: true,
      bonusEvents: true,
      weeklyFeaturedGoal: true
    },
    bossOfTheWeek: {
      epochMonday: "2026-01-05",
      bonusCoinPct: 50,
      bonusXpPct: 50,
      overrideBossId: ""
    },
    bonusEvents: {
      weekendDoubleExp: {
        enabled: true,
        multiplier: 2.0,
        title: "Double EXP Weekend!",
        subtitle: "All Training Missions answers award 2x XP all Saturday & Sunday."
      },
      scheduledEvents: []
    },
    weeklyGoals: [
      {
        id: "goal-geo-explorer",
        hub: "geo",
        badgeId: "rib-map-explorer",
        title: "GEO Zone Cartographer Week",
        desc: "Illuminate 5 nations on the Equal Earth World Map to unlock the Map Explorer Ribbon!",
        ctaLabel: "Open GEO Zone →"
      },
      {
        id: "goal-pz-thinker",
        hub: "pz",
        badgeId: "rib-balanced",
        title: "Project Zero Thinking Week",
        desc: "Try today's featured Harvard Project Zero routine and score across 3 study domains.",
        ctaLabel: "Open Project Zero →"
      },
      {
        id: "goal-decks-speed",
        hub: "decks",
        badgeId: "med-speed-match",
        title: "Study Decks Speed-Match Week",
        desc: "Clear any Social Studies Timed Match board under 25 seconds for the Lightning Matcher Medal!",
        ctaLabel: "Open Study Decks →"
      },
      {
        id: "goal-skills-streak",
        hub: "core",
        badgeId: "rib-sharp-eye",
        title: "Skills Hub Precision Week",
        desc: "Chain 5 careful, accurate Quick Check answers in a row to claim the Sharp Eye Ribbon!",
        ctaLabel: "Explore Skills Hub →"
      },
      {
        id: "goal-exp-focus",
        hub: "missions",
        badgeId: "rib-15m-scholar",
        title: "Standards Mastery Focus Week",
        desc: "Log 15 active minutes of thoughtful study in Training Missions to unlock the 15-Minute Scholar Ribbon!",
        ctaLabel: "Enter Training Missions →"
      }
    ],
    scheduledDrops: {
      enabled: true,
      previewFutureItemsForTeacher: false
    }
  };

  /* ------------------------------------------------------------------------
     1. DETERMINISTIC CALENDAR HELPERS (LOCAL MIDNIGHT SYNC)
     ------------------------------------------------------------------------ */
  function getTodayKey(dateObj) {
    var d = dateObj || new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function hashString(str) {
    var h = 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  }

  function getWeekIndex(dateObj) {
    var d = dateObj || new Date();
    var epochParts = String((schedule.bossOfTheWeek && schedule.bossOfTheWeek.epochMonday) || "2026-01-05").split("-");
    var epoch = new Date(Number(epochParts[0]) || 2026, (Number(epochParts[1]) || 1) - 1, Number(epochParts[2]) || 5);
    var localMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var diffDays = Math.floor((localMidnight.getTime() - epoch.getTime()) / 86400000);
    return Math.max(0, Math.floor(diffDays / 7));
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     2. SCHEDULED CONTENT DROPS (`releaseDate: "YYYY-MM-DD"`)
     ------------------------------------------------------------------------ */
  function isReleased(item, dateObj) {
    if (!item || !item.releaseDate) return true;
    if (schedule.automation && schedule.automation.scheduledDrops === false) return true;
    if (schedule.scheduledDrops && schedule.scheduledDrops.enabled === false) return true;
    var today = getTodayKey(dateObj);
    return String(item.releaseDate) <= today;
  }

  function filterReleased(items, dateObj) {
    if (!Array.isArray(items)) return [];
    return items.filter(function (it) { return isReleased(it, dateObj); });
  }

  /* ------------------------------------------------------------------------
     3. NO-REPEAT SHUFFLING (PER-DEVICE SEEN TRACKING)
     ------------------------------------------------------------------------ */
  function loadSeenMap() {
    try {
      var raw = localStorage.getItem(SEEN_STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveSeenMap(map) {
    try {
      localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify(map));
    } catch (e) { /* ignore quota */ }
  }

  function markSeen(bankKey, itemId) {
    if (!bankKey || !itemId) return;
    if (schedule.automation && schedule.automation.noRepeatShuffle === false) return;
    var map = loadSeenMap();
    if (!Array.isArray(map[bankKey])) map[bankKey] = [];
    if (map[bankKey].indexOf(itemId) === -1) {
      map[bankKey].push(itemId);
      if (map[bankKey].length > 260) map[bankKey] = map[bankKey].slice(-200);
      saveSeenMap(map);
    }
  }

  function shuffleCopy(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }

  /**
   * Returns a shuffled array prioritizing unseen items before repeating.
   * Automatically resets the seen list for `bankKey` once all items have been seen.
   */
  function pickUnseen(bankKey, items, getIdFn) {
    var released = filterReleased(items);
    if (!released.length) return [];
    if (schedule.automation && schedule.automation.noRepeatShuffle === false) {
      return shuffleCopy(released);
    }
    var idOf = typeof getIdFn === "function"
      ? getIdFn
      : function (x, idx) { return (x && (x.id || x.term)) || String(idx); };

    var map = loadSeenMap();
    var seenList = Array.isArray(map[bankKey]) ? map[bankKey] : [];
    var seenSet = {};
    seenList.forEach(function (id) { seenSet[id] = true; });

    var unseen = [];
    var seen = [];
    released.forEach(function (item, idx) {
      if (seenSet[idOf(item, idx)]) seen.push(item);
      else unseen.push(item);
    });

    if (!unseen.length && seen.length) {
      /* All items seen once — reset cycle cleanly for fresh round */
      map[bankKey] = [];
      saveSeenMap(map);
      return shuffleCopy(released);
    }
    return shuffleCopy(unseen).concat(shuffleCopy(seen));
  }

  /* ------------------------------------------------------------------------
     4. DAILY SPOTLIGHTS, BOSS OF THE WEEK, BONUS EVENTS & WEEKLY GOALS
     ------------------------------------------------------------------------ */
  function getBossOfTheWeek(dateObj) {
    if (schedule.automation && schedule.automation.bossOfTheWeek === false) return null;
    var bosses = (window.VCS_BOSS_DATA && Array.isArray(window.VCS_BOSS_DATA.BOSSES))
      ? window.VCS_BOSS_DATA.BOSSES
      : [];
    if (!bosses.length) return null;

    var cfg = schedule.bossOfTheWeek || {};
    var chosen = null;
    if (cfg.overrideBossId) {
      chosen = bosses.find(function (b) { return b.id === cfg.overrideBossId; }) || null;
    }
    if (!chosen) {
      var wk = getWeekIndex(dateObj);
      chosen = bosses[wk % bosses.length];
    }
    return {
      boss: chosen,
      weekIndex: getWeekIndex(dateObj),
      bonusCoinPct: Number(cfg.bonusCoinPct) || 50,
      bonusXpPct: Number(cfg.bonusXpPct) || 50
    };
  }

  function getActiveBonusEvent(dateObj) {
    if (schedule.automation && schedule.automation.bonusEvents === false) return null;
    var d = dateObj || new Date();
    var today = getTodayKey(d);
    var cfg = schedule.bonusEvents || {};

    /* 1. Check dated scheduled events first */
    var events = Array.isArray(cfg.scheduledEvents) ? cfg.scheduledEvents : [];
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (ev && ev.startDate && ev.endDate && today >= ev.startDate && today <= ev.endDate) {
        return {
          active: true,
          id: ev.id || "scheduled-event",
          title: ev.title || "Bonus EXP Event!",
          subtitle: ev.subtitle || "Extra XP active across Training Missions today.",
          multiplier: Math.max(1, Number(ev.multiplier) || 2),
          badge: ev.badge || (String(ev.multiplier || 2) + "x EVENT"),
          kind: "scheduled"
        };
      }
    }

    /* 2. Check automatic Double EXP Weekends (Saturday = 6, Sunday = 0) */
    var dow = d.getDay();
    var wknd = cfg.weekendDoubleExp || {};
    if (
      (schedule.automation && schedule.automation.doubleExpWeekends !== false) &&
      wknd.enabled !== false &&
      (dow === 0 || dow === 6)
    ) {
      return {
        active: true,
        id: "weekend-double-exp",
        title: wknd.title || "Double EXP Weekend!",
        subtitle: wknd.subtitle || "All Training Missions answers award 2x XP all Saturday & Sunday.",
        multiplier: Math.max(1, Number(wknd.multiplier) || 2),
        badge: "2x WEEKEND",
        kind: "weekend"
      };
    }

    return null;
  }

  function getWeeklyFeaturedGoal(dateObj) {
    if (schedule.automation && schedule.automation.weeklyFeaturedGoal === false) return null;
    var goals = Array.isArray(schedule.weeklyGoals) ? schedule.weeklyGoals : [];
    if (!goals.length) return null;
    var wk = getWeekIndex(dateObj);
    return goals[wk % goals.length];
  }

  function getDailySpotlights(dateObj) {
    var today = getTodayKey(dateObj);

    /* 1. Featured Harvard Project Zero Thinking Routine */
    var pzList = filterReleased((window.VCS_PZ_ROUTINES && window.VCS_PZ_ROUTINES.ROUTINES) || [], dateObj);
    var pzRoutine = pzList.length ? pzList[hashString("pz:" + today) % pzList.length] : null;

    /* 2. Featured GEO Zone Challenge */
    var geoModes = (window.VCS_GEO_DATA && Array.isArray(window.VCS_GEO_DATA.MODES)) ? window.VCS_GEO_DATA.MODES : [];
    var geoMode = geoModes.length ? geoModes[hashString("geo-mode:" + today) % geoModes.length] : null;
    var geoCountries = (window.VCS_GEO_DATA && Array.isArray(window.VCS_GEO_DATA.COUNTRIES)) ? window.VCS_GEO_DATA.COUNTRIES : [];
    var geoCountry = geoCountries.length ? geoCountries[hashString("geo-c:" + today) % geoCountries.length] : null;

    /* 3. Featured Quick Check Warm-Up */
    var skills = filterReleased((window.VCS_SKILLS_DATA && window.VCS_SKILLS_DATA.skills) || [], dateObj);
    var quickSkill = skills.length ? skills[hashString("qc:" + today) % skills.length] : null;

    return {
      dateKey: today,
      pzRoutine: pzRoutine,
      geoMode: geoMode,
      geoCountry: geoCountry,
      quickSkill: quickSkill,
      bossOfTheWeek: getBossOfTheWeek(dateObj),
      bonusEvent: getActiveBonusEvent(dateObj),
      weeklyGoal: getWeeklyFeaturedGoal(dateObj)
    };
  }

  /* ------------------------------------------------------------------------
     5. MOUNT COMPACT "TODAY'S ROTATION" STRIP (INDEX.HTML) & EXP EVENT BANNER
     ------------------------------------------------------------------------ */
  function mountDailyRotationStrip() {
    if (schedule.automation && schedule.automation.dailyRotation === false) return;
    var gradeSections = document.getElementById("grade-sections");
    if (!gradeSections) return;

    var existing = document.getElementById("v2-daily-strip");
    var spot = getDailySpotlights();
    if (!spot.pzRoutine && !spot.geoMode && !spot.quickSkill) return;

    if (!existing) {
      existing = document.createElement("div");
      existing.id = "v2-daily-strip";
      existing.className = "v2-daily-strip";
      existing.setAttribute("role", "region");
      existing.setAttribute("aria-label", "Today's Class Spotlights");
      gradeSections.insertBefore(existing, gradeSections.firstChild);
    }

    var pills = [];
    if (spot.quickSkill) {
      pills.push(
        '<button type="button" class="v2-spot-pill v2-spot-pill--qc" data-v2-act="daily-qc" data-skill-id="' + esc(spot.quickSkill.id) + '" title="Launch today\'s featured Quick Check warm-up">' +
          '<span class="v2-spot-tag">Daily Warm-Up</span>' +
          '<span class="v2-spot-label">' + esc(spot.quickSkill.title) + '</span>' +
        '</button>'
      );
    }
    if (spot.pzRoutine) {
      pills.push(
        '<button type="button" class="v2-spot-pill v2-spot-pill--pz" data-v2-act="daily-pz" data-pz-id="' + esc(spot.pzRoutine.id || spot.pzRoutine.name) + '" title="Open today\'s featured Harvard Project Zero routine">' +
          '<span class="v2-spot-tag">Daily PZ</span>' +
          '<span class="v2-spot-label">' + esc(spot.pzRoutine.name) + '</span>' +
        '</button>'
      );
    }
    if (spot.geoMode) {
      pills.push(
        '<button type="button" class="v2-spot-pill v2-spot-pill--geo" data-v2-act="daily-geo" title="Launch today\'s featured GEO Zone challenge">' +
          '<span class="v2-spot-tag">Daily GEO</span>' +
          '<span class="v2-spot-label">' + esc(spot.geoMode.title) + (spot.geoCountry ? ' · ' + esc(spot.geoCountry.name) : '') + '</span>' +
        '</button>'
      );
    }
    if (spot.bossOfTheWeek && spot.bossOfTheWeek.boss) {
      pills.push(
        '<button type="button" class="v2-spot-pill v2-spot-pill--boss" data-v2-act="weekly-boss" title="Challenge this week\'s featured VCS Staff Boss (+50% Bonus!)">' +
          '<span class="v2-spot-tag">Boss of the Week</span>' +
          '<span class="v2-spot-label">' + esc(spot.bossOfTheWeek.boss.name) + ' (+' + spot.bossOfTheWeek.bonusXpPct + '%)</span>' +
        '</button>'
      );
    }

    existing.innerHTML =
      '<div class="v2-daily-head">' +
        '<span class="v2-daily-kicker">Today · ' + esc(spot.dateKey) + '</span>' +
        (spot.bonusEvent
          ? '<a class="v2-event-chip" href="index.html#missions" title="' + esc(spot.bonusEvent.subtitle) + '">' + esc(spot.bonusEvent.badge) + ': ' + esc(spot.bonusEvent.title) + '</a>'
          : '') +
      '</div>' +
      '<div class="v2-daily-pills">' + pills.join("") + '</div>';

    if (!existing._v2Bound) {
      existing._v2Bound = true;
      existing.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("[data-v2-act]") : null;
        if (!btn) return;
        var act = btn.getAttribute("data-v2-act");
        if (act === "daily-qc") {
          var sid = btn.getAttribute("data-skill-id");
          var coreTab = document.getElementById("sh-tab-core");
          if (coreTab) coreTab.click();
          var card = document.querySelector('.skill-item[data-id="' + sid + '"]');
          if (card) {
            /* Switch to 'All' grade if card is currently hidden by grade filter */
            if (card.classList.contains("is-hidden")) {
              var allGradeBtn = document.getElementById("grade-btn-all");
              if (allGradeBtn) allGradeBtn.click();
            }
            card.open = true;
            card.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          return;
        }
        if (act === "daily-pz") {
          var pzTab = document.getElementById("sh-tab-pz");
          if (pzTab) pzTab.click();
          return;
        }
        if (act === "daily-geo") {
          if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.open === "function") {
            window.VCS_GEO_ZONE.open();
          }
          return;
        }
        if (act === "weekly-boss") {
          if (window.VCS_BOSS_ARENA && typeof window.VCS_BOSS_ARENA.open === "function") {
            window.VCS_BOSS_ARENA.open();
          }
        }
      });
    }
  }

  function mountExpBonusBanner() {
    var expView = document.getElementById("view-exp");
    if (!expView) return;
    var existing = document.getElementById("v2-exp-bonus-banner");
    var ev = getActiveBonusEvent();
    if (!ev) {
      if (existing) existing.remove();
      return;
    }
    if (!existing) {
      existing = document.createElement("div");
      existing.id = "v2-exp-bonus-banner";
      existing.className = "v2-exp-bonus-banner";
      existing.setAttribute("role", "status");
      var arena = expView.querySelector(".exp-arena");
      if (arena && arena.parentNode) arena.parentNode.insertBefore(existing, arena);
      else expView.insertBefore(existing, expView.firstChild);
    }
    existing.innerHTML =
      '<span class="v2-exp-bonus-badge">' + esc(ev.badge) + '</span>' +
      '<div class="v2-exp-bonus-copy">' +
        '<strong>' + esc(ev.title) + '</strong> ' +
        '<span>' + esc(ev.subtitle) + '</span>' +
      '</div>';
  }

  /* Schedule automatic midnight refresh so daily spotlights roll over cleanly */
  function scheduleMidnightReset() {
    var now = new Date();
    var nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2);
    var ms = Math.max(5000, nextMidnight.getTime() - now.getTime());
    setTimeout(function () {
      mountDailyRotationStrip();
      mountExpBonusBanner();
      try {
        window.dispatchEvent(new CustomEvent("vcs:midnight-reset", { detail: { dateKey: getTodayKey() } }));
      } catch (e) { /* ignore */ }
      scheduleMidnightReset();
    }, ms);
  }

  function loadScheduleFile() {
    if (typeof fetch !== "function") return;
    fetch("site-schedule.json?v=1", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || typeof data !== "object") return;
        schedule = Object.assign({}, schedule, data);
        mountDailyRotationStrip();
        mountExpBonusBanner();
        try {
          window.dispatchEvent(new CustomEvent("vcs:schedule-loaded", { detail: { schedule: schedule } }));
        } catch (e) { /* ignore */ }
      })
      .catch(function () { /* offline or file:// fallback already active */ });
  }

  function init() {
    mountDailyRotationStrip();
    mountExpBonusBanner();
    loadScheduleFile();
    scheduleMidnightReset();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    setTimeout(init, 60);
  }

  return {
    getSchedule: function () { return schedule; },
    getTodayKey: getTodayKey,
    getWeekIndex: getWeekIndex,
    isReleased: isReleased,
    filterReleased: filterReleased,
    markSeen: markSeen,
    pickUnseen: pickUnseen,
    getDailySpotlights: getDailySpotlights,
    getBossOfTheWeek: getBossOfTheWeek,
    getActiveBonusEvent: getActiveBonusEvent,
    getWeeklyFeaturedGoal: getWeeklyFeaturedGoal,
    refresh: function () {
      mountDailyRotationStrip();
      mountExpBonusBanner();
    }
  };
})();
