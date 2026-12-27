/* ==========================================================================
   VCS ZERO-PII CROSS-DEVICE SIGN-IN & CLOUD SAVE (NICKNAME + 3-EMOJI PIN)
   - Collects ZERO PII: no emails, real names, passwords, or Google accounts.
   - Offline-first: students play immediately as Guest; fails silently into
     localStorage-only mode if Firebase is unconfigured, offline, or blocked.
   - Loads Firebase v10+ modular SDK via official Google CDN ES modules.
   - Debounced 2s auto-save, Guest-to-Account migration & smart merge conflict
     handling, 30s brute-force lockout after 5 wrong PINs, shared-device clean
     Log Out, and hidden Teacher PIN-Reset utility (#teacher-admin / Ctrl+Shift+T).
   ========================================================================== */

/* ==========================================================================
   FIREBASE CONFIGURATION (Paste your Firebase Web App config from Console!)
   See FIREBASE_SETUP.md for exact 5-minute setup & Security Rules.
   Leave placeholders as-is to run cleanly in offline localStorage mode.
   ========================================================================== */
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyALyWrdNJsNA9ocCwEuZbncgb4Eb-BDQAQ",
  authDomain: "vcswill-cloud-save.firebaseapp.com",
  projectId: "vcswill-cloud-save",
  storageBucket: "vcswill-cloud-save.firebasestorage.app",
  messagingSenderId: "338890124099",
  appId: "1:338890124099:web:edb155ea7c62ecefacddf6"
};

/* SHA-256 hash of Teacher PIN-Reset passcode.
   Default setup passcode: "vcs-teacher-2026" — replace with your own SHA-256 hash! */
const TEACHER_PASS_HASH = "55902ae9b771b6a0fb75e76396a4826d6f5e2609ce945e6c4cd8d239c53d0e2e";

const PIN_SALT = "vcs_salt_v1";
const SESSION_KEY = "vcs_auth_session_v1";
const LOCKOUT_KEY = "vcs_auth_lockout_v1";
const NUDGE_KEY = "vcs_auth_nudge_seen_v1";
const LOCAL_CLOUD_MIRROR_KEY = "vcs_cloud_local_vault_v1";

const EMOJI_PALETTE = [
  "🦊", "🐉", "🦉", "🐺",
  "⚡", "🔥", "🌙", "⭐",
  "🛡️", "🗡️", "💎", "🔮",
  "🌲", "🌊", "🍄", "👑"
];

const RANDOM_PREFIXES = [
  "Ember", "Astral", "Rune", "Solar", "Frost", "Jade", "Maple", "Nova",
  "Cinder", "Storm", "Star", "River", "Summit", "Moss", "Cobalt", "Dawn"
];
const RANDOM_SUFFIXES = [
  "Fox", "Owl", "Wolf", "Spark", "Lynx", "Otter", "Sage", "Hawk",
  "Drake", "Knight", "Scout", "Wisp", "Titan", "Quest", "Fawn", "Peak"
];

/* Lightweight K-12 classroom profanity / inappropriate word blocklist */
const BLOCKED_SUBSTRINGS = [
  "fuck", "shit", "bitch", "asshole", "bastard", "dick", "cock", "pussy",
  "cunt", "slut", "whore", "nigg", "fagg", "retard", "porn", "nazi",
  "hitler", "killself", "kys", "penis", "vagina", "boob", "dildo", "sex"
];

const ICONS = {
  cloud: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 15.5H15a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 6 7.4 3.5 3.5 0 0 0 5.5 15.5Z"/></svg>',
  sync: '<svg class="as-sync-spin" viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M16.5 10a6.5 6.5 0 1 1-1.9-4.6"/><path d="M16.5 3.5v3h-3"/></svg>',
  check: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5L8.2 14.2L15.8 6.4"/></svg>',
  shield: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2.5L16.5 5.3V10.4C16.5 14 13.7 16.8 10 17.8C6.3 16.8 3.5 14 3.5 10.4V5.3L10 2.5Z"/><path d="M7.3 10.2L9.2 12L13 8.2"/></svg>'
};

/* Runtime State */
let fb = { ready: false, attempted: false, online: false, db: null, mod: null };
let syncStatus = "local"; /* "saved" | "syncing" | "local" | "offline" */
let syncDebounceTimer = null;
let lockoutClockTimer = null;
let activeModalEl = null;
let accountPopEl = null;
let nudgeTipEl = null;
let isSubmitting = false;
let isHydrating = false;

/* --------------------------------------------------------------------------
   1. SAFE STORAGE, ESCAPING & PURE SHA-256 (NATIVE WEB CRYPTO + FALLBACK)
   -------------------------------------------------------------------------- */
function esc(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed != null ? parsed : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (e) { /* ignore quota / private mode */ }
}

function normalizeNickname(raw) {
  return String(raw || "").trim().toLowerCase();
}

function validateNickname(raw) {
  const clean = String(raw || "").trim();
  if (clean.length < 3 || clean.length > 16) {
    return { ok: false, error: "Nickname must be 3 to 16 characters long." };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(clean)) {
    return { ok: false, error: "Use only letters, numbers, and underscores (no spaces or symbols)." };
  }
  const lower = clean.toLowerCase();
  const squashed = lower.replace(/[_0-9]/g, "");
  for (const word of BLOCKED_SUBSTRINGS) {
    if (lower.includes(word) || squashed.includes(word)) {
      return { ok: false, error: "Let's keep nicknames classroom-friendly! Please pick another name or roll a random one." };
    }
  }
  return { ok: true, displayName: clean, normId: lower };
}

function generateRandomNickname() {
  const p = RANDOM_PREFIXES[Math.floor(Math.random() * RANDOM_PREFIXES.length)];
  const s = RANDOM_SUFFIXES[Math.floor(Math.random() * RANDOM_SUFFIXES.length)];
  const num = Math.random() < 0.45 ? String(Math.floor(10 + Math.random() * 89)) : "";
  return (p + s + num).slice(0, 16);
}

/* Fallback RFC-6234 SHA-256 only used if crypto.subtle is unavailable on insecure LAN HTTP */
function sha256Fallback(ascii) {
  function rightRotate(v, amt) { return (v >>> amt) | (v << (32 - amt)); }
  const maxWord = Math.pow(2, 32);
  let result = "";
  const words = [];
  const bytes = new TextEncoder().encode(ascii);
  const bitLen = bytes.length * 8;
  const hash = sha256Fallback._h || (sha256Fallback._h = []);
  const k = sha256Fallback._k || (sha256Fallback._k = []);
  let primeCounter = k.length;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  const h = hash.slice(0, 8);
  const padded = Array.from(bytes);
  padded.push(0x80);
  while ((padded.length % 64) !== 56) padded.push(0);
  for (let i = 0; i < padded.length; i++) {
    words[i >> 2] |= padded[i] << ((3 - (i % 4)) * 8);
  }
  words[words.length] = (bitLen / maxWord) | 0;
  words[words.length] = bitLen | 0;
  for (let j = 0; j < words.length;) {
    const w = words.slice(j, j += 16);
    const oldH = h.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = h[0], e = h[4];
      const temp1 = (h[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & h[5]) ^ ((~e) & h[6])) + k[i] +
        (w[i] = (i < 16) ? w[i] : (
          (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
            w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0
        ))) | 0;
      const temp2 = ((rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]))) | 0;
      h.unshift((temp1 + temp2) | 0);
      h[4] = (h[4] + temp1) | 0;
      h.pop();
    }
    for (let i = 0; i < 8; i++) h[i] = (h[i] + oldH[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (h[i] >> (j * 8)) & 255;
      result += ((b < 16) ? "0" : "") + b.toString(16);
    }
  }
  return result;
}

async function sha256Hex(text) {
  try {
    if (window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === "function") {
      const data = new TextEncoder().encode(text);
      const buf = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
  } catch (e) { /* fallback silently */ }
  return sha256Fallback(text);
}

async function hashEmojiPin(normNickname, pinArray) {
  const pinString = Array.isArray(pinArray) ? pinArray.join("") : String(pinArray || "");
  return sha256Hex(`${normNickname}:${pinString}:${PIN_SALT}`);
}

/* --------------------------------------------------------------------------
   2. FIREBASE FIRESTORE v10+ MODULAR CLIENT + SILENT OFFLINE FALLBACK
   -------------------------------------------------------------------------- */
function isFirebaseConfigured() {
  return Boolean(
    FIREBASE_CONFIG &&
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.projectId &&
    !String(FIREBASE_CONFIG.apiKey).startsWith("YOUR_") &&
    !String(FIREBASE_CONFIG.projectId).startsWith("YOUR_")
  );
}

async function initFirebaseIfConfigured() {
  if (fb.attempted) return fb.ready;
  fb.attempted = true;
  if (!isFirebaseConfigured()) {
    fb.ready = false;
    fb.online = false;
    syncStatus = "local";
    return false;
  }
  try {
    const [appMod, fsMod] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
    ]);
    const app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
    fb.db = fsMod.getFirestore(app);
    fb.mod = fsMod;
    fb.ready = true;
    fb.online = true;
    return true;
  } catch (e) {
    /* Fail silently into localStorage-only mode — never crash or spam errors */
    fb.ready = false;
    fb.online = false;
    syncStatus = "offline";
    return false;
  }
}

function readLocalMirror(normId) {
  const vault = readJson(LOCAL_CLOUD_MIRROR_KEY, {});
  return vault[normId] || null;
}

function writeLocalMirror(normId, docData) {
  const vault = readJson(LOCAL_CLOUD_MIRROR_KEY, {});
  vault[normId] = docData;
  writeJson(LOCAL_CLOUD_MIRROR_KEY, vault);
}

async function fetchUserDoc(normId) {
  await initFirebaseIfConfigured();
  if (fb.ready && fb.db && fb.mod) {
    try {
      const ref = fb.mod.doc(fb.db, "users", normId);
      const snap = await fb.mod.getDoc(ref);
      fb.online = true;
      if (snap.exists()) {
        const data = snap.data();
        writeLocalMirror(normId, data);
        return { exists: true, data, source: "cloud" };
      }
      return { exists: false, data: null, source: "cloud" };
    } catch (e) {
      fb.online = false;
      syncStatus = "offline";
    }
  }
  /* Offline / unconfigured graceful local-mirror fallback */
  const local = readLocalMirror(normId);
  return { exists: Boolean(local), data: local, source: "local" };
}

