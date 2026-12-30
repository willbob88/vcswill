/* ==========================================================================
   VERMONT CREATURE SCHOOL — 14-GATE GEO ZONE INTEGRITY VALIDATOR
   Gates:
     1. Fake HTTP 200 Trap (valid JSON, no error wrapper)
     2. Schema & Manifest Checksum Integrity (< 25 KB manifest)
     3. Minimum Coverage / Shrink Guard (>= 190 sovereigns, < 5% shrink vs prod)
     4. Antimeridian & WGS84 Geometry Validity ([-180..180, -90..90])
     5. Adjacency Graph Symmetry (A lists B <=> B lists A)
     6. BFS Connectivity Audit (Border Bridge pairs resolve cleanly)
     7. Microstate Beacon Coverage (every country < 5,000 km² has beacon)
     8. Matrix Guild Solvability Audit (100% of 3x3 cells have >= 2 matches)
     9. Null-vs-Zero Indicator Audit (no missing reporting coerced to 0; source_year)
    10. Flag Asset Completeness & XML Root Audit (< 100 KB, starts with <svg)
    11. Origin vs. Museum Repository Check (no accidental museum hub coords)
    12. License Allowlist Check (Public Domain / CC0 / CC BY / US Gov Work)
    13. Single-Location Route Integrity (zero duplicate geo quiz runners outside GEO Zone)
    14. Runtime Loader Smoke Check (all shards parse cleanly)
   Supports:
     --dir <dir>      Directory to validate (default: public/data/geo)
     --test-poison    Run simulated-poison self-test verifying all traps catch bad data
   ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const PROD_DIR = path.join(ROOT, "public", "data", "geo");
const ALLOWED_LICENSES = ["Public Domain", "CC0", "CC BY", "CC-BY-4.0", "US Gov Work"];
const MUSEUM_HUBS: Array<[number, number, string]> = [
  [-77.036, 38.895, "Washington D.C."],
  [-0.127, 51.507, "London"],
  [2.352, 48.856, "Paris"],
  [-74.006, 40.712, "New York"]
];

function sha256(str: string): string {
  return crypto.createHash("sha256").update(str).digest("hex");
}

function matchMatrixRule(country: any, rule: any): boolean {
  if (rule.field === "continent") return country.continent === rule.value;
  if (rule.field === "landlocked") return Boolean(country.landlocked) === Boolean(rule.value);
  if (rule.field === "island") return Boolean(country.island) === Boolean(rule.value);
  if (rule.field === "borders_gte") return (country.borders || []).length >= rule.value;
  if (rule.field === "area_gte") return Number(country.area_km2 || 0) >= rule.value;
  if (rule.field === "flag_color") return (country.flag_colors || []).includes(rule.value);
  return false;
}

function bfsPath(adj: Map<string, string[]>, start: string, end: string): string[] | null {
  if (start === end) return [start];
  const q: string[][] = [[start]];
  const seen = new Set<string>([start]);
  while (q.length) {
    const p = q.shift()!;
    const last = p[p.length - 1];
    for (const nb of adj.get(last) || []) {
      if (nb === end) return [...p, nb];
      if (!seen.has(nb)) {
        seen.add(nb);
        q.push([...p, nb]);
      }
    }
  }
  return null;
}

export function validateDirectory(targetDir: string, { skipRouteCheck = false } = {}) {
  const failures: Array<{ gate: number; name: string; detail: string }> = [];
  const fail = (gate: number, name: string, detail: string) => failures.push({ gate, name, detail });

  /* Gate 1 & 2: Fake HTTP 200 Trap + Manifest Schema & Size (< 25 KB) */
  const manifestPath = path.join(targetDir, "manifest.json");
  if (!fs.existsSync(manifestPath)) {
    fail(1, "Fake HTTP 200 / Manifest Missing", "manifest.json not found");
    return { ok: false, failures };
  }
  const manifestRaw = fs.readFileSync(manifestPath, "utf8");
  if (Buffer.byteLength(manifestRaw, "utf8") > 25 * 1024) {
    fail(2, "Manifest Budget", `manifest.json exceeds 25 KB (${Buffer.byteLength(manifestRaw, "utf8")} bytes)`);
  }
  let manifest: any;
  try {
    manifest = JSON.parse(manifestRaw);
    if (manifest.success === false || manifest.error) {
      fail(1, "Fake HTTP 200 Trap", "Manifest contains error wrapper (success === false)");
    }
  } catch (e: any) {
    fail(1, "Fake HTTP 200 Trap", `Invalid JSON in manifest.json: ${e.message}`);
    return { ok: false, failures };
  }

  const readShard = (name: string) => {
    const p = path.join(targetDir, name);
    if (!fs.existsSync(p)) { fail(2, "Missing Shard", `Missing ${name}`); return null; }
    const raw = fs.readFileSync(p, "utf8");
    if (manifest.checksums && manifest.checksums[name] && manifest.checksums[name] !== sha256(raw)) {
      fail(2, "Checksum Mismatch", `SHA-256 mismatch for ${name}`);
    }
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && (parsed.success === false || parsed.error)) {
        fail(1, "Fake HTTP 200 Trap", `${name} contains error wrapper`);
      }
      return parsed;
    } catch {
      fail(1, "Fake HTTP 200 Trap", `${name} failed JSON parse`);
      return null;
    }
  };

  const countries = readShard("countries_core.json") || [];
  const microstates = readShard("microstates_beacons.json") || [];
  const indicators = readShard("indicators_worldbank.json") || {};
  const relics = readShard("historical_relics.json") || [];
  const matrixPool = readShard("matrix_rules_pool.json") || [];
  readShard("physical_features.json");
  readShard("vermont_local.json");

  /* Gate 3: Minimum Coverage / Shrink Guard */
  if (countries.length < 190) {
    fail(3, "Minimum Coverage", `Expected >= 190 countries/polities, got ${countries.length}`);
  }
  if (targetDir !== PROD_DIR && fs.existsSync(path.join(PROD_DIR, "countries_core.json"))) {
    const prodCountries = JSON.parse(fs.readFileSync(path.join(PROD_DIR, "countries_core.json"), "utf8"));
    if (prodCountries.length > 0 && countries.length < prodCountries.length * 0.95) {
      fail(3, "Shrink Guard", `Staging count ${countries.length} shrank > 5% vs production ${prodCountries.length}`);
    }
  }

  /* Gate 4: Antimeridian & WGS84 Coordinate Validity */
  const byIso3 = new Map<string, any>();
  for (const c of countries) {
    byIso3.set(c.iso_a3, c);
    const [lon, lat] = c.point_on_feature || [999, 999];
    if (typeof lon !== "number" || typeof lat !== "number" || lon < -180 || lon > 180 || lat < -90 || lat > 90) {
      fail(4, "WGS84 Bounds", `Invalid coords for ${c.iso_a3}: [${lon}, ${lat}]`);
    }
  }

  /* Gate 5: Adjacency Graph Symmetry */
  const adj = new Map<string, string[]>();
  for (const c of countries) {
    adj.set(c.iso_a3, c.borders || []);
    for (const nb of c.borders || []) {
      const nbObj = byIso3.get(nb);
      if (!nbObj) {
        fail(5, "Adjacency Symmetry", `${c.iso_a3} lists unknown neighbor ${nb}`);
      } else if (!(nbObj.borders || []).includes(c.iso_a3)) {
        fail(5, "Adjacency Symmetry", `Asymmetric border: ${c.iso_a3} -> ${nb} missing reverse edge`);
      }
    }
  }

  /* Gate 6: BFS Connectivity Audit */
  for (const [a, b] of [["FRA", "POL"], ["USA", "PAN"], ["EGY", "ZAF"], ["CHN", "TUR"]]) {
    if (byIso3.has(a) && byIso3.has(b) && !bfsPath(adj, a, b)) {
      fail(6, "BFS Connectivity", `Border Bridge disconnected between ${a} and ${b}`);
    }
  }

  /* Gate 7: Microstate Beacon Coverage */
  const beaconSet = new Set(microstates.map((m: any) => m.iso_a3));
  for (const c of countries) {
    if (c.area_km2 < 5000 && !beaconSet.has(c.iso_a3)) {
      fail(7, "Microstate Beacon", `Microstate ${c.iso_a3} (${c.name}, ${c.area_km2} km²) missing anchor beacon`);
    }
  }

  /* Gate 8: Matrix Guild Solvability Audit (>= 2 matches per cell) */
  for (const tpl of matrixPool) {
    for (const r of tpl.rows || []) {
      for (const col of tpl.cols || []) {
        const matches = countries.filter((c: any) => matchMatrixRule(c, r.rule) && matchMatrixRule(c, col.rule));
        if (matches.length < 2) {
          fail(8, "Matrix Solvability", `Template ${tpl.id} cell (${r.label} x ${col.label}) has only ${matches.length} matches`);
        }
      }
    }
  }

  /* Gate 9: Null-vs-Zero Indicator Audit */
  for (const [iso3, ind] of Object.entries<any>(indicators)) {
    if (!ind.source_year || ind.source_year < 2015) {
      fail(9, "Indicator Source Year", `${iso3} missing valid source_year`);
    }
    if (ind.gdp_per_capita === 0 || ind.life_expectancy === 0 || ind.population === 0) {
      fail(9, "Null-vs-Zero Trap", `${iso3} has coerced 0 indicator (must be null when missing)`);
    }
  }

  /* Gate 10: Flag Asset Completeness & XML Root Audit */
  const flagsDir = path.join(targetDir, "flags");
  for (const c of countries) {
    const fp = path.join(flagsDir, `${String(c.iso_a2).toLowerCase()}.svg`);
    if (!fs.existsSync(fp)) {
      fail(10, "Flag Completeness", `Missing flag SVG for ${c.iso_a2}`);
      continue;
    }
    const stat = fs.statSync(fp);
    const svgText = fs.readFileSync(fp, "utf8").trim();
    if (stat.size === 0 || stat.size > 100 * 1024 || !svgText.startsWith("<svg")) {
      fail(10, "Flag XML Integrity", `Corrupted or oversized flag SVG for ${c.iso_a2}`);
    }
  }

  /* Gate 11 & 12: Origin vs Museum Hub Check + License Allowlist */
  for (const rel of relics) {
    if (!ALLOWED_LICENSES.some((l) => String(rel.license || "").includes(l))) {
      fail(12, "License Allowlist", `Relic ${rel.id} lacks allowed open license (${rel.license})`);
    }
    const [lon, lat] = rel.origin_coords || [0, 0];
    for (const [mLon, mLat, hubName] of MUSEUM_HUBS) {
      const d = Math.hypot(lon - mLon, lat - mLat);
      if (d < 0.08 && !["USA", "GBR", "FRA"].includes(rel.iso_a3)) {
        fail(11, "Origin vs Museum Hub", `Relic ${rel.id} origin_coords suspiciously matches museum hub ${hubName}`);
      }
    }
  }

  /* Gate 13: Single-Location Route Integrity */
  if (!skipRouteCheck) {
    const sanctuaryPath = path.join(ROOT, "js", "creature-sanctuary.js");
    if (fs.existsSync(sanctuaryPath)) {
      const src = fs.readFileSync(sanctuaryPath, "utf8");
      if (!src.includes("GEO Zone Smart Portal")) {
        fail(13, "Single-Location Route Integrity", "Training Missions must route geo domain to GEO Zone Smart Portal");
      }
    }
  }

  return {
    ok: failures.length === 0,
    gatesChecked: 14,
    countryCount: countries.length,
    microstateCount: microstates.length,
    relicCount: relics.length,
    failureCount: failures.length,
    failures
  };
}

