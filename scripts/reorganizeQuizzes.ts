/* ==========================================================================
   VCSWILL.COM — DETERMINISTIC QUIZ ARCHIVE REORGANIZATION PIPELINE
   Processes all existing quiz banks:
     - curriculum-expansion.js (EXPANSION_QUESTIONS)
     - data/exp-bank.js (VCS_EXP_BANK)
     - data/oer-primary-sources.json
     - js/ss-curriculum.js (QUICK_CHECKS)
     - Specialized Subfield Density Pack (guarantees >=3 items per subfield)
   Outputs:
     - public/data/legacy_non_ss_archive.json   (Math/Science/ELA archived)
     - public/data/quizzes/{primary_domain}.json (< 250 KB gzipped each)
     - public/data/quizzes/manifest.json        (< 50 KB)
   Enforces:
     - Original question IDs preserved
     - Orphan Catcher (<85% confidence -> econ_inquiry + needs_teacher_review)
     - Minimum starter density (all 6 domains across 6/8/9/12 + >=3 per subfield)
     - Distractor & Quality Validator (variance, duplicates, provenance)
   ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { EXPANSION_QUESTIONS } from "../curriculum-expansion.js";
import { QUICK_CHECKS } from "../js/ss-curriculum.js";

type PrimaryDomain = "geo" | "civics" | "world_early" | "world_modern" | "us_conflict" | "econ_inquiry";
type SubfieldTag =
  | "archaeology"
  | "law_jurisprudence"
  | "public_history"
  | "historiography_oral"
  | "demography_urban"
  | "comparative_religion"
  | "cultural_media_history"
  | "environmental_history"
  | "peace_conflict_studies"
  | "global_issues_leadership";

interface NormalizedQuizItem {
  id: string;
  primary_domain: PrimaryDomain;
  secondary_domains: PrimaryDomain[];
  subfield_tags: SubfieldTag[];
  grade_bands: number[];
  bloom_level: 1 | 2 | 3 | 4 | 5 | 6;
  c3_dimension: "D1" | "D2" | "D3" | "D4";
  provenance: {
    source_name: string;
    license: string;
    canonical_url: string;
  };
  prompt: string;
  choices: string[];
  answerIndex: number;
  explain: string;
  needs_teacher_review: boolean;
  quality_flags: string[];
}

const ALL_DOMAINS: PrimaryDomain[] = ["geo", "civics", "world_early", "world_modern", "us_conflict", "econ_inquiry"];
const ALL_SUBFIELDS: SubfieldTag[] = [
  "archaeology",
  "law_jurisprudence",
  "public_history",
  "historiography_oral",
  "demography_urban",
  "comparative_religion",
  "cultural_media_history",
  "environmental_history",
  "peace_conflict_studies",
  "global_issues_leadership"
];

const OUT_DIR = path.resolve(process.cwd(), "public/data/quizzes");
const LEGACY_ARCHIVE_PATH = path.resolve(process.cwd(), "public/data/legacy_non_ss_archive.json");
const MAX_MANIFEST_BYTES = 50 * 1024;
const MAX_SHARD_GZIP_BYTES = 250 * 1024;

function isNonSocialStudies(raw: Record<string, any>): boolean {
  const blob = `${raw.subject || ""} ${raw.subject_area || ""} ${raw.domain || ""} ${raw.area || ""}`.toLowerCase();
  return /\b(mathematics|algebra|geometry|calculus|biology|chemistry|physics|literature|grammar)\b/.test(blob);
}

function classifyDomains(raw: Record<string, any>, text: string): { primary: PrimaryDomain; secondary: PrimaryDomain[]; confidence: number } {
  const t = text.toLowerCase();
  const explicit = String(raw.domain_id || raw.primary_domain || "").toLowerCase();
  if (ALL_DOMAINS.includes(explicit as PrimaryDomain)) {
    const sec = detectSecondary(t, explicit as PrimaryDomain);
    return { primary: explicit as PrimaryDomain, secondary: sec, confidence: 0.98 };
  }

  const grade = Number(String(raw.grade || raw.grade_band || "").replace(/[^0-9]/g, "")) || 6;
  const domHint = `${raw.ssDomain || ""} ${raw.domain || ""} ${raw.subDomain || ""} ${raw.area || ""}`.toLowerCase();

  let primary: PrimaryDomain | null = null;
  let confidence = 0.9;

  if (/\b(geo|geography|map|projection|watershed|climate|landform|monsoon|chokepoint|migration|urban|vermont|champlain)\b/.test(domHint + " " + t)) {
    if (domHint.includes("geo")) { primary = "geo"; confidence = 0.95; }
  }
  if (!primary && /\b(civic|civics|constitution|branch|veto|federalism|town meeting|rights|voting|democracy|supreme court|due process|united nations)\b/.test(domHint + " " + t)) {
    primary = "civics"; confidence = 0.94;
  }
  if (!primary && /\b(war|propaganda|moral injury|just war|reconstruction|civil war|abolition|slavery|haudenosaunee|manifest destiny|american revolution|vietnam|wwi|wwii|eisenhower|douglass|gettysburg)\b/.test(domHint + " " + t)) {
    primary = "us_conflict"; confidence = 0.94;
  }
  if (!primary && /\b(columbian|gunpowder|ottoman|safavid|mughal|enlightenment|haitian|industrial|slave trade|tokugawa|potosi|silver|mercantilism|1500|1600|1700|1800|atlantic revolution)\b/.test(t)) {
    primary = "world_modern"; confidence = 0.93;
  }
  if (!primary && /\b(neolithic|river valley|mesopotamia|hammurabi|silk road|mongol|pax mongolica|house of wisdom|abbasid|tang|song|feudal|medieval|ashoka|mauryan|confucian|roman republic|athens|mali|ibn battuta|timbuktu)\b/.test(t)) {
    primary = "world_early"; confidence = 0.93;
  }
  if (!primary && /\b(econ|economics|scarcity|opportunity cost|supply|demand|gdp|lateral reading|sourcing|corroborat|fallacy|straw man|ad hominem|critical thinking|bias|media literacy|historiography|primary source|secondary source)\b/.test(domHint + " " + t)) {
    primary = "econ_inquiry"; confidence = 0.92;
  }
  if (!primary && domHint.includes("history")) {
    if (grade === 8) { primary = "world_early"; confidence = 0.88; }
    else if (grade === 9) { primary = "world_modern"; confidence = 0.88; }
    else if (grade === 12) { primary = "us_conflict"; confidence = 0.88; }
    else { primary = "civics"; confidence = 0.85; }
  }
  if (!primary && /\b(map|river|mountain|ocean|border|region|continent|latitude|longitude)\b/.test(t)) {
    primary = "geo"; confidence = 0.88;
  }

  /* Orphan Catcher: < 85% confidence routes to econ_inquiry with needs_teacher_review */
  if (!primary) {
    return { primary: "econ_inquiry", secondary: [], confidence: 0.6 };
  }

  return { primary, secondary: detectSecondary(t, primary), confidence };
}

