/* ==========================================================================
   VCS FARM, COMPANIONS, EGGS, RARITY GACHA, PROPS, WEEKLY VAULT & BOSSES
   - 6 Vermont-inspired collectible companions (Petpedia + favorite crops)
   - 3 Mystery Eggs + visible 5-tier Rarity Gacha (55/25/12/6/2%)
   - Branching skill-based evolutions (Reading / Writing / Thinking)
   - 24+ quirky historical/civic/econ/geo Discovery Notes
   - Interactive Cozy Farm: 6 crops, 2x2 -> 3x2 -> 3x3 plots, 5 land upgrades,
     5 interactive meadow props, Variable-Ratio Harvest Crit Table (72/16/9/3%)
   - Rebalanced Daily Login (Day 1 = +15c) & Daily Quests (Pet 5x = +15c)
   - Skill Mastery Unlocks (4, 10, 18, 30 verified skills)
   - Weekly Rotating Vault (seasonal cosmetics, farm props, Scholar Crests)
   - 6 Skill-Clustered Thematic Bosses with 5-question multi-format gauntlets
     & optional Heroic Wager Mode (Stake 25c -> +360c + Boss Relic)
   ========================================================================== */
window.VCS_FARM_PETS = (function () {
  "use strict";

  var SPECIES = [
    {
      id: "lumifox",
      name: "Lumifox",
      region: "Green Mountain Foothills",
      favoriteCrop: "sunberry",
      favoriteHint: "Loves warm glowing hillside berries.",
      blurb: "A bright-eyed Vermont red-star fox whose tail lanterns glow brighter with every verified skill.",
      palette: { primary: "#d95d39", secondary: "#fff3e6", accent: "#fbbf24" }
    },
    {
      id: "otter",
      name: "Champlain Otter",
      region: "Lake Champlain Shoreline",
      favoriteCrop: "mooncarrot",
      favoriteHint: "Crunches silver-rooted garden veggies by the lake.",
      blurb: "A playful river otter who balances shiny skipping stones and collects historical clues.",
      palette: { primary: "#3b7a8c", secondary: "#e6f6f9", accent: "#38bdf8" }
    },
    {
      id: "turtle",
      name: "Moss-Turtle",
      region: "Winooski River Wetlands",
      favoriteCrop: "wheat",
      favoriteHint: "Enjoys hearty golden grain sheaves.",
      blurb: "A calm pond guardian with soft clover moss sprouting gently along its ancient shell.",
      palette: { primary: "#2e7d5b", secondary: "#e8f8ef", accent: "#84cc16" }
    },
    {
      id: "owlgriffin",
      name: "Owl-Griffin",
      region: "Mount Mansfield Cliffs",
      favoriteCrop: "starfruit",
      favoriteHint: "Craves shimmering starry orchard fruit.",
      blurb: "A sharp-eyed snowy owl-griffin who spots logical fallacies from high above the treeline.",
      palette: { primary: "#4c5c96", secondary: "#eef2ff", accent: "#facc15" }
    },
    {
      id: "maplesprite",
      name: "Maple Sprite",
      region: "Champlain Sugarbush Woods",
      favoriteCrop: "maple",
      favoriteHint: "Adores sweet Vermont maple saplings!",
      blurb: "A cheerful autumn leaf-spirit crowned with golden amber drops and swirling maple keys.",
      palette: { primary: "#c25927", secondary: "#fef3c7", accent: "#f59e0b" }
    },
    {
      id: "lynx",
      name: "Summit Lynx",
      region: "Northeast Kingdom Peaks",
      favoriteCrop: "honeycrisp",
      favoriteHint: "Loves crisp autumn orchard apples.",
      blurb: "A quiet tufted mountain lynx who tracks patterns across maps, archives, and timelines.",
      palette: { primary: "#6d4c7d", secondary: "#f5f0fa", accent: "#f472b6" }
    }
  ];

  var RARITY_TABLE = [
    { id: "common",   label: "Common",           pct: 55, color: "#64748b", bg: "#f1f5f9", aura: "Gentle Meadow Glow" },
    { id: "uncommon", label: "Uncommon",         pct: 25, color: "#0d7a5f", bg: "#e6f6f0", aura: "Emerald Leaf Mist" },
    { id: "rare",     label: "Rare",             pct: 12, color: "#2563eb", bg: "#eff6ff", aura: "Sapphire Rune Halo" },
    { id: "epic",     label: "Epic",             pct: 6,  color: "#9333ea", bg: "#faf5ff", aura: "Northern Aurora Crown" },
    { id: "mythic",   label: "Mythic Starlight", pct: 2,  color: "#b45309", bg: "#fef3c7", aura: "Prismatic Starlight Nova" }
  ];

  var EGGS = [
    {
      id: "meadow",
      name: "Meadow Egg",
      cost: 65,
      warmthTarget: 5,
      color: "#16a34a",
      accent: "#fde047",
      pool: ["lumifox", "turtle", "maplesprite"],
      desc: "Hatches Lumifox, Moss-Turtle, or Maple Sprite via 5 Learning Warmth."
    },
    {
      id: "river",
      name: "River Egg",
      cost: 85,
      warmthTarget: 5,
      color: "#0284c7",
      accent: "#bae6fd",
      pool: ["otter", "turtle", "owlgriffin"],
      desc: "Hatches Champlain Otter, Moss-Turtle, or Owl-Griffin via 5 Learning Warmth."
    },
    {
      id: "starlight",
      name: "Starlight Egg",
      cost: 120,
      warmthTarget: 5,
      color: "#7c3aed",
      accent: "#f472b6",
      pool: ["lumifox", "otter", "turtle", "owlgriffin", "maplesprite", "lynx"],
      rarityBoost: true,
      desc: "Can hatch ANY of the 6 Vermont companions with boosted Rare–Mythic odds!"
    }
  ];

  var EVOLUTION_BRANCHES = {
    reading: {
      id: "reading",
      name: "Archivist Cloak & Specs",
      column: "Reading",
      color: "#0d7a5f",
      desc: "Unlocked when Reading is your highest mastered column (Lv. 4 & Lv. 8)."
    },
    writing: {
      id: "writing",
      name: "Golden Quill Aura",
      column: "Writing",
      color: "#c84b31",
      desc: "Unlocked when Writing is your highest mastered column (Lv. 4 & Lv. 8)."
    },
    thinking: {
      id: "thinking",
      name: "Compass Crown",
      column: "Thinking",
      color: "#2b54a8",
      desc: "Unlocked when Thinking is your highest mastered column (Lv. 4 & Lv. 8)."
    }
  };

  /* 6 Cozy Farm Crops (Prompt 13's 5 exact crops + 6th VT crop so all 6 species have unique favorites!) */
  var CROPS = [
    { id: "sunberry",   name: "Sunberry",              seedCost: 12, sellPrice: 28, color: "#e11d48", leaf: "#16a34a", desc: "Sweet sunlit berry — Lumifox's favorite treat!" },
    { id: "wheat",      name: "Golden Wheat",          seedCost: 15, sellPrice: 34, color: "#d97706", leaf: "#65a30d", desc: "Tall amber grain — Moss-Turtle's favorite treat!" },
    { id: "mooncarrot", name: "Moon-Carrot",           seedCost: 20, sellPrice: 44, color: "#7c3aed", leaf: "#0d9488", desc: "Luminous crisp root — Champlain Otter's favorite!" },
    { id: "maple",      name: "Vermont Maple Sapling", seedCost: 28, sellPrice: 60, color: "#c2410c", leaf: "#ea580c", desc: "Glowing sugar maple — Maple Sprite's favorite!" },
    { id: "honeycrisp", name: "Champlain Honeycrisp",  seedCost: 24, sellPrice: 52, color: "#dc2626", leaf: "#15803d", desc: "Crisp orchard apple — Summit Lynx's favorite!" },
    { id: "starfruit",  name: "Starfruit",             seedCost: 38, sellPrice: 82, color: "#eab308", leaf: "#0284c7", desc: "Radiant five-point fruit — Owl-Griffin's favorite!" }
  ];

  var HARVEST_CRIT_TABLE = [
    { id: "normal", label: "Fresh Harvest",  pct: 72, mult: 1, bonusSeed: false, tone: "emerald" },
    { id: "giant",  label: "Giant Crop! 2x", pct: 16, mult: 2, bonusSeed: false, tone: "gold" },
    { id: "golden", label: "Golden Crop! 3x",pct: 9,  mult: 3, bonusSeed: false, tone: "gold" },
    { id: "mythic", label: "Mythic Harvest! 5x + Rare Seed", pct: 3, mult: 5, bonusSeed: true, tone: "mythic" }
  ];

  var LAND_UPGRADES = [
    { id: "stone-path",  name: "Stone Path",       cost: 55,  minSkills: 2,  desc: "Warm Vermont slate walkway bordering your cozy garden." },
    { id: "koi-pond",    name: "Koi Pond",         cost: 90,  minSkills: 4,  desc: "Rippling lily pond where companions love watching bright koi." },
    { id: "greenhouse",  name: "Mini Greenhouse",  cost: 120, minSkills: 10, desc: "Glass-roof sanctuary that shields crops and boosts harvest sparkle (+10% sell value)." },
    { id: "campfire",    name: "Warm Campfire",    cost: 110, minSkills: 12, desc: "Crackling cedar hearth where companions nap in the evening meadow." },
    { id: "treehouse",   name: "Reading Treehouse",cost: 160, minSkills: 18, desc: "Elevated maple-branch study fort celebrating 18 verified skills!" }
  ];

  var FARM_PROPS = [
    { id: "hammock",   name: "Cozy Hammock",  cost: 0,  idleText: "curling up happily in the hammock",     color: "#d97706" },
    { id: "yarnball",  name: "Yarn Ball",     cost: 45, idleText: "pouncing playfully after the yarn ball", color: "#db2777" },
    { id: "pondprop",  name: "Koi Pond",      cost: 75, idleText: "watching shimmering koi ripple by",      color: "#0284c7" },
    { id: "bookshelf", name: "Tiny Bookshelf",cost: 65, idleText: "flipping through a tiny history book",   color: "#78350f" },
    { id: "campfire",  name: "Campfire Log",  cost: 80, idleText: "chasing warm fireflies by the log",      color: "#ea580c" }
  ];

  var SHOP_COSMETICS = {
    cardFx: [
      { id: "none",          name: "Clean Sunlight",    cost: 0,   minSkills: 0,  rarity: "common", desc: "Calm, crisp framing." },
      { id: "holo-foil",     name: "Holographic Foil",  cost: 75,  minSkills: 4,  rarity: "rare",   desc: "Subtle shifting prism card sheen." },
      { id: "maple-drift",   name: "Autumn Leaf Drift", cost: 85,  minSkills: 6,  rarity: "rare",   desc: "Floating Vermont maple leaves." },
      { id: "aurora-prism",  name: "Aurora Prism",      cost: 130, minSkills: 18, rarity: "epic",   desc: "Northern lights shimmer (18 Skills)." },
      { id: "starlight-nova",name: "Starlight Nova",    cost: 190, minSkills: 30, rarity: "mythic", desc: "Radiant constellation sheen (30 Skills)." }
    ],
    headgear: [
      { id: "none",    name: "No Accessory",      cost: 0,   minSkills: 0,  rarity: "common" },
      { id: "leafcap", name: "Maple Leaf Cap",    cost: 45,  minSkills: 0,  rarity: "common" },
      { id: "goggles", name: "Archivist Specs",   cost: 70,  minSkills: 4,  rarity: "rare" },
      { id: "crown",   name: "Compass Crown",     cost: 115, minSkills: 10, rarity: "epic" },
      { id: "halo",    name: "Starlight Halo",    cost: 165, minSkills: 18, rarity: "mythic" }
    ],
    crests: [
      { id: "crest-starter",  name: "Commons Pine Crest",     cost: 0,   minSkills: 0,  rarity: "common", desc: "Classic Vermont Commons emblem." },
      { id: "crest-compass",  name: "Cartographer Compass",   cost: 70,  minSkills: 4,  rarity: "rare",   desc: "Brass compass crest for Scholar Hub." },
      { id: "crest-quill",    name: "Rhetorician Golden Quill",cost: 95, minSkills: 10, rarity: "epic",   desc: "Gilded quill emblem of persuasive craft." },
      { id: "crest-prism",    name: "Master Synthesizer Crest",cost: 150,minSkills: 18, rarity: "mythic", desc: "Prismatic crest celebrating 18+ mastered skills." }
    ]
  };

  /* Weekly Rotating Vault Pool (2 items deterministically rotated each local ISO week) */
  var WEEKLY_VAULT_POOL = [
    { id: "vault-winter-lantern", kind: "cardFx",   targetId: "winter-lantern", name: "Lantern Snowfall FX",   cost: 95,  rarity: "epic",   desc: "Limited weekly snow-lantern card shimmer." },
    { id: "vault-champlain-crest",kind: "crests",   targetId: "crest-champlain",name: "Champlain Horizon Crest",cost: 85,  rarity: "epic",   desc: "Limited weekly lake-and-mountain Scholar Crest." },
    { id: "vault-firefly-jar",    kind: "prop",     targetId: "fireflyjar",     name: "Firefly Meadow Lantern",cost: 90,  rarity: "rare",   desc: "Limited weekly glowing meadow prop for roaming pets." },
    { id: "vault-sugarhouse-cap", kind: "headgear", targetId: "sugarcap",       name: "Sugarhouse Beanie",     cost: 65,  rarity: "rare",   desc: "Limited weekly cozy Vermont knit cap." },
    { id: "vault-archive-foil",   kind: "cardFx",   targetId: "gilded-archive", name: "Gilded Archive Foil",   cost: 115, rarity: "mythic", desc: "Limited weekly gold-leaf manuscript card sheen." },
    { id: "vault-vermont-crest",  kind: "crests",   targetId: "crest-summit",   name: "Green Summit Crest",    cost: 105, rarity: "mythic", desc: "Limited weekly Mount Mansfield Scholar Crest." }
  ];

  /* Rebalanced Economy (Prompt 7): Day 1 = +15c, Pet 5x = +15c, Skill Mastery unlocks */
  var DAILY_LOGIN_REWARDS = [
    { day: 1, coins: 15, drops: 1, label: "+15 Coins · +1 Drop" },
    { day: 2, coins: 20, drops: 1, label: "+20 Coins · +1 Drop" },
    { day: 3, coins: 25, drops: 2, label: "+25 Coins · +2 Drops" },
    { day: 4, coins: 30, drops: 2, label: "+30 Coins · +2 Drops" },
    { day: 5, coins: 40, drops: 2, label: "+40 Coins · +2 Drops" },
    { day: 6, coins: 45, drops: 3, label: "+45 Coins · +3 Drops" },
    { day: 7, coins: 75, drops: 3, egg: "meadow", label: "+75c · Meadow\u00A0Egg!" }
  ];

  var DAILY_QUESTS = [
    { id: "skills2",  title: "Verify 2 Skills on Skills Hub", target: 2, coins: 45, xp: 30, drops: 2, link: "index.html", cta: "Go to Skills Hub" },
    { id: "exp3",     title: "Answer 3 Training Missions Questions",   target: 3, coins: 35, xp: 25, drops: 2, link: "pets.html?tab=exp", cta: "Open Training Missions" },
    { id: "harvest1", title: "Harvest 1 Crop on My Farm",     target: 1, coins: 25, xp: 15, drops: 0, tab: "farm", cta: "Visit My Farm" },
    { id: "pet5",     title: "Pet Your Companion 5x",         target: 5, coins: 15, xp: 10, drops: 0, tab: "companion", cta: "Care for Pet" }
  ];

  var SKILL_MILESTONES = [
    { skills: 4,  reward: "3×2 Farm Plot (6 Tiles) + Holo Foil Unlock",    category: "Farm & Cosmetics" },
    { skills: 10, reward: "3×3 Farm Plot (9 Tiles) + Mini Greenhouse",     category: "Farm Expansion" },
    { skills: 18, reward: "Full Grade Mastery: Aurora Prism + Treehouse",  category: "Grade Mastery" },
    { skills: 30, reward: "Starlight Nova FX + Master Archivist Title",    category: "Elite Scholar" }
  ];

  /* Quirky 1-line Discovery Notes (unlocked every 2 verified skills or 5 Training Missions answers) */
  var DISCOVERY_NOTES = [
    "Did you know? Vermont's 1777 Constitution was the first state charter in North America to ban adult slavery!",
    "Geography note: Africa is actually large enough to fit the entire U.S., China, India, and Western Europe inside it.",
    "Economic curiosity: In the 1630s Dutch 'Tulip Mania,' a single rare striped tulip bulb briefly cost as much as a canal house.",
    "Archive trivia: Ancient Mesopotamian clay tablets survived 4,000 years partly because accidental palace fires baked them rock-hard!",
    "Civic fact: In 1215, Magna Carta was written in Latin on sheepskin parchment—and originally took under 4,000 words.",
    "Global trade note: By 1600, silver mined in Bolivia's Potosi mountains circulated daily in markets across Ming China!",
    "Geography quirk: Quito, Ecuador sits directly on the Equator yet stays spring-like year-round thanks to its 9,350-foot elevation.",
    "Logic tip: Aristotle cataloged classic logical fallacies over 2,300 years ago—and people still fall for Straw Men on social media!",
    "History detail: Timbuktu's medieval libraries held hundreds of thousands of astronomy, law, and poetry manuscripts preserved by families.",
    "Economics note: The word 'quarantine' comes from Venice's 14th-century 'quaranta giorni'—requiring ships to anchor 40 days during plague.",
    "Map trivia: Before European maps put North at the top, medieval Islamic cartographer al-Idrisi placed South at the top of his world map!",
    "Vermont note: Lake Champlain was briefly home to a saltwater inland sea (the Champlain Sea) with beluga whales 11,000 years ago!",
    "Systems trivia: Colonial Delhi's cobra bounty backfired into the 'Cobra Effect' when locals started breeding cobras to collect rewards.",
    "Writing quirk: The Chicago Manual of Style began in 1891 as a single sheet of proofreading rules at the University of Chicago Press.",
    "Maritime fact: Indian Ocean sailors used seasonal monsoon winds so reliably they scheduled entire wedding seasons around wind shifts!",
    "Civic fact: Vermont's Town Meeting Day has brought neighbors together to vote directly on town budgets since the 1760s.",
    "Inca innovation: Without alphabetical writing, Inca accountants tracked empire-wide census and grain data on knotted 'quipu' cords.",
    "Media history: Benjamin Franklin printed America's first famous political cartoon ('Join, or Die') in 1754 to urge colonial unity.",
    "Economic note: Song Dynasty China printed the world's first government-backed paper currency ('jiaozi') over 600 years before Europe.",
    "Geography fact: Building higher levees in one river town can accidentally speed floodwater downstream—a textbook watershed feedback loop.",
    "Archive note: Historians sometimes learn about everyday enslaved artisans from the small clothing clues hidden in runaway notices.",
    "Debate tip: Steel-manning your opponent's best evidence often persuades undecided listeners faster than shouting down a weak point.",
    "History quirk: The potato—domesticated by Andean farmers—transformed European population growth after 1600 in the Columbian Exchange.",
    "Critical thinking note: Spotting a fallacy proves the argument failed—never fall for the Fallacy Fallacy of assuming the opposite automatically!"
  ];

  /* 6 Skill-Clustered Thematic Bosses (Prompt 20: 5-question multi-format gauntlets + Heroic Wager Mode) */
  var BOSSES = [
    {
      id: "boss-quote-golem",
      name: "The Quote-Bomb Golem",
      subtitle: "Guardian of Evidence, RACE/CER & Chicago Citations",
      minSkills: 0,
      hp: 100,
      baseCoins: 120,
      baseXp: 70,
      relic: "Golden Footnote Seal",
      color: "#c84b31",
      quote: "Unwoven quotes and misplaced periods crumble before my stone fists!",
      questions: [
        {
          type: "tap-the-error",
          q: "Tap the part that breaks VCS Chicago footnote punctuation.",
          segments: ["According to colonial harbor logs,", "timber exports doubled by 1824", "¹", "."],
          errorIndex: 2,
          explain: "Chicago superscripts always sit AFTER the ending period, never before it."
        },
        {
          type: "spot-the-fix",
          q: "Defuse this dropped quote bomb with smooth speaker context and grammar.",
          flawed: "Trade was booming. \"Caravans brought silk and glass from ten kingdoms.\"¹",
          choices: [
            "Chronicler Ibn Battuta observed that \"caravans brought silk and glass,\"¹ linking distant craft markets.",
            "\"Caravans brought silk and glass from ten kingdoms.\"¹ This quote proves trade was very busy.",
            "Trade was booming, and also \"caravans brought silk and glass from ten kingdoms\"¹ in that era.",
            "Ten kingdoms traded silk and glass, which is a strong historical quote from our textbook reading."
          ],
          answer: 0,
          explain: "Giving brief speaker context and blending a crisp phrase directly into your grammar defeats quote bombs."
        },
        {
          type: "scenario-choice",
          scenario: "A student ends a CER body paragraph on a direct statistic ('32% lower energy costs¹') with no following commentary sentence.",
          q: "What crucial element must be added to defeat the Quote-Bomb Golem?",
          choices: [
            "Reasoning explaining HOW and WHY those 32% savings directly prove the paragraph's claim.",
            "A second longer block quote stacked directly underneath the first statistic.",
            "Removing the Chicago footnote so the sentence reads more smoothly to the reader.",
            "Writing 'That is why my claim is right' as a short five-word closer."
          ],
          answer: 0,
          explain: "Never close a paragraph on a quote or stat—your analytical reasoning always gets the final word."
        },
        {
          type: "spot-the-fix",
          q: "Pick the exact Chicago Style II footnote for a published book.",
          flawed: "Foner, Eric. Give Me Liberty! (New York, Norton, 2020) page 118",
          choices: [
            "Eric Foner, *Give Me Liberty!* (New York: Norton, 2020), 118.",
            "Foner, Eric, \"Give Me Liberty!\" (New York: Norton, 2020), p. 118.",
            "Eric Foner. *Give Me Liberty!*. New York: Norton, 2020, 118.",
            "(Foner 2020, 118) — *Give Me Liberty!*, Norton Publishing."
          ],
          answer: 0,
          explain: "Chicago footnotes use First Last, commas, *italics* for book titles, (City: Publisher, Year), and a bare page number."
        },
        {
          type: "tap-the-error",
          q: "Tap the part of this shortened Chicago III repeat note that violates repeat-note rules.",
          segments: ["Foner,", "*Give Me Liberty!*,", "(New York: Norton, 2020),", "124."],
          errorIndex: 2,
          explain: "Shortened repeat notes drop full publication details—just Last Name, *Short Title*, page."
        }
      ]
    },
    {
      id: "boss-fallacy-hydra",
      name: "The Fallacy Hydra",
      subtitle: "Master of Logical Fallacies & Bias Across Civics, Econ & History",
      minSkills: 3,
      hp: 100,
      baseCoins: 120,
      baseXp: 80,
      relic: "Prism of Pure Logic",
      color: "#2b54a8",
      quote: "Cut one bad argument and two Straw Men sprout in its place!",
      questions: [
        {
          type: "scenario-choice",
          scenario: "A debate opponent responds to a plan for two bike lanes by declaring, 'You clearly want to outlaw every family car in Vermont!'",
          q: "Which hydra head did you just catch?",
          choices: [
            "Straw Man—twisting a modest proposal into an extreme caricature to attack easily.",
            "Post Hoc—blaming bike paint for causing summer highway traffic delays.",
            "False Authority—quoting a licensed civil engineer on urban bicycle lane safety.",
            "Tu Quoque—pointing out that the speaker also owns a commuter bicycle."
          ],
          answer: 0,
          explain: "Distorting a reasonable proposal into an absurd extreme is a textbook Straw Man."
        },
        {
          type: "scenario-choice",
          scenario: "A flyer warns, 'Either the town cancels all park upkeep today, or property taxes will bankrupt every resident!'",
          q: "Which fallacy is hiding inside this civic budget claim?",
          choices: [
            "False Dilemma—erasing practical middle-ground options like phased grants or targeted budgets.",
            "Bandwagon—arguing park maintenance must be cut because other towns voted for it.",
            "Ad Hominem—insulting town park rangers instead of auditing maintenance bills.",
            "Circular Reasoning—defining property taxes as local fees levied on real estate."
          ],
          answer: 0,
          explain: "False Dilemmas force a rigged two-extreme choice while hiding realistic middle paths."
        },
        {
          type: "tap-the-error",
          q: "Tap the segment that commits a Post Hoc (correlation-vs-causation) fallacy.",
          segments: [
            "Coastal ice cream sales rose every July,",
            "and summer beach lifeguard rescues rose during those same weeks,",
            "proving sugary cones directly caused swimmers to drift into rip currents,",
            "when warm summer crowds actually drove both trends."
          ],
          errorIndex: 2,
          explain: "Two variables rising together does not prove one caused the other—a third factor (hot summer crowds) drives both."
        },
        {
          type: "scenario-choice",
          scenario: "Caught overcharging on a bridge contract, a firm's spokesperson replies, 'Why investigate us when another contractor ran late three years ago?'",
          q: "Which advanced logical fallacy is the spokesperson deploying?",
          choices: [
            "Tu Quoque ('Whataboutism')—dodging accountability by accusing someone else instead of answering the facts.",
            "Steel-Manning—fairly presenting the state auditor's strongest cost evidence before responding.",
            "False Analogy—comparing steel suspension bridges directly to wooden farm fences.",
            "Sunk-Cost Bias—continuing bridge repairs solely because earlier paint cost $50,000."
          ],
          answer: 0,
          explain: "Tu Quoque deflects criticism onto others' flaws without refuting the documented evidence."
        },
        {
          type: "spot-the-fix",
          q: "Fix this Fallacy Fallacy mistake after catching a bad argument in an op-ed.",
          flawed: "Because that blogger used a silly Bandwagon fallacy to support solar microgrids, solar microgrids must clearly never work!",
          choices: [
            "The blogger's Bandwagon claim proves nothing by itself, so we must check independent grid-engineering data directly.",
            "Spotting one Bandwagon error automatically settles the scientific debate against solar technology forever.",
            "Using a Bandwagon appeal actually proves the blogger's solar data is backed by strong majorities.",
            "Readers should ignore logical fallacies completely whenever they already like an editorial's topic."
          ],
          answer: 0,
          explain: "Dodging the Fallacy Fallacy means rejecting the flawed proof while still testing the underlying claim on real evidence."
        }
      ]
    },
    {
      id: "boss-single-story-sphinx",
      name: "The Single-Story Sphinx",
      subtitle: "Riddler of Critical Lenses, Spatial Bias & Primary Sourcing",
      minSkills: 6,
      hp: 100,
      baseCoins: 120,
      baseXp: 85,
      relic: "Compass of Many Lenses",
      color: "#0d7a5f",
      quote: "Answer with only one map or one voice, and my riddle stays unbroken!",
      questions: [
        {
          type: "tap-the-error",
          q: "Tap the spatial-bias error inside this map comparison.",
          segments: [
            "Examining the standard Mercator wall map,",
            "a student checks the compass rose and legend,",
            "concludes Greenland has as much land area as Africa,",
            "and switches to Equal Earth to test true scale."
          ],
          errorIndex: 2,
          explain: "Mercator severely stretches high latitudes—Africa is actually 14 times larger than Greenland."
        },
        {
          type: "scenario-choice",
          scenario: "A student reads a 1550 European chronicle claiming 'the Indian Ocean stood empty of serious commerce until Portuguese ships arrived.'",
          q: "Which evidence-backed counter-narrative breaks the Sphinx's Eurocentric trap?",
          choices: [
            "Swahili, Arab, Gujarati, and Chinese networks had navigated thriving monsoon sea lanes for centuries beforehand.",
            "Portuguese navigators never sailed past western Africa until nineteenth-century steamboats appeared.",
            "Primary European chronicles should be deleted completely rather than corroborated with Asian sources.",
            "Indian Ocean winds blew exclusively westward, preventing return voyages before 1550."
          ],
          answer: 0,
          explain: "Corroborating Afro-Eurasian maritime evidence dismantles Eurocentric 'empty ocean' myths."
        },
        {
          type: "scenario-choice",
          scenario: "Reading a 1791 revolutionary pamphlet demanding universal rights, a scholar notices women and enslaved residents remain barred from citizenship.",
          q: "Which combined lens inquiry unpacks this contradiction sharpest?",
          choices: [
            "Pair Gender and Race/Power lenses to trace whose voices were excluded from 'universal' legal rights and how they organized back.",
            "Assume eighteenth-century authors simply forgot to add women and enslaved people by clerical typo.",
            "Focus solely on the pamphlet's paper margins and printing press city without examining legal power.",
            "Dismiss all Enlightenment political writing as identical to absolute feudal monarchy."
          ],
          answer: 0,
          explain: "Combining critical lenses exposes structural exclusions AND highlights resistance like de Gouges and Haitian revolutionaries."
        },
        {
          type: "spot-the-fix",
          q: "Upgrade this simplistic source dismissal into real SOAPSTone historical thinking.",
          flawed: "This medieval merchant's letter is biased about tax hikes, so historians should throw it in the trash.",
          choices: [
            "Although the merchant's self-interest colors his tone, corroborating his letter with royal ledgers reveals real fiscal tension.",
            "Every merchant's private diary is 100% objective and requires zero corroboration with outside archives.",
            "Historians only cite documents written by rulers who promise they hold zero personal bias.",
            "Ignoring the speaker's identity helps readers judge historical letters more fairly and quickly."
          ],
          answer: 0,
          explain: "Bias isn't trash—SOAPSTone treats a speaker's stake as evidence and corroborates across multiple records."
        },
        {
          type: "tap-the-error",
          q: "Tap the part of this Colonial Archive audit that misses archival silence.",
          segments: [
            "Comparing factory owner ledgers against worker testimony,",
            "the researcher notes injured mill girls are absent from profit logs,",
            "concludes zero workplace injuries occurred that year,",
            "and searches local clinic registers to test the gap."
          ],
          errorIndex: 2,
          explain: "Absence from an employer's profit ledger does not prove absence of injury—counter-archives reveal the silence."
        }
      ]
    },
    {
      id: "boss-drift-leviathan",
      name: "The Drift Leviathan",
      subtitle: "Titan of Nuanced Theses, Comparative Bridges & Cohesion",
      minSkills: 9,
      hp: 100,
      baseCoins: 120,
      baseXp: 90,
      relic: "Anchor of Synthesis",
      color: "#7c3aed",
      quote: "Vague theses and 'Secondly...' transitions sink straight into my depths!",
      questions: [
        {
          type: "spot-the-fix",
          q: "Upgrade this filler-heavy thesis into a sharp 'Although X, Y because Z' claim.",
          flawed: "Throughout history, the Columbian Exchange had many good and bad effects on the world.",
          choices: [
            "Although American crops expanded Afro-Eurasian calories, the Columbian Exchange devastated Indigenous nations via epidemics and coerced plantation labor.",
            "The Columbian Exchange carried potatoes, maize, horses, wheat, and silver back and forth across the ocean.",
            "I think the Columbian Exchange was mostly tragic because many historic societies changed dramatically after 1492.",
            "In this five-paragraph essay, I will explain three major plants and animals traded during the 1500s."
          ],
          answer: 0,
          explain: "Built-in tension ('Although X') + specific stance + causal mechanisms defeats vague filler theses."
        },
        {
          type: "spot-the-fix",
          q: "Replace this mechanical 'Secondly' transition with an idea-based causal bridge.",
          flawed: "Paragraph 2 proved silver mines drained rural labor. Paragraph 3 opens: 'Secondly, inflation also hurt everyday families.'",
          choices: [
            "Beyond straining Andean village labor, surging silver supply inflated European grain prices, squeezing urban wage earners.",
            "Another interesting economic fact from the sixteenth century is that bread prices rose in Spain.",
            "Next, this paragraph will shift gears entirely to talk about European grocery budgets.",
            "In addition to mining, families in Spain also bought bread, wool coats, and olive oil."
          ],
          answer: 0,
          explain: "Echoing Paragraph 2's concept and linking it causally into Paragraph 3 creates an unbreakable line of reasoning."
        },
        {
          type: "tap-the-error",
          q: "Tap the part of this 5-paragraph Conclusion that introduces a structural error.",
          segments: [
            "Ultimately, Ottoman and Mughal empires survived by tailoring rule to diverse subjects.",
            "Tax flexibility, cultural patronage, and pragmatic tolerance reinforced imperial stability.",
            "Also, a brand-new 1658 trade ship ledger from Surat shows 400 bales of indigo left port.",
            "Comparing both empires confirms flexible institutions outlast rigid coercion."
          ],
          errorIndex: 2,
          explain: "Conclusions synthesize and zoom out—never drop unintroduced new evidence in Paragraph 5."
        },
        {
          type: "scenario-choice",
          scenario: "Running a Reverse Outline on a 5-page paper, you realize you can shuffle Body Paragraphs 2, 3, and 4 in any random order without changing the essay's logic.",
          q: "What does that Paragraph Shuffle Test diagnose?",
          choices: [
            "The body paragraphs read like an isolated list instead of escalating along a cumulative line of reasoning.",
            "The essay has achieved ideal flexibility because strong arguments work in any random sequence.",
            "The paper needs fewer Chicago footnotes so each paragraph feels shorter and punchier.",
            "Your introduction forgot to include a dictionary definition of the main historical keyword."
          ],
          answer: 0,
          explain: "In cohesive arguments, paragraph order matters because each section builds causally on the one before it."
        },
        {
          type: "spot-the-fix",
          q: "Pick the true comparative Synthesis closer bridging Inca roads and Roman roads.",
          flawed: "In conclusion, both Rome and the Inca Empire built lots of impressive roads.",
          choices: [
            "Whereas Rome engineered paved highways for wheeled legions and Inca builders carved mountain stairways for llama relays, both prove empires adapt infrastructure to terrain to project power.",
            "Rome ruled around the Mediterranean Sea while the Inca Empire governed along the high Andes Mountains.",
            "Both empires collected taxes, built bridges across rivers, and employed official couriers.",
            "Therefore, ancient roads were clearly one of the most fascinating topics we studied this semester."
          ],
          answer: 0,
          explain: "Comparing concrete terrain adaptations to extract a larger structural insight delivers true synthesis."
        }
      ]
    },
    {
      id: "boss-echo-chimera",
      name: "The Echo-Chamber Chimera",
      subtitle: "Phantom of Media Framing, SIFT Verification & AI Hallucinations",
      minSkills: 12,
      hp: 100,
      baseCoins: 120,
      baseXp: 95,
      relic: "SIFT Lens Medallion",
      color: "#db2777",
      quote: "Click without pausing, cite without tracing, and my feed swallows you whole!",
      questions: [
        {
          type: "scenario-choice",
          scenario: "An AI chatbot hands you a dramatic quote from an 1848 newspaper with a plausible date and page number for your research essay.",
          q: "What SIFT move prevents an academic integrity disaster?",
          choices: [
            "Trace the exact quote directly in a genuine historical newspaper archive—chatbots regularly hallucinate convincing citations.",
            "Ask the chatbot 'Did you verify this?' and accept 'Yes, I verified it' as proof.",
            "Paste the quote in italics without quotation marks so the reader won't notice.",
            "Keep the invented citation because plausible-looking page numbers meet Chicago Style."
          ],
          answer: 0,
          explain: "Only verifying the real underlying archive defeats hallucinated AI quotes and citations."
        },
        {
          type: "tap-the-error",
          q: "Tap the step in this viral-chart check that falls into an Echo Chamber trap.",
          segments: [
            "Pausing before sharing an outrageous tax graph,",
            "checking the anonymous site's own 'About Us' claim that it is '100% unbiased' and stopping there,",
            "searching independent nonpartisan budget tables in a new tab,",
            "and inspecting whether the y-axis baseline starts at zero."
          ],
          errorIndex: 1,
          explain: "Never stop at a site's self-description—lateral reading verifies credibility via independent outside sources."
        },
        {
          type: "scenario-choice",
          scenario: "Outlet A zooms tight on one overturned trash can ('Riot Grips Downtown'). Outlet B zooms wide on 300 peaceful sign-holders ('Residents Rally for Transit').",
          q: "How should a disciplined Media Framing analyst report this contrast?",
          choices: [
            "Show how cropping, lens angle, and verb choice steer audience emotion before readers verify the wider crowd context.",
            "Conclude Outlet A digitally faked the trash can because framing never changes real photographs.",
            "Declare all journalism worthless and stop checking municipal news altogether.",
            "Cite solely whichever headline matches your own opinion on downtown transit funding."
          ],
          answer: 0,
          explain: "Framing works powerfully through selection and cropping—comparing angles restores proportion."
        },
        {
          type: "spot-the-fix",
          q: "Fix this biased rant into rigorous academic media analysis.",
          flawed: "That cable network is pure brainwashing trash that lies about every single jobs report.",
          choices: [
            "Across four April broadcasts, the network paired steady job growth with red 'CRISIS' banners and zero labor economists, framing stability as panic.",
            "Cable news networks broadcast continuously and compete for prime-time commercial advertising dollars.",
            "Every media outlet uses identical adjectives and graphics when covering national unemployment numbers.",
            "Audiences never pay attention to headlines or banners because they read entire raw federal tables."
          ],
          answer: 0,
          explain: "Citing verifiable dates, visuals, and omitted voices replaces partisan rants with airtight media critique."
        },
        {
          type: "scenario-choice",
          scenario: "A student notices their social feed shows ten angry political clips in a row right after they left one heated comment.",
          q: "What persuasion-loop mechanism explains why their feed suddenly narrowed?",
          choices: [
            "Engagement algorithms read emotional comments as high retention and feed narrower outrage clips confirming prior biases.",
            "Human newspaper editors manually hand-picked those ten clips specifically for that user.",
            "Social algorithms automatically hide angry posts whenever a user leaves a comment.",
            "Confirmation bias only affects print textbooks and disappears on video apps."
          ],
          answer: 0,
          explain: "Recognizing engagement-driven echo loops empowers you to break out and seek balanced coverage."
        }
      ]
    },
    {
      id: "boss-systems-sovereign",
      name: "The Systems Sovereign",
      subtitle: "Grandmaster of Historiography, Feedback Loops & Policy Trade-Offs",
      minSkills: 18,
      hp: 100,
      baseCoins: 120,
      baseXp: 110,
      relic: "Sovereign Systems Astrolabe",
      color: "#b45309",
      quote: "Every simple rule sparks second-order ripples—prove you can read the whole board!",
      questions: [
        {
          type: "scenario-choice",
          scenario: "To curb rush-hour smog, a city restricts even-numbered plates on Mondays and odd plates on Tuesdays. Wealthy commuters respond by buying cheap second older cars with opposite plates, raising emissions.",
          q: "Which systems principle explains this backfire?",
          choices: [
            "Unintended second-order consequences—actors adapted rationally around the rule's incentive, undermining its intent.",
            "Post Hoc coincidence—plate rules had zero relationship to commuters purchasing cheap second cars.",
            "Survivorship bias—only clean electric vehicles appeared in Tuesday traffic counts.",
            "Circular reasoning—defining traffic smog strictly by odd-numbered license plates."
          ],
          answer: 0,
          explain: "Tracing 'And THEN what?' predicts how incentives reshape human behavior in real systems."
        },
        {
          type: "scenario-choice",
          scenario: "A senator insists, 'We have already spent $20 billion on this failing weapons program—we must spend $15 billion more so past money isn't wasted!'",
          q: "Which cognitive bias + policy error is driving this escalation?",
          choices: [
            "Sunk-cost fallacy—letting irreversible past expenditures override objective evaluation of future costs and benefits.",
            "Balancing feedback loop—using past cost overruns to trigger immediate oversight and cancellation.",
            "Historiographical revision—updating strategic forecasts after newly declassified audits appear.",
            "Steel-manning—giving fiscal critics' strongest warning full weight before voting."
          ],
          answer: 0,
          explain: "Past spent dollars cannot be recovered; smart policy evaluates only future marginal costs against future value."
        },
        {
          type: "tap-the-error",
          q: "Tap the part of this historiographical essay that falls into a False Dilemma about historical truth.",
          segments: [
            "Comparing 1920 and 2022 studies of Reconstruction,",
            "we see scholars widened the archive using Freedmen's Bureau records and Black press.",
            "Because historians revised older claims, history must simply be made-up personal opinion,",
            "rather than an evidence-driven discipline that grows sharper as blind spots are corrected."
          ],
          errorIndex: 2,
          explain: "Revising claims with wider primary archives makes history MORE evidence-grounded, not arbitrary opinion."
        },
        {
          type: "spot-the-fix",
          q: "Steel-man and rebut this rural commuter objection cleanly in an upper-school energy policy paper.",
          flawed: "Anyone who worries about gas taxes clearly wants polar bears to go extinct.",
          choices: [
            "Critics rightly note fuel fees disproportionately hit rural workers with long commutes; pairing fees with monthly household rebates protects working families while cutting emissions.",
            "Some rural residents drive pickup trucks across mountain roads every winter morning to reach work.",
            "Gas taxes never affect household budgets anywhere in the United States regardless of commuting distance.",
            "Because rural and urban voters disagree, policy essays should avoid taking any testable stance."
          ],
          answer: 0,
          explain: "Conceding real rural trade-offs and designing a concrete rebate safeguard beats Straw Man insults every time."
        },
        {
          type: "scenario-choice",
          scenario: "Building ever-taller concrete floodwalls along Town A squeezes spring meltwater faster downstream, worsening floods in Town B five miles away.",
          q: "What systems-thinking solution addresses the whole watershed rather than shifting harm?",
          choices: [
            "Coordinate watershed-wide floodplain restoration and upstream wetland retention across both towns together.",
            "Have Town B build concrete walls twice as high so the flood surge passes onto Town C instead.",
            "Ignore upstream river alterations because each town's flood risk operates in total isolation.",
            "Assume higher spring water levels are purely Post Hoc coincidence unrelated to concrete walls."
          ],
          answer: 0,
          explain: "Treating the watershed as one linked system solves root flood energy instead of exporting risk downstream."
        }
      ]
    }
  ];

  function getSpecies(id) {
    for (var i = 0; i < SPECIES.length; i++) {
      if (SPECIES[i].id === id) return SPECIES[i];
    }
    return SPECIES[0];
  }

  function getCrop(id) {
    for (var i = 0; i < CROPS.length; i++) {
      if (CROPS[i].id === id) return CROPS[i];
    }
    return CROPS[0];
  }

  function getEgg(id) {
    for (var i = 0; i < EGGS.length; i++) {
      if (EGGS[i].id === id) return EGGS[i];
    }
    return EGGS[0];
  }

  function rollRarity(boosted) {
    var r = Math.random() * 100;
    if (boosted) {
      /* Starlight Egg shifts odds upward slightly while keeping all 5 tiers */
      if (r < 42) return RARITY_TABLE[0];
      if (r < 70) return RARITY_TABLE[1];
      if (r < 86) return RARITY_TABLE[2];
      if (r < 95) return RARITY_TABLE[3];
      return RARITY_TABLE[4];
    }
    var acc = 0;
    for (var i = 0; i < RARITY_TABLE.length; i++) {
      acc += RARITY_TABLE[i].pct;
      if (r < acc) return RARITY_TABLE[i];
    }
    return RARITY_TABLE[0];
  }

  function rollHarvestCrit() {
    var r = Math.random() * 100;
    var acc = 0;
    for (var i = 0; i < HARVEST_CRIT_TABLE.length; i++) {
      acc += HARVEST_CRIT_TABLE[i].pct;
      if (r < acc) return HARVEST_CRIT_TABLE[i];
    }
    return HARVEST_CRIT_TABLE[0];
  }

  return {
    SPECIES: SPECIES,
    RARITY_TABLE: RARITY_TABLE,
    EGGS: EGGS,
    EVOLUTION_BRANCHES: EVOLUTION_BRANCHES,
    CROPS: CROPS,
    HARVEST_CRIT_TABLE: HARVEST_CRIT_TABLE,
    LAND_UPGRADES: LAND_UPGRADES,
    FARM_PROPS: FARM_PROPS,
    SHOP_COSMETICS: SHOP_COSMETICS,
    WEEKLY_VAULT_POOL: WEEKLY_VAULT_POOL,
    DAILY_LOGIN_REWARDS: DAILY_LOGIN_REWARDS,
    DAILY_QUESTS: DAILY_QUESTS,
    SKILL_MILESTONES: SKILL_MILESTONES,
    DISCOVERY_NOTES: DISCOVERY_NOTES,
    BOSSES: BOSSES,
    getSpecies: getSpecies,
    getCrop: getCrop,
    getEgg: getEgg,
    rollRarity: rollRarity,
    rollHarvestCrit: rollHarvestCrit
  };
})();
