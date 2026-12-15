/* ==========================================================================
   VCS MYTHIC PET ARENA — CREATURES, CUSTOMIZATION, VCS STAFF BOSSES & QUIZZES
   Quiz-driven pet growth, quiz-to-attack boss battles featuring real Vermont
   Commons School faculty across every subject area, and deep customization.
   ========================================================================== */
window.PET_DATA = (function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. PACING, OPERANT REWARDS & MYSTERY CHEST CONFIG
     ------------------------------------------------------------------------ */
  var GAME_CONFIG = {
    levelThresholds: [
      0,     // Lv 1  (Stage 1: Spirit Hatchling)
      60,    // Lv 2
      135,   // Lv 3
      225,   // Lv 4  (Stage 2: Enchanted Kit)
      340,   // Lv 5
      480,   // Lv 6
      640,   // Lv 7
      830,   // Lv 8  (Stage 3: Arcane Guardian + Mystic Path Unlock!)
      1050,  // Lv 9
      1300,  // Lv 10
      1580,  // Lv 11
      1890,  // Lv 12
      2240,  // Lv 13 (Stage 4: Celestial Avatar)
      2620,  // Lv 14
      3030,  // Lv 15
      3480,  // Lv 16
      3960,  // Lv 17
      4480,  // Lv 18 (Stage 5: Mythic Sovereign)
      5040,  // Lv 19
      5650   // Lv 20 (Max)
    ],
    maxPets: 4,
    adoptSlotCost: 110,
    quizBaseXp: 26,
    quizBaseCoins: 14,
    speedWindowSec: 12,
    speedBonusCoins: 8,
    feverStreakThreshold: 5,
    feverQuestions: 3,
    chestEveryCorrect: 5,
    streakShieldCost: 45,
    xpElixirCost: 55,
    remedyCost: 25,
    berryCost: 15,
    starlightChestCost: 65,
    mythicChestCost: 145,
    farmIntervalMs: 15 * 60 * 1000,
    farmRewardCoins: 35,
    farmRewardBerries: 2,
    farmRewardRemedies: 1,
    breedCost: 35,
    breedCooldownMs: 5 * 60 * 1000,
    eggHatchQuizzes: 5,
    shinyBaseChance: 0.15,
    shinyNuzlockeChance: 0.25,
    battleWinsPerCrate: 3,
    battleLossCoinPenalty: 15,
    rescueRunawayCost: 40,
    sparRewards: { winXp: 55, winCoins: 35, lossXp: 20, lossCoins: 0 }
  };

  /* ------------------------------------------------------------------------
     2. ELEMENTAL TYPE WHEEL & QUIZ SUBJECT FILTERS
     ------------------------------------------------------------------------ */
  var ELEMENT_TYPES = {
    chrono: { id: "chrono", label: "Chrono", badge: "⏳ CHRONO", color: "#D98A1C", ink: "#1A140A", glow: "#FFE48A", strongAgainst: ["storm", "arcane"], weakAgainst: ["spirit", "bio"] },
    spirit: { id: "spirit", label: "Spirit", badge: "✨ SPIRIT", color: "#E04F5F", ink: "#FFFFFF", glow: "#FFB5C5", strongAgainst: ["chrono", "bio"],   weakAgainst: ["prism", "arcane"] },
    prism:  { id: "prism",  label: "Prism",  badge: "💎 PRISM",  color: "#2E7DD1", ink: "#FFFFFF", glow: "#A8E0FF", strongAgainst: ["spirit", "arcane"], weakAgainst: ["bio", "storm"] },
    bio:    { id: "bio",    label: "Bio",    badge: "🌿 BIO",    color: "#149C74", ink: "#FFFFFF", glow: "#8BF5D0", strongAgainst: ["prism", "chrono"],  weakAgainst: ["spirit", "storm"] },
    storm:  { id: "storm",  label: "Storm",  badge: "⚡ STORM",  color: "#525CE0", ink: "#FFFFFF", glow: "#C7CEFF", strongAgainst: ["bio", "prism"],     weakAgainst: ["chrono", "arcane"] },
    arcane: { id: "arcane", label: "Arcane", badge: "🌙 ARCANE", color: "#9C3DB8", ink: "#FFFFFF", glow: "#F2B6FF", strongAgainst: ["spirit", "storm"],  weakAgainst: ["chrono", "prism"] }
  };

  var QUIZ_SUBJECTS = [
    { id: "all",       label: "All VCS Subjects (Mixed)", stat: "mixed" },
    { id: "reading",   label: "Reading (Main Idea, Thesis & Lenses)", stat: "focus" },
    { id: "writing",   label: "Writing (CER, RACE, Essays & Chicago)", stat: "power" },
    { id: "thinking",  label: "Thinking (Fallacies, Debate & Exec Func)", stat: "speed" },
    { id: "history",   label: "History & Social Studies", stat: "focus" },
    { id: "math",      label: "Mathematics & Logic", stat: "speed" },
    { id: "science",   label: "Science (Bio, Chem, Earth & Physics)", stat: "focus" },
    { id: "spanish",   label: "World Languages & Global Culture", stat: "speed" },
    { id: "arts",      label: "Visual Art, Music & Health", stat: "power" }
  ];

  /* ------------------------------------------------------------------------
     3. FIVE MYSTICAL EVOLUTION STAGES + THREE BRANCHING MYSTIC PATHS
     ------------------------------------------------------------------------ */
  var EVOLUTION_STAGES = [
    { stage: 1, minLevel: 1,  name: "Spirit Hatchling", statMult: 1.00, maxSkills: 2, summary: "Adorable newborn familiar glowing with budding magic." },
    { stage: 2, minLevel: 4,  name: "Enchanted Kit",    statMult: 1.18, maxSkills: 3, summary: "Sprouts luminous runes, wispy ears/tails, and a 3rd move." },
    { stage: 3, minLevel: 8,  name: "Arcane Guardian",  statMult: 1.38, maxSkills: 4, summary: "Unlocks radiant wings, all 4 moves, and a Mystic Path!" },
    { stage: 4, minLevel: 13, name: "Celestial Avatar", statMult: 1.60, maxSkills: 4, summary: "Surrounded by double starlight rings and ethereal markings." },
    { stage: 5, minLevel: 18, name: "Mythic Sovereign", statMult: 1.85, maxSkills: 4, summary: "Ascended celestial legend with prismatic crown aura." }
  ];

  var MYSTIC_PATHS = [
    { id: "none",   name: "Unchosen",        unlockLevel: 1, desc: "Reach Level 8 (Stage 3) to choose Solar, Lunar, or Astral Ascension!" },
    { id: "solar",  name: "☀ Solar Path",    unlockLevel: 8, bonusStat: "power", pct: 0.14, color: "#f59e0b", desc: "+14% Power & golden sun-sigil burst on attacks." },
    { id: "lunar",  name: "☾ Lunar Path",    unlockLevel: 8, bonusStat: "focus", pct: 0.14, color: "#38bdf8", desc: "+14% Focus & +15% stronger Shields and Heals." },
    { id: "astral", name: "✦ Astral Path",   unlockLevel: 8, bonusStat: "speed", pct: 0.14, color: "#c084fc", desc: "+14% Speed & +15% stronger Lightning Crit hits." }
  ];

  /* ------------------------------------------------------------------------
     4. SIX CUTE & MYSTICAL STARTER SPECIES
     ------------------------------------------------------------------------ */
  var PET_SPECIES = [
    {
      id: "kitsune",
      dexNo: "#001",
      name: "Lumifox",
      evolutions: ["Lumifox", "Emberkit", "Astralfox", "Celestail", "Kitsunova"],
      element: "spirit",
      topicName: "English & Close Reading",
      tradition: "Starlight Spirit Fox",
      ability: { name: "Moonfire Wisps", desc: "Floating foxfire lanterns dance brighter with every quiz streak." },
      blurb: "A rosy-cheeked mystical fox cub with starry eyes and floating lantern wisps that multiply as it evolves.",
      defaultPalette: "sakura-fox",
      defaultBackdrop: "sakura-shrine",
      baseStats: { hp: 88, power: 19, speed: 22, focus: 20 },
      growthPerLevel: { hp: 8.8, power: 2.7, speed: 3.0, focus: 2.7 },
      starterSkill: "foxfire-lens"
    },
    {
      id: "sphinx",
      dexNo: "#002",
      name: "Chronomew",
      evolutions: ["Chronomew", "Sandlynx", "Aeonsphinx", "Solarkin", "Solarchon"],
      element: "chrono",
      topicName: "History & Social Studies",
      tradition: "Celestial Hourglass Cat",
      ability: { name: "Timekeeper Halo", desc: "A floating golden hourglass charm bends past and future wisdom." },
      blurb: "A fluffy desert star-kitten with glowing turquoise runes and a hovering hourglass gem.",
      defaultPalette: "sunlit-opal",
      defaultBackdrop: "chrono-dunes",
      baseStats: { hp: 96, power: 18, speed: 16, focus: 22 },
      growthPerLevel: { hp: 9.8, power: 2.5, speed: 2.2, focus: 3.0 },
      starterSkill: "chicago-aegis"
    },
    {
      id: "quetzal",
      dexNo: "#003",
      name: "Dewdrop",
      evolutions: ["Dewdrop", "Mistwing", "Plumezel", "Auroracoatl", "Starcoatl"],
      element: "bio",
      topicName: "Science & Living Systems",
      tradition: "Bioluminescent Sky-Serpent",
      ability: { name: "Spore Blossom", desc: "Trails glowing emerald petals and aurora dew wherever it floats." },
      blurb: "A gentle feathered baby cloud-serpent crowned with luminous blossoms and floating crystal dew.",
      defaultPalette: "mint-aurora",
      defaultBackdrop: "starlit-meadow",
      baseStats: { hp: 90, power: 17, speed: 19, focus: 23 },
      growthPerLevel: { hp: 9.0, power: 2.3, speed: 2.6, focus: 3.2 },
      starterSkill: "catalyst-bloom"
    },
    {
      id: "griffin",
      dexNo: "#004",
      name: "Pebblegryph",
      evolutions: ["Pebblegryph", "Prismbeak", "Runegryph", "Aetherwing", "Aureogryph"],
      element: "prism",
      topicName: "Mathematics & Logic",
      tradition: "Crystal Owl-Griffin",
      ability: { name: "Prism Symmetry", desc: "Refracts twin orbiting star-crystals into razor-sharp geometry." },
      blurb: "A round, wide-eyed baby owl-griffin with crystalline wingtips and floating geometric starlight.",
      defaultPalette: "crystal-sky",
      defaultBackdrop: "floating-islands",
      baseStats: { hp: 92, power: 21, speed: 19, focus: 18 },
      growthPerLevel: { hp: 9.2, power: 2.9, speed: 2.7, focus: 2.5 },
      starterSkill: "prism-proof"
    },
    {
      id: "thunderbird",
      dexNo: "#005",
      name: "Sparkling",
      evolutions: ["Sparkling", "Nimbusjay", "Voltcrest", "Stormralis", "Tempestrix"],
      element: "storm",
      topicName: "World Languages & Voices",
      tradition: "Cloud-Chime Phoenix",
      ability: { name: "Harmonic Spark", desc: "Crackles with pastel starlight lightning that always strikes swiftly." },
      blurb: "A puffball thunder-chick perched on a glowing crescent cloud with sparkling star-tipped wings.",
      defaultPalette: "lavender-volt",
      defaultBackdrop: "thunder-spire",
      baseStats: { hp: 86, power: 19, speed: 24, focus: 19 },
      growthPerLevel: { hp: 8.5, power: 2.6, speed: 3.2, focus: 2.6 },
      starterSkill: "volt-echo"
    },
    {
      id: "wyrm",
      dexNo: "#006",
      name: "Emberling",
      evolutions: ["Emberling", "Stardrake", "Prismwyrm", "Nebuladrake", "Mythicwyrm"],
      element: "arcane",
      topicName: "Arts, Design & Inquiry",
      tradition: "Starforge Baby Dragon",
      ability: { name: "Nebula Breath", desc: "Its glowing tail-star shifts colors as it unlocks creative powers." },
      blurb: "A cozy baby star-dragon with tiny glittering horns, a heart-shaped chest gem, and a glowing star flame tail.",
      defaultPalette: "nebula-berry",
      defaultBackdrop: "moonlit-library",
      baseStats: { hp: 94, power: 23, speed: 17, focus: 18 },
      growthPerLevel: { hp: 9.4, power: 3.2, speed: 2.3, focus: 2.4 },
      starterSkill: "starforge-mend"
    }
  ];

  /* ------------------------------------------------------------------------
     5. UNLOCKABLE BATTLE MOVES (14 MOVES — Unlock by Level OR Coins!)
     ------------------------------------------------------------------------ */
  var PET_SKILLS = [
    { id: "foxfire-lens",    name: "Foxfire Lens",       area: "Reading · Critical Lens",     element: "spirit", unlockLevel: 1,  coinUnlock: 0,   cooldown: 2, type: "attack",      powerMult: 1.28, stat: "focus",  pierce: true,  desc: "Pierces enemy shields with twin spirit wisps (1.28x Focus)." },
    { id: "chicago-aegis",   name: "Citation Aegis",     area: "Writing · Chicago Shield",    element: "chrono", unlockLevel: 1,  coinUnlock: 0,   cooldown: 2, type: "shield",      shieldPct: 0.48, counterMult: 0.78,            desc: "Blocks 48% incoming damage and triggers an evidence counter-hit." },
    { id: "catalyst-bloom",  name: "Catalyst Bloom",     area: "Science · Inquiry",           element: "bio",    unlockLevel: 1,  coinUnlock: 0,   cooldown: 3, type: "buff-attack", powerMult: 1.12, stat: "focus",  buff: "speed", desc: "Luminous Bio wave (1.12x Focus) + boosts Speed 25% for 2 turns." },
    { id: "prism-proof",     name: "Prism Proof Slash",  area: "Math · Geometric Logic",      element: "prism",  unlockLevel: 1,  coinUnlock: 0,   cooldown: 2, type: "attack",      powerMult: 1.35, stat: "power",  effect: "weaken", desc: "Crystalline strike (1.35x Power) that cracks enemy defense." },
    { id: "volt-echo",       name: "Volt Echo Dash",     area: "Languages · Fluency",         element: "storm",  unlockLevel: 1,  coinUnlock: 0,   cooldown: 2, type: "attack",      powerMult: 1.20, stat: "speed",  priority: true, desc: "Priority lightning dash (1.20x Speed) that strikes before foes." },
    { id: "starforge-mend",  name: "Starforge Mend",     area: "Arts · Creative Revision",    element: "arcane", unlockLevel: 1,  coinUnlock: 0,   cooldown: 3, type: "heal",        healPct: 0.30,                                 desc: "Restores 30% Max HP in starlight and clears debuffs." },
    { id: "race-barrage",    name: "RACE Star Barrage",  area: "Writing · RACE Combo",        element: "spirit", unlockLevel: 3,  coinUnlock: 55,  cooldown: 3, type: "multi",       hits: 3, powerMult: 0.54, stat: "power",       desc: "Fires 3 rapid spirit stars (Restate, Cite, Explain!) scaled by Power." },
    { id: "fallacy-breaker", name: "Fallacy Breaker",    area: "Thinking · Logic",            element: "storm",  unlockLevel: 5,  coinUnlock: 75,  cooldown: 3, type: "attack",      powerMult: 1.52, stat: "speed",  effect: "weaken", desc: "Shatters flawed logic (1.52x Speed) and weakens enemy defense." },
    { id: "ceabeas-bridge",  name: "Comparative Rift",   area: "Writing · C-E-A-B-E-A-S",     element: "chrono", unlockLevel: 7,  coinUnlock: 95,  cooldown: 3, type: "attack",      powerMult: 1.62, stat: "hybrid", pierce: true,  desc: "Bridges two eras in golden light (1.62x Hybrid, pierces shields)." },
    { id: "aurora-drain",    name: "Aurora Synthesis",   area: "Science · Data Synthesis",    element: "bio",    unlockLevel: 9,  coinUnlock: 115, cooldown: 4, type: "drain",       powerMult: 1.58, stat: "focus",  drainPct: 0.38, desc: "Drains starlight energy (1.58x Focus) and heals 38% of damage dealt." },
    { id: "golden-nova",     name: "Golden Ratio Nova",  area: "Math · Ultimate Proof",       element: "prism",  unlockLevel: 11, coinUnlock: 140, cooldown: 4, type: "attack",      powerMult: 1.82, stat: "power",  effect: "weaken", desc: "Prismatic geometry supernova (1.82x Power) + defense break." },
    { id: "socratic-storm",  name: "Socratic Tempest",   area: "Thinking · Debate Ultimate",  element: "storm",  unlockLevel: 13, coinUnlock: 165, cooldown: 4, type: "attack",      powerMult: 1.88, stat: "speed",  pierce: true,  desc: "Unstoppable whirlwind of Level-3 probing questions (1.88x Speed)." },
    { id: "nine-tail-thesis",name: "Celestial Thesis",   area: "ELA · Ultimate Rhetoric",     element: "spirit", unlockLevel: 15, coinUnlock: 190, cooldown: 4, type: "attack",      powerMult: 1.95, stat: "focus",  effect: "weaken", desc: "Blazing nine-tail rhetorical nova (1.95x Focus)." },
    { id: "mythic-capstone", name: "Commons Supernova",  area: "VCS · Mythic Finisher",       element: "arcane", unlockLevel: 18, coinUnlock: 240, cooldown: 4, type: "drain",       powerMult: 2.10, stat: "hybrid", drainPct: 0.30, desc: "Ultimate 2.10x Hybrid constellation burst that also restores HP!" }
  ];

  /* ------------------------------------------------------------------------
     6. MASSIVE CUSTOMIZATION & CARD EFFECTS CATALOG
     ------------------------------------------------------------------------ */
  var COSMETICS = {
    cardFx: [
      { id: "none",           name: "Pure Starlight",    rarity: "common", cost: 0,   desc: "Clean mystical glow." },
      { id: "holo-foil",      name: "Holographic Foil",  rarity: "rare",   cost: 75,  desc: "Shifting rainbow trading-card foil sheen." },
      { id: "starlight-rain", name: "Starlight Rain",    rarity: "rare",   cost: 85,  desc: "Twinkling falling star particles across the card." },
      { id: "sakura-drift",   name: "Sakura Petals",     rarity: "rare",   cost: 95,  desc: "Soft glowing pink blossoms drifting across the frame." },
      { id: "arcane-runes",   name: "Arcane Runes",      rarity: "epic",   cost: 120, desc: "Floating mystic sigils shimmering over the portrait." },
      { id: "aurora-prism",   name: "Aurora Prism",      rarity: "epic",   cost: 140, desc: "Iridescent northern lights gradient wash." },
      { id: "lightning-surge",name: "Volt Crackle",      rarity: "epic",   cost: 155, desc: "Electric plasma borders & kinetic spark flashes." },
      { id: "cosmic-nebula",  name: "★ Cosmic Nebula",   rarity: "mythic", cost: 210, desc: "Deep galaxy prism foil + pulsing mythic stardust." }
    ],
    frames: [
      { id: "classic",   name: "Arcade Ink",      rarity: "common", cost: 0,   swatch: "#1e293b" },
      { id: "woodland",  name: "Vermont Pine",    rarity: "common", cost: 45,  swatch: "#15803d" },
      { id: "crystal",   name: "Crystal Prism",   rarity: "rare",   cost: 75,  swatch: "#38bdf8" },
      { id: "moonlit",   name: "Moonlit Silver",  rarity: "rare",   cost: 90,  swatch: "#94a3b8" },
      { id: "sakura",    name: "Rose Quartz",     rarity: "rare",   cost: 95,  swatch: "#f472b6" },
      { id: "dragonfire",name: "Solar Gold",      rarity: "epic",   cost: 130, swatch: "#f59e0b" },
      { id: "celestial", name: "★ Mythic Prism",  rarity: "mythic", cost: 185, swatch: "#a855f7" }
    ],
    auras: [
      { id: "soft",      name: "Gentle Mist",     rarity: "common", cost: 0 },
      { id: "wisps",     name: "Spirit Wisps",    rarity: "common", cost: 50 },
      { id: "circle",    name: "Runic Circle",    rarity: "rare",   cost: 80 },
      { id: "moons",     name: "Twin Moons",      rarity: "rare",   cost: 95 },
      { id: "starfall",  name: "Starfall Ring",   rarity: "epic",   cost: 130 },
      { id: "wings",     name: "Crystal Wings",   rarity: "epic",   cost: 160 },
      { id: "supernova", name: "★ Supernova",     rarity: "mythic", cost: 210 }
    ],
    eyes: [
      { id: "starry",   name: "Starry Kawaii",  rarity: "common", cost: 0 },
      { id: "lunar",    name: "Crescent Moon",  rarity: "common", cost: 40 },
      { id: "heart",    name: "Heart Sparkle",  rarity: "rare",   cost: 65 },
      { id: "gem",      name: "Crystal Diamond",rarity: "rare",   cost: 80 },
      { id: "oracle",   name: "Golden Oracle",  rarity: "epic",   cost: 110 },
      { id: "galaxy",   name: "★ Galaxy Swirl", rarity: "mythic", cost: 150 }
    ],
    palettes: [
      { id: "sakura-fox",    name: "Sakura Ember",    rarity: "common", cost: 0,   primary: "#F06A6A", secondary: "#FFF1F2", accent: "#38D9C0" },
      { id: "sunlit-opal",   name: "Sunlit Opal",     rarity: "common", cost: 0,   primary: "#E6A23C", secondary: "#FFF8E1", accent: "#2AB7CA" },
      { id: "mint-aurora",   name: "Mint Aurora",     rarity: "common", cost: 0,   primary: "#22B588", secondary: "#E8FFF7", accent: "#FFD166" },
      { id: "crystal-sky",   name: "Crystal Sky",     rarity: "common", cost: 0,   primary: "#4A8FE7", secondary: "#EFF7FF", accent: "#FFD449" },
      { id: "lavender-volt", name: "Lavender Volt",   rarity: "common", cost: 0,   primary: "#6D6AE8", secondary: "#F2F0FF", accent: "#FFE066" },
      { id: "nebula-berry",  name: "Starberry Rose",  rarity: "common", cost: 0,   primary: "#D64980", secondary: "#FFF0F7", accent: "#FFA94D" },
      { id: "peach-cloud",   name: "Peach Blossom",   rarity: "common", cost: 45,  primary: "#F48C72", secondary: "#FFF5EE", accent: "#6EE7B7" },
      { id: "moon-pearl",    name: "Moonlit Pearl",   rarity: "rare",   cost: 70,  primary: "#7D8CC4", secondary: "#F8FAFC", accent: "#FDE047" },
      { id: "glacier-gem",   name: "Glacier Opal",    rarity: "rare",   cost: 80,  primary: "#2CB1BC", secondary: "#ECFEFF", accent: "#F9A8D4" },
      { id: "forest-spirit", name: "Forest Spirit",   rarity: "rare",   cost: 85,  primary: "#2F855A", secondary: "#F0FFF4", accent: "#F6AD55" },
      { id: "cotton-candy",  name: "Pastel Dream",    rarity: "rare",   cost: 95,  primary: "#EC7BB2", secondary: "#F0F9FF", accent: "#67E8F9" },
      { id: "obsidian-star", name: "Midnight Eclipse",rarity: "epic",   cost: 120, primary: "#334155", secondary: "#E2E8F0", accent: "#FBBF24" },
      { id: "royal-amethyst",name: "Royal Amethyst",  rarity: "epic",   cost: 130, primary: "#7C3AED", secondary: "#F5F3FF", accent: "#34D399" },
      { id: "shiny-nebula",  name: "★ Shiny Nebula",  rarity: "mythic", cost: 170, primary: "#8B5CF6", secondary: "#FDF2F8", accent: "#2DD4BF" },
      { id: "shiny-aurora",  name: "★ Shiny Aurora",  rarity: "mythic", cost: 185, primary: "#0EA5E9", secondary: "#FEFCE8", accent: "#F472B6" },
      { id: "shiny-solar",   name: "★ Shiny Astral",  rarity: "mythic", cost: 210, primary: "#F59E0B", secondary: "#FFFBEB", accent: "#C084FC" }
    ],
    headgear: [
      { id: "none",       name: "No Headgear",       rarity: "common", cost: 0 },
      { id: "bow",        name: "Starlight Ribbon",  rarity: "common", cost: 40 },
      { id: "flowers",    name: "Meadow Crown",      rarity: "common", cost: 50 },
      { id: "goggles",    name: "Runic Goggles",     rarity: "rare",   cost: 65 },
      { id: "wizard",     name: "Starry Wizard Hat", rarity: "rare",   cost: 85 },
      { id: "tiara",      name: "Moonlight Tiara",   rarity: "rare",   cost: 95 },
      { id: "kitsune",    name: "Spirit Mask",       rarity: "epic",   cost: 115 },
      { id: "horns",      name: "Crystal Horns",     rarity: "epic",   cost: 125 },
      { id: "crown",      name: "Astral Crown",      rarity: "epic",   cost: 145 },
      { id: "halo",       name: "★ Celestial Halo",  rarity: "mythic", cost: 180 }
    ],
    relics: [
      { id: "none",       name: "No Companion Relic", rarity: "common", cost: 0 },
      { id: "lantern",    name: "Floating Lantern",   rarity: "common", cost: 45 },
      { id: "bell",       name: "Spirit Chime",       rarity: "common", cost: 55 },
      { id: "wand",       name: "Starlight Wand",     rarity: "rare",   cost: 70 },
      { id: "grimoire",   name: "Arcane Grimoire",    rarity: "rare",   cost: 85 },
      { id: "moon-orb",   name: "Crescent Orb",       rarity: "rare",   cost: 95 },
      { id: "shield",     name: "Aegis Crystal",      rarity: "epic",   cost: 115 },
      { id: "astrolabe",  name: "Celestial Orrery",   rarity: "epic",   cost: 140 },
      { id: "star-sprite",name: "★ Mini Star Sprite", rarity: "mythic", cost: 185 }
    ],
    backdrops: [
      { id: "starlit-meadow",   name: "Starlit Meadow",    rarity: "common", cost: 0,   bg1: "#123447", bg2: "#1E6B6B", floor: "#0C2530" },
      { id: "sakura-shrine",    name: "Sakura Moon Shrine",rarity: "common", cost: 0,   bg1: "#2B193D", bg2: "#733058", floor: "#1D1029" },
      { id: "chrono-dunes",     name: "Chrono Star Dunes", rarity: "common", cost: 0,   bg1: "#33221D", bg2: "#82522B", floor: "#221612" },
      { id: "floating-islands", name: "Floating Crystal Isles", rarity: "common", cost: 0, bg1: "#142754", bg2: "#2B69A8", floor: "#0D1A3B" },
      { id: "thunder-spire",    name: "Cloud Chime Spire", rarity: "common", cost: 0,   bg1: "#191E4D", bg2: "#3F4BA8", floor: "#101336" },
      { id: "moonlit-library",  name: "Moonlit Library",   rarity: "common", cost: 0,   bg1: "#29183B", bg2: "#5C2A63", floor: "#190E26" },
      { id: "crystal-cavern",   name: "Crystal Lagoon",    rarity: "rare",   cost: 85,  bg1: "#0B2E42", bg2: "#16849E", floor: "#071E2C" },
      { id: "cosmic-void",      name: "★ Cosmic Sanctuary",rarity: "mythic", cost: 165, bg1: "#0F0C29", bg2: "#3B1D60", floor: "#09071A" }
    ]
  };

  /* ------------------------------------------------------------------------
     7. VERMONT COMMONS SCHOOL STAFF BOSS LADDER (18 REAL VCS EDUCATORS!)
        Organized into 5 Progressive Tiers with content-specific quiz banks.
     ------------------------------------------------------------------------ */
  var BOSS_TIERS = [
    { tier: 1, title: "Tier 1 · Commons Foundations",     badgesRequired: 0,  subtitle: "Start here! Master organization, reading, U.S. history, and math fundamentals." },
    { tier: 2, title: "Tier 2 · Subject Guardians",       badgesRequired: 2,  subtitle: "Earn 2 Badges to challenge VCS Science, Spanish, Logic & Studio Art faculty." },
    { tier: 3, title: "Tier 3 · Arts, Wellness & STEM",   badgesRequired: 5,  subtitle: "Earn 5 Badges to face Performing Arts, Dean of Students, Biology & Chemistry!" },
    { tier: 4, title: "Tier 4 · VCS Department Legends",  badgesRequired: 9,  subtitle: "Earn 9 Badges to battle VCS Department Chairs, Will Shield & Assistant Head!" },
    { tier: 5, title: "Final Mythic Championship",        badgesRequired: 12, subtitle: "Earn 12 Badges to challenge Head of School Dr. Dexter Mahaffey!" }
  ];

  var BOSSES = [
    /* --- TIER 1 --- */
    {
      id: "courtney",
      tier: 1,
      staffName: "Courtney Lamontagne",
      role: "Learning Specialist",
      bossTitle: "Architect of Order",
      subjectLabel: "Executive Functioning & Study Skills",
      quizTopics: ["exec"],
      quote: "Let's check your planner and chunk this challenge into clear steps!",
      element: "bio",
      level: 1,
      species: "quetzal",
      stage: 1,
      cosmetics: { palette: "mint-aurora", headgear: "goggles", relic: "grimoire", backdrop: "starlit-meadow", cardFx: "none", aura: "wisps", eyes: "starry" },
      stats: { hp: 85, power: 13, speed: 14, focus: 15 },
      skills: ["catalyst-bloom", "starforge-mend"],
      rewardXp: 70, rewardCoins: 45, badge: "Order Badge"
    },
    {
      id: "elena",
      tier: 1,
      staffName: "Elena Young",
      role: "Social Studies Instructor",
      bossTitle: "Keeper of the Archives",
      subjectLabel: "American History & Primary Sources",
      quizTopics: ["history"],
      quote: "Show me your sourcing—who wrote it, when, and why does it matter?",
      element: "chrono",
      level: 2,
      species: "sphinx",
      stage: 1,
      cosmetics: { palette: "sunlit-opal", headgear: "flowers", relic: "lantern", backdrop: "chrono-dunes", cardFx: "none", aura: "soft", eyes: "starry" },
      stats: { hp: 100, power: 15, speed: 15, focus: 17 },
      skills: ["chicago-aegis", "ceabeas-bridge"],
      rewardXp: 85, rewardCoins: 55, badge: "Archives Badge"
    },
    {
      id: "jennifer",
      tier: 1,
      staffName: "Jennifer Cohen",
      role: "English Instructor",
      bossTitle: "Oracle of Close Reading",
      subjectLabel: "Close Reading, Main Idea & Critical Lenses",
      quizTopics: ["reading"],
      quote: "Look beneath the plot—what lens reveals the hidden meaning here?",
      element: "spirit",
      level: 3,
      species: "kitsune",
      stage: 2,
      cosmetics: { palette: "sakura-fox", headgear: "tiara", relic: "wand", backdrop: "sakura-shrine", cardFx: "sakura-drift", aura: "wisps", eyes: "lunar" },
      stats: { hp: 118, power: 17, speed: 18, focus: 19 },
      skills: ["foxfire-lens", "race-barrage"],
      rewardXp: 100, rewardCoins: 65, badge: "Lens Badge"
    },
    {
      id: "linda",
      tier: 1,
      staffName: "Linda Segovia Wise",
      role: "Math Instructor",
      bossTitle: "Warden of Equations",
      subjectLabel: "Algebra, Ratios & Modeling",
      quizTopics: ["math"],
      quote: "Connect the math to the real world—and don't forget your units!",
      element: "prism",
      level: 4,
      species: "griffin",
      stage: 2,
      cosmetics: { palette: "crystal-sky", headgear: "goggles", relic: "astrolabe", backdrop: "floating-islands", cardFx: "starlight-rain", aura: "circle", eyes: "gem" },
      stats: { hp: 135, power: 20, speed: 19, focus: 18 },
      skills: ["prism-proof", "chicago-aegis"],
      rewardXp: 115, rewardCoins: 75, badge: "Equation Badge"
    },

    /* --- TIER 2 --- */
    {
      id: "kris",
      tier: 2,
      staffName: "Kris Mohlman",
      role: "Science & Math Instructor",
      bossTitle: "Titan of Earth & Data",
      subjectLabel: "Geology, Earth Science & Data",
      quizTopics: ["earth", "math"],
      quote: "Read the rock record and the graph carefully—every layer tells a story.",
      element: "bio",
      level: 6,
      species: "quetzal",
      stage: 2,
      cosmetics: { palette: "forest-spirit", headgear: "horns", relic: "shield", backdrop: "crystal-cavern", cardFx: "arcane-runes", aura: "circle", eyes: "gem" },
      stats: { hp: 165, power: 24, speed: 22, focus: 25 },
      skills: ["catalyst-bloom", "prism-proof", "aurora-drain"],
      rewardXp: 140, rewardCoins: 90, badge: "Earth Badge"
    },
    {
      id: "james",
      tier: 2,
      staffName: "James Rider",
      role: "Spanish Instructor",
      bossTitle: "Voyager of Global Voices",
      subjectLabel: "Spanish & Global Culture",
      quizTopics: ["spanish"],
      quote: "¡Vamos! Context, culture, and voice unlock every border.",
      element: "storm",
      level: 7,
      species: "thunderbird",
      stage: 2,
      cosmetics: { palette: "lavender-volt", headgear: "bow", relic: "bell", backdrop: "thunder-spire", cardFx: "lightning-surge", aura: "wisps", eyes: "starry" },
      stats: { hp: 185, power: 26, speed: 28, focus: 24 },
      skills: ["volt-echo", "fallacy-breaker"],
      rewardXp: 155, rewardCoins: 100, badge: "Voyager Badge"
    },
    {
      id: "jesse",
      tier: 2,
      staffName: "Jesse O'Malley",
      role: "Math & Exec-Func Instructor",
      bossTitle: "Engineer of Focus",
      subjectLabel: "Logic, Problem Solving & Executive Skills",
      quizTopics: ["math", "exec"],
      quote: "Debug the problem one clean step at a time—no skipping checks!",
      element: "prism",
      level: 8,
      species: "griffin",
      stage: 3,
      cosmetics: { palette: "glacier-gem", headgear: "goggles", relic: "astrolabe", backdrop: "floating-islands", cardFx: "holo-foil", aura: "circle", eyes: "oracle" },
      stats: { hp: 205, power: 29, speed: 28, focus: 27 },
      skills: ["prism-proof", "fallacy-breaker", "golden-nova"],
      rewardXp: 175, rewardCoins: 110, badge: "Systems Badge"
    },
    {
      id: "mary",
      tier: 2,
      staffName: "Mary Thompson",
      role: "Studio Art Instructor",
      bossTitle: "Artisan of the Studio",
      subjectLabel: "Visual Art, Composition & Art History",
      quizTopics: ["art"],
      quote: "Composition, contrast, and critique turn rough sketches into art!",
      element: "arcane",
      level: 9,
      species: "wyrm",
      stage: 3,
      cosmetics: { palette: "cotton-candy", headgear: "flowers", relic: "wand", backdrop: "sakura-shrine", cardFx: "aurora-prism", aura: "moons", eyes: "heart" },
      stats: { hp: 225, power: 32, speed: 26, focus: 28 },
      skills: ["starforge-mend", "race-barrage", "foxfire-lens"],
      rewardXp: 190, rewardCoins: 120, badge: "Studio Badge"
    },

    /* --- TIER 3 --- */
    {
      id: "kristin",
      tier: 3,
      staffName: "Kristin Marchilena",
      role: "Arts Chair & Performing Arts",
      bossTitle: "Maestro of Harmony",
      subjectLabel: "Music Theory & Performing Arts",
      quizTopics: ["music"],
      quote: "Listen for tempo, phrasing, and dynamics—every voice carries the ensemble!",
      element: "arcane",
      level: 11,
      species: "wyrm",
      stage: 3,
      cosmetics: { palette: "royal-amethyst", headgear: "tiara", relic: "bell", backdrop: "moonlit-library", cardFx: "starlight-rain", aura: "starfall", eyes: "starry" },
      stats: { hp: 260, power: 36, speed: 34, focus: 34 },
      skills: ["starforge-mend", "volt-echo", "aurora-drain"],
      rewardXp: 220, rewardCoins: 140, badge: "Harmony Badge"
    },
    {
      id: "tim",
      tier: 3,
      staffName: "Tim Harger",
      role: "Dean of Students & Health",
      bossTitle: "Guardian of Vitality",
      subjectLabel: "Health, Wellness, Chemistry & Leadership",
      quizTopics: ["health", "chem"],
      quote: "Balance mind, body, and community—make wise choices under pressure!",
      element: "chrono",
      level: 12,
      species: "sphinx",
      stage: 3,
      cosmetics: { palette: "obsidian-star", headgear: "crown", relic: "shield", backdrop: "chrono-dunes", cardFx: "arcane-runes", aura: "wings", eyes: "oracle" },
      stats: { hp: 285, power: 38, speed: 35, focus: 36 },
      skills: ["chicago-aegis", "catalyst-bloom", "ceabeas-bridge"],
      rewardXp: 245, rewardCoins: 155, badge: "Vitality Badge"
    },
    {
      id: "peter",
      tier: 3,
      staffName: "Peter Goff",
      role: "Science Department Chair",
      bossTitle: "Sage of Living Systems",
      subjectLabel: "Biology, Evolution & Ecology",
      quizTopics: ["bio"],
      quote: "Adapt, test your hypothesis, and respect the complexity of living ecosystems!",
      element: "bio",
      level: 13,
      species: "quetzal",
      stage: 4,
      cosmetics: { palette: "shiny-aurora", headgear: "horns", relic: "moon-orb", backdrop: "starlit-meadow", cardFx: "aurora-prism", aura: "wings", eyes: "gem" },
      stats: { hp: 315, power: 40, speed: 38, focus: 44 },
      skills: ["catalyst-bloom", "aurora-drain", "starforge-mend"],
      rewardXp: 270, rewardCoins: 170, badge: "Evolution Badge"
    },
    {
      id: "mark",
      tier: 3,
      staffName: "Mark Keegan",
      role: "Science Instructor & NHS Advisor",
      bossTitle: "Alchemist of Innovation",
      subjectLabel: "Chemistry, Labs & Engineering",
      quizTopics: ["chem"],
      quote: "Control your variables and balance the reaction—breakthroughs reward precision!",
      element: "prism",
      level: 14,
      species: "griffin",
      stage: 4,
      cosmetics: { palette: "glacier-gem", headgear: "goggles", relic: "astrolabe", backdrop: "crystal-cavern", cardFx: "lightning-surge", aura: "starfall", eyes: "gem" },
      stats: { hp: 340, power: 44, speed: 39, focus: 45 },
      skills: ["prism-proof", "golden-nova", "aurora-drain"],
      rewardXp: 295, rewardCoins: 185, badge: "Catalyst Badge"
    },

    /* --- TIER 4 --- */
    {
      id: "adriana",
      tier: 4,
      staffName: "Adriana Comtois",
      role: "World Languages Chair",
      bossTitle: "Matriarch of Languages",
      subjectLabel: "Spanish Literature, Idioms & Translation",
      quizTopics: ["spanish"],
      quote: "True fluency translates culture, nuance, and heart—not just dictionary words!",
      element: "storm",
      level: 15,
      species: "thunderbird",
      stage: 4,
      cosmetics: { palette: "shiny-nebula", headgear: "tiara", relic: "grimoire", backdrop: "thunder-spire", cardFx: "holo-foil", aura: "moons", eyes: "galaxy" },
      stats: { hp: 375, power: 47, speed: 50, focus: 46 },
      skills: ["volt-echo", "socratic-storm", "starforge-mend"],
      rewardXp: 330, rewardCoins: 205, badge: "Polyglot Badge"
    },
    {
      id: "john",
      tier: 4,
      staffName: "John Tilson",
      role: "Math & Physics Instructor",
      bossTitle: "Starweaver of Physics",
      subjectLabel: "Physics, Astronomy & Advanced Math",
      quizTopics: ["physics", "math"],
      quote: "Force, orbits, and math—follow the laws of the cosmos!",
      element: "prism",
      level: 16,
      species: "griffin",
      stage: 4,
      cosmetics: { palette: "moon-pearl", headgear: "wizard", relic: "star-sprite", backdrop: "cosmic-void", cardFx: "starlight-rain", aura: "supernova", eyes: "galaxy" },
      stats: { hp: 400, power: 52, speed: 46, focus: 50 },
      skills: ["golden-nova", "prism-proof", "socratic-storm"],
      rewardXp: 360, rewardCoins: 225, badge: "Cosmos Badge"
    },
    {
      id: "ryan",
      tier: 4,
      staffName: "Ryan Houck",
      role: "English Department Chair",
      bossTitle: "Master of Rhetoric",
      subjectLabel: "Rhetoric, Literary Analysis & Essays",
      quizTopics: ["writing", "reading"],
      quote: "Skip the plot summary—unpack the author's craft and defend your thesis!",
      element: "spirit",
      level: 17,
      species: "kitsune",
      stage: 4,
      cosmetics: { palette: "nebula-berry", headgear: "kitsune", relic: "grimoire", backdrop: "moonlit-library", cardFx: "arcane-runes", aura: "starfall", eyes: "oracle" },
      stats: { hp: 425, power: 54, speed: 51, focus: 54 },
      skills: ["foxfire-lens", "nine-tail-thesis", "race-barrage"],
      rewardXp: 390, rewardCoins: 245, badge: "Rhetoric Badge"
    },
    {
      id: "will",
      tier: 4,
      staffName: "Will Shield",
      role: "Social Studies Instructor",
      bossTitle: "Champion of Inquiry & Debate",
      subjectLabel: "Comparative C-E-A-B-E-A-S, Chicago Style, Fallacies & Debate",
      quizTopics: ["will_ss", "thinking", "writing"],
      quote: "Bring sharp questions, Chicago footnotes, zero fallacies, and deep empathy!",
      element: "chrono",
      level: 18,
      species: "sphinx",
      stage: 5,
      cosmetics: { palette: "shiny-solar", headgear: "crown", relic: "lantern", backdrop: "chrono-dunes", cardFx: "holo-foil", aura: "supernova", eyes: "oracle" },
      stats: { hp: 460, power: 58, speed: 52, focus: 58 },
      skills: ["ceabeas-bridge", "fallacy-breaker", "socratic-storm", "chicago-aegis"],
      rewardXp: 430, rewardCoins: 270, badge: "Commons Inquiry Badge"
    },
    {
      id: "jasmine",
      tier: 4,
      staffName: "Jasmine Easter",
      role: "Assistant Head of School & Math",
      bossTitle: "Grand Strategist of Logic",
      subjectLabel: "Advanced Mathematics, Proofs & Discovery",
      quizTopics: ["math", "thinking"],
      quote: "Think about HOW you learn—prove every step with joyful curiosity!",
      element: "prism",
      level: 19,
      species: "griffin",
      stage: 5,
      cosmetics: { palette: "shiny-aurora", headgear: "halo", relic: "astrolabe", backdrop: "floating-islands", cardFx: "aurora-prism", aura: "wings", eyes: "galaxy" },
      stats: { hp: 490, power: 61, speed: 56, focus: 59 },
      skills: ["golden-nova", "prism-proof", "aurora-drain", "starforge-mend"],
      rewardXp: 470, rewardCoins: 295, badge: "Strategist Badge"
    },

    /* --- TIER 5: FINAL MYTHIC BOSS --- */
    {
      id: "dexter",
      tier: 5,
      staffName: "Dr. Dexter Mahaffey",
      role: "Head of School · Final Mythic Boss",
      bossTitle: "Sovereign of the Commons",
      subjectLabel: "Global Humanities, Literature, Strategy & Leadership",
      quizTopics: ["dexter_all", "reading", "writing", "thinking", "history"],
      quote: "Awareness of the complexity of experience—ready for the ultimate match?",
      element: "arcane",
      level: 20,
      species: "wyrm",
      stage: 5,
      cosmetics: { palette: "shiny-nebula", headgear: "halo", relic: "star-sprite", backdrop: "cosmic-void", cardFx: "cosmic-nebula", aura: "supernova", eyes: "galaxy" },
      stats: { hp: 560, power: 66, speed: 60, focus: 66 },
      skills: ["mythic-capstone", "nine-tail-thesis", "socratic-storm", "starforge-mend"],
      rewardXp: 650, rewardCoins: 420, badge: "★ VCS Grand Champion"
    }
  ];

  /* ------------------------------------------------------------------------
     8. PRACTICE RIVAL PRESETS FOR CLASSMATE SPARRING
     ------------------------------------------------------------------------ */
  var PRACTICE_RIVALS = [
    {
      label: "Starlit Rival · Lumifox Lv. 3",
      pet: {
        name: "Mochi", species: "kitsune", level: 3, stage: 1,
        stats: { hp: 108, power: 24, speed: 28, focus: 26 },
        skills: ["foxfire-lens", "race-barrage"],
        cosmetics: { palette: "sakura-fox", headgear: "bow", relic: "lantern", backdrop: "sakura-shrine", cardFx: "sakura-drift", aura: "wisps", eyes: "starry" }
      }
    },
    {
      label: "Arcane Rival · Runegryph Lv. 9",
      pet: {
        name: "Nova", species: "griffin", level: 9, stage: 3,
        stats: { hp: 225, power: 46, speed: 40, focus: 41 },
        skills: ["prism-proof", "starforge-mend", "fallacy-breaker"],
        cosmetics: { palette: "crystal-sky", headgear: "wizard", relic: "astrolabe", backdrop: "floating-islands", cardFx: "holo-foil", aura: "circle", eyes: "gem" }
      }
    },
    {
      label: "Mythic Rival · Mythicwyrm Lv. 18",
      pet: {
        name: "Solstice", species: "wyrm", level: 18, stage: 5,
        stats: { hp: 465, power: 78, speed: 58, focus: 64 },
        skills: ["mythic-capstone", "ceabeas-bridge", "aurora-drain", "starforge-mend"],
        cosmetics: { palette: "shiny-nebula", headgear: "halo", relic: "star-sprite", backdrop: "cosmic-void", cardFx: "cosmic-nebula", aura: "supernova", eyes: "galaxy" }
      }
    }
  ];

  /* ------------------------------------------------------------------------
     9. CONTENT-SPECIFIC, AGE-APPROPRIATE QUIZ BANK (Grades 6–8 & 9–12)
        Covers every VCS Faculty Boss & Reading/Writing/Thinking skill!
     ------------------------------------------------------------------------ */
  var TRIAL_QUESTIONS = [
    /* ================= EXECUTIVE FUNCTIONING (Courtney / Jesse / Thinking) ================= */
    { band: "6-8", topic: "exec", group: "thinking", area: "Exec Functioning · Chunking",
      prompt: "You have a big 5-paragraph essay due next week and feel stuck starting. What is the best executive-functioning move?",
      choices: ["Break it into 10–15 minute micro-steps and launch with a 5-minute timer", "Wait until the night before for adrenaline", "Stare at the blank doc until inspiration strikes", "Write the conclusion before reading the prompt"],
      answer: 0, explain: "Task chunking shrinks overwhelm into small physical steps, and a 5-minute launch builds instant momentum." },
    { band: "6-8", topic: "exec", group: "thinking", area: "Exec Functioning · Organization",
      prompt: "Which Google Drive file name makes a 7th-grade social studies essay easiest to find later?",
      choices: ["Untitled document (9)", "essay final FINAL", "7SS_EgyptEssay_Maya", "stuff"],
      answer: 2, explain: "Consistent naming (Class_Topic_Name) lets you locate any draft in two seconds." },
    { band: "6-8", topic: "exec", group: "thinking", area: "Exec Functioning · Cornell Notes",
      prompt: "How do you study most effectively using Cornell Notes?",
      choices: ["Highlight every single line in neon yellow", "Cover the right notes column and quiz yourself aloud from left-margin questions", "Copy the exact same notes three times without thinking", "Only read the page title"],
      answer: 1, explain: "Active recall—testing yourself from memory with the answers covered—builds far stronger retention than rereading." },
    { band: "9-12", topic: "exec", group: "thinking", area: "Exec Functioning · Backward Planning",
      prompt: "When backward-planning a two-week research paper, why should you schedule a 1-day 'buffer day' right before the due date?",
      choices: ["To skip revising altogether", "To absorb unexpected delays and leave calm time for Chicago footnotes and final polish", "To start researching on that day", "Because teachers grade late papers higher"],
      answer: 1, explain: "A built-in buffer day prevents tech hiccups, missing citations, or midnight stress from derailing your final draft." },
    { band: "9-12", topic: "exec", group: "thinking", area: "Exec Functioning · Focus Blocks",
      prompt: "During a 25-minute Pomodoro focus sprint, a random unrelated thought pops into your head ('email coach'). What keeps your focus intact?",
      choices: ["Immediately open 4 tabs and send the email", "Jot it on a 'Parking Lot' sticky note in 3 seconds and finish your sprint", "Stop working for the evening", "Check social media for 10 minutes"],
      answer: 1, explain: "A Parking Lot note captures the reminder safely without breaking deep working memory." },
    { band: "9-12", topic: "exec", group: "thinking", area: "Exec Functioning · Metacognition",
      prompt: "What is the strongest metacognitive habit right BEFORE starting a major graded essay?",
      choices: ["Skip reading the rubric so you stay surprised", "Read the top column of the grading rubric and turn it into a 4-item personal checklist", "Count how many words your friend wrote", "Pick a decorative font first"],
      answer: 1, explain: "Translating the rubric into a checklist clarifies success criteria before you invest hours drafting." },

    /* ================= READING (Jennifer / Ryan / Dexter / Hub) ================= */
    { band: "6-8", topic: "reading", group: "reading", area: "Reading · Main Idea",
      prompt: "How do you turn a broad topic ('The Nile River') into a true Main Idea?",
      choices: ["Add more adjectives only", "Combine the topic with the specific point the author proves about it in one full sentence", "List five random dates", "Copy one small detail from the middle"],
      answer: 1, explain: "Main Idea = Topic + the specific point the author wants you to understand, backed by supporting details." },
    { band: "6-8", topic: "reading", group: "reading", area: "Reading · Theme vs. Topic",
      prompt: "Which of the following is a true literary THEME rather than a one-word topic?",
      choices: ["Friendship", "Courage in war", "True loyalty sometimes requires telling friends uncomfortable truths", "Chapter 4"],
      answer: 2, explain: "A theme is a complete, universal statement about life or human nature—not a single word." },
    { band: "6-8", topic: "reading", group: "reading", area: "Reading · Finding a Thesis",
      prompt: "Where do authors most often place their central thesis in an essay or op-ed, and what makes it a thesis?",
      choices: ["End of the introduction; it states a debatable claim + line of reasoning", "In the bibliography; it lists page numbers", "In a caption; it states an undisputed date", "Anywhere there is a quote"],
      answer: 0, explain: "A thesis anchors the end of the intro (and echoes in the conclusion) with an arguable claim someone could reasonably debate." },
    { band: "6-8", topic: "reading", group: "reading", area: "Reading · Historical Lens",
      prompt: "When reading a novel through a Historical/Contextual Lens, what key distinction must you make?",
      choices: ["Only check the author's birthday", "Consider both when the story is SET and the real-world events happening when the author WROTE it", "Ignore the historical era completely", "Judge every character strictly by modern slang"],
      answer: 1, explain: "For example, 'The Crucible' is set in 1692 Salem, yet was written in 1953 to critique McCarthyism." },
    { band: "9-12", topic: "reading", group: "reading", area: "Reading · Economic/Marxist Lens",
      prompt: "Which question best belongs to analyzing a text through an Economic / Class (Marxist) Critical Lens?",
      choices: ["How many metaphors appear in Chapter 2?", "Who controls wealth, property, and labor—and how does class power limit characters' choices?", "What rhyme scheme does the poem use?", "How tall is the main character?"],
      answer: 1, explain: "An economic/class lens investigates resource ownership, labor, and how socioeconomic systems shape power." },
    { band: "9-12", topic: "reading", group: "reading", area: "Reading · Gender & Race Lenses",
      prompt: "When applying a Gender or Race & Power critical lens to a historical source, what are you examining?",
      choices: ["Only spelling errors", "Whose voice is treated as 'default,' how laws/norms shape power, and how marginalized people exercise agency", "Only the length of sentences", "Whether the author used footnotes"],
      answer: 1, explain: "Critical lenses uncover structural power, representation, silencing, and agency within texts." },
    { band: "9-12", topic: "reading", group: "reading", area: "Reading · Postcolonial Lens",
      prompt: "Reading Chinua Achebe's 'Things Fall Apart' through a Postcolonial Lens draws attention to what ending shift?",
      choices: ["The sudden shift to the British District Commissioner reducing Okonkwo's rich life to a single colonial paragraph", "The number of yams harvested in Chapter 1", "The font size of the book cover", "The weather forecast in Europe"],
      answer: 0, explain: "Postcolonial analysis examines who holds the power to narrate history and how indigenous voices write back against erasure." },
    { band: "9-12", topic: "reading", group: "reading", area: "Reading · Lateral Reading",
      prompt: "You land on an unfamiliar website making a bold political claim. What does 'Lateral Reading' tell you to do first?",
      choices: ["Read the site's own 'About Us' page three times", "Open a new browser tab to check who funds the site and what independent experts say about it", "Trust it if the website design looks modern", "Share it immediately"],
      answer: 1, explain: "Fact-checkers leave an unfamiliar page right away to verify its reputation via outside independent sources." },

    /* ================= WRITING & CHICAGO STYLE (Ryan / Will / Hub) ================= */
    { band: "6-8", topic: "writing", group: "writing", area: "Writing · RACE Formula",
      prompt: "In the RACE paragraph formula (Restate, Answer, Cite, Explain), which part should usually be the LONGEST?",
      choices: ["Restate", "Cite (copying a giant paragraph)", "Explain — showing in your own words how the evidence proves your answer", "The title"],
      answer: 2, explain: "Your explanation/analysis connects the cited proof back to your answer—quotes never speak for themselves." },
    { band: "6-8", topic: "writing", group: "writing", area: "Writing · CER Structure",
      prompt: "In CER writing (Claim, Evidence, Reasoning), what is the exact job of the 'Reasoning' sentence?",
      choices: ["Repeat the quote word for word", "Explain the logical bridge—HOW and WHY the evidence proves the claim", "Introduce an unrelated fact", "List the bibliography"],
      answer: 1, explain: "Reasoning explains the mechanism or logic linking your concrete evidence to your claim." },
    { band: "6-8", topic: "writing", group: "writing", area: "Writing · VCS Chicago Format",
      prompt: "Where does a Chicago Style footnote superscript number go in a Google Doc sentence?",
      choices: ["Before the first word of the sentence", "Right AFTER the period (or closing quotation mark) using Insert → Footnote", "Typed manually as a regular number in parentheses", "In the header"],
      answer: 1, explain: "In Chicago Style, insert footnotes automatically right after the ending punctuation—never hand-number them." },
    { band: "6-8", topic: "writing", group: "writing", area: "Writing · Avoiding Quote Bombs",
      prompt: "What is a 'quote bomb' and how do you fix it?",
      choices: ["A quote dropped alone as its own sentence; fix it by introducing the speaker and weaving a short phrase into your own sentence", "Using a short 4-word quote", "Citing a book with a footnote", "Summarizing a chapter"],
      answer: 0, explain: "Weaving micro-quotes smoothly into your own grammar keeps your analytical voice in charge." },
    { band: "6-8", topic: "writing", group: "writing", area: "Writing · 5-Paragraph Essays",
      prompt: "What is the key structural difference between an Informative 5-paragraph essay and an Argumentative 5-paragraph essay?",
      choices: ["Informative essays have 10 paragraphs", "Informative essays objectively explain subtopics; Argumentative essays defend a debatable thesis AND refute a counterclaim", "Argumentative essays never use evidence", "Informative essays cannot have a thesis"],
      answer: 1, explain: "Argumentative essays take a defensible stance on a debatable issue and directly test opposing counterclaims." },
    { band: "9-12", topic: "writing", group: "writing", area: "Writing · VCS C-E-A-B-E-A-S",
      prompt: "In VCS's comparative paragraph formula C-E-A-B-E-A-S, what do the 'B' and final 'S' stand for?",
      choices: ["Background and Summary", "Bridge (comparative pivot between Subject A and B) and Synthesis ('So What?' zoom-out)", "Bibliography and Style", "Brainstorm and Spellcheck"],
      answer: 1, explain: "The Bridge directly links A and B, and Synthesis zooms out to explain what the comparison reveals overall." },
    { band: "9-12", topic: "writing", group: "writing", area: "Writing · VCS Chicago Citations",
      prompt: "Which footnote correctly follows VCS Chicago Style for an online article?",
      choices: ["Lepore, Jill. (2022). The Constitution.", "Jill Lepore, \"The Meaning of the Constitution,\" The New Yorker, October 12, 2022, https://www.newyorker.com/...", "(Lepore 2022, p. 4)", "The New Yorker - Jill Lepore - Link"],
      answer: 1, explain: "Chicago footnotes use First Last, \"Article Title,\" *Publication/Website*, Date, URL—separated by commas." },
    { band: "9-12", topic: "writing", group: "writing", area: "Writing · Footnotes vs. Bibliography",
      prompt: "In Chicago Style, how does a Footnote differ from a Bibliography entry?",
      choices: ["They are 100% identical", "Footnotes use First Last with commas for exact evidence lines; Bibliographies list Last, First with periods for all consulted sources", "Bibliographies go at the bottom of every page", "Footnotes never include page numbers"],
      answer: 1, explain: "Footnotes point to exact moments of evidence (First Last, commas); Bibliographies alphabetize all consulted sources (Last, First, periods)." },
    { band: "9-12", topic: "writing", group: "writing", area: "Writing · Summary vs. Analysis",
      prompt: "Which sentence demonstrates strong literary/historical ANALYSIS rather than surface summary?",
      choices: ["First Douglass learned letters, then he traded bread for reading help.", "By trading scarce bread for reading lessons, Douglass exposes literacy as the foundational weapon of mental emancipation.", "Douglass wrote an autobiography in 1845.", "Chapter 7 is five pages long."],
      answer: 1, explain: "Analysis uses strong analytical verbs ('exposes', 'reveals', 'underscores') to unpack meaning and significance." },

    /* ================= WILL SHIELD / SOCIAL STUDIES & THINKING (Fallacies, Debate, Routines) ================= */
    { band: "6-8", topic: "will_ss", group: "thinking", area: "Fallacies · Ad Hominem & Straw Man",
      prompt: "'Don't listen to Alex's recycling proposal—he forgot his lunchbox yesterday!' Which logical fallacy is this?",
      choices: ["Ad Hominem (attacking the person instead of their argument)", "Slippery Slope", "Post Hoc", "Circular Reasoning"],
      answer: 0, explain: "Ad Hominem attacks someone's character or unrelated traits instead of addressing their actual claim." },
    { band: "6-8", topic: "will_ss", group: "thinking", area: "Fallacies · False Dilemma",
      prompt: "'Either we ban all homework forever or students will be miserable robots!' Which fallacy is hiding here?",
      choices: ["Bandwagon", "False Dilemma (forcing only two extreme options)", "Red Herring", "Appeal to Authority"],
      answer: 1, explain: "False Dilemma hides practical middle options (like purposeful, time-capped homework)." },
    { band: "6-8", topic: "will_ss", group: "thinking", area: "Thinking Routines · See-Think-Wonder",
      prompt: "In the 'See – Think – Wonder' thinking routine, why must you finish 'See' BEFORE jumping to 'Think'?",
      choices: ["To rush through the image faster", "Recording concrete observable details first stops hasty assumptions and uncovers hidden clues", "Because 'Think' doesn't use evidence", "To skip asking questions"],
      answer: 1, explain: "Separating pure observation ('See') from interpretation ('Think') trains sharper historical and visual analysis." },
    { band: "6-8", topic: "will_ss", group: "thinking", area: "Discussion · Costa's Levels",
      prompt: "Which question is a Costa's Level 3 question that will spark a great Socratic Seminar?",
      choices: ["What year was the Constitution signed?", "Who was the first president?", "To what extent should free speech protect speech that spreads harmful misinformation?", "How many articles are in the document?"],
      answer: 2, explain: "Level 3 questions invite evaluation, ethics, and evidence-backed debate beyond a single factual lookup." },
    { band: "9-12", topic: "will_ss", group: "thinking", area: "Fallacies · Post Hoc & Hasty Gen.",
      prompt: "A politician says: 'Two weeks after my opponent took office, gas prices rose—clearly they caused it!' Which fallacy is this?",
      choices: ["Post Hoc Ergo Propter Hoc (assuming sequence equals causation)", "Straw Man", "Tu Quoque", "Bandwagon"],
      answer: 0, explain: "Post Hoc confuses chronological sequence or correlation with proven cause and effect." },
    { band: "9-12", topic: "will_ss", group: "thinking", area: "Fallacies · Tu Quoque & Red Herring",
      prompt: "During a debate on factory emissions, Speaker B replies: 'Why should we listen to you when your town has traffic jams too?' This is:",
      choices: ["Tu Quoque ('You Too' / Whataboutism)", "Slippery Slope", "False Analogy", "Deductive Proof"],
      answer: 0, explain: "Tu Quoque deflects criticism by accusing the critic of hypocrisy instead of answering the claim itself." },
    { band: "9-12", topic: "will_ss", group: "thinking", area: "Debate · Cross-Examination",
      prompt: "What makes a cross-examination question genuinely effective in a formal debate?",
      choices: ["Giving a 2-minute speech with a question mark at the end", "Asking a crisp 1-sentence question that tests a key definition, assumption, or trade-off", "Interrupting your opponent mid-word", "Asking trivial date trivia"],
      answer: 1, explain: "Short, targeted cross-ex questions expose hidden assumptions and force opponents to weigh real trade-offs." },
    { band: "9-12", topic: "will_ss", group: "thinking", area: "Thinking Routines · Tug-of-War",
      prompt: "How does the 'Tug-of-War' thinking routine help you write a stronger argumentative essay?",
      choices: ["It deletes the opposing viewpoint", "It ranks the strongest evidence pulling on BOTH sides of a dilemma so you can steel-man and outweigh the strongest counter-tug", "It only lists definitions", "It replaces citations"],
      answer: 1, explain: "Mapping and ranking competing 'tugs' builds nuance and prepares powerful counterclaims and rebuttals." },
    { band: "6-8", topic: "thinking", group: "thinking", area: "Thinking · Circle of Viewpoints",
      prompt: "What is the main purpose of the 'Circle of Viewpoints' routine in Social Studies?",
      choices: ["To prove only one group mattered", "To examine a historical event from multiple stakeholders' perspectives, values, and stakes", "To memorize capitals", "To pick who won a race"],
      answer: 1, explain: "Circle of Viewpoints builds historical empathy by surfacing what different groups noticed, feared, and wanted." },
    { band: "9-12", topic: "thinking", group: "thinking", area: "Thinking · Socratic & Devil's Advocate",
      prompt: "Everyone in your Harkness discussion agrees within 3 minutes and the room goes quiet. What is the strongest facilitator question?",
      choices: ["'Are we done early?'", "'To test our consensus, what would the strongest thoughtful critic argue using evidence from page 6?'", "'Who likes pizza?'", "'Let's repeat the same point again.'"],
      answer: 1, explain: "A text-anchored Devil's Advocate prompt breaks groupthink and deepens critical inquiry." },

    /* ================= AMERICAN & WORLD HISTORY (Elena / Will / Dexter) ================= */
    { band: "6-8", topic: "history", group: "history", area: "History · SOAPSTone Sourcing",
      prompt: "In SOAPSTone primary source analysis, why is knowing the 'Audience' so important?",
      choices: ["It tells you how many pages the book has", "Authors tailor tone, details, and omissions differently for a private diary vs. a public speech", "It only matters in math", "Audience never affects reliability"],
      answer: 1, explain: "A politician addressing voters has very different motives and framing than a soldier writing a private letter home." },
    { band: "6-8", topic: "history", group: "history", area: "History · U.S. Civics",
      prompt: "Why did the framers of the U.S. Constitution build 'Checks and Balances' across three branches?",
      choices: ["So one branch could rule without limits", "To prevent any single branch from concentrating unchecked power", "To eliminate state governments", "To slow down mail delivery"],
      answer: 1, explain: "Legislative, executive, and judicial checks ensure each branch can limit overreach by the others." },
    { band: "6-8", topic: "history", group: "history", area: "History · Primary vs. Secondary",
      prompt: "Which item is a PRIMARY source for studying the 1963 March on Washington?",
      choices: ["A 2024 textbook chapter", "A 1963 newsreel and eyewitness letter written by a marcher that week", "An encyclopedia article from 2018", "A modern movie trailer"],
      answer: 1, explain: "Primary sources are direct firsthand artifacts or accounts created during the historical period being studied." },
    { band: "9-12", topic: "history", group: "history", area: "History · Reconstruction & CCOT",
      prompt: "Analyzing Reconstruction (1865–1877) through CCOT (Continuity & Change Over Time) highlights what major tension?",
      choices: ["Zero laws changed after the Civil War", "Constitutional amendments (13th–15th) created sweeping legal change, yet Jim Crow and sharecropping preserved economic/racial hierarchies", "Only northern factories were affected", "Reconstruction lasted 100 years"],
      answer: 1, explain: "CCOT tracks both genuine constitutional breakthroughs and structural continuities beneath formal reform." },
    { band: "9-12", topic: "history", group: "history", area: "History · Causation",
      prompt: "How do historians distinguish a long-term structural cause from an immediate catalyst?",
      choices: ["Structural causes build underlying pressure over years; a catalyst sparks the sudden crisis", "Catalysts always happen decades earlier", "They mean the exact same thing", "Structural causes are always single speeches"],
      answer: 0, explain: "For instance, alliance systems and nationalism were structural causes of WWI; the 1914 assassination was the catalyst." },
    { band: "9-12", topic: "history", group: "history", area: "History · Corroboration",
      prompt: "Two eyewitness letters from the same 1770 Boston clash contradict each other on who fired first. What should a historian do?",
      choices: ["Throw both away", "Corroborate against trial testimonies, maps, and other independent accounts while weighing each writer's bias", "Pick the longer letter", "Assume both are lying about everything"],
      answer: 1, explain: "Corroboration cross-checks multiple accounts alongside each author's perspective and stakes." },

    /* ================= MATHEMATICS (Linda / Jesse / Jasmine / John) ================= */
    { band: "6-8", topic: "math", group: "math", area: "Math · Equations",
      prompt: "Solve for x:  4x - 7 = 21",
      choices: ["x = 3.5", "x = 7", "x = 14", "x = 28"],
      answer: 1, explain: "Add 7 to both sides (4x = 28), then divide by 4 to get x = 7. Check: 4(7) - 7 = 21!" },
    { band: "6-8", topic: "math", group: "math", area: "Math · Unit Rate & Ratios",
      prompt: "A cyclist rides 36 miles in 3 hours at a constant pace. What is the unit rate?",
      choices: ["9 miles per hour", "12 miles per hour", "39 miles per hour", "108 miles per hour"],
      answer: 1, explain: "Divide 36 miles by 3 hours to find the distance per 1 hour: 12 miles/hour." },
    { band: "6-8", topic: "math", group: "math", area: "Math · Percentages",
      prompt: "A backpack originally costs $50 and is 20% off. What is the sale price?",
      choices: ["$30", "$40", "$45", "$60"],
      answer: 1, explain: "20% of $50 is $10, and $50 - $10 = $40." },
    { band: "9-12", topic: "math", group: "math", area: "Math · Linear Functions",
      prompt: "In the model y = 15x + 40 representing club savings (y) after x weeks, what do 15 and 40 mean?",
      choices: ["$40 saved per week starting at $15", "$15 added each week starting from an initial balance of $40", "Total of $55 forever", "Slope is 40"],
      answer: 1, explain: "Slope m = 15 is the weekly rate of change; y-intercept b = 40 is the starting value at week 0." },
    { band: "9-12", topic: "math", group: "math", area: "Math · Counterexamples",
      prompt: "What proves the statement 'For all real numbers x, x² > x' is FALSE?",
      choices: ["Testing x = 10", "Providing a single counterexample such as x = 0.5 (since 0.25 < 0.5) or x = 1", "Graphing only positive integers", "Assuming it is true"],
      answer: 1, explain: "A single valid counterexample immediately disproves any universal 'for all' mathematical claim." },
    { band: "9-12", topic: "math", group: "math", area: "Math · Exponential vs. Linear",
      prompt: "A population doubles every 4 years. Which function family models this growth?",
      choices: ["Linear (constant addition)", "Exponential (constant multiplicative factor)", "Constant horizontal line", "Inverse proportion"],
      answer: 1, explain: "Repeatedly multiplying by a constant factor (×2) is the hallmark of exponential growth." },

    /* ================= EARTH SCIENCE / GEOLOGY (Kris) ================= */
    { band: "6-8", topic: "earth", group: "science", area: "Earth Science · Plate Tectonics",
      prompt: "What drives the slow movement of Earth's tectonic plates across the globe?",
      choices: ["Ocean tides", "Convection currents of heat rising and sinking inside Earth's mantle", "Wind storms", "Moonlight"],
      answer: 1, explain: "Thermal convection in the semi-plastic mantle continuously pushes and pulls tectonic plates." },
    { band: "6-8", topic: "earth", group: "science", area: "Earth Science · Rock Cycle",
      prompt: "Which type of rock forms when layers of sand, mud, and shells are compacted and cemented over millions of years?",
      choices: ["Igneous rock", "Sedimentary rock", "Metamorphic rock", "Basalt lava"],
      answer: 1, explain: "Sedimentary rocks form through deposition, compaction, and cementation—and often preserve fossils!" },
    { band: "9-12", topic: "earth", group: "science", area: "Earth Science · Climate & Carbon",
      prompt: "Why do scientists analyze air bubbles trapped inside ancient Antarctic ice cores?",
      choices: ["To find liquid oil", "They preserve direct samples of past atmospheric CO₂ and temperature proxies over hundreds of thousands of years", "To measure modern rainfall only", "Because ice never melts"],
      answer: 1, explain: "Trapped ancient air bubbles give climate scientists a direct timeline of greenhouse gases and climate shifts." },
    { band: "9-12", topic: "earth", group: "science", area: "Earth Science · Superposition",
      prompt: "In an undisturbed sequence of sedimentary rock strata, where are the OLDEST rock layers located?",
      choices: ["At the very top", "At the bottom (Law of Superposition)", "Only in the middle", "Randomly scattered"],
      answer: 1, explain: "The Law of Superposition states that younger sediments deposit on top of older underlying layers." },

    /* ================= BIOLOGY & ECOLOGY (Peter) ================= */
    { band: "6-8", topic: "bio", group: "science", area: "Biology · Ecosystems",
      prompt: "In a Vermont forest food web, what essential role do fungi and bacteria play as decomposers?",
      choices: ["They block sunlight", "They break down dead organisms and recycle vital nutrients back into the soil", "They only hunt apex predators", "They produce plastic"],
      answer: 1, explain: "Decomposers close the nutrient cycle so plants (producers) can keep growing." },
    { band: "6-8", topic: "bio", group: "science", area: "Biology · Cells",
      prompt: "Which organelle converts glucose into usable cellular energy (ATP) through cellular respiration?",
      choices: ["Cell wall", "Mitochondria", "Vacuole", "Ribosome"],
      answer: 1, explain: "Mitochondria break down sugar with oxygen to generate ATP energy for the cell." },
    { band: "9-12", topic: "bio", group: "science", area: "Biology · Natural Selection",
      prompt: "Which condition is REQUIRED for natural selection to cause evolutionary change in a population?",
      choices: ["Every individual must be genetically identical", "Heritable genetic variation exists AND some traits confer higher survival/reproductive success in that environment", "Organisms choose to mutate on purpose", "Zero predators exist"],
      answer: 1, explain: "Natural selection acts on existing heritable variation—organisms do not intentionally evolve traits on demand." },
    { band: "9-12", topic: "bio", group: "science", area: "Biology · Homeostasis",
      prompt: "When blood sugar rises after a meal, insulin signals cells to absorb glucose until levels normalize. This is an example of:",
      choices: ["Negative feedback maintaining homeostasis", "Positive runaway feedback", "Photosynthesis", "Mitosis"],
      answer: 0, explain: "Negative feedback loops counteract changes to keep internal conditions within a healthy set range." },

    /* ================= CHEMISTRY & ENGINEERING (Mark / Tim) ================= */
    { band: "6-8", topic: "chem", group: "science", area: "Chemistry · Matter",
      prompt: "In a sealed jar, vinegar and baking soda react to produce bubbles of CO₂ gas. What happens to the total mass of the sealed jar?",
      choices: ["It doubles", "It stays the exact same (Conservation of Mass)", "It drops to zero", "Atoms vanish"],
      answer: 1, explain: "In a closed system, atoms rearrange into new molecules—matter is neither created nor destroyed." },
    { band: "6-8", topic: "chem", group: "science", area: "Chemistry · Variables",
      prompt: "You test whether water temperature affects how fast salt dissolves. What must you keep CONSTANT as controlled variables?",
      choices: ["Water temperature", "Amount of salt, volume of water, and stirring speed", "The dissolving time", "Nothing needs controlling"],
      answer: 1, explain: "Controlling all factors except the independent variable ensures a fair, trustworthy experiment." },
    { band: "9-12", topic: "chem", group: "science", area: "Chemistry · Reactions & Catalysts",
      prompt: "How does a catalyst (or biological enzyme) speed up a chemical reaction?",
      choices: ["By getting completely destroyed immediately", "By lowering the activation energy needed for reactants to form products", "By turning solids into vacuum", "By breaking conservation of mass"],
      answer: 1, explain: "Catalysts provide an alternate pathway with lower activation energy without being consumed in the overall reaction." },
    { band: "9-12", topic: "chem", group: "science", area: "Chemistry · Bonding",
      prompt: "What is the key difference between an ionic bond (like NaCl) and a covalent bond (like H₂O)?",
      choices: ["Ionic bonds transfer electrons forming attracted ions; covalent bonds share pairs of valence electrons", "Covalent bonds only form in metals", "Ionic bonds never dissolve in water", "They are identical"],
      answer: 0, explain: "Electron transfer creates opposite charges (ionic), while electron sharing stabilizes nonmetal atoms (covalent)." },

    /* ================= PHYSICS & ASTRONOMY (John) ================= */
    { band: "6-8", topic: "physics", group: "science", area: "Physics · Forces & Motion",
      prompt: "According to Newton's First Law (Inertia), an object sliding across frictionless ice with no outside force acting on it will:",
      choices: ["Stop immediately", "Keep moving at the same speed in a straight line", "Reverse direction", "Float upward"],
      answer: 1, explain: "Objects maintain constant velocity unless acted upon by an unbalanced external force." },
    { band: "6-8", topic: "physics", group: "science", area: "Astronomy · Seasons",
      prompt: "What actually causes Vermont's four distinct seasons?",
      choices: ["Earth getting much closer to the Sun in July", "Earth's 23.5° axial tilt changing the angle and hours of sunlight as Earth orbits the Sun", "The Moon blocking heat", "Solar flares"],
      answer: 1, explain: "Earth's axial tilt directs more concentrated sunlight onto the Northern Hemisphere in summer and shallower rays in winter." },
    { band: "9-12", topic: "physics", group: "science", area: "Physics · Newton's Second Law",
      prompt: "If you apply the same net force F to two carts—one with mass m and one with mass 2m—how do their accelerations compare?",
      choices: ["The heavier 2m cart accelerates at half the rate (a = F/m)", "The heavier cart accelerates twice as fast", "Both have zero acceleration", "Mass doesn't affect acceleration"],
      answer: 0, explain: "Since F = ma, acceleration a = F/m is inversely proportional to mass." },
    { band: "9-12", topic: "physics", group: "science", area: "Astronomy · Light-Years",
      prompt: "What does a 'light-year' actually measure in astronomy?",
      choices: ["A unit of time equal to 100 years", "The distance light travels in a vacuum in one Earth year (~9.46 trillion km)", "The brightness of a star", "The mass of a galaxy"],
      answer: 1, explain: "A light-year measures vast astronomical DISTANCE—when we view a star 50 light-years away, we see it as it was 50 years ago." },

    /* ================= SPANISH & WORLD LANGUAGES (James / Adriana) ================= */
    { band: "6-8", topic: "spanish", group: "spanish", area: "Spanish · Essential Communication",
      prompt: "You want to politely ask a classmate in Spanish: 'Can you help me, please?' Which phrase works best?",
      choices: ["¿Dónde está la biblioteca?", "¿Puedes ayudarme, por favor?", "Tengo mucha hambre.", "Hasta mañana."],
      answer: 1, explain: "'¿Puedes ayudarme, por favor?' politely asks 'Can you help me, please?'" },
    { band: "6-8", topic: "spanish", group: "spanish", area: "Spanish · Cognates & Context",
      prompt: "What is a 'false cognate' (falso amigo) in Spanish—like 'embarazada' or 'actualmente'?",
      choices: ["A word that looks similar to an English word but actually means something totally different", "A word spelled backwards", "A verb with no subject", "A punctuation mark"],
      answer: 0, explain: "Careful! 'Actualmente' means 'currently' (not 'actually'), and 'asistir' means 'to attend' (not 'assist')." },
    { band: "6-8", topic: "spanish", group: "spanish", area: "Spanish · Ser vs. Estar",
      prompt: "Which sentence correctly uses ESTAR for a temporary feeling or location?",
      choices: ["Ella es en la escuela.", "Estoy muy contento hoy.", "Somos cansados ahora.", "La clase es cerca del lago."],
      answer: 1, explain: "Remember PLACE/FEELINGS for 'estar' (Estoy contento = I am happy today) vs. permanent identity/origin for 'ser'." },
    { band: "9-12", topic: "spanish", group: "spanish", area: "Spanish · Register (Tú vs. Usted)",
      prompt: "When interviewing an elder community leader in Peru or Spain, why would you choose 'usted' over 'tú'?",
      choices: ["'Usted' is only used in plural", "'Usted' conveys formal respect and social register appropriate for unfamiliar elders or formal contexts", "'Tú' is grammatically incorrect in questions", "They carry identical social tone everywhere"],
      answer: 1, explain: "Matching formal vs. informal register shows cultural fluency and respect." },
    { band: "9-12", topic: "spanish", group: "spanish", area: "Spanish · Preterite vs. Imperfect",
      prompt: "When narrating a story in Spanish, how do the Preterite and Imperfect tenses work together?",
      choices: ["Imperfect sets ongoing background/habits ('estaba lloviendo'); Preterite marks completed interrupting actions ('sonó el teléfono')", "Preterite is only for the future", "Imperfect only describes completed one-time events", "They are interchangeable"],
      answer: 0, explain: "Think of Imperfect as the stage scenery and Preterite as the completed plot action!" },
    { band: "9-12", topic: "spanish", group: "spanish", area: "World Languages · Idiomatic Translation",
      prompt: "The Spanish idiom 'tomar el pelo' literally means 'to take the hair,' yet means 'to pull someone's leg / tease.' What does this teach translators?",
      choices: ["Always translate word-for-word literally", "Translate cultural meaning and idiom rather than literal individual words", "Skip idioms completely", "Invent random words"],
      answer: 1, explain: "Strong translation captures cultural meaning, tone, and equivalent expression in the target language." },

    /* ================= VISUAL ART, MUSIC & HEALTH (Mary / Kristin / Tim) ================= */
    { band: "6-8", topic: "art", group: "arts", area: "Visual Art · Composition",
      prompt: "How does 'contrast' (light vs. dark, complementary colors, or scale) strengthen an artwork?",
      choices: ["It hides the focal point", "It draws the viewer's eye immediately to the focal point and creates visual energy", "It makes everything blend into flat gray", "It only works in sculptures"],
      answer: 1, explain: "Strong value or color contrast guides the viewer's gaze and clarifies visual hierarchy." },
    { band: "9-12", topic: "art", group: "arts", area: "Visual Art · Critique",
      prompt: "In a studio art critique, what makes feedback genuinely constructive for a fellow artist?",
      choices: ["Saying 'It's nice' with no details", "Naming a specific visual choice that works well AND suggesting one concrete compositional improvement tied to their intent", "Redrawing their canvas for them", "Critiquing their personality"],
      answer: 1, explain: "Specific, goal-aligned critique honors the artist's vision while giving actionable next steps." },
    { band: "6-8", topic: "music", group: "arts", area: "Music · Dynamics & Expression",
      prompt: "In sheet music, what does a 'crescendo' marking (<) instruct performers to do?",
      choices: ["Stop playing immediately", "Gradually grow louder to build musical intensity", "Play twice as fast", "Switch instruments"],
      answer: 1, explain: "Dynamics like piano (soft), forte (loud), and crescendo shape emotional storytelling in music." },
    { band: "9-12", topic: "music", group: "arts", area: "Performing Arts · Ensemble Balance",
      prompt: "In a choir or chamber ensemble, why is 'active listening' just as important as reading your own part accurately?",
      choices: ["Because pitch, phrasing, breathing, and dynamic blend depend on adjusting in real time to the voices around you", "So you can sing louder than everyone else", "To ignore tempo changes", "It only matters for soloists"],
      answer: 0, explain: "True musicality emerges when individual technique aligns with collective listening and blend." },
    { band: "6-8", topic: "health", group: "arts", area: "Health · Sleep & Focus",
      prompt: "Why do health scientists recommend keeping glowing screens out of bed 30–60 minutes before sleep?",
      choices: ["Screens make pillows heavy", "Blue light and alerting notifications delay melatonin release, cutting deep restorative sleep needed for memory and mood", "Sleep doesn't affect learning", "Only toddlers need sleep"],
      answer: 1, explain: "Consistent, screen-free wind-down protects REM and deep sleep—when the brain consolidates learning." },
    { band: "9-12", topic: "health", group: "arts", area: "Health · Stress & Resilience",
      prompt: "What is the key difference between healthy 'eustress' and chronic unmanaged stress?",
      choices: ["All stress is identical", "Short-term challenge with recovery fuels growth (eustress), whereas constant stress without rest/coping drains focus and immunity", "Ignoring emotions removes stress", "Only athletes experience stress"],
      answer: 1, explain: "Balancing challenge with sleep, movement, boundaries, and support turns pressure into sustainable resilience." },

    /* ================= DR. DEXTER MAHAFFEY (Head of School · Final Mythic Boss) ================= */
    { band: "6-8", topic: "dexter_all", group: "reading", area: "Head of School · Complexity & Empathy",
      prompt: "Chinua Achebe wrote: 'What you want to do as a teacher is to make people aware of the complexity of experience.' How do you show that in your writing?",
      choices: ["Pretend every historical issue has one simple cartoon villain", "Examine multiple perspectives, evidence, and trade-offs instead of settling for stereotypes", "Only write one-sentence answers", "Ignore opposing evidence"],
      answer: 1, explain: "Embracing complexity means listening across perspectives and grounding nuanced arguments in rich evidence." },
    { band: "9-12", topic: "dexter_all", group: "thinking", area: "Head of School · Strategy & Synthesis",
      prompt: "Like great strategy games (Go or Magic) and great essays, what separates a novice move from a Grandmaster move?",
      choices: ["Reacting blindly to only the single step right in front of you", "Anticipating counter-moves, connecting long-term patterns across the whole board, and adapting with discipline", "Making random guesses fast", "Refusing to revise your plan"],
      answer: 1, explain: "Mastery in both strategy and scholarship means reading the whole system, anticipating counterarguments, and synthesizing clearly!" }
  ];

  /* ------------------------------------------------------------------------
     10. 7-DAY DAILY CHECK-IN REWARDS, DAILY QUESTS & RANDOM NAMES
     ------------------------------------------------------------------------ */
  var DAILY_REWARDS = [
    { day: 1, icon: "🪙", label: "+50 Coins",              coins: 50,  xp: 20,  shields: 0, chests: 0, mythicChest: false },
    { day: 2, icon: "🛡", label: "+75 Coins & Shield",     coins: 75,  xp: 30,  shields: 1, chests: 0, mythicChest: false },
    { day: 3, icon: "✨", label: "+100 Coins & 60 XP",     coins: 100, xp: 60,  shields: 0, chests: 0, mythicChest: false },
    { day: 4, icon: "🎁", label: "Free Chest + 50c",       coins: 50,  xp: 40,  shields: 0, chests: 1, mythicChest: false },
    { day: 5, icon: "⚡", label: "+150 Coins & 100 XP",    coins: 150, xp: 100, shields: 0, chests: 0, mythicChest: false },
    { day: 6, icon: "🎁", label: "Free Chest + 2 Shields", coins: 75,  xp: 60,  shields: 2, chests: 1, mythicChest: false },
    { day: 7, icon: "👑", label: "MYTHIC CHEST + 250c!",   coins: 250, xp: 150, shields: 1, chests: 0, mythicChest: true  }
  ];

  var DAILY_QUESTS = [
    { id: "quiz3",  icon: "⚡", title: "Answer 3 Quiz Questions", target: 3, coins: 60, xp: 45, shields: 0, actionTab: "quiz",  cta: "Go to Quiz" },
    { id: "boss1",  icon: "⚔",  title: "Battle 1 VCS Staff Boss", target: 1, coins: 85, xp: 55, shields: 0, actionTab: "arena", cta: "Go to Arena" },
    { id: "bond5",  icon: "♥",  title: "Pet Your Companion 5x",   target: 5, coins: 45, xp: 25, shields: 1, actionTab: "pet",   cta: "Tap Pet" }
  ];

  var RANDOM_NAMES = [
    "Mochi", "Luna", "Nova", "Pip", "Kiri", "Ember", "Boba", "Starry",
    "Zephyr", "Clover", "Pebble", "Auri", "Maple", "Lumi", "Sora", "Nori",
    "Echo", "Sunny", "Wisp", "Yuzu"
  ];

  /* ------------------------------------------------------------------------
     11. ADVANCED BEHAVIORAL MECHANICS: SHAPING & TOKEN ECONOMY CATALOG
     ------------------------------------------------------------------------ */
  var SHAPING_STEPS = [
    {
      id: "hatch_first",
      step: 1,
      icon: "🐣",
      title: "Step 1: Hatch Your First Companion",
      hint: "Every journey begins with a single step — claim your welcome starter reward!",
      rewardLabel: "+25 Coins · +3 ✨ Stardust",
      coins: 25, xp: 15, hearts: 0, stardust: 3, bp: 0, chests: 0,
      actionTab: "pet", cta: "Ready!"
    },
    {
      id: "first_care",
      step: 2,
      icon: "🍎",
      title: "Step 2: Care Basics (Feed or Wash)",
      hint: "Use 🍎 Feed or 🫧 Wash under your pet to boost Mood and earn ♥ Love Hearts!",
      rewardLabel: "+30 Coins · +3 ♥ Love Hearts",
      coins: 30, xp: 20, hearts: 3, stardust: 0, bp: 0, chests: 0,
      actionTab: "pet", cta: "Care for Pet"
    },
    {
      id: "first_quiz",
      step: 3,
      icon: "⚡",
      title: "Step 3: Quiz Warm-Up (1 Correct)",
      hint: "Answer 1 quick question in Grow (Quiz) to grow XP and earn ✨ Stardust!",
      rewardLabel: "+40 Coins · +4 ✨ Stardust",
      coins: 40, xp: 25, hearts: 0, stardust: 4, bp: 0, chests: 0,
      actionTab: "quiz", cta: "Go to Quiz"
    },
    {
      id: "first_boss",
      step: 4,
      icon: "⚔",
      title: "Step 4: Enter the VCS Boss Arena",
      hint: "Challenge your first VCS Staff Boss to earn ⚔ Battle Points (BP)!",
      rewardLabel: "+50 Coins · +5 ⚔ Battle Points",
      coins: 50, xp: 30, hearts: 0, stardust: 0, bp: 5, chests: 0,
      actionTab: "arena", cta: "Go to Bosses"
    },
    {
      id: "first_poffin",
      step: 5,
      icon: "🧁",
      title: "Step 5: Craft & Feed a Starlight Poffin",
      hint: "Chain Berries + Stardust in Starlight Kitchen to bake a Poffin and raise Radiance!",
      rewardLabel: "+60 Coins · +4 ♥ Love Hearts · +2 🍎 Berries",
      coins: 60, xp: 35, hearts: 4, stardust: 0, bp: 0, chests: 0, berries: 2,
      actionTab: "pet", cta: "Open Kitchen"
    },
    {
      id: "master_evolve",
      step: 6,
      icon: "👑",
      title: "Step 6: Master Evolution or Breed an Egg",
      hint: "Reach Stage 2 Evolution (Lv. 4+), trigger Prism Evolution, OR hatch a bred Egg!",
      rewardLabel: "+150 Coins · +1 🎁 Free Chest · +6 ⚔ BP",
      coins: 150, xp: 60, hearts: 3, stardust: 3, bp: 6, chests: 1,
      actionTab: "quiz", cta: "Grow & Evolve"
    }
  ];

  var TOKEN_SHOP = [
    {
      id: "vitamin-tonic",
      name: "💊 Stat Vitamin Tonic",
      type: "vitamin",
      currency: "bp",
      cost: 6,
      badge: "VITAMIN",
      desc: "Permanent +12 HP, +4 Power, +4 Speed & +4 Focus on your active pet!"
    },
    {
      id: "shiny-charm",
      name: "✨ Shiny Prism Charm",
      type: "shinyCharm",
      currency: "stardust",
      cost: 6,
      badge: "BREEDING ITEM",
      desc: "Guarantees 50% Shiny Odds & Min ★★★★ High-IVs on your next hatched Egg!"
    },
    {
      id: "incubator-core",
      name: "🥚 Egg Incubator Core",
      type: "incubatorCore",
      currency: "hearts",
      cost: 5,
      badge: "BREEDING ITEM",
      desc: "Instantly adds +3 Quiz Steps to your active Egg & clears Nest Cooldown!"
    },
    {
      id: "poffin-pack",
      name: "🧁 Gourmet Poffin Pack (2x)",
      type: "poffinPack",
      currency: "hearts",
      cost: 4,
      badge: "RADIANCE CHAIN",
      desc: "Adds +2 Starlight Poffins immediately (+50 total Radiance toward Prism Evolution)!"
    },
    {
      id: "tok-halo",
      name: "★ Celestial Halo",
      type: "cosmetic",
      cosmeticCat: "headgear",
      cosmeticId: "halo",
      currency: "bp",
      cost: 10,
      badge: "MYTHIC LOOK",
      desc: "Exchange Battle Points for the Mythic Celestial Halo headgear!"
    },
    {
      id: "tok-galaxy-eyes",
      name: "★ Galaxy Swirl Eyes",
      type: "cosmetic",
      cosmeticCat: "eyes",
      cosmeticId: "galaxy",
      currency: "stardust",
      cost: 10,
      badge: "MYTHIC LOOK",
      desc: "Exchange Stardust for the Mythic Galaxy Swirl eye style!"
    },
    {
      id: "tok-star-sprite",
      name: "★ Mini Star Sprite",
      type: "cosmetic",
      cosmeticCat: "relics",
      cosmeticId: "star-sprite",
      currency: "hearts",
      cost: 10,
      badge: "MYTHIC LOOK",
      desc: "Exchange Love Hearts for the Mythic floating Mini Star Sprite companion!"
    }
  ];

  return {
    config: GAME_CONFIG,
    elements: ELEMENT_TYPES,
    quizSubjects: QUIZ_SUBJECTS,
    stages: EVOLUTION_STAGES,
    mysticPaths: MYSTIC_PATHS,
    species: PET_SPECIES,
    skills: PET_SKILLS,
    cosmetics: COSMETICS,
    bossTiers: BOSS_TIERS,
    bosses: BOSSES,
    practiceRivals: PRACTICE_RIVALS,
    questions: TRIAL_QUESTIONS,
    dailyRewards: DAILY_REWARDS,
    dailyQuests: DAILY_QUESTS,
    randomNames: RANDOM_NAMES,
    shapingSteps: SHAPING_STEPS,
    tokenShop: TOKEN_SHOP
  };
})();

