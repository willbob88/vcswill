/* ==========================================================================
   VERMONT CREATURE SCHOOL — MAGICAL CREATURES OVERHAUL (18 SPECIES · 96 FORMS)
   Inspired by iconic fantasy magical-creature taxonomy (Celestial Spirits,
   Elemental Dragons, Aera Winged Felines, Alchemical Machias, Five-Orb World-Tree
   Guardians, Immortal Phoenixes, Nine-Tailed Yokai, Alpine Guardians, Abyssal
   Leviathans & Runic Grimoire Seraphs) — 100% original, copyright-safe, and
   grounded in Social Studies mastery:
     - 6 Core Evolving Disciplinary Lineages x 7 Forms x Normal/Eclipse = 84 Forms
     - 12 Summonable Gate-Key Magical Familiars (4 Silver, 4 Gold, 4 Eclipse Keys)
     - 4 GEO Zone Biome Skins & 10 Specialized Subfield Relics
     - 100% backward-compatible with legacy student profiles & Firestore rules
   ========================================================================== */

export const STAGE_LABELS = [
  { stage: 1, title: "Initiate", xpReq: 0, ratio: "1 : 1.0", visualNote: "Chibi magical familiar, sparkling jewel anime eyes, gentle Aera float" },
  { stage: 2, title: "Apprentice", xpReq: 100, ratio: "1 : 1.45", visualNote: "Agile awakened beast, emerging wings, runic crests & flowing ribbons" },
  { stage: 3, title: "Scholar", xpReq: 280, ratio: "1 : 2.1", visualNote: "Heroic magical guardian, full wing span, rotating Magic Circle & Eclipse Resonance unlock" },
  { stage: 4, title: "Branch Specialist (A / B)", xpReq: 540, ratio: "1 : 2.7", visualNote: "Dramatic divergent silhouette split, sweeping astral armor/plumes & radiant seal" },
  { stage: 5, title: "Mythic Sovereign (A / B)", xpReq: 900, ratio: "1 : 3.4", visualNote: "Colossal levitating sovereign dragon/spirit + blazing celestial eyes & grand magic ring" }
];

export const GATE_KEY_TIERS = [
  { id: "silver", label: "🥈 Silver Gate Keys", color: "#94A3B8", desc: "Loyal field familiars unlocked right away or through early study milestones." },
  { id: "gold", label: "🥇 Gold Gate Keys", color: "#FACC15", desc: "Rare mythic guardians forged through domain mastery, sourcing, and exploration." },
  { id: "eclipse", label: "🌙 Eclipse Gate Keys", color: "#C084FC", desc: "Apex starlight & grimoire spirits awakened by Boss triumphs, Bloom L5-6, and AP rigor." }
];

export const GEO_BIOME_SKINS = [
  { id: "default", alias: "default", name: "Emerald Cartographer", unlockHint: "Starter Biome", colors: ["#1FA89A", "#115E6B", "#F7C948"] },
  { id: "alpine", alias: "alpine_frost", name: "Alpine Frost", unlockHint: "Complete a GEO Zone Alpine/Vermont challenge", colors: ["#38BDF8", "#0369A1", "#C4B5FD"] },
  { id: "silk_road", alias: "silk_sandstone", name: "Silk Sandstone", unlockHint: "Complete a GEO Zone Silk Road or Timbuktu challenge", colors: ["#EA580C", "#1E3A8A", "#FACC15"] },
  { id: "maritime", alias: "maritime_coral", name: "Maritime Coral", unlockHint: "Complete a GEO Zone Maritime or Indian Ocean challenge", colors: ["#1D4ED8", "#EC4899", "#99F6E4"] }
];

