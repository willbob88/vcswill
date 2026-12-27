#!/usr/bin/env node
/**
 * scripts/health-check.mjs
 * Weekly Broken-Link & Asset Health Checker (Phase 5).
 * Scans HTML files for local src/href assets and verifies every referenced
 * file exists on disk. Optionally checks external URLs when --check-external=true.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CHECK_EXTERNAL = process.argv.includes("--check-external=true");
const htmlFiles = ["index.html", "pets.html", "classroom.html"];
const broken = [];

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
      if (CHECK_EXTERNAL) {
        try {
          const res = await fetch(raw, { method: "HEAD", signal: AbortSignal.timeout(8000) });
          if (res.status >= 400 && res.status !== 405) {
            broken.push({ file, ref: raw, reason: `HTTP ${res.status}` });
          }
        } catch (err) {
          broken.push({ file, ref: raw, reason: err.message });
        }
      }
      continue;
    }
    const cleanRel = raw.split("?")[0].split("#")[0].replace(/^\//, "");
    const target = path.join(ROOT, cleanRel);
    if (!fs.existsSync(target)) {
      broken.push({ file, ref: raw, reason: "Missing local asset on disk" });
    }
  }
}

if (broken.length) {
  const report = [
    "# Weekly Broken-Link & Asset Health Report",
    "",
    `Found **${broken.length}** broken or missing asset(s):`,
    "",
    ...broken.map((b) => `- \`${b.file}\` → \`${b.ref}\` (${b.reason})`)
  ].join("\n");
  fs.writeFileSync(path.join(ROOT, "health-report.md"), report + "\n", "utf8");
  console.error(report);
  process.exit(1);
}

console.log(`Health check passed: all local assets in ${htmlFiles.join(", ")} verified.`);
