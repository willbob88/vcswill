#!/usr/bin/env node
/**
 * scripts/curriculum-explorer.mjs (v3.0.0)
 * Automated Weekly Curriculum & Skill Explorer for vcswill.com.
 *
 * HUMAN-IN-THE-LOOP GUARANTEE:
 * - Writes proposed additions ONLY into `data/drafts/proposal-YYYY-MM-DD.json`.
 * - Never touches live curriculum files or pushes directly to `main`.
 * - Enforces v3.0.0 multi-framework taxonomy, Bloom's Revised Taxonomy vertical
 *   ladder (Levels 1-6), and verified Public-Domain / OER provenance metadata.
 */

import fs from "node:fs";
import path from "node:path";
import { sourceOpenMaterial, isApprovedLicense } from "./oer-sourcer.mjs";

const REPO_ROOT = process.cwd();
const DRAFTS_DIR = path.join(REPO_ROOT, "data", "drafts");
const EXPANSION_PATH = path.join(REPO_ROOT, "curriculum-expansion.js");
const TAXONOMY_PATH = path.join(REPO_ROOT, "data", "curriculum-taxonomy.json");

/* Parse CLI flags: --grade=all|6|8|9|12 --release-date=YYYY-MM-DD --live=true --dry-run */
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const clean = a.replace(/^--/, "");
    const [k, v = "true"] = clean.split("=");
    return [k, v];
  })
);
const GRADE_FILTER = (args.grade || "all").trim();
const RELEASE_DATE = (args["release-date"] || "").trim();
const LIVE_OER = args.live === "true";
const DRY_RUN = args["dry-run"] === "true";

const TAXONOMY = JSON.parse(fs.readFileSync(TAXONOMY_PATH, "utf8"));
const VALID_STANDARDS = new Set([
  ...Object.keys(TAXONOMY.standardSets.mainstream || {}),
  ...Object.keys(TAXONOMY.standardSets.nicheAndOverlays || {})
]);
const BLOOM_BY_LEVEL = new Map(
  (TAXONOMY.bloomTaxonomy || []).map((b) => [b.level, b])
);

