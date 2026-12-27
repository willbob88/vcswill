/* ==========================================================================
   VERMONT CREATURE SCHOOL — FIREBASE SPARK SYNC & ANTI-CHEAT ENGINE
   Project: vcswill-cloud-save (100% Free Spark Plan, Zero Cloud Functions)
   - Firebase Anonymous Auth + salted Nickname/3-Emoji PIN hash binding
   - Firebase Teacher Auth (Email/Password or Google) for Teacher UID rules
   - Single-Document Aggregation:
       * students/{studentId}
       * classRaids/{campaignId}
       * questionWall/{roomId}
       * submissions/{submissionId}
       * liveConfig/global
   - Offline-first: gracefully runs in localStorage mode if offline/blocked
   - Anomaly Flagging + Export/Import "Save Crystal" backup codes
   ========================================================================== */
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyALyWrdNJsNA9ocCwEuZbncgb4Eb-BDQAQ",
  authDomain: "vcswill-cloud-save.firebaseapp.com",
  projectId: "vcswill-cloud-save",
  storageBucket: "vcswill-cloud-save.firebasestorage.app",
  messagingSenderId: "338890124099",
  appId: "1:338890124099:web:edb155ea7c62ecefacddf6"
};

const PIN_SALT = "vcs_creature_school_v2_salt";
const DEVICE_UNLOCK_KEY = "vcs_v2_device_unlocked";
const LOCAL_VAULT_KEY = "vcs_v2_local_students";
const LOCAL_RAID_KEY = "vcs_v2_local_raid";
const LOCAL_QWALL_KEY = "vcs_v2_local_qwall";
const LOCAL_SUBS_KEY = "vcs_v2_local_submissions";
const LOCAL_CONFIG_KEY = "vcs_v2_local_liveconfig";

export const EMOJI_PALETTE = [
  "🐢", "🦊", "🐉", "🦉",
  "⚡", "🔥", "🌙", "⭐",
  "🛡️", "🗡️", "💎", "🔮",
  "🌲", "🌊", "🧭", "👑"
];

const BLOCKED_WORDS = [
  "fuck", "shit", "bitch", "asshole", "bastard", "dick", "cock", "pussy",
  "cunt", "slut", "whore", "nigg", "fagg", "retard", "porn", "nazi", "hitler", "kys"
];

let fb = { ready: false, attempted: false, online: false, app: null, db: null, auth: null, fsMod: null, authMod: null };
let saveTimer = null;
let lastSyncSnapshot = { xp: 0, coins: 0, ts: Date.now() };
let liveConfigCache = {
  focusLock: false,
  devicePasscodeHash: "",
  rosterModeEnabled: false,
  allowedNicknames: [],
  activeTeacherSealHash: "",
  doubleExpActive: false,
  bossOfTheWeekId: "char-danis",
  campaignId: "campaign-spring-2026"
};

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function writeLocal(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
}

export async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(String(text || ""));
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  /* Minimal deterministic fallback if crypto.subtle unavailable */
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619);
  }
  return ("00000000" + (h >>> 0).toString(16)).slice(-8).repeat(8);
}

export async function hashPin(normNickname, pinArray) {
  const str = Array.isArray(pinArray) ? pinArray.join("") : String(pinArray || "");
  return sha256Hex(`${normNickname}:${str}:${PIN_SALT}`);
}

export function validateNickname(raw) {
  const clean = String(raw || "").trim();
  if (clean.length < 3 || clean.length > 16) {
    return { ok: false, error: "Nickname must be 3–16 characters." };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(clean)) {
    return { ok: false, error: "Use only letters, numbers, and underscores." };
  }
  const lower = clean.toLowerCase();
  for (const bad of BLOCKED_WORDS) {
    if (lower.includes(bad)) {
      return { ok: false, error: "Please choose a classroom-friendly nickname." };
    }
  }
  return { ok: true, displayName: clean, normId: lower };
}

