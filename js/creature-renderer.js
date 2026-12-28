/* ==========================================================================
   VERMONT CREATURE SCHOOL — MODERN ANIME CEL-SHADED 42-FORM VISUAL ENGINE
   - Unified viewBox="0 0 400 400" centered at (200, 220)
   - 6 Social Studies Lineages x 7 Distinct Forms = 42 Evolutionary Silhouettes
     (S1 Initiate 1:1.0 -> S2 Apprentice 1:1.45 -> S3 Scholar 1:2.1 ->
      S4A/S4B Divergent 1:2.7 -> S5A/S5B Mythic Sovereign 1:3.4)
   - True 3/4 Dynamic Perspective, Smooth Cubic/Quadratic Bezier Paths Only
   - 4-Pass Anime Coloring (Base Gradient + Hard 2-Tone Cel Shadow +
     High-Contrast Rim Light Arc + Soft Inner Face/Belly Tone)
   - Tinted Jewel-Tone Line Art (ZERO pure #000000 outlines)
   - Multi-Layered 7-Element Anime Eyes inside data-socket="eye_L" / "eye_R"
   - Instance-Scoped ID Factory (zero gradient collisions across cards)
   - 3-Tier LOD ("hero" | "card" | "badge") + IntersectionObserver offscreen pause
   - ZERO per-shape SVG feGaussianBlur filters (60fps Chromebook budget)
   - Socket-Mounted Anime Shop Accessories (28 items) & 10 Subfield Relics
   ========================================================================== */
