/* ==========================================================================
   VCSWILL.COM — SHARDED STATIC CDN COMPILER & BUDGET ENFORCER
   Runs all 8 verified OER ingestion adapters + core Social Studies corpus,
   normalizes into the canonical schema, enforces non-destructive archival
   referential integrity, and compiles:
     - public/data/manifest.json             (STRICTLY < 50 KB)
     - public/data/{domain_id}/{mode}.json   (STRICTLY < 250 KB gzipped)
     - public/data/frameworks.json           (C3, Bloom, HTS, COR, Project Zero)
   Zero Firestore curriculum reads. Run with:
     node --experimental-strip-types scripts/build-content-bundles.ts
   ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import {
  VALID_DOMAINS,
  VALID_MODES,
  type CanonicalContentItem,
  type ContentManifest,
  type DomainId,
  type ActivityMode,
  type ShardManifestEntry
} from "./ingestors/schema.ts";
import { normalizeCanonicalItem, sha256, todayIso } from "./ingestors/utils.ts";
import { runLocAdapter } from "./ingestors/locAdapter.ts";
import { runSmithsonianAdapter } from "./ingestors/smithsonianAdapter.ts";
import { runDplaAdapter } from "./ingestors/dplaAdapter.ts";
import { runOpenStaxAdapter } from "./ingestors/openstaxAdapter.ts";
import { runC3Adapter } from "./ingestors/c3Adapter.ts";
import { runOerCommonsAdapter } from "./ingestors/oerCommonsAdapter.ts";
import { runGeoAdapter } from "./ingestors/geoAdapter.ts";
import { runFrameworksSeed, DISCIPLINARY_FRAMEWORKS_META } from "./ingestors/frameworksSeed.ts";

/* Import core vetted Social Studies corpus so every item has canonical schema & stable item_id */
import {
  QUICK_CHECKS,
  STUDY_DECKS,
  PRIMARY_SOURCE_CASES,
  QUESTION_FORGE_PROMPTS,
  PROJECT_ZERO_ROUTINES,
  GEO_CHALLENGES
} from "../js/ss-curriculum.js";

const OUT_ROOT = path.resolve(process.cwd(), "public/data");
const MAX_MANIFEST_BYTES = 50 * 1024;      /* 50 KB strict ceiling */
const MAX_SHARD_GZIP_BYTES = 250 * 1024;   /* 250 KB gzipped strict ceiling */

const DEFAULT_GEO_ANCHORS: Record<DomainId, { origin_coords: [number, number]; origin_label: string; repository_location: string }> = {
  geo: { origin_coords: [44.4759, -73.2121], origin_label: "Lake Champlain & Global Cartography", repository_location: "USGS / Natural Earth Open Data" },
  civics: { origin_coords: [38.8899, -77.0091], origin_label: "U.S. Capitol & Constitutional Forum", repository_location: "National Archives & Records Administration" },
  world_early: { origin_coords: [39.6542, 66.9597], origin_label: "Samarkand & Afro-Eurasian Silk Road", repository_location: "OER Project / World History Commons" },
  world_modern: { origin_coords: [48.8566, 2.3522], origin_label: "Atlantic & Global Convergence Network", repository_location: "OER Project / Library of Congress" },
  us_conflict: { origin_coords: [39.9489, -75.1500], origin_label: "Philadelphia & U.S. Historical Archives", repository_location: "Library of Congress / National Archives" },
  econ_inquiry: { origin_coords: [37.4275, -122.1697], origin_label: "Disciplinary Inquiry & Media Lab", repository_location: "C3 Framework / Stanford DIG" }
};

function parseGradeBands(gb: string): number[] {
  if (gb === "Universal") return [6, 8, 9, 12];
  const n = Number(gb);
  return Number.isFinite(n) ? [n] : [6, 8];
}

function normalizeSkill(raw?: string): CanonicalContentItem["historical_skill"] {
  const s = String(raw || "").toLowerCase().replace(/\s+/g, "_");
  if (s === "sourcing" || s === "contextualization" || s === "corroboration" || s === "close_reading" || s === "lateral_reading") {
    return s;
  }
  return "contextualization";
}