export async function initFirebase() {
  if (fb.attempted) return fb.ready;
  fb.attempted = true;
  try {
    const [appMod, fsMod, authMod] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js")
    ]);
    fb.app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
    fb.db = fsMod.initializeFirestore(fb.app, {
      localCache: fsMod.persistentLocalCache({ tabManager: fsMod.persistentMultipleTabManager() })
    });
    fb.auth = authMod.getAuth(fb.app);
    fb.fsMod = fsMod;
    fb.authMod = authMod;
    if (!fb.auth.currentUser) {
      await authMod.signInAnonymously(fb.auth).catch(() => {});
    }
    fb.ready = true;
    fb.online = true;
    return true;
  } catch {
    fb.ready = false;
    fb.online = false;
    return false;
  }
}

export function getFirebaseStatus() {
  return {
    online: fb.online,
    uid: fb.auth?.currentUser?.uid || "local-device",
    isTeacher: Boolean(fb.auth?.currentUser && !fb.auth.currentUser.isAnonymous),
    teacherEmail: fb.auth?.currentUser?.email || ""
  };
}

/* --------------------------------------------------------------------------
   1. LIVE CONFIG (Focus Lock, Device Passcode, Roster Mode, Teacher Seal)
   -------------------------------------------------------------------------- */
export async function subscribeLiveConfig(onChange) {
  const localCfg = readLocal(LOCAL_CONFIG_KEY, liveConfigCache);
  liveConfigCache = { ...liveConfigCache, ...localCfg };
  if (typeof onChange === "function") onChange(liveConfigCache);

  const ok = await initFirebase();
  if (!ok) return () => {};
  try {
    const ref = fb.fsMod.doc(fb.db, "liveConfig", "global");
    return fb.fsMod.onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        liveConfigCache = { ...liveConfigCache, ...snap.data() };
        writeLocal(LOCAL_CONFIG_KEY, liveConfigCache);
        if (typeof onChange === "function") onChange(liveConfigCache);
      }
    }, () => {});
  } catch {
    return () => {};
  }
}

export function getLiveConfig() {
  return { ...liveConfigCache };
}

export async function updateLiveConfig(patch) {
  liveConfigCache = { ...liveConfigCache, ...patch, updatedAt: new Date().toISOString() };
  writeLocal(LOCAL_CONFIG_KEY, liveConfigCache);
  const ok = await initFirebase();
  if (!ok) return { ok: true, mode: "local" };
  try {
    const ref = fb.fsMod.doc(fb.db, "liveConfig", "global");
    await fb.fsMod.setDoc(ref, liveConfigCache, { merge: true });
    return { ok: true, mode: "cloud" };
  } catch (err) {
    return { ok: false, error: err.message, mode: "local" };
  }
}

/* Device Passcode Gate (First-Time per browser, validated against Firestore liveConfig) */
export function isDeviceUnlocked() {
  if (!liveConfigCache.devicePasscodeHash) return true;
  return localStorage.getItem(DEVICE_UNLOCK_KEY) === liveConfigCache.devicePasscodeHash;
}

export async function verifyDevicePasscode(rawCode) {
  const clean = String(rawCode || "").trim();
  if (!liveConfigCache.devicePasscodeHash) {
    localStorage.setItem(DEVICE_UNLOCK_KEY, "open");
    return { ok: true };
  }
  const hashed = await sha256Hex("vcs_device:" + clean.toLowerCase());
  if (hashed === liveConfigCache.devicePasscodeHash) {
    localStorage.setItem(DEVICE_UNLOCK_KEY, hashed);
    return { ok: true };
  }
  return { ok: false, error: "Incorrect VCS School Passcode. Ask your teacher for today's code." };
}

/* --------------------------------------------------------------------------
   2. STUDENT LOGIN, CLOUD SYNC & ANTI-CHEAT ANOMALY DETECTOR
   -------------------------------------------------------------------------- */
const LAST_EXPLORER_KEY = "vcs_v2_last_explorer";
const LOCKOUT_KEY = "vcs_v2_pin_lockout";
const NICK_PREFIXES = ["Maple", "Summit", "Astral", "Ember", "Solar", "Frost", "Jade", "Nova", "River", "Moss", "Storm", "Dawn"];
const NICK_SUFFIXES = ["Fox", "Turtle", "Sphinx", "Owl", "Lynx", "Hawk", "Sage", "Scout", "Spark", "Wisp", "Peak", "Knight"];

