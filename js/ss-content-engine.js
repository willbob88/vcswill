/* ==========================================================================
   VERMONT CREATURE SCHOOL — SHARDED MANIFEST & INDEXEDDB CACHE ENGINE (V2)
   - Zero startup bulk loading: lazy-loads /public/data/manifest.json and
     individual Grades 6-12, 10 AP Course, Skills (Project Zero), Standards
     Registry, and Legacy ID Map shards on demand.
   - IndexedDB Caching with automatic schemaVersion + per-shard SHA-256 hash
     invalidation (gracefully falls back to in-memory cache when IDB unavailable).
   - Preserves 100% of legacy exports (loadShard, drawFreshItems, drawQuizArchiveItems,
     lookupItemById, markItemServed) + adds runtime legacyIdMap resolution.
   ========================================================================== */

const FRESHNESS_STORE_KEY = "vcs_ss_freshness_v1";
const MANIFEST_URL = "./public/data/manifest.json";
const IDB_NAME = "vcswill_universal_shards_v2";
const IDB_STORE = "shards";
const IDB_VERSION = 1;

let manifestPromise = null;
const shardCache = new Map();
const quizShardCache = new Map();
const universalMemCache = new Map();
let idbPromise = null;

const cacheStats = {
  schemaVersion: null,
  idbAvailable: typeof indexedDB !== "undefined",
  idbHits: 0,
  networkFetches: 0,
  invalidations: 0,
  loadedShards: []
};

/* --------------------------------------------------------------------------
   INDEXEDDB PERSISTENT SHARD CACHE (Chromebook-Safe, Zero Blocking)
   -------------------------------------------------------------------------- */
function openShardDb() {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  if (idbPromise) return idbPromise;
  idbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: "key" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return idbPromise;
}