export const SUBFIELD_RELICS = [
  { id: "archaeology", subfieldName: "Archaeology & Material Culture", relicName: "Trowel of Çatalhöyük", icon: "🏺", color: "#F59E0B", bonusPct: 5, desc: "+5% EXP on Archaeology & Material Culture questions + golden excavation charm." },
  { id: "law_jurisprudence", subfieldName: "Law, Jurisprudence & Street Law", relicName: "Scales of Precedent", icon: "⚖️", color: "#60A5FA", bonusPct: 5, desc: "+5% EXP on Law & Jurisprudence questions + luminous bronze scales charm." },
  { id: "public_history", subfieldName: "Public History, Archival & Museum Studies", relicName: "Curator's Lantern Key", icon: "🏛️", color: "#FDE047", bonusPct: 5, desc: "+5% EXP on Public History & Archives questions + archival key charm." },
  { id: "historiography_oral", subfieldName: "Historiography & Oral History", relicName: "Storyteller's Cylinder", icon: "🎙️", color: "#C084FC", bonusPct: 5, desc: "+5% EXP on Historiography & Oral History questions + chronicle echo charm." },
  { id: "demography_urban", subfieldName: "Demography & Urban Studies", relicName: "Civic Grid Astrolabe", icon: "🏙️", color: "#38BDF8", bonusPct: 5, desc: "+5% EXP on Demography & Urban Studies questions + skyline astrolabe charm." },
  { id: "comparative_religion", subfieldName: "Comparative Religion & Mythology", relicName: "Prism of Myth", icon: "✨", color: "#E879F9", bonusPct: 5, desc: "+5% EXP on Comparative Religion & Mythology questions + prismatic lens charm." },
  { id: "cultural_media_history", subfieldName: "Cultural, Art, Food, Sports & Media History", relicName: "Gilded Printing Block", icon: "🎨", color: "#FB923C", bonusPct: 5, desc: "+5% EXP on Cultural & Media History questions + woodblock press charm." },
  { id: "environmental_history", subfieldName: "Environmental History & Human-Environment", relicName: "Watershed Amber Leaf", icon: "🌿", color: "#4ADE80", bonusPct: 5, desc: "+5% EXP on Environmental History questions + emerald watershed charm." },
  { id: "peace_conflict_studies", subfieldName: "Peace, Conflict, Security & Reconciliation", relicName: "Olive-Branch Compass", icon: "🕊️", color: "#FB7185", bonusPct: 5, desc: "+5% EXP on Peace & Conflict Studies questions + dove-compass charm." },
  { id: "global_issues_leadership", subfieldName: "Current Events, Global Issues & Leadership", relicName: "Summit Envoy Medallion", icon: "🌐", color: "#2DD4BF", bonusPct: 5, desc: "+5% EXP on Global Issues & Leadership questions + envoy medallion charm." }
];

export function getSubfieldRelic(subfieldId) {
  return SUBFIELD_RELICS.find((r) => r.id === subfieldId) || null;
}

/* ==========================================================================
   6 CORE EVOLVING DISCIPLINARY LINEAGES (42 NORMAL + 42 ECLIPSE = 84 FORMS)
   ========================================================================== */
