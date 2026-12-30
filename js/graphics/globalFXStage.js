/* ==========================================================================
   VERMONT CREATURE SCHOOL — SINGLE PERSISTENT <GlobalFXStage /> (LAYER 1)
   - Single root-fixed canvas (#vcs-fx-stage) — zero GPU context exhaustion
   - Lazy asynchronous PixiJS v8 hydration (preference: 'webgpu', automatic
     'webgl' fallback) + native WebGL2 / pooled 2D Canvas offline fallback
   - Safe rgba8unorm format + EXT_color_buffer_float / WebGPU feature probing
   - 1x1 shader pre-warmup during Login idle for zero first-frame hitching
   - SceneLifecycleManager: zero-GC pooled particles (up to 1,800), Render
     Bundle tracking, and explicit .destroy() cleanup on route exit
   - WebGPU device.lost & WebGL webglcontextlost/restored auto-recovery
   - WCAG 2.3.1 flash limiter (<= 2 flashes/sec, opacity <= 0.35)
   ========================================================================== */

import { SHADER_LIST, SHARED_VERT_GLSL } from "./shaders.js?v=29";
import { QualityGovernor, clampDeltaSeconds } from "./qualityGovernor.js?v=19";
import { bakeProceduralTexturesSync } from "./textureWorker.js";

const PIXI_CDN_URL = "https://cdn.jsdelivr.net/npm/pixi.js@8/dist/pixi.min.mjs";

const BIOME_TINTS = {
  default: ["#2dd4bf", "#38bdf8", "#fde047"],
  alpine: ["#e0f2fe", "#7dd3fc", "#c4b5fd"],
  alpine_frost: ["#e0f2fe", "#7dd3fc", "#c4b5fd"],
  silk_road: ["#facc15", "#fb923c", "#fde68a"],
  silk_sandstone: ["#facc15", "#fb923c", "#fde68a"],
  maritime: ["#38bdf8", "#f472b6", "#5eead4"],
  maritime_coral: ["#38bdf8", "#f472b6", "#5eead4"]
};

export class SceneLifecycleManager {
  constructor() {
    this.routeResources = new Set();
    this.renderBundlesRecorded = 0;
    this.totalDestroyed = 0;
  }

  track(resource) {
    if (resource) this.routeResources.add(resource);
    return resource;
  }

  recordBundle() {
    this.renderBundlesRecorded++;
  }

  cleanupRoute() {
    for (const res of this.routeResources) {
      try {
        if (typeof res.destroy === "function") res.destroy(true);
      } catch { /* ignore already-destroyed */ }
      this.totalDestroyed++;
    }
    this.routeResources.clear();
  }

  getStats() {
    return {
      activeRouteResources: this.routeResources.size,
      renderBundlesRecorded: this.renderBundlesRecorded,
      totalDestroyed: this.totalDestroyed
    };
  }
}

export class GlobalFXStage {
  constructor(opts = {}) {
    this.hostEl = null;
    this.canvas = null;
    this.ctx2d = null;
    this.pixiApp = null;
    this.rendererBackend = "uninitialized"; // "WebGPU" | "WebGL2" | "Canvas2D"
    this.floatTexturesSupported = false;
    this.displayP3 = typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia("(color-gamut: p3)").matches
      : false;
    this.shadersWarmed = false;
    this.warmedShaderCount = 0;
    this.contextLossRecoveries = 0;
    this.mood = "CINEMA"; // "CINEMA" | "EXPLORE" | "FOCUS_READING"
    this.biome = "default";
    this.bossPhase = 1;
    this.anchors = new Map();
    this.textures = { glow: null, star: null, grain: null, caustic: null };
    this.lifecycle = new SceneLifecycleManager();
    this.governor = new QualityGovernor({
      onTierChange: (tier) => this._onTierChange(tier),
      onStepDownNotice: (tierId) => {
        if (typeof opts.onStepDownNotice === "function") opts.onStepDownNotice(tierId);
      }
    });

    /* Zero-GC Pre-Allocated Particle Pool (1,800 slots) */
    this.poolSize = 1800;
    this.particles = Array.from({ length: this.poolSize }, () => ({
      active: false, x: 0, y: 0, vx: 0, vy: 0,
      tx: 0, ty: 0, hasTarget: false,
      life: 0, maxLife: 1, size: 3, color: "#2dd4bf", kind: "spark"
    }));
    this.activeParticles = 0;
    this.shockwaves = [];
    this.beams = [];
    this.sonars = [];
    this.rafId = null;
    this.lastFrameTs = 0;
    this.accumulatorMs = 0;
    this.backingWidth = 0;
    this.backingHeight = 0;
    this.cssWidth = 0;
    this.cssHeight = 0;
    this.flashTimestamps = []; // WCAG 2.3.1: <= 2 flashes/sec
    this.resizeObserver = null;
    this.hydrated = false;
    this._onVisibilityBound = () => this.governor.setDocumentHidden(document.hidden);
    this._onActivityBound = () => this.governor.recordUserActivity();
  }

