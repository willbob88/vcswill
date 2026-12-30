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
const DEVICE_VERIFIED_KEY = "vcs_device_verified";
const LOCAL_VAULT_KEY = "vcs_v2_local_students";
const LOCAL_RAID_KEY = "vcs_v2_local_raid";
const LOCAL_QWALL_KEY = "vcs_v2_local_qwall";
const LOCAL_SUBS_KEY = "vcs_v2_local_submissions";
const LOCAL_CONFIG_KEY = "vcs_v2_local_liveconfig";
const LOCAL_GATE_KEY = "vcs_v2_local_accessgate";
const OFFLINE_QUEUE_KEY = "vcs_offline_write_queue_v1";
const OFFLINE_IDB_NAME = "vcswill_offline_sync_v1";

export const VALID_GRADES = ["6", "7", "8", "9", "10", "11", "12", "AP"];
export const VALID_COHORTS = ["VCS"];
export const SCHOLAR_SCHEMA_VERSION = "vcs-v5";

export const EMOJI_ITEMS = [
  { em: "🐢", label: "Turtle" },
  { em: "🦊", label: "Fox" },
  { em: "🐉", label: "Dragon" },
  { em: "🦉", label: "Owl" },
  { em: "⚡", label: "Lightning" },
  { em: "🔥", label: "Fire" },
  { em: "🌙", label: "Moon" },
  { em: "⭐", label: "Star" },
  { em: "🛡️", label: "Shield" },
  { em: "🗡️", label: "Sword" },
  { em: "💎", label: "Gem" },
  { em: "🔮", label: "Crystal" },
  { em: "🌲", label: "Pine Tree" },
  { em: "🌊", label: "Wave" },
  { em: "🧭", label: "Compass" },
  { em: "👑", label: "Crown" }
];

export const EMOJI_PALETTE = EMOJI_ITEMS.map((x) => x.em);

const BLOCKED_WORDS = [
  "fuck", "shit", "bitch", "asshole", "bastard", "dick", "cock", "pussy",
  "cunt", "slut", "whore", "nigg", "fagg", "retard", "porn", "nazi", "hitler", "kys"
];