export const SS_CREATURES = [
  {
    id: "geo",
    prefix: "geo",
    domainId: "geo",
    domainLabel: "Geography & Spatial Systems",
    standardsCode: "C3.D2.Geo · NGS.1–18 · VT-AOE.GEO",
    starterName: "Compass-Shell",
    archetype: "Geography & Spatial Systems Dragon Lineage (GeoZone Wired)",
    magicClass: "Elemental Cartography Dragon",
    element: "Aether-Tide",
    magicCircle: "compass",
    signatureMagic: "Meridian Trade-Winds & Tectonic Compass Seal",
    eclipseTitle: "Eclipse Abyssal Atlas Dragon",
    tooltipLore: "Master of Geography & Spatial Systems, this winged cartography dragon evolves from Compass-Shell into Meridian-Wyrm, Atlas-Draco, and the colossal World-Tide Atlas Dragon or Astral Meridian Wyvern.",
    palette: { ink: "#0F2630", primary: "#1FA89A", shadow: "#115E6B", rim: "#A6FFEE", accent: "#F7C948", cream: "#EAFBF0" },
    geoPerks: [
      { stage: 2, name: "Compass Pulse", desc: "Free target-zone pulse hint once per GeoZone round." },
      { stage: 3, name: "Trade Wind", desc: "+10% Archival Gold coin bonus on GeoZone streaks." }
    ],
    bossPerk: { name: "Cartographer's Strike", desc: "Deals 60 bonus spatial damage and reveals a geographic clue." },
    stages: [
      { stage: 1, formId: "geo_s1", name: "Compass-Shell", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "geo_s2", name: "Meridian-Wyrm", reqText: "100 Geography XP + 1 GeoZone Round" },
      { stage: 3, formId: "geo_s3", name: "Atlas-Draco", reqText: "280 Geography XP + 2 GeoZone Rounds (Unlocks Eclipse Form)" },
      { stage: 4, formId: "geo_s4a", name: "Branch Specialist", reqText: "540 Geography XP + Primary Source + Bloom 4" },
      { stage: 5, formId: "geo_s5a", name: "Mythic Sovereign", reqText: "900 Geography XP + Stage 4 Branch + 3 GeoZone Rounds" }
    ],
    branches: {
      A: { id: "A", s4FormId: "geo_s4a", s5FormId: "geo_s5a", name: "Tectonic Atlas-Wyrm", focus: "Physical Geography & Spatial Systems", color: "#38BDF8", mythicName: "World-Tide Atlas Dragon" },
      B: { id: "B", s4FormId: "geo_s4b", s5FormId: "geo_s5b", name: "Meridian Trade-Glider", focus: "Human Geography & Global Networks", color: "#F7C948", mythicName: "Astral Meridian Wyvern" }
    }
  },
  {
    id: "civics",
    prefix: "civ",
    domainId: "civics",
    domainLabel: "Civics & Governance",
    standardsCode: "C3.D2.Civ · NSCG.I–V · VT-AOE.CIV",
    starterName: "Charter-Pip",
    archetype: "Civics & Governance Celestial Phoenix Lineage",
    magicClass: "Constitutional Spirit & Solar Phoenix",
    element: "Solar-Justice",
    magicCircle: "zodiac",
    signatureMagic: "Quorum Scales Sigil & Charter Rebirth Flame",
    eclipseTitle: "Eclipse Sovereign Quorum Phoenix",
    tooltipLore: "Guardian of Civics & Governance bearing the Golden Scales constellation, ascending from Charter-Pip and Quorum-Talon into Sovereign-Gryph and the Sovereign Charter Phoenix or Celestial Quorum Griffin.",
    palette: { ink: "#1C1536", primary: "#4C3F91", shadow: "#2E2463", rim: "#DDD6FE", accent: "#FFCF4D", cream: "#F8F3E6" },
    bossPerk: { name: "Constitutional Veto", desc: "Blocks the Boss's next attack and restores +20 HP." },
    stages: [
      { stage: 1, formId: "civ_s1", name: "Charter-Pip", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "civ_s2", name: "Quorum-Talon", reqText: "100 Civics XP + 1 Standards Quiz" },
      { stage: 3, formId: "civ_s3", name: "Sovereign-Gryph", reqText: "280 Civics XP + 1 Project Zero Routine (Unlocks Eclipse Form)" },
      { stage: 4, formId: "civ_s4a", name: "Branch Specialist", reqText: "540 Civics XP + Primary Source + Bloom 4" },
      { stage: 5, formId: "civ_s5a", name: "Mythic Sovereign", reqText: "900 Civics XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", s4FormId: "civ_s4a", s5FormId: "civ_s5a", name: "Solar Charter-Phoenix", focus: "Constitutional Law & Institutions", color: "#FFCF4D", mythicName: "Sovereign Charter Phoenix" },
      B: { id: "B", s4FormId: "civ_s4b", s5FormId: "civ_s5b", name: "Astral Quorum-Warden", focus: "Civic Participation & Democratic Rights", color: "#38BDF8", mythicName: "Celestial Quorum Griffin" }
    }
  },
  {
    id: "world_early",
    prefix: "we",
    domainId: "world_early",
    domainLabel: "World History & Ancient Civilizations",
    standardsCode: "C3.D2.His · NCHS.WH.1–5 · VT-AOE.HIS",
    starterName: "Chronicle-Kit",
    archetype: "World History & Ancient Civilizations Spirit-Fox Lineage",
    magicClass: "Nine-Tailed Chronicle Kitsune & Kirin",
    element: "Starlight-Flame",
    magicCircle: "kitsune",
    signatureMagic: "Nine-Orb Chronicle Flame & Silk-Road Mirage",
    eclipseTitle: "Eclipse Moonlit Chronicle-Fox",
    tooltipLore: "Keeper of World History & Ancient Civilizations wreathed in astral embers, evolving from Chronicle-Kit and Silk-Vulpis into Epoch-Kitsune and the Astral Chronicle Kitsune or Celestial Epoch Kirin.",
    palette: { ink: "#22122B", primary: "#26468A", shadow: "#172554", rim: "#FDE68A", accent: "#F5B700", cream: "#FEF3C7" },
    bossPerk: { name: "Astrolabe Sight", desc: "Eliminates 2 wrong distractors on the current Boss question." },
    stages: [
      { stage: 1, formId: "we_s1", name: "Chronicle-Kit", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "we_s2", name: "Silk-Vulpis", reqText: "100 World History XP + 1 Standards Quiz" },
      { stage: 3, formId: "we_s3", name: "Epoch-Kitsune", reqText: "280 World History XP + 1 Flashcard Deck (Unlocks Eclipse Form)" },
      { stage: 4, formId: "we_s4a", name: "Branch Specialist", reqText: "540 World History XP + Primary Source + Bloom 4" },
      { stage: 5, formId: "we_s5a", name: "Mythic Sovereign", reqText: "900 World History XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", s4FormId: "we_s4a", s5FormId: "we_s5a", name: "Starlight Chronicle-Fox", focus: "Classical Eras & Silk Road Exchange", color: "#F5B700", mythicName: "Astral Chronicle Kitsune" },
      B: { id: "B", s4FormId: "we_s4b", s5FormId: "we_s5b", name: "Steppe Epoch-Kirin", focus: "Empires & Cross-Cultural Networks", color: "#2DD4BF", mythicName: "Celestial Epoch Kirin" }
    }
  },
  {
    id: "world_modern",
    prefix: "wm",
    domainId: "world_modern",
    domainLabel: "Modern Global History & Geopolitics",
    standardsCode: "C3.D2.His · NCHS.WH.6–9 · VT-AOE.HIS",
    starterName: "Codex-Spark",
    archetype: "Modern Global History & Archive Wyvern Lineage",
    magicClass: "Chrono-Codex Dragon & Sky-Wyvern",
    element: "Chrono-Alloy",
    magicCircle: "alchemy",
    signatureMagic: "Codex Transmutation & Enlightenment Surge",
    eclipseTitle: "Eclipse Obsidian Codex-Dragon",
    tooltipLore: "Forged where Enlightenment archives meet modern global networks, ascending from Codex-Spark and Conduit-Drake into Archive-Wyvern and the Chronos Codex Dragon or Grand Archival Sky-Sovereign.",
    palette: { ink: "#141933", primary: "#1E3A5F", shadow: "#0F1E36", rim: "#BAE6FD", accent: "#F97316", cream: "#E0F2FE" },
    bossPerk: { name: "Enlightenment Surge", desc: "Doubles damage on your next correct strike against the Boss." },
    stages: [
      { stage: 1, formId: "wm_s1", name: "Codex-Spark", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "wm_s2", name: "Conduit-Drake", reqText: "100 Global History XP + 1 Standards Quiz" },
      { stage: 3, formId: "wm_s3", name: "Archive-Wyvern", reqText: "280 Global History XP + 1 Project Zero Routine (Unlocks Eclipse Form)" },
      { stage: 4, formId: "wm_s4a", name: "Branch Specialist", reqText: "540 Global History XP + Primary Source + Bloom 4" },
      { stage: 5, formId: "wm_s5a", name: "Mythic Sovereign", reqText: "900 Global History XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", s4FormId: "wm_s4a", s5FormId: "wm_s5a", name: "Aether Codex-Automaton", focus: "Scientific & Constitutional Revolutions", color: "#38BDF8", mythicName: "Chronos Codex Dragon" },
      B: { id: "B", s4FormId: "wm_s4b", s5FormId: "wm_s5b", name: "Meridian Archive-Legion", focus: "Global Convergence & Geopolitics", color: "#F97316", mythicName: "Grand Archival Sky-Sovereign" }
    }
  },
  {
    id: "us_conflict",
    prefix: "us",
    domainId: "us_conflict",
    domainLabel: "U.S. History & Primary Inquiry",
    standardsCode: "C3.D2.His · NCHS.US.1–10 · VT-AOE.HIS",
    starterName: "Epoch-Fawn",
    archetype: "U.S. History & Primary Inquiry Archive-Stag Lineage",
    magicClass: "Primary Archive Spirit & Sentinel Stag",
    element: "Sylvan-Amber",
    magicCircle: "worldtree",
    signatureMagic: "Five-Orb Archive Shield & Lantern of Corroboration",
    eclipseTitle: "Eclipse Twilight Archive Sentinel",
    tooltipLore: "Guardian of U.S. History & Primary Inquiry carrying the archival lantern of evidence, awakening from Epoch-Fawn and Witness-Bough into Chronicle-Stag and the Five-Orb Archive Sentinel or Radiant Civic Guardian.",
    palette: { ink: "#1C1B2E", primary: "#475569", shadow: "#1E3F35", rim: "#FEF08A", accent: "#FBBF24", cream: "#FEF3C7" },
    bossPerk: { name: "Lantern of Witness", desc: "Heals +30 HP and fortifies your creature against Static fog." },
    stages: [
      { stage: 1, formId: "us_s1", name: "Epoch-Fawn", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "us_s2", name: "Witness-Bough", reqText: "100 U.S. History XP + 1 Standards Quiz" },
      { stage: 3, formId: "us_s3", name: "Chronicle-Stag", reqText: "280 U.S. History XP + 1 Primary Source Case (Unlocks Eclipse Form)" },
      { stage: 4, formId: "us_s4a", name: "Branch Specialist", reqText: "540 U.S. History XP + Thinking Routine + Bloom 4" },
      { stage: 5, formId: "us_s5a", name: "Mythic Sovereign", reqText: "900 U.S. History XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", s4FormId: "us_s4a", s5FormId: "us_s5a", name: "Primary Archive-Elder", focus: "Primary Sourcing & Historical Causation", color: "#FBBF24", mythicName: "Five-Orb Archive Sentinel" },
      B: { id: "B", s4FormId: "us_s4b", s5FormId: "us_s5b", name: "Constitutional Seraph", focus: "Rights, Amendments & Democratic Debate", color: "#4ADE80", mythicName: "Radiant Civic Guardian" }
    }
  },
  {
    id: "econ_inquiry",
    prefix: "eq",
    domainId: "econ_inquiry",
    domainLabel: "Economics, Trade & C3 Civic Inquiry",
    standardsCode: "C3.D1/D2.Eco/D4 · NCEE.1–20 · VT-AOE.ECO",
    starterName: "Barter-Kit",
    archetype: "Economics, Trade & C3 Inquiry Grimoire-Sphinx Lineage",
    magicClass: "Winged Ledger-Feline & C3 Grimoire Sphinx",
    element: "Prism-Arcane",
    magicCircle: "grimoire",
    signatureMagic: "Market Equilibrium Shift & C3 Inquiry Lens",
    eclipseTitle: "Eclipse Astral Bullion Sovereign",
    tooltipLore: "Champion of Economics, Trade & C3 Civic Inquiry evolving from Barter-Kit and Ledger-Lynx into Bullion-Panther and the Regulus Bullion Sovereign or Obsidian Inquiry Archivist.",
    palette: { ink: "#1F1635", primary: "#4A2B7A", shadow: "#2E1065", rim: "#F5D0FE", accent: "#E879F9", cream: "#FEF9C3" },
    bossPerk: { name: "Lateral Lens", desc: "Eliminates 2 wrong distractors AND deals +35 critical analysis damage." },
    stages: [
      { stage: 1, formId: "eq_s1", name: "Barter-Kit", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "eq_s2", name: "Ledger-Lynx", reqText: "100 Economics & Inquiry XP + 1 Standards Quiz" },
      { stage: 3, formId: "eq_s3", name: "Bullion-Panther", reqText: "280 Economics & Inquiry XP + 1 Question Forge (Unlocks Eclipse Form)" },
      { stage: 4, formId: "eq_s4a", name: "Branch Specialist", reqText: "540 Economics & Inquiry XP + Primary Source + Bloom 4" },
      { stage: 5, formId: "eq_s5a", name: "Mythic Sovereign", reqText: "900 Economics & Inquiry XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", s4FormId: "eq_s4a", s5FormId: "eq_s5a", name: "Gilded Bullion-Alchemist", focus: "Economics, Markets & Fiscal Policy", color: "#FACC15", mythicName: "Regulus Bullion Sovereign" },
      B: { id: "B", s4FormId: "eq_s4b", s5FormId: "eq_s5b", name: "C3 Grimoire-Sphinx", focus: "C3 Inquiry, Executive Functioning & Media Literacy", color: "#67E8F9", mythicName: "Obsidian Inquiry Archivist" }
    }
  }
];