(function (global) {
  "use strict";

  var audioCtx = null;
  var instanceCounter = 0;

  var STAGE_NAMES = ["Initiate", "Apprentice", "Scholar", "Branch Specialist", "Mythic Sovereign"];
  var STAGE_THRESHOLDS = [0, 100, 280, 540, 900];

  /* Scoped ID Factory — guarantees zero <defs> collisions across multiple cards */
  function createScopedId(instanceId, key) {
    return "vcs_" + instanceId + "_" + key;
  }

  /* 28 Social Studies Shop Items across 4 Categories */
  var SHOP_CATALOG = [
    /* 1. CREATURE HEADGEAR & REGALIA (7) */
    { id: "hg-astrolabe-halo", category: "headgear", slot: "headgear", name: "Brass Astrolabe Halo", rarity: "Rare", cost: 140, icon: "🌐", desc: "Rotating Silk Road brass astrolabe halo mounted behind the crown." },
    { id: "hg-laurel", category: "headgear", slot: "headgear", name: "Classical Laurel Wreath", rarity: "Common", cost: 65, icon: "🌿", desc: "Golden civic wreath worn by Athenian and Roman orators." },
    { id: "hg-compass-crest", category: "headgear", slot: "headgear", name: "Cartographer's Compass", rarity: "Common", cost: 75, icon: "🧭", desc: "Surveyor's brass compass pinned to your companion's brow." },
    { id: "hg-quill-plume", category: "headgear", slot: "headgear", name: "Archivist Quill Feather", rarity: "Common", cost: 60, icon: "🪶", desc: "Silver-dipped chronicle quill tucked beside the crown." },
    { id: "hg-diplomat-sash", category: "headgear", slot: "headgear", name: "Diplomatic Envoy Sash", rarity: "Rare", cost: 160, icon: "🎗️", desc: "Crimson-and-gold treaty sash mounted on the neck collar." },
    { id: "hg-spectacles", category: "headgear", slot: "headgear", name: "Primary Source Spectacles", rarity: "Common", cost: 50, icon: "👓", desc: "Fine brass-rimmed archivist reading lenses fitted to your companion." },
    { id: "hg-sovereign-crown", category: "headgear", slot: "headgear", name: "Sovereign Commons Crown", rarity: "Mythic", cost: 420, icon: "👑", desc: "Radiant academic crown forged for Mythic Social Studies scholars." },

    /* 2. AURAS & VISUAL FX (7) */
    { id: "au-parchment-gold", category: "aura", slot: "aura", name: "Parchment Gold Sparkle", rarity: "Common", cost: 80, icon: "✨", desc: "Warm gilded dust motes drifting from illuminated manuscripts." },
    { id: "au-inkwell-nebula", category: "aura", slot: "aura", name: "Inkwell Nebula", rarity: "Rare", cost: 175, icon: "🌌", desc: "Swirling indigo-and-violet chronicle ink clouds." },
    { id: "au-northern-lights", category: "aura", slot: "aura", name: "Vermont Northern Lights", rarity: "Epic", cost: 280, icon: "🌠", desc: "Shimmering emerald and cyan aurora ribbons over the Green Mountains." },
    { id: "au-flaming-eyes", category: "aura", slot: "aura", name: "Flaming Eyes Unlock", rarity: "Mythic", cost: 480, icon: "🔥", desc: "Ignites mythic golden-cyan flame trails from your companion's eyes at any stage!" },
    { id: "au-silk-sandstorm", category: "aura", slot: "aura", name: "Silk Road Caravan Gale", rarity: "Rare", cost: 190, icon: "🏜️", desc: "Whirling amber oasis wind rings." },
    { id: "au-civic-aegis", category: "aura", slot: "aura", name: "Constitutional Aegis Ring", rarity: "Epic", cost: 260, icon: "⚖️", desc: "Rotating geometric rune ring of justice and checks." },
    { id: "au-supernova", category: "aura", slot: "aura", name: "Mythic Supernova Halo", rarity: "Mythic", cost: 520, icon: "🌟", desc: "Prismatic triple-ring aura for legendary VCS historians." },

    /* 3. PROFILE FRAMES & BANNERS (7) */
    { id: "fr-woodcut-map", category: "frame", slot: "frame", name: "Woodcut Map Border", rarity: "Common", cost: 70, icon: "🗺️", desc: "16th-century engraved cartography border for your scholar card." },
    { id: "fr-illuminated", category: "frame", slot: "frame", name: "Illuminated Manuscript Frame", rarity: "Rare", cost: 150, icon: "📜", desc: "Gold-leaf medieval scriptorium framing." },
    { id: "fr-marble-crest", category: "frame", slot: "frame", name: "Marble Column Crest", rarity: "Rare", cost: 165, icon: "🏛️", desc: "Classical civic pediment & fluted column border." },
    { id: "fr-champlain-slate", category: "frame", slot: "frame", name: "Champlain Slate Banner", rarity: "Common", cost: 85, icon: "🏔️", desc: "Deep Vermont slate trimmed with alpine teal." },
    { id: "fr-astral-compass", category: "frame", slot: "frame", name: "Astral Compass Frame", rarity: "Epic", cost: 240, icon: "🧭", desc: "Star-charted navigator border with compass rose corners." },
    { id: "fr-archival-velvet", category: "frame", slot: "frame", name: "Archival Velvet Crest", rarity: "Epic", cost: 260, icon: "🎖️", desc: "Royal burgundy velvet frame with brass rivets." },
    { id: "fr-mythic-gilded", category: "frame", slot: "frame", name: "Mythic Sovereign Border", rarity: "Mythic", cost: 450, icon: "💎", desc: "Luminous double-gilded crest reserved for VCS Masters." },

    /* 4. STUDY PERKS & CONSUMABLES (7) */
    { id: "pk-geo-pulse", category: "perk", perkKey: "geoPulse", name: "GEO Zone Hint Pulse", rarity: "Common", cost: 35, icon: "📡", desc: "Highlights the target region on any GEO Zone Pin-Drop challenge." },
    { id: "pk-5050-shield", category: "perk", perkKey: "hint5050", name: "50/50 Distractor Shield", rarity: "Common", cost: 30, icon: "🛡️", desc: "Eliminates 2 wrong distractors during Quick Checks or Boss Battles." },
    { id: "pk-streak-freeze", category: "perk", perkKey: "streakFreeze", name: "Streak Freeze Token", rarity: "Common", cost: 45, icon: "❄️", desc: "Protects your daily study streak automatically if you miss a day." },
    { id: "pk-boss-shield", category: "perk", perkKey: "bossShield", name: "Boss Shield Ward", rarity: "Rare", cost: 55, icon: "⚔️", desc: "Absorbs one full VCS Faculty Boss attack without losing HP." },
    { id: "pk-source-lens", category: "perk", perkKey: "sourceMagnifier", name: "Primary Source Magnifier", rarity: "Rare", cost: 50, icon: "🔍", desc: "Highlights the key sourcing clue in Primary Source Detective." },
    { id: "pk-double-exp", category: "perk", perkKey: "doubleExp", name: "Archivist Double EXP Scroll", rarity: "Epic", cost: 90, icon: "⚡", desc: "Doubles EXP earned on your next completed activity." },
    { id: "pk-bounty-charm", category: "perk", perkKey: "bountyCharm", name: "Bounty Coin Charm", rarity: "Rare", cost: 75, icon: "🪙", desc: "Adds +35 bonus Archival Gold on your next Needs Work Bounty." }
  ];

  /* ========================================================================
     PALETTE TOKENS PER LINEAGE + GEO BIOME SKINS (Jewel-Tone Ink, >= 3:1 Rim)
     ======================================================================== */
  var PALETTES = {
    geo: {
      ink: "#0F2630", base: "#1FA89A", baseLight: "#5EEAD4", shadow: "#115E6B",
      rim: "#A6FFEE", accent: "#F7C948", accentDark: "#B45309", cream: "#EAFBF0",
      glow: "#2DD4BF", irisTop: "#0D4A56", irisMid: "#14B8A6", irisBot: "#99F6E4",
      flameA: "#38BDF8", flameB: "#FDE047"
    },
    geo_alpine: {
      ink: "#102338", base: "#38BDF8", baseLight: "#BAE6FD", shadow: "#0C4A6E",
      rim: "#E0F2FE", accent: "#C4B5FD", accentDark: "#6D28D9", cream: "#F0F9FF",
      glow: "#38BDF8", irisTop: "#1E3A8A", irisMid: "#38BDF8", irisBot: "#E0F2FE",
      flameA: "#C4B5FD", flameB: "#7DD3FC"
    },
    geo_silk_road: {
      ink: "#2A1510", base: "#EA580C", baseLight: "#FDBA74", shadow: "#1E3A8A",
      rim: "#FEF08A", accent: "#FACC15", accentDark: "#9A3412", cream: "#FFFBEB",
      glow: "#F59E0B", irisTop: "#1E3A8A", irisMid: "#F59E0B", irisBot: "#FEF08A",
      flameA: "#FACC15", flameB: "#FB923C"
    },
    geo_maritime: {
      ink: "#0E1A38", base: "#1D4ED8", baseLight: "#60A5FA", shadow: "#1E1B4B",
      rim: "#99F6E4", accent: "#F472B6", accentDark: "#9D174D", cream: "#ECFEFF",
      glow: "#38BDF8", irisTop: "#312E81", irisMid: "#06B6D4", irisBot: "#FBCFE8",
      flameA: "#F472B6", flameB: "#67E8F9"
    },
    civics: {
      ink: "#1C1536", base: "#4C3F91", baseLight: "#818CF8", shadow: "#2A1F5D",
      rim: "#DDD6FE", accent: "#FFCF4D", accentDark: "#B45309", cream: "#F8F3E6",
      glow: "#60A5FA", irisTop: "#78350F", irisMid: "#F59E0B", irisBot: "#FEF08A",
      flameA: "#FFCF4D", flameB: "#38BDF8"
    },
    world_early: {
      ink: "#22122B", base: "#26468A", baseLight: "#60A5FA", shadow: "#16214D",
      rim: "#FDE68A", accent: "#F5B700", accentDark: "#7C3AED", cream: "#FEF3C7",
      glow: "#F5B700", irisTop: "#4C1D95", irisMid: "#2DD4BF", irisBot: "#FEF08A",
      flameA: "#F5B700", flameB: "#2DD4BF"
    },
    world_modern: {
      ink: "#141933", base: "#1E3A5F", baseLight: "#38BDF8", shadow: "#101E38",
      rim: "#BAE6FD", accent: "#F97316", accentDark: "#9A3412", cream: "#E0F2FE",
      glow: "#38BDF8", irisTop: "#1E3A8A", irisMid: "#38BDF8", irisBot: "#6EE7B7",
      flameA: "#38BDF8", flameB: "#F97316"
    },
    us_conflict: {
      ink: "#1C1B2E", base: "#64748B", baseLight: "#CBD5E1", shadow: "#1E3F35",
      rim: "#FEF08A", accent: "#FBBF24", accentDark: "#92400E", cream: "#FEF3C7",
      glow: "#FBBF24", irisTop: "#78350F", irisMid: "#FBBF24", irisBot: "#FEF9C3",
      flameA: "#FEF08A", flameB: "#4ADE80"
    },
    econ_inquiry: {
      ink: "#1F1635", base: "#4A2B7A", baseLight: "#A855F7", shadow: "#2A154C",
      rim: "#F5D0FE", accent: "#E879F9", accentDark: "#B45309", cream: "#FEF9C3",
      glow: "#E879F9", irisTop: "#3B0764", irisMid: "#E879F9", irisBot: "#67E8F9",
      flameA: "#FACC15", flameB: "#E879F9"
    }
  };

  function getPalette(lineageId, biomeSkin) {
    if (lineageId === "geo") {
      if (biomeSkin === "alpine" || biomeSkin === "alpine_frost") return PALETTES.geo_alpine;
      if (biomeSkin === "silk_road" || biomeSkin === "silk_sandstone") return PALETTES.geo_silk_road;
      if (biomeSkin === "maritime" || biomeSkin === "maritime_coral") return PALETTES.geo_maritime;
      return PALETTES.geo;
    }
    return PALETTES[lineageId] || PALETTES.geo;
  }

  /* ========================================================================
     42-FORM ANCHOR SOCKET TABLE (Synced 1:1 with src/data/creatures/sockets.ts)
     ======================================================================== */
  function buildStageSockets(stage, headDx, headDy, branchOffset) {
    var bOff = branchOffset || 0;
    if (stage === 1) {
      var hx1 = 212 + headDx, hy1 = 196 + headDy;
      return {
        ground_shadow: { cx: 200, cy: 332, rx: 72, ry: 18 },
        aura_ring: { x: 200, y: 222, scale: 0.78, rotation: 0 },
        back_mount: { x: 172, y: 230, scale: 0.72, rotation: -8 },
        neck_collar: { x: 204, y: 244, scale: 0.82, rotation: 4 },
        head_crown_back: { x: hx1 - 6, y: hy1 - 54, scale: 0.92, rotation: -6 },
        head_crown_front: { x: hx1 + 4, y: hy1 - 48, scale: 0.9, rotation: 5 },
        eye_L: { x: hx1 - 14, y: hy1 + 4, scale: 1.0, rotation: 0 },
        eye_R: { x: hx1 + 26, y: hy1 + 2, scale: 0.88, rotation: -2 },
        relic_orbit: { cx: 200, cy: 208, radiusX: 118, radiusY: 54 }
      };
    }
    if (stage === 2) {
      var hx2 = 224 + headDx, hy2 = 166 + headDy;
      return {
        ground_shadow: { cx: 200, cy: 338, rx: 84, ry: 20 },
        aura_ring: { x: 200, y: 218, scale: 0.9, rotation: 0 },
        back_mount: { x: 174, y: 214, scale: 0.88, rotation: -10 },
        neck_collar: { x: 210, y: 212, scale: 0.88, rotation: 6 },
        head_crown_back: { x: hx2 - 6, y: hy2 - 44, scale: 0.88, rotation: -6 },
        head_crown_front: { x: hx2 + 4, y: hy2 - 39, scale: 0.86, rotation: 5 },
        eye_L: { x: hx2 - 12, y: hy2 + 2, scale: 0.86, rotation: 0 },
        eye_R: { x: hx2 + 21, y: hy2 + 0, scale: 0.76, rotation: -2 },
        relic_orbit: { cx: 200, cy: 202, radiusX: 132, radiusY: 60 }
      };
    }
    if (stage === 3) {
      var hx3 = 236 + headDx, hy3 = 140 + headDy;
      return {
        ground_shadow: { cx: 200, cy: 344, rx: 98, ry: 22 },
        aura_ring: { x: 200, y: 214, scale: 1.02, rotation: 0 },
        back_mount: { x: 176, y: 196, scale: 1.0, rotation: -10 },
        neck_collar: { x: 216, y: 184, scale: 0.94, rotation: 8 },
        head_crown_back: { x: hx3 - 5, y: hy3 - 36, scale: 0.82, rotation: -6 },
        head_crown_front: { x: hx3 + 4, y: hy3 - 32, scale: 0.8, rotation: 6 },
        eye_L: { x: hx3 - 10, y: hy3 + 1, scale: 0.74, rotation: 0 },
        eye_R: { x: hx3 + 18, y: hy3 - 1, scale: 0.65, rotation: -3 },
        relic_orbit: { cx: 200, cy: 196, radiusX: 146, radiusY: 66 }
      };
    }
    if (stage === 4) {
      var hx4 = 244 + headDx + bOff, hy4 = 122 + headDy;
      return {
        ground_shadow: { cx: 200, cy: 348, rx: 110, ry: 24 },
        aura_ring: { x: 200, y: 208, scale: 1.12, rotation: 0 },
        back_mount: { x: 174, y: 184, scale: 1.12, rotation: -12 },
        neck_collar: { x: 222, y: 168, scale: 1.0, rotation: 8 },
        head_crown_back: { x: hx4 - 5, y: hy4 - 32, scale: 0.78, rotation: -6 },
        head_crown_front: { x: hx4 + 4, y: hy4 - 28, scale: 0.76, rotation: 6 },
        eye_L: { x: hx4 - 9, y: hy4 + 0, scale: 0.66, rotation: 0 },
        eye_R: { x: hx4 + 16, y: hy4 - 2, scale: 0.58, rotation: -3 },
        relic_orbit: { cx: 200, cy: 190, radiusX: 158, radiusY: 72 }
      };
    }
    var hx5 = 248 + headDx + bOff, hy5 = 104 + headDy;
    return {
      ground_shadow: { cx: 200, cy: 356, rx: 118, ry: 22 },
      aura_ring: { x: 200, y: 202, scale: 1.24, rotation: 0 },
      back_mount: { x: 172, y: 172, scale: 1.24, rotation: -12 },
      neck_collar: { x: 224, y: 152, scale: 1.06, rotation: 8 },
      head_crown_back: { x: hx5 - 5, y: hy5 - 28, scale: 0.74, rotation: -6 },
      head_crown_front: { x: hx5 + 4, y: hy5 - 24, scale: 0.72, rotation: 6 },
      eye_L: { x: hx5 - 8, y: hy5 + 0, scale: 0.58, rotation: 0 },
      eye_R: { x: hx5 + 15, y: hy5 - 2, scale: 0.52, rotation: -3 },
      relic_orbit: { cx: 200, cy: 184, radiusX: 168, radiusY: 76 }
    };
  }

  var CREATURE_SOCKETS = {
    geo_s1: buildStageSockets(1, 6, 4, 0), geo_s2: buildStageSockets(2, 6, 2, 0), geo_s3: buildStageSockets(3, 6, 0, 0),
    geo_s4a: buildStageSockets(4, 4, 2, -4), geo_s5a: buildStageSockets(5, 4, 0, -4), geo_s4b: buildStageSockets(4, 8, -4, 4), geo_s5b: buildStageSockets(5, 8, -4, 4),
    civ_s1: buildStageSockets(1, -2, 2, 0), civ_s2: buildStageSockets(2, 0, 0, 0), civ_s3: buildStageSockets(3, 2, -2, 0),
    civ_s4a: buildStageSockets(4, 2, -4, -3), civ_s5a: buildStageSockets(5, 2, -6, -3), civ_s4b: buildStageSockets(4, 4, 0, 3), civ_s5b: buildStageSockets(5, 4, -2, 3),
    we_s1: buildStageSockets(1, 2, 4, 0), we_s2: buildStageSockets(2, 4, 2, 0), we_s3: buildStageSockets(3, 4, 0, 0),
    we_s4a: buildStageSockets(4, 2, -2, -2), we_s5a: buildStageSockets(5, 2, -4, -2), we_s4b: buildStageSockets(4, 6, 0, 4), we_s5b: buildStageSockets(5, 6, -2, 4),
    wm_s1: buildStageSockets(1, 4, 2, 0), wm_s2: buildStageSockets(2, 6, 0, 0), wm_s3: buildStageSockets(3, 6, -2, 0),
    wm_s4a: buildStageSockets(4, 4, -4, -3), wm_s5a: buildStageSockets(5, 4, -6, -3), wm_s4b: buildStageSockets(4, 8, 0, 4), wm_s5b: buildStageSockets(5, 8, -2, 4),
    us_s1: buildStageSockets(1, 0, 4, 0), us_s2: buildStageSockets(2, 2, 0, 0), us_s3: buildStageSockets(3, 2, -4, 0),
    us_s4a: buildStageSockets(4, 0, -4, -2), us_s5a: buildStageSockets(5, 0, -6, -2), us_s4b: buildStageSockets(4, 4, -2, 3), us_s5b: buildStageSockets(5, 4, -4, 3),
    eq_s1: buildStageSockets(1, 2, 4, 0), eq_s2: buildStageSockets(2, 4, 2, 0), eq_s3: buildStageSockets(3, 4, 0, 0),
    eq_s4a: buildStageSockets(4, 6, 0, -3), eq_s5a: buildStageSockets(5, 6, -2, -3), eq_s4b: buildStageSockets(4, 2, -4, 3), eq_s5b: buildStageSockets(5, 2, -6, 3)
  };

  function resolveFormId(lineageId, stage, branch) {
    var map = { geo: "geo", civics: "civ", world_early: "we", world_modern: "wm", us_conflict: "us", econ_inquiry: "eq" };
    var p = map[lineageId] || "geo";
    var s = Math.max(1, Math.min(5, Math.round(Number(stage) || 1)));
    if (s <= 3) return p + "_s" + s;
    var br = (branch && typeof branch === "object" ? branch.id : branch) || "A";
    return p + "_s" + s + (String(br).toUpperCase() === "B" ? "b" : "a");
  }

  /* ========================================================================
     AUDIO & OPERANT CONDITIONING FX (PRESERVED & ENHANCED)
     ======================================================================== */
  function playTone(freq, dur, type, vol) {
    if (typeof document !== "undefined" && document.documentElement.classList.contains("vcs-focus-lock")) return;
    if (typeof localStorage !== "undefined" && localStorage.getItem("vcs_v2_sound") === "off") return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol || 0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.18));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (dur || 0.18));
    } catch (e) { /* ignore */ }
  }

  function playSfx(kind) {
    if (kind === "crit") {
      playTone(523.25, 0.11, "sawtooth", 0.08);
      setTimeout(function () { playTone(783.99, 0.16, "triangle", 0.09); }, 65);
      setTimeout(function () { playTone(1046.5, 0.24, "sine", 0.1); }, 135);
      triggerScreenShake();
    } else if (kind === "hit") {
      playTone(440, 0.1, "triangle", 0.07);
      setTimeout(function () { playTone(659.25, 0.15, "sine", 0.08); }, 60);
    } else if (kind === "damage") {
      playTone(170, 0.18, "sawtooth", 0.08);
      triggerScreenShake();
    } else if (kind === "evolve" || kind === "relic") {
      [392, 523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        setTimeout(function () { playTone(f, 0.22, "triangle", 0.09); }, i * 80);
      });
      spawnConfettiBurst();
    } else if (kind === "coin") {
      playTone(880, 0.09, "sine", 0.07);
      setTimeout(function () { playTone(1174.66, 0.14, "sine", 0.08); }, 60);
    } else {
      playTone(587.33, 0.07, "sine", 0.045);
    }
  }

  function triggerScreenShake() {
    if (typeof document === "undefined" || document.documentElement.classList.contains("vcs-reduced-motion")) return;
    document.body.classList.remove("is-shaking");
    void document.body.offsetWidth;
    document.body.classList.add("is-shaking");
    setTimeout(function () { document.body.classList.remove("is-shaking"); }, 300);
  }

  function spawnFloatingReward(text, color) {
    if (typeof document === "undefined") return;
    var el = document.createElement("div");
    el.className = "vcs-float-reward";
    el.textContent = text;
    el.style.color = color || "#FDE047";
    el.style.left = (44 + Math.random() * 12) + "%";
    el.style.top = (36 + Math.random() * 8) + "%";
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1300);
  }

  function spawnConfettiBurst() {
    if (typeof document === "undefined" || document.documentElement.classList.contains("vcs-reduced-motion")) return;
    var colors = ["#FDE047", "#2DD4BF", "#38BDF8", "#C084FC", "#FB7185", "#4ADE80"];
    var box = document.createElement("div");
    box.className = "vcs-confetti-layer";
    for (var i = 0; i < 42; i++) {
      var p = document.createElement("span");
      p.className = "vcs-confetti-piece";
      p.style.left = (12 + Math.random() * 76) + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.35).toFixed(2) + "s";
      p.style.transform = "rotate(" + Math.round(Math.random() * 360) + "deg)";
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1900);
  }

  /* ========================================================================
     MULTI-LAYERED 7-ELEMENT ANIME EYES (Mounted at eye_L & eye_R sockets)
     ======================================================================== */
  function renderSingleAnimeEye(socketName, sock, pal, stage, lod, silhouette, flaming, irisGradId) {
    var sx = sock.x, sy = sock.y, sc = sock.scale;
    if (silhouette) {
      return (
        '<g data-socket="' + socketName + '" transform="translate(' + sx + ' ' + sy + ') scale(' + sc.toFixed(2) + ')">' +
          '<path d="M-14 -2 C-6 -8, 8 -8, 15 -1 C8 6, -6 6, -14 -2 Z" fill="' + pal.rim + '" opacity="0.95"/>' +
        '</g>'
      );
    }
    var flames = flaming
      ? '<path class="vcs-flame-eye" d="M-10 -2 C-28 -20, -44 -8, -58 -26 C-46 2, -26 14, -8 8 Z" fill="' + pal.flameA + '" opacity="0.92"/>' +
        '<path class="vcs-flame-eye" d="M-8 0 C-20 -12, -32 -4, -40 -16 C-34 2, -20 9, -6 5 Z" fill="' + pal.flameB + '" opacity="0.94"/>'
      : "";

    /* Simplified bold high-contrast eye for badge LOD (<=79px) */
    if (lod === "badge") {
      return (
        '<g data-socket="' + socketName + '" transform="translate(' + sx + ' ' + sy + ') scale(' + sc.toFixed(2) + ')">' +
          flames +
          '<path d="M-14 -2 C-12 -16, 12 -16, 14 -1 C13 13, -11 14, -14 -2 Z" fill="#FFFFFF" stroke="' + pal.ink + '" stroke-width="4.5"/>' +
          '<path d="M-9 -1 C-8 -11, 8 -11, 9 0 C8 10, -8 10, -9 -1 Z" fill="' + pal.irisMid + '"/>' +
          '<circle cx="-3" cy="-5" r="4" fill="#FFFFFF"/>' +
        '</g>'
      );
    }

    /* Full 7-Element Stacked Anime Eye (Hero & Card LOD) */
    var pupilMarkup = stage >= 3
      ? '<path d="M0 -8 L4.5 0 L0 8 L-4.5 0 Z" fill="' + pal.ink + '"/>' /* Diamond / dragon slit pupil */
      : '<path d="M-5 -1 C-5 -7, 5 -7, 5 -1 C5 6, -5 6, -5 -1 Z" fill="' + pal.ink + '"/>'; /* Cute round chibi pupil */

    var blush = (stage <= 2 && lod === "hero")
      ? '<path d="M-16 14 C-8 10, 8 10, 14 14 C8 20, -8 20, -16 14 Z" fill="#FB7185" opacity="0.34"/>'
      : "";

    return (
      '<g data-socket="' + socketName + '" transform="translate(' + sx + ' ' + sy + ') scale(' + sc.toFixed(2) + ')">' +
        flames +
        /* 1. Soft rounded sclera + subtle upper lavender drop shadow */
        '<path d="M-16 -2 C-14 -19, 14 -19, 16 -1 C15 15, -13 16, -16 -2 Z" fill="#FFFFFF" stroke="' + pal.ink + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M-14 -6 C-8 -16, 8 -16, 14 -6 C6 -10, -6 -10, -14 -6 Z" fill="#C7D2FE" opacity="0.55"/>' +
        /* 2. Large vertical oval iris with 3-stop jewel gradient */
        '<path d="M-11 -1 C-10 -14, 10 -14, 11 0 C10 12, -10 12, -11 -1 Z" fill="url(#' + irisGradId + ')"/>' +
        /* 3. Glowing lower crescent bounce-light */
        '<path d="M-8 5 C-3 11, 5 11, 8 5 C4 8, -4 8, -8 5 Z" fill="' + pal.irisBot + '" opacity="0.78"/>' +
        /* 4. Expressive pupil */
        pupilMarkup +
        /* 5. Dual crisp white specular highlights */
        '<path d="M-8 -8 C-6 -12, 0 -12, -1 -6 C-3 -3, -8 -4, -8 -8 Z" fill="#FFFFFF"/>' +
        (lod === "hero" ? '<circle cx="6" cy="5" r="2.3" fill="#FFFFFF" opacity="0.92"/>' : '') +
        /* 6. Thick tapered upper lash/brow arch in jewel-tone ink */
        '<path d="M-18 -3 C-12 -20, 12 -20, 18 -3 C11 -14, -11 -14, -18 -3 Z" fill="' + pal.ink + '"/>' +
        /* 7. Translucent cheek blush on S1-S2 */
        blush +
      '</g>'
    );
  }

  /* ========================================================================
     42-FORM ANATOMICAL SILHOUETTE & 4-PASS CEL-SHADING ENGINE
     Every form renders distinct 3/4-perspective curves across:
       S1 (Chibi 1:1.0) -> S2 (Agile 1:1.45) -> S3 (Heroic 1:2.1) ->
       S4A vs S4B (Divergent 1:2.7) -> S5A vs S5B (Mythic Sovereign 1:3.4)
     ======================================================================== */
  function renderLineageAnatomy(lineageId, stage, branchLetter, pal, sock, lod, silhouette, sw, ids) {
    var ink = silhouette ? pal.rim : pal.ink;
    var bodyFill = silhouette ? "#0F172A" : "url(#" + ids.body + ")";
    var wingFill = silhouette ? "#131C31" : "url(#" + ids.wing + ")";
    var accentFill = silhouette ? pal.rim : "url(#" + ids.accent + ")";
    var creamFill = silhouette ? "#1E293B" : pal.cream;
    var isB = branchLetter === "B";
    var hx = (sock.eye_L.x + sock.eye_R.x) * 0.5 - 4;
    var hy = (sock.eye_L.y + sock.eye_R.y) * 0.5 - 4;
    var headRx = stage === 1 ? 62 : stage === 2 ? 52 : stage === 3 ? 44 : stage === 4 ? 38 : 34;
    var headRy = stage === 1 ? 54 : stage === 2 ? 45 : stage === 3 ? 38 : stage === 4 ? 33 : 30;
    var rimW = lod === "badge" ? 0 : 3.2;

    var out = "";

    /* --- LAYER 1: FAR WING / TAIL / CELESTIAL RIBBONS (Behind Body) --- */
    out += '<g class="vcs-wing-flap">';
    if (stage === 1) {
      /* Tiny cute butterfly-dragon / chick wing buds */
      out += '<path d="M168 232 C126 190, 96 204, 114 236 C132 248, 152 248, 168 242 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>';
    } else if (stage === 2) {
      /* Agile swept juvenile wings / scarf-fins */
      out += '<path d="M174 214 C112 146, 62 162, 82 214 C106 206, 126 218, 116 238 C144 232, 162 230, 178 228 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>';
      out += '<path d="M236 206 C284 156, 326 172, 306 210 C286 204, 268 212, 246 216 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
    } else if (stage === 3) {
      /* Heroic sweeping anime dragon / griffin / sail wings */
      out += '<path d="M176 196 C104 96, 32 108, 44 176 C76 164, 98 180, 82 212 C118 202, 148 206, 178 214 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>';
      out += '<path d="M240 190 C306 112, 366 132, 344 188 C316 180, 294 190, 254 202 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.85"/>';
    } else if (stage === 4) {
      if (!isB) {
        /* Branch A (Heavy Armored / Crystal / Radiant Scroll Wings) */
        out += '<path d="M174 186 C90 66, 16 84, 30 164 C66 146, 94 166, 72 208 C116 196, 146 204, 180 212 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M242 178 C318 82, 384 106, 358 176 C324 164, 296 180, 256 196 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.86"/>';
      } else {
        /* Branch B (Elongated Ribbon-Sail / Pennant / Ethereal Feathered Wings) */
        out += '<path d="M174 186 C86 82, 20 128, 36 206 C76 178, 108 196, 96 238 C134 218, 158 214, 182 214 Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M242 178 C326 96, 386 148, 356 212 C322 190, 292 200, 256 202 Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.86"/>';
      }
    } else {
      /* Stage 5 Mythic Sovereign: Colossal Layered Celestial Wings + Billowing Ribbons */
      var wFill5 = isB ? accentFill : wingFill;
      out += '<path d="M172 176 C76 34, 8 64, 22 158 C62 138, 92 162, 64 214 C112 198, 146 206, 182 214 Z" fill="' + wFill5 + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      out += '<path d="M244 168 C332 54, 392 94, 368 178 C332 160, 300 178, 258 194 Z" fill="' + wFill5 + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
      if (!silhouette && lod === "hero") {
        out += '<path d="M52 264 C116 296, 286 296, 354 252 C326 286, 266 314, 198 310 C130 306, 78 292, 52 264 Z" fill="' + pal.rim + '" opacity="0.34"/>';
      }
    }
    out += '</g>';

    /* --- LAYER 2: S-CURVED FLOWING TAIL (3/4 Depth) --- */
    out += '<g class="vcs-tail-sway">';
    if (lineageId === "world_early") {
      /* Kitsune / Kirin lush multi-tails */
      var tailCount = stage === 1 ? 1 : stage === 2 ? 2 : stage === 3 ? 3 : stage === 4 ? (isB ? 2 : 5) : (isB ? 3 : 7);
      for (var ti = 0; ti < tailCount; ti++) {
        var ang = -36 + (ti * (72 / Math.max(1, tailCount - 1 || 1)));
        out += '<path d="M158 268 C88 264, 48 192, 86 138 C108 176, 128 212, 166 244 Z" fill="' + (ti % 2 === 0 ? accentFill : wingFill) + '" stroke="' + ink + '" stroke-width="' + (sw * 0.85).toFixed(1) + '" transform="rotate(' + ang.toFixed(0) + ' 164 258)"/>';
      }
    } else {
      /* Serpentine S-curve dragon / griffin / stag / lynx tail */
      out += '<path d="M156 266 C92 276, 56 232, 76 184 C92 152, 122 156, 114 184 C102 214, 124 242, 168 248 Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>';
      if (!silhouette) {
        out += '<path d="M74 182 C84 156, 108 156, 108 178 C96 172, 84 178, 74 182 Z" fill="' + accentFill + '"/>';
      }
    }
    out += '</g>';

    /* --- LAYER 3: 3/4 TORSO, SHELL / MANE / BREASTPLATE & LIMBS --- */
    var bodyTopY = stage === 1 ? 228 : stage === 2 ? 202 : stage === 3 ? 176 : stage === 4 ? 160 : 144;
    var bodyBotY = stage === 1 ? 316 : stage === 2 ? 320 : stage === 3 ? 322 : stage === 4 ? 324 : 318;
    var bodyPath = "M154 " + (bodyTopY + 26) +
      " C142 " + (bodyTopY + 72) + ", 158 " + bodyBotY + ", 206 " + bodyBotY +
      " C258 " + bodyBotY + ", 274 " + (bodyTopY + 68) + ", 256 " + (bodyTopY + 18) +
      " C244 " + (bodyTopY - 8) + ", 174 " + (bodyTopY - 6) + ", 154 " + (bodyTopY + 26) + " Z";

    /* Pass 1: Base Gradient Body */
    out += '<path d="' + bodyPath + '" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';

    /* Pass 2: Hard 2-Tone Cel-Shadow on Lower-Right Underside */
    if (!silhouette) {
      out += '<path d="M168 ' + (bodyBotY - 26) + ' C198 ' + (bodyBotY - 6) + ', 244 ' + (bodyBotY - 12) + ', 258 ' + (bodyTopY + 34) + ' C266 ' + (bodyBotY - 20) + ', 246 ' + bodyBotY + ', 204 ' + bodyBotY + ' C182 ' + bodyBotY + ', 166 ' + (bodyBotY - 10) + ', 168 ' + (bodyBotY - 26) + ' Z" fill="' + pal.shadow + '" opacity="0.52"/>';
      /* Pass 3: High-Contrast Rim Light Arc on Upper-Left */
      if (rimW > 0) {
        out += '<path d="M160 ' + (bodyTopY + 46) + ' C156 ' + (bodyTopY + 16) + ', 178 ' + (bodyTopY + 2) + ', 214 ' + (bodyTopY + 4) + '" fill="none" stroke="' + pal.rim + '" stroke-width="' + rimW + '" stroke-linecap="round" opacity="0.82"/>';
      }
      /* Pass 4: Soft Inner Belly Tone */
      out += '<path d="M188 ' + (bodyTopY + 28) + ' C182 ' + (bodyBotY - 28) + ', 206 ' + (bodyBotY - 14) + ', 234 ' + (bodyBotY - 24) + ' C248 ' + (bodyBotY - 44) + ', 244 ' + (bodyTopY + 24) + ', 226 ' + (bodyTopY + 18) + ' C210 ' + (bodyTopY + 16) + ', 196 ' + (bodyTopY + 20) + ', 188 ' + (bodyTopY + 28) + ' Z" fill="' + creamFill + '" opacity="0.92"/>';
    }

    /* Lineage-Specific Signature Back/Chest Regalia */
    if (lineageId === "geo") {
      /* Domed Compass-Star Dragon-Turtle Shell */
      out += '<path d="M138 ' + (bodyTopY + 48) + ' C132 ' + (bodyTopY - 10) + ', 224 ' + (bodyTopY - 22) + ', 242 ' + (bodyTopY + 34) + ' C216 ' + (bodyTopY + 60) + ', 162 ' + (bodyTopY + 64) + ', 138 ' + (bodyTopY + 48) + ' Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      if (!silhouette) {
        out += '<polygon points="188,' + (bodyTopY + 6) + ' 195,' + (bodyTopY + 24) + ' 212,' + (bodyTopY + 30) + ' 195,' + (bodyTopY + 36) + ' 188,' + (bodyTopY + 52) + ' 181,' + (bodyTopY + 36) + ' 164,' + (bodyTopY + 30) + ' 181,' + (bodyTopY + 24) + '" fill="' + accentFill + '"/>';
      }
      if (stage >= 3) {
        /* Brass Longitude Ring encircling shell */
        out += '<ellipse cx="192" cy="' + (bodyTopY + 28) + '" rx="66" ry="20" fill="none" stroke="' + pal.accent + '" stroke-width="' + (sw * 0.7).toFixed(1) + '" transform="rotate(-14 192 ' + (bodyTopY + 28) + ')"/>';
      }
    } else if (lineageId === "civics") {
      /* Golden Scale-Button Crest / Armored Griffin Breastplate */
      out += '<path d="M188 ' + (bodyTopY + 18) + ' C206 ' + (bodyTopY + 36) + ', 228 ' + (bodyTopY + 36) + ', 246 ' + (bodyTopY + 18) + ' L234 ' + (bodyTopY + 54) + ' L217 ' + (bodyTopY + 66) + ' L200 ' + (bodyTopY + 54) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + (sw * 0.7).toFixed(1) + '"/>';
    } else if (lineageId === "us_conflict") {
      /* Glowing Golden Watch-Lantern hanging between antlers (S3+) or firefly lantern (S1-S2) */
      var lx = hx + 2, ly = hy - headRy - (stage >= 3 ? 28 : 16);
      out += '<path d="M' + (lx - 11) + ' ' + ly + ' Q' + lx + ' ' + (ly - 10) + ' ' + (lx + 11) + ' ' + ly + ' L' + (lx + 9) + ' ' + (ly + 18) + ' Q' + lx + ' ' + (ly + 24) + ' ' + (lx - 9) + ' ' + (ly + 18) + ' Z" fill="' + pal.accent + '" stroke="' + ink + '" stroke-width="' + (sw * 0.65).toFixed(1) + '"/>';
    } else if (lineageId === "econ_inquiry") {
      /* Refracting Crystal Heart Prism on Chest */
      out += '<polygon points="218,' + (bodyTopY + 18) + ' 232,' + (bodyTopY + 38) + ' 218,' + (bodyTopY + 58) + ' 204,' + (bodyTopY + 38) + '" fill="' + accentFill + '" stroke="' + pal.rim + '" stroke-width="2.5"/>';
    }

    /* Overlapping Front & Rear Paws / Talons */
    out += '<path d="M174 ' + (bodyBotY - 12) + ' C164 ' + (bodyBotY + 12) + ', 192 ' + (bodyBotY + 14) + ', 198 ' + (bodyBotY - 4) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
    out += '<path d="M226 ' + (bodyBotY - 12) + ' C220 ' + (bodyBotY + 12) + ', 250 ' + (bodyBotY + 14) + ', 254 ' + (bodyBotY - 6) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';

    /* --- LAYER 4: HEAD, EARS / HORNS / ANTLERS (3/4 Offset Snout) --- */
    /* Ears / Horns / Antlers (Behind Head) */
    out += '<g class="vcs-ear-twitch">';
    if (lineageId === "us_conflict") {
      var aSpan = stage === 1 ? 20 : stage === 2 ? 36 : stage === 3 ? 52 : 68;
      out += '<path d="M' + (hx - 18) + ' ' + (hy - headRy + 12) + ' C' + (hx - 28 - aSpan * 0.5) + ' ' + (hy - headRy - 20) + ', ' + (hx - 24 - aSpan * 0.6) + ' ' + (hy - headRy - aSpan * 0.7) + ', ' + (hx - 10 - aSpan * 0.3) + ' ' + (hy - headRy - aSpan) + '" fill="none" stroke="' + (isB && stage >= 4 ? "#4ADE80" : pal.accent) + '" stroke-width="' + (sw + 1.5).toFixed(1) + '" stroke-linecap="round"/>';
      out += '<path d="M' + (hx + 16) + ' ' + (hy - headRy + 10) + ' C' + (hx + 28 + aSpan * 0.5) + ' ' + (hy - headRy - 20) + ', ' + (hx + 26 + aSpan * 0.6) + ' ' + (hy - headRy - aSpan * 0.7) + ', ' + (hx + 14 + aSpan * 0.3) + ' ' + (hy - headRy - aSpan) + '" fill="none" stroke="' + (isB && stage >= 4 ? "#4ADE80" : pal.accent) + '" stroke-width="' + (sw + 1.5).toFixed(1) + '" stroke-linecap="round"/>';
    } else if (lineageId === "world_early" || lineageId === "econ_inquiry") {
      /* Oversized Expressive Anime Fennec / Lynx Ears */
      var earH = stage === 1 ? 66 : 54;
      out += '<path d="M' + (hx - 28) + ' ' + (hy - headRy + 16) + ' C' + (hx - 56) + ' ' + (hy - headRy - 28) + ', ' + (hx - 62) + ' ' + (hy - headRy - earH) + ', ' + (hx - 38) + ' ' + (hy - headRy - earH + 8) + ' C' + (hx - 18) + ' ' + (hy - headRy - 18) + ', ' + (hx - 8) + ' ' + (hy - headRy + 4) + ', ' + (hx - 4) + ' ' + (hy - headRy + 12) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '<path d="M' + (hx + 18) + ' ' + (hy - headRy + 14) + ' C' + (hx + 34) + ' ' + (hy - headRy - 22) + ', ' + (hx + 52) + ' ' + (hy - headRy - earH + 10) + ', ' + (hx + 38) + ' ' + (hy - headRy - earH + 18) + ' C' + (hx + 26) + ' ' + (hy - headRy - 10) + ', ' + (hx + 14) + ' ' + (hy - headRy + 4) + ', ' + (hx + 8) + ' ' + (hy - headRy + 10) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
    } else {
      /* Swept Curved Dragon Horns / Owl Ear-Plumes */
      var hLen = stage === 1 ? 22 : stage === 2 ? 36 : stage === 3 ? 48 : 62;
      out += '<path d="M' + (hx - 22) + ' ' + (hy - headRy + 12) + ' C' + (hx - 42) + ' ' + (hy - headRy - 14) + ', ' + (hx - 48) + ' ' + (hy - headRy - hLen) + ', ' + (hx - 24) + ' ' + (hy - headRy - hLen + 6) + ' C' + (hx - 14) + ' ' + (hy - headRy - 10) + ', ' + (hx - 6) + ' ' + (hy - headRy + 6) + ', ' + (hx - 6) + ' ' + (hy - headRy + 12) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '<path d="M' + (hx + 16) + ' ' + (hy - headRy + 10) + ' C' + (hx + 30) + ' ' + (hy - headRy - 14) + ', ' + (hx + 40) + ' ' + (hy - headRy - hLen + 8) + ', ' + (hx + 22) + ' ' + (hy - headRy - hLen + 14) + ' C' + (hx + 14) + ' ' + (hy - headRy - 6) + ', ' + (hx + 8) + ' ' + (hy - headRy + 6) + ', ' + (hx + 8) + ' ' + (hy - headRy + 10) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
    }
    out += '</g>';

    /* Sculpted 3/4 Anime Head with Offset Cheek & Snout Ridge */
    var headPath = "M" + (hx - headRx) + " " + (hy + 2) +
      " C" + (hx - headRx) + " " + (hy - headRy * 1.15) + ", " + (hx + headRx * 0.92) + " " + (hy - headRy * 1.12) + ", " + (hx + headRx * 1.04) + " " + (hy - 4) +
      " C" + (hx + headRx * 1.14) + " " + (hy + 12) + ", " + (hx + headRx * 0.88) + " " + (hy + headRy * 0.92) + ", " + (hx + 10) + " " + (hy + headRy * 0.98) +
      " C" + (hx - headRx * 0.72) + " " + (hy + headRy * 0.98) + ", " + (hx - headRx) + " " + (hy + headRy * 0.52) + ", " + (hx - headRx) + " " + (hy + 2) + " Z";

    out += '<path d="' + headPath + '" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';

    if (!silhouette) {
      /* Pass 2: Hard 2-Tone Cel-Shadow under Jaw */
      out += '<path d="M' + (hx - headRx * 0.72) + ' ' + (hy + headRy * 0.56) + ' C' + (hx - 10) + ' ' + (hy + headRy * 0.86) + ', ' + (hx + headRx * 0.7) + ' ' + (hy + headRy * 0.78) + ', ' + (hx + headRx * 0.96) + ' ' + (hy + 12) + ' C' + (hx + headRx * 0.82) + ' ' + (hy + headRy * 0.94) + ', ' + (hx + 8) + ' ' + (hy + headRy * 0.98) + ', ' + (hx - headRx * 0.72) + ' ' + (hy + headRy * 0.56) + ' Z" fill="' + pal.shadow + '" opacity="0.46"/>';
      /* Pass 3: High-Contrast Rim Light Arc along Upper-Left Brow */
      if (rimW > 0) {
        out += '<path d="M' + (hx - headRx * 0.82) + ' ' + (hy - headRy * 0.25) + ' C' + (hx - headRx * 0.58) + ' ' + (hy - headRy * 0.92) + ', ' + (hx + headRx * 0.2) + ' ' + (hy - headRy * 0.94) + ', ' + (hx + headRx * 0.56) + ' ' + (hy - headRy * 0.68) + '" fill="none" stroke="' + pal.rim + '" stroke-width="' + rimW + '" stroke-linecap="round" opacity="0.88"/>';
      }
      /* Pass 4: Soft Inner Face Muzzle / Cheek Accent */
      out += '<path d="M' + (hx - headRx * 0.45) + ' ' + (hy + headRy * 0.28) + ' C' + (hx - 4) + ' ' + (hy + headRy * 0.16) + ', ' + (hx + headRx * 0.76) + ' ' + (hy + headRy * 0.18) + ', ' + (hx + headRx * 0.88) + ' ' + (hy + headRy * 0.44) + ' C' + (hx + headRx * 0.62) + ' ' + (hy + headRy * 0.86) + ', ' + (hx - headRx * 0.3) + ' ' + (hy + headRy * 0.86) + ', ' + (hx - headRx * 0.45) + ' ' + (hy + headRy * 0.28) + ' Z" fill="' + creamFill + '" opacity="0.86"/>';
      /* Cute Snout / Beak & Determined Anime Smirk */
      if (lineageId === "civics") {
        out += '<path d="M' + (hx + 6) + ' ' + (hy + 12) + ' Q' + (hx + 16) + ' ' + (hy + 8) + ' ' + (hx + 22) + ' ' + (hy + 16) + ' L' + (hx + 13) + ' ' + (hy + 26) + ' Z" fill="' + pal.accent + '" stroke="' + ink + '" stroke-width="2.4"/>';
      } else {
        out += '<path d="M' + (hx + 2) + ' ' + (hy + 22) + ' Q' + (hx + 12) + ' ' + (hy + 29) + ' ' + (hx + 22) + ' ' + (hy + 21) + '" fill="none" stroke="' + ink + '" stroke-width="2.8" stroke-linecap="round"/>';
      }
      /* Forehead Jewel Gem (Stage 2+) */
      if (stage >= 2) {
        out += '<polygon points="' + (hx + 6) + ',' + (hy - headRy * 0.62) + ' ' + (hx + 13) + ',' + (hy - headRy * 0.42) + ' ' + (hx + 6) + ',' + (hy - headRy * 0.22) + ' ' + (hx - 1) + ',' + (hy - headRy * 0.42) + '" fill="' + pal.accent + '" stroke="#FFFFFF" stroke-width="1.6"/>';
      }
    }

    return out;
  }

  /* ========================================================================
     SOCKET-MOUNTED ANIME SHOP ACCESSORIES & 10 SUBFIELD RELICS
     ======================================================================== */
  function renderSocketAccessories(eq, relic, sock, pal, sw) {
    var behind = "";
    var front = "";
    var flamingOverride = false;

    if (eq && typeof eq === "object") {
      var ar = sock.aura_ring;
      /* 1. Auras mounted on aura_ring socket */
      if (eq.aura === "au-parchment-gold") {
        behind += '<g data-socket="aura_ring" transform="translate(' + ar.x + ' ' + ar.y + ') scale(' + ar.scale + ')">' +
          '<circle cx="0" cy="0" r="126" fill="rgba(250,204,21,0.12)" stroke="#FDE047" stroke-width="5" stroke-dasharray="14 8" opacity="0.95"/>' +
          '<polygon points="-108,-68 -102,-56 -90,-50 -102,-44 -108,-32 -114,-44 -126,-50 -114,-56" fill="#FDE047" opacity="0.95"/>' +
          '<polygon points="104,-72 109,-62 119,-57 109,-52 104,-42 99,-52 89,-57 99,-62" fill="#FEF08A" opacity="0.95"/>' +
          '<circle cx="-94" cy="74" r="6" fill="#FACC15" opacity="0.9"/><circle cx="98" cy="64" r="7" fill="#FDE047" opacity="0.9"/>' +
        '</g>';
      } else if (eq.aura === "au-inkwell-nebula") {
        behind += '<g data-socket="aura_ring" transform="translate(' + ar.x + ' ' + ar.y + ') scale(' + ar.scale + ')"><ellipse cx="0" cy="0" rx="138" ry="102" fill="rgba(124,58,237,0.22)" stroke="#C084FC" stroke-width="4.5"/></g>';
      } else if (eq.aura === "au-northern-lights") {
        behind += '<g data-socket="aura_ring" transform="translate(' + ar.x + ' ' + ar.y + ') scale(' + ar.scale + ')"><path d="M-150 -20 Q-50 -130 0 -60 T150 -30" fill="none" stroke="#2DD4BF" stroke-width="9" stroke-linecap="round" opacity="0.78"/><path d="M-140 12 Q-40 -95 16 -32 T144 4" fill="none" stroke="#38BDF8" stroke-width="6.5" stroke-linecap="round" opacity="0.72"/></g>';
      } else if (eq.aura === "au-flaming-eyes") {
        flamingOverride = true;
        behind += '<g data-socket="aura_ring" transform="translate(' + ar.x + ' ' + ar.y + ') scale(' + ar.scale + ')"><circle cx="0" cy="0" r="132" fill="none" stroke="#F97316" stroke-width="5.5" stroke-dasharray="22 10" opacity="0.88"/></g>';
      } else if (eq.aura === "au-silk-sandstorm") {
        behind += '<g data-socket="aura_ring" transform="translate(' + ar.x + ' ' + ar.y + ') scale(' + ar.scale + ')"><ellipse cx="0" cy="24" rx="146" ry="74" fill="none" stroke="#F59E0B" stroke-width="5" stroke-dasharray="24 10" opacity="0.84"/></g>';
      } else if (eq.aura === "au-civic-aegis") {
        behind += '<g data-socket="aura_ring" transform="translate(' + ar.x + ' ' + ar.y + ') scale(' + ar.scale + ')"><polygon points="0,-136 136,0 0,136 -136,0" fill="none" stroke="#60A5FA" stroke-width="4.5" opacity="0.88"/></g>';
      } else if (eq.aura === "au-supernova") {
        behind += '<g data-socket="aura_ring" transform="translate(' + ar.x + ' ' + ar.y + ') scale(' + ar.scale + ')"><circle cx="0" cy="0" r="142" fill="none" stroke="#FDE047" stroke-width="5"/><circle cx="0" cy="0" r="118" fill="none" stroke="#F472B6" stroke-width="4" stroke-dasharray="16 8"/><circle cx="0" cy="0" r="96" fill="none" stroke="#38BDF8" stroke-width="3.5"/></g>';
      }

      /* 2. Headgear & Regalia mounted on exact head_crown_back / head_crown_front / neck_collar / eye sockets */
      var cb = sock.head_crown_back;
      var cf = sock.head_crown_front;
      var nc = sock.neck_collar;
      if (eq.headgear === "hg-astrolabe-halo") {
        behind += '<g data-socket="head_crown_back" transform="translate(' + cb.x + ' ' + cb.y + ') scale(' + cb.scale + ')"><ellipse cx="0" cy="-12" rx="52" ry="16" fill="none" stroke="#FDE047" stroke-width="5"/><circle cx="0" cy="-12" r="8" fill="#38BDF8" stroke="' + pal.ink + '" stroke-width="2.5"/></g>';
      } else if (eq.headgear === "hg-laurel") {
        front += '<g data-socket="head_crown_front" transform="translate(' + cf.x + ' ' + cf.y + ') scale(' + cf.scale + ')"><path d="M-42 8 Q-18 -16 0 -4 Q18 -16 42 8" fill="none" stroke="#4ADE80" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="-8" r="7" fill="#FDE047" stroke="' + pal.ink + '" stroke-width="2.4"/></g>';
      } else if (eq.headgear === "hg-compass-crest") {
        front += '<g data-socket="head_crown_front" transform="translate(' + cf.x + ' ' + cf.y + ') scale(' + cf.scale + ')"><circle cx="0" cy="0" r="18" fill="#0F172A" stroke="#FDE047" stroke-width="4"/><polygon points="0,-13 6,0 0,13 -6,0" fill="#38BDF8"/></g>';
      } else if (eq.headgear === "hg-quill-plume") {
        front += '<g data-socket="head_crown_front" transform="translate(' + (cf.x + 28) + ' ' + cf.y + ') scale(' + cf.scale + ')"><path d="M0 10 C28 -32, 54 -40, 42 -2 C26 6, 12 10, 0 10 Z" fill="#E0F2FE" stroke="' + pal.ink + '" stroke-width="3.2"/></g>';
      } else if (eq.headgear === "hg-diplomat-sash") {
        front += '<g data-socket="neck_collar" transform="translate(' + nc.x + ' ' + nc.y + ') scale(' + nc.scale + ')"><path d="M-42 -8 C-10 14, 18 24, 48 34 L34 50 C4 38, -22 26, -50 6 Z" fill="#BE123C" stroke="#FDE047" stroke-width="3.2"/></g>';
      } else if (eq.headgear === "hg-spectacles") {
        var eL = sock.eye_L, eR = sock.eye_R;
        var rL = 22 * eL.scale, rR = 21 * eR.scale;
        front += '<g data-socket="spectacles">' +
          '<line x1="' + (eL.x - rL - 12).toFixed(1) + '" y1="' + (eL.y - 3).toFixed(1) + '" x2="' + (eL.x - rL).toFixed(1) + '" y2="' + eL.y + '" stroke="#FACC15" stroke-width="4.5" stroke-linecap="round"/>' +
          '<circle cx="' + eL.x + '" cy="' + eL.y + '" r="' + rL.toFixed(1) + '" fill="rgba(56,189,248,0.24)" stroke="#FACC15" stroke-width="5"/>' +
          '<circle cx="' + eR.x + '" cy="' + eR.y + '" r="' + rR.toFixed(1) + '" fill="rgba(56,189,248,0.24)" stroke="#FACC15" stroke-width="5"/>' +
          '<path d="M' + (eL.x + rL).toFixed(1) + ' ' + eL.y + ' Q' + ((eL.x + eR.x) * 0.5).toFixed(1) + ' ' + (eL.y - 7).toFixed(1) + ' ' + (eR.x - rR).toFixed(1) + ' ' + eR.y + '" fill="none" stroke="#FACC15" stroke-width="4.5" stroke-linecap="round"/>' +
        '</g>';
      } else if (eq.headgear === "hg-sovereign-crown") {
        front += '<g data-socket="head_crown_front" transform="translate(' + cf.x + ' ' + cf.y + ') scale(' + cf.scale + ')"><path d="M-38 14 L-30 -24 L-12 -4 L0 -34 L12 -4 L30 -24 L38 14 Z" fill="#FACC15" stroke="' + pal.ink + '" stroke-width="3.5" stroke-linejoin="round"/><circle cx="0" cy="-6" r="6.5" fill="#38BDF8" stroke="#FFFFFF" stroke-width="1.8"/></g>';
      }
    }

    /* 3. Equipped Subfield Relic mounted on relic_orbit socket (accepts object or string ID) */
    if (relic) {
      var relicPalette = {
        archaeology: { color: "#D97706", sym: '<path d="M-8 6 L0 -12 L8 6 L0 2 Z" fill="#FDE68A" stroke="#FFFFFF" stroke-width="1.4"/>' },
        law_jurisprudence: { color: "#38BDF8", sym: '<path d="M-11 -4 L11 -4 M0 -10 L0 10 M-11 -4 L-14 4 L-8 4 Z M11 -4 L8 4 L14 4 Z" fill="none" stroke="#E0F2FE" stroke-width="2" stroke-linecap="round"/>' },
        public_history: { color: "#A855F7", sym: '<path d="M-10 8 L10 8 M-8 8 L-8 -2 M0 8 L0 -2 M8 8 L8 -2 M-11 -2 L0 -11 L11 -2 Z" fill="none" stroke="#F3E8FF" stroke-width="2" stroke-linejoin="round"/>' },
        historiography_oral: { color: "#EC4899", sym: '<path d="M-9 -8 L9 -8 L9 8 L-9 8 Z M-5 -3 L5 -3 M-5 2 L3 2" fill="none" stroke="#FCE7F3" stroke-width="2" stroke-linecap="round"/>' },
        demography_urban: { color: "#2DD4BF", sym: '<path d="M-10 9 L-10 -2 L-4 -2 L-4 9 M-2 9 L-2 -9 L4 -9 L4 9 M6 9 L6 1 L11 1 L11 9" fill="none" stroke="#CCFBF1" stroke-width="2"/>' },
        comparative_religion: { color: "#FACC15", sym: '<polygon points="0,-12 11,6 -11,6" fill="none" stroke="#FEF9C3" stroke-width="2.2"/><circle cx="0" cy="1" r="3" fill="#FFFFFF"/>' },
        cultural_media_history: { color: "#FB7185", sym: '<circle cx="0" cy="0" r="9" fill="none" stroke="#FFE4E6" stroke-width="2"/><circle cx="-4" cy="-3" r="2" fill="#FDE047"/><circle cx="4" cy="-2" r="2" fill="#38BDF8"/><circle cx="0" cy="4" r="2" fill="#4ADE80"/>' },
        environmental_history: { color: "#4ADE80", sym: '<path d="M-8 8 C-10 -4, 0 -12, 10 -10 C10 2, 2 10, -8 8 Z M-7 7 L6 -6" fill="none" stroke="#DCFCE7" stroke-width="2" stroke-linecap="round"/>' },
        peace_conflict_studies: { color: "#60A5FA", sym: '<path d="M-10 6 C-4 2, 4 -2, 10 -8 M-4 2 C-8 -2, -8 -6, -4 -6 M2 -1 C6 -4, 9 -2, 7 2" fill="none" stroke="#DBEAFE" stroke-width="2.1" stroke-linecap="round"/>' },
        global_issues_leadership: { color: "#F97316", sym: '<circle cx="0" cy="0" r="10" fill="none" stroke="#FFEDD5" stroke-width="2"/><ellipse cx="0" cy="0" rx="5" ry="10" fill="none" stroke="#FFEDD5" stroke-width="1.6"/><line x1="-10" y1="0" x2="10" y2="0" stroke="#FFEDD5" stroke-width="1.6"/>' }
      };
      var rId = typeof relic === "string" ? relic : (relic.id || "");
      var rVis = relicPalette[rId] || null;
      var ro = sock.relic_orbit;
      var rx = ro.cx + ro.radiusX * 0.78;
      var ry = ro.cy - ro.radiusY * 0.85;
      var rc = (typeof relic === "object" && relic.color) || (rVis && rVis.color) || "#FDE047";
      var rSym = (rVis && rVis.sym) || '<polygon points="0,-12 10,0 0,12 -10,0" fill="' + rc + '" stroke="#FFFFFF" stroke-width="1.8"/><circle cx="0" cy="0" r="4" fill="#FFFFFF"/>';
      front += '<g data-socket="relic_orbit" data-relic="' + rId + '" class="vcs-creature-mote" transform="translate(' + rx.toFixed(0) + ' ' + ry.toFixed(0) + ')">' +
        '<circle cx="0" cy="0" r="24" fill="rgba(15,23,42,0.92)" stroke="' + rc + '" stroke-width="4"/>' +
        rSym +
      '</g>';
    }

    return { behind: behind, front: front, flamingOverride: flamingOverride };
  }

  /* ========================================================================
     MAIN ENTRY: renderCreatureSvg(lineageId, opts)
     Supports: stage (1-5), branch ("A"|"B"|obj), biomeSkin, equipped,
               equippedRelic, halos, silhouette, mini, lod ("hero"|"card"|"badge"),
               mirrored (boolean for Boss opponents), width, height
     ======================================================================== */
  function renderCreatureSvg(creatureId, opts) {
    var o = opts || {};
    var lineageId = creatureId || "geo";
    var stage = Math.max(1, Math.min(5, Number(o.stage) || 1));
    var branchLetter = (o.branch && typeof o.branch === "object" ? o.branch.id : o.branch) || "A";
    var formId = o.formId || resolveFormId(lineageId, stage, branchLetter);
    var sock = CREATURE_SOCKETS[formId] || CREATURE_SOCKETS.geo_s1;
    var pal = getPalette(lineageId, o.biomeSkin || "default");
    var silhouette = Boolean(o.silhouette);
    var mini = Boolean(o.mini);
    var width = Number(o.width) || (mini ? 48 : 200);
    var height = Number(o.height) || (mini ? 48 : 200);
    var lod = o.lod || (mini || width <= 79 ? "badge" : width < 180 ? "card" : "hero");
    var sw = lod === "badge" ? 9.5 : lod === "card" ? 6.5 : 5.2;
    var halos = Array.isArray(o.halos) ? o.halos : [];
    var mirrored = Boolean(o.mirrored);

    var inst = "i" + (++instanceCounter);
    var ids = {
      body: createScopedId(inst, "body"),
      wing: createScopedId(inst, "wing"),
      accent: createScopedId(inst, "accent"),
      iris: createScopedId(inst, "iris"),
      aura: createScopedId(inst, "aura")
    };

    var acc = (silhouette || lod === "badge")
      ? { behind: "", front: "", flamingOverride: false }
      : renderSocketAccessories(o.equipped, o.equippedRelic, sock, pal, sw);
    var flaming = !silhouette && (stage >= 5 || acc.flamingOverride);

    /* Stage 3+: Twinkling Charms (Hero & Card LOD) */
    var charms = (!silhouette && lod !== "badge" && stage >= 3)
      ? '<g class="vcs-creature-motes" aria-hidden="true">' +
          '<polygon class="vcs-creature-mote" points="58,116 66,128 58,140 50,128" fill="' + pal.accent + '"/>' +
          '<polygon class="vcs-creature-mote vcs-creature-mote--2" points="342,108 350,120 342,132 334,120" fill="' + pal.rim + '"/>' +
          '<circle class="vcs-creature-mote vcs-creature-mote--3" cx="54" cy="284" r="6" fill="' + pal.rim + '"/>' +
          '<circle class="vcs-creature-mote" cx="344" cy="276" r="6" fill="' + pal.accent + '"/>' +
        '</g>'
      : "";

    /* Stage 4+: Rotating Arcane Branch Ring & Stage 5 Sovereign Star Crown */
    var stageAura = "";
    if (!silhouette && lod !== "badge" && stage >= 4) {
      var ar = sock.aura_ring;
      var ringColor = (o.branch && o.branch.color) ? o.branch.color : pal.accent;
      stageAura += '<circle cx="' + ar.x + '" cy="' + ar.y + '" r="136" fill="none" stroke="' + ringColor + '" stroke-width="4.5" stroke-dasharray="22 12" opacity="0.88">' +
        '<animateTransform attributeName="transform" type="rotate" from="0 ' + ar.x + ' ' + ar.y + '" to="360 ' + ar.x + ' ' + ar.y + '" dur="14s" repeatCount="indefinite"/>' +
      '</circle>';
    }
    if (!silhouette && lod !== "badge" && stage >= 5) {
      stageAura += '<polygon points="200,18 210,40 234,40 215,54 222,76 200,62 178,76 185,54 166,40 190,40" fill="' + pal.accent + '" opacity="0.96"/>';
    }

    /* Orbiting Halo Gems */
    var haloMarkup = "";
    if (!silhouette && lod === "hero" && halos.length) {
      halos.slice(0, 6).forEach(function (h, idx) {
        var angle = (idx / Math.max(1, Math.min(6, halos.length))) * Math.PI * 2;
        var gx = 200 + Math.cos(angle) * 114;
        var gy = 48 + Math.sin(angle) * 16;
        haloMarkup += '<polygon points="' + gx.toFixed(0) + ',' + (gy - 12).toFixed(0) + ' ' + (gx + 10).toFixed(0) + ',' + gy.toFixed(0) + ' ' + gx.toFixed(0) + ',' + (gy + 12).toFixed(0) + ' ' + (gx - 10).toFixed(0) + ',' + gy.toFixed(0) + '" fill="' + (h.color || "#FDE047") + '" stroke="#FFFFFF" stroke-width="2"/>';
      });
    }

    var gs = sock.ground_shadow;
    var bodyMarkup = renderLineageAnatomy(lineageId, stage, branchLetter, pal, sock, lod, silhouette, sw, ids);
    var eyesMarkup =
      renderSingleAnimeEye("eye_L", sock.eye_L, pal, stage, lod, silhouette, flaming, ids.iris) +
      renderSingleAnimeEye("eye_R", sock.eye_R, pal, stage, lod, silhouette, flaming, ids.iris);

    var mirrorTransform = mirrored ? ' transform="translate(400 0) scale(-1 1)"' : "";
    var safeAriaName = String(o.displayName || "your companion").replace(/"/g, "");
    var interactiveAttr = (!silhouette && lod !== "badge")
      ? ' data-vcs-creature-interactive="true" data-creature-id="' + lineageId + '" data-form-id="' + formId + '" data-lod="' + lod + '" role="button" tabindex="0" aria-label="Tap ' + safeAriaName + ' to interact"'
      : ' data-form-id="' + formId + '" data-lod="' + lod + '" aria-hidden="true"';

    var auraOp = silhouette ? 0.14 : (0.22 + stage * 0.08);

    return (
      '<svg class="vcs-creature-svg ' + (silhouette ? "is-silhouette" : "vcs-creature-alive") + (lod === "badge" ? " is-mini" : "") + '" viewBox="0 0 400 400" width="' + width + '" height="' + height + '"' + interactiveAttr + '>' +
        '<defs>' +
          '<radialGradient id="' + ids.aura + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="' + pal.glow + '" stop-opacity="' + auraOp.toFixed(2) + '"/><stop offset="100%" stop-color="' + pal.glow + '" stop-opacity="0"/></radialGradient>' +
          '<linearGradient id="' + ids.body + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + pal.baseLight + '"/><stop offset="55%" stop-color="' + pal.base + '"/><stop offset="100%" stop-color="' + pal.shadow + '"/></linearGradient>' +
          '<linearGradient id="' + ids.wing + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + pal.rim + '"/><stop offset="50%" stop-color="' + pal.baseLight + '"/><stop offset="100%" stop-color="' + pal.base + '"/></linearGradient>' +
          '<linearGradient id="' + ids.accent + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + pal.rim + '"/><stop offset="50%" stop-color="' + pal.accent + '"/><stop offset="100%" stop-color="' + pal.accentDark + '"/></linearGradient>' +
          '<linearGradient id="' + ids.iris + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + pal.irisTop + '"/><stop offset="55%" stop-color="' + pal.irisMid + '"/><stop offset="100%" stop-color="' + pal.irisBot + '"/></linearGradient>' +
        '</defs>' +
        '<g' + mirrorTransform + '>' +
          '<ellipse cx="200" cy="220" rx="164" ry="136" fill="url(#' + ids.aura + ')"/>' +
          '<ellipse data-socket="ground_shadow" cx="' + gs.cx + '" cy="' + gs.cy + '" rx="' + gs.rx + '" ry="' + gs.ry + '" fill="' + pal.ink + '" opacity="0.34"/>' +
          stageAura +
          acc.behind +
          charms +
          '<g class="vcs-creature-body">' +
            bodyMarkup +
            eyesMarkup +
            acc.front +
          '</g>' +
          haloMarkup +
        '</g>' +
      '</svg>'
    );
  }

  /* ========================================================================
     VCS FLYING TURTLE ENTRY EMBLEM (Zero feGaussianBlur, Jewel-Tone Ink)
     ======================================================================== */
  function renderFlyingTurtleSvg() {
    var inst = "ft" + (++instanceCounter);
    var shId = createScopedId(inst, "shell");
    var wgId = createScopedId(inst, "wing");
    return (
      '<svg viewBox="0 0 260 180" role="img" aria-label="Glowing Flying Turtle Emblem of Vermont Creature School">' +
        '<defs>' +
          '<linearGradient id="' + shId + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#5EEAD4"/><stop offset="55%" stop-color="#0F766E"/><stop offset="100%" stop-color="#1E3A8A"/></linearGradient>' +
          '<linearGradient id="' + wgId + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="50%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#C084FC"/></linearGradient>' +
        '</defs>' +
        '<ellipse cx="130" cy="96" rx="90" ry="52" fill="none" stroke="url(#' + wgId + ')" stroke-width="2.2" stroke-dasharray="6 6" opacity="0.76">' +
          '<animateTransform attributeName="transform" type="rotate" from="0 130 96" to="360 130 96" dur="18s" repeatCount="indefinite"/>' +
        '</ellipse>' +
        '<path d="M105 92 C60 36, 20 44, 16 78 C40 72, 58 84, 46 104 C72 96, 88 102, 105 104 Z" fill="url(#' + wgId + ')" stroke="#0F2630" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M155 92 C200 36, 240 44, 244 78 C220 72, 202 84, 214 104 C188 96, 172 102, 155 104 Z" fill="url(#' + wgId + ')" stroke="#0F2630" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse cx="130" cy="98" rx="44" ry="30" fill="url(#' + shId + ')" stroke="#FDE047" stroke-width="2.5"/>' +
        '<path d="M130 74 L148 88 L142 110 L118 110 L112 88 Z" fill="none" stroke="#99F6E4" stroke-width="2"/>' +
        '<circle cx="130" cy="94" r="6" fill="#FDE047"/>' +
        '<ellipse cx="130" cy="56" rx="18" ry="15" fill="#1FA89A" stroke="#0F2630" stroke-width="2"/>' +
        '<circle cx="123" cy="53" r="3.4" fill="#FEF08A"/><circle cx="137" cy="53" r="3.4" fill="#FEF08A"/>' +
        '<polygon points="130,24 135,36 147,36 137,43 141,54 130,47 119,54 123,43 113,36 125,36" fill="#FDE047"/>' +
      '</svg>'
    );
  }

  function getStageFromXp(xp) {
    var v = Number(xp) || 0;
    if (v >= 900) return 5;
    if (v >= 540) return 4;
    if (v >= 280) return 3;
    if (v >= 100) return 2;
    return 1;
  }

  function triggerCreatureReaction(svgEl) {
    if (!svgEl) return;
    playSfx("hit");
    if (typeof document !== "undefined" && document.documentElement.classList.contains("vcs-reduced-motion")) return;
    svgEl.classList.remove("is-reacting");
    void svgEl.getBoundingClientRect();
    svgEl.classList.add("is-reacting");
    setTimeout(function () { svgEl.classList.remove("is-reacting"); }, 520);
  }

  /* Pause offscreen creature animations via IntersectionObserver (Chromebook 60fps guard) */
  var activeCreatureObserver = null;
  function observeCreatureAnimations(rootEl) {
    if (typeof IntersectionObserver === "undefined" || !rootEl) return;
    if (activeCreatureObserver) {
      try { activeCreatureObserver.disconnect(); } catch (_) {}
      activeCreatureObserver = null;
    }
    activeCreatureObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle("is-offscreen", !entry.isIntersecting);
      });
    }, { rootMargin: "80px" });
    rootEl.querySelectorAll(".vcs-creature-alive").forEach(function (el) {
      activeCreatureObserver.observe(el);
    });
  }

  if (typeof document !== "undefined") {
    document.addEventListener("click", function (e) {
      var target = e.target && e.target.closest ? e.target.closest('[data-vcs-creature-interactive="true"]') : null;
      if (target) triggerCreatureReaction(target);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var target = e.target && e.target.closest ? e.target.closest('[data-vcs-creature-interactive="true"]') : null;
      if (target) { e.preventDefault(); triggerCreatureReaction(target); }
    });
  }

  /* Ambient Canvas */
  var fogStrength = 0.52;
  var ambientRafId = null;
  var ambientCleanup = null;

  function setStaticFogLevel(pctRemaining) {
    fogStrength = Math.max(0.08, Math.min(0.85, Number(pctRemaining) || 0.5));
  }

  function stopAmbientCanvas() {
    if (ambientRafId) { cancelAnimationFrame(ambientRafId); ambientRafId = null; }
    if (typeof ambientCleanup === "function") { try { ambientCleanup(); } catch (e) {} ambientCleanup = null; }
  }

  function startAmbientCanvas(canvasId) {
    stopAmbientCanvas();
    var canvas = document.getElementById(canvasId || "vcs-ambient-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0;
    function resize() { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; }
    resize();
    window.addEventListener("resize", resize);

    var particles = [];
    for (var i = 0; i < 46; i++) {
      particles.push({
        x: Math.random() * 1400, y: Math.random() * 900,
        r: 1.3 + Math.random() * 2.5,
        vx: (Math.random() - 0.5) * 0.42, vy: -0.18 - Math.random() * 0.34,
        alpha: 0.22 + Math.random() * 0.48
      });
    }
    var lastTs = performance.now();
    var running = true;
    function tick(now) {
      if (!running) { ambientRafId = null; return; }
      ambientRafId = requestAnimationFrame(tick);
      if (document.visibilityState === "hidden") return;
      if (document.documentElement.classList.contains("vcs-reduced-motion")) { ctx.clearRect(0, 0, w, h); return; }
      if (now - lastTs < 24) return;
      lastTs = now;
      ctx.clearRect(0, 0, w, h);
      var grad = ctx.createRadialGradient(w * 0.5, h * 0.35, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "rgba(15, 23, 42, 0)");
      grad.addColorStop(1, "rgba(2, 6, 23, " + (fogStrength * 0.55).toFixed(2) + ")");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x > w + 10) p.x = -10;
        if (p.x < -10) p.x = w + 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? "rgba(253, 224, 71, " + p.alpha + ")" : i % 3 === 1 ? "rgba(45, 212, 191, " + p.alpha + ")" : "rgba(192, 132, 252, " + p.alpha + ")";
        ctx.fill();
      }
    }
    ambientRafId = requestAnimationFrame(tick);
    ambientCleanup = function () { running = false; window.removeEventListener("resize", resize); };
  }

  global.VCS_CREATURE_ENGINE = {
    STAGE_NAMES: STAGE_NAMES,
    STAGE_THRESHOLDS: STAGE_THRESHOLDS,
    SHOP_CATALOG: SHOP_CATALOG,
    VAULT_CATALOG: SHOP_CATALOG,
    CREATURE_SOCKETS: CREATURE_SOCKETS,
    createScopedId: createScopedId,
    resolveFormId: resolveFormId,
    getStageFromXp: getStageFromXp,
    renderFlyingTurtleSvg: renderFlyingTurtleSvg,
    renderCreatureSvg: renderCreatureSvg,
    triggerCreatureReaction: triggerCreatureReaction,
    observeCreatureAnimations: observeCreatureAnimations,
    setStaticFogLevel: setStaticFogLevel,
    startAmbientCanvas: startAmbientCanvas,
    stopAmbientCanvas: stopAmbientCanvas,
    playSfx: playSfx,
    triggerScreenShake: triggerScreenShake,
    spawnFloatingReward: spawnFloatingReward,
    spawnConfettiBurst: spawnConfettiBurst
  };
})(typeof window !== "undefined" ? window : globalThis);
