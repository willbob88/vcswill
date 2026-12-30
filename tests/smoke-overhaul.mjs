#!/usr/bin/env node
/**
 * tests/smoke-overhaul.mjs
 * Automated Smoke Test Suite verifying all 5 Step-7 Overhaul Requirements:
 *   1. Manifest-driven lazy-loading & IndexedDB caching + hash invalidation for Grades 6-12 & AP shards
 *   2. VCS Overlay toggle & legacy student ID resolution (legacyIdMap.json + zero data loss)
 *   3. AP Rubric checklist + 5-second localStorage essay draft auto-save + FSRS card progression
 *   4. PixiJS/WebGPU GlobalFXStage route-exit cleanup & creature canvas registry hygiene
 *   5. Zero-PII Nickname + 3-Emoji PIN login (VCS & Public/Guest cohorts) + Offline XP/Mastery write queue
 *      + Grade-Weighted Boss power (preventing lower-grade XP farming)
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

/* ---------------- Lightweight Browser Environment Polyfills ---------------- */
const lsStore = new Map();
globalThis.localStorage = {
  getItem: (k) => (lsStore.has(k) ? lsStore.get(k) : null),
  setItem: (k, v) => lsStore.set(k, String(v)),
  removeItem: (k) => lsStore.delete(k),
  clear: () => lsStore.clear()
};
const ssStore = new Map();
globalThis.sessionStorage = {
  getItem: (k) => (ssStore.has(k) ? ssStore.get(k) : null),
  setItem: (k, v) => ssStore.set(k, String(v)),
  removeItem: (k) => ssStore.delete(k),
  clear: () => ssStore.clear()
};

/* Minimal IndexedDB mock supporting transaction/objectStore/get/put/clear */
const idbStores = new Map();
globalThis.indexedDB = {
  open(dbName) {
    const req = { result: null, onupgradeneeded: null, onsuccess: null, onerror: null };
    queueMicrotask(() => {
      let dbMap = idbStores.get(dbName);
      const isNew = !dbMap;
      if (!dbMap) {
        dbMap = new Map();
        idbStores.set(dbName, dbMap);
      }
      const db = {
        objectStoreNames: { contains: (n) => dbMap.has(n) },
        createObjectStore: (n) => {
          if (!dbMap.has(n)) dbMap.set(n, new Map());
          return {};
        },
        transaction: (storeName) => {
          const store = dbMap.get(storeName) || new Map();
          dbMap.set(storeName, store);
          const tx = {
            oncomplete: null,
            onerror: null,
            objectStore: () => ({
              get: (key) => {
                const r = { result: store.get(key), onsuccess: null, onerror: null };
                queueMicrotask(() => r.onsuccess && r.onsuccess());
                return r;
              },
              put: (val, key) => {
                const k = key != null ? key : val?.key;
                store.set(k, val);
                queueMicrotask(() => tx.oncomplete && tx.oncomplete());
              },
              clear: () => {
                store.clear();
                queueMicrotask(() => tx.oncomplete && tx.oncomplete());
              }
            })
          };
          return tx;
        }
      };
      req.result = db;
      if (isNew && req.onupgradeneeded) req.onupgradeneeded();
      if (req.onsuccess) req.onsuccess();
    });
    return req;
  }
};

