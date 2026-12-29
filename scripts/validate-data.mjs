#!/usr/bin/env node
/**
 * scripts/validate-data.mjs (v3.0.0)
 * Automatic Quiz, Taxonomy, Bloom's & Provenance Sanity Check (PR Guardrail).
 * Validates JSON structure, curriculum-taxonomy.json integrity, JS syntax,
 * unique IDs, duplicate choices, and strict v3 metadata (subject taxonomy,
 * multi-framework standard_sets, Bloom's levels 1-6, and Public-Domain/OER
 * provenance & approved licenses) on all new/draft curriculum items.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
let failures = 0;

function fail(msg) {
  console.error("FAIL:", msg);
  failures += 1;
}

function pass(msg) {
  console.log("PASS:", msg);
}

/* 1. Validate centralized curriculum-taxonomy.json */
const taxonomyPath = path.join(ROOT, "data", "curriculum-taxonomy.json");
let taxonomy = null;
let validStandards = new Set();
let approvedLicenses = new Set();
let bloomByLevel = new Map();

if (!fs.existsSync(taxonomyPath)) {
  fail("Missing data/curriculum-taxonomy.json");
} else {
  try {
    taxonomy = JSON.parse(fs.readFileSync(taxonomyPath, "utf8"));
    const cats = Object.keys(taxonomy.subjectCategories || {});
    if (cats.length < 3) fail("curriculum-taxonomy.json must define 3 subjectCategories");
    Object.keys(taxonomy.standardSets?.mainstream || {}).forEach((k) => validStandards.add(k));
    Object.keys(taxonomy.standardSets?.nicheAndOverlays || {}).forEach((k) => validStandards.add(k));
    if (validStandards.size < 40) fail(`curriculum-taxonomy.json has too few standardSets (${validStandards.size})`);
    (taxonomy.approvedLicenses || []).forEach((l) => approvedLicenses.add(l));
    if (approvedLicenses.size < 4) fail("curriculum-taxonomy.json missing approvedLicenses");
    (taxonomy.bloomTaxonomy || []).forEach((b) => bloomByLevel.set(b.level, b));
    if (bloomByLevel.size !== 6) fail("curriculum-taxonomy.json must define all 6 Bloom's levels");
    pass(`Validated data/curriculum-taxonomy.json (${cats.length} categories, ${validStandards.size} standard sets, 6 Bloom tiers)`);
  } catch (err) {
    fail(`Invalid JSON in data/curriculum-taxonomy.json: ${err.message}`);
  }
}

/* 2. Validate JSON config & strict v3 schema on any draft proposals */
const jsonFiles = ["site-schedule.json", "manifest.webmanifest"];
const draftsDir = path.join(ROOT, "data", "drafts");
if (fs.existsSync(draftsDir)) {
  for (const f of fs.readdirSync(draftsDir)) {
    if (f.endsWith(".json")) jsonFiles.push(path.join("data", "drafts", f));
  }
}

for (const rel of jsonFiles) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  try {
    const parsed = JSON.parse(fs.readFileSync(full, "utf8"));
    pass(`Valid JSON: ${rel}`);
    if (rel.startsWith("data/drafts/") && Array.isArray(parsed.proposedItems)) {
      const ids = new Set();
      for (const it of parsed.proposedItems) {
        if (!it.id || ids.has(it.id)) fail(`${rel}: missing or duplicate id ${it.id}`);
        ids.add(it.id);
        if (!it.grade || !it.topic || !it.prompt || !it.answer) fail(`${rel}: incomplete item ${it.id}`);
        if (!Array.isArray(it.distractors) || it.distractors.length !== 3) fail(`${rel}: item ${it.id} must have 3 distractors`);
        const opts = new Set([it.answer, ...(it.distractors || [])]);
        if (opts.size !== 4) fail(`${rel}: duplicate choices in ${it.id}`);

        /* Strict v3 Metadata Validation */
        if (!it.subject_category || !taxonomy?.subjectCategories?.[it.subject_category]) {
          fail(`${rel}: item ${it.id} has invalid/missing subject_category`);
        }
        if (!it.subject_area || !it.sub_discipline || !it.grade_band) {
          fail(`${rel}: item ${it.id} missing subject_area, sub_discipline, or grade_band`);
        }
        if (!Array.isArray(it.standard_sets) || it.standard_sets.length === 0) {
          fail(`${rel}: item ${it.id} must declare 1+ standard_sets`);
        } else {
          for (const s of it.standard_sets) {
            const fw = typeof s === "string" ? s : s?.framework;
            if (!validStandards.has(fw)) fail(`${rel}: item ${it.id} references unknown standard framework '${fw}'`);
          }
        }
        const bInfo = bloomByLevel.get(Number(it.bloom_level));
        if (!bInfo || it.bloom_tier !== bInfo.tier) {
          fail(`${rel}: item ${it.id} has invalid bloom_level (${it.bloom_level}) or mismatched bloom_tier (${it.bloom_tier})`);
        }
        if (!it.provenance || typeof it.provenance !== "object") {
          fail(`${rel}: item ${it.id} missing provenance object`);
        } else {
          if (!/^https?:\/\//.test(it.provenance.source_url || "")) {
            fail(`${rel}: item ${it.id} missing valid provenance.source_url`);
          }
          if (!approvedLicenses.has(it.provenance.license_type)) {
            fail(`${rel}: item ${it.id} has unapproved license_type '${it.provenance.license_type}'`);
          }
          if (!it.provenance.source_repository || !it.provenance.attribution || !it.provenance.last_verified_date) {
            fail(`${rel}: item ${it.id} incomplete provenance metadata`);
          }
        }
      }
    }
  } catch (err) {
    fail(`Invalid JSON in ${rel}: ${err.message}`);
  }
}