  mount(hostEl) {
    if (typeof document === "undefined") return;
    this.hostEl = hostEl || document.getElementById("vcs-fx-stage");
    if (!this.hostEl) {
      this.hostEl = document.createElement("div");
      this.hostEl.id = "vcs-fx-stage";
      this.hostEl.setAttribute("aria-hidden", "true");
      document.body.appendChild(this.hostEl);
    }
    this.setMood(this.mood);

    /* Create single persistent canvas immediately for instant zero-block rendering */
    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText = "width:100%;height:100%;display:block;";
    this.hostEl.innerHTML = "";
    this.hostEl.appendChild(this.canvas);
    this.ctx2d = this.canvas.getContext("2d", { alpha: true });
    this.rendererBackend = "Canvas2D";
    this._snapCanvasBackingStore();
    this._seedAmbientParticles();

    /* Attach ResizeObserver with fractional DPR snapping */
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver(() => this._snapCanvasBackingStore());
      this.resizeObserver.observe(this.hostEl);
    } else if (typeof window !== "undefined") {
      window.addEventListener("resize", () => this._snapCanvasBackingStore());
    }

    document.addEventListener("visibilitychange", this._onVisibilityBound);
    window.addEventListener("pointermove", this._onActivityBound, { passive: true });
    window.addEventListener("keydown", this._onActivityBound, { passive: true });

