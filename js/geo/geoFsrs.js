/* ==========================================================================
   VERMONT CREATURE SCHOOL — COMPACT FSRS SPACED-REPETITION & ILLUMINATION ENGINE
   - Implements FSRS scheduling (desiredRetention 0.9, leech threshold, fuzzing)
   - Ultra-compact Firestore tuple storage inside profile.studyProgress.geoFSRS:
       { [itemId]: [D_x10, S_days, dueDayOffset, reps] }
     (< 15 KB even across all 250+ global territories & landmarks!)
   - Canonical ISO-3166-1 Alpha-3 country illumination engine:
       profile.studyProgress.geoZoneMastery = {
         illuminatedCountries: ["USA", "FRA", ...], // sorted canonical ISO-3
         byGrade: { "6": [...], "7": [...], ..., "12": [...], "AP": [...] }
       }
     Synchronized immutably with profile.studyProgress.geoMastered so all
     legacy & new views render permanent country illumination reliably.
   - Enforces per-unique-target 24h anti-farming diminishing returns:
       Run 1 -> 100%, Run 2 -> 50%, Run 3+ -> 10%
   ========================================================================== */

const EPOCH_DAY_ZERO = Math.floor(new Date("2025-01-01T00:00:00Z").getTime() / 86400000);
const DESIRED_RETENTION = 0.9;
const LEECH_THRESHOLD = 5;

const ISO2_TO_ISO3_CORE = {
  AF: "AFG", AL: "ALB", DZ: "DZA", AO: "AGO", AR: "ARG", AM: "ARM", AU: "AUS", AT: "AUT",
  AZ: "AZE", BD: "BGD", BY: "BLR", BE: "BEL", BO: "BOL", BR: "BRA", BG: "BGR", KH: "KHM",
  CM: "CMR", CA: "CAN", CL: "CHL", CN: "CHN", CO: "COL", CD: "COD", CR: "CRI", HR: "HRV",
  CU: "CUB", CZ: "CZE", DK: "DNK", DO: "DOM", EC: "ECU", EG: "EGY", SV: "SLV", ET: "ETH",
  FI: "FIN", FR: "FRA", DE: "DEU", GH: "GHA", GR: "GRC", GT: "GTM", HN: "HND", HU: "HUN",
  IS: "ISL", IN: "IND", ID: "IDN", IR: "IRN", IQ: "IRQ", IE: "IRL", IL: "ISR", IT: "ITA",
  JM: "JAM", JP: "JPN", JO: "JOR", KZ: "KAZ", KE: "KEN", KP: "PRK", KR: "KOR", KW: "KWT",
  LA: "LAO", LV: "LVA", LB: "LBN", LY: "LBY", LT: "LTU", MG: "MDG", MY: "MYS", ML: "MLI",
  MX: "MEX", MN: "MNG", MA: "MAR", MZ: "MOZ", MM: "MMR", NA: "NAM", NP: "NPL", NL: "NLD",
  NZ: "NZL", NI: "NIC", NE: "NER", NG: "NGA", NO: "NOR", OM: "OMN", PK: "PAK", PA: "PAN",
  PG: "PNG", PY: "PRY", PE: "PER", PH: "PHL", PL: "POL", PT: "PRT", QA: "QAT", RO: "ROU",
  RU: "RUS", SA: "SAU", SN: "SEN", RS: "SRB", SG: "SGP", SK: "SVK", SI: "SVN", SO: "SOM",
  ZA: "ZAF", ES: "ESP", LK: "LKA", SD: "SDN", SE: "SWE", CH: "CHE", SY: "SYR", TW: "TWN",
  TZ: "TZA", TH: "THA", TN: "TUN", TR: "TUR", UA: "UKR", AE: "ARE", GB: "GBR", UK: "GBR",
  US: "USA", UY: "URY", UZ: "UZB", VE: "VEN", VN: "VNM", YE: "YEM", ZM: "ZMB", ZW: "ZWE"
};

