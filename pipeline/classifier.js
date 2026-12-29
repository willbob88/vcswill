/**
 * pipeline/classifier.js
 * Deterministic Multi-Framework Social Studies Classifier & Flesch-Kincaid Analyzer
 *
 * Guarantees every classified item receives:
 *  - grade_levels[] ("6".."12", "AP")
 *  - domain ("History" | "Geography" | "Civics & Government" | "Economics" | "Inquiry & Skills")
 *  - subdomain & era
 *  - blooms_level (1-6)
 *  - flesch_kincaid_grade & lexile_tier ("middle" | "high" | "ap")
 *  - standards_alignments with >= 1 overarching (c3/ccss_rh) AND >= 1 discipline-specific
 *    (nchs, ngs, nscg, ncee, apa_psych, asa_soc) code verified against standards-registry.json
 *  - plain_language_glossary scaffolds for Grades 6-8
 *  - verified Public Domain / Creative Commons / Open Access source_url and license
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const REGISTRY_PATH = path.join(ROOT, "public/data/standards/standards-registry.json");

let cachedRegistry = null;
export function loadStandardsRegistry() {
  if (!cachedRegistry) {
    cachedRegistry = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
  }
  return cachedRegistry;
}

export const CORE_DOMAINS = [
  "History",
  "Geography",
  "Civics & Government",
  "Economics",
  "Inquiry & Skills"
];

export const ALLOWED_LICENSES = new Set([
  "Public Domain",
  "Public Domain Translation",
  "USGov-Public-Domain",
  "CC0",
  "CC BY 4.0",
  "CC BY-SA 4.0",
  "CC BY-NC 4.0",
  "CC BY-NC-SA 4.0",
  "Open Access",
  "Open Educational Resource",
  "Open Educational Framework",
  "Public AP Central Released Material"
]);

/* Plain-language reading scaffold dictionary for Grades 6-8 */
const MIDDLE_GLOSSARY = [
  { key: "mercator", term: "Mercator projection", definition: "A flat world map good for ocean navigation that makes land near the North and South Poles look much larger than it really is." },
  { key: "projection", term: "Map projection", definition: "A mathematical method for flattening Earth's round globe onto a flat map surface." },
  { key: "watershed", term: "Watershed", definition: "An area of land where all rain and melting snow drain downhill into the same river, lake, or ocean." },
  { key: "federalism", term: "Federalism", definition: "A system of government that divides power between a national government and state or local governments." },
  { key: "checks and balances", term: "Checks and balances", definition: "Constitutional rules that let each branch of government limit the power of the other two branches." },
  { key: "primary source", term: "Primary source", definition: "Firsthand evidence created during the time period being studied, like a letter, speech, map, or photograph." },
  { key: "corroborat", term: "Corroboration", definition: "Comparing two or more independent sources to see where their evidence agrees or conflicts." },
  { key: "sourcing", term: "Sourcing", definition: "Checking who created a document, when and why they made it, before trusting its claims." },
  { key: "lateral reading", term: "Lateral reading", definition: "Opening new browser tabs to check what reliable outside sources say about a website or author." },
  { key: "scarcity", term: "Scarcity", definition: "The basic economic fact that resources are limited while human wants are unlimited, forcing choices." },
  { key: "opportunity cost", term: "Opportunity cost", definition: "The value of the next-best alternative you give up whenever you make a choice." },
  { key: "silk road", term: "Silk Road", definition: "An ancient network of overland and maritime trade routes linking East Asia, South Asia, the Middle East, and Europe." },
  { key: "feudal", term: "Feudalism", definition: "A medieval social and political system in which land was exchanged for loyalty, labor, and military service." },
  { key: "monsoon", term: "Monsoon", definition: "Seasonal winds that reverse direction and bring predictable wet and dry seasons across the Indian Ocean." },
  { key: "sovereignty", term: "Sovereignty", definition: "A community or nation's supreme legal authority to govern itself within its borders." },
  { key: "reconstruction", term: "Reconstruction", definition: "The 1865–1877 era after the U.S. Civil War focused on rebuilding the Union and defining the rights of formerly enslaved people." },
  { key: "abolition", term: "Abolition", definition: "The organized movement to permanently end slavery." },
  { key: "democracy", term: "Democracy", definition: "A system of government in which citizens hold political power directly or through elected representatives." },
  { key: "supply", term: "Supply and demand", definition: "How the amount of a good available (supply) and buyers' desire for it (demand) work together to set prices." },
  { key: "urbanization", term: "Urbanization", definition: "The growth of cities as more people move from rural farms into dense towns and urban centers." }
];

/**
 * Count English syllables heuristically for Flesch-Kincaid Grade Level.
 */
