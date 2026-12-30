/* ==========================================================================
   VCS CURRICULUM EXPANSION INTEGRATION BRIDGE (Prompt 36)
   Imports the immutable ES module `curriculum-expansion.js` (v2.0, 36 items)
   and polymorphically merges it—strictly deduplicated by `id`—into:
     1. Social Studies Study Decks (window.VCS_SS_DECKS: 8 -> 12 decks)
     2. Standards Question Bank    (Standards Missions & Training Bank)
     3. GEO Zone Spatial/Trade Qs  (window.VCS_GEO_DATA.PHYSICAL_GEO_QS)
     4. Boss Battles Question Pool (via window.VCS_CURRICULUM_EXPANSION.asBossPhase)
   Never mutates or deletes any base 72 Core Skills, 83 PZ Routines, or 8 Decks.
   ========================================================================== */
import {
  CURRICULUM_EXPANSION_META,
  EXPANSION_QUESTIONS,
  BY_GRADE,
  BY_TOPIC,
  BY_GRADE_AND_TOPIC,
  getSortedBank,
  asQuickCheck,
  asRapidFireTriage,
  asFlashcard,
  asBossPhase,
  getGeoLinkedItems,
  verifyExpansionIntegrity
} from "../curriculum-expansion.js";

const GRADE_DECK_CONFIG = [
  {
    grade: "6",
    siteGrade: "6",
    id: "deck-exp-g6",
    title: "Geography, Spatial Bias & Civics (Expansion)",
    gradeLabel: "Grade 6",
    domain: "Geography & Civics",
    desc: "Map projections, TODALS scale, human-environment interaction, purposes of government, RACE, and See-Think-Wonder."
  },
  {
    grade: "8",
    siteGrade: "8",
    id: "deck-exp-g8",
    title: "World History Networks to 1500s (Expansion)",
    gradeLabel: "Grade 8",
    domain: "World History (to 1500)",
    desc: "Trans-Saharan gold-salt trade, Pax Mongolica, Abbasid House of Wisdom, Song printing, feudalism, and corroboration."
  },
  {
    grade: "9",
    siteGrade: "9",
    id: "deck-exp-g9",
    title: "Global Web, Revolutions & SIFT (Expansion)",
    gradeLabel: "Grade 9",
    domain: "Global Studies (1450–1800)",
    desc: "Atlantic World CCOT, Mughal textiles, Potosí silver & Manila galleons, Haitian Revolution, SIFT, and OPTIC."
  },
  {
    grade: "12",
    siteGrade: "11-12",
    id: "deck-exp-g12",
    title: "Constitutional Law, U.S. History & Fiscal Policy (Expansion)",
    gradeLabel: "Grades 11/12",
    domain: "U.S. History, Constitutional Civics & Economics",
    desc: "War Powers separation, Congressional fiscal oversight, Indigenous sovereignty, Anti-Federalists, Chicago footnotes, and framing."
  }
];

/* Map each GEO-linked expansion item to a real country ID on the Natural Earth map */
const GEO_COUNTRY_HINTS = {
  "exp-g6-geo-001": "GL", /* Greenland vs Africa Mercator comparison */
  "exp-g6-geo-002": "US", /* USGS National Map / TODALS */
  "exp-g6-geo-003": "US", /* Riverfront floodwalls / Human-Environment Interaction */
  "exp-g8-his-001": "ML", /* Mali / Timbuktu Trans-Saharan Trade */
  "exp-g8-his-002": "MN", /* Mongolia / Silk Road & Pax Mongolica */
  "exp-g8-his-006": "FR", /* Western Europe / Medieval Feudalism */
  "exp-g9-his-001": "BR", /* Atlantic World / Columbian Exchange */
  "exp-g9-his-002": "IN", /* Mughal South Asia / Indian Ocean */
  "exp-g9-his-004": "PE", /* Potosi Andes / Silver Trade */
  "exp-g12-us-001": "US"  /* Early U.S. Treaties & Indigenous Sovereignty */
};

function mapSiteGrade(g) {
  return String(g) === "12" ? "11-12" : String(g);
}

function mapSsDomain(item) {
  const d = (item.domain || "").toLowerCase();
  if (d.includes("geo")) return "geography";
  if (d.includes("civic")) return "civics";
  if (d.includes("econ")) return "economics";
  if (d.includes("media")) return "civics";
  return "history";
}

function normalizeWithRegistry(obj, kind) {
  if (typeof window !== "undefined" && window.VCS_CURRICULUM_REGISTRY && typeof window.VCS_CURRICULUM_REGISTRY.normalizeItem === "function") {
    return window.VCS_CURRICULUM_REGISTRY.normalizeItem(obj, kind);
  }
  return obj;
}

function buildExpansionDecks() {
  return GRADE_DECK_CONFIG.map((cfg) => {
    const items = BY_GRADE[cfg.grade] || [];
    return {
      id: cfg.id,
      title: cfg.title,
      grade: cfg.siteGrade,
      gradeLabel: cfg.gradeLabel,
      domain: cfg.domain,
      desc: cfg.desc,
      isExpansion: true,
      cards: items.map((item) => {
        const fc = asFlashcard(item);
        return normalizeWithRegistry({
          id: fc.id,
          term: item.topic + ": " + fc.front,
          def: fc.back + (item.source && item.source.institution ? " [" + item.source.institution + "]" : ""),
          hint: fc.hint,
          source: fc.source,
          grade: cfg.siteGrade,
          domain: item.domain,
          difficulty: item.difficulty,
          sourceType: item.sourceType
        }, "study_deck");
      })
    };
  });
}

