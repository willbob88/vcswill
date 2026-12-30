#!/usr/bin/env node
/**
 * scripts/migrate-legacy-curriculum.mjs
 * Zero-Day-1-Lockout Legacy Curriculum Migration Script for Vermont Creature School V2.
 * Reads all existing skills, EXP questions, Study Decks, Curriculum Expansion items,
 * and Harvard Project Zero routines, and outputs a unified, Bloom's-tagged
 * `data/v2-curriculum-bank.json` with prerequisite chains (Tier 1 unlocked on Day 1).
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();

function loadClassicScript(relPath, sandbox) {
  const code = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  vm.runInContext(code, sandbox, { filename: relPath });
}

async function main() {
  const sandbox = vm.createContext({
    window: {},
    globalThis: {},
    console
  });
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;

  /* Load registry + legacy banks */
  loadClassicScript("js/curriculum-registry.js", sandbox);
  loadClassicScript("data/skills-g6.js", sandbox);
  loadClassicScript("data/skills-g8.js", sandbox);
  loadClassicScript("data/skills-g9.js", sandbox);
  loadClassicScript("data/skills-g12.js", sandbox);
  loadClassicScript("data/exp-bank.js", sandbox);
  loadClassicScript("data-ss-decks.js", sandbox);
  loadClassicScript("data-pz-routines.js", sandbox);

  const reg = sandbox.VCS_CURRICULUM_REGISTRY;
  const expansionMod = await import(path.join(ROOT, "curriculum-expansion.js"));

  const allSkills = [
    ...((sandbox.VCS_SKILLS_G6 && sandbox.VCS_SKILLS_G6.skills) || []).map((s) => ({ ...s, grade: "6" })),
    ...((sandbox.VCS_SKILLS_G8 && sandbox.VCS_SKILLS_G8.skills) || []).map((s) => ({ ...s, grade: "8" })),
    ...((sandbox.VCS_SKILLS_G9 && sandbox.VCS_SKILLS_G9.skills) || []).map((s) => ({ ...s, grade: "9" })),
    ...((sandbox.VCS_SKILLS_G12 && sandbox.VCS_SKILLS_G12.skills) || []).map((s) => ({ ...s, grade: "12" }))
  ];

  const expQs = (sandbox.VCS_EXP_BANK && sandbox.VCS_EXP_BANK.questions) || [];
  const expansionQs = expansionMod.EXPANSION_QUESTIONS || [];
  const pzRoutines = (sandbox.VCS_PZ_ROUTINES && sandbox.VCS_PZ_ROUTINES.ROUTINES) || [];
  const decks = (sandbox.VCS_SS_DECKS && sandbox.VCS_SS_DECKS.DECKS) || [];

  /* Normalize every question into unified v2 format */
  const normalizedQuestions = [];
  const seenIds = new Set();

  function addQ(q) {
    if (!q || !q.id || seenIds.has(q.id)) return;
    seenIds.add(q.id);
    reg.normalizeItem(q, q.sourceType || "standards_quiz");
    normalizedQuestions.push(q);
  }

  /* 1. From 72 Core Skills (each has 1-3 Quick Checks) */
  allSkills.forEach((sk) => {
    const checkList = Array.isArray(sk.checks) ? sk.checks : (sk.quickCheck ? [sk.quickCheck] : sk.check ? [sk.check] : []);
    const subDomain = sk.ssDomain === "geography" ? "geography"
      : sk.ssDomain === "civics" ? "civics"
      : sk.domain === "thinking" ? "planning"
      : sk.domain === "reading" ? "primary-sources"
      : "world-history";
    const creatureId = (sk.domain === "thinking") ? "focus-fox" : "sovereign-sphinx";
    checkList.forEach((qc, ci) => {
      if (!qc || !qc.q) return;
      addQ({
        id: "skq-" + sk.id + "-" + ci,
        grade: sk.grade === "11-12" ? "12" : String(sk.grade || "6"),
        creatureId,
        subDomain,
        topic: sk.title,
        prompt: qc.q,
        choices: qc.choices || [],
        answerIndex: Number(qc.answer || 0),
        explain: qc.explain || sk.tip || "",
        formula: sk.template || "",
        bloom_level: Math.min(3, ci === 0 ? 1 : ci === 1 ? 2 : 3),
        sourceType: "core_skill"
      });
    });
  });

  /* 2. From 128 Training Missions questions */
  expQs.forEach((q, idx) => {
    const g = String(q.grade || "6") === "11-12" ? "12" : String(q.grade || "6");
    const subDomain = q.ssDomain === "geography" ? "geography"
      : q.ssDomain === "civics" ? "civics"
      : q.criticalThinking ? "primary-sources"
      : "world-history";
    addQ({
      id: q.id || ("exp-legacy-" + idx),
      grade: g,
      creatureId: "sovereign-sphinx",
      subDomain,
      topic: q.area || "Social Studies",
      prompt: q.q,
      choices: q.choices || [],
      answerIndex: Number(q.answer || 0),
      explain: q.explain || "",
      bloom_level: Math.min(4, reg.inferBloomLevel(q, "standards_quiz")),
      sourceType: "standards_quiz"
    });
  });

  /* 3. From 36 Curriculum Expansion v2 items */
  expansionQs.forEach((item) => {
    const g = String(item.grade || "6") === "11-12" ? "12" : String(item.grade || "6");
    const isSanctum = item.sourceType === "project_zero" || (item.tags || []).includes("executive-functioning");
    const subDomain = isSanctum
      ? (item.sourceType === "project_zero" ? "project-zero" : "planning")
      : (item.domain === "Geography" ? "geography" : item.domain === "Civics" ? "civics" : item.domain === "Historiography" ? "primary-sources" : "world-history");
    addQ({
      id: item.id,
      grade: g,
      creatureId: isSanctum ? "focus-fox" : "sovereign-sphinx",
      subDomain,
      topic: item.topic,
      prompt: item.prompt,
      choices: [item.answer, ...(item.distractors || [])],
      answerIndex: 0,
      explain: item.hint + (item.source ? ` (${item.source.institution})` : ""),
      bloom_level: Math.min(4, reg.inferBloomLevel(item, item.sourceType)),
      sourceType: item.sourceType
    });
  });

  /* Build 6-Tier Bloom's Mastery Chains per Creature + Sub-Domain + Grade */
  const BLOOM_TIERS = [
    { tier: 1, name: "Remember", badge: "Spark", color: "#38bdf8" },
    { tier: 2, name: "Understand", badge: "Awaken", color: "#34d399" },
    { tier: 3, name: "Apply", badge: "Forge", color: "#facc15" },
    { tier: 4, name: "Analyze", badge: "Ascend", color: "#a78bfa" },
    { tier: 5, name: "Evaluate", badge: "Sovereign", color: "#f97316", requiresHybridSeal: true },
    { tier: 6, name: "Create", badge: "Mythic", color: "#f43f5e", requiresHybridSeal: true }
  ];

  const SUBDOMAINS = [
    { creatureId: "sovereign-sphinx", id: "geography", label: "Geography & GEO Zone", icon: "🧭", bossId: "chance-cardamone-knewstub" },
    { creatureId: "sovereign-sphinx", id: "world-history", label: "World History & Networks", icon: "🏛️", bossId: "char-danis" },
    { creatureId: "sovereign-sphinx", id: "civics", label: "Civics & Government", icon: "⚖️", bossId: "linda-bursell" },
    { creatureId: "sovereign-sphinx", id: "primary-sources", label: "Primary Source Analysis", icon: "📜", bossId: "sharon-panitch" },
    { creatureId: "focus-fox", id: "project-zero", label: "Harvard Project Zero Routines", icon: "🔮", bossId: "katherine-bailey" },
    { creatureId: "focus-fox", id: "question-gen", label: "Question Generation & Inquiry", icon: "❓", bossId: "kat-nelson" },
    { creatureId: "focus-fox", id: "planning", label: "Planning, Reflection & Strategy", icon: "🧠", bossId: "katherine-bailey" }
  ];

  const skillTrees = [];
  for (const sd of SUBDOMAINS) {
    let prevNodeId = null;
    const nodes = BLOOM_TIERS.map((bt) => {
      const nodeId = `${sd.creatureId}__${sd.id}__t${bt.tier}`;
      const node = {
        id: nodeId,
        creatureId: sd.creatureId,
        subDomain: sd.id,
        bloomsTier: bt.tier,
        bloomsName: bt.name,
        tierBadge: bt.badge,
        color: bt.color,
        prerequisiteId: prevNodeId,
        requiresHybridSeal: Boolean(bt.requiresHybridSeal),
        miniBossId: bt.tier === 3 || bt.tier === 6 ? sd.bossId : null,
        title: `Tier ${bt.tier} · ${bt.name} (${bt.badge}): ${sd.label}`,
        capstonePrompt: bt.tier === 5
          ? `Evaluate two competing claims in ${sd.label}. Cite one piece of evidence and justify which position is stronger.`
          : bt.tier === 6
            ? `Create an original compelling inquiry question and evidence-backed mini-thesis for ${sd.label}.`
            : null
      };
      prevNodeId = nodeId;
      return node;
    });
    skillTrees.push({
      ...sd,
      nodes
    });
  }

  const out = {
    schemaVersion: "2.0.0",
    generatedAt: new Date().toISOString(),
    counts: {
      totalQuestions: normalizedQuestions.length,
      totalSkills: allSkills.length,
      totalPzRoutines: pzRoutines.length,
      totalDecks: decks.length,
      totalSkillTrees: skillTrees.length
    },
    skillTrees,
    questions: normalizedQuestions,
    pzRoutines: pzRoutines.slice(0, 83).map((r, i) => ({
      id: r.id || `pz-${i + 1}`,
      name: r.name || r.title || `Routine ${i + 1}`,
      category: r.category || "Core Thinking",
      purpose: r.purpose || r.summary || "",
      steps: r.steps || []
    })),
    decks: decks.map((d) => ({
      id: d.id,
      title: d.title,
      grade: d.grade === "11-12" ? "12" : String(d.grade || "6"),
      domain: d.domain || "Social Studies",
      cards: (d.cards || []).slice(0, 20)
    }))
  };

  const outPath = path.join(ROOT, "data", "v2-curriculum-bank.json");
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n", "utf8");
  console.log("MIGRATED:", out.counts);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
