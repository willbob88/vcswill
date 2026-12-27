/* ==========================================================================
   VERMONT CREATURE SCHOOL — 60fps GRAPHICS, EVOLUTION & STATIC FOG ENGINE
   Renders:
     - Glowing Flying Turtle Academy Emblem (Hero Entry Gate)
     - 5-Stage Evolving Subject Creatures (Hatchling -> Mythic)
     - 3 Stage-3+ Playstyle Branches (Sage/Oracle, Vanguard/Striker, Architect)
     - Orbiting Crystalline Halo Gems (Crown Mastery) + Flame Aura (Grit)
     - Dormant Eggs / Sealed Rifts for future subjects
     - Full-bleed Ambient Canvas: The Static fog (clears with Raid progress)
       + Seasonal Vermont Vibes (snow / October leaves)
     - Screen-shake & Web Audio SFX (respects Reduced Motion & Focus Lock)
   ========================================================================== */
(function (global) {
  "use strict";

  var audioCtx = null;

  function playTone(freq, dur, type, vol) {
    if (document.documentElement.classList.contains("vcs-focus-lock")) return;
    if (localStorage.getItem("vcs_v2_sound") === "off") return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol || 0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.18));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (dur || 0.18));
    } catch (e) { /* ignore */ }
  }

  function playSfx(kind) {
    if (kind === "crit") {
      playTone(523.25, 0.11, "sawtooth", 0.09);
      setTimeout(function () { playTone(783.99, 0.16, "triangle", 0.1); }, 70);
      setTimeout(function () { playTone(1046.5, 0.24, "sine", 0.11); }, 140);
      triggerScreenShake();
    } else if (kind === "hit") {
      playTone(440, 0.1, "triangle", 0.08);
      setTimeout(function () { playTone(659.25, 0.15, "sine", 0.08); }, 65);
    } else if (kind === "damage") {
      playTone(170, 0.18, "sawtooth", 0.09);
      triggerScreenShake();
    } else if (kind === "evolve") {
      [392, 523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        setTimeout(function () { playTone(f, 0.22, "triangle", 0.09); }, i * 85);
      });
    } else {
      playTone(587.33, 0.08, "sine", 0.05);
    }
  }

  function triggerScreenShake() {
    if (document.documentElement.classList.contains("vcs-reduced-motion")) return;
    document.body.classList.remove("is-shaking");
    void document.body.offsetWidth;
    document.body.classList.add("is-shaking");
    setTimeout(function () { document.body.classList.remove("is-shaking"); }, 300);
  }

  /* ------------------------------------------------------------------------
     HERO FLYING TURTLE EMBLEM (Animated Glowing SVG)
     ------------------------------------------------------------------------ */
  function renderFlyingTurtleSvg() {
    return (
      '<svg viewBox="0 0 260 180" role="img" aria-label="Glowing Flying Turtle Emblem of Vermont Creature School">' +
        '<defs>' +
          '<linearGradient id="ft-shell" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#2dd4bf"/>' +
            '<stop offset="55%" stop-color="#0f766e"/>' +
            '<stop offset="100%" stop-color="#1e3a8a"/>' +
          '</linearGradient>' +
          '<linearGradient id="ft-wing" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#fde047"/>' +
            '<stop offset="50%" stop-color="#38bdf8"/>' +
            '<stop offset="100%" stop-color="#a855f7"/>' +
          '</linearGradient>' +
        '</defs>' +
        /* Glowing aura ring */
        '<ellipse cx="130" cy="96" rx="88" ry="52" fill="none" stroke="url(#ft-wing)" stroke-width="2" stroke-dasharray="6 6" opacity="0.7">' +
          '<animateTransform attributeName="transform" type="rotate" from="0 130 96" to="360 130 96" dur="18s" repeatCount="indefinite"/>' +
        '</ellipse>' +
        /* Left & Right Aurora Wings */
        '<path d="M105 92 C60 40, 22 46, 18 78 C42 74, 58 84, 46 104 C72 98, 88 102, 105 104 Z" fill="url(#ft-wing)" opacity="0.92"/>' +
        '<path d="M155 92 C200 40, 238 46, 242 78 C218 74, 202 84, 214 104 C188 98, 172 102, 155 104 Z" fill="url(#ft-wing)" opacity="0.92"/>' +
        /* Turtle Shell with geometric runes */
        '<ellipse cx="130" cy="98" rx="44" ry="30" fill="url(#ft-shell)" stroke="#fde047" stroke-width="2.5"/>' +
        '<polygon points="130,74 148,88 142,110 118,110 112,88" fill="none" stroke="#99f6e4" stroke-width="2"/>' +
        '<circle cx="130" cy="94" r="6" fill="#fde047"/>' +
        /* Head & Glowing Eyes */
        '<ellipse cx="130" cy="56" rx="18" ry="15" fill="#14b8a6" stroke="#fde047" stroke-width="2"/>' +
        '<circle cx="123" cy="53" r="3.4" fill="#fef08a"/>' +
        '<circle cx="137" cy="53" r="3.4" fill="#fef08a"/>' +
        /* Crown Spark */
        '<polygon points="130,26 135,38 147,38 137,45 141,56 130,49 119,56 123,45 113,38 125,38" fill="#fde047" opacity="0.9"/>' +
      '</svg>'
    );
  }

  /* ------------------------------------------------------------------------
     5-STAGE EVOLVING CREATURE + BRANCHING FORM + HALO GEMS + FLAME AURA
     ------------------------------------------------------------------------ */
  var STAGE_NAMES = ["Hatchling", "Apprentice", "Guardian", "Ascendant", "Mythic"];

  function getStageFromXp(xp) {
    var v = Number(xp) || 0;
    if (v >= 1200) return 5;
    if (v >= 700) return 4;
    if (v >= 350) return 3;
    if (v >= 120) return 2;
    return 1;
  }

  function getBranchIdentity(playstyleStats, stage) {
    if (stage < 3) return null;
    var p = playstyleStats || {};
    var a = p.accuracyWins || 0;
    var s = p.speedGeoWins || 0;
    var r = p.reflectionWins || 0;
    if (s >= a && s >= r && s > 0) return { id: "vanguard", label: "Vanguard / Striker", color: "#38bdf8" };
    if (r >= a && r >= s && r > 0) return { id: "architect", label: "Architect / Tactician", color: "#c084fc" };
    return { id: "sage", label: "Sage / Oracle", color: "#fde047" };
  }

  function renderCreatureSvg(creatureId, opts) {
    var o = opts || {};
    var stage = Math.max(1, Math.min(5, Number(o.stage) || 1));
    var halos = Array.isArray(o.halos) ? o.halos : [];
    var flameLevel = Number(o.flameLevel) || 1;
    var branch = o.branch || null;
    var dormant = Boolean(o.dormant);
    var scale = 0.78 + stage * 0.065;

    var pal = creatureId === "sovereign-sphinx"
      ? { primary: "#f59e0b", secondary: "#fde047", glow: "#fbbf24" }
      : creatureId === "focus-fox"
        ? { primary: "#2dd4bf", secondary: "#38bdf8", glow: "#5eead4" }
        : creatureId === "spark-serpent"
          ? { primary: "#22c55e", secondary: "#86efac", glow: "#4ade80" }
          : creatureId === "matrix-manticore"
            ? { primary: "#818cf8", secondary: "#c4b5fd", glow: "#a5b4fc" }
            : { primary: "#f472b6", secondary: "#fbcfe8", glow: "#f9a8d4" };

    if (dormant) {
      return (
        '<svg viewBox="0 0 180 145" width="160" height="135" aria-hidden="true">' +
          '<ellipse cx="90" cy="82" rx="34" ry="44" fill="#1e293b" stroke="' + pal.primary + '" stroke-width="2.5" stroke-dasharray="6 4"/>' +
          '<path d="M72 72 L90 54 L108 72 L90 104 Z" fill="' + pal.primary + '" opacity="0.28"/>' +
          '<circle cx="90" cy="78" r="10" fill="' + pal.secondary + '" opacity="0.85"/>' +
        '</svg>'
      );
    }

    /* Orbiting Crystalline Halo Gems */
    var haloMarkup = "";
    halos.slice(0, 6).forEach(function (h, idx) {
      var angle = (idx / Math.max(1, Math.min(6, halos.length))) * Math.PI * 2;
      var gx = 90 + Math.cos(angle) * 44;
      var gy = 26 + Math.sin(angle) * 9;
      var gColor = h.color || pal.secondary;
      haloMarkup += '<polygon points="' + gx + ',' + (gy - 6) + ' ' + (gx + 5) + ',' + gy + ' ' + gx + ',' + (gy + 6) + ' ' + (gx - 5) + ',' + gy + '" fill="' + gColor + '" stroke="#ffffff" stroke-width="1"/>';
    });

    /* Flame Aura (Grit & Growth) */
    var auraOpacity = Math.min(0.65, 0.16 + flameLevel * 0.08);
    var branchRing = branch
      ? '<circle cx="90" cy="82" r="54" fill="none" stroke="' + branch.color + '" stroke-width="2" stroke-dasharray="8 5" opacity="0.8"/>'
      : "";

    var bodyShape = creatureId === "sovereign-sphinx"
      ? /* Sovereign Sphinx silhouette with royal crest & wings */
        '<path d="M44 92 L24 60 L58 72 Z M136 92 L156 60 L122 72 Z" fill="' + pal.secondary + '" opacity="0.88"/>' +
        '<ellipse cx="90" cy="96" rx="34" ry="26" fill="' + pal.primary + '" stroke="#fff" stroke-width="1.5"/>' +
        '<polygon points="70,66 90,42 110,66 102,88 78,88" fill="' + pal.primary + '" stroke="' + pal.secondary + '" stroke-width="2"/>' +
        '<circle cx="82" cy="70" r="3.6" fill="#fef08a"/><circle cx="98" cy="70" r="3.6" fill="#fef08a"/>'
      : /* Focus Fox silhouette with twin astral ears & glowing tail */
        '<path d="M118 106 C148 96, 154 64, 134 54 C138 74, 126 84, 110 92 Z" fill="' + pal.secondary + '" opacity="0.9"/>' +
        '<ellipse cx="90" cy="98" rx="30" ry="24" fill="' + pal.primary + '" stroke="#fff" stroke-width="1.5"/>' +
        '<polygon points="68,66 62,38 82,56" fill="' + pal.secondary + '"/>' +
        '<polygon points="112,66 118,38 98,56" fill="' + pal.secondary + '"/>' +
        '<circle cx="90" cy="70" r="21" fill="' + pal.primary + '" stroke="' + pal.secondary + '" stroke-width="2"/>' +
        '<circle cx="82" cy="69" r="3.5" fill="#fef08a"/><circle cx="98" cy="69" r="3.5" fill="#fef08a"/>';

    return (
      '<svg viewBox="0 0 180 145" width="165" height="138" aria-hidden="true">' +
        '<ellipse cx="90" cy="86" rx="58" ry="44" fill="' + pal.glow + '" opacity="' + auraOpacity + '"/>' +
        branchRing +
        '<g transform="translate(90 86) scale(' + scale.toFixed(2) + ') translate(-90 -86)">' +
          bodyShape +
        '</g>' +
        haloMarkup +
      '</svg>'
    );
  }

  /* ------------------------------------------------------------------------
     AMBIENT BACKGROUND CANVAS: THE STATIC FOG + SEASONAL VERMONT VIBES
     ------------------------------------------------------------------------ */
  var fogStrength = 0.65; /* 0.0 (cleared) -> 1.0 (heavy Static) */

  function setStaticFogLevel(pctRemaining) {
    fogStrength = Math.max(0.08, Math.min(0.85, Number(pctRemaining) || 0.5));
  }

  function startAmbientCanvas(canvasId) {
    var canvas = document.getElementById(canvasId || "vcs-ambient-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0;
    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    var month = new Date().getMonth(); /* 0=Jan .. 11=Dec */
    var season = (month === 11 || month === 0 || month === 1 || month === 2) ? "snow"
      : (month === 9) ? "leaves" : "motes";

    var particles = [];
    for (var i = 0; i < 42; i++) {
      particles.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        r: 1.5 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.45,
        vy: season === "snow" ? (0.35 + Math.random() * 0.65) : season === "leaves" ? (0.4 + Math.random() * 0.5) : (-0.2 - Math.random() * 0.35),
        alpha: 0.22 + Math.random() * 0.45
      });
    }

    var lastTs = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      if (document.documentElement.classList.contains("vcs-reduced-motion")) {
        ctx.clearRect(0, 0, w, h);
        return;
      }
      var dt = now - lastTs;
      if (dt < 24) return; /* ~40-60fps cap for Chromebook battery friendliness */
      lastTs = now;

      ctx.clearRect(0, 0, w, h);

      /* Subtle Static fog veil that clears as Class Raid HP drops */
      var grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "rgba(15, 23, 42, 0)");
      grad.addColorStop(1, "rgba(2, 6, 23, " + (fogStrength * 0.55).toFixed(2) + ")");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x > w + 10) p.x = -10;
        if (p.x < -10) p.x = w + 10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = season === "snow"
          ? "rgba(224, 242, 254, " + p.alpha + ")"
          : season === "leaves"
            ? "rgba(251, 146, 60, " + p.alpha + ")"
            : "rgba(94, 234, 212, " + p.alpha + ")";
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  }

  global.VCS_CREATURE_ENGINE = {
    STAGE_NAMES: STAGE_NAMES,
    getStageFromXp: getStageFromXp,
    getBranchIdentity: getBranchIdentity,
    renderFlyingTurtleSvg: renderFlyingTurtleSvg,
    renderCreatureSvg: renderCreatureSvg,
    setStaticFogLevel: setStaticFogLevel,
    startAmbientCanvas: startAmbientCanvas,
    playSfx: playSfx,
    triggerScreenShake: triggerScreenShake
  };
})(typeof window !== "undefined" ? window : globalThis);
