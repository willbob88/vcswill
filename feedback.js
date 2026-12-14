/* ==========================================================================
   OPERANT CONDITIONING VISUAL FEEDBACK ENGINE (Shared across vcswill.com)
   Provides immediate, noticeable positive visual reinforcement on clicks,
   selections, skill study actions, and game rewards—zero external libraries.
   ========================================================================== */
window.VCS_FEEDBACK = (function () {
  "use strict";

  var reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var PALETTES = {
    hub: ["#1f4e43", "#c88a2b", "#2e7d67", "#1a1d1b"],
    arcade: ["#dfa02c", "#1f8a5e", "#286699", "#e05a47"],
    success: ["#1f8a5e", "#dfa02c", "#4bc48a", "#ffe08a"],
    crit: ["#dfa02c", "#e05a47", "#ffe08a", "#ffffff"]
  };

  function isArcadePage() {
    return document.body && document.body.classList.contains("is-arcade");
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

  function spawnRipple(x, y, tone) {
    if (reducedMotion) return;
    var ring = document.createElement("span");
    ring.className = "fx-ripple" + (tone ? " fx-ripple--" + tone : "");
    ring.style.left = x + "px";
    ring.style.top = y + "px";
    document.body.appendChild(ring);
    setTimeout(function () {
      if (ring.parentNode) ring.parentNode.removeChild(ring);
    }, 460);
  }

  function spawnSparks(x, y, count, paletteName) {
    if (reducedMotion) return;
    var colors = PALETTES[paletteName] || (isArcadePage() ? PALETTES.arcade : PALETTES.hub);
    var total = count || (isArcadePage() ? 7 : 5);

    for (var i = 0; i < total; i++) {
      var dot = document.createElement("span");
      dot.className = "fx-spark";
      var angle = (Math.PI * 2 * i) / total + (Math.random() * 0.5 - 0.25);
      var dist = (isArcadePage() ? 24 : 18) + Math.random() * (count > 10 ? 44 : 16);
      var dx = Math.round(Math.cos(angle) * dist);
      var dy = Math.round(Math.sin(angle) * dist);
      var size = count > 10 ? 5 + Math.round(Math.random() * 4) : 4 + Math.round(Math.random() * 2);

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
        }, 520);
      })(dot);
    }
  }

  function popElement(el) {
    if (!el || !el.classList) return;
    el.classList.remove("fx-pop");
    void el.offsetWidth;
    el.classList.add("fx-pop");
    setTimeout(function () {
      el.classList.remove("fx-pop");
    }, 280);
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
    badge.style.left = Math.max(48, Math.min(window.innerWidth - 48, pt.x)) + "px";
    badge.style.top = Math.max(28, pt.y - 10) + "px";
    document.body.appendChild(badge);

    setTimeout(function () {
      if (badge.parentNode) badge.parentNode.removeChild(badge);
    }, 920);
  }

  function celebrate(targetEl, label) {
    var pt = getCoords(null, targetEl);
    spawnRipple(pt.x, pt.y, "gold");
    spawnSparks(pt.x, pt.y, 16, "success");
    if (label) floatText(pt, label, "gold");
  }

  function reward(targetEl, label, tone) {
    var pt = getCoords(null, targetEl);
    spawnRipple(pt.x, pt.y, tone || "success");
    spawnSparks(pt.x, pt.y, isArcadePage() ? 10 : 7, tone === "crit" ? "crit" : "success");
    if (label) floatText(pt, label, tone || "success");
  }

  /* Global delegated click & selection reinforcement */
  function attachGlobalListeners() {
    document.addEventListener("click", function (event) {
      var target = event.target && event.target.closest
        ? event.target.closest("a, button, summary")
        : null;
      if (!target || target.disabled) return;

      var pt = getCoords(event, target);
      popElement(target);
      spawnRipple(pt.x, pt.y, isArcadePage() ? "gold" : "hub");
      spawnSparks(pt.x, pt.y, isArcadePage() ? 7 : 5, isArcadePage() ? "arcade" : "hub");
    });

    document.addEventListener("change", function (event) {
      var sel = event.target && event.target.closest
        ? event.target.closest("select")
        : null;
      if (!sel) return;
      var pt = getCoords(null, sel);
      popElement(sel);
      spawnRipple(pt.x, pt.y, isArcadePage() ? "gold" : "hub");
      spawnSparks(pt.x, pt.y, 5, isArcadePage() ? "arcade" : "hub");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", attachGlobalListeners);
  } else {
    attachGlobalListeners();
  }

  return {
    spawnRipple: spawnRipple,
    spawnSparks: spawnSparks,
    popElement: popElement,
    floatText: floatText,
    reward: reward,
    celebrate: celebrate
  };
})();