async function saveUserDoc(normId, docData, mergeMode = true) {
  const localCopy = { ...docData, updatedAt: Date.now() };
  writeLocalMirror(normId, localCopy);

  await initFirebaseIfConfigured();
  if (fb.ready && fb.db && fb.mod) {
    try {
      const ref = fb.mod.doc(fb.db, "users", normId);
      const payload = { ...docData, updatedAt: fb.mod.serverTimestamp() };
      await fb.mod.setDoc(ref, payload, { merge: mergeMode });
      fb.online = true;
      return { ok: true, mode: "cloud" };
    } catch (e) {
      fb.online = false;
      return { ok: true, mode: "offline" };
    }
  }
  return { ok: true, mode: "local" };
}

/* --------------------------------------------------------------------------
   3. SESSION & BRUTE-FORCE LOCKOUT (5 WRONG PINS -> 30s COOLDOWN)
   -------------------------------------------------------------------------- */
function getSession() {
  const s = readJson(SESSION_KEY, null);
  if (s && s.normId && s.displayName) return s;
  return null;
}

function setSession(session) {
  if (!session) {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
    return;
  }
  writeJson(SESSION_KEY, session);
}

function getLockout() {
  const l = readJson(LOCKOUT_KEY, { fails: 0, lockedUntil: 0 });
  return { fails: Number(l.fails) || 0, lockedUntil: Number(l.lockedUntil) || 0 };
}

function recordPinFailure() {
  const cur = getLockout();
  const nextFails = cur.fails + 1;
  const lockedUntil = nextFails >= 5 ? (Date.now() + 30000) : 0;
  const next = { fails: nextFails >= 5 ? 0 : nextFails, lockedUntil };
  writeJson(LOCKOUT_KEY, next);
  return { locked: lockedUntil > Date.now(), fails: nextFails, lockedUntil };
}

function resetPinFailures() {
  writeJson(LOCKOUT_KEY, { fails: 0, lockedUntil: 0 });
}

/* --------------------------------------------------------------------------
   4. UNIFIED PAYLOAD CAPTURE, HYDRATION, SMART MERGE & CLEAN LOGOUT
   -------------------------------------------------------------------------- */
function buildProgressPayload() {
  const core = window.VCS_STATE && typeof window.VCS_STATE.getState === "function"
    ? window.VCS_STATE.getState()
    : { xp: 0, coins: 0, verifiedSkills: {} };
  const prog = window.VCS_STATE && typeof window.VCS_STATE.getExplorerProgress === "function"
    ? window.VCS_STATE.getExplorerProgress(core)
    : { level: 1 };

  const saStore = readJson("vcs_stats_awards_v1", {});
  return {
    xp: Number(core.xp) || 0,
    level: Number(prog.level) || 1,
    coins: Number(core.coins) || 0,
    completedSkills: Object.keys(core.verifiedSkills || {}),
    coreProfile: core,
    petArena: readJson("vcs_pet_arena_v2", {}),
    petBeasts: readJson("vcs_pet_beasts_v1", {}),
    expZone: readJson("vcs_exp_zone_v2", {}),
    skillsHubV2: readJson("vcs_skills_hub_v2", {}),
    geoZone: readJson("vcs_geo_zone_v1", {}),
    stats: saStore.stats || {},
    awards: saStore.awards || {},
    bosses: readJson("vcs_boss_arena_v1", {})
  };
}

function hasGuestProgress(payload) {
  if (!payload) return false;
  return (payload.xp || 0) > 0 ||
    (payload.completedSkills && payload.completedSkills.length > 0) ||
    (payload.coins || 0) > 40 ||
    Boolean(payload.skillsHubV2 && payload.skillsHubV2.customDecks && payload.skillsHubV2.customDecks.length > 0) ||
    Boolean(payload.geoZone && payload.geoZone.conquered && Object.keys(payload.geoZone.conquered).length > 0) ||
    Boolean(payload.stats && (payload.stats.totalCorrect > 0 || payload.stats.activeSeconds >= 60)) ||
    Boolean(payload.bosses && payload.bosses.defeated && Object.keys(payload.bosses.defeated).length > 0);
}

function smartMergeProgress(guestP, cloudP) {
  const gCore = (guestP && guestP.coreProfile) || {};
  const cCore = (cloudP && cloudP.coreProfile) || {};

  const mergedSkillsMap = { ...(cCore.verifiedSkills || {}), ...(gCore.verifiedSkills || {}) };
  const mergedCompleted = Array.from(new Set([
    ...((cloudP && cloudP.completedSkills) || []),
    ...((guestP && guestP.completedSkills) || []),
    ...Object.keys(mergedSkillsMap)
  ]));
  mergedCompleted.forEach((id) => { mergedSkillsMap[id] = true; });

  const mergedVerifiedAt = { ...(cCore.verifiedAt || {}), ...(gCore.verifiedAt || {}) };
  const mergedXp = Math.max(Number(guestP.xp) || 0, Number(cloudP.xp) || 0, Number(cCore.xp) || 0, Number(gCore.xp) || 0);
  const mergedCoins = Math.max(Number(guestP.coins) || 0, Number(cloudP.coins) || 0, Number(cCore.coins) || 0, Number(gCore.coins) || 0);

  /* Merge owned pets without duplicating species IDs */
  const cPets = Array.isArray(cCore.pets) ? cCore.pets : [];
  const gPets = Array.isArray(gCore.pets) ? gCore.pets : [];
  const petsBySpecies = new Map();
  cPets.forEach((p) => { if (p && p.species) petsBySpecies.set(p.species, p); });
  gPets.forEach((p) => { if (p && p.species && !petsBySpecies.has(p.species)) petsBySpecies.set(p.species, p); });
  const mergedPets = Array.from(petsBySpecies.values());

  const mergedCore = {
    ...cCore,
    xp: mergedXp,
    coins: mergedCoins,
    waterDrops: Math.max(Number(cCore.waterDrops) || 0, Number(gCore.waterDrops) || 0),
    verifiedSkills: mergedSkillsMap,
    verifiedAt: mergedVerifiedAt,
    petpedia: { ...(cCore.petpedia || {}), ...(gCore.petpedia || {}) },
    pets: mergedPets.length ? mergedPets : (cCore.pets || gCore.pets || []),
    updatedAt: Date.now()
  };

  /* Merge EXP Zone Battle Pass claims & Vault Spins */
  const cEz = (cloudP && cloudP.expZone) || {};
  const gEz = (guestP && guestP.expZone) || {};
  const mergedClaims = Array.from(new Set([
    ...(Array.isArray(cEz.claimedPassLevels) ? cEz.claimedPassLevels : []),
    ...(Array.isArray(gEz.claimedPassLevels) ? gEz.claimedPassLevels : [])
  ]));
  const mergedEz = {
    ...cEz,
    claimedPassLevels: mergedClaims,
    vaultSpins: Math.max(Number(cEz.vaultSpins) || 0, Number(gEz.vaultSpins) || 0),
    comboTier: Math.max(Number(cEz.comboTier) || 0, Number(gEz.comboTier) || 0)
  };

  /* Merge Pet Arena Star Shards & Flash Cosmetics */
  const cPa = (cloudP && cloudP.petArena) || {};
  const gPa = (guestP && guestP.petArena) || {};
  const mergedPa = {
    ...cPa,
    shards: Math.max(Number(cPa.shards) || 0, Number(gPa.shards) || 0),
    ownedFlashItems: Array.from(new Set([
      ...(Array.isArray(cPa.ownedFlashItems) ? cPa.ownedFlashItems : []),
      ...(Array.isArray(gPa.ownedFlashItems) ? gPa.ownedFlashItems : [])
    ]))
  };

  /* Merge Skills Hub V2 (Project Zero completed routines + Study Decks & Custom Quizlet Imports) */
  const cSh = (cloudP && cloudP.skillsHubV2) || {};
  const gSh = (guestP && guestP.skillsHubV2) || {};
  const deckMap = new Map();
  (Array.isArray(cSh.customDecks) ? cSh.customDecks : []).forEach((d) => { if (d && d.id) deckMap.set(d.id, d); });
  (Array.isArray(gSh.customDecks) ? gSh.customDecks : []).forEach((d) => { if (d && d.id && !deckMap.has(d.id)) deckMap.set(d.id, d); });
  const mergedSh = {
    pzCompleted: { ...(cSh.pzCompleted || {}), ...(gSh.pzCompleted || {}) },
    deckMastery: { ...(cSh.deckMastery || {}), ...(gSh.deckMastery || {}) },
    customDecks: Array.from(deckMap.values())
  };

  /* Merge GEO Zone illuminated nations, mastered modes, best accuracies & passport stamps */
  const cGz = (cloudP && cloudP.geoZone) || {};
  const gGz = (guestP && guestP.geoZone) || {};
  const mergedBest = { ...(cGz.bestAccuracy || {}) };
  Object.keys(gGz.bestAccuracy || {}).forEach((k) => {
    mergedBest[k] = Math.max(Number(mergedBest[k]) || 0, Number(gGz.bestAccuracy[k]) || 0);
  });
  const mergedGz = {
    ...cGz,
    version: 1,
    conquered: { ...(cGz.conquered || {}), ...(gGz.conquered || {}) },
    conqueredWater: { ...(cGz.conqueredWater || {}), ...(gGz.conqueredWater || {}) },
    masteredModes: { ...(cGz.masteredModes || {}), ...(gGz.masteredModes || {}) },
    geoPoints: Math.max(Number(cGz.geoPoints) || 0, Number(gGz.geoPoints) || 0),
    bestAccuracy: mergedBest,
    chestSpins: Math.max(Number(cGz.chestSpins) || 0, Number(gGz.chestSpins) || 0),
    stamps: { ...(cGz.stamps || {}), ...(gGz.stamps || {}) }
  };

  /* Merge Stats & Trophy Room Awards (Prompt 33) */
  const cSt = (cloudP && cloudP.stats) || {};
  const gSt = (guestP && guestP.stats) || {};
  const zones = ["reading", "writing", "thinking", "geo", "decks"];
  const mergedByZone = {};
  zones.forEach((z) => {
    const cz = (cSt.byZone && cSt.byZone[z]) || {};
    const gz = (gSt.byZone && gSt.byZone[z]) || {};
    mergedByZone[z] = {
      correct: Math.max(Number(cz.correct) || 0, Number(gz.correct) || 0),
      wrong: Math.max(Number(cz.wrong) || 0, Number(gz.wrong) || 0)
    };
  });
  const mCorrect = Math.max(Number(cSt.totalCorrect) || 0, Number(gSt.totalCorrect) || 0);
  const mWrong = Math.max(Number(cSt.totalWrong) || 0, Number(gSt.totalWrong) || 0);
  const mFast = (cSt.fastestMatchSec && gSt.fastestMatchSec)
    ? Math.min(Number(cSt.fastestMatchSec), Number(gSt.fastestMatchSec))
    : (cSt.fastestMatchSec || gSt.fastestMatchSec || null);
  const mergedStats = {
    activeSeconds: Math.max(Number(cSt.activeSeconds) || 0, Number(gSt.activeSeconds) || 0),
    totalCorrect: mCorrect,
    totalWrong: mWrong,
    accuracyPct: (mCorrect + mWrong) > 0 ? Math.round((mCorrect / (mCorrect + mWrong)) * 1000) / 10 : 0,
    firstTryPasses: Math.max(Number(cSt.firstTryPasses) || 0, Number(gSt.firstTryPasses) || 0),
    multiTryPasses: Math.max(Number(cSt.multiTryPasses) || 0, Number(gSt.multiTryPasses) || 0),
    bestStreak: Math.max(Number(cSt.bestStreak) || 0, Number(gSt.bestStreak) || 0),
    currentStreak: Math.max(Number(cSt.currentStreak) || 0, Number(gSt.currentStreak) || 0),
    sessionsCount: Math.max(Number(cSt.sessionsCount) || 1, Number(gSt.sessionsCount) || 1),
    fastestMatchSec: mFast,
    perfectGeoExpeditions: Math.max(Number(cSt.perfectGeoExpeditions) || 0, Number(gSt.perfectGeoExpeditions) || 0),
    highWaterAccuracy: Math.max(Number(cSt.highWaterAccuracy) || 0, Number(gSt.highWaterAccuracy) || 0),
    lastActive: Math.max(Number(cSt.lastActive) || 0, Number(gSt.lastActive) || 0, Date.now()),
    byZone: mergedByZone,
    itemAttempts: { ...(cSt.itemAttempts || {}), ...(gSt.itemAttempts || {}) }
  };
  const mergedAwards = { ...((cloudP && cloudP.awards) || {}) };
  Object.entries((guestP && guestP.awards) || {}).forEach(([aid, gRec]) => {
    const cRec = mergedAwards[aid];
    if (!cRec) {
      mergedAwards[aid] = gRec;
    } else {
      mergedAwards[aid] = {
        unlockedAt: cRec.unlockedAt || gRec.unlockedAt,
        claimed: Boolean(cRec.claimed || gRec.claimed),
        tierLevel: Math.max(Number(cRec.tierLevel) || 1, Number(gRec.tierLevel) || 1)
      };
    }
  });

  /* Merge VCS Boss Tower defeated bosses, mastery stars & trophies (Prompt 34) */
  const cBs = (cloudP && cloudP.bosses) || {};
  const gBs = (guestP && guestP.bosses) || {};
  const mergedDefeated = { ...(cBs.defeated || {}) };
  Object.entries(gBs.defeated || {}).forEach(([bid, gRec]) => {
    const cRec = mergedDefeated[bid];
    if (!cRec) mergedDefeated[bid] = gRec;
    else {
      mergedDefeated[bid] = {
        stars: Math.max(Number(cRec.stars) || 1, Number(gRec.stars) || 1),
        bestTurns: Math.min(Number(cRec.bestTurns) || 99, Number(gRec.bestTurns) || 99),
        defeatedAt: cRec.defeatedAt || gRec.defeatedAt,
        emblem: Boolean(cRec.emblem || gRec.emblem)
      };
    }
  });
  const mergedBosses = {
    ...cBs,
    version: 1,
    defeated: mergedDefeated,
    trophies: { ...(cBs.trophies || {}), ...(gBs.trophies || {}) },
    totalWins: Math.max(Number(cBs.totalWins) || 0, Number(gBs.totalWins) || 0),
    totalBattles: Math.max(Number(cBs.totalBattles) || 0, Number(gBs.totalBattles) || 0)
  };

  const prog = window.VCS_STATE && typeof window.VCS_STATE.getExplorerProgress === "function"
    ? window.VCS_STATE.getExplorerProgress(mergedCore)
    : { level: Math.max(Number(guestP.level) || 1, Number(cloudP.level) || 1) };

  return {
    xp: mergedXp,
    level: prog.level || 1,
    coins: mergedCoins,
    completedSkills: mergedCompleted,
    coreProfile: mergedCore,
    petArena: mergedPa,
    petBeasts: { ...((cloudP && cloudP.petBeasts) || {}), ...((guestP && guestP.petBeasts) || {}) },
    expZone: mergedEz,
    skillsHubV2: mergedSh,
    geoZone: mergedGz,
    stats: mergedStats,
    awards: mergedAwards,
    bosses: mergedBosses
  };
}