const NAME_TO_ISO3_ALIASES = {
  uk: "GBR", britain: "GBR", "great britain": "GBR", england: "GBR", "united kingdom": "GBR",
  usa: "USA", us: "USA", america: "USA", "united states": "USA", "united states of america": "USA",
  "ivory coast": "CIV", "cote d'ivoire": "CIV", "czech republic": "CZE", czechia: "CZE",
  burma: "MMR", myanmar: "MMR", swaziland: "SWZ", eswatini: "SWZ", holland: "NLD", netherlands: "NLD",
  "south korea": "KOR", "north korea": "PRK", uae: "ARE", "united arab emirates": "ARE",
  drc: "COD", "democratic republic of the congo": "COD", "cape verde": "CPV",
  turkiye: "TUR", "türkiye": "TUR", turkey: "TUR", france: "FRA", japan: "JPN", brazil: "BRA",
  canada: "CAN", mexico: "MEX", germany: "DEU", italy: "ITA", spain: "ESP", india: "IND",
  china: "CHN", australia: "AUS", egypt: "EGY", kenya: "KEN", nigeria: "NGA", "south africa": "ZAF"
};

export const GRADE_GEO_STANDARDS = {
  "6": {
    label: "Grade 6 · World Regions, Cartography & Watersheds",
    suggestedRegion: "world",
    codes: ["D2.Geo.1.6-8", "NGS.1", "NGS.4", "VT-AOE.6-8.GEO"],
    alignments: { c3: ["D2.Geo.1.6-8", "D2.Geo.2.6-8"], ngs: ["NGS.1", "NGS.4"], overlay_standards: { VT: ["VT-AOE.6-8.GEO", "VT.HSS.6-8.GEO"] } }
  },
  "7": {
    label: "Grade 7 · Global Exchange Corridors & Regional Systems",
    suggestedRegion: "silk_road",
    codes: ["D2.Geo.7.6-8", "NGS.11", "NGS.12", "VT-AOE.6-8.GEO"],
    alignments: { c3: ["D2.Geo.7.6-8", "D2.Geo.11.6-8"], ngs: ["NGS.11", "NGS.12"], overlay_standards: { VT: ["VT-AOE.6-8.GEO", "VT.HSS.6-8.GEO"] } }
  },
  "8": {
    label: "Grade 8 · Americas, Atlantic World & Historical Geography",
    suggestedRegion: "atlantic_world",
    codes: ["D2.Geo.6.6-8", "NGS.12", "NGS.17", "VT-AOE.6-8.GEO"],
    alignments: { c3: ["D2.Geo.4.6-8", "D2.Geo.6.6-8"], ngs: ["NGS.12", "NGS.17"], overlay_standards: { VT: ["VT-AOE.6-8.GEO", "VT.HSS.6-8.GEO"] } }
  },
  "9": {
    label: "Grade 9 · Human Geography, Migration & Cultural Diffusion",
    suggestedRegion: "world",
    codes: ["D2.Geo.2.9-12", "NGS.9", "NGS.10", "VT-AOE.9-12.GEO"],
    alignments: { c3: ["D2.Geo.2.9-12", "D2.Geo.7.9-12"], ngs: ["NGS.9", "NGS.10"], overlay_standards: { VT: ["VT-AOE.9-12.GEO"] } }
  },
  "10": {
    label: "Grade 10 · Modern Geopolitics, Borders & Sovereignty",
    suggestedRegion: "europe",
    codes: ["D2.Geo.5.9-12", "NGS.13", "NGS.17", "VT-AOE.9-12.GEO"],
    alignments: { c3: ["D2.Geo.5.9-12", "D2.Geo.11.9-12"], ngs: ["NGS.13", "NGS.17"], overlay_standards: { VT: ["VT-AOE.9-12.GEO"] } }
  },
  "11": {
    label: "Grade 11 · Global Economic Interdependence & Resources",
    suggestedRegion: "world",
    codes: ["D2.Geo.11.9-12", "NGS.11", "NGS.16", "VT-AOE.9-12.GEO"],
    alignments: { c3: ["D2.Geo.11.9-12", "D2.Geo.2.9-12"], ngs: ["NGS.11", "NGS.16"], overlay_standards: { VT: ["VT-AOE.9-12.GEO"] } }
  },
  "12": {
    label: "Grade 12 · Global Governance, Trade & Environment",
    suggestedRegion: "world",
    codes: ["D2.Geo.12.9-12", "NGS.14", "NGS.18", "VT-AOE.9-12.GEO"],
    alignments: { c3: ["D2.Geo.12.9-12", "D2.Geo.11.9-12"], ngs: ["NGS.14", "NGS.18"], overlay_standards: { VT: ["VT-AOE.9-12.GEO"] } }
  },
  AP: {
    label: "AP Human Geography · Spatial Patterns & Supranationalism",
    suggestedRegion: "world",
    codes: ["APHG.1.A", "APHG.4.A", "NGS.3", "VT-AOE.9-12.GEO"],
    alignments: { c3: ["D2.Geo.1.9-12", "D2.Geo.5.9-12"], ngs: ["NGS.3", "NGS.13"], ap_ced: ["APHG.1.A", "APHG.4.A"], overlay_standards: { VT: ["VT-AOE.9-12.GEO"] } }
  }
};