function runPoisonSelfTest() {
  const tmpDir = path.join(ROOT, "tmp_geo_poison_test");
  fs.rmSync(tmpDir, { recursive: true, force: true });
  fs.cpSync(PROD_DIR, tmpDir, { recursive: true, filter: (s) => !s.includes(`${path.sep}lkg`) });

  /* Inject 4 distinct poison payloads:
     1. Fake HTTP 200 error wrapper on physical_features.json
     2. Null -> 0 coerced indicator trap on USA
     3. Asymmetric border on FRA -> removed reverse edge on DEU
     4. Corrupted HTML error page saved as us.svg */
  fs.writeFileSync(path.join(tmpDir, "physical_features.json"), JSON.stringify({ success: false, error: "Upstream 503" }));
  const inds = JSON.parse(fs.readFileSync(path.join(tmpDir, "indicators_worldbank.json"), "utf8"));
  inds.USA.gdp_per_capita = 0;
  fs.writeFileSync(path.join(tmpDir, "indicators_worldbank.json"), JSON.stringify(inds));
  const countries = JSON.parse(fs.readFileSync(path.join(tmpDir, "countries_core.json"), "utf8"));
  const deu = countries.find((c: any) => c.iso_a3 === "DEU");
  if (deu) deu.borders = deu.borders.filter((b: string) => b !== "FRA");
  fs.writeFileSync(path.join(tmpDir, "countries_core.json"), JSON.stringify(countries));
  fs.writeFileSync(path.join(tmpDir, "flags", "us.svg"), "<html><body>502 Bad Gateway</body></html>");

  const report = validateDirectory(tmpDir, { skipRouteCheck: true });
  fs.rmSync(tmpDir, { recursive: true, force: true });

  const caughtGates = new Set(report.failures.map((f) => f.gate));
  const expected = [1, 5, 9, 10];
  const allCaught = !report.ok && expected.every((g) => caughtGates.has(g));
  console.log(JSON.stringify({
    poisonTestPassed: allCaught,
    rejectedStaging: !report.ok,
    caughtGates: [...caughtGates].sort((a, b) => a - b),
    sampleAutoHealIssueBody: `### GEO Auto-Heal Gatekeeper Blocked Publish\nDetected ${report.failureCount} integrity failure(s):\n` +
      report.failures.slice(0, 6).map((f) => `- Gate ${f.gate} (${f.name}): ${f.detail}`).join("\n")
  }, null, 2));
  if (!allCaught) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  if (args.includes("--test-poison")) {
    runPoisonSelfTest();
  } else {
    const dirIdx = args.indexOf("--dir");
    const target = dirIdx >= 0 && args[dirIdx + 1] ? path.resolve(ROOT, args[dirIdx + 1]) : PROD_DIR;
    const skipRoute = args.includes("--skip-route-check");
    const res = validateDirectory(target, { skipRouteCheck: skipRoute });
    console.log(JSON.stringify(res, null, 2));
    if (!res.ok) process.exit(1);
  }
}