async function idbGet(key) {
  const db = await openShardDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPut(record) {
  const db = await openShardDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export async function clearUniversalShardCache() {
  universalMemCache.clear();
  manifestPromise = null;
  const db = await openShardDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function getCacheDiagnostics() {
  return {
    ...cacheStats,
    indexedDbSupported: cacheStats.idbAvailable,
    memoryShardCount: universalMemCache.size,
    memCachedKeys: Array.from(universalMemCache.keys())
  };
}

/* --------------------------------------------------------------------------
   FRESHNESS LOG
   -------------------------------------------------------------------------- */
function readFreshnessLog() {
  try { return JSON.parse(localStorage.getItem(FRESHNESS_STORE_KEY) || "{}"); } catch { return {}; }
}

function writeFreshnessLog(obj) {
  try { localStorage.setItem(FRESHNESS_STORE_KEY, JSON.stringify(obj)); } catch { /* ignore */ }
}

export function markItemServed(itemId) {
  if (!itemId) return;
  const log = readFreshnessLog();
  const prev = log[itemId] || { count: 0, lastServedAt: 0 };
  log[itemId] = { count: prev.count + 1, lastServedAt: Date.now() };
  writeFreshnessLog(log);
}

/* --------------------------------------------------------------------------
   MANIFEST & UNIVERSAL SHARD LAZY-LOADER (SCHEMA + SHA-256 INVALIDATION)
   -------------------------------------------------------------------------- */
export async function loadContentManifest({ forceReload = false } = {}) {
  if (forceReload) manifestPromise = null;
  if (!manifestPromise) {
    manifestPromise = fetch(MANIFEST_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((doc) => {
        if (doc) cacheStats.schemaVersion = doc.schemaVersion || doc.schema_version || "2.0.0";
        return doc;
      })
      .catch(() => null);
  }
  return manifestPromise;
}

function defaultPathForKey(shardKey) {
  if (shardKey.startsWith("grade-")) return `public/data/grades/${shardKey}.json`;
  if (shardKey.startsWith("ap-")) return `public/data/ap/${shardKey}.json`;
  if (shardKey === "project-zero") return "public/data/skills/project-zero.json";
  if (shardKey === "standards-registry") return "public/data/standards/standards-registry.json";
  if (shardKey === "legacyIdMap") return "public/data/legacyIdMap.json";
  return `public/data/${shardKey}.json`;
}

/**
 * Lazy-loads any universal shard governed by manifest.json schemaVersion & sha256.
 * Automatically invalidates stale IndexedDB entries when schemaVersion or sha256 changes.
 */
export async function loadUniversalShard(shardKey, { forceReload = false } = {}) {
  if (!forceReload && universalMemCache.has(shardKey)) {
    return universalMemCache.get(shardKey);
  }

  const loader = (async () => {
    const manifest = await loadContentManifest();
    const schemaVersion = manifest?.schemaVersion || manifest?.schema_version || "2.0.0";
    const entry = (manifest?.universal_shards || []).find((s) => s.key === shardKey) || null;
    const expectedHash = entry?.sha256 || null;
    const relPath = entry?.path || defaultPathForKey(shardKey);

    /* 1. Check IndexedDB cache with schemaVersion + SHA-256 verification */
    if (!forceReload) {
      const cached = await idbGet(shardKey);
      if (cached && cached.data) {
        const versionOk = cached.schemaVersion === schemaVersion;
        const hashOk = !expectedHash || cached.sha256 === expectedHash;
        if (versionOk && hashOk) {
          cacheStats.idbHits += 1;
          if (!cacheStats.loadedShards.includes(shardKey)) cacheStats.loadedShards.push(shardKey);
          return cached.data;
        }
        cacheStats.invalidations += 1;
      }
    }

    /* 2. Fetch fresh static JSON shard */
    try {
      const res = await fetch(`./${relPath}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      cacheStats.networkFetches += 1;
      if (!cacheStats.loadedShards.includes(shardKey)) cacheStats.loadedShards.push(shardKey);
      await idbPut({
        key: shardKey,
        path: relPath,
        schemaVersion,
        sha256: expectedHash || "unhashed",
        cachedAt: Date.now(),
        data
      });
      return data;
    } catch {
      /* Offline resilience: fall back to stale IDB entry if network failed */
      const stale = await idbGet(shardKey);
      return stale?.data || null;
    }
  })();

  universalMemCache.set(shardKey, loader);
  return loader;
}

export async function loadGradeShard(grade) {
  const g = String(grade || "6").replace(/[^0-9]/g, "");
  const cleanGrade = ["6", "7", "8", "9", "10", "11", "12"].includes(g) ? g : "6";
  return loadUniversalShard(`grade-${cleanGrade}`);
}

export async function loadApCourseShard(courseId) {
  return loadUniversalShard(courseId);
}

export async function loadProjectZeroShard() {
  return loadUniversalShard("project-zero");
}

export async function loadStandardsRegistryShard() {
  return loadUniversalShard("standards-registry");
}

export async function loadLegacyIdMap() {
  return loadUniversalShard("legacyIdMap");
}

/**
 * Runtime legacyIdMap resolver: resolves legacy VCS quiz IDs, skill node IDs,
 * creature IDs (e.g. "sovereign-sphinx" -> "geo"), routine IDs, and deck IDs
 * so existing student Firestore/localStorage progress never breaks.
 */
export async function resolveLegacyId(legacyId) {
  if (!legacyId) return null;
  const map = await loadLegacyIdMap();
  if (!map) return null;
  if (map.items?.[legacyId]) return { type: "item", ...map.items[legacyId] };
  if (map.creatures?.[legacyId]) return { type: "creature", universalId: map.creatures[legacyId] };
  if (map.skillNodes?.[legacyId]) return { type: "skillNode", ...map.skillNodes[legacyId] };
  if (map.routines?.[legacyId]) return { type: "routine", ...map.routines[legacyId] };
  if (map.decks?.[legacyId]) return { type: "deck", universalId: map.decks[legacyId] };
  if (map.bosses?.[legacyId]) return { type: "boss", ...map.bosses[legacyId] };
  return null;
}

function shuffleChoicesItem(item) {
  if (!Array.isArray(item.choices) || item.choices.length < 2) return item;
  const indexed = item.choices.map((text, idx) => ({ text, ok: idx === Number(item.answerIndex) }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    ...item,
    choices: indexed.map((x) => x.text),
    answerIndex: Math.max(0, indexed.findIndex((x) => x.ok))
  };
}

/**
 * Draws fresh, overlay-aware items from a lazy-loaded Grade 6-12 shard.
 * Supports filtering by core domain ("History", "Geography", "Civics & Government",
 * "Economics", "Inquiry & Skills"), legacy_domain_id, format ("mcq", "stimulus_mcq",
 * "flashcard"), and School Overlay ("VCS" vs "NATIONAL").
 */
export async function drawUniversalGradeItems(grade, {
  coreDomain = null,
  legacyDomainId = null,
  format = null,
  formats = null,
  overlayMode = "NATIONAL",
  bloomsLevel = null,
  count = 5
} = {}) {
  const doc = await loadGradeShard(grade);
  const items = Array.isArray(doc?.items) ? doc.items : [];
  if (!items.length) return [];

  let pool = items.filter((it) => {
    if (format && it.format !== format) return false;
    if (Array.isArray(formats) && formats.length && !formats.includes(it.format)) return false;
    if (coreDomain && coreDomain !== "All" && it.domain !== coreDomain) return false;
    if (legacyDomainId && legacyDomainId !== "All" && it.legacy_domain_id !== legacyDomainId) return false;
    return true;
  });

  if (overlayMode === "VCS") {
    const vcsOnly = pool.filter((it) => (it.overlay_tags || []).includes("VCS"));
    if (vcsOnly.length >= Math.min(3, count)) pool = vcsOnly;
  } else if (overlayMode === "NATIONAL") {
    const nationalOnly = pool.filter((it) => !(it.overlay_tags || []).includes("VCS"));
    if (nationalOnly.length >= Math.min(3, count)) pool = nationalOnly;
  }

  if (bloomsLevel) {
    const blMatch = pool.filter((it) => Number(it.blooms_level) === Number(bloomsLevel));
    if (blMatch.length) pool = blMatch;
  }

  if (!pool.length) {
    /* Soft fallback to format-filtered items within the same grade shard */
    pool = items.filter((it) => (!format || it.format === format) && (!Array.isArray(formats) || !formats.length || formats.includes(it.format)));
  }

  const log = readFreshnessLog();
  return pool
    .map((it) => {
      const hist = log[it.id];
      let score = hist ? Math.max(0, 60 - (hist.count || 0) * 15) : 100;
      if (overlayMode === "VCS" && (it.overlay_tags || []).includes("VCS")) score += 18;
      score += Math.random() * 10;
      return { it, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ it }) => shuffleChoicesItem(it));
}

/* --------------------------------------------------------------------------
   BACKWARD-COMPATIBLE LEGACY SHARD LOADERS (ZERO BREAKING CHANGES)
   -------------------------------------------------------------------------- */
export async function loadShard(domainId, mode) {
  const key = `${domainId}/${mode}`;
  if (shardCache.has(key)) return shardCache.get(key);
  const promise = fetch(`./public/data/${domainId}/${mode}.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((doc) => (doc && Array.isArray(doc.items) ? doc.items : []))
    .catch(() => []);
  shardCache.set(key, promise);
  return promise;
}

export async function lookupItemById(domainId, mode, itemId) {
  const items = await loadShard(domainId, mode);
  const direct = items.find((it) => it.item_id === itemId);
  if (direct) return direct;
  const resolved = await resolveLegacyId(itemId);
  if (resolved?.shard && resolved.shard.includes("/grades/")) {
    const g = resolved.shard.match(/grade-(\d+)\.json/)?.[1];
    if (g) {
      const gDoc = await loadGradeShard(g);
      return (gDoc?.items || []).find((x) => x.id === resolved.universalId) || null;
    }
  }
  return null;
}

export function scoreItemFreshness(item, { grade = "6", targetBloom = null, weakTopicId = null, log = null } = {}) {
  const id = item.item_id || item.id;
  const history = (log || readFreshnessLog())[id];
  const baseFreshness = Number(item.freshness?.freshness_score ?? 100);
  let score = baseFreshness * 0.4;

  if (!history) {
    score += 45;
  } else {
    const hoursAgo = (Date.now() - (history.lastServedAt || 0)) / 3600000;
    if (hoursAgo < 12) score -= 50;
    else if (hoursAgo < 72) score -= 25;
    score -= Math.min(35, (history.count || 0) * 10);
  }

  const gNum = Number(grade);
  const bands = Array.isArray(item.grade_bands) ? item.grade_bands : (item.grade_levels || []).map(Number);
  if (Number.isFinite(gNum) && bands.includes(gNum)) score += 25;
  else if (Number.isFinite(gNum) && bands.some((b) => Math.abs(b - gNum) <= 2)) score += 10;

  if (targetBloom && Number(item.bloom_level ?? item.blooms_level) === Number(targetBloom)) score += 15;
  if (weakTopicId && item.topic_id === weakTopicId) score += 20;

  score += Math.random() * 8;
  return score;
}

function shuffleChoicesInPayload(item) {
  const payload = item.payload || {};
  if (!Array.isArray(payload.choices)) return item;
  const indexed = payload.choices.map((text, idx) => ({ text, ok: idx === Number(payload.answerIndex) }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    ...item,
    payload: {
      ...payload,
      choices: indexed.map((x) => x.text),
      answerIndex: Math.max(0, indexed.findIndex((x) => x.ok))
    }
  };
}

export async function drawFreshItems(domainId, mode, { count = 5, grade = "6", targetBloom = null, weakTopicId = null } = {}) {
  const raw = await loadShard(domainId, mode);
  const published = raw.filter((it) => it.status === "published");
  if (!published.length) return [];

  const log = readFreshnessLog();
  return published
    .map((item) => ({ item, score: scoreItemFreshness(item, { grade, targetBloom, weakTopicId, log }) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((entry) => shuffleChoicesInPayload(entry.item));
}

export async function loadQuizShard(domainId) {
  if (quizShardCache.has(domainId)) return quizShardCache.get(domainId);
  const p = fetch(`./public/data/quizzes/${domainId}.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((doc) => (doc && Array.isArray(doc.items) ? doc.items : []))
    .catch(() => []);
  quizShardCache.set(domainId, p);
  return p;
}

export async function drawQuizArchiveItems(domainId, { count = 5, grade = "6", challengeMode = false } = {}) {
  const raw = await loadQuizShard(domainId);
  if (!raw.length) return [];
  const gNum = Number(grade);
  const pool = challengeMode
    ? raw
    : raw.filter((q) => !Number.isFinite(gNum) || (q.grade_bands || []).includes(gNum));
  const eligible = pool.length >= 3 ? pool : raw;
  const log = readFreshnessLog();

  return eligible
    .map((q) => {
      const hist = log[q.id];
      let score = hist ? Math.max(0, 60 - (hist.count || 0) * 15) : 100;
      if (challengeMode && Number.isFinite(gNum) && !(q.grade_bands || []).includes(gNum)) score += 20;
      score += Math.random() * 10;
      return { q, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ q }) => shuffleChoicesItem(q));
}