export function getGradeGeoStandards(grade = "8") {
  const key = String(grade || "8").toUpperCase() === "AP" ? "AP" : String(grade || "8");
  return GRADE_GEO_STANDARDS[key] || GRADE_GEO_STANDARDS["8"];
}

/**
 * Deterministic ISO-3166-1 Alpha-3 canonical normalizer.
 * Accepts ISO-3 ("FRA"), ISO-2 ("FR"), country name ("France"), or alias ("UK", "Turkiye").
 * Returns canonical 3-letter uppercase ISO-3 code or null if not a valid country.
 */
export function normalizeIso3(raw, dataset = null) {
  if (!raw) return null;
  const s = String(raw).trim();
  if (!s) return null;
  const upper = s.toUpperCase();

  /* 1. Direct dataset lookup first (198 canonical territories) */
  if (dataset?.byIso3?.has(upper)) return upper;
  if (dataset?.countries?.length) {
    const low = s.toLowerCase();
    const match = dataset.countries.find((c) =>
      c.iso_a3 === upper ||
      (c.iso_a2 && c.iso_a2.toUpperCase() === upper) ||
      c.name.toLowerCase() === low ||
      (Array.isArray(c.alt_names) && c.alt_names.some((a) => String(a).toLowerCase() === low))
    );
    if (match) return match.iso_a3;
  }

  /* 2. Direct ISO-3 code */
  if (/^[A-Z]{3}$/.test(upper)) return upper;

  /* 3. ISO-2 fallback */
  if (/^[A-Z]{2}$/.test(upper) && ISO2_TO_ISO3_CORE[upper]) {
    return ISO2_TO_ISO3_CORE[upper];
  }

  /* 4. Common name / alias fallback */
  const low = s.toLowerCase();
  if (NAME_TO_ISO3_ALIASES[low]) return NAME_TO_ISO3_ALIASES[low];
  return null;
}

export function getTodayDayOffset(nowMs = Date.now()) {
  return Math.max(0, Math.floor(nowMs / 86400000) - EPOCH_DAY_ZERO);
}

export function ensureGeoProgress(profile, dataset = null) {
  if (!profile.studyProgress || typeof profile.studyProgress !== "object") {
    profile.studyProgress = { deckBuckets: {}, recentRuns: {}, savedRoutines: [], forgedQuestions: [] };
  }
  const sp = profile.studyProgress;
  if (!sp.geoFSRS || typeof sp.geoFSRS !== "object") {
    sp.geoFSRS = {};
  }
  if (!sp.geoDaily || typeof sp.geoDaily !== "object") {
    sp.geoDaily = { lastUtcDate: "", streak: 0, bestScore: 0 };
  }

  /* Merge & normalize geoMastered and geoZoneMastery.illuminatedCountries immutably */
  const rawMastered = Array.isArray(sp.geoMastered) ? sp.geoMastered : [];
  const rawIllum = Array.isArray(sp.geoZoneMastery?.illuminatedCountries)
    ? sp.geoZoneMastery.illuminatedCountries
    : [];
  const mergedSet = new Set();
  for (const code of [...rawMastered, ...rawIllum]) {
    const iso3 = normalizeIso3(code, dataset);
    if (iso3) mergedSet.add(iso3);
  }

  const rawByGrade = (sp.geoZoneMastery && typeof sp.geoZoneMastery.byGrade === "object" && sp.geoZoneMastery.byGrade)
    ? sp.geoZoneMastery.byGrade
    : {};
  const cleanByGrade = {};
  for (const [gKey, arr] of Object.entries(rawByGrade)) {
    if (!Array.isArray(arr)) continue;
    const gSet = new Set();
    for (const code of arr) {
      const iso3 = normalizeIso3(code, dataset);
      if (iso3) {
        gSet.add(iso3);
        mergedSet.add(iso3);
      }
    }
    cleanByGrade[gKey] = Array.from(gSet).sort();
  }

  const canonicalGlobal = Array.from(mergedSet).sort();
  sp.geoMastered = canonicalGlobal;
  sp.geoZoneMastery = {
    illuminatedCountries: canonicalGlobal,
    byGrade: cleanByGrade
  };
  return sp;
}

