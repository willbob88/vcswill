/* ==========================================================================
   VERMONT CREATURE SCHOOL — ADAPTIVE 4-TIER QUALITY GOVERNOR
   - Hardware capability detection (Apple Silicon / Iris Xe / Radeon / RTX / Fallback)
   - Manual override: "Auto" | "Ultra" | "High" | "Balanced" | "Eco"
   - Rolling EMA Frame-Time Watchdog (~2.5s sustained degradation -> silent 1-tier step-down)
   - Classroom Idle (15s -> 24fps) & Tab-Visibility (document.hidden -> 0fps) throttling
   - Clamped dt <= 0.05s for identical real-world speed across 60Hz / 120Hz / 144Hz / 240Hz
   - Permanent Calm FX toggle + opt-in "Max GPU Cinema (Plugged In)" powerPreference
   ========================================================================== */

export const QUALITY_TIERS = {
  Ultra: {
    id: "Ultra",
    dprCap: 2.0,
    maxParticles: 1800,
    shadersEnabled: { aurora: true, shockwave: true, foil: true, beam: true, flameEye: true, atmosphere: true },
    bloomTaps: 8,
    targetFps: 120
  },
  High: {
    id: "High",
    dprCap: 1.75,
    maxParticles: 1000,
    shadersEnabled: { aurora: true, shockwave: true, foil: true, beam: true, flameEye: true, atmosphere: true },
    bloomTaps: 4,
    targetFps: 120
  },
  Balanced: {
    id: "Balanced",
    dprCap: 1.5,
    maxParticles: 450,
    shadersEnabled: { aurora: false, shockwave: true, foil: false, beam: true, flameEye: true, atmosphere: true },
    bloomTaps: 2,
    targetFps: 60
  },
  Eco: {
    id: "Eco",
    dprCap: 1.0,
    maxParticles: 80,
    shadersEnabled: { aurora: false, shockwave: false, foil: false, beam: false, flameEye: false, atmosphere: false },
    bloomTaps: 0,
    targetFps: 30
  }
};

const TIER_ORDER = ["Ultra", "High", "Balanced", "Eco"];
const LS_QUALITY_KEY = "vcs_gfx_quality_mode";
const LS_CALM_KEY = "vcs_gfx_calm_fx";
const LS_A11Y_KEY = "vcs_a11y_v1";
const LS_POWER_KEY = "vcs_gfx_max_gpu_cinema";

export function clampDeltaSeconds(rawDtSeconds) {
  if (!Number.isFinite(rawDtSeconds) || rawDtSeconds < 0) return 0.016;
  return Math.min(0.05, Math.max(0.001, rawDtSeconds));
}

export function detectHardwareTier() {
  if (typeof window === "undefined") return "High";
  try {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return "Eco";
    }
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 8;
    const hasWebGpu = typeof navigator !== "undefined" && "gpu" in navigator;
    const dpr = window.devicePixelRatio || 1;
    if ((hasWebGpu || dpr >= 2) && cores >= 8 && mem >= 8) return "Ultra";
    if (cores >= 4 && mem >= 4) return "High";
    return "Balanced";
  } catch {
    return "High";
  }
}

export class QualityGovernor {
  constructor(opts = {}) {
    this.onTierChange = typeof opts.onTierChange === "function" ? opts.onTierChange : () => {};
    this.onStepDownNotice = typeof opts.onStepDownNotice === "function" ? opts.onStepDownNotice : () => {};
    this.manualMode = this._readStorage(LS_QUALITY_KEY, "Auto");
    this.calmFx = this._readSharedReducedMotion();
    this.maxGpuCinema = this._readStorage(LS_POWER_KEY, "false") === "true";
    this.activeTierId = this._resolveInitialTier();
    this.emaFrameMs = 16.67;
    this.degradedSeconds = 0;
    this.steppedDownOnce = false;
    this.lastActivityTs = Date.now();
    this.isHidden = typeof document !== "undefined" ? Boolean(document.hidden) : false;
    this.isIdle = false;
    this._applyCalmClass();
    this._bindReducedMotionSync();
  }

  _readStorage(key, fallback) {
    try {
      const v = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
      return v == null ? fallback : v;
    } catch {
      return fallback;
    }
  }

