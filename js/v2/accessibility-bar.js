/* ==========================================================================
   VCS QUICK ACCESSIBILITY BAR (js/v2/accessibility-bar.js — Phase 4)
   Persistent, unobtrusive top-corner accessibility menu:
     - Dyslexia-friendly font toggle
     - High-contrast mode
     - Text-to-speech reader (reads selected text or active prompt/card)
     - Reduced Motion switch (pauses particles, snow/leaves, and animations)
   ========================================================================== */
window.VCS_A11Y = (function () {
  "use strict";

  var KEY = "vcs_a11y_v1";
  var CALM_KEY = "vcs_gfx_calm_fx";

  function loadPrefs() {
    var base = { dyslexia: false, highContrast: false, reducedMotion: false };
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        base.dyslexia = Boolean(parsed.dyslexia);
        base.highContrast = Boolean(parsed.highContrast);
        base.reducedMotion = Boolean(parsed.reducedMotion);
      } else {
        base.reducedMotion = localStorage.getItem(CALM_KEY) === "true";
      }
    } catch (e) { /* ignore */ }
    return base;
  }

  function savePrefs(p) {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
      localStorage.setItem(CALM_KEY, String(Boolean(p.reducedMotion)));
    } catch (e) { /* ignore */ }
  }

  function applyPrefs(p) {
    var root = document.documentElement;
    var rm = Boolean(p.reducedMotion);
    root.classList.toggle("vcs-a11y-dyslexia", Boolean(p.dyslexia));
    root.classList.toggle("vcs-a11y-contrast", Boolean(p.highContrast));
    root.classList.toggle("vcs-reduced-motion", rm);
    root.classList.toggle("vcs-calm-fx", rm);
    if (document.body) {
      document.body.classList.toggle("is-calm-mode", rm);
    }
    var seasonal = document.getElementById("v2-seasonal-canvas");
    if (seasonal) seasonal.style.display = rm ? "none" : "";
    var motEl = document.getElementById("v2-a11y-mot");
    if (motEl && motEl.checked !== rm) motEl.checked = rm;
  }

  function setReducedMotion(enabled, opts) {
    var emit = !opts || opts.emit !== false;
    var p = loadPrefs();
    p.reducedMotion = Boolean(enabled);
    savePrefs(p);
    applyPrefs(p);
    if (emit) {
      try {
        window.dispatchEvent(new CustomEvent("vcs:reduced-motion-changed", {
          detail: { enabled: p.reducedMotion, source: "a11y" }
        }));
      } catch (e) { /* ignore */ }
    }
  }

  function speakActiveContent() {
    if (!("speechSynthesis" in window)) return;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      return;
    }
    var sel = (window.getSelection && window.getSelection().toString().trim()) || "";
    var targetText = sel;
    if (!targetText) {
      var activeEl = document.querySelector(".vcs-combat-arena h3, .vcs-modal-panel:not([hidden]), #exp-q-prompt, .skill-item[open] .skill-body, .gz-q-prompt, .cs-pz-name, .vcs-creature-speech, main h2");
      targetText = activeEl ? (activeEl.innerText || activeEl.textContent || "").slice(0, 600) : "Select any text or open a battle prompt to read aloud.";
    }
    var utter = new SpeechSynthesisUtterance(targetText);
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  }

  function mountBar() {
    if (document.getElementById("v2-a11y-wrap")) return;
    var prefs = loadPrefs();
    applyPrefs(prefs);

    var wrap = document.createElement("div");
    wrap.id = "v2-a11y-wrap";
    wrap.className = "v2-a11y-wrap";
    wrap.innerHTML =
      '<button type="button" class="v2-a11y-trigger" id="v2-a11y-btn" aria-expanded="false" aria-haspopup="dialog" aria-label="Open Accessibility Options" title="Accessibility: Dyslexia Font, High Contrast, Read Aloud & Reduced Motion">Aa</button>' +
      '<div class="v2-a11y-pop" id="v2-a11y-pop" hidden role="dialog" aria-label="Quick Accessibility Menu">' +
        '<div class="v2-a11y-head"><strong>Accessibility Tools</strong><button type="button" class="v2-a11y-close" id="v2-a11y-close" aria-label="Close">&times;</button></div>' +
        '<label class="v2-a11y-row"><span>Dyslexia-Friendly Font</span><input type="checkbox" id="v2-a11y-dys" ' + (prefs.dyslexia ? 'checked' : '') + '></label>' +
        '<label class="v2-a11y-row"><span>High-Contrast Mode</span><input type="checkbox" id="v2-a11y-con" ' + (prefs.highContrast ? 'checked' : '') + '></label>' +
        '<label class="v2-a11y-row"><span>Reduced Motion</span><input type="checkbox" id="v2-a11y-mot" ' + (prefs.reducedMotion ? 'checked' : '') + '></label>' +
        '<button type="button" class="v2-a11y-tts-btn" id="v2-a11y-tts">🔊 Read Page / Selection Aloud</button>' +
      '</div>';

    document.body.appendChild(wrap);

    var btn = document.getElementById("v2-a11y-btn");
    var pop = document.getElementById("v2-a11y-pop");
    function setOpen(open) {
      pop.hidden = !open;
      pop.style.display = open ? "flex" : "none";
      btn.setAttribute("aria-expanded", String(open));
    }
    setOpen(false);

    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      setOpen(pop.hidden);
    });
    pop.addEventListener("click", function (ev) { ev.stopPropagation(); });
    document.getElementById("v2-a11y-close").addEventListener("click", function (ev) {
      ev.stopPropagation();
      setOpen(false);
    });
    document.addEventListener("pointerdown", function (ev) {
      if (!pop.hidden && !wrap.contains(ev.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !pop.hidden) setOpen(false);
    });

    document.getElementById("v2-a11y-dys").addEventListener("change", function (ev) {
      var p = loadPrefs(); p.dyslexia = ev.target.checked; savePrefs(p); applyPrefs(p);
    });
    document.getElementById("v2-a11y-con").addEventListener("change", function (ev) {
      var p = loadPrefs(); p.highContrast = ev.target.checked; savePrefs(p); applyPrefs(p);
    });
    document.getElementById("v2-a11y-mot").addEventListener("change", function (ev) {
      setReducedMotion(ev.target.checked, { emit: true });
    });
    document.getElementById("v2-a11y-tts").addEventListener("click", speakActiveContent);

    window.addEventListener("vcs:reduced-motion-changed", function (ev) {
      if (ev && ev.detail && ev.detail.source === "a11y") return;
      var enabled = Boolean(ev && ev.detail && ev.detail.enabled);
      setReducedMotion(enabled, { emit: false });
    });
  }

  /* Register PWA Service Worker safely on http/https */
  function registerPwa() {
    if ("serviceWorker" in navigator && /^https?:/.test(window.location.protocol)) {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { mountBar(); registerPwa(); });
  } else {
    mountBar();
    registerPwa();
  }

  return {
    getPrefs: loadPrefs,
    setReducedMotion: setReducedMotion,
    speakActiveContent: speakActiveContent
  };
})();
