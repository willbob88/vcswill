/* ==========================================================================
   VERMONT CREATURE SCHOOL — SOCIAL STUDIES CREATURE ROSTER & EVOLUTION ENGINE
   6 Domain Lineages · 5 Stages Each + Stage 4/5 Branching Specialization
   Includes GEO Zone Biome Skins, Passive Perks, and Boss Combat Abilities.
   ========================================================================== */

export const STAGE_LABELS = [
  { stage: 1, title: "Initiate", xpReq: 0, visualNote: "Clean anime silhouette + subtle glow" },
  { stage: 2, title: "Apprentice", xpReq: 100, visualNote: "Sharpened crest + awakened aura" },
  { stage: 3, title: "Scholar", xpReq: 280, visualNote: "Disciplinary regalia + twinkling charms" },
  { stage: 4, title: "Specialist (Branch A/B)", xpReq: 540, visualNote: "Dynamic aura + Branch Specialization form" },
  { stage: 5, title: "Mythic Sovereign", xpReq: 900, visualNote: "Flaming eyes + mythic aura + animated emblem" }
];

export const GEO_BIOME_SKINS = [
  { id: "default", name: "Champlain Emerald", unlockHint: "Starter Biome", colors: ["#2dd4bf", "#0f766e", "#1e3a8a"] },
  { id: "alpine", name: "Alpine Summit", unlockHint: "Complete a GEO Zone Alpine/Vermont challenge", colors: ["#bae6fd", "#0284c7", "#334155"] },
  { id: "silk_road", name: "Silk Road Desert", unlockHint: "Complete a GEO Zone Silk Road or Timbuktu challenge", colors: ["#fde047", "#d97706", "#78350f"] },
  { id: "maritime", name: "Maritime Archipelago", unlockHint: "Complete a GEO Zone Maritime or Indian Ocean challenge", colors: ["#67e8f9", "#0891b2", "#1e1b4b"] }
];

export const SUBFIELD_RELICS = [
  { id: "archaeology", subfieldName: "Archaeology & Material Culture", relicName: "Trowel of Çatalhöyük", icon: "🏺", color: "#f59e0b", bonusPct: 5, desc: "+5% EXP on Archaeology & Material Culture questions + golden excavation charm." },
  { id: "law_jurisprudence", subfieldName: "Law, Jurisprudence & Street Law", relicName: "Scales of Precedent", icon: "⚖️", color: "#60a5fa", bonusPct: 5, desc: "+5% EXP on Law & Jurisprudence questions + luminous bronze scales charm." },
  { id: "public_history", subfieldName: "Public History, Archival & Museum Studies", relicName: "Curator's Lantern Key", icon: "🏛️", color: "#fde047", bonusPct: 5, desc: "+5% EXP on Public History & Archives questions + archival key charm." },
  { id: "historiography_oral", subfieldName: "Historiography & Oral History", relicName: "Storyteller's Cylinder", icon: "🎙️", color: "#c084fc", bonusPct: 5, desc: "+5% EXP on Historiography & Oral History questions + chronicle echo charm." },
  { id: "demography_urban", subfieldName: "Demography & Urban Studies", relicName: "Civic Grid Astrolabe", icon: "🏙️", color: "#38bdf8", bonusPct: 5, desc: "+5% EXP on Demography & Urban Studies questions + skyline astrolabe charm." },
  { id: "comparative_religion", subfieldName: "Comparative Religion & Mythology", relicName: "Prism of Myth", icon: "✨", color: "#e879f9", bonusPct: 5, desc: "+5% EXP on Comparative Religion & Mythology questions + prismatic lens charm." },
  { id: "cultural_media_history", subfieldName: "Cultural, Art, Food, Sports & Media History", relicName: "Gilded Printing Block", icon: "🎨", color: "#fb923c", bonusPct: 5, desc: "+5% EXP on Cultural & Media History questions + woodblock press charm." },
  { id: "environmental_history", subfieldName: "Environmental History & Human-Environment", relicName: "Watershed Amber Leaf", icon: "🌿", color: "#4ade80", bonusPct: 5, desc: "+5% EXP on Environmental History questions + emerald watershed charm." },
  { id: "peace_conflict_studies", subfieldName: "Peace, Conflict, Security & Reconciliation", relicName: "Olive-Branch Compass", icon: "🕊️", color: "#fb7185", bonusPct: 5, desc: "+5% EXP on Peace & Conflict Studies questions + dove-compass charm." },
  { id: "global_issues_leadership", subfieldName: "Current Events, Global Issues & Leadership", relicName: "Summit Envoy Medallion", icon: "🌐", color: "#2dd4bf", bonusPct: 5, desc: "+5% EXP on Global Issues & Leadership questions + envoy medallion charm." }
];