/* 3. Validate v2-curriculum-bank.json & Bloom's prerequisite chains */
const v2BankPath = path.join(ROOT, "data", "v2-curriculum-bank.json");
if (!fs.existsSync(v2BankPath)) {
  fail("Missing data/v2-curriculum-bank.json");
} else {
  try {
    const v2Bank = JSON.parse(fs.readFileSync(v2BankPath, "utf8"));
    const nodeIds = new Set();
    for (const tree of v2Bank.skillTrees || []) {
      for (const n of tree.nodes || []) nodeIds.add(n.id);
    }
    for (const tree of v2Bank.skillTrees || []) {
      for (const n of tree.nodes || []) {
        if (n.prerequisiteId && !nodeIds.has(n.prerequisiteId)) {
          fail(`Broken prerequisiteId '${n.prerequisiteId}' on node '${n.id}'`);
        }
      }
    }
    pass(`Validated data/v2-curriculum-bank.json (${(v2Bank.skillTrees || []).length} trees, ${nodeIds.size} nodes, ${(v2Bank.questions || []).length} Qs)`);
  } catch (err) {
    fail(`Invalid data/v2-curriculum-bank.json: ${err.message}`);
  }
}

const oerPath = path.join(ROOT, "data", "oer-primary-sources.json");
if (!fs.existsSync(oerPath)) {
  fail("Missing data/oer-primary-sources.json");
} else {
  try {
    const oer = JSON.parse(fs.readFileSync(oerPath, "utf8"));
    const items = Array.isArray(oer.items) ? oer.items : [];
    const seenOer = new Set();
    for (const it of items) {
      if (!it.id || seenOer.has(it.id)) fail(`oer-primary-sources.json: duplicate/missing id ${it.id}`);
      seenOer.add(it.id);
      if (!approvedLicenses.has(it.provenance?.license_type)) fail(`oer-primary-sources.json: unapproved license on ${it.id}`);
      if (!/^https?:\/\//.test(it.provenance?.source_url || "")) fail(`oer-primary-sources.json: invalid source_url on ${it.id}`);
      if (!Array.isArray(it.choices) || it.choices.length !== 4) fail(`oer-primary-sources.json: ${it.id} must have 4 choices`);
    }
    pass(`Validated data/oer-primary-sources.json (${items.length} verified Public-Domain/OER primary sources)`);
  } catch (err) {
    fail(`Invalid data/oer-primary-sources.json: ${err.message}`);
  }
}

/* 4. Syntax check all classic, V2 ES modules & automation JS files */
const jsFiles = [
  "script.js", "skills-data.js", "skills-hub-v2.js", "data-ss-decks.js",
  "data-pz-routines.js", "data-geo.js", "geo-zone.js", "data-bosses.js",
  "boss-arena.js", "exp-zone.js", "pet-arena.js", "stats-awards.js",
  "fx-engine.js", "data/exp-bank.js", "data/farm-pets.js",
  "data/skills-g6.js", "data/skills-g8.js", "data/skills-g9.js", "data/skills-g12.js",
  "js/vcs-state.js", "js/vcs-shell.js", "js/juice.js", "js/curriculum-registry.js",
  "js/creature-renderer.js", "js/loading-overlay.js", "js/blooms-pyramid.js", "js/vcs-firebase.js", "js/creature-combat.js",
  "js/ss-content-engine.js", "js/ss-rewards.js", "js/ss-boss-arena.js", "js/ss-ap-arena.js", "js/ss-skills-hub.js",
  "js/creature-sanctuary.js", "js/v2-teacher-admin.js",
  "js/v2/rotation-engine.js", "js/v2/engagement-joy.js", "js/v2/question-wall.js",
  "js/v2/growth-snapshot.js", "js/v2/accessibility-bar.js", "js/v2/resume-banner.js",
  "js/v2/teacher-tools.js", "js/v2/classroom-screen.js", "pets/pet-game.js",
  "scripts/oer-sourcer.mjs", "scripts/curriculum-explorer.mjs", "scripts/health-check.mjs",
  "scripts/migrate-legacy-curriculum.mjs", "scripts/migrate-vcs-to-universal.js",
  "scripts/seed-national-grades.js", "scripts/seed-ap-courses.js",
  "pipeline/classifier.js", "pipeline/validator.js", "pipeline/run-sync.js",
  "pipeline/connectors/http-client.js", "pipeline/connectors/loc-connector.js",
  "pipeline/connectors/smithsonian-connector.js", "pipeline/connectors/openstax-oer-index.js",
  "pipeline/connectors/ap-central-public.js"
];

for (const rel of jsFiles) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  try {
    execFileSync(process.execPath, ["--check", full], { stdio: "pipe" });
  } catch (err) {
    fail(`JS syntax error in ${rel}: ${err.stderr?.toString() || err.message}`);
  }
}
pass(`Syntax-checked ${jsFiles.length} JS modules`);

/* 4. Verify curriculum-expansion.js integrity */
try {
  const mod = await import(path.join(ROOT, "curriculum-expansion.js"));
  const res = mod.verifyExpansionIntegrity();
  if (!res.ok) fail(`curriculum-expansion.js integrity failed: ${JSON.stringify(res)}`);
  else pass(`curriculum-expansion.js verified (${res.actualCount} unique items)`);
} catch (err) {
  fail(`Failed importing curriculum-expansion.js: ${err.message}`);
}

if (failures > 0) {
  console.error(`\nData sanity check failed with ${failures} error(s).`);
  process.exit(1);
}
console.log("\nAll quiz, taxonomy, Bloom's, provenance, and configuration sanity checks passed!");