let fb = { ready: false, attempted: false, online: false, app: null, db: null, auth: null, fsMod: null, authMod: null };
let saveTimer = null;
let lastSyncSnapshot = { xp: 0, coins: 0, ts: Date.now() };
let lastOfflineFlushTs = null;
let liveConfigCache = {
  focusLock: false,
  activeTeacherSealHash: "",
  doubleExpActive: false,
  bossOfTheWeekId: "char-danis",
  campaignId: "campaign-spring-2026"
};
let accessGateCache = {
  codeHash: "",
  gateVersion: 1,
  rosterOnlyMode: false,
  allowedRoster: []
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
  if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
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

export function normalizeGrade(raw) {
  const s = String(raw || "6").trim().toUpperCase();
  if (s === "AP") return "AP";
  return VALID_GRADES.includes(s) ? s : "6";
}

export function normalizeCohort() {
  return "VCS";
}

export function getPartitionedStudentDocPath(_cohort, grade, studentId) {
  return ["cohorts", "VCS", "grades", normalizeGrade(grade), "students", String(studentId)];
}

export function buildCompositeId(grade, normNickname) {
  return `${normalizeGrade(grade)}_${String(normNickname || "").trim().toLowerCase()}`;
}

export async function hashPin(grade, normNickname, pinArray) {
  const str = Array.isArray(pinArray) ? pinArray.join("") : String(pinArray || "");
  return sha256Hex(`${normalizeGrade(grade)}:${String(normNickname || "").toLowerCase()}:${str}:${PIN_SALT}`);
}

export async function hashLegacyPin(normNickname, pinArray) {
  const str = Array.isArray(pinArray) ? pinArray.join("") : String(pinArray || "");
  return sha256Hex(`${String(normNickname || "").toLowerCase()}:${str}:${PIN_SALT}`);
}

export function validateNickname(raw) {
  const clean = String(raw || "").trim();
  if (clean.length < 2 || clean.length > 16) {
    return { ok: false, error: "Nickname must be 2–16 characters (letters and numbers only)." };
  }
  if (!/^[a-zA-Z0-9]+$/.test(clean)) {
    return { ok: false, error: "Use only letters and numbers (no spaces or symbols)." };
  }
  const lower = clean.toLowerCase();
  for (const bad of BLOCKED_WORDS) {
    if (lower.includes(bad)) {
      return { ok: false, error: "Please choose a classroom-friendly nickname." };
    }
  }
  return { ok: true, displayName: clean, normId: lower };
}

export async function initFirebase({ forceRetry = false } = {}) {
  if (fb.ready) return true;
  if (forceRetry) {
    fb.attempted = false;
    fb.initPromise = null;
  }
  if (fb.initPromise) return fb.initPromise;
  if (fb.attempted) return false;
  fb.attempted = true;
  fb.initPromise = (async () => {
    try {
      const [appMod, fsMod, authMod] = await Promise.race([
        Promise.all([
          import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
          import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js"),
          import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js")
        ]),
        new Promise((_, reject) => setTimeout(() => reject(new Error("firebase_import_timeout")), 3000))
      ]);
      fb.app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FIREBASE_CONFIG);
      fb.db = fsMod.initializeFirestore(fb.app, {
        localCache: fsMod.persistentLocalCache({ tabManager: fsMod.persistentMultipleTabManager() })
      });
      fb.auth = authMod.getAuth(fb.app);
      fb.fsMod = fsMod;
      fb.authMod = authMod;
      if (!fb.auth.currentUser) {
        await Promise.race([
          authMod.signInAnonymously(fb.auth),
          new Promise((resolve) => setTimeout(resolve, 2500))
        ]).catch(() => {});
      }
      fb.ready = true;
      fb.online = true;
      return true;
    } catch {
      fb.ready = false;
      fb.online = false;
      return false;
    } finally {
      fb.initPromise = null;
    }
  })();
  return fb.initPromise;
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
   1. LIVE CONFIG (liveConfig/global + liveConfig/accessGate)
   -------------------------------------------------------------------------- */
export async function subscribeLiveConfig(onChange) {
  const localCfg = readLocal(LOCAL_CONFIG_KEY, liveConfigCache);
  liveConfigCache = { ...liveConfigCache, ...localCfg };
  const localGate = readLocal(LOCAL_GATE_KEY, accessGateCache);
  accessGateCache = { ...accessGateCache, ...localGate };
  if (typeof onChange === "function") onChange(getLiveConfig());

  const ok = await initFirebase();
  if (!ok) return () => {};
  const unsubs = [];
  try {
    const globalRef = fb.fsMod.doc(fb.db, "liveConfig", "global");
    unsubs.push(fb.fsMod.onSnapshot(globalRef, (snap) => {
      if (snap.exists()) {
        liveConfigCache = { ...liveConfigCache, ...snap.data() };
        writeLocal(LOCAL_CONFIG_KEY, liveConfigCache);
        if (typeof onChange === "function") onChange(getLiveConfig());
      }
    }, () => {}));

    const gateRef = fb.fsMod.doc(fb.db, "liveConfig", "accessGate");
    unsubs.push(fb.fsMod.onSnapshot(gateRef, (snap) => {
      if (snap.exists()) {
        accessGateCache = { ...accessGateCache, ...snap.data() };
        writeLocal(LOCAL_GATE_KEY, accessGateCache);
        if (typeof onChange === "function") onChange(getLiveConfig());
      }
    }, () => {}));
  } catch { /* ignore */ }
  return () => unsubs.forEach((u) => { try { u(); } catch { /* ignore */ } });
}

export function getLiveConfig() {
  return { ...liveConfigCache, accessGate: { ...accessGateCache } };
}

export function getAccessGateConfig() {
  return { ...accessGateCache };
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

export async function updateAccessGateConfig(patch) {
  const next = { ...accessGateCache, ...patch, updatedAt: new Date().toISOString() };
  accessGateCache = next;
  writeLocal(LOCAL_GATE_KEY, accessGateCache);
  const ok = await initFirebase();
  if (!ok) return { ok: true, mode: "local", gate: accessGateCache };
  try {
    const ref = fb.fsMod.doc(fb.db, "liveConfig", "accessGate");
    await fb.fsMod.setDoc(ref, accessGateCache, { merge: true });
    return { ok: true, mode: "cloud", gate: accessGateCache };
  } catch (err) {
    return { ok: false, error: err.message, mode: "local", gate: accessGateCache };
  }
}

/* VCS-Only Device Gatekeeper */
export function isDeviceUnlocked() {
  if (!accessGateCache.codeHash) return true;
  const saved = readLocal(DEVICE_VERIFIED_KEY, null);
  if (!saved || typeof saved !== "object") return false;
  return saved.hash === accessGateCache.codeHash && Number(saved.gateVersion || 0) >= Number(accessGateCache.gateVersion || 1);
}

export async function verifyDevicePasscode(rawCode) {
  const clean = String(rawCode || "").trim();
  if (!clean) {
    return { ok: false, error: "Please enter the VCS Access Code from your teacher." };
  }
  if (!accessGateCache.codeHash) {
    writeLocal(DEVICE_VERIFIED_KEY, { hash: "open", gateVersion: accessGateCache.gateVersion || 1, verifiedAt: new Date().toISOString() });
    return { ok: true };
  }
  const hashed = await sha256Hex("vcs_gate:" + clean.toLowerCase());
  if (hashed === accessGateCache.codeHash) {
    writeLocal(DEVICE_VERIFIED_KEY, { hash: hashed, gateVersion: accessGateCache.gateVersion || 1, verifiedAt: new Date().toISOString() });
    return { ok: true };
  }
  return { ok: false, error: "Incorrect VCS Access Code. Ask your teacher for today's code." };
}

/* --------------------------------------------------------------------------
   2. STUDENT LOGIN, REGISTRATION, PIN RESET & 60s BRUTE-FORCE RATE LIMITING
   -------------------------------------------------------------------------- */
const LAST_EXPLORER_KEY = "vcs_v2_last_explorer";
const SESSION_LOCKOUT_KEY = "vcs_v2_pin_lockout_session";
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

/* Local Chromebook VCS Practice Profile (after VCS device unlock; no cloud write) */
export function createGuestProfile(grade) {
  const g = normalizeGrade(grade);
  const nick = "Scholar" + Math.floor(1000 + Math.random() * 8999);
  const cid = buildCompositeId(g, nick.toLowerCase());
  const p = createDefaultProfile(cid, nick, "vcspr".repeat(12).slice(0, 64), "vcs-local", g);
  p.isGuest = true;
  return p;
}

function readSessionLockout() {
  try {
    const raw = sessionStorage.getItem(SESSION_LOCKOUT_KEY);
    return raw ? JSON.parse(raw) : { fails: 0, until: 0 };
  } catch { return { fails: 0, until: 0 }; }
}
function writeSessionLockout(obj) {
  try { sessionStorage.setItem(SESSION_LOCKOUT_KEY, JSON.stringify(obj)); } catch { /* ignore */ }
}

export function getPinLockoutState() {
  const lk = readSessionLockout();
  if (lk.until && Date.now() < lk.until) {
    return { locked: true, secs: Math.max(1, Math.ceil((lk.until - Date.now()) / 1000)), fails: 5 };
  }
  return { locked: false, secs: 0, fails: lk.fails || 0 };
}

function recordPinFailure() {
  const lk = readSessionLockout();
  const fails = (lk.fails || 0) + 1;
  if (fails >= 5) {
    const until = Date.now() + 60000;
    writeSessionLockout({ fails: 0, until });
    return { locked: true, secs: 60, attemptsLeft: 0 };
  }
  writeSessionLockout({ fails, until: 0 });
  return { locked: false, secs: 0, attemptsLeft: 5 - fails };
}

function clearPinFailures() {
  writeSessionLockout({ fails: 0, until: 0 });
}

/* Look up a student doc in partitioned cohorts/{cohort}/grades/{grade}/students/{id} with legacy students/{id} fallback */
async function fetchStudentDoc(grade, normNick, cohort = "VCS") {
  const g = normalizeGrade(grade);
  const co = normalizeCohort(cohort);
  const compId = buildCompositeId(g, normNick);
  const ok = await initFirebase();
  if (ok) {
    try {
      const partRef = fb.fsMod.doc(fb.db, ...getPartitionedStudentDocPath(co, g, compId));
      const partSnap = await fb.fsMod.getDoc(partRef);
      if (partSnap.exists()) return { exists: true, source: "cloud", docId: compId, cohort: co, isLegacy: false, data: partSnap.data() };
      const compRef = fb.fsMod.doc(fb.db, "students", compId);
      const compSnap = await fb.fsMod.getDoc(compRef);
      if (compSnap.exists()) return { exists: true, source: "cloud", docId: compId, cohort: co, isLegacy: false, data: compSnap.data() };
      const legRef = fb.fsMod.doc(fb.db, "students", normNick);
      const legSnap = await fb.fsMod.getDoc(legRef);
      if (legSnap.exists()) return { exists: true, source: "cloud", docId: normNick, cohort: "VCS", isLegacy: true, data: legSnap.data() };
    } catch { /* fallback local */ }
  }
  const vault = readLocal(LOCAL_VAULT_KEY, {});
  const coKey = `${co}:${compId}`;
  if (vault[coKey]) return { exists: true, source: "local", docId: compId, cohort: co, isLegacy: false, data: vault[coKey] };
  if (vault[compId]) return { exists: true, source: "local", docId: compId, cohort: co, isLegacy: false, data: vault[compId] };
  if (vault[normNick]) return { exists: true, source: "local", docId: normNick, cohort: "VCS", isLegacy: true, data: vault[normNick] };
  return { exists: false, source: ok ? "cloud" : "local", docId: compId, cohort: co, isLegacy: false, data: null };
}

/* Detect whether a teacher has flagged this student for a PIN reset */
export async function checkPinResetRequired(grade, nickname, cohort = "VCS") {
  const check = validateNickname(nickname);
  if (!check.ok) return { required: false };
  const found = await fetchStudentDoc(grade, check.normId, cohort);
  if (found.exists && found.data?.pinResetRequired === true) {
    return {
      required: true,
      studentId: found.docId,
      displayName: found.data.displayName || check.displayName,
      grade: normalizeGrade(found.data.grade || grade),
      xp: found.data.xp || 0
    };
  }
  return { required: false };
}

/* Complete a Teacher-authorized PIN reset without touching any student XP/Coins/Creatures */
export async function completeStudentPinReset({ grade, nickname, newPinArray, cohort = "VCS" }) {
  const check = validateNickname(nickname);
  if (!check.ok) return check;
  const g = normalizeGrade(grade);
  const co = normalizeCohort(cohort);
  const found = await fetchStudentDoc(g, check.normId, co);
  if (!found.exists || found.data?.pinResetRequired !== true) {
    return { ok: false, error: "PIN reset is not enabled for this account. Ask your teacher to click Reset PIN first." };
  }
  const ok = await initFirebase();
  const uid = fb.auth?.currentUser?.uid || "local-" + found.docId;
  const newHash = await hashPin(g, check.normId, newPinArray);

  const updated = sanitizeProfile({
    ...found.data,
    studentId: found.docId,
    cohort: co,
    pinHash: newHash,
    pinResetRequired: false,
    ownerUid: uid
  });

  if (ok) {
    try {
      const partRef = fb.fsMod.doc(fb.db, ...getPartitionedStudentDocPath(co, g, found.docId));
      await fb.fsMod.updateDoc(partRef, { pinHash: newHash, pinResetRequired: false, ownerUid: uid }).catch(() => {});
      const ref = fb.fsMod.doc(fb.db, "students", found.docId);
      await fb.fsMod.updateDoc(ref, { pinHash: newHash, pinResetRequired: false, ownerUid: uid }).catch(() => {});
    } catch { /* keep local fallback */ }
  }
  const vault = readLocal(LOCAL_VAULT_KEY, {});
  vault[found.docId] = updated;
  vault[`${co}:${found.docId}`] = updated;
  writeLocal(LOCAL_VAULT_KEY, vault);
  clearPinFailures();
  writeLocal(LAST_EXPLORER_KEY, { studentId: found.docId, displayName: updated.displayName, grade: g, cohort: co });
  lastSyncSnapshot = { xp: updated.xp || 0, coins: updated.coins || 0, ts: Date.now() };
  return { ok: true, profile: updated };
}

export async function loginOrCreateStudent({ nickname, pinArray, grade, mode = "returning" }) {
  const lock = getPinLockoutState();
  if (lock.locked) {
    return { ok: false, locked: true, secs: lock.secs, error: `Too many tries—take a breath and try again in ${lock.secs}s.` };
  }

  const check = validateNickname(nickname);
  if (!check.ok) return check;

  const g = normalizeGrade(grade);
  const co = "VCS";
  const compId = buildCompositeId(g, check.normId);

  /* Optional Roster-Only Mode check for VCS scholar registrations */
  if (mode === "new" && accessGateCache.rosterOnlyMode && Array.isArray(accessGateCache.allowedRoster) && accessGateCache.allowedRoster.length > 0) {
    const allowed = accessGateCache.allowedRoster.map((n) => String(n).trim().toLowerCase());
    if (!allowed.includes(compId) && !allowed.includes(check.normId)) {
      return { ok: false, error: `Roster-Only Mode is active. Ask your teacher to add "${compId}" to the approved VCS roster.` };
    }
  }

  const ok = await initFirebase();
  const uid = fb.auth?.currentUser?.uid || "local-" + compId;
  const pinHash = await hashPin(g, check.normId, pinArray);
  const legacyHash = await hashLegacyPin(check.normId, pinArray);
  const found = await fetchStudentDoc(g, check.normId, co);

  if (mode === "new") {
    if (found.exists && !found.isLegacy) {
      return {
        ok: false,
        duplicate: true,
        error: `That name is already claimed in ${g === "AP" ? "AP Track" : `Grade ${g}`}—try adding your last initial (like ${check.displayName}M)!`
      };
    }
    const profile = createDefaultProfile(compId, check.displayName, pinHash, uid, g);
    if (ok) {
      try {
        const partRef = fb.fsMod.doc(fb.db, ...getPartitionedStudentDocPath(co, g, compId));
        await fb.fsMod.setDoc(partRef, profile);
        const legRef = fb.fsMod.doc(fb.db, "students", compId);
        await fb.fsMod.setDoc(legRef, profile).catch(() => {});
      } catch { /* fallback local */ }
    }
    const vault = readLocal(LOCAL_VAULT_KEY, {});
    vault[compId] = profile;
    vault[`${co}:${compId}`] = profile;
    writeLocal(LOCAL_VAULT_KEY, vault);
    clearPinFailures();
    writeLocal(LAST_EXPLORER_KEY, { studentId: compId, displayName: check.displayName, grade: g, cohort: co });
    lastSyncSnapshot = { xp: profile.xp, coins: profile.coins, ts: Date.now() };
    return { ok: true, isNew: true, mode: ok ? "cloud" : "local", profile };
  }

  /* Returning Student Flow */
  if (!found.exists) {
    return { ok: false, error: `We couldn't find "${check.displayName}" in ${g === "AP" ? "AP Track" : `Grade ${g}`}. Check your Grade & spelling, or switch to New Scholar!` };
  }

  const data = found.data;
  if (data.pinResetRequired === true) {
    return {
      ok: false,
      pinResetRequired: true,
      studentId: found.docId,
      displayName: data.displayName || check.displayName,
      grade: g,
      xp: data.xp || 0
    };
  }

  const hashMatches = data.pinHash === pinHash || (found.isLegacy && data.pinHash === legacyHash);
  if (!hashMatches) {
    const failRes = recordPinFailure();
    if (failRes.locked) {
      return { ok: false, locked: true, secs: failRes.secs, error: `Too many tries—take a breath and try again in ${failRes.secs}s.` };
    }
    return {
      ok: false,
      error: `That 3-Emoji PIN does not match (${failRes.attemptsLeft} ${failRes.attemptsLeft === 1 ? "try" : "tries"} left).`
    };
  }

  clearPinFailures();
  const clean = sanitizeProfile({ ...data, studentId: found.docId, cohort: "VCS", ownerUid: uid });
  if (ok) {
    try {
      const partRef = fb.fsMod.doc(fb.db, ...getPartitionedStudentDocPath("VCS", clean.grade, found.docId));
      await fb.fsMod.setDoc(partRef, { ownerUid: uid, lastActiveDate: clean.lastActiveDate, streak: clean.streak }, { merge: true }).catch(() => {});
      const ref = fb.fsMod.doc(fb.db, "students", found.docId);
      await fb.fsMod.setDoc(ref, { ownerUid: uid, lastActiveDate: clean.lastActiveDate, streak: clean.streak }, { merge: true }).catch(() => {});
    } catch { /* ignore */ }
  }
  const vault = readLocal(LOCAL_VAULT_KEY, {});
  vault[found.docId] = clean;
  vault[`VCS:${found.docId}`] = clean;
  writeLocal(LOCAL_VAULT_KEY, vault);
  writeLocal(LAST_EXPLORER_KEY, { studentId: found.docId, displayName: clean.displayName, grade: clean.grade, cohort: "VCS" });
  lastSyncSnapshot = { xp: clean.xp || 0, coins: clean.coins || 0, ts: Date.now() };
  return { ok: true, isNew: false, mode: found.source, profile: clean };
}

export const SS_DOMAIN_IDS = ["geo", "civics", "world_early", "world_modern", "us_conflict", "econ_inquiry"];

function createDefaultCreatureSlot(domainId) {
  return {
    xp: 0,
    stage: 1,
    branch: null,
    biomeSkin: domainId === "geo" ? "default" : null,
    unlockedBiomes: domainId === "geo" ? ["default"] : [],
    equippedRelic: null,
    equipped: { headgear: null, aura: null, frame: null, charm: null }
  };
}

function createDefaultDomainStats() {
  const stats = {};
  SS_DOMAIN_IDS.forEach((id) => {
    stats[id] = {
      right: 0,
      wrong: 0,
      activitiesCompleted: 0,
      primarySourcesDone: 0,
      routinesDone: 0,
      questionsForged: 0,
      geoRoundsDone: 0,
      highestBloom: 1,
      c3Progress: { D1: 0, D2: 0, D3: 0, D4: 0 },
      lastStudiedAt: null
    };
  });
  return stats;
}

/**
 * Deterministic legacy creature ID map: preserves 100% of XP, evolution stages,
 * branches, biome skins, accessories, and relics across every schema generation.
 */
export const LEGACY_CREATURE_ID_MAP = {
  /* Pre-v3 legacy creature IDs */
  "sovereign-sphinx": "civics",
  "focus-fox": "econ_inquiry",
  "spark-serpent": "world_modern",
  "matrix-manticore": "world_early",
  "lexicon-lynx": "us_conflict",
  /* Prior v4 creature names -> canonical Social Studies domain lineage keys */
  "pyxi-shell": "geo",
  "tide-wyrmling": "geo",
  "aera-draco": "geo",
  "aera-pip": "civics",
  "libra-talon": "civics",
  "seraph-gryph": "civics",
  "ember-kit": "world_early",
  "mirage-vulpis": "world_early",
  "astrolabe-kitsune": "world_early",
  "quill-spark": "world_modern",
  "chrono-drake": "world_modern",
  "machias-wyvern": "world_modern",
  "sprout-fawn": "us_conflict",
  "vigil-bough": "us_conflict",
  "orb-stag": "us_conflict",
  "aera-kit": "econ_inquiry",
  "prism-wing-panther": "econ_inquiry",
  /* Social Studies domain aliases -> canonical creature lineage keys */
  "geography": "geo",
  "compass": "geo",
  "compass-shell": "geo",
  "meridian": "geo",
  "atlas": "geo",
  "charter": "civics",
  "charter-pip": "civics",
  "quorum": "civics",
  "sovereign": "civics",
  "chronicle": "world_early",
  "chronicle-kit": "world_early",
  "codex": "world_modern",
  "codex-spark": "world_modern",
  "epoch": "us_conflict",
  "epoch-fawn": "us_conflict",
  "history": "us_conflict",
  "us_history": "us_conflict",
  "barter": "econ_inquiry",
  "barter-kit": "econ_inquiry",
  "ledger": "econ_inquiry",
  "bullion": "econ_inquiry",
  "economics": "econ_inquiry",
  "inquiry": "econ_inquiry",
  /* Canonical keys map cleanly to themselves for idempotency */
  "geo": "geo",
  "civics": "civics",
  "world_early": "world_early",
  "world_modern": "world_modern",
  "us_conflict": "us_conflict",
  "econ_inquiry": "econ_inquiry"
};

/* Active Vermont Commons School Faculty Boss IDs (used to safely remap retired boss IDs) */
export const ACTIVE_VCS_BOSS_IDS = new Set([
  "char-danis", "chance-cardamone-knewstub", "katherine-bailey", "linda-bursell",
  "sharon-panitch", "kat-nelson", "mary-thompson", "jonah-boucher",
  "tonya-waldron", "peter-goff", "kristofer-mohlman", "jennifer-cohen",
  "ryan-houck", "ines-de-haro", "molly-johnsen",
  "elena-young", "william-shield",
  "tim-harger", "jasmine-easter", "dr-dexter-mahaffey"
]);

const OBSOLETE_PROFILE_KEYS = [
  "math", "science", "ela", "petFarm", "pets", "farm",
  "farmState", "petArena", "loreUnlocked", "dormantEggs",
  "publicCohort", "nationalCohort", "schoolOverlay",
  "expMode", "expDomain", "expGrade"
];

/**
 * Versioned, idempotent scholar save migration (`vcs-v5`).
 * Runs automatically on Firebase hydration, localStorage restore, and Save Crystal import:
 *   1. Strips obsolete cohort/overlay and retired feature fields safely.
 *   2. Remaps any retired boss IDs onto active VCS Social Studies Faculty Masters without losing victories/scores.
 *   3. Remaps legacy creature IDs via LEGACY_CREATURE_ID_MAP preserving 100% of XP, stages, gear & rewards.
 *   4. Normalizes geoZoneMastery (canonical ISO-3 global + per-grade sets) from legacy geoMastered arrays.
 */
export function migrateScholarState(rawProfile) {
  if (!rawProfile || typeof rawProfile !== "object") return rawProfile;

  const next = { ...rawProfile };
  const rawCreatures = (next.creatures && typeof next.creatures === "object") ? next.creatures : {};
  const legacyPreV3Keys = ["sovereign-sphinx", "focus-fox", "spark-serpent", "matrix-manticore", "lexicon-lynx"];
  const hasPreV3Root = ["math", "science", "ela", "petFarm", "pets", "farm", "farmState", "petArena"].some((k) => next[k] !== undefined);
  const hasPreV3Creature = legacyPreV3Keys.some((k) => rawCreatures[k] !== undefined);

  /* Archive pre-v3 legacy keys once without losing coins/XP */
  if (hasPreV3Root || hasPreV3Creature) {
    const archive = {
      ...(next.legacyArchive || {}),
      migratedAt: next.legacyArchive?.migratedAt || new Date().toISOString(),
      legacyXp: Number(next.xp) || 0,
      legacyCoins: Number(next.coins) || 0,
      archivedKeys: { ...(next.legacyArchive?.archivedKeys || {}) },
      archivedCreatures: { ...(next.legacyArchive?.archivedCreatures || {}) }
    };
    ["math", "science", "ela", "petFarm", "pets", "farm", "farmState", "petArena", "loreUnlocked", "dormantEggs"].forEach((k) => {
      if (next[k] !== undefined) {
        archive.archivedKeys[k] = next[k];
        delete next[k];
      }
    });
    legacyPreV3Keys.forEach((ck) => {
      if (rawCreatures[ck] !== undefined) {
        archive.archivedCreatures[ck] = rawCreatures[ck];
      }
    });
    next.legacyArchive = archive;

    const alreadyAwarded = Boolean(next.accolades?.founderRelic?.awarded);
    if (!alreadyAwarded) {
      next.coins = (Number(next.coins) || 0) + 150;
      const ribbons = Array.isArray(next.accolades?.ribbons) ? [...next.accolades.ribbons] : [];
      if (!ribbons.includes("founders-relic")) ribbons.push("founders-relic");
      next.accolades = {
        ...(next.accolades || {}),
        ribbons,
        founderRelic: {
          awarded: true,
          bonusCoins: 250,
          bonusChestPending: 100,
          legacyXp: archive.legacyXp,
          legacyCoins: archive.legacyCoins,
          migratedAt: archive.migratedAt
        }
      };
      next._justMigratedFounder = true;
    }
  }

  /* Strip obsolete top-level fields (including retired mode/cohort keys) */
  for (const k of OBSOLETE_PROFILE_KEYS) {
    if (next[k] !== undefined) delete next[k];
  }
  for (const k of Object.keys(next)) {
    if (/^exp[_-]?zone$/i.test(k)) delete next[k];
  }

  /* Lock cohort strictly to Vermont Commons School */
  next.cohort = "VCS";

  /* Remap legacy creature IDs deterministically via LEGACY_CREATURE_ID_MAP */
  const mappedCreatures = {};
  SS_DOMAIN_IDS.forEach((id) => {
    mappedCreatures[id] = createDefaultCreatureSlot(id);
  });
  for (const [rawKey, slot] of Object.entries(rawCreatures)) {
    if (!slot || typeof slot !== "object") continue;
    const targetId = LEGACY_CREATURE_ID_MAP[rawKey] || LEGACY_CREATURE_ID_MAP[String(rawKey).toLowerCase()];
    if (!targetId || !mappedCreatures[targetId]) continue;
    const dst = mappedCreatures[targetId];
    const incomingXp = Math.max(0, Math.round(Number(slot.xp) || 0));
    const incomingStage = Math.max(1, Math.min(5, Math.round(Number(slot.stage) || 1)));
    const isDirectKey = rawKey === targetId;
    dst.xp = isDirectKey ? Math.max(dst.xp, incomingXp) : (dst.xp + incomingXp);
    dst.stage = Math.max(dst.stage, incomingStage);
    if (slot.branch && !dst.branch) dst.branch = slot.branch;
    if (slot.customName && !dst.customName) dst.customName = slot.customName;
    if (slot.eclipseMode) dst.eclipseMode = true;
    if (slot.equippedRelic && !dst.equippedRelic) dst.equippedRelic = slot.equippedRelic;
    if (targetId === "geo") {
      if (slot.biomeSkin) dst.biomeSkin = slot.biomeSkin;
      if (Array.isArray(slot.unlockedBiomes)) {
        dst.unlockedBiomes = Array.from(new Set([...(dst.unlockedBiomes || ["default"]), ...slot.unlockedBiomes]));
      }
    }
    if (slot.equipped && typeof slot.equipped === "object" && !Array.isArray(slot.equipped)) {
      dst.equipped = {
        headgear: dst.equipped.headgear || slot.equipped.headgear || slot.equipped.head || null,
        aura: dst.equipped.aura || slot.equipped.aura || null,
        frame: dst.equipped.frame || slot.equipped.frame || null,
        charm: dst.equipped.charm || slot.equipped.charm || null
      };
    }
  }
  next.creatures = mappedCreatures;
  if (next.activeCreatureId && !SS_DOMAIN_IDS.includes(next.activeCreatureId)) {
    next.activeCreatureId = LEGACY_CREATURE_ID_MAP[next.activeCreatureId] || "geo";
  }

  /* Remap any retired/unknown boss IDs safely onto active VCS Social Studies Faculty Masters */
  const rawBoss = (next.bossProgress && typeof next.bossProgress === "object") ? next.bossProgress : {};
  const rawDefeated = Array.isArray(rawBoss.defeated) ? rawBoss.defeated : [];
  const rawScores = (rawBoss.highScores && typeof rawBoss.highScores === "object") ? rawBoss.highScores : {};
  const cleanDefeated = new Set();
  const cleanScores = {};
  let retiredCount = 0;

  for (const bid of rawDefeated) {
    const idStr = String(bid || "").trim();
    if (!idStr) continue;
    if (ACTIVE_VCS_BOSS_IDS.has(idStr)) {
      cleanDefeated.add(idStr);
    } else {
      retiredCount += 1;
      cleanDefeated.add(retiredCount === 1 ? "elena-young" : "william-shield");
    }
  }
  for (const [bid, scoreVal] of Object.entries(rawScores)) {
    const score = Math.max(0, Math.round(Number(scoreVal) || 0));
    if (ACTIVE_VCS_BOSS_IDS.has(bid)) {
      cleanScores[bid] = Math.max(cleanScores[bid] || 0, score);
    } else if (score > 0) {
      cleanScores["elena-young"] = Math.max(cleanScores["elena-young"] || 0, score);
    }
  }
  next.bossProgress = {
    defeated: Array.from(cleanDefeated),
    highScores: cleanScores
  };
  if (cleanDefeated.has("elena-young") || cleanDefeated.has("william-shield")) {
    const curRibbons = Array.isArray(next.accolades?.ribbons) ? [...next.accolades.ribbons] : [];
    if (cleanDefeated.has("elena-young") && !curRibbons.includes("boss-elena-young-crest")) curRibbons.push("boss-elena-young-crest");
    if (cleanDefeated.has("william-shield") && !curRibbons.includes("boss-william-shield-crest")) curRibbons.push("boss-william-shield-crest");
    next.accolades = { ...(next.accolades || {}), ribbons: curRibbons };

    const curHalos = Array.isArray(next.halos) ? [...next.halos] : [];
    if (cleanDefeated.has("elena-young") && !curHalos.some((h) => h && (h.id === "boss-halo-elena-young" || h.bossId === "elena-young"))) {
      curHalos.push({ id: "boss-halo-elena-young", bossId: "elena-young", name: "Elena Young's Starlight Orbiting Gem", color: "#38bdf8", accent: "#c084fc", tier: "faculty" });
    }
    if (cleanDefeated.has("william-shield") && !curHalos.some((h) => h && (h.id === "boss-halo-william-shield" || h.bossId === "william-shield"))) {
      curHalos.push({ id: "boss-halo-william-shield", bossId: "william-shield", name: "William Shield's Wildfire Orbiting Gem", color: "#f97316", accent: "#ef4444", tier: "faculty" });
    }
    next.halos = curHalos;
  }

  /* Normalize GeoZone persistent illumination mastery (canonical ISO-3 global + per-grade) */
  const LEGACY_GEO_TO_ISO3 = {
    US: "USA", "UNITED STATES": "USA", "UNITED STATES OF AMERICA": "USA",
    GB: "GBR", UK: "GBR", "UNITED KINGDOM": "GBR",
    FR: "FRA", FRANCE: "FRA",
    JP: "JPN", JAPAN: "JPN",
    DE: "DEU", GERMANY: "DEU",
    CN: "CHN", CHINA: "CHN",
    IN: "IND", INDIA: "IND",
    BR: "BRA", BRAZIL: "BRA",
    CA: "CAN", CANADA: "CAN",
    MX: "MEX", MEXICO: "MEX",
    AU: "AUS", AUSTRALIA: "AUS",
    IT: "ITA", ITALY: "ITA",
    ES: "ESP", SPAIN: "ESP",
    RU: "RUS", RUSSIA: "RUS",
    KR: "KOR", "SOUTH KOREA": "KOR",
    ZA: "ZAF", "SOUTH AFRICA": "ZAF",
    EG: "EGY", EGYPT: "EGY",
    NG: "NGA", NIGERIA: "NGA",
    KE: "KEN", KENYA: "KEN",
    AR: "ARG", ARGENTINA: "ARG",
    PS: "PSE", PALESTINE: "PSE"
  };
  const toIso3 = (rawCode) => {
    const up = String(rawCode || "").trim().toUpperCase();
    if (!up) return null;
    if (/^[A-Z]{3}$/.test(up)) return up;
    return LEGACY_GEO_TO_ISO3[up] || null;
  };
  const sp = (next.studyProgress && typeof next.studyProgress === "object") ? { ...next.studyProgress } : {};
  const prevMastered = Array.isArray(sp.geoMastered) ? sp.geoMastered : [];
  const prevGzm = (sp.geoZoneMastery && typeof sp.geoZoneMastery === "object") ? sp.geoZoneMastery : {};
  const prevIllum = Array.isArray(prevGzm.illuminatedCountries) ? prevGzm.illuminatedCountries : [];
  const canonicalIllum = Array.from(new Set(
    [...prevMastered, ...prevIllum].map(toIso3).filter(Boolean)
  ));
  const cleanByGrade = {};
  if (prevGzm.byGrade && typeof prevGzm.byGrade === "object") {
    for (const [gr, arr] of Object.entries(prevGzm.byGrade)) {
      const ng = normalizeGrade(gr);
      if (Array.isArray(arr)) {
        cleanByGrade[ng] = Array.from(new Set(arr.map(toIso3).filter(Boolean)));
      }
    }
  }
  sp.geoMastered = canonicalIllum;
  sp.geoZoneMastery = {
    illuminatedCountries: canonicalIllum,
    byGrade: cleanByGrade
  };
  next.studyProgress = sp;
  next.schemaVersion = SCHOLAR_SCHEMA_VERSION;
  return next;
}

export function migrateLegacyProfile(userDoc) {
  return migrateScholarState(userDoc);
}

export function sanitizeProfile(raw) {
  if (!raw || typeof raw !== "object") return raw;
  const migrated = migrateScholarState(raw);
  const g = normalizeGrade(migrated.grade || "6");
  const base = createDefaultProfile(
    migrated.studentId || "6_explorer",
    migrated.displayName || "Explorer",
    migrated.pinHash || "",
    migrated.ownerUid || "local",
    g
  );

  /* Ensure all 6 Social Studies creature slots exist cleanly */
  const cleanCreatures = {};
  SS_DOMAIN_IDS.forEach((id) => {
    const src = migrated.creatures?.[id] || {};
    const def = createDefaultCreatureSlot(id);
    cleanCreatures[id] = {
      ...def,
      ...src,
      xp: Math.max(0, Math.round(Number(src.xp) || 0)),
      stage: Math.max(1, Math.min(5, Math.round(Number(src.stage) || 1))),
      branch: src.branch || null,
      biomeSkin: id === "geo" ? (src.biomeSkin || "default") : null,
      unlockedBiomes: id === "geo"
        ? (Array.isArray(src.unlockedBiomes) && src.unlockedBiomes.length ? src.unlockedBiomes : ["default"])
        : [],
      equipped: (src.equipped && typeof src.equipped === "object" && !Array.isArray(src.equipped))
        ? { headgear: null, aura: null, frame: null, charm: null, ...src.equipped }
        : { headgear: null, aura: null, frame: null, charm: null }
    };
  });

  /* Ensure all 6 domain stats exist cleanly */
  const cleanDomainStats = createDefaultDomainStats();
  SS_DOMAIN_IDS.forEach((id) => {
    const src = migrated.domainStats?.[id] || {};
    cleanDomainStats[id] = {
      ...cleanDomainStats[id],
      ...src,
      c3Progress: { D1: 0, D2: 0, D3: 0, D4: 0, ...(src.c3Progress || {}) }
    };
  });

  const merged = {
    ...base,
    ...migrated,
    schemaVersion: SCHOLAR_SCHEMA_VERSION,
    cohort: "VCS",
    grade: g,
    activeCreatureId: SS_DOMAIN_IDS.includes(migrated.activeCreatureId) ? migrated.activeCreatureId : "geo",
    pinResetRequired: Boolean(migrated.pinResetRequired),
    xp: Math.max(0, Math.round(Number(migrated.xp) || 0)),
    pendingXp: Math.max(0, Math.round(Number(migrated.pendingXp) || 0)),
    coins: Math.max(0, Math.round(Number(migrated.coins) || 0)),
    streak: Math.max(1, Math.round(Number(migrated.streak) || 1)),
    accuracyHistory: { ...base.accuracyHistory, ...(migrated.accuracyHistory || {}) },
    domainStats: cleanDomainStats,
    coreDomainStats: {
      ...base.coreDomainStats,
      ...(migrated.coreDomainStats && typeof migrated.coreDomainStats === "object" ? migrated.coreDomainStats : {})
    },
    gradeMastery: (migrated.gradeMastery && typeof migrated.gradeMastery === "object") ? migrated.gradeMastery : {},
    apProgress: {
      mcqRight: 0,
      mcqTotal: 0,
      frqsCompleted: 0,
      coursesStudied: [],
      fsrsCards: {},
      apexSkins: [],
      equippedApexSkin: null,
      ...(migrated.apProgress && typeof migrated.apProgress === "object" ? migrated.apProgress : {})
    },
    standardsMastery: (migrated.standardsMastery && typeof migrated.standardsMastery === "object") ? migrated.standardsMastery : {},
    creatures: cleanCreatures,
    halos: Array.isArray(migrated.halos) ? migrated.halos : [],
    accolades: {
      ribbons: Array.isArray(migrated.accolades?.ribbons) ? migrated.accolades.ribbons : [],
      medals: (migrated.accolades?.medals && typeof migrated.accolades.medals === "object") ? migrated.accolades.medals : {},
      trophies: Array.isArray(migrated.accolades?.trophies) ? migrated.accolades.trophies : [],
      subfieldMeters: (migrated.accolades?.subfieldMeters && typeof migrated.accolades.subfieldMeters === "object") ? migrated.accolades.subfieldMeters : {},
      unlockedRelics: Array.isArray(migrated.accolades?.unlockedRelics) ? migrated.accolades.unlockedRelics : [],
      unlockedSpirits: Array.isArray(migrated.accolades?.unlockedSpirits) ? migrated.accolades.unlockedSpirits : ["sky_feline"],
      activeSpiritId: migrated.accolades?.activeSpiritId || "sky_feline",
      spiritEclipse: Boolean(migrated.accolades?.spiritEclipse),
      relicProgress: Number(migrated.accolades?.relicProgress) || 0,
      founderRelic: migrated.accolades?.founderRelic || null,
      prestige: (migrated.accolades?.prestige && typeof migrated.accolades.prestige === "object")
        ? { ...migrated.accolades.prestige }
        : {}
    },
    dailyQuests: (migrated.dailyQuests && typeof migrated.dailyQuests === "object") ? migrated.dailyQuests : base.dailyQuests,
    bossProgress: (migrated.bossProgress && typeof migrated.bossProgress === "object") ? migrated.bossProgress : { defeated: [], highScores: {} },
    studyProgress: (migrated.studyProgress && typeof migrated.studyProgress === "object") ? migrated.studyProgress : base.studyProgress,
    masteredNodes: migrated.masteredNodes && typeof migrated.masteredNodes === "object" ? migrated.masteredNodes : {},
    teacherSealedNodes: Array.isArray(migrated.teacherSealedNodes) ? migrated.teacherSealedNodes : [],
    perks: { ...base.perks, ...(migrated.perks || {}) },
    ownedCosmetics: Array.isArray(migrated.ownedCosmetics) ? migrated.ownedCosmetics : [],
    activeFrame: migrated.activeFrame || null,
    anomalies: Array.isArray(migrated.anomalies) ? migrated.anomalies : []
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
export async function restoreStudentSession(studentId, pinHash, _cohort = "VCS", grade = null) {
  if (!studentId || !pinHash) return null;
  const co = "VCS";
  const inferredGrade = normalizeGrade(grade || String(studentId).split("_")[0] || "6");
  const vault = readLocal(LOCAL_VAULT_KEY, {});
  const localMatch = (vault[`${co}:${studentId}`]?.pinHash === pinHash ? vault[`${co}:${studentId}`] : null)
    || (vault[studentId]?.pinHash === pinHash ? vault[studentId] : null);
  const ok = await initFirebase();
  if (ok) {
    try {
      const partRef = fb.fsMod.doc(fb.db, ...getPartitionedStudentDocPath(co, inferredGrade, studentId));
      const partSnap = await fb.fsMod.getDoc(partRef);
      const snap = partSnap.exists() ? partSnap : await fb.fsMod.getDoc(fb.fsMod.doc(fb.db, "students", studentId));
      if (snap.exists() && snap.data().pinHash === pinHash && snap.data().pinResetRequired !== true) {
        const data = sanitizeProfile(snap.data());
        lastSyncSnapshot = { xp: data.xp || 0, coins: data.coins || 0, ts: Date.now() };
        vault[studentId] = data;
        vault[`VCS:${studentId}`] = data;
        writeLocal(LOCAL_VAULT_KEY, vault);
        return data;
      }
    } catch { /* fallback to localMatch */ }
  }
  if (localMatch && localMatch.pinResetRequired !== true) {
    const clean = sanitizeProfile(localMatch);
    lastSyncSnapshot = { xp: clean.xp || 0, coins: clean.coins || 0, ts: Date.now() };
    return clean;
  }
  return null;
}

function createDefaultCoreDomainStats() {
  return {
    "History": { right: 0, wrong: 0, xp: 0, highestBloom: 1 },
    "Geography": { right: 0, wrong: 0, xp: 0, highestBloom: 1 },
    "Civics & Government": { right: 0, wrong: 0, xp: 0, highestBloom: 1 },
    "Economics": { right: 0, wrong: 0, xp: 0, highestBloom: 1 },
    "Inquiry & Skills": { right: 0, wrong: 0, xp: 0, highestBloom: 1 }
  };
}

function createDefaultProfile(compId, displayName, pinHash, ownerUid, grade) {
  const g = normalizeGrade(grade);
  const defaultTheme = (g === "9" || g === "10" || g === "11" || g === "12" || g === "AP") ? "obsidian-vanguard" : "vibrant-arcane";
  const today = new Date().toISOString().slice(0, 10);
  const creatures = {};
  SS_DOMAIN_IDS.forEach((id) => {
    creatures[id] = createDefaultCreatureSlot(id);
  });

  /* Keep top-level keys <= 38 (strictly within firestore.rules <= 42 limit) */
  return {
    schemaVersion: SCHOLAR_SCHEMA_VERSION,
    cohort: "VCS",
    studentId: compId,
    displayName,
    pinHash,
    pinResetRequired: false,
    ownerUid,
    grade: g,
    theme: defaultTheme,
    activeCreatureId: "geo",
    xp: 0,
    pendingXp: 0,
    coins: 0,
    streak: 1,
    lastActiveDate: today,
    activeMinutes: 0,
    accuracyHistory: { right: 0, wrong: 0 },
    domainStats: createDefaultDomainStats(),
    coreDomainStats: createDefaultCoreDomainStats(),
    gradeMastery: {},
    apProgress: {
      mcqRight: 0,
      mcqTotal: 0,
      frqsCompleted: 0,
      coursesStudied: [],
      fsrsCards: {},
      apexSkins: [],
      equippedApexSkin: null
    },
    standardsMastery: {},
    creatures,
    halos: [],
    accolades: {
      ribbons: [],
      medals: {},
      trophies: [],
      subfieldMeters: {},
      unlockedRelics: [],
      unlockedSpirits: ["sky_feline"],
      activeSpiritId: "sky_feline",
      spiritEclipse: false,
      relicProgress: 0,
      founderRelic: null
    },
    dailyQuests: {
      date: today,
      completedIds: [],
      counts: { quickChecks: 0, geoRounds: 0, primaryOrRoutine: 0 }
    },
    bossProgress: { defeated: [], highScores: {} },
    studyProgress: {
      deckBuckets: {},
      recentRuns: {},
      savedRoutines: [],
      forgedQuestions: [],
      geoMastered: [],
      geoZoneMastery: { illuminatedCountries: [], byGrade: {} }
    },
    masteredNodes: {},
    teacherSealedNodes: [],
    curriculumArchitect: false,
    perks: { streakFreeze: 1, hint5050: 2, geoPulse: 2, bossShield: 1, doubleExp: 0, sourceMagnifier: 1, bountyCharm: 0 },
    ownedCosmetics: [],
    activeFrame: null,
    legacyArchive: null,
    anomalies: [],
    updatedAt: new Date().toISOString()
  };
}

let pendingDirtyProfile = null;
const BATCH_DEBOUNCE_MS = 300000; /* 5-minute quota-saving debounce (Red-Team Patch #3) */

function stripTransientKeys(profile) {
  const clean = { ...profile };
  delete clean._justMigratedFounder;
  delete clean._streakFreezeUsed;
  delete clean.isGuest;
  return clean;
}

/* --------------------------------------------------------------------------
   OFFLINE XP/MASTERY WRITE QUEUE (localStorage + IndexedDB Mirror)
   Buffers progress during school Wi-Fi drops and flushes automatically online.
   -------------------------------------------------------------------------- */
function mirrorQueueToIdb(queue) {
  if (typeof indexedDB === "undefined") return;
  try {
    const req = indexedDB.open(OFFLINE_IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains("queue")) {
        req.result.createObjectStore("queue", { keyPath: "id" });
      }
    };
    req.onsuccess = () => {
      try {
        const db = req.result;
        const tx = db.transaction("queue", "readwrite");
        tx.objectStore("queue").put({ id: "pending", items: queue, updatedAt: Date.now() });
      } catch { /* ignore */ }
    };
  } catch { /* ignore */ }
}

export function readOfflineWriteQueue() {
  const q = readLocal(OFFLINE_QUEUE_KEY, []);
  return Array.isArray(q) ? q : [];
}

export function enqueueOfflineWrite(payload, reason = "offline_buffer") {
  if (!payload || !payload.studentId) return [];
  const queue = readOfflineWriteQueue();
  const cohort = normalizeCohort(payload.cohort || "VCS");
  const grade = normalizeGrade(payload.grade || "6");
  const entryKey = `${cohort}:${grade}:${payload.studentId}`;
  const filtered = queue.filter((item) => item.key !== entryKey);
  filtered.push({
    key: entryKey,
    cohort,
    grade,
    studentId: payload.studentId,
    reason,
    queuedAt: new Date().toISOString(),
    payload
  });
  const trimmed = filtered.slice(-30);
  writeLocal(OFFLINE_QUEUE_KEY, trimmed);
  mirrorQueueToIdb(trimmed);
  return trimmed;
}

export function getOfflineQueueStatus() {
  const queue = readOfflineWriteQueue();
  const isOnline = typeof navigator !== "undefined" ? navigator.onLine !== false : true;
  return {
    pendingCount: queue.length,
    online: isOnline && fb.online,
    browserOnline: isOnline,
    lastSyncedAt: lastOfflineFlushTs
  };
}

export async function flushOfflineWriteQueue() {
  const queue = readOfflineWriteQueue();
  if (!queue.length) return { flushed: 0, remaining: 0 };
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return { flushed: 0, remaining: queue.length };
  }
  const ok = await initFirebase({ forceRetry: true });
  if (!ok) return { flushed: 0, remaining: queue.length };

  const remaining = [];
  let flushed = 0;
  for (const item of queue) {
    try {
      const partRef = fb.fsMod.doc(fb.db, ...getPartitionedStudentDocPath(item.cohort, item.grade, item.studentId));
      await Promise.race([
        fb.fsMod.setDoc(partRef, item.payload, { merge: true }),
        new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 2500))
      ]);
      if (item.cohort === "VCS") {
        const legRef = fb.fsMod.doc(fb.db, "students", item.studentId);
        await Promise.race([
          fb.fsMod.setDoc(legRef, item.payload, { merge: true }),
          new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 2500))
        ]).catch(() => {});
      }
      flushed += 1;
    } catch {
      remaining.push(item);
    }
  }
  writeLocal(OFFLINE_QUEUE_KEY, remaining);
  mirrorQueueToIdb(remaining);
  if (flushed > 0) {
    lastOfflineFlushTs = new Date().toISOString();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("vcs:offline-queue-synced", { detail: { flushed, remaining: remaining.length } }));
    }
  }
  return { flushed, remaining: remaining.length };
}

