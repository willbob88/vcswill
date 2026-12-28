/* ==========================================================================
   VERMONT CREATURE SCHOOL — 42-FORM SOCIAL STUDIES CREATURE ROSTER
   6 Core Lineages x 7 Distinct Evolutionary Forms = 42 Forms
   (S1 Initiate -> S2 Apprentice -> S3 Scholar -> S4A/S4B -> S5A/S5B)
   Includes GEO Zone Biome Skins & 10 Specialized Subfield Relics.
   ========================================================================== */

export const STAGE_LABELS = [
  { stage: 1, title: "Initiate", xpReq: 0, ratio: "1 : 1.0", visualNote: "Chibi hatchling/cub, giant sparkling anime eyes, gentle float" },
  { stage: 2, title: "Apprentice", xpReq: 100, ratio: "1 : 1.45", visualNote: "Agile juvenile, diagonal lean, emerging horns & scarf-fins" },
  { stage: 3, title: "Scholar", xpReq: 280, ratio: "1 : 2.1", visualNote: "Heroic anime beast/drake, full wing span, disciplinary regalia & charms" },
  { stage: 4, title: "Branch Specialist (A / B)", xpReq: 540, ratio: "1 : 2.7", visualNote: "Dramatic divergent silhouette split, sweeping armor/plumes & intense aura" },
  { stage: 5, title: "Mythic Sovereign (A / B)", xpReq: 900, ratio: "1 : 3.4", visualNote: "Colossal levitating mythic dragon/sovereign + blazing flaming eyes" }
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

export const SS_CREATURES = [
  {
    id: "geo",
    prefix: "geo",
    domainId: "geo",
    starterName: "Pebble-Terra",
    archetype: "Sky-Turtle Dragon Lineage (GEO Zone Wired)",
    tooltipLore: "Echoing the VCS flying-turtle emblem, the Geography lineage evolves from spirited Pebble-Terra into the colossal Cartographer Leviathan or Silk-Wind Navigator.",
    palette: { ink: "#0F2630", primary: "#1FA89A", shadow: "#115E6B", rim: "#A6FFEE", accent: "#F7C948", cream: "#EAFBF0" },
    geoPerks: [
      { stage: 2, name: "Compass Pulse", desc: "Free target-zone pulse hint once per GEO Zone round." },
      { stage: 3, name: "Trade Wind", desc: "+10% Archival Gold coin bonus on GEO Zone streaks." }
    ],
    bossPerk: { name: "Cartographer's Strike", desc: "Deals 60 bonus spatial damage and reveals a geographic clue." },
    stages: [
      { stage: 1, formId: "geo_s1", name: "Pebble-Terra", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "geo_s2", name: "Atoll-Wyrmling", reqText: "100 Geo XP + 1 GEO Zone Round" },
      { stage: 3, formId: "geo_s3", name: "Compass-Drake", reqText: "280 Geo XP + 2 GEO Zone Rounds" },
      { stage: 4, formId: "geo_s4a", name: "Branch Specialist", reqText: "540 Geo XP + Primary Source + Bloom 4" },
      { stage: 5, formId: "geo_s5a", name: "Mythic Sovereign", reqText: "900 Geo XP + Stage 4 Branch + 3 GEO Rounds" }
    ],
    branches: {
      A: { id: "A", s4FormId: "geo_s4a", s5FormId: "geo_s5a", name: "Tectonic Atlas-Wyrm", focus: "Physical Geography & Geopolitics", color: "#38BDF8", mythicName: "Cartographer Leviathan" },
      B: { id: "B", s4FormId: "geo_s4b", s5FormId: "geo_s5b", name: "Tradewind Glider", focus: "Human Geography & Trade Networks", color: "#F7C948", mythicName: "Silk-Wind Navigator" }
    }
  },
  {
    id: "civics",
    prefix: "civ",
    domainId: "civics",
    starterName: "Pip-Chime",
    archetype: "Owl-Griffin & Phoenix Lineage",
    tooltipLore: "From keen-eyed fledgling owl-griffin Pip-Chime to Constitutional Phoenix or Agora Griffin, weighing justice, charters, and civic voice.",
    palette: { ink: "#1C1536", primary: "#4C3F91", shadow: "#2E2463", rim: "#DDD6FE", accent: "#FFCF4D", cream: "#F8F3E6" },
    bossPerk: { name: "Constitutional Veto", desc: "Blocks the Boss's next attack and restores +20 HP." },
    stages: [
      { stage: 1, formId: "civ_s1", name: "Pip-Chime", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "civ_s2", name: "Clause-Talon", reqText: "100 Civics XP + 1 Quick Check" },
      { stage: 3, formId: "civ_s3", name: "Tribune-Gryph", reqText: "280 Civics XP + 1 Project Zero Routine" },
      { stage: 4, formId: "civ_s4a", name: "Branch Specialist", reqText: "540 Civics XP + Primary Source + Bloom 4" },
      { stage: 5, formId: "civ_s5a", name: "Mythic Sovereign", reqText: "900 Civics XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", s4FormId: "civ_s4a", s5FormId: "civ_s5a", name: "Charter-Phoenix", focus: "Law & Institutions", color: "#FFCF4D", mythicName: "Constitutional Phoenix" },
      B: { id: "B", s4FormId: "civ_s4b", s5FormId: "civ_s5b", name: "Civic-Warden", focus: "Civic Action & Democracy", color: "#38BDF8", mythicName: "Agora Griffin" }
    }
  },
  {
    id: "world_early",
    prefix: "we",
    domainId: "world_early",
    starterName: "Cinder-Fennec",
    archetype: "Celestial Kitsune & Thunder-Kirin Lineage",
    tooltipLore: "A starry desert fennec evolving into the 9-tailed Caliphate Celestial Kitsune or crackling Steppe Thunder-Kirin.",
    palette: { ink: "#22122B", primary: "#26468A", shadow: "#172554", rim: "#FDE68A", accent: "#F5B700", cream: "#FEF3C7" },
    bossPerk: { name: "Astrolabe Sight", desc: "Eliminates 2 wrong distractors on the current Boss question." },
    stages: [
      { stage: 1, formId: "we_s1", name: "Cinder-Fennec", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "we_s2", name: "Mirage-Vulpix", reqText: "100 World (to 1500s) XP + 1 Quick Check" },
      { stage: 3, formId: "we_s3", name: "Astrolabe-Fox", reqText: "280 World XP + 1 Study Deck Session" },
      { stage: 4, formId: "we_s4a", name: "Branch Specialist", reqText: "540 World XP + Primary Source + Bloom 4" },
      { stage: 5, formId: "we_s5a", name: "Mythic Sovereign", reqText: "900 World XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", s4FormId: "we_s4a", s5FormId: "we_s5a", name: "Starlight Nine-Tail", focus: "Golden Ages & Silk Road", color: "#F5B700", mythicName: "Caliphate Celestial Kitsune" },
      B: { id: "B", s4FormId: "we_s4b", s5FormId: "we_s5b", name: "Gale-Steppe Drake", focus: "Empires & Cross-Cultural Exchange", color: "#2DD4BF", mythicName: "Steppe Thunder-Kirin" }
    }
  },
  {
    id: "world_modern",
    prefix: "wm",
    domainId: "world_modern",
    starterName: "Quill-Pip",
    archetype: "Sky-Sail Wyvern & Prismatic Dragon Lineage",
    tooltipLore: "Starting as ink-winged wyvern Quill-Pip, soaring into the Enlightenment Aether-Dragon or Global Web Sovereign.",
    palette: { ink: "#141933", primary: "#1E3A5F", shadow: "#0F1E36", rim: "#BAE6FD", accent: "#F97316", cream: "#E0F2FE" },
    bossPerk: { name: "Enlightenment Surge", desc: "Doubles damage on your next correct strike against the Boss." },
    stages: [
      { stage: 1, formId: "wm_s1", name: "Quill-Pip", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "wm_s2", name: "Sextant-Drake", reqText: "100 World (1500–Present) XP + 1 Quick Check" },
      { stage: 3, formId: "wm_s3", name: "Galleon-Wyvern", reqText: "280 World XP + 1 Project Zero Routine" },
      { stage: 4, formId: "wm_s4a", name: "Branch Specialist", reqText: "540 World XP + Primary Source + Bloom 4" },
      { stage: 5, formId: "wm_s5a", name: "Mythic Sovereign", reqText: "900 World XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", s4FormId: "wm_s4a", s5FormId: "wm_s5a", name: "Prism-Wyrm", focus: "Ideas & Revolutions", color: "#38BDF8", mythicName: "Enlightenment Aether-Dragon" },
      B: { id: "B", s4FormId: "wm_s4b", s5FormId: "wm_s5b", name: "Meridian Serpent", focus: "Global Convergence & Empires", color: "#F97316", mythicName: "Global Web Sovereign" }
    }
  },
  {
    id: "us_conflict",
    prefix: "us",
    domainId: "us_conflict",
    starterName: "Ember-Fawn",
    archetype: "Forest-Spirit Dragon-Stag Lineage",
    tooltipLore: "An ethereal forest-spirit fawn carrying a warm watch-lantern—embodying primary witness, memory, empathy, and peacemaking.",
    palette: { ink: "#1C1B2E", primary: "#475569", shadow: "#1E3F35", rim: "#FEF08A", accent: "#FBBF24", cream: "#FEF3C7" },
    bossPerk: { name: "Lantern of Witness", desc: "Heals +30 HP and fortifies your creature against Static fog." },
    stages: [
      { stage: 1, formId: "us_s1", name: "Ember-Fawn", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "us_s2", name: "Vigil-Buck", reqText: "100 U.S. History XP + 1 Quick Check" },
      { stage: 3, formId: "us_s3", name: "Lantern-Stag", reqText: "280 U.S. History XP + 1 Primary Source Case" },
      { stage: 4, formId: "us_s4a", name: "Branch Specialist", reqText: "540 U.S. History XP + Thinking Routine + Bloom 4" },
      { stage: 5, formId: "us_s5a", name: "Mythic Sovereign", reqText: "900 U.S. History XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", s4FormId: "us_s4a", s5FormId: "us_s5a", name: "Memory-Warden", focus: "Primary Witness & Truth", color: "#FBBF24", mythicName: "Sentinel of Memory" },
      B: { id: "B", s4FormId: "us_s4b", s5FormId: "us_s5b", name: "Olive-Strider", focus: "Diplomacy & Reconciliation", color: "#4ADE80", mythicName: "Dove-Crowned Peacemaker" }
    }
  },
  {
    id: "econ_inquiry",
    prefix: "eq",
    domainId: "econ_inquiry",
    starterName: "Facet-Kit",
    archetype: "Crystal-Panther & Sphinx-Dragon Lineage",
    tooltipLore: "Starting as crystal-eared lynx Facet-Kit, evolving into the sharp Market Alchemist or truth-seeing Archivist Sphinx.",
    palette: { ink: "#1F1635", primary: "#4A2B7A", shadow: "#2E1065", rim: "#F5D0FE", accent: "#E879F9", cream: "#FEF9C3" },
    bossPerk: { name: "Lateral Lens", desc: "Eliminates 2 wrong distractors AND deals +35 critical analysis damage." },
    stages: [
      { stage: 1, formId: "eq_s1", name: "Facet-Kit", reqText: "Starter Companion (Unlocked)" },
      { stage: 2, formId: "eq_s2", name: "Ledger-Lynx", reqText: "100 Inquiry XP + 1 Quick Check" },
      { stage: 3, formId: "eq_s3", name: "Prism-Lynx", reqText: "280 Inquiry XP + 1 Question Forge" },
      { stage: 4, formId: "eq_s4a", name: "Branch Specialist", reqText: "540 Inquiry XP + Primary Source + Bloom 4" },
      { stage: 5, formId: "eq_s5a", name: "Mythic Sovereign", reqText: "900 Inquiry XP + Stage 4 Branch" }
    ],
    branches: {
      A: { id: "A", s4FormId: "eq_s4a", s5FormId: "eq_s5a", name: "Gilded Chimera-Lion", focus: "Economics & Systems", color: "#FACC15", mythicName: "Market Alchemist" },
      B: { id: "B", s4FormId: "eq_s4b", s5FormId: "eq_s5b", name: "Scroll-Sphinx", focus: "Sourcing, Corroboration & Media Literacy", color: "#67E8F9", mythicName: "Archivist Sphinx" }
    }
  }
];

export function getCreatureMeta(domainId) {
  return SS_CREATURES.find((c) => c.id === domainId) || SS_CREATURES[0];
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
