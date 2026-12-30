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
      ink: "#0F1C40", base: "#2563EB", baseLight: "#60A5FA", shadow: "#1E3A8A",
      rim: "#DBEAFE", accent: "#FACC15", accentDark: "#B45309", cream: "#FEFCE8",
      glow: "#60A5FA", irisTop: "#78350F", irisMid: "#F59E0B", irisBot: "#FEF08A",
      flameA: "#FACC15", flameB: "#60A5FA"
    },
    world_early: {
      ink: "#380E18", base: "#DC2626", baseLight: "#F87171", shadow: "#7F1D1D",
      rim: "#FDE68A", accent: "#F5B700", accentDark: "#92400E", cream: "#FEF3C7",
      glow: "#F87171", irisTop: "#4C1D95", irisMid: "#F59E0B", irisBot: "#FEF08A",
      flameA: "#F5B700", flameB: "#F87171"
    },
    world_modern: {
      ink: "#320D18", base: "#BE123C", baseLight: "#FB7185", shadow: "#701A31",
      rim: "#FDE68A", accent: "#F59E0B", accentDark: "#B45309", cream: "#FEF3C7",
      glow: "#FB7185", irisTop: "#7C2D12", irisMid: "#F59E0B", irisBot: "#FEF08A",
      flameA: "#F59E0B", flameB: "#FB7185"
    },
    us_conflict: {
      ink: "#301016", base: "#B91C1C", baseLight: "#EF4444", shadow: "#6E141B",
      rim: "#FEF08A", accent: "#FBBF24", accentDark: "#92400E", cream: "#FEF9E7",
      glow: "#F87171", irisTop: "#78350F", irisMid: "#FBBF24", irisBot: "#FEF9C3",
      flameA: "#FEF08A", flameB: "#EF4444"
    },
    econ_inquiry: {
      ink: "#331908", base: "#D97706", baseLight: "#FBBF24", shadow: "#9A3412",
      rim: "#FEF08A", accent: "#A78BFA", accentDark: "#6D28D9", cream: "#FFFBEB",
      glow: "#F59E0B", irisTop: "#4C1D95", irisMid: "#A78BFA", irisBot: "#F8FAFC",
      flameA: "#F59E0B", flameB: "#A78BFA"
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
    var headRx = stage === 1 ? 56 : stage === 2 ? 48 : stage === 3 ? 42 : stage === 4 ? 36 : 33;
    var headRy = stage === 1 ? 48 : stage === 2 ? 41 : stage === 3 ? 36 : stage === 4 ? 31 : 28;
    var rimW = lod === "badge" ? 0 : 3.0;
    var out = "";

    /* ======================================================================
       1. GEO LINEAGE — SKY-TURTLE DRAGON (Pebble-Terra -> Cartographer Leviathan)
       Domed hexagonal tortoise shell + sky-wings + smooth turtle-dragon head
       (ZERO bunny/fox ears!) + webbed flippers & compass-star shell scutes
       ====================================================================== */
    if (lineageId === "geo") {
      var shCx = stage === 1 ? 168 : stage === 2 ? 166 : stage === 3 ? 164 : 162;
      var shCy = stage === 1 ? 268 : stage === 2 ? 250 : stage === 3 ? 232 : stage === 4 ? 218 : 204;
      var shRx = stage === 1 ? 66 : stage === 2 ? 78 : stage === 3 ? 88 : stage === 4 ? 96 : 102;
      var shRy = stage === 1 ? 48 : stage === 2 ? 54 : stage === 3 ? 60 : stage === 4 ? 64 : 66;

      /* Progressive Sky-Turtle Wings sprouting from shell rim */
      out += '<g class="vcs-wing-flap">';
      if (stage === 1) {
        /* Pebble-Terra: cute stubby sky-turtle flipper-wings */
        out += '<path d="M148 232 C110 198, 86 212, 102 238 C118 250, 136 250, 152 246 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M206 232 C238 202, 260 214, 248 236 C236 246, 220 248, 206 244 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
      } else if (stage === 2) {
        /* Atoll-Wyrmling: swept glider sky-fins */
        out += '<path d="M150 216 C92 146, 48 164, 68 214 C94 206, 114 218, 106 236 C130 232, 146 232, 158 230 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M222 214 C272 162, 314 178, 294 214 C274 208, 256 216, 236 222 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
      } else if (stage === 3) {
        /* Compass-Drake: full winged sky-turtle pinions */
        out += '<path d="M148 198 C74 102, 20 116, 36 184 C68 170, 94 186, 78 218 C110 206, 136 210, 160 218 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M228 194 C298 114, 360 132, 338 188 C308 178, 286 190, 248 204 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.86"/>';
      } else if (stage === 4) {
        var w4 = isB ? accentFill : wingFill;
        if (!isB) {
          /* S4A Tectonic Atlas-Wyrm: craggy alpine mountain-plate dragon wings */
          out += '<path d="M146 186 C64 72, 10 92, 24 174 C60 156, 86 176, 66 216 C106 202, 138 208, 164 214 Z" fill="' + w4 + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
          out += '<path d="M230 180 C312 86, 378 108, 354 178 C318 166, 290 182, 250 198 Z" fill="' + w4 + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
        } else {
          /* S4B Tradewind Glider: sleek billowing catamaran sky-sail wings */
          out += '<path d="M146 188 C68 92, 14 140, 32 214 C74 184, 106 200, 96 240 C132 218, 152 214, 168 214 Z" fill="' + w4 + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
          out += '<path d="M232 182 C322 104, 384 152, 352 216 C318 194, 286 202, 248 204 Z" fill="' + w4 + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
        }
      } else {
        /* S5 Cartographer Leviathan / Silk-Wind Navigator: colossal ringed celestial sky-turtle wings */
        var w5 = isB ? accentFill : wingFill;
        out += '<path d="M144 174 C52 38, 6 70, 18 166 C56 144, 88 170, 62 220 C106 204, 138 210, 168 216 Z" fill="' + w5 + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M236 168 C332 52, 392 94, 366 182 C328 162, 296 180, 254 196 Z" fill="' + w5 + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.9"/>';
        out += '<ellipse cx="182" cy="196" rx="146" ry="38" fill="none" stroke="' + pal.accent + '" stroke-width="3.2" stroke-dasharray="18 8" transform="rotate(-12 182 196)" opacity="0.82"/>';
      }
      out += '</g>';

      /* Turtle-Dragon Tail (short stubby tail at S1 -> long sinuous dragon tail at S3-S5) */
      out += '<g class="vcs-tail-sway">';
      if (stage <= 2) {
        out += '<path d="M108 ' + (shCy + 14) + ' C76 ' + (shCy + 24) + ', 64 ' + (shCy + 4) + ', 88 ' + (shCy - 2) + ' C102 ' + (shCy + 2) + ', 112 ' + (shCy + 6) + ', 118 ' + (shCy + 14) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      } else {
        out += '<path d="M106 ' + (shCy + 18) + ' C56 ' + (shCy + 34) + ', 36 ' + (shCy - 16) + ', 64 ' + (shCy - 46) + ' C80 ' + (shCy - 56) + ', 92 ' + (shCy - 38) + ', 80 ' + (shCy - 18) + ' C72 ' + (shCy + 4) + ', 92 ' + (shCy + 10) + ', 120 ' + (shCy + 10) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      }
      out += '</g>';

      /* Turtle Belly Plastron & Sturdy Webbed Flipper-Legs */
      var plY = shCy + shRy * 0.56;
      out += '<ellipse cx="' + (shCx + 10) + '" cy="' + plY + '" rx="' + (shRx * 0.92).toFixed(0) + '" ry="' + (shRy * 0.42).toFixed(0) + '" fill="' + creamFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      /* Four sturdy turtle feet/flippers */
      out += '<path d="M' + (shCx - shRx * 0.62) + ' ' + (plY + 4) + ' C' + (shCx - shRx * 0.85) + ' ' + (plY + 34) + ', ' + (shCx - shRx * 0.38) + ' ' + (plY + 40) + ', ' + (shCx - shRx * 0.24) + ' ' + (plY + 12) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '<path d="M' + (shCx + shRx * 0.38) + ' ' + (plY + 6) + ' C' + (shCx + shRx * 0.32) + ' ' + (plY + 38) + ', ' + (shCx + shRx * 0.84) + ' ' + (plY + 40) + ', ' + (shCx + shRx * 0.86) + ' ' + (plY + 12) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';

      /* Prominent Domed Tortoise Shell (Signature Species Silhouette!) */
      var shLeft = shCx - shRx, shRight = shCx + shRx;
      var shTop = shCy - shRy, shBot = shCy + shRy * 0.52;
      out += '<path d="M' + shLeft + ' ' + shBot + ' C' + (shLeft - 6) + ' ' + (shTop - 10) + ', ' + (shRight + 4) + ' ' + (shTop - 12) + ', ' + shRight + ' ' + shBot + ' C' + (shCx + shRx * 0.4) + ' ' + (shBot + 16) + ', ' + (shCx - shRx * 0.4) + ' ' + (shBot + 16) + ', ' + shLeft + ' ' + shBot + ' Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      /* Shell Rim Band */
      out += '<path d="M' + (shLeft - 4) + ' ' + shBot + ' Q' + shCx + ' ' + (shBot + 18) + ' ' + (shRight + 4) + ' ' + shBot + '" fill="none" stroke="' + accentFill + '" stroke-width="' + (sw + 2.2).toFixed(1) + '" stroke-linecap="round"/>';
      /* Tectonic mountain peaks on shell for S4A/S5A */
      if (stage >= 4 && !isB) {
        out += '<polygon points="' + (shCx - 28) + ',' + (shTop + 6) + ' ' + (shCx - 12) + ',' + (shTop - 22) + ' ' + (shCx + 6) + ',' + (shTop + 4) + '" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + (sw * 0.75).toFixed(1) + '"/>';
        out += '<polygon points="' + (shCx - 4) + ',' + (shTop + 4) + ' ' + (shCx + 16) + ',' + (shTop - 16) + ' ' + (shCx + 32) + ',' + (shTop + 10) + '" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + (sw * 0.75).toFixed(1) + '"/>';
      }
      if (!silhouette) {
        /* Hexagonal scute lines & Compass Rose emblem on shell */
        out += '<polygon points="' + shCx + ',' + (shCy - 24) + ' ' + (shCx + 8) + ',' + (shCy - 6) + ' ' + (shCx + 26) + ',' + (shCy + 2) + ' ' + (shCx + 8) + ',' + (shCy + 10) + ' ' + shCx + ',' + (shCy + 28) + ' ' + (shCx - 8) + ',' + (shCy + 10) + ' ' + (shCx - 26) + ',' + (shCy + 2) + ' ' + (shCx - 8) + ',' + (shCy - 6) + '" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="2"/>';
        if (rimW > 0) {
          out += '<path d="M' + (shLeft + 14) + ' ' + (shCy - 8) + ' C' + (shLeft + 26) + ' ' + (shTop + 6) + ', ' + (shCx + 18) + ' ' + (shTop + 2) + ', ' + (shCx + 42) + ' ' + (shTop + 16) + '" fill="none" stroke="' + pal.rim + '" stroke-width="' + rimW + '" stroke-linecap="round" opacity="0.8"/>';
        }
      }
      if (stage >= 3) {
        out += '<ellipse cx="' + shCx + '" cy="' + (shCy + 2) + '" rx="' + (shRx + 14) + '" ry="22" fill="none" stroke="' + pal.accent + '" stroke-width="' + (sw * 0.72).toFixed(1) + '" transform="rotate(-14 ' + shCx + ' ' + (shCy + 2) + ')"/>';
      }

      /* Curved Turtle-Dragon Neck connecting shell to head */
      out += '<path d="M' + (shRight - 22) + ' ' + (shCy + 10) + ' C' + (shRight + 10) + ' ' + (shCy - 10) + ', ' + (hx - 24) + ' ' + (hy + headRy + 12) + ', ' + (hx - 16) + ' ' + (hy + 12) + ' L' + (hx + 16) + ' ' + (hy + 18) + ' C' + (hx + 14) + ' ' + (hy + headRy + 26) + ', ' + (shRight + 12) + ' ' + (shBot + 6) + ', ' + (shRight - 14) + ' ' + (shBot + 2) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';

      /* Sleek Sweptback Aquatic Dragon Crest Fins ONLY at Stage 3+ (NO vertical ears at S1-S2!) */
      if (stage >= 3) {
        var fLen = stage === 3 ? 34 : stage === 4 ? 46 : 56;
        out += '<g class="vcs-ear-twitch">';
        out += '<path d="M' + (hx - headRx * 0.5) + ' ' + (hy - headRy * 0.55) + ' C' + (hx - headRx - fLen * 0.6) + ' ' + (hy - headRy * 0.9) + ', ' + (hx - headRx - fLen) + ' ' + (hy - headRy * 0.35) + ', ' + (hx - headRx - fLen * 0.4) + ' ' + (hy - headRy * 0.15) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + (sw * 0.85).toFixed(1) + '"/>';
        out += '<path d="M' + (hx - headRx * 0.25) + ' ' + (hy - headRy * 0.85) + ' C' + (hx - headRx - fLen * 0.2) + ' ' + (hy - headRy - fLen * 0.45) + ', ' + (hx - headRx - fLen * 0.6) + ' ' + (hy - headRy - fLen * 0.2) + ', ' + (hx - headRx * 0.65) + ' ' + (hy - headRy * 0.45) + ' Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + (sw * 0.85).toFixed(1) + '"/>';
        out += '</g>';
      }

      /* Rounded Turtle-Dragon Head with Cute Reptilian Snout */
      var tHead = "M" + (hx - headRx * 0.92) + " " + (hy + 2) +
        " C" + (hx - headRx * 0.92) + " " + (hy - headRy * 1.08) + ", " + (hx + headRx * 0.78) + " " + (hy - headRy * 1.06) + ", " + (hx + headRx * 1.04) + " " + (hy - 4) +
        " C" + (hx + headRx * 1.28) + " " + (hy + 6) + ", " + (hx + headRx * 1.18) + " " + (hy + headRy * 0.78) + ", " + (hx + headRx * 0.45) + " " + (hy + headRy * 0.92) +
        " C" + (hx - headRx * 0.55) + " " + (hy + headRy * 0.96) + ", " + (hx - headRx * 0.92) + " " + (hy + headRy * 0.52) + ", " + (hx - headRx * 0.92) + " " + (hy + 2) + " Z";
      out += '<path d="' + tHead + '" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      if (!silhouette) {
        out += '<path d="M' + (hx - headRx * 0.35) + ' ' + (hy + headRy * 0.34) + ' C' + (hx + 10) + ' ' + (hy + headRy * 0.24) + ', ' + (hx + headRx * 1.04) + ' ' + (hy + headRy * 0.28) + ', ' + (hx + headRx * 0.98) + ' ' + (hy + headRy * 0.58) + ' C' + (hx + headRx * 0.5) + ' ' + (hy + headRy * 0.92) + ', ' + (hx - headRx * 0.2) + ' ' + (hy + headRy * 0.88) + ', ' + (hx - headRx * 0.35) + ' ' + (hy + headRy * 0.34) + ' Z" fill="' + creamFill + '" opacity="0.9"/>';
        if (rimW > 0) {
          out += '<path d="M' + (hx - headRx * 0.7) + ' ' + (hy - headRy * 0.25) + ' C' + (hx - headRx * 0.45) + ' ' + (hy - headRy * 0.88) + ', ' + (hx + headRx * 0.3) + ' ' + (hy - headRy * 0.9) + ', ' + (hx + headRx * 0.65) + ' ' + (hy - headRy * 0.62) + '" fill="none" stroke="' + pal.rim + '" stroke-width="' + rimW + '" stroke-linecap="round" opacity="0.86"/>';
        }
        /* Cute turtle smile + nostril */
        out += '<circle cx="' + (hx + headRx * 0.86) + '" cy="' + (hy + 6) + '" r="2.2" fill="' + ink + '"/>';
        out += '<path d="M' + (hx + 6) + ' ' + (hy + 22) + ' Q' + (hx + 22) + ' ' + (hy + 28) + ' ' + (hx + headRx * 0.95) + ' ' + (hy + 17) + '" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>';
        if (stage >= 2) {
          out += '<polygon points="' + (hx + 4) + ',' + (hy - headRy * 0.65) + ' ' + (hx + 11) + ',' + (hy - headRy * 0.42) + ' ' + (hx + 4) + ',' + (hy - headRy * 0.22) + ' ' + (hx - 3) + ',' + (hy - headRy * 0.42) + '" fill="' + pal.accent + '" stroke="#FFFFFF" stroke-width="1.5"/>';
        }
      }
      return out;
    }

    /* ======================================================================
       2. CIVICS LINEAGE — OWL-GRIFFIN & PHOENIX (Pip-Chime -> Constitutional Phoenix)
       Heart-shaped owl facial disc + hooked golden raptor beak + scalloped
       feathered bird wings + wide owl feather ear-tufts + raptor talons
       ====================================================================== */
    if (lineageId === "civics") {
      var bTop = stage === 1 ? 226 : stage === 2 ? 198 : stage === 3 ? 174 : stage === 4 ? 158 : 142;
      var bBot = stage === 1 ? 318 : stage === 2 ? 320 : stage === 3 ? 322 : 320;

      /* Layered Feathered Avian / Phoenix Wings */
      out += '<g class="vcs-wing-flap">';
      if (stage === 1) {
        /* Pip-Chime: round fluffy baby owl-chick wings tucked at sides */
        out += '<path d="M156 244 C118 228, 102 264, 128 292 C142 292, 152 284, 162 276 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M244 246 C278 232, 290 264, 266 290 C254 290, 246 282, 238 274 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.9"/>';
      } else if (stage === 2) {
        /* Clause-Talon: spread fledgling feathered owl wings with primary notches */
        out += '<path d="M168 214 C96 156, 52 178, 66 226 C88 216, 104 224, 92 246 C116 238, 134 242, 166 240 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M236 210 C296 160, 336 184, 316 226 C296 218, 280 226, 288 244 C268 236, 252 238, 238 236 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.9"/>';
      } else if (stage === 3) {
        /* Tribune-Gryph: sweeping layered griffin-owl pinions */
        out += '<path d="M170 194 C86 98, 22 122, 34 190 C62 176, 82 186, 66 218 C92 204, 114 212, 104 236 C134 220, 152 218, 174 220 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M238 190 C316 106, 376 134, 356 196 C328 182, 308 194, 320 220 C294 208, 272 212, 242 214 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
      } else {
        /* S4/S5: Branch A Blazing Phoenix Plumes vs Branch B Armored Griffin Eagle Pinions */
        var cw = !isB ? accentFill : wingFill;
        var spanTop = stage === 5 ? 36 : 70;
        out += '<path d="M170 178 C78 ' + spanTop + ', 8 ' + (spanTop + 44) + ', 22 172 C56 154, 80 168, 60 210 C92 194, 118 206, 102 238 C136 220, 156 218, 178 218 Z" fill="' + cw + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M240 172 C328 ' + (spanTop + 12) + ', 392 ' + (spanTop + 56) + ', 368 186 C334 166, 308 182, 322 218 C294 202, 268 208, 244 210 Z" fill="' + cw + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.9"/>';
      }
      out += '</g>';

      /* Avian Tail Feathers (fan tail for owl/griffin -> long flaming ribbon plumes for Phoenix!) */
      out += '<g class="vcs-tail-sway">';
      if (stage >= 4 && !isB) {
        out += '<path d="M178 290 C128 338, 86 354, 58 326 C96 322, 134 306, 166 276 Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
        out += '<path d="M196 300 C160 356, 118 378, 94 358 C126 344, 156 326, 184 288 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
        out += '<path d="M214 304 C202 362, 178 386, 158 376 C176 352, 194 328, 206 296 Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      } else {
        out += '<path d="M172 288 L138 334 L172 322 L192 344 L214 318 Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      }
      out += '</g>';

      /* Plump Owl / Noble Griffin-Phoenix Torso */
      out += '<path d="M158 ' + (bTop + 26) + ' C144 ' + (bTop + 72) + ', 162 ' + bBot + ', 204 ' + bBot + ' C248 ' + bBot + ', 266 ' + (bTop + 68) + ', 250 ' + (bTop + 20) + ' C238 ' + (bTop - 4) + ', 174 ' + (bTop - 4) + ', 158 ' + (bTop + 26) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      if (!silhouette) {
        /* Scalloped owl belly feathers / golden civic shield breastplate */
        out += '<path d="M180 ' + (bTop + 24) + ' C174 ' + (bBot - 22) + ', 234 ' + (bBot - 22) + ', 232 ' + (bTop + 24) + ' C220 ' + (bTop + 16) + ', 192 ' + (bTop + 16) + ', 180 ' + (bTop + 24) + ' Z" fill="' + creamFill + '" opacity="0.94"/>';
        out += '<path d="M190 ' + (bTop + 42) + ' Q206 ' + (bTop + 52) + ' 222 ' + (bTop + 42) + ' M188 ' + (bTop + 62) + ' Q206 ' + (bTop + 72) + ' 224 ' + (bTop + 62) + '" fill="none" stroke="' + pal.base + '" stroke-width="2.4" stroke-linecap="round" opacity="0.55"/>';
        if (stage >= 3) {
          out += '<path d="M188 ' + (bTop + 14) + ' C206 ' + (bTop + 30) + ', 226 ' + (bTop + 30) + ', 240 ' + (bTop + 14) + ' L230 ' + (bTop + 48) + ' L214 ' + (bTop + 60) + ' L198 ' + (bTop + 48) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="2.2"/>';
        }
      }

      /* Golden Raptor Talons */
      out += '<path d="M178 ' + (bBot - 6) + ' L168 ' + (bBot + 18) + ' M184 ' + (bBot - 4) + ' L182 ' + (bBot + 20) + ' M190 ' + (bBot - 6) + ' L196 ' + (bBot + 16) + '" stroke="' + pal.accent + '" stroke-width="5.2" stroke-linecap="round"/>';
      out += '<path d="M222 ' + (bBot - 6) + ' L214 ' + (bBot + 18) + ' M228 ' + (bBot - 4) + ' L228 ' + (bBot + 20) + ' M234 ' + (bBot - 6) + ' L242 ' + (bBot + 16) + '" stroke="' + pal.accent + '" stroke-width="5.2" stroke-linecap="round"/>';

      /* Swept Wide Owl Feather Ear-Tufts + Phoenix Crown Plume (distinctly avian, NOT bunny ears!) */
      var tuftW = stage === 1 ? 30 : stage === 2 ? 42 : stage === 3 ? 52 : 62;
      out += '<g class="vcs-ear-twitch">';
      out += '<path d="M' + (hx - headRx * 0.45) + ' ' + (hy - headRy * 0.72) + ' C' + (hx - headRx - tuftW * 0.75) + ' ' + (hy - headRy * 1.1) + ', ' + (hx - headRx - tuftW * 0.55) + ' ' + (hy - headRy * 0.35) + ', ' + (hx - headRx * 0.78) + ' ' + (hy - headRy * 0.25) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      out += '<path d="M' + (hx + headRx * 0.42) + ' ' + (hy - headRy * 0.72) + ' C' + (hx + headRx + tuftW * 0.72) + ' ' + (hy - headRy * 1.08) + ', ' + (hx + headRx + tuftW * 0.52) + ' ' + (hy - headRy * 0.35) + ', ' + (hx + headRx * 0.78) + ' ' + (hy - headRy * 0.25) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      if (stage >= 3) {
        out += '<path d="M' + (hx - 10) + ' ' + (hy - headRy + 4) + ' L' + (hx + 4) + ' ' + (hy - headRy - (stage >= 4 ? 38 : 24)) + ' L' + (hx + 16) + ' ' + (hy - headRy + 4) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + (sw * 0.85).toFixed(1) + '" stroke-linejoin="round"/>';
      }
      out += '</g>';

      /* Round Owl / Fierce Griffin Head + Heart-Shaped Facial Disc + Hooked Beak (visible even in silhouette!) */
      out += '<ellipse cx="' + hx + '" cy="' + hy + '" rx="' + headRx + '" ry="' + headRy + '" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      if (!silhouette) {
        /* Signature heart-shaped owl facial disc */
        out += '<path d="M' + (hx - headRx * 0.78) + ' ' + (hy - 4) + ' C' + (hx - headRx * 0.52) + ' ' + (hy - headRy * 0.74) + ', ' + (hx - 2) + ' ' + (hy - headRy * 0.48) + ', ' + (hx + 6) + ' ' + (hy - headRy * 0.16) + ' C' + (hx + 14) + ' ' + (hy - headRy * 0.48) + ', ' + (hx + headRx * 0.62) + ' ' + (hy - headRy * 0.74) + ', ' + (hx + headRx * 0.86) + ' ' + (hy - 4) + ' C' + (hx + headRx * 0.76) + ' ' + (hy + headRy * 0.76) + ', ' + (hx + 14) + ' ' + (hy + headRy * 0.86) + ', ' + (hx + 6) + ' ' + (hy + headRy * 0.88) + ' C' + (hx - 14) + ' ' + (hy + headRy * 0.86) + ', ' + (hx - headRx * 0.76) + ' ' + (hy + headRy * 0.76) + ', ' + (hx - headRx * 0.78) + ' ' + (hy - 4) + ' Z" fill="' + creamFill + '" opacity="0.92"/>';
      }
      /* Hooked Golden Raptor Beak (projects outward slightly so silhouette reads instantly as an owl/griffin!) */
      out += '<path d="M' + (hx + 4) + ' ' + (hy + 10) + ' C' + (hx + 18) + ' ' + (hy + 4) + ', ' + (hx + 28) + ' ' + (hy + 14) + ', ' + (hx + 20) + ' ' + (hy + 28) + ' C' + (hx + 12) + ' ' + (hy + 26) + ', ' + (hx + 6) + ' ' + (hy + 20) + ', ' + (hx + 4) + ' ' + (hy + 10) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="2.6" stroke-linejoin="round"/>';
      return out;
    }

    /* ======================================================================
       3. WORLD_EARLY LINEAGE — FENNEC / 9-TAIL KITSUNE & STEPPE THUNDER-KIRIN
       ====================================================================== */
    if (lineageId === "world_early") {
      var wTop = stage === 1 ? 232 : stage === 2 ? 204 : stage === 3 ? 178 : stage === 4 ? 162 : 146;
      var wBot = 320;
      /* Expanding Multi-Tail Celestial Fan (1 -> 2 -> 3 -> 5/7) */
      out += '<g class="vcs-tail-sway">';
      var tCount = stage === 1 ? 1 : stage === 2 ? 2 : stage === 3 ? 3 : stage === 4 ? (isB ? 2 : 5) : (isB ? 3 : 7);
      for (var ti = 0; ti < tCount; ti++) {
        var ang = tCount === 1 ? -14 : (-48 + (ti * (96 / (tCount - 1))));
        out += '<path d="M162 270 C82 268, 42 186, 84 126 C110 168, 128 212, 168 244 Z" fill="' + (ti % 2 === 0 ? accentFill : wingFill) + '" stroke="' + ink + '" stroke-width="' + (sw * 0.85).toFixed(1) + '" transform="rotate(' + ang.toFixed(0) + ' 166 262)"/>';
      }
      out += '</g>';

      /* Kirin Lightning-Antlers / Astrolabe Halo for S3+ */
      if (stage >= 3 && isB) {
        out += '<path d="M' + (hx - 20) + ' ' + (hy - headRy) + ' L' + (hx - 48) + ' ' + (hy - headRy - 38) + ' L' + (hx - 26) + ' ' + (hy - headRy - 48) + ' L' + (hx - 44) + ' ' + (hy - headRy - 74) + '" fill="none" stroke="#2DD4BF" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>';
        out += '<path d="M' + (hx + 16) + ' ' + (hy - headRy) + ' L' + (hx + 46) + ' ' + (hy - headRy - 34) + ' L' + (hx + 28) + ' ' + (hy - headRy - 46) + ' L' + (hx + 48) + ' ' + (hy - headRy - 70) + '" fill="none" stroke="#2DD4BF" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>';
      }

      /* Lithe Vulpine Torso & Fluffy Chest Ruff */
      out += '<path d="M158 ' + (wTop + 26) + ' C146 ' + (wTop + 72) + ', 160 ' + wBot + ', 204 ' + wBot + ' C252 ' + wBot + ', 266 ' + (wTop + 66) + ', 250 ' + (wTop + 20) + ' C236 ' + (wTop - 2) + ', 176 ' + (wTop - 2) + ', 158 ' + (wTop + 26) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '<path d="M174 ' + (wTop + 18) + ' L192 ' + (wTop + 56) + ' L210 ' + (wTop + 44) + ' L226 ' + (wTop + 62) + ' L246 ' + (wTop + 20) + ' Z" fill="' + creamFill + '" stroke="' + ink + '" stroke-width="' + (sw * 0.7).toFixed(1) + '" stroke-linejoin="round"/>';
      /* Slender Fox Paws */
      out += '<path d="M178 ' + (wBot - 10) + ' L170 ' + (wBot + 16) + ' L194 ' + (wBot + 16) + ' L196 ' + (wBot - 6) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '<path d="M222 ' + (wBot - 10) + ' L218 ' + (wBot + 16) + ' L244 ' + (wBot + 16) + ' L244 ' + (wBot - 6) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';

      /* Signature Tall Triangular Fennec / Kitsune Ears */
      var fEar = stage === 1 ? 74 : stage === 2 ? 68 : 60;
      out += '<g class="vcs-ear-twitch">';
      out += '<path d="M' + (hx - 28) + ' ' + (hy - headRy + 18) + ' C' + (hx - 68) + ' ' + (hy - headRy - 26) + ', ' + (hx - 74) + ' ' + (hy - headRy - fEar) + ', ' + (hx - 40) + ' ' + (hy - headRy - fEar + 12) + ' C' + (hx - 18) + ' ' + (hy - headRy - 18) + ', ' + (hx - 8) + ' ' + (hy - headRy + 8) + ', ' + (hx - 6) + ' ' + (hy - headRy + 14) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '<path d="M' + (hx + 16) + ' ' + (hy - headRy + 16) + ' C' + (hx + 44) + ' ' + (hy - headRy - 22) + ', ' + (hx + 66) + ' ' + (hy - headRy - fEar + 12) + ', ' + (hx + 44) + ' ' + (hy - headRy - fEar + 22) + ' C' + (hx + 28) + ' ' + (hy - headRy - 10) + ', ' + (hx + 14) + ' ' + (hy - headRy + 8) + ', ' + (hx + 8) + ' ' + (hy - headRy + 12) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      if (!silhouette) {
        out += '<path d="M' + (hx - 30) + ' ' + (hy - headRy + 6) + ' L' + (hx - 48) + ' ' + (hy - headRy - fEar + 28) + ' L' + (hx - 16) + ' ' + (hy - headRy + 4) + ' Z" fill="' + accentFill + '" opacity="0.88"/>';
        out += '<path d="M' + (hx + 22) + ' ' + (hy - headRy + 6) + ' L' + (hx + 44) + ' ' + (hy - headRy - fEar + 34) + ' L' + (hx + 14) + ' ' + (hy - headRy + 4) + ' Z" fill="' + accentFill + '" opacity="0.88"/>';
      }
      out += '</g>';

      /* Pointed Fox Head with Cheek Fur Tufts & Tapered Snout */
      out += '<path d="M' + (hx - headRx) + ' ' + (hy + 2) + ' C' + (hx - headRx * 0.9) + ' ' + (hy - headRy * 1.1) + ', ' + (hx + headRx * 0.85) + ' ' + (hy - headRy * 1.05) + ', ' + (hx + headRx * 0.95) + ' ' + (hy - 2) + ' L' + (hx + headRx * 1.24) + ' ' + (hy + 14) + ' C' + (hx + headRx * 0.92) + ' ' + (hy + headRy * 0.88) + ', ' + (hx + 8) + ' ' + (hy + headRy * 0.95) + ', ' + (hx - headRx * 0.65) + ' ' + (hy + headRy * 0.82) + ' L' + (hx - headRx * 1.08) + ' ' + (hy + 22) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      if (!silhouette) {
        out += '<path d="M' + (hx - headRx * 0.42) + ' ' + (hy + headRy * 0.34) + ' Q' + (hx + headRx * 0.45) + ' ' + (hy + headRy * 0.24) + ' ' + (hx + headRx * 1.12) + ' ' + (hy + 14) + ' C' + (hx + headRx * 0.72) + ' ' + (hy + headRy * 0.86) + ', ' + (hx - headRx * 0.25) + ' ' + (hy + headRy * 0.86) + ', ' + (hx - headRx * 0.42) + ' ' + (hy + headRy * 0.34) + ' Z" fill="' + creamFill + '" opacity="0.9"/>';
        out += '<polygon points="' + (hx + headRx * 1.08) + ',' + (hy + 10) + ' ' + (hx + headRx * 1.22) + ',' + (hy + 14) + ' ' + (hx + headRx * 1.04) + ',' + (hy + 19) + '" fill="' + ink + '"/>';
        out += '<path d="M' + (hx + 8) + ' ' + (hy + 22) + ' Q' + (hx + 18) + ' ' + (hy + 28) + ' ' + (hx + 28) + ' ' + (hy + 21) + '" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>';
      }
      return out;
    }

    /* ======================================================================
       4. WORLD_MODERN LINEAGE — INK-WINGED WYVERN & PRISMATIC AETHER-DRAGON
       ====================================================================== */
    if (lineageId === "world_modern") {
      /* Dramatic Ribbed Galleon-Sail / Bat-Dragon Wyvern Wings */
      out += '<g class="vcs-wing-flap">';
      if (stage === 1) {
        out += '<path d="M168 236 C116 176, 80 184, 96 226 C114 218, 128 228, 122 246 C142 240, 156 242, 170 244 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M234 226 C272 178, 302 192, 286 226 C270 220, 256 228, 240 234 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
      } else if (stage === 2) {
        out += '<path d="M172 212 C96 122, 42 140, 58 206 C86 190, 108 204, 94 236 C126 220, 148 224, 176 228 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M238 204 C304 128, 354 150, 330 206 C302 194, 282 204, 250 216 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
      } else {
        var wyFill = isB && stage >= 4 ? accentFill : wingFill;
        var wyTop = stage === 3 ? 92 : stage === 4 ? 58 : 30;
        out += '<path d="M172 188 C86 ' + wyTop + ', 10 ' + (wyTop + 26) + ', 22 174 C58 148, 88 164, 68 214 C104 192, 134 202, 178 214 Z" fill="' + wyFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M242 180 C324 ' + (wyTop + 14) + ', 392 ' + (wyTop + 44) + ', 366 184 C330 162, 300 176, 254 198 Z" fill="' + wyFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.9"/>';
        if (!silhouette) {
          out += '<path d="M168 188 L48 ' + (wyTop + 56) + ' M168 192 L74 194 M244 182 L352 ' + (wyTop + 64) + '" stroke="' + pal.accent + '" stroke-width="2.6" stroke-linecap="round" opacity="0.78"/>';
        }
      }
      out += '</g>';

      /* Sinuous Serpentine Dragon Body + Quill-Nibbed Tail */
      out += '<g class="vcs-tail-sway">';
      out += '<path d="M160 278 C86 294, 42 246, 62 186 C76 146, 114 148, 108 182 C98 220, 122 252, 174 260 Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      /* Quill-nib tail spear */
      out += '<polygon points="62,186 42,148 78,166 72,192" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="2.4"/>';
      out += '</g>';

      var mTop = stage === 1 ? 230 : stage === 2 ? 202 : stage === 3 ? 174 : stage === 4 ? 156 : 138;
      /* Slender S-curved wyvern neck & scaled chest */
      out += '<path d="M160 ' + (mTop + 34) + ' C144 ' + (mTop + 82) + ', 166 322, 210 322 C258 322, 270 ' + (mTop + 72) + ', 246 ' + (mTop + 26) + ' C236 ' + (mTop + 4) + ', 232 ' + (hy + 18) + ', 220 ' + (hy + 12) + ' L192 ' + (hy + 14) + ' C192 ' + (mTop + 8) + ', 172 ' + (mTop + 14) + ', 160 ' + (mTop + 34) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      if (!silhouette) {
        out += '<path d="M190 ' + (mTop + 34) + ' C186 298, 228 308, 238 286 C244 262, 234 ' + (mTop + 32) + ', 218 ' + (mTop + 24) + ' Z" fill="' + creamFill + '" opacity="0.88"/>';
      }
      /* Wyvern clawed feet */
      out += '<path d="M178 312 L166 332 L196 332 L200 314 Z M224 312 L218 332 L248 332 L246 314 Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + (sw * 0.85).toFixed(1) + '"/>';

      /* Sweptback Dragon Horns */
      var dHorn = stage === 1 ? 26 : stage === 2 ? 42 : stage === 3 ? 56 : 72;
      out += '<g class="vcs-ear-twitch">';
      out += '<path d="M' + (hx - 20) + ' ' + (hy - headRy + 10) + ' C' + (hx - 48) + ' ' + (hy - headRy - 22) + ', ' + (hx - 62 - dHorn * 0.3) + ' ' + (hy - headRy - dHorn * 0.7) + ', ' + (hx - 36 - dHorn * 0.4) + ' ' + (hy - headRy - dHorn * 0.5) + ' C' + (hx - 22) + ' ' + (hy - headRy - 12) + ', ' + (hx - 8) + ' ' + (hy - headRy + 8) + ', ' + (hx - 6) + ' ' + (hy - headRy + 12) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '<path d="M' + (hx + 10) + ' ' + (hy - headRy + 8) + ' C' + (hx + 24) + ' ' + (hy - headRy - 18) + ', ' + (hx + 16 - dHorn * 0.2) + ' ' + (hy - headRy - dHorn * 0.65) + ', ' + (hx - 6) + ' ' + (hy - headRy - dHorn * 0.45) + ' C' + (hx + 4) + ' ' + (hy - headRy - 10) + ', ' + (hx + 4) + ' ' + (hy - headRy + 6) + ', ' + (hx + 4) + ' ' + (hy - headRy + 10) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '</g>';

      /* Angular Wyvern-Dragon Head with Swept Cheek Spines */
      out += '<path d="M' + (hx - headRx * 0.95) + ' ' + (hy + 2) + ' C' + (hx - headRx * 0.85) + ' ' + (hy - headRy * 1.1) + ', ' + (hx + headRx * 0.85) + ' ' + (hy - headRy) + ', ' + (hx + headRx * 1.24) + ' ' + (hy + 4) + ' L' + (hx + headRx * 1.1) + ' ' + (hy + headRy * 0.72) + ' L' + (hx + 14) + ' ' + (hy + headRy * 0.92) + ' L' + (hx - headRx * 0.72) + ' ' + (hy + headRy * 0.78) + ' L' + (hx - headRx * 1.12) + ' ' + (hy + 24) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      if (!silhouette) {
        out += '<path d="M' + (hx + 4) + ' ' + (hy + 20) + ' L' + (hx + headRx * 1.05) + ' ' + (hy + 18) + '" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>';
        out += '<polygon points="' + (hx + 6) + ',' + (hy - headRy * 0.62) + ' ' + (hx + 14) + ',' + (hy - headRy * 0.4) + ' ' + (hx + 6) + ',' + (hy - headRy * 0.2) + ' ' + (hx - 2) + ',' + (hy - headRy * 0.4) + '" fill="' + pal.accent + '" stroke="#FFFFFF" stroke-width="1.5"/>';
      }
      return out;
    }

    /* ======================================================================
       5. US_CONFLICT LINEAGE — FOREST-SPIRIT FAWN & ANTLERED LANTERN-STAG
       Slender deer legs + hooves + branching golden antlers + hanging lantern
       ====================================================================== */
    if (lineageId === "us_conflict") {
      var uTop = stage === 1 ? 236 : stage === 2 ? 206 : stage === 3 ? 182 : stage === 4 ? 166 : 150;
      /* Ethereal Spirit Cape / Dove-Feather Wings ONLY on Stage 4B/5B or S5 */
      if (stage >= 4 && (isB || stage === 5)) {
        out += '<g class="vcs-wing-flap">';
        out += '<path d="M168 186 C86 106, 26 138, 44 202 C76 184, 102 198, 92 228 C126 214, 148 214, 174 214 Z" fill="' + (isB ? "#4ADE80" : wingFill) + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
        out += '<path d="M236 182 C314 114, 370 148, 348 206 C318 190, 294 200, 250 206 Z" fill="' + (isB ? "#4ADE80" : wingFill) + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.86"/>';
        out += '</g>';
      }

      /* Short Tufted Fawn/Stag Tail */
      out += '<path class="vcs-tail-sway" d="M150 ' + (uTop + 56) + ' C118 ' + (uTop + 44) + ', 108 ' + (uTop + 18) + ', 128 ' + (uTop + 14) + ' C142 ' + (uTop + 20) + ', 148 ' + (uTop + 34) + ', 156 ' + (uTop + 46) + ' Z" fill="' + creamFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';

      /* Graceful Deer Body & Slender Hooved Legs */
      out += '<path d="M150 ' + (uTop + 36) + ' C142 ' + (uTop + 74) + ', 162 ' + (uTop + 98) + ', 204 ' + (uTop + 96) + ' C248 ' + (uTop + 94) + ', 264 ' + (uTop + 68) + ', 250 ' + (uTop + 28) + ' C238 ' + (uTop + 4) + ', 232 ' + (hy + 22) + ', 218 ' + (hy + 16) + ' L192 ' + (hy + 18) + ' C190 ' + (uTop + 12) + ', 162 ' + (uTop + 14) + ', 150 ' + (uTop + 36) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      /* Four slender legs with crisp cloven hooves */
      var legBot = 336;
      out += '<path d="M168 ' + (uTop + 82) + ' L162 ' + legBot + ' L178 ' + legBot + ' L184 ' + (uTop + 86) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '<path d="M226 ' + (uTop + 82) + ' L232 ' + legBot + ' L248 ' + legBot + ' L242 ' + (uTop + 84) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '<rect x="160" y="' + (legBot - 10) + '" width="19" height="11" rx="3" fill="' + ink + '"/>';
      out += '<rect x="231" y="' + (legBot - 10) + '" width="19" height="11" rx="3" fill="' + ink + '"/>';
      if (!silhouette && stage <= 2) {
        /* Fawn dappled white spots */
        out += '<circle cx="174" cy="' + (uTop + 48) + '" r="5" fill="' + creamFill + '" opacity="0.85"/><circle cx="192" cy="' + (uTop + 56) + '" r="4.5" fill="' + creamFill + '" opacity="0.85"/><circle cx="164" cy="' + (uTop + 62) + '" r="3.8" fill="' + creamFill + '" opacity="0.8"/>';
      }

      /* Branching Golden Spirit Antlers (Dramatic S1 -> S5 Growth!) + Hanging Watch-Lantern */
      var antColor = isB && stage >= 4 ? "#4ADE80" : pal.accent;
      var aSpan = stage === 1 ? 20 : stage === 2 ? 40 : stage === 3 ? 62 : stage === 4 ? 78 : 92;
      out += '<g class="vcs-ear-twitch">';
      /* Horizontal Leaf-Shaped Deer Ears */
      out += '<path d="M' + (hx - headRx * 0.65) + ' ' + (hy - headRy * 0.35) + ' C' + (hx - headRx - 36) + ' ' + (hy - headRy * 0.55) + ', ' + (hx - headRx - 40) + ' ' + (hy - headRy * 0.05) + ', ' + (hx - headRx * 0.78) + ' ' + (hy + 4) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      out += '<path d="M' + (hx + headRx * 0.58) + ' ' + (hy - headRy * 0.35) + ' C' + (hx + headRx + 32) + ' ' + (hy - headRy * 0.55) + ', ' + (hx + headRx + 36) + ' ' + (hy - headRy * 0.05) + ', ' + (hx + headRx * 0.74) + ' ' + (hy + 4) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      /* Left & Right Multi-Tine Branching Antlers */
      out += '<path d="M' + (hx - 16) + ' ' + (hy - headRy + 8) + ' C' + (hx - 24 - aSpan * 0.55) + ' ' + (hy - headRy - 18) + ', ' + (hx - 28 - aSpan * 0.7) + ' ' + (hy - headRy - aSpan * 0.65) + ', ' + (hx - 14 - aSpan * 0.4) + ' ' + (hy - headRy - aSpan) + '" fill="none" stroke="' + antColor + '" stroke-width="' + (sw + 2).toFixed(1) + '" stroke-linecap="round"/>';
      out += '<path d="M' + (hx + 14) + ' ' + (hy - headRy + 6) + ' C' + (hx + 24 + aSpan * 0.55) + ' ' + (hy - headRy - 18) + ', ' + (hx + 28 + aSpan * 0.7) + ' ' + (hy - headRy - aSpan * 0.65) + ', ' + (hx + 14 + aSpan * 0.4) + ' ' + (hy - headRy - aSpan) + '" fill="none" stroke="' + antColor + '" stroke-width="' + (sw + 2).toFixed(1) + '" stroke-linecap="round"/>';
      if (stage >= 2) {
        out += '<path d="M' + (hx - 26 - aSpan * 0.35) + ' ' + (hy - headRy - aSpan * 0.35) + ' L' + (hx - 12 - aSpan * 0.25) + ' ' + (hy - headRy - aSpan * 0.75) + ' M' + (hx + 26 + aSpan * 0.35) + ' ' + (hy - headRy - aSpan * 0.35) + ' L' + (hx + 12 + aSpan * 0.25) + ' ' + (hy - headRy - aSpan * 0.75) + '" stroke="' + antColor + '" stroke-width="' + (sw + 1).toFixed(1) + '" stroke-linecap="round"/>';
      }
      if (stage >= 3) {
        out += '<path d="M' + (hx - 24 - aSpan * 0.55) + ' ' + (hy - headRy - aSpan * 0.55) + ' L' + (hx - 40 - aSpan * 0.65) + ' ' + (hy - headRy - aSpan * 0.85) + ' M' + (hx + 24 + aSpan * 0.55) + ' ' + (hy - headRy - aSpan * 0.55) + ' L' + (hx + 40 + aSpan * 0.65) + ' ' + (hy - headRy - aSpan * 0.85) + '" stroke="' + antColor + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
      }
      /* Hanging Golden Watch-Lantern cradled between antlers */
      var lx = hx + 2, ly = hy - headRy - (stage >= 3 ? 34 : 18);
      out += '<path d="M' + (lx - 11) + ' ' + ly + ' Q' + lx + ' ' + (ly - 10) + ' ' + (lx + 11) + ' ' + ly + ' L' + (lx + 9) + ' ' + (ly + 18) + ' Q' + lx + ' ' + (ly + 25) + ' ' + (lx - 9) + ' ' + (ly + 18) + ' Z" fill="' + pal.accent + '" stroke="' + ink + '" stroke-width="2.4"/>';
      out += '</g>';

      /* Gentle Tapered Deer Head */
      out += '<path d="M' + (hx - headRx * 0.88) + ' ' + (hy + 2) + ' C' + (hx - headRx * 0.86) + ' ' + (hy - headRy * 1.05) + ', ' + (hx + headRx * 0.78) + ' ' + (hy - headRy * 1.02) + ', ' + (hx + headRx * 0.96) + ' ' + (hy - 4) + ' C' + (hx + headRx * 1.18) + ' ' + (hy + 12) + ', ' + (hx + headRx * 1.06) + ' ' + (hy + headRy * 0.86) + ', ' + (hx + 16) + ' ' + (hy + headRy * 0.94) + ' C' + (hx - headRx * 0.52) + ' ' + (hy + headRy * 0.94) + ', ' + (hx - headRx * 0.88) + ' ' + (hy + headRy * 0.45) + ', ' + (hx - headRx * 0.88) + ' ' + (hy + 2) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
      if (!silhouette) {
        out += '<ellipse cx="' + (hx + headRx * 0.94) + '" cy="' + (hy + 14) + '" rx="7" ry="5" fill="' + ink + '"/>';
        out += '<path d="M' + (hx + 10) + ' ' + (hy + 24) + ' Q' + (hx + 20) + ' ' + (hy + 30) + ' ' + (hx + 30) + ' ' + (hy + 22) + '" fill="none" stroke="' + ink + '" stroke-width="2.5" stroke-linecap="round"/>';
      }
      return out;
    }

    /* ======================================================================
       6. ECON_INQUIRY LINEAGE — CRYSTAL-LYNX, GILDED LION & ARCHIVIST SPHINX
       ====================================================================== */
    var eTop = stage === 1 ? 230 : stage === 2 ? 202 : stage === 3 ? 176 : stage === 4 ? 160 : 144;
    var eBot = 320;
    /* Sphinx Feathered Wings (Stage 3+ or Stage 4B/5B) / Alchemical Solar Halo (Stage 4A/5A) */
    if (stage >= 3) {
      out += '<g class="vcs-wing-flap">';
      if (!isB && stage >= 4) {
        /* Branch A Gilded Chimera-Lion / Market Alchemist: rotating golden alchemical rings + radiant mane spikes */
        out += '<circle cx="204" cy="182" r="' + (stage === 5 ? 118 : 98) + '" fill="none" stroke="' + pal.accent + '" stroke-width="4" stroke-dasharray="16 8" opacity="0.86"/>';
        out += '<polygon points="204,68 228,128 292,120 250,174 294,228 228,218 204,274 180,218 114,228 158,174 116,120 180,128" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + (sw * 0.8).toFixed(1) + '" opacity="0.9"/>';
      } else {
        /* Stage 3 / Branch B Scroll-Sphinx / Archivist Sphinx: grand feathered sphinx wings */
        var swSpan = stage === 5 ? 34 : stage === 4 ? 68 : 104;
        out += '<path d="M172 186 C86 ' + swSpan + ', 16 ' + (swSpan + 36) + ', 30 180 C66 164, 92 178, 76 218 C114 202, 144 208, 178 214 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
        out += '<path d="M240 180 C324 ' + (swSpan + 10) + ', 386 ' + (swSpan + 48) + ', 360 186 C326 170, 298 184, 254 200 Z" fill="' + wingFill + '" stroke="' + ink + '" stroke-width="' + sw + '" opacity="0.88"/>';
      }
      out += '</g>';
    }

    /* Curled Crystal-Tipped Feline Tail */
    out += '<g class="vcs-tail-sway">';
    out += '<path d="M156 274 C92 282, 58 238, 78 190 C92 160, 120 166, 112 192 C102 220, 124 246, 168 252 Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
    out += '<polygon points="78,190 66,162 94,166 96,192" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="2.4"/>';
    out += '</g>';

    /* Sleek Feline/Sphinx Torso & Crystal Chest Prism */
    out += '<path d="M156 ' + (eTop + 26) + ' C144 ' + (eTop + 72) + ', 160 ' + eBot + ', 206 ' + eBot + ' C254 ' + eBot + ', 270 ' + (eTop + 68) + ', 252 ' + (eTop + 20) + ' C240 ' + (eTop - 4) + ', 176 ' + (eTop - 4) + ', 156 ' + (eTop + 26) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
    out += '<polygon points="214,' + (eTop + 16) + ' 230,' + (eTop + 40) + ' 214,' + (eTop + 64) + ' 198,' + (eTop + 40) + '" fill="' + accentFill + '" stroke="' + pal.rim + '" stroke-width="2.4"/>';
    /* Feline Paws */
    out += '<path d="M174 ' + (eBot - 10) + ' C164 ' + (eBot + 14) + ', 194 ' + (eBot + 16) + ', 200 ' + (eBot - 4) + ' Z M224 ' + (eBot - 10) + ' C218 ' + (eBot + 14) + ', 248 ' + (eBot + 16) + ', 254 ' + (eBot - 4) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';

    /* Sphinx Nemes Headdress (S4B/S5B) OR Pointed Crystal-Tufted Lynx Ears */
    if (stage >= 4 && isB) {
      out += '<path d="M' + (hx - headRx - 22) + ' ' + (hy + 26) + ' L' + (hx - headRx + 4) + ' ' + (hy - headRy - 10) + ' L' + (hx + headRx - 4) + ' ' + (hy - headRy - 10) + ' L' + (hx + headRx + 24) + ' ' + (hy + 26) + ' L' + (hx + headRx * 0.72) + ' ' + (hy + headRy + 16) + ' L' + (hx - headRx * 0.72) + ' ' + (hy + headRy + 16) + ' Z" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
    } else {
      var lEar = stage === 1 ? 52 : 46;
      out += '<g class="vcs-ear-twitch">';
      out += '<polygon points="' + (hx - 34) + ',' + (hy - headRy + 14) + ' ' + (hx - 54) + ',' + (hy - headRy - lEar) + ' ' + (hx - 8) + ',' + (hy - headRy + 8) + '" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      out += '<polygon points="' + (hx + 22) + ',' + (hy - headRy + 12) + ' ' + (hx + 46) + ',' + (hy - headRy - lEar + 6) + ' ' + (hx + 4) + ',' + (hy - headRy + 8) + '" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';
      /* Floating crystal ear-tip diamonds */
      out += '<polygon points="' + (hx - 54) + ',' + (hy - headRy - lEar - 16) + ' ' + (hx - 47) + ',' + (hy - headRy - lEar - 4) + ' ' + (hx - 54) + ',' + (hy - headRy - lEar + 6) + ' ' + (hx - 61) + ',' + (hy - headRy - lEar - 4) + '" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="2"/>';
      out += '<polygon points="' + (hx + 46) + ',' + (hy - headRy - lEar - 10) + ' ' + (hx + 53) + ',' + (hy - headRy - lEar + 2) + ' ' + (hx + 46) + ',' + (hy - headRy - lEar + 12) + ' ' + (hx + 39) + ',' + (hy - headRy - lEar + 2) + '" fill="' + accentFill + '" stroke="' + ink + '" stroke-width="2"/>';
      out += '</g>';
    }

    /* Sculpted Feline/Lynx Head */
    out += '<path d="M' + (hx - headRx * 0.96) + ' ' + (hy + 2) + ' C' + (hx - headRx * 0.94) + ' ' + (hy - headRy * 1.1) + ', ' + (hx + headRx * 0.92) + ' ' + (hy - headRy * 1.08) + ', ' + (hx + headRx * 1.02) + ' ' + (hy - 2) + ' C' + (hx + headRx * 1.06) + ' ' + (hy + headRy * 0.78) + ', ' + (hx + 14) + ' ' + (hy + headRy * 0.96) + ', ' + (hx - 4) + ' ' + (hy + headRy * 0.96) + ' C' + (hx - headRx * 0.76) + ' ' + (hy + headRy * 0.92) + ', ' + (hx - headRx * 0.96) + ' ' + (hy + headRy * 0.48) + ', ' + (hx - headRx * 0.96) + ' ' + (hy + 2) + ' Z" fill="' + bodyFill + '" stroke="' + ink + '" stroke-width="' + sw + '"/>';
    if (!silhouette) {
      out += '<path d="M' + (hx - headRx * 0.4) + ' ' + (hy + headRy * 0.3) + ' C' + (hx) + ' ' + (hy + headRy * 0.18) + ', ' + (hx + headRx * 0.72) + ' ' + (hy + headRy * 0.2) + ', ' + (hx + headRx * 0.82) + ' ' + (hy + headRy * 0.46) + ' C' + (hx + headRx * 0.56) + ' ' + (hy + headRy * 0.86) + ', ' + (hx - headRx * 0.25) + ' ' + (hy + headRy * 0.86) + ', ' + (hx - headRx * 0.4) + ' ' + (hy + headRy * 0.3) + ' Z" fill="' + creamFill + '" opacity="0.88"/>';
      out += '<polygon points="' + (hx + 6) + ',' + (hy + 14) + ' ' + (hx + 16) + ',' + (hy + 14) + ' ' + (hx + 11) + ',' + (hy + 20) + '" fill="' + pal.accent + '"/>';
      out += '<path d="M' + (hx + 2) + ' ' + (hy + 24) + ' Q' + (hx + 11) + ' ' + (hy + 29) + ' ' + (hx + 22) + ' ' + (hy + 23) + '" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linecap="round"/>';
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
  function escapeAttrJson(obj) {
    return JSON.stringify(obj)
      .replace(/&/g, "&amp;")
      .replace(/'/g, "&#39;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderCreatureSvg(creatureId, opts) {
    var o = opts || {};
    var lineageId = creatureId || "geo";
    var stage = Math.max(1, Math.min(5, Number(o.stage) || 1));
    var branchLetter = (o.branch && typeof o.branch === "object" ? o.branch.id : o.branch) || "A";
    var formId = o.formId || resolveFormId(lineageId, stage, branchLetter);
    var silhouette = Boolean(o.silhouette);
    var mini = Boolean(o.mini);
    var width = Number(o.width) || (mini ? 48 : 200);
    var height = Number(o.height) || (mini ? 48 : 200);
    var lod = o.lod || (mini || width <= 79 ? "badge" : width < 175 ? "card" : "hero");
    var halos = Array.isArray(o.halos) ? o.halos : [];
    var mirrored = Boolean(o.mirrored);
    var safeAriaName = String(o.displayName || "your companion").replace(/"/g, "");

    /* HiDPI Canvas2D VCSCreatureEngine primary renderer */
    if (global.VCSCreatureEngine) {
      var canvasCfg = {
        lineageId: lineageId,
        stage: stage,
        branch: o.branch && typeof o.branch === "object"
          ? { id: branchLetter, color: o.branch.color || null }
          : branchLetter,
        biomeSkin: o.biomeSkin || "default",
        eclipse: Boolean(o.eclipse),
        magicCircle: o.magicCircle || null,
        equipped: o.equipped || null,
        equippedRelic: o.equippedRelic
          ? (typeof o.equippedRelic === "object" ? { id: o.equippedRelic.id, color: o.equippedRelic.color } : o.equippedRelic)
          : null,
        halos: halos.slice(0, 6).map(function (h) {
          return {
            id: (h && h.id) || null,
            bossId: (h && h.bossId) || null,
            color: (h && h.color) || "#FDE047",
            accent: (h && h.accent) || "#FFFFFF"
          };
        }),
        edgeBorderTier: o.edgeBorderTier || "none",
        pedestalTier: o.pedestalTier || "slate",
        prestigeAura: o.prestigeAura || "auto",
        ascendedShiny: Boolean(o.ascendedShiny),
        asymMarkings: Boolean(o.asymMarkings),
        flamingEyes: Boolean(o.flamingEyes),
        mood: o.mood || "curious",
        silhouette: silhouette,
        mirrored: mirrored,
        interactive: !silhouette && lod !== "badge",
        width: width,
        height: height,
        lod: lod
      };
      var interactiveAttrCanvas = (!silhouette && lod !== "badge")
        ? ' data-vcs-creature-interactive="true" data-creature-id="' + lineageId + '" data-form-id="' + formId + '" data-lod="' + lod + '"' + (o.eclipse ? ' data-eclipse="true"' : '') + ' role="button" tabindex="0" aria-label="Tap ' + safeAriaName + ' to interact"'
        : ' data-creature-id="' + lineageId + '" data-form-id="' + formId + '" data-lod="' + lod + '"' + (o.eclipse ? ' data-eclipse="true"' : '') + ' aria-hidden="true"';

      return (
        '<div class="vcs-creature-svg vcs-creature-canvas-host ' + (silhouette ? "is-silhouette" : "vcs-creature-alive") + (o.eclipse ? " is-eclipse" : "") + (lod === "badge" ? " is-mini" : "") + '"' +
          interactiveAttrCanvas +
          ' data-vcs-creature-canvas=\'' + escapeAttrJson(canvasCfg) + '\'' +
          ' style="width:' + width + 'px;height:' + height + 'px;">' +
          '<canvas class="vcs-creature-canvas" width="' + width + '" height="' + height + '"></canvas>' +
        '</div>'
      );
    }

    var sock = CREATURE_SOCKETS[formId] || CREATURE_SOCKETS.geo_s1;
    var pal = getPalette(lineageId, o.biomeSkin || "default");
    var sw = lod === "badge" ? 9.5 : lod === "card" ? 6.5 : 5.2;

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
    if (global.VCS_CREATURE_CANVAS_REGISTRY && typeof global.VCS_CREATURE_CANVAS_REGISTRY.mountAll === "function") {
      global.VCS_CREATURE_CANVAS_REGISTRY.mountAll(rootEl);
    }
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
    mountCreatures: function (rootEl) { return global.VCS_CREATURE_CANVAS_REGISTRY ? global.VCS_CREATURE_CANVAS_REGISTRY.mountAll(rootEl) : 0; },
    destroyCreatures: function (rootEl) { if (global.VCS_CREATURE_CANVAS_REGISTRY) global.VCS_CREATURE_CANVAS_REGISTRY.destroyAllIn(rootEl); },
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
