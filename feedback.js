/* ==========================================================================
   OPERANT CONDITIONING, HAPTICS & ETHICAL GAMIFICATION ENGINE
   Built around Skinner's Schedules + Yu-kai Chou's Octalysis Framework:
   - Continuous Reinforcement: crisp tactile haptics + ripples on every action
   - Fixed-Ratio (FR) Progress: visible milestones toward mastery goals
   - Disclosed Variable-Ratio (VR): transparent 25% Curiosity Bonus (pity @ 5)
   - White Hat Autonomy: Calm Mode off-ramp + zero-punishment design
   ========================================================================== */
window.VCS_FEEDBACK = (function () {
  "use strict";

  var CALM_KEY = "vcswill_calm_mode_v1";
  var VR_MISS_KEY = "vcswill_vr_misses_v1";
  var HUB_BANK_KEY = "vcswill_hub_coins_v1";

  var systemReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var calmMode = false;

  try {
    calmMode = localStorage.getItem(CALM_KEY) === "1";
  } catch (e) {
    calmMode = false;
  }

  /* Distinct haptic vibration patterns (ms) for supported mobile/touch devices */
  var HAPTICS = {
    tap: [10],
    select: [12],
    reward: [14, 28, 22],
    milestone: [16, 26, 20, 26, 34],
    curiosity: [18, 24, 18, 24, 38],
    crit: [24, 20, 32],
    gentleMiss: [8]
  };

  var PALETTES = {
    hub: ["#1f4e43", "#c88a2b", "#2e7d67", "#1a1d1b"],
    arcade: ["#dfa02c", "#1f8a5e", "#286699", "#e05a47"],
    success: ["#1f8a5e", "#dfa02c", "#4bc48a", "#ffe08a"],
    curiosity: ["#dfa02c", "#ffe08a", "#1f8a5e", "#286699"],
    crit: ["#dfa02c", "#e05a47", "#ffe08a", "#ffffff"]
  };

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

  function vibrate(patternName) {
    if (isQuiet()) return;
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(HAPTICS[patternName] || HAPTICS.tap);
      } catch (e) {
        /* ignore unsupported contexts */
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

  function spawnRipple(x, y, tone, large) {
    if (isQuiet()) return;
    var ring = document.createElement("span");
    ring.className = "fx-ripple" + (tone ? " fx-ripple--" + tone : "") + (large ? " fx-ripple--lg" : "");
    ring.style.left = x + "px";
    ring.style.top = y + "px";
    document.body.appendChild(ring);
    setTimeout(function () {
      if (ring.parentNode) ring.parentNode.removeChild(ring);
    }, 520);
  }

  function spawnSparks(x, y, count, paletteName) {
    if (isQuiet()) return;
    var colors = PALETTES[paletteName] || (isArcadePage() ? PALETTES.arcade : PALETTES.hub);
    var total = count || (isArcadePage() ? 7 : 5);

    for (var i = 0; i < total; i++) {
      var dot = document.createElement("span");
      dot.className = "fx-spark";
      var angle = (Math.PI * 2 * i) / total + (Math.random() * 0.45 - 0.22);
      var dist = (isArcadePage() ? 24 : 18) + Math.random() * (total > 10 ? 46 : 16);
      var dx = Math.round(Math.cos(angle) * dist);
      var dy = Math.round(Math.sin(angle) * dist);
      var size = total > 10 ? 5 + Math.round(Math.random() * 4) : 4 + Math.round(Math.random() * 2);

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
        }, 540);
      })(dot);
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
    var pt;
    if (targetOrCoords && typeof targetOrCoords.x === "number") {
      pt = targetOrCoords;
    } else {
      pt = getCoords(null, targetOrCoords);
    }

    var badge = document.createElement("span");
    badge.className = "fx-float" + (tone ? " fx-float--" + tone : "");
    badge.textContent = text;
    badge.style.left = Math.max(64, Math.min(window.innerWidth - 64, pt.x)) + "px";
    badge.style.top = Math.max(28, pt.y - 10) + "px";
    document.body.appendChild(badge);

    setTimeout(function () {
      if (badge.parentNode) badge.parentNode.removeChild(badge);
    }, isQuiet() ? 650 : 960);
  }

  function reward(targetEl, label, tone) {
    var pt = getCoords(null, targetEl);
    vibrate(tone === "crit" ? "crit" : "reward");
    spawnRipple(pt.x, pt.y, tone || "success", false);
    spawnSparks(pt.x, pt.y, isArcadePage() ? 9 : 6, tone === "crit" ? "crit" : "success");
    if (label) floatText(pt, label, tone || "success");
  }

  function celebrate(targetEl, label) {
    var pt = getCoords(null, targetEl);
    vibrate("milestone");
    spawnRipple(pt.x, pt.y, "gold", true);
    spawnSparks(pt.x, pt.y, 16, "success");
    if (label) floatText(pt, label, "gold");
  }

  function curiosityBurst(targetEl, label) {
    var pt = getCoords(null, targetEl);
    vibrate("curiosity");
    spawnRipple(pt.x, pt.y, "gold", true);
    spawnSparks(pt.x, pt.y, 18, "curiosity");
    if (label) floatText(pt, label, "gold");
  }

  function gentleMiss(targetEl) {
    vibrate("gentleMiss");
    if (targetEl && !isQuiet()) {
      targetEl.classList.remove("fx-nudge");
      void targetEl.offsetWidth;
      targetEl.classList.add("fx-nudge");
      setTimeout(function () {
        targetEl.classList.remove("fx-nudge");
      }, 280);
    }
  }

  /* ------------------------------------------------------------------------
     ETHICAL DISCLOSED VARIABLE-RATIO SCHEDULE (CD7: Unpredictability & Curiosity)
     25% chance on meaningful learning actions; fair guarantee on the 5th action.
     ------------------------------------------------------------------------ */
  function rollCuriosityBonus() {
    var misses = 0;
    try {
      misses = parseInt(localStorage.getItem(VR_MISS_KEY), 10) || 0;
    } catch (e) {
      misses = 0;
    }

    var hit = misses >= 4 || Math.random() < 0.25;
    try {
      localStorage.setItem(VR_MISS_KEY, hit ? "0" : String(misses + 1));
    } catch (e) {
      /* ignore */
    }
    return hit;
  }

  /* Bridge: bank Scholar Coins earned on the Skills Hub for the Pet Arena */
  function bankHubCoins(amount) {
    if (!amount || amount <= 0) return 0;
    var current = 0;
    try {
      current = parseInt(localStorage.getItem(HUB_BANK_KEY), 10) || 0;
      current += amount;
      localStorage.setItem(HUB_BANK_KEY, String(current));
    } catch (e) {
      return 0;
    }
    return current;
  }

  function claimHubCoins() {
    var current = 0;
    try {
      current = parseInt(localStorage.getItem(HUB_BANK_KEY), 10) || 0;
      if (current > 0) localStorage.removeItem(HUB_BANK_KEY);
    } catch (e) {
      return 0;
    }
    return current;
  }

  /* Global Continuous Reinforcement: immediate tactile + visual cue on clicks/selections */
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
      vibrate("tap");
      popElement(target);
      spawnRipple(pt.x, pt.y, isArcadePage() ? "gold" : "hub", false);
      spawnSparks(pt.x, pt.y, isArcadePage() ? 6 : 4, isArcadePage() ? "arcade" : "hub");
    });

    document.addEventListener("change", function (event) {
      var sel = event.target && event.target.closest
        ? event.target.closest("select")
        : null;
      if (!sel) return;
      var pt = getCoords(null, sel);
      vibrate("select");
      popElement(sel);
      spawnRipple(pt.x, pt.y, isArcadePage() ? "gold" : "hub", false);
      spawnSparks(pt.x, pt.y, 4, isArcadePage() ? "arcade" : "hub");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachGlobalListeners);
  } else {
    attachGlobalListeners();
  }

  return {
    vibrate: vibrate,
    spawnRipple: spawnRipple,
    spawnSparks: spawnSparks,
    popElement: popElement,
    floatText: floatText,
    reward: reward,
    celebrate: celebrate,
    curiosityBurst: curiosityBurst,
    gentleMiss: gentleMiss,
    rollCuriosityBonus: rollCuriosityBonus,
    bankHubCoins: bankHubCoins,
    claimHubCoins: claimHubCoins,
    setCalmMode: setCalmMode,
    isCalmMode: isCalmMode
  };
})();