function hydrateLocalState(normId, displayName, progress) {
  isHydrating = true;
  try {
    const p = progress || {};
    const baseCore = p.coreProfile && typeof p.coreProfile === "object"
      ? { ...p.coreProfile }
      : (window.VCS_STATE && window.VCS_STATE.createDefaultState
          ? window.VCS_STATE.createDefaultState(normId, displayName)
          : {});

    baseCore.studentId = normId;
    baseCore.studentDisplay = displayName;
    baseCore.xp = Number(p.xp != null ? p.xp : baseCore.xp) || 0;
    baseCore.coins = Number(p.coins != null ? p.coins : baseCore.coins) || 0;
    if (!baseCore.verifiedSkills || typeof baseCore.verifiedSkills !== "object") baseCore.verifiedSkills = {};
    if (Array.isArray(p.completedSkills)) {
      p.completedSkills.forEach((sid) => { baseCore.verifiedSkills[sid] = true; });
    }
    baseCore.schemaVersion = 3;
    baseCore.updatedAt = Date.now();

    const migrated = window.VCS_STATE && typeof window.VCS_STATE.migrateSave === "function"
      ? window.VCS_STATE.migrateSave(baseCore, normId, displayName)
      : baseCore;

    try {
      localStorage.setItem("vcswill_active_id_v3", normId);
      localStorage.setItem("vcswill_profile_v3_" + normId, JSON.stringify(migrated));
    } catch (e) { /* ignore */ }

    if (p.petArena && Object.keys(p.petArena).length) {
      writeJson("vcs_pet_arena_v2", p.petArena);
    } else {
      try { localStorage.removeItem("vcs_pet_arena_v2"); } catch (e) { /* ignore */ }
    }
    if (p.petBeasts && Object.keys(p.petBeasts).length) {
      writeJson("vcs_pet_beasts_v1", p.petBeasts);
    } else {
      try { localStorage.removeItem("vcs_pet_beasts_v1"); } catch (e) { /* ignore */ }
    }
    if (p.expZone && Object.keys(p.expZone).length) {
      writeJson("vcs_exp_zone_v2", p.expZone);
    } else {
      try { localStorage.removeItem("vcs_exp_zone_v2"); } catch (e) { /* ignore */ }
    }
    if (p.skillsHubV2 && Object.keys(p.skillsHubV2).length) {
      writeJson("vcs_skills_hub_v2", p.skillsHubV2);
    } else {
      try { localStorage.removeItem("vcs_skills_hub_v2"); } catch (e) { /* ignore */ }
    }
    if (p.geoZone && Object.keys(p.geoZone).length) {
      writeJson("vcs_geo_zone_v1", p.geoZone);
    } else {
      try { localStorage.removeItem("vcs_geo_zone_v1"); } catch (e) { /* ignore */ }
    }
    if ((p.stats && Object.keys(p.stats).length) || (p.awards && Object.keys(p.awards).length)) {
      writeJson("vcs_stats_awards_v1", { version: 1, stats: p.stats || {}, awards: p.awards || {} });
    } else {
      try { localStorage.removeItem("vcs_stats_awards_v1"); } catch (e) { /* ignore */ }
    }
    if (p.bosses && Object.keys(p.bosses).length) {
      writeJson("vcs_boss_arena_v1", p.bosses);
    } else {
      try { localStorage.removeItem("vcs_boss_arena_v1"); } catch (e) { /* ignore */ }
    }

    broadcastHydration(migrated, "cloud");
  } finally {
    setTimeout(() => { isHydrating = false; }, 120);
  }
}

function logOutToCleanGuest() {
  if (syncDebounceTimer) {
    clearTimeout(syncDebounceTimer);
    syncDebounceTimer = null;
  }
  const prev = getSession();
  isHydrating = true;
  try {
    setSession(null);
    closeAccountPopover();

    /* Shared-device safety: remove previous student's cached profile & auxiliary state */
    const keysToClear = [
      "vcswill_profile_v3_guest",
      "vcs_pet_arena_v2",
      "vcs_pet_beasts_v1",
      "vcs_exp_zone_v2",
      "vcs_skills_hub_v2",
      "vcs_geo_zone_v1",
      "vcs_stats_awards_v1",
      "vcs_boss_arena_v1"
    ];
    if (prev && prev.normId) {
      keysToClear.push("vcswill_profile_v3_" + prev.normId);
    }
    keysToClear.forEach((k) => {
      try { localStorage.removeItem(k); } catch (e) { /* ignore */ }
    });

    try { localStorage.setItem("vcswill_active_id_v3", "guest"); } catch (e) { /* ignore */ }
    const freshGuest = window.VCS_STATE && typeof window.VCS_STATE.createDefaultState === "function"
      ? window.VCS_STATE.createDefaultState("guest", "Student")
      : { studentId: "guest", studentDisplay: "Student", xp: 0, coins: 40, verifiedSkills: {} };
    freshGuest.onboardingDone = true;
    try { localStorage.setItem("vcswill_profile_v3_guest", JSON.stringify(freshGuest)); } catch (e) { /* ignore */ }

    syncStatus = "local";
    broadcastHydration(freshGuest, "logout");
    renderNavAccountPill();
  } finally {
    setTimeout(() => { isHydrating = false; }, 120);
  }
}

