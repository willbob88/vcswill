/* ==========================================================================
   VCS COZY FARM — HTML5 <canvas> ATMOSPHERE & INTERACTIVE PARTICLE ENGINE
   Prompt 23 & Prompt 25:
   - HiDPI-scaled transparent canvas layered over .farm-panorama
   - Synchronized Wind Gust wave: updates --wind-tilt CSS var + sweeps 2-3
     white-gold wind ribbons across the meadow during periodic 3-second gusts
   - 28 physics-driven tumbling maple & meadow leaves (3D flip/tumble)
   - 22 sunlit pollen motes (day/golden) OR glowing fireflies (Firefly Dusk)
   - 2 animated butterflies gliding along organic cubic Bezier paths
   - Exposed interactive hooks: FarmFX.waterTile(el), FarmFX.harvestBurst(el, rarity),
     FarmFX.petHearts(el) with persistent particle pool across DOM refreshes
   - Strictly pauses on Motion: Calm / prefers-reduced-motion or document.hidden
   ========================================================================== */
window.FarmFX = (function () {
  "use strict";

  var canvas = null;
  var ctx = null;
  var panoramaEl = null;
  var width = 0;
  var height = 0;
  var dpr = 1;
  var rafId = null;
  var lastTime = 0;
  var elapsed = 0;
  var skyMood = "day";
  var resizeObserver = null;
  var listenersBound = false;

  /* Ambient & Interactive Particle Pools (kept in module scope so bursts survive DOM re-renders!) */
  var leaves = [];
  var motes = [];
  var butterflies = [];
  var ribbons = [];
  var fxParticles = [];

  /* Wind gust state */
  var windStrength = 0.22;
  var windTiltDeg = 0;
  var gustClock = 2.5;     // seconds until next gust peak
  var gustActive = false;

  var LEAF_PALETTES = {
    day:    ["#65a30d", "#84cc16", "#4d7c0f", "#d97706", "#f59e0b", "#fbbf24"],
    golden: ["#d97706", "#ea580c", "#f59e0b", "#fbbf24", "#84cc16", "#c2410c"],
    dusk:   ["#4d7c0f", "#65a30d", "#b45309", "#d97706", "#3f6212", "#ca8a04"]
  };

  function isPausedByPrefs() {
    if (typeof document !== "undefined" && document.hidden) return true;
    if (window.VCS_JUICE && typeof window.VCS_JUICE.isQuietMotion === "function") {
      return window.VCS_JUICE.isQuietMotion();
    }
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function resizeCanvas() {
    if (!canvas || !panoramaEl) return;
    var rect = panoramaEl.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w !== width || h !== height || canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      width = w;
      height = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
    }
  }

  function makeLeaf(spawnAtEdge) {
    var pal = LEAF_PALETTES[skyMood] || LEAF_PALETTES.day;
    return {
      x: spawnAtEdge ? rand(-60, -8) : rand(0, Math.max(400, width)),
      y: rand(12, Math.max(260, height * 0.92)),
      vx: rand(22, 46),
      vy: rand(-4, 14),
      size: rand(5.5, 10.5),
      shape: Math.random() < 0.55 ? "maple" : "oval",
      color: pal[Math.floor(Math.random() * pal.length)],
      angle: rand(0, Math.PI * 2),
      spin: rand(-2.2, 2.2),
      flipPhase: rand(0, Math.PI * 2),
      flipSpeed: rand(2.0, 4.4),
      bobPhase: rand(0, Math.PI * 2),
      bobAmp: rand(8, 22),
      alpha: rand(0.62, 0.92)
    };
  }

  function makeMote() {
    return {
      x: rand(0, Math.max(400, width)),
      y: rand(height * 0.1, Math.max(260, height * 0.94)),
      vx: rand(4, 14),
      vy: rand(-7, 5),
      r: rand(1.4, 3.2),
      phase: rand(0, Math.PI * 2),
      speed: rand(1.4, 3.2)
    };
  }

  function makeButterfly(idx) {
    var w = Math.max(400, width);
    var h = Math.max(260, height);
    var startX = idx === 0 ? w * 0.52 : w * 0.78;
    var startY = idx === 0 ? h * 0.56 : h * 0.44;
    return {
      t: rand(0, 1),
      dur: rand(6.5, 9.5),
      p0: { x: startX, y: startY },
      p1: { x: rand(w * 0.3, w * 0.9), y: rand(h * 0.25, h * 0.72) },
      p2: { x: rand(w * 0.35, w * 0.92), y: rand(h * 0.3, h * 0.8) },
      p3: { x: rand(w * 0.42, w * 0.92), y: rand(h * 0.35, h * 0.82) },
      wingCol: idx === 0 ? "#fb923c" : "#60a5fa",
      accentCol: idx === 0 ? "#fef08a" : "#e0f2fe",
      flapPhase: rand(0, Math.PI * 2),
      prevX: startX,
      prevY: startY
    };
  }

  function nextButterflyLeg(bf) {
    var w = Math.max(400, width);
    var h = Math.max(260, height);
    bf.p0 = { x: bf.p3.x, y: bf.p3.y };
    bf.p1 = { x: rand(w * 0.28, w * 0.95), y: rand(h * 0.24, h * 0.76) };
    bf.p2 = { x: rand(w * 0.28, w * 0.95), y: rand(h * 0.28, h * 0.84) };
    bf.p3 = { x: rand(w * 0.36, w * 0.94), y: rand(h * 0.34, h * 0.82) };
    bf.t = 0;
    bf.dur = rand(6.0, 9.2);
  }

  function spawnGustRibbons() {
    var count = 2 + (Math.random() < 0.5 ? 1 : 0);
    for (var i = 0; i < count; i++) {
      ribbons.push({
        x: rand(-140, width * 0.2),
        y: rand(height * 0.18, height * 0.82),
        len: rand(120, 240),
        amp: rand(12, 26),
        speed: rand(260, 400),
        life: 0,
        maxLife: rand(1.9, 2.8),
        phase: rand(0, Math.PI * 2)
      });
    }
  }

  function ensureAmbientPopulated() {
    if (leaves.length < 28) {
      while (leaves.length < 28) leaves.push(makeLeaf(false));
    }
    if (motes.length < 22) {
      while (motes.length < 22) motes.push(makeMote());
    }
    if (butterflies.length < 2) {
      butterflies = [makeButterfly(0), makeButterfly(1)];
    }
  }

  /* ------------------------------------------------------------------------
     COORDINATE CONVERSION FOR INTERACTIVE HOOKS
     ------------------------------------------------------------------------ */
  function getRelCenter(el) {
    if (!panoramaEl) return null;
    var pRect = panoramaEl.getBoundingClientRect();
    if (!el || typeof el.getBoundingClientRect !== "function") {
      return { x: pRect.width * 0.35, y: pRect.height * 0.65, w: 80, h: 80 };
    }
    var r = el.getBoundingClientRect();
    return {
      x: (r.left - pRect.left) + r.width * 0.5,
      y: (r.top - pRect.top) + r.height * 0.5,
      w: r.width,
      h: r.height
    };
  }

  /* Hook 1: FarmFX.waterTile(el) — arcing droplets + concentric splash rings */
  function waterTile(el) {
    if (isPausedByPrefs()) return;
    var c = getRelCenter(el);
    if (!c) return;

    /* Arcing sparkling water droplets from slightly above-left onto soil */
    for (var i = 0; i < 12; i++) {
      var startX = c.x + rand(-28, 22);
      var startY = c.y - rand(42, 76);
      var targetX = c.x + rand(-24, 24);
      var targetY = c.y + rand(-6, 18);
      var dur = rand(0.32, 0.52);
      fxParticles.push({
        kind: "drop",
        x: startX,
        y: startY,
        vx: (targetX - startX) / dur,
        vy: ((targetY - startY) - 0.5 * 520 * dur * dur) / dur,
        gravity: 520,
        targetY: targetY,
        size: rand(2.8, 4.4),
        life: 0,
        maxLife: dur,
        color: i % 3 === 0 ? "#bae6fd" : "#38bdf8"
      });
    }

    /* Concentric splash rings staggered slightly after droplets land */
    for (var rIdx = 0; rIdx < 3; rIdx++) {
      fxParticles.push({
        kind: "ring",
        x: c.x + rand(-14, 14),
        y: c.y + rand(0, 14),
        delay: 0.24 + rIdx * 0.1,
        life: 0,
        maxLife: 0.52,
        maxR: rand(18, 30),
        color: "#7dd3fc"
      });
    }
  }

  /* Hook 2: FarmFX.harvestBurst(el, rarity) — soil puffs, petals, coins + crit rays */
  function harvestBurst(el, rarity) {
    if (isPausedByPrefs()) return;
    var c = getRelCenter(el);
    if (!c) return;
    var tier = String(rarity || "normal").toLowerCase();
    var isBig = tier === "giant" || tier === "golden" || tier === "mythic";
    var isMythic = tier === "mythic";
    var isGolden = tier === "golden" || isMythic;

    /* Earthy soil puffs */
    for (var s = 0; s < 8; s++) {
      var angS = rand(-Math.PI, 0);
      var spdS = rand(35, 95);
      fxParticles.push({
        kind: "puff",
        x: c.x + rand(-16, 16),
        y: c.y + rand(4, 18),
        vx: Math.cos(angS) * spdS,
        vy: Math.sin(angS) * spdS - 18,
        gravity: 160,
        size: rand(4, 8),
        life: 0,
        maxLife: rand(0.45, 0.72),
        color: s % 2 === 0 ? "#8b5e3c" : "#a67c52"
      });
    }

    /* Leaf petals */
    var petalCount = isBig ? 14 : 8;
    for (var p = 0; p < petalCount; p++) {
      var angP = rand(0, Math.PI * 2);
      var spdP = rand(50, isBig ? 175 : 120);
      fxParticles.push({
        kind: "petal",
        x: c.x,
        y: c.y,
        vx: Math.cos(angP) * spdP,
        vy: Math.sin(angP) * spdP - 45,
        gravity: 210,
        size: rand(4.5, 7.5),
        rot: rand(0, Math.PI * 2),
        spin: rand(-7, 7),
        life: 0,
        maxLife: rand(0.65, 1.05),
        color: isMythic ? (p % 2 ? "#f472b6" : "#fde047") : isGolden ? "#fbbf24" : "#4ade80"
      });
    }

    /* Glowing spinning coins */
    var coinCount = isMythic ? 14 : isGolden ? 10 : isBig ? 7 : 4;
    for (var m = 0; m < coinCount; m++) {
      var angC = rand(-Math.PI * 0.85, -Math.PI * 0.15);
      var spdC = rand(95, isBig ? 210 : 155);
      fxParticles.push({
        kind: "coin",
        x: c.x + rand(-10, 10),
        y: c.y,
        vx: Math.cos(angC) * spdC,
        vy: Math.sin(angC) * spdC - 35,
        gravity: 340,
        size: rand(5.5, 7.5),
        phase: rand(0, Math.PI * 2),
        life: 0,
        maxLife: rand(0.72, 1.12),
        color: isMythic ? "#fef08a" : "#facc15"
      });
    }

    /* Radiant gold/starlight burst rays on Giant, Golden, and Mythic crits! */
    if (isBig) {
      fxParticles.push({
        kind: "rays",
        x: c.x,
        y: c.y,
        life: 0,
        maxLife: isMythic ? 0.95 : 0.72,
        maxR: isMythic ? 92 : isGolden ? 74 : 58,
        rayCount: isMythic ? 12 : 8,
        color: isMythic ? "#f472b6" : "#fde047",
        coreColor: isMythic ? "#38bdf8" : "#fef9c3"
      });
    }
  }

  /* Hook 3: FarmFX.petHearts(el) — floating hearts & sparkles above roaming pet */
  function petHearts(el) {
    if (isPausedByPrefs()) return;
    var c = getRelCenter(el);
    if (!c) return;

    for (var i = 0; i < 6; i++) {
      fxParticles.push({
        kind: "heart",
        x: c.x + rand(-20, 20),
        y: c.y - rand(10, 26),
        vx: rand(-22, 22),
        vy: rand(-68, -42),
        size: rand(7, 11),
        phase: rand(0, Math.PI * 2),
        life: 0,
        maxLife: rand(0.85, 1.25),
        color: i % 2 === 0 ? "#f43f5e" : "#fb7185"
      });
    }
    for (var k = 0; k < 6; k++) {
      fxParticles.push({
        kind: "sparkle",
        x: c.x + rand(-26, 26),
        y: c.y - rand(6, 30),
        vx: rand(-30, 30),
        vy: rand(-55, -20),
        size: rand(4, 7),
        life: 0,
        maxLife: rand(0.65, 1.0),
        color: k % 2 === 0 ? "#fde047" : "#ffffff"
      });
    }
  }

  /* ------------------------------------------------------------------------
     CANVAS DRAWING HELPERS
     ------------------------------------------------------------------------ */
  function drawLeaf(lf) {
    ctx.save();
    ctx.translate(lf.x, lf.y);
    ctx.rotate(lf.angle);
    var flipScale = Math.cos(lf.flipPhase);
    ctx.scale(1, Math.max(0.18, Math.abs(flipScale)) * (flipScale < 0 ? -1 : 1));
    ctx.globalAlpha = lf.alpha;
    ctx.fillStyle = lf.color;

    var s = lf.size;
    ctx.beginPath();
    if (lf.shape === "maple") {
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.28, -s * 0.35);
      ctx.lineTo(s * 0.92, -s * 0.42);
      ctx.lineTo(s * 0.45, s * 0.08);
      ctx.lineTo(s * 0.72, s * 0.65);
      ctx.lineTo(0, s * 0.36);
      ctx.lineTo(-s * 0.72, s * 0.65);
      ctx.lineTo(-s * 0.45, s * 0.08);
      ctx.lineTo(-s * 0.92, -s * 0.42);
      ctx.lineTo(-s * 0.28, -s * 0.35);
    } else {
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.85, -s * 0.15, 0, s);
      ctx.quadraticCurveTo(-s * 0.85, -s * 0.15, 0, -s);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawButterfly(bf) {
    var t = bf.t;
    var u = 1 - t;
    var x = u * u * u * bf.p0.x + 3 * u * u * t * bf.p1.x + 3 * u * t * t * bf.p2.x + t * t * t * bf.p3.x;
    var y = u * u * u * bf.p0.y + 3 * u * u * t * bf.p1.y + 3 * u * t * t * bf.p2.y + t * t * t * bf.p3.y;
    var heading = Math.atan2(y - bf.prevY, x - bf.prevX);
    bf.prevX = x;
    bf.prevY = y;

    var flap = 0.25 + 0.75 * Math.abs(Math.sin(bf.flapPhase));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(heading * 0.25);

    /* Left & right flutter wings */
    ctx.fillStyle = bf.wingCol;
    ctx.beginPath();
    ctx.ellipse(-4.5 * flap, -2.5, 6.2 * flap, 4.4, -0.35, 0, Math.PI * 2);
    ctx.ellipse(4.5 * flap, -2.5, 6.2 * flap, 4.4, 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = bf.accentCol;
    ctx.beginPath();
    ctx.ellipse(-3.5 * flap, 2.2, 4.0 * flap, 3.0, 0.25, 0, Math.PI * 2);
    ctx.ellipse(3.5 * flap, 2.2, 4.0 * flap, 3.0, -0.25, 0, Math.PI * 2);
    ctx.fill();

    /* Tiny dark body */
    ctx.fillStyle = "#292524";
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.3, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHeart(x, y, s, col, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.55, -s, 0, -s * 0.42);
    ctx.bezierCurveTo(s * 0.55, -s, s, -s * 0.35, 0, s * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function drawStar(x, y, s, col, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    var r = s * 0.32;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(r, -r);
    ctx.lineTo(s, 0);
    ctx.lineTo(r, r);
    ctx.lineTo(0, s);
    ctx.lineTo(-r, r);
    ctx.lineTo(-s, 0);
    ctx.lineTo(-r, -r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     MAIN ANIMATION FRAME STEP
     ------------------------------------------------------------------------ */
  function step(now) {
    if (!canvas || !ctx || !panoramaEl) {
      rafId = null;
      return;
    }
    if (isPausedByPrefs()) {
      stopLoop(true);
      return;
    }

    var dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    elapsed += dt;

    resizeCanvas();
    ensureAmbientPopulated();

    /* 1. Continuous smooth wind wave + periodic 3-second gusts */
    gustClock -= dt;
    var gustWave = 0;
    if (gustClock <= 0) {
      var gustTime = -gustClock;
      if (gustTime < 3.0) {
        if (!gustActive) {
          gustActive = true;
          spawnGustRibbons();
        }
        gustWave = Math.sin((gustTime / 3.0) * Math.PI); // 0 -> 1 -> 0 smoothly over 3s
      } else {
        gustActive = false;
        gustClock = rand(4.8, 7.6);
      }
    }
    var baseBreeze = 0.2 + 0.14 * Math.sin(elapsed * 0.9) + 0.06 * Math.sin(elapsed * 2.1);
    windStrength = Math.min(1.0, baseBreeze + gustWave * 0.72);
    var targetTilt = (windStrength - 0.18) * 9.5; // leans up to ~7.8 deg during gusts
    windTiltDeg += (targetTilt - windTiltDeg) * Math.min(1, dt * 5.5);
    panoramaEl.style.setProperty("--wind-tilt", windTiltDeg.toFixed(2) + "deg");

    /* Clear canvas at HiDPI scale */
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    /* 2. Sweeping semi-transparent white-gold wind ribbons during gusts */
    for (var rIdx = ribbons.length - 1; rIdx >= 0; rIdx--) {
      var rb = ribbons[rIdx];
      rb.life += dt;
      rb.x += rb.speed * (0.75 + windStrength * 0.65) * dt;
      if (rb.life >= rb.maxLife || rb.x - rb.len > width + 60) {
        ribbons.splice(rIdx, 1);
        continue;
      }
      var env = Math.sin((rb.life / rb.maxLife) * Math.PI);
      var grad = ctx.createLinearGradient(rb.x - rb.len, rb.y, rb.x, rb.y);
      var ribColor = skyMood === "dusk" ? "254, 240, 138" : "255, 250, 220";
      grad.addColorStop(0, "rgba(" + ribColor + ", 0)");
      grad.addColorStop(0.55, "rgba(" + ribColor + ", " + (0.48 * env).toFixed(3) + ")");
      grad.addColorStop(1, "rgba(" + ribColor + ", 0)");

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      var x0 = rb.x - rb.len;
      var y0 = rb.y + Math.sin(rb.phase + elapsed * 3) * rb.amp * 0.5;
      var cx1 = x0 + rb.len * 0.35;
      var cy1 = rb.y - rb.amp;
      var cx2 = x0 + rb.len * 0.72;
      var cy2 = rb.y + rb.amp;
      var x1 = rb.x;
      var y1 = rb.y - Math.cos(rb.phase + elapsed * 2.5) * rb.amp * 0.35;
      ctx.moveTo(x0, y0);
      ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x1, y1);
      ctx.stroke();
      ctx.restore();
    }

    /* 3. Sunlit pollen motes (Day/Golden) OR glowing twilight fireflies (Firefly Dusk!) */
    var isDusk = skyMood === "dusk";
    for (var mIdx = 0; mIdx < motes.length; mIdx++) {
      var m = motes[mIdx];
      m.phase += m.speed * dt;
      if (isDusk) {
        m.x += (Math.sin(m.phase * 0.7) * 14 + windStrength * 8) * dt;
        m.y += Math.cos(m.phase * 0.9) * 10 * dt;
        if (m.y < height * 0.35) m.y = height * 0.36;
      } else {
        m.x += (m.vx + windStrength * 26) * dt;
        m.y += (m.vy + Math.sin(m.phase) * 7) * dt;
      }
      if (m.x > width + 12) m.x = -10;
      if (m.x < -14) m.x = width + 8;
      if (m.y > height + 10) m.y = height * 0.12;
      if (m.y < -10) m.y = height * 0.85;

      var glow = 0.3 + 0.65 * (0.5 + 0.5 * Math.sin(m.phase * 1.4));
      if (isDusk) {
        var fGrad = ctx.createRadialGradient(m.x, m.y, 0.5, m.x, m.y, m.r * 5.2);
        fGrad.addColorStop(0, "rgba(254, 249, 195, " + (glow * 0.95).toFixed(3) + ")");
        fGrad.addColorStop(0.45, "rgba(190, 242, 100, " + (glow * 0.45).toFixed(3) + ")");
        fGrad.addColorStop(1, "rgba(190, 242, 100, 0)");
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 5.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = skyMood === "golden"
          ? "rgba(255, 232, 156, " + (glow * 0.58).toFixed(3) + ")"
          : "rgba(255, 251, 214, " + (glow * 0.52).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    /* 4. 28 physics-driven blowing & tumbling leaves */
    for (var lIdx = 0; lIdx < leaves.length; lIdx++) {
      var lf = leaves[lIdx];
      lf.bobPhase += 2.2 * dt;
      lf.flipPhase += lf.flipSpeed * (1 + windStrength * 0.9) * dt;
      lf.angle += lf.spin * (1 + windStrength * 0.7) * dt;
      lf.x += (lf.vx + windStrength * 115) * dt;
      lf.y += (lf.vy + Math.sin(lf.bobPhase) * lf.bobAmp) * dt;

      if (lf.x > width + 36 || lf.y > height + 24 || lf.y < -30) {
        leaves[lIdx] = makeLeaf(true);
        continue;
      }
      drawLeaf(lf);
    }

    /* 5. 2 gentle butterflies fluttering along Bezier curves (day & golden moods) */
    if (!isDusk) {
      for (var bIdx = 0; bIdx < butterflies.length; bIdx++) {
        var bf = butterflies[bIdx];
        bf.t += dt / bf.dur;
        bf.flapPhase += dt * 15;
        if (bf.t >= 1) nextButterflyLeg(bf);
        drawButterfly(bf);
      }
    }

    /* 6. Interactive Gameplay Particles (Water droplets, splash rings, harvest crits, pet hearts) */
    for (var fIdx = fxParticles.length - 1; fIdx >= 0; fIdx--) {
      var pt = fxParticles[fIdx];
      if (pt.delay && pt.delay > 0) {
        pt.delay -= dt;
        continue;
      }
      pt.life += dt;
      var prog = pt.life / pt.maxLife;
      if (prog >= 1) {
        fxParticles.splice(fIdx, 1);
        continue;
      }

      if (pt.kind === "drop") {
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        ctx.save();
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, pt.size * 0.7, pt.size * 1.25, Math.atan2(pt.vy, pt.vx) - Math.PI / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (pt.kind === "ring") {
        var rad = 3 + prog * pt.maxR;
        ctx.save();
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 2.2 * (1 - prog);
        ctx.globalAlpha = (1 - prog) * 0.85;
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, rad, rad * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (pt.kind === "puff") {
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        ctx.save();
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = (1 - prog) * 0.78;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * (0.7 + prog * 0.6), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (pt.kind === "petal") {
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.rot += pt.spin * dt;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = 1 - prog;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (pt.kind === "coin") {
        pt.vy += pt.gravity * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.phase += dt * 16;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.globalAlpha = Math.min(1, (1 - prog) * 1.4);
        ctx.fillStyle = pt.color;
        ctx.strokeStyle = "#92400e";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(2, Math.abs(Math.cos(pt.phase)) * pt.size), pt.size, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (pt.kind === "rays") {
        var rOut = pt.maxR * Math.sin(prog * Math.PI * 0.75);
        var rAlpha = (1 - prog) * 0.85;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(prog * 0.8);
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = 3.2 * (1 - prog * 0.5);
        ctx.globalAlpha = rAlpha;
        for (var ray = 0; ray < pt.rayCount; ray++) {
          var a = (ray / pt.rayCount) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * rOut * 0.25, Math.sin(a) * rOut * 0.25);
          ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
          ctx.stroke();
        }
        ctx.fillStyle = pt.coreColor;
        ctx.globalAlpha = rAlpha * 0.5;
        ctx.beginPath();
        ctx.arc(0, 0, rOut * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (pt.kind === "heart") {
        pt.phase += dt * 5;
        pt.x += (pt.vx + Math.sin(pt.phase) * 16) * dt;
        pt.y += pt.vy * dt;
        drawHeart(pt.x, pt.y, pt.size, pt.color, Math.min(1, (1 - prog) * 1.3));
      } else if (pt.kind === "sparkle") {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        drawStar(pt.x, pt.y, pt.size * (1 - prog * 0.3), pt.color, 1 - prog);
      }
    }

    ctx.restore();
    rafId = window.requestAnimationFrame(step);
  }

  function startLoop() {
    if (rafId || !canvas || !panoramaEl) return;
    if (isPausedByPrefs()) {
      clearCanvasAndTilt();
      return;
    }
    lastTime = 0;
    rafId = window.requestAnimationFrame(step);
  }

  function clearCanvasAndTilt() {
    if (panoramaEl) panoramaEl.style.setProperty("--wind-tilt", "0deg");
    if (canvas && ctx) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
  }

  function stopLoop(clearVisuals) {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (clearVisuals) clearCanvasAndTilt();
  }

  function bindGlobalListeners() {
    if (listenersBound) return;
    listenersBound = true;
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopLoop(false);
      else if (canvas && panoramaEl) startLoop();
    });
    window.addEventListener("vcs:motionchange", function () {
      if (isPausedByPrefs()) stopLoop(true);
      else if (canvas && panoramaEl) startLoop();
    });
    window.addEventListener("resize", function () {
      if (canvas && panoramaEl) resizeCanvas();
    });
  }

  function mount(targetPanoramaEl, mood) {
    bindGlobalListeners();
    if (!targetPanoramaEl) return;
    panoramaEl = targetPanoramaEl;
    if (mood) skyMood = mood;

    canvas = panoramaEl.querySelector("canvas.farm-atmosphere-canvas");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "farm-atmosphere-canvas";
      canvas.setAttribute("aria-hidden", "true");
      panoramaEl.appendChild(canvas);
    }
    ctx = canvas.getContext("2d");
    resizeCanvas();
    ensureAmbientPopulated();

    if (resizeObserver) {
      try { resizeObserver.disconnect(); } catch (e) { /* ignore */ }
    }
    if (typeof ResizeObserver === "function") {
      resizeObserver = new ResizeObserver(function () { resizeCanvas(); });
      resizeObserver.observe(panoramaEl);
    }

    if (isPausedByPrefs()) {
      stopLoop(true);
    } else {
      startLoop();
    }
  }

  function setSkyMood(mood) {
    skyMood = mood || "day";
    var pal = LEAF_PALETTES[skyMood] || LEAF_PALETTES.day;
    for (var i = 0; i < leaves.length; i++) {
      leaves[i].color = pal[i % pal.length];
    }
  }

  function unmount() {
    stopLoop(true);
    if (resizeObserver) {
      try { resizeObserver.disconnect(); } catch (e) { /* ignore */ }
      resizeObserver = null;
    }
    canvas = null;
    ctx = null;
    panoramaEl = null;
  }

  return {
    mount: mount,
    setSkyMood: setSkyMood,
    unmount: unmount,
    waterTile: waterTile,
    harvestBurst: harvestBurst,
    petHearts: petHearts
  };
})();