function ingestCoreCurriculum(): CanonicalContentItem[] {
  const out: CanonicalContentItem[] = [];
  const today = todayIso();

  for (const q of QUICK_CHECKS as Array<Record<string, any>>) {
    const d = q.domain_id as DomainId;
    out.push(normalizeCanonicalItem({
      item_id: `ss_${d}_${q.id}`,
      domain_id: d,
      topic_id: q.topic_id,
      mode: "quick_check",
      grade_bands: parseGradeBands(q.grade_band),
      bloom_level: (q.bloom_level || 2) as 1 | 2 | 3 | 4 | 5 | 6,
      c3_dimension: q.c3_dimension || "D2",
      historical_skill: normalizeSkill(q.historical_thinking),
      geo_anchor: DEFAULT_GEO_ANCHORS[d],
      provenance: {
        source_name: q.source_provenance?.badge || "C3 Framework",
        license: q.source_provenance?.license || "Open Educational Resource",
        attribution: `${q.source_provenance?.badge || "C3 Framework"} (${q.source_provenance?.license || "OER"})`,
        canonical_url: "https://vcswill.com/",
        last_verified: today
      },
      reading_text: `${q.prompt} ${q.explain}`,
      payload: { prompt: q.prompt, choices: q.choices, answerIndex: q.answerIndex, explain: q.explain }
    }));
  }

  for (const dk of STUDY_DECKS as Array<Record<string, any>>) {
    const d = dk.domain_id as DomainId;
    out.push(normalizeCanonicalItem({
      item_id: `ss_${d}_${dk.id}`,
      domain_id: d,
      topic_id: dk.topic_id,
      mode: "study_deck",
      grade_bands: parseGradeBands(dk.grade_band),
      bloom_level: 1,
      c3_dimension: dk.c3_dimension || "D2",
      historical_skill: "close_reading",
      geo_anchor: DEFAULT_GEO_ANCHORS[d],
      provenance: {
        source_name: dk.source_provenance?.badge || "C3 Framework",
        license: dk.source_provenance?.license || "Open Educational Resource",
        attribution: `${dk.source_provenance?.badge || "C3 Framework"} (${dk.source_provenance?.license || "OER"})`,
        canonical_url: "https://vcswill.com/",
        last_verified: today
      },
      reading_text: dk.cards.map((c: any) => `${c.term}: ${c.def}`).join(" "),
      payload: { title: dk.title, cards: dk.cards }
    }));
  }

  for (const p of PRIMARY_SOURCE_CASES as Array<Record<string, any>>) {
    const d = p.domain_id as DomainId;
    out.push(normalizeCanonicalItem({
      item_id: `ss_${d}_${p.id}`,
      domain_id: d,
      topic_id: p.topic_id,
      mode: "primary_source",
      grade_bands: parseGradeBands(p.grade_band),
      bloom_level: 4,
      c3_dimension: p.c3_dimension || "D3",
      historical_skill: normalizeSkill(p.historical_thinking),
      geo_anchor: DEFAULT_GEO_ANCHORS[d],
      provenance: {
        source_name: p.source_provenance?.badge || "Library of Congress",
        license: p.source_provenance?.license || "Public Domain",
        attribution: `${p.source_provenance?.badge || "Library of Congress"} (${p.source_provenance?.license || "Public Domain"})`,
        canonical_url: "https://vcswill.com/",
        last_verified: today
      },
      reading_text: `${p.sourceA.excerpt} ${p.sourceB.excerpt} ${p.prompt}`,
      payload: {
        title: p.title, sourceA: p.sourceA, sourceB: p.sourceB,
        prompt: p.prompt, choices: p.choices, answerIndex: p.answerIndex, explain: p.explain
      }
    }));
  }

  for (const qf of QUESTION_FORGE_PROMPTS as Array<Record<string, any>>) {
    const d = qf.domain_id as DomainId;
    out.push(normalizeCanonicalItem({
      item_id: `ss_${d}_${qf.id}`,
      domain_id: d,
      topic_id: qf.topic_id,
      mode: "question_forge",
      grade_bands: parseGradeBands(qf.grade_band),
      bloom_level: (qf.bloom_level || 5) as 1 | 2 | 3 | 4 | 5 | 6,
      c3_dimension: "D1",
      historical_skill: "civic_reasoning",
      geo_anchor: DEFAULT_GEO_ANCHORS[d],
      provenance: {
        source_name: qf.source_provenance?.badge || "C3 Framework (D1)",
        license: qf.source_provenance?.license || "Open Educational Resource",
        attribution: `${qf.source_provenance?.badge || "C3 Framework"} (${qf.source_provenance?.license || "OER"})`,
        canonical_url: "https://vcswill.com/",
        last_verified: today
      },
      reading_text: `${qf.closedQuestion} ${qf.contextHint} ${qf.exampleCompelling}`,
      payload: {
        closedQuestion: qf.closedQuestion, contextHint: qf.contextHint,
        exampleCompelling: qf.exampleCompelling, rubric: qf.rubric
      }
    }));
  }

  for (const pz of PROJECT_ZERO_ROUTINES as Array<Record<string, any>>) {
    const d = pz.domain_id as DomainId;
    out.push(normalizeCanonicalItem({
      item_id: `ss_${d}_${pz.id}`,
      domain_id: d,
      topic_id: pz.topic_id,
      mode: "thinking_routine",
      grade_bands: parseGradeBands(pz.grade_band),
      bloom_level: (pz.bloom_level || 5) as 1 | 2 | 3 | 4 | 5 | 6,
      c3_dimension: pz.c3_dimension || "D3",
      historical_skill: "contextualization",
      geo_anchor: DEFAULT_GEO_ANCHORS[d],
      provenance: {
        source_name: "Harvard Project Zero",
        license: "Open Educational Framework",
        attribution: "Harvard Project Zero Visible Thinking Routines",
        canonical_url: "https://pz.harvard.edu/thinking-routines",
        last_verified: today
      },
      reading_text: `${pz.artifactTitle} ${pz.artifactPrompt}`,
      payload: {
        routineName: pz.routineName, artifactTitle: pz.artifactTitle,
        artifactPrompt: pz.artifactPrompt, steps: pz.steps
      }
    }));
  }

  for (const [subtype, arr] of Object.entries(GEO_CHALLENGES)) {
    for (const item of arr as Array<Record<string, any>>) {
      out.push(normalizeCanonicalItem({
        item_id: `ss_geo_${item.id}`,
        domain_id: "geo",
        topic_id: item.topic_id || "geo-maps",
        mode: "geo_challenge",
        grade_bands: parseGradeBands(item.grade_band || "6"),
        bloom_level: 3,
        c3_dimension: "D2",
        historical_skill: "spatial_analysis",
        geo_anchor: DEFAULT_GEO_ANCHORS.geo,
        provenance: {
          source_name: "Natural Earth / USGS",
          license: "Public Domain",
          attribution: "Natural Earth & USGS Public Domain Cartography",
          canonical_url: "https://www.naturalearthdata.com/",
          last_verified: today
        },
        reading_text: `${item.clue || item.prompt || (item.clues || []).join(" ")} ${item.fact || ""}`,
        payload: { ...item, subtype }
      }));
    }
  }

  return out;
}