function broadcastHydration(stateObj, source) {
  try {
    document.dispatchEvent(new CustomEvent("vcs:statechange", {
      detail: { state: stateObj, source }
    }));
    window.dispatchEvent(new CustomEvent("vcs:state-changed", {
      detail: { state: stateObj, source }
    }));
  } catch (e) { /* ignore */ }
  if (window.VCS_SHELL && typeof window.VCS_SHELL.syncHeader === "function") {
    window.VCS_SHELL.syncHeader(stateObj);
  }
  if (window.VCS_PET_ARENA && typeof window.VCS_PET_ARENA.refresh === "function") {
    window.VCS_PET_ARENA.refresh();
  }
  if (window.VCS_EXP_ZONE && typeof window.VCS_EXP_ZONE.refresh === "function") {
    window.VCS_EXP_ZONE.refresh();
  }
  if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.refresh === "function") {
    window.VCS_GEO_ZONE.refresh();
  }
  if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.refresh === "function") {
    window.VCS_STATS_AWARDS.refresh();
  }
  if (window.VCS_BOSS_ARENA && typeof window.VCS_BOSS_ARENA.refresh === "function") {
    window.VCS_BOSS_ARENA.refresh();
  }
}

/* --------------------------------------------------------------------------
   5. DEBOUNCED AUTO-SAVE (2s DEBOUNCE) & SYNC STATUS INDICATOR
   -------------------------------------------------------------------------- */
function scheduleCloudSync(immediate = false) {
  const session = getSession();
  if (!session || isHydrating) return;

  syncStatus = "syncing";
  renderNavAccountPill();

  if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
  const waitMs = immediate ? 30 : 2000;
  syncDebounceTimer = setTimeout(async () => {
    syncDebounceTimer = null;
    const active = getSession();
    if (!active) return;

    const payload = buildProgressPayload();
    const res = await saveUserDoc(active.normId, {
      displayName: active.displayName,
      avatarEmoji: active.avatarEmoji || "🦊",
      pinHash: active.pinHash,
      progress: payload
    }, true);

    syncStatus = res.mode === "cloud" ? "saved" : (res.mode === "offline" ? "offline" : "local");
    setSession({ ...active, lastSavedAt: Date.now() });
    renderNavAccountPill();
  }, waitMs);
}

/* --------------------------------------------------------------------------
   6. TOP-NAV ACCOUNT PILL, ACCOUNT MENU & DELAYED ONBOARDING TOOLTIP
   -------------------------------------------------------------------------- */
const NUDGE_SESSION_KEY = "vcs_auth_nudge_dismissed_session_v1";

function closeAccountPopover() {
  if (accountPopEl && accountPopEl.parentNode) {
    accountPopEl.parentNode.removeChild(accountPopEl);
  }
  accountPopEl = null;
}

function isNudgeDismissed() {
  try {
    if (sessionStorage.getItem(NUDGE_SESSION_KEY) === "1") return true;
    if (localStorage.getItem(NUDGE_KEY) === "1") return true;
  } catch (e) { /* ignore */ }
  return false;
}

function dismissOnboardingNudge() {
  if (nudgeTipEl && nudgeTipEl.parentNode) {
    nudgeTipEl.parentNode.removeChild(nudgeTipEl);
  }
  nudgeTipEl = null;
  const pill = document.getElementById("as-nav-pill");
  if (pill) pill.classList.remove("as-pulse-cta");
  try { sessionStorage.setItem(NUDGE_SESSION_KEY, "1"); } catch (e) { /* ignore */ }
  try { localStorage.setItem(NUDGE_KEY, "1"); } catch (e) { /* ignore */ }
}

function showFirstCheckNudge() {
  if (getSession() || isNudgeDismissed()) return;
  if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.isModalBusy === "function" && window.VCS_NOTIFY.isModalBusy()) {
    window.VCS_NOTIFY.enqueueNudge({ id: "as-first-check-nudge", show: showFirstCheckNudge });
    return;
  }
  const wrap = document.getElementById("as-nav-wrap");
  const pill = document.getElementById("as-nav-pill");
  if (!wrap || !pill || nudgeTipEl) return;

  pill.classList.add("as-pulse-cta");
  const tip = document.createElement("div");
  tip.className = "as-nudge-tip";
  tip.setAttribute("role", "status");
  tip.innerHTML =
    '<div><strong>Nice work!</strong> Save your Pet &amp; XP to play on any device — no email needed!</div>' +
    '<div class="as-nudge-actions">' +
      '<button type="button" class="as-btn as-btn--gold" id="as-nudge-save-btn" style="width:auto;min-height:36px;padding:0.25rem 0.7rem;font-size:0.76rem;">Save Progress</button>' +
      '<button type="button" class="as-pin-mini-btn" id="as-nudge-dismiss" style="background:transparent;color:#cbd5e1;border-color:rgba(255,255,255,0.28);">Dismiss</button>' +
    '</div>';
  wrap.appendChild(tip);
  nudgeTipEl = tip;

  tip.querySelector("#as-nudge-save-btn")?.addEventListener("click", (ev) => {
    ev.stopPropagation();
    dismissOnboardingNudge();
    openAuthModal("signup");
  });
  tip.querySelector("#as-nudge-dismiss")?.addEventListener("click", (ev) => {
    ev.stopPropagation();
    dismissOnboardingNudge();
  });
}

function openAccountPopover() {
  if (accountPopEl) {
    closeAccountPopover();
    return;
  }
  const wrap = document.getElementById("as-nav-wrap");
  const session = getSession();
  if (!wrap || !session) return;

  const statusText = syncStatus === "saved"
    ? "Synced to Cloud"
    : syncStatus === "syncing"
    ? "Syncing changes..."
    : isFirebaseConfigured()
    ? "Offline · Saved Locally"
    : "Saved Locally (Device Vault)";

  const unclaimed = window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.getUnclaimedCount === "function"
    ? window.VCS_STATS_AWARDS.getUnclaimedCount()
    : 0;

  const pop = document.createElement("div");
  pop.className = "as-account-pop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Account and Cloud Sync");
  pop.innerHTML =
    '<div class="as-account-head">' +
      '<span class="as-avatar-circle" aria-hidden="true">' + esc(session.avatarEmoji || "🦊") + '</span>' +
      '<div class="as-account-meta">' +
        '<strong>' + esc(session.displayName) + '</strong>' +
        '<span>' + esc(statusText) + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="as-account-btns">' +
      '<button type="button" class="sa-trigger-btn sa-trigger-btn--menu" id="as-pop-stats-btn">' +
        '<span>🏆 Stats &amp; Trophies</span>' +
        (unclaimed > 0 ? '<span class="sa-red-dot sa-red-dot--inline">' + unclaimed + '</span>' : '<span style="font-size:0.74rem;opacity:0.85;">&rarr;</span>') +
      '</button>' +
      '<button type="button" class="as-btn as-btn--secondary" id="as-pop-sync-now" style="width:100%;">Sync Progress Now</button>' +
      '<button type="button" class="as-btn as-btn--danger" id="as-pop-logout">Log Out / Switch User</button>' +
    '</div>';

  pop.addEventListener("click", (ev) => { ev.stopPropagation(); });
  wrap.appendChild(pop);
  accountPopEl = pop;

  pop.querySelector("#as-pop-stats-btn")?.addEventListener("click", () => {
    closeAccountPopover();
    if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.open === "function") {
      window.VCS_STATS_AWARDS.open("overview");
    }
  });
  pop.querySelector("#as-pop-sync-now")?.addEventListener("click", () => {
    closeAccountPopover();
    scheduleCloudSync(true);
  });
  pop.querySelector("#as-pop-logout")?.addEventListener("click", () => {
    logOutToCleanGuest();
  });
}

function handleNavPillClick() {
  dismissOnboardingNudge();
  if (getSession()) openAccountPopover();
  else openAuthModal("signup");
}

function renderNavAccountPill() {
  const rightBar = document.querySelector(".vcs-header-right");
  if (!rightBar) return;

  /* Keep legacy Set ID chip hidden when Cloud Sync pill is mounted */
  const oldIdBtn = document.getElementById("vcs-header-id-btn");
  if (oldIdBtn) {
    oldIdBtn.hidden = true;
    oldIdBtn.classList.remove("is-legacy-visible");
  }

  let wrap = document.getElementById("as-nav-wrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.id = "as-nav-wrap";
    wrap.className = "as-nav-wrap";
    const settingsWrap = rightBar.querySelector(".vcs-settings-wrap");
    if (settingsWrap) rightBar.insertBefore(wrap, settingsWrap);
    else rightBar.appendChild(wrap);
  }

  let pill = document.getElementById("as-nav-pill");
  if (!pill) {
    pill = document.createElement("button");
    pill.type = "button";
    pill.id = "as-nav-pill";
    pill.className = "as-nav-pill as-nav-pill--icon";
    wrap.insertBefore(pill, wrap.firstChild);
  } else {
    pill.classList.add("as-nav-pill--icon");
  }
  if (!pill._asBound) {
    pill._asBound = true;
    pill.addEventListener("click", handleNavPillClick);
  }

  const session = getSession();
  if (!session) {
    pill.classList.remove("is-signed-in");
    pill.setAttribute("aria-label", "Saved on this device. Click to set up 3-emoji passcode cloud sync.");
    pill.title = "Saved on this device ✓ — Click to sync on any computer";
    pill.innerHTML = ICONS.cloud + '<span class="as-sync-dot is-offline" aria-hidden="true" title="Saved on this device ✓"></span>';
    return;
  }

  pill.classList.add("is-signed-in");
  let dotCls = "as-sync-dot";
  let statusText = "Cloud synced ✓";
  if (syncStatus === "syncing") {
    dotCls += " is-syncing";
    statusText = "Syncing...";
  } else if (syncStatus === "offline" || (!isFirebaseConfigured() && syncStatus === "local")) {
    dotCls += " is-offline";
    statusText = "Saved on this device ✓";
  }

  pill.setAttribute("aria-label", `Account: ${session.displayName} (${statusText})`);
  pill.title = `${session.displayName} · ${statusText} — click to sync or switch users`;
  pill.innerHTML =
    '<span class="as-nav-avatar" aria-hidden="true">' + esc(session.avatarEmoji || "🦊") + '</span>' +
    '<span class="' + dotCls + '" aria-hidden="true"></span>';
}