export function generateRandomNickname() {
  const p = NICK_PREFIXES[Math.floor(Math.random() * NICK_PREFIXES.length)];
  const s = NICK_SUFFIXES[Math.floor(Math.random() * NICK_SUFFIXES.length)];
  const n = Math.floor(10 + Math.random() * 89);
  return `${p}${s}${n}`.slice(0, 16);
}

export function getLastExplorer() {
  return readLocal(LAST_EXPLORER_KEY, null);
}

export function createGuestProfile(grade) {
  const nick = "Guest" + Math.floor(1000 + Math.random() * 8999);
  const p = createDefaultProfile(nick.toLowerCase(), nick, "guest".repeat(12).slice(0, 64), "guest-local", grade);
  p.isGuest = true;
  return p;
}

function checkPinLockout() {
  const lk = readLocal(LOCKOUT_KEY, { fails: 0, until: 0 });
  if (lk.until && Date.now() < lk.until) {
    return { locked: true, secs: Math.ceil((lk.until - Date.now()) / 1000) };
  }
  return { locked: false, fails: lk.fails || 0 };
}

function recordPinFailure() {
  const lk = readLocal(LOCKOUT_KEY, { fails: 0, until: 0 });
  const fails = (lk.fails || 0) + 1;
  const until = fails >= 5 ? Date.now() + 30000 : 0;
  writeLocal(LOCKOUT_KEY, { fails: fails >= 5 ? 0 : fails, until });
  return fails >= 5 ? 30 : 0;
}

function clearPinFailures() {
  writeLocal(LOCKOUT_KEY, { fails: 0, until: 0 });
}

export async function loginOrCreateStudent({ nickname, pinArray, grade, mode = "auto" }) {
  const lock = checkPinLockout();
  if (lock.locked) {
    return { ok: false, error: `Too many wrong PINs. Wait ${lock.secs}s before trying again.` };
  }

  const check = validateNickname(nickname);
  if (!check.ok) return check;

  if (liveConfigCache.rosterModeEnabled && Array.isArray(liveConfigCache.allowedNicknames) && liveConfigCache.allowedNicknames.length > 0) {
    const allowed = liveConfigCache.allowedNicknames.map((n) => String(n).trim().toLowerCase());
    if (!allowed.includes(check.normId)) {
      return { ok: false, error: "Roster Mode is active. Ask your teacher to add your nickname to the class list." };
    }
  }

  const pinHash = await hashPin(check.normId, pinArray);
  const ok = await initFirebase();
  const uid = fb.auth?.currentUser?.uid || "local-" + check.normId;

  /* Try Firestore first */
  if (ok) {
    try {
      const ref = fb.fsMod.doc(fb.db, "students", check.normId);
      const snap = await fb.fsMod.getDoc(ref);
      if (snap.exists()) {
        if (mode === "new") {
          return { ok: false, error: `"${check.displayName}" is already taken! Switch to Returning Explorer if it's yours, or tap 🎲 Random.` };
        }
        const data = snap.data();
        if (data.pinHash !== pinHash) {
          const secs = recordPinFailure();
          return { ok: false, error: secs ? `Too many wrong PINs. Wait ${secs}s.` : "That 3-Emoji PIN does not match. Tap 👁️ Peek to check your emojis." };
        }
        clearPinFailures();
        writeLocal(LAST_EXPLORER_KEY, { studentId: check.normId, displayName: data.displayName || check.displayName });
        lastSyncSnapshot = { xp: data.xp || 0, coins: data.coins || 0, ts: Date.now() };
        return { ok: true, isNew: false, mode: "cloud", profile: { ...data, ownerUid: uid } };
      }
      if (mode === "returning") {
        return { ok: false, error: `We couldn't find "${check.displayName}". Check spelling or switch to New Explorer to create it!` };
      }
      const profile = createDefaultProfile(check.normId, check.displayName, pinHash, uid, grade);
      await fb.fsMod.setDoc(ref, profile);
      clearPinFailures();
      writeLocal(LAST_EXPLORER_KEY, { studentId: check.normId, displayName: check.displayName });
      lastSyncSnapshot = { xp: profile.xp, coins: profile.coins, ts: Date.now() };
      return { ok: true, isNew: true, mode: "cloud", profile };
    } catch {
      /* Fallback to local vault below */
    }
  }

  const vault = readLocal(LOCAL_VAULT_KEY, {});
  if (vault[check.normId]) {
    if (mode === "new") {
      return { ok: false, error: `"${check.displayName}" is already taken! Switch to Returning Explorer if it's yours, or tap 🎲 Random.` };
    }
    if (vault[check.normId].pinHash !== pinHash) {
      const secs = recordPinFailure();
      return { ok: false, error: secs ? `Too many wrong PINs. Wait ${secs}s.` : "That 3-Emoji PIN does not match. Tap 👁️ Peek to check your emojis." };
    }
    clearPinFailures();
    writeLocal(LAST_EXPLORER_KEY, { studentId: check.normId, displayName: vault[check.normId].displayName || check.displayName });
    lastSyncSnapshot = { xp: vault[check.normId].xp || 0, coins: vault[check.normId].coins || 0, ts: Date.now() };
    return { ok: true, isNew: false, mode: "local", profile: vault[check.normId] };
  }
  if (mode === "returning") {
    return { ok: false, error: `We couldn't find "${check.displayName}". Check spelling or switch to New Explorer to create it!` };
  }
  const profile = createDefaultProfile(check.normId, check.displayName, pinHash, uid, grade);
  vault[check.normId] = profile;
  writeLocal(LOCAL_VAULT_KEY, vault);
  clearPinFailures();
  writeLocal(LAST_EXPLORER_KEY, { studentId: check.normId, displayName: check.displayName });
  lastSyncSnapshot = { xp: profile.xp, coins: profile.coins, ts: Date.now() };
  return { ok: true, isNew: true, mode: "local", profile };
}

