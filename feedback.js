/* ==========================================================================
   VCS MATERIAL FEEDBACK, HAPTICS & VISITOR EXPLORER LEVEL ENGINE
   Powers crisp haptic feedback, Material ink ripples, colorful floating XP/+1
   pills, full-screen confetti celebrations, and a persistent Visitor Level Bar
   that grows and levels up as students explore skills.
   ========================================================================== */
window.VCS_FEEDBACK = (function () {
  "use strict";

  var CALM_KEY = "vcswill_calm_mode_v1";
  var VR_MISS_KEY = "vcswill_vr_misses_v2";
  var HUB_BANK_KEY = "vcswill_hub_coins_v1";
  var VISITOR_XP_KEY = "vcswill_visitor_xp_v1";
  var VISITOR_AREAS_KEY = "vcswill_visitor_areas_v1";

  var EXPLORER_LEVELS = [
    { level: 1, minXp: 0,   title: "Curious Spark",    icon: "✨" },
    { level: 2, minXp: 25,  title: "Skill Seeker",     icon: "🧭" },
    { level: 3, minXp: 60,  title: "Sharp Reader",     icon: "📖" },
    { level: 4, minXp: 110, title: "Craft Builder",    icon: "✍️" },
    { level: 5, minXp: 175, title: "Critical Thinker", icon: "🧠" },
    { level: 6, minXp: 260, title: "Commons Scholar",  icon: "🌿" },
    { level: 7, minXp: 365, title: "Master Analyst",   icon: "⚡" },
    { level: 8, minXp: 500, title: "VCS Legend",       icon: "👑" }
  ];

  var HAPTICS = {
    tap: [14],
    select: [18],
    expand: [16, 24, 24],
    reward: [18, 28, 30],
    milestone: [20, 26, 24, 26, 44],
    levelup: [22, 32, 26, 32, 48, 28, 65],
    curiosity: [18, 22, 20, 22, 42],
    crit: [26, 18, 40],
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

  var CHEERS = [
    "Nice find!",
    "Keep going!",
    "Sharp move!",
    "Great curiosity!",
    "You're leveling up!",
    "Awesome focus!",
    "Skills growing!"
  ];

  var systemReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var calmMode = false;
  var visitorXp = 0;
  var visitedAreas = {};
  var clickCombo = 0;
  var bannerTimer = null;

  try {
    calmMode = localStorage.getItem(CALM_KEY) === "1";
    visitorXp = parseInt(localStorage.getItem(VISITOR_XP_KEY), 10) || 0;
    var savedArr = JSON.parse(localStorage.getItem(VISITOR_AREAS_KEY) || "[]");
    if (Array.isArray(savedArr)) {
      savedArr.forEach(function (k) { visitedAreas[k] = true; });
    }
  } catch (e) { /* ignore */ }

  function isQuiet() { return systemReducedMotion || calmMode; }
  function isArcadePage() { return document.body && document.body.classList.contains("is-arcade"); }

  function syncCalmBodyClass() {
    if (document.body) document.body.classList.toggle("is-calm-mode", calmMode);
  }

  function setCalmMode(enabled) {
    calmMode = Boolean(enabled);
    try { localStorage.setItem(CALM_KEY, calmMode ? "1" : "0"); } catch (e) { /* ignore */ }
    syncCalmBodyClass();
    return calmMode;
  }

  function isCalmMode() { return calmMode; }

  function nextTone() {
    var t = TONE_CYCLE[toneIdx % TONE_CYCLE.length];
    toneIdx += 1;
    return t;
  }

  function vibrate(patternName) {
    if (isQuiet()) return;
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try { navigator.vibrate(HAPTICS[patternName] || HAPTICS.tap); } catch (e) { /* ignore */ }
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

  /* Material Design Ink Wave inside clicked controls */
  function spawnMaterialWave(el, event, colorHex) {
    if (isQuiet() || !el || !el.getBoundingClientRect) return;
    var rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return;

    var style = window.getComputedStyle(el);
    if (style.position === "static") el.style.position = "relative";
    if (style.overflow === "visible") el.style.overflow = "hidden";

    var pt = getCoords(event, el);
    var size = Math.max(rect.width, rect.height) * 2.1;
    var wave = document.createElement("span");
    wave.className = "fx-mat-wave";
    wave.style.width = size + "px";
    wave.style.height = size + "px";
    wave.style.left = (pt.x - rect.left - size / 2) + "px";
    wave.style.top = (pt.y - rect.top - size / 2) + "px";
    if (colorHex) wave.style.backgroundColor = colorHex;
    el.appendChild(wave);
    setTimeout(function () { if (wave.parentNode) wave.parentNode.removeChild(wave); }, 560);
  }

  function spawnRipple(x, y, tone, large) {
    if (isQuiet()) return;
    var ring = document.createElement("span");
    ring.className = "fx-ripple" + (tone ? " fx-ripple--" + tone : "") + (large ? " fx-ripple--lg" : "");
    ring.style.left = x + "px";
    ring.style.top = y + "px";
    document.body.appendChild(ring);
    setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 540);
  }

  function spawnSparks(x, y, count, paletteName) {
    if (isQuiet()) return;
    var colors = PALETTES[paletteName] || (isArcadePage() ? PALETTES.arcade : PALETTES.hub);
    var total = count || 10;

    for (var i = 0; i < total; i++) {
      var dot = document.createElement("span");
      dot.className = "fx-spark" + (i % 2 === 0 ? " fx-spark--star" : "");
      var angle = (Math.PI * 2 * i) / total + (Math.random() * 0.45 - 0.22);
      var dist = 26 + Math.random() * (total > 12 ? 64 : 28);
      var dx = Math.round(Math.cos(angle) * dist);
      var dy = Math.round(Math.sin(angle) * dist - 10);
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
        setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 580);
      })(dot);
    }
  }

  function spawnConfetti(targetOrCoords, count, paletteName) {
    if (isQuiet()) return;
    var pt = targetOrCoords && typeof targetOrCoords.x === "number"
      ? targetOrCoords
      : getCoords(null, targetOrCoords);
    var colors = PALETTES[paletteName] || PALETTES.mythic;
    var total = count || 28;

    for (var i = 0; i < total; i++) {
      var piece = document.createElement("span");
      piece.className = "fx-confetti";
      var angle = -Math.PI / 2 + (Math.random() * Math.PI * 1.5 - Math.PI * 0.75);
      var dist = 48 + Math.random() * 110;
      var dx = Math.round(Math.cos(angle) * dist);
      var dy = Math.round(Math.sin(angle) * dist - 22);
      var rot = Math.round(Math.random() * 540 - 270);
      piece.style.left = pt.x + "px";
      piece.style.top = pt.y + "px";
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty("--fx-dx", dx + "px");
      piece.style.setProperty("--fx-dy", dy + "px");
      piece.style.setProperty("--fx-rot", rot + "deg");
      document.body.appendChild(piece);
      (function (node) {
        setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 950);
      })(piece);
    }
  }

  function levelUpShower() {
    if (isQuiet()) return;
    var w = window.innerWidth;
    var h = Math.min(window.innerHeight * 0.32, 220);
    spawnConfetti({ x: w * 0.22, y: h }, 26, "mythic");
    spawnConfetti({ x: w * 0.50, y: h * 0.75 }, 30, "curiosity");
    spawnConfetti({ x: w * 0.78, y: h }, 26, "success");
  }

  function popElement(el) {
    if (!el || !el.classList || isQuiet()) return;
    el.classList.remove("fx-pop");
    void el.offsetWidth;
    el.classList.add("fx-pop");
    setTimeout(function () { el.classList.remove("fx-pop"); }, 260);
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
    var jitterX = Math.round(Math.random() * 20 - 10);
    badge.style.left = Math.max(76, Math.min(window.innerWidth - 76, pt.x + jitterX)) + "px";
    badge.style.top = Math.max(28, pt.y - 14) + "px";
    document.body.appendChild(badge);
    setTimeout(function () { if (badge.parentNode) badge.parentNode.removeChild(badge); }, isQuiet() ? 700 : 1080);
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
    bannerTimer = setTimeout(function () { existing.classList.remove("is-visible"); }, 4000);
  }

  function reward(targetEl, label, tone) {
    var pt = getCoords(null, targetEl);
    vibrate(tone === "crit" ? "crit" : "reward");
    spawnRipple(pt.x, pt.y, tone || "emerald", false);
    spawnSparks(pt.x, pt.y, 12, tone === "crit" ? "crit" : "success");
    if (label) floatText(pt, label, tone || "emerald");
  }

  function celebrate(targetEl, label) {
    var pt = getCoords(null, targetEl);
    vibrate("milestone");
    spawnRipple(pt.x, pt.y, "gold", true);
    spawnSparks(pt.x, pt.y, 18, "mythic");
    spawnConfetti(pt, 26, "mythic");
    if (label) floatText(pt, label, "gold");
  }

  function curiosityBurst(targetEl, label) {
    var pt = getCoords(null, targetEl);
    vibrate("curiosity");
    spawnRipple(pt.x, pt.y, "violet", true);
    spawnSparks(pt.x, pt.y, 20, "curiosity");
    spawnConfetti(pt, 22, "curiosity");
    if (label) floatText(pt, label, "violet");
  }

  function gentleMiss(targetEl) {
    vibrate("gentleMiss");
    if (targetEl && !isQuiet()) {
      targetEl.classList.remove("fx-nudge");
      void targetEl.offsetWidth;
      targetEl.classList.add("fx-nudge");
      setTimeout(function () { targetEl.classList.remove("fx-nudge"); }, 300);
    }
  }

  function rollCuriosityBonus() {
    var misses = 0;
    try { misses = parseInt(localStorage.getItem(VR_MISS_KEY), 10) || 0; } catch (e) { misses = 0; }
    var hit = misses >= 3 || Math.random() < 0.30;
    try { localStorage.setItem(VR_MISS_KEY, hit ? "0" : String(misses + 1)); } catch (e) { /* ignore */ }
    return hit;
  }

  function getBankedHubCoins() {
    try { return parseInt(localStorage.getItem(HUB_BANK_KEY), 10) || 0; } catch (e) { return 0; }
  }

  function bankHubCoins(amount) {
    if (!amount || amount <= 0) return getBankedHubCoins();
    var current = getBankedHubCoins() + amount;
    try { localStorage.setItem(HUB_BANK_KEY, String(current)); } catch (e) { return current; }
    document.dispatchEvent(new CustomEvent("vcs:hubcoins", { detail: { total: current, added: amount } }));
    return current;
  }

  function claimHubCoins() {
    var current = getBankedHubCoins();
    try { if (current > 0) localStorage.removeItem(HUB_BANK_KEY); } catch (e) { return 0; }
    return current;
  }

  /* ------------------------------------------------------------------------
     PERSISTENT VISITOR EXPLORER LEVEL BAR ENGINE
     ------------------------------------------------------------------------ */
  function getVisitorProgress() {
    var cur = EXPLORER_LEVELS[0];
    var next = EXPLORER_LEVELS[1];
    for (var i = 0; i < EXPLORER_LEVELS.length; i++) {
      if (visitorXp >= EXPLORER_LEVELS[i].minXp) {
        cur = EXPLORER_LEVELS[i];
        next = EXPLORER_LEVELS[i + 1] || null;
      }
    }
    var pct = 100;
    var xpToNext = 0;
    if (next) {
      var span = next.minXp - cur.minXp;
      pct = Math.min(100, Math.round(((visitorXp - cur.minXp) / span) * 100));
      xpToNext = Math.max(0, next.minXp - visitorXp);
    }
    return {
      xp: visitorXp,
      level: cur.level,
      title: cur.title,
      icon: cur.icon,
      next: next,
      pct: pct,
      xpToNext: xpToNext,
      areasCount: Object.keys(visitedAreas).length
    };
  }

  function awardVisitorXp(amount, areaKey, anchorEl, domainTone, customLabel) {
    var before = getVisitorProgress();
    var isNewArea = false;
    clickCombo += 1;

    if (areaKey && !visitedAreas[areaKey]) {
      visitedAreas[areaKey] = true;
      isNewArea = true;
      try { localStorage.setItem(VISITOR_AREAS_KEY, JSON.stringify(Object.keys(visitedAreas))); } catch (e) { /* ignore */ }
    }

    var gain = amount || 5;
    visitorXp += gain;
    try { localStorage.setItem(VISITOR_XP_KEY, String(visitorXp)); } catch (e) { /* ignore */ }

    var after = getVisitorProgress();
    var leveledUp = after.level > before.level;

    var tone = domainTone === "reading" ? "emerald"
      : domainTone === "writing" ? "coral"
      : domainTone === "thinking" ? "cobalt"
      : nextTone();

    var pt = getCoords(null, anchorEl);

    if (leveledUp) {
      vibrate("levelup");
      bankHubCoins(25);
      levelUpShower();
      spawnRipple(pt.x, pt.y, "gold", true);
      floatText(pt, "🎉 LEVEL " + after.level + "!", "gold");
      showMotivationBanner(
        after.icon + " LEVEL UP! Lv. " + after.level + " · " + after.title,
        "Awesome exploring! +25 Star Coins banked for Pet Arena" + (after.next ? " — keep going for " + after.next.title + "!" : " — You hit Max Legend!"),
        "gold"
      );
    } else {
      vibrate(gain >= 12 ? "expand" : "tap");
      spawnRipple(pt.x, pt.y, tone, gain >= 12);
      spawnSparks(pt.x, pt.y, gain >= 12 ? 14 : 8, domainTone || "hub");
      var msg = customLabel || ("+" + gain + " XP" + (isNewArea ? " · " + CHEERS[clickCombo % CHEERS.length] : ""));
      floatText(pt, msg, tone);

      if (clickCombo > 0 && clickCombo % 5 === 0) {
        bankHubCoins(5);
        showMotivationBanner(
          "🔥 Explorer Streak (" + clickCombo + " actions)!",
          "You're finding the exact tools you need! +5 Bonus Pet Coins" + (after.next ? " · Only " + after.xpToNext + " XP to Lv. " + after.next.level + "!" : "!"),
          tone
        );
      }
    }

    document.dispatchEvent(new CustomEvent("vcs:visitorxp", {
      detail: { progress: after, leveledUp: leveledUp, gain: gain, isNewArea: isNewArea }
    }));

    return { progress: after, leveledUp: leveledUp, isNewArea: isNewArea };
  }

  /* Global Continuous Tactile & Material Reinforcement */
  function attachGlobalListeners() {
    syncCalmBodyClass();

    document.addEventListener("pointerdown", function (event) {
      var target = event.target && event.target.closest ? event.target.closest("a, button, summary") : null;
      if (!target || target.disabled || isQuiet()) return;
      target.classList.add("fx-pressed");
    });

    function clearPressed() {
      document.querySelectorAll(".fx-pressed").forEach(function (el) { el.classList.remove("fx-pressed"); });
    }
    document.addEventListener("pointerup", clearPressed);
    document.addEventListener("pointercancel", clearPressed);

    document.addEventListener("click", function (event) {
      var target = event.target && event.target.closest ? event.target.closest("a, button, summary") : null;
      if (!target || target.disabled) return;

      var pt = getCoords(event, target);
      var tone = nextTone();
      var paletteColors = isArcadePage() ? PALETTES.arcade : PALETTES.hub;
      var waveColor = paletteColors[toneIdx % paletteColors.length];

      vibrate("tap");
      popElement(target);
      spawnMaterialWave(target, event, waveColor);
      spawnRipple(pt.x, pt.y, tone, false);
      spawnSparks(pt.x, pt.y, isArcadePage() ? 9 : 6, isArcadePage() ? "arcade" : "hub");
    });

    document.addEventListener("change", function (event) {
      var sel = event.target && event.target.closest ? event.target.closest("select") : null;
      if (!sel) return;
      var pt = getCoords(null, sel);
      vibrate("select");
      popElement(sel);
      spawnRipple(pt.x, pt.y, nextTone(), false);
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
    levelUpShower: levelUpShower,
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
    getVisitorProgress: getVisitorProgress,
    awardVisitorXp: awardVisitorXp,
    setCalmMode: setCalmMode,
    isCalmMode: isCalmMode
  };
})();