  _writeStorage(key, val) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(key, String(val));
    } catch { /* ignore private browsing quota */ }
  }

  _readSharedReducedMotion() {
    try {
      const a11yRaw = this._readStorage(LS_A11Y_KEY, null);
      if (a11yRaw) {
        const parsed = JSON.parse(a11yRaw);
        if (typeof parsed?.reducedMotion === "boolean") {
          this._writeStorage(LS_CALM_KEY, parsed.reducedMotion);
          return parsed.reducedMotion;
        }
      }
    } catch { /* ignore */ }
    return this._readStorage(LS_CALM_KEY, "false") === "true";
  }

  _writeSharedReducedMotion(enabled) {
    const flag = Boolean(enabled);
    this._writeStorage(LS_CALM_KEY, flag);
    try {
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(LS_A11Y_KEY);
        const prefs = raw ? JSON.parse(raw) : { dyslexia: false, highContrast: false, reducedMotion: false };
        prefs.reducedMotion = flag;
        localStorage.setItem(LS_A11Y_KEY, JSON.stringify(prefs));
      }
    } catch { /* ignore */ }
  }

  _bindReducedMotionSync() {
    if (typeof window === "undefined") return;
    window.addEventListener("vcs:reduced-motion-changed", (ev) => {
      if (ev?.detail?.source === "governor") return;
      const next = Boolean(ev?.detail?.enabled);
      if (next !== this.calmFx) {
        this.setCalmFx(next, { emit: false });
      }
    });
  }

  _resolveInitialTier() {
    if (this.calmFx) return "Eco";
    if (this.manualMode && QUALITY_TIERS[this.manualMode]) return this.manualMode;
    return detectHardwareTier();
  }

  _applyCalmClass() {
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.classList.toggle("vcs-calm-fx", this.calmFx);
      document.documentElement.classList.toggle("vcs-reduced-motion", this.calmFx);
      if (document.body) {
        document.body.classList.toggle("is-calm-mode", this.calmFx);
      }
    }
  }

  getPowerPreference() {
    return this.maxGpuCinema ? "high-performance" : "low-power";
  }

  getTierConfig() {
    return QUALITY_TIERS[this.activeTierId] || QUALITY_TIERS.High;
  }

  getEffectiveDpr() {
    const rawDpr = typeof window !== "undefined" ? (window.devicePixelRatio || 1) : 1;
    return Math.min(rawDpr, this.getTierConfig().dprCap);
  }

  setManualMode(mode) {
    this.manualMode = QUALITY_TIERS[mode] ? mode : "Auto";
    this._writeStorage(LS_QUALITY_KEY, this.manualMode);
    this.degradedSeconds = 0;
    const next = this._resolveInitialTier();
    if (next !== this.activeTierId) {
      this.activeTierId = next;
      this.onTierChange(this.getTierConfig());
    }
  }

  setCalmFx(enabled, { emit = true } = {}) {
    this.calmFx = Boolean(enabled);
    this._writeSharedReducedMotion(this.calmFx);
    this._applyCalmClass();
    const next = this._resolveInitialTier();
    if (next !== this.activeTierId) {
      this.activeTierId = next;
      this.onTierChange(this.getTierConfig());
    }
    if (emit && typeof window !== "undefined") {
      try {
        window.dispatchEvent(new CustomEvent("vcs:reduced-motion-changed", {
          detail: { enabled: this.calmFx, source: "governor" }
        }));
      } catch { /* ignore */ }
    }
  }

  setMaxGpuCinema(enabled) {
    this.maxGpuCinema = Boolean(enabled);
    this._writeStorage(LS_POWER_KEY, this.maxGpuCinema);
  }

  recordUserActivity(nowTs = Date.now()) {
    this.lastActivityTs = nowTs;
    this.isIdle = false;
  }

  setDocumentHidden(hidden) {
    this.isHidden = Boolean(hidden);
  }

  getTargetFps(nowTs = Date.now()) {
    if (this.isHidden) return 0;
    const idleMs = nowTs - this.lastActivityTs;
    this.isIdle = idleMs >= 15000;
    if (this.isIdle) return 24;
    return this.getTierConfig().targetFps;
  }

  /**
   * Rolling EMA frame-time watchdog:
   * Ignores tab-switch spikes (>120ms). If sustained EMA > threshold for ~2.5s,
   * silently steps down 1 quality tier without blanking or interrupting gameplay.
   */
  recordFrame(rawDtMs) {
    if (this.isHidden || this.isIdle) return;
    if (!Number.isFinite(rawDtMs) || rawDtMs <= 0 || rawDtMs > 120) return;
    const alpha = 0.08;
    this.emaFrameMs = this.emaFrameMs * (1 - alpha) + rawDtMs * alpha;

    if (this.manualMode !== "Auto" || this.calmFx) return;
    const curIdx = TIER_ORDER.indexOf(this.activeTierId);
    if (curIdx < 0 || curIdx >= TIER_ORDER.length - 1) return;

    const thresholdMs = this.activeTierId === "Ultra" ? 26 : this.activeTierId === "High" ? 32 : 42;
    if (this.emaFrameMs > thresholdMs) {
      this.degradedSeconds += rawDtMs / 1000;
      if (this.degradedSeconds >= 2.5) {
        this.degradedSeconds = 0;
        this.activeTierId = TIER_ORDER[curIdx + 1];
        this.onTierChange(this.getTierConfig());
        if (!this.steppedDownOnce) {
          this.steppedDownOnce = true;
          this.onStepDownNotice(this.activeTierId);
        }
      }
    } else {
      this.degradedSeconds = Math.max(0, this.degradedSeconds - (rawDtMs / 2000));
    }
  }

  getTelemetry() {
    return {
      mode: this.manualMode,
      activeTier: this.activeTierId,
      calmFx: this.calmFx,
      maxGpuCinema: this.maxGpuCinema,
      powerPreference: this.getPowerPreference(),
      effectiveDpr: Number(this.getEffectiveDpr().toFixed(2)),
      maxParticles: this.getTierConfig().maxParticles,
      emaFrameMs: Number(this.emaFrameMs.toFixed(1)),
      fps: this.isHidden ? 0 : Math.min(240, Math.round(1000 / Math.max(4, this.emaFrameMs))),
      isIdle: this.isIdle,
      isHidden: this.isHidden
    };
  }
}