function sanitizeProfile(raw) {
  if (!raw || typeof raw !== "object") return raw;
  const g = String(raw.grade || "6");
  const base = createDefaultProfile(raw.studentId || "explorer", raw.displayName || "Explorer", raw.pinHash || "", raw.ownerUid || "local", g);
  const merged = {
    ...base,
    ...raw,
    xp: Math.max(0, Math.round(Number(raw.xp) || 0)),
    pendingXp: Math.max(0, Math.round(Number(raw.pendingXp) || 0)),
    coins: Math.max(0, Math.round(Number(raw.coins) || 0)),
    streak: Math.max(1, Math.round(Number(raw.streak) || 1)),
    accuracyHistory: { ...base.accuracyHistory, ...(raw.accuracyHistory || {}) },
    playstyleStats: { ...base.playstyleStats, ...(raw.playstyleStats || {}) },
    flameAura: { ...base.flameAura, ...(raw.flameAura || {}) },
    halos: Array.isArray(raw.halos) ? raw.halos : [],
    creatures: {
      "sovereign-sphinx": {
        ...base.creatures["sovereign-sphinx"],
        ...(raw.creatures?.["sovereign-sphinx"] || {}),
        equipped: (raw.creatures?.["sovereign-sphinx"]?.equipped && !Array.isArray(raw.creatures["sovereign-sphinx"].equipped))
          ? raw.creatures["sovereign-sphinx"].equipped
          : { headgear: null, armor: null, aura: null, charm: null }
      },
      "focus-fox": {
        ...base.creatures["focus-fox"],
        ...(raw.creatures?.["focus-fox"] || {}),
        equipped: (raw.creatures?.["focus-fox"]?.equipped && !Array.isArray(raw.creatures["focus-fox"].equipped))
          ? raw.creatures["focus-fox"].equipped
          : { headgear: null, armor: null, aura: null, charm: null }
      }
    },
    masteredNodes: raw.masteredNodes && typeof raw.masteredNodes === "object" ? raw.masteredNodes : {},
    nodeAttempts: raw.nodeAttempts && typeof raw.nodeAttempts === "object" ? raw.nodeAttempts : {},
    missedQueue: Array.isArray(raw.missedQueue) ? raw.missedQueue : [],
    teacherSealedNodes: Array.isArray(raw.teacherSealedNodes) ? raw.teacherSealedNodes : [],
    perks: { ...base.perks, ...(raw.perks || {}) },
    ownedCosmetics: Array.isArray(raw.ownedCosmetics) ? raw.ownedCosmetics : [],
    easterEggs: Array.isArray(raw.easterEggs) ? raw.easterEggs : [],
    anomalies: Array.isArray(raw.anomalies) ? raw.anomalies : []
  };

  /* Real Daily Streak progression + automatic Streak Freeze consumption */
  const today = new Date().toISOString().slice(0, 10);
  const last = merged.lastActiveDate || today;
  if (last !== today) {
    const diffDays = Math.round((new Date(today) - new Date(last)) / 86400000);
    if (diffDays === 1) {
      merged.streak = (merged.streak || 1) + 1;
    } else if (diffDays > 1) {
      if ((merged.perks.streakFreeze || 0) > 0) {
        merged.perks.streakFreeze -= 1;
        merged._streakFreezeUsed = true;
      } else {
        merged.streak = 1;
      }
    }
    merged.lastActiveDate = today;
  }
  return merged;
}