/* --------------------------------------------------------------------------
   7. MODAL ENGINE: SIGN-IN / NEW PROFILE, CONFLICT MERGE & TEACHER RESET
   -------------------------------------------------------------------------- */
function closeModal() {
  if (lockoutClockTimer) {
    clearInterval(lockoutClockTimer);
    lockoutClockTimer = null;
  }
  if (activeModalEl && activeModalEl.parentNode) {
    activeModalEl.parentNode.removeChild(activeModalEl);
  }
  activeModalEl = null;
  isSubmitting = false;
  if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
    window.VCS_SHELL.syncScrollLock();
  } else if (document.body && !document.querySelector(".pa-modal-backdrop, .ez-modal-backdrop, .ez-cine-backdrop, .pb-evo-backdrop")) {
    document.body.style.overflow = "";
  }
  if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.onModalClosed === "function") {
    window.VCS_NOTIFY.onModalClosed("as-auth-modal");
  }
}

function mountModal(innerHtml, labelId) {
  closeModal();
  closeAccountPopover();
  const backdrop = document.createElement("div");
  backdrop.className = "as-modal-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  if (labelId) backdrop.setAttribute("aria-labelledby", labelId);
  backdrop.innerHTML =
    '<div class="as-modal">' +
      '<button type="button" class="as-modal-close" aria-label="Close dialog">&times;</button>' +
      innerHtml +
    '</div>';

  backdrop.querySelector(".as-modal-close")?.addEventListener("click", closeModal);
  backdrop.addEventListener("click", (ev) => {
    if (ev.target === backdrop && !isSubmitting) closeModal();
  });

  document.body.appendChild(backdrop);
  if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
    window.VCS_SHELL.syncScrollLock(true);
  } else {
    document.body.style.overflow = "hidden";
  }
  activeModalEl = backdrop;
  return backdrop;
}

function buildEmojiPinPadHtml(prefix) {
  const slots = [0, 1, 2].map((i) =>
    `<div class="as-pin-slot" data-${prefix}-slot="${i}" aria-label="PIN slot ${i + 1}"></div>`
  ).join("");
  const grid = EMOJI_PALETTE.map((em) =>
    `<button type="button" class="as-emoji-btn" data-${prefix}-emoji="${em}" aria-label="Select ${em}">${em}</button>`
  ).join("");
  return (
    '<div class="as-pin-head">' +
      '<span class="as-field-label" style="margin:0;">3-Emoji Secret PIN</span>' +
      '<div class="as-pin-controls">' +
        `<button type="button" class="as-pin-mini-btn" id="${prefix}-pin-back">Backspace</button>` +
        `<button type="button" class="as-pin-mini-btn" id="${prefix}-pin-clear">Clear</button>` +
      '</div>' +
    '</div>' +
    `<div class="as-pin-slots">${slots}</div>` +
    `<div class="as-emoji-grid">${grid}</div>`
  );
}

function wireEmojiPinPad(root, prefix, onChange) {
  const pin = [];
  function syncSlots(poppedIdx = -1, emitChange = true) {
    root.querySelectorAll(`[data-${prefix}-slot]`).forEach((slotEl, idx) => {
      const val = pin[idx] || "";
      slotEl.textContent = val;
      slotEl.classList.toggle("is-filled", Boolean(val));
      slotEl.classList.remove("as-slot-pop");
      if (idx === poppedIdx && val) {
        void slotEl.offsetWidth;
        slotEl.classList.add("as-slot-pop");
      }
    });
    if (emitChange && typeof onChange === "function") onChange(pin.slice());
  }

  root.querySelectorAll(`[data-${prefix}-emoji]`).forEach((btn) => {
    btn.addEventListener("click", () => {
      if (isSubmitting || pin.length >= 3) return;
      const em = btn.getAttribute(`data-${prefix}-emoji`);
      pin.push(em);
      syncSlots(pin.length - 1, true);
    });
  });

  root.querySelector(`#${prefix}-pin-back`)?.addEventListener("click", () => {
    if (isSubmitting || !pin.length) return;
    pin.pop();
    syncSlots(-1, true);
  });

  root.querySelector(`#${prefix}-pin-clear`)?.addEventListener("click", () => {
    if (isSubmitting || !pin.length) return;
    pin.length = 0;
    syncSlots(-1, true);
  });

  syncSlots(-1, false);
  return { getPin: () => pin.slice(), clear: () => { pin.length = 0; syncSlots(-1, true); } };
}

/* Sign-In / Create Profile Modal (Part 2.2) */
function openAuthModal(initialMode = "signup") {
  let mode = initialMode === "login" ? "login" : "signup";
  const dlg = mountModal(
    '<h2 class="as-modal-title" id="as-auth-title">Save &amp; Sync Your Progress</h2>' +
    '<p class="as-modal-sub">Your secret 3-emoji passcode saves your pet &amp; XP on any computer.</p>' +
    '<div class="as-privacy-note">' + ICONS.shield + '<span>Saved on this device ✓ &middot; No email or real name needed to sync across computers.</span></div>' +
    '<div class="as-tabs" role="tablist">' +
      '<button type="button" class="as-tab-btn" id="as-tab-signup" role="tab">New Profile</button>' +
      '<button type="button" class="as-tab-btn" id="as-tab-login" role="tab">Log In</button>' +
    '</div>' +
    '<label class="as-field-label" for="as-nick-input">Nickname (3–16 letters, numbers or _)</label>' +
    '<div class="as-nick-row">' +
      '<input type="text" class="as-input" id="as-nick-input" maxlength="16" autocomplete="off" spellcheck="false" placeholder="e.g. EmberFox">' +
      '<button type="button" class="as-btn as-btn--secondary" id="as-random-nick-btn" title="Generate a fun fantasy nickname">&#127922; Random Name</button>' +
    '</div>' +
    '<div class="as-field-hint" id="as-nick-hint">Nicknames are not case-sensitive (ShadowFox = shadowfox).</div>' +
    buildEmojiPinPadHtml("as") +
    '<div id="as-auth-alert" hidden></div>' +
    '<button type="button" class="as-btn as-btn--primary" id="as-submit-btn">Create Profile &amp; Save</button>',
    "as-auth-title"
  );

  const tabSignup = dlg.querySelector("#as-tab-signup");
  const tabLogin = dlg.querySelector("#as-tab-login");
  const nickInput = dlg.querySelector("#as-nick-input");
  const randomBtn = dlg.querySelector("#as-random-nick-btn");
  const alertEl = dlg.querySelector("#as-auth-alert");
  const submitBtn = dlg.querySelector("#as-submit-btn");

  let pinPad = null;
  pinPad = wireEmojiPinPad(dlg, "as", (currentPin) => updateSubmitState(currentPin));

  function showAlert(kind, msg) {
    if (!alertEl) return;
    if (!msg) { alertEl.hidden = true; alertEl.textContent = ""; return; }
    alertEl.hidden = false;
    alertEl.className = "as-alert as-alert--" + kind;
    alertEl.textContent = msg;
  }

  function checkLockoutBanner() {
    if (lockoutClockTimer) { clearInterval(lockoutClockTimer); lockoutClockTimer = null; }
    const l = getLockout();
    const rem = l.lockedUntil - Date.now();
    if (mode !== "login" || rem <= 0) {
      updateSubmitState();
      return false;
    }
    const tick = () => {
      const left = Math.ceil((getLockout().lockedUntil - Date.now()) / 1000);
      if (left <= 0) {
        clearInterval(lockoutClockTimer);
        lockoutClockTimer = null;
        showAlert("", "");
        updateSubmitState();
        return;
      }
      showAlert("error", `Too many wrong PIN attempts! Please wait ${left}s before trying again.`);
      if (submitBtn) submitBtn.disabled = true;
    };
    tick();
    lockoutClockTimer = setInterval(tick, 1000);
    return true;
  }

  function updateSubmitState(pinOverride) {
    const locked = mode === "login" && getLockout().lockedUntil > Date.now();
    const hasNick = String(nickInput?.value || "").trim().length >= 3;
    const pinLen = Array.isArray(pinOverride) ? pinOverride.length : (pinPad ? pinPad.getPin().length : 0);
    const hasPin = pinLen === 3;
    if (submitBtn) {
      submitBtn.disabled = isSubmitting || locked || !hasNick || !hasPin;
      if (!isSubmitting) {
        submitBtn.textContent = mode === "signup" ? "Create Profile & Save" : "Log In & Load Progress";
      }
    }
  }

  function setMode(nextMode) {
    mode = nextMode;
    tabSignup?.classList.toggle("is-active", mode === "signup");
    tabLogin?.classList.toggle("is-active", mode === "login");
    tabSignup?.setAttribute("aria-selected", String(mode === "signup"));
    tabLogin?.setAttribute("aria-selected", String(mode === "login"));
    if (randomBtn) randomBtn.hidden = mode !== "signup";
    showAlert("", "");
    if (!checkLockoutBanner()) updateSubmitState();
  }

  tabSignup?.addEventListener("click", () => setMode("signup"));
  tabLogin?.addEventListener("click", () => setMode("login"));
  nickInput?.addEventListener("input", () => { showAlert("", ""); updateSubmitState(); });
  nickInput?.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && submitBtn && !submitBtn.disabled) submitBtn.click();
  });
  randomBtn?.addEventListener("click", () => {
    if (nickInput) {
      nickInput.value = generateRandomNickname();
      showAlert("", "");
      updateSubmitState();
    }
  });

  submitBtn?.addEventListener("click", async () => {
    if (isSubmitting) return;
    if (mode === "login" && getLockout().lockedUntil > Date.now()) {
      checkLockoutBanner();
      return;
    }

    const v = validateNickname(nickInput?.value);
    if (!v.ok) {
      showAlert("error", v.error);
      return;
    }
    const pin = pinPad.getPin();
    if (pin.length !== 3) {
      showAlert("error", "Please pick 3 emojis for your secret PIN.");
      return;
    }

    isSubmitting = true;
    updateSubmitState();
    submitBtn.textContent = mode === "signup" ? "Creating Profile..." : "Checking PIN...";

    try {
      const pinHash = await hashEmojiPin(v.normId, pin);
      const existing = await fetchUserDoc(v.normId);

      if (mode === "signup") {
        if (existing.exists) {
          showAlert("error", "That nickname is already claimed! Try another or roll a random name.");
          isSubmitting = false;
          updateSubmitState();
          return;
        }
        /* Guest-to-Account Migration: upload ALL current Guest progress cleanly! */
        const guestProgress = buildProgressPayload();
        const avatarEmoji = pin[0] || "🦊";
        const res = await saveUserDoc(v.normId, {
          displayName: v.displayName,
          avatarEmoji,
          pinHash,
          progress: guestProgress
        }, false);

        setSession({
          normId: v.normId,
          displayName: v.displayName,
          avatarEmoji,
          pinHash,
          lastSavedAt: Date.now()
        });
        syncStatus = res.mode === "cloud" ? "saved" : (res.mode === "offline" ? "offline" : "local");
        hydrateLocalState(v.normId, v.displayName, guestProgress);
        renderNavAccountPill();
        closeModal();
        if (window.VCS_JUICE && typeof window.VCS_JUICE.celebrate === "function") {
          window.VCS_JUICE.celebrate(document.getElementById("as-nav-pill"), `Welcome, ${v.displayName}! Progress Saved!`);
        }
        return;
      }

      /* Log In Flow */
      if (!existing.exists || !existing.data) {
        showAlert("error", "No profile found with that nickname. Check spelling or switch to New Profile.");
        isSubmitting = false;
        updateSubmitState();
        return;
      }

      if (existing.data.pinHash !== pinHash) {
        const failInfo = recordPinFailure();
        pinPad.clear();
        isSubmitting = false;
        if (failInfo.locked) {
          checkLockoutBanner();
        } else {
          showAlert("error", `Wrong 3-Emoji PIN (${failInfo.fails}/5 tries). Please try again!`);
          updateSubmitState();
        }
        return;
      }

      /* Valid PIN! Clear failures & handle Guest-to-Cloud conflict cleanly */
      resetPinFailures();
      const cloudDoc = existing.data;
      const cloudProgress = cloudDoc.progress || {};
      const displayName = cloudDoc.displayName || v.displayName;
      const avatarEmoji = cloudDoc.avatarEmoji || pin[0] || "🦊";
      const guestProgress = buildProgressPayload();

      if (!getSession() && hasGuestProgress(guestProgress)) {
        isSubmitting = false;
        openConflictModal({
          normId: v.normId,
          displayName,
          avatarEmoji,
          pinHash,
          guestProgress,
          cloudProgress
        });
        return;
      }

      setSession({ normId: v.normId, displayName, avatarEmoji, pinHash, lastSavedAt: Date.now() });
      syncStatus = existing.source === "cloud" ? "saved" : "local";
      hydrateLocalState(v.normId, displayName, cloudProgress);
      renderNavAccountPill();
      closeModal();
      if (window.VCS_JUICE && typeof window.VCS_JUICE.celebrate === "function") {
        window.VCS_JUICE.celebrate(document.getElementById("as-nav-pill"), `Welcome back, ${displayName}!`);
      }
    } catch (e) {
      showAlert("error", "Could not reach sync service. Your progress is still safe locally!");
      isSubmitting = false;
      updateSubmitState();
    }
  });

  setMode(mode);
}

