/* ==========================================================================
   VERMONT CREATURE SCHOOL — PROCEDURAL WEB AUDIO SYNTH ENGINE
   - Zero MP3/WAV downloads — pure Web Audio API synthesis
   - Classroom Safety Default: MUTED by default (persisted in localStorage)
   - Volume slider control (0.0 -> 1.0) persisted in localStorage
   - Safely unlocks AudioContext only on first user gesture
   - Sounds: kalimba click, pentatonic ascending streak chime, parchment
     whoosh flip, brass-and-bell evolution/victory chord stack, wooden
     compass-tick + resonant GEO pin ping
   ========================================================================== */

const LS_AUDIO_ENABLED = "vcs_synth_audio_enabled";
const LS_AUDIO_VOL = "vcs_synth_audio_volume";
const PENTATONIC_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

class SynthAudioEngine {
  constructor() {
    this.ctx = null;
    /* Classroom safety default: MUTED unless user explicitly enables */
    this.enabled = this._readStorage(LS_AUDIO_ENABLED, "false") === "true";
    this.volume = Math.max(0, Math.min(1, Number(this._readStorage(LS_AUDIO_VOL, "0.45")) || 0.45));
  }

  _readStorage(key, fallback) {
    try {
      const v = typeof localStorage !== "undefined" ? localStorage.getItem(key) : null;
      return v == null ? fallback : v;
    } catch { return fallback; }
  }

  _writeStorage(key, val) {
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(key, String(val));
    } catch { /* ignore */ }
  }

  isEnabled() {
    return this.enabled;
  }

  getVolume() {
    return this.volume;
  }

  setEnabled(on) {
    this.enabled = Boolean(on);
    this._writeStorage(LS_AUDIO_ENABLED, this.enabled);
    if (this.enabled) this._ensureCtx();
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, Number(vol) || 0));
    this._writeStorage(LS_AUDIO_VOL, this.volume.toFixed(2));
  }

  _ensureCtx() {
    if (!this.enabled || this.volume <= 0) return null;
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try { this.ctx = new AudioCtx(); } catch { return null; }
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _tone(freq, startOffset, dur, type = "sine", peakGain = 0.22) {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    const v = Math.max(0.0001, peakGain * this.volume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(v, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  /* 1. Soft glass / kalimba click */
  playClick() {
    this._tone(680, 0, 0.06, "triangle", 0.14);
    this._tone(1020, 0.01, 0.05, "sine", 0.07);
  }

  /* 2. Pentatonic ascending crystalline chime (climbs with streak!) */
  playCorrect(streak = 1) {
    const idx = Math.min(PENTATONIC_HZ.length - 2, Math.max(0, (Number(streak) || 1) - 1));
    const root = PENTATONIC_HZ[idx];
    const fifth = PENTATONIC_HZ[Math.min(PENTATONIC_HZ.length - 1, idx + 1)];
    this._tone(root, 0, 0.18, "sine", 0.22);
    this._tone(fifth, 0.075, 0.24, "triangle", 0.2);
  }

  /* 3. Gentle supportive wrong-answer soft thud */
  playWrong() {
    this._tone(220, 0, 0.14, "sine", 0.14);
    this._tone(185, 0.07, 0.18, "triangle", 0.11);
  }

  /* 4. Parchment soft-whoosh noise sweep on Study Deck card flips */
  playFlip() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2400, ctx.currentTime + 0.12);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.16 * this.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.13);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  }

  /* 5. Deep muted brass-and-bell chord stack on Evolutions / Trophies / Boss Victory */
  playFanfare() {
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    notes.forEach((hz, i) => {
      this._tone(hz, i * 0.065, 0.42, i < 2 ? "triangle" : "sine", 0.18);
    });
  }

  /* 6. Tactile wooden compass-tick + resonant GEO pin ping */
  playGeoPin(accurate = true) {
    this._tone(340, 0, 0.045, "triangle", 0.18);
    this._tone(accurate ? 880 : 587.33, 0.04, 0.28, "sine", 0.22);
  }

  /* 7. Boss energy beam impact */
  playBossStrike() {
    this._tone(165, 0, 0.18, "sawtooth", 0.14);
    this._tone(440, 0.04, 0.2, "triangle", 0.16);
  }
}

export const synthAudio = new SynthAudioEngine();