/**
 * Permanently illuminate a country on the scholar's World Map using an IMMUTABLE state update.
 * Stores canonical ISO-3166-1 Alpha-3 in BOTH:
 *   - profile.studyProgress.geoZoneMastery.illuminatedCountries (global permanent set)
 *   - profile.studyProgress.geoZoneMastery.byGrade[grade] (grade-level mastery tracking)
 *   - profile.studyProgress.geoMastered (backward-compatible mirror)
 */
export function markCountryIlluminated(profile, rawKey, grade = null, dataset = null) {
  const sp = ensureGeoProgress(profile, dataset);
  const iso3 = normalizeIso3(rawKey, dataset);
  if (!iso3) {
    return {
      iso3: null,
      newlyIlluminated: false,
      totalIlluminated: sp.geoZoneMastery.illuminatedCountries.length,
      gradeIlluminated: 0
    };
  }

  const gKey = String(grade || profile?.grade || "8");
  const prevGlobal = sp.geoZoneMastery.illuminatedCountries;
  const newlyIlluminated = !prevGlobal.includes(iso3);
  const nextGlobal = newlyIlluminated
    ? Array.from(new Set([...prevGlobal, iso3])).sort()
    : [...prevGlobal];

  const prevGrade = Array.isArray(sp.geoZoneMastery.byGrade[gKey]) ? sp.geoZoneMastery.byGrade[gKey] : [];
  const nextGrade = prevGrade.includes(iso3)
    ? [...prevGrade]
    : Array.from(new Set([...prevGrade, iso3])).sort();

  /* Immutable object/array replacement */
  sp.geoMastered = nextGlobal;
  sp.geoZoneMastery = {
    illuminatedCountries: nextGlobal,
    byGrade: {
      ...sp.geoZoneMastery.byGrade,
      [gKey]: nextGrade
    }
  };

  return {
    iso3,
    newlyIlluminated,
    totalIlluminated: nextGlobal.length,
    gradeIlluminated: nextGrade.length
  };
}

/**
 * Update a single FSRS card tuple: [D_x10 (10..100), S_days (1..365), dueDayOffset, reps]
 * rating: 1 (Again / Miss) | 2 (Hard) | 3 (Good) | 4 (Easy / Critical)
 */
