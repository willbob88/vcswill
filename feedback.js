/* ==========================================================================
   VCS MATERIAL FEEDBACK, DOPAMINE & OPERANT CONDITIONING ENGINE
   Powers vibrant Material ripples, colorful "+1" floating feedback, starburst
   confetti, multi-area motivational milestones, haptics, and White+Black Hat
   operant conditioning schedules across both Skills Hub and Pet Arena.
   ========================================================================== */
window.VCS_FEEDBACK = (function () {
  "use strict";

  var CALM_KEY = "vcswill_calm_mode_v1";
  var VR_MISS_KEY = "vcswill_vr_misses_v2";
  var HUB_BANK_KEY = "vcswill_hub_coins_v1";
  var HUB_EXPLORE_KEY = "vcswill_hub_explored_v2";

  var systemReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var calmMode = false;

  try {
    calmMode = localStorage.getItem(CALM_KEY) === "1";
  } catch (e) {
    calmMode = false;
  }

  var HAPTICS = {
    tap: [10],
    select: [12],
    reward: [14, 24, 20],
    milestone: [16, 22, 18, 22, 34],
    curiosity: [18, 20, 18, 20, 38],
    crit: [24, 18, 36],
    gentleMiss: [12, 24, 10]
  };

  var PALETTES = {
    hub: ["#10b981", "#f59e0b", "#3b82f6", "#ec4899", "#8b5cf6", "#14b8a6"],
    reading: ["#10b981", "#34d399", "#059669", "#fbbf24"],
    writing: ["#f97316", "#f43f5e", "#fbbf24", "#fb7185"],
    thinking: ["#3b82f6", "#8b5cf6", "#06b6d4", "#a855f7"],
    arcade: ["#f59e0b", "#10b981", "#ec4899", "#38bdf8", "#a855f7"],
    success: ["#10b981", "#34d399", "#fbbf24", "#38bdf8"],
    curiosity: ["#f59e0b", "#fde047", "#ec4899", "#a855f7", "#38bdf8"],
    crit: ["#f43f5e", "#f59e0b", "#fde047", "#ffffff", "#fb7185"],
    mythic: ["#c084fc", "#f472b6", "#38bdf8", "#fde047", "#34d399"]
  };

  var TONE_CYCLE = ["emerald", "amber", "cobalt", "coral", "violet", "teal"];
  var toneIdx = 0;

  var CLICK_ENCOURAGEMENTS = [
    "+1 Spark!",
    "+1 Focus!",
    "+1 Curious!",
    "+1 Insight!",
    "+1 Sharp!",
    "+1 Power!",
    "+1 Explorer!",
    "+1 Genius!"
  ];

  var MULTI_AREA_MILESTONES = [
    { count: 3,  coins: 8,  title: "Warm-Up Spark!",      msg: "3 areas explored! Keep clicking to build momentum (+8 Pet Coins)" },
    { count: 6,  coins: 12, title: "Curiosity Explorer!", msg: "6 different areas opened! Your scholar toolkit is growing (+12 Pet Coins)" },
    { count: 10, coins: 18, title: "Momentum Builder!",   msg: "10 areas unlocked! You're connecting reading, writing & thinking (+18 Pet Coins)" },
    { count: 15, coins: 25, title: "VCS Scholar Streak!", msg: "15 areas explored! Unstoppable curiosity — treat your pet (+25 Pet Coins)" },
    { count: 22, coins: 35, title: "Deep Diver!",         msg: "22 areas! You're mastering the whole toolkit (+35 Pet Coins)" },
    { count: 30, coins: 50, title: "Commons Legend!",     msg: "30+ areas explored! Legendary focus & drive (+50 Pet Coins)" }
  ];

  var sessionAreas = {};
  var sessionAreaCount = 0;
  var sessionClickStreak = 0;
  var bannerTimer = null;

  try {
    var savedAreas = JSON.parse(sessionStorage.getItem(HUB_EXPLORE_KEY) || "[]");
    if (Array.isArray(savedAreas)) {
      savedAreas.forEach(function (k) { sessionAreas[k] = true; });
      sessionAreaCount = savedAreas.length;
    }
  } catch (e) {
    /* ignore */
  }

  function isQuiet() {
    return systemReducedMotion || calmMode;
  }

  function isArcadePage() {
    return document.body && document.body.classList.contains("is-arcade");
  }

  function syncCalmBodyClass() {
    if (document.body) {
      document.body.classList.toggle("is-calm-mode", calmMode);
    }
  }

  function setCalmMode(enabled) {
    calmMode = Boolean(enabled);
    try {
      localStorage.setItem(CALM_KEY, calmMode ? "1" : "0");
    } catch (e) {
      /* ignore */
    }
    syncCalmBodyClass();
    return calmMode;
  }

  function isCalmMode() {
    return calmMode;
  }

  function nextTone() {
    var t = TONE_CYCLE[toneIdx % TONE_CYCLE.length];
    toneIdx += 1;
    return t;
  }

  function vibrate(patternName) {
    if (isQuiet()) return;
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(HAPTICS[patternName] || HAPTICS.tap);
      } catch (e) {
        /* ignore */
      }
    }
  }

  function getCoords(event, el) {
    if (event && typeof event.clientX === "number" && (event.clientX !== 0 || event.clientY !== 0)) {
      return { x: event.clientX, y: event.clientY };
    }
    if (el && el.getBoundingClientRect) {
      var rect = el.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }

  /* Material Design Ink Ripple clipped inside the clicked element */
  function spawnMaterialWave(el, event, colorHex) {
    if (isQuiet() || !el || !el.getBoundingClientRect) return;
    var rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return;

    var pos = window.getComputedStyle(el).position;
    if (pos === "static") {
      el.style.position = "relative";
    }
    if (window.getComputedStyle(el).overflow === "visible") {
      el.style.overflow = "hidden";
    }

    var pt = getCoords(event, el);
    var size = Math.max(rect.width, rect.height) * 1.9;
    var wave = document.createElement("span");
    wave.className = "fx-mat-wave";
    wave.style.width = size + "px";
    wave.style.height = size + "px";
    wave.style.left = (pt.x - rect.left - size / 2) + "px";
    wave.style.top = (pt.y - rect.top - size / 2) + "px";
    if (colorHex) {
      wave.style.backgroundColor = colorHex;
    }
    el.appendChild(wave);
    setTimeout(function () {
      if (wave.parentNode) wave.parentNode.removeChild(wave);
    }, 560);
  }

  function spawnRipple(x, y, tone, large) {
    if (isQuiet()) return;
    var ring = document.createElement("span");
    ring.className = "fx-ripple" + (tone ? " fx-ripple--" + tone : "") + (large ? " fx-ripple--lg" : "");
    ring.style.left = x + "px";
    ring.style.top = y + "px";
    document.body.appendChild(ring);
    setTimeout(function () {
      if (ring.parentNode) ring.parentNode.removeChild(ring);
    }, 540);
  }

  function spawnSparks(x, y, count, paletteName) {
    if (isQuiet()) return;
    var colors = PALETTES[paletteName] || (isArcadePage() ? PALETTES.arcade : PALETTES.hub);
    var total = count || (isArcadePage() ? 10 : 7);

    for (var i = 0; i < total; i++) {
      var dot = document.createElement("span");
      dot.className = "fx-spark" + (i % 3 === 0 ? " fx-spark--star" : "");
      var angle = (Math.PI * 2 * i) / total + (Math.random() * 0.45 - 0.22);
      var dist = (isArcadePage() ? 28 : 22) + Math.random() * (total > 12 ? 56 : 24);
      var dx = Math.round(Math.cos(angle) * dist);
      var dy = Math.round(Math.sin(angle) * dist - 8);
      var size = total > 12 ? 6 + Math.round(Math.random() * 5) : 5 + Math.round(Math.random() * 3);

      dot.style.left = x + "px";
      dot.style.top = y + "px";
      dot.style.width = size + "px";
      dot.style.height = size + "px";
      dot.style.backgroundColor = colors[i % colors.length];
      dot.style.setProperty("--fx-dx", dx + "px");
      dot.style.setProperty("--fx-dy", dy + "px");
      document.body.appendChild(dot);

      (function (node) {
        setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 580);
      })(dot);
    }
  }

  function spawnConfetti(targetOrCoords, count, paletteName) {
    if (isQuiet()) return;
    var pt = targetOrCoords && typeof targetOrCoords.x === "number"
      ? targetOrCoords
      : getCoords(null, targetOrCoords);
    var colors = PALETTES[paletteName] || PALETTES.mythic;
    var total = count || 24;

    for (var i = 0; i < total; i++) {
      var piece = document.createElement("span");
      piece.className = "fx-confetti";
      var angle = -Math.PI / 2 + (Math.random() * Math.PI * 1.4 - Math.PI * 0.7);
      var dist = 42 + Math.random() * 88;
      var dx = Math.round(Math.cos(angle) * dist);
      var dy = Math.round(Math.sin(angle) * dist - 18);
      var rot = Math.round(Math.random() * 520 - 260);
      piece.style.left = pt.x + "px";
      piece.style.top = pt.y + "px";
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty("--fx-dx", dx + "px");
      piece.style.setProperty("--fx-dy", dy + "px");
      piece.style.setProperty("--fx-rot", rot + "deg");
      document.body.appendChild(piece);
      (function (node) {
        setTimeout(function () {
          if (node.parentNode) node.parentNode.removeChild(node);
        }, 900);
      })(piece);
    }
  }

  function popElement(el) {
    if (!el || !el.classList || isQuiet()) return;
    el.classList.remove("fx-pop");
    void el.offsetWidth;
    el.classList.add("fx-pop");
    setTimeout(function () {
      el.classList.remove("fx-pop");
    }, 260);
  }

  function floatText(targetOrCoords, text, tone) {
    if (!text) return;
    var pt = targetOrCoords && typeof targetOrCoords.x === "number"
      ? targetOrCoords
      : getCoords(null, targetOrCoords);

    var badge = document.createElement("span");
    var chosenTone = tone || nextTone();
    badge.className = "fx-float fx-float--" + chosenTone;
    badge.textContent = text;
    var jitterX = Math.round(Math.random() * 18 - 9);
    badge.style.left = Math.max(72, Math.min(window.innerWidth - 72, pt.x + jitterX)) + "px";
    badge.style.top = Math.max(28, pt.y - 12) + "px";
    document.body.appendChild(badge);

    setTimeout(function () {
      if (badge.parentNode) badge.parentNode.removeChild(badge);
    }, isQuiet() ? 700 : 1050);
  }

  function showMotivationBanner(title, message, tone) {
    var existing = document.getElementById("vcs-motivation-banner");
    if (!existing) {
      existing = document.createElement("div");
      existing.id = "vcs-motivation-banner";
      existing.className = "fx-motive-banner";
      existing.setAttribute("role", "status");
      existing.setAttribute("aria-live", "polite");
      document.body.appendChild(existing);
    }
    existing.className = "fx-motive-banner is-visible fx-motive-banner--" + (tone || "gold");
    existing.innerHTML =
      '<div class="fx-motive-title">' + title + "</div>" +
      '<div class="fx-motive-msg">' + message + "</div>";

    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () {
      existing.classList.remove("is-visible");
    }, 3800);
  }

  function reward(targetEl, label, tone) {
    var pt = getCoords(null, targetEl);
    vibrate(tone === "crit" ? "crit" : "reward");
    spawnRipple(pt.x, pt.y, tone || "emerald", false);
    spawnSparks(pt.x, pt.y, isArcadePage() ? 12 : 9, tone === "crit" ? "crit" : "success");
    if (label) floatText(pt, label, tone || "emerald");
  }

  function celebrate(targetEl, label) {
    var pt = getCoords(null, targetEl);
    vibrate("milestone");
    spawnRipple(pt.x, pt.y, "gold", true);
    spawnSparks(pt.x, pt.y, 18, "mythic");
    spawnConfetti(pt, 22, "mythic");
    if (label) floatText(pt, label, "gold");
  }

  function curiosityBurst(targetEl, label) {
    var pt = getCoords(null, targetEl);
    vibrate("curiosity");
    spawnRipple(pt.x, pt.y, "violet", true);
    spawnSparks(pt.x, pt.y, 20, "curiosity");
    spawnConfetti(pt, 18, "curiosity");
    if (label) floatText(pt, label, "violet");
  }

  function gentleMiss(targetEl) {
    vibrate("gentleMiss");
    if (targetEl && !isQuiet()) {
      targetEl.classList.remove("fx-nudge");
      void targetEl.offsetWidth;
      targetEl.classList.add("fx-nudge");
      setTimeout(function () {
        targetEl.classList.remove("fx-nudge");
      }, 300);
    }
  }

  /* Variable-Ratio Schedule: 30% surprise jackpot chance, pity guarantee on 4th */
  function rollCuriosityBonus() {
    var misses = 0;
    try {
      misses = parseInt(localStorage.getItem(VR_MISS_KEY), 10) || 0;
    } catch (e) {
      misses = 0;
    }

    var hit = misses >= 3 || Math.random() < 0.30;
    try {
      localStorage.setItem(VR_MISS_KEY, hit ? "0" : String(misses + 1));
    } catch (e) {
      /* ignore */
    }
    return hit;
  }

  /* Bank Scholar Coins earned on Skills Hub for immediate claim in Pet Arena */
  function bankHubCoins(amount) {
    if (!amount || amount <= 0) return getBankedHubCoins();
    var current = getBankedHubCoins() + amount;
    try {
      localStorage.setItem(HUB_BANK_KEY, String(current));
    } catch (e) {
      return current;
    }
    document.dispatchEvent(new CustomEvent("vcs:hubcoins", { detail: { total: current, added: amount } }));
    return current;
  }

  function getBankedHubCoins() {
    try {
      return parseInt(localStorage.getItem(HUB_BANK_KEY), 10) || 0;
    } catch (e) {
      return 0;
    }
  }

  function claimHubCoins() {
    var current = getBankedHubCoins();
    try {
      if (current > 0) localStorage.removeItem(HUB_BANK_KEY);
    } catch (e) {
      return 0;
    }
    return current;
  }

  /* Multi-Area Exploration Tracker for Skills Hub */
  function trackAreaInteraction(areaKey, anchorEl, domainHint, customLabel) {
    sessionClickStreak += 1;
    var isNewArea = false;
    if (areaKey && !sessionAreas[areaKey]) {
      sessionAreas[areaKey] = true;
      sessionAreaCount += 1;
      isNewArea = true;
      try {
        sessionStorage.setItem(HUB_EXPLORE_KEY, JSON.stringify(Object.keys(sessionAreas)));
      } catch (e) {
        /* ignore */
      }
      bankHubCoins(2);
    }

    var tone = domainHint === "reading" ? "emerald"
      : domainHint === "writing" ? "coral"
      : domainHint === "thinking" ? "cobalt"
      : nextTone();

    var pt = getCoords(null, anchorEl);
    var label = customLabel || (isNewArea ? "+1 Explore · +2 Coins" : CLICK_ENCOURAGEMENTS[sessionClickStreak % CLICK_ENCOURAGEMENTS.length]);
    floatText(pt, label, tone);
    spawnSparks(pt.x, pt.y, isNewArea ? 10 : 6, domainHint || "hub");

    if (isNewArea) {
      for (var i = 0; i < MULTI_AREA_MILESTONES.length; i++) {
        var m = MULTI_AREA_MILESTONES[i];
        if (sessionAreaCount === m.count) {
          bankHubCoins(m.coins);
          celebrate(anchorEl, "★ " + m.title + " +" + m.coins + " Coins!");
          showMotivationBanner("★ " + m.title, m.msg, tone);
          break;
        }
      }
    } else if (sessionClickStreak > 0 && sessionClickStreak % 7 === 0) {
      var pep = [
        "Great curiosity! Keep exploring different lenses and formulas.",
        "Nice momentum! Clicking across domains builds stronger essays.",
        "Active scholar energy! Every tool you check sharpens your thinking."
      ];
      showMotivationBanner("✨ Scholar Momentum (" + sessionClickStreak + " taps)", pep[(sessionClickStreak / 7) % pep.length | 0], tone);
    }

    document.dispatchEvent(new CustomEvent("vcs:explore", {
      detail: { areas: sessionAreaCount, streak: sessionClickStreak, isNewArea: isNewArea }
    }));

    return { areas: sessionAreaCount, streak: sessionClickStreak, isNewArea: isNewArea };
  }

  function getExploreStats() {
    return { areas: sessionAreaCount, streak: sessionClickStreak };
  }

  /* Global Continuous Material Reinforcement on EVERY button, link, select & summary */
  function attachGlobalListeners() {
    syncCalmBodyClass();

    document.addEventListener("pointerdown", function (event) {
      var target = event.target && event.target.closest
        ? event.target.closest("a, button, summary")
        : null;
      if (!target || target.disabled || isQuiet()) return;
      target.classList.add("fx-pressed");
    });

    function clearPressed() {
      document.querySelectorAll(".fx-pressed").forEach(function (el) {
        el.classList.remove("fx-pressed");
      });
    }
    document.addEventListener("pointerup", clearPressed);
    document.addEventListener("pointercancel", clearPressed);

    document.addEventListener("click", function (event) {
      var target = event.target && event.target.closest
        ? event.target.closest("a, button, summary")
        : null;
      if (!target || target.disabled) return;

      var pt = getCoords(event, target);
      var tone = nextTone();
      var paletteColors = isArcadePage() ? PALETTES.arcade : PALETTES.hub;
      var waveColor = paletteColors[toneIdx % paletteColors.length];

      vibrate("tap");
      popElement(target);
      spawnMaterialWave(target, event, waveColor);
      spawnRipple(pt.x, pt.y, tone, false);
      spawnSparks(pt.x, pt.y, isArcadePage() ? 8 : 6, isArcadePage() ? "arcade" : "hub");

      /* Automatic "+1" tactile pop on interactive buttons that don't opt out */
      if (!isArcadePage() && !target.hasAttribute("data-no-auto-plus")) {
        var customPlus = target.getAttribute("data-plus-label");
        if (customPlus) {
          floatText(pt, customPlus, tone);
        } else if (target.matches(".filter-btn, .ref-tab, .ref-jump-btn, .text-action, .btn-minimal, .reference-summary")) {
          floatText(pt, "+1", tone);
        }
      }
    });

    document.addEventListener("change", function (event) {
      var sel = event.target && event.target.closest
        ? event.target.closest("select")
        : null;
      if (!sel) return;
      var pt = getCoords(null, sel);
      var tone = nextTone();
      vibrate("select");
      popElement(sel);
      spawnRipple(pt.x, pt.y, tone, false);
      spawnSparks(pt.x, pt.y, 6, isArcadePage() ? "arcade" : "hub");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachGlobalListeners);
  } else {
    attachGlobalListeners();
  }

  return {
    vibrate: vibrate,
    spawnMaterialWave: spawnMaterialWave,
    spawnRipple: spawnRipple,
    spawnSparks: spawnSparks,
    spawnConfetti: spawnConfetti,
    popElement: popElement,
    floatText: floatText,
    showMotivationBanner: showMotivationBanner,
    reward: reward,
    celebrate: celebrate,
    curiosityBurst: curiosityBurst,
    gentleMiss: gentleMiss,
    rollCuriosityBonus: rollCuriosityBonus,
    bankHubCoins: bankHubCoins,
    getBankedHubCoins: getBankedHubCoins,
    claimHubCoins: claimHubCoins,
    trackAreaInteraction: trackAreaInteraction,
    getExploreStats: getExploreStats,
    setCalmMode: setCalmMode,
    isCalmMode: isCalmMode
  };
})();
