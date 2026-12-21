/* ==========================================================================
   VCS SENSORY "JUICE" ENGINE & PROCEDURAL WEB AUDIO CONDITIONING
   - Zero external MP3 assets: pure Web Audio API pentatonic chimes
     (C5, D5, E5, G5, A5, C6) pitching up with consecutive streaks/harvests
   - Warm 3-note chord on level-up, Egg Hatch, Golden/Mythic Harvest, Constellation
   - Soft, neutral muted thud (never a harsh buzzer) on wrong answers
   - DEFAULT SOUND: OFF for new classroom Chromebook visitors (persisted once toggled)
   - Strictly honors Motion: Calm AND prefers-reduced-motion automatically
   - Sub-100ms tactile visual feedback: XP light-sweep, 300ms Coin odometer count-up,
     floating micro-badges positioned cleanly above buttons, 600ms anticipation wobble + burst
   ========================================================================== */
window.VCS_JUICE = (function () {
  "use strict";

  var SOUND_KEY = "vcswill_sound_v2"; // v2 defaults to OFF for new visitors
  var CALM_KEY = "vcswill_calm_mode_v1";

  /* Pentatonic scale: C5, D5, E5, G5, A5, C6 */
  var PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

  var PALETTES = {
    reading: ["#0d7a5f", "#10b981", "#34d399", "#fbbf24"],
    writing: ["#c84b31", "#f97316", "#fb7185", "#fbbf24"],
    thinking: ["#2b54a8", "#3b82f6", "#8b5cf6", "#38bdf8"],
    gold: ["#d98a1c", "#f59e0b", "#fde047", "#ffffff"],
    mythic: ["#a855f7", "#ec4899", "#38bdf8", "#fde047", "#34d399"],
    farm: ["#16a34a", "#84cc16", "#facc15", "#38bdf8"],
    hub: ["#185746", "#d98a1c", "#2b54a8", "#0d7a5f"]
  };

  var audioCtx = null;
  var masterGain = null;
  var soundEnabled = false; // Default OFF for classroom Chromebooks!
  var calmMode = false;
  var reducedMotionQuery = typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
  var systemReducedMotion = Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  var activeParticles = 0;
  var MAX_PARTICLES = 160;
  var toastTimer = null;

  try {
    soundEnabled = localStorage.getItem(SOUND_KEY) === "1";
    calmMode = localStorage.getItem(CALM_KEY) === "1";
  } catch (e) { /* ignore */ }

  if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", function (ev) {
      systemReducedMotion = Boolean(ev.matches);
      syncMotionClass();
    });
  }

  function isQuietMotion() {
    return systemReducedMotion || calmMode;
  }

  function syncMotionClass() {
    if (typeof document !== "undefined" && document.body) {
      document.body.classList.toggle("is-calm-mode", isQuietMotion());
    }
  }

  function isSoundEnabled() {
    return soundEnabled;
  }

  function setSoundEnabled(val) {
    soundEnabled = Boolean(val);
    try { localStorage.setItem(SOUND_KEY, soundEnabled ? "1" : "0"); } catch (e) { /* ignore */ }
    if (typeof document !== "undefined") {
      document.dispatchEvent(new CustomEvent("vcs:soundchange", { detail: { enabled: soundEnabled } }));
    }
    return soundEnabled;
  }

  function isCalmMode() {
    return calmMode;
  }

  function setCalmMode(val) {
    calmMode = Boolean(val);
    try { localStorage.setItem(CALM_KEY, calmMode ? "1" : "0"); } catch (e) { /* ignore */ }
    syncMotionClass();
    if (typeof document !== "undefined") {
      document.dispatchEvent(new CustomEvent("vcs:motionchange", { detail: { calm: isQuietMotion() } }));
    }
    return calmMode;
  }

  /* ------------------------------------------------------------------------
     PROCEDURAL WEB AUDIO SYNTHESIZER
     ------------------------------------------------------------------------ */
  function ensureAudio() {
    if (!soundEnabled) return null;
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
        var comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.ratio.value = 6;
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.18;
        comp.connect(masterGain);
        masterGain.connect(audioCtx.destination);
        audioCtx._bus = comp;
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(function () { /* ignore */ });
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function playToneVoice(ctx, freq, startOffset, dur, peakGain, oscType, freqEnd) {
    var t = ctx.currentTime + 0.004 + (startOffset || 0);
    var osc = ctx.createOscillator();
    osc.type = oscType || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (freqEnd && freqEnd !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t + dur * 0.78);
    }
    var filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(oscType === "triangle" ? 1800 : 3800, t);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peakGain || 0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(ctx._bus || masterGain || ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playChime(stepOrKind, opts) {
    if (!soundEnabled) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var o = opts || {};

    try {
      if (stepOrKind === "wrong" || stepOrKind === "miss" || stepOrKind === "gentleMiss") {
        /* Soft, neutral muted wooden thud — never a harsh buzzer */
        playToneVoice(ctx, 196, 0, 0.13, 0.14, "triangle", 142);
        return;
      }

      if (stepOrKind === "chord" || stepOrKind === "levelup" || stepOrKind === "celebrate" || stepOrKind === "hatch" || stepOrKind === "mythic" || stepOrKind === "constellation") {
        /* Warm 3-note pentatonic major chord (C5 - E5 - G5 + high C6 sparkle) */
        playToneVoice(ctx, 523.25, 0.00, 0.34, 0.18, "sine");
        playToneVoice(ctx, 659.25, 0.055, 0.34, 0.17, "sine");
        playToneVoice(ctx, 783.99, 0.11, 0.42, 0.19, "sine");
        if (stepOrKind === "levelup" || stepOrKind === "mythic" || stepOrKind === "hatch") {
          playToneVoice(ctx, 1046.50, 0.17, 0.48, 0.16, "triangle");
        }
        return;
      }

      if (stepOrKind === "water" || stepOrKind === "plant") {
        /* Soft liquid water droplet pop */
        playToneVoice(ctx, 440, 0, 0.11, 0.14, "sine", 784);
        return;
      }

      if (stepOrKind === "crack" || stepOrKind === "wobble") {
        var idx = Math.max(0, Math.min(PENTATONIC.length - 1, Number(o.step) || 0));
        playToneVoice(ctx, PENTATONIC[idx] * 0.85, 0, 0.14, 0.16, "triangle", PENTATONIC[idx]);
        return;
      }

      if (stepOrKind === "tap" || stepOrKind === "open") {
        playToneVoice(ctx, 523.25, 0, 0.09, 0.10, "sine", 587.33);
        return;
      }

      if (stepOrKind === "close") {
        playToneVoice(ctx, 392, 0, 0.09, 0.08, "triangle", 310);
        return;
      }

      /* Ascending pentatonic streak chime (step 1..6 -> C5, D5, E5, G5, A5, C6) */
      var streak = typeof stepOrKind === "number"
        ? stepOrKind
        : (Number(o.streak || o.combo) || 1);
      var noteIdx = Math.max(0, Math.min(PENTATONIC.length - 1, streak - 1));
      var note = PENTATONIC[noteIdx];
      playToneVoice(ctx, note, 0, 0.18, 0.18, "sine");
      playToneVoice(ctx, note * 1.5, 0.055, 0.18, 0.10, "sine");
    } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------------------
     TACTILE VISUAL FEEDBACK (<100ms, Motion-Safe)
     ------------------------------------------------------------------------ */
  function getAnchorPoint(elOrCoords, aboveOffset) {
    if (elOrCoords && typeof elOrCoords.x === "number") {
      return { x: elOrCoords.x, y: elOrCoords.y - (aboveOffset || 0) };
    }
    if (elOrCoords && typeof elOrCoords.getBoundingClientRect === "function") {
      var r = elOrCoords.getBoundingClientRect();
      if (r.width > 0 || r.height > 0) {
        return {
          x: r.left + r.width / 2,
          y: Math.max(76, r.top - (aboveOffset || 8))
        };
      }
    }
    return { x: window.innerWidth / 2, y: Math.max(88, window.innerHeight * 0.28) };
  }

  /**
   * Floating micro-badge positioned CLEANLY ABOVE the target button (never overlapping text!)
   */
  function floatBadge(targetEl, text, tone) {
    if (!text || typeof document === "undefined") return;
    var pt = getAnchorPoint(targetEl, 12);
    var el = document.createElement("span");
    el.className = "vcs-float-badge vcs-float-badge--" + (tone || "emerald");
    el.textContent = text;
    el.style.left = Math.max(88, Math.min(window.innerWidth - 88, pt.x)) + "px";
    el.style.top = Math.max(58, Math.min(window.innerHeight - 40, pt.y)) + "px";
    document.body.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, isQuietMotion() ? 900 : 1200);
  }

  /* 300ms Odometer Numeric Count-Up for Coins & XP counters */
  function animateCounter(el, fromVal, toVal, prefix, suffix) {
    if (!el) return;
    var pfx = prefix || "";
    var sfx = suffix || "";
    if (isQuietMotion() || fromVal === toVal || typeof requestAnimationFrame !== "function") {
      el.textContent = pfx + toVal + sfx;
      return;
    }
    var start = performance.now();
    var dur = 300;
    el.classList.add("vcs-odometer-pop");
    function frame(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      var val = Math.round(fromVal + (toVal - fromVal) * eased);
      el.textContent = pfx + val + sfx;
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = pfx + toVal + sfx;
        setTimeout(function () { el.classList.remove("vcs-odometer-pop"); }, 140);
      }
    }
    requestAnimationFrame(frame);
  }

  /* Brief light-sweep highlight across XP bar fill */
  function sweepXpBar(barFillEl) {
    if (!barFillEl || isQuietMotion()) return;
    barFillEl.classList.remove("vcs-xp-sweep");
    void barFillEl.offsetWidth;
    barFillEl.classList.add("vcs-xp-sweep");
    setTimeout(function () { barFillEl.classList.remove("vcs-xp-sweep"); }, 650);
  }

  /* Particle Burst (strictly skipped under Motion: Calm or reduced-motion) */
  function spawnBurst(targetOrCoords, count, paletteName) {
    if (isQuietMotion() || activeParticles >= MAX_PARTICLES || typeof document === "undefined") return;
    var pt = getAnchorPoint(targetOrCoords, -6);
    var colors = PALETTES[paletteName] || PALETTES.gold;
    var n = Math.min(count || 16, MAX_PARTICLES - activeParticles);
    if (n <= 0) return;

    var frag = document.createDocumentFragment();
    var nodes = [];
    for (var i = 0; i < n; i++) {
      var p = document.createElement("span");
      p.className = "vcs-particle";
      var ang = (Math.PI * 2 * i) / n + (Math.random() * 0.45 - 0.22);
      var dist = 28 + Math.random() * 68;
      p.style.left = pt.x + "px";
      p.style.top = pt.y + "px";
      p.style.backgroundColor = colors[i % colors.length];
      p.style.setProperty("--dx", Math.round(Math.cos(ang) * dist) + "px");
      p.style.setProperty("--dy", Math.round(Math.sin(ang) * dist - 14) + "px");
      var sz = 6 + Math.round(Math.random() * 4);
      p.style.width = sz + "px";
      p.style.height = sz + "px";
      frag.appendChild(p);
      nodes.push(p);
    }
    activeParticles += nodes.length;
    document.body.appendChild(frag);
    setTimeout(function () {
      nodes.forEach(function (node) { if (node.parentNode) node.parentNode.removeChild(node); });
      activeParticles = Math.max(0, activeParticles - nodes.length);
    }, 680);
  }

  /* 600ms Anticipation Wobble -> Callback + Burst (for Chests, Eggs, Mythic Harvests, Evolutions) */
  function playAnticipation(el, onReveal, paletteName) {
    if (isQuietMotion() || !el) {
      if (typeof onReveal === "function") onReveal();
      return;
    }
    el.classList.remove("vcs-wobble-600");
    void el.offsetWidth;
    el.classList.add("vcs-wobble-600");
    playChime("wobble", { step: 2 });
    setTimeout(function () {
      el.classList.remove("vcs-wobble-600");
      spawnBurst(el, 24, paletteName || "mythic");
      if (typeof onReveal === "function") onReveal();
    }, 600);
  }

  /* Gentle nudge on wrong answer */
  function gentleMiss(targetEl) {
    playChime("wrong");
    if (!targetEl || isQuietMotion()) return;
    targetEl.classList.remove("vcs-nudge");
    void targetEl.offsetWidth;
    targetEl.classList.add("vcs-nudge");
    setTimeout(function () { targetEl.classList.remove("vcs-nudge"); }, 280);
  }

  /* Clean bottom toast banner */
  function showBanner(title, message, tone) {
    if (typeof document === "undefined") return;
    var el = document.getElementById("vcs-toast-banner");
    if (!el) {
      el = document.createElement("div");
      el.id = "vcs-toast-banner";
      el.className = "vcs-toast-banner";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.innerHTML = '<div class="vcs-toast-title"></div><div class="vcs-toast-msg"></div>';
      document.body.appendChild(el);
    }
    el.className = "vcs-toast-banner is-visible vcs-toast-banner--" + (tone || "emerald");
    el.querySelector(".vcs-toast-title").textContent = String(title || "");
    el.querySelector(".vcs-toast-msg").textContent = String(message || "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, 3800);
  }

  function copyText(text) {
    var val = String(text || "");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(val).catch(function () {
        return legacyCopy(val);
      });
    }
    return legacyCopy(val);
  }

  function legacyCopy(val) {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement("textarea");
        ta.value = val;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error("Copy failed"));
      } catch (err) {
        reject(err);
      }
    });
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", syncMotionClass);
    } else {
      syncMotionClass();
    }
  }

  var api = {
    isSoundEnabled: isSoundEnabled,
    setSoundEnabled: setSoundEnabled,
    isCalmMode: isCalmMode,
    setCalmMode: setCalmMode,
    isQuietMotion: isQuietMotion,
    playChime: playChime,
    playSound: playChime,
    floatBadge: floatBadge,
    floatText: floatBadge,
    animateCounter: animateCounter,
    sweepXpBar: sweepXpBar,
    spawnBurst: spawnBurst,
    spawnSparks: spawnBurst,
    spawnConfetti: spawnBurst,
    playAnticipation: playAnticipation,
    gentleMiss: gentleMiss,
    showBanner: showBanner,
    showMotivationBanner: showBanner,
    copyText: copyText,
    reward: function (targetEl, label, tone, streak) {
      playChime(streak || 1);
      spawnBurst(targetEl, 14, tone || "gold");
      if (label) floatBadge(targetEl, label, tone || "emerald");
    },
    celebrate: function (targetEl, label) {
      playChime("celebrate");
      spawnBurst(targetEl, 26, "mythic");
      if (label) floatBadge(targetEl, label, "gold");
    }
  };

  /* Keep window.VCS_FEEDBACK alias for backwards compatibility */
  window.VCS_FEEDBACK = api;
  return api;
})();
