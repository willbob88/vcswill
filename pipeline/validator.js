#!/usr/bin/env node
/**
 * pipeline/validator.js
 * 15-Check Quality Gate, SHA-256 Manifest Regenerator & Atomic Swap Engine.
 *
 * Guarantees:
 *  - Validates all Grades 6-12, 10 AP Course, Skills (Project Zero),
 *    Standards Registry, and Legacy ID Map shards across 15 strict checks.
 *  - Never overwrites live /public/data/ if ANY check fails.
 *  - Performs atomic swap with a fallback snapshot on success.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SCHEMA_PATH = path.join(ROOT, "schemas/content-schema.json");
const SNAPSHOT_DIR = path.join(ROOT, ".pipeline-snapshot");

const REQUIRED_GRADES = ["6", "7", "8", "9", "10", "11", "12"];
const REQUIRED_AP_COURSES = [
  "ap-human-geography",
  "ap-world-history",
  "ap-european-history",
  "ap-us-history",
  "ap-us-gov",
  "ap-comp-gov",
  "ap-macroeconomics",
  "ap-microeconomics",
  "ap-psychology",
  "ap-african-american-studies"
];
const REQUIRED_FRAMEWORKS = [
  "c3", "ncss_themes", "ccss_rh", "ead",
  "nchs", "ngs", "nscg", "ncee",
  "apa_psych", "asa_soc", "lfj", "ap_ced"
];
const REQUIRED_FLAGSHIP_PZ = [
  "pz-see-think-wonder",
  "pz-claim-support-question",
  "pz-circle-of-viewpoints",
  "pz-step-inside",
  "pz-connect-extend-challenge",
  "pz-tug-of-war"
];
const BLOCKED_PROPRIETARY_HOSTS = [
  "chegg.com", "coursehero.com", "quizlet.com", "albert.io",
  "heimler", "barrons", "princetonreview.com", "kaptest.com", "sparknotes.com"
];

const OVERARCHING_FRAMEWORKS = ["c3", "ccss_rh"];
const DISCIPLINE_FRAMEWORKS = ["nchs", "ngs", "nscg", "ncee", "apa_psych", "asa_soc", "ap_ced"];

const MAX_MANIFEST_BYTES = 50 * 1024;
const MAX_SHARD_GZIP_BYTES = 250 * 1024;

function sha256Short(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex").slice(0, 16);
}

function normalizeStem(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function readJsonSafe(filePath, errors, label) {
  if (!fs.existsSync(filePath)) {
    errors.push(`Missing file: ${label}`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    errors.push(`Invalid JSON in ${label}: ${err.message}`);
    return null;
  }
}

export function run15Checks(dataDir = path.join(ROOT, "public/data"), { writeManifest = true } = {}) {
  const results = [];
  const check = (num, name, fn) => {
    const errs = [];
    const info = fn(errs) || "";
    results.push({ num, name, passed: errs.length === 0, errors: errs, info });
    return errs.length === 0;
  };

  let schema = null;
  let registry = null;
  let pzDoc = null;
  let legacyMap = null;
  const gradeDocs = new Map();
  const apDocs = new Map();
  const allCurriculumItems = [];
  const itemShardLookup = new Map();

  /* CHECK 1: Schema & Multi-Framework Standards Registry Integrity */
  check(1, "Schema & Multi-Framework Standards Registry", (errs) => {
    schema = readJsonSafe(SCHEMA_PATH, errs, "schemas/content-schema.json");
    registry = readJsonSafe(path.join(dataDir, "standards/standards-registry.json"), errs, "public/data/standards/standards-registry.json");
    if (schema) {
      for (const reqField of ["id", "grade_levels", "domain", "subdomain", "era", "blooms_level", "standards_alignments", "pz_routine_id", "lexile_tier", "format", "source_name", "source_url", "license", "overlay_tags"]) {
        if (!(schema.required || []).includes(reqField)) errs.push(`content-schema.json missing required field '${reqField}'`);
      }
    }
    if (registry) {
      for (const fw of REQUIRED_FRAMEWORKS) {
        const codes = registry.frameworks?.[fw]?.codes;
        if (!codes || Object.keys(codes).length === 0) errs.push(`standards-registry.json missing codes for framework '${fw}'`);
      }
      for (const ov of ["VT", "NY", "CA", "TX_TEKS", "IB_MYP/DP"]) {
        const codes = registry.overlay_standards?.[ov]?.codes;
        if (!codes || Object.keys(codes).length === 0) errs.push(`standards-registry.json missing overlay_standards '${ov}'`);
      }
      if (registry.overlay_standards?.VCS) {
        errs.push("standards-registry.json must not contain bespoke VCS curriculum overlay (use VT / State & Federal standards)");
      }
    }
    const totalCodes = registry
      ? Object.values(registry.frameworks || {}).reduce((acc, f) => acc + Object.keys(f.codes || {}).length, 0) +
        Object.values(registry.overlay_standards || {}).reduce((acc, o) => acc + Object.keys(o.codes || {}).length, 0)
      : 0;
    return `${REQUIRED_FRAMEWORKS.length} federal/AP frameworks + 5 state/international crosswalks (${totalCodes} official codes)`;
  });

  /* CHECK 2: Required Shards Existence */
  check(2, "Required Universal Shards Presence", (errs) => {
    for (const g of REQUIRED_GRADES) {
      const doc = readJsonSafe(path.join(dataDir, `grades/grade-${g}.json`), errs, `grades/grade-${g}.json`);
      if (doc) {
        if (!Array.isArray(doc.items) || doc.items.length === 0) errs.push(`grades/grade-${g}.json has 0 items`);
        gradeDocs.set(g, doc);
        for (const it of doc.items || []) {
          allCurriculumItems.push({ item: it, shard: `grades/grade-${g}.json`, kind: "grade" });
          if (it.id) itemShardLookup.set(it.id, `grades/grade-${g}.json`);
        }
      }
    }
    for (const c of REQUIRED_AP_COURSES) {
      const doc = readJsonSafe(path.join(dataDir, `ap/${c}.json`), errs, `ap/${c}.json`);
      if (doc) {
        if (!Array.isArray(doc.items) || doc.items.length === 0) errs.push(`ap/${c}.json has 0 items`);
        apDocs.set(c, doc);
        for (const it of doc.items || []) {
          allCurriculumItems.push({ item: it, shard: `ap/${c}.json`, kind: "ap" });
          if (it.id) itemShardLookup.set(it.id, `ap/${c}.json`);
        }
      }
    }
    pzDoc = readJsonSafe(path.join(dataDir, "skills/project-zero.json"), errs, "skills/project-zero.json");
    legacyMap = readJsonSafe(path.join(dataDir, "legacyIdMap.json"), errs, "legacyIdMap.json");
    return `7 grade shards + 10 AP shards + project-zero.json + legacyIdMap.json (${allCurriculumItems.length} items)`;
  });

  /* CHECK 3: Schema Required Fields Validation */
  check(3, "JSON Schema Required Metadata Fields", (errs) => {
    const required = schema?.required || [];
    for (const { item, shard } of allCurriculumItems) {
      for (const field of required) {
        if (item[field] === undefined) {
          errs.push(`${shard} [${item.id || "?"}]: missing required field '${field}'`);
        }
      }
      if (!Array.isArray(item.grade_levels) || item.grade_levels.length === 0) {
        errs.push(`${shard} [${item.id}]: grade_levels must be a non-empty array`);
      }
      if (!Array.isArray(item.overlay_tags) || item.overlay_tags.length === 0) {
        errs.push(`${shard} [${item.id}]: overlay_tags must be a non-empty array`);
      }
    }
    return `Verified all ${required.length} required fields on ${allCurriculumItems.length} items`;
  });

  /* CHECK 4: Strict Enum & Numeric Bounds */
  check(4, "Domain, Format, Grade, Lexile & Bloom's Bounds", (errs) => {
    const validDomains = new Set(schema?.properties?.domain?.enum || []);
    const validFormats = new Set(schema?.properties?.format?.enum || []);
    const validTiers = new Set(schema?.properties?.lexile_tier?.enum || []);
    const validGrades = new Set(schema?.properties?.grade_levels?.items?.enum || []);

    for (const { item, shard } of allCurriculumItems) {
      if (!validDomains.has(item.domain)) errs.push(`${shard} [${item.id}]: invalid domain '${item.domain}'`);
      if (!validFormats.has(item.format)) errs.push(`${shard} [${item.id}]: invalid format '${item.format}'`);
      if (!validTiers.has(item.lexile_tier)) errs.push(`${shard} [${item.id}]: invalid lexile_tier '${item.lexile_tier}'`);
      if (!Number.isInteger(item.blooms_level) || item.blooms_level < 1 || item.blooms_level > 6) {
        errs.push(`${shard} [${item.id}]: blooms_level must be integer 1..6 (got ${item.blooms_level})`);
      }
      for (const g of item.grade_levels || []) {
        if (!validGrades.has(g)) errs.push(`${shard} [${item.id}]: invalid grade '${g}'`);
      }
    }
    return `All ${allCurriculumItems.length} items match 5 Core Domains, valid formats, tiers & Bloom 1-6`;
  });

  /* CHECK 5: Zero Orphan Standards Codes */
  check(5, "Zero Orphan Standards Codes Against Registry", (errs) => {
    let checkedCodes = 0;
    const allWithPz = [
      ...allCurriculumItems,
      ...((pzDoc?.flagship_routines || []).map((item) => ({ item, shard: "skills/project-zero.json" })))
    ];
    for (const { item, shard } of allWithPz) {
      const align = item.standards_alignments || {};
      for (const [fw, val] of Object.entries(align)) {
        if (fw === "overlay_standards") {
          for (const [ovKey, ovCodes] of Object.entries(val || {})) {
            const validOv = registry?.overlay_standards?.[ovKey]?.codes || {};
            for (const c of ovCodes || []) {
              checkedCodes += 1;
              if (!validOv[c]) errs.push(`${shard} [${item.id}]: orphan overlay standard '${ovKey}:${c}'`);
            }
          }
        } else {
          const validCodes = registry?.frameworks?.[fw]?.codes || {};
          for (const c of val || []) {
            checkedCodes += 1;
            if (!validCodes[c]) errs.push(`${shard} [${item.id}]: orphan standard code '${fw}:${c}'`);
          }
        }
      }
    }
    return `Verified ${checkedCodes} standard code references with 0 orphan codes`;
  });

  /* CHECK 6: Dual-Standard Coverage (Overarching + Discipline) */
  check(6, "Overarching + Discipline-Specific Standard Alignment", (errs) => {
    for (const { item, shard } of allCurriculumItems) {
      const align = item.standards_alignments || {};
      const hasOverarching = OVERARCHING_FRAMEWORKS.some((fw) => Array.isArray(align[fw]) && align[fw].length > 0);
      const hasDiscipline = DISCIPLINE_FRAMEWORKS.some((fw) => Array.isArray(align[fw]) && align[fw].length > 0);
      if (!hasOverarching) errs.push(`${shard} [${item.id}]: missing overarching standard (c3 or ccss_rh)`);
      if (!hasDiscipline) errs.push(`${shard} [${item.id}]: missing discipline-specific standard (nchs/ngs/nscg/ncee/apa_psych/asa_soc/ap_ced)`);
      if (item.grade_levels?.includes("AP") && (!Array.isArray(align.ap_ced) || align.ap_ced.length === 0)) {
        errs.push(`${shard} [${item.id}]: AP item missing ap_ced code`);
      }
    }
    return `100% of items carry overarching + discipline-specific alignments`;
  });

  /* CHECK 7: Strict Legal & License Compliance */
  check(7, "Strict Legal Provenance, URL & License Compliance", (errs) => {
    const validLicenses = new Set(schema?.properties?.license?.enum || []);
    for (const { item, shard } of allCurriculumItems) {
      if (!item.source_name || String(item.source_name).trim().length < 2) {
        errs.push(`${shard} [${item.id}]: missing source_name`);
      }
      if (!/^https:\/\/[^\s]+$/.test(item.source_url || "")) {
        errs.push(`${shard} [${item.id}]: invalid or non-HTTPS source_url '${item.source_url}'`);
      } else {
        const lowerUrl = item.source_url.toLowerCase();
        for (const bad of BLOCKED_PROPRIETARY_HOSTS) {
          if (lowerUrl.includes(bad)) errs.push(`${shard} [${item.id}]: proprietary/blocked source_url '${item.source_url}'`);
        }
      }
      if (!validLicenses.has(item.license)) {
        errs.push(`${shard} [${item.id}]: unapproved license '${item.license}'`);
      }
    }
    return `100% of items verified Public Domain / CC / Open Access / Public AP Central`;
  });

  /* CHECK 8: Global Duplicate ID Detection */
  check(8, "Global Unique Item ID Enforcement", (errs) => {
    const seen = new Map();
    for (const { item, shard } of allCurriculumItems) {
      if (!item.id) {
        errs.push(`${shard}: item missing id`);
        continue;
      }
      if (seen.has(item.id)) {
        errs.push(`Duplicate item ID '${item.id}' in ${shard} and ${seen.get(item.id)}`);
      } else {
        seen.set(item.id, shard);
      }
    }
    return `${seen.size} globally unique IDs across all grade & AP shards`;
  });

  /* CHECK 9: Duplicate Stem Detection */
  check(9, "Duplicate Prompt / Stem Detection", (errs) => {
    const perShard = new Map();
    for (const { item, shard } of allCurriculumItems) {
      if (!item.prompt) continue;
      const key = `${shard}::${item.format}::${normalizeStem(item.prompt)}`;
      if (perShard.has(key)) {
        errs.push(`Duplicate stem in ${shard}: '${item.id}' duplicates '${perShard.get(key)}'`);
      } else {
        perShard.set(key, item.id);
      }
    }
    return `0 duplicate stems across ${perShard.size} prompts`;
  });

  /* CHECK 10: Non-Empty Distractors, Unique Choices & Answer Rationales */
  check(10, "MCQ Choices, Answer Bounds & Rationale Quality", (errs) => {
    let mcqCount = 0;
    for (const { item, shard } of allCurriculumItems) {
      if (item.format !== "mcq" && item.format !== "stimulus_mcq") continue;
      mcqCount += 1;
      if (!Array.isArray(item.choices) || item.choices.length < 3) {
        errs.push(`${shard} [${item.id}]: MCQ must have >= 3 choices`);
        continue;
      }
      const trimmed = item.choices.map((c) => String(c || "").trim());
      if (trimmed.some((c) => c.length === 0)) {
        errs.push(`${shard} [${item.id}]: contains empty choice/distractor`);
      }
      if (new Set(trimmed.map((c) => c.toLowerCase())).size !== trimmed.length) {
        errs.push(`${shard} [${item.id}]: contains duplicate choices`);
      }
      if (!Number.isInteger(item.answerIndex) || item.answerIndex < 0 || item.answerIndex >= trimmed.length) {
        errs.push(`${shard} [${item.id}]: answerIndex ${item.answerIndex} out of bounds`);
      }
      if (!String(item.rationale || item.explain || "").trim()) {
        errs.push(`${shard} [${item.id}]: missing non-empty rationale/explain`);
      }
    }
    return `Validated ${mcqCount} MCQ & Stimulus-MCQ items`;
  });

  /* CHECK 11: Stimulus, FRQ/SAQ/DBQ/LEQ & Flashcard Format Integrity */
  check(11, "Stimulus, AP FRQ/DBQ/LEQ Rubric & Flashcard Integrity", (errs) => {
    let frqCount = 0, fcCount = 0, stimCount = 0;
    for (const { item, shard } of allCurriculumItems) {
      if (item.format === "stimulus_mcq") {
        stimCount += 1;
        if (!item.stimulus || !String(item.stimulus.excerpt || "").trim()) {
          errs.push(`${shard} [${item.id}]: stimulus_mcq missing stimulus.excerpt`);
        }
      } else if (["saq", "dbq", "leq"].includes(item.format)) {
        frqCount += 1;
        if (!Array.isArray(item.rubric) || item.rubric.length < 3) {
          errs.push(`${shard} [${item.id}]: ${item.format} missing College Board rubric (>= 3 criteria)`);
        }
        if (!item.time_limit_minutes || item.time_limit_minutes <= 0) {
          errs.push(`${shard} [${item.id}]: ${item.format} missing positive time_limit_minutes`);
        }
        if (item.format === "dbq" && (!Array.isArray(item.documents) || item.documents.length < 3)) {
          errs.push(`${shard} [${item.id}]: DBQ must include >= 3 primary source documents`);
        }
      } else if (item.format === "flashcard") {
        fcCount += 1;
        const hasCards = Array.isArray(item.cards) && item.cards.length > 0;
        const hasPair = Boolean(String(item.term || "").trim() && String(item.definition || "").trim());
        if (!hasCards && !hasPair) {
          errs.push(`${shard} [${item.id}]: flashcard missing cards[] or term/definition`);
        }
      }
    }
    return `Validated ${stimCount} stimulus items, ${frqCount} FRQ/SAQ/DBQ/LEQ workshops, ${fcCount} flashcard decks`;
  });

  /* CHECK 12: Harvard Project Zero Referential Integrity */
  check(12, "Harvard Project Zero Routines Referential Integrity", (errs) => {
    const validPz = new Set();
    for (const r of pzDoc?.flagship_routines || []) validPz.add(r.id);
    for (const r of pzDoc?.catalog || []) validPz.add(r.id);
    for (const reqId of REQUIRED_FLAGSHIP_PZ) {
      if (!validPz.has(reqId)) errs.push(`skills/project-zero.json missing flagship routine '${reqId}'`);
    }
    for (const { item, shard } of allCurriculumItems) {
      if (item.pz_routine_id !== null && !validPz.has(item.pz_routine_id)) {
        errs.push(`${shard} [${item.id}]: pz_routine_id '${item.pz_routine_id}' not found in skills/project-zero.json`);
      }
    }
    return `${(pzDoc?.flagship_routines || []).length} flagship interactive + ${(pzDoc?.catalog || []).length} total PZ routines verified`;
  });

  /* CHECK 13: State & Federal Standards Purity, Zero Costs-of-War & legacyIdMap Integrity */
  check(13, "State & Federal Standards Purity & legacyIdMap.json Integrity", (errs) => {
    const stdCount = allCurriculumItems.filter(({ item }) => (item.overlay_tags || []).includes("VT-AOE") || (item.overlay_tags || []).includes("C3")).length;
    if (stdCount < 250) errs.push(`Expected >= 250 State & Federal Standards items (VT-AOE/C3), found only ${stdCount}`);
    for (const { item, shard } of allCurriculumItems) {
      const rawText = JSON.stringify(item);
      if (/costs of war|costs_of_war|VCS\.G\d+|Vermont Commons School (Skills Curriculum|Study Decks)/i.test(rawText)) {
        errs.push(`${shard} [${item.id}]: contains retired 'Costs of War' or bespoke VCS curriculum label`);
      }
    }
    const pzRaw = JSON.stringify(pzDoc || {});
    if (/costs of war|costs_of_war/i.test(pzRaw)) {
      errs.push("skills/project-zero.json: contains retired 'Costs of War' reference");
    }
    const mapItems = legacyMap?.items || {};
    if (Object.keys(mapItems).length < 300) errs.push(`legacyIdMap.json has too few mapped items (${Object.keys(mapItems).length})`);
    const bossKeys = Object.keys(legacyMap?.bosses || {});
    if (bossKeys.length < 20) errs.push(`legacyIdMap.json missing VCS Faculty Bosses (expected 20, found ${bossKeys.length})`);
    if (!legacyMap?.bosses?.["elena-young"] || !legacyMap?.bosses?.["william-shield"]) {
      errs.push("legacyIdMap.json must include Social Studies Faculty Masters elena-young and william-shield");
    }
    if (Object.keys(legacyMap?.routines || {}).length < 83) errs.push(`legacyIdMap.json missing Project Zero routines (expected >= 83)`);
    let resolvedCount = 0;
    for (const [legId, entry] of Object.entries(mapItems)) {
      if (entry.universalId && (itemShardLookup.has(entry.universalId) || legId.startsWith("qf-"))) {
        resolvedCount += 1;
      } else {
        errs.push(`legacyIdMap.json dangling universalId '${entry.universalId}' for legacy ID '${legId}'`);
      }
    }
    return `${stdCount} VT-AOE/C3 items verified (0 Costs-of-War); ${resolvedCount} legacy IDs + ${bossKeys.length} bosses (incl. Elena Young & William Shield) + ${Object.keys(legacyMap?.routines || {}).length} routines resolved`;
  });

  /* CHECK 14: Chromebook Performance & Gzip Budgets */
  const universalShards = [];
  check(14, "Chromebook Gzip & Shard Size Performance Budgets", (errs) => {
    const shardPaths = [
      ...REQUIRED_GRADES.map((g) => ({ key: `grade-${g}`, kind: "grade", grade: g, rel: `grades/grade-${g}.json` })),
      ...REQUIRED_AP_COURSES.map((c) => ({ key: c, kind: "ap", course_id: c, rel: `ap/${c}.json` })),
      { key: "project-zero", kind: "skills", rel: "skills/project-zero.json" },
      { key: "standards-registry", kind: "standards", rel: "standards/standards-registry.json" },
      { key: "legacyIdMap", kind: "legacy_map", rel: "legacyIdMap.json" }
    ];

    for (const sp of shardPaths) {
      const full = path.join(dataDir, sp.rel);
      if (!fs.existsSync(full)) continue;
      const buf = fs.readFileSync(full);
      const gzBytes = zlib.gzipSync(buf).byteLength;
      if (gzBytes > MAX_SHARD_GZIP_BYTES) {
        errs.push(`Shard ${sp.rel} exceeds 250 KB gzip ceiling (${gzBytes} bytes)`);
      }
      const parsed = JSON.parse(buf.toString("utf8"));
      const count = Array.isArray(parsed.items) ? parsed.items.length
        : Array.isArray(parsed.catalog) ? parsed.catalog.length
        : Object.keys(parsed.items || parsed.frameworks || {}).length;
      universalShards.push({
        key: sp.key,
        kind: sp.kind,
        ...(sp.grade ? { grade: sp.grade } : {}),
        ...(sp.course_id ? { course_id: sp.course_id } : {}),
        path: `public/data/${sp.rel}`,
        count,
        gzip_bytes: gzBytes,
        sha256: sha256Short(buf)
      });
    }
    const maxGz = Math.max(0, ...universalShards.map((s) => s.gzip_bytes));
    return `${universalShards.length} universal shards verified (largest gzipped: ${(maxGz / 1024).toFixed(1)} KB < 250 KB)`;
  });

  /* CHECK 15: Manifest Hash Regeneration & Atomic Swap with Fallback Snapshot */
  const preSwapPassed = results.every((r) => r.passed);
  check(15, "Manifest SHA-256 Hash Generation & Atomic Swap", (errs) => {
    if (!preSwapPassed) {
      errs.push("Aborted manifest regeneration & atomic swap because earlier checks failed (live data untouched).");
      return "Atomic swap aborted safely";
    }

    const liveManifestPath = path.join(dataDir, "manifest.json");
    const existingManifest = fs.existsSync(liveManifestPath)
      ? JSON.parse(fs.readFileSync(liveManifestPath, "utf8"))
      : { domains: [], modes: [], shards: [] };

    /* Keep existing legacy domain/mode shards intact & refresh their hashes if present */
    const legacyShards = (existingManifest.shards || []).map((s) => {
      const full = path.join(ROOT, s.path);
      if (!fs.existsSync(full)) return s;
      const buf = fs.readFileSync(full);
      return {
        ...s,
        gzip_bytes: zlib.gzipSync(buf).byteLength,
        sha256: sha256Short(buf)
      };
    });

    const nextManifest = {
      schemaVersion: "2.0.0",
      schema_version: "2.0.0",
      generated_at: new Date().toISOString().slice(0, 10),
      total_published: allCurriculumItems.length,
      total_archived: existingManifest.total_archived || 0,
      grades: REQUIRED_GRADES,
      ap_courses: REQUIRED_AP_COURSES,
      domains: existingManifest.domains || ["geo", "civics", "world_early", "world_modern", "us_conflict", "econ_inquiry"],
      core_domains: ["History", "Geography", "Civics & Government", "Economics", "Inquiry & Skills"],
      modes: existingManifest.modes || ["quick_check", "study_deck", "primary_source", "question_forge", "thinking_routine", "geo_challenge"],
      universal_shards: universalShards,
      shards: legacyShards
    };

    const serialized = JSON.stringify(nextManifest, null, 2) + "\n";
    const manifestBytes = Buffer.byteLength(serialized, "utf8");
    if (manifestBytes >= MAX_MANIFEST_BYTES) {
      errs.push(`Generated manifest.json exceeds 50 KB budget (${manifestBytes} bytes)`);
      return "Manifest budget exceeded";
    }

    if (writeManifest) {
      /* Save fallback snapshot before atomic swap */
      fs.mkdirSync(SNAPSHOT_DIR, { recursive: true });
      if (fs.existsSync(liveManifestPath)) {
        fs.copyFileSync(liveManifestPath, path.join(SNAPSHOT_DIR, "manifest.json.bak"));
      }
      const tmpManifestPath = `${liveManifestPath}.tmp.${process.pid}`;
      fs.writeFileSync(tmpManifestPath, serialized, "utf8");
      fs.renameSync(tmpManifestPath, liveManifestPath);
    }

    return `manifest.json (${(manifestBytes / 1024).toFixed(1)} KB < 50 KB) atomically updated with ${universalShards.length} universal + ${legacyShards.length} legacy shard hashes`;
  });

  return {
    passed: results.every((r) => r.passed),
    totalChecks: results.length,
    passedChecks: results.filter((r) => r.passed).length,
    results
  };
}

