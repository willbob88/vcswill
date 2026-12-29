#!/usr/bin/env node
/**
 * scripts/migrate-vcs-to-universal.js
 * Zero-Data-Loss Migration Script:
 * Converts ALL existing Vermont Commons School (VCS) content into the
 * Universal Grades 6-12 + AP Social Studies Schema while:
 *  - Preserving 100% of existing item IDs
 *  - Tagging every migrated VCS item with overlay_tags: ["VCS", ...]
 *  - Generating /public/data/legacyIdMap.json for runtime Firestore/localStorage compatibility
 *  - Generating /public/data/skills/project-zero.json (6 flagship interactive routines + all 83 VCS PZ routines)
 *  - Merging non-destructively with universal national starter items in /public/data/grades/grade-{6..12}.json
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { classifyItem } from "../pipeline/classifier.js";
import { EXPANSION_QUESTIONS } from "../curriculum-expansion.js";
import {
  QUICK_CHECKS,
  STUDY_DECKS,
  PRIMARY_SOURCE_CASES,
  QUESTION_FORGE_PROMPTS,
  PROJECT_ZERO_ROUTINES
} from "../js/ss-curriculum.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const GRADES_DIR = path.join(ROOT, "public/data/grades");
const SKILLS_DIR = path.join(ROOT, "public/data/skills");
const LEGACY_MAP_PATH = path.join(ROOT, "public/data/legacyIdMap.json");

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function loadWindowGlobal(relPath, globalKey) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) return null;
  const code = fs.readFileSync(full, "utf8");
  const sandbox = { window: {}, globalThis: {} };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox, { filename: relPath });
  return sandbox[globalKey] || sandbox.window[globalKey] || null;
}

function normalizePromptKey(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function primaryGradeForItem(gradeLevels) {
  const nums = (gradeLevels || []).filter((g) => ["6", "7", "8", "9", "10", "11", "12"].includes(String(g)));
  return nums.length ? String(nums[0]) : "8";
}

function buildFlagshipPzRoutines() {
  const specs = [
    {
      id: "pz-see-think-wonder",
      title: "See–Think–Wonder",
      routine_name: "See-Think-Wonder",
      categories: ["core", "art"],
      blooms_level: 4,
      c3_dimension: "D1",
      xp_reward: 60,
      coin_reward: 35,
      summary: "Observe concrete details in a primary source, map, or artifact before inferring meaning and generating inquiry questions.",
      sentence_frame: "I see [observable detail]. That makes me think [interpretation] because [clue]. It makes me wonder [open inquiry question]?",
      steps: [
        { key: "see", label: "1. SEE — What exact details, words, symbols, or data do you observe?", placeholder: "List 2-3 specific, verifiable details directly from the source..." },
        { key: "think", label: "2. THINK — What do those details suggest about the time period, author, or purpose?", placeholder: "Explain your historical or geographic inference based on what you saw..." },
        { key: "wonder", label: "3. WONDER — What open-ended C3 compelling question does this raise?", placeholder: "Write a deeper 'How' or 'Why' question that requires further evidence..." }
      ]
    },
    {
      id: "pz-claim-support-question",
      title: "Claim–Support–Question",
      routine_name: "Claim-Support-Question",
      categories: ["core", "digging"],
      blooms_level: 5,
      c3_dimension: "D3",
      xp_reward: 65,
      coin_reward: 40,
      summary: "Construct a defensible historical or civic claim, anchor it with primary-source support, and interrogate what evidence is still missing.",
      sentence_frame: "Claim: [interpretation]. Support: The source shows [evidence]. Question: What remains untested or needs corroboration is [question]?",
      steps: [
        { key: "claim", label: "1. CLAIM — State one clear, debatable interpretation about this source or issue.", placeholder: "Write a focused historical, civic, or economic claim..." },
        { key: "support", label: "2. SUPPORT — Cite concrete evidence (quotes, dates, statistics) backing your claim.", placeholder: "Quote or reference exact evidence from the source..." },
        { key: "question", label: "3. QUESTION — Ask a probing question that challenges your claim or spots missing voices.", placeholder: "What counterclaim or missing perspective would test your claim?" }
      ]
    },
    {
      id: "pz-circle-of-viewpoints",
      title: "Circle of Viewpoints",
      routine_name: "Circle of Viewpoints",
      categories: ["core", "perspective"],
      blooms_level: 5,
      c3_dimension: "D2",
      xp_reward: 65,
      coin_reward: 40,
      summary: "Examine a historical event, policy, or geographic dispute from multiple stakeholder perspectives to uncover competing interests and blind spots.",
      sentence_frame: "I am thinking of [event/source] from the viewpoint of [stakeholder]. I believe [position] because [interest]. A question from this viewpoint is [question]?",
      steps: [
        { key: "stakeholder", label: "1. STAKEHOLDER — Choose a specific person or group affected by this source/event.", placeholder: "Name a concrete stakeholder (including overlooked or underrepresented voices)..." },
        { key: "viewpoint", label: "2. VIEWPOINT — Explain how this stakeholder interprets the issue and what they risk or gain.", placeholder: "Describe their priorities, constraints, and evidence from inside their perspective..." },
        { key: "question", label: "3. QUESTION — What urgent question would this stakeholder ask decision-makers?", placeholder: "Write the question this group wants answered..." }
      ]
    },
    {
      id: "pz-step-inside",
      title: "Step Inside",
      routine_name: "Step Inside",
      categories: ["perspective", "art"],
      blooms_level: 5,
      c3_dimension: "D2",
      xp_reward: 65,
      coin_reward: 40,
      summary: "Practice historical empathy grounded in evidence by stepping into the perspective of an eyewitness or figure within a primary source.",
      sentence_frame: "Stepping inside [person/role], I perceive [observation], I believe/care deeply about [value/concern], and I grapple with [tension].",
      steps: [
        { key: "perceive", label: "1. PERCEIVE — What can this person see, hear, or experience in their historical context?", placeholder: "Ground your observation in specific details of the time and place..." },
        { key: "know_believe", label: "2. KNOW & BELIEVE — What values, pressures, or beliefs guide their choices?", placeholder: "Explain what this person knows or believes without relying on hindsight..." },
        { key: "care", label: "3. CARE ABOUT — What is most at stake for them, their family, or their community?", placeholder: "Identify their deepest concern or hope in this moment..." }
      ]
    },
    {
      id: "pz-connect-extend-challenge",
      title: "Connect–Extend–Challenge",
      routine_name: "Connect-Extend-Challenge",
      categories: ["core", "synthesizing"],
      blooms_level: 4,
      c3_dimension: "D4",
      xp_reward: 60,
      coin_reward: 35,
      summary: "Link new primary evidence to prior historical knowledge, identify how it stretches your thinking, and pinpoint remaining puzzles.",
      sentence_frame: "This connects to [prior knowledge], extends my thinking by [new insight], and challenges me to investigate [puzzle/tension].",
      steps: [
        { key: "connect", label: "1. CONNECT — How does this source connect to another era, region, or concept you know?", placeholder: "Link this to a previous unit, event, or civic principle..." },
        { key: "extend", label: "2. EXTEND — What new nuance, complexity, or causal link pushes your understanding further?", placeholder: "Explain how this deepens or complicates your earlier view..." },
        { key: "challenge", label: "3. CHALLENGE — What still puzzles you or feels in tension with other sources?", placeholder: "State one remaining question or contradiction to investigate..." }
      ]
    },
    {
      id: "pz-tug-of-war",
      title: "Tug of War",
      routine_name: "Tug of War",
      categories: ["controversies", "core"],
      blooms_level: 6,
      c3_dimension: "D4",
      xp_reward: 70,
      coin_reward: 45,
      summary: "Map competing evidentiary 'tugs' on both sides of a complex historical, constitutional, or economic dilemma before rendering a reasoned judgment.",
      sentence_frame: "Side A pulls with [strongest tug + evidence]; Side B pulls back with [counter-tug + evidence]. Weighing both, the decisive factor is [judgment].",
      steps: [
        { key: "dilemma", label: "1. DILEMMA & SIDE A TUGS — Identify the core tension and the strongest evidence pulling Side A.", placeholder: "State the dilemma and cite 1-2 strong tugs for Side A..." },
        { key: "side_b", label: "2. SIDE B TUGS — What compelling counter-evidence or civic values pull toward Side B?", placeholder: "Cite 1-2 strong counter-tugs that make this a real dilemma..." },
        { key: "what_if", label: "3. 'WHAT IF' & JUDGMENT — Which tug is most decisive, and what new evidence could shift the rope?", placeholder: "Weigh both sides and explain your reasoned conclusion..." }
      ]
    }
  ];

  return specs.map((sp) => {
    const base = classifyItem({
      id: sp.id,
      grade_levels: ["6", "7", "8", "9", "10", "11", "12", "AP"],
      domain: "Inquiry & Skills",
      subdomain: "Harvard Project Zero Thinking Routines",
      era: "Contemporary & Cross-Era Foundations",
      blooms_level: sp.blooms_level,
      pz_routine_id: sp.id,
      format: "thinking_routine",
      title: sp.title,
      prompt: sp.summary,
      steps: sp.steps,
      source_name: "Harvard Project Zero Thinking Routines Toolbox",
      source_url: "https://pz.harvard.edu/thinking-routines",
      license: "Open Educational Framework",
      overlay_tags: ["VCS", "VT", "NATIONAL"],
      standards_alignments: {
        c3: [sp.c3_dimension === "D1" ? "D1.1.6-8" : sp.c3_dimension === "D3" ? "D3.3.9-12" : "D4.1.9-12"],
        ccss_rh: ["RH.6-8.1", "RH.11-12.6"],
        nchs: ["NCHS.HT.3"]
      }
    });
    return {
      ...base,
      routine_name: sp.routine_name,
      categories: sp.categories,
      c3_dimension: sp.c3_dimension,
      xp_reward: sp.xp_reward,
      coin_reward: sp.coin_reward,
      summary: sp.summary,
      sentence_frame: sp.sentence_frame,
      attachable_to_primary_sources: true
    };
  });
}

function migrateAllVcsContent() {
  ensureDir(GRADES_DIR);
  ensureDir(SKILLS_DIR);

  const legacyIdMap = {
    schemaVersion: "2.0.0",
    generatedAt: new Date().toISOString().slice(0, 10),
    description: "Runtime backward-compatibility ID resolver mapping legacy VCS quiz, skill, routine, deck, creature, and boss IDs into the universal Grades 6-12 + AP sharded schema.",
    creatures: {
      "sovereign-sphinx": "geo",
      "focus-fox": "econ_inquiry",
      "spark-serpent": "world_modern",
      "matrix-manticore": "econ_inquiry",
      "lexicon-lynx": "civics",
      "geo": "geo",
      "civics": "civics",
      "world_early": "world_early",
      "world_modern": "world_modern",
      "us_conflict": "us_conflict",
      "econ_inquiry": "econ_inquiry"
    },
    items: {},
    skillNodes: {},
    bosses: {},
    routines: {},
    decks: {}
  };

  /* Collect all migrated VCS items, keyed by immutable ID */
  const migratedById = new Map();
  const seenPromptPerGrade = new Map();

  function registerVcsItem(rawItem, extraLegacyIds = []) {
    if (!rawItem || !rawItem.id) return null;
    const item = classifyItem({
      ...rawItem,
      overlay_tags: Array.from(new Set([...(rawItem.overlay_tags || []), "VCS", "VT"]))
    });
    if (migratedById.has(item.id)) {
      const existing = migratedById.get(item.id);
      const primaryG = primaryGradeForItem(existing.grade_levels);
      for (const lid of extraLegacyIds) {
        if (lid && !legacyIdMap.items[lid]) {
          legacyIdMap.items[lid] = {
            universalId: existing.id,
            shard: `public/data/grades/grade-${primaryG}.json`,
            domain: existing.domain,
            legacy_domain_id: existing.legacy_domain_id,
            grade_levels: existing.grade_levels,
            overlay_tags: existing.overlay_tags
          };
        }
      }
      return existing;
    }

    const primaryG = primaryGradeForItem(item.grade_levels);
    const pKey = `${primaryG}::${item.format}::${normalizePromptKey(item.prompt || item.title || item.term)}`;
    if (item.prompt && seenPromptPerGrade.has(pKey)) {
      /* Preserve legacy ID reference to the canonical item so zero IDs break while avoiding duplicate stems */
      const canonicalId = seenPromptPerGrade.get(pKey);
      const canonical = migratedById.get(canonicalId);
      const targetShard = `public/data/grades/grade-${primaryGradeForItem(canonical.grade_levels)}.json`;
      for (const lid of [item.id, ...extraLegacyIds]) {
        if (lid) {
          legacyIdMap.items[lid] = {
            universalId: canonical.id,
            shard: targetShard,
            domain: canonical.domain,
            legacy_domain_id: canonical.legacy_domain_id,
            grade_levels: canonical.grade_levels,
            overlay_tags: canonical.overlay_tags
          };
        }
      }
      return canonical;
    }
    if (item.prompt) seenPromptPerGrade.set(pKey, item.id);

    migratedById.set(item.id, item);
    const shardRel = `public/data/grades/grade-${primaryG}.json`;
    const mapEntry = {
      universalId: item.id,
      shard: shardRel,
      domain: item.domain,
      legacy_domain_id: item.legacy_domain_id,
      grade_levels: item.grade_levels,
      overlay_tags: item.overlay_tags
    };
    legacyIdMap.items[item.id] = mapEntry;
    for (const lid of extraLegacyIds) {
      if (lid) legacyIdMap.items[lid] = mapEntry;
    }
    return item;
  }

  /* 1. Migrate js/ss-curriculum.js QUICK_CHECKS (48 items) */
  for (const q of QUICK_CHECKS) {
    registerVcsItem({
      id: q.id,
      legacy_id: q.id,
      legacy_domain_id: q.domain_id,
      grade_band: q.grade_band,
      blooms_level: q.bloom_level || 2,
      format: "mcq",
      prompt: q.prompt,
      choices: q.choices,
      answerIndex: q.answerIndex,
      explain: q.explain,
      source_name: q.source_provenance?.badge || "NCSS C3 Framework",
      license: q.source_provenance?.license || "Open Educational Resource",
      overlay_tags: ["VCS", "VT", "NATIONAL"]
    }, [`ss_${q.domain_id}_${q.id}`]);
  }

  /* 2. Migrate js/ss-curriculum.js PRIMARY_SOURCE_CASES (18 stimulus items) */
  for (const p of PRIMARY_SOURCE_CASES) {
    registerVcsItem({
      id: p.id,
      legacy_id: p.id,
      legacy_domain_id: p.domain_id,
      grade_band: p.grade_band,
      blooms_level: p.bloom_level || 4,
      format: "stimulus_mcq",
      title: p.title,
      prompt: p.prompt,
      stimulus: {
        title: p.sourceA?.label || p.title || "Primary Source A",
        author: p.sourceA?.meta || "Historical Archive",
        date: "",
        excerpt: p.sourceA?.excerpt || "",
        source_b: p.sourceB ? {
          title: p.sourceB.label || "Primary Source B",
          author: p.sourceB.meta || "",
          date: "",
          excerpt: p.sourceB.excerpt || ""
        } : null
      },
      choices: p.choices,
      answerIndex: p.answerIndex,
      explain: p.explain,
      source_name: p.source_provenance?.badge || "Library of Congress / National Archives",
      license: p.source_provenance?.license || "Public Domain",
      overlay_tags: ["VCS", "VT", "NATIONAL"]
    }, [`ss_${p.domain_id}_${p.id}`]);
  }

  /* 3. Migrate js/ss-curriculum.js STUDY_DECKS (6 decks) */
  for (const dk of STUDY_DECKS) {
    const firstCard = dk.cards?.[0] || { term: dk.title, def: dk.title };
    const item = registerVcsItem({
      id: dk.id,
      legacy_id: dk.id,
      legacy_domain_id: dk.domain_id,
      grade_band: dk.grade_band,
      blooms_level: 1,
      format: "flashcard",
      title: dk.title,
      term: firstCard.term,
      definition: firstCard.def,
      cards: dk.cards,
      source_name: dk.source_provenance?.badge || "NCSS C3 Framework",
      license: dk.source_provenance?.license || "Open Educational Resource",
      overlay_tags: ["VCS", "VT", "NATIONAL"]
    }, [`ss_${dk.domain_id}_${dk.id}`]);
    if (item) legacyIdMap.decks[dk.id] = item.id;
  }

  /* 4. Migrate curriculum-expansion.js EXPANSION_QUESTIONS (36 items) */
  for (const eq of EXPANSION_QUESTIONS) {
    const choices = [eq.answer, ...(eq.distractors || [])];
    registerVcsItem({
      id: eq.id,
      legacy_id: eq.id,
      grade: eq.grade,
      domain: eq.domain === "Civics" ? "Civics & Government" : eq.domain,
      subdomain: eq.topic,
      blooms_level: eq.difficulty >= 3 ? 4 : eq.difficulty === 2 ? 3 : 2,
      format: "mcq",
      prompt: eq.prompt,
      choices,
      answerIndex: 0,
      explain: eq.hint || `Key concept: ${eq.topic}.`,
      source_name: eq.source?.institution || "NCSS C3 Framework",
      license: "Open Educational Resource",
      overlay_tags: ["VCS", "VT", "NATIONAL"]
    });
  }

  /* 5. Migrate data/exp-bank.js VCS_EXP_BANK (128 items) */
  const expBank = loadWindowGlobal("data/exp-bank.js", "VCS_EXP_BANK");
  const expQs = Array.isArray(expBank?.QUESTIONS) ? expBank.QUESTIONS : (Array.isArray(expBank) ? expBank : []);
  for (const q of expQs) {
    const gMap = q.grade === "11-12" ? ["11", "12"] : [String(q.grade || "6")];
    const domMap = q.ssDomain === "civics" ? "Civics & Government"
      : q.ssDomain === "geography" ? "Geography"
      : q.ssDomain === "economics" ? "Economics"
      : q.criticalThinking ? "Inquiry & Skills"
      : "History";
    registerVcsItem({
      id: q.id,
      legacy_id: q.id,
      grade_levels: gMap,
      domain: domMap,
      subdomain: q.area || domMap,
      blooms_level: q.criticalThinking ? 4 : 2,
      format: "mcq",
      prompt: q.q,
      choices: q.choices,
      answerIndex: Number(q.answer) || 0,
      explain: q.explain,
      source_name: "Vermont Commons School Social Studies Curriculum (C3 Aligned)",
      source_url: "https://www.socialstudies.org/standards/c3",
      license: "Open Educational Resource",
      overlay_tags: ["VCS", "VT"]
    });
  }

  /* 6. Migrate data/oer-primary-sources.json (12 verified OER primary sources) */
  const oerPath = path.join(ROOT, "data/oer-primary-sources.json");
  if (fs.existsSync(oerPath)) {
    const oer = JSON.parse(fs.readFileSync(oerPath, "utf8"));
    for (const it of oer.items || []) {
      registerVcsItem({
        id: it.id,
        legacy_id: it.id,
        grade: it.grade || it.grade_band || "9",
        blooms_level: it.bloom_level || 4,
        format: "stimulus_mcq",
        title: it.title || it.topic,
        prompt: it.prompt || it.q,
        stimulus: {
          title: it.title || it.topic || "Primary Source Excerpt",
          author: it.provenance?.attribution || it.provenance?.source_repository || "Archive",
          date: it.date || "",
          excerpt: it.excerpt || it.passage || it.context || it.prompt || ""
        },
        choices: it.choices,
        answerIndex: Number(it.answerIndex ?? it.answer ?? 0),
        explain: it.explain || it.rationale || "Analyze the primary source excerpt carefully.",
        source_name: it.provenance?.source_repository || "Library of Congress",
        source_url: it.provenance?.source_url,
        license: it.provenance?.license_type || "Public Domain",
        overlay_tags: ["VCS", "VT", "NATIONAL"]
      });
    }
  }

  /* 7. Migrate public/data/quizzes/*.json (ensure ALL 232 reorganized IDs are preserved) */
  const quizDir = path.join(ROOT, "public/data/quizzes");
  if (fs.existsSync(quizDir)) {
    for (const f of fs.readdirSync(quizDir)) {
      if (!f.endsWith(".json") || f === "manifest.json") continue;
      const doc = JSON.parse(fs.readFileSync(path.join(quizDir, f), "utf8"));
      for (const q of doc.items || []) {
        registerVcsItem({
          id: q.id,
          legacy_id: q.id,
          legacy_domain_id: q.primary_domain,
          secondary_domains: q.secondary_domains || [],
          subfield_tags: q.subfield_tags || [],
          grade_levels: (q.grade_bands || [6]).map(String),
          blooms_level: q.bloom_level || 2,
          format: "mcq",
          prompt: q.prompt,
          choices: q.choices,
          answerIndex: Number(q.answerIndex) || 0,
          explain: q.explain,
          source_name: q.provenance?.source_name || "NCSS C3 Framework",
          source_url: q.provenance?.canonical_url,
          license: q.provenance?.license || "Open Educational Resource",
          overlay_tags: ["VCS", "VT", "NATIONAL"]
        });
      }
    }
  }

  /* 8. Migrate data-ss-decks.js (8 VCS decks) */
  const ssDecksMod = loadWindowGlobal("data-ss-decks.js", "VCS_SS_DECKS");
  const ssDecks = Array.isArray(ssDecksMod?.DECKS) ? ssDecksMod.DECKS : (Array.isArray(ssDecksMod) ? ssDecksMod : []);
  for (const dk of ssDecks) {
    const first = dk.cards?.[0] || { term: dk.title, def: dk.desc || dk.title };
    const gList = dk.grade === "11-12" ? ["11", "12"] : [String(dk.grade || "6")];
    const item = registerVcsItem({
      id: dk.id,
      legacy_id: dk.id,
      grade_levels: gList,
      blooms_level: 1,
      format: "flashcard",
      title: dk.title,
      term: first.term,
      definition: first.def,
      cards: (dk.cards || []).map((c, idx) => ({ id: `${dk.id}-c${idx + 1}`, term: c.term, def: c.def })),
      source_name: "Vermont Commons School Study Decks (C3 Aligned)",
      source_url: "https://www.socialstudies.org/standards/c3",
      license: "Open Educational Resource",
      overlay_tags: ["VCS", "VT"]
    });
    if (item) legacyIdMap.decks[dk.id] = item.id;
  }

  /* 9. Migrate data/skills-g{6,8,9,12}.js (72 skills & MCQ quizzes) */
  const skillFiles = [
    { rel: "data/skills-g6.js", key: "VCS_SKILLS_G6", grade: "6" },
    { rel: "data/skills-g8.js", key: "VCS_SKILLS_G8", grade: "8" },
    { rel: "data/skills-g9.js", key: "VCS_SKILLS_G9", grade: "9" },
    { rel: "data/skills-g12.js", key: "VCS_SKILLS_G12", grade: "12" }
  ];
  let migratedSkillsCount = 0;
  for (const sf of skillFiles) {
    const pack = loadWindowGlobal(sf.rel, sf.key);
    for (const sk of pack?.skills || []) {
      migratedSkillsCount += 1;
      legacyIdMap.skillNodes[sk.id] = {
        universalId: sk.id,
        grade: sf.grade,
        title: sk.title,
        domain: sk.ssDomain === "civics" ? "Civics & Government"
          : sk.ssDomain === "geography" ? "Geography"
          : sk.ssDomain === "economics" ? "Economics"
          : sk.ssDomain === "history" ? "History"
          : "Inquiry & Skills",
        overlay_tags: ["VCS", "VT"]
      };
      (sk.quizzes || []).forEach((qz, idx) => {
        if (qz.type === "mcq" && Array.isArray(qz.choices) && qz.choices.length >= 3) {
          const qid = `${sk.id}-q${idx + 1}`;
          registerVcsItem({
            id: qid,
            legacy_id: sk.id,
            grade_levels: [sf.grade],
            domain: sk.ssDomain === "civics" ? "Civics & Government"
              : sk.ssDomain === "geography" ? "Geography"
              : sk.ssDomain === "economics" ? "Economics"
              : sk.ssDomain === "history" ? "History"
              : "Inquiry & Skills",
            subdomain: sk.tag || sk.title,
            blooms_level: qz.criticalThinking ? 4 : 2,
            format: "mcq",
            prompt: qz.q,
            choices: qz.choices,
            answerIndex: Number(qz.answer) || 0,
            explain: qz.explain || sk.summary,
            source_name: "Vermont Commons School Skills Curriculum (C3 Aligned)",
            source_url: "https://www.socialstudies.org/standards/c3",
            license: "Open Educational Resource",
            overlay_tags: ["VCS", "VT"]
          });
        }
      });
    }
  }

  /* 10. Preserve v2-curriculum-bank.json skill tree nodes */
  const v2Path = path.join(ROOT, "data/v2-curriculum-bank.json");
  if (fs.existsSync(v2Path)) {
    const v2 = JSON.parse(fs.readFileSync(v2Path, "utf8"));
    for (const tree of v2.skillTrees || []) {
      for (const n of tree.nodes || []) {
        legacyIdMap.skillNodes[n.id] = {
          universalId: n.id,
          treeId: tree.id,
          creatureId: legacyIdMap.creatures[n.creatureId] || "geo",
          blooms_level: n.bloomsTier || 1,
          title: n.title,
          overlay_tags: ["VCS"]
        };
      }
    }
  }

  /* 11. Preserve all 21 VCS Faculty Bosses */
  const bossMod = loadWindowGlobal("data-bosses.js", "VCS_BOSS_DATA");
  for (const b of bossMod?.BOSSES || []) {
    legacyIdMap.bosses[b.id] = {
      id: b.id,
      name: b.name,
      title: b.title,
      tier: b.tier,
      overlay_tags: ["VCS"]
    };
  }

  /* 12. Migrate all 83 Harvard Project Zero Routines + 6 Flagship Interactive Routines */
  const pzMod = loadWindowGlobal("data-pz-routines.js", "VCS_PZ_ROUTINES");
  const flagship = buildFlagshipPzRoutines();
  const flagshipIds = new Set(flagship.map((r) => r.id));
  const catalog = [];

  for (const r of pzMod?.ROUTINES || []) {
    const gradeLevels = (r.grades || ["6", "8", "9", "12"]).flatMap((g) => g === "11-12" ? ["11", "12"] : [String(g)]);
    const normalizedRoutine = classifyItem({
      id: r.id,
      legacy_id: r.id,
      grade_levels: gradeLevels,
      domain: "Inquiry & Skills",
      subdomain: "Harvard Project Zero Thinking Routines",
      era: "Contemporary & Cross-Era Foundations",
      blooms_level: 5,
      pz_routine_id: flagshipIds.has(r.id) ? r.id : "pz-claim-support-question",
      format: "thinking_routine",
      title: r.title,
      prompt: r.quiz?.q || `Apply the ${r.title} thinking routine to analyze a primary source.`,
      choices: r.quiz?.choices,
      answerIndex: r.quiz?.answer,
      explain: r.quiz?.feedback || r.example,
      steps: (r.steps || []).map((st, idx) => ({
        key: `step_${idx + 1}`,
        label: `Step ${idx + 1}`,
        instruction: st,
        placeholder: st
      })),
      source_name: "Harvard Project Zero Thinking Routines Toolbox",
      source_url: "https://pz.harvard.edu/thinking-routines",
      license: "Open Educational Framework",
      overlay_tags: ["VCS", "VT", "NATIONAL"]
    });
    normalizedRoutine.categories = r.categories || ["core"];
    normalizedRoutine.sentence_frame = r.frame || "";
    normalizedRoutine.example = r.example || "";
    normalizedRoutine.is_flagship = flagshipIds.has(r.id);
    catalog.push(normalizedRoutine);
    legacyIdMap.routines[r.id] = {
      universalId: r.id,
      title: r.title,
      shard: "public/data/skills/project-zero.json",
      overlay_tags: ["VCS", "NATIONAL"]
    };
  }

  /* Also preserve the 6 domain-specific PZ routine IDs from js/ss-curriculum.js */
  for (const pr of PROJECT_ZERO_ROUTINES) {
    const mappedFlagship = pr.routineName?.toLowerCase().includes("see") ? "pz-see-think-wonder"
      : pr.routineName?.toLowerCase().includes("claim") ? "pz-claim-support-question"
      : pr.routineName?.toLowerCase().includes("circle") ? "pz-circle-of-viewpoints"
      : pr.routineName?.toLowerCase().includes("step") ? "pz-step-inside"
      : pr.routineName?.toLowerCase().includes("tug") ? "pz-tug-of-war"
      : "pz-connect-extend-challenge";
    legacyIdMap.routines[pr.id] = {
      universalId: mappedFlagship,
      title: pr.routineName,
      shard: "public/data/skills/project-zero.json",
      overlay_tags: ["VCS"]
    };
  }

  /* Preserve Question Forge IDs in legacyIdMap */
  for (const qf of QUESTION_FORGE_PROMPTS) {
    legacyIdMap.items[qf.id] = {
      universalId: qf.id,
      shard: `public/data/grades/grade-${primaryGradeForItem([qf.grade_band === "Universal" ? "8" : qf.grade_band])}.json`,
      domain: "Inquiry & Skills",
      legacy_domain_id: qf.domain_id,
      grade_levels: qf.grade_band === "Universal" ? ["6", "7", "8", "9", "10", "11", "12"] : [String(qf.grade_band)],
      overlay_tags: ["VCS", "NATIONAL"]
    };
  }

  const pzOutput = {
    schemaVersion: "2.0.0",
    generatedAt: new Date().toISOString().slice(0, 10),
    source_name: "Harvard Project Zero Thinking Routines Toolbox",
    source_url: "https://pz.harvard.edu/thinking-routines",
    license: "Open Educational Framework",
    categories: pzMod?.CATEGORIES || [],
    flagship_routines: flagship,
    catalog
  };
  fs.writeFileSync(path.join(SKILLS_DIR, "project-zero.json"), JSON.stringify(pzOutput, null, 2) + "\n", "utf8");

  /* 13. Bucket migrated VCS items into grade-6..grade-12.json, preserving any non-VCS national starter items */
  const gradeBuckets = { "6": [], "7": [], "8": [], "9": [], "10": [], "11": [], "12": [] };
  for (const item of migratedById.values()) {
    const g = primaryGradeForItem(item.grade_levels);
    gradeBuckets[g].push(item);
  }

  const gradeTitles = {
    "6": "Grade 6 — World Geography, Ancient Civilizations & Intro Civics",
    "7": "Grade 7 — Medieval & Early Modern World (500–1500), Regional Geography & Intro Economics",
    "8": "Grade 8 — U.S. History I (Colonization–Reconstruction) & U.S. Civics Foundations",
    "9": "Grade 9 — World History I (1200–1750) & Human Geography",
    "10": "Grade 10 — Modern World History (1750–Present) & Global Geopolitics",
    "11": "Grade 11 — U.S. History II (1877–Present) & Constitutional Debates",
    "12": "Grade 12 — U.S. Government, Economics, Behavioral Sciences & VCS Costs of War"
  };

  for (const grade of ["6", "7", "8", "9", "10", "11", "12"]) {
    const outPath = path.join(GRADES_DIR, `grade-${grade}.json`);
    let preservedNational = [];
    if (fs.existsSync(outPath)) {
      try {
        const existingDoc = JSON.parse(fs.readFileSync(outPath, "utf8"));
        preservedNational = (existingDoc.items || []).filter(
          (it) => !migratedById.has(it.id) && !(it.overlay_tags || []).includes("VCS")
        );
      } catch {
        preservedNational = [];
      }
    }

    /* Deduplicate stems across merged VCS + National items within each grade shard */
    const combined = [];
    const seenIds = new Set();
    const seenStems = new Set();
    for (const it of [...gradeBuckets[grade], ...preservedNational]) {
      if (seenIds.has(it.id)) continue;
      const stemKey = it.prompt ? `${it.format}::${normalizePromptKey(it.prompt)}` : null;
      if (stemKey && seenStems.has(stemKey)) continue;
      seenIds.add(it.id);
      if (stemKey) seenStems.add(stemKey);
      combined.push(it);
    }

    const doc = {
      schemaVersion: "2.0.0",
      grade,
      title: gradeTitles[grade],
      generatedAt: new Date().toISOString().slice(0, 10),
      count: combined.length,
      vcsCount: combined.filter((x) => (x.overlay_tags || []).includes("VCS")).length,
      items: combined
    };
    fs.writeFileSync(outPath, JSON.stringify(doc, null, 2) + "\n", "utf8");
  }

  /* Write legacyIdMap.json */
  fs.writeFileSync(LEGACY_MAP_PATH, JSON.stringify(legacyIdMap, null, 2) + "\n", "utf8");

  console.log("VCS Universal Migration Complete:");
  console.log(`  - Unique VCS items migrated: ${migratedById.size}`);
  console.log(`  - Legacy item ID mappings preserved: ${Object.keys(legacyIdMap.items).length}`);
  console.log(`  - Legacy skill nodes mapped: ${Object.keys(legacyIdMap.skillNodes).length} (${migratedSkillsCount} VCS skills)`);
  console.log(`  - VCS Faculty Bosses preserved: ${Object.keys(legacyIdMap.bosses).length}`);
  console.log(`  - Harvard Project Zero routines migrated: ${catalog.length} (+ ${flagship.length} flagship interactive)`);
  console.log(`  - Output: public/data/legacyIdMap.json, public/data/skills/project-zero.json, public/data/grades/grade-{6..12}.json`);
}

migrateAllVcsContent();