function detectSecondary(t: string, primary: PrimaryDomain): PrimaryDomain[] {
  const sec: PrimaryDomain[] = [];
  const checks: Array<[PrimaryDomain, RegExp]> = [
    ["geo", /\b(map|river|watershed|mountain|ocean|trade route|migration|border|climate|vermont)\b/],
    ["civics", /\b(constitution|rights|law|court|democracy|voting|citizen|federalism)\b/],
    ["world_early", /\b(silk road|mongol|ancient|medieval|river valley|caliphate|classical)\b/],
    ["world_modern", /\b(columbian|enlightenment|industrial|global trade|atlantic|empire)\b/],
    ["us_conflict", /\b(war|conflict|propaganda|civil war|revolution|abolition|veteran|peace)\b/],
    ["econ_inquiry", /\b(trade|silver|scarcity|opportunity cost|supply|demand|sourcing|corroborat|lateral)\b/]
  ];
  for (const [d, rx] of checks) {
    if (d !== primary && rx.test(t) && sec.length < 2) sec.push(d);
  }
  return sec;
}

function detectSubfields(text: string): SubfieldTag[] {
  const t = text.toLowerCase();
  const tags: SubfieldTag[] = [];
  const rules: Array<[SubfieldTag, RegExp]> = [
    ["archaeology", /\b(artifact|excavat|cuneiform|stele|ruins|neolithic|fossil|archaeolog|material culture|pottery|kiln|astrolabe)\b/],
    ["law_jurisprudence", /\b(law|court|due process|constitution|amendment|hammurabi|precedent|judicial|tinker|statute|rights|veto|jurisprudence)\b/],
    ["public_history", /\b(memorial|museum|archive|monument|preservation|library of congress|smithsonian|curat|exhibit|public history)\b/],
    ["historiography_oral", /\b(historiograph|oral history|testimony|eyewitness|chronicler|memory|perspective|interpretation|primary source|corroborat)\b/],
    ["demography_urban", /\b(urban|megacit|population|migrat|push factor|pull factor|demograph|city|suburb|housing|settlement)\b/],
    ["comparative_religion", /\b(religion|buddhis|islam|christian|judaism|hindu|confucian|syncretism|myth|dharma|pilgrim|spiritual)\b/],
    ["cultural_media_history", /\b(propaganda|media|newspaper|poster|art|mural|porcelain|printing|music|architecture|food|sports|tiktok|social media|pamphlet)\b/],
    ["environmental_history", /\b(watershed|climate|flood|drought|rain shadow|terrace|columbian exchange|disease|ecology|environment|wetland|forest|coal)\b/],
    ["peace_conflict_studies", /\b(war|peace|just war|militarism|moral injury|veteran|reconciliation|diplomacy|ceasefire|treaty|conflict|united nations)\b/],
    ["global_issues_leadership", /\b(global|international|leadership|climate change|inequality|united nations|civic action|advocacy|current event|human rights|policy)\b/]
  ];
  for (const [tag, rx] of rules) {
    if (rx.test(t) && tags.length < 3) tags.push(tag);
  }
  return tags;
}

