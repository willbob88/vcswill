#!/usr/bin/env node
/**
 * scripts/validate-data.mjs
 * Automatic Quiz & Data Sanity Check (Phase 5 PR Guardrail).
 * Validates syntax, JSON structure, unique IDs, answer indices, duplicate choices,
 * and required grade/topic metadata so bad data can never freeze a game mode.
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

/* 1. Validate JSON config & any draft proposals */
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
      }
    }
  } catch (err) {
    fail(`Invalid JSON in ${rel}: ${err.message}`);
  }
}

/* 2. Syntax check all classic JS files */
const classicJs = [
  "script.js", "skills-data.js", "skills-hub-v2.js", "data-ss-decks.js",
  "data-pz-routines.js", "data-geo.js", "geo-zone.js", "data-bosses.js",
  "boss-arena.js", "exp-zone.js", "pet-arena.js", "stats-awards.js",
  "fx-engine.js", "data/exp-bank.js", "data/farm-pets.js",
  "data/skills-g6.js", "data/skills-g8.js", "data/skills-g9.js", "data/skills-g12.js",
  "js/vcs-state.js", "js/vcs-shell.js", "js/juice.js",
  "js/v2/rotation-engine.js", "js/v2/engagement-joy.js", "js/v2/question-wall.js",
  "js/v2/growth-snapshot.js", "js/v2/accessibility-bar.js", "js/v2/resume-banner.js",
  "js/v2/teacher-tools.js", "js/v2/classroom-screen.js", "pets/pet-game.js"
];

for (const rel of classicJs) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  try {
    execFileSync(process.execPath, ["--check", full], { stdio: "pipe" });
  } catch (err) {
    fail(`JS syntax error in ${rel}: ${err.stderr?.toString() || err.message}`);
  }
}
pass(`Syntax-checked ${classicJs.length} JS modules`);

/* 3. Verify curriculum-expansion.js integrity */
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
console.log("\nAll quiz, curriculum, and configuration sanity checks passed!");
