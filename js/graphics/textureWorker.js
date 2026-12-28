/* ==========================================================================
   VERMONT CREATURE SCHOOL — OFF-MAIN-THREAD PROCEDURAL TEXTURE BAKER
   Uses OffscreenCanvas inside a Web Worker (with graceful main-thread fallback)
   to bake reusable radial glow sprites, parchment grain, starfield sprites,
   and Voronoi/caustic noise maps once at startup — zero external PNG downloads!
   ========================================================================== */

function bakeRadialGlow(size) {
  const c = typeof OffscreenCanvas !== "undefined"
    ? new OffscreenCanvas(size, size)
    : Object.assign(document.createElement("canvas"), { width: size, height: size });
  const ctx = c.getContext("2d");
  const half = size / 2;
  const g = ctx.createRadialGradient(half, half, 0, half, half, half);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.28, "rgba(255,255,255,0.65)");
  g.addColorStop(0.62, "rgba(255,255,255,0.16)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function bakeStarSprite(size) {
  const c = typeof OffscreenCanvas !== "undefined"
    ? new OffscreenCanvas(size, size)
    : Object.assign(document.createElement("canvas"), { width: size, height: size });
  const ctx = c.getContext("2d");
  const h = size / 2;
  ctx.save();
  ctx.translate(h, h);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? h * 0.92 : h * 0.22;
    const a = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  return c;
}

function bakeParchmentGrain(size) {
  const c = typeof OffscreenCanvas !== "undefined"
    ? new OffscreenCanvas(size, size)
    : Object.assign(document.createElement("canvas"), { width: size, height: size });
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(size, size);
  let seed = 1337;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 16807) % 2147483647;
    const n = (seed % 48) + 185;
    img.data[i] = n;
    img.data[i + 1] = n - 6;
    img.data[i + 2] = n - 18;
    img.data[i + 3] = 20;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

function bakeCausticNoise(size) {
  const c = typeof OffscreenCanvas !== "undefined"
    ? new OffscreenCanvas(size, size)
    : Object.assign(document.createElement("canvas"), { width: size, height: size });
  const ctx = c.getContext("2d");
  const pts = [];
  let s = 4242;
  for (let i = 0; i < 16; i++) {
    s = (s * 48271) % 2147483647;
    const x = (s % size);
    s = (s * 48271) % 2147483647;
    const y = (s % size);
    pts.push([x, y]);
  }
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let minD = 9999;
      for (let k = 0; k < pts.length; k++) {
        const dx = Math.min(Math.abs(x - pts[k][0]), size - Math.abs(x - pts[k][0]));
        const dy = Math.min(Math.abs(y - pts[k][1]), size - Math.abs(y - pts[k][1]));
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < minD) minD = d;
      }
      const v = Math.min(255, Math.floor((minD / (size * 0.34)) * 255));
      const idx = (y * size + x) * 4;
      img.data[idx] = v;
      img.data[idx + 1] = v;
      img.data[idx + 2] = 255;
      img.data[idx + 3] = 48;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/* Worker message entry point */
if (typeof self !== "undefined" && typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) {
  self.onmessage = () => {
    try {
      const glow = bakeRadialGlow(64).transferToImageBitmap();
      const star = bakeStarSprite(48).transferToImageBitmap();
      const grain = bakeParchmentGrain(96).transferToImageBitmap();
      const caustic = bakeCausticNoise(96).transferToImageBitmap();
      self.postMessage({ ok: true, glow, star, grain, caustic }, [glow, star, grain, caustic]);
    } catch (err) {
      self.postMessage({ ok: false, error: String(err) });
    }
  };
}

/* Main-thread helper (used directly if OffscreenCanvas Worker is unavailable) */
export function bakeProceduralTexturesSync() {
  if (typeof document === "undefined" && typeof OffscreenCanvas === "undefined") {
    return { glow: null, star: null, grain: null, caustic: null };
  }
  return {
    glow: bakeRadialGlow(64),
    star: bakeStarSprite(48),
    grain: bakeParchmentGrain(96),
    caustic: bakeCausticNoise(96)
  };
}
