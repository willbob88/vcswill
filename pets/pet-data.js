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
     2. SCHOOL TOPICS & ELEMENTAL TYPE WHEEL (Pokémon-Style Matchups)
     ------------------------------------------------------------------------ */
  var SCHOOL_TOPICS = [
    { id: "history",   name: "History & Social Studies", short: "History",         stat: "focus", element: "chrono" },
    { id: "english",   name: "English & ELA",            short: "English",         stat: "power", element: "spirit" },
    { id: "math",      name: "Mathematics",              short: "Math",            stat: "speed", element: "prism"  },
    { id: "science",   name: "Science",                  short: "Science",         stat: "focus", element: "bio"    },
    { id: "languages", name: "World Languages & Culture",short: "World Languages", stat: "speed", element: "storm"  },
    { id: "arts",      name: "Arts, Design & Inquiry",   short: "Arts & Design",   stat: "power", element: "arcane" }
  ];

  /* Balanced 6-type wheel: every element is Super Effective (1.25x) vs 2 types
     and gently resisted (0.88x) vs 2 types. Same-Type Move Bonus (STAB) = 1.15x. */
  var ELEMENT_TYPES = {
    chrono: {
      id: "chrono",
      label: "Chrono",
      badge: "⏳ CHRONO",
      color: "#D48A1E",
      ink: "#1A140A",
      glow: "#FFE08A",
      topicId: "history",
      strongAgainst: ["storm", "arcane"],
      weakAgainst: ["spirit", "bio"]
    },
    spirit: {
      id: "spirit",
      label: "Spirit",
      badge: "🔥 SPIRIT",
      color: "#D94B38",
      ink: "#FFFFFF",
      glow: "#FFB094",
      topicId: "english",
      strongAgainst: ["chrono", "bio"],
      weakAgainst: ["prism", "arcane"]
    },
    prism: {
      id: "prism",
      label: "Prism",
      badge: "💎 PRISM",
      color: "#2D77B8",
      ink: "#FFFFFF",
      glow: "#9ED8FF",
      topicId: "math",
      strongAgainst: ["spirit", "arcane"],
      weakAgainst: ["bio", "storm"]
    },
    bio: {
      id: "bio",
      label: "Bio",
      badge: "🌿 BIO",
      color: "#1B9468",
      ink: "#FFFFFF",
      glow: "#8AF2C8",
      topicId: "science",
      strongAgainst: ["prism", "chrono"],
      weakAgainst: ["spirit", "storm"]
    },
    storm: {
      id: "storm",
      label: "Storm",
      badge: "⚡ STORM",
      color: "#4B56C6",
      ink: "#FFFFFF",
      glow: "#C4CCFF",
      topicId: "languages",
      strongAgainst: ["bio", "prism"],
      weakAgainst: ["chrono", "arcane"]
    },
    arcane: {
      id: "arcane",
      label: "Arcane",
      badge: "✦ ARCANE",
      color: "#A9387E",
      ink: "#FFFFFF",
      glow: "#FFB3E6",
      topicId: "arts",
      strongAgainst: ["spirit", "storm"],
      weakAgainst: ["chrono", "prism"]
    }
  };

  /* ------------------------------------------------------------------------
     3. FOUR YEAR-LONG EVOLUTION STAGES
     ------------------------------------------------------------------------ */
  var EVOLUTION_STAGES = [
    { stage: 1, minLevel: 1,  name: "Stage 1 · Starter",   statMult: 1.0,  maxSkills: 2, summary: "Freshly hatched partner with budding elemental energy." },
    { stage: 2, minLevel: 5,  name: "Stage 2 · Evolved",   statMult: 1.18, maxSkills: 3, summary: "Transforms into a sleeker form and unlocks a 3rd battle move." },
    { stage: 3, minLevel: 10, name: "Stage 3 · Awakened",  statMult: 1.38, maxSkills: 4, summary: "Unleashes radiant wings, spirit flames, and all 4 move slots." },
    { stage: 4, minLevel: 16, name: "Stage 4 · Legendary", statMult: 1.62, maxSkills: 4, summary: "Ascends into a celestial final evolution with mythic aura." }
  ];

  /* ------------------------------------------------------------------------
     4. SIX FANTASTICAL POKÉMON-STYLE CREATURES — ONE PER SCHOOL TOPIC
     ------------------------------------------------------------------------ */
  var PET_SPECIES = [
    {
      id: "sphinx",
      dexNo: "#001",
      name: "Chronokit",
      evolutions: ["Chronokit", "Sandsphinx", "Aeonphinx", "Solarchon"],
      element: "chrono",
      topicId: "history",
      topicName: "History & Social Studies",
      tradition: "Chrono-Sand Guardian",
      ability: { name: "Archive Shield", desc: "Stores echoes of past eras in golden hourglass runes." },
      specialty: "Causation · Comparison · CCOT · Claim Testing",
      blurb: "A sunlit desert cub whose floating hourglass crystal reveals cause, effect, and hidden historical truth.",
      defaultPalette: "sunlit-gold",
      defaultBackdrop: "oasis",
      baseStats: { hp: 96, power: 17, speed: 15, focus: 21 },
      growthPerLevel: { hp: 10.0, power: 2.4, speed: 2.0, focus: 2.9 },
      starterSkill: "counterclaim-guard",
      ultimateSkill: "causal-chain"
    },
    {
      id: "kitsune",
      dexNo: "#002",
      name: "Fablet",
      evolutions: ["Fablet", "Quillfox", "Lorekitsu", "Mythotail"],
      element: "spirit",
      topicId: "english",
      topicName: "English & ELA",
      tradition: "Spirit-Flame Fox",
      ability: { name: "Inkfire Wisps", desc: "Ignites orbiting spirit embers as its reading and rhetoric sharpen." },
      specialty: "Close Reading · Rhetoric · Thesis · Revision",
      blurb: "A quick-witted spirit fox that sprouts blazing twin and mythic tails with every strong argument it crafts.",
      defaultPalette: "amber-fox",
      defaultBackdrop: "shrine",
      baseStats: { hp: 84, power: 19, speed: 22, focus: 20 },
      growthPerLevel: { hp: 8.4, power: 2.7, speed: 3.0, focus: 2.7 },
      starterSkill: "rhetorical-feint",
      ultimateSkill: "nine-tail-thesis"
    },
    {
      id: "griffin",
      dexNo: "#003",
      name: "Numblet",
      evolutions: ["Numblet", "Geogryph", "Axigriff", "Aureogryph"],
      element: "prism",
      topicId: "math",
      topicName: "Mathematics",
      tradition: "Prism-Steel Griffin",
      ability: { name: "Golden Ratio", desc: "Refracts crystalline wing prisms to strike with exact geometric precision." },
      specialty: "Equations · Patterns · Proofs · Modeling",
      blurb: "A crystal-feathered sky griffin whose orbiting rings lock onto patterns, ratios, and airtight proofs.",
      defaultPalette: "royal-ochre",
      defaultBackdrop: "observatory",
      baseStats: { hp: 90, power: 20, speed: 19, focus: 18 },
      growthPerLevel: { hp: 9.0, power: 2.8, speed: 2.7, focus: 2.4 },
      starterSkill: "proof-strike",
      ultimateSkill: "golden-ratio-surge"
    },
    {
      id: "quetzal",
      dexNo: "#004",
      name: "Sproutzel",
      evolutions: ["Sproutzel", "Plumeling", "Quetzalux", "Astralcoatl"],
      element: "bio",
      topicId: "science",
      topicName: "Science",
      tradition: "Bio-Aether Sky Serpent",
      ability: { name: "Catalyst Bloom", desc: "Channels bioluminescent spores and planetary rings from living data." },
      specialty: "Hypotheses · Experiments · Data · Systems",
      blurb: "A radiant feathered sky-serpent that thrives on fair experiments, glowing data orbs, and living ecosystems.",
      defaultPalette: "jade-spirit",
      defaultBackdrop: "courtyard",
      baseStats: { hp: 86, power: 16, speed: 19, focus: 23 },
      growthPerLevel: { hp: 8.6, power: 2.2, speed: 2.6, focus: 3.2 },
      starterSkill: "hypothesis-pulse",
      ultimateSkill: "data-barrage"
    },
    {
      id: "thunderbird",
      dexNo: "#005",
      name: "Chirpvolt",
      evolutions: ["Chirpvolt", "Galewing", "Thundralis", "Tempestrix"],
      element: "storm",
      topicId: "languages",
      topicName: "World Languages & Culture",
      tradition: "Storm-Volt Falcon",
      ability: { name: "Echo Current", desc: "Crackles with harmonic lightning arcs that bridge voices across continents." },
      specialty: "Context Clues · Register · Translation · Culture",
      blurb: "An electric cloud-hawk whose thunderbolt feathers read idioms, tone, and cultural signals at lightning speed.",
      defaultPalette: "cobalt-storm",
      defaultBackdrop: "aether-rift",
      baseStats: { hp: 84, power: 18, speed: 23, focus: 19 },
      growthPerLevel: { hp: 8.2, power: 2.5, speed: 3.2, focus: 2.6 },
      starterSkill: "context-spark",
      ultimateSkill: "polyglot-gale"
    },
    {
      id: "wyrm",
      dexNo: "#006",
      name: "Sparkwyrm",
      evolutions: ["Sparkwyrm", "Cinderdrake", "Prismwyrm", "Aetherdrake"],
      element: "arcane",
      topicId: "arts",
      topicName: "Arts, Design & Inquiry",
      tradition: "Arcane-Ember Dragon",
      ability: { name: "Forge of Wonder", desc: "Breathes prismatic starlight embers that turn rough drafts into masterpieces." },
      specialty: "Composition · Critique · Iteration · Synthesis",
      blurb: "A starry-winged ember dragon with a blazing tail flame that reshapes critique and imagination into bold creations.",
      defaultPalette: "crimson-ember",
      defaultBackdrop: "library",
      baseStats: { hp: 92, power: 23, speed: 16, focus: 17 },
      growthPerLevel: { hp: 9.2, power: 3.2, speed: 2.2, focus: 2.3 },
      starterSkill: "draft-and-forge",
      ultimateSkill: "capstone-blaze"
    }
  ];

  /* ------------------------------------------------------------------------
     5. UNLOCKABLE ELEMENTAL BATTLE MOVES (12 total — 2 per School Topic!)
     ------------------------------------------------------------------------ */
  var PET_SKILLS = [
    {
      id: "counterclaim-guard",
      name: "Counterclaim Aegis",
      area: "History · Claim Testing",
      topicId: "history",
      element: "chrono",
      unlockLevel: 1,
      cooldown: 2,
      type: "shield",
      shieldPct: 0.45,
      counterMult: 0.72,
      desc: "Raises a Chrono shield (blocks 45% damage) and reflects a sharp evidence counter-strike."
    },
    {
      id: "rhetorical-feint",
      name: "Foxfire Rhetoric",
      area: "English · Close Reading",
      topicId: "english",
      element: "spirit",
      unlockLevel: 1,
      cooldown: 2,
      type: "attack",
      powerMult: 1.24,
      stat: "focus",
      pierce: true,
      desc: "Sends twin Spirit wisps between the lines to bypass shields (1.24x Focus)."
    },
    {
      id: "proof-strike",
      name: "Prism Proof Slash",
      area: "Math · Logical Proof",
      topicId: "math",
      element: "prism",
      unlockLevel: 1,
      cooldown: 2,
      type: "attack",
      powerMult: 1.35,
      stat: "power",
      effect: "weaken",
      desc: "Crystal-sharp geometric strike (1.35x Power) that cracks enemy defense for 2 turns."
    },
    {
      id: "hypothesis-pulse",
      name: "Bio-Catalyst Pulse",
      area: "Science · Experiments",
      topicId: "science",
      element: "bio",
      unlockLevel: 1,
      cooldown: 3,
      type: "buff-attack",
      powerMult: 1.08,
      stat: "focus",
      buff: "speed",
      desc: "Launches a glowing Bio wave (1.08x Focus) and boosts Speed by 25% for 2 turns."
    },
    {
      id: "context-spark",
      name: "Volt Context Dash",
      area: "Languages · Context",
      topicId: "languages",
      element: "storm",
      unlockLevel: 1,
      cooldown: 2,
      type: "attack",
      powerMult: 1.16,
      stat: "speed",
      priority: true,
      desc: "Always strikes first in a flash of Storm lightning (1.16x Speed)."
    },
    {
      id: "draft-and-forge",
      name: "Arcane Reforge",
      area: "Arts & Design · Iteration",
      topicId: "arts",
      element: "arcane",
      unlockLevel: 1,
      cooldown: 3,
      type: "heal",
      healPct: 0.28,
      desc: "Revises your form in prismatic starlight to restore 28% Max HP and clear debuffs."
    },
    {
      id: "data-barrage",
      name: "Spore Data Barrage",
      area: "Science · Data & CER",
      topicId: "science",
      element: "bio",
      unlockLevel: 4,
      cooldown: 3,
      type: "multi",
      hits: 3,
      powerMult: 0.52,
      stat: "focus",
      desc: "Fires 3 glowing Bio data-bolts scaled by Focus."
    },
    {
      id: "causal-chain",
      name: "Chrono Chain Break",
      area: "History · Causation",
      topicId: "history",
      element: "chrono",
      unlockLevel: 6,
      cooldown: 3,
      type: "attack",
      powerMult: 1.55,
      stat: "hybrid",
      effect: "weaken",
      desc: "Links root cause and trigger in golden sand-light (1.55x hybrid) to shatter defense."
    },
    {
      id: "nine-tail-thesis",
      name: "Nine-Tail Thesis",
      area: "English · Ultimate",
      topicId: "english",
      element: "spirit",
      unlockLevel: 10,
      cooldown: 4,
      type: "attack",
      powerMult: 1.82,
      stat: "speed",
      effect: "weaken",
      desc: "Blazing Spirit-flame finisher scaled by Speed (1.82x) that weakens the foe."
    },
    {
      id: "golden-ratio-surge",
      name: "Golden Ratio Nova",
      area: "Math · Ultimate",
      topicId: "math",
      element: "prism",
      unlockLevel: 12,
      cooldown: 4,
      type: "drain",
      powerMult: 1.6,
      stat: "hybrid",
      drainPct: 0.35,
      desc: "Crystalline Prism beam (1.6x) that absorbs 35% of damage dealt as HP."
    },
    {
      id: "polyglot-gale",
      name: "Polyglot Tempest",
      area: "Languages · Ultimate",
      topicId: "languages",
      element: "storm",
      unlockLevel: 14,
      cooldown: 4,
      type: "attack",
      powerMult: 1.85,
      stat: "focus",
      pierce: true,
      desc: "Shield-piercing cyclone of thunder and voices (1.85x Focus)."
    },
    {
      id: "capstone-blaze",
      name: "Starforge Capstone",
      area: "Arts & Design · Ultimate",
      topicId: "arts",
      element: "arcane",
      unlockLevel: 16,
      cooldown: 4,
      type: "attack",
      powerMult: 2.0,
      stat: "power",
      desc: "Legendary 2.0x Power Arcane supernova combining every mastered skill."
    }
  ];

  /* ------------------------------------------------------------------------
     6. COSMETIC LOOKS SHOP (Palettes, Shiny Variants, Headgear, Relics, Backdrops)
     ------------------------------------------------------------------------ */
  var COSMETICS = {
    palettes: [
      { id: "sunlit-gold",   name: "Sunlit Gold",     cost: 0,   primary: "#DF9C2C", secondary: "#FFF5D6", accent: "#1F9AB8" },
      { id: "amber-fox",     name: "Foxfire Ember",   cost: 0,   primary: "#E46233", secondary: "#FFF0D6", accent: "#2ED4B0" },
      { id: "royal-ochre",   name: "Prism Azure",     cost: 0,   primary: "#3D7FC2", secondary: "#F2F7FF", accent: "#F2C14E" },
      { id: "jade-spirit",   name: "Bio Emerald",     cost: 0,   primary: "#1D9B6C", secondary: "#E5FFF2", accent: "#F5BE3D" },
      { id: "cobalt-storm",  name: "Volt Storm",      cost: 0,   primary: "#365FD4", secondary: "#EAF3FF", accent: "#FFD43B" },
      { id: "crimson-ember", name: "Starforge Ruby",  cost: 0,   primary: "#CC354B", secondary: "#FFE8EE", accent: "#FFA834" },
      { id: "midnight-ink",  name: "Obsidian Shadow", cost: 70,  primary: "#2F3D58", secondary: "#DCE8FA", accent: "#F2B830" },
      { id: "glacier-frost", name: "Glacier Crystal", cost: 85,  primary: "#2F9FB8", secondary: "#EBFBFF", accent: "#FFE169" },
      { id: "lotus-rose",    name: "Sakura Spirit",   cost: 95,  primary: "#CC4B7A", secondary: "#FFEAF3", accent: "#FFD15C" },
      { id: "celestial-jade",name: "Celestial Mint",  cost: 120, primary: "#177E72", secondary: "#FFF8DC", accent: "#FF6B4A" },
      { id: "nebula-violet", name: "★ Shiny Nebula",  cost: 145, primary: "#6D44B8", secondary: "#F2E8FF", accent: "#4CF2D4" },
      { id: "shiny-aurora",  name: "★ Shiny Aurora",  cost: 175, primary: "#22A6B3", secondary: "#FFF7E0", accent: "#FF6FB5" }
    ],
    headgear: [
      { id: "none",       name: "No Headgear",       cost: 0 },
      { id: "laurel",     name: "Verdant Laurel",    cost: 55 },
      { id: "spectacles", name: "Runic Goggles",     cost: 65 },
      { id: "compass",    name: "Skyfarer Hat",      cost: 80 },
      { id: "crest",      name: "Dragon Horn Crest", cost: 100 },
      { id: "crown",      name: "Astral Crown",      cost: 130 },
      { id: "halo",       name: "Celestial Halo",    cost: 160 }
    ],
    relics: [
      { id: "none",      name: "No Relic",         cost: 0 },
      { id: "quill",     name: "Phoenix Quill",    cost: 60 },
      { id: "scroll",    name: "Arcane Grimoire",  cost: 75 },
      { id: "shield",    name: "Aegis Crystal",    cost: 95 },
      { id: "astrolabe", name: "Celestial Orrery", cost: 125 },
      { id: "prism-orb", name: "Starlight Prism",  cost: 150 }
    ],
    backdrops: [
      { id: "courtyard",   name: "Bio Sanctuary",     cost: 0,   bg1: "#11393E", bg2: "#1F645D", floor: "#0C272B" },
      { id: "library",     name: "Starforge Vault",   cost: 60,  bg1: "#2A1B38", bg2: "#582B4C", floor: "#1A1024" },
      { id: "observatory", name: "Prism Observatory", cost: 85,  bg1: "#111E3C", bg2: "#224678", floor: "#0B1328" },
      { id: "shrine",      name: "Foxfire Torii",     cost: 110, bg1: "#281D32", bg2: "#5C2E3E", floor: "#191221" },
      { id: "oasis",       name: "Chrono Dunes",      cost: 120, bg1: "#33221A", bg2: "#704924", floor: "#221610" },
      { id: "aether-rift", name: "Thunder Spire",     cost: 140, bg1: "#121D42", bg2: "#2C4594", floor: "#0B122C" }
    ]
  };

  /* ------------------------------------------------------------------------
     7. SIX SOLO GYM / RAID BOSSES (One per School Topic & Elemental Type!)
     ------------------------------------------------------------------------ */
  var BOSSES = [
    {
      id: "rumor-imp",
      name: "Mirage Chronokit",
      title: "History Gym Boss · Unverified Claims",
      topicId: "history",
      element: "chrono",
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
      badge: "Chrono Badge"
    },
    {
      id: "equation-golem",
      name: "Apex Geogryph",
      title: "Math Gym Boss · Broken Logic & Units",
      topicId: "math",
      element: "prism",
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
      badge: "Prism Badge"
    },
    {
      id: "confound-serpent",
      name: "Venom Plumeling",
      title: "Science Gym Boss · Flawed Experiments",
      topicId: "science",
      element: "bio",
      level: 8,
      species: "quetzal",
      palette: "lotus-rose",
      headgear: "crest",
      relic: "prism-orb",
      backdrop: "courtyard",
      stage: 2,
      stats: { hp: 205, power: 28, speed: 25, focus: 26 },
      skills: ["hypothesis-pulse", "data-barrage", "draft-and-forge"],
      rewardXp: 120,
      rewardCoins: 65,
      badge: "Bio Badge"
    },
    {
      id: "summary-fox",
      name: "Phantom Lorekitsu",
      title: "English Gym Boss · Surface Summary",
      topicId: "english",
      element: "spirit",
      level: 11,
      species: "kitsune",
      palette: "nebula-violet",
      headgear: "crown",
      relic: "quill",
      backdrop: "shrine",
      stage: 3,
      stats: { hp: 275, power: 36, speed: 32, focus: 33 },
      skills: ["rhetorical-feint", "nine-tail-thesis", "counterclaim-guard"],
      rewardXp: 160,
      rewardCoins: 85,
      badge: "Spirit Badge"
    },
    {
      id: "literal-storm",
      name: "Galeforce Thundralis",
      title: "Languages Gym Boss · Lost Context & Idioms",
      topicId: "languages",
      element: "storm",
      level: 14,
      species: "thunderbird",
      palette: "glacier-frost",
      headgear: "halo",
      relic: "astrolabe",
      backdrop: "aether-rift",
      stage: 3,
      stats: { hp: 350, power: 44, speed: 42, focus: 42 },
      skills: ["context-spark", "polyglot-gale", "draft-and-forge"],
      rewardXp: 210,
      rewardCoins: 115,
      badge: "Storm Badge"
    },
    {
      id: "blank-canvas-titan",
      name: "Nova Aetherdrake",
      title: "Arts & Capstone Champion · Final Synthesis",
      topicId: "arts",
      element: "arcane",
      level: 18,
      species: "wyrm",
      palette: "shiny-aurora",
      headgear: "crown",
      relic: "prism-orb",
      backdrop: "library",
      stage: 4,
      stats: { hp: 460, power: 55, speed: 48, focus: 52 },
      skills: ["capstone-blaze", "golden-ratio-surge", "data-barrage", "draft-and-forge"],
      rewardXp: 300,
      rewardCoins: 160,
      badge: "Arcane Champion"
    }
  ];

  /* ------------------------------------------------------------------------
     8. PRACTICE RIVAL PRESETS FOR CLASSMATE SPARRING
     ------------------------------------------------------------------------ */
  var PRACTICE_RIVALS = [
    {
      label: "Bio Rival · Sproutzel Lv. 3",
      pet: {
        name: "Tlaloc",
        species: "quetzal",
        level: 3,
        stage: 1,
        stats: { hp: 105, power: 19, speed: 24, focus: 28 },
        skills: ["hypothesis-pulse", "rhetorical-feint"],
        cosmetics: { palette: "jade-spirit", headgear: "laurel", relic: "quill", backdrop: "courtyard" }
      }
    },
    {
      label: "Prism Rival · Geogryph Lv. 9",
      pet: {
        name: "Euclid",
        species: "griffin",
        level: 9,
        stage: 2,
        stats: { hp: 198, power: 40, speed: 36, focus: 35 },
        skills: ["proof-strike", "draft-and-forge", "data-barrage"],
        cosmetics: { palette: "royal-ochre", headgear: "compass", relic: "shield", backdrop: "observatory" }
      }
    },
    {
      label: "Chrono Rival · Solarchon Lv. 16",
      pet: {
        name: "Cleo",
        species: "sphinx",
        level: 16,
        stage: 4,
        stats: { hp: 385, power: 68, speed: 52, focus: 74 },
        skills: ["counterclaim-guard", "causal-chain", "golden-ratio-surge", "draft-and-forge"],
        cosmetics: { palette: "shiny-aurora", headgear: "halo", relic: "prism-orb", backdrop: "oasis" }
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
    elements: ELEMENT_TYPES,
    stages: EVOLUTION_STAGES,
    species: PET_SPECIES,
    skills: PET_SKILLS,
    cosmetics: COSMETICS,
    bosses: BOSSES,
    practiceRivals: PRACTICE_RIVALS,
    questions: TRIAL_QUESTIONS
  };
})();
