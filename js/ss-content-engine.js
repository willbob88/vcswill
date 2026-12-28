/* ==========================================================================
   VERMONT CREATURE SCHOOL — LAZY STATIC CDN LOADER & FRESHNESS ALGORITHM
   - Zero Firestore curriculum reads: lazy-loads public/data/manifest.json
     (< 50 KB) and sharded public/data/{domain_id}/{mode}.json (< 250 KB gz)
   - Non-destructive referential integrity: hides status:"archived" from new
     draws while keeping archived item_ids resolvable for historical logs
   - Freshness Scoring Algorithm: prioritizes unseen items, penalizes recently
     served items with exponential decay, aligns to grade_bands & Bloom depth
   ========================================================================== */

const FRESHNESS_STORE_KEY = "vcs_ss_freshness_v1";
const MANIFEST_URL = "./public/data/manifest.json";

let manifestPromise = null;
const shardCache = new Map();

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

export async function loadContentManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch(MANIFEST_URL)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
  }
  return manifestPromise;
}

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

/**
 * Resolves any item_id—including status:"archived"—so student Trophy Rooms
 * and historical accuracy logs never break (Non-Destructive Referential Integrity).
 */
export async function lookupItemById(domainId, mode, itemId) {
  const items = await loadShard(domainId, mode);
  return items.find((it) => it.item_id === itemId) || null;
}

/**
 * Computes Freshness Priority Score for a published canonical item.
 */
export function scoreItemFreshness(item, { grade = "6", targetBloom = null, weakTopicId = null, log = null } = {}) {
  const history = (log || readFreshnessLog())[item.item_id];
  const baseFreshness = Number(item.freshness?.freshness_score ?? 100);
  let score = baseFreshness * 0.4;

  /* 1. Unseen / Recency Decay */
  if (!history) {
    score += 45;
  } else {
    const hoursAgo = (Date.now() - (history.lastServedAt || 0)) / 3600000;
    if (hoursAgo < 12) score -= 50;
    else if (hoursAgo < 72) score -= 25;
    score -= Math.min(35, (history.count || 0) * 10);
  }

  /* 2. Grade-Band Fit */
  const gNum = Number(grade);
  const bands = Array.isArray(item.grade_bands) ? item.grade_bands : [];
  if (Number.isFinite(gNum) && bands.includes(gNum)) {
    score += 25;
  } else if (Number.isFinite(gNum) && bands.some((b) => Math.abs(b - gNum) <= 2)) {
    score += 10;
  }

  /* 3. Bloom & Needs-Work Topic Alignment */
  if (targetBloom && Number(item.bloom_level) === Number(targetBloom)) score += 15;
  if (weakTopicId && item.topic_id === weakTopicId) score += 20;

  /* Small jitter for variety among equally fresh items */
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

/**
 * Draws the freshest N published items for a domain + mode using the
 * Freshness Algorithm. Archived & needs_review items are strictly excluded.
 */
export async function drawFreshItems(domainId, mode, { count = 5, grade = "6", targetBloom = null, weakTopicId = null } = {}) {
  const raw = await loadShard(domainId, mode);
  const published = raw.filter((it) => it.status === "published");
  if (!published.length) return [];

  const log = readFreshnessLog();
  const ranked = published
    .map((item) => ({ item, score: scoreItemFreshness(item, { grade, targetBloom, weakTopicId, log }) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((entry) => shuffleChoicesInPayload(entry.item));

  return ranked;
}
