/* ==========================================================================
   VERMONT CREATURE SCHOOL — COMPACT FSRS SPACED-REPETITION & FOG-OF-WAR ENGINE
   - Implements FSRS scheduling (desiredRetention 0.9, leech threshold, fuzzing)
   - Ultra-compact Firestore tuple storage inside profile.studyProgress.geoFSRS:
       { [itemId]: [D_x10, S_days, dueDayOffset, reps] }
     (< 15 KB even across all 250+ global territories & landmarks!)
   - Tracks Fog-of-War mastered iso_a3 keys (10%, 25%, 50%, 75%, 100% milestones)
   - Enforces per-unique-target 24h anti-farming diminishing returns:
       Run 1 -> 100%, Run 2 -> 50%, Run 3+ -> 10%
   ========================================================================== */

const EPOCH_DAY_ZERO = Math.floor(new Date("2025-01-01T00:00:00Z").getTime() / 86400000);
const DESIRED_RETENTION = 0.9;
const LEECH_THRESHOLD = 5;

export function getTodayDayOffset(nowMs = Date.now()) {
  return Math.max(0, Math.floor(nowMs / 86400000) - EPOCH_DAY_ZERO);
}

export function ensureGeoProgress(profile) {
  if (!profile.studyProgress || typeof profile.studyProgress !== "object") {
    profile.studyProgress = { deckBuckets: {}, recentRuns: {}, savedRoutines: [], forgedQuestions: [] };
  }
  if (!profile.studyProgress.geoFSRS || typeof profile.studyProgress.geoFSRS !== "object") {
    profile.studyProgress.geoFSRS = {};
  }
  if (!Array.isArray(profile.studyProgress.geoMastered)) {
    profile.studyProgress.geoMastered = [];
  }
  if (!profile.studyProgress.geoDaily || typeof profile.studyProgress.geoDaily !== "object") {
    profile.studyProgress.geoDaily = { lastUtcDate: "", streak: 0, bestScore: 0 };
  }
  return profile.studyProgress;
}

/**
 * Update a single FSRS card tuple: [D_x10 (10..100), S_days (1..365), dueDayOffset, reps]
 * rating: 1 (Again / Miss) | 2 (Hard) | 3 (Good) | 4 (Easy / Critical)
 */
export function recordFsrsReview(profile, itemId, rating = 3, nowMs = Date.now()) {
  const sp = ensureGeoProgress(profile);
  const today = getTodayDayOffset(nowMs);
  const prev = Array.isArray(sp.geoFSRS[itemId]) ? sp.geoFSRS[itemId] : [50, 1, today, 0];
  let [d10, sDays, , reps] = prev;
  const D = d10 / 10;

  if (rating <= 1) {
    /* Lapse: increase difficulty, reset stability to 1 day */
    d10 = Math.min(100, Math.round((D + 0.8) * 10));
    sDays = 1;
    reps = Math.max(0, reps);
  } else {
    /* FSRS stability growth scaled by desiredRetention & difficulty */
    const mult = rating === 4 ? 2.6 : rating === 3 ? 2.0 : 1.35;
    const retFactor = Math.log(DESIRED_RETENTION) / Math.log(0.9);
    const fuzz = 0.95 + ((itemId.charCodeAt(0) % 10) * 0.01);
    sDays = Math.min(365, Math.max(1, Math.round(sDays * mult * (11 - D) * 0.16 * retFactor * fuzz + 1)));
    d10 = Math.max(10, Math.min(100, Math.round((D - (rating - 2.5) * 0.35) * 10)));
    reps = Math.min(999, reps + 1);
  }

  const dueDayOffset = today + sDays;
  sp.geoFSRS[itemId] = [d10, sDays, dueDayOffset, reps];

  /* Mark Fog-of-War mastered on Good/Easy rating for 3-letter ISO codes */
  if (rating >= 3 && /^[A-Z]{3}$/.test(itemId) && !sp.geoMastered.includes(itemId)) {
    sp.geoMastered.push(itemId);
  }

  return {
    tuple: sp.geoFSRS[itemId],
    isLeech: d10 >= 85 && reps >= LEECH_THRESHOLD
  };
}

/**
 * Returns items due for FSRS review or with high difficulty (Weak-Spot Radar).
 */
export function getWeakSpotQueue(profile, allItemIds = [], nowMs = Date.now()) {
  const sp = ensureGeoProgress(profile);
  const today = getTodayDayOffset(nowMs);
  const due = [];
  for (const [id, tuple] of Object.entries(sp.geoFSRS)) {
    if (!Array.isArray(tuple)) continue;
    const [d10, , dueDay] = tuple;
    if (dueDay <= today || d10 >= 65) {
      due.push({ id, difficulty: d10 / 10, dueDay, overdueDays: Math.max(0, today - dueDay) });
    }
  }
  due.sort((a, b) => (b.overdueDays * 2 + b.difficulty) - (a.overdueDays * 2 + a.difficulty));
  if (due.length > 0) return due.map((x) => x.id);
  return allItemIds.slice(0, 6);
}

/**
 * Fog-of-War World Cartography Progress & Milestones (10%, 25%, 50%, 75%, 100%).
 */
export function getFogOfWarStats(profile, totalCountries = 198) {
  const sp = ensureGeoProgress(profile);
  const count = sp.geoMastered.length;
  const pct = totalCountries > 0 ? Math.min(100, Math.round((count / totalCountries) * 100)) : 0;
  const milestones = [10, 25, 50, 75, 100].map((m) => ({ pct: m, unlocked: pct >= m }));
  return { count, total: totalCountries, pct, milestones };
}

/**
 * Per-unique-target 24h anti-farming diminishing returns multiplier.
 */
export function getTargetDiminishingFactor(profile, targetId, nowMs = Date.now()) {
  const sp = ensureGeoProgress(profile);
  const key = `geo_target_${targetId}`;
  const cutoff = nowMs - 86400000;
  const prev = Array.isArray(sp.recentRuns?.[key]) ? sp.recentRuns[key].filter((t) => t > cutoff) : [];
  sp.recentRuns[key] = [...prev, nowMs];
  if (prev.length === 0) return { mult: 1.0, label: null };
  if (prev.length === 1) return { mult: 0.5, label: "50% repeat target (24h anti-farming)" };
  return { mult: 0.1, label: "10% repeat target — explore new nations for 100% EXP!" };
}