/**
 * Atomic directory swap used by pipeline/run-sync.js:
 * Validates staged shards first; ONLY if all 15 checks pass, snapshots live
 * shards into .pipeline-snapshot/ and atomically swaps files into public/data/.
 */
export function validateAndAtomicSwap(stagingDir, targetDir = path.join(ROOT, "public/data")) {
  const report = run15Checks(stagingDir, { writeManifest: true });
  if (!report.passed) {
    return { swapped: false, report };
  }

  fs.mkdirSync(SNAPSHOT_DIR, { recursive: true });
  const subdirs = ["grades", "ap", "skills", "standards"];
  for (const sub of subdirs) {
    const srcSub = path.join(stagingDir, sub);
    const dstSub = path.join(targetDir, sub);
    const snapSub = path.join(SNAPSHOT_DIR, sub);
    if (!fs.existsSync(srcSub)) continue;
    fs.mkdirSync(dstSub, { recursive: true });
    fs.mkdirSync(snapSub, { recursive: true });
    for (const file of fs.readdirSync(srcSub)) {
      if (!file.endsWith(".json")) continue;
      const dstFile = path.join(dstSub, file);
      if (fs.existsSync(dstFile)) fs.copyFileSync(dstFile, path.join(snapSub, file));
      const tmp = `${dstFile}.tmp.${process.pid}`;
      fs.copyFileSync(path.join(srcSub, file), tmp);
      fs.renameSync(tmp, dstFile);
    }
  }

  for (const rootFile of ["legacyIdMap.json", "manifest.json"]) {
    const srcF = path.join(stagingDir, rootFile);
    const dstF = path.join(targetDir, rootFile);
    if (!fs.existsSync(srcF)) continue;
    if (fs.existsSync(dstF)) fs.copyFileSync(dstF, path.join(SNAPSHOT_DIR, `${rootFile}.bak`));
    const tmp = `${dstF}.tmp.${process.pid}`;
    fs.copyFileSync(srcF, tmp);
    fs.renameSync(tmp, dstF);
  }

  return { swapped: true, report };
}

/* CLI entry point */
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const dirFlagIdx = process.argv.indexOf("--dir");
  const targetDir = dirFlagIdx >= 0 && process.argv[dirFlagIdx + 1]
    ? path.resolve(process.argv[dirFlagIdx + 1])
    : path.join(ROOT, "public/data");
  const dryRun = process.argv.includes("--dry-run");

  const report = run15Checks(targetDir, { writeManifest: !dryRun });
  console.log(`\n=== vcswill.com 15-Check Quality Gate (${report.passedChecks}/${report.totalChecks} Passed) ===`);
  for (const r of report.results) {
    const badge = r.passed ? "PASS" : "FAIL";
    console.log(`  [${String(r.num).padStart(2, "0")}/15] ${badge} — ${r.name}${r.info ? ` (${r.info})` : ""}`);
    for (const e of r.errors.slice(0, 10)) {
      console.error(`         • ${e}`);
    }
    if (r.errors.length > 10) {
      console.error(`         • ... and ${r.errors.length - 10} more error(s)`);
    }
  }
  if (!report.passed) {
    console.error("\nQuality gate FAILED. Live /public/data/ was NOT overwritten.");
    process.exit(1);
  }
  console.log("\nAll 15 quality checks PASSED with 0 errors!\n");
}