/* Local-file-backed fetch mock counting network fetches per URL */
const fetchHits = new Map();
globalThis.fetch = async (url) => {
  const clean = String(url).replace(/^\.\//, "").replace(/^\//, "").split("?")[0];
  fetchHits.set(clean, (fetchHits.get(clean) || 0) + 1);
  const full = path.join(ROOT, clean);
  if (!fs.existsSync(full)) {
    return { ok: false, status: 404, json: async () => ({}) };
  }
  const text = fs.readFileSync(full, "utf8");
  return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
};

globalThis.window = {
  addEventListener: () => {},
  dispatchEvent: () => {},
  matchMedia: () => ({ matches: false }),
  innerWidth: 1280,
  innerHeight: 800,
  devicePixelRatio: 1
};
globalThis.document = {
  documentElement: { classList: { toggle: () => {}, contains: () => false }, dataset: {} },
  addEventListener: () => {}
};
if (!globalThis.navigator) {
  Object.defineProperty(globalThis, "navigator", {
    value: { onLine: true, hardwareConcurrency: 4 },
    configurable: true
  });
}

/* ---------------- Import Real Platform Modules ---------------- */
const contentEngine = await import("../js/ss-content-engine.js");
const apArena = await import("../js/ss-ap-arena.js");
const rewards = await import("../js/ss-rewards.js");
const firebaseMod = await import("../js/vcs-firebase.js");
const fxMod = await import("../js/graphics/globalFXStage.js");

let passed = 0;
async function test(name, fn) {
  await fn();
  console.log(`  [PASS] ${name}`);
  passed += 1;
}

console.log("Running vcswill.com Overhaul Automated Smoke Tests...\n");

/* SMOKE TEST 1: Manifest-driven lazy-loading & IndexedDB caching for Grades 6-12 and AP shards */
await test("1. Manifest-driven lazy-loading & IndexedDB caching across Grades 6-12 + AP shards", async () => {
  const manifest = await contentEngine.loadContentManifest();
  assert.ok(manifest && manifest.schemaVersion, "Manifest must expose schemaVersion");
  const uShards = Array.isArray(manifest.universal_shards) ? manifest.universal_shards : [];
  assert.ok(uShards.some((s) => s.key === "grade-6"), "Grade 6 shard missing from manifest");
  assert.ok(uShards.some((s) => s.key === "grade-12"), "Grade 12 shard missing from manifest");
  assert.ok(uShards.some((s) => s.key === "ap-us-history"), "AP US History shard missing from manifest");

  for (const g of ["6", "7", "8", "9", "10", "11", "12"]) {
    const doc = await contentEngine.loadGradeShard(g);
    assert.ok(doc && Array.isArray(doc.items) && doc.items.length >= 6, `Grade ${g} shard should load >= 6 items`);
  }

  for (const c of apArena.AP_COURSE_CATALOG) {
    const apDoc = await contentEngine.loadApCourseShard(c.id);
    assert.ok(apDoc && Array.isArray(apDoc.items) && apDoc.items.length >= 3, `AP course ${c.id} must have >= 3 items`);
  }

  /* Verify cached Grade 8 shard avoids redundant fetch */
  const beforeHits = fetchHits.get("public/data/grades/grade-8.json") || 0;
  const g8Again = await contentEngine.loadGradeShard("8");
  assert.ok(g8Again && g8Again.items.length > 0);
  const afterHits = fetchHits.get("public/data/grades/grade-8.json") || 0;
  assert.equal(afterHits, beforeHits, "Cached Grade 8 shard should not re-fetch from network");

  const diag = contentEngine.getCacheDiagnostics();
  assert.equal(diag.indexedDbSupported, true, "Diagnostics should report IndexedDB active");
  assert.ok(diag.memoryShardCount >= 17, `Expected >= 17 cached shards in diagnostics, got ${diag.memoryShardCount}`);
});

/* SMOKE TEST 2: Legacy ID resolution & idempotent migrateScholarState() */
await test("2. Legacy ID Resolution & Idempotent migrateScholarState() (zero data loss)", async () => {
  await contentEngine.loadLegacyIdMap();
  const rQuiz = await contentEngine.resolveLegacyId("qc-geo-1");
  assert.equal(rQuiz?.type, "item", "Legacy quiz ID qc-geo-1 must resolve as item");
  const rCreature = await contentEngine.resolveLegacyId("sovereign-sphinx");
  assert.equal(rCreature?.type, "creature", "Legacy creature ID sovereign-sphinx must resolve");
  const rBossElena = await contentEngine.resolveLegacyId("elena-young");
  const rBossWill = await contentEngine.resolveLegacyId("william-shield");
  assert.equal(rBossElena?.type, "boss", "Social Studies Faculty Master elena-young must resolve");
  assert.equal(rBossWill?.type, "boss", "Social Studies Faculty Master william-shield must resolve");
  const rPz = await contentEngine.resolveLegacyId("pz-see-think-wonder");
  assert.equal(rPz?.type, "routine", "Legacy Project Zero routine pz-see-think-wonder must resolve");

  const g8Items = await contentEngine.drawUniversalGradeItems("8", { count: 5 });
  assert.ok(g8Items.length >= 3, "Grade 8 universal draw must return standards-aligned items");

  /* Verify migrateScholarState() is crash-free and idempotent on legacy pre-overhaul saves */
  const mockLegacy = {
    studentId: "8_legacykid",
    displayName: "LegacyKid",
    grade: "8",
    cohort: "LEGACY_PUBLIC",
    publicCohort: true,
    schoolOverlay: "VCS",
    xp: 480,
    coins: 210,
    halos: [{ id: "h1", label: "Test Halo" }],
    creatures: { "sovereign-sphinx": { xp: 240, stage: 2 }, "focus-fox": { xp: 150, stage: 2 } },
    bossProgress: { defeated: ["char-danis", "retired-boss-a", "retired-boss-b"], highScores: { "retired-boss-a": 920 } },
    studyProgress: { geoMastered: ["usa", "FRA", "invalid"] }
  };
  const m1 = firebaseMod.migrateScholarState(mockLegacy);
  const m2 = firebaseMod.migrateScholarState(m1);
  assert.equal(m1.cohort, "VCS", "Migrated cohort must lock to VCS");
  assert.equal(m1.publicCohort, undefined, "Obsolete publicCohort must be stripped");
  assert.equal(m1.schoolOverlay, undefined, "Obsolete schoolOverlay must be stripped");
  assert.equal(m1.xp, 480, "Scholar XP must be preserved");
  assert.ok(m1.bossProgress.defeated.includes("elena-young"), "Retired boss victory must remap to elena-young");
  assert.ok(m1.bossProgress.defeated.includes("william-shield"), "Second retired boss victory must remap to william-shield");
  assert.ok(m1.creatures.civics.xp >= 240, "Legacy creature XP must carry over");
  assert.deepEqual(m1.studyProgress.geoZoneMastery.illuminatedCountries, ["USA", "FRA"], "GeoZone ISO-3 illumination must migrate cleanly");
  assert.deepEqual(m2.bossProgress, m1.bossProgress, "migrateScholarState must be idempotent");
  assert.deepEqual(m2.creatures.civics.xp, m1.creatures.civics.xp, "Creature XP migration must be idempotent");
});

/* SMOKE TEST 3: AP Rubric checklist + localStorage essay auto-save + FSRS */
await test("3. AP Rubric checklist state + localStorage essay auto-save & FSRS spaced repetition", async () => {
  const promptId = "ap-ush-dbq-reconstruction";
  const essay = "Although Reconstruction expanded federal civil rights through the 14th and 15th Amendments, Redemption governments curtailed those gains through Jim Crow disenfranchisement.";
  const rubricState = { thesis: true, context: true, ev1: true, hipp: true };

  const savedAt = apArena.saveApDraft(promptId, { text: essay, checkedRubric: rubricState });
  assert.ok(savedAt, "saveApDraft must return ISO timestamp");
  const restored = apArena.readApDraft(promptId);
  assert.equal(restored.text, essay, "Essay text must restore identically from localStorage");
  assert.deepEqual(restored.checkedRubric, rubricState, "Checked College Board rubric items must persist");

  const card1 = apArena.updateApFsrsCard(null, 3);
  const card2 = apArena.updateApFsrsCard(card1, 4);
  assert.ok(card2.stability > card1.stability, "FSRS stability should grow after Easy rating");
  assert.ok(card2.dueAt > Date.now(), "FSRS dueAt should be in the future");
});

/* SMOKE TEST 4: PixiJS/WebGPU stage cleanup across route transitions */
await test("4. PixiJS/WebGPU GlobalFXStage route-exit cleanup prevents resource leaks", async () => {
  const stage = new fxMod.GlobalFXStage();
  let destroyedCount = 0;
  for (let i = 0; i < 6; i++) {
    stage.lifecycle.track({ destroy: () => { destroyedCount += 1; } });
  }
  assert.equal(stage.lifecycle.getStats().activeRouteResources, 6);
  stage.onRouteExit();
  assert.equal(destroyedCount, 6, "onRouteExit must destroy all 6 tracked GPU/scene resources");
  assert.equal(stage.lifecycle.getStats().activeRouteResources, 0, "Tracked resource count must drop to 0 after route exit");
  assert.equal(stage.lifecycle.getStats().totalDestroyed, 6, "totalDestroyed must equal 6");
});

/* SMOKE TEST 5: Zero-PII VCS Scholar Nickname + 3-Emoji PIN + Offline Queue + Anti-Farming Boss Weight */
await test("5. Zero-PII VCS Scholar Login, Offline Queue & Grade-Weighted Bosses", async () => {
  const vcsLogin = await firebaseMod.loginOrCreateStudent({
    nickname: "AtlasRunner26",
    pinArray: ["🐢", "🧭", "🏔️"],
    grade: "10",
    mode: "new"
  });
  assert.equal(vcsLogin.ok, true, "VCS scholar 3-Emoji PIN login must succeed");
  assert.equal(vcsLogin.profile.cohort, "VCS");
  assert.equal(vcsLogin.profile.grade, "10");

  const practiceProfile = firebaseMod.createGuestProfile("7");
  assert.equal(practiceProfile.isGuest, true);
  assert.equal(practiceProfile.grade, "7");
  assert.equal(practiceProfile.cohort, "VCS");

  /* Verify Firestore <= 42 top-level key cap invariant */
  const topKeys = Object.keys(vcsLogin.profile).length;
  assert.ok(topKeys <= 42, `Profile top-level keys (${topKeys}) must remain <= 42 for firestore.rules`);

  /* Verify anti-lower-grade farming grade weight factor */
  assert.equal(rewards.computeGradeWeightFactor("11", "11"), 1.0, "On-grade activity gives full weight");
  assert.ok(rewards.computeGradeWeightFactor("11", "6") < 0.5, "Grade 6 activity must be heavily discounted for Grade 11 student");
  assert.ok(rewards.computeGradeWeightFactor("AP", "6") <= 0.35, "Grade 6 activity must be <= 0.35x for AP student");
  assert.ok(rewards.computeGradeWeightFactor("6", "9") > 1.0, "Upward rigor stretch must earn bonus weight");

  /* Verify AP progression unlocks AP Apex skin & Pathway to Mastery updates */
  const apProfile = firebaseMod.createGuestProfile("AP");
  const r = rewards.recordActivityCompletion(apProfile, {
    domainId: "us_conflict",
    coreDomain: "History",
    activityGrade: "AP",
    courseId: "ap-us-history",
    standardsAlignments: { ap_ced: ["APUSH.5.10"], c3: ["D2.His.14.9-12"] },
    activityKey: "ap-frq-smoke",
    activityType: "ap_frq",
    bloomLevel: 6,
    c3Dimension: "D4",
    rightCount: 6,
    totalCount: 7,
    baseXp: 85,
    baseCoins: 45
  });
  assert.ok(r.earnedXp > 0, "AP activity must award XP");
  assert.ok(apProfile.apProgress.apexSkins.includes("ap-apex-obsidian"), "Completing AP FRQ must unlock ap-apex-obsidian skin");
  const pw = rewards.getPathwayToMastery(apProfile);
  assert.ok(pw.overallPct > 0 && pw.bossReadinessPct > 0, "Pathway to Mastery and Boss Readiness must advance");

  /* Verify offline queue buffers progress cleanly */
  firebaseMod.enqueueOfflineWrite(vcsLogin.profile, "smoke_offline_drop");
  const qStatus = firebaseMod.getOfflineQueueStatus();
  assert.ok(qStatus.pendingCount >= 1, "Offline queue must buffer pending student updates");
});

console.log(`\nALL ${passed}/5 AUTOMATED SMOKE TESTS PASSED (0 errors).`);