/* 2-Button Conflict Choice Dialog when Guest has earned XP/Coins (Part 3.2) */
function openConflictModal(ctx) {
  const g = ctx.guestProgress;
  const c = ctx.cloudProgress;
  const dlg = mountModal(
    '<h2 class="as-modal-title" id="as-conflict-title">Keep Your Guest Progress?</h2>' +
    `<p class="as-modal-sub">You earned progress as a Guest before logging into <strong>${esc(ctx.displayName)}</strong>. Choose how to continue:</p>` +
    '<div class="as-conflict-box">' +
      '<div class="as-conflict-col">' +
        '<strong>This Device (Guest)</strong>' +
        `<div>${g.xp || 0} XP · ${g.coins || 0} Coins</div>` +
        `<div>${(g.completedSkills || []).length} Skills Verified</div>` +
      '</div>' +
      '<div class="as-conflict-col">' +
        `<strong>Cloud (${esc(ctx.displayName)})</strong>` +
        `<div>${c.xp || 0} XP · ${c.coins || 0} Coins</div>` +
        `<div>${(c.completedSkills || []).length} Skills Verified</div>` +
      '</div>' +
    '</div>' +
    '<div style="display:flex;flex-direction:column;gap:0.5rem;">' +
      '<button type="button" class="as-btn as-btn--primary" id="as-merge-btn">Merge Guest Progress into Cloud Save</button>' +
      '<button type="button" class="as-btn as-btn--secondary" id="as-load-cloud-btn" style="width:100%;">Load Cloud Save Only</button>' +
    '</div>',
    "as-conflict-title"
  );

  dlg.querySelector("#as-merge-btn")?.addEventListener("click", async () => {
    if (isSubmitting) return;
    isSubmitting = true;
    const merged = smartMergeProgress(ctx.guestProgress, ctx.cloudProgress);
    const res = await saveUserDoc(ctx.normId, {
      displayName: ctx.displayName,
      avatarEmoji: ctx.avatarEmoji,
      pinHash: ctx.pinHash,
      progress: merged
    }, true);
    setSession({ normId: ctx.normId, displayName: ctx.displayName, avatarEmoji: ctx.avatarEmoji, pinHash: ctx.pinHash, lastSavedAt: Date.now() });
    syncStatus = res.mode === "cloud" ? "saved" : (res.mode === "offline" ? "offline" : "local");
    hydrateLocalState(ctx.normId, ctx.displayName, merged);
    renderNavAccountPill();
    closeModal();
  });

  dlg.querySelector("#as-load-cloud-btn")?.addEventListener("click", () => {
    if (isSubmitting) return;
    setSession({ normId: ctx.normId, displayName: ctx.displayName, avatarEmoji: ctx.avatarEmoji, pinHash: ctx.pinHash, lastSavedAt: Date.now() });
    syncStatus = isFirebaseConfigured() && fb.online ? "saved" : "local";
    hydrateLocalState(ctx.normId, ctx.displayName, ctx.cloudProgress);
    renderNavAccountPill();
    closeModal();
  });
}

/* --------------------------------------------------------------------------
   8. HIDDEN TEACHER ADMIN PANEL (#teacher-admin / Ctrl+Shift+T)
      Tab 1: PIN Reset Utility  |  Tab 2: Class Analytics & CSV Export (Prompt 33)
   -------------------------------------------------------------------------- */