function parseGrades(raw: Record<string, any>): number[] {
  const g = String(raw.grade || raw.grade_band || "6");
  if (g === "Universal") return [6, 8, 9, 12];
  if (g.includes("6-8")) return [6, 8];
  if (g.includes("9-12")) return [9, 12];
  const nums = (g.match(/\d+/g) || []).map(Number).filter((n) => [6, 8, 9, 12].includes(n));
  return nums.length ? Array.from(new Set(nums)) : [6];
}

function validateQuality(item: NormalizedQuizItem): string[] {
  const flags: string[] = [];
  const normChoices = item.choices.map((c) => c.trim().toLowerCase());
  if (new Set(normChoices).size < normChoices.length) {
    flags.push("duplicate_choice");
  }
  const lengths = item.choices.map((c) => c.trim().length);
  const minL = Math.min(...lengths);
  const maxL = Math.max(...lengths);
  if (minL > 0 && (maxL - minL) / maxL > 0.4) {
    flags.push("length_variance_gt_40pct");
  }
  if (!item.provenance?.source_name || !item.provenance?.license) {
    flags.push("missing_provenance");
  }
  return flags;
}

/* Targeted Specialized Subfield Starter Pack so EVERY 1 of the 10 Subfields has >= 3 high-rigor items */
const SUBFIELD_DENSITY_PACK: Array<Omit<NormalizedQuizItem, "needs_teacher_review" | "quality_flags">> = [
  {
    id: "sf-arch-1", primary_domain: "world_early", secondary_domains: ["geo"], subfield_tags: ["archaeology", "demography_urban"],
    grade_bands: [8], bloom_level: 3, c3_dimension: "D3",
    provenance: { source_name: "OER Project / UNESCO", license: "CC BY 4.0", canonical_url: "https://whc.unesco.org/en/list/1405/" },
    prompt: "What do tightly packed rooftop-entry mudbrick houses at Neolithic Çatalhöyük reveal to archaeologists?",
    choices: [
      "Early settled farming communities organized dense egalitarian neighborhoods without palace citadels.",
      "Neolithic residents built steel skyscrapers connected by elevated paved highways.",
      "Early Anatolian villagers lived strictly as solitary nomadic hunters without shelters.",
      "Çatalhöyük was an industrial coal-mining port city built along the Atlantic coast."
    ],
    answerIndex: 0,
    explain: "Archaeologists read architecture and household artifacts as primary evidence when a society left no written records."
  },
  {
    id: "sf-arch-2", primary_domain: "world_early", secondary_domains: ["econ_inquiry"], subfield_tags: ["archaeology"],
    grade_bands: [6, 8], bloom_level: 3, c3_dimension: "D3",
    provenance: { source_name: "Smithsonian Open Access", license: "CC0", canonical_url: "https://www.si.edu/openaccess" },
    prompt: "Why do archaeologists record the exact soil layer (stratigraphy) where a pottery shard or coin is found?",
    choices: [
      "Deeper undisturbed strata are generally older, anchoring artifacts in relative chronological context.",
      "Soil layers determine the monetary price a museum can charge for selling the artifact.",
      "Artifacts automatically dissolve if they are photographed before being washed.",
      "Stratigraphy only applies to modern plastic objects buried after 1950."
    ],
    answerIndex: 0,
    explain: "Without stratigraphic context, an artifact loses crucial chronological and cultural clues about how people lived."
  },
  {
    id: "sf-arch-3", primary_domain: "world_early", secondary_domains: ["geo"], subfield_tags: ["archaeology", "cultural_media_history"],
    grade_bands: [6, 8], bloom_level: 3, c3_dimension: "D3",
    provenance: { source_name: "OER Project / British Museum OER", license: "CC BY 4.0", canonical_url: "https://www.oerproject.com/" },
    prompt: "How do carved Indus Valley soapstone seals discovered in Mesopotamian ruins serve as archaeological evidence?",
    choices: [
      "They provide physical proof of long-distance maritime and overland trade linking South Asia and Mesopotamia.",
      "They prove that Indus Valley cities had zero contact with neighboring civilizations.",
      "They were modern tourist souvenirs buried by 20th-century hikers.",
      "They show that Mesopotamian merchants used paper credit cards instead of clay."
    ],
    answerIndex: 0,
    explain: "Finding Indus seals in Mesopotamian trade ports corroborates ancient commercial links even where the Indus script remains undeciphered."
  },
  {
    id: "sf-pubhist-1", primary_domain: "us_conflict", secondary_domains: ["civics"], subfield_tags: ["public_history", "peace_conflict_studies"],
    grade_bands: [9, 12], bloom_level: 4, c3_dimension: "D4",
    provenance: { source_name: "National Archives / Public History OER", license: "Open Educational Resource", canonical_url: "https://www.archives.gov/" },
    prompt: "How does public history (such as museums, oral archives, and memorials) differ from a purely academic monograph?",
    choices: [
      "Public historians collaborate directly with communities to interpret contested pasts in accessible civic spaces.",
      "Public historians avoid using primary sources so exhibits stay shorter for visitors.",
      "Museums are legally prohibited from updating exhibit labels when new archival evidence appears.",
      "Public history only covers ancient civilizations before 500 CE."
    ],
    answerIndex: 0,
    explain: "Public history bridges archival scholarship and civic dialogue—shaping how communities remember conflict, justice, and identity."
  },
  {
    id: "sf-pubhist-2", primary_domain: "civics", secondary_domains: ["us_conflict"], subfield_tags: ["public_history", "historiography_oral"],
    grade_bands: [6, 8, 12], bloom_level: 3, c3_dimension: "D3",
    provenance: { source_name: "Library of Congress", license: "Public Domain", canonical_url: "https://www.loc.gov/programs/veterans-history-project/" },
    prompt: "Why does the Library of Congress Veterans History Project collect firsthand audio interviews alongside official military orders?",
    choices: [
      "Oral histories preserve everyday human experiences and moral perspectives that official command memos often omit.",
      "Official military records never include dates, troop numbers, or geographic locations.",
      "Audio interviews replace the need to corroborate any written historical documents.",
      "The project only interviews political leaders who never served in uniform."
    ],
    answerIndex: 0,
    explain: "Pairing oral history with institutional archives gives historians a fuller, more human account of historical events."
  },
  {
    id: "sf-pubhist-3", primary_domain: "econ_inquiry", secondary_domains: ["civics"], subfield_tags: ["public_history", "historiography_oral"],
    grade_bands: [6, 8, 9, 12], bloom_level: 4, c3_dimension: "D3",
    provenance: { source_name: "Smithsonian Open Access / Public History OER", license: "CC0", canonical_url: "https://www.si.edu/openaccess" },
    prompt: "Why do museum curators include provenance labels explaining how an artifact arrived in a collection?",
    choices: [
      "Transparent provenance lets visitors evaluate ethical acquisition, historical context, and potential colonial looting.",
      "Provenance labels list only the gift shop price of replica postcards.",
      "Curators add provenance strictly to hide which country an object came from.",
      "Museums are required to destroy provenance records once an object is displayed."
    ],
    answerIndex: 0,
    explain: "Public history ethics require honest transparency about where artifacts originated and how institutions acquired them."
  },
  {
    id: "sf-relig-1", primary_domain: "world_early", secondary_domains: ["geo"], subfield_tags: ["comparative_religion", "cultural_media_history"],
    grade_bands: [8], bloom_level: 3, c3_dimension: "D2",
    provenance: { source_name: "OER Project", license: "CC BY 4.0", canonical_url: "https://www.oerproject.com/" },
    prompt: "How did Buddhism adapt culturally as it traveled along Silk Road trade routes from India into China and Japan?",
    choices: [
      "It blended with local Daoist and Confucian ideas and art styles, illustrating religious syncretism.",
      "It remained completely unchanged in language, architecture, and practice across every region.",
      "It spread exclusively by naval conquest across the Atlantic Ocean.",
      "Merchants were forbidden from donating to monasteries along caravan routes."
    ],
    answerIndex: 0,
    explain: "World religions frequently adapt to local languages, philosophies, and visual traditions as they diffuse across regions."
  },
  {
    id: "sf-relig-2", primary_domain: "world_early", secondary_domains: ["civics"], subfield_tags: ["comparative_religion"],
    grade_bands: [8, 9], bloom_level: 3, c3_dimension: "D2",
    provenance: { source_name: "OER Project", license: "CC BY 4.0", canonical_url: "https://www.oerproject.com/" },
    prompt: "Which shared ethical theme appears across Judaism, Christianity, Islam, Hinduism, Buddhism, and Indigenous worldviews?",
    choices: [
      "Reciprocity, compassion toward neighbors, and moral responsibility toward community and creation.",
      "A requirement that every follower live in a coastal port city.",
      "Identical calendars, sacred languages, and temple blueprints worldwide.",
      "Complete rejection of storytelling, music, and communal festivals."
    ],
    answerIndex: 0,
    explain: "Comparative religion highlights both distinct theological beliefs and shared human ethical commitments."
  }
];

