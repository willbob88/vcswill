/* ==========================================================================
   VCS MATERIAL FEEDBACK, HAPTICS & VISITOR EXPLORER LEVEL ENGINE
   Powers crisp haptic feedback, Material ink ripples, colorful floating XP/+1
   pills, full-screen confetti celebrations, and a persistent Visitor Level Bar
   that grows and levels up as students explore skills.
   ========================================================================== */
window.VCS_FEEDBACK = (function () {
  "use strict";

  var CALM_KEY = "vcswill_calm_mode_v1";
  var SOUND_KEY = "vcswill_sound_v1";
  var VR_MISS_KEY = "vcswill_vr_misses_v2";
  var HUB_BANK_KEY = "vcswill_hub_coins_v1";
  var VISITOR_XP_KEY = "vcswill_visitor_xp_v1";
  var VISITOR_AREAS_KEY = "vcswill_visitor_areas_v1";

  /* Warm C-Major Pentatonic ladder for combo escalation (always harmonious!) */
  var PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];

  var EXPLORER_LEVELS = [
    { level: 1, minXp: 0,    title: "Trail Scout",        icon: "🧭" },
    { level: 2, minXp: 50,   title: "Compass Apprentice", icon: "🧭" },
    { level: 3, minXp: 130,  title: "Terrain Reader",     icon: "📖" },
    { level: 4, minXp: 240,  title: "Mapmaker",           icon: "✍️" },
    { level: 5, minXp: 380,  title: "Horizon Guide",      icon: "🧠" },
    { level: 6, minXp: 550,  title: "Atlas Keeper",       icon: "🌿" },
    { level: 7, minXp: 760,  title: "Summit Navigator",   icon: "⚡" },
    { level: 8, minXp: 1000, title: "Grand Cartographer", icon: "👑" }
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
    mythic: ["#c084fc", "#f472b6", "#38bdf8", "#fde047", "#34d399"],
    psychedelic: ["#ff00cc", "#00f5ff", "#ffe600", "#00ff88", "#a855f7", "#ff4d6d", "#38bdf8", "#facc15"]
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
  var soundEnabled = true;
  var audioCtx = null;
  var masterGain = null;
  var noiseBuffer = null;
  var visitorXp = 0;
  var visitedAreas = {};
  var clickCombo = 0;
  var rapidClickCount = 0;
  var lastRapidClickAt = 0;
  var bannerTimer = null;

  try {
    calmMode = localStorage.getItem(CALM_KEY) === "1";
    var savedSound = localStorage.getItem(SOUND_KEY);
    if (savedSound === "0") soundEnabled = false;
    else if (savedSound === "1") soundEnabled = true;
    visitorXp = parseInt(localStorage.getItem(VISITOR_XP_KEY), 10) || 0;
    var savedArr = JSON.parse(localStorage.getItem(VISITOR_AREAS_KEY) || "[]");
    if (Array.isArray(savedArr)) {
      savedArr.forEach(function (k) { visitedAreas[k] = true; });
    }
  } catch (e) { /* ignore */ }

  function isQuiet() { return systemReducedMotion || calmMode; }
  function isArcadePage() { return document.body && document.body.classList.contains("is-arcade"); }
  function isSoundEnabled() { return soundEnabled; }

  function setSoundEnabled(enabled) {
    soundEnabled = Boolean(enabled);
    try { localStorage.setItem(SOUND_KEY, soundEnabled ? "1" : "0"); } catch (e) { /* ignore */ }
    document.dispatchEvent(new CustomEvent("vcs:soundchange", { detail: { enabled: soundEnabled } }));
    return soundEnabled;
  }

  /* ========================================================================
     ORGANIC WEB AUDIO TACTILE SOUND ENGINE (Zero External Assets)
     - 5–15ms transient attack ("snap") via filtered noise burst
     - Warm organic timbres (wood, water droplet, glass marimba, bell)
     - ±3.5% pitch & ±5% velocity micro-variations (zero ear fatigue)
     - Stereo panning & brightness filtering for spatial awareness
     - Pentatonic combo pitch escalation & strict low-volume ceiling (0.20)
     ======================================================================== */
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
        masterGain.gain.value = 0.20; // Strict low-volume ceiling below media volume
        comp.connect(masterGain);
        masterGain.connect(audioCtx.destination);
        audioCtx._vcsBus = comp;
      }
      if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(function () { /* ignore autoplay block */ });
      }
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function getNoiseBuffer(ctx) {
    if (noiseBuffer) return noiseBuffer;
    var len = Math.max(1, Math.floor(ctx.sampleRate * 0.024));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    }
    noiseBuffer = buf;
    return buf;
  }

  function microShift(val, pct) {
    var p = pct || 0.035;
    return val * (1 + (Math.random() * 2 - 1) * p);
  }

  function createSpatialNode(ctx, x) {
    var dest = ctx._vcsBus || masterGain || ctx.destination;
    if (typeof ctx.createStereoPanner === "function" && typeof x === "number" && window.innerWidth > 0) {
      var panner = ctx.createStereoPanner();
      var norm = (x / window.innerWidth) * 2 - 1;
      panner.pan.value = Math.max(-0.45, Math.min(0.45, norm * 0.55));
      panner.connect(dest);
      return panner;
    }
    return dest;
  }

  /* 6–12ms filtered noise transient for tactile mechanical "snap" */
  function playSnap(ctx, dest, time, freqHz, gainVal, durSec) {
    var src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    var bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(microShift(freqHz, 0.04), time);
    bp.Q.value = 2.2;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(microShift(gainVal, 0.05), time + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, time + (durSec || 0.022));
    src.connect(bp);
    bp.connect(g);
    g.connect(dest);
    src.start(time);
    src.stop(time + (durSec || 0.024) + 0.005);
  }

  /* Organic harmonic voice with lowpass warmth & clean short decay */
  function playVoice(ctx, dest, opts) {
    var t = opts.time;
    var dur = opts.dur || 0.14;
    var fStart = microShift(opts.fStart, 0.035);
    var fEnd = opts.fEnd ? microShift(opts.fEnd, 0.035) : fStart;
    var peak = microShift(opts.gain || 0.14, 0.05);
    var atk = opts.attack || 0.008;

    var osc = ctx.createOscillator();
    osc.type = opts.type || "sine";
    osc.frequency.setValueAtTime(fStart, t);
    if (fEnd !== fStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, fEnd), t + dur * 0.72);
    }

    var filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(opts.cutoff || 3200, t);

    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(dest);

    osc.start(t);
    osc.stop(t + dur + 0.015);

    /* Optional soft 2nd harmonic for glass/marimba shimmer */
    if (opts.shimmer) {
      var h2 = ctx.createOscillator();
      h2.type = "sine";
      h2.frequency.setValueAtTime(fStart * 2, t);
      var hg = ctx.createGain();
      hg.gain.setValueAtTime(0.0001, t);
      hg.gain.linearRampToValueAtTime(peak * opts.shimmer, t + atk);
      hg.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.62);
      h2.connect(filter);
      h2.start(t);
      h2.stop(t + dur * 0.65 + 0.01);
    }
  }

  function playSound(kind, opts) {
    if (!soundEnabled) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    try {
      var o = opts || {};
      var now = ctx.currentTime + 0.002;
      var dest = createSpatialNode(ctx, typeof o.x === "number" ? o.x : window.innerWidth / 2);
      var stepIdx = Math.max(0, Math.min(PENTATONIC.length - 1, (o.combo || 1) - 1));
      var baseNote = PENTATONIC[stepIdx];

      if (kind === "press") {
        /* 5-10ms damped mechanical switch down-tick */
        playSnap(ctx, dest, now, 2100, 0.09, 0.016);
        playVoice(ctx, dest, { time: now, type: "triangle", fStart: 270, fEnd: 175, gain: 0.08, dur: 0.052, attack: 0.005, cutoff: 1300 });
        return;
      }

      if (kind === "tap") {
        /* Crisp wood/droplet release pop climbing the pentatonic combo scale */
        playSnap(ctx, dest, now, 2500, 0.08, 0.018);
        playVoice(ctx, dest, { time: now, type: "sine", fStart: baseNote * 0.72, fEnd: baseNote * 0.96, gain: 0.14, dur: 0.105, attack: 0.006, cutoff: 3400, shimmer: 0.16 });
        return;
      }

      if (kind === "open") {
        /* Bright rising musical fifth (opening / expanding) */
        playSnap(ctx, dest, now, 2800, 0.07, 0.018);
        playVoice(ctx, dest, { time: now, type: "sine", fStart: 523.25, fEnd: 587.33, gain: 0.13, dur: 0.11, attack: 0.007, cutoff: 4200, shimmer: 0.22 });
        playVoice(ctx, dest, { time: now + 0.055, type: "sine", fStart: 783.99, gain: 0.15, dur: 0.16, attack: 0.007, cutoff: 4600, shimmer: 0.25 });
        return;
      }

      if (kind === "close") {
        /* Warm muffled falling contour (closing / canceling / backing out) */
        playVoice(ctx, dest, { time: now, type: "triangle", fStart: 440, fEnd: 310, gain: 0.12, dur: 0.14, attack: 0.008, cutoff: 920 });
        playVoice(ctx, dest, { time: now + 0.045, type: "sine", fStart: 329.63, fEnd: 246.94, gain: 0.10, dur: 0.13, attack: 0.008, cutoff: 820 });
        return;
      }

      if (kind === "select") {
        /* Liquid water-droplet / 100% ring flourish */
        playVoice(ctx, dest, { time: now, type: "sine", fStart: 493.88, fEnd: 783.99, gain: 0.16, dur: 0.13, attack: 0.006, cutoff: 3800, shimmer: 0.24 });
        playVoice(ctx, dest, { time: now + 0.06, type: "sine", fStart: 987.77, gain: 0.14, dur: 0.16, attack: 0.006, cutoff: 4200, shimmer: 0.20 });
        return;
      }

      if (kind === "bond") {
        /* Warm playful bubble-pop rising with bond/care */
        playVoice(ctx, dest, { time: now, type: "sine", fStart: baseNote * 0.85, fEnd: baseNote * 1.18, gain: 0.16, dur: 0.14, attack: 0.007, cutoff: 3600, shimmer: 0.22 });
        return;
      }

      if (kind === "reward") {
        /* Glass-marimba rising fifth dopamine chime */
        playSnap(ctx, dest, now, 3000, 0.06, 0.015);
        playVoice(ctx, dest, { time: now, type: "sine", fStart: 659.25, gain: 0.18, dur: 0.17, attack: 0.007, cutoff: 4400, shimmer: 0.26 });
        playVoice(ctx, dest, { time: now + 0.07, type: "sine", fStart: 987.77, gain: 0.20, dur: 0.22, attack: 0.007, cutoff: 4800, shimmer: 0.28 });
        return;
      }

      if (kind === "crit") {
        /* Crisp crystalline triad impact */
        playSnap(ctx, dest, now, 3200, 0.11, 0.020);
        [783.99, 987.77, 1174.66].forEach(function (f, i) {
          playVoice(ctx, dest, { time: now + i * 0.045, type: "triangle", fStart: f, gain: 0.18, dur: 0.19, attack: 0.005, cutoff: 5200, shimmer: 0.24 });
        });
        return;
      }

      if (kind === "curiosity") {
        /* Playful 4-note ascending arpeggio */
        [523.25, 659.25, 783.99, 1046.50].forEach(function (f, i) {
          playVoice(ctx, dest, { time: now + i * 0.055, type: "sine", fStart: f, gain: 0.17, dur: 0.21, attack: 0.007, cutoff: 4600, shimmer: 0.25 });
        });
        return;
      }

      if (kind === "celebrate" || kind === "milestone") {
        /* Rich multi-layered major-9th celebration chord */
        [523.25, 659.25, 783.99, 1174.66].forEach(function (f, i) {
          playVoice(ctx, dest, { time: now + i * 0.05, type: "sine", fStart: f, gain: 0.19, dur: 0.34, attack: 0.008, cutoff: 4800, shimmer: 0.26 });
        });
        return;
      }

      if (kind === "levelup") {
        /* Euphoric ascending pentatonic fanfare with warm bell shimmer */
        [523.25, 659.25, 783.99, 987.77, 1046.50].forEach(function (f, i) {
          playVoice(ctx, dest, { time: now + i * 0.068, type: i === 4 ? "triangle" : "sine", fStart: f, gain: i === 4 ? 0.24 : 0.18, dur: i === 4 ? 0.44 : 0.24, attack: 0.008, cutoff: 5000, shimmer: 0.30 });
        });
        return;
      }

      if (kind === "gentleMiss") {
        /* Soft, damped wooden knock — never harsh synthetic buzz */
        playVoice(ctx, dest, { time: now, type: "triangle", fStart: 220, fEnd: 155, gain: 0.15, dur: 0.14, attack: 0.008, cutoff: 640 });
        playVoice(ctx, dest, { time: now + 0.065, type: "sine", fStart: 175, fEnd: 138, gain: 0.12, dur: 0.13, attack: 0.008, cutoff: 560 });
        return;
      }

      /* Default organic click */
      playVoice(ctx, dest, { time: now, type: "sine", fStart: baseNote * 0.85, gain: 0.13, dur: 0.10, attack: 0.006, cutoff: 3200 });
    } catch (e) { /* ignore audio errors */ }
  }

  function injectJuiceStyles() {
    if (document.getElementById("vcs-juice-styles")) return;
    var st = document.createElement("style");
    st.id = "vcs-juice-styles";
    st.textContent =
      /* 1. Physicality & Motion: Zero-Latency Compression + Shadow Collapse */
      ".fx-pressed{" +
        "transform:translateY(2.5px) scale(0.95) !important;" +
        "filter:brightness(0.92) !important;" +
        "box-shadow:0 1px 0 rgba(15,23,42,0.38), inset 0 2px 5px rgba(0,0,0,0.18) !important;" +
        "transition:transform 50ms ease-out, box-shadow 50ms ease-out, filter 50ms ease-out !important;" +
      "}" +
      /* Spring Overshoot + Organic Squash & Stretch + Shadow Rebound */
      ".fx-pop{" +
        "animation:fxSpringSquash 240ms cubic-bezier(0.34,1.56,0.64,1) !important;" +
      "}" +
      ".fx-pop--hot{" +
        "animation:fxSpringHot 255ms cubic-bezier(0.34,1.56,0.64,1) !important;" +
      "}" +
      "@keyframes fxSpringSquash{" +
        "0%{transform:translateY(2px) scale(0.94,1.05);}" +
        "46%{transform:translateY(-1.5px) scale(1.038,0.972);box-shadow:0 7px 16px rgba(15,23,42,0.18);}" +
        "78%{transform:translateY(0) scale(0.992,1.008);}" +
        "100%{transform:translateY(0) scale(1,1);}" +
      "}" +
      "@keyframes fxSpringHot{" +
        "0%{transform:translateY(2.5px) scale(0.92,1.07);}" +
        "42%{transform:translateY(-2px) scale(1.055,0.96);box-shadow:0 0 0 3px rgba(245,158,11,0.48), 0 8px 18px rgba(245,158,11,0.28);}" +
        "74%{transform:translateY(0) scale(0.985,1.015);}" +
        "100%{transform:translateY(0) scale(1,1);}" +
      "}" +
      /* 2. Specular Highlight Glint Sweep & High-Contrast State Flash */
      ".fx-glint{" +
        "position:absolute;top:-20%;left:-60%;width:45%;height:140%;pointer-events:none;z-index:4;" +
        "background:linear-gradient(108deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.58) 50%, rgba(255,255,255,0) 100%);" +
        "transform:skewX(-22deg);" +
        "animation:fxGlintSweep 240ms cubic-bezier(0.22,1,0.36,1) forwards;" +
      "}" +
      "@keyframes fxGlintSweep{0%{left:-60%;opacity:0.95;}100%{left:135%;opacity:0;}}" +
      ".fx-state-flash{" +
        "animation:fxStateShift 165ms ease-out !important;" +
      "}" +
      "@keyframes fxStateShift{" +
        "0%{filter:brightness(1.16);box-shadow:0 0 0 3px var(--fx-flash-color, rgba(250,204,21,0.65));}" +
        "100%{filter:brightness(1);}" +
      "}" +
      /* 4. Spatial Neighbor Displacement */
      ".fx-neighbor-push{" +
        "animation:fxNeighborPush 220ms cubic-bezier(0.22,1,0.36,1);" +
      "}" +
      "@keyframes fxNeighborPush{" +
        "0%{transform:translate(0,0);}" +
        "38%{transform:translate(var(--fx-nx,0px), var(--fx-ny,0px));}" +
        "100%{transform:translate(0,0);}" +
      "}" +
      /* 5. Radial Click Charge Progress Ring */
      ".fx-click-ring{" +
        "position:fixed;width:36px;height:36px;margin-left:-18px;margin-top:-18px;" +
        "pointer-events:none;z-index:9998;transform:rotate(-90deg);" +
        "animation:fxRingFade 275ms cubic-bezier(0.16,1,0.3,1) forwards;" +
      "}" +
      "@keyframes fxRingFade{" +
        "0%{opacity:0.96;transform:rotate(-90deg) scale(0.76);}" +
        "55%{opacity:0.92;transform:rotate(-90deg) scale(1.06);}" +
        "100%{opacity:0;transform:rotate(-90deg) scale(1.26);}" +
      "}" +
      /* 3. Varied Geometric Sparks (Dots, Stars, Diamonds, Hollow Rings) */
      ".fx-spark--diamond{border-radius:1px;transform:translate(-50%,-50%) rotate(45deg);}" +
      ".fx-spark--ring{border-radius:50%;background:transparent !important;border:2px solid var(--fx-sp-col,#f59e0b);}" +
      /* Snappy Material Wave & Ripple Overrides (240ms-320ms snappy decay) */
      ".fx-mat-wave{animation-duration:300ms !important;}" +
      ".fx-ripple{animation-duration:290ms !important;}" +
      ".fx-spark{animation-duration:340ms !important;}" +
      /* Calm Mode & Reduced Motion Full Respect */
      "body.is-calm-mode .fx-pressed, body.is-calm-mode .fx-pop, body.is-calm-mode .fx-pop--hot," +
      "body.is-calm-mode .fx-glint, body.is-calm-mode .fx-state-flash, body.is-calm-mode .fx-neighbor-push," +
      "body.is-calm-mode .fx-click-ring{animation:none !important;transition:none !important;}" +
      "@media (prefers-reduced-motion:reduce){" +
        ".fx-pressed,.fx-pop,.fx-pop--hot,.fx-glint,.fx-state-flash,.fx-neighbor-push,.fx-click-ring{animation:none !important;transition:none !important;}" +
      "}";
    (document.head || document.documentElement).appendChild(st);
  }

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

  function ensureClipHost(el) {
    var style = window.getComputedStyle(el);
    if (style.position === "static") el.style.position = "relative";
    if (style.overflow === "visible") el.style.overflow = "hidden";
  }

  /* Material Design Ink Wave inside clicked controls */
  function spawnMaterialWave(el, event, colorHex) {
    if (isQuiet() || !el || !el.getBoundingClientRect) return;
    var rect = el.getBoundingClientRect();
    if (rect.width < 8 || rect.height < 8) return;
    ensureClipHost(el);

    var pt = getCoords(event, el);
    var size = Math.max(rect.width, rect.height) * 2.05;
    var wave = document.createElement("span");
    wave.className = "fx-mat-wave";
    wave.style.width = size + "px";
    wave.style.height = size + "px";
    wave.style.left = (pt.x - rect.left - size / 2) + "px";
    wave.style.top = (pt.y - rect.top - size / 2) + "px";
    if (colorHex) wave.style.backgroundColor = colorHex;
    el.appendChild(wave);
    setTimeout(function () { if (wave.parentNode) wave.parentNode.removeChild(wave); }, 320);
  }

  /* Specular Highlight & Glint Sweep across clicked button/card */
  function spawnGlint(el) {
    if (isQuiet() || !el || !el.getBoundingClientRect) return;
    var rect = el.getBoundingClientRect();
    if (rect.width < 24 || rect.height < 14) return;
    ensureClipHost(el);
    var glint = document.createElement("span");
    glint.className = "fx-glint";
    glint.setAttribute("aria-hidden", "true");
    el.appendChild(glint);
    setTimeout(function () { if (glint.parentNode) glint.parentNode.removeChild(glint); }, 260);
  }

  /* High-Contrast Instant State Shift Flash */
  function flashState(el, colorHex) {
    if (isQuiet() || !el || !el.classList) return;
    if (colorHex) el.style.setProperty("--fx-flash-color", colorHex);
    el.classList.remove("fx-state-flash");
    void el.offsetWidth;
    el.classList.add("fx-state-flash");
    setTimeout(function () { el.classList.remove("fx-state-flash"); }, 180);
  }

  /* Spatial Neighbor Displacement: adjacent sibling controls nudge outward slightly */
  function displaceNeighbors(el, impactPt) {
    if (isQuiet() || !el || !el.parentElement) return;
    var siblings = el.parentElement.children;
    if (!siblings || siblings.length < 2 || siblings.length > 18) return;
    var srcRect = el.getBoundingClientRect();
    var cx = impactPt ? impactPt.x : srcRect.left + srcRect.width / 2;
    var cy = impactPt ? impactPt.y : srcRect.top + srcRect.height / 2;

    for (var i = 0; i < siblings.length; i++) {
      var sib = siblings[i];
      if (sib === el || !sib.getBoundingClientRect || sib.hidden) continue;
      if (!sib.matches || !sib.matches("button, a, summary, .grade-card, .species-card, .daily-day, .sanctuary-pill, .sub-tab, .care-btn, .choice-btn")) continue;
      var r = sib.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      var sx = r.left + r.width / 2;
      var sy = r.top + r.height / 2;
      var dx = sx - cx;
      var dy = sy - cy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 1 || dist > 260) continue;
      var force = Math.max(1.8, (1 - dist / 260) * 4.8);
      sib.style.setProperty("--fx-nx", ((dx / dist) * force).toFixed(1) + "px");
      sib.style.setProperty("--fx-ny", ((dy / dist) * force).toFixed(1) + "px");
      sib.classList.remove("fx-neighbor-push");
      void sib.offsetWidth;
      sib.classList.add("fx-neighbor-push");
      (function (node) {
        setTimeout(function () { node.classList.remove("fx-neighbor-push"); }, 230);
      })(sib);
    }
  }

  /* Subtle Radial Progress Ring that fills up across rapid clicks (20% -> 100%) */
  function spawnClickRing(x, y, progressPct, colorHex) {
    if (isQuiet()) return;
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 36 36");
    svg.setAttribute("class", "fx-click-ring");
    svg.style.left = x + "px";
    svg.style.top = y + "px";

    var r = 13;
    var circ = 2 * Math.PI * r;
    var offset = circ * (1 - Math.max(0.15, Math.min(1, progressPct)));

    var track = document.createElementNS(ns, "circle");
    track.setAttribute("cx", "18");
    track.setAttribute("cy", "18");
    track.setAttribute("r", String(r));
    track.setAttribute("fill", "none");
    track.setAttribute("stroke", "rgba(15,23,42,0.14)");
    track.setAttribute("stroke-width", "3");
    svg.appendChild(track);

    var arc = document.createElementNS(ns, "circle");
    arc.setAttribute("cx", "18");
    arc.setAttribute("cy", "18");
    arc.setAttribute("r", String(r));
    arc.setAttribute("fill", "none");
    arc.setAttribute("stroke", colorHex || "#10b981");
    arc.setAttribute("stroke-width", "3.2");
    arc.setAttribute("stroke-linecap", "round");
    arc.setAttribute("stroke-dasharray", circ.toFixed(1));
    arc.setAttribute("stroke-dashoffset", offset.toFixed(1));
    svg.appendChild(arc);

    document.body.appendChild(svg);
    setTimeout(function () { if (svg.parentNode) svg.parentNode.removeChild(svg); }, 285);
  }

  function spawnRipple(x, y, tone, large) {
    if (isQuiet()) return;
    var ring = document.createElement("span");
    ring.className = "fx-ripple" + (tone ? " fx-ripple--" + tone : "") + (large ? " fx-ripple--lg" : "");
    ring.style.left = x + "px";
    ring.style.top = y + "px";
    document.body.appendChild(ring);
    setTimeout(function () { if (ring.parentNode) ring.parentNode.removeChild(ring); }, 310);
  }

  var activeParticles = 0;
  var MAX_PARTICLES = 220;

  function spawnSparks(x, y, count, paletteName) {
    if (isQuiet() || activeParticles >= MAX_PARTICLES) return;
    var colors = PALETTES[paletteName] || (isArcadePage() ? PALETTES.arcade : PALETTES.hub);
    var total = Math.min(count || 10, MAX_PARTICLES - activeParticles);
    if (total <= 0) return;
    var shapeVariants = ["", " fx-spark--star", " fx-spark--diamond", " fx-spark--ring"];
    var angleOffset = Math.random() * Math.PI * 2; // Micro-variation every click!
    var frag = document.createDocumentFragment();
    var nodes = [];

    for (var i = 0; i < total; i++) {
      var dot = document.createElement("span");
      var shapeCls = shapeVariants[(i + Math.floor(Math.random() * 2)) % shapeVariants.length];
      dot.className = "fx-spark" + shapeCls;
      var angle = angleOffset + (Math.PI * 2 * i) / total + (Math.random() * 0.52 - 0.26);
      var dist = 24 + Math.random() * (total > 12 ? 62 : 30);
      var dx = Math.round(Math.cos(angle) * dist);
      var dy = Math.round(Math.sin(angle) * dist - 8);
      var size = total > 12 ? 6 + Math.round(Math.random() * 5) : 5 + Math.round(Math.random() * 3.5);
      var col = colors[(i + toneIdx) % colors.length];

      dot.style.left = x + "px";
      dot.style.top = y + "px";
      dot.style.width = size + "px";
      dot.style.height = size + "px";
      dot.style.backgroundColor = col;
      dot.style.setProperty("--fx-sp-col", col);
      dot.style.setProperty("--fx-dx", dx + "px");
      dot.style.setProperty("--fx-dy", dy + "px");
      frag.appendChild(dot);
      nodes.push(dot);
    }
    activeParticles += nodes.length;
    document.body.appendChild(frag);
    setTimeout(function () {
      nodes.forEach(function (node) { if (node.parentNode) node.parentNode.removeChild(node); });
      activeParticles = Math.max(0, activeParticles - nodes.length);
    }, 370);
  }

  function spawnConfetti(targetOrCoords, count, paletteName) {
    if (isQuiet() || activeParticles >= MAX_PARTICLES) return;
    var pt = targetOrCoords && typeof targetOrCoords.x === "number"
      ? targetOrCoords
      : getCoords(null, targetOrCoords);
    var colors = PALETTES[paletteName] || PALETTES.mythic;
    var total = Math.min(count || 28, MAX_PARTICLES - activeParticles);
    if (total <= 0) return;
    var frag = document.createDocumentFragment();
    var nodes = [];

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
      frag.appendChild(piece);
      nodes.push(piece);
    }
    activeParticles += nodes.length;
    document.body.appendChild(frag);
    setTimeout(function () {
      nodes.forEach(function (node) { if (node.parentNode) node.parentNode.removeChild(node); });
      activeParticles = Math.max(0, activeParticles - nodes.length);
    }, 950);
  }

  function levelUpShower() {
    playSound("levelup");
    if (isQuiet()) return;
    var w = window.innerWidth;
    var h = Math.min(window.innerHeight * 0.32, 220);
    spawnConfetti({ x: w * 0.22, y: h }, 26, "mythic");
    spawnConfetti({ x: w * 0.50, y: h * 0.75 }, 30, "curiosity");
    spawnConfetti({ x: w * 0.78, y: h }, 26, "success");
  }

  /* 5-Tier Escalating Psychedelic Confetti & Prism Bubble Shower */
  function spawnPsychedelicWave(x, y, count, spreadX, fallDist) {
    if (isQuiet() || activeParticles >= MAX_PARTICLES) return;
    var total = Math.min(count, MAX_PARTICLES - activeParticles);
    if (total <= 0) return;
    var colors = PALETTES.psychedelic;
    var shapes = ["", " fx-confetti--bubble", " fx-confetti--star", " fx-confetti--ribbon"];
    var frag = document.createDocumentFragment();
    var nodes = [];

    for (var i = 0; i < total; i++) {
      var piece = document.createElement("span");
      var shapeCls = shapes[i % shapes.length];
      piece.className = "fx-confetti fx-confetti--psy" + shapeCls;
      var angle = -Math.PI / 2 + (Math.random() * Math.PI * 1.65 - Math.PI * 0.825);
      var dist = (spreadX || 95) * (0.45 + Math.random() * 0.95);
      var dx = Math.round(Math.cos(angle) * dist);
      var dy = Math.round(Math.sin(angle) * dist - (fallDist || 35));
      var rot = Math.round(Math.random() * 720 - 360);
      var col = colors[(i + Math.floor(Math.random() * colors.length)) % colors.length];
      piece.style.left = Math.max(12, Math.min(window.innerWidth - 12, x + (Math.random() * 44 - 22))) + "px";
      piece.style.top = Math.max(12, Math.min(window.innerHeight - 12, y + (Math.random() * 24 - 12))) + "px";
      piece.style.backgroundColor = col;
      piece.style.color = col;
      piece.style.setProperty("--fx-dx", dx + "px");
      piece.style.setProperty("--fx-dy", dy + "px");
      piece.style.setProperty("--fx-rot", rot + "deg");
      frag.appendChild(piece);
      nodes.push(piece);
    }
    activeParticles += nodes.length;
    document.body.appendChild(frag);
    setTimeout(function () {
      nodes.forEach(function (node) { if (node.parentNode) node.parentNode.removeChild(node); });
      activeParticles = Math.max(0, activeParticles - nodes.length);
    }, 1050);
  }

  function spawnPsychedelicShower(tier, originEl) {
    if (isQuiet()) return;
    var lvl = Math.max(1, Math.min(5, tier || 1));
    var pt = getCoords(null, originEl);
    var w = window.innerWidth;
    var h = window.innerHeight;

    if (lvl === 1) {
      spawnRipple(pt.x, pt.y, "violet", false);
      spawnPsychedelicWave(pt.x, pt.y, 18, 95, 28);
    } else if (lvl === 2) {
      spawnRipple(pt.x, pt.y, "violet", true);
      spawnPsychedelicWave(pt.x, pt.y, 28, 125, 36);
      spawnSparks(pt.x, pt.y, 12, "psychedelic");
    } else if (lvl === 3) {
      spawnRipple(pt.x, pt.y, "gold", true);
      spawnPsychedelicWave(pt.x, pt.y, 26, 145, 42);
      spawnPsychedelicWave(w * 0.25, h * 0.2, 16, 120, 20);
      spawnPsychedelicWave(w * 0.75, h * 0.2, 16, 120, 20);
    } else if (lvl === 4) {
      spawnRipple(pt.x, pt.y, "crit", true);
      spawnPsychedelicWave(pt.x, pt.y, 32, 165, 50);
      spawnPsychedelicWave(w * 0.18, h * 0.16, 22, 140, 24);
      spawnPsychedelicWave(w * 0.5, h * 0.12, 24, 150, 24);
      spawnPsychedelicWave(w * 0.82, h * 0.16, 22, 140, 24);
    } else {
      /* Tier 5: Multi-Wave Supernova Psychedelic Confetti Storm! */
      spawnRipple(pt.x, pt.y, "gold", true);
      spawnPsychedelicWave(pt.x, pt.y, 38, 185, 55);
      spawnPsychedelicWave(w * 0.16, h * 0.15, 24, 150, 25);
      spawnPsychedelicWave(w * 0.5, h * 0.10, 28, 165, 28);
      spawnPsychedelicWave(w * 0.84, h * 0.15, 24, 150, 25);
      setTimeout(function () {
        if (isQuiet()) return;
        spawnRipple(pt.x, pt.y, "violet", true);
        spawnPsychedelicWave(w * 0.30, h * 0.22, 22, 150, 30);
        spawnPsychedelicWave(w * 0.70, h * 0.22, 22, 150, 30);
      }, 220);
    }
  }

  function popElement(el, hot) {
    if (!el || !el.classList || isQuiet()) return;
    var cls = hot ? "fx-pop--hot" : "fx-pop";
    el.classList.remove("fx-pop", "fx-pop--hot");
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, 265);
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
      var titleDiv = document.createElement("div");
      titleDiv.className = "fx-motive-title";
      var msgDiv = document.createElement("div");
      msgDiv.className = "fx-motive-msg";
      existing.appendChild(titleDiv);
      existing.appendChild(msgDiv);
      document.body.appendChild(existing);
    }
    existing.className = "fx-motive-banner is-visible fx-motive-banner--" + (tone || "gold");
    var tNode = existing.querySelector(".fx-motive-title");
    var mNode = existing.querySelector(".fx-motive-msg");
    if (tNode) tNode.textContent = String(title || "");
    if (mNode) mNode.textContent = String(message || "");

    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { existing.classList.remove("is-visible"); }, 4000);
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

  function copyText(text) {
    var val = String(text || "");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(val).catch(function () {
        return legacyCopy(val);
      });
    }
    return legacyCopy(val);
  }

  function reward(targetEl, label, tone) {
    var pt = getCoords(null, targetEl);
    vibrate(tone === "crit" ? "crit" : "reward");
    playSound(tone === "crit" ? "crit" : "reward", { x: pt.x });
    spawnRipple(pt.x, pt.y, tone || "emerald", false);
    spawnSparks(pt.x, pt.y, 12, tone === "crit" ? "crit" : "success");
    if (label) floatText(pt, label, tone || "emerald");
  }

  function celebrate(targetEl, label) {
    var pt = getCoords(null, targetEl);
    vibrate("milestone");
    playSound("celebrate", { x: pt.x });
    spawnRipple(pt.x, pt.y, "gold", true);
    spawnSparks(pt.x, pt.y, 18, "mythic");
    spawnConfetti(pt, 26, "mythic");
    if (label) floatText(pt, label, "gold");
  }

  function curiosityBurst(targetEl, label) {
    var pt = getCoords(null, targetEl);
    vibrate("curiosity");
    playSound("curiosity", { x: pt.x });
    spawnRipple(pt.x, pt.y, "violet", true);
    spawnSparks(pt.x, pt.y, 20, "curiosity");
    spawnConfetti(pt, 22, "curiosity");
    if (label) floatText(pt, label, "violet");
  }

  function gentleMiss(targetEl) {
    var pt = getCoords(null, targetEl);
    vibrate("gentleMiss");
    playSound("gentleMiss", { x: pt.x });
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
    if (typeof window !== "undefined" && window.VCS_STATE && typeof window.VCS_STATE.getExplorerProgress === "function") {
      var st = window.VCS_STATE.getState();
      var unified = window.VCS_STATE.getExplorerProgress(Object.assign({}, st, { xp: visitorXp }));
      return {
        xp: unified.xp,
        level: unified.level,
        title: unified.title,
        icon: "🧭",
        next: unified.next,
        pct: unified.pct,
        xpToNext: unified.xpToNext,
        areasCount: Object.keys(visitedAreas).length
      };
    }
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

      if (clickCombo > 0 && clickCombo % 3 === 0) {
        bankHubCoins(10);
        showMotivationBanner(
          "🔥 " + clickCombo + "-Skill Comprehension Streak!",
          "Real reading mastery! +10 Bonus Pet Coins" + (after.next ? " · Only " + after.xpToNext + " XP to Lv. " + after.next.level + "!" : "!"),
          tone
        );
      }
    }

    document.dispatchEvent(new CustomEvent("vcs:visitorxp", {
      detail: { progress: after, leveledUp: leveledUp, gain: gain, isNewArea: isNewArea }
    }));

    return { progress: after, leveledUp: leveledUp, isNewArea: isNewArea };
  }

  /* Global Continuous Tactile, Visual & Organic Auditory Reinforcement */
  function attachGlobalListeners() {
    injectJuiceStyles();
    syncCalmBodyClass();

    var INTERACTIVE_SEL = "a, button, summary, .stage-art-wrap--interactive, .species-card";
    var CLOSE_HINT_RE = /\b(cancel|close|leave|delete|wipe|reset|back)\b|←/i;

    /* 1. Zero-Latency Compression + Visuo-Audio Press Down-Tick on pointerdown (< 10ms) */
    document.addEventListener("pointerdown", function (event) {
      var target = event.target && event.target.closest ? event.target.closest(INTERACTIVE_SEL) : null;
      if (!target || target.disabled) return;
      if (!isQuiet()) target.classList.add("fx-pressed");
      if (target.id !== "sound-toggle") {
        var pt = getCoords(event, target);
        playSound("press", { x: pt.x });
      }
    });

    function clearPressed() {
      document.querySelectorAll(".fx-pressed").forEach(function (el) { el.classList.remove("fx-pressed"); });
    }
    document.addEventListener("pointerup", clearPressed);
    document.addEventListener("pointercancel", clearPressed);

    /* 2-6. Layered Spring Overshoot, Glint, State Shift, Neighbor Ripple, Combo Ring & Rising/Falling Audio */
    document.addEventListener("click", function (event) {
      var target = event.target && event.target.closest ? event.target.closest(INTERACTIVE_SEL) : null;
      if (!target || target.disabled) return;

      var now = Date.now();
      rapidClickCount = (now - lastRapidClickAt <= 1350) ? rapidClickCount + 1 : 1;
      lastRapidClickAt = now;

      var chargeStep = ((rapidClickCount - 1) % 5) + 1; // 1..5 -> 20%..100% radial ring
      var chargePct = chargeStep / 5;
      var isHotCombo = rapidClickCount >= 3;
      var isFullCharge = chargeStep === 5;

      var pt = getCoords(event, target);
      var tone = nextTone();
      var paletteColors = isArcadePage() ? PALETTES.arcade : PALETTES.hub;
      var waveColor = paletteColors[toneIdx % paletteColors.length];

      /* Contextual Rising vs. Falling Pitch Contour (avoid double-firing on <summary> which handles open/close via toggle) */
      if (target.tagName !== "SUMMARY" && target.id !== "sound-toggle") {
        var isClosing = target.classList.contains("arcade-btn--danger") ||
          CLOSE_HINT_RE.test((target.id || "") + " " + (target.textContent || ""));
        if (isClosing) {
          playSound("close", { x: pt.x });
        } else if (isFullCharge) {
          playSound("select", { x: pt.x, combo: rapidClickCount });
        } else {
          playSound("tap", { x: pt.x, combo: rapidClickCount });
        }
      }

      vibrate(isFullCharge ? "select" : "tap");
      popElement(target, isHotCombo);
      spawnGlint(target);
      flashState(target, waveColor);
      spawnMaterialWave(target, event, waveColor);
      spawnRipple(pt.x, pt.y, tone, isFullCharge);
      spawnClickRing(pt.x, pt.y, chargePct, isFullCharge ? "#f59e0b" : waveColor);
      displaceNeighbors(target, pt);

      var baseCount = isArcadePage() ? 9 : 6;
      var sparkCount = isFullCharge ? baseCount + 6 : isHotCombo ? baseCount + 3 : baseCount;
      spawnSparks(pt.x, pt.y, sparkCount, isFullCharge ? "curiosity" : isArcadePage() ? "arcade" : "hub");
    });

    document.addEventListener("change", function (event) {
      var sel = event.target && event.target.closest ? event.target.closest("select") : null;
      if (!sel) return;
      var pt = getCoords(null, sel);
      vibrate("select");
      playSound("select", { x: pt.x });
      popElement(sel, false);
      flashState(sel, "#38bdf8");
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
    playSound: playSound,
    isSoundEnabled: isSoundEnabled,
    setSoundEnabled: setSoundEnabled,
    spawnMaterialWave: spawnMaterialWave,
    spawnGlint: spawnGlint,
    flashState: flashState,
    displaceNeighbors: displaceNeighbors,
    spawnClickRing: spawnClickRing,
    spawnRipple: spawnRipple,
    spawnSparks: spawnSparks,
    spawnConfetti: spawnConfetti,
    spawnPsychedelicShower: spawnPsychedelicShower,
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
    isCalmMode: isCalmMode,
    copyText: copyText
  };
})();
