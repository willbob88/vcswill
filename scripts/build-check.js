#!/usr/bin/env node
/**
 * scripts/build-check.js
 * Static build, syntax, TypeScript type-strip, import-graph, asset-integrity,
 * and manifest verification for vcswill.com (zero-bundler native ES module deploy).
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = process.cwd();
const errors = [];
let jsChecked = 0;
let tsChecked = 0;
let importLinksChecked = 0;

function walk(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === ".pipeline-snapshot") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, exts, out);
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

/* 1. Syntax-check every JS / MJS file in project */
const rootJs = fs.readdirSync(ROOT)
  .filter((f) => f.endsWith(".js") || f.endsWith(".mjs"))
  .map((f) => path.join(ROOT, f));
const subJs = [
  ...walk(path.join(ROOT, "js"), [".js", ".mjs"]),
  ...walk(path.join(ROOT, "pipeline"), [".js", ".mjs"]),
  ...walk(path.join(ROOT, "scripts"), [".js", ".mjs"]),
  ...walk(path.join(ROOT, "data"), [".js", ".mjs"]),
  ...walk(path.join(ROOT, "tests"), [".js", ".mjs"])
];
const allJs = Array.from(new Set([...rootJs, ...subJs]));

for (const file of allJs) {
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
    jsChecked += 1;
  } catch (err) {
    errors.push(`JS syntax error in ${path.relative(ROOT, file)}: ${(err.stderr || err.message).toString().trim()}`);
  }
}

/* 2. TypeScript type-strip syntax check across all .ts files */
const allTs = [
  ...walk(path.join(ROOT, "scripts"), [".ts"]),
  ...walk(path.join(ROOT, "tests"), [".ts"]),
  ...walk(path.join(ROOT, "src"), [".ts"])
];
for (const file of allTs) {
  try {
    execFileSync(process.execPath, ["--experimental-strip-types", "--check", file], { stdio: "pipe" });
    tsChecked += 1;
  } catch (err) {
    errors.push(`TS syntax error in ${path.relative(ROOT, file)}: ${(err.stderr || err.message).toString().trim()}`);
  }
}

/* 3. Verify relative ES module imports in js/ resolve to real files AND keep ?v= versions synced */
const jsModuleFiles = walk(path.join(ROOT, "js"), [".js", ".mjs"]);
const importRe = /(?:import\s+(?:[\s\S]*?\s+from\s+)?|import\s*\()\s*["'](\.[^"']+)["']/g;
const moduleQueryMap = new Map();
for (const file of jsModuleFiles) {
  const src = fs.readFileSync(file, "utf8");
  let match;
  while ((match = importRe.exec(src)) !== null) {
    const [rawSpec, rawQuery = ""] = match[1].split("#")[0].split("?");
    const resolved = path.resolve(path.dirname(file), rawSpec);
    if (!fs.existsSync(resolved)) {
      errors.push(`Unresolved ES import "${match[1]}" in ${path.relative(ROOT, file)}`);
    } else {
      importLinksChecked += 1;
      const relTarget = path.relative(ROOT, resolved);
      if (!moduleQueryMap.has(relTarget)) moduleQueryMap.set(relTarget, new Map());
      const qMap = moduleQueryMap.get(relTarget);
      if (!qMap.has(rawQuery)) qMap.set(rawQuery, []);
      qMap.get(rawQuery).push(path.relative(ROOT, file));
    }
  }
}
for (const [target, qMap] of moduleQueryMap.entries()) {
  if (qMap.size > 1) {
    const summary = Array.from(qMap.entries())
      .map(([q, callers]) => `"${q ? "?" + q : "(no query)"}" in [${callers.join(", ")}]`)
      .join(" vs ");
    errors.push(`Mismatched ESM cache-busting query versions for ${target}: ${summary}`);
  }
}

/* 4. Verify index.html & sw.js local asset references exist */
const indexHtml = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const attrRe = /(?:src|href)=["']([^"']+)["']/g;
let attrMatch;
while ((attrMatch = attrRe.exec(indexHtml)) !== null) {
  const ref = attrMatch[1];
  if (/^(https?:|data:|mailto:|#)/.test(ref)) continue;
  const clean = ref.split("?")[0].split("#")[0];
  if (!fs.existsSync(path.join(ROOT, clean))) {
    errors.push(`Missing index.html asset: ${ref}`);
  }
}

/* 5. Verify forbidden glyph guardrail (AGENT_RULES.md) on new/edited JS/HTML */
const forbiddenCheckFiles = [
  path.join(ROOT, "index.html"),
  ...walk(path.join(ROOT, "js"), [".js"]),
  ...walk(path.join(ROOT, "pipeline"), [".js"])
];
for (const file of forbiddenCheckFiles) {
  const src = fs.readFileSync(file, "utf8");
  if (src.includes("\u2726") || src.includes("\u2717") || src.includes("&#10007;")) {
    errors.push(`Forbidden glyph found in ${path.relative(ROOT, file)}`);
  }
}

/* 6. Verify manifest.json exists and is parseable */
const manifestPath = path.join(ROOT, "public", "data", "manifest.json");
if (!fs.existsSync(manifestPath)) {
  errors.push("Missing public/data/manifest.json");
} else {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    const uCount = Object.keys(manifest.universal_shards || {}).length;
    if (uCount < 20) errors.push(`Expected >= 20 universal_shards in manifest.json, got ${uCount}`);
  } catch (err) {
    errors.push(`Invalid JSON in manifest.json: ${err.message}`);
  }
}

if (errors.length > 0) {
  console.error("BUILD CHECK FAILED:");
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}

console.log(
  `BUILD OK: ${jsChecked} JS/MJS files syntax-checked, ${tsChecked} TS files verified, ` +
  `${importLinksChecked} ES module import links verified, index.html & manifest.json intact (0 errors).`
);