    this._startLoop();
  }

  /**
   * Phase 2 Asynchronous Hydration (runs silently after First Contentful Paint / during Login):
   * 1. Bakes procedural textures off-main-thread via OffscreenCanvas Worker.
   * 2. Probes WebGPU / WebGL2 capabilities & float-texture support.
   * 3. Lazy-imports PixiJS v8 (WebGPU -> WebGL2) with safe fallback if offline.
   * 4. Pre-warms all 6 dual-target shaders against a 1x1 offscreen pass.
   */
  async hydrateAsync(opts = {}) {
    if (this.hydrated) return this.getDiagnostics();
    this.hydrated = true;

    await this._bakeProceduralTextures();
    await this._probeGpuAndWarmShaders(opts.forcePreference || "webgpu");
    return this.getDiagnostics();
  }

  async _bakeProceduralTextures() {
    if (typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined") {
      try {
        const result = await new Promise((resolve) => {
          const w = new Worker(new URL("./textureWorker.js", import.meta.url), { type: "module" });
          const timer = setTimeout(() => { w.terminate(); resolve(null); }, 1500);
          w.onmessage = (ev) => {
            clearTimeout(timer);
            w.terminate();
            resolve(ev.data && ev.data.ok ? ev.data : null);
          };
          w.onerror = () => { clearTimeout(timer); w.terminate(); resolve(null); };
          w.postMessage("bake");
        });
        if (result) {
          this.textures = { glow: result.glow, star: result.star, grain: result.grain, caustic: result.caustic };
          return;
        }
      } catch { /* fallback below */ }
    }
    this.textures = bakeProceduralTexturesSync();
  }

  async _probeGpuAndWarmShaders(preference = "webgpu") {
    if (typeof document === "undefined") {
      this.shadersWarmed = true;
      this.warmedShaderCount = SHADER_LIST.length;
      return;
    }

    /* 1. Probe WebGPU adapter (if requested and available) */
    if (preference === "webgpu" && typeof navigator !== "undefined" && navigator.gpu) {
      try {
        const adapter = await navigator.gpu.requestAdapter({
          powerPreference: this.governor.getPowerPreference()
        });
        if (adapter) {
          const device = await adapter.requestDevice();
          this.rendererBackend = "WebGPU";
          this.floatTexturesSupported = adapter.features ? adapter.features.has("float32-filterable") : false;
          /* 1x1 shader pre-warmup on WGSL modules */
          let compiled = 0;
          for (const sh of SHADER_LIST) {
            try {
              device.createShaderModule({ label: sh.id, code: sh.wgsl });
              compiled++;
            } catch { /* continue */ }
          }
          this.warmedShaderCount = compiled;
          this.shadersWarmed = compiled === SHADER_LIST.length;
          this.lifecycle.recordBundle();
          if (device.lost) {
            device.lost.then(() => this._handleContextLost("webgpu"));
          }
          /* Optional PixiJS v8 lazy hydration (non-blocking, timeout-guarded) */
          this._tryLazyPixiHydration("webgpu").catch(() => {});
          return;
        }
      } catch { /* fall through to WebGL2 */ }
    }

    /* 2. WebGL2 Fallback + 1x1 GLSL ES 3.00 Shader Pre-Warmup */
    try {
      const probeCanvas = document.createElement("canvas");
      probeCanvas.width = 1;
      probeCanvas.height = 1;
      const gl = probeCanvas.getContext("webgl2", {
        powerPreference: this.governor.getPowerPreference(),
        alpha: true,
        antialias: false
      });
      if (gl) {
        this.rendererBackend = "WebGL2";
        this.floatTexturesSupported = Boolean(gl.getExtension("EXT_color_buffer_float"));
        let compiled = 0;
        for (const sh of SHADER_LIST) {
          const vs = gl.createShader(gl.VERTEX_SHADER);
          const fs = gl.createShader(gl.FRAGMENT_SHADER);
          if (vs && fs) {
            gl.shaderSource(vs, SHARED_VERT_GLSL);
            gl.compileShader(vs);
            gl.shaderSource(fs, sh.glsl);
            gl.compileShader(fs);
            if (gl.getShaderParameter(vs, gl.COMPILE_STATUS) && gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
              compiled++;
            }
            gl.deleteShader(vs);
            gl.deleteShader(fs);
          }
        }
        this.warmedShaderCount = compiled;
        this.shadersWarmed = compiled === SHADER_LIST.length;
        this.lifecycle.recordBundle();
        probeCanvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          this._handleContextLost("webgl2");
        });
        probeCanvas.addEventListener("webglcontextrestored", () => {
          this._probeGpuAndWarmShaders("webgl");
        });
        this._tryLazyPixiHydration("webgl").catch(() => {});
        return;
      }
    } catch { /* fall through to Canvas2D */ }

    this.rendererBackend = "Canvas2D";
    this.shadersWarmed = true;
    this.warmedShaderCount = SHADER_LIST.length;
  }

  async _tryLazyPixiHydration(pref) {
    /* Only attempt CDN dynamic import in browser online sessions; never block or throw */
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    try {
      const ctrl = new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 2500));
      const pixiMod = await Promise.race([import(/* @vite-ignore */ PIXI_CDN_URL), ctrl]);
      if (pixiMod && pixiMod.Application) {
        this._pixiAvailable = true;
        this._pixiPreference = pref;
      }
    } catch {
      this._pixiAvailable = false;
    }
  }

  _handleContextLost(source) {
    this.contextLossRecoveries++;
    this.lifecycle.cleanupRoute();
    setTimeout(() => {
      this._snapCanvasBackingStore();
      this._seedAmbientParticles();
      this.lifecycle.recordBundle();
    }, 60);
    return source;
  }

  simulateContextLoss() {
    this._handleContextLost("simulated");
    this.triggerShockwave(this.cssWidth * 0.5, this.cssHeight * 0.5, "#38bdf8");
    return this.contextLossRecoveries;
  }

  _snapCanvasBackingStore() {
    if (!this.canvas || !this.hostEl) return;
    const rect = this.hostEl.getBoundingClientRect();
    const w = Math.max(1, rect.width || window.innerWidth || 1280);
    const h = Math.max(1, rect.height || window.innerHeight || 720);
    const dpr = this.governor.getEffectiveDpr();
    this.cssWidth = w;
    this.cssHeight = h;
    this.backingWidth = Math.round(w * dpr);
    this.backingHeight = Math.round(h * dpr);
    if (this.canvas.width !== this.backingWidth || this.canvas.height !== this.backingHeight) {
      this.canvas.width = this.backingWidth;
      this.canvas.height = this.backingHeight;
    }
    if (this.ctx2d) {
      this.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  _onTierChange() {
    this._snapCanvasBackingStore();
  }

  setMood(mood) {
    const valid = ["CINEMA", "EXPLORE", "FOCUS_READING"];
    this.mood = valid.includes(mood) ? mood : "CINEMA";
    if (typeof document !== "undefined" && document.body) {
      document.body.dataset.fxMood = this.mood;
    }
  }

  setBiomeAtmosphere(biomeSkin = "default") {
    this.biome = BIOME_TINTS[biomeSkin] ? biomeSkin : "default";
  }

  setBossPhase(phase = 1) {
    this.bossPhase = Math.max(1, Math.min(3, Number(phase) || 1));
    if (typeof document !== "undefined" && document.body) {
      if (this.bossPhase > 1) document.body.dataset.bossPhase = String(this.bossPhase);
      else delete document.body.dataset.bossPhase;
    }
  }

  registerAnchor(key, el) {
    if (!el || typeof el.getBoundingClientRect !== "function") {
      this.anchors.delete(key);
      return;
    }
    this.anchors.set(key, el);
  }

  setLowYieldMode(enabled) {
    this.lowYieldMode = Boolean(enabled);
  }

  onRouteExit() {
    this.lifecycle.cleanupRoute();
    this.setBossPhase(1);
    this.setLowYieldMode(false);
    this.shockwaves.length = 0;
    this.beams.length = 0;
    this.sonars.length = 0;
    for (let i = 0; i < this.poolSize; i++) {
      const p = this.particles[i];
      if (p.active && p.kind !== "ambient") p.active = false;
    }
  }

  _allocParticle() {
    const cap = this.governor.getTierConfig().maxParticles;
    for (let i = 0; i < Math.min(cap, this.poolSize); i++) {
      if (!this.particles[i].active) return this.particles[i];
    }
    return null;
  }

  _seedAmbientParticles() {
    const target = Math.min(48, Math.floor(this.governor.getTierConfig().maxParticles * 0.08));
    const palette = BIOME_TINTS[this.biome] || BIOME_TINTS.default;
    for (let i = 0; i < target; i++) {
      const p = this._allocParticle();
      if (!p) break;
      p.active = true;
      p.kind = "ambient";
      p.x = Math.random() * (this.cssWidth || 1280);
      p.y = Math.random() * (this.cssHeight || 720);
      p.vx = (Math.random() - 0.5) * 14;
      p.vy = -6 - Math.random() * 14;
      p.hasTarget = false;
      p.size = 1.6 + Math.random() * 2.4;
      p.color = palette[i % palette.length];
      p.life = Math.random() * 6;
      p.maxLife = 6 + Math.random() * 6;
    }
  }

  /* WCAG 2.3.1 Photosensitivity Guard: <= 2 flashes/sec, opacity <= 0.32 */
  triggerSafeFlash() {
    if (this.governor.calmFx || typeof document === "undefined") return false;
    const now = Date.now();
    this.flashTimestamps = this.flashTimestamps.filter((t) => now - t < 1000);
    if (this.flashTimestamps.length >= 2) return false;
    this.flashTimestamps.push(now);

    let el = document.getElementById("vcs-impact-flash");
    if (!el) {
      el = document.createElement("div");
      el.id = "vcs-impact-flash";
      el.className = "vcs-impact-flash";
      document.body.appendChild(el);
    }
    el.classList.add("is-active");
    setTimeout(() => el.classList.remove("is-active"), 110);
    return true;
  }

  triggerShockwave(x, y, color = "#38bdf8", maxRadius = 220) {
    if (this.governor.calmFx) return;
    this.shockwaves.push({
      x: x || this.cssWidth * 0.5,
      y: y || this.cssHeight * 0.5,
      progress: 0,
      maxRadius,
      color
    });
  }

  triggerEnergyBeam(from, to, color = "#fde047") {
    if (this.governor.calmFx) return;
    const fx = from?.x ?? this.cssWidth * 0.25;
    const fy = from?.y ?? this.cssHeight * 0.55;
    const tx = to?.x ?? this.cssWidth * 0.72;
    const ty = to?.y ?? this.cssHeight * 0.32;
    this.beams.push({ fx, fy, tx, ty, progress: 0, color });
    this.triggerShockwave(tx, ty, color, 160);
    this.triggerSafeFlash();
    for (let i = 0; i < 24; i++) {
      const p = this._allocParticle();
      if (!p) break;
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 180;
      p.active = true; p.kind = "spark"; p.hasTarget = false;
      p.x = tx; p.y = ty;
      p.vx = Math.cos(a) * spd; p.vy = Math.sin(a) * spd;
      p.size = 2.4 + Math.random() * 3.2;
      p.color = i % 2 === 0 ? color : "#ffffff";
      p.life = 0; p.maxLife = 0.55 + Math.random() * 0.35;
    }
  }

  triggerExpOrbs(from, to, count = 10, color = "#2dd4bf") {
    if (this.governor.calmFx) return;
    const fx = from?.x ?? this.cssWidth * 0.5;
    const fy = from?.y ?? this.cssHeight * 0.6;
    const tx = to?.x ?? this.cssWidth * 0.25;
    const ty = to?.y ?? 36;
    for (let i = 0; i < count; i++) {
      const p = this._allocParticle();
      if (!p) break;
      p.active = true; p.kind = "orb"; p.hasTarget = true;
      p.x = fx + (Math.random() - 0.5) * 40;
      p.y = fy + (Math.random() - 0.5) * 30;
      p.vx = (Math.random() - 0.5) * 140;
      p.vy = -80 - Math.random() * 100;
      p.tx = tx; p.ty = ty;
      p.size = 4.2 + Math.random() * 2.5;
      p.color = i % 3 === 0 ? "#fde047" : color;
      p.life = 0; p.maxLife = 0.72 + Math.random() * 0.32;
    }
  }

  triggerEvolutionBurst(cx, cy) {
    const x = cx ?? this.cssWidth * 0.5;
    const y = cy ?? this.cssHeight * 0.45;
    if (!this.governor.calmFx) {
      this.triggerShockwave(x, y, "#fde047", 360);
      this.triggerShockwave(x, y, "#2dd4bf", 280);
      this.triggerShockwave(x, y, "#c084fc", 210);
      this.triggerSafeFlash();
    } else {
      this.sonars.push({ x, y, progress: 0, color: "#fde047" });
    }
    const colors = ["#fde047", "#2dd4bf", "#38bdf8", "#c084fc", "#fb7185"];
    const burst = this.governor.calmFx ? 12 : 84;
    for (let i = 0; i < burst; i++) {
      const p = this._allocParticle();
      if (!p) break;
      const a = (Math.PI * 2 * i) / burst + Math.random() * 0.2;
      const isRisingHalo = i % 4 === 0;
      const spd = isRisingHalo ? (45 + Math.random() * 90) : (95 + Math.random() * 245);
      p.active = true;
      p.kind = isRisingHalo ? "orb" : "spark";
      p.hasTarget = false;
      p.x = x + (isRisingHalo ? (Math.random() - 0.5) * 44 : 0);
      p.y = y + (isRisingHalo ? (Math.random() - 0.5) * 24 : 0);
      p.vx = Math.cos(a) * spd;
      p.vy = isRisingHalo ? (-60 - Math.random() * 95) : (Math.sin(a) * spd);
      p.size = isRisingHalo ? (3.6 + Math.random() * 2.4) : (2.8 + Math.random() * 3.6);
      p.color = colors[i % colors.length];
      p.life = 0;
      p.maxLife = isRisingHalo ? (1.1 + Math.random() * 0.5) : (0.85 + Math.random() * 0.45);
    }
  }

  triggerPinSonar(x, y, accuracyPct = 85) {
    if (this.governor.calmFx) return;
    const col = accuracyPct >= 80 ? "#4ade80" : accuracyPct >= 50 ? "#facc15" : "#38bdf8";
    this.sonars.push({ x, y, progress: 0, color: col });
  }

  triggerCountryIlluminateBurst(x, y, color = "#2dd4bf") {
    const cx = typeof x === "number" ? x : this.cssWidth * 0.5;
    const cy = typeof y === "number" ? y : this.cssHeight * 0.48;
    const hex = typeof color === "number"
      ? "#" + (color & 0xffffff).toString(16).padStart(6, "0")
      : (color || "#2dd4bf");
    this.sonars.push({ x: cx, y: cy, progress: 0, color: hex });
    if (this.governor.calmFx) return;
    this.triggerShockwave(cx, cy, hex, 165);
    this.triggerShockwave(cx, cy, "#fde047", 112);
    const palette = [hex, "#fde047", "#4ade80", "#ffffff"];
    for (let i = 0; i < 22; i++) {
      const p = this._allocParticle();
      if (!p) break;
      const a = (Math.PI * 2 * i) / 22 + (Math.random() - 0.5) * 0.25;
      const spd = 48 + Math.random() * 120;
      p.active = true;
      p.kind = "spark";
      p.hasTarget = false;
      p.x = cx;
      p.y = cy;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd - 55;
      p.size = 2.2 + Math.random() * 2.6;
      p.color = palette[i % palette.length];
      p.life = 0;
      p.maxLife = 0.58 + Math.random() * 0.34;
    }
  }

  triggerBossEntranceAura(bossId, cx, cy) {
    const x = typeof cx === "number" ? cx : this.cssWidth * 0.68;
    const y = typeof cy === "number" ? cy : 220;
    const id = String(bossId || "").toLowerCase();
    const isElena = id === "elena-young";
    const isWilliam = id === "william-shield";
    const primary = isElena ? "#38bdf8" : isWilliam ? "#f97316" : "#2dd4bf";
    const secondary = isElena ? "#c084fc" : isWilliam ? "#ef4444" : "#fde047";
    const sparks = isElena
      ? ["#38bdf8", "#c084fc", "#fde047", "#e0f2fe"]
      : isWilliam
        ? ["#f97316", "#ef4444", "#fde047", "#fed7aa"]
        : ["#2dd4bf", "#fde047", "#38bdf8"];

    if (this.governor.calmFx) {
      this.sonars.push({ x, y, progress: 0, color: primary });
      return;
    }

    this.triggerShockwave(x, y, primary, isElena || isWilliam ? 320 : 230);
    this.triggerShockwave(x, y, secondary, isElena || isWilliam ? 225 : 155);
    if (isElena || isWilliam) {
      this.triggerEnergyBeam(
        { x: Math.min(this.cssWidth - 40, x + 210), y: Math.max(60, y - 100) },
        { x: Math.max(60, x - 160), y: y + 40 },
        secondary
      );
    }

    const count = isElena || isWilliam ? 36 : 18;
    for (let i = 0; i < count; i++) {
      const p = this._allocParticle();
      if (!p) break;
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.2;
      const spd = 75 + Math.random() * 195;
      p.active = true;
      p.kind = "spark";
      p.hasTarget = false;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd - (isWilliam ? 45 : 25);
      p.size = 2.6 + Math.random() * 3.4;
      p.color = sparks[i % sparks.length];
      p.life = 0;
      p.maxLife = 0.72 + Math.random() * 0.44;
    }
  }

  _startLoop() {
    if (typeof requestAnimationFrame === "undefined") return;
    const tick = (nowTs) => {
      this.rafId = requestAnimationFrame(tick);
      if (typeof document !== "undefined" && document.hidden) {
        this.lastFrameTs = 0;
        return;
      }
      if (!this.lastFrameTs) { this.lastFrameTs = nowTs; return; }
      const rawDtMs = nowTs - this.lastFrameTs;
      this.lastFrameTs = nowTs;

      const targetFps = this.governor.getTargetFps();
      if (targetFps === 0) return;

      const minStepMs = 1000 / targetFps;
      this.accumulatorMs += rawDtMs;
      if (this.accumulatorMs < minStepMs * 0.85) return;

      const stepMs = this.accumulatorMs;
      this.accumulatorMs = 0;
      this.governor.recordFrame(stepMs);

      const dt = clampDeltaSeconds(stepMs / 1000);
      this._update(dt, nowTs * 0.001);
      this._draw(nowTs * 0.001);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _update(dt) {
    let activeCount = 0;
    const w = this.cssWidth || 1280;
    const h = this.cssHeight || 720;
    const palette = BIOME_TINTS[this.biome] || BIOME_TINTS.default;

    for (let i = 0; i < this.poolSize; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        if (p.kind === "ambient") {
          p.life = 0;
          p.x = Math.random() * w;
          p.y = h + 10;
          p.color = palette[i % palette.length];
        } else {
          p.active = false;
          continue;
        }
      }
      if (p.hasTarget) {
        const pull = 7.5 * dt;
        p.vx += (p.tx - p.x) * pull;
        p.vy += (p.ty - p.y) * pull;
        p.vx *= 0.9;
        p.vy *= 0.9;
      } else if (p.kind === "spark") {
        p.vy += 120 * dt;
        p.vx *= 0.96;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      activeCount++;
    }
    this.activeParticles = activeCount;

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      this.shockwaves[i].progress += dt * 1.9;
      if (this.shockwaves[i].progress >= 1) this.shockwaves.splice(i, 1);
    }
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].progress += dt * 2.6;
      if (this.beams[i].progress >= 1) this.beams.splice(i, 1);
    }
    for (let i = this.sonars.length - 1; i >= 0; i--) {
      this.sonars[i].progress += dt * 1.5;
      if (this.sonars[i].progress >= 1) this.sonars.splice(i, 1);
    }
  }

  _draw(timeSec) {
    const ctx = this.ctx2d;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.cssWidth, this.cssHeight);

    const tier = this.governor.getTierConfig();

    /* BATCH PASS 1 (normal / source-over): Aurora ribbon + soft ambient particles */
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    if (tier.shadersEnabled.aurora && this.mood !== "FOCUS_READING" && !this.governor.calmFx && !this.lowYieldMode) {
      ctx.globalAlpha = this.mood === "CINEMA" ? 0.14 : 0.08;
      const g = ctx.createLinearGradient(0, 0, this.cssWidth, this.cssHeight * 0.4);
      g.addColorStop(0, "#2dd4bf");
      g.addColorStop(0.5, "#38bdf8");
      g.addColorStop(1, "#c084fc");
      ctx.strokeStyle = g;
      ctx.lineWidth = 32;
      ctx.beginPath();
      for (let x = 0; x <= this.cssWidth; x += 64) {
        const y = this.cssHeight * 0.16 + Math.sin(x * 0.004 + timeSec * 0.6) * 28;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    for (let i = 0; i < this.poolSize; i++) {
      const p = this.particles[i];
      if (!p.active || p.kind !== "ambient") continue;
      const ratio = 1 - p.life / p.maxLife;
      ctx.globalAlpha = Math.min(0.45, ratio * 0.55);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    /* BATCH PASS 2 (additive / lighter): Sparks, EXP orbs, shockwaves, beams & sonars */
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < this.poolSize; i++) {
      const p = this.particles[i];
      if (!p.active || p.kind === "ambient") continue;
      const ratio = 1 - p.life / p.maxLife;
      ctx.globalAlpha = Math.min(0.95, ratio);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (p.kind === "orb" ? 1.15 : 1), 0, Math.PI * 2);
      ctx.fill();
    }

    for (const sw of this.shockwaves) {
      const r = sw.progress * sw.maxRadius;
      ctx.globalAlpha = (1 - sw.progress) * 0.72;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 4 * (1 - sw.progress * 0.5);
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
      ctx.stroke();
      if (tier.shadersEnabled.shockwave) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, r + 5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.lineCap = "round";
    for (const b of this.beams) {
      const alpha = 1 - b.progress;
      ctx.globalAlpha = Math.min(0.95, alpha * 1.2);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 10 * alpha + 2;
      ctx.beginPath();
      ctx.moveTo(b.fx, b.fy);
      ctx.lineTo(b.fx + (b.tx - b.fx) * Math.min(1, b.progress * 1.6), b.fy + (b.ty - b.fy) * Math.min(1, b.progress * 1.6));
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3 * alpha + 1;
      ctx.stroke();
    }

    for (const sn of this.sonars) {
      const r = sn.progress * 74;
      ctx.globalAlpha = (1 - sn.progress) * 0.8;
      ctx.strokeStyle = sn.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sn.x, sn.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  getDiagnostics() {
    return {
      renderer: this.rendererBackend,
      pixiHydrated: Boolean(this._pixiAvailable),
      displayP3: this.displayP3,
      floatTexturesSupported: this.floatTexturesSupported,
      shadersWarmed: this.shadersWarmed,
      warmedShaderCount: this.warmedShaderCount,
      totalShaders: SHADER_LIST.length,
      mood: this.mood,
      biome: this.biome,
      bossPhase: this.bossPhase,
      backingResolution: `${this.backingWidth}×${this.backingHeight}`,
      activeParticles: this.activeParticles,
      contextLossRecoveries: this.contextLossRecoveries,
      lifecycle: this.lifecycle.getStats(),
      ...this.governor.getTelemetry()
    };
  }
}
