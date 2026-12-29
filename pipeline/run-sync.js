#!/usr/bin/env node
/**
 * pipeline/run-sync.js
 * Modular Keyless OER Content Gathering, Sorting & 15-Check Atomic Sync Pipeline.
 *
 * Flow:
 *  1. Runs all 4 isolated connectors (LOC/Chronicling America, Smithsonian CC0,
 *     OpenStax/OER Project, AP Central public index) in parallel with try/catch.
 *  2. Stages current /public/data/ into a temporary staging workspace.
 *  3. Deterministically classifies every newly gathered item via pipeline/classifier.js.
 *  4. Deduplicates by ID & stem and appends into staged grade/AP shards.
 *  5. Runs pipeline/validator.js 15-check quality gate & atomically swaps into
 *     /public/data/ ONLY if all 15 checks pass with 0 errors.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchLocItems } from "./connectors/loc-connector.js";
import { fetchSmithsonianItems } from "./connectors/smithsonian-connector.js";
import { fetchOpenStaxOerItems } from "./connectors/openstax-oer-index.js";
import { fetchApCentralPublicIndex } from "./connectors/ap-central-public.js";
import { classifyItem } from "./classifier.js";
import { validateAndAtomicSwap } from "./validator.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const LIVE_DATA_DIR = path.join(ROOT, "public/data");

function copyRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

function normalizeStem(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

async function main() {
  const offline = process.argv.includes("--offline") || process.env.VCS_PIPELINE_OFFLINE === "1";
  const dryRun = process.argv.includes("--dry-run");
  console.log(`Starting vcswill.com OER Content Pipeline (offline=${offline}, dryRun=${dryRun})...`);

  /* 1. Run all 4 isolated connectors safely */
  const settled = await Promise.allSettled([
    fetchLocItems({ offline }),
    fetchSmithsonianItems({ offline }),
    fetchOpenStaxOerItems({ offline }),
    fetchApCentralPublicIndex({ offline })
  ]);

  const gathered = [];
  for (const res of settled) {
    if (res.status === "fulfilled" && res.value) {
      const m = res.value.metadata || {};
      console.log(`  Connector [${m.connector}]: items=${(res.value.items || []).length}, live=${m.liveCount || 0}, fallback=${Boolean(m.fallbackUsed)}${m.error ? ` (${m.error})` : ""}`);
      gathered.push(...(res.value.items || []));
    } else {
      console.warn(`  Connector isolated failure: ${res.reason?.message || res.reason}`);
    }
  }

  /* 2. Prepare isolated staging copy */
  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), "vcswill-stage-"));
  try {
    copyRecursive(LIVE_DATA_DIR, stagingDir);

    /* 3. Classify & merge gathered OER items into staged grade shards */
    let mergedNew = 0;
    const classified = gathered.map((raw) => classifyItem(raw));

    for (const item of classified) {
      const targetGrade = (item.grade_levels || []).find((g) => ["6", "7", "8", "9", "10", "11", "12"].includes(g));
      if (!targetGrade) continue;
      const shardPath = path.join(stagingDir, `grades/grade-${targetGrade}.json`);
      if (!fs.existsSync(shardPath)) continue;
      const doc = JSON.parse(fs.readFileSync(shardPath, "utf8"));
      const existingIds = new Set((doc.items || []).map((x) => x.id));
      const existingStems = new Set((doc.items || []).filter((x) => x.prompt).map((x) => `${x.format}::${normalizeStem(x.prompt)}`));
      const stemKey = item.prompt ? `${item.format}::${normalizeStem(item.prompt)}` : null;

      if (existingIds.has(item.id) || (stemKey && existingStems.has(stemKey))) continue;
      doc.items.push(item);
      doc.count = doc.items.length;
      doc.generatedAt = new Date().toISOString().slice(0, 10);
      fs.writeFileSync(shardPath, JSON.stringify(doc, null, 2) + "\n", "utf8");
      mergedNew += 1;
    }

    console.log(`Classified ${classified.length} OER records; staged ${mergedNew} net-new item(s).`);

    /* 4. Validate all 15 checks & atomically swap if not dry-run */
    if (dryRun) {
      console.log("Dry-run mode: running 15-check validator on staging without swapping live /public/data/...");
      const { run15Checks } = await import("./validator.js");
      const rep = run15Checks(stagingDir, { writeManifest: true });
      if (!rep.passed) {
        console.error("Staging validation FAILED.");
        process.exit(1);
      }
      console.log(`Dry-run PASSED (${rep.passedChecks}/${rep.totalChecks} checks).`);
    } else {
      const { swapped, report } = validateAndAtomicSwap(stagingDir, LIVE_DATA_DIR);
      console.log(`15-Check Validator Result: ${report.passedChecks}/${report.totalChecks} passed | swapped=${swapped}`);
      if (!swapped) {
        for (const r of report.results.filter((x) => !x.passed)) {
          console.error(`  FAIL [${r.num}] ${r.name}:`, r.errors.slice(0, 5));
        }
        process.exit(1);
      }
      console.log("Atomic swap completed cleanly with fallback snapshot preserved.");
    }
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("Pipeline error:", err);
  process.exit(1);
});