/* Restore active student session cleanly on page refresh */
export async function restoreStudentSession(studentId, pinHash) {
  if (!studentId || !pinHash) return null;
  const vault = readLocal(LOCAL_VAULT_KEY, {});
  const localMatch = vault[studentId] && vault[studentId].pinHash === pinHash ? vault[studentId] : null;
  const ok = await initFirebase();
  if (ok) {
    try {
      const ref = fb.fsMod.doc(fb.db, "students", studentId);
      const snap = await fb.fsMod.getDoc(ref);
      if (snap.exists() && snap.data().pinHash === pinHash) {
        const data = sanitizeProfile(snap.data());
        lastSyncSnapshot = { xp: data.xp || 0, coins: data.coins || 0, ts: Date.now() };
        vault[studentId] = data;
        writeLocal(LOCAL_VAULT_KEY, vault);
        return data;
      }
    } catch { /* fallback to localMatch */ }
  }
  if (localMatch) {
    const clean = sanitizeProfile(localMatch);
    lastSyncSnapshot = { xp: clean.xp || 0, coins: clean.coins || 0, ts: Date.now() };
    return clean;
  }
  return null;
}

function createDefaultProfile(normId, displayName, pinHash, ownerUid, grade) {
  const g = String(grade || "6");
  const defaultTheme = (g === "9" || g === "12") ? "obsidian-vanguard" : "vibrant-arcane";
  return {
    studentId: normId,
    displayName,
    pinHash,
    ownerUid,
    grade: g,
    theme: defaultTheme,
    xp: 0,
    pendingXp: 0,
    coins: 50,
    streak: 1,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    activeMinutes: 0,
    accuracyHistory: { right: 0, wrong: 0 },
    playstyleStats: { accuracyWins: 0, speedGeoWins: 0, reflectionWins: 0 },
    flameAura: { level: 1, gritPoints: 0, redemptions: 0 },
    halos: [],
    creatures: {
      "sovereign-sphinx": { xp: 0, stage: 1, branch: null, equipped: [] },
      "focus-fox": { xp: 0, stage: 1, branch: null, equipped: [] }
    },
    masteredNodes: {},
    nodeAttempts: {},
    missedQueue: [],
    teacherSealedNodes: [],
    curriculumArchitect: false,
    clarityAuraUntil: 0,
    perks: { streakFreeze: 1, hint5050: 2 },
    ownedCosmetics: [],
    easterEggs: [],
    lastActivity: null,
    weeklyGhostXp: 0,
    anomalies: [],
    updatedAt: new Date().toISOString()
  };
}

export function saveStudentDebounced(profile) {
  if (!profile || !profile.studentId) return;
  /* Local mirror immediately */
  const vault = readLocal(LOCAL_VAULT_KEY, {});
  /* Anomaly detector: flag impossible jumps (> 600 XP in < 30s) silently for Teacher Admin */
  const now = Date.now();
  const elapsedSec = Math.max(1, (now - lastSyncSnapshot.ts) / 1000);
  const xpJump = (profile.xp || 0) - (lastSyncSnapshot.xp || 0);
  if (xpJump > 600 && elapsedSec < 30) {
    profile.anomalies = Array.isArray(profile.anomalies) ? profile.anomalies : [];
    profile.anomalies.push({
      ts: new Date().toISOString(),
      type: "xp_spike",
      detail: `+${xpJump} XP in ${Math.round(elapsedSec)}s`
    });
    if (profile.anomalies.length > 20) profile.anomalies.shift();
  }
  profile.updatedAt = new Date().toISOString();
  vault[profile.studentId] = profile;
  writeLocal(LOCAL_VAULT_KEY, vault);

  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    lastSyncSnapshot = { xp: profile.xp || 0, coins: profile.coins || 0, ts: Date.now() };
    const ok = await initFirebase();
    if (!ok) return;
    try {
      const ref = fb.fsMod.doc(fb.db, "students", profile.studentId);
      await fb.fsMod.setDoc(ref, profile, { merge: true });
    } catch { /* offline / rules rejected */ }
  }, 3000);
}

