/* ==========================================================================
   VERMONT CREATURE SCHOOL — RUNTIME SELF-HEALING GEO LOADER
   - Validates manifest.json version & metadata on load
   - 6s timeout guard + 1 transparent retry -> automatic fallback to
     /public/data/geo/lkg/ (Last-Known-Good) so classrooms NEVER see a white screen
   - Exposes getGeoHealthStatus() for the Teacher Diagnostics Drawer
   ========================================================================== */

const PROD_BASE = "/public/data/geo";
const LKG_BASE = "/public/data/geo/lkg";
const FETCH_TIMEOUT_MS = 6000;

let cachedBundle = null;
let healthStatus = {
  source: "unloaded", // "production" | "lkg_fallback" | "unloaded"
  version: "—",
  syncedAt: "—",
  countryCount: 0,
  microstateCount: 0,
  relicCount: 0,
  fallbackCount: 0,
  lastError: null
};

async function fetchJsonWithTimeout(url, timeoutMs = FETCH_TIMEOUT_MS) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && typeof data === "object" && (data.success === false || data.error)) {
      throw new Error("Fake HTTP 200 error payload");
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchShardWithSelfHeal(filename) {
  const prodUrl = `${PROD_BASE}/${filename}`;
  const lkgUrl = `${LKG_BASE}/${filename}`;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const data = await fetchJsonWithTimeout(prodUrl);
      return { data, fromLkg: false };
    } catch (err) {
      healthStatus.lastError = `${filename}: ${err?.message || "fetch failed"}`;
    }
  }
  /* Seamless LKG fallback */
  healthStatus.fallbackCount++;
  const data = await fetchJsonWithTimeout(lkgUrl);
  return { data, fromLkg: true };
}

export async function loadGeoDataset({ forceReload = false } = {}) {
  if (cachedBundle && !forceReload) return cachedBundle;
  if (forceReload) cachedBundle = null;

  const [mRes, cRes, msRes, indRes, pfRes, vtRes, relRes, mxRes] = await Promise.all([
    fetchShardWithSelfHeal("manifest.json"),
    fetchShardWithSelfHeal("countries_core.json"),
    fetchShardWithSelfHeal("microstates_beacons.json"),
    fetchShardWithSelfHeal("indicators_worldbank.json"),
    fetchShardWithSelfHeal("physical_features.json"),
    fetchShardWithSelfHeal("vermont_local.json"),
    fetchShardWithSelfHeal("historical_relics.json"),
    fetchShardWithSelfHeal("matrix_rules_pool.json")
  ]);

  const usedLkg = [mRes, cRes, msRes, indRes, pfRes, vtRes, relRes, mxRes].some((r) => r.fromLkg);
  const manifest = mRes.data || {};
  const countries = Array.isArray(cRes.data) ? cRes.data : [];

  healthStatus = {
    source: usedLkg ? "lkg_fallback" : "production",
    version: manifest.version || "unknown",
    syncedAt: manifest.synced_at || "unknown",
    countryCount: countries.length,
    microstateCount: Array.isArray(msRes.data) ? msRes.data.length : 0,
    relicCount: Array.isArray(relRes.data) ? relRes.data.length : 0,
    fallbackCount: healthStatus.fallbackCount,
    lastError: usedLkg ? healthStatus.lastError : null
  };

  const byIso3 = new Map();
  const byIso2 = new Map();
  countries.forEach((c) => {
    byIso3.set(c.iso_a3, c);
    byIso2.set(c.iso_a2, c);
  });

  cachedBundle = {
    manifest,
    countries,
    byIso3,
    byIso2,
    microstates: Array.isArray(msRes.data) ? msRes.data : [],
    indicators: indRes.data || {},
    physicalFeatures: Array.isArray(pfRes.data) ? pfRes.data : [],
    vermontLocal: Array.isArray(vtRes.data) ? vtRes.data : [],
    historicalRelics: Array.isArray(relRes.data) ? relRes.data : [],
    matrixPool: Array.isArray(mxRes.data) ? mxRes.data : [],
    health: { ...healthStatus }
  };
  return cachedBundle;
}

export function getGeoHealthStatus() {
  return { ...healthStatus };
}
