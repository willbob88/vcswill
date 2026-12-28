/* ==========================================================================
   VERMONT CREATURE SCHOOL — GEODESIC, ANTIMERIDIAN & GRAPH MATH ENGINE
   - Haversine great-circle distance (km / mi)
   - True initial spherical bearing (0..360°) & angular variance
   - Antimeridian (±180°) safe longitude normalization & spherical SLERP
     great-circle interpolation (Pacific arcs never cut across Europe/Africa!)
   - Exact BFS shortest land-border chain for Border Bridge
   - Deterministic UTC daily PRNG seed for shared class Daily Voyage
   - Perceptual OKLCH thermal gradient helper for Heat-Globe Deduction
   ========================================================================== */

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const EARTH_KM = 6371.0088;

export function normalizeLon(lon) {
  let l = Number(lon) || 0;
  while (l > 180) l -= 360;
  while (l < -180) l += 360;
  return l;
}

export function distanceKm(coordA, coordB) {
  const [lon1, lat1] = coordA;
  const [lon2, lat2] = coordB;
  const dLat = (lat2 - lat1) * RAD;
  const dLon = normalizeLon(lon2 - lon1) * RAD;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * EARTH_KM * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a))));
}

export function kmToMiles(km) {
  return Math.round((Number(km) || 0) * 0.621371);
}

export function bearingDeg(coordA, coordB) {
  const [lon1, lat1] = coordA;
  const [lon2, lat2] = coordB;
  const phi1 = lat1 * RAD;
  const phi2 = lat2 * RAD;
  const dLam = normalizeLon(lon2 - lon1) * RAD;
  const y = Math.sin(dLam) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLam);
  return Math.round((Math.atan2(y, x) * DEG + 360) % 360);
}

export function bearingVarianceDeg(guessDeg, targetDeg) {
  const diff = Math.abs(((guessDeg - targetDeg + 540) % 360) - 180);
  return Math.round(diff);
}

export function bearingToArrow(deg) {
  const dirs = ["⬆️ N", "↗️ NE", "➡️ E", "↘️ SE", "⬇️ S", "↙️ SW", "⬅️ W", "↖️ NW"];
  return dirs[Math.round(((deg % 360) / 45)) % 8];
}

/**
 * Antimeridian-safe great-circle spherical interpolation (SLERP).
 * Returns an array of [lon, lat] points normalized to [-180, 180] following
 * the true shortest geodesic path (including across ±180° Pacific).
 */
export function interpolateGreatCircle(coordA, coordB, steps = 28) {
  const [lon1, lat1] = [normalizeLon(coordA[0]) * RAD, coordA[1] * RAD];
  const [lon2, lat2] = [normalizeLon(coordB[0]) * RAD, coordB[1] * RAD];
  const x1 = Math.cos(lat1) * Math.cos(lon1), y1 = Math.cos(lat1) * Math.sin(lon1), z1 = Math.sin(lat1);
  const x2 = Math.cos(lat2) * Math.cos(lon2), y2 = Math.cos(lat2) * Math.sin(lon2), z2 = Math.sin(lat2);
  const dot = Math.max(-1, Math.min(1, x1 * x2 + y1 * y2 + z1 * z2));
  const omega = Math.acos(dot);
  const sinO = Math.sin(omega);
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let x, y, z;
    if (sinO < 1e-5) {
      x = x1 + (x2 - x1) * t;
      y = y1 + (y2 - y1) * t;
      z = z1 + (z2 - z1) * t;
    } else {
      const a = Math.sin((1 - t) * omega) / sinO;
      const b = Math.sin(t * omega) / sinO;
      x = a * x1 + b * x2;
      y = a * y1 + b * y2;
      z = a * z1 + b * z2;
    }
    const lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * DEG;
    const lon = normalizeLon(Math.atan2(y, x) * DEG);
    pts.push([Number(lon.toFixed(2)), Number(lat.toFixed(2))]);
  }
  return pts;
}

/**
 * Exact BFS shortest land-border path on countries_core adjacency graph.
 */
export function bfsBorderPath(byIso3, startIso3, endIso3) {
  if (!byIso3 || !byIso3.has(startIso3) || !byIso3.has(endIso3)) return null;
  if (startIso3 === endIso3) return [startIso3];
  const q = [[startIso3]];
  const seen = new Set([startIso3]);
  while (q.length) {
    const path = q.shift();
    const cur = byIso3.get(path[path.length - 1]);
    for (const nb of cur?.borders || []) {
      if (nb === endIso3) return [...path, nb];
      if (!seen.has(nb) && byIso3.has(nb)) {
        seen.add(nb);
        q.push([...path, nb]);
      }
    }
  }
  return null;
}

/**
 * Perceptual OKLCH thermal color for Heat-Globe Deduction:
 * deep indigo (cold > 10,000km) -> violet -> amber -> blazing coral-gold (hot < 600km)
 */
export function heatColorOklch(distKm) {
  const t = Math.max(0, Math.min(1, 1 - distKm / 12000));
  if (t >= 0.92) return "oklch(84% 0.21 68)";  // blazing coral-gold
  if (t >= 0.78) return "oklch(75% 0.20 35)";  // hot ember orange
  if (t >= 0.58) return "oklch(72% 0.16 62)";  // warm amber
  if (t >= 0.35) return "oklch(58% 0.14 310)"; // cool violet
  return "oklch(38% 0.10 258)";                // deep indigo cold
}

/**
 * Deterministic UTC Daily Voyage seed + seeded PRNG (Mulberry32).
 */
export function getUtcDateKey(dateObj = new Date()) {
  return dateObj.toISOString().slice(0, 10);
}

export function createSeededRng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function next() {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function matchMatrixRule(country, rule) {
  if (!country || !rule) return false;
  if (rule.field === "continent") return country.continent === rule.value;
  if (rule.field === "landlocked") return Boolean(country.landlocked) === Boolean(rule.value);
  if (rule.field === "island") return Boolean(country.island) === Boolean(rule.value);
  if (rule.field === "borders_gte") return (country.borders || []).length >= rule.value;
  if (rule.field === "area_gte") return Number(country.area_km2 || 0) >= rule.value;
  if (rule.field === "flag_color") return (country.flag_colors || []).includes(rule.value);
  return false;
}
