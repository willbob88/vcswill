/* ==========================================================================
   VCS AAA GRAPHICS & 60FPS PHYSICS VFX ENGINE (`window.VCS_FX`) — Prompt 27
   Unified High-DPI Canvas, Aurora Backdrop, Physics Particles, 3D Perspective
   Tilt, Cursor Spotlight, SVG Bloom Auras, Staggered Entrances, Rolling
   Counters & Tactile Magnetic/Ripple Buttons.

   Guardrails strictly enforced:
   - Single requestAnimationFrame loop with delta-time clamp (<= 0.05s) and
     strict max particle budget (150 active VFX particles) for 60fps Chromebooks.
   - Automatically pauses when document.hidden === true or Calm/Reduced Motion.
   - All canvases & overlays are pointer-events: none (zero click/scroll blocks).
   - Touch devices (@media (hover: none)) gracefully skip hover tilts & magnets.
   - GPU-only transforms (transform, opacity, filter) & clean listener/node GC.
   ========================================================================== */
window.VCS_FX = (function () {
  "use strict";

  var MAX_VFX_PARTICLES = 150;
  var backdropCanvas = null;
  var backdropCtx = null;
  var vfxCanvas = null;
  var vfxCtx = null;
  var vw = 0;
  var vh = 0;
  var dpr = 1;
  var rafId = null;
  var lastTs = 0;
  var elapsed = 0;

  /* Adaptive Chromebook FPS Guard (throttles ONLY passive ambient particles below ~45fps) */
  var frameMsRing = [];
  var ambientThrottle = 1;
  var backdropTick = 0;
  var farmAmbientAcc = 0;

  /* Pointer & Scroll state (throttled through single rAF) */
  var pointer = { x: -999, y: -999, active: false };
  var scrollY = 0;
  var pointerRafPending = false;
  var hoveredTiltEl = null;
  var hoveredMagnetEl = null;
  var hoveredSpotlightEl = null;
  var hoveredFoilEl = null;
  var supportsHover = false;

  /* Ambient Backdrop Entities */
  var bokehOrbs = [];
  var constNodes = [];

  /* Unified Recycled Physics Particle Pool (capped at MAX_VFX_PARTICLES = 150) */
  var particles = [];
  var particlePool = [];
  var neglectedEmitAcc = 0;
  var counterSnapshots = {};

  function checkSupportsHover() {
    try {
      return Boolean(window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
    } catch (e) {
      return false;
    }
  }

  function isReducedMotion() {
    if (window.VCS_JUICE && typeof window.VCS_JUICE.isQuietMotion === "function" && window.VCS_JUICE.isQuietMotion()) {
      return true;
    }
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    } catch (e) { /* ignore */ }
    return Boolean(document.body && document.body.classList.contains("is-calm-mode"));
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  /* ------------------------------------------------------------------------
     1. SVG BLOOM FILTER PIPELINE & DUAL HIGH-DPI CANVAS SETUP
     ------------------------------------------------------------------------ */
  function injectSvgBloomDefs() {
    if (!document.body || document.getElementById("fx-svg-defs")) return;
    var wrap = document.createElement("div");
    wrap.id = "fx-svg-defs";
    wrap.setAttribute("aria-hidden", "true");
    wrap.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
    wrap.innerHTML =
      '<svg width="0" height="0" focusable="false">' +
        '<defs>' +
          '<filter id="fx-svg-bloom" x="-25%" y="-25%" width="150%" height="150%">' +
            '<feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur"/>' +
            '<feColorMatrix in="blur" type="matrix" values="1.1 0 0 0 0.06  0 1.1 0 0 0.05  0 0 1.1 0 0.02  0 0 0 0.65 0" result="glow"/>' +
            '<feMerge><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/></feMerge>' +
          '</filter>' +
        '</defs>' +
      '</svg>';
    document.body.appendChild(wrap);
  }

  function mountCanvases() {
    if (!document.body) return;
    backdropCanvas = document.getElementById("fx-backdrop");
    if (!backdropCanvas) {
      backdropCanvas = document.createElement("canvas");
      backdropCanvas.id = "fx-backdrop";
      backdropCanvas.className = "fx-backdrop-canvas";
      backdropCanvas.setAttribute("aria-hidden", "true");
      document.body.insertBefore(backdropCanvas, document.body.firstChild);
    }
    backdropCtx = backdropCanvas.getContext("2d");

    vfxCanvas = document.getElementById("fx-vfx-canvas");
    if (!vfxCanvas) {
      vfxCanvas = document.createElement("canvas");
      vfxCanvas.id = "fx-vfx-canvas";
      vfxCanvas.className = "fx-vfx-canvas";
      vfxCanvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(vfxCanvas);
    }
    vfxCtx = vfxCanvas.getContext("2d");

    resizeCanvases();
    seedBackdropEntities();
  }

  function resizeCanvases() {
    vw = Math.max(1, window.innerWidth || 1024);
    vh = Math.max(1, window.innerHeight || 768);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    [backdropCanvas, vfxCanvas].forEach(function (c) {
      if (!c) return;
      c.width = Math.round(vw * dpr);
      c.height = Math.round(vh * dpr);
      c.style.width = vw + "px";
      c.style.height = vh + "px";
    });
  }

  function seedBackdropEntities() {
    if (!bokehOrbs.length) {
      var orbCols = [
        "13, 148, 136",  // emerald teal
        "99, 102, 241",  // arcane indigo
        "245, 158, 11",  // warm gold
        "56, 189, 248",  // sky cyan
        "168, 85, 247"   // soft amethyst
      ];
      for (var i = 0; i < 22; i++) {
        bokehOrbs.push({
          x: rand(0, vw),
          y: rand(0, vh),
          vx: rand(-9, 9),
          vy: rand(-7, 7),
          r: rand(22, 66),
          col: orbCols[i % orbCols.length],
          alpha: rand(0.055, 0.115),
          depth: rand(0.15, 0.65),
          phase: rand(0, Math.PI * 2)
        });
      }
    }
    if (!constNodes.length) {
      for (var j = 0; j < 30; j++) {
        constNodes.push({
          bx: rand(0, vw),
          by: rand(0, vh),
          x: 0,
          y: 0,
          vx: rand(-7, 7),
          vy: rand(-5, 5),
          r: rand(1.3, 2.4),
          depth: rand(0.2, 0.8),
          ox: 0,
          oy: 0
        });
      }
    }
  }

  /* ------------------------------------------------------------------------
     2. AMBIENT ARCANE-AURORA BACKDROP RENDERER (ADAPTIVE FPS-GUARDED)
     ------------------------------------------------------------------------ */
  function drawBackdrop(dt, staticFrame) {
    if (!backdropCtx) return;
    /* Under low-FPS throttle, render passive backdrop at half frame rate */
    if (!staticFrame && ambientThrottle < 0.6) {
      backdropTick = (backdropTick + 1) % 2;
      if (backdropTick === 1) return;
    }
    var ctx = backdropCtx;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    var mxNorm = pointer.active ? (pointer.x / vw - 0.5) : 0;
    var myNorm = pointer.active ? (pointer.y / vh - 0.5) : 0;
    var scrollShift = (scrollY * 0.08) % vh;

    /* 1. Soft translucent arcane-aurora gradient ribbons over warm parchment */
    var blobs = [
      {
        cx: vw * (0.18 + 0.05 * Math.sin(elapsed * 0.28) - mxNorm * 0.04),
        cy: vh * (0.22 + 0.05 * Math.cos(elapsed * 0.22) - myNorm * 0.04),
        rad: Math.max(vw, vh) * 0.44,
        c0: "rgba(13, 148, 136, 0.12)",
        c1: "rgba(13, 148, 136, 0)"
      },
      {
        cx: vw * (0.82 + 0.06 * Math.cos(elapsed * 0.24) + mxNorm * 0.05),
        cy: vh * (0.26 + 0.05 * Math.sin(elapsed * 0.31) - myNorm * 0.03),
        rad: Math.max(vw, vh) * 0.46,
        c0: "rgba(99, 102, 241, 0.11)",
        c1: "rgba(99, 102, 241, 0)"
      },
      {
        cx: vw * (0.52 + 0.07 * Math.sin(elapsed * 0.19) + mxNorm * 0.03),
        cy: vh * (0.78 + 0.05 * Math.cos(elapsed * 0.26) + myNorm * 0.04),
        rad: Math.max(vw, vh) * 0.42,
        c0: "rgba(245, 158, 11, 0.10)",
        c1: "rgba(245, 158, 11, 0)"
      }
    ];
    for (var b = 0; b < blobs.length; b++) {
      var bl = blobs[b];
      var g = ctx.createRadialGradient(bl.cx, bl.cy, 0, bl.cx, bl.cy, bl.rad);
      g.addColorStop(0, bl.c0);
      g.addColorStop(1, bl.c1);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, vw, vh);
    }

    /* 2. Slow-drifting bokeh light orbs with gentle parallax (scaled by adaptive FPS guard) */
    var orbCount = Math.max(6, Math.round(bokehOrbs.length * ambientThrottle));
    for (var i = 0; i < orbCount; i++) {
      var orb = bokehOrbs[i];
      if (!staticFrame) {
        orb.phase += dt * 0.8;
        orb.x += orb.vx * dt;
        orb.y += orb.vy * dt;
        if (orb.x < -orb.r) orb.x = vw + orb.r;
        if (orb.x > vw + orb.r) orb.x = -orb.r;
        if (orb.y < -orb.r) orb.y = vh + orb.r;
        if (orb.y > vh + orb.r) orb.y = -orb.r;
      }
      var px = orb.x - mxNorm * 28 * orb.depth;
      var py = ((orb.y - scrollShift * orb.depth) % (vh + orb.r * 2) + (vh + orb.r * 2)) % (vh + orb.r * 2) - orb.r;
      var pulse = orb.alpha * (0.78 + 0.22 * Math.sin(orb.phase));
      var og = ctx.createRadialGradient(px, py, 0, px, py, orb.r);
      og.addColorStop(0, "rgba(" + orb.col + ", " + pulse.toFixed(3) + ")");
      og.addColorStop(0.6, "rgba(" + orb.col + ", " + (pulse * 0.35).toFixed(3) + ")");
      og.addColorStop(1, "rgba(" + orb.col + ", 0)");
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(px, py, orb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    /* 3. Subtle constellation starlight mesh with scroll parallax + cursor repulsion */
    var nodeCount = Math.max(10, Math.round(constNodes.length * ambientThrottle));
    for (var n = 0; n < nodeCount; n++) {
      var nd = constNodes[n];
      if (!staticFrame) {
        nd.bx += nd.vx * dt;
        nd.by += nd.vy * dt;
        if (nd.bx < 0) nd.bx = vw;
        if (nd.bx > vw) nd.bx = 0;
        if (nd.by < 0) nd.by = vh;
        if (nd.by > vh) nd.by = 0;
      }
      var baseX = nd.bx - mxNorm * 18 * nd.depth;
      var baseY = ((nd.by - scrollShift * nd.depth) % vh + vh) % vh;

      /* Subtle cursor repulsion */
      if (pointer.active && !staticFrame) {
        var dx = baseX - pointer.x;
        var dy = baseY - pointer.y;
        var d2 = dx * dx + dy * dy;
        if (d2 > 1 && d2 < 145 * 145) {
          var dist = Math.sqrt(d2);
          var push = (1 - dist / 145) * 26;
          nd.ox += ((dx / dist) * push - nd.ox) * Math.min(1, dt * 8);
          nd.oy += ((dy / dist) * push - nd.oy) * Math.min(1, dt * 8);
        } else {
          nd.ox *= Math.pow(0.08, dt);
          nd.oy *= Math.pow(0.08, dt);
        }
      }
      nd.x = baseX + nd.ox;
      nd.y = baseY + nd.oy;
    }

    ctx.lineWidth = 1;
    for (var a = 0; a < nodeCount; a++) {
      var na = constNodes[a];
      for (var c = a + 1; c < nodeCount; c++) {
        var nc = constNodes[c];
        var ldx = na.x - nc.x;
        var ldy = na.y - nc.y;
        var ld2 = ldx * ldx + ldy * ldy;
        if (ld2 < 150 * 150) {
          var alpha = (1 - Math.sqrt(ld2) / 150) * 0.14;
          ctx.strokeStyle = "rgba(24, 87, 70, " + alpha.toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(na.x, na.y);
          ctx.lineTo(nc.x, nc.y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = "rgba(24, 87, 70, 0.24)";
      ctx.beginPath();
      ctx.arc(na.x, na.y, na.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     3. PART 4.1: RECYCLED HIGH-DPI PHYSICS VFX POOL (CAP = 150 PARTICLES)
     ------------------------------------------------------------------------ */
  function allocParticle(props) {
    var p = particlePool.length ? particlePool.pop() : {};
    p.kind = props.kind || "spark";
    p.x = props.x || 0;
    p.y = props.y || 0;
    p.vx = props.vx || 0;
    p.vy = props.vy || 0;
    p.gravity = props.gravity || 0;
    p.drag = props.drag != null ? props.drag : 1;
    p.size = props.size || 4;
    p.w = props.w || 6;
    p.h = props.h || 4;
    p.rot = props.rot || 0;
    p.spin = props.spin || 0;
    p.flip = props.flip || 0;
    p.flipSpd = props.flipSpd || 0;
    p.len = props.len || 9;
    p.maxR = props.maxR || 48;
    p.life = props.life || 0;
    p.maxLife = props.maxLife || 0.6;
    p.delay = props.delay || 0;
    p.color = props.color || "#fde047";
    p.p0x = props.p0x || 0;
    p.p0y = props.p0y || 0;
    p.p1x = props.p1x || 0;
    p.p1y = props.p1y || 0;
    p.p2x = props.p2x || 0;
    p.p2y = props.p2y || 0;
    p.trailAcc = 0;
    p.phase = props.phase || 0;
    p.onImpactSelector = props.onImpactSelector || "";
    p.passive = Boolean(props.passive);
    return p;
  }

  function recycleParticle(p) {
    if (p && particlePool.length < MAX_VFX_PARTICLES) {
      particlePool.push(p);
    }
  }

  function pushParticle(props) {
    if (particles.length >= MAX_VFX_PARTICLES) {
      /* Prefer evicting passive ambient particles before interactive bursts */
      var evictIdx = -1;
      for (var i = 0; i < particles.length; i++) {
        if (particles[i].passive) { evictIdx = i; break; }
      }
      var evicted = particles.splice(evictIdx >= 0 ? evictIdx : 0, 1)[0];
      recycleParticle(evicted);
    }
    particles.push(allocParticle(props));
  }

  function pulsePillTarget(selector, color) {
    if (!selector) return;
    var el = document.querySelector(selector);
    if (!el) return;
    el.classList.remove("fx-pill-hit");
    void el.offsetWidth;
    el.classList.add("fx-pill-hit");
    setTimeout(function () { if (el) el.classList.remove("fx-pill-hit"); }, 380);
    var r = el.getBoundingClientRect();
    if (r.width > 0) {
      pushParticle({
        kind: "shockwave",
        x: r.left + r.width * 0.5,
        y: r.top + r.height * 0.5,
        life: 0, maxLife: 0.34, maxR: 32,
        color: color || "#fde047"
      });
    }
  }

  function triggerLumiHappyHop() {
    var hero = document.getElementById("hero-pet-tap");
    if (!hero || isReducedMotion()) return;
    hero.classList.remove("fx-pet-happy-hop");
    void hero.offsetWidth;
    hero.classList.add("fx-pet-happy-hop");
    setTimeout(function () { if (hero) hero.classList.remove("fx-pet-happy-hop"); }, 640);
  }

  function burstPetClick(x, y, isCrit) {
    if (isReducedMotion()) return;
    /* Shockwave halo ring */
    pushParticle({
      kind: "shockwave",
      x: x, y: y,
      life: 0, maxLife: isCrit ? 0.56 : 0.42,
      maxR: isCrit ? 76 : 48,
      color: isCrit ? "#f59e0b" : "#f43f5e"
    });
    /* Glowing additive sparks */
    var sparkCount = isCrit ? 18 : 10;
    for (var i = 0; i < sparkCount; i++) {
      var ang = rand(0, Math.PI * 2);
      var spd = rand(55, isCrit ? 220 : 145);
      pushParticle({
        kind: "spark",
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        gravity: 280, drag: 0.96,
        size: rand(2.5, 5.2),
        life: 0, maxLife: rand(0.45, 0.82),
        color: i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#f43f5e" : "#38bdf8"
      });
    }
    /* Floating hearts */
    var hCount = isCrit ? 5 : 3;
    for (var h = 0; h < hCount; h++) {
      pushParticle({
        kind: "heart",
        x: x + rand(-18, 18), y: y + rand(-10, 8),
        vx: rand(-34, 34), vy: rand(-115, -65),
        gravity: 65, drag: 0.985,
        size: rand(7, 11),
        life: 0, maxLife: rand(0.75, 1.15),
        color: h % 2 === 0 ? "#e11d48" : "#fb7185"
      });
    }
  }

  function launchRewardArc(sourceEl, targetSelector, kind, count) {
    if (isReducedMotion()) return;
    var isXp = kind === "xp";
    var sel = targetSelector || (isXp ? "#vcs-header-xp-pill" : "#vcs-header-coins");
    var targetEl = document.querySelector(sel) || document.getElementById("vcs-header-coins") || document.getElementById("vcs-nav-third-tab");
    if (!targetEl) return;
    var tr = targetEl.getBoundingClientRect();
    if (tr.width <= 0) return;
    var tx = tr.left + tr.width * 0.5;
    var ty = tr.top + tr.height * 0.5;

    var sx = vw * 0.5;
    var sy = vh * 0.55;
    if (sourceEl && typeof sourceEl.getBoundingClientRect === "function") {
      var sr = sourceEl.getBoundingClientRect();
      if (sr.width > 0) {
        sx = sr.left + sr.width * 0.5;
        sy = sr.top + sr.height * 0.5;
      }
    }

    var n = Math.min(count || (isXp ? 5 : 7), 10);
    for (var i = 0; i < n; i++) {
      var jx = rand(-30, 30);
      var jy = rand(-18, 18);
      var midX = (sx + tx) * 0.5 + rand(-95, 95);
      var midY = Math.min(sy, ty) - rand(65, 140);
      pushParticle({
        kind: isXp ? "arcXp" : "arcCoin",
        p0x: sx + jx, p0y: sy + jy,
        p1x: midX,    p1y: midY,
        p2x: tx,      p2y: ty,
        delay: i * 0.052,
        life: 0,
        maxLife: 0.64 + i * 0.028,
        spin: rand(0, Math.PI * 2),
        onImpactSelector: i === n - 1 ? sel : ""
      });
    }
  }

  function launchArcingCoins(sourceEl, count) {
    launchRewardArc(sourceEl, "#vcs-header-coins", "coin", count || 7);
    launchRewardArc(sourceEl, "#vcs-header-xp-pill", "xp", Math.min(4, Math.max(2, Math.round((count || 6) * 0.55))));
    triggerLumiHappyHop();
  }

  function triggerRevealFanfare(originEl) {
    if (isReducedMotion() || !document.body) return;
    /* Volumetric rotating CSS rays + white-out bloom flash (auto-cleaned) */
    var rays = document.createElement("div");
    rays.className = "fx-volumetric-rays";
    rays.setAttribute("aria-hidden", "true");
    document.body.appendChild(rays);
    var rmRays = function () { if (rays.parentNode) rays.parentNode.removeChild(rays); };
    rays.addEventListener("animationend", rmRays, { once: true });
    setTimeout(rmRays, 2100);

    var flash = document.createElement("div");
    flash.className = "fx-bloom-flash";
    flash.setAttribute("aria-hidden", "true");
    document.body.appendChild(flash);
    var rmFlash = function () { if (flash.parentNode) flash.parentNode.removeChild(flash); };
    flash.addEventListener("animationend", rmFlash, { once: true });
    setTimeout(rmFlash, 850);

    /* Multi-layered physics confetti burst */
    var cx = vw * 0.5;
    var cy = vh * 0.42;
    if (originEl && typeof originEl.getBoundingClientRect === "function") {
      var r = originEl.getBoundingClientRect();
      if (r.width > 0) { cx = r.left + r.width * 0.5; cy = r.top + r.height * 0.5; }
    }
    var cols = ["#f59e0b", "#16a34a", "#a855f7", "#e11d48", "#38bdf8", "#fde047"];
    for (var i = 0; i < 48; i++) {
      var ang = rand(0, Math.PI * 2);
      var spd = rand(120, 390);
      pushParticle({
        kind: "confetti",
        x: cx, y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 120,
        gravity: 460, drag: 0.975,
        w: rand(6, 11), h: rand(4, 7),
        rot: rand(0, Math.PI * 2),
        spin: rand(-9, 9),
        flip: rand(0, Math.PI * 2),
        flipSpd: rand(5, 11),
        life: 0, maxLife: rand(1.1, 1.85),
        color: cols[i % cols.length]
      });
    }
  }

  function stepNeglectedMist(dt) {
    var hero = document.getElementById("hero-pet-tap");
    if (!hero || !hero.classList.contains("pa-mood-neglected")) return;
    neglectedEmitAcc += dt;
    if (neglectedEmitAcc < 0.14) return;
    neglectedEmitAcc = 0;
    var r = hero.getBoundingClientRect();
    if (r.width <= 0 || r.bottom < 0 || r.top > vh) return;
    pushParticle({
      kind: "mistDrop",
      passive: true,
      x: r.left + rand(r.width * 0.25, r.width * 0.75),
      y: r.top + 28,
      vx: rand(-8, -2),
      vy: rand(70, 120),
      len: rand(7, 13),
      life: 0, maxLife: rand(0.6, 0.95)
    });
  }

  /* Ambient Maple Leaves / Fireflies on pets.html matched to active lighting toggle (FPS-guarded) */
  function stepFarmAmbientParticles(dt) {
    if (ambientThrottle < 0.5) return;
    var hero = document.querySelector(".hero-diorama, .farm-meadow-stage");
    if (!hero) return;
    var hr = hero.getBoundingClientRect();
    if (hr.width <= 0 || hr.bottom < 0 || hr.top > vh) return;

    farmAmbientAcc += dt * ambientThrottle;
    if (farmAmbientAcc < 0.65) return;
    farmAmbientAcc = 0;

    var farmStage = document.querySelector("[data-lighting], .farm-lighting-night, .farm-lighting-dusk, .lighting-night, .lighting-dusk");
    var lightMode = (farmStage && farmStage.getAttribute("data-lighting")) || "";
    var isNight = /night|dusk|evening|star/i.test(lightMode) ||
      Boolean(document.querySelector(".farm-lighting-night, .farm-lighting-dusk, .lighting-night, .lighting-dusk, .is-night-sky"));

    if (isNight) {
      pushParticle({
        kind: "firefly",
        passive: true,
        x: hr.left + rand(20, Math.max(40, hr.width - 20)),
        y: hr.top + rand(30, Math.max(60, hr.height - 20)),
        vx: rand(-14, 14),
        vy: rand(-18, -4),
        size: rand(2.2, 3.8),
        phase: rand(0, Math.PI * 2),
        life: 0, maxLife: rand(2.2, 3.6),
        color: "#fde047"
      });
    } else {
      var leafCols = ["#d97706", "#ea580c", "#dc2626", "#f59e0b"];
      pushParticle({
        kind: "mapleLeaf",
        passive: true,
        x: hr.left + rand(16, Math.max(40, hr.width - 16)),
        y: Math.max(54, hr.top + 8),
        vx: rand(12, 28),
        vy: rand(24, 44),
        size: rand(4.5, 6.8),
        rot: rand(0, Math.PI * 2),
        spin: rand(-2.2, 2.2),
        phase: rand(0, Math.PI * 2),
        life: 0, maxLife: rand(2.6, 4.2),
        color: leafCols[Math.floor(Math.random() * leafCols.length)]
      });
    }
  }

  function drawVfxParticles(dt) {
    if (!vfxCtx) return;
    var ctx = vfxCtx;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    stepNeglectedMist(dt);
    stepFarmAmbientParticles(dt);

    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      if (p.delay && p.delay > 0) {
        p.delay -= dt;
        continue;
      }
      p.life += dt;
      var prog = p.life / p.maxLife;
      if (prog >= 1) {
        if (p.onImpactSelector) {
          pulsePillTarget(p.onImpactSelector, p.kind === "arcXp" ? "#34d399" : "#facc15");
        }
        particles.splice(i, 1);
        recycleParticle(p);
        continue;
      }

      if (p.kind === "shockwave") {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3 * (1 - prog);
        ctx.globalAlpha = (1 - prog) * 0.75;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8 + prog * p.maxR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === "spark") {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 1 - prog;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - prog * 0.45), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "heart") {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        var s = p.size;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = Math.min(1, (1 - prog) * 1.35);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.35);
        ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.55, -s, 0, -s * 0.4);
        ctx.bezierCurveTo(s * 0.55, -s, s, -s * 0.35, 0, s * 0.35);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "arcCoin") {
        var u = 1 - prog;
        var x = u * u * p.p0x + 2 * u * prog * p.p1x + prog * prog * p.p2x;
        var y = u * u * p.p0y + 2 * u * prog * p.p1y + prog * prog * p.p2y;
        p.spin += dt * 16;
        p.trailAcc += dt;
        if (p.trailAcc >= 0.036) {
          p.trailAcc = 0;
          pushParticle({
            kind: "spark",
            x: x, y: y,
            vx: rand(-18, 18), vy: rand(-18, 18),
            gravity: 30, drag: 0.94,
            size: rand(2.2, 4.2),
            life: 0, maxLife: 0.32,
            color: "#fde047"
          });
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = "#facc15";
        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 1.6;
        var rx = Math.max(2.4, Math.abs(Math.cos(p.spin)) * 9);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef9c3";
        ctx.beginPath();
        ctx.ellipse(-rx * 0.25, -2.5, rx * 0.3, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "arcXp") {
        var ux = 1 - prog;
        var xx = ux * ux * p.p0x + 2 * ux * prog * p.p1x + prog * prog * p.p2x;
        var yy = ux * ux * p.p0y + 2 * ux * prog * p.p1y + prog * prog * p.p2y;
        p.trailAcc += dt;
        if (p.trailAcc >= 0.045) {
          p.trailAcc = 0;
          pushParticle({
            kind: "spark",
            x: xx, y: yy,
            vx: rand(-14, 14), vy: rand(-14, 14),
            gravity: 12, drag: 0.94,
            size: rand(2, 3.6),
            life: 0, maxLife: 0.28,
            color: "#34d399"
          });
        }
        ctx.save();
        ctx.translate(xx, yy);
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#d1fae5";
        ctx.beginPath();
        ctx.arc(-1.5, -1.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "confetti") {
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        p.flip += p.flipSpd * dt;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.max(0.2, Math.abs(Math.cos(p.flip))));
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.min(1, (1 - prog) * 1.4);
        ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        ctx.restore();
      } else if (p.kind === "mistDrop") {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, " + ((1 - prog) * 0.55).toFixed(3) + ")";
        ctx.lineWidth = 1.8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 2, p.y + p.len);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === "mapleLeaf") {
        p.phase += dt * 2.6;
        p.x += (p.vx + Math.sin(p.phase) * 18) * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        var leafAlpha = prog < 0.15 ? prog / 0.15 : (1 - prog);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, leafAlpha * 0.72);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.65, -p.size * 0.15);
        ctx.lineTo(p.size * 0.25, p.size * 0.85);
        ctx.lineTo(-p.size * 0.25, p.size * 0.85);
        ctx.lineTo(-p.size * 0.65, -p.size * 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (p.kind === "firefly") {
        p.phase += dt * 4.5;
        p.x += (p.vx + Math.sin(p.phase) * 10) * dt;
        p.y += p.vy * dt;
        var glow = Math.sin(prog * Math.PI) * (0.55 + 0.45 * Math.sin(p.phase * 1.4));
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.max(0, glow * 0.85);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     4. MASTER 60FPS LOOP WITH ADAPTIVE CHROMEBOOK FPS GUARD (<45FPS THROTTLE)
     ------------------------------------------------------------------------ */
  function updateAdaptiveFpsGuard(rawMs) {
    if (rawMs <= 0 || rawMs > 250) return;
    frameMsRing.push(rawMs);
    if (frameMsRing.length < 30) return;
    if (frameMsRing.length > 30) frameMsRing.shift();
    var sum = 0;
    for (var i = 0; i < frameMsRing.length; i++) sum += frameMsRing[i];
    var avgMs = sum / frameMsRing.length;
    if (avgMs > 22.4 && ambientThrottle > 0.35) {
      ambientThrottle = Math.max(0.35, ambientThrottle - 0.25);
    } else if (avgMs < 18.8 && ambientThrottle < 1) {
      ambientThrottle = Math.min(1, ambientThrottle + 0.15);
    }
  }

  function masterFrame(ts) {
    if (document.hidden || isReducedMotion()) {
      rafId = null;
      if (isReducedMotion()) {
        drawBackdrop(0, true);
        if (vfxCtx) {
          vfxCtx.save();
          vfxCtx.setTransform(1, 0, 0, 1, 0, 0);
          vfxCtx.clearRect(0, 0, vfxCanvas.width, vfxCanvas.height);
          vfxCtx.restore();
        }
        particles.length = 0;
      }
      return;
    }

    var rawMs = lastTs ? (ts - lastTs) : 16.6;
    updateAdaptiveFpsGuard(rawMs);
    var dt = lastTs ? Math.min(0.05, rawMs / 1000) : 0.016;
    lastTs = ts;
    elapsed += dt;

    drawBackdrop(dt, false);
    drawVfxParticles(dt);

    rafId = window.requestAnimationFrame(masterFrame);
  }

  function startMasterLoop() {
    if (rafId) return;
    if (document.hidden || isReducedMotion()) {
      drawBackdrop(0, true);
      return;
    }
    lastTs = 0;
    rafId = window.requestAnimationFrame(masterFrame);
  }

  function stopMasterLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  /* ------------------------------------------------------------------------
     5. CURSOR SPOTLIGHT, HOLOGRAPHIC FOIL, 3D PERSPECTIVE TILT & MAGNETS
     ------------------------------------------------------------------------ */
  var SPOTLIGHT_SEL = ".skill-item, .grade-card, .pa-card, .hero-diorama, .card-panel, .shop-card, .boss-card, .mission-card";
  var TILT_SEL = ".grade-card, .pa-card, .shop-card, .boss-card, .incubator-box, #egg-tap-target, .pa-crate-icon";
  var TACTILE_BTN_SEL = ".pa-cta-primary, .action-btn--primary, .action-btn--gold, .vcs-primary-btn, .visitor-pass-btn";
  var FOIL_SEL = ".sa-award-card.is-unlocked, .skill-item.is-done-card, .fx-holo-foil, .gz-spin-tile.is-winner, .ez-strip-tile.is-winner, .ba-loot-tile.is-winner, .pa-wheel-wrap.has-winner";

  function decorateInteractiveElements() {
    document.querySelectorAll(SPOTLIGHT_SEL).forEach(function (el) {
      el.classList.add("fx-spotlight");
    });
    document.querySelectorAll(TILT_SEL).forEach(function (el) {
      el.classList.add("fx-tilt-card");
    });
    document.querySelectorAll(TACTILE_BTN_SEL).forEach(function (el) {
      el.classList.add("fx-tactile-btn");
    });
    document.querySelectorAll(".sa-award-card.is-unlocked").forEach(function (el) {
      el.classList.add("fx-collectible-foil");
    });
    syncPetAura();
    syncRollingCounters();
  }

  function ensureGlareLayer(card) {
    var g = card.querySelector(":scope > .fx-glare");
    if (!g) {
      g = document.createElement("span");
      g.className = "fx-glare";
      g.setAttribute("aria-hidden", "true");
      g.innerHTML = '<span class="fx-glare-sheen"></span>';
      card.appendChild(g);
    }
    return g;
  }

  function resetTilt(el) {
    if (!el) return;
    el.classList.remove("fx-tilting");
    el.style.transform = "";
  }

  function resetMagnet(el) {
    if (!el) return;
    el.classList.remove("fx-magnet-active");
    el.style.transform = "";
  }

  function processPointerFrame() {
    pointerRafPending = false;
    if (!supportsHover || isReducedMotion()) return;

    var elUnder = document.elementFromPoint(pointer.x, pointer.y);

    /* 1. Cursor Spotlight specular highlight */
    var spot = elUnder && elUnder.closest ? elUnder.closest(".fx-spotlight") : null;
    if (spot) {
      var sr = spot.getBoundingClientRect();
      spot.style.setProperty("--fx-mx", Math.round(pointer.x - sr.left) + "px");
      spot.style.setProperty("--fx-my", Math.round(pointer.y - sr.top) + "px");
    }
    hoveredSpotlightEl = spot;

    /* 1b. Pointer-tracked Collectible Holographic Foil (--mx / --my %) */
    var foil = elUnder && elUnder.closest ? elUnder.closest(FOIL_SEL) : null;
    if (hoveredFoilEl && hoveredFoilEl !== foil) {
      hoveredFoilEl.classList.remove("fx-foil-active");
    }
    hoveredFoilEl = foil;
    if (foil) {
      var fr = foil.getBoundingClientRect();
      if (fr.width > 0 && fr.height > 0) {
        var fmx = Math.max(0, Math.min(100, ((pointer.x - fr.left) / fr.width) * 100));
        var fmy = Math.max(0, Math.min(100, ((pointer.y - fr.top) / fr.height) * 100));
        foil.style.setProperty("--mx", fmx.toFixed(1) + "%");
        foil.style.setProperty("--my", fmy.toFixed(1) + "%");
        foil.classList.add("fx-foil-active");
      }
    }

    /* 2. 3D Perspective Tilt Card + Moving Glossy Glare */
    var tilt = elUnder && elUnder.closest ? elUnder.closest(".fx-tilt-card") : null;
    if (hoveredTiltEl && hoveredTiltEl !== tilt) resetTilt(hoveredTiltEl);
    hoveredTiltEl = tilt;
    if (tilt) {
      var tr = tilt.getBoundingClientRect();
      if (tr.width > 0 && tr.height > 0) {
        var nx = Math.max(-1, Math.min(1, ((pointer.x - tr.left) / tr.width) * 2 - 1));
        var ny = Math.max(-1, Math.min(1, ((pointer.y - tr.top) / tr.height) * 2 - 1));
        var rx = (-ny * 6.2).toFixed(2);
        var ry = (nx * 7.2).toFixed(2);
        tilt.classList.add("fx-tilting");
        tilt.style.transform = "perspective(1000px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) translate3d(0, -2px, 0)";
        var glare = ensureGlareLayer(tilt);
        var sheen = glare.querySelector(".fx-glare-sheen");
        if (sheen) {
          sheen.style.setProperty("--fx-gx", Math.round(-nx * 46) + "px");
          sheen.style.setProperty("--fx-gy", Math.round(-ny * 36) + "px");
        }
      }
    }

    /* 3. Magnetic Tactile Button Hover Pull (2-4px shift toward cursor) */
    var mag = elUnder && elUnder.closest ? elUnder.closest(".fx-tactile-btn:not(:disabled)") : null;
    if (hoveredMagnetEl && hoveredMagnetEl !== mag) resetMagnet(hoveredMagnetEl);
    hoveredMagnetEl = mag;
    if (mag) {
      var mr = mag.getBoundingClientRect();
      if (mr.width > 0 && mr.height > 0) {
        var mx = Math.max(-1, Math.min(1, ((pointer.x - mr.left) / mr.width) * 2 - 1));
        var my = Math.max(-1, Math.min(1, ((pointer.y - mr.top) / mr.height) * 2 - 1));
        mag.classList.add("fx-magnet-active");
        mag.style.transform = "translate3d(" + (mx * 3.5).toFixed(1) + "px, " + (my * 2.5 - 1.5).toFixed(1) + "px, 0)";
      }
    }
  }

  function spawnClickRipple(btn, clientX, clientY) {
    if (isReducedMotion() || !btn) return;
    var r = btn.getBoundingClientRect();
    var wave = document.createElement("span");
    wave.className = "fx-ripple-wave";
    wave.setAttribute("aria-hidden", "true");
    wave.style.left = Math.round((clientX || (r.left + r.width * 0.5)) - r.left) + "px";
    wave.style.top = Math.round((clientY || (r.top + r.height * 0.5)) - r.top) + "px";
    btn.appendChild(wave);
    var cleanup = function () { if (wave.parentNode) wave.parentNode.removeChild(wave); };
    wave.addEventListener("animationend", cleanup, { once: true });
    setTimeout(cleanup, 650);
  }

  /* ------------------------------------------------------------------------
     6. DYNAMIC PET AURA & SVG BLOOM SYNC (PART 4.2)
     ------------------------------------------------------------------------ */
  function syncPetAura() {
    var hero = document.getElementById("hero-pet-tap");
    if (!hero) return;
    hero.classList.add("fx-pet-aura-host");

    var level = 1;
    try {
      if (window.VCS_STATE) level = window.VCS_STATE.getExplorerProgress(window.VCS_STATE.getState()).level || 1;
    } catch (e) { /* ignore */ }

    var isNeglected = hero.classList.contains("pa-mood-neglected");
    var isEcstatic = hero.classList.contains("pa-mood-ecstatic") || !hero.classList.contains("pa-mood-bored");
    var auraClass = isNeglected ? "fx-aura-neglected" : (level >= 4 ? "fx-aura-highlv" : "fx-aura-ecstatic");

    hero.classList.toggle("fx-bloom-active", !isNeglected && (isEcstatic || level >= 4));

    var aura = hero.querySelector(".fx-pet-aura");
    if (!aura) {
      aura = document.createElement("span");
      aura.className = "fx-pet-aura " + auraClass;
      aura.setAttribute("aria-hidden", "true");
      hero.insertBefore(aura, hero.firstChild);
    } else {
      aura.className = "fx-pet-aura " + auraClass;
    }
  }

  /* ------------------------------------------------------------------------
     7. PART 5: STAGGERED CARD ENTRANCES (CAPPED AT 8) & ROLLING ODOMETER COUNTERS
     ------------------------------------------------------------------------ */
  function staggerCardList(nodeList) {
    if (isReducedMotion() || !nodeList || !nodeList.length) return;
    var cap = Math.min(nodeList.length, 8);
    for (var i = 0; i < cap; i++) {
      (function (card, idx) {
        card.classList.remove("fx-stagger-in");
        card.style.setProperty("--fx-i", String(idx));
        void card.offsetWidth;
        card.classList.add("fx-stagger-in");
        setTimeout(function () { card.classList.remove("fx-stagger-in"); }, 420 + idx * 32);
      })(nodeList[i], i);
    }
  }

  function staggerVisibleSkillCards() {
    var cards = document.querySelectorAll(".grade-block:not(.is-hidden) .skill-column:not(.is-hidden) .skill-item:not(.is-hidden)");
    if (cards.length) {
      staggerCardList(cards);
      return;
    }
    var arenaCards = document.querySelectorAll(".arena-panel:not([hidden]) .pa-card, .arena-panel:not([hidden]) .boss-card, .arena-panel:not([hidden]) .shop-card, .arena-panel:not([hidden]) .quest-card, .sa-award-card");
    if (arenaCards.length) staggerCardList(arenaCards);
  }

  function animateRollingCounter(el, key) {
    if (!el) return;
    var raw = String(el.textContent || "");
    var m = raw.match(/^([^0-9-]*)(-?\d+)(.*)$/);
    if (!m) return;
    var prefix = m[1];
    var target = parseInt(m[2], 10);
    var suffix = m[3];
    var prev = counterSnapshots[key];
    counterSnapshots[key] = target;

    if (typeof prev !== "number" || prev === target || isReducedMotion()) return;
    var startTs = performance.now();
    var dur = 360;
    function tick(now) {
      var p = Math.min(1, (now - startTs) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var cur = Math.round(prev + (target - prev) * eased);
      el.textContent = prefix + cur + suffix;
      if (p < 1) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  function syncRollingCounters() {
    animateRollingCounter(document.getElementById("vcs-header-coins-val"), "headerCoins");
    animateRollingCounter(document.getElementById("vcs-header-xp-val"), "headerXp");
    animateRollingCounter(document.getElementById("visitor-drops-chip"), "drops");
    animateRollingCounter(document.getElementById("visitor-checked-chip"), "checked");
    animateRollingCounter(document.getElementById("exp-stat-drops"), "expDrops");
    var shardEl = document.querySelector(".pa-shard-pill strong");
    if (shardEl) animateRollingCounter(shardEl, "shards");
  }

  /* ------------------------------------------------------------------------
     8. GLOBAL LISTENERS & HOOKS
     ------------------------------------------------------------------------ */
  function wireListeners() {
    supportsHover = checkSupportsHover();

    window.addEventListener("pointermove", function (ev) {
      if (ev.pointerType && ev.pointerType !== "mouse") return;
      pointer.x = ev.clientX;
      pointer.y = ev.clientY;
      pointer.active = true;
      if (!pointerRafPending) {
        pointerRafPending = true;
        window.requestAnimationFrame(processPointerFrame);
      }
    }, { passive: true });

    window.addEventListener("scroll", function () {
      scrollY = window.scrollY || window.pageYOffset || 0;
      if (hoveredTiltEl) { resetTilt(hoveredTiltEl); hoveredTiltEl = null; }
      if (hoveredMagnetEl) { resetMagnet(hoveredMagnetEl); hoveredMagnetEl = null; }
    }, { passive: true });

    window.addEventListener("blur", function () {
      pointer.active = false;
      if (hoveredTiltEl) { resetTilt(hoveredTiltEl); hoveredTiltEl = null; }
      if (hoveredMagnetEl) { resetMagnet(hoveredMagnetEl); hoveredMagnetEl = null; }
    });

    window.addEventListener("resize", function () {
      supportsHover = checkSupportsHover();
      resizeCanvases();
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopMasterLoop();
      else startMasterLoop();
    });

    window.addEventListener("vcs:motionchange", function () {
      if (isReducedMotion()) {
        if (hoveredTiltEl) { resetTilt(hoveredTiltEl); hoveredTiltEl = null; }
        if (hoveredMagnetEl) { resetMagnet(hoveredMagnetEl); hoveredMagnetEl = null; }
        stopMasterLoop();
        drawBackdrop(0, true);
      } else {
        startMasterLoop();
      }
    });

    /* Capture clicks for tactile ripples, pet spark shockwaves & staggered card entrances */
    document.addEventListener("click", function (ev) {
      var target = ev.target;
      if (!target || !target.closest) return;

      var rippleBtn = target.closest(".fx-tactile-btn");
      if (rippleBtn && !rippleBtn.disabled) {
        spawnClickRipple(rippleBtn, ev.clientX, ev.clientY);
      }

      var petTap = target.closest("#hero-pet-tap, .roaming-pet");
      if (petTap) {
        var r = petTap.getBoundingClientRect();
        var cx = ev.clientX || (r.left + r.width * 0.5);
        var cy = ev.clientY || (r.top + r.height * 0.4);
        burstPetClick(cx, cy, Math.random() < 0.25);
        triggerLumiHappyHop();
      }

      if (target.closest(".grade-card, .domain-btn, #clear-constellation-btn, #reset-filters, .constellation-pill, .arena-tab, .hub-view-btn")) {
        setTimeout(function () {
          decorateInteractiveElements();
          staggerVisibleSkillCards();
        }, 35);
      }

      if (target.closest("#pa-open-crate-coins, #pa-open-crate-shards")) {
        setTimeout(function () {
          var stage = document.getElementById("pa-crate-stage");
          if (stage) triggerRevealFanfare(stage);
        }, 1820);
      }
    }, true);

    /* Hook into existing custom events cleanly */
    window.addEventListener("vcs:quickcheck-pass", function (ev) {
      var d = (ev && ev.detail) || {};
      launchArcingCoins(d.anchorEl, 8);
      if (d.leveledUp) {
        setTimeout(function () { triggerRevealFanfare(null); }, 520);
      }
      setTimeout(decorateInteractiveElements, 60);
    });

    window.addEventListener("vcs:exp-pass", function (ev) {
      var d = (ev && ev.detail) || {};
      launchArcingCoins(d.anchorEl, 6);
      if (d.leveledUp) {
        setTimeout(function () { triggerRevealFanfare(null); }, 420);
      }
      setTimeout(decorateInteractiveElements, 60);
    });

    window.addEventListener("vcs:farm-harvest", function (ev) {
      var d = (ev && ev.detail) || {};
      triggerLumiHappyHop();
      if (d.crit && d.crit.mult >= 2) {
        launchArcingCoins(d.anchorEl, 6);
        triggerRevealFanfare(d.anchorEl);
      }
    });

    document.addEventListener("vcs:statechange", function () {
      setTimeout(decorateInteractiveElements, 45);
    });
    window.addEventListener("vcs:state-changed", function () {
      setTimeout(decorateInteractiveElements, 45);
    });
  }

  function init() {
    injectSvgBloomDefs();
    mountCanvases();
    wireListeners();
    decorateInteractiveElements();
    staggerVisibleSkillCards();
    startMasterLoop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    setTimeout(init, 20);
  }

  return {
    burstPetClick: burstPetClick,
    launchArcingCoins: launchArcingCoins,
    launchRewardArc: launchRewardArc,
    triggerRevealFanfare: triggerRevealFanfare,
    triggerLumiHappyHop: triggerLumiHappyHop,
    staggerVisibleSkillCards: staggerVisibleSkillCards,
    staggerCardList: staggerCardList,
    getAmbientThrottle: function () { return ambientThrottle; },
    refresh: decorateInteractiveElements
  };
})();