/* Emergency Fail-Safe: Export / Import "Save Crystal" */
export function exportSaveCrystal(profile) {
  const payload = JSON.stringify(profile);
  const b64 = btoa(unescape(encodeURIComponent(payload)));
  return "VCS-CRYSTAL-V2:" + b64;
}

export function importSaveCrystal(crystalStr) {
  try {
    const clean = String(crystalStr || "").trim();
    if (!clean.startsWith("VCS-CRYSTAL-V2:")) throw new Error("Invalid Save Crystal prefix.");
    const json = decodeURIComponent(escape(atob(clean.slice("VCS-CRYSTAL-V2:".length))));
    const parsed = sanitizeProfile(JSON.parse(json));
    if (!parsed.studentId || !parsed.pinHash) throw new Error("Corrupted Save Crystal.");
    const vault = readLocal(LOCAL_VAULT_KEY, {});
    vault[parsed.studentId] = parsed;
    writeLocal(LOCAL_VAULT_KEY, vault);
    return { ok: true, profile: parsed };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

/* --------------------------------------------------------------------------
   3. SINGLE-DOCUMENT CO-OP CLASS RAID SYNC
   -------------------------------------------------------------------------- */
const DEFAULT_RAID = {
  campaignId: "campaign-spring-2026",
  title: "6-Week Campaign: Pushing Back The Static",
  bossName: "The Static Leviathan",
  maxHp: 5000,
  currentHp: 3850,
  totalHits: 42,
  contributorsCount: 14,
  unlockedPerk: "10% Creature Vault Discount + Secret Lore Drop",
  endsAt: "2026-06-12"
};

export async function subscribeClassRaid(campaignId, onChange) {
  const cid = campaignId || liveConfigCache.campaignId || "campaign-spring-2026";
  const localRaid = readLocal(LOCAL_RAID_KEY, DEFAULT_RAID);
  if (typeof onChange === "function") onChange(localRaid);

  const ok = await initFirebase();
  if (!ok) return () => {};
  try {
    const ref = fb.fsMod.doc(fb.db, "classRaids", cid);
    return fb.fsMod.onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        writeLocal(LOCAL_RAID_KEY, data);
        if (typeof onChange === "function") onChange(data);
      }
    }, () => {});
  } catch {
    return () => {};
  }
}

export async function dealClassRaidDamage(damage, campaignId) {
  const dmg = Math.max(5, Math.min(200, Math.round(Number(damage) || 25)));
  const cid = campaignId || liveConfigCache.campaignId || "campaign-spring-2026";
  const raid = readLocal(LOCAL_RAID_KEY, { ...DEFAULT_RAID, campaignId: cid });
  raid.currentHp = Math.max(0, (raid.currentHp || 0) - dmg);
  raid.totalHits = (raid.totalHits || 0) + 1;
  writeLocal(LOCAL_RAID_KEY, raid);

  const ok = await initFirebase();
  if (ok) {
    try {
      const ref = fb.fsMod.doc(fb.db, "classRaids", cid);
      await fb.fsMod.updateDoc(ref, {
        currentHp: raid.currentHp,
        totalHits: fb.fsMod.increment(1)
      });
    } catch { /* fallback local */ }
  }
  return raid;
}

/* --------------------------------------------------------------------------
   4. LIVE QUESTION WALL (Single-Doc Aggregation)
   -------------------------------------------------------------------------- */
export async function subscribeQuestionWall(roomId, onChange) {
  const rid = roomId || "vcs-main-room";
  const localWall = readLocal(LOCAL_QWALL_KEY, { items: [] });
  if (typeof onChange === "function") onChange(localWall.items || []);

  const ok = await initFirebase();
  if (!ok) return () => {};
  try {
    const ref = fb.fsMod.doc(fb.db, "questionWall", rid);
    return fb.fsMod.onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const items = snap.data().items || [];
        writeLocal(LOCAL_QWALL_KEY, { items });
        if (typeof onChange === "function") onChange(items);
      }
    }, () => {});
  } catch {
    return () => {};
  }
}