export function getSubfieldRelic(subfieldId) {
  return SUBFIELD_RELICS.find((r) => r.id === subfieldId) || null;
}

export const SS_CREATURES = [
  {
    id: "geo",
    domainId: "geo",
    starterName: "Terrapin-Atlas",
    archetype: "Compass-Shelled Flying Turtle-Cub",
    tooltipLore: "Echoing the VCS flying-turtle emblem, Terrapin-Atlas charts mountain ridges, ocean monsoons, and human migrations. Wired directly to the GEO Zone.",
    palette: { primary: "#2dd4bf", secondary: "#fde047", glow: "#14b8a6", mote: "#38bdf8" },
    geoPerks: [
      { stage: 2, name: "Compass Pulse", desc: "Free target-zone pulse hint once per GEO Zone round." },
      { stage: 3, name: "Trade Wind", desc: "+10% Archival Gold coin bonus on GEO Zone streaks." }
    ],
    bossPerk: { name: "Cartographer's Strike", desc: "Deals 60 bonus spatial damage and reveals a geographic clue." },
    stages: [
      { stage: 1, name: "Terrapin-Atlas", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, name: "Wayfinder Terrapin", reqText: "100 Geo XP + 1 GEO Zone Round" },
      { stage: 3, name: "Meridian Atlas", reqText: "280 Geo XP + 2 GEO Zone Rounds" },
      { stage: 4, name: "Branch Specialization", reqText: "540 Geo XP + Primary Source Case + Bloom 4" },
      { stage: 5, name: "Mythic Sovereign", reqText: "900 Geo XP + Stage 4 Branch + 3 GEO Rounds" }
    ],
    branches: {
      A: { id: "A", name: "Cartographer Leviathan", focus: "Physical Geography & Borders", color: "#38bdf8", mythicName: "Sovereign Cartographer Leviathan" },
      B: { id: "B", name: "Silk-Wind Navigator", focus: "Human Geography & Trade Networks", color: "#fde047", mythicName: "Mythic Silk-Wind Navigator" }
    }
  },
  {
    id: "civics",
    domainId: "civics",
    starterName: "Gavel-Owl",
    archetype: "Bronze-Scales Sentinel Owl",
    tooltipLore: "Perched on miniature bronze scales, Gavel-Owl weighs constitutional principles, civic duties, and checks and balances.",
    palette: { primary: "#60a5fa", secondary: "#fde047", glow: "#3b82f6", mote: "#93c5fd" },
    bossPerk: { name: "Constitutional Veto", desc: "Blocks the Boss's next attack and restores +20 HP." },
    stages: [
      { stage: 1, name: "Gavel-Owl", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, name: "Charter Owl", reqText: "100 Civics XP + 1 Quick Check" },
      { stage: 3, name: "Tribune Owl", reqText: "280 Civics XP + 1 Project Zero Routine" },
      { stage: 4, name: "Branch Specialization", reqText: "540 Civics XP + Primary Source Case + Bloom 4" },
      { stage: 5, name: "Mythic Sovereign", reqText: "900 Civics XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", name: "Constitutional Phoenix", focus: "Law & Institutions", color: "#fb7185", mythicName: "Sovereign Constitutional Phoenix" },
      B: { id: "B", name: "Agora Griffin", focus: "Civic Action & Democracy", color: "#60a5fa", mythicName: "Mythic Agora Griffin" }
    }
  },
  {
    id: "world_early",
    domainId: "world_early",
    starterName: "Astrolabe-Fox",
    archetype: "Celestial Brass-Ring Fennec",
    tooltipLore: "A desert fennec with glowing brass astrolabe rings orbiting its tail—keeper of river valleys, Silk Road oases, and Golden Age scholarship.",
    palette: { primary: "#f59e0b", secondary: "#fef08a", glow: "#d97706", mote: "#38bdf8" },
    bossPerk: { name: "Astrolabe Sight", desc: "Eliminates 2 wrong distractors on the current Boss question." },
    stages: [
      { stage: 1, name: "Astrolabe-Fox", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, name: "Caravan Fennec", reqText: "100 World (to 1500s) XP + 1 Quick Check" },
      { stage: 3, name: "House-of-Wisdom Fox", reqText: "280 World XP + 1 Study Deck Session" },
      { stage: 4, name: "Branch Specialization", reqText: "540 World XP + Primary Source Case + Bloom 4" },
      { stage: 5, name: "Mythic Sovereign", reqText: "900 World XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", name: "Caliphate Celestial Kitsune", focus: "Knowledge, Silk Road & Golden Ages", color: "#fde047", mythicName: "Mythic Celestial Kitsune" },
      B: { id: "B", name: "Steppe Thunder-Kirin", focus: "Empires & Cross-Cultural Exchange", color: "#38bdf8", mythicName: "Sovereign Thunder-Kirin" }
    }
  },
  {
    id: "world_modern",
    domainId: "world_modern",
    starterName: "Sextant-Drake",
    archetype: "Sail-Winged Maritime Dragon",
    tooltipLore: "With canvas-sail wings and ink-stained claws, Sextant-Drake navigates global convergence, Enlightenment ideas, and Atlantic revolutions.",
    palette: { primary: "#c084fc", secondary: "#38bdf8", glow: "#a855f7", mote: "#f472b6" },
    bossPerk: { name: "Enlightenment Surge", desc: "Doubles damage on your next correct strike against the Boss." },
    stages: [
      { stage: 1, name: "Sextant-Drake", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, name: "Galleon Drake", reqText: "100 World (1500–1800s) XP + 1 Quick Check" },
      { stage: 3, name: "Chronicle Wyvern", reqText: "280 World XP + 1 Project Zero Routine" },
      { stage: 4, name: "Branch Specialization", reqText: "540 World XP + Primary Source Case + Bloom 4" },
      { stage: 5, name: "Mythic Sovereign", reqText: "900 World XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", name: "Enlightenment Aether-Dragon", focus: "Ideas & Revolutions", color: "#c084fc", mythicName: "Mythic Aether-Dragon" },
      B: { id: "B", name: "Global Web Sovereign", focus: "Trade & Convergence", color: "#38bdf8", mythicName: "Grand Global Web Sovereign" }
    }
  },
  {
    id: "us_conflict",
    domainId: "us_conflict",
    starterName: "Lantern-Stag",
    archetype: "Watch-Lantern Guardian Stag",
    tooltipLore: "Carrying a warm watch-lantern in its antlers, Lantern-Stag stands for primary witness, remembrance, moral courage, and reconciliation.",
    palette: { primary: "#fb7185", secondary: "#fde047", glow: "#e11d48", mote: "#fda4af" },
    bossPerk: { name: "Lantern of Witness", desc: "Heals +30 HP and fortifies your creature against Static fog." },
    stages: [
      { stage: 1, name: "Lantern-Stag", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, name: "Vigilant Hart", reqText: "100 U.S. History XP + 1 Quick Check" },
      { stage: 3, name: "Chronicle Stag", reqText: "280 U.S. History XP + 1 Primary Source Case" },
      { stage: 4, name: "Branch Specialization", reqText: "540 U.S. History XP + Thinking Routine + Bloom 4" },
      { stage: 5, name: "Mythic Sovereign", reqText: "900 U.S. History XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", name: "Sentinel of Memory", focus: "Primary Witness & Historical Truth", color: "#fb7185", mythicName: "Mythic Sentinel of Memory" },
      B: { id: "B", name: "Dove-Crowned Peacemaker", focus: "Diplomacy, Reconciliation & Reconstruction", color: "#fef08a", mythicName: "Sovereign Dove-Crowned Peacemaker" }
    }
  },
  {
    id: "econ_inquiry",
    domainId: "econ_inquiry",
    starterName: "Prism-Lynx",
    archetype: "Crystal-Lens Inquiry Lynx",
    tooltipLore: "Its crystalline eyes refract claims into multiple perspectives—master of scarcity, corroboration, historiography, and lateral reading.",
    palette: { primary: "#38bdf8", secondary: "#c084fc", glow: "#0284c7", mote: "#fde047" },
    bossPerk: { name: "Lateral Lens", desc: "Eliminates 2 wrong distractors AND deals +35 critical analysis damage." },
    stages: [
      { stage: 1, name: "Prism-Lynx", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, name: "Lens-Walker Lynx", reqText: "100 Inquiry XP + 1 Quick Check" },
      { stage: 3, name: "Corroborator Lynx", reqText: "280 Inquiry XP + 1 Question Forge" },
      { stage: 4, name: "Branch Specialization", reqText: "540 Inquiry XP + Primary Source Case + Bloom 4" },
      { stage: 5, name: "Mythic Sovereign", reqText: "900 Inquiry XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", name: "Market Alchemist", focus: "Economics & Systems", color: "#fde047", mythicName: "Mythic Market Alchemist" },
      B: { id: "B", name: "Archivist Sphinx", focus: "Sourcing, Corroboration & Media Literacy", color: "#c084fc", mythicName: "Sovereign Archivist Sphinx" }
    }
  }
];

export function getCreatureMeta(domainId) {
  return SS_CREATURES.find((c) => c.id === domainId) || SS_CREATURES[0];
}

/**
 * Computes current stage (1-5) and whether Stage 4 branch selection is ready.
 */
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