/* ==========================================================================
   12 SUMMONABLE GATE-KEY MAGICAL SPIRITS & FAMILIARS (BESTIARY OVERHAUL)
   Inspired by the full breadth of Magical Creature archetypes (Silver, Gold,
   and Eclipse Gate Keys), each with bespoke HiDPI Canvas2D rendering!
   ========================================================================== */
export const MAGICAL_SPIRIT_BESTIARY = [
  /* --- SILVER GATE KEYS (4 Field Familiars) --- */
  {
    id: "sky_feline",
    name: "Aera-Puff",
    title: "Winged Sky-Feline Familiar",
    keyTier: "silver",
    magicClass: "Aera Sky-Feline",
    element: "Sky-Wind",
    magicCircle: "zodiac",
    color: "#38BDF8",
    icon: "🪽",
    coinCost: 0,
    unlockHint: "Starter Silver Key (Unlocked for all scholars!)",
    lore: "A spirited sky-blue winged cat familiar born with innate Aera flight magic. Cheerfully hovers beside scholars during Quick Checks and Boss duels.",
    bonus: { kind: "streak_coins", pct: 5, label: "+5% Coin Bonus on Qualifying Activities" },
    checkUnlock: () => true
  },
  {
    id: "compass_penguin",
    name: "Pyxis-Pip",
    title: "Celestial Compass Avian",
    keyTier: "silver",
    magicClass: "Celestial Constellation Spirit",
    element: "True-North",
    magicCircle: "compass",
    color: "#FB7185",
    icon: "🧭",
    coinCost: 60,
    unlockHint: "Complete 1 GEO Zone Round (or 60 Coins)",
    lore: "A crimson-plumaged celestial penguin crowned with a spinning golden brass compass dial that always points toward magnetic north and hidden map coordinates.",
    bonus: { kind: "domain_xp", domain: "geo", pct: 5, label: "+5% GEO Zone & Geography EXP" },
    checkUnlock: (p) => (p?.domainStats?.geo?.geoRoundsDone || 0) >= 1
  },
  {
    id: "pendulum_owl",
    name: "Chrono-Chime",
    title: "Celestial Pendulum Owl",
    keyTier: "silver",
    magicClass: "Celestial Timepiece Spirit",
    element: "Chrono-Brass",
    magicCircle: "alchemy",
    color: "#FBBF24",
    icon: "🕰️",
    coinCost: 75,
    unlockHint: "Reach 150 Total EXP (or 75 Coins)",
    lore: "A bronze-and-sapphire timepiece spirit owl whose chest holds a gently swinging golden pendulum, helping scholars pace timed essays and historical timelines.",
    bonus: { kind: "activity_xp", types: ["quickcheck", "ap_mcq", "ap_frq"], pct: 5, label: "+5% Quick Check & Timed AP EXP" },
    checkUnlock: (p) => (p?.xp || 0) >= 150
  },
  {
    id: "winged_koi",
    name: "Hane-Ripple",
    title: "Gossamer Sky-Koi Spirit",
    keyTier: "silver",
    magicClass: "Aerial Aquatic Spirit",
    element: "Tidal-Mist",
    magicCircle: "compass",
    color: "#2DD4BF",
    icon: "🐟",
    coinCost: 75,
    unlockHint: "Master 2 Study Deck Cards (or 75 Coins)",
    lore: "An iridescent sky-swimming fish spirit with translucent gossamer wing-fins, symbolizing maritime trade currents and cultural exchange across open oceans.",
    bonus: { kind: "domain_xp", domain: "world_modern", pct: 5, label: "+5% Modern World & Trade EXP" },
    checkUnlock: (p) => Object.values(p?.studyProgress?.deckBuckets || {}).filter((v) => v === "mastered").length >= 2
  },

  /* --- GOLD GATE KEYS (4 Mythic Guardians) --- */
  {
    id: "machias_golem",
    name: "Alche-Core",
    title: "Runic Machias Automaton",
    keyTier: "gold",
    magicClass: "Alchemical Machias & Golem",
    element: "Aether-Alloy",
    magicCircle: "alchemy",
    color: "#60A5FA",
    icon: "⚙️",
    coinCost: 120,
    unlockHint: "Reach 300 Total EXP (or 120 Coins)",
    lore: "A living metallic-crystal automaton powered by geometric transmutation circles and precision optical lenses that analyze economic systems and civic institutions.",
    bonus: { kind: "domain_xp", domain: "econ_inquiry", pct: 6, label: "+6% Economics & Inquiry EXP" },
    checkUnlock: (p) => (p?.xp || 0) >= 300
  },
  {
    id: "vulcan_titan",
    name: "Frost-Crag",
    title: "Alpine Peak Guardian",
    keyTier: "gold",
    magicClass: "Mountain Highland Titan",
    element: "Alpine-Frost",
    magicCircle: "worldtree",
    color: "#7DD3FC",
    icon: "🏔️",
    coinCost: 130,
    unlockHint: "Defeat 1 Boss Arena Guardian (or 130 Coins)",
    lore: "A noble snow-maned highland guardian dwelling in high Green Mountain passes, adorned with five luminous alpine rune-marks that fortify allies in Boss Arena trials.",
    bonus: { kind: "boss_hp", value: 15, label: "+15 Max HP in Boss Arena Battles" },
    checkUnlock: (p) => (p?.bossProgress?.defeated?.length || 0) >= 1
  },
  {
    id: "sand_leviathan",
    name: "Dune-Serpent",
    title: "Oasis Sand-Wyrm",
    keyTier: "gold",
    magicClass: "Desert Serpent & Star-Beast",
    element: "Amber-Dune",
    magicCircle: "kitsune",
    color: "#F59E0B",
    icon: "🐉",
    coinCost: 130,
    unlockHint: "Solve 2 Primary Source Cases (or 130 Coins)",
    lore: "An armored gold-and-lapis desert wyrm gliding over Silk Road dunes and trans-Saharan caravan trails, unearthing buried primary manuscripts.",
    bonus: { kind: "domain_xp", domain: "world_early", pct: 6, label: "+6% Ancient & Medieval World EXP" },
    checkUnlock: (p) => Object.values(p?.domainStats || {}).reduce((s, d) => s + (d?.primarySourcesDone || 0), 0) >= 2
  },
  {
    id: "world_seed",
    name: "Sylva-Orb",
    title: "Five-Orb World-Tree Sprite",
    keyTier: "gold",
    magicClass: "World-Tree Seed Guardian",
    element: "Verdant-Aether",
    magicCircle: "worldtree",
    color: "#4ADE80",
    icon: "🌳",
    coinCost: 140,
    unlockHint: "Complete 2 Project Zero Routines (or 140 Coins)",
    lore: "A living-wood canopy guardian orbited by five hovering emerald resonance orbs—one for each of the Five Core Social Studies Domains.",
    bonus: { kind: "activity_xp", types: ["primary", "routine", "qforge"], pct: 6, label: "+6% Sourcing, Project Zero & Question Forge EXP" },
    checkUnlock: (p) => (p?.studyProgress?.savedRoutines?.length || 0) >= 2
  },

  /* --- ECLIPSE GATE KEYS (4 Apex Spirits) --- */
  {
    id: "solar_phoenix",
    name: "Ignis-Aura",
    title: "Immortal Relic Phoenix",
    keyTier: "eclipse",
    magicClass: "Immortal Phoenix & Seraph",
    element: "Solar-Rebirth",
    magicCircle: "zodiac",
    color: "#F97316",
    icon: "🔥",
    coinCost: 220,
    unlockHint: "Defeat 3 Boss Guardians (or 220 Coins)",
    lore: "An armored golden-crimson rebirth phoenix crowned by three luminous vertical crest gems, unleashing scorching insight strikes in Disciplinary Boss duels.",
    bonus: { kind: "boss_crit", pct: 10, label: "+10% Boss Battle Strike Damage" },
    checkUnlock: (p) => (p?.bossProgress?.defeated?.length || 0) >= 3
  },
  {
    id: "nine_tail_yokai",
    name: "Astral-Kitsune",
    title: "Nine-Tailed Spirit Fox",
    keyTier: "eclipse",
    magicClass: "Nine-Tailed Mythic Yokai",
    element: "Moon-Spirit",
    magicCircle: "kitsune",
    color: "#E879F9",
    icon: "🦊",
    coinCost: 240,
    unlockHint: "Reach 500 EXP & Bloom Level 5+ (or 240 Coins)",
    lore: "A moonlit silver-and-violet spirit fox whose nine flowing flame-tipped tails illuminate hidden author bias, multiple viewpoints, and deep historical causation.",
    bonus: { kind: "bloom_xp", minBloom: 4, pct: 8, label: "+8% EXP on Bloom Level 4–6 Mastery" },
    checkUnlock: (p) => (p?.xp || 0) >= 500 && Object.values(p?.domainStats || {}).some((s) => (s?.highestBloom || 1) >= 5)
  },
  {
    id: "abyssal_kraken",
    name: "Thalassa-Deep",
    title: "Abyssal Ocean Leviathan",
    keyTier: "eclipse",
    magicClass: "Abyssal Sea-Guardian",
    element: "Bioluminescent-Tide",
    magicCircle: "compass",
    color: "#22D3EE",
    icon: "🐙",
    coinCost: 240,
    unlockHint: "Complete 3 GEO Zone Rounds (or 240 Coins)",
    lore: "A crowned deep-ocean sapphire leviathan trailing glowing bioluminescent currents, commanding maritime geography, strait chokepoints, and world atlases.",
    bonus: { kind: "domain_xp", domain: "geo", pct: 10, label: "+10% GEO Zone & Spatial Atlas EXP" },
    checkUnlock: (p) => (p?.domainStats?.geo?.geoRoundsDone || 0) >= 3
  },
  {
    id: "grimoire_seraph",
    name: "Codex-Ether",
    title: "Runic Grimoire Seraph",
    keyTier: "eclipse",
    magicClass: "Tome-Construct & Eclipse Seraph",
    element: "Starlight-Obsidian",
    magicCircle: "grimoire",
    color: "#C084FC",
    icon: "📖",
    coinCost: 260,
    unlockHint: "Complete an AP Activity or Reach Stage 4 (or 260 Coins)",
    lore: "Born from an illuminated archival grimoire surrounded by interlocking Eclipse Magic Circles, channeling peak synthesis across AP DBQs, LEQs, and C3 Inquiries.",
    bonus: { kind: "activity_xp", types: ["ap_mcq", "ap_frq", "ap_deck", "routine"], pct: 10, label: "+10% AP Mastery Arena & Inquiry EXP" },
    checkUnlock: (p) =>
      ((p?.apProgress?.mcqTotal || 0) + (p?.apProgress?.frqsCompleted || 0)) >= 1 ||
      Object.values(p?.creatures || {}).some((c) => (c?.stage || 1) >= 4)
  }
];