export async function postToQuestionWall({ text, author, grade, roomId }) {
  const rid = roomId || "vcs-main-room";
  const wall = readLocal(LOCAL_QWALL_KEY, { items: [] });
  const item = {
    id: "qw-" + Date.now(),
    text: String(text || "").trim().slice(0, 220),
    author: author || "Explorer",
    grade: String(grade || "6"),
    upvotes: 1,
    ts: new Date().toISOString()
  };
  wall.items = [item, ...(wall.items || [])].slice(0, 60);
  writeLocal(LOCAL_QWALL_KEY, wall);

  const ok = await initFirebase();
  if (ok) {
    try {
      const ref = fb.fsMod.doc(fb.db, "questionWall", rid);
      await fb.fsMod.setDoc(ref, { items: wall.items }, { merge: true });
    } catch { /* local fallback */ }
  }
  return wall.items;
}

export async function upvoteQuestionWallItem(itemId, roomId) {
  const rid = roomId || "vcs-main-room";
  const wall = readLocal(LOCAL_QWALL_KEY, { items: [] });
  wall.items = (wall.items || []).map((it) => it.id === itemId ? { ...it, upvotes: (it.upvotes || 0) + 1 } : it);
  writeLocal(LOCAL_QWALL_KEY, wall);
  const ok = await initFirebase();
  if (ok) {
    try {
      const ref = fb.fsMod.doc(fb.db, "questionWall", rid);
      await fb.fsMod.setDoc(ref, { items: wall.items }, { merge: true });
    } catch { /* ignore */ }
  }
  return wall.items;
}

/* --------------------------------------------------------------------------
   5. TIER 5-6 SUBMISSIONS, PEER-REVIEW GUILD GATE & STUMP THE CLASS
   -------------------------------------------------------------------------- */
export async function submitCapstoneOrBounty(entry) {
  const subs = readLocal(LOCAL_SUBS_KEY, []);
  const record = {
    id: "sub-" + Date.now(),
    type: entry.type || "capstone", /* "capstone" | "bounty" */
    studentId: entry.studentId,
    displayName: entry.displayName,
    ownerUid: fb.auth?.currentUser?.uid || "local",
    grade: entry.grade || "6",
    nodeId: entry.nodeId || "general",
    title: entry.title || "Capstone Inquiry",
    content: entry.content || "",
    selfRubric: entry.selfRubric || [true, true, true],
    peerReviews: [],
    teacherSealed: false,
    ts: new Date().toISOString()
  };
  subs.unshift(record);
  writeLocal(LOCAL_SUBS_KEY, subs.slice(0, 100));

  const ok = await initFirebase();
  if (ok) {
    try {
      const ref = fb.fsMod.doc(fb.db, "submissions", record.id);
      await fb.fsMod.setDoc(ref, record);
    } catch { /* local fallback */ }
  }
  return record;
}

export function getLocalSubmissions() {
  return readLocal(LOCAL_SUBS_KEY, []);
}

export async function addPeerReview(submissionId, reviewerName, checks) {
  const subs = readLocal(LOCAL_SUBS_KEY, []);
  let updated = null;
  const next = subs.map((s) => {
    if (s.id !== submissionId) return s;
    const revs = Array.isArray(s.peerReviews) ? s.peerReviews : [];
    if (revs.length < 5) {
      revs.push({ reviewer: reviewerName, checks, ts: new Date().toISOString() });
    }
    updated = { ...s, peerReviews: revs };
    return updated;
  });
  writeLocal(LOCAL_SUBS_KEY, next);
  const ok = await initFirebase();
  if (ok && updated) {
    try {
      const ref = fb.fsMod.doc(fb.db, "submissions", submissionId);
      await fb.fsMod.updateDoc(ref, { peerReviews: updated.peerReviews });
    } catch { /* ignore */ }
  }
  return updated;
}