/* Curated, standards-aligned exploration queue spanning Bloom's Levels 2-6 across Grades 6, 8, 9, 12 */
const EXPLORER_BANK = [
  /* GRADE 6 — Geography Concepts & Civics (Bloom L2 Understand & L3 Apply) */
  {
    id: "draft-g6-geo-watershed-01",
    grade: "6",
    grade_band: "6-8",
    subject_category: "Core",
    subject_area: "Social Studies",
    sub_discipline: "Geography",
    standard_sets: [
      { framework: "C3", code: "D2.Geo.4.6-8" },
      { framework: "Geography_for_Life", code: "Standard 14" },
      { framework: "NAAEE", overlay: true },
      { framework: "UDL", overlay: true }
    ],
    bloom_level: 2,
    bloom_tier: "Understand",
    bloom_verb: "explain",
    oerQuery: "Lake Champlain watershed hydrology",
    preferredRepo: "USGS",
    fallbackUrl: "https://www.usgs.gov/special-topics/water-science-school/science/watersheds-and-drainage-basins",
    topic: "Watersheds & Physical Geography",
    domain: "Geography",
    constellation: "Visual Navigator",
    sourceType: "geo_zone",
    region: "North America",
    difficulty: 1,
    bossDamageType: "Shield Break",
    source: {
      institution: "USGS Water Science School",
      framework: "NCSS C3 (D2.Geo.4)",
      title: "Lake Champlain Watershed & Drainage Basins"
    },
    prompt: "Why does runoff from a farm ten miles uphill in Vermont still affect water quality in Lake Champlain?",
    answer: "Both sites share the same watershed, so gravity drains rainwater downhill into the lake.",
    distractors: [
      "Underground ocean tides push saltwater inland across Vermont's mountain ridges every week.",
      "State boundary lines automatically filter agricultural runoff before it reaches any river.",
      "Lake water evaporates only above cities and never mixes with surrounding tributary streams."
    ],
    hint: "Trace how elevation and gravity connect upland streams to a shared basin.",
    tags: ["watershed", "human-environment", "vermont", "geography"],
    inquiryPrompt: "Look at a topographic map of your town: where does rainwater on our school roof eventually flow?"
  },
  {
    id: "draft-g6-civ-local-01",
    grade: "6",
    grade_band: "6-8",
    subject_category: "Core",
    subject_area: "Social Studies",
    sub_discipline: "Civics & Government",
    standard_sets: [
      { framework: "C3", code: "D2.Civ.6.6-8" },
      { framework: "CEE", code: "Standard 1" },
      { framework: "CASEL", overlay: true },
      { framework: "UDL", overlay: true }
    ],
    bloom_level: 3,
    bloom_tier: "Apply",
    bloom_verb: "apply",
    oerQuery: "municipal government town meeting public budget",
    preferredRepo: "LOC",
    fallbackUrl: "https://www.loc.gov/classroom-materials/united-states-history-primary-source-timeline/",
    topic: "Local Civics & Public Budgets",
    domain: "Civics",
    constellation: "Civic Organizer",
    sourceType: "core_skill",
    region: "North America",
    difficulty: 1,
    bossDamageType: "Counter",
    source: {
      institution: "Library of Congress / NCSS C3 (D2.Civ.6)",
      framework: "Civic Participation",
      title: "Municipal Budgets & Public Goods"
    },
    prompt: "When a town chooses between repairing a bridge or expanding library hours with a fixed budget, what concept applies?",
    answer: "Opportunity cost — funding one public priority means trading off another valuable service.",
    distractors: [
      "Judicial review — local judges rewriting state constitutions during town budget hearings.",
      "Absolute monarchy — a single hereditary ruler deciding every municipal tax rate alone.",
      "Cartographic distortion — stretching polar land areas when printing flat street maps."
    ],
    hint: "Ask what a community gives up when limited tax dollars go toward Choice A instead of Choice B.",
    tags: ["civics", "opportunity-cost", "local-government", "public-goods"],
    inquiryPrompt: "If your class controlled a $50,000 town improvement grant, what evidence would you gather before voting?"
  },

  /* GRADE 8 — World History to 1500s (Bloom L3 Apply & L4 Analyze) */
  {
    id: "draft-g8-his-silk-01",
    grade: "8",
    grade_band: "6-8",
    subject_category: "Core",
    subject_area: "Social Studies",
    sub_discipline: "World History",
    standard_sets: [
      { framework: "C3", code: "D2.His.1.6-8" },
      { framework: "NCHS", code: "Era 5" },
      { framework: "CCSS", code: "RH.6-8.2" },
      { framework: "IB_MYP", overlay: true }
    ],
    bloom_level: 3,
    bloom_tier: "Apply",
    bloom_verb: "demonstrate",
    oerQuery: "Silk Road caravanserai trade",
    preferredRepo: "Smithsonian_Open_Access",
    fallbackUrl: "https://www.si.edu/openaccess",
    topic: "Silk Road Caravanserais & Cultural Diffusion",
    domain: "History",
    constellation: "Visual Navigator",
    sourceType: "geo_zone",
    region: "Central Asia",
    difficulty: 2,
    bossDamageType: "Shield Break",
    source: {
      institution: "Smithsonian Open Access / OER Commons",
      framework: "Networks of Exchange",
      title: "Caravanserais Along Overland Trade Corridors"
    },
    prompt: "How did roadside caravanserais (walled inns spaced a day's camel ride apart) accelerate cultural diffusion along the Silk Road?",
    answer: "They gave merchants safe lodging where languages, inventions, and beliefs mixed nightly.",
    distractors: [
      "They forced all travelers to abandon pack animals and travel solely by ocean steamships.",
      "They banned foreign traders from speaking any language other than classical Latin.",
      "They functioned strictly as isolated royal palaces closed to visiting caravans."
    ],
    hint: "Think about what happens when diverse traders eat, rest, and trade stories under one roof.",
    tags: ["silk-road", "caravanserai", "cultural-diffusion", "trade-networks"],
    inquiryPrompt: "Compare a medieval Silk Road caravanserai to a modern international airport hub: what travels besides goods?"
  },
  {
    id: "draft-g8-his-islam-01",
    grade: "8",
    grade_band: "6-8",
    subject_category: "Core",
    subject_area: "Social Studies",
    sub_discipline: "World History",
    standard_sets: [
      { framework: "C3", code: "D2.His.2.6-8" },
      { framework: "CCSS", code: "RH.6-8.4" },
      { framework: "DIG_SHEG", overlay: true }
    ],
    bloom_level: 4,
    bloom_tier: "Analyze",
    bloom_verb: "analyze",
    oerQuery: "medieval astrolabe Islamic astronomy",
    preferredRepo: "Smithsonian_Open_Access",
    fallbackUrl: "https://www.si.edu/openaccess",
    topic: "Islamic Golden Age & Navigation",
    domain: "History",
    constellation: "Evidence Builder",
    sourceType: "study_deck",
    region: "Middle East",
    difficulty: 2,
    bossDamageType: "Counter",
    source: {
      institution: "Smithsonian Open Access / Library of Congress",
      framework: "Science & Society",
      title: "Refining the Astrolabe in Medieval Islamic Scholarship"
    },
    prompt: "Why was the refined astrolabe so valuable to both scholars and travelers across the medieval Islamic world?",
    answer: "It measured star altitudes to determine latitude, local time, and direction accurately.",
    distractors: [
      "It replaced paper manuscripts by printing thousands of copper books each afternoon.",
      "It measured underground silver veins inside mountain ranges across northern Europe.",
      "It powered mechanical grain mills along arid desert trade routes without wind or water."
    ],
    hint: "Connect astronomy to prayer times, calendar accuracy, and Indian Ocean navigation.",
    tags: ["islamic-empire", "astrolabe", "navigation", "scholarship"],
    inquiryPrompt: "How did religious, scientific, and commercial needs reinforce each other in Abbasid and Andalusian cities?"
  },

  /* GRADE 9 — World History 1500s-1800s (Bloom L4 Analyze & L5 Evaluate) */
  {
    id: "draft-g9-his-humanweb-01",
    grade: "9",
    grade_band: "9-12",
    subject_category: "Core",
    subject_area: "Social Studies",
    sub_discipline: "World History",
    standard_sets: [
      { framework: "C3", code: "D2.His.14.9-12" },
      { framework: "AP", code: "WHAP-Unit4" },
      { framework: "CCSS", code: "RH.9-10.3" }
    ],
    bloom_level: 4,
    bloom_tier: "Analyze",
    bloom_verb: "analyze",
    oerQuery: "Columbian Exchange agriculture crops",
    preferredRepo: "OER_Commons",
    fallbackUrl: "https://oercommons.org/",
    topic: "The Human Web & Biological Exchange",
    domain: "History",
    constellation: "Evidence Builder",
    sourceType: "geo_zone",
    region: "Atlantic World",
    difficulty: 2,
    bossDamageType: "Shield Break",
    source: {
      institution: "OER Commons / World History Project",
      framework: "CCOT (Continuity & Change)",
      title: "American Crops in Afro-Eurasia (1500–1800)"
    },
    prompt: "How did American crops like potatoes, maize, and cassava reshape Afro-Eurasian societies after 1500?",
    answer: "Higher calories per acre supported rapid population growth even on poorer soils.",
    distractors: [
      "Farmers abandoned rice and wheat completely across every Asian and European valley.",
      "New crops stopped oceanic shipping by making every kingdom self-sufficient in spices.",
      "European monarchs outlawed potato farming everywhere until the twentieth century."
    ],
    hint: "Link calorie density and hardy growing conditions to demographic change.",
    tags: ["human-web", "columbian-exchange", "demographics", "ccot"],
    inquiryPrompt: "Trace one food from your lunch today back to its pre-1500 region of origin: how did global networks move it?"
  },

  /* GRADE 12 — Constitutional Law, U.S. History & Civic Liberties (Bloom L5 Evaluate & L6 Create) */
  {
    id: "draft-g12-war-01",
    grade: "12",
    grade_band: "9-12",
    subject_category: "Core",
    subject_area: "Social Studies",
    sub_discipline: "U.S. History",
    standard_sets: [
      { framework: "C3", code: "D2.Civ.10.9-12" },
      { framework: "AP", code: "APUSH-Period7" },
      { framework: "DIG_SHEG", overlay: true },
      { framework: "Learning_for_Justice", overlay: true }
    ],
    bloom_level: 5,
    bloom_tier: "Evaluate",
    bloom_verb: "evaluate",
    oerQuery: "Espionage Act 1917 Sedition Act First Amendment",
    preferredRepo: "NARA",
    fallbackUrl: "https://www.archives.gov/milestone-documents",
    topic: "Constitutional Law & Homefront Civil Liberties",
    domain: "Historiography",
    constellation: "Curious Inquirer",
    sourceType: "core_skill",
    region: "North America",
    difficulty: 3,
    bossDamageType: "Crit",
    source: {
      institution: "National Archives (NARA)",
      framework: "Constitutional Tension in Wartime",
      title: "Espionage & Sedition Acts (1917–1918)"
    },
    prompt: "What recurring constitutional tension do historians highlight when evaluating the 1917–1918 Espionage and Sedition Acts?",
    answer: "Wartime national security claims frequently collide with First Amendment dissent protections.",
    distractors: [
      "Congress permanently repealed the entire Bill of Rights whenever overseas troops deployed.",
      "Federal courts barred newspapers from publishing any maps of European trenches.",
      "State governors took over foreign diplomacy from the president during wartime."
    ],
    hint: "Examine how wartime emergency powers test free speech and press protections.",
    tags: ["costs-of-war", "civil-liberties", "primary-sources", "us-history"],
    inquiryPrompt: "Read a 1918 anti-war speech alongside Schenck v. United States: formulate your own constitutional test for wartime speech (Bloom L6 Create)."
  }
];