function openTeacherResetModal() {
  const dlg = mountModal(
    '<h2 class="as-modal-title" id="as-teacher-title">Teacher Admin Console</h2>' +
    '<p class="as-modal-sub">Reset student 3-Emoji PINs or inspect Class Analytics, Active Time, Guessing Alerts, and CSV reports.</p>' +
    '<div id="as-teacher-gate">' +
      '<label class="as-field-label" for="as-teacher-pass">Teacher Passcode</label>' +
      '<input type="password" class="as-input" id="as-teacher-pass" autocomplete="off" placeholder="Enter teacher passcode" style="width:100%;margin-bottom:0.65rem;">' +
      '<div id="as-teacher-gate-alert" hidden></div>' +
      '<button type="button" class="as-btn as-btn--primary" id="as-teacher-unlock-btn">Unlock Teacher Panel</button>' +
    '</div>' +
    '<div id="as-teacher-workspace" hidden>' +
      '<div class="sa-ta-tabs" role="tablist">' +
        '<button type="button" class="sa-ta-tab is-active" id="as-ta-tab-analytics" role="tab" aria-selected="true">📊 Class Analytics</button>' +
        '<button type="button" class="sa-ta-tab" id="as-ta-tab-pin" role="tab" aria-selected="false">🔑 PIN Reset</button>' +
      '</div>' +

      /* TAB A: CLASS ANALYTICS & STUDENT DEEP-DIVE (PROMPT 33 PART 4) */
      '<div id="as-ta-panel-analytics">' +
        '<label class="as-field-label" for="as-ta-lookup-input">Individual Student Deep-Dive (Nickname or comma-separated class list)</label>' +
        '<div class="sa-ta-lookup-row">' +
          '<input type="text" class="as-input" id="as-ta-lookup-input" autocomplete="off" placeholder="e.g. EmberFox or EmberFox, SolarOwl" style="flex:1;min-width:190px;">' +
          '<button type="button" class="as-btn as-btn--primary" id="as-ta-lookup-btn" style="width:auto;padding:0.55rem 1rem;">Inspect Student</button>' +
          '<button type="button" class="as-btn as-btn--gold" id="as-ta-csv-btn" style="width:auto;padding:0.55rem 1rem;">📥 Export CSV</button>' +
        '</div>' +
        '<div id="as-ta-status" hidden></div>' +
        '<div id="as-ta-dive-host"></div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.45rem;">' +
          '<strong style="font-size:0.84rem;color:#e2e8f0;">Class Roster Summary (click any column header to sort)</strong>' +
          '<button type="button" class="as-btn as-btn--secondary" id="as-ta-cloud-list-btn" style="width:auto;min-height:36px;padding:0.3rem 0.7rem;font-size:0.74rem;" title="Requires teacher-authenticated list rule (see FIREBASE_SETUP.md)">Sync Full Cloud Roster</button>' +
        '</div>' +
        '<div class="sa-roster-wrap" id="as-ta-roster-host"></div>' +
      '</div>' +

      /* TAB B: STUDENT PIN RESET UTILITY */
      '<div id="as-ta-panel-pin" hidden>' +
        '<label class="as-field-label" for="as-teacher-student">Student Nickname</label>' +
        '<input type="text" class="as-input" id="as-teacher-student" maxlength="16" autocomplete="off" placeholder="e.g. EmberFox" style="width:100%;margin-bottom:0.75rem;">' +
        buildEmojiPinPadHtml("ast") +
        '<div id="as-teacher-alert" hidden></div>' +
        '<button type="button" class="as-btn as-btn--gold" id="as-teacher-reset-btn">Overwrite Student PIN (Keep Progress)</button>' +
      '</div>' +
    '</div>',
    "as-teacher-title"
  );

  const gateDiv = dlg.querySelector("#as-teacher-gate");
  const workspaceDiv = dlg.querySelector("#as-teacher-workspace");
  const passInput = dlg.querySelector("#as-teacher-pass");
  const gateAlert = dlg.querySelector("#as-teacher-gate-alert");
  const unlockBtn = dlg.querySelector("#as-teacher-unlock-btn");

  const tabAnalytics = dlg.querySelector("#as-ta-tab-analytics");
  const tabPin = dlg.querySelector("#as-ta-tab-pin");
  const panelAnalytics = dlg.querySelector("#as-ta-panel-analytics");
  const panelPin = dlg.querySelector("#as-ta-panel-pin");

  const lookupInput = dlg.querySelector("#as-ta-lookup-input");
  const lookupBtn = dlg.querySelector("#as-ta-lookup-btn");
  const csvBtn = dlg.querySelector("#as-ta-csv-btn");
  const cloudListBtn = dlg.querySelector("#as-ta-cloud-list-btn");
  const statusAlert = dlg.querySelector("#as-ta-status");
  const diveHost = dlg.querySelector("#as-ta-dive-host");
  const rosterHost = dlg.querySelector("#as-ta-roster-host");

  const studentInput = dlg.querySelector("#as-teacher-student");
  const formAlert = dlg.querySelector("#as-teacher-alert");
  const resetBtn = dlg.querySelector("#as-teacher-reset-btn");

  let rosterMap = new Map();
  let sortCol = "accuracyPct";
  let sortDir = -1;

  function extractRow(normId, docData) {
    if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.extractStudentRow === "function") {
      return window.VCS_STATS_AWARDS.extractStudentRow(normId, docData);
    }
    const p = (docData && docData.progress) || {};
    const st = p.stats || {};
    const tc = Number(st.totalCorrect) || 0;
    const tw = Number(st.totalWrong) || 0;
    const acc = (tc + tw) > 0 ? Math.round((tc / (tc + tw)) * 1000) / 10 : 0;
    return {
      normId,
      nickname: (docData && docData.displayName) || normId,
      lastActiveMs: Number(st.lastActive) || Date.now(),
      lastActiveStr: new Date(Number(st.lastActive) || Date.now()).toLocaleString(),
      activeSeconds: Number(st.activeSeconds) || 0,
      activeTimeStr: Math.floor((Number(st.activeSeconds) || 0) / 60) + "m",
      accuracyPct: acc,
      totalCorrect: tc,
      totalWrong: tw,
      ratioStr: tc + " / " + tw,
      firstTryPasses: Number(st.firstTryPasses) || 0,
      multiTryPasses: Number(st.multiTryPasses) || 0,
      skillsDone: Array.isArray(p.completedSkills) ? p.completedSkills.length : 0,
      geoPct: Math.round((Object.keys((p.geoZone && p.geoZone.conquered) || {}).length / 45) * 100),
      trophiesCount: Object.keys(p.awards || {}).length,
      guessingFlags: []
    };
  }

  function seedLocalRoster() {
    const vault = readJson(LOCAL_CLOUD_MIRROR_KEY, {});
    Object.keys(vault).forEach((nid) => {
      rosterMap.set(nid, extractRow(nid, vault[nid]));
    });
    /* Also include live current session / active browser student */
    if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.flushActiveSeconds === "function") {
      window.VCS_STATS_AWARDS.flushActiveSeconds(false);
    }
    const sess = getSession();
    const curId = sess ? sess.normId : "local_guest";
    const curName = sess ? sess.displayName : "Current Guest (This Device)";
    rosterMap.set(curId, extractRow(curId, {
      displayName: curName,
      progress: buildProgressPayload(),
      updatedAt: Date.now()
    }));
  }

  function renderDeepDive(row) {
    if (!diveHost || !row) return;
    const hasFlags = row.guessingFlags && row.guessingFlags.length > 0;
    diveHost.innerHTML =
      '<div class="sa-ta-dive-card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.4rem;">' +
          '<div>' +
            '<strong style="font-size:1.05rem;color:#ffffff;">' + esc(row.nickname) + '</strong>' +
            '<span style="display:block;font-size:0.74rem;color:#94a3b8;">Last Active: ' + esc(row.lastActiveStr) + '</span>' +
          '</div>' +
          '<span class="sa-award-tier-pill" style="font-size:0.72rem;">' +
            (hasFlags ? '⚠ ' + row.guessingFlags.length + ' Guessing Alert' + (row.guessingFlags.length === 1 ? '' : 's') : '✓ No Guessing Alerts') +
          '</span>' +
        '</div>' +
        '<div class="sa-ta-dive-grid">' +
          '<div class="sa-ta-metric"><span>Overall Accuracy</span><strong>' + row.accuracyPct + '%</strong></div>' +
          '<div class="sa-ta-metric"><span>Right / Wrong</span><strong>' + row.totalCorrect + ' <svg width="12" height="12" viewBox="0 0 20 20" fill="none" style="vertical-align:-0.12em;"><path d="M4.2 10.6L8.1 14.4L16 6.2" stroke="#34d399" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg> / ' + row.totalWrong + ' <svg width="12" height="12" viewBox="0 0 20 20" fill="none" style="vertical-align:-0.12em;"><path d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5" stroke="#f87171" stroke-width="2.8" stroke-linecap="round"/></svg></strong></div>' +
          '<div class="sa-ta-metric"><span>Active Study Time</span><strong>' + esc(row.activeTimeStr) + '</strong></div>' +
          '<div class="sa-ta-metric"><span>Skills Completed</span><strong>' + row.skillsDone + ' / 72</strong></div>' +
          '<div class="sa-ta-metric"><span>GEO Conquest</span><strong>' + row.geoPct + '%</strong></div>' +
          '<div class="sa-ta-metric"><span>Trophies Earned</span><strong>' + row.trophiesCount + '</strong></div>' +
        '</div>' +
        (hasFlags
          ? '<div class="sa-flag-box">⚠ Guessing Alert Flag (3+ wrong attempts before passing): ' +
              esc(row.guessingFlags.map((f) => `${f.label} [${f.zone}: ${f.wrongBeforePass} misses]`).join(" · ")) +
            '</div>'
          : '<div class="sa-flag-box sa-flag-box--ok">✓ Healthy pacing: First-Try Passes = ' + row.firstTryPasses + ', Multi-Try Passes = ' + row.multiTryPasses + ' (0 guessing flags).</div>') +
      '</div>';
  }

  function renderRosterTable() {
    if (!rosterHost) return;
    const rows = Array.from(rosterMap.values());
    rows.sort((a, b) => {
      const av = a[sortCol];
      const bv = b[sortCol];
      if (typeof av === "string") return av.localeCompare(String(bv || "")) * sortDir;
      return ((Number(av) || 0) - (Number(bv) || 0)) * sortDir;
    });

    const cols = [
      { key: "nickname", label: "Nickname" },
      { key: "lastActiveMs", label: "Last Active" },
      { key: "activeSeconds", label: "Active Time" },
      { key: "accuracyPct", label: "Accuracy %" },
      { key: "totalCorrect", label: "Right / Wrong" },
      { key: "skillsDone", label: "Skills Done" },
      { key: "trophiesCount", label: "Trophies" }
    ];

    rosterHost.innerHTML =
      '<table class="sa-roster-table">' +
        '<thead><tr>' +
          cols.map((c) => {
            const arrow = sortCol === c.key ? (sortDir > 0 ? " ▲" : " ▼") : "";
            return '<th data-sa-sort="' + c.key + '">' + esc(c.label) + arrow + '</th>';
          }).join("") +
        '</tr></thead>' +
        '<tbody>' +
          rows.map((r) => {
            const flagMark = r.guessingFlags && r.guessingFlags.length ? ' <span title="Guessing Alert" style="color:#f87171;">⚠</span>' : '';
            return '<tr data-sa-row="' + esc(r.normId) + '" style="cursor:pointer;">' +
              '<td><strong>' + esc(r.nickname) + '</strong>' + flagMark + '</td>' +
              '<td>' + esc(r.lastActiveStr) + '</td>' +
              '<td>' + esc(r.activeTimeStr) + '</td>' +
              '<td><strong>' + r.accuracyPct + '%</strong></td>' +
              '<td>' + r.totalCorrect + ' <svg width="11" height="11" viewBox="0 0 20 20" fill="none" style="vertical-align:-0.12em;"><path d="M4.2 10.6L8.1 14.4L16 6.2" stroke="#34d399" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg> / ' + r.totalWrong + ' <svg width="11" height="11" viewBox="0 0 20 20" fill="none" style="vertical-align:-0.12em;"><path d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5" stroke="#f87171" stroke-width="2.8" stroke-linecap="round"/></svg></td>' +
              '<td>' + r.skillsDone + '</td>' +
              '<td>' + r.trophiesCount + '</td>' +
            '</tr>';
          }).join("") +
        '</tbody>' +
      '</table>';

    rosterHost.querySelectorAll("[data-sa-sort]").forEach((th) => {
      th.addEventListener("click", () => {
        const k = th.getAttribute("data-sa-sort");
        if (sortCol === k) sortDir *= -1;
        else { sortCol = k; sortDir = k === "nickname" ? 1 : -1; }
        renderRosterTable();
      });
    });

    rosterHost.querySelectorAll("[data-sa-row]").forEach((tr) => {
      tr.addEventListener("click", () => {
        const r = rosterMap.get(tr.getAttribute("data-sa-row"));
        if (r) renderDeepDive(r);
      });
    });
  }

  function switchTeacherTab(which) {
    const isAn = which === "analytics";
    tabAnalytics?.classList.toggle("is-active", isAn);
    tabPin?.classList.toggle("is-active", !isAn);
    tabAnalytics?.setAttribute("aria-selected", String(isAn));
    tabPin?.setAttribute("aria-selected", String(!isAn));
    if (panelAnalytics) panelAnalytics.hidden = !isAn;
    if (panelPin) panelPin.hidden = isAn;
    dlg.classList.toggle("sa-ta-modal-wide", isAn);
  }

  tabAnalytics?.addEventListener("click", () => switchTeacherTab("analytics"));
  tabPin?.addEventListener("click", () => switchTeacherTab("pin"));

  lookupBtn?.addEventListener("click", async () => {
    const raw = String(lookupInput?.value || "").trim();
    if (!raw) return;
    const names = raw.split(/[\s,;]+/).map(normalizeNickname).filter((n) => n.length >= 3);
    if (!names.length) return;

    lookupBtn.disabled = true;
    lookupBtn.textContent = "Loading...";
    let foundAny = null;
    const missing = [];

    for (const norm of names) {
      const existing = await fetchUserDoc(norm);
      if (existing.exists && existing.data) {
        const row = extractRow(norm, existing.data);
        rosterMap.set(norm, row);
        foundAny = row;
      } else if (rosterMap.has(norm)) {
        foundAny = rosterMap.get(norm);
      } else {
        missing.push(norm);
      }
    }

    if (foundAny) renderDeepDive(foundAny);
    renderRosterTable();
    if (statusAlert) {
      statusAlert.hidden = false;
      if (missing.length && !foundAny) {
        statusAlert.className = "as-alert as-alert--error";
        statusAlert.textContent = `No saved student found for: ${missing.join(", ")}`;
      } else if (missing.length) {
        statusAlert.className = "as-alert as-alert--success";
        statusAlert.textContent = `Loaded student data! Not found: ${missing.join(", ")}`;
      } else {
        statusAlert.className = "as-alert as-alert--success";
        statusAlert.textContent = `Loaded ${names.length} student record${names.length === 1 ? "" : "s"} into Class Roster!`;
      }
    }
    lookupBtn.disabled = false;
    lookupBtn.textContent = "Inspect Student";
  });

  lookupInput?.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && lookupBtn) lookupBtn.click();
  });

  csvBtn?.addEventListener("click", () => {
    const rows = Array.from(rosterMap.values());
    if (!rows.length) return;
    let filename = "vcs_stats.csv";
    if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.downloadRosterCsv === "function") {
      filename = window.VCS_STATS_AWARDS.downloadRosterCsv(rows);
    }
    if (statusAlert) {
      statusAlert.hidden = false;
      statusAlert.className = "as-alert as-alert--success";
      statusAlert.textContent = `Exported ${rows.length} student row${rows.length === 1 ? "" : "s"} to ${filename}!`;
    }
  });

  cloudListBtn?.addEventListener("click", async () => {
    cloudListBtn.disabled = true;
    cloudListBtn.textContent = "Syncing...";
    try {
      await initFirebaseIfConfigured();
      if (fb.ready && fb.db && fb.mod && typeof fb.mod.collection === "function" && typeof fb.mod.getDocs === "function") {
        const snap = await fb.mod.getDocs(fb.mod.collection(fb.db, "users"));
        let added = 0;
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          writeLocalMirror(docSnap.id, data);
          rosterMap.set(docSnap.id, extractRow(docSnap.id, data));
          added += 1;
        });
        renderRosterTable();
        if (statusAlert) {
          statusAlert.hidden = false;
          statusAlert.className = "as-alert as-alert--success";
          statusAlert.textContent = `Synced ${added} students from Firestore Cloud Roster!`;
        }
      } else if (statusAlert) {
        statusAlert.hidden = false;
        statusAlert.className = "as-alert as-alert--error";
        statusAlert.textContent = "Cloud roster unavailable offline — showing local device profiles.";
      }
    } catch (e) {
      if (statusAlert) {
        statusAlert.hidden = false;
        statusAlert.className = "as-alert as-alert--error";
        statusAlert.textContent = "Collection list is locked (allow list: if false for student privacy). Look up students by nickname above, or see FIREBASE_SETUP.md Step 5 for teacher-only list rules.";
      }
    }
    cloudListBtn.disabled = false;
    cloudListBtn.textContent = "Sync Full Cloud Roster";
  });

  let pinPad = null;
  pinPad = wireEmojiPinPad(dlg, "ast", (currentPin) => {
    if (resetBtn) {
      resetBtn.disabled = isSubmitting || currentPin.length !== 3 || normalizeNickname(studentInput?.value).length < 3;
    }
  });

  studentInput?.addEventListener("input", () => {
    if (resetBtn) {
      resetBtn.disabled = isSubmitting || !pinPad || pinPad.getPin().length !== 3 || normalizeNickname(studentInput.value).length < 3;
    }
  });

  passInput?.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && unlockBtn) unlockBtn.click();
  });

  unlockBtn?.addEventListener("click", async () => {
    const entered = String(passInput?.value || "");
    const hashed = await sha256Hex(entered);
    if (hashed !== TEACHER_PASS_HASH) {
      if (gateAlert) {
        gateAlert.hidden = false;
        gateAlert.className = "as-alert as-alert--error";
        gateAlert.textContent = "Incorrect teacher passcode.";
      }
      return;
    }
    if (gateDiv) gateDiv.hidden = true;
    if (workspaceDiv) workspaceDiv.hidden = false;
    if (resetBtn) resetBtn.disabled = true;
    switchTeacherTab("analytics");
    seedLocalRoster();
    const firstRow = Array.from(rosterMap.values())[0];
    if (firstRow) renderDeepDive(firstRow);
    renderRosterTable();
  });

  resetBtn?.addEventListener("click", async () => {
    if (isSubmitting) return;
    const norm = normalizeNickname(studentInput?.value);
    const pin = pinPad.getPin();
    if (norm.length < 3 || pin.length !== 3) return;

    isSubmitting = true;
    resetBtn.disabled = true;
    resetBtn.textContent = "Updating PIN...";

    try {
      const existing = await fetchUserDoc(norm);
      if (!existing.exists || !existing.data) {
        if (formAlert) {
          formAlert.hidden = false;
          formAlert.className = "as-alert as-alert--error";
          formAlert.textContent = `Student "${norm}" was not found.`;
        }
        isSubmitting = false;
        resetBtn.disabled = false;
        resetBtn.textContent = "Overwrite Student PIN (Keep Progress)";
        return;
      }

      const newHash = await hashEmojiPin(norm, pin);
      /* Overwrite ONLY pinHash & avatarEmoji while keeping existing progress 100% intact! */
      const updatedDoc = {
        ...existing.data,
        pinHash: newHash,
        avatarEmoji: pin[0] || existing.data.avatarEmoji || "🦊"
      };
      await saveUserDoc(norm, updatedDoc, true);

      if (formAlert) {
        formAlert.hidden = false;
        formAlert.className = "as-alert as-alert--success";
        formAlert.textContent = `PIN reset for ${existing.data.displayName || norm}! All XP, Coins & Pets were preserved.`;
      }
      pinPad.clear();
      isSubmitting = false;
      resetBtn.textContent = "Overwrite Student PIN (Keep Progress)";
    } catch (e) {
      if (formAlert) {
        formAlert.hidden = false;
        formAlert.className = "as-alert as-alert--error";
        formAlert.textContent = "Failed to reset PIN. Check network or Firebase config.";
      }
      isSubmitting = false;
      resetBtn.disabled = false;
      resetBtn.textContent = "Overwrite Student PIN (Keep Progress)";
    }
  });
}

