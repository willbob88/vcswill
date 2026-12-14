/* ==========================================================================
   MYTHIC PET ARENA — ALL-SUBJECT SCHOOL TOPICS & SKILLS DATA
   Each creature represents a core school topic and the key skills inside it.
   ========================================================================== */
window.PET_DATA = (function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. EASY PACING & GRADE REWARDS CONFIG (Levels 1–20 across ~36 weeks)
     ------------------------------------------------------------------------ */
  var GAME_CONFIG = {
    levelThresholds: [
      0,     // Lv 1 (Stage 1: Hatchling)
      80,    // Lv 2
      180,   // Lv 3
      300,   // Lv 4
      440,   // Lv 5 (Stage 2: Initiate)
      620,   // Lv 6
      830,   // Lv 7
      1070,  // Lv 8
      1340,  // Lv 9
      1650,  // Lv 10 (Stage 3: Awakened)
      1990,  // Lv 11
      2360,  // Lv 12
      2760,  // Lv 13
      3200,  // Lv 14
      3680,  // Lv 15
      4200,  // Lv 16 (Stage 4: Mythic Legend)
      4760,  // Lv 17
      5360,  // Lv 18
      6000,  // Lv 19
      6700   // Lv 20 (Max)
    ],
    topicMatchMultiplier: 1.15, // +15% XP when logging work in your pet's home topic
    letterGrades: {
      "A+": { label: "A+ (97–100%)", xp: 130, coins: 45, statBoost: 3 },
      "A":  { label: "A (93–96%)",   xp: 115, coins: 40, statBoost: 3 },
      "A-": { label: "A- (90–92%)",  xp: 105, coins: 35, statBoost: 2 },
      "B+": { label: "B+ (87–89%)",  xp: 95,  coins: 30, statBoost: 2 },
      "B":  { label: "B (83–86%)",   xp: 85,  coins: 28, statBoost: 2 },
      "B-": { label: "B- (80–82%)",  xp: 78,  coins: 25, statBoost: 2 },
      "C+": { label: "C+ (77–79%)",  xp: 70,  coins: 22, statBoost: 1 },
      "C":  { label: "C (73–76%)",   xp: 62,  coins: 20, statBoost: 1 },
      "C-": { label: "C- (70–72%)",  xp: 55,  coins: 18, statBoost: 1 },
      "D":  { label: "D (Completed / Effort)", xp: 45, coins: 15, statBoost: 1 }
    },
    rubricScores: {
      "4": { label: "4 — Exceeds Standard",     xp: 125, coins: 42, statBoost: 3 },
      "3": { label: "3 — Meets Standard",       xp: 95,  coins: 30, statBoost: 2 },
      "2": { label: "2 — Approaching Standard", xp: 70,  coins: 22, statBoost: 1 },
      "1": { label: "1 — Beginning / Draft",    xp: 48,  coins: 16, statBoost: 1 }
    },
    trialRewards: {
      xpPerCorrect: 28,
      coinsPerCorrect: 12,
      completionBonusXp: 20,
      completionBonusCoins: 10
    },
    sparRewards: {
      winXp: 35,
      winCoins: 18,
      lossXp: 15,
      lossCoins: 8
    }
  };

  /* ------------------------------------------------------------------------
     2. SCHOOL TOPICS DIRECTORY
     ------------------------------------------------------------------------ */
  var SCHOOL_TOPICS = [
    { id: "history",   name: "History & Social Studies", short: "History",         stat: "focus" },
    { id: "english",   name: "English & ELA",            short: "English",         stat: "power" },
    { id: "math",      name: "Mathematics",              short: "Math",            stat: "speed" },
    { id: "science",   name: "Science",                  short: "Science",         stat: "focus" },
    { id: "languages", name: "World Languages & Culture",short: "World Languages", stat: "speed" },
    { id: "arts",      name: "Arts, Design & Inquiry",   short: "Arts & Design",   stat: "power" }
  ];

  /* ------------------------------------------------------------------------
     3. FOUR YEAR-LONG EVOLUTION STAGES
     ------------------------------------------------------------------------ */
  var EVOLUTION_STAGES = [
    { stage: 1, minLevel: 1,  name: "Hatchling",     statMult: 1.0,  maxSkills: 2, summary: "Starting the school year." },
    { stage: 2, minLevel: 5,  name: "Apprentice",    statMult: 1.18, maxSkills: 3, summary: "Grows wings, crests, or spirit tails and unlocks a 3rd skill slot." },
    { stage: 3, minLevel: 10, name: "Scholar",       statMult: 1.38, maxSkills: 4, summary: "Radiates a mystical aura and unlocks all 4 battle skill slots." },
    { stage: 4, minLevel: 16, name: "Mythic Master", statMult: 1.62, maxSkills: 4, summary: "Full legendary form with golden halo and ultimate mastery." }
  ];

  /* ------------------------------------------------------------------------
     4. SIX MYTHICAL / CULTURAL CREATURES — ONE PER SCHOOL TOPIC
     ------------------------------------------------------------------------ */
  var PET_SPECIES = [
    {
      id: "sphinx",
      name: "Sphinx",
      topicId: "history",
      topicName: "History & Social Studies",
      tradition: "Ancient Egyptian Myth",
      specialty: "Causation · Comparison · CCOT · Claim Testing",
      blurb: "Guardian of archives who tests claims, compares eras, and traces cause and effect.",
      defaultPalette: "sunlit-gold",
      baseStats: { hp: 96, power: 17, speed: 15, focus: 21 },
      growthPerLevel: { hp: 10.0, power: 2.4, speed: 2.0, focus: 2.9 },
      starterSkill: "counterclaim-guard",
      ultimateSkill: "epoch-verdict"
    },
    {
      id: "kitsune",
      name: "Kitsune",
      topicId: "english",
      topicName: "English & ELA",
      tradition: "East Asian Folklore",
      specialty: "Close Reading · Rhetoric · Thesis · Revision",
      blurb: "Quick-witted spirit fox that grows new tails by sharpening reading and argument craft.",
      defaultPalette: "amber-fox",
      baseStats: { hp: 84, power: 19, speed: 22, focus: 20 },
      growthPerLevel: { hp: 8.4, power: 2.7, speed: 3.0, focus: 2.7 },
      starterSkill: "rhetorical-feint",
      ultimateSkill: "nine-tail-thesis"
    },
    {
      id: "griffin",
      name: "Griffin",
      topicId: "math",
      topicName: "Mathematics",
      tradition: "Mediterranean & Persian Myth",
      specialty: "Equations · Patterns · Proofs · Modeling",
      blurb: "Sharp-eyed winged guardian built for logical proofs, patterns, and balanced precision.",
      defaultPalette: "royal-ochre",
      baseStats: { hp: 90, power: 20, speed: 19, focus: 18 },
      growthPerLevel: { hp: 9.0, power: 2.8, speed: 2.7, focus: 2.4 },
      starterSkill: "proof-strike",
      ultimateSkill: "golden-ratio-surge"
    },
    {
      id: "quetzal",
      name: "Quetzal",
      topicId: "science",
      topicName: "Science",
      tradition: "Mesoamerican Myth",
      specialty: "Hypotheses · Experiments · Data · Systems",
      blurb: "Plumed sky serpent tuned to living systems, fair tests, and data-backed reasoning.",
      defaultPalette: "jade-spirit",
      baseStats: { hp: 86, power: 16, speed: 19, focus: 23 },
      growthPerLevel: { hp: 8.6, power: 2.2, speed: 2.6, focus: 3.2 },
      starterSkill: "hypothesis-pulse",
      ultimateSkill: "ecosystem-tempest"
    },
    {
      id: "thunderbird",
      name: "Thunderbird",
      topicId: "languages",
      topicName: "World Languages & Culture",
      tradition: "Indigenous North American Legend",
      specialty: "Context Clues · Register · Translation · Culture",
      blurb: "Storm-winged traveler bridging voices, idioms, and cultural perspectives at lightning speed.",
      defaultPalette: "cobalt-storm",
      baseStats: { hp: 84, power: 18, speed: 23, focus: 19 },
      growthPerLevel: { hp: 8.2, power: 2.5, speed: 3.2, focus: 2.6 },
      starterSkill: "context-spark",
      ultimateSkill: "polyglot-gale"
    },
    {
      id: "wyrm",
      name: "Ember Wyrm",
      topicId: "arts",
      topicName: "Arts, Design & Inquiry",
      tradition: "Global Arcane Fantasy",
      specialty: "Composition · Critique · Iteration · Synthesis",
      blurb: "Arcane studio dragon that turns rough drafts, critique, and design thinking into bold creations.",
      defaultPalette: "crimson-ember",
      baseStats: { hp: 92, power: 23, speed: 16, focus: 17 },
      growthPerLevel: { hp: 9.2, power: 3.2, speed: 2.2, focus: 2.3 },
      starterSkill: "draft-and-forge",
      ultimateSkill: "capstone-blaze"
    }
  ];

  /* ------------------------------------------------------------------------
     5. UNLOCKABLE BATTLE SKILLS (12 total — 2 per School Topic!)
     ------------------------------------------------------------------------ */
  var PET_SKILLS = [
    {
      id: "counterclaim-guard",
      name: "Counterclaim Guard",
      area: "History · Claim Testing",
      topicId: "history",
      unlockLevel: 1,
      cooldown: 2,
      type: "shield",
      shieldPct: 0.45,
      counterMult: 0.72,
      desc: "Blocks 45% of incoming damage and reflects an evidence counter-strike."
    },
    {
      id: "rhetorical-feint",
      name: "Rhetorical Feint",
      area: "English · Close Reading",
      topicId: "english",
      unlockLevel: 1,
      cooldown: 2,
      type: "attack",
      powerMult: 1.24,
      stat: "focus",
      pierce: true,
      desc: "Reads between the lines to bypass shields (1.24x Focus)."
    },
    {
      id: "proof-strike",
      name: "Proof Strike",
      area: "Math · Logical Proof",
      topicId: "math",
      unlockLevel: 1,
      cooldown: 2,
      type: "attack",
      powerMult: 1.35,
      stat: "power",
      effect: "weaken",
      desc: "Exact step-by-step strike (1.35x Power) that cracks enemy defense."
    },
    {
      id: "hypothesis-pulse",
      name: "Hypothesis Pulse",
      area: "Science · Experiments",
      topicId: "science",
      unlockLevel: 1,
      cooldown: 3,
      type: "buff-attack",
      powerMult: 1.08,
      stat: "focus",
      buff: "speed",
      desc: "Tests a variable (1.08x Focus) and boosts Speed by 25% for 2 turns."
    },
    {
      id: "context-spark",
      name: "Context Spark",
      area: "Languages · Context",
      topicId: "languages",
      unlockLevel: 1,
      cooldown: 2,
      type: "attack",
      powerMult: 1.16,
      stat: "speed",
      priority: true,
      desc: "Always strikes first using Speed (1.16x Speed) by reading context cues."
    },
    {
      id: "draft-and-forge",
      name: "Draft & Revise",
      area: "Arts & Design · Iteration",
      topicId: "arts",
      unlockLevel: 1,
      cooldown: 3,
      type: "heal",
      healPct: 0.28,
      desc: "Revises your form to restore 28% Max HP and clear debuffs."
    },
    {
      id: "data-barrage",
      name: "Data Barrage",
      area: "Science · Data & CER",
      topicId: "science",
      unlockLevel: 4,
      cooldown: 3,
      type: "multi",
      hits: 3,
      powerMult: 0.52,
      stat: "focus",
      desc: "Fires 3 evidence-backed data bolts scaled by Focus."
    },
    {
      id: "causal-chain",
      name: "Causal Chain",
      area: "History · Causation",
      topicId: "history",
      unlockLevel: 6,
      cooldown: 3,
      type: "attack",
      powerMult: 1.55,
      stat: "hybrid",
      effect: "weaken",
      desc: "Links root cause and trigger (1.55x hybrid) to crack enemy defense."
    },
    {
      id: "nine-tail-thesis",
      name: "Nine-Tail Thesis",
      area: "English · Ultimate",
      topicId: "english",
      unlockLevel: 10,
      cooldown: 4,
      type: "attack",
      powerMult: 1.82,
      stat: "speed",
      effect: "weaken",
      desc: "Sharp, persuasive finisher scaled by Speed (1.82x)."
    },
    {
      id: "golden-ratio-surge",
      name: "Golden Ratio Surge",
      area: "Math · Ultimate",
      topicId: "math",
      unlockLevel: 12,
      cooldown: 4,
      type: "drain",
      powerMult: 1.6,
      stat: "hybrid",
      drainPct: 0.35,
      desc: "Balanced mathematical strike (1.6x) that heals 35% of damage dealt."
    },
    {
      id: "polyglot-gale",
      name: "Polyglot Gale",
      area: "Languages · Ultimate",
      topicId: "languages",
      unlockLevel: 14,
      cooldown: 4,
      type: "attack",
      powerMult: 1.85,
      stat: "focus",
      pierce: true,
      desc: "Shield-breaking gale of fluency and perspective (1.85x Focus)."
    },
    {
      id: "capstone-blaze",
      name: "Capstone Blaze",
      area: "Arts & Design · Ultimate",
      topicId: "arts",
      unlockLevel: 16,
      cooldown: 4,
      type: "attack",
      powerMult: 2.0,
      stat: "power",
      desc: "Legendary 2.0x Power synthesis combining every skill you mastered."
    }
  ];

  /* ------------------------------------------------------------------------
     6. COSMETIC LOOKS SHOP (Palettes, Headgear, Relics, Backdrops)
     ------------------------------------------------------------------------ */
  var COSMETICS = {
    palettes: [
      { id: "sunlit-gold",   name: "Sunlit Gold",   cost: 0,   primary: "#C9932E", secondary: "#FDF1D2", accent: "#225D7A" },
      { id: "amber-fox",     name: "Amber Spirit",  cost: 0,   primary: "#D97236", secondary: "#FCE9CE", accent: "#2F6F5E" },
      { id: "royal-ochre",   name: "Bronze & Sky",  cost: 0,   primary: "#B26A32", secondary: "#F6E8D5", accent: "#2B6488" },
      { id: "jade-spirit",   name: "Jade Plume",    cost: 0,   primary: "#1E8264", secondary: "#E2F4EC", accent: "#E0A42B" },
      { id: "cobalt-storm",  name: "Storm Cobalt",  cost: 0,   primary: "#2C6396", secondary: "#E3EFFA", accent: "#E4A832" },
      { id: "crimson-ember", name: "Crimson Ember", cost: 0,   primary: "#BD3E36", secondary: "#FCE3DF", accent: "#E4A832" },
      { id: "midnight-ink",  name: "Midnight Ink",  cost: 70,  primary: "#273A4A", secondary: "#DCE8F2", accent: "#E6AE42" },
      { id: "glacier-frost", name: "Glacier Frost", cost: 85,  primary: "#35859B", secondary: "#E8F8FC", accent: "#F2C14E" },
      { id: "lotus-rose",    name: "Imperial Lotus",cost: 95,  primary: "#B44969", secondary: "#FDE7EE", accent: "#E0A42B" },
      { id: "celestial-jade",name: "Celestial Mint",cost: 120, primary: "#186A5B", secondary: "#FFF4D6", accent: "#D9603B" }
    ],
    headgear: [
      { id: "none",       name: "No Headgear",      cost: 0 },
      { id: "laurel",     name: "Scholar Laurel",   cost: 55 },
      { id: "spectacles", name: "Brass Spectacles", cost: 65 },
      { id: "compass",    name: "Navigator Hat",    cost: 80 },
      { id: "crest",      name: "Samurai Crest",    cost: 100 },
      { id: "crown",      name: "Astral Crown",     cost: 130 },
      { id: "halo",       name: "Solar Halo",       cost: 160 }
    ],
    relics: [
      { id: "none",      name: "No Relic",         cost: 0 },
      { id: "quill",     name: "Golden Quill",     cost: 60 },
      { id: "scroll",    name: "Ancient Scroll",   cost: 75 },
      { id: "shield",    name: "Runestone Shield", cost: 95 },
      { id: "astrolabe", name: "Brass Astrolabe",  cost: 125 }
    ],
    backdrops: [
      { id: "courtyard",   name: "Sunlit Courtyard",   cost: 0,   bg1: "#1B343E", bg2: "#29515C", floor: "#14272F" },
      { id: "library",     name: "Grand Archive",      cost: 60,  bg1: "#2A241E", bg2: "#4A3A2B", floor: "#1D1814" },
      { id: "observatory", name: "Starlight Dome",     cost: 85,  bg1: "#132238", bg2: "#213E63", floor: "#0D1829" },
      { id: "shrine",      name: "Mountain Shrine",    cost: 110, bg1: "#1A352C", bg2: "#2F614E", floor: "#12261F" },
      { id: "oasis",       name: "Golden Dunes",       cost: 120, bg1: "#3C2D1B", bg2: "#6F4E29", floor: "#281E12" }
    ]
  };

  /* ------------------------------------------------------------------------
     7. SIX SOLO SUBJECT BOSSES (One per School Topic!)
     ------------------------------------------------------------------------ */
  var BOSSES = [
    {
      id: "rumor-imp",
      name: "The Rumor Gremlin",
      title: "History Boss · Unverified Claims",
      topicId: "history",
      level: 2,
      species: "sphinx",
      palette: "crimson-ember",
      headgear: "none",
      relic: "scroll",
      backdrop: "oasis",
      stage: 1,
      stats: { hp: 90, power: 14, speed: 14, focus: 12 },
      skills: ["counterclaim-guard", "causal-chain"],
      rewardXp: 55,
      rewardCoins: 30,
      badge: "Fact-Checker"
    },
    {
      id: "equation-golem",
      name: "The Unchecked Equation",
      title: "Math Boss · Broken Logic & Units",
      topicId: "math",
      level: 5,
      species: "griffin",
      palette: "midnight-ink",
      headgear: "spectacles",
      relic: "astrolabe",
      backdrop: "observatory",
      stage: 2,
      stats: { hp: 145, power: 21, speed: 18, focus: 20 },
      skills: ["proof-strike", "counterclaim-guard"],
      rewardXp: 85,
      rewardCoins: 45,
      badge: "Proof Solver"
    },
    {
      id: "confound-serpent",
      name: "The Confounded Variable",
      title: "Science Boss · Flawed Experiments",
      topicId: "science",
      level: 8,
      species: "quetzal",
      palette: "lotus-rose",
      headgear: "crest",
      relic: "none",
      backdrop: "shrine",
      stage: 2,
      stats: { hp: 205, power: 28, speed: 25, focus: 26 },
      skills: ["hypothesis-pulse", "data-barrage", "draft-and-forge"],
      rewardXp: 120,
      rewardCoins: 65,
      badge: "Lab Analyst"
    },
    {
      id: "summary-fox",
      name: "The Surface-Summary Fox",
      title: "English Boss · Summary Without Analysis",
      topicId: "english",
      level: 11,
      species: "kitsune",
      palette: "crimson-ember",
      headgear: "crown",
      relic: "quill",
      backdrop: "library",
      stage: 3,
      stats: { hp: 275, power: 36, speed: 32, focus: 33 },
      skills: ["rhetorical-feint", "nine-tail-thesis", "counterclaim-guard"],
      rewardXp: 160,
      rewardCoins: 85,
      badge: "Close Reader"
    },
    {
      id: "literal-storm",
      name: "The Literal-Translation Storm",
      title: "Languages Boss · Lost Context & Idioms",
      topicId: "languages",
      level: 14,
      species: "thunderbird",
      palette: "glacier-frost",
      headgear: "halo",
      relic: "astrolabe",
      backdrop: "observatory",
      stage: 3,
      stats: { hp: 350, power: 44, speed: 42, focus: 42 },
      skills: ["context-spark", "polyglot-gale", "draft-and-forge"],
      rewardXp: 210,
      rewardCoins: 115,
      badge: "Cultural Bridge"
    },
    {
      id: "blank-canvas-titan",
      name: "The Blank-Canvas Titan",
      title: "Arts & Capstone Boss · Final Synthesis",
      topicId: "arts",
      level: 18,
      species: "wyrm",
      palette: "celestial-jade",
      headgear: "crown",
      relic: "shield",
      backdrop: "library",
      stage: 4,
      stats: { hp: 460, power: 55, speed: 48, focus: 52 },
      skills: ["capstone-blaze", "golden-ratio-surge", "data-barrage", "draft-and-forge"],
      rewardXp: 300,
      rewardCoins: 160,
      badge: "Master Scholar"
    }
  ];

  /* ------------------------------------------------------------------------
     8. PRACTICE RIVAL PRESETS FOR CLASSMATE SPARRING
     ------------------------------------------------------------------------ */
  var PRACTICE_RIVALS = [
    {
      label: "Science Rival · Quetzal Lv. 3",
      pet: {
        name: "Tlaloc",
        species: "quetzal",
        level: 3,
        stage: 1,
        stats: { hp: 105, power: 19, speed: 24, focus: 28 },
        skills: ["hypothesis-pulse", "rhetorical-feint"],
        cosmetics: { palette: "jade-spirit", headgear: "laurel", relic: "quill", backdrop: "shrine" }
      }
    },
    {
      label: "Math Rival · Griffin Lv. 9",
      pet: {
        name: "Euclid",
        species: "griffin",
        level: 9,
        stage: 2,
        stats: { hp: 198, power: 40, speed: 36, focus: 35 },
        skills: ["proof-strike", "draft-and-forge", "data-barrage"],
        cosmetics: { palette: "royal-ochre", headgear: "compass", relic: "shield", backdrop: "library" }
      }
    },
    {
      label: "History Rival · Sphinx Lv. 16",
      pet: {
        name: "Cleo",
        species: "sphinx",
        level: 16,
        stage: 4,
        stats: { hp: 385, power: 68, speed: 52, focus: 74 },
        skills: ["counterclaim-guard", "causal-chain", "golden-ratio-surge", "draft-and-forge"],
        cosmetics: { palette: "sunlit-gold", headgear: "halo", relic: "astrolabe", backdrop: "observatory" }
      }
    }
  ];

  /* ------------------------------------------------------------------------
     9. ALL-SUBJECT SKILL TRIAL QUESTIONS (36 questions: 6 topics × 2 bands)
     ------------------------------------------------------------------------ */
  var TRIAL_QUESTIONS = [
    // ================= HISTORY & SOCIAL STUDIES =================
    {
      band: "6-8", topic: "history", area: "History · Causation",
      prompt: "Which signal words point directly to Causation in a history prompt or passage?",
      choices: ["Led to, resulted in, brought about, triggered", "Similarities, contrast, juxtapose, liken", "Persistence, consistent, two points in time", "Defend, choose a side, evidence"],
      answer: 0,
      explain: "Causation uses cause-and-effect verbs like led to, resulted in, brought about, and triggered."
    },
    {
      band: "6-8", topic: "history", area: "History · Prompt Stems",
      prompt: "A history prompt starts with 'Evaluate' or 'Assess'. What must your answer include?",
      choices: ["A clear value judgment (such as a little, moderately, or a lot)", "Only a timeline of dates", "A single quote with no comment", "Only a definition"],
      answer: 0,
      explain: "Evaluate and assess ask 'how much'—so your response needs a clear value judgment backed by evidence."
    },
    {
      band: "6-8", topic: "history", area: "History · CCOT",
      prompt: "Tracking what stayed consistent and what shifted between two points in time is which skill?",
      choices: ["Comparison", "CCOT (Continuity & Change Over Time)", "Claim Testing", "Geography"],
      answer: 1,
      explain: "CCOT examines both continuities (what persisted) and changes across two points in time."
    },
    {
      band: "9-12", topic: "history", area: "History · Causation",
      prompt: "How do historians distinguish a structural cause from a catalyst?",
      choices: ["Structural causes build pressure over decades; a catalyst triggers immediate crisis", "Catalysts always happen first chronologically", "Structural causes are always written laws", "There is no difference"],
      answer: 0,
      explain: "Structural roots (like debt or inequality) build long-term pressure, while a catalyst precipitates sudden change."
    },
    {
      band: "9-12", topic: "history", area: "History · Claim Testing",
      prompt: "When two eyewitness primary sources contradict each other, what is the strongest historical move?",
      choices: ["Pick whichever sounds more emotional", "Corroborate against independent records and check each author's origin and purpose", "Ignore both sources", "Assume the longer text is true"],
      answer: 1,
      explain: "Corroboration checks independent records alongside origin, purpose, and audience to weigh reliability."
    },
    {
      band: "9-12", topic: "history", area: "History · Prompt Stems",
      prompt: "What makes a strong thesis for 'Evaluate the extent to which...'?",
      choices: ["Listing three dates without a claim", "Stating a specific degree of extent, a line of reasoning, and clear boundaries/limits", "Saying 'there were good and bad effects'", "Summarizing the prompt word-for-word"],
      answer: 1,
      explain: "An extent thesis gives a calibrated value judgment, explains why, and acknowledges limits."
    },

    // ================= ENGLISH & ELA =================
    {
      band: "6-8", topic: "english", area: "English · Theme",
      prompt: "What is the difference between a story's topic and its theme?",
      choices: ["A topic is a single word (e.g. courage); a theme is a full statement about life or human nature", "Themes are always one word long", "Topics only appear in nonfiction", "They mean the exact same thing"],
      answer: 0,
      explain: "Turn a one-word topic into a complete sentence expressing what the text suggests about people or society."
    },
    {
      band: "6-8", topic: "english", area: "English · Text Evidence",
      prompt: "After dropping a short quote into a body paragraph, what should come next?",
      choices: ["Start the next paragraph immediately", "Explain in your own words how that specific quote proves your claim", "Paste a second longer quote right away", "Repeat the title of the book"],
      answer: 1,
      explain: "Quotes never speak for themselves—strong analytical writing explains how the wording proves your topic sentence."
    },
    {
      band: "6-8", topic: "english", area: "English · Revision",
      prompt: "What is the fastest way to catch run-on sentences and awkward phrasing during revision?",
      choices: ["Change the font size", "Read your draft aloud slowly and mark spots where you pause or stumble", "Delete all adjectives", "Count total words only"],
      answer: 1,
      explain: "Reading aloud reveals missing punctuation, run-ons, and repeated words your eyes skim past silently."
    },
    {
      band: "9-12", topic: "english", area: "English · Rhetoric",
      prompt: "When analyzing a speech's rhetorical choices, what should you map first?",
      choices: ["Speaker, audience, purpose, context, and exigence (the urgent issue prompting it)", "Only the number of metaphors", "Alphabetical vocabulary", "Only the final sentence"],
      answer: 0,
      explain: "Rhetorical choices only make sense once you understand who the speaker is addressing and why."
    },
    {
      band: "9-12", topic: "english", area: "English · Analysis",
      prompt: "How do you keep a literary essay focused on analysis instead of plot summary?",
      choices: ["Skip mentioning characters entirely", "Give brief context in one clause, then spend most of the paragraph unpacking author choices and meaning", "Retell each chapter in order", "Only quote dialogue"],
      answer: 1,
      explain: "Summary says what happened; analysis explains how language, structure, or contrast creates meaning."
    },
    {
      band: "9-12", topic: "english", area: "English · Revision",
      prompt: "How does a 'reverse outline' improve a long essay draft?",
      choices: ["You read the paper from the last word backward", "You write a 5-word summary next to each finished paragraph to spot drift, repetition, or weak transitions", "You erase your introduction", "You replace nouns with synonyms"],
      answer: 1,
      explain: "Reverse outlining exposes structural gaps and proves whether every paragraph advances your thesis."
    },

    // ================= MATHEMATICS =================
    {
      band: "6-8", topic: "math", area: "Math · Word Problems",
      prompt: "Before solving a multi-step word problem, what is the smartest first move?",
      choices: ["Multiply all the numbers in the problem", "Define what the unknown variable represents and note the units needed in the answer", "Guess a round number", "Skip to the last sentence only"],
      answer: 1,
      explain: "Naming the unknown and tracking units prevents setting up the wrong operation."
    },
    {
      band: "6-8", topic: "math", area: "Math · Checking Work",
      prompt: "You solved 3x + 5 = 20 and got x = 5. How do you verify your solution directly?",
      choices: ["Substitute 5 back in: 3(5) + 5 = 20, confirming both sides balance", "Divide 20 by 5", "Assume it is right because it's a whole number", "Add 3 + 5 + 20"],
      answer: 0,
      explain: "Substitution checks whether your value actually makes the original equation true."
    },
    {
      band: "6-8", topic: "math", area: "Math · Proportional Reasoning",
      prompt: "What does the unit rate tell you in a ratio problem (like miles per hour or cost per ounce)?",
      choices: ["The total sum of both numbers", "How much of the first quantity corresponds to exactly 1 unit of the second", "The largest number in a table", "Only the starting point at zero"],
      answer: 1,
      explain: "Unit rate scales a ratio to 'per 1', making comparisons across different sizes immediate."
    },
    {
      band: "9-12", topic: "math", area: "Math · Modeling",
      prompt: "In a linear model y = mx + b describing savings over months, what do m and b represent?",
      choices: ["m is the rate of change per month; b is the starting amount at month 0", "m is the final total; b is the number of months", "Both represent averages", "m is always negative"],
      answer: 0,
      explain: "Slope (m) captures constant rate of change; the y-intercept (b) captures the initial value."
    },
    {
      band: "9-12", topic: "math", area: "Math · Proofs & Logic",
      prompt: "What does it take to disprove a universal mathematical statement like 'All prime numbers are odd'?",
      choices: ["Testing 100 odd primes", "Finding a single counterexample (the number 2 is prime and even)", "Writing a long paragraph", "Graphing it"],
      answer: 1,
      explain: "One valid counterexample immediately disproves an 'all' or 'always' claim."
    },
    {
      band: "9-12", topic: "math", area: "Math · Growth Patterns",
      prompt: "How can you tell exponential growth apart from linear growth in a data table?",
      choices: ["Linear adds a constant amount each step; exponential multiplies by a constant factor each step", "Exponential always grows slower", "Linear only uses fractions", "Both have identical differences"],
      answer: 0,
      explain: "Check constant differences for linear patterns vs. constant ratios (multipliers) for exponential patterns."
    },

    // ================= SCIENCE =================
    {
      band: "6-8", topic: "science", area: "Science · Variables",
      prompt: "In an experiment testing how sunlight hours affect plant height, what is the independent variable?",
      choices: ["The final height of the plant", "The amount of sunlight hours you deliberately change", "The type of soil kept the same", "The ruler used to measure"],
      answer: 1,
      explain: "The independent variable is the one factor you intentionally change; the dependent variable is what you measure."
    },
    {
      band: "6-8", topic: "science", area: "Science · Fair Tests",
      prompt: "Why do scientists change only ONE variable at a time while keeping other conditions constant?",
      choices: ["To make the lab shorter", "So they know which specific factor actually caused the measured change", "Because thermometers break easily", "To avoid making graphs"],
      answer: 1,
      explain: "Controlling other variables isolates cause and effect so results are valid and repeatable."
    },
    {
      band: "6-8", topic: "science", area: "Science · CER",
      prompt: "In a Claim-Evidence-Reasoning (CER) science explanation, what does the Reasoning step do?",
      choices: ["Repeats the lab directions", "Connects the data (evidence) to a scientific principle explaining WHY it supports the claim", "Lists lab equipment", "States a personal opinion"],
      answer: 1,
      explain: "Reasoning bridges raw observations and your claim using established scientific concepts."
    },
    {
      band: "9-12", topic: "science", area: "Science · Data Analysis",
      prompt: "Ice cream sales and sunburn rates rise in the same months. Why does this NOT prove ice cream causes sunburns?",
      choices: ["Because graphs cannot show two variables", "Correlation does not prove causation—a third confounding variable (hot sunny weather) drives both", "Because sunburns happen only at night", "Because sample sizes don't matter"],
      answer: 1,
      explain: "Always check for confounding variables and mechanisms before turning correlation into causation."
    },
    {
      band: "9-12", topic: "science", area: "Science · Experimental Design",
      prompt: "Why does a larger sample size and repeated trials strengthen scientific conclusions?",
      choices: ["It reduces the impact of random outliers and measurement error", "It guarantees your original hypothesis is right", "It eliminates the need for a control group", "It makes data harder to graph"],
      answer: 0,
      explain: "Replication and larger samples distinguish real patterns from random noise."
    },
    {
      band: "9-12", topic: "science", area: "Science · Systems",
      prompt: "What happens in a positive feedback loop inside an ecological or climate system?",
      choices: ["The system immediately cancels out any change", "An output amplifies the original change, accelerating the shift further", "All variables stay frozen", "Energy disappears completely"],
      answer: 1,
      explain: "Positive feedback loops amplify change (e.g., melting bright ice exposes dark water, absorbing more heat and speeding melt)."
    },

    // ================= WORLD LANGUAGES & CULTURE =================
    {
      band: "6-8", topic: "languages", area: "Languages · Context Clues",
      prompt: "When reading a passage in another language with unfamiliar words, what is the best first strategy?",
      choices: ["Stop and look up every single word before reading", "Spot cognates, familiar roots, and surrounding sentence clues to grasp the gist first", "Skip the whole paragraph", "Translate only the punctuation"],
      answer: 1,
      explain: "Using cognates and context clues builds real reading fluency without losing the meaning of the sentence."
    },
    {
      band: "6-8", topic: "languages", area: "Languages · Register",
      prompt: "Why do many languages have both a formal and an informal word for 'you'?",
      choices: ["To make spelling harder", "To signal social relationship, respect, and audience context (e.g. teacher vs. close friend)", "Because one is only for past tense", "They are interchangeable everywhere"],
      answer: 1,
      explain: "Choosing the right register matches your language to your audience and cultural norms."
    },
    {
      band: "6-8", topic: "languages", area: "Languages · Speaking",
      prompt: "When you forget a specific noun while speaking in a new language, what is the strongest communication skill?",
      choices: ["Stop talking completely", "Circumlocution—describe the object using words you already know (e.g. 'the place where you buy bread')", "Switch immediately to English for the whole conversation", "Repeat the question louder"],
      answer: 1,
      explain: "Circumlocution keeps communication flowing and builds real-world fluency."
    },
    {
      band: "9-12", topic: "languages", area: "Languages · Idioms",
      prompt: "Why does word-for-word literal translation often fail on idioms and proverbs?",
      choices: ["Idioms carry figurative cultural meaning that differs from the sum of individual words", "Dictionaries omit verbs", "Grammar rules do not apply to idioms", "Idioms only exist in English"],
      answer: 0,
      explain: "Effective translation transfers the speaker's intended meaning and tone, not rigid word-for-word swaps."
    },
    {
      band: "9-12", topic: "languages", area: "Languages · Cultural Comparison",
      prompt: "When comparing a cultural practice in another country to your own community, what avoids stereotyping?",
      choices: ["Assuming everyone in a country shares one single tradition", "Examining regional diversity, historical context, and values behind the practice", "Labeling unfamiliar customs as strange", "Comparing only food"],
      answer: 1,
      explain: "Nuanced cultural comparison looks at underlying perspectives and diversity within each society."
    },
    {
      band: "9-12", topic: "languages", area: "Languages · Nuance",
      prompt: "Why do skilled readers pay attention to verb mood (like indicative vs. subjunctive) in advanced texts?",
      choices: ["It signals whether the speaker treats an idea as certain fact, doubt, wish, or recommendation", "It only changes punctuation", "It tells you the author's age", "It has no effect on meaning"],
      answer: 0,
      explain: "Grammatical mood encodes attitude, certainty, and perspective directly inside the verb."
    },

    // ================= ARTS, DESIGN & INQUIRY =================
    {
      band: "6-8", topic: "arts", area: "Arts & Design · Composition",
      prompt: "How does a strong focal point improve a poster, slide, or visual artwork?",
      choices: ["It fills every inch with text", "It guides the viewer's eye immediately to the most important idea using contrast or placement", "It uses ten clashing fonts", "It removes all whitespace"],
      answer: 1,
      explain: "Visual hierarchy and contrast direct attention clearly so your message lands at a glance."
    },
    {
      band: "6-8", topic: "arts", area: "Arts & Design · Critique",
      prompt: "What makes peer critique genuinely helpful during a creative or design project?",
      choices: ["Saying only 'looks cool'", "Giving specific observations (what works well + one concrete suggestion tied to the goal)", "Telling them to start over without explaining why", "Fixing their work for them silently"],
      answer: 1,
      explain: "Actionable, specific feedback helps creators improve their next draft while keeping creative ownership."
    },
    {
      band: "6-8", topic: "arts", area: "Arts & Design · Iteration",
      prompt: "Why do designers build quick low-stakes sketches or prototypes before making a final product?",
      choices: ["To waste paper", "To test ideas fast, spot flaws early, and improve cheaply before investing full effort", "Because first drafts are always perfect", "To avoid getting feedback"],
      answer: 1,
      explain: "Rapid prototyping turns mistakes into cheap, fast learning."
    },
    {
      band: "9-12", topic: "arts", area: "Arts & Design · User Focus",
      prompt: "In human-centered design, what should come BEFORE brainstorming solutions?",
      choices: ["Picking your favorite color scheme", "Observing and defining the real problem and constraints from the user's perspective", "Building the final version immediately", "Writing a marketing slogan"],
      answer: 1,
      explain: "Solving the wrong problem beautifully is still a failure—clear problem framing guides every design choice."
    },
    {
      band: "9-12", topic: "arts", area: "Arts & Design · Synthesis",
      prompt: "How do you turn research from multiple classes into an original capstone project?",
      choices: ["Copy-paste paragraphs from different websites", "Combine evidence, methods, and perspective from multiple disciplines to answer one original question", "Pick a topic with no evidence", "Use only one source"],
      answer: 1,
      explain: "Original synthesis creates new connections across evidence and disciplines rather than stitching summaries together."
    },
    {
      band: "9-12", topic: "arts", area: "Arts & Design · Craft",
      prompt: "Why do experienced creators separate 'divergent drafting' from 'convergent editing'?",
      choices: ["Editing too early censors original ideas, while drafting without editing leaves work unfocused", "They never edit their work", "Divergent thinking means copying existing art", "Convergent editing adds random clutter"],
      answer: 0,
      explain: "Generating freely first and refining ruthlessly second produces both stronger originality and cleaner execution."
    }
  ];

  return {
    config: GAME_CONFIG,
    topics: SCHOOL_TOPICS,
    stages: EVOLUTION_STAGES,
    species: PET_SPECIES,
    skills: PET_SKILLS,
    cosmetics: COSMETICS,
    bosses: BOSSES,
    practiceRivals: PRACTICE_RIVALS,
    questions: TRIAL_QUESTIONS
  };
})();
