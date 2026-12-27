#!/usr/bin/env node
/**
 * scripts/health-check.mjs (v3.0.0)
 * Weekly Broken-Link & Asset Health Checker.
 * Scans HTML files for local src/href assets, verifies core taxonomy/config JSONs,
 * and when --check-external=true also verifies external URLs and provenance.source_url
 * links inside data/drafts/*.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CHECK_EXTERNAL = process.argv.includes("--check-external=true");
const htmlFiles = ["index.html", "pets.html", "classroom.html"];
const coreDataFiles = ["data/curriculum-taxonomy.json", "site-schedule.json", "manifest.webmanifest"];
const broken = [];

async function checkExternalUrl(file, url) {
  try {
    const res = await fetch(url, {
      method: "HEAD",
      headers: { "User-Agent": "vcswill-health-check/3.0" },
      signal: AbortSignal.timeout(8000)
    });
    if (res.status >= 400 && res.status !== 405 && res.status !== 403) {
      broken.push({ file, ref: url, reason: `HTTP ${res.status}` });
    }
  } catch (err) {
    broken.push({ file, ref: url, reason: err.message });
  }
}

for (const rel of coreDataFiles) {
  if (!fs.existsSync(path.join(ROOT, rel))) {
    broken.push({ file: "core-config", ref: rel, reason: "Missing core data file" });
  }
}

for (const file of htmlFiles) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) {
    broken.push({ file, ref: file, reason: "Missing HTML entry file" });
    continue;
  }
  const src = fs.readFileSync(full, "utf8");
  const matches = src.matchAll(/(?:src|href)=["']([^"']+)["']/g);
  for (const m of matches) {
    const raw = m[1].trim();
    if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("data:") || raw.startsWith("javascript:")) {
      continue;
    }
    if (/^https?:\/\//i.test(raw)) {
      if (CHECK_EXTERNAL) await checkExternalUrl(file, raw);
      continue;
    }
    const cleanRel = raw.split("?")[0].split("#")[0].replace(/^\//, "");
    const target = path.join(ROOT, cleanRel);
    if (!fs.existsSync(target)) {
      broken.push({ file, ref: raw, reason: "Missing local asset on disk" });
    }
  }
}

/* Check external provenance.source_url links in draft proposals when --check-external=true */
const draftsDir = path.join(ROOT, "data", "drafts");
if (CHECK_EXTERNAL && fs.existsSync(draftsDir)) {
  for (const f of fs.readdirSync(draftsDir)) {
    if (!f.endsWith(".json")) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(draftsDir, f), "utf8"));
      for (const it of parsed.proposedItems || []) {
        if (it?.provenance?.source_url) {
          await checkExternalUrl(`data/drafts/${f}`, it.provenance.source_url);
        }
      }
    } catch { /* validate-data.mjs catches malformed JSON */ }
  }
}

if (broken.length) {
  const report = [
    "# Weekly Broken-Link & Asset Health Report",
    "",
    `Found **${broken.length}** broken or missing asset(s):`,
    "",
    ...broken.map((b) => `- \`${b.file}\` -> \`${b.ref}\` (${b.reason})`)
  ].join("\n");
  fs.writeFileSync(path.join(ROOT, "health-report.md"), report + "\n", "utf8");
  console.error(report);
  process.exit(1);
}

console.log(`Health check passed: all local assets and core taxonomy configs in ${htmlFiles.join(", ")} verified.`);