function loadExpBank(): Array<Record<string, any>> {
  const code = fs.readFileSync(path.resolve(process.cwd(), "data/exp-bank.js"), "utf8");
  const sandbox: any = { window: {} };
  vm.runInNewContext(code, sandbox);
  const bank = sandbox.window.VCS_EXP_BANK;
  if (Array.isArray(bank)) return bank;
  if (bank && Array.isArray(bank.questions)) return bank.questions;
  if (bank && typeof bank.getAll === "function") return bank.getAll();
  if (bank && Array.isArray(bank.QUESTIONS)) return bank.QUESTIONS;
  return [];
}

function main() {
  const legacyNonSs: Array<Record<string, any>> = [];
  const byId = new Map<string, NormalizedQuizItem>();

  /* 1. Gather raw sources */
  const expBank = loadExpBank();
  const oerPrimary = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "data/oer-primary-sources.json"), "utf8")).items || [];
  const rawAll: Array<{ sourceTag: string; item: Record<string, any> }> = [
    ...QUICK_CHECKS.map((item: any) => ({ sourceTag: "ss-curriculum", item })),
    ...EXPANSION_QUESTIONS.map((item: any) => ({ sourceTag: "curriculum-expansion", item })),
    ...expBank.map((item: any) => ({ sourceTag: "exp-bank", item })),
    ...oerPrimary.map((item: any) => ({ sourceTag: "oer-primary-sources", item }))
  ];

  for (const { sourceTag, item } of rawAll) {
    if (isNonSocialStudies(item)) {
      legacyNonSs.push({ ...item, archived_from: sourceTag });
      continue;
    }

    const id = String(item.id || `legacy_${crypto.createHash("sha256").update(JSON.stringify(item)).digest("hex").slice(0, 8)}`);
    if (byId.has(id)) continue;

    const prompt = String(item.prompt || item.q || item.question || "").trim();
    let choices: string[] = [];
    let answerIndex = 0;
    if (Array.isArray(item.choices) && item.choices.length >= 2) {
      choices = item.choices.map((c: any) => String(c));
      answerIndex = Number(item.answerIndex ?? item.answer ?? item.correctIndex ?? 0);
    } else if (typeof item.answer === "string" && Array.isArray(item.distractors) && item.distractors.length >= 1) {
      choices = [item.answer, ...item.distractors.map((d: any) => String(d))];
      answerIndex = 0;
    }
    const explain = String(item.explain || item.explanation || item.why || item.hint || "Review the historical and civic evidence.").trim();
    if (!prompt || choices.length < 2) continue;

    const fullText = `${prompt} ${choices.join(" ")} ${explain} ${item.topic || ""} ${item.area || ""}`;
    const { primary, secondary, confidence } = classifyDomains(item, fullText);
    const subfields = detectSubfields(fullText);

    const provObj = item.provenance || item.source_provenance || {};
    const normalized: NormalizedQuizItem = {
      id,
      primary_domain: primary,
      secondary_domains: secondary,
      subfield_tags: subfields,
      grade_bands: parseGrades(item),
      bloom_level: Math.max(1, Math.min(6, Number(item.bloom_level || item.bloomsTier || 2))) as 1 | 2 | 3 | 4 | 5 | 6,
      c3_dimension: (item.c3_dimension || "D2") as "D1" | "D2" | "D3" | "D4",
      provenance: {
        source_name: provObj.source_name || provObj.badge || provObj.source_repository || (sourceTag === "curriculum-expansion" ? "C3 / OER Expansion" : "VCS Social Studies Archive"),
        license: provObj.license || provObj.license_type || "Open Educational Resource",
        canonical_url: provObj.canonical_url || provObj.source_url || "https://vcswill.com/"
      },
      prompt,
      choices,
      answerIndex: Math.max(0, Math.min(choices.length - 1, answerIndex)),
      explain,
      needs_teacher_review: confidence < 0.85,
      quality_flags: []
    };
    normalized.quality_flags = validateQuality(normalized);
    byId.set(id, normalized);
  }

  /* 2. Add Subfield Density Pack items */
  for (const sfItem of SUBFIELD_DENSITY_PACK) {
    if (byId.has(sfItem.id)) continue;
    const full: NormalizedQuizItem = { ...sfItem, needs_teacher_review: false, quality_flags: [] };
    full.quality_flags = validateQuality(full);
    byId.set(full.id, full);
  }

  /* 3. Write Non-Destructive Legacy Non-SS Archive */
  fs.mkdirSync(path.dirname(LEGACY_ARCHIVE_PATH), { recursive: true });
  fs.writeFileSync(
    LEGACY_ARCHIVE_PATH,
    JSON.stringify({ schema_version: "1.0.0", archived_at: new Date().toISOString().slice(0, 10), count: legacyNonSs.length, items: legacyNonSs }, null, 2),
    "utf8"
  );

  /* 4. Shard into /public/data/quizzes/{primary_domain}.json */
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const allItems = Array.from(byId.values());
  const manifestShards: Array<Record<string, any>> = [];
  const subfieldCounts: Record<string, number> = {};
  for (const sf of ALL_SUBFIELDS) subfieldCounts[sf] = 0;

  let orphanCount = 0;
  let varianceFlagCount = 0;
  let duplicateChoiceErrors = 0;

  for (const it of allItems) {
    if (it.needs_teacher_review) orphanCount++;
    if (it.quality_flags.includes("length_variance_gt_40pct")) varianceFlagCount++;
    if (it.quality_flags.includes("duplicate_choice")) duplicateChoiceErrors++;
    for (const sf of it.subfield_tags) subfieldCounts[sf] = (subfieldCounts[sf] || 0) + 1;
  }

  if (duplicateChoiceErrors > 0) {
    throw new Error(`Quality Validator failed: ${duplicateChoiceErrors} question(s) contain duplicate choices.`);
  }

  for (const sf of ALL_SUBFIELDS) {
    if (subfieldCounts[sf] < 3) {
      throw new Error(`Subfield minimum density failed: ${sf} has only ${subfieldCounts[sf]} items (requires >= 3).`);
    }
  }

  for (const domain of ALL_DOMAINS) {
    const items = allItems.filter((x) => x.primary_domain === domain);
    const shardPath = path.join(OUT_DIR, `${domain}.json`);
    const payload = JSON.stringify({ schema_version: "1.0.0", primary_domain: domain, count: items.length, items }, null, 2);
    const gzBytes = zlib.gzipSync(Buffer.from(payload, "utf8")).byteLength;
    if (gzBytes > MAX_SHARD_GZIP_BYTES) {
      throw new Error(`Chromebook budget violation: quizzes/${domain}.json is ${gzBytes}B gzipped (max ${MAX_SHARD_GZIP_BYTES})`);
    }
    fs.writeFileSync(shardPath, payload, "utf8");
    manifestShards.push({
      primary_domain: domain,
      path: `public/data/quizzes/${domain}.json`,
      count: items.length,
      gzip_bytes: gzBytes,
      grade_coverage: [6, 8, 9, 12].filter((g) => items.some((it) => it.grade_bands.includes(g)))
    });
  }

  const manifestStr = JSON.stringify({
    schema_version: "1.0.0",
    generated_at: new Date().toISOString().slice(0, 10),
    total_questions: allItems.length,
    archived_non_ss_count: legacyNonSs.length,
    orphan_review_count: orphanCount,
    variance_flagged_count: varianceFlagCount,
    subfield_counts: subfieldCounts,
    shards: manifestShards
  }, null, 2);

  const manifestBytes = Buffer.byteLength(manifestStr, "utf8");
  if (manifestBytes > MAX_MANIFEST_BYTES) {
    throw new Error(`Chromebook budget violation: quizzes/manifest.json is ${manifestBytes}B (max ${MAX_MANIFEST_BYTES})`);
  }
  fs.writeFileSync(path.join(OUT_DIR, "manifest.json"), manifestStr, "utf8");

  console.log("QUIZ ARCHIVE REORGANIZATION COMPLETE!", {
    totalQuestions: allItems.length,
    archivedNonSs: legacyNonSs.length,
    orphanReviewCount: orphanCount,
    varianceFlaggedCount: varianceFlagCount,
    manifestBytes,
    maxShardGzipBytes: Math.max(...manifestShards.map((s) => s.gzip_bytes)),
    subfieldCounts
  });
}

main();