function collectExistingIds() {
  const ids = new Set();
  if (fs.existsSync(EXPANSION_PATH)) {
    const src = fs.readFileSync(EXPANSION_PATH, "utf8");
    for (const m of src.matchAll(/id:\s*["']([^"']+)["']/g)) {
      ids.add(m[1]);
    }
  }
  if (fs.existsSync(DRAFTS_DIR)) {
    for (const file of fs.readdirSync(DRAFTS_DIR)) {
      if (!file.endsWith(".json")) continue;
      try {
        const parsed = JSON.parse(fs.readFileSync(path.join(DRAFTS_DIR, file), "utf8"));
        const list = Array.isArray(parsed.proposedItems) ? parsed.proposedItems : [];
        list.forEach((it) => it && it.id && ids.add(it.id));
      } catch { /* ignore malformed draft */ }
    }
  }
  return ids;
}

function validateItem(it) {
  const errs = [];
  if (!it.id) errs.push("missing id");
  if (!["6", "8", "9", "12"].includes(String(it.grade))) errs.push("invalid grade");
  if (!it.subject_category || !TAXONOMY.subjectCategories[it.subject_category]) errs.push("invalid subject_category");
  if (!it.subject_area || !it.sub_discipline) errs.push("missing subject_area/sub_discipline");
  if (!it.grade_band) errs.push("missing grade_band");
  if (!Array.isArray(it.standard_sets) || it.standard_sets.length === 0) {
    errs.push("standard_sets must be non-empty");
  } else {
    for (const s of it.standard_sets) {
      if (!VALID_STANDARDS.has(s.framework)) errs.push(`unknown standard framework: ${s.framework}`);
    }
  }
  const bInfo = BLOOM_BY_LEVEL.get(Number(it.bloom_level));
  if (!bInfo || it.bloom_tier !== bInfo.tier) errs.push("invalid bloom_level or mismatched bloom_tier");
  if (!it.provenance || !isApprovedLicense(it.provenance.license_type) || !/^https?:\/\//.test(it.provenance.source_url || "")) {
    errs.push("invalid or unapproved provenance/license");
  }
  if (!it.prompt || !it.answer) errs.push("missing prompt/answer");
  if (!Array.isArray(it.distractors) || it.distractors.length !== 3) errs.push("must have 3 distractors");
  const uniqueOpts = new Set([it.answer, ...(it.distractors || [])]);
  if (uniqueOpts.size !== 4) errs.push("duplicate answer/distractor choice");
  return errs;
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  const existingIds = collectExistingIds();

  const candidates = EXPLORER_BANK.filter((item) => {
    if (GRADE_FILTER !== "all" && String(item.grade) !== GRADE_FILTER) return false;
    return !existingIds.has(item.id);
  });

  /* Pick up to 1 fresh item per grade (4 total) spanning a vertical Bloom's ladder (L2 -> L5) */
  const picked = [];
  const grades = GRADE_FILTER === "all" ? ["6", "8", "9", "12"] : [GRADE_FILTER];
  for (const g of grades) {
    const match = candidates.find((c) => String(c.grade) === g);
    if (match) {
      const provenance = await sourceOpenMaterial(match.oerQuery, {
        preferredRepo: match.preferredRepo,
        fallbackUrl: match.fallbackUrl,
        fallbackAttribution: `${match.source.institution} — ${match.source.title}`,
        live: LIVE_OER
      });
      const { oerQuery, preferredRepo, fallbackUrl, ...clean } = match;
      picked.push({
        ...clean,
        provenance,
        ...(RELEASE_DATE ? { releaseDate: RELEASE_DATE } : {})
      });
    }
  }

  /* Strict v3 taxonomy, Bloom's, and Open-License validation */
  for (const item of picked) {
    const errs = validateItem(item);
    if (errs.length) {
      console.error(`Validation failed for ${item.id}: ${errs.join(", ")}`);
      process.exit(1);
    }
  }

  if (picked.length === 0) {
    console.log("No new unseen draft items remaining in queue for filter:", GRADE_FILTER);
    process.exit(0);
  }

  const bloomSpread = picked.map((p) => `L${p.bloom_level} ${p.bloom_tier}`);
  const proposal = {
    schemaVersion: "3.0.0",
    generatedDate: today,
    gradeFilter: GRADE_FILTER,
    status: "draft-pending-teacher-review",
    bloomLadderSummary: bloomSpread,
    instructions: "Review each item below. Merge the Draft PR to approve, or close the PR to discard.",
    proposedItems: picked
  };

  const reviewMd = [
    `# Weekly Curriculum Explorer Proposal (${today})`,
    "",
    `This **Draft Pull Request** was generated automatically by the **Weekly Curriculum & Skill Explorer (v3.0)**. Nothing has been published to the live website yet.`,
    "",
    `- **Bloom's Taxonomy Vertical Ladder:** ${bloomSpread.join(" -> ")}`,
    `- **Licensing Policy:** 100% Public-Domain & Open-Access (OER) verified provenance`,
    "",
    "## Proposed Additions",
    "",
    ...picked.map((it, idx) => [
      `### ${idx + 1}. Grade ${it.grade} · ${it.topic} (\`${it.id}\`)`,
      `- **Subject Taxonomy:** ${it.subject_category} -> ${it.subject_area} -> ${it.sub_discipline} (Band ${it.grade_band})`,
      `- **Bloom's Tier:** **L${it.bloom_level} ${it.bloom_tier}** (\`${it.bloom_verb}\`)`,
      `- **Aligned Standard Sets:** ${it.standard_sets.map((s) => s.code ? `${s.framework} (${s.code})` : s.framework).join(", ")}`,
      `- **Open-Access Provenance:** [${it.provenance.source_repository}](${it.provenance.source_url}) · License: \`${it.provenance.license_type}\` · ${it.provenance.attribution}`,
      it.releaseDate ? `- **Scheduled Release Date:** \`${it.releaseDate}\`` : `- **Release:** Immediate upon merge`,
      `- **Question:** ${it.prompt}`,
      `- **Correct Answer:** ${it.answer}`,
      `- **Hint:** ${it.hint}`,
      it.inquiryPrompt ? `- **Higher-Order Inquiry Prompt:** ${it.inquiryPrompt}` : "",
      ""
    ].filter(Boolean).join("\n")),
    "## Teacher Review Checklist",
    "- [ ] **Grade Appropriateness:** Matches Grade 6 / 8 / 9 / 12 curriculum scope.",
    "- [ ] **Bloom's Climbing Check:** Advances students beyond rote recall across the vertical ladder.",
    "- [ ] **Public-Domain / Open-License Verification:** Confirmed source URL is open-access / public domain (no copyrighted or paywalled content).",
    "- [ ] **Reading Level & Answer Accuracy:** Clear, unambiguous, and fair distractors.",
    "",
    "> **How to publish:** Click **Ready for review** -> **Merge pull request**.",
    "> **How to discard:** Click **Close pull request** (no changes touch your live site)."
  ].join("\n");

  if (DRY_RUN) {
    console.log(JSON.stringify({
      dryRun: true,
      schemaVersion: "3.0.0",
      count: picked.length,
      bloomLadder: bloomSpread,
      licenses: picked.map((p) => p.provenance.license_type),
      ids: picked.map((p) => p.id)
    }, null, 2));
    return;
  }

  fs.mkdirSync(DRAFTS_DIR, { recursive: true });
  const jsonOut = path.join(DRAFTS_DIR, `proposal-${today}.json`);
  const mdOut = path.join(DRAFTS_DIR, `proposal-${today}-review.md`);
  fs.writeFileSync(jsonOut, JSON.stringify(proposal, null, 2) + "\n", "utf8");
  fs.writeFileSync(mdOut, reviewMd + "\n", "utf8");
  console.log(`Wrote ${picked.length} v3.0 proposed items to ${path.relative(REPO_ROOT, jsonOut)}`);
}

main();