/* --------------------------------------------------------------------------
   9. BOOT & GLOBAL EVENT HOOKS
   -------------------------------------------------------------------------- */
function checkTeacherHash() {
  if ((window.location.hash || "").toLowerCase() === "#teacher-admin") {
    openTeacherResetModal();
  }
}

function init() {
  renderNavAccountPill();
  if (window.__VCS_AUTH_PENDING_CLICK) {
    window.__VCS_AUTH_PENDING_CLICK = false;
    handleNavPillClick();
  }

  /* Silently initialize Firebase in background if configured; refresh active session from cloud */
  const session = getSession();
  if (session) {
    syncStatus = isFirebaseConfigured() ? "syncing" : "local";
    renderNavAccountPill();
    fetchUserDoc(session.normId).then((res) => {
      if (res.exists && res.data && res.data.pinHash === session.pinHash) {
        syncStatus = res.source === "cloud" ? "saved" : "local";
      } else {
        syncStatus = isFirebaseConfigured() ? "offline" : "local";
      }
      renderNavAccountPill();
    }).catch(() => {
      syncStatus = "offline";
      renderNavAccountPill();
    });
  } else {
    initFirebaseIfConfigured().catch(() => {});
  }

  /* Hook state changes non-destructively -> 2-second debounced cloud sync */
  document.addEventListener("vcs:statechange", (ev) => {
    const src = ev && ev.detail && ev.detail.source;
    if (src === "cloud" || src === "logout") return;
    renderNavAccountPill();
    scheduleCloudSync(false);
  });

  window.addEventListener("vcs:state-changed", (ev) => {
    const src = ev && ev.detail && ev.detail.source;
    if (src === "cloud" || src === "logout") return;
    renderNavAccountPill();
    scheduleCloudSync(false);
  });

  ["vcs:quickcheck-pass", "vcs:exp-pass", "vcs:pet-fed", "vcs:farm-harvest"].forEach((evt) => {
    window.addEventListener(evt, () => {
      if (evt === "vcs:quickcheck-pass" && !getSession() && !isNudgeDismissed()) {
        if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.enqueueNudge === "function") {
          window.VCS_NOTIFY.enqueueNudge({
            id: "as-first-check-nudge",
            show: showFirstCheckNudge
          });
        } else {
          setTimeout(showFirstCheckNudge, 950);
        }
      }
      scheduleCloudSync(false);
    });
  });

  /* Close account dropdown on outside click */
  document.addEventListener("click", (ev) => {
    if (!accountPopEl) return;
    const wrap = document.getElementById("as-nav-wrap");
    if (wrap && !wrap.contains(ev.target)) closeAccountPopover();
  });

  /* Keyboard shortcuts: Escape closes modal, Ctrl+Shift+T opens Teacher PIN-Reset */
  window.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      if (activeModalEl && !isSubmitting) closeModal();
      closeAccountPopover();
    }
    if (ev.ctrlKey && ev.shiftKey && (ev.key === "T" || ev.key === "t")) {
      ev.preventDefault();
      openTeacherResetModal();
    }
  });

  window.addEventListener("hashchange", checkTeacherHash);
  window.addEventListener("online", () => { if (getSession()) scheduleCloudSync(true); });
  window.addEventListener("offline", () => { syncStatus = "offline"; renderNavAccountPill(); });

  checkTeacherHash();
}

const API = {
  FIREBASE_CONFIG,
  EMOJI_PALETTE,
  isFirebaseConfigured,
  getSession,
  normalizeNickname,
  validateNickname,
  generateRandomNickname,
  hashEmojiPin,
  buildProgressPayload,
  smartMergeProgress,
  openAuthModal,
  openTeacherResetModal,
  logOutToCleanGuest,
  syncNow: () => scheduleCloudSync(true),
  closeModal
};

window.VCS_AUTH_SYNC = API;

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  setTimeout(init, 30);
}

export default API;