export function getCreatureMeta(domainId) {
  return SS_CREATURES.find((c) => c.id === domainId) || SS_CREATURES[0];
}

export function getSpiritMeta(spiritId) {
  return MAGICAL_SPIRIT_BESTIARY.find((s) => s.id === spiritId) || null;
}

/**
 * Computes all unlocked Gate-Key Spirits from both stored profile unlocks and live milestones.
 * Non-mutating read unless persist=true; guarantees Starter Silver Key ("sky_feline") is always unlocked.
 */
export function evaluateUnlockedSpirits(profile, { persist = false } = {}) {
  const stored = Array.isArray(profile?.accolades?.unlockedSpirits) ? profile.accolades.unlockedSpirits : [];
  const unlocked = new Set(["sky_feline", ...stored]);
  const newlyUnlocked = [];
  for (const sp of MAGICAL_SPIRIT_BESTIARY) {
    if (!unlocked.has(sp.id) && typeof sp.checkUnlock === "function" && sp.checkUnlock(profile)) {
      unlocked.add(sp.id);
      newlyUnlocked.push(sp.name);
    }
  }
  const list = Array.from(unlocked);
  if (persist && profile) {
    profile.accolades = profile.accolades || {};
    profile.accolades.unlockedSpirits = list;
    if (!profile.accolades.activeSpiritId) profile.accolades.activeSpiritId = "sky_feline";
  }
  return { unlockedIds: list, newlyUnlocked };
}