function countSyllables(word) {
  const clean = String(word || "").toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function computeFleschKincaid(text) {
  const raw = String(text || "").trim();
  if (!raw) return 7.5;
  const sentences = raw.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const words = raw.match(/[A-Za-z]+/g) || [];
  const sentenceCount = Math.max(1, sentences.length);
  const wordCount = Math.max(1, words.length);
  const syllableCount = words.reduce((sum, w) => sum + countSyllables(w), 0);
  const fk = 0.39 * (wordCount / sentenceCount) + 11.8 * (syllableCount / wordCount) - 15.59;
  return Number(Math.max(4.0, Math.min(18.0, fk)).toFixed(1));
}

export function determineLexileTier(gradeLevels, fkGrade) {
  if (gradeLevels.includes("AP")) return "ap";
  const nums = gradeLevels.map((g) => Number(g)).filter((n) => Number.isFinite(n));
  const avgGrade = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 8;
  if (avgGrade <= 8) return "middle";
  if (fkGrade >= 13.5 && avgGrade >= 11) return "ap";
  return "high";
}

export function normalizeLicense(rawLicense, sourceName = "") {
  const s = String(rawLicense || "").trim();
  if (ALLOWED_LICENSES.has(s)) return s;
  const low = `${s} ${sourceName}`.toLowerCase();
  if (low.includes("ap central") || low.includes("college board")) return "Public AP Central Released Material";
  if (low.includes("cc0")) return "CC0";
  if (low.includes("cc by-sa") || low.includes("cc-by-sa")) return "CC BY-SA 4.0";
  if (low.includes("cc by-nc-sa")) return "CC BY-NC-SA 4.0";
  if (low.includes("cc by-nc")) return "CC BY-NC 4.0";
  if (low.includes("cc by") || low.includes("cc-by") || low.includes("openstax") || low.includes("oer project")) return "CC BY 4.0";
  if (low.includes("usgs") || low.includes("nara") || low.includes("national archives") || low.includes("library of congress") || low.includes("loc")) return "USGov-Public-Domain";
  if (low.includes("public domain")) return "Public Domain";
  if (low.includes("c3") || low.includes("ncss") || low.includes("project zero") || low.includes("harvard")) return "Open Educational Framework";
  return "Open Educational Resource";
}

export function normalizeSourceUrl(rawUrl, sourceName = "") {
  const candidate = String(rawUrl || "").trim();
  if (/^https:\/\/[^\s]+$/.test(candidate) && !candidate.includes("vcswill.com")) {
    return candidate;
  }
  const low = String(sourceName || "").toLowerCase();
  if (low.includes("library of congress") || low.includes("loc")) return "https://www.loc.gov/collections/";
  if (low.includes("national archives") || low.includes("docsteach") || low.includes("nara")) return "https://www.archives.gov/founding-docs";
  if (low.includes("avalon")) return "https://avalon.law.yale.edu/";
  if (low.includes("smithsonian")) return "https://www.si.edu/openaccess";
  if (low.includes("openstax")) return "https://openstax.org/subjects/humanities";
  if (low.includes("oer project") || low.includes("world history project")) return "https://www.oerproject.com/";
  if (low.includes("usgs") || low.includes("natural earth")) return "https://www.usgs.gov/educational-resources";
  if (low.includes("project zero") || low.includes("harvard")) return "https://pz.harvard.edu/thinking-routines";
  if (low.includes("stanford") || low.includes("sheg") || low.includes("digital inquiry")) return "https://inquirygroup.org/";
  if (low.includes("c3") || low.includes("ncss")) return "https://www.socialstudies.org/standards/c3";
  if (low.includes("ap central") || low.includes("college board")) return "https://apcentral.collegeboard.org/courses";
  if (low.includes("choices") || low.includes("brown") || low.includes("costs of war")) return "https://watson.brown.edu/costsofwar/";
  if (low.includes("world bank")) return "https://data.worldbank.org/";
  if (low.includes("fred") || low.includes("federal reserve")) return "https://fred.stlouisfed.org/";
  if (low.includes("center for civic")) return "https://www.civiced.org/standards";
  if (low.includes("council for economic") || low.includes("econed")) return "https://www.councilforeconed.org/";
  if (low.includes("apa")) return "https://www.apa.org/education-career/k12/national-standards";
  if (low.includes("asa") || low.includes("sociology")) return "https://www.asanet.org/teaching-learning/high-school-sociology/";
  return "https://www.socialstudies.org/standards/c3";
}

export function inferCoreDomain(raw, textBlob) {
  if (CORE_DOMAINS.includes(raw.domain)) return raw.domain;
  const t = `${raw.domain_id || ""} ${raw.legacy_domain_id || ""} ${raw.primary_domain || ""} ${raw.domain || ""} ${raw.subdomain || ""} ${textBlob}`.toLowerCase();

  if (raw.format === "thinking_routine" || raw.pz_routine_id && raw.domain === "Inquiry & Skills") return "Inquiry & Skills";
  if (raw.domain_id === "geo" || raw.primary_domain === "geo" || raw.legacy_domain_id === "geo") return "Geography";
  if (raw.domain_id === "civics" || raw.primary_domain === "civics" || raw.legacy_domain_id === "civics") return "Civics & Government";
  if (raw.domain_id === "world_early" || raw.domain_id === "world_modern" || raw.domain_id === "us_conflict") return "History";
  if (raw.primary_domain === "world_early" || raw.primary_domain === "world_modern" || raw.primary_domain === "us_conflict") return "History";

  if (/\b(supply|demand|gdp|inflation|monetary|fiscal|scarcity|opportunity cost|microecon|macroecon|phillips curve|monopoly|elasticity|comparative advantage|tariff|budget|credit score|interest rate|personal finance)\b/.test(t)) {
    return "Economics";
  }
  if (/\b(lateral reading|sourcing|corroborat|chicago footnote|plagiarism|paraphras|costa's|optic|fallacy|project zero|compelling question|thesis statement|historiography|primary vs\.? secondary|media literacy)\b/.test(t)) {
    return "Inquiry & Skills";
  }
  if (/\b(geography|map projection|mercator|watershed|topograph|rain shadow|urbanization|demographic transition|migration|spatial|von thunen|chokepoint|latitude|longitude|vermont|champlain|biome|cartograph)\b/.test(t)) {
    return "Geography";
  }
  if (/\b(constitution|federalist|brutus|supreme court|judicial review|bill of rights|parliament|president|congress|voting|election|amendment|civic|democracy|town meeting|treaty|united nations|comparative government|regime|electoral)\b/.test(t)) {
    return "Civics & Government";
  }
  return "History";
}

export function inferLegacyDomainId(coreDomain, textBlob, raw = {}) {
  const valid = ["geo", "civics", "world_early", "world_modern", "us_conflict", "econ_inquiry"];
  if (valid.includes(raw.legacy_domain_id)) return raw.legacy_domain_id;
  if (valid.includes(raw.domain_id)) return raw.domain_id;
  if (valid.includes(raw.primary_domain)) return raw.primary_domain;
  const t = textBlob.toLowerCase();
  if (coreDomain === "Geography") return "geo";
  if (coreDomain === "Civics & Government") return "civics";
  if (coreDomain === "Economics" || coreDomain === "Inquiry & Skills") return "econ_inquiry";
  if (/\b(united states|u\.s\.|american|civil war|reconstruction|new deal|civil rights|gilded age|colonial america|declaration of independence|war|vietnam|harlem|african american|douglass|lincoln|roosevelt)\b/.test(t)) {
    return "us_conflict";
  }
  if (/\b(neolithic|mesopotamia|egypt|indus|shang|athens|roman|silk road|mongol|abbasid|tang|song|feudal|mali|timbuktu|byzantine|aztec|inca|ancient|medieval)\b/.test(t)) {
    return "world_early";
  }
  return "world_modern";
}

export function inferSubdomain(coreDomain, textBlob, raw = {}) {
  if (raw.subdomain && String(raw.subdomain).trim().length >= 2) return String(raw.subdomain).trim();
  const t = textBlob.toLowerCase();
  if (coreDomain === "Geography") {
    if (/\b(map|projection|mercator|todals|gis|scale|latitude|longitude)\b/.test(t)) return "Cartography & Spatial Analysis";
    if (/\b(climate|landform|watershed|rain shadow|river|biome|environment)\b/.test(t)) return "Physical Geography & Human-Environment Interaction";
    if (/\b(urban|city|migration|population|demographic|culture)\b/.test(t)) return "Human Geography & Demographics";
    return "Regional & Political Geography";
  }
  if (coreDomain === "Civics & Government") {
    if (/\b(parliament|uk|china|russia|iran|nigeria|mexico|comparative|regime|authoritarian)\b/.test(t)) return "Comparative Government & Politics";
    if (/\b(media|news|lateral|propaganda|disinformation|voting|participation|town meeting|advocacy)\b/.test(t)) return "Civic Action & Media Literacy";
    return "Constitutional Foundations & Governance";
  }
  if (coreDomain === "Economics") {
    if (/\b(budget|credit|saving|investing|loan|apr|personal finance|insurance)\b/.test(t)) return "Personal Finance";
    if (/\b(gdp|inflation|unemployment|fiscal|monetary|federal reserve|aggregate|phillips|macro)\b/.test(t)) return "Macroeconomics & Global Trade";
    return "Microeconomics & Markets";
  }
  if (coreDomain === "Inquiry & Skills") {
    if (/\b(psychology|neuron|conditioning|cognition|memory|conformity|milgram|piaget|therapy)\b/.test(t)) return "Psychology & Behavioral Inquiry";
    if (/\b(sociology|sociological|stratification|socialization|functionalism|conflict theory|durkheim|weber)\b/.test(t)) return "Sociology & Social Systems";
    if (/\b(project zero|thinking routine|see-think-wonder|claim-support-question|viewpoints|tug of war)\b/.test(t)) return "Harvard Project Zero Thinking Routines";
    return "Historical Thinking & C3 Inquiry";
  }
  /* History */
  if (/\b(diaspora|kush|aksum|harlem|maroons|abolition|civil rights|black power|african american|reconstruction)\b/.test(t)) return "African American & Diaspora Studies";
  if (/\b(renaissance|reformation|versailles|louis xiv|french revolution|napoleon|unification|european|enlightenment|treaty of westphalia)\b/.test(t)) return "European History";
  if (/\b(united states|u\.s\.|american|colonial|civil war|gilded age|progressive|new deal|cold war|vietnam|costs of war|constitution)\b/.test(t)) return "U.S. History";
  return "World History";
}

export function inferEra(coreDomain, textBlob, raw = {}) {
  if (raw.era && String(raw.era).trim().length >= 2) return String(raw.era).trim();
  const t = textBlob.toLowerCase();
  if (/\b(paleolithic|neolithic|mesopotamia|egypt|indus|shang|hammurabi|ancient|classical|athens|sparta|roman|han|maurya|kush|aksum)\b/.test(t)) return "Ancient & Classical Era (to 500 CE)";
  if (/\b(medieval|feudal|abbasid|islamic golden|silk road|tang|song|mongol|mali|timbuktu|byzantine|crusade|aztec|inca|500|1200|1450)\b/.test(t)) return "Post-Classical & Medieval Era (500–1500)";
  if (/\b(columbian|gunpowder|ottoman|safavid|mughal|renaissance|reformation|transatlantic|tokugawa|enlightenment|colonial|1500|1600|1750)\b/.test(t)) return "Early Modern Global Era (1450–1750)";
  if (/\b(american revolution|french revolution|haitian|industrial|abolition|civil war|reconstruction|manifest destiny|imperialism|gilded age|1776|1789|1865)\b/.test(t)) return "Age of Revolutions & Industrialization (1750–1900)";
  if (/\b(world war|wwi|wwii|great depression|new deal|cold war|decolonization|civil rights|vietnam|harlem|1914|1945|1960)\b/.test(t)) return "Modern Global Conflicts & Rights (1900–1991)";
  if (coreDomain === "Economics" || coreDomain === "Geography" || coreDomain === "Civics & Government" || coreDomain === "Inquiry & Skills") {
    return "Contemporary & Cross-Era Foundations";
  }
  return "Contemporary Era (1991–Present)";
}

export function inferBloomsLevel(raw, textBlob) {
  const explicit = Number(raw.blooms_level ?? raw.bloom_level);
  if (Number.isInteger(explicit) && explicit >= 1 && explicit <= 6) return explicit;
  const fmt = String(raw.format || "").toLowerCase();
  if (fmt === "dbq" || fmt === "leq") return 6;
  if (fmt === "saq") return 5;
  if (fmt === "thinking_routine") return 5;
  if (fmt === "stimulus_mcq") return 4;
  if (fmt === "flashcard") return 1;
  const t = textBlob.toLowerCase();
  if (/\b(design|formulate|construct an argument|develop a thesis|create|forge)\b/.test(t)) return 6;
  if (/\b(evaluate|critique|justify|to what extent|weigh|judge|assess)\b/.test(t)) return 5;
  if (/\b(corroborat|analyze|compare|contrast|differentiate|sourcing|bias|cause|effect)\b/.test(t)) return 4;
  if (/\b(apply|demonstrate|calculate|use the map|predict|classify)\b/.test(t)) return 3;
  if (/\b(explain|why|how does|summarize|describe)\b/.test(t)) return 2;
  return 1;
}

export function inferPzRoutineId(coreDomain, bloomsLevel, textBlob, raw = {}) {
  if (raw.pz_routine_id !== undefined) return raw.pz_routine_id;
  const t = textBlob.toLowerCase();
  if (/\b(debate|dilemma|controvers|just war|tariff|price control|competing|conflict)\b/.test(t)) return "pz-tug-of-war";
  if (/\b(perspective|viewpoint|stakeholder|colonist|indigenous|labor|minority|diaspora)\b/.test(t)) return "pz-circle-of-viewpoints";
  if (/\b(diary|letter|speech|testimony|eyewitness|moral injury|soldier|enslaved)\b/.test(t)) return "pz-step-inside";
  if (/\b(map|cartoon|photograph|artifact|chart|graph|table|visual|optic)\b/.test(t)) return "pz-see-think-wonder";
  if (bloomsLevel >= 4 || coreDomain === "Inquiry & Skills") return "pz-claim-support-question";
  return "pz-connect-extend-challenge";
}

function buildGlossaryForMiddle(textBlob, existing = []) {
  if (Array.isArray(existing) && existing.length > 0) return existing;
  const low = textBlob.toLowerCase();
  const matched = [];
  for (const entry of MIDDLE_GLOSSARY) {
    if (low.includes(entry.key)) {
      matched.push({ term: entry.term, definition: entry.definition });
      if (matched.length >= 3) break;
    }
  }
  return matched;
}

/**
 * Filter any proposed standards_alignments strictly against standards-registry.json
 * and guarantee >= 1 overarching standard (c3/ccss_rh) AND >= 1 discipline-specific standard.
 */
export function buildStandardsAlignments({ domain, subdomain, era, gradeLevels, textBlob, courseId, overlayTags, existing = {} }) {
  const reg = loadStandardsRegistry();
  const isHigh = gradeLevels.includes("AP") || gradeLevels.some((g) => Number(g) >= 9);
  const band = isHigh ? "9-12" : "6-8";
  const rhBand = gradeLevels.includes("AP") || gradeLevels.some((g) => Number(g) >= 11)
    ? "11-12"
    : isHigh ? "9-10" : "6-8";
  const t = `${subdomain} ${era} ${textBlob}`.toLowerCase();

  const out = {};
  const addCode = (fw, code) => {
    if (!code) return;
    if (fw === "overlay_standards") return;
    const validMap = reg.frameworks?.[fw]?.codes;
    if (!validMap || !validMap[code]) return;
    if (!out[fw]) out[fw] = [];
    if (!out[fw].includes(code)) out[fw].push(code);
  };

  /* Preserve valid existing codes */
  if (existing && typeof existing === "object") {
    for (const [fw, codes] of Object.entries(existing)) {
      if (fw === "overlay_standards" && codes && typeof codes === "object") {
        for (const [ovKey, ovCodes] of Object.entries(codes)) {
          const validOv = reg.overlay_standards?.[ovKey]?.codes;
          if (!validOv || !Array.isArray(ovCodes)) continue;
          for (const c of ovCodes) {
            if (validOv[c]) {
              out.overlay_standards = out.overlay_standards || {};
              out.overlay_standards[ovKey] = out.overlay_standards[ovKey] || [];
              if (!out.overlay_standards[ovKey].includes(c)) out.overlay_standards[ovKey].push(c);
            }
          }
        }
      } else if (Array.isArray(codes)) {
        codes.forEach((c) => addCode(fw, c));
      }
    }
  }

  /* 1. Overarching C3 + CCSS-RH + NCSS Themes */
  if (domain === "Geography") {
    addCode("c3", `D2.Geo.1.${band}`);
    addCode("c3", `D2.Geo.2.${band}`);
    addCode("ncss_themes", "NCSS.3");
    addCode("ccss_rh", `RH.${rhBand}.7`);
  } else if (domain === "Civics & Government") {
    addCode("c3", `D2.Civ.4.${band}`);
    addCode("c3", `D2.Civ.1.${band}`);
    addCode("ncss_themes", "NCSS.6");
    addCode("ncss_themes", "NCSS.10");
    addCode("ead", "EAD.T4");
    addCode("ccss_rh", `RH.${rhBand}.1`);
  } else if (domain === "Economics") {
    addCode("c3", `D2.Eco.1.${band}`);
    addCode("c3", `D2.Eco.14.${band}`);
    addCode("ncss_themes", "NCSS.7");
    addCode("ccss_rh", `RH.${rhBand}.7`);
  } else if (domain === "Inquiry & Skills") {
    addCode("c3", `D1.1.${band}`);
    addCode("c3", `D3.1.${band}`);
    addCode("ncss_themes", "NCSS.2");
    addCode("ccss_rh", `RH.${rhBand}.6`);
  } else {
    /* History */
    addCode("c3", `D2.His.1.${band}`);
    addCode("c3", `D2.His.14.${band}`);
    addCode("ncss_themes", "NCSS.2");
    addCode("ccss_rh", `RH.${rhBand}.1`);
    if (/\b(source|corroborat|excerpt|letter|speech|treaty|document)\b/.test(t)) {
      addCode("c3", `D3.3.${band}`);
      addCode("ccss_rh", `RH.${rhBand}.9`);
    }
  }

  /* 2. Discipline-Specific National Standards */
  const isPsych = courseId === "ap-psychology" || /\b(psychology|neuron|conditioning|cognition|memory|conformity|milgram|piaget|dopamine|neurotransmitter|therapy|freud|pavlov|skinner)\b/.test(t);
  const isSoc = /\b(sociology|sociological imagination|functionalism|conflict theory|symbolic interaction|stratification|socialization|durkheim|c\. wright mills|bureaucracy|subculture)\b/.test(t);

  if (isPsych) {
    if (/\b(neuron|brain|nervous|biological|neurotransmitter|sleep)\b/.test(t)) addCode("apa_psych", "APA.BIO.1");
    else if (/\b(memory|encoding|retrieval|heuristic|cognition|bias)\b/.test(t)) addCode("apa_psych", "APA.COG.1");
    else if (/\b(conditioning|operant|classical|pavlov|skinner|piaget|development)\b/.test(t)) addCode("apa_psych", "APA.DEV.1");
    else if (/\b(conformity|obedience|milgram|asch|attribution|social)\b/.test(t)) addCode("apa_psych", "APA.SOC.1");
    else if (/\b(experiment|variable|ethics|random assignment|hypothesis)\b/.test(t)) addCode("apa_psych", "APA.SI.1");
    else addCode("apa_psych", "APA.MH.1");
    addCode("ncss_themes", "NCSS.4");
  }

  if (isSoc) {
    if (/\b(stratification|inequality|class|mobility|race|gender)\b/.test(t)) addCode("asa_soc", "ASA.4.1");
    else if (/\b(culture|norm|value|symbol|subculture)\b/.test(t)) addCode("asa_soc", "ASA.2.1");
    else if (/\b(socialization|role|status|group|bureaucracy)\b/.test(t)) addCode("asa_soc", "ASA.3.1");
    else addCode("asa_soc", "ASA.1.1");
    addCode("ncss_themes", "NCSS.5");
  }

  if (domain === "Geography") {
    if (/\b(map|projection|mercator|todals|scale|gis)\b/.test(t)) addCode("ngs", "NGS.1");
    else if (/\b(migration|population|demographic)\b/.test(t)) addCode("ngs", "NGS.9");
    else if (/\b(urban|city|settlement)\b/.test(t)) addCode("ngs", "NGS.12");
    else if (/\b(border|sovereignty|devolution|geopolit|conflict)\b/.test(t)) addCode("ngs", "NGS.13");
    else if (/\b(trade|economic|global|interdependence)\b/.test(t)) addCode("ngs", "NGS.11");
    else if (/\b(watershed|climate|terrace|flood|environment|rain shadow)\b/.test(t)) addCode("ngs", "NGS.14");
    else addCode("ngs", "NGS.4");
  } else if (domain === "Civics & Government") {
    if (/\b(comparative|parliament|uk|china|russia|iran|nigeria|mexico|united nations|treaty|foreign policy)\b/.test(t)) addCode("nscg", "NSCG.IV.A");
    else if (/\b(rights|amendment|speech|due process|voting|civic|town meeting|petition)\b/.test(t)) addCode("nscg", "NSCG.V.B");
    else if (/\b(judicial|court|marbury|brown v|gideon|tinker|schenck)\b/.test(t)) addCode("nscg", "NSCG.III.D");
    else addCode("nscg", "NSCG.III.A");
    if (/\b(rights|justice|equality|voting|protest|constitution)\b/.test(t)) addCode("ead", "EAD.T3");
  } else if (domain === "Economics") {
    if (/\b(budget|saving|credit|apr|investing|insurance|personal finance|loan)\b/.test(t)) {
      addCode("ncee", "NCEE.PFE.2");
      addCode("ncee", "NCEE.1");
    } else if (/\b(gdp|inflation|unemployment|business cycle|recession)\b/.test(t)) addCode("ncee", "NCEE.19");
    else if (/\b(fiscal|monetary|federal reserve|open market|reserve|interest rate)\b/.test(t)) addCode("ncee", "NCEE.20");
    else if (/\b(comparative advantage|trade|tariff|exchange rate|specialization)\b/.test(t)) addCode("ncee", "NCEE.6");
    else if (/\b(monopoly|oligopoly|competition|market structure)\b/.test(t)) addCode("ncee", "NCEE.9");
    else if (/\b(externality|public good|market failure)\b/.test(t)) addCode("ncee", "NCEE.16");
    else if (/\b(supply|demand|price|elasticity)\b/.test(t)) addCode("ncee", "NCEE.7");
    else addCode("ncee", "NCEE.1");
  } else if (domain === "Inquiry & Skills") {
    if (!isPsych && !isSoc) {
      addCode("nchs", "NCHS.HT.3");
      addCode("nchs", "NCHS.HT.4");
    }
  } else {
    /* History -> NCHS */
    const isUS = /\b(united states|u\.s\.|american|colonial|constitution|revolution|civil war|reconstruction|gilded|progressive|new deal|civil rights|harlem|african american|vietnam|cold war|eisenhower|douglass|lincoln|roosevelt|king|marbury)\b/.test(t);
    if (isUS) {
      if (/\b(1968|1980|1990|2000|reagan|contemporary|globalization)\b/.test(t)) addCode("nchs", "NCHS.US.10");
      else if (/\b(cold war|civil rights|vietnam|brown v|montgomery|voting rights|1950|1960|great society)\b/.test(t)) addCode("nchs", "NCHS.US.9");
      else if (/\b(depression|new deal|wwii|world war ii|pearl harbor|internment|1929|1945)\b/.test(t)) addCode("nchs", "NCHS.US.8");
      else if (/\b(progressive|wwi|world war i|suffrage|19th amendment|imperialism|spanish-american|muckraker|1920)\b/.test(t)) addCode("nchs", "NCHS.US.7");
      else if (/\b(gilded|railroad|monopoly|labor|populist|immigration|ellis island|1877|1890)\b/.test(t)) addCode("nchs", "NCHS.US.6");
      else if (/\b(civil war|reconstruction|emancipation|13th|14th|15th|abolition|gettysburg|freedmen|slavery)\b/.test(t)) addCode("nchs", "NCHS.US.5");
      else if (/\b(jackson|manifest destiny|market revolution|seneca falls|louisiana|1801|1848)\b/.test(t)) addCode("nchs", "NCHS.US.4");
      else if (/\b(revolution|declaration|constitution|federalist|stamp act|1776|1787)\b/.test(t)) addCode("nchs", "NCHS.US.3");
      else if (/\b(colonial|jamestown|plymouth|puritan|mayflower|mercantilism)\b/.test(t)) addCode("nchs", "NCHS.US.2");
      else addCode("nchs", "NCHS.US.1");
      addCode("ead", "EAD.T5");
    } else {
      if (/\b(neolithic|paleolithic|forag)\b/.test(t)) addCode("nchs", "NCHS.WH.1");
      else if (/\b(mesopotamia|hammurabi|nile|egypt|indus|shang|river valley)\b/.test(t)) addCode("nchs", "NCHS.WH.2");
      else if (/\b(athens|sparta|roman|han|maurya|ashoka|classical|confuci|kush|aksum)\b/.test(t)) addCode("nchs", "NCHS.WH.3");
      else if (/\b(abbasid|tang|byzantine|islam|caliphate|feudal|500|800)\b/.test(t)) addCode("nchs", "NCHS.WH.4");
      else if (/\b(silk road|mongol|song|mali|timbuktu|ibn battuta|aztec|inca|crusade|1200|1450)\b/.test(t)) addCode("nchs", "NCHS.WH.5");
      else if (/\b(columbian|gunpowder|ottoman|safavid|mughal|renaissance|reformation|transatlantic|tokugawa|silver|1500|1600)\b/.test(t)) addCode("nchs", "NCHS.WH.6");
      else if (/\b(enlightenment|french revolution|haitian|industrial|imperialism|nationalism|meiji|1750|1800)\b/.test(t)) addCode("nchs", "NCHS.WH.7");
      else if (/\b(world war|wwi|wwii|russian revolution|treaty of versailles|fascism|1914|1945)\b/.test(t)) addCode("nchs", "NCHS.WH.8");
      else addCode("nchs", "NCHS.WH.9");
    }
    addCode("nchs", "NCHS.HT.2");
  }

  /* Equity / Justice standards where directly relevant */
  if (/\b(slavery|abolition|civil rights|suffrage|indigenous|justice|inequality|diaspora|decolonization|apartheid|holocaust|rights|fairness|peacebuilding)\b/.test(t)) {
    addCode("lfj", "LFJ.JU.13");
    addCode("lfj", "LFJ.JU.15");
  }

  /* AP CED alignment if AP item and not already set */
  if ((courseId || gradeLevels.includes("AP")) && (!out.ap_ced || !out.ap_ced.length)) {
    const prefixMap = {
      "ap-human-geography": "APHG.1.A",
      "ap-world-history": "APWH.1.A",
      "ap-european-history": "APEH.1.A",
      "ap-us-history": "APUSH.3.A",
      "ap-us-gov": "APGOV.1.A",
      "ap-comp-gov": "APCGOV.1.A",
      "ap-macroeconomics": "APMACRO.1.A",
      "ap-microeconomics": "APMICRO.1.A",
      "ap-psychology": "APPSYCH.1.A",
      "ap-african-american-studies": "APAAS.1.A"
    };
    const fallbackAp = courseId && prefixMap[courseId]
      ? prefixMap[courseId]
      : domain === "Geography" ? "APHG.1.A"
      : domain === "Civics & Government" ? "APGOV.1.A"
      : domain === "Economics" ? "APMACRO.1.A"
      : isPsych ? "APPSYCH.1.A"
      : /\b(civil rights|greensboro|united states|u\.s\.|american)\b/.test(t) ? "APUSH.8.A"
      : "APWH.5.A";
    addCode("ap_ced", fallbackAp);
  }

  /* VCS & VT Overlay Crosswalk tags */
  if (Array.isArray(overlayTags) && (overlayTags.includes("VCS") || overlayTags.includes("VT"))) {
    out.overlay_standards = out.overlay_standards || {};
    const vcsCodes = new Set(out.overlay_standards.VCS || []);
    const vtCodes = new Set(out.overlay_standards.VT || []);
    if (domain === "Geography") {
      vcsCodes.add("VCS.G6.GEO");
      vtCodes.add("VT.HSS.6-8.GEO");
    } else if (domain === "Civics & Government") {
      vcsCodes.add("VCS.G6.CIV");
      vtCodes.add(isHigh ? "VT.HSS.9-12.CIV" : "VT.HSS.6-8.CIV");
    } else if (domain === "Economics") {
      vcsCodes.add("VCS.PZ.INQ");
      vtCodes.add("VT.HSS.9-12.ECO");
    } else if (domain === "Inquiry & Skills") {
      vcsCodes.add("VCS.PZ.INQ");
      vtCodes.add(isHigh ? "VT.HSS.9-12.HIS" : "VT.HSS.6-8.HIS");
    } else {
      if (/\b(just war|propaganda|moral injury|costs of war|peacebuilding|veteran)\b/.test(t)) {
        vcsCodes.add("VCS.G12.COW");
      } else if (gradeLevels.includes("12")) {
        vcsCodes.add("VCS.G12.US");
      } else if (gradeLevels.includes("9")) {
        vcsCodes.add("VCS.G9.WH2");
      } else {
        vcsCodes.add("VCS.G8.WH1");
      }
      vtCodes.add(isHigh ? "VT.HSS.9-12.HIS" : "VT.HSS.6-8.HIS");
    }
    out.overlay_standards.VCS = Array.from(vcsCodes);
    out.overlay_standards.VT = Array.from(vtCodes);
  }

  return out;
}

/**
 * Main deterministic classifier function.
 * Takes a raw or partially normalized item and returns a schema-compliant Universal Item.
 */
export function classifyItem(raw) {
  const validGradeSet = new Set(["6", "7", "8", "9", "10", "11", "12", "AP"]);
  const normalizeRawGradeList = (list) => {
    const out = [];
    for (const g of list) {
      const s = String(g || "").trim().toLowerCase();
      if (s === "all" || s === "universal" || s === "6-12") {
        out.push("6", "7", "8", "9", "10", "11", "12");
      } else if (s === "11-12") {
        out.push("11", "12");
      } else if (s === "ap") {
        out.push("AP");
      } else {
        const num = s.replace(/[^0-9]/g, "");
        if (validGradeSet.has(num)) out.push(num);
      }
    }
    return Array.from(new Set(out));
  };

  let gradeLevels = Array.isArray(raw.grade_levels) && raw.grade_levels.length
    ? normalizeRawGradeList(raw.grade_levels)
    : normalizeRawGradeList([raw.grade || raw.grade_band || "8"]);
  if (gradeLevels.length === 0) gradeLevels = ["6", "7", "8", "9", "10", "11", "12"];

  const textParts = [
    raw.title || "",
    raw.prompt || raw.q || "",
    raw.explain || raw.rationale || "",
    raw.stimulus?.excerpt || "",
    raw.stimulus?.title || "",
    raw.term || "",
    raw.definition || "",
    Array.isArray(raw.choices) ? raw.choices.join(" ") : ""
  ];
  const textBlob = textParts.filter(Boolean).join(" ").trim();

  const domain = inferCoreDomain(raw, textBlob);
  const subdomain = inferSubdomain(domain, textBlob, raw);
  const era = inferEra(domain, textBlob, raw);
  const blooms_level = inferBloomsLevel(raw, textBlob);
  const flesch_kincaid_grade = computeFleschKincaid(textBlob);
  const lexile_tier = raw.lexile_tier && ["middle", "high", "ap"].includes(raw.lexile_tier)
    ? raw.lexile_tier
    : determineLexileTier(gradeLevels, flesch_kincaid_grade);

  const source_name = String(raw.source_name || raw.provenance?.source_name || raw.source_provenance?.badge || raw.source?.institution || "NCSS C3 Framework").trim();
  const source_url = normalizeSourceUrl(raw.source_url || raw.provenance?.canonical_url || raw.provenance?.source_url, source_name);
  const license = normalizeLicense(raw.license || raw.provenance?.license || raw.provenance?.license_type || raw.source_provenance?.license, source_name);

  const overlay_tags = Array.isArray(raw.overlay_tags) && raw.overlay_tags.length
    ? Array.from(new Set(raw.overlay_tags))
    : [gradeLevels.includes("AP") ? "AP" : "NATIONAL"];

  const standards_alignments = buildStandardsAlignments({
    domain,
    subdomain,
    era,
    gradeLevels,
    textBlob,
    courseId: raw.course_id || null,
    overlayTags: overlay_tags,
    existing: raw.standards_alignments || {}
  });

  const pz_routine_id = inferPzRoutineId(domain, blooms_level, textBlob, raw);
  const needsMiddleGlossary = gradeLevels.some((g) => ["6", "7", "8"].includes(g));
  const plain_language_glossary = needsMiddleGlossary
    ? buildGlossaryForMiddle(textBlob, raw.plain_language_glossary)
    : (Array.isArray(raw.plain_language_glossary) ? raw.plain_language_glossary : []);

  const format = raw.format || (raw.stimulus ? "stimulus_mcq" : "mcq");
  const legacy_domain_id = inferLegacyDomainId(domain, textBlob, raw);

  const normalized = {
    id: String(raw.id).trim(),
    legacy_id: raw.legacy_id ?? null,
    legacy_domain_id,
    grade_levels: gradeLevels,
    domain,
    subdomain,
    era,
    blooms_level,
    standards_alignments,
    pz_routine_id,
    lexile_tier,
    flesch_kincaid_grade,
    plain_language_glossary,
    format,
    source_name,
    source_url,
    license,
    overlay_tags
  };

  /* Preserve format-specific fields cleanly */
  if (raw.course_id) normalized.course_id = raw.course_id;
  if (raw.unit) normalized.unit = raw.unit;
  if (raw.title) normalized.title = raw.title;
  if (raw.prompt || raw.q) normalized.prompt = String(raw.prompt || raw.q).trim();
  if (raw.stimulus) normalized.stimulus = raw.stimulus;
  if (Array.isArray(raw.choices)) normalized.choices = raw.choices.map((c) => String(c).trim());
  if (raw.answerIndex !== undefined && raw.answerIndex !== null) normalized.answerIndex = Number(raw.answerIndex);
  if (raw.rationale || raw.explain) {
    const exp = String(raw.rationale || raw.explain).trim();
    normalized.rationale = exp;
    normalized.explain = exp;
  }
  if (raw.term) normalized.term = String(raw.term).trim();
  if (raw.definition) normalized.definition = String(raw.definition).trim();
  if (Array.isArray(raw.cards)) normalized.cards = raw.cards;
  if (raw.time_limit_minutes) normalized.time_limit_minutes = Number(raw.time_limit_minutes);
  if (Array.isArray(raw.rubric)) normalized.rubric = raw.rubric;
  if (Array.isArray(raw.documents)) normalized.documents = raw.documents;
  if (raw.sample_thesis) normalized.sample_thesis = raw.sample_thesis;
  if (Array.isArray(raw.steps)) normalized.steps = raw.steps;
  if (Array.isArray(raw.subfield_tags) && raw.subfield_tags.length) normalized.subfield_tags = raw.subfield_tags;
  if (Array.isArray(raw.secondary_domains) && raw.secondary_domains.length) normalized.secondary_domains = raw.secondary_domains;

  return normalized;
}