function withNetworkTimeout(promise, ms = 2500) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("network_timeout")), ms))
  ]);
}

/**
 * Flush a single batched document write to Firestore (cohort + grade partitioned).
 * Automatically queues into localStorage/IndexedDB Offline Write Queue if offline or slow.
 */
export async function flushStudentProgress(profile, reason = "activity_complete") {
  if (!profile || !profile.studentId || profile.isGuest) return { ok: false, skipped: true };
  clearTimeout(saveTimer);
  saveTimer = null;
  pendingDirtyProfile = null;

  const cohort = normalizeCohort(profile.cohort || "VCS");
  const grade = normalizeGrade(profile.grade || "6");
  const vault = readLocal(LOCAL_VAULT_KEY, {});
  profile.updatedAt = new Date().toISOString();
  const payload = stripTransientKeys(profile);
  vault[profile.studentId] = payload;
  vault[`${cohort}:${profile.studentId}`] = payload;
  writeLocal(LOCAL_VAULT_KEY, vault);
  lastSyncSnapshot = { xp: payload.xp || 0, coins: payload.coins || 0, ts: Date.now() };

  const browserOffline = typeof navigator !== "undefined" && navigator.onLine === false;
  let ok = false;
  if (!browserOffline) {
    try {
      ok = Boolean(await withNetworkTimeout(initFirebase(), 2500));
    } catch {
      ok = false;
    }
  }
  if (!ok) {
    enqueueOfflineWrite(payload, reason);
    return { ok: true, mode: "offline_queued", queued: true, reason };
  }
  try {
    const partRef = fb.fsMod.doc(fb.db, ...getPartitionedStudentDocPath(cohort, grade, payload.studentId));
    await withNetworkTimeout(fb.fsMod.setDoc(partRef, payload, { merge: true }), 2500);
    if (cohort === "VCS") {
      const legRef = fb.fsMod.doc(fb.db, "students", payload.studentId);
      await withNetworkTimeout(fb.fsMod.setDoc(legRef, payload, { merge: true }), 2500).catch(() => {});
    }
    lastOfflineFlushTs = new Date().toISOString();
    return { ok: true, mode: "cloud", queued: false, reason };
  } catch {
    enqueueOfflineWrite(payload, reason);
    return { ok: false, mode: "offline_queued", queued: true, reason };
  }
}