function buildExpansionExpQuestions() {
  return EXPANSION_QUESTIONS.map((item) => normalizeWithRegistry({
    id: item.id,
    grade: mapSiteGrade(item.grade),
    ssDomain: mapSsDomain(item),
    domain: item.domain,
    difficulty: item.difficulty,
    sourceType: item.sourceType,
    criticalThinking: Number(item.difficulty) >= 2,
    fallacyTag: item.source ? item.source.framework : "",
    area: item.domain + " · " + item.topic,
    q: item.prompt,
    choices: [item.answer].concat(item.distractors),
    answer: 0,
    explain: item.hint + (item.source && item.source.institution ? " (" + item.source.institution + " · " + item.source.framework + ")" : ""),
    source: item.source,
    bossDamageType: item.bossDamageType,
    region: item.region,
    tags: item.tags,
    isExpansion: true
  }, item.sourceType || "standards_quiz"));
}

function buildExpansionGeoQuestions() {
  const geoItems = getGeoLinkedItems();
  return geoItems.map((item) => normalizeWithRegistry({
    id: item.id,
    grade: mapSiteGrade(item.grade),
    region: item.region,
    topic: item.topic,
    domain: item.domain,
    difficulty: item.difficulty,
    sourceType: "geo_zone",
    countryId: GEO_COUNTRY_HINTS[item.id] || "US",
    q: item.prompt,
    choices: [item.answer].concat(item.distractors),
    answer: 0,
    explain: item.hint + (item.source ? " (" + item.source.institution + ")" : ""),
    source: item.source,
    isExpansion: true
  }, "geo_zone"));
}

const EXPANSION_DECKS = buildExpansionDecks();
const EXPANSION_EXP_QS = buildExpansionExpQuestions();
const EXPANSION_GEO_QS = buildExpansionGeoQuestions();

function dedupeAppendById(targetArr, additions) {
  if (!Array.isArray(targetArr) || !Array.isArray(additions)) return 0;
  const seen = new Set(targetArr.map((x) => x && x.id).filter(Boolean));
  let added = 0;
  additions.forEach((item) => {
    if (!item || !item.id || seen.has(item.id)) return;
    seen.add(item.id);
    targetArr.push(item);
    added += 1;
  });
  return added;
}

function mergeIntoSiteData(targets = {}) {
  const ssDecks = targets.ssDecks || window.VCS_SS_DECKS;
  const expBank = targets.expBank || window.VCS_EXP_BANK;
  const geoData = targets.geoData || window.VCS_GEO_DATA;

  let addedDecks = 0;
  let addedExpQs = 0;
  let addedGeoQs = 0;

  if (ssDecks && Array.isArray(ssDecks.DECKS)) {
    addedDecks = dedupeAppendById(ssDecks.DECKS, EXPANSION_DECKS);
    if (ssDecks.byId) {
      EXPANSION_DECKS.forEach((d) => {
        if (!ssDecks.byId[d.id]) ssDecks.byId[d.id] = d;
      });
    }
  }

  if (expBank && Array.isArray(expBank.questions)) {
    addedExpQs = dedupeAppendById(expBank.questions, EXPANSION_EXP_QS);
  }

  if (geoData && Array.isArray(geoData.PHYSICAL_GEO_QS)) {
    addedGeoQs = dedupeAppendById(geoData.PHYSICAL_GEO_QS, EXPANSION_GEO_QS);
  }

  return {
    addedDecks,
    addedExpQs,
    addedGeoQs,
    totalExpansionItems: EXPANSION_QUESTIONS.length
  };
}

function stats() {
  const integrity = verifyExpansionIntegrity();
  return {
    schemaVersion: CURRICULUM_EXPANSION_META.schemaVersion,
    itemCount: EXPANSION_QUESTIONS.length,
    newDecks: EXPANSION_DECKS.length,
    newQuizQuestions: EXPANSION_EXP_QS.length,
    geoLinkedItems: EXPANSION_GEO_QS.length,
    byGradeCounts: integrity.byGradeCounts,
    integrityOk: integrity.ok
  };
}

const API = {
  META: CURRICULUM_EXPANSION_META,
  EXPANSION_QUESTIONS,
  BY_GRADE,
  BY_TOPIC,
  BY_GRADE_AND_TOPIC,
  decks: EXPANSION_DECKS,
  expQuestions: EXPANSION_EXP_QS,
  geoQuestions: EXPANSION_GEO_QS,
  getSortedBank,
  asQuickCheck,
  asRapidFireTriage,
  asFlashcard,
  asBossPhase,
  getGeoLinkedItems,
  verifyExpansionIntegrity,
  mergeIntoSiteData,
  stats
};

window.VCS_CURRICULUM_EXPANSION = API;

/* Auto-merge idempotently into live site globals and notify listeners */
const mergeResult = mergeIntoSiteData();
try {
  window.dispatchEvent(new CustomEvent("vcs:curriculum-expanded", {
    detail: { stats: stats(), mergeResult }
  }));
} catch (e) { /* ignore */ }