/**
 * Non-Destructive Referential Integrity:
 * Preserves any previously published item_id as status: "archived" instead of deleting it.
 */
function mergeWithExistingShard(shardPath: string, freshItems: CanonicalContentItem[]): CanonicalContentItem[] {
  const byId = new Map<string, CanonicalContentItem>();
  const byHash = new Set<string>();

  for (const item of freshItems) {
    if (byHash.has(item.content_hash)) continue;
    byHash.add(item.content_hash);
    byId.set(item.item_id, item);
  }

  if (fs.existsSync(shardPath)) {
    try {
      const existing = JSON.parse(fs.readFileSync(shardPath, "utf8")) as { items?: CanonicalContentItem[] };
      for (const prev of existing.items || []) {
        if (!byId.has(prev.item_id)) {
          byId.set(prev.item_id, {
            ...prev,
            status: "archived",
            freshness: { ...prev.freshness, freshness_score: 0 }
          });
        }
      }
    } catch { /* ignore corrupted previous shard */ }
  }

  return Array.from(byId.values());
}

async function main() {
  const [loc, si, dpla, openstax, c3, oer, geo, frameworks] = await Promise.all([
    runLocAdapter(),
    runSmithsonianAdapter(),
    runDplaAdapter(),
    runOpenStaxAdapter(),
    runC3Adapter(),
    runOerCommonsAdapter(),
    runGeoAdapter(),
    runFrameworksSeed()
  ]);

  const core = ingestCoreCurriculum();
  const allFresh = [...core, ...loc, ...si, ...dpla, ...openstax, ...c3, ...oer, ...geo, ...frameworks];

  /* Group by {domain_id}/{mode} */
  const buckets = new Map<string, CanonicalContentItem[]>();
  for (const d of VALID_DOMAINS) {
    for (const m of VALID_MODES) {
      buckets.set(`${d}/${m}`, []);
    }
  }
  for (const item of allFresh) {
    const key = `${item.domain_id}/${item.mode}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(item);
  }

  fs.mkdirSync(OUT_ROOT, { recursive: true });
  const shards: ShardManifestEntry[] = [];
  let totalPublished = 0;
  let totalArchived = 0;

  for (const [key, freshItems] of buckets.entries()) {
    const [domain_id, mode] = key.split("/") as [DomainId, ActivityMode];
    if (freshItems.length === 0) continue;

    const dir = path.join(OUT_ROOT, domain_id);
    fs.mkdirSync(dir, { recursive: true });
    const shardFile = path.join(dir, `${mode}.json`);
    const merged = mergeWithExistingShard(shardFile, freshItems);

    const shardDoc = {
      schema_version: "1.0.0",
      domain_id,
      mode,
      generated_at: todayIso(),
      items: merged
    };
    const jsonStr = JSON.stringify(shardDoc, null, 2);
    const gzBytes = zlib.gzipSync(Buffer.from(jsonStr, "utf8")).byteLength;

    if (gzBytes > MAX_SHARD_GZIP_BYTES) {
      throw new Error(`Chromebook budget violation: ${key}.json is ${gzBytes} bytes gzipped (max ${MAX_SHARD_GZIP_BYTES})`);
    }

    fs.writeFileSync(shardFile, jsonStr, "utf8");
    const pubCount = merged.filter((x) => x.status === "published").length;
    const archCount = merged.filter((x) => x.status === "archived").length;
    totalPublished += pubCount;
    totalArchived += archCount;

    shards.push({
      domain_id,
      mode,
      path: `public/data/${domain_id}/${mode}.json`,
      published_count: pubCount,
      archived_count: archCount,
      gzip_bytes: gzBytes,
      sha256: sha256(jsonStr).slice(0, 16)
    });
  }

  /* Write frameworks reference file */
  fs.writeFileSync(
    path.join(OUT_ROOT, "frameworks.json"),
    JSON.stringify({ schema_version: "1.0.0", generated_at: todayIso(), ...DISCIPLINARY_FRAMEWORKS_META }, null, 2),
    "utf8"
  );

  /* Write root manifest.json & enforce strict < 50 KB budget */
  const manifest: ContentManifest = {
    schema_version: "1.0.0",
    generated_at: todayIso(),
    total_published: totalPublished,
    total_archived: totalArchived,
    domains: VALID_DOMAINS,
    modes: VALID_MODES,
    shards
  };
  const manifestStr = JSON.stringify(manifest, null, 2);
  const manifestBytes = Buffer.byteLength(manifestStr, "utf8");
  if (manifestBytes > MAX_MANIFEST_BYTES) {
    throw new Error(`Chromebook budget violation: manifest.json is ${manifestBytes} bytes (max ${MAX_MANIFEST_BYTES})`);
  }
  fs.writeFileSync(path.join(OUT_ROOT, "manifest.json"), manifestStr, "utf8");

  console.log("SHARDED STATIC CDN BUILD COMPLETE!", {
    shards: shards.length,
    totalPublished,
    totalArchived,
    manifestBytes,
    maxShardGzipBytes: Math.max(...shards.map((s) => s.gzip_bytes))
  });
}

main().catch((err) => {
  console.error("Build failed:", err);
  process.exit(1);
});