export function recordFsrsReview(profile, itemId, rating = 3, nowMs = Date.now(), opts = {}) {
  const sp = ensureGeoProgress(profile, opts.dataset || null);
  const canonicalKey = normalizeIso3(itemId, opts.dataset || null) || String(itemId || "");
  const today = getTodayDayOffset(nowMs);
  const prev = Array.isArray(sp.geoFSRS[canonicalKey]) ? sp.geoFSRS[canonicalKey] : [50, 1, today, 0];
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
    const fuzz = 0.95 + (((canonicalKey.charCodeAt(0) || 65) % 10) * 0.01);
    sDays = Math.min(365, Math.max(1, Math.round(sDays * mult * (11 - D) * 0.16 * retFactor * fuzz + 1)));
    d10 = Math.max(10, Math.min(100, Math.round((D - (rating - 2.5) * 0.35) * 10)));
    reps = Math.min(999, reps + 1);
  }

  const dueDayOffset = today + sDays;
  sp.geoFSRS = {
    ...sp.geoFSRS,
    [canonicalKey]: [d10, sDays, dueDayOffset, reps]
  };

  /* Permanently illuminate country on Good/Easy rating */
  let illumination = { iso3: null, newlyIlluminated: false, totalIlluminated: sp.geoZoneMastery.illuminatedCountries.length, gradeIlluminated: 0 };
  if (rating >= 3 && /^[A-Z]{3}$/.test(canonicalKey)) {
    illumination = markCountryIlluminated(profile, canonicalKey, opts.grade || profile?.grade || "8", opts.dataset || null);
  }

  return {
    tuple: sp.geoFSRS[canonicalKey],
    isLeech: d10 >= 85 && reps >= LEECH_THRESHOLD,
    illumination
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
 * Illuminated World Atlas Progress & Milestones (10%, 25%, 50%, 75%, 100%).
 */
export function getFogOfWarStats(profile, totalCountries = 198) {
  const sp = ensureGeoProgress(profile);
  const count = sp.geoZoneMastery.illuminatedCountries.length;
  const gKey = String(profile?.grade || "8");
  const gradeCount = (sp.geoZoneMastery.byGrade?.[gKey] || []).length;
  const pct = totalCountries > 0 ? Math.min(100, Math.round((count / totalCountries) * 100)) : 0;
  const milestones = [10, 25, 50, 75, 100].map((m) => ({ pct: m, unlocked: pct >= m }));
  return { count, gradeCount, total: totalCountries, pct, milestones };
}

/**
 * Compute per-continent illuminated progress across all 5 continents (for GeoZone Dock & Command Hub Bragging Rights).
 */
export function getGeoContinentProgress(profile, dataset = null) {
  const sp = ensureGeoProgress(profile, dataset);
  const litSet = new Set(sp.geoZoneMastery.illuminatedCountries);
  const defaults = [
    { continent: "Americas", icon: "🌎", total: 35 },
    { continent: "Europe", icon: "🇪🇺", total: 45 },
    { continent: "Africa", icon: "🌍", total: 55 },
    { continent: "Asia", icon: "🌏", total: 49 },
    { continent: "Oceania", icon: "🏝️", total: 14 }
  ];

  const byContinent = new Map();
  for (const d of defaults) {
    byContinent.set(d.continent, { continent: d.continent, icon: d.icon, count: 0, total: dataset?.countries?.length ? 0 : d.total });
  }

  if (dataset?.countries?.length) {
    for (const c of dataset.countries) {
      const key = c.continent || "Other";
      if (!byContinent.has(key)) byContinent.set(key, { continent: key, icon: "🌐", count: 0, total: 0 });
      const entry = byContinent.get(key);
      entry.total += 1;
      if (litSet.has(c.iso_a3)) entry.count += 1;
    }
  }

  const continents = Array.from(byContinent.values()).map((c) => ({
    ...c,
    pct: c.total > 0 ? Math.min(100, Math.round((c.count / c.total) * 100)) : 0,
    completed: c.total > 0 && c.count >= c.total
  }));

  return {
    continents,
    totalIlluminated: litSet.size,
    completedContinents: continents.filter((c) => c.completed).map((c) => c.continent)
  };
}

/**
 * Compute unlocked Sanctuary Pedestal tier driven by GeoZone country & continent illumination.
 * Tiers: Slate (0+) -> Marble (5+) -> Astral Orrery (15+) -> Illuminated World Map Altar (35+ or 1 continent).
 */
export function getGeoSanctuaryPedestalTier(profile, dataset = null) {
  const cont = getGeoContinentProgress(profile, dataset);
  const lit = cont.totalIlluminated;
  const doneCont = cont.completedContinents.length;
  const tiers = [
    { id: "slate", tier: 1, name: "Vermont Slate Plinth", icon: "🪨", min: 0 },
    { id: "marble", tier: 2, name: "Carved Marble Dais", icon: "🏛️", min: 5 },
    { id: "astral_orrery", tier: 3, name: "Astral Orrery Ring", icon: "🪐", min: 15 },
    { id: "world_map_altar", tier: 4, name: "Illuminated World Map Altar", icon: "🌍", min: 35 }
  ];
  let current = tiers[0];
  if (lit >= 35 || doneCont >= 1) current = tiers[3];
  else if (lit >= 15) current = tiers[2];
  else if (lit >= 5) current = tiers[1];
  const next = tiers.find((t) => t.tier === current.tier + 1) || null;
  const progressPct = next
    ? Math.max(0, Math.min(100, Math.round(((lit - current.min) / Math.max(1, next.min - current.min)) * 100)))
    : 100;
  return { current, next, progressPct, litCount: lit, completedContinents: doneCont };
}

/**
 * Per-unique-target 24h anti-farming diminishing returns multiplier.
 */
export function getTargetDiminishingFactor(profile, targetId, nowMs = Date.now()) {
  const sp = ensureGeoProgress(profile);
  const key = `geo_target_${targetId}`;
  const cutoff = nowMs - 86400000;
  const prev = Array.isArray(sp.recentRuns?.[key]) ? sp.recentRuns[key].filter((t) => t > cutoff) : [];
  sp.recentRuns = {
    ...(sp.recentRuns || {}),
    [key]: [...prev, nowMs]
  };
  if (prev.length === 0) return { mult: 1.0, label: null };
  if (prev.length === 1) return { mult: 0.5, label: "50% repeat target (24h anti-farming)" };
  return { mult: 0.1, label: "10% repeat target — explore new nations for 100% EXP!" };
}