export async function sealSubmissionAsTeacher(submissionId) {
  const subs = readLocal(LOCAL_SUBS_KEY, []);
  let targetSub = null;
  const next = subs.map((s) => {
    if (s.id !== submissionId) return s;
    targetSub = { ...s, teacherSealed: true, sealedAt: new Date().toISOString() };
    return targetSub;
  });
  writeLocal(LOCAL_SUBS_KEY, next);

  /* Automatically award Curriculum Architect badge + bonus XP/Coins to the author student */
  if (targetSub && targetSub.studentId) {
    const vault = readLocal(LOCAL_VAULT_KEY, {});
    const stu = vault[targetSub.studentId];
    if (stu) {
      if (targetSub.type === "bounty") {
        stu.curriculumArchitect = true;
        stu.xp = (stu.xp || 0) + 100;
        stu.coins = (stu.coins || 0) + 50;
      } else {
        stu.xp = (stu.xp || 0) + (stu.pendingXp || 90);
        stu.pendingXp = 0;
        stu.teacherSealedNodes = Array.isArray(stu.teacherSealedNodes) ? stu.teacherSealedNodes : [];
        if (targetSub.nodeId && !stu.teacherSealedNodes.includes(targetSub.nodeId)) {
          stu.teacherSealedNodes.push(targetSub.nodeId);
        }
      }
      vault[targetSub.studentId] = stu;
      writeLocal(LOCAL_VAULT_KEY, vault);
    }
  }

  const ok = await initFirebase();
  if (ok) {
    try {
      const ref = fb.fsMod.doc(fb.db, "submissions", submissionId);
      await fb.fsMod.updateDoc(ref, { teacherSealed: true, sealedAt: new Date().toISOString() });
      if (targetSub && targetSub.studentId) {
        const sRef = fb.fsMod.doc(fb.db, "students", targetSub.studentId);
        const patch = targetSub.type === "bounty"
          ? { curriculumArchitect: true, xp: fb.fsMod.increment(100), coins: fb.fsMod.increment(50) }
          : { pendingXp: 0, xp: fb.fsMod.increment(90) };
        await fb.fsMod.updateDoc(sRef, patch).catch(() => {});
      }
    } catch { /* ignore */ }
  }
  return next;
}

/* --------------------------------------------------------------------------
   6. TEACHER AUTHENTICATION (Firebase Email/Password or Google — Teacher UID)
   -------------------------------------------------------------------------- */
export async function signInTeacherEmail(email, password) {
  const ok = await initFirebase();
  if (!ok) return { ok: false, error: "Firebase is offline. Connect to the internet to sign in as Teacher." };
  try {
    const cred = await fb.authMod.signInWithEmailAndPassword(fb.auth, email, password);
    return { ok: true, uid: cred.user.uid, email: cred.user.email };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function signInTeacherGoogle() {
  const ok = await initFirebase();
  if (!ok) return { ok: false, error: "Firebase is offline." };
  try {
    const provider = new fb.authMod.GoogleAuthProvider();
    const cred = await fb.authMod.signInWithPopup(fb.auth, provider);
    return { ok: true, uid: cred.user.uid, email: cred.user.email };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

export async function listAllStudentsForTeacher() {
  const localVault = readLocal(LOCAL_VAULT_KEY, {});
  const localList = Object.values(localVault);
  const ok = await initFirebase();
  if (!ok) return localList;
  try {
    const snap = await fb.fsMod.getDocs(fb.fsMod.collection(fb.db, "students"));
    const cloudList = [];
    snap.forEach((d) => cloudList.push(d.data()));
    return cloudList.length ? cloudList : localList;
  } catch {
    return localList;
  }
}

export async function resetStudentPinAsTeacher(normNickname, newPinArray) {
  const newHash = await hashPin(normNickname, newPinArray);
  const vault = readLocal(LOCAL_VAULT_KEY, {});
  if (vault[normNickname]) {
    vault[normNickname].pinHash = newHash;
    writeLocal(LOCAL_VAULT_KEY, vault);
  }
  const ok = await initFirebase();
  if (ok) {
    try {
      const ref = fb.fsMod.doc(fb.db, "students", normNickname);
      await fb.fsMod.updateDoc(ref, { pinHash: newHash });
    } catch { /* local fallback */ }
  }
  return { ok: true, normNickname };
}