/**
 * Buffer deltas locally without writing to Firestore on every click.
 * Schedules a 5-minute batched flush if no explicit completion flush fires sooner.
 */
export function bufferStudentProgress(profile) {
  if (!profile || !profile.studentId) return;
  const cohort = normalizeCohort(profile.cohort || "VCS");
  const vault = readLocal(LOCAL_VAULT_KEY, {});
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
  const clean = stripTransientKeys(profile);
  vault[profile.studentId] = clean;
  vault[`${cohort}:${profile.studentId}`] = clean;
  writeLocal(LOCAL_VAULT_KEY, vault);

  if (profile.isGuest) return;
  pendingDirtyProfile = profile;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (pendingDirtyProfile) flushStudentProgress(pendingDirtyProfile, "debounce_5m");
  }, BATCH_DEBOUNCE_MS);
}

/* Flush buffered progress on clean session exit / tab hide & drain offline queue on reconnect */
if (typeof window !== "undefined") {
  const onExitFlush = () => {
    if (pendingDirtyProfile) flushStudentProgress(pendingDirtyProfile, "session_exit");
  };
  window.addEventListener("pagehide", onExitFlush);
  window.addEventListener("online", () => {
    flushOfflineWriteQueue().catch(() => {});
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") onExitFlush();
  });
}

/* Backwards-compatible aliases */
export async function saveStudentImmediate(profile) {
  return flushStudentProgress(profile, "immediate");
}

export function saveStudentDebounced(profile) {
  return bufferStudentProgress(profile);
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

export async function flagStudentPinResetAsTeacher(studentId) {
  const id = String(studentId || "").trim().toLowerCase();
  if (!id) return { ok: false, error: "Missing student ID." };
  const vault = readLocal(LOCAL_VAULT_KEY, {});
  if (vault[id]) {
    vault[id].pinResetRequired = true;
    writeLocal(LOCAL_VAULT_KEY, vault);
  }
  const ok = await initFirebase();
  if (ok) {
    try {
      const ref = fb.fsMod.doc(fb.db, "students", id);
      await fb.fsMod.updateDoc(ref, { pinResetRequired: true });
      return { ok: true, studentId: id, mode: "cloud" };
    } catch (err) {
      return { ok: Boolean(vault[id]), studentId: id, mode: "local", error: err.message };
    }
  }
  return { ok: true, studentId: id, mode: "local" };
}

export async function resetStudentPinAsTeacher(studentId) {
  return flagStudentPinResetAsTeacher(studentId);
}
