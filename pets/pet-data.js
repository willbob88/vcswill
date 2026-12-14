/* ==========================================================================
   MYTHIC PET ARENA — GAME DATA & EASY TEACHER TUNING
   You can adjust XP rewards, add new Skill Trial questions, or tweak bosses
   here without touching the game engine.
   ========================================================================== */
window.PET_DATA = (function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. EASY PACING & GRADE REWARDS CONFIG
     Tuned for a ~36-week school year (Levels 1 to 20).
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
     2. FOUR YEAR-LONG EVOLUTION STAGES
     ------------------------------------------------------------------------ */
  var EVOLUTION_STAGES = [
    { stage: 1, minLevel: 1,  name: "Hatchling",     statMult: 1.0,  maxSkills: 2, summary: "Fresh companion starting the school year." },
    { stage: 2, minLevel: 5,  name: "Initiate",      statMult: 1.18, maxSkills: 3, summary: "Grows crests, wings, or spirit tails and unlocks a 3rd skill slot." },
    { stage: 3, minLevel: 10, name: "Awakened",      statMult: 1.38, maxSkills: 4, summary: "Radiates a mystical aura and unlocks all 4 battle skill slots." },
    { stage: 4, minLevel: 16, name: "Mythic Legend", statMult: 1.62, maxSkills: 4, summary: "Full legendary form with golden halo and ultimate mastery." }
  ];

  /* ------------------------------------------------------------------------
     3. SIX MYTHICAL / CULTURAL COMPANION SPECIES
     ------------------------------------------------------------------------ */
  var PET_SPECIES = [
    {
      id: "kitsune",
      name: "Kitsune",
      tradition: "East Asian Folklore",
      specialty: "High Speed & Claim Testing",
      blurb: "A quick-witted spirit fox that grows new tails as it masters evidence.",
      defaultPalette: "amber-fox",
      baseStats: { hp: 82, power: 16, speed: 22, focus: 19 },
      growthPerLevel: { hp: 8, power: 2.2, speed: 3.1, focus: 2.6 },
      starterSkill: "trigger-spark",
      ultimateSkill: "nine-tail-verdict"
    },
    {
      id: "quetzal",
      name: "Quetzal",
      tradition: "Mesoamerican Myth",
      specialty: "High Focus & CCOT",
      blurb: "A plumed sky serpent tuned to patterns across time and change.",
      defaultPalette: "jade-spirit",
      baseStats: { hp: 86, power: 15, speed: 19, focus: 23 },
      growthPerLevel: { hp: 8.5, power: 2.0, speed: 2.6, focus: 3.2 },
      starterSkill: "time-shift-dash",
      ultimateSkill: "epoch-tempest"
    },
    {
      id: "sphinx",
      name: "Sphinx",
      tradition: "Ancient Egyptian Myth",
      specialty: "High HP & Comparison",
      blurb: "A gilded riddle-keeper built for steady defense and sharp contrasts.",
      defaultPalette: "sunlit-gold",
      baseStats: { hp: 98, power: 17, speed: 14, focus: 20 },
      growthPerLevel: { hp: 10.2, power: 2.4, speed: 1.9, focus: 2.7 },
      starterSkill: "counterclaim-guard",
      ultimateSkill: "solar-judgment"
    },
    {
      id: "griffin",
      name: "Griffin",
      tradition: "Mediterranean & Persian Myth",
      specialty: "Balanced Power & Causation",
      blurb: "An eagle-lion guardian that tracks cause and effect from high above.",
      defaultPalette: "royal-ochre",
      baseStats: { hp: 90, power: 20, speed: 18, focus: 17 },
      growthPerLevel: { hp: 9.0, power: 2.8, speed: 2.5, focus: 2.3 },
      starterSkill: "causal-strike",
      ultimateSkill: "skyward-thesis"
    },
    {
      id: "thunderbird",
      name: "Thunderbird",
      tradition: "Indigenous North American Legend",
      specialty: "High Speed & Inquiry",
      blurb: "A storm-winged sky spirit whose lightning strikes fast on sharp questions.",
      defaultPalette: "cobalt-storm",
      baseStats: { hp: 84, power: 18, speed: 23, focus: 18 },
      growthPerLevel: { hp: 8.2, power: 2.5, speed: 3.2, focus: 2.4 },
      starterSkill: "trigger-spark",
      ultimateSkill: "storm-corroboration"
    },
    {
      id: "wyrm",
      name: "Ember Wyrm",
      tradition: "Global Arcane Fantasy",
      specialty: "High Power & Argument",
      blurb: "An ink-and-ember dragon whose fiery arguments hit with heavy force.",
      defaultPalette: "crimson-ember",
      baseStats: { hp: 92, power: 23, speed: 15, focus: 16 },
      growthPerLevel: { hp: 9.2, power: 3.2, speed: 2.1, focus: 2.2 },
      starterSkill: "causal-strike",
      ultimateSkill: "forge-of-claims"
    }
  ];

  /* ------------------------------------------------------------------------
     4. UNLOCKABLE BATTLE SKILLS (12 total — mapped to curriculum skills)
     ------------------------------------------------------------------------ */
  var PET_SKILLS = [
    {
      id: "causal-strike",
      name: "Causal Strike",
      area: "Causation",
      unlockLevel: 1,
      cooldown: 2,
      type: "attack",
      powerMult: 1.35,
      stat: "power",
      effect: "weaken",
      desc: "Heavy strike (1.35x Power) that cracks enemy defense for 2 turns."
    },
    {
      id: "trigger-spark",
      name: "Trigger Spark",
      area: "Causation",
      unlockLevel: 1,
      cooldown: 2,
      type: "attack",
      powerMult: 1.15,
      stat: "speed",
      priority: true,
      desc: "Always strikes first using Speed (1.15x Speed) with high crit chance."
    },
    {
      id: "counterclaim-guard",
      name: "Counterclaim Guard",
      area: "Claim Testing",
      unlockLevel: 1,
      cooldown: 2,
      type: "shield",
      shieldPct: 0.45,
      counterMult: 0.7,
      desc: "Blocks 45% of incoming damage and reflects a sharp counter-strike."
    },
    {
      id: "time-shift-dash",
      name: "Time-Shift Dash",
      area: "CCOT",
      unlockLevel: 1,
      cooldown: 3,
      type: "buff-attack",
      powerMult: 1.05,
      stat: "focus",
      buff: "speed",
      desc: "Strikes with Focus (1.05x) and boosts your Speed by 25% for 2 turns."
    },
    {
      id: "side-by-side-feint",
      name: "Side-by-Side Feint",
      area: "Comparison",
      unlockLevel: 3,
      cooldown: 2,
      type: "attack",
      powerMult: 1.25,
      stat: "focus",
      pierce: true,
      desc: "Contrasts enemy stance to bypass shields (1.25x Focus)."
    },
    {
      id: "persistence-ward",
      name: "Persistence Ward",
      area: "CCOT",
      unlockLevel: 5,
      cooldown: 3,
      type: "heal",
      healPct: 0.28,
      desc: "Restores 28% Max HP and clears enemy debuffs."
    },
    {
      id: "evidence-barrage",
      name: "Evidence Barrage",
      area: "Claim Testing",
      unlockLevel: 7,
      cooldown: 3,
      type: "multi",
      hits: 3,
      powerMult: 0.52,
      stat: "focus",
      desc: "Fires 3 corroborated evidence bolts scaled by Focus."
    },
    {
      id: "extent-judgment",
      name: "Extent Judgment",
      area: "Prompt Stems",
      unlockLevel: 9,
      cooldown: 3,
      type: "attack",
      powerMult: 1.65,
      stat: "hybrid",
      desc: "Weighs Power + Focus for a massive 1.65x evaluative finisher."
    },
    {
      id: "nine-tail-verdict",
      name: "Nine-Tail Verdict",
      area: "Mythic Ultimate",
      unlockLevel: 12,
      cooldown: 4,
      type: "attack",
      powerMult: 1.85,
      stat: "speed",
      effect: "weaken",
      desc: "Blinding mystical strike scaled by Speed (1.85x) that lowers defense."
    },
    {
      id: "epoch-tempest",
      name: "Epoch Tempest",
      area: "Mythic Ultimate",
      unlockLevel: 12,
      cooldown: 4,
      type: "attack",
      powerMult: 1.85,
      stat: "focus",
      pierce: true,
      desc: "Shield-breaking gale of history scaled by Focus (1.85x)."
    },
    {
      id: "solar-judgment",
      name: "Solar Judgment",
      area: "Mythic Ultimate",
      unlockLevel: 14,
      cooldown: 4,
      type: "drain",
      powerMult: 1.55,
      stat: "focus",
      drainPct: 0.4,
      desc: "Radiant beam (1.55x Focus) that heals you for 40% of damage dealt."
    },
    {
      id: "forge-of-claims",
      name: "Forge of Claims",
      area: "Mythic Ultimate",
      unlockLevel: 16,
      cooldown: 4,
      type: "attack",
      powerMult: 2.0,
      stat: "power",
      desc: "Legendary 2.0x Power attack forged from corroborated evidence."
    }
  ];

  /* ------------------------------------------------------------------------
     5. COSMETIC LOOKS SHOP (Palettes, Headgear, Relics, Backdrops)
     ------------------------------------------------------------------------ */
  var COSMETICS = {
    palettes: [
      { id: "amber-fox",     name: "Amber Spirit",  cost: 0,   primary: "#D97236", secondary: "#FCE9CE", accent: "#2F6F5E" },
      { id: "jade-spirit",   name: "Jade Plume",    cost: 0,   primary: "#1E8264", secondary: "#E2F4EC", accent: "#E0A42B" },
      { id: "sunlit-gold",   name: "Sunlit Gold",   cost: 0,   primary: "#C9932E", secondary: "#FDF1D2", accent: "#225D7A" },
      { id: "royal-ochre",   name: "Bronze & Sky",  cost: 0,   primary: "#B26A32", secondary: "#F6E8D5", accent: "#2B6488" },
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
     6. SIX SOLO MYTHIC / HISTORICAL BOSSES
     ------------------------------------------------------------------------ */
  var BOSSES = [
    {
      id: "rumor-imp",
      name: "The Rumor Gremlin",
      title: "Stage 1 Boss · Unverified Claims",
      level: 2,
      species: "kitsune",
      palette: "crimson-ember",
      headgear: "none",
      relic: "none",
      backdrop: "courtyard",
      stage: 1,
      stats: { hp: 90, power: 14, speed: 14, focus: 12 },
      skills: ["trigger-spark", "causal-strike"],
      rewardXp: 55,
      rewardCoins: 30,
      badge: "Fact-Checker"
    },
    {
      id: "surface-sphinx",
      name: "The Surface Sphinx",
      title: "Stage 2 Boss · Shallow Comparisons",
      level: 5,
      species: "sphinx",
      palette: "midnight-ink",
      headgear: "spectacles",
      relic: "scroll",
      backdrop: "oasis",
      stage: 2,
      stats: { hp: 145, power: 21, speed: 18, focus: 20 },
      skills: ["counterclaim-guard", "side-by-side-feint"],
      rewardXp: 85,
      rewardCoins: 45,
      badge: "Contrast Keeper"
    },
    {
      id: "fallacy-hydra",
      name: "The Fallacy Hydra",
      title: "Stage 2 Boss · Tangled Causation",
      level: 8,
      species: "quetzal",
      palette: "lotus-rose",
      headgear: "crest",
      relic: "none",
      backdrop: "shrine",
      stage: 2,
      stats: { hp: 205, power: 28, speed: 25, focus: 26 },
      skills: ["causal-strike", "time-shift-dash", "persistence-ward"],
      rewardXp: 120,
      rewardCoins: 65,
      badge: "Cause Breaker"
    },
    {
      id: "bias-chimera",
      name: "The Bias Chimera",
      title: "Stage 3 Boss · One-Sided Evidence",
      level: 11,
      species: "griffin",
      palette: "crimson-ember",
      headgear: "crown",
      relic: "shield",
      backdrop: "library",
      stage: 3,
      stats: { hp: 275, power: 36, speed: 32, focus: 33 },
      skills: ["evidence-barrage", "counterclaim-guard", "extent-judgment"],
      rewardXp: 160,
      rewardCoins: 85,
      badge: "Source Auditor"
    },
    {
      id: "time-leviathan",
      name: "Time-Rift Leviathan",
      title: "Stage 3 Boss · Fractured CCOT",
      level: 14,
      species: "thunderbird",
      palette: "glacier-frost",
      headgear: "halo",
      relic: "astrolabe",
      backdrop: "observatory",
      stage: 3,
      stats: { hp: 350, power: 44, speed: 42, focus: 42 },
      skills: ["time-shift-dash", "epoch-tempest", "persistence-ward"],
      rewardXp: 210,
      rewardCoins: 115,
      badge: "Chronicle Master"
    },
    {
      id: "archive-titan",
      name: "The Archive Titan",
      title: "Stage 4 Boss · Final Capstone Trial",
      level: 18,
      species: "wyrm",
      palette: "celestial-jade",
      headgear: "crown",
      relic: "astrolabe",
      backdrop: "observatory",
      stage: 4,
      stats: { hp: 460, power: 55, speed: 48, focus: 52 },
      skills: ["forge-of-claims", "solar-judgment", "extent-judgment", "counterclaim-guard"],
      rewardXp: 300,
      rewardCoins: 160,
      badge: "Mythic Historian"
    }
  ];

  /* ------------------------------------------------------------------------
     7. BUILT-IN PRACTICE RIVAL PRESETS FOR CLASSMATE SPARRING
     ------------------------------------------------------------------------ */
  var PRACTICE_RIVALS = [
    {
      label: "Novice Rival · Sage the Quetzal (Lv. 3)",
      pet: {
        name: "Sage",
        species: "quetzal",
        level: 3,
        stage: 1,
        stats: { hp: 105, power: 19, speed: 24, focus: 28 },
        skills: ["time-shift-dash", "side-by-side-feint"],
        cosmetics: { palette: "jade-spirit", headgear: "laurel", relic: "quill", backdrop: "shrine" }
      }
    },
    {
      label: "Mid-Year Rival · Atlas the Griffin (Lv. 9)",
      pet: {
        name: "Atlas",
        species: "griffin",
        level: 9,
        stage: 2,
        stats: { hp: 198, power: 40, speed: 36, focus: 35 },
        skills: ["causal-strike", "persistence-ward", "evidence-barrage"],
        cosmetics: { palette: "royal-ochre", headgear: "compass", relic: "shield", backdrop: "library" }
      }
    },
    {
      label: "Capstone Rival · Sol the Sphinx (Lv. 16)",
      pet: {
        name: "Sol",
        species: "sphinx",
        level: 16,
        stage: 4,
        stats: { hp: 385, power: 68, speed: 52, focus: 74 },
        skills: ["counterclaim-guard", "solar-judgment", "extent-judgment", "persistence-ward"],
        cosmetics: { palette: "sunlit-gold", headgear: "halo", relic: "astrolabe", backdrop: "observatory" }
      }
    }
  ];

  /* ------------------------------------------------------------------------
     8. SKILL TRIAL & SCHOLAR CRIT QUESTION BANK (Grades 6–8 and 9–12)
     ------------------------------------------------------------------------ */
  var TRIAL_QUESTIONS = [
    // --- GRADES 6-8 ---
    {
      band: "6-8",
      domain: "reading",
      area: "Causation",
      prompt: "Which set of signal words points to Causation in a reading or prompt?",
      choices: [
        "Led to, resulted in, brought about, triggered",
        "Similarities, juxtapose, differentiate, liken",
        "Persistence, consistent, two points in time",
        "Defend, choose a side, using evidence"
      ],
      answer: 0,
      explain: "Causation uses cause-and-effect verbs like led to, resulted in, brought about, and triggered."
    },
    {
      band: "6-8",
      domain: "reading",
      area: "CCOT",
      prompt: "A prompt asks what stayed 'consistent' and what shifted between 1450 and 1650. Which skill is it testing?",
      choices: ["Comparison", "CCOT (Continuity & Change Over Time)", "Claim Testing", "Causation"],
      answer: 1,
      explain: "Key words like consistent, persistence, over time, and two points in time signal CCOT."
    },
    {
      band: "6-8",
      domain: "reading",
      area: "Comparison",
      prompt: "What does it mean when a prompt asks you to 'juxtapose' two historical sources?",
      choices: [
        "Put them in chronological order",
        "Set them side-by-side to compare and contrast",
        "Pick which author is older",
        "Count how many facts each source lists"
      ],
      answer: 1,
      explain: "Juxtapose is a Comparison key word meaning to set two items side-by-side to spot similarities and differences."
    },
    {
      band: "6-8",
      domain: "reading",
      area: "Claim Testing",
      prompt: "Before reading the body of a primary source, what should you check first in the citation line?",
      choices: [
        "How long the text is",
        "Author, date, document type, and intended audience",
        "Only the first vocabulary word",
        "Whether it has pictures"
      ],
      answer: 1,
      explain: "Recording source metadata first (origin, date, type, audience) helps you judge perspective and reliability."
    },
    {
      band: "6-8",
      domain: "writing",
      area: "Prompt Stems",
      prompt: "When a writing prompt starts with 'Analyze' or 'Develop', what is it asking you to do?",
      choices: [
        "Describe and explain",
        "Give a yes or no answer only",
        "List dates without explanation",
        "Copy a quote without comment"
      ],
      answer: 0,
      explain: "Analyze and develop ask you to describe and explain clearly."
    },
    {
      band: "6-8",
      domain: "writing",
      area: "Prompt Stems",
      prompt: "A prompt says: 'Evaluate the impact of the printing press.' What MUST your response include?",
      choices: [
        "Only a timeline of books",
        "A clear value judgment (such as a little, moderately, or a lot)",
        "A biography of Gutenberg only",
        "Three unrelated quotes"
      ],
      answer: 1,
      explain: "Evaluate and assess ask 'how much'—so your answer needs an explicit value like a little or a lot."
    },
    {
      band: "6-8",
      domain: "writing",
      area: "Prompt Stems",
      prompt: "What is the main task when a prompt asks you to 'Argue'?",
      choices: [
        "Summarize both sides without deciding",
        "Make a claim and defend it with evidence",
        "List vocabulary definitions",
        "Write only supporting questions"
      ],
      answer: 1,
      explain: "Argue / argument means make a clear claim and support it using evidence."
    },
    {
      band: "6-8",
      domain: "writing",
      area: "Comparison",
      prompt: "What is the strongest way to write a side-by-side comparison paragraph?",
      choices: [
        "Write one full page on Topic A and never mention Topic B until the end",
        "Pair Topic A and Topic B on the same category inside the same paragraph",
        "Only list similarities and skip differences",
        "Avoid transition words like whereas or in contrast"
      ],
      answer: 1,
      explain: "Direct side-by-side comparison pairs both subjects under one shared category (e.g., government or geography)."
    },
    {
      band: "6-8",
      domain: "thinking",
      area: "Inquiry",
      prompt: "Which question is a strong Compelling Inquiry Question (NCSS D1.1)?",
      choices: [
        "What year did the Erie Canal open?",
        "How many miles long was the Erie Canal?",
        "To what extent did the Erie Canal reshape the U.S. economy?",
        "Who was governor of New York in 1825?"
      ],
      answer: 2,
      explain: "Compelling questions are open and debatable, requiring multiple sources and reasoning rather than a single lookup fact."
    },
    {
      band: "6-8",
      domain: "thinking",
      area: "Claim Testing",
      prompt: "Claim: 'Roman roads strengthened imperial control.' Which piece of evidence fits this claim best?",
      choices: [
        "Rome was built in Italy.",
        "Stone highways allowed armies and tax collectors to reach distant provinces quickly.",
        "Romans spoke Latin.",
        "The Colosseum hosted public games."
      ],
      answer: 1,
      explain: "Strong evidence directly proves the claim—fast troop and tax movement proves stronger imperial control."
    },
    {
      band: "6-8",
      domain: "thinking",
      area: "Causation",
      prompt: "Which statement best shows the difference between a background cause and an immediate trigger?",
      choices: [
        "They always happen on the exact same day.",
        "Background causes build up over years; a trigger is the specific spark that starts immediate action.",
        "Triggers are always economic and background causes are always military.",
        "Background causes do not matter once a trigger occurs."
      ],
      answer: 1,
      explain: "Long-term pressures build tension over time, while a trigger sparks immediate action."
    },
    {
      band: "6-8",
      domain: "thinking",
      area: "Claim Testing",
      prompt: "Which statement is a verifiable historical fact rather than an unsupported opinion?",
      choices: [
        "Hammurabi was the best ruler in history.",
        "Hammurabi's Code contained 282 written laws.",
        "Ancient Mesopotamia was more interesting than Egypt.",
        "Everyone in Babylon loved the legal code."
      ],
      answer: 1,
      explain: "Facts can be checked directly against historical records; value claims without proof are opinions."
    },

    // --- GRADES 9-12 ---
    {
      band: "9-12",
      domain: "reading",
      area: "Causation",
      prompt: "In an article, 'fiscal crisis precipitated the collapse while tax inequality fostered resentment.' Which is the catalyst?",
      choices: [
        "Long-term tax inequality",
        "The fiscal crisis that precipitated immediate collapse",
        "Neither phrase shows causation",
        "Both are continuities"
      ],
      answer: 1,
      explain: "'Precipitate' signals an immediate catalyst triggering sudden collapse, while 'foster' signals a slower structural root."
    },
    {
      band: "9-12",
      domain: "reading",
      area: "Claim Testing",
      prompt: "When corroborating two conflicting eyewitness accounts of a strike, what is the strongest next step?",
      choices: [
        "Pick whichever account uses stronger emotional language",
        "Check independent records (logs, laws, commissions) and compare each author's origin and purpose",
        "Ignore both documents completely",
        "Assume the longer document is always more accurate"
      ],
      answer: 1,
      explain: "Corroboration checks independent records alongside each source's origin, purpose, and audience."
    },
    {
      band: "9-12",
      domain: "reading",
      area: "Comparison",
      prompt: "Why do two historians writing 60 years apart often reach different interpretations of the same era?",
      choices: [
        "History facts change randomly every decade",
        "They may rely on different archives, ask different questions, and bring new historical lenses",
        "Older historians never used primary sources",
        "Historiography ignores evidence"
      ],
      answer: 1,
      explain: "Historiographical differences stem from new archival sources, shifting questions, and differing analytical frameworks."
    },
    {
      band: "9-12",
      domain: "reading",
      area: "CCOT",
      prompt: "Which evidence best demonstrates 'structural persistence beneath formal reform'?",
      choices: [
        "A new law is passed and immediately changes every outcome overnight",
        "Written law changes, yet local lending and zoning practices preserve earlier inequality for decades",
        "Two kings share the same first name",
        "A newspaper prints a celebration headline"
      ],
      answer: 1,
      explain: "Comparing legal reform against measurable outcomes 10–20 years later reveals where underlying structures persisted."
    },
    {
      band: "9-12",
      domain: "writing",
      area: "Prompt Stems",
      prompt: "Which thesis best answers: 'Evaluate the extent to which the New Deal transformed federal economic responsibility'?",
      choices: [
        "The New Deal had many programs in the 1930s.",
        "The New Deal transformed federal responsibility to a large extent via Social Security and banking regulation, though racial exclusions limited early reach.",
        "President Roosevelt created the New Deal during the Great Depression.",
        "Some people liked the New Deal and some people did not."
      ],
      answer: 1,
      explain: "An extent thesis states a clear degree ('to a large extent'), previews a line of reasoning, and sets precise boundaries."
    },
    {
      band: "9-12",
      domain: "writing",
      area: "Claim Testing",
      prompt: "How does a strong writer qualify an argument using counter-evidence?",
      choices: [
        "Hide any document that disagrees with the thesis",
        "Acknowledge a credible complicating fact and refine the claim's boundaries without abandoning the core judgment",
        "Switch sides in the final paragraph",
        "List every document in numerical order"
      ],
      answer: 1,
      explain: "Qualifying an argument addresses nuance and counter-evidence directly while keeping a clear, defensible claim."
    },
    {
      band: "9-12",
      domain: "writing",
      area: "Comparison",
      prompt: "In a point-by-point comparative essay, how should body paragraphs be organized?",
      choices: [
        "Half the essay on Region A, half on Region B",
        "One paragraph per analytical theme (e.g., labor, governance), juxtaposing both cases inside each paragraph",
        "Randomly by quote length",
        "Only around similarities"
      ],
      answer: 1,
      explain: "Point-by-point structure compares both cases directly within shared themes and explains why they aligned or diverged."
    },
    {
      band: "9-12",
      domain: "writing",
      area: "Prompt Stems",
      prompt: "A seminar prompt asks you to 'Analyze policy shifts since 1980 and evaluate their impact on inequality.' What must your essay do?",
      choices: [
        "Only define the word inequality",
        "Both describe/explain the policy shifts (Analyze) AND weigh how much impact they had with a clear value judgment (Evaluate)",
        "Choose only one of the two verbs",
        "Summarize one textbook chapter"
      ],
      answer: 1,
      explain: "Compound prompts require answering every stem: Analyze = describe and explain; Evaluate = weigh how much."
    },
    {
      band: "9-12",
      domain: "thinking",
      area: "Causation",
      prompt: "How do you test whether Factor X was a 'necessary cause' rather than just a contributing factor?",
      choices: [
        "Check if Factor X appears first alphabetically",
        "Ask a counterfactual: if Factor X were removed, would the event still have happened in the same way?",
        "See if Factor X happened within 24 hours",
        "Count how many times it appears in the index"
      ],
      answer: 1,
      explain: "Counterfactual testing separates indispensable conditions (necessary causes) from accelerators (contributing causes)."
    },
    {
      band: "9-12",
      domain: "thinking",
      area: "Inquiry",
      prompt: "When mapping expert agreement and disagreement (NCSS D1.2), what is an important caution?",
      choices: [
        "If one expert doesn't mention a topic, assume they disagree",
        "Silence is not disagreement—and agreeing on a fact can still hide disagreement on what that fact means",
        "Experts never agree on basic dates",
        "Only quote the expert you personally like"
      ],
      answer: 1,
      explain: "Accurate mapping distinguishes shared facts from competing interpretations and never treats omission as disagreement."
    },
    {
      band: "9-12",
      domain: "thinking",
      area: "CCOT",
      prompt: "Why do historians sometimes critique standard periodization boundaries (e.g., starting an era in 1941 instead of 1954)?",
      choices: [
        "Because dates do not matter in history",
        "Because different start/end dates highlight different turning points and continuities depending on the evidence",
        "To make timelines harder to memorize",
        "Because primary sources never include years"
      ],
      answer: 1,
      explain: "Periodization is itself an argument about which turning point most shaped change over time."
    },
    {
      band: "9-12",
      domain: "thinking",
      area: "Comparison",
      prompt: "What is the best way to test a historical analogy applied to a modern issue?",
      choices: [
        "Accept it if the headline sounds persuasive",
        "Identify both genuine structural parallels AND major differences in context, institutions, or technology",
        "Reject all historical comparisons automatically",
        "Check only whether both events happened in the same century"
      ],
      answer: 1,
      explain: "Testing analogies requires weighing structural parallels alongside crucial contextual differences."
    }
  ];

  return {
    config: GAME_CONFIG,
    stages: EVOLUTION_STAGES,
    species: PET_SPECIES,
    skills: PET_SKILLS,
    cosmetics: COSMETICS,
    bosses: BOSSES,
    practiceRivals: PRACTICE_RIVALS,
    questions: TRIAL_QUESTIONS
  };
})();
