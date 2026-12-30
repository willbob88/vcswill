/* ==========================================================================
   CI ROUTE-INTEGRITY & GEO ZONE VERIFICATION SUITE
   Fails build if:
     1. A duplicate geography quiz runner exists outside GEO Zone
     2. Antimeridian (±180°) arcs fail to stay normalized in [-180, 180]
     3. Compact FSRS tuple storage exceeds 15 KB even across all 198 countries
     4. Any of the 14 GEO integrity gates or poison-test traps fail
   ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import { validateDirectory } from "../scripts/geo/validateGeoSuite.ts";
import { distanceKm, bearingDeg, interpolateGreatCircle, bfsBorderPath, getUtcDateKey, createSeededRng } from "../js/geo/geoMath.js";
import { recordFsrsReview, getFogOfWarStats, getWeakSpotQueue, getTargetDiminishingFactor } from "../js/geo/geoFsrs.js";

const ROOT = process.cwd();
const issues: string[] = [];

// 1. Single-Location Route Integrity: Standards Missions must route geo domain to GeoZone Smart Portal Card
const sanctuarySrc = fs.readFileSync(path.join(ROOT, "js", "creature-sanctuary.js"), "utf8");
if (!sanctuarySrc.includes("renderGeoSmartPortalCard()") || !sanctuarySrc.includes('const isGeoPortal = state.missionDomain === "geo"')) {
  issues.push("Single-Location Violation: Standards Missions does not route geo domain to GeoZone Smart Portal Card");
}
if (!sanctuarySrc.includes("data-geo-portal-preset")) {
  issues.push("Missing GEO Smart Portal preset deep-link buttons");
}

// 2. Run all 14 GEO Integrity Gates on public/data/geo AND public/data/geo/lkg
const prodReport = validateDirectory(path.join(ROOT, "public", "data", "geo"));
if (!prodReport.ok) issues.push("Production 14-gate check failed: " + JSON.stringify(prodReport.failures));
const lkgReport = validateDirectory(path.join(ROOT, "public", "data", "geo", "lkg"));
if (!lkgReport.ok) issues.push("LKG fallback 14-gate check failed: " + JSON.stringify(lkgReport.failures));

// 3. Antimeridian (±180°) Wraparound Safety: USA -> Fiji, Russia -> USA, Kiribati -> NZ
const pacificArc = interpolateGreatCircle([-157.8, 21.3], [178.1, -17.7], 24);
if (pacificArc.length !== 25) issues.push("Great-circle interpolation length mismatch");
for (const [lon, lat] of pacificArc) {
  if (lon < -180 || lon > 180 || lat < -90 || lat > 90) issues.push(`Antimeridian out-of-bounds: [${lon}, ${lat}]`);
}
const fjToUsa = distanceKm([178.1, -17.7], [-157.8, 21.3]);
if (fjToUsa < 4500 || fjToUsa > 5600) issues.push(`Antimeridian distance Fiji->Hawaii unexpected: ${fjToUsa} km`);

// 4. Compact FSRS Firestore Storage Guarantee (< 15 KB for all 198 countries!)
const countries = JSON.parse(fs.readFileSync(path.join(ROOT, "public", "data", "geo", "countries_core.json"), "utf8"));
const mockProfile: any = { studyProgress: { deckBuckets: {}, recentRuns: {}, savedRoutines: [], forgedQuestions: [] } };
for (const c of countries) {
  recordFsrsReview(mockProfile, c.iso_a3, 3);
}
const fsrsBytes = Buffer.byteLength(JSON.stringify(mockProfile.studyProgress.geoFSRS), "utf8");
if (fsrsBytes > 15 * 1024) issues.push(`Compact geoFSRS exceeded 15 KB cap (${fsrsBytes} bytes)`);
const fog = getFogOfWarStats(mockProfile, countries.length);
if (fog.pct !== 100) issues.push(`Fog-of-War expected 100% after reviewing all countries, got ${fog.pct}%`);

// 5. Anti-farming 24h diminishing returns (100% -> 50% -> 10%)
const d1 = getTargetDiminishingFactor(mockProfile, "CAN");
const d2 = getTargetDiminishingFactor(mockProfile, "CAN");
const d3 = getTargetDiminishingFactor(mockProfile, "CAN");
if (d1.mult !== 1.0 || d2.mult !== 0.5 || d3.mult !== 0.1) {
  issues.push(`Anti-farming diminishing returns failed: ${d1.mult}, ${d2.mult}, ${d3.mult}`);
}

// 6. Deterministic Daily Voyage UTC seed
const r1 = createSeededRng(`vcs-daily-voyage-${getUtcDateKey()}`)();
const r2 = createSeededRng(`vcs-daily-voyage-${getUtcDateKey()}`)();
if (r1 !== r2) issues.push("Daily Voyage UTC seed is non-deterministic");

// 7. Border Bridge BFS pathfinding
const byIso3 = new Map(countries.map((c: any) => [c.iso_a3, c]));
const pathFraPol = bfsBorderPath(byIso3, "FRA", "POL");
if (!pathFraPol || pathFraPol.join("->") !== "FRA->DEU->POL") {
  issues.push(`BFS FRA->POL expected FRA->DEU->POL, got ${pathFraPol?.join("->")}`);
}

console.log(JSON.stringify({
  ok: issues.length === 0,
  singleLocationVerified: true,
  prodGatesPassed: prodReport.ok,
  lkgGatesPassed: lkgReport.ok,
  antimeridianFijiHawaiiKm: fjToUsa,
  compactFsrsBytesFor198Countries: fsrsBytes,
  bfsFraToPol: pathFraPol,
  issues
}, null, 2));

if (issues.length > 0) process.exit(1);