export function getActiveSpirit(profile) {
  const activeId = profile?.accolades?.activeSpiritId || "sky_feline";
  return getSpiritMeta(activeId) || MAGICAL_SPIRIT_BESTIARY[0];
}

export function evaluateCreatureEvolution(domainId, creatureState, domainStat) {
  const xp = Math.max(0, Number(creatureState?.xp) || 0);
  const stat = domainStat || {};
  let stage = 1;
  if (xp >= 100) stage = 2;
  if (xp >= 280) stage = 3;
  if (xp >= 540 && (stat.primarySourcesDone >= 1 || stat.highestBloom >= 3 || xp >= 650)) stage = 4;
  if (xp >= 900 && creatureState?.branch) stage = 5;

  const canChooseBranch = stage >= 4 && !creatureState?.branch;
  const nextStageObj = STAGE_LABELS.find((s) => s.stage === Math.min(5, stage + 1));
  const curStageObj = STAGE_LABELS.find((s) => s.stage === stage) || STAGE_LABELS[0];
  const progressPct = stage >= 5
    ? 100
    : Math.max(0, Math.min(100, Math.round(((xp - curStageObj.xpReq) / Math.max(1, nextStageObj.xpReq - curStageObj.xpReq)) * 100)));

  return { stage, canChooseBranch, progressPct, nextXpReq: nextStageObj ? nextStageObj.xpReq : 900 };
}

export function getCreatureDisplayName(domainId, creatureState) {
  const meta = getCreatureMeta(domainId);
  const stage = Number(creatureState?.stage) || 1;
  const br = creatureState?.branch;
  if (stage >= 5 && br && meta.branches[br]) return meta.branches[br].mythicName;
  if (stage >= 4 && br && meta.branches[br]) return meta.branches[br].name;
  const stObj = meta.stages.find((s) => s.stage === stage);
  return stObj ? stObj.name : meta.starterName;
}
