#!/usr/bin/env node
/**
 * scripts/curriculum-explorer.mjs
 * Automated Weekly Curriculum & Skill Explorer for vcswill.com (Phase 2).
 *
 * HUMAN-IN-THE-LOOP GUARANTEE:
 * - Writes proposed additions ONLY into `data/drafts/proposal-YYYY-MM-DD.json`.
 * - Never touches live curriculum files or pushes directly to `main`.
 * - Matches the exact `curriculum-expansion.js` (v2.0) schema + optional `releaseDate`.
 */

import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = process.cwd();
const DRAFTS_DIR = path.join(REPO_ROOT, "data", "drafts");
const EXPANSION_PATH = path.join(REPO_ROOT, "curriculum-expansion.js");

/* Parse CLI flags: --grade=all|6|8|9|12 --release-date=YYYY-MM-DD --dry-run */
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const clean = a.replace(/^--/, "");
    const [k, v = "true"] = clean.split("=");
    return [k, v];
  })
);
const GRADE_FILTER = (args.grade || "all").trim();
const RELEASE_DATE = (args["release-date"] || "").trim();
const DRY_RUN = args["dry-run"] === "true";

/* Curated, standards-aligned exploration queue across all 4 VCS grade bands */
const EXPLORER_BANK = [
  /* GRADE 6 — Geography Concepts & Civics */
  {
    id: "draft-g6-geo-watershed-01",
    grade: "6",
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
    topic: "Local Civics & Public Budgets",
    domain: "Civics",
    constellation: "Civic Organizer",
    sourceType: "core_skill",
    region: "North America",
    difficulty: 1,
    bossDamageType: "Counter",
    source: {
      institution: "iCivics / NCSS C3 (D2.Civ.6)",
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

  /* GRADE 8 — World History to 1500s (Islamic Empire, World Religions, Silk Road, Mongols, China, Middle Ages Europe) */
  {
    id: "draft-g8-his-silk-01",
    grade: "8",
    topic: "Silk Road Caravanserais & Cultural Diffusion",
    domain: "History",
    constellation: "Visual Navigator",
    sourceType: "geo_zone",
    region: "Central Asia",
    difficulty: 2,
    bossDamageType: "Shield Break",
    source: {
      institution: "OER Project / UNESCO Silk Roads Programme",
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
    topic: "Islamic Golden Age & Navigation",
    domain: "History",
    constellation: "Evidence Builder",
    sourceType: "study_deck",
    region: "Middle East",
    difficulty: 2,
    bossDamageType: "Counter",
    source: {
      institution: "Smithsonian / Library of Congress",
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
  {
    id: "draft-g8-his-mongol-01",
    grade: "8",
    topic: "Mongol Empire & Religious Pluralism",
    domain: "History",
    constellation: "Text Decoder",
    sourceType: "core_skill",
    region: "Central Asia",
    difficulty: 2,
    bossDamageType: "Crit",
    source: {
      institution: "Asia for Educators (Columbia University)",
      framework: "Historical Contextualization",
      title: "Governance & Religious Tolerance Under the Mongol Khans"
    },
    prompt: "Why did Mongol rulers generally grant tax exemptions and protection to Buddhist, Christian, Daoist, and Muslim clergy?",
    answer: "Tolerance reduced rebellions across diverse conquered lands and secured spiritual goodwill.",
    distractors: [
      "Mongol armies lacked horses and needed local temples to supply all cavalry mounts.",
      "The khans required every subject across Eurasia to adopt one single uniform faith.",
      "Clergy controlled all overland silk production inside the capital of Karakorum."
    ],
    hint: "Consider how a vast, multi-ethnic empire lowers the cost of governing conquered populations.",
    tags: ["mongols", "world-religions", "governance", "empires"],
    inquiryPrompt: "When a historian reads William of Rubruck's account of Karakorum, what bias should they watch for?"
  },

  /* GRADE 9 — World History 1500s–1800s (Empires, Networks, Human Web) */
  {
    id: "draft-g9-his-humanweb-01",
    grade: "9",
    topic: "The Human Web & Biological Exchange",
    domain: "History",
    constellation: "Evidence Builder",
    sourceType: "geo_zone",
    region: "Atlantic World",
    difficulty: 2,
    bossDamageType: "Shield Break",
    source: {
      institution: "OER Project / World History Project",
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
  {
    id: "draft-g9-his-empires-01",
    grade: "9",
    topic: "Early Modern Land & Maritime Empires",
    domain: "History",
    constellation: "Clear Communicator",
    sourceType: "study_deck",
    region: "Middle East",
    difficulty: 3,
    bossDamageType: "Crit",
    source: {
      institution: "OER Project / AP World History Framework",
      framework: "Comparative Empires",
      title: "Ottoman Millet System & Imperial Administration"
    },
    prompt: "How did the Ottoman millet system help the empire govern religiously diverse provinces for centuries?",
    answer: "Recognized religious communities managed their own courts and schools while paying imperial taxes.",
    distractors: [
      "Imperial governors erased all local languages and replaced them with a single legal code.",
      "Provincial towns voted directly to elect the Ottoman sultan every four years.",
      "Merchants in coastal ports were banned from trading with Venetian or Indian ships."
    ],
    hint: "Think about balancing local community autonomy with loyalty and tax collection.",
    tags: ["ottoman-empire", "empires", "networks", "governance"],
    inquiryPrompt: "Compare how the Ottoman, Mughal, and Qing empires managed diversity across vast territories."
  },

  /* GRADE 12 — Costs of War Elective & Early U.S. History */
  {
    id: "draft-g12-war-01",
    grade: "12",
    topic: "Costs of War & Homefront Civil Liberties",
    domain: "Historiography",
    constellation: "Curious Inquirer",
    sourceType: "core_skill",
    region: "North America",
    difficulty: 3,
    bossDamageType: "Crit",
    source: {
      institution: "National Archives (DocsTeach) / Brown Choices",
      framework: "Constitutional Tension in Wartime",
      title: "Espionage & Sedition Acts (1917–1918)"
    },
    prompt: "What recurring constitutional tension do historians highlight when examining the 1917–1918 Espionage and Sedition Acts?",
    answer: "Wartime national security claims frequently collide with First Amendment dissent protections.",
    distractors: [
      "Congress permanently repealed the entire Bill of Rights whenever overseas troops deployed.",
      "Federal courts barred newspapers from publishing any maps of European trenches.",
      "State governors took over foreign diplomacy from the president during wartime."
    ],
    hint: "Examine how wartime emergency powers test free speech and press protections.",
    tags: ["costs-of-war", "civil-liberties", "primary-sources", "us-history"],
    inquiryPrompt: "Read a 1918 anti-war speech alongside Schenck v. United States: where should a democracy draw the line in wartime?"
  },
  {
    id: "draft-g12-us-01",
    grade: "12",
    topic: "Early U.S. History & Constitutional Compromise",
    domain: "History",
    constellation: "Evidence Builder",
    sourceType: "study_deck",
    region: "North America",
    difficulty: 3,
    bossDamageType: "Shield Break",
    source: {
      institution: "National Archives / Library of Congress",
      framework: "Primary Source Analysis",
      title: "The Three-Fifths Clause & Political Power (1787)"
    },
    prompt: "How did the Three-Fifths Compromise in the 1787 U.S. Constitution affect political power in the early republic?",
    answer: "It boosted slaveholding states' House seats and Electoral College votes without granting enslaved people rights.",
    distractors: [
      "It granted enslaved residents full voting rights in three-fifths of all congressional districts.",
      "It abolished the transatlantic slave trade immediately upon ratification in 1788.",
      "It required every state to pay identical flat federal taxes regardless of population."
    ],
    hint: "Separate representation math in Congress from citizenship and voting rights.",
    tags: ["early-us-history", "constitution", "slavery", "historiography"],
    inquiryPrompt: "Why did delegates avoid using the word 'slavery' in the 1787 text while still encoding its political power?"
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
  if (!it.prompt || !it.answer) errs.push("missing prompt/answer");
  if (!Array.isArray(it.distractors) || it.distractors.length !== 3) errs.push("must have 3 distractors");
  if (!it.source || !it.source.institution) errs.push("missing source.institution");
  const uniqueOpts = new Set([it.answer, ...(it.distractors || [])]);
  if (uniqueOpts.size !== 4) errs.push("duplicate answer/distractor choice");
  return errs;
}

function main() {
  const today = new Date().toISOString().slice(0, 10);
  const existingIds = collectExistingIds();

  let candidates = EXPLORER_BANK.filter((item) => {
    if (GRADE_FILTER !== "all" && String(item.grade) !== GRADE_FILTER) return false;
    return !existingIds.has(item.id);
  });

  /* Pick up to 1 fresh item per grade (4 total) for a clean, digestible weekly teacher review */
  const picked = [];
  const grades = GRADE_FILTER === "all" ? ["6", "8", "9", "12"] : [GRADE_FILTER];
  for (const g of grades) {
    const match = candidates.find((c) => String(c.grade) === g);
    if (match) {
      picked.push({
        ...match,
        ...(RELEASE_DATE ? { releaseDate: RELEASE_DATE } : {})
      });
    }
  }

  /* Validate every selected item */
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

  const proposal = {
    schemaVersion: "2.0.0",
    generatedDate: today,
    gradeFilter: GRADE_FILTER,
    status: "draft-pending-teacher-review",
    instructions: "Review each item below. Merge the Draft PR to approve, or close the PR to discard.",
    proposedItems: picked
  };

  const reviewMd = [
    `# Weekly Curriculum Explorer Proposal (${today})`,
    "",
    `This **Draft Pull Request** was generated automatically by the **Weekly Curriculum & Skill Explorer**. Nothing has been published to the live website yet.`,
    "",
    "## Proposed Additions",
    "",
    ...picked.map((it, idx) => [
      `### ${idx + 1}. Grade ${it.grade} · ${it.topic} (\`${it.id}\`)`,
      `- **Domain / Hub:** ${it.domain} (${it.sourceType})`,
      `- **Authoritative Source:** ${it.source.institution} — *${it.source.title}* (${it.source.framework})`,
      it.releaseDate ? `- **Scheduled Release Date:** \`${it.releaseDate}\`` : `- **Release:** Immediate upon merge`,
      `- **Question:** ${it.prompt}`,
      `- **Correct Answer:** ${it.answer}`,
      `- **Hint:** ${it.hint}`,
      it.inquiryPrompt ? `- **Classroom Inquiry Prompt:** ${it.inquiryPrompt}` : "",
      ""
    ].filter(Boolean).join("\n")),
    "## Teacher Review Checklist",
    "- [ ] **Grade Appropriateness:** Matches Grade 6 / 8 / 9 / 12 curriculum scope.",
    "- [ ] **Reading Level:** Clear, concise, and accessible for students.",
    "- [ ] **Source Authenticity:** Cited institution & historical framing are accurate.",
    "- [ ] **Answer Accuracy:** Correct answer is unambiguous and distractors are fair.",
    "",
    "> **How to publish:** Click **Ready for review** → **Merge pull request**.",
    "> **How to discard:** Click **Close pull request** (no changes touch your live site)."
  ].join("\n");

  if (DRY_RUN) {
    console.log(JSON.stringify({ dryRun: true, count: picked.length, ids: picked.map((p) => p.id) }, null, 2));
    return;
  }

  fs.mkdirSync(DRAFTS_DIR, { recursive: true });
  const jsonOut = path.join(DRAFTS_DIR, `proposal-${today}.json`);
  const mdOut = path.join(DRAFTS_DIR, `proposal-${today}-review.md`);
  fs.writeFileSync(jsonOut, JSON.stringify(proposal, null, 2) + "\n", "utf8");
  fs.writeFileSync(mdOut, reviewMd + "\n", "utf8");
  console.log(`Wrote ${picked.length} proposed items to ${path.relative(REPO_ROOT, jsonOut)}`);
}

main();
