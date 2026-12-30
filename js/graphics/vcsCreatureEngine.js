/* ==========================================================================
   VERMONT CREATURE SCHOOL — HiDPI CANVAS2D ANIME & MYTHIC CREATURE ENGINE
   (js/graphics/vcsCreatureEngine.js)
   - 6 Truly Distinct Species Silhouettes x 7 Forms = 42 Forms
     (Stage 1 Chibi -> Stage 2 -> Stage 3 -> Stage 4A/4B -> Stage 5A/5B)
   - Multi-Segment Flowing Hair Physics (12-14 segment S-curve ribbons,
     unified cohesive wind current, 3-stop root->mid->glowing tip gradient,
     soft edge contour fading before tip, white silk highlight, lighter bloom)
   - Expressive Jewel Anime Eyes (3-stop iris, upper shadow, lower gem glow,
     dual specular catchlights, Stage 3-5 4-point starlight glint, blinking,
     pointer-tracking pupils, happy ^ ^ squints on click/pet/evolve)
   - Volumetric god-rays, grounded contact shadow + glowing sanctuary ring,
     Hagoromo celestial scarves (Stages 3-5), pooled ambient & burst particles
   - Full Shop Accessory, Biome Skin, Subfield Relic, and Halo Gem layering
   - Calm Mode / Reduced Motion parity (0.45x smooth wave/bob speed, scaled
     ambient particles, glowing hair & interactive reward bursts preserved)
   - Shared master rAF ticker + IntersectionObserver pause + .destroy() cleanup
   ========================================================================== */
(function (global) {
  "use strict";

  var LOGICAL_SIZE = 400;
  var TWO_PI = Math.PI * 2;

  /* ========================================================================
     1. ANIME JEWEL-TONE PALETTES + GEO BIOME SKINS (ZERO PURE #000000 INK)
     ======================================================================== */
  var PALETTES = {
    geo: {
      ink: "#0E2D38",
      bodyTop: "#6CF0DF",
      bodyMid: "#1FA89A",
      bodyBot: "#0E6470",
      belly: "#EEFFF5",
      bellyShade: "#C6F3E0",
      shellTop: "#2FD0B2",
      shellMid: "#147A78",
      shellBot: "#0C4252",
      accent: "#FBD050",
      accentBright: "#FFF3B0",
      accentDeep: "#B86E14",
      rim: "#B8FFF4",
      glow: "#2DD4BF",
      hairRoot: "#0D7C7B",
      hairMid: "#3BE4CE",
      hairTip: "#E8FFF9",
      hairBloom: "#67F7E5",
      wingTop: "#F2FFFC",
      wingMid: "#99F6E4",
      wingBot: "#2DD4BF",
      irisTop: "#0B4657",
      irisMid: "#14B8A6",
      irisGlow: "#A7FFF0",
      blush: "rgba(255, 138, 165, 0.45)",
      ringColor: "#5EEAD4"
    },
    geo_alpine: {
      ink: "#112848",
      bodyTop: "#BAE6FD",
      bodyMid: "#38BDF8",
      bodyBot: "#0369A1",
      belly: "#F4FAFF",
      bellyShade: "#D6EEFF",
      shellTop: "#7DD3FC",
      shellMid: "#0284C7",
      shellBot: "#1E3A8A",
      accent: "#C4B5FD",
      accentBright: "#F5F3FF",
      accentDeep: "#6D28D9",
      rim: "#E0F2FE",
      glow: "#38BDF8",
      hairRoot: "#1D4ED8",
      hairMid: "#7DD3FC",
      hairTip: "#F5F3FF",
      hairBloom: "#BAE6FD",
      wingTop: "#FFFFFF",
      wingMid: "#BAE6FD",
      wingBot: "#818CF8",
      irisTop: "#1E3A8A",
      irisMid: "#38BDF8",
      irisGlow: "#E0F2FE",
      blush: "rgba(244, 154, 194, 0.42)",
      ringColor: "#7DD3FC"
    },
    geo_silk_road: {
      ink: "#361812",
      bodyTop: "#FDBA74",
      bodyMid: "#EA580C",
      bodyBot: "#9A3412",
      belly: "#FFFBEB",
      bellyShade: "#FDE68A",
      shellTop: "#FB923C",
      shellMid: "#C2410C",
      shellBot: "#1E3A8A",
      accent: "#FACC15",
      accentBright: "#FEF9C3",
      accentDeep: "#A16207",
      rim: "#FEF08A",
      glow: "#F59E0B",
      hairRoot: "#9A3412",
      hairMid: "#F59E0B",
      hairTip: "#FEF9C3",
      hairBloom: "#FDE047",
      wingTop: "#FFFBEB",
      wingMid: "#FDE047",
      wingBot: "#F97316",
      irisTop: "#1E3A8A",
      irisMid: "#F59E0B",
      irisGlow: "#FEF08A",
      blush: "rgba(251, 113, 133, 0.44)",
      ringColor: "#FACC15"
    },
    geo_maritime: {
      ink: "#101E44",
      bodyTop: "#7DD3FC",
      bodyMid: "#2563EB",
      bodyBot: "#1E1B4B",
      belly: "#ECFEFF",
      bellyShade: "#CFFAFE",
      shellTop: "#38BDF8",
      shellMid: "#1D4ED8",
      shellBot: "#312E81",
      accent: "#F472B6",
      accentBright: "#FCE7F3",
      accentDeep: "#9D174D",
      rim: "#99F6E4",
      glow: "#38BDF8",
      hairRoot: "#1D4ED8",
      hairMid: "#F472B6",
      hairTip: "#CFFAFE",
      hairBloom: "#F9A8D4",
      wingTop: "#ECFEFF",
      wingMid: "#67E8F9",
      wingBot: "#F472B6",
      irisTop: "#312E81",
      irisMid: "#06B6D4",
      irisGlow: "#FBCFE8",
      blush: "rgba(244, 114, 182, 0.46)",
      ringColor: "#67E8F9"
    },
    civics: {
      ink: "#0F1C40",
      bodyTop: "#60A5FA",
      bodyMid: "#2563EB",
      bodyBot: "#1E3A8A",
      belly: "#FFFDF2",
      bellyShade: "#FEF3C7",
      shellTop: "#3B82F6",
      shellMid: "#1D4ED8",
      shellBot: "#172554",
      accent: "#FACC15",
      accentBright: "#FEF9C3",
      accentDeep: "#B45309",
      rim: "#DBEAFE",
      glow: "#60A5FA",
      hairRoot: "#1D4ED8",
      hairMid: "#FACC15",
      hairTip: "#FEF9C3",
      hairBloom: "#FDE047",
      wingTop: "#93C5FD",
      wingMid: "#2563EB",
      wingBot: "#FACC15",
      irisTop: "#78350F",
      irisMid: "#F59E0B",
      irisGlow: "#FEF3C7",
      blush: "rgba(255, 130, 160, 0.46)",
      ringColor: "#FACC15"
    },
    world_early: {
      ink: "#380E18",
      bodyTop: "#F87171",
      bodyMid: "#DC2626",
      bodyBot: "#7F1D1D",
      belly: "#FEF9E7",
      bellyShade: "#FDE68A",
      shellTop: "#EF4444",
      shellMid: "#B91C1C",
      shellBot: "#641220",
      accent: "#F5B700",
      accentBright: "#FEF9C3",
      accentDeep: "#92400E",
      rim: "#FDE68A",
      glow: "#F87171",
      hairRoot: "#B91C1C",
      hairMid: "#F59E0B",
      hairTip: "#FEF9E7",
      hairBloom: "#FDE68A",
      wingTop: "#FEF3C7",
      wingMid: "#EF4444",
      wingBot: "#F59E0B",
      irisTop: "#4C1D95",
      irisMid: "#F59E0B",
      irisGlow: "#FEF08A",
      blush: "rgba(251, 113, 133, 0.48)",
      ringColor: "#F59E0B"
    },
    world_modern: {
      ink: "#320D18",
      bodyTop: "#FB7185",
      bodyMid: "#BE123C",
      bodyBot: "#701A31",
      belly: "#FEF9E7",
      bellyShade: "#FDE68A",
      shellTop: "#E11D48",
      shellMid: "#9F1239",
      shellBot: "#4C0519",
      accent: "#F59E0B",
      accentBright: "#FEF3C7",
      accentDeep: "#B45309",
      rim: "#FDE68A",
      glow: "#FB7185",
      hairRoot: "#9F1239",
      hairMid: "#FBBF24",
      hairTip: "#FEF9E7",
      hairBloom: "#FDE68A",
      wingTop: "#FEF9E7",
      wingMid: "#F43F5E",
      wingBot: "#F59E0B",
      irisTop: "#7C2D12",
      irisMid: "#F59E0B",
      irisGlow: "#FEF08A",
      blush: "rgba(244, 132, 180, 0.44)",
      ringColor: "#FBBF24"
    },
    us_conflict: {
      ink: "#301016",
      bodyTop: "#EF4444",
      bodyMid: "#B91C1C",
      bodyBot: "#6E141B",
      belly: "#FEF9E7",
      bellyShade: "#F3E5AB",
      shellTop: "#DC2626",
      shellMid: "#991B1B",
      shellBot: "#5C1119",
      accent: "#FBBF24",
      accentBright: "#FEF9C3",
      accentDeep: "#92400E",
      rim: "#FEF08A",
      glow: "#F87171",
      hairRoot: "#991B1B",
      hairMid: "#FBBF24",
      hairTip: "#FEF9E7",
      hairBloom: "#FDE68A",
      wingTop: "#FEF9E7",
      wingMid: "#FBBF24",
      wingBot: "#DC2626",
      irisTop: "#713F12",
      irisMid: "#F59E0B",
      irisGlow: "#FEF9C3",
      blush: "rgba(251, 146, 152, 0.46)",
      ringColor: "#FBBF24"
    },
    econ_inquiry: {
      ink: "#331908",
      bodyTop: "#FBBF24",
      bodyMid: "#D97706",
      bodyBot: "#9A3412",
      belly: "#FFFBEB",
      bellyShade: "#FDE68A",
      shellTop: "#EA580C",
      shellMid: "#B45309",
      shellBot: "#7C2D12",
      accent: "#A78BFA",
      accentBright: "#EDE9FE",
      accentDeep: "#6D28D9",
      rim: "#FEF08A",
      glow: "#F59E0B",
      hairRoot: "#B45309",
      hairMid: "#C084FC",
      hairTip: "#F1F5F9",
      hairBloom: "#DDD6FE",
      wingTop: "#FFFBEB",
      wingMid: "#F59E0B",
      wingBot: "#A78BFA",
      irisTop: "#4C1D95",
      irisMid: "#A78BFA",
      irisGlow: "#F8FAFC",
      blush: "rgba(251, 146, 100, 0.46)",
      ringColor: "#F59E0B"
    },
    /* --- 12 GATE-KEY MAGICAL SPIRIT PALETTES --- */
    sky_feline: {
      ink: "#15254A",
      bodyTop: "#7DD3FC",
      bodyMid: "#38BDF8",
      bodyBot: "#0284C7",
      belly: "#FFFFFF",
      bellyShade: "#E0F2FE",
      shellTop: "#60A5FA",
      shellMid: "#2563EB",
      shellBot: "#1E3A8A",
      accent: "#FDE047",
      accentBright: "#FEF9C3",
      accentDeep: "#CA8A04",
      rim: "#E0F2FE",
      glow: "#38BDF8",
      hairRoot: "#0284C7",
      hairMid: "#7DD3FC",
      hairTip: "#FFFFFF",
      hairBloom: "#BAE6FD",
      wingTop: "#FFFFFF",
      wingMid: "#E0F2FE",
      wingBot: "#93C5FD",
      irisTop: "#1E3A8A",
      irisMid: "#38BDF8",
      irisGlow: "#FEF08A",
      blush: "rgba(251, 113, 133, 0.50)",
      ringColor: "#7DD3FC"
    },
    compass_penguin: {
      ink: "#2E1226",
      bodyTop: "#FDA4AF",
      bodyMid: "#E11D48",
      bodyBot: "#881337",
      belly: "#FFFDF7",
      bellyShade: "#FFE4E6",
      shellTop: "#FACC15",
      shellMid: "#D97706",
      shellBot: "#78350F",
      accent: "#FACC15",
      accentBright: "#FEF9C3",
      accentDeep: "#B45309",
      rim: "#FFE4E6",
      glow: "#FB7185",
      hairRoot: "#BE123C",
      hairMid: "#FB7185",
      hairTip: "#FEF08A",
      hairBloom: "#FDA4AF",
      wingTop: "#FDA4AF",
      wingMid: "#E11D48",
      wingBot: "#9F1239",
      irisTop: "#1E3A8A",
      irisMid: "#38BDF8",
      irisGlow: "#FEF08A",
      blush: "rgba(253, 164, 175, 0.52)",
      ringColor: "#FACC15"
    },
    pendulum_owl: {
      ink: "#1E1938",
      bodyTop: "#FDE68A",
      bodyMid: "#B45309",
      bodyBot: "#451A03",
      belly: "#FFFBEB",
      bellyShade: "#FDE68A",
      shellTop: "#60A5FA",
      shellMid: "#1D4ED8",
      shellBot: "#172554",
      accent: "#FACC15",
      accentBright: "#FEF9C3",
      accentDeep: "#92400E",
      rim: "#FEF08A",
      glow: "#F59E0B",
      hairRoot: "#1D4ED8",
      hairMid: "#F59E0B",
      hairTip: "#FEF9C3",
      hairBloom: "#FDE047",
      wingTop: "#93C5FD",
      wingMid: "#2563EB",
      wingBot: "#1E3A8A",
      irisTop: "#78350F",
      irisMid: "#F59E0B",
      irisGlow: "#FEF9C3",
      blush: "rgba(251, 146, 60, 0.42)",
      ringColor: "#FBBF24"
    },
    winged_koi: {
      ink: "#112A3E",
      bodyTop: "#99F6E4",
      bodyMid: "#14B8A6",
      bodyBot: "#0F766E",
      belly: "#F0FDFA",
      bellyShade: "#CCFBF1",
      shellTop: "#FB7185",
      shellMid: "#EC4899",
      shellBot: "#9D174D",
      accent: "#FDE047",
      accentBright: "#FEF9C3",
      accentDeep: "#CA8A04",
      rim: "#CCFBF1",
      glow: "#2DD4BF",
      hairRoot: "#0D9488",
      hairMid: "#F472B6",
      hairTip: "#FEF08A",
      hairBloom: "#99F6E4",
      wingTop: "#FFF1F2",
      wingMid: "#F9A8D4",
      wingBot: "#2DD4BF",
      irisTop: "#134E4A",
      irisMid: "#2DD4BF",
      irisGlow: "#FEF08A",
      blush: "rgba(244, 114, 182, 0.46)",
      ringColor: "#5EEAD4"
    },
    machias_golem: {
      ink: "#101E38",
      bodyTop: "#E2E8F0",
      bodyMid: "#64748B",
      bodyBot: "#1E293B",
      belly: "#F8FAFC",
      bellyShade: "#CBD5E1",
      shellTop: "#38BDF8",
      shellMid: "#0284C7",
      shellBot: "#1E3A8A",
      accent: "#38BDF8",
      accentBright: "#E0F2FE",
      accentDeep: "#0369A1",
      rim: "#BAE6FD",
      glow: "#38BDF8",
      hairRoot: "#0284C7",
      hairMid: "#38BDF8",
      hairTip: "#E0F2FE",
      hairBloom: "#7DD3FC",
      wingTop: "#E0F2FE",
      wingMid: "#38BDF8",
      wingBot: "#1D4ED8",
      irisTop: "#0369A1",
      irisMid: "#22D3EE",
      irisGlow: "#ECFEFF",
      blush: "rgba(56, 189, 248, 0.36)",
      ringColor: "#38BDF8"
    },
    vulcan_titan: {
      ink: "#14223B",
      bodyTop: "#E0F2FE",
      bodyMid: "#7DD3FC",
      bodyBot: "#1E40AF",
      belly: "#F8FAFC",
      bellyShade: "#DBEAFE",
      shellTop: "#94A3B8",
      shellMid: "#475569",
      shellBot: "#1E293B",
      accent: "#38BDF8",
      accentBright: "#FEF08A",
      accentDeep: "#0369A1",
      rim: "#E0F2FE",
      glow: "#60A5FA",
      hairRoot: "#1D4ED8",
      hairMid: "#93C5FD",
      hairTip: "#FFFFFF",
      hairBloom: "#BAE6FD",
      wingTop: "#F0F9FF",
      wingMid: "#7DD3FC",
      wingBot: "#2563EB",
      irisTop: "#1E3A8A",
      irisMid: "#FACC15",
      irisGlow: "#FEF9C3",
      blush: "rgba(147, 197, 253, 0.42)",
      ringColor: "#7DD3FC"
    },
    sand_leviathan: {
      ink: "#2E190E",
      bodyTop: "#FDE68A",
      bodyMid: "#D97706",
      bodyBot: "#78350F",
      belly: "#FFFBEB",
      bellyShade: "#FDE68A",
      shellTop: "#38BDF8",
      shellMid: "#1D4ED8",
      shellBot: "#172554",
      accent: "#FACC15",
      accentBright: "#FEF9C3",
      accentDeep: "#92400E",
      rim: "#FEF08A",
      glow: "#F59E0B",
      hairRoot: "#B45309",
      hairMid: "#FACC15",
      hairTip: "#FEF9C3",
      hairBloom: "#FDE047",
      wingTop: "#FEF3C7",
      wingMid: "#F59E0B",
      wingBot: "#1D4ED8",
      irisTop: "#0F766E",
      irisMid: "#2DD4BF",
      irisGlow: "#CCFBF1",
      blush: "rgba(251, 146, 60, 0.42)",
      ringColor: "#FACC15"
    },
    world_seed: {
      ink: "#122B22",
      bodyTop: "#86EFAC",
      bodyMid: "#16A34A",
      bodyBot: "#14532D",
      belly: "#F0FDF4",
      bellyShade: "#DCFCE7",
      shellTop: "#A16207",
      shellMid: "#713F12",
      shellBot: "#422006",
      accent: "#4ADE80",
      accentBright: "#FEF08A",
      accentDeep: "#15803D",
      rim: "#BBF7D0",
      glow: "#4ADE80",
      hairRoot: "#15803D",
      hairMid: "#4ADE80",
      hairTip: "#FEF08A",
      hairBloom: "#86EFAC",
      wingTop: "#DCFCE7",
      wingMid: "#4ADE80",
      wingBot: "#15803D",
      irisTop: "#14532D",
      irisMid: "#22C55E",
      irisGlow: "#FEF08A",
      blush: "rgba(244, 114, 182, 0.42)",
      ringColor: "#4ADE80"
    },
    solar_phoenix: {
      ink: "#301014",
      bodyTop: "#FDE047",
      bodyMid: "#EA580C",
      bodyBot: "#991B1B",
      belly: "#FFFBEB",
      bellyShade: "#FDE68A",
      shellTop: "#FACC15",
      shellMid: "#D97706",
      shellBot: "#7C2D12",
      accent: "#FDE047",
      accentBright: "#FFFFFF",
      accentDeep: "#B91C1C",
      rim: "#FEF08A",
      glow: "#F97316",
      hairRoot: "#DC2626",
      hairMid: "#F97316",
      hairTip: "#FEF08A",
      hairBloom: "#FDE047",
      wingTop: "#FEF08A",
      wingMid: "#F97316",
      wingBot: "#DC2626",
      irisTop: "#991B1B",
      irisMid: "#FACC15",
      irisGlow: "#FFFFFF",
      blush: "rgba(251, 146, 60, 0.45)",
      ringColor: "#FACC15"
    },
    nine_tail_yokai: {
      ink: "#23123A",
      bodyTop: "#FAF5FF",
      bodyMid: "#E9D5FF",
      bodyBot: "#9333EA",
      belly: "#FFFFFF",
      bellyShade: "#F3E8FF",
      shellTop: "#F472B6",
      shellMid: "#A855F7",
      shellBot: "#4C1D95",
      accent: "#F472B6",
      accentBright: "#FEF08A",
      accentDeep: "#7E22CE",
      rim: "#F5D0FE",
      glow: "#E879F9",
      hairRoot: "#9333EA",
      hairMid: "#E879F9",
      hairTip: "#FEF08A",
      hairBloom: "#F0ABFC",
      wingTop: "#FAF5FF",
      wingMid: "#E879F9",
      wingBot: "#7E22CE",
      irisTop: "#581C87",
      irisMid: "#FACC15",
      irisGlow: "#FEF9C3",
      blush: "rgba(244, 114, 182, 0.50)",
      ringColor: "#E879F9"
    },
    abyssal_kraken: {
      ink: "#0B1936",
      bodyTop: "#67E8F9",
      bodyMid: "#0284C7",
      bodyBot: "#1E1B4B",
      belly: "#ECFEFF",
      bellyShade: "#CFFAFE",
      shellTop: "#22D3EE",
      shellMid: "#1D4ED8",
      shellBot: "#0F172A",
      accent: "#22D3EE",
      accentBright: "#FEF08A",
      accentDeep: "#0E7490",
      rim: "#A5F3FC",
      glow: "#22D3EE",
      hairRoot: "#1D4ED8",
      hairMid: "#22D3EE",
      hairTip: "#CCFBF1",
      hairBloom: "#67E8F9",
      wingTop: "#A5F3FC",
      wingMid: "#06B6D4",
      wingBot: "#1E3A8A",
      irisTop: "#0F172A",
      irisMid: "#22D3EE",
      irisGlow: "#FEF08A",
      blush: "rgba(56, 189, 248, 0.42)",
      ringColor: "#22D3EE"
    },
    grimoire_seraph: {
      ink: "#181030",
      bodyTop: "#C084FC",
      bodyMid: "#5B21B6",
      bodyBot: "#1E1B4B",
      belly: "#FEF9C3",
      bellyShade: "#FDE68A",
      shellTop: "#FACC15",
      shellMid: "#A855F7",
      shellBot: "#312E81",
      accent: "#FACC15",
      accentBright: "#FEF9C3",
      accentDeep: "#7E22CE",
      rim: "#E9D5FF",
      glow: "#C084FC",
      hairRoot: "#4C1D95",
      hairMid: "#C084FC",
      hairTip: "#FEF08A",
      hairBloom: "#E879F9",
      wingTop: "#FEF9C3",
      wingMid: "#E9D5FF",
      wingBot: "#9333EA",
      irisTop: "#3B0764",
      irisMid: "#38BDF8",
      irisGlow: "#FEF08A",
      blush: "rgba(192, 132, 252, 0.46)",
      ringColor: "#C084FC"
    }
  };

  var DEFAULT_MAGIC_CIRCLES = {
    geo: "compass",
    civics: "zodiac",
    world_early: "kitsune",
    world_modern: "alchemy",
    us_conflict: "worldtree",
    econ_inquiry: "grimoire",
    sky_feline: "zodiac",
    compass_penguin: "compass",
    pendulum_owl: "alchemy",
    winged_koi: "compass",
    machias_golem: "alchemy",
    vulcan_titan: "worldtree",
    sand_leviathan: "kitsune",
    world_seed: "worldtree",
    solar_phoenix: "zodiac",
    nine_tail_yokai: "kitsune",
    abyssal_kraken: "compass",
    grimoire_seraph: "grimoire"
  };

  var ECLIPSE_PALETTE_CACHE = {};
  var SHINY_PALETTE_CACHE = {};

  function applyAscendedShinyPalette(basePal, cacheKey) {
    if (SHINY_PALETTE_CACHE[cacheKey]) return SHINY_PALETTE_CACHE[cacheKey];
    var sp = {
      ink: "#161233",
      bodyTop: "#FFF7ED",
      bodyMid: basePal.accent || "#FACC15",
      bodyBot: basePal.bodyMid || "#0D9488",
      belly: "#FFFFFF",
      bellyShade: "#FEF9C3",
      shellTop: "#A5F3FC",
      shellMid: basePal.glow || "#38BDF8",
      shellBot: basePal.bodyBot || "#1E3A8A",
      accent: "#FDE047",
      accentBright: "#FFFFFF",
      accentDeep: "#D97706",
      rim: "#FFFBEB",
      glow: "#FDE047",
      hairRoot: basePal.glow || "#38BDF8",
      hairMid: "#FDE047",
      hairTip: "#FFFFFF",
      hairBloom: "#A5F3FC",
      wingTop: "#FFFFFF",
      wingMid: "#FDE047",
      wingBot: "#67E8F9",
      irisTop: "#1E1B4B",
      irisMid: "#38BDF8",
      irisGlow: "#FEF9C3",
      blush: "rgba(251, 146, 180, 0.52)",
      ringColor: "#FDE047"
    };
    SHINY_PALETTE_CACHE[cacheKey] = sp;
    return sp;
  }

  function applyEclipsePalette(basePal, cacheKey) {
    if (ECLIPSE_PALETTE_CACHE[cacheKey]) return ECLIPSE_PALETTE_CACHE[cacheKey];
    var ep = {
      ink: "#09071A",
      bodyTop: "#818CF8",
      bodyMid: "#312E81",
      bodyBot: "#0F172A",
      belly: "#E0E7FF",
      bellyShade: "#A5B4FC",
      shellTop: "#C084FC",
      shellMid: "#4C1D95",
      shellBot: "#1E1B4B",
      accent: basePal.accent || "#FDE047",
      accentBright: "#FEF9C3",
      accentDeep: "#7E22CE",
      rim: "#A5F3FC",
      glow: "#C084FC",
      hairRoot: "#312E81",
      hairMid: "#E879F9",
      hairTip: "#A5F3FC",
      hairBloom: "#F0ABFC",
      wingTop: "#ECFEFF",
      wingMid: "#C084FC",
      wingBot: "#312E81",
      irisTop: "#1E1B4B",
      irisMid: "#FACC15",
      irisGlow: "#FEF9C3",
      blush: "rgba(232, 121, 249, 0.50)",
      ringColor: "#E879F9"
    };
    ECLIPSE_PALETTE_CACHE[cacheKey] = ep;
    return ep;
  }

  function resolvePalette(lineageId, biomeSkin, eclipse, ascendedShiny) {
    var base;
    if (lineageId === "geo") {
      if (biomeSkin === "alpine" || biomeSkin === "alpine_frost") base = PALETTES.geo_alpine;
      else if (biomeSkin === "silk_road" || biomeSkin === "silk_sandstone") base = PALETTES.geo_silk_road;
      else if (biomeSkin === "maritime" || biomeSkin === "maritime_coral") base = PALETTES.geo_maritime;
      else base = PALETTES.geo;
    } else {
      base = PALETTES[lineageId] || PALETTES.geo;
    }
    var key = (lineageId || "geo") + "_" + (biomeSkin || "default");
    if (eclipse) return applyEclipsePalette(base, key);
    if (ascendedShiny) return applyAscendedShinyPalette(base, key);
    return base;
  }

  function isCalmActive() {
    if (typeof document === "undefined") return false;
    var root = document.documentElement;
    return root.classList.contains("vcs-calm-fx") || root.classList.contains("vcs-reduced-motion");
  }

  /* ========================================================================
     2. MATH & DRAWING PRIMITIVES
     ======================================================================== */
  function lerp(a, b, t) { return a + (b - a) * t; }

  function drawFourPointStar(ctx, x, y, rOuter, rInner, rot) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.beginPath();
    for (var i = 0; i < 8; i++) {
      var a = (i * Math.PI) / 4;
      var r = i % 2 === 0 ? rOuter : rInner;
      var px = Math.cos(a) * r;
      var py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawHeart(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size * 0.85, -size * 0.35, -size * 0.9, -size * 1.1, 0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.9, -size * 1.1, size * 0.85, -size * 0.35, 0, size * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDiamond(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.moveTo(x, y - ry);
    ctx.lineTo(x + rx, y);
    ctx.lineTo(x, y + ry);
    ctx.lineTo(x - rx, y);
    ctx.closePath();
  }

  /* ========================================================================
     3. MULTI-SEGMENT FLOWING HAIR PHYSICS ENGINE (12-14 SEGMENTS, LIQUID SILK)
     - Unified wind current (never spiky starburst rays)
     - 4-pass luminous shading:
       1) Additive ('lighter') aurora bloom pass
       2) 3-stop root -> mid -> bright pastel/aether tip gradient
       3) Soft colored edge contour fading out before glowing tip
       4) Interior white silk highlight streak
     ======================================================================== */
  var _hairPtsX = new Float32Array(20);
  var _hairPtsY = new Float32Array(20);
  var _hairLeftX = new Float32Array(20);
  var _hairLeftY = new Float32Array(20);
  var _hairRightX = new Float32Array(20);
  var _hairRightY = new Float32Array(20);

  function drawFlowingHairStrand(ctx, spec, t, pal, silhouette) {
    var segs = spec.segs || 13;
    if (segs > 18) segs = 18;
    var ax = spec.x;
    var ay = spec.y;
    var len = spec.len || 110;
    var dirX = spec.dirX != null ? spec.dirX : -0.94;
    var dirY = spec.dirY != null ? spec.dirY : -0.14;
    var dMag = Math.hypot(dirX, dirY) || 1;
    dirX /= dMag;
    dirY /= dMag;
    var perpX = -dirY;
    var perpY = dirX;
    var baseW = spec.width || 22;
    var amp = spec.amp || 14;
    var speed = spec.speed || 2.7;
    var phase = spec.phase || 0;
    var arch = spec.arch != null ? spec.arch : -18;
    var rootCol = spec.rootCol || pal.hairRoot;
    var midCol = spec.midCol || pal.hairMid;
    var tipCol = spec.tipCol || pal.hairTip;
    var bloomCol = spec.bloomCol || pal.hairBloom;

    for (var i = 0; i <= segs; i++) {
      var u = i / segs;
      var wave = Math.sin(u * 4.4 - t * speed + phase) * amp * Math.pow(u, 1.15);
      var archOff = Math.sin(u * Math.PI) * arch;
      var droop = u * u * (spec.droop || 8);
      var sx = ax + dirX * (len * u) + perpX * (wave + archOff);
      var sy = ay + dirY * (len * u) + perpY * (wave + archOff) + droop;
      _hairPtsX[i] = sx;
      _hairPtsY[i] = sy;
    }

    for (var j = 0; j <= segs; j++) {
      var u2 = j / segs;
      var prev = j > 0 ? j - 1 : 0;
      var next = j < segs ? j + 1 : segs;
      var tx = _hairPtsX[next] - _hairPtsX[prev];
      var ty = _hairPtsY[next] - _hairPtsY[prev];
      var tm = Math.hypot(tx, ty) || 1;
      var nx = -ty / tm;
      var ny = tx / tm;

      /* Plump silky taper: smooth bulb near root-mid tapering gracefully to a needle-silk tip */
      var swell = 0.68 + 0.52 * Math.sin(Math.min(1, u2 * 1.45) * Math.PI * 0.68);
      var halfW = baseW * 0.5 * Math.pow(1 - u2, 0.78) * swell;
      if (j === segs) halfW = 0.6;
      _hairLeftX[j] = _hairPtsX[j] + nx * halfW;
      _hairLeftY[j] = _hairPtsY[j] + ny * halfW;
      _hairRightX[j] = _hairPtsX[j] - nx * halfW;
      _hairRightY[j] = _hairPtsY[j] - ny * halfW;
    }

    function traceRibbon(expand) {
      ctx.beginPath();
      ctx.moveTo(_hairLeftX[0], _hairLeftY[0]);
      for (var k = 1; k <= segs; k++) {
        var lx = _hairLeftX[k];
        var ly = _hairLeftY[k];
        if (expand) {
          lx += (_hairLeftX[k] - _hairPtsX[k]) * expand;
          ly += (_hairLeftY[k] - _hairPtsY[k]) * expand;
        }
        ctx.lineTo(lx, ly);
      }
      for (var m = segs - 1; m >= 0; m--) {
        var rx = _hairRightX[m];
        var ry = _hairRightY[m];
        if (expand) {
          rx += (_hairRightX[m] - _hairPtsX[m]) * expand;
          ry += (_hairRightY[m] - _hairPtsY[m]) * expand;
        }
        ctx.lineTo(rx, ry);
      }
      ctx.closePath();
    }

    if (silhouette) {
      traceRibbon(0);
      ctx.fillStyle = "rgba(18, 28, 56, 0.92)";
      ctx.fill();
      ctx.strokeStyle = pal.rim;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }

    var endX = _hairPtsX[segs];
    var endY = _hairPtsY[segs];

    /* Pass 1: Additive Aurora Bloom Behind Each Strand */
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var bloomGrad = ctx.createLinearGradient(ax, ay, endX, endY);
    bloomGrad.addColorStop(0, "rgba(0,0,0,0)");
    bloomGrad.addColorStop(0.35, bloomCol);
    bloomGrad.addColorStop(1, tipCol);
    ctx.globalAlpha = spec.bloomAlpha != null ? spec.bloomAlpha : 0.24;
    ctx.fillStyle = bloomGrad;
    traceRibbon(0.55);
    ctx.fill();
    ctx.restore();

    /* Pass 2: 3-Stop Luminous Silk Gradient Fill (Root -> Mid -> Bright Pastel/Aether Tip) */
    var grad = ctx.createLinearGradient(ax, ay, endX, endY);
    grad.addColorStop(0, rootCol);
    grad.addColorStop(0.52, midCol);
    grad.addColorStop(1, tipCol);
    traceRibbon(0);
    ctx.fillStyle = grad;
    ctx.fill();

    /* Pass 3: Soft Colored Edge Contour (Fades cleanly to transparent before glowing tip — ZERO black outlines) */
    var edgeGrad = ctx.createLinearGradient(ax, ay, endX, endY);
    edgeGrad.addColorStop(0, rootCol);
    edgeGrad.addColorStop(0.55, midCol);
    edgeGrad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.save();
    ctx.strokeStyle = edgeGrad;
    ctx.lineWidth = Math.max(1.2, baseW * 0.08);
    ctx.lineJoin = "round";
    ctx.globalAlpha = 0.65;
    traceRibbon(0);
    ctx.stroke();
    ctx.restore();

    /* Pass 4: Interior White Silk Highlight Streak */
    ctx.save();
    ctx.beginPath();
    for (var s = 1; s < segs; s++) {
      var sx2 = lerp(_hairPtsX[s], _hairLeftX[s], 0.36);
      var sy2 = lerp(_hairPtsY[s], _hairLeftY[s], 0.36);
      if (s === 1) ctx.moveTo(sx2, sy2);
      else ctx.lineTo(sx2, sy2);
    }
    var silkGrad = ctx.createLinearGradient(ax, ay, endX, endY);
    silkGrad.addColorStop(0, "rgba(255,255,255,0.08)");
    silkGrad.addColorStop(0.35, "rgba(255,255,255,0.68)");
    silkGrad.addColorStop(0.85, "rgba(255,255,255,0.52)");
    silkGrad.addColorStop(1, "rgba(255,255,255,0.0)");
    ctx.strokeStyle = silkGrad;
    ctx.lineWidth = Math.max(1.4, baseW * 0.14);
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  }

  /* Softly curved anime forelocks/bangs framing forehead cleanly above eyes */
  function drawForelockBangs(ctx, hx, hy, headRx, headRy, t, pal, silhouette, opts) {
    var o = opts || {};
    var sway = Math.sin(t * 2.4 + 0.5) * 3.2;
    var count = o.count || 3;
    var topY = hy - headRy * 0.96;

    ctx.save();
    for (var i = 0; i < count; i++) {
      var frac = count === 1 ? 0 : (i / (count - 1)) - 0.5;
      var rootX = hx + frac * headRx * 0.72 + (o.offsetX || 2);
      var rootY = topY + Math.abs(frac) * 6;
      var tipX = rootX - (10 + i * 3) + sway * (0.6 + i * 0.25);
      var tipY = topY + headRy * (0.48 + (i === 1 ? 0.12 : 0)) + (o.extraLen || 0);
      var w = (o.width || 11) * (i === 1 ? 1.15 : 0.88);

      ctx.beginPath();
      ctx.moveTo(rootX - w * 0.5, rootY);
      ctx.quadraticCurveTo(rootX - w * 0.8 + sway * 0.4, (rootY + tipY) * 0.52, tipX, tipY);
      ctx.quadraticCurveTo(rootX + w * 0.45 + sway * 0.2, (rootY + tipY) * 0.48, rootX + w * 0.55, rootY + 2);
      ctx.closePath();

      if (silhouette) {
        ctx.fillStyle = "rgba(18, 28, 56, 0.92)";
        ctx.fill();
      } else {
        var g = ctx.createLinearGradient(rootX, rootY, tipX, tipY);
        g.addColorStop(0, o.rootCol || pal.hairRoot);
        g.addColorStop(0.55, o.midCol || pal.hairMid);
        g.addColorStop(1, o.tipCol || pal.hairTip);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(rootX - w * 0.12, rootY + 3);
        ctx.quadraticCurveTo(rootX - w * 0.25 + sway * 0.3, (rootY + tipY) * 0.5, tipX + 2, tipY - 4);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* Celestial Hagoromo Energy Scarf weaving behind / in front of Stages 3-5 */
  function drawHagoromoScarf(ctx, layer, stage, t, pal, silhouette) {
    if (stage < 3 || silhouette) return;
    ctx.save();
    var segs = 16;
    var amp = stage >= 5 ? 16 : 11;
    var alpha = stage >= 5 ? 0.54 : 0.38;
    ctx.globalCompositeOperation = "lighter";

    if (layer === "back") {
      /* High sweeping heavenly loop arching behind shoulders */
      ctx.beginPath();
      for (var i = 0; i <= segs; i++) {
        var u = i / segs;
        var x = 68 + u * 268;
        var arch = Math.sin(u * Math.PI) * -96;
        var wave = Math.sin(u * 5.2 - t * 2.5) * amp * Math.sin(u * Math.PI);
        var y = 178 + arch + wave;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      var gBack = ctx.createLinearGradient(68, 120, 336, 178);
      gBack.addColorStop(0, "rgba(255,255,255,0)");
      gBack.addColorStop(0.25, pal.hairMid);
      gBack.addColorStop(0.5, pal.hairTip);
      gBack.addColorStop(0.75, pal.accentBright);
      gBack.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = gBack;
      ctx.lineWidth = stage >= 5 ? 13 : 9;
      ctx.lineCap = "round";
      ctx.globalAlpha = alpha * 0.65;
      ctx.stroke();
      ctx.lineWidth = stage >= 5 ? 4.5 : 3;
      ctx.globalAlpha = alpha;
      ctx.stroke();
    } else {
      /* Graceful lower foreground silk streamer drifting across the lower hips */
      ctx.beginPath();
      for (var j = 0; j <= segs; j++) {
        var u2 = j / segs;
        var x2 = 52 + u2 * 292;
        var dip = Math.sin(u2 * Math.PI) * 38;
        var wave2 = Math.sin(u2 * 4.6 - t * 2.8 + 1.4) * (amp * 0.75) * Math.sin(u2 * Math.PI);
        var y2 = 278 + dip + wave2;
        if (j === 0) ctx.moveTo(x2, y2);
        else ctx.lineTo(x2, y2);
      }
      var gFront = ctx.createLinearGradient(52, 280, 344, 280);
      gFront.addColorStop(0, "rgba(255,255,255,0)");
      gFront.addColorStop(0.2, pal.hairBloom);
      gFront.addColorStop(0.55, pal.hairTip);
      gFront.addColorStop(0.85, pal.accent);
      gFront.addColorStop(1, "rgba(255,255,255,0)");
      ctx.strokeStyle = gFront;
      ctx.lineWidth = stage >= 5 ? 10 : 7;
      ctx.lineCap = "round";
      ctx.globalAlpha = alpha * 0.55;
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.globalAlpha = alpha * 0.9;
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ========================================================================
     4. EXPRESSIVE JEWEL-LIKE ANIME EYES + BLINKING + CURSOR TRACKING + ^ ^
     ======================================================================== */
  function drawSingleJewelEye(ctx, ex, ey, scale, pal, stage, state, flaming, isRight) {
    var rx = (isRight ? 12.6 : 14.4) * scale;
    var ry = (isRight ? 15.2 : 16.4) * scale;

    ctx.save();
    ctx.translate(ex, ey);

    /* Happy ^ ^ Joyful Squint on Click/Pet/Evolve */
    if (state.happyTimer > 0) {
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = Math.max(2.6, 3.6 * scale);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-rx * 0.85, ry * 0.12);
      ctx.quadraticCurveTo(0, -ry * 0.72, rx * 0.85, ry * 0.12);
      ctx.stroke();

      /* Sparkling cheek joy glint */
      ctx.fillStyle = pal.accentBright;
      drawFourPointStar(ctx, isRight ? rx * 0.9 : -rx * 0.9, -ry * 0.35, 5.5 * scale, 1.8 * scale, 0.2);
      ctx.restore();
      return;
    }

    /* Periodic Natural Blink */
    var openFactor = 1 - state.blink;
    if (openFactor < 0.14) {
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = Math.max(2.4, 3.4 * scale);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-rx * 0.85, 2);
      ctx.quadraticCurveTo(0, ry * 0.35, rx * 0.85, 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.scale(1, openFactor);

    /* Mythic Flame-Eye Wisp (Stage 5, Eclipse Resonance, Bloom L5-6/PZ Flaming Eyes, or Shop Aura) */
    var isFlamingEye = Boolean(flaming || (state && (state.eclipse || state.flamingEyes)));
    if (isFlamingEye) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var fw = Math.sin(state.t * 6.5 + (isRight ? 1.2 : 0)) * 4.5;
      var reach = state && state.flamingEyes ? 2.85 : 2.3;
      var fGrad = ctx.createLinearGradient(0, 0, -rx * reach, -ry * 1.55);
      fGrad.addColorStop(0, "#FFFFFF");
      fGrad.addColorStop(0.28, pal.accentBright);
      fGrad.addColorStop(0.62, pal.hairMid);
      fGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = fGrad;
      ctx.globalAlpha = state && state.flamingEyes ? 0.84 : 0.72;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.3, -ry * 0.5);
      ctx.quadraticCurveTo(-rx * 1.65, -ry * 1.32 + fw, -rx * reach, -ry * 0.72 + fw * 0.65);
      ctx.quadraticCurveTo(-rx * 1.35, -ry * 0.08, -rx * 0.2, ry * 0.15);
      ctx.closePath();
      ctx.fill();
      if (state && state.flamingEyes) {
        ctx.fillStyle = "#FEF9C3";
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(-rx * 0.35, -ry * 0.35);
        ctx.quadraticCurveTo(-rx * 1.2, -ry * 0.88 - fw * 0.5, -rx * 1.85, -ry * 0.42 + fw * 0.35);
        ctx.quadraticCurveTo(-rx * 1.0, -ry * 0.12, -rx * 0.28, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    /* 1. Soft White Sclera with Subtle Top Cool Shadow */
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, TWO_PI);
    var scleraG = ctx.createLinearGradient(0, -ry, 0, ry);
    scleraG.addColorStop(0, "#D8E4F4");
    scleraG.addColorStop(0.28, "#FFFFFF");
    scleraG.addColorStop(1, "#F8FAFC");
    ctx.fillStyle = scleraG;
    ctx.fill();

    /* Clip iris & highlights smoothly inside eye aperture */
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.96, ry * 0.95, 0, 0, TWO_PI);
    ctx.clip();

    /* Pointer-tracking offset (clamped softly so it stays appealing, never cross-eyed) */
    var lookX = state.lookX * rx * 0.26;
    var lookY = state.lookY * ry * 0.22;
    var irx = rx * 0.78;
    var iry = ry * 0.84;

    /* 2. 3-Stop Jewel Iris Gradient */
    var irisG = ctx.createLinearGradient(lookX, lookY - iry, lookX, lookY + iry);
    irisG.addColorStop(0, pal.irisTop);
    irisG.addColorStop(0.55, pal.irisMid);
    irisG.addColorStop(1, pal.irisGlow);
    ctx.beginPath();
    ctx.ellipse(lookX, lookY + ry * 0.04, irx, iry, 0, 0, TWO_PI);
    ctx.fillStyle = irisG;
    ctx.fill();

    /* 3. Luminous Lower Gem Glow Crescent */
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var gemG = ctx.createRadialGradient(lookX, lookY + iry * 0.48, 1, lookX, lookY + iry * 0.48, irx * 0.85);
    gemG.addColorStop(0, pal.irisGlow);
    gemG.addColorStop(0.6, "rgba(255,255,255,0.28)");
    gemG.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gemG;
    ctx.beginPath();
    ctx.ellipse(lookX, lookY + iry * 0.42, irx * 0.78, iry * 0.46, 0, 0, TWO_PI);
    ctx.fill();
    ctx.restore();

    /* 4. Deep Velvet Pupil */
    ctx.beginPath();
    ctx.ellipse(lookX, lookY + ry * 0.02, irx * 0.44, iry * 0.48, 0, 0, TWO_PI);
    ctx.fillStyle = pal.ink;
    ctx.fill();

    /* 5. Upper-Lid Soft Shadow Crescent */
    ctx.beginPath();
    ctx.ellipse(0, -ry * 0.56, rx * 1.1, ry * 0.54, 0, 0, TWO_PI);
    ctx.fillStyle = "rgba(18, 22, 48, 0.34)";
    ctx.fill();

    /* 6. Stage 3-5 Four-Point Starlight Iris Glint */
    if (stage >= 3) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      drawFourPointStar(ctx, lookX + irx * 0.28, lookY + iry * 0.22, 4.4 * scale, 1.4 * scale, state.t * 0.4);
    }

    /* 7. Dual Specular Catchlights (Large Teardrop + Crisp Secondary Spark) */
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(lookX - irx * 0.36, lookY - iry * 0.34, rx * 0.28, ry * 0.24, -0.35, 0, TWO_PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lookX + irx * 0.34, lookY + iry * 0.34, rx * 0.13, 0, TWO_PI);
    ctx.fill();

    ctx.restore(); /* End sclera clip */

    /* Sculpted Curved Upper Eyelash Arc (Tinted Jewel Ink) */
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = Math.max(2.6, 3.8 * scale);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.94);
    ctx.stroke();

    /* Subtle Outer Eyelash Flick */
    ctx.lineWidth = Math.max(1.8, 2.5 * scale);
    ctx.beginPath();
    if (isRight) {
      ctx.moveTo(rx * 0.92, -ry * 0.22);
      ctx.lineTo(rx * 1.18, -ry * 0.38);
    } else {
      ctx.moveTo(-rx * 0.92, -ry * 0.22);
      ctx.lineTo(-rx * 1.18, -ry * 0.38);
    }
    ctx.stroke();

    /* Delicate Lower Lid Rim */
    ctx.strokeStyle = pal.ink;
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = Math.max(1.2, 1.6 * scale);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 0.18, Math.PI * 0.82);
    ctx.stroke();

    ctx.restore();
  }

  function drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette) {
    if (silhouette) return;
    /* Soft Rosy Anime Cheek Blush Below Outer Corners */
    var blushBoost = state.happyTimer > 0 ? 1.45 : 1.0;
    ctx.save();
    ctx.fillStyle = pal.blush;
    ctx.globalAlpha = Math.min(0.85, 0.72 * blushBoost);
    ctx.beginPath();
    ctx.ellipse(eyeL.x - 10 * eyeL.s, eyeL.y + 16 * eyeL.s, 11 * eyeL.s, 5.5 * eyeL.s, -0.1, 0, TWO_PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(eyeR.x + 8 * eyeR.s, eyeR.y + 15 * eyeR.s, 9.5 * eyeR.s, 5 * eyeR.s, 0.1, 0, TWO_PI);
    ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     5. CEL-SHADED ORGANIC BODY HELPER (3-STOP GRADIENT + RIM LIGHT + INK)
     ======================================================================== */
  function fillCelShape(ctx, x1, y1, x2, y2, topCol, midCol, botCol, inkCol, lw, silhouette, rimCol) {
    if (silhouette) {
      ctx.fillStyle = "rgba(15, 24, 52, 0.94)";
      ctx.fill();
      ctx.strokeStyle = rimCol || "#94A3B8";
      ctx.globalAlpha = 0.52;
      ctx.lineWidth = Math.max(1.8, (lw || 2.8) * 0.85);
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }
    var g = ctx.createLinearGradient(x1, y1, x2, y2);
    g.addColorStop(0, topCol);
    g.addColorStop(0.55, midCol);
    g.addColorStop(1, botCol);
    ctx.fillStyle = g;
    ctx.fill();
    if (lw > 0) {
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = lw;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }

  /* ========================================================================
     6. ATMOSPHERIC SANCTUARY BACKDROP, VOLUMETRIC GOD-RAYS & GROUND RING
     ======================================================================== */
  function drawSanctuaryBackdrop(ctx, pal, stage, t, lod, silhouette, calm, pedestalTier) {
    /* Subtle ethereal glow behind creature */
    var auraAlpha = silhouette ? 0.12 : (0.18 + stage * 0.045);
    var bgGrad = ctx.createRadialGradient(200, 210, 18, 200, 215, 186);
    bgGrad.addColorStop(0, pal.glow);
    bgGrad.addColorStop(0.55, pal.bodyMid);
    bgGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.save();
    ctx.globalAlpha = auraAlpha;
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
    ctx.restore();

    /* Volumetric Diagonal Sanctuary God-Rays (Hero & Card LOD) */
    if (!silhouette && lod !== "badge") {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var rayCount = lod === "hero" ? 3 : 2;
      for (var i = 0; i < rayCount; i++) {
        var sway = Math.sin(t * (calm ? 0.35 : 0.75) + i * 1.9) * 14;
        var rx = 95 + i * 92 + sway;
        var rayW = 34 + i * 10;
        var rayG = ctx.createLinearGradient(rx, 0, rx - 95, 360);
        rayG.addColorStop(0, pal.rim);
        rayG.addColorStop(0.55, pal.glow);
        rayG.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = rayG;
        ctx.globalAlpha = (lod === "hero" ? 0.085 : 0.06) * (0.85 + 0.15 * Math.sin(t * 1.1 + i));
        ctx.beginPath();
        ctx.moveTo(rx - rayW * 0.5, 0);
        ctx.lineTo(rx + rayW * 0.5, 0);
        ctx.lineTo(rx - 105 + rayW * 0.85, 370);
        ctx.lineTo(rx - 105 - rayW * 0.45, 370);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    /* Grounded Contact Shadow + Upgrading GeoZone Sanctuary Pedestal Directly Beneath Feet */
    var gx = 200;
    var gy = 348;
    var grx = 74 + stage * 9;
    var gry = 16 + stage * 1.6;
    var ped = pedestalTier || "slate";

    /* Pass 1 (normal / source-over): Physical Pedestal Architecture */
    if (!silhouette && lod !== "badge") {
      ctx.save();
      if (ped === "marble") {
        var mSide = ctx.createLinearGradient(gx - grx, gy, gx + grx, gy + 18);
        mSide.addColorStop(0, "#94A3B8");
        mSide.addColorStop(0.5, "#F8FAFC");
        mSide.addColorStop(1, "#CBD5E1");
        ctx.fillStyle = mSide;
        ctx.beginPath();
        ctx.ellipse(gx, gy + 12, grx * 0.96, gry * 0.95, 0, 0, Math.PI);
        ctx.lineTo(gx - grx * 0.96, gy);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#F1F5F9";
        ctx.strokeStyle = "#FACC15";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(gx, gy, grx * 0.96, gry * 0.95, 0, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
      } else if (ped === "astral_orrery") {
        ctx.fillStyle = "rgba(12, 24, 52, 0.88)";
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(gx, gy + 4, grx * 1.06, gry * 1.06, 0, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#FACC15";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(gx, gy + 2, grx * 0.72, gry * 0.72, 0, 0, TWO_PI);
        ctx.stroke();
        for (var oi = 0; oi < 3; oi++) {
          var oa = t * (calm ? 0.35 : 0.9) + oi * 2.094;
          var ox = gx + Math.cos(oa) * grx * 0.92;
          var oy = gy + 2 + Math.sin(oa) * gry * 0.92;
          ctx.fillStyle = oi === 0 ? "#FDE047" : "#67E8F9";
          ctx.beginPath();
          ctx.arc(ox, oy, 3.4, 0, TWO_PI);
          ctx.fill();
        }
      } else if (ped === "world_map_altar") {
        var wGrad = ctx.createRadialGradient(gx, gy, 10, gx, gy, grx * 1.15);
        wGrad.addColorStop(0, "rgba(13, 148, 136, 0.82)");
        wGrad.addColorStop(0.65, "rgba(15, 23, 42, 0.92)");
        wGrad.addColorStop(1, "rgba(6, 78, 59, 0.7)");
        ctx.fillStyle = wGrad;
        ctx.strokeStyle = "#2DD4BF";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(gx, gy + 3, grx * 1.12, gry * 1.14, 0, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
        /* Miniature glowing continents & meridian grid on the World Map Altar */
        ctx.strokeStyle = "rgba(94, 234, 212, 0.38)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx - grx * 1.0, gy + 3);
        ctx.lineTo(gx + grx * 1.0, gy + 3);
        ctx.moveTo(gx, gy - gry * 0.95);
        ctx.lineTo(gx, gy + gry * 1.0);
        ctx.stroke();
        ctx.fillStyle = "rgba(74, 222, 128, 0.72)";
        ctx.beginPath();
        ctx.ellipse(gx - 38, gy + 1, 16, 5, -0.18, 0, TWO_PI);
        ctx.ellipse(gx + 10, gy - 2, 22, 6, 0.08, 0, TWO_PI);
        ctx.ellipse(gx + 44, gy + 5, 13, 4.5, 0.2, 0, TWO_PI);
        ctx.fill();
      } else {
        /* Vermont Slate Plinth */
        ctx.fillStyle = "rgba(30, 41, 59, 0.76)";
        ctx.strokeStyle = "rgba(148, 163, 184, 0.42)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(gx, gy + 4, grx * 0.94, gry * 0.92, 0, 0, TWO_PI);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    /* Grounded soft contact shadow */
    var shG = ctx.createRadialGradient(gx, gy, 8, gx, gy, grx);
    shG.addColorStop(0, "rgba(4, 10, 22, 0.55)");
    shG.addColorStop(0.7, "rgba(4, 10, 22, 0.24)");
    shG.addColorStop(1, "rgba(4, 10, 22, 0)");
    ctx.fillStyle = shG;
    ctx.beginPath();
    ctx.ellipse(gx, gy, grx, gry, 0, 0, TWO_PI);
    ctx.fill();

    /* Pass 2 (lighter): Luminous Sanctuary Pedestal Rim Ring */
    if (!silhouette) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      var pulse = 0.64 + 0.22 * Math.sin(t * 1.9);
      ctx.strokeStyle = ped === "world_map_altar" ? "#2DD4BF" : ped === "astral_orrery" ? "#38BDF8" : ped === "marble" ? "#FDE047" : pal.ringColor;
      ctx.globalAlpha = 0.52 * pulse;
      ctx.lineWidth = ped === "world_map_altar" ? 2.8 : 2.2;
      ctx.beginPath();
      ctx.ellipse(gx, gy + 2, grx * 1.06, gry * 1.14, 0, 0, TWO_PI);
      ctx.stroke();

      ctx.strokeStyle = pal.accentBright;
      ctx.globalAlpha = 0.36 * pulse;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -t * (calm ? 6 : 18);
      ctx.beginPath();
      ctx.ellipse(gx, gy + 2, grx * 1.22, gry * 1.28, 0, 0, TWO_PI);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  /* ========================================================================
     6A-2. MAX-PRESTIGE VISUAL LAYERS (LAYER BUDGET:
       1 Pedestal · 1 Edge-Border Tier · 1 Prestige Aura · <=3 Orbiting Boss Gems)
     Grouped by blend mode; never obscures creature face or silhouette!
     ======================================================================== */
  function drawPrestigeAura(ctx, auraId, stage, pal, t, lod, silhouette, calm) {
    if (silhouette || lod === "badge") return;
    var resolved = auraId;
    if (!resolved || resolved === "auto") {
      if (stage >= 5) resolved = "constellation_trails";
      else if (stage >= 4) resolved = "lightning_arcs";
      else if (stage >= 3) resolved = "aurora_ribbons";
      else if (stage >= 2) resolved = "celestial_rings";
      else return;
    }

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var spd = calm ? 0.35 : 1.0;

    if (resolved === "celestial_rings") {
      ctx.strokeStyle = pal.rim;
      ctx.lineWidth = 2.0;
      ctx.globalAlpha = 0.42;
      ctx.save();
      ctx.translate(200, 206);
      ctx.rotate(t * 0.25 * spd);
      ctx.beginPath();
      ctx.ellipse(0, 0, 142, 46, 0.28, 0, TWO_PI);
      ctx.stroke();
      ctx.strokeStyle = pal.accentBright;
      ctx.beginPath();
      ctx.ellipse(0, 0, 134, 42, -0.34, 0, TWO_PI);
      ctx.stroke();
      ctx.restore();
    } else if (resolved === "aurora_ribbons") {
      for (var r = 0; r < 2; r++) {
        var g = ctx.createLinearGradient(44, 90 + r * 45, 356, 260);
        g.addColorStop(0, r === 0 ? "#2DD4BF" : "#38BDF8");
        g.addColorStop(0.5, r === 0 ? "#38BDF8" : "#C084FC");
        g.addColorStop(1, pal.accentBright);
        ctx.strokeStyle = g;
        ctx.lineWidth = 14 - r * 4;
        ctx.lineCap = "round";
        ctx.globalAlpha = 0.18;
        ctx.beginPath();
        for (var x = 44; x <= 356; x += 26) {
          var y = 132 + r * 54 + Math.sin(x * 0.025 + t * 1.1 * spd + r * 1.8) * 24;
          if (x === 44) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    } else if (resolved === "lightning_arcs") {
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 2.0;
      ctx.globalAlpha = calm ? 0.28 : (0.42 + 0.25 * Math.sin(t * 7.0));
      for (var arc = 0; arc < 4; arc++) {
        var a0 = (arc * Math.PI * 0.5) + t * 0.55 * spd;
        var a1 = a0 + 0.55;
        ctx.beginPath();
        for (var s = 0; s <= 4; s++) {
          var f = s / 4;
          var ang = lerp(a0, a1, f);
          var jitter = (s === 0 || s === 4) ? 0 : Math.sin(t * 14 + arc * 5 + s * 3.1) * 11;
          var px = 200 + Math.cos(ang) * (138 + jitter);
          var py = 200 + Math.sin(ang) * (128 + jitter);
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    } else if (resolved === "constellation_trails") {
      var pts = [];
      for (var k = 0; k < 7; k++) {
        var ca = (k / 7) * TWO_PI + t * 0.22 * spd;
        pts.push({
          x: 200 + Math.cos(ca) * (136 + Math.sin(k * 2.1) * 14),
          y: 198 + Math.sin(ca) * (124 + Math.cos(k * 1.7) * 12)
        });
      }
      ctx.strokeStyle = "#C084FC";
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      for (var c = 0; c < pts.length; c++) {
        var nxt = pts[(c + 1) % pts.length];
        ctx.moveTo(pts[c].x, pts[c].y);
        ctx.lineTo(nxt.x, nxt.y);
      }
      ctx.stroke();
      for (var m = 0; m < pts.length; m++) {
        ctx.fillStyle = m % 2 === 0 ? "#FEF08A" : "#A5F3FC";
        ctx.globalAlpha = 0.85;
        drawFourPointStar(ctx, pts[m].x, pts[m].y, 6.2, 2.1, t * 0.8 + m);
      }
    }
    ctx.restore();
  }

  function drawPrestigeEdgeBorder(ctx, tierId, pal, t, lod, silhouette, calm) {
    if (silhouette || !tierId || tierId === "none" || lod === "badge") return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    var pulse = 0.78 + 0.22 * Math.sin(t * (calm ? 0.9 : 2.5));
    var strokeA = "#EA580C";
    var strokeB = "#FDBA74";
    var lineW = 3.2;

    if (tierId === "bronze") {
      strokeA = "#EA580C"; strokeB = "#FDBA74"; lineW = 3.0;
    } else if (tierId === "silver") {
      strokeA = "#38BDF8"; strokeB = "#E0F2FE"; lineW = 3.4;
    } else if (tierId === "gold") {
      strokeA = "#FACC15"; strokeB = "#FEF9C3"; lineW = 3.8;
    } else if (tierId === "prismatic") {
      var h1 = Math.round((t * (calm ? 14 : 52)) % 360);
      var h2 = (h1 + 120) % 360;
      strokeA = "hsl(" + h1 + ", 92%, 68%)";
      strokeB = "hsl(" + h2 + ", 92%, 72%)";
      lineW = 4.2;
    }

    var grad = ctx.createLinearGradient(58, 52, 342, 348);
    grad.addColorStop(0, strokeA);
    grad.addColorStop(0.5, strokeB);
    grad.addColorStop(1, strokeA);

    /* Crisp Figure-Ground Silhouette Rim Frame (hugs perimeter without obscuring face) */
    ctx.strokeStyle = grad;
    ctx.globalAlpha = 0.62 * pulse;
    ctx.lineWidth = lineW;
    ctx.beginPath();
    ctx.ellipse(200, 198, 150, 156, 0, 0, TWO_PI);
    ctx.stroke();

    ctx.strokeStyle = strokeB;
    ctx.globalAlpha = 0.28 * pulse;
    ctx.lineWidth = lineW + 4.5;
    ctx.beginPath();
    ctx.ellipse(200, 198, 152, 158, 0, 0, TWO_PI);
    ctx.stroke();

    /* Tier 3–4 Subtle Sparkle Motes Along Edge Border */
    if ((tierId === "gold" || tierId === "prismatic") && !calm) {
      var moteCount = tierId === "prismatic" ? 6 : 4;
      for (var i = 0; i < moteCount; i++) {
        var ma = (i / moteCount) * TWO_PI + t * 0.48;
        var mx = 200 + Math.cos(ma) * 150;
        var my = 198 + Math.sin(ma) * 156;
        ctx.fillStyle = tierId === "prismatic" ? ("hsl(" + ((Math.round(t * 60) + i * 60) % 360) + ", 95%, 78%)") : "#FEF9C3";
        ctx.globalAlpha = 0.85;
        drawFourPointStar(ctx, mx, my, 7.5, 2.2, t * 1.4 + i);
      }
    }
    ctx.restore();
  }

  function drawAsymmetricalMarkings(ctx, anchors, pal, t, lod, silhouette) {
    if (silhouette || lod === "badge" || !anchors || !anchors.eyeR) return;
    var er = anchors.eyeR;
    var sc = er.s || 1;
    ctx.save();
    /* Asymmetrical Gilded Comet Brow Crest above Right Eye (breaks visual symmetry for elite prestige) */
    ctx.translate(er.x + 14 * sc, er.y - 22 * sc);
    ctx.rotate(-0.22);
    ctx.fillStyle = "#FDE047";
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    drawFourPointStar(ctx, 0, 0, 8.5 * sc, 2.8 * sc, 0);
    ctx.stroke();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = pal.rim;
    ctx.globalAlpha = 0.72 + 0.2 * Math.sin(t * 3.2);
    ctx.beginPath();
    ctx.moveTo(7 * sc, -2 * sc);
    ctx.quadraticCurveTo(18 * sc, -9 * sc, 27 * sc, -5 * sc);
    ctx.quadraticCurveTo(16 * sc, -2 * sc, 7 * sc, 2 * sc);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawOrbitingBossGems(ctx, halos, t, layer, lod, silhouette) {
    if (silhouette || lod === "badge" || !Array.isArray(halos) || !halos.length) return;
    var maxH = Math.min(3, halos.length);
    for (var h = 0; h < maxH; h++) {
      var angle = t * 0.78 + (h / maxH) * TWO_PI;
      var zDepth = Math.sin(angle); /* < 0 behind creature, >= 0 in front */
      if (layer === "back" && zDepth >= 0) continue;
      if (layer === "front" && zDepth < 0) continue;

      var hx = 200 + Math.cos(angle) * 144;
      var hy = 178 + Math.sin(angle) * 44 + Math.cos(angle * 2) * 8;
      var scale = 0.74 + (zDepth + 1) * 0.22;
      var col = (halos[h] && halos[h].color) || "#FDE047";
      var acc = (halos[h] && halos[h].accent) || "#FFFFFF";

      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(scale, scale);

      /* Twinkling Additive Glow Flare */
      ctx.globalCompositeOperation = "lighter";
      var gg = ctx.createRadialGradient(0, 0, 1, 0, 0, 22);
      gg.addColorStop(0, col);
      gg.addColorStop(0.45, acc);
      gg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gg;
      ctx.globalAlpha = layer === "front" ? 0.56 : 0.34;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, TWO_PI);
      ctx.fill();

      /* Faceted Boss Victory Halo Gem */
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = layer === "front" ? 0.98 : 0.72;
      ctx.fillStyle = col;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.8;
      drawDiamond(ctx, 0, 0, 8.5, 13);
      ctx.fill();
      ctx.stroke();

      /* Crisp Twinkle Star */
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "#FFFFFF";
      ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 4.5 + h * 1.9);
      drawFourPointStar(ctx, 0, -5, 6.5, 1.8, t * 1.1);
      ctx.restore();
    }
  }

  /* ========================================================================
     6B. ANIMATED ARCANE MAGIC CIRCLES (6 MOTIFS + ECLIPSE RESONANCE BOOST)
     Pure lightweight vector strokes (zero shadowBlur) for Chromebook 60fps.
     ======================================================================== */
  function drawMagicCircleSigil(ctx, circleType, pal, stage, t, eclipse, silhouette, lod, isSpirit) {
    if (silhouette || !circleType) return;
    /* Show full circle for Gate-Key Spirits, Eclipse forms, and Stage 3+ Core Lineages;
       subtle apprentice seal for Stage 1-2 Core Lineages on hero/card LOD */
    var activeFull = Boolean(isSpirit || eclipse || stage >= 3);
    if (!activeFull && lod === "badge") return;

    var baseR = lod === "badge" ? 112 : (eclipse ? 132 : (stage >= 5 ? 136 : (isSpirit ? 124 : 118)));
    var alpha = eclipse ? 0.44 : (activeFull ? (lod === "hero" ? 0.34 : 0.28) : 0.16);
    var primaryCol = eclipse ? "#E879F9" : pal.ringColor;
    var secondaryCol = eclipse ? "#67E8F9" : pal.accentBright;

    ctx.save();
    ctx.translate(200, 198);
    ctx.globalCompositeOperation = "lighter";

    /* Outer Counter-Rotating Runic Ring */
    ctx.save();
    ctx.rotate(t * (eclipse ? 0.34 : 0.20));
    ctx.strokeStyle = primaryCol;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = eclipse ? 2.4 : 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, baseR, 0, TWO_PI);
    ctx.stroke();

    ctx.strokeStyle = secondaryCol;
    ctx.globalAlpha = alpha * 0.78;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, baseR - 10, 0, TWO_PI);
    ctx.stroke();
    ctx.setLineDash([]);

    /* Cardinal / Zodiac Tick Marks */
    var tickCount = circleType === "zodiac" ? 12 : (circleType === "worldtree" ? 5 : 8);
    for (var i = 0; i < tickCount; i++) {
      var a = (i * TWO_PI) / tickCount;
      var ca = Math.cos(a), sa = Math.sin(a);
      ctx.strokeStyle = i % 2 === 0 ? secondaryCol : primaryCol;
      ctx.lineWidth = i % 2 === 0 ? 2.0 : 1.2;
      ctx.beginPath();
      ctx.moveTo(ca * (baseR - 12), sa * (baseR - 12));
      ctx.lineTo(ca * (baseR + 5), sa * (baseR + 5));
      ctx.stroke();
    }
    ctx.restore();

    /* Inner Motif Geometry (Opposite Rotation) */
    if (lod !== "badge") {
      ctx.save();
      ctx.rotate(-t * (eclipse ? 0.28 : 0.14));
      ctx.strokeStyle = secondaryCol;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 1.6;
      var rIn = baseR * 0.76;

      if (circleType === "compass") {
        /* 8-Point Navigator Compass Rose */
        ctx.beginPath();
        for (var c = 0; c < 16; c++) {
          var ca2 = (c * TWO_PI) / 16;
          var cr = c % 2 === 0 ? rIn : rIn * 0.44;
          if (c === 0) ctx.moveTo(Math.cos(ca2) * cr, Math.sin(ca2) * cr);
          else ctx.lineTo(Math.cos(ca2) * cr, Math.sin(ca2) * cr);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (circleType === "zodiac") {
        /* Celestial Hexagram Star (Two Interlocking Triangles) */
        for (var tr = 0; tr < 2; tr++) {
          ctx.beginPath();
          for (var v = 0; v < 3; v++) {
            var va = (v * TWO_PI) / 3 + (tr === 1 ? Math.PI : 0);
            if (v === 0) ctx.moveTo(Math.cos(va) * rIn, Math.sin(va) * rIn);
            else ctx.lineTo(Math.cos(va) * rIn, Math.sin(va) * rIn);
          }
          ctx.closePath();
          ctx.stroke();
        }
      } else if (circleType === "kitsune") {
        /* Triple Spirit Crescent Ring + 9 Floating Foxfire Pips */
        for (var k = 0; k < 3; k++) {
          var ka = (k * TWO_PI) / 3;
          ctx.beginPath();
          ctx.arc(Math.cos(ka) * (rIn * 0.26), Math.sin(ka) * (rIn * 0.26), rIn * 0.56, ka - 1.1, ka + 1.1);
          ctx.stroke();
        }
        ctx.fillStyle = secondaryCol;
        for (var f = 0; f < 9; f++) {
          var fa = (f * TWO_PI) / 9;
          drawDiamond(ctx, Math.cos(fa) * rIn, Math.sin(fa) * rIn, 3.2, 5.2);
          ctx.fill();
        }
      } else if (circleType === "alchemy") {
        /* Alchemical Transmutation Inscribed Pentagon + Inner Circle */
        ctx.beginPath();
        for (var p = 0; p < 5; p++) {
          var pa = (p * TWO_PI) / 5 - Math.PI * 0.5;
          if (p === 0) ctx.moveTo(Math.cos(pa) * rIn, Math.sin(pa) * rIn);
          else ctx.lineTo(Math.cos(pa) * rIn, Math.sin(pa) * rIn);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, rIn * 0.62, 0, TWO_PI);
        ctx.stroke();
      } else if (circleType === "worldtree") {
        /* Five-Orb Canopy Rosette */
        for (var w = 0; w < 5; w++) {
          var wa = (w * TWO_PI) / 5 - Math.PI * 0.5;
          var ox = Math.cos(wa) * (rIn * 0.78);
          var oy = Math.sin(wa) * (rIn * 0.78);
          ctx.beginPath();
          ctx.arc(ox, oy, 11, 0, TWO_PI);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(ox * 0.85, oy * 0.85);
          ctx.stroke();
        }
      } else {
        /* Grimoire Interlocking Octagram (Two Counter-Rotated Squares) */
        for (var sq = 0; sq < 2; sq++) {
          ctx.save();
          ctx.rotate(sq * (Math.PI / 4));
          var hs = rIn * 0.72;
          ctx.strokeRect(-hs, -hs, hs * 2, hs * 2);
          ctx.restore();
        }
      }

      /* Eclipse Outer Prismatic Crescent Halo */
      if (eclipse) {
        ctx.strokeStyle = "#FDE047";
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, baseR + 9, -Math.PI * 0.65, Math.PI * 0.35);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /* ========================================================================
     7. SHOP ACCESSORIES (ALL 7 HEADGEAR + 7 AURAS), 10 SUBFIELD RELICS & HALOS
     ======================================================================== */
  function drawShopBackAccessories(ctx, eq, stage, t, pal, anchors, silhouette, branchCol) {
    if (silhouette) return;

    /* Stage 4-5 Mythic Rotating Arc Ring */
    if (stage >= 4) {
      ctx.save();
      ctx.translate(200, 200);
      ctx.rotate(t * 0.22);
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = branchCol || pal.accent;
      ctx.globalAlpha = stage >= 5 ? 0.52 : 0.35;
      ctx.lineWidth = stage >= 5 ? 3.2 : 2.4;
      ctx.setLineDash([20, 14]);
      ctx.beginPath();
      ctx.arc(0, 0, 134 + (stage === 5 ? 10 : 0), 0, TWO_PI);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (!eq || typeof eq !== "object") return;

    /* Shop Auras */
    var aura = eq.aura;
    if (aura) {
      ctx.save();
      ctx.translate(200, 210);
      ctx.globalCompositeOperation = "lighter";
      if (aura === "au-parchment-gold") {
        ctx.strokeStyle = "#FDE047";
        ctx.lineWidth = 3.5;
        ctx.globalAlpha = 0.65;
        ctx.setLineDash([14, 9]);
        ctx.lineDashOffset = -t * 22;
        ctx.beginPath();
        ctx.arc(0, 0, 128, 0, TWO_PI);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#FEF08A";
        for (var i = 0; i < 6; i++) {
          var a = t * 0.55 + (i * TWO_PI) / 6;
          drawFourPointStar(ctx, Math.cos(a) * 124, Math.sin(a) * 108, 8, 2.5, a);
        }
      } else if (aura === "au-inkwell-nebula") {
        var nebG = ctx.createRadialGradient(0, 0, 26, 0, 0, 142);
        nebG.addColorStop(0, "rgba(192, 132, 252, 0.34)");
        nebG.addColorStop(0.65, "rgba(124, 58, 237, 0.22)");
        nebG.addColorStop(1, "rgba(124, 58, 237, 0)");
        ctx.fillStyle = nebG;
        ctx.beginPath();
        ctx.ellipse(0, 0, 146, 114, Math.sin(t * 0.5) * 0.12, 0, TWO_PI);
        ctx.fill();
        ctx.strokeStyle = "#C084FC";
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 3;
        ctx.stroke();
      } else if (aura === "au-northern-lights") {
        for (var r = 0; r < 2; r++) {
          ctx.beginPath();
          for (var s = 0; s <= 14; s++) {
            var u = s / 14;
            var x = -152 + u * 304;
            var y = -68 + r * 28 + Math.sin(u * 4.2 - t * 2.2 + r) * 24;
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = r === 0 ? "#2DD4BF" : "#38BDF8";
          ctx.lineWidth = r === 0 ? 10 : 7;
          ctx.lineCap = "round";
          ctx.globalAlpha = 0.56;
          ctx.stroke();
        }
      } else if (aura === "au-flaming-eyes") {
        ctx.strokeStyle = "#FB923C";
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.65;
        ctx.setLineDash([20, 10]);
        ctx.lineDashOffset = -t * 36;
        ctx.beginPath();
        ctx.arc(0, 0, 134, 0, TWO_PI);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (aura === "au-silk-sandstorm") {
        ctx.strokeStyle = "#F59E0B";
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.6;
        ctx.setLineDash([22, 10]);
        ctx.lineDashOffset = -t * 42;
        ctx.beginPath();
        ctx.ellipse(0, 26, 148, 72, 0, 0, TWO_PI);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (aura === "au-civic-aegis") {
        ctx.rotate(t * 0.25);
        ctx.strokeStyle = "#60A5FA";
        ctx.lineWidth = 3.5;
        ctx.globalAlpha = 0.65;
        drawDiamond(ctx, 0, 0, 138, 138);
        ctx.stroke();
        ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = "#FDE047";
        ctx.globalAlpha = 0.4;
        drawDiamond(ctx, 0, 0, 124, 124);
        ctx.stroke();
      } else if (aura === "au-supernova") {
        ctx.strokeStyle = "#FDE047";
        ctx.lineWidth = 3.6;
        ctx.globalAlpha = 0.68;
        ctx.beginPath(); ctx.arc(0, 0, 144, 0, TWO_PI); ctx.stroke();
        ctx.strokeStyle = "#F472B6";
        ctx.lineWidth = 3;
        ctx.setLineDash([16, 8]);
        ctx.lineDashOffset = t * 28;
        ctx.beginPath(); ctx.arc(0, 0, 122, 0, TWO_PI); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(0, 0, 102, 0, TWO_PI); ctx.stroke();
      }
      ctx.restore();
    }

    /* Back-Mounted Headgear: Brass Astrolabe Halo */
    if (eq.headgear === "hg-astrolabe-halo") {
      var cb = anchors.crown;
      ctx.save();
      ctx.translate(cb.x - 4, cb.y - 6);
      ctx.rotate(t * 0.4);
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, 44 * cb.s, 0, TWO_PI);
      ctx.stroke();
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 44 * cb.s, 18 * cb.s, 0.45, 0, TWO_PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 44 * cb.s, 18 * cb.s, -0.45, 0, TWO_PI);
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      for (var k = 0; k < 4; k++) {
        var ka = (k * Math.PI) / 2;
        ctx.beginPath();
        ctx.arc(Math.cos(ka) * 44 * cb.s, Math.sin(ka) * 44 * cb.s, 4.2 * cb.s, 0, TWO_PI);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawShopFrontAccessories(ctx, eq, relic, halos, t, pal, anchors, lod, silhouette) {
    if (silhouette) return;

    if (eq && typeof eq === "object") {
      var cf = anchors.crown;
      var nc = anchors.neck;
      var hg = eq.headgear;

      if (hg === "hg-laurel") {
        ctx.save();
        ctx.translate(cf.x, cf.y + 4);
        ctx.scale(cf.s, cf.s);
        ctx.strokeStyle = "#4ADE80";
        ctx.lineWidth = 5.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-36, 10);
        ctx.quadraticCurveTo(-16, -12, 0, -2);
        ctx.quadraticCurveTo(16, -12, 36, 10);
        ctx.stroke();
        ctx.fillStyle = "#FDE047";
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -6, 6.5, 0, TWO_PI); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (hg === "hg-compass-crest") {
        ctx.save();
        ctx.translate(cf.x + 2, cf.y + 2);
        ctx.scale(cf.s, cf.s);
        ctx.fillStyle = "#0F172A";
        ctx.strokeStyle = "#FDE047";
        ctx.lineWidth = 3.6;
        ctx.beginPath(); ctx.arc(0, 0, 16, 0, TWO_PI); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#38BDF8";
        drawDiamond(ctx, 0, 0, 5.5, 12);
        ctx.fill();
        ctx.restore();
      } else if (hg === "hg-quill-plume") {
        ctx.save();
        ctx.translate(cf.x + 22 * cf.s, cf.y + 4);
        ctx.scale(cf.s, cf.s);
        ctx.rotate(Math.sin(t * 2.5) * 0.08);
        ctx.fillStyle = "#E0F2FE";
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, 10);
        ctx.bezierCurveTo(22, -28, 52, -38, 40, -2);
        ctx.bezierCurveTo(24, 6, 12, 10, 0, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (hg === "hg-diplomat-sash") {
        ctx.save();
        ctx.translate(nc.x, nc.y);
        ctx.scale(nc.s, nc.s);
        ctx.fillStyle = "#BE123C";
        ctx.strokeStyle = "#FDE047";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-36, -6);
        ctx.bezierCurveTo(-8, 12, 16, 22, 42, 30);
        ctx.lineTo(30, 44);
        ctx.bezierCurveTo(4, 34, -20, 22, -44, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (hg === "hg-spectacles") {
        var eL = anchors.eyeL;
        var eR = anchors.eyeR;
        var rL = 19 * eL.s;
        var rR = 17.5 * eR.s;
        ctx.save();
        ctx.strokeStyle = "#FACC15";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.fillStyle = "rgba(56, 189, 248, 0.2)";
        ctx.beginPath(); ctx.arc(eL.x, eL.y, rL, 0, TWO_PI); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(eR.x, eR.y, rR, 0, TWO_PI); ctx.fill(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(eL.x + rL, eL.y);
        ctx.quadraticCurveTo((eL.x + eR.x) * 0.5, eL.y - 6, eR.x - rR, eR.y);
        ctx.stroke();
        ctx.restore();
      } else if (hg === "hg-sovereign-crown") {
        ctx.save();
        ctx.translate(cf.x, cf.y + 4);
        ctx.scale(cf.s, cf.s);
        var crG = ctx.createLinearGradient(0, -30, 0, 14);
        crG.addColorStop(0, "#FEF9C3");
        crG.addColorStop(0.5, "#FACC15");
        crG.addColorStop(1, "#D97706");
        ctx.fillStyle = crG;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 3;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(-34, 12);
        ctx.lineTo(-27, -20);
        ctx.lineTo(-10, -4);
        ctx.lineTo(0, -30);
        ctx.lineTo(10, -4);
        ctx.lineTo(27, -20);
        ctx.lineTo(34, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#38BDF8";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(0, -5, 5.5, 0, TWO_PI); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }

    /* Orbiting Subfield Relic Medallion */
    if (relic && lod !== "badge") {
      var rColor = (typeof relic === "object" && relic.color) ? relic.color : "#FDE047";
      var rx = 316 + Math.cos(t * 1.4) * 8;
      var ry = 132 + Math.sin(t * 1.9) * 10;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.globalCompositeOperation = "lighter";
      var rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      rg.addColorStop(0, rColor);
      rg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rg;
      ctx.globalAlpha = 0.42;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, TWO_PI); ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = rColor;
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, TWO_PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rColor;
      drawFourPointStar(ctx, 0, 0, 10, 4, t * 0.6);
      ctx.restore();
    }

    /* 3D Elliptical Orbiting Boss Victory Halo Gems are drawn in split back/front passes by drawOrbitingBossGems() */
  }

  /* ========================================================================
     8. SIX TRULY DISTINCT SPECIES ANATOMIES (STAGES 1 -> 5A & 5B)
     Each returns anchors: { eyeL, eyeR, crown, neck, hairTipX, hairTipY }
     ======================================================================== */

  /* 1. GEO — PEBBLE-TERRA (Sky-Turtle Dragon) */
  function drawSpeciesGeo(ctx, stage, branch, pal, t, state, silhouette) {
    var isB = branch === "B";
    var lw = 2.6;
    var bob = Math.sin(t * 2.1) * (stage >= 5 ? 5.5 : 3.0);
    var wingFlap = Math.sin(t * 2.7) * (stage >= 3 ? 0.13 : 0.07);
    ctx.save();
    ctx.translate(0, bob);

    var headR = stage === 1 ? 39 : stage === 2 ? 36 : stage === 3 ? 34 : stage === 4 ? 33 : 32;
    var hx = stage === 1 ? 242 : stage === 2 ? 248 : stage === 3 ? 256 : isB ? 260 : 252;
    var hy = stage === 1 ? 212 : stage === 2 ? 190 : stage === 3 ? 170 : stage === 4 ? 156 : 146;
    var shX = stage === 1 ? 174 : stage === 2 ? 172 : 170;
    var shY = stage === 1 ? 262 : stage === 2 ? 258 : stage === 3 ? 254 : 248;
    var shRx = stage === 1 ? 66 : stage === 2 ? 72 : stage === 3 ? 78 : stage === 4 ? 83 : 86;
    var shRy = stage === 1 ? 45 : stage === 2 ? 49 : stage === 3 ? 52 : stage === 4 ? 54 : 55;

    /* 1A. Stage 4-5 Orbiting Golden Longitude Rings */
    if (stage >= 4 && !silhouette) {
      ctx.save();
      ctx.translate(shX + 18, shY - 22);
      ctx.rotate(isB ? -0.22 : 0.18);
      ctx.strokeStyle = isB ? pal.accentBright : pal.rim;
      ctx.lineWidth = stage === 5 ? 3.2 : 2.2;
      ctx.globalAlpha = 0.62;
      ctx.beginPath();
      ctx.ellipse(0, 0, shRx + 42, shRy * 0.64, 0, 0, TWO_PI);
      ctx.stroke();
      ctx.restore();
    }

    /* 1B. Far Wing (Attached cleanly to shell shoulder, behind shell) */
    if (stage >= 2) {
      ctx.save();
      ctx.translate(shX + 24, shY - shRy * 0.52);
      ctx.rotate(-wingFlap * 0.8);
      ctx.beginPath();
      if (isB && stage >= 4) {
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(36, -86, 118, -94, 140, -40);
        ctx.bezierCurveTo(108, -28, 76, -14, 18, 12);
      } else {
        var fSpan = stage >= 5 ? 116 : stage === 4 ? 104 : stage === 3 ? 90 : 66;
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(24, -fSpan * 0.86, fSpan * 0.86, -fSpan * 0.84, fSpan, -22);
        ctx.bezierCurveTo(fSpan * 0.72, -10, fSpan * 0.42, -4, 14, 14);
      }
      ctx.closePath();
      fillCelShape(ctx, 0, -90, 126, 15, isB && stage >= 4 ? pal.accentBright : pal.wingTop, isB && stage >= 4 ? pal.accent : pal.wingMid, pal.wingBot, pal.ink, lw * 0.85, silhouette, pal.rim);
      ctx.restore();
    }

    /* 1C. Flowing Turquoise-to-Moonlight Celestial Dragon Mane (Unoccluded in OPEN UPPER-LEFT SKY!) */
    var maneCount = stage === 1 ? 4 : stage === 2 ? 5 : stage === 3 ? 6 : stage === 4 ? 7 : 8;
    var maneLen = stage === 1 ? 86 : stage === 2 ? 106 : stage === 3 ? 126 : stage === 4 ? 142 : 156;
    for (var m = 0; m < maneCount; m++) {
      var frac = m / Math.max(1, maneCount - 1);
      drawFlowingHairStrand(ctx, {
        x: hx - headR * 0.56 - frac * 10,
        y: hy - headR * 0.58 + frac * 34,
        len: maneLen * (1.06 - Math.abs(frac - 0.35) * 0.28),
        dirX: -0.95,
        dirY: -0.32 + frac * 0.38,
        width: (stage >= 4 ? 25 : 21) * (1.05 - frac * 0.22),
        amp: (stage >= 4 ? 17 : 12) + m * 1.2,
        arch: -20 + frac * 16,
        droop: 4 + frac * 8,
        speed: 2.5 + m * 0.12,
        phase: m * 0.6,
        segs: 13
      }, t, pal, silhouette);
    }

    /* 1D. Graceful Sky-Turtle Tail */
    var tailWag = Math.sin(t * 2.4 + 0.8) * 9;
    ctx.beginPath();
    ctx.moveTo(shX - shRx * 0.85, shY + 12);
    ctx.bezierCurveTo(shX - shRx - 24, shY + 10 + tailWag * 0.4, shX - shRx - 44, shY - 10 + tailWag, shX - shRx - (stage >= 4 ? 58 : 36), shY - 22 + tailWag);
    ctx.bezierCurveTo(shX - shRx - 24, shY + 26 + tailWag * 0.5, shX - shRx * 0.9, shY + 34, shX - shRx * 0.72, shY + 28);
    ctx.closePath();
    fillCelShape(ctx, shX - shRx - 50, shY - 20, shX - shRx + 10, shY + 30, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    /* 1E. Back Flipper */
    ctx.beginPath();
    ctx.ellipse(shX + 36, shY + shRy * 0.82, 22, 13, 0.25, 0, TWO_PI);
    fillCelShape(ctx, shX + 18, shY + shRy * 0.6, shX + 58, shY + shRy, pal.bodyMid, pal.bodyBot, pal.ink, pal.ink, lw * 0.9, silhouette, pal.rim);

    /* 1F. Warm Cream Plastron Belly (Snugly integrated directly beneath the shell) */
    ctx.beginPath();
    ctx.ellipse(shX + 4, shY + shRy * 0.58, shRx * 0.86, shRy * 0.4, 0.04, 0, TWO_PI);
    fillCelShape(ctx, shX, shY + shRy * 0.25, shX, shY + shRy, pal.belly, pal.belly, pal.bellyShade, pal.ink, lw, silhouette, pal.rim);

    /* 1G. Domed Hexagonal Compass-Scute Tortoise Shell */
    ctx.beginPath();
    ctx.moveTo(shX - shRx, shY + 14);
    ctx.bezierCurveTo(shX - shRx * 1.02, shY - shRy * 1.15, shX + shRx * 0.98, shY - shRy * 1.15, shX + shRx, shY + 14);
    ctx.quadraticCurveTo(shX, shY + 30, shX - shRx, shY + 14);
    ctx.closePath();
    fillCelShape(ctx, shX - shRx * 0.5, shY - shRy, shX + shRx * 0.5, shY + 26, pal.shellTop, pal.shellMid, pal.shellBot, pal.ink, lw + 0.3, silhouette, pal.rim);

    if (!silhouette) {
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(shX - shRx + 4, shY + 14);
      ctx.quadraticCurveTo(shX, shY + 28, shX + shRx - 4, shY + 14);
      ctx.stroke();

      ctx.strokeStyle = pal.rim;
      ctx.globalAlpha = 0.62;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(shX, shY - shRy * 0.72);
      ctx.lineTo(shX + shRx * 0.38, shY - shRy * 0.22);
      ctx.lineTo(shX + shRx * 0.24, shY + 12);
      ctx.lineTo(shX - shRx * 0.24, shY + 12);
      ctx.lineTo(shX - shRx * 0.38, shY - shRy * 0.22);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.fillStyle = pal.accent;
      drawFourPointStar(ctx, shX, shY - shRy * 0.16, stage >= 4 ? 17 : 13, stage >= 4 ? 6.5 : 5, 0);
      ctx.fillStyle = pal.accentBright;
      ctx.beginPath(); ctx.arc(shX, shY - shRy * 0.16, 4.2, 0, TWO_PI); ctx.fill();

      if (stage >= 4 && !isB) {
        ctx.fillStyle = pal.rim;
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shX - 24, shY - shRy * 0.78);
        ctx.lineTo(shX - 10, shY - shRy * 1.24);
        ctx.lineTo(shX + 4, shY - shRy * 0.86);
        ctx.lineTo(shX + 18, shY - shRy * 1.14);
        ctx.lineTo(shX + 30, shY - shRy * 0.72);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        var spSway = Math.sin(t * 2.4) * 3;
        ctx.strokeStyle = "#22C55E";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(shX - 6, shY - shRy * 0.82);
        ctx.quadraticCurveTo(shX - 10 + spSway, shY - shRy - 14, shX - 2 + spSway, shY - shRy - 20);
        ctx.stroke();
        ctx.fillStyle = "#4ADE80";
        ctx.beginPath();
        ctx.ellipse(shX - 13 + spSway, shY - shRy - 14, 9, 4.8, -0.45, 0, TWO_PI);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(shX + 6 + spSway, shY - shRy - 17, 8, 4.2, 0.45, 0, TWO_PI);
        ctx.fill();
      }
    }

    /* 1H. Near Cloud-Dragon Wing */
    ctx.save();
    ctx.translate(shX - 10, shY - shRy * 0.42);
    ctx.rotate(wingFlap);
    ctx.beginPath();
    if (stage === 1) {
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-18, -28, -50, -24, -46, -2);
      ctx.bezierCurveTo(-36, 12, -16, 14, 0, 8);
    } else if (isB && stage >= 4) {
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-48, -96, -130, -88, -142, -22);
      ctx.bezierCurveTo(-110, -24, -80, -10, -90, 20);
      ctx.bezierCurveTo(-56, 8, -24, 10, 6, 10);
    } else {
      var span = stage === 2 ? 70 : stage === 3 ? 100 : stage === 4 ? 120 : 134;
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-span * 0.35, -span * 0.88, -span * 0.96, -span * 0.68, -span, -14);
      ctx.bezierCurveTo(-span * 0.76, -12, -span * 0.54, 4, -span * 0.62, 26);
      ctx.bezierCurveTo(-span * 0.36, 14, -span * 0.14, 16, 6, 12);
    }
    ctx.closePath();
    fillCelShape(ctx, -120, -90, 10, 24, isB && stage >= 4 ? pal.accentBright : pal.wingTop, isB && stage >= 4 ? pal.accent : pal.wingMid, pal.wingBot, pal.ink, lw, silhouette, pal.rim);
    ctx.restore();

    /* 1I. Grounded Flippers */
    ctx.beginPath();
    ctx.ellipse(shX - 42, shY + shRy * 0.88, 22, 13, -0.18, 0, TWO_PI);
    fillCelShape(ctx, shX - 60, shY + shRy * 0.65, shX - 20, shY + shRy * 1.1, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    ctx.beginPath();
    ctx.ellipse(shX + 26, shY + shRy * 0.94, 25, 14, 0.12, 0, TWO_PI);
    fillCelShape(ctx, shX + 4, shY + shRy * 0.7, shX + 50, shY + shRy * 1.15, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    /* 1J. Graceful Organic Dragon-Turtle Neck */
    ctx.beginPath();
    ctx.moveTo(shX + shRx * 0.68, shY + 6);
    ctx.bezierCurveTo(shX + shRx * 0.92, shY - 24, hx - 22, hy + 36, hx - 16, hy + 10);
    ctx.lineTo(hx + 16, hy + 14);
    ctx.bezierCurveTo(hx + 18, hy + 52, shX + shRx + 16, shY + 18, shX + shRx * 0.56, shY + 34);
    ctx.closePath();
    fillCelShape(ctx, hx - 14, hy + 10, shX + shRx, shY + 34, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    /* 1K. Adorable Rounded Turtle-Dragon Head */
    ctx.beginPath();
    ctx.moveTo(hx - headR * 0.95, hy + 2);
    ctx.bezierCurveTo(hx - headR * 0.95, hy - headR * 1.08, hx + headR * 0.85, hy - headR * 1.08, hx + headR * 1.08, hy - 4);
    ctx.bezierCurveTo(hx + headR * 1.24, hy + 14, hx + headR * 1.05, hy + headR * 0.92, hx + 8, hy + headR * 0.94);
    ctx.bezierCurveTo(hx - headR * 0.68, hy + headR * 0.92, hx - headR * 0.95, hy + headR * 0.5, hx - headR * 0.95, hy + 2);
    ctx.closePath();
    fillCelShape(ctx, hx - headR, hy - headR, hx + headR, hy + headR, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = pal.belly;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(hx + headR * 0.28, hy + headR * 0.62, headR * 0.7, headR * 0.36, -0.06, 0, TWO_PI);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx + headR * 0.34, hy + headR * 0.46);
      ctx.quadraticCurveTo(hx + headR * 0.62, hy + headR * 0.58, hx + headR * 0.88, hy + headR * 0.38);
      ctx.stroke();

      if (stage >= 3) {
        var whWave = Math.sin(t * 3.1) * 5.5;
        ctx.strokeStyle = pal.accentBright;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(hx + headR * 0.86, hy + 10);
        ctx.bezierCurveTo(hx + headR + 20, hy + 4 + whWave, hx + headR + 36, hy + 18 - whWave, hx + headR + 48, hy + 8 + whWave);
        ctx.stroke();
      }
    }

    drawForelockBangs(ctx, hx, hy, headR, headR * 0.94, t, pal, silhouette, { count: 3, width: 10 });

    var eyeS = stage === 1 ? 1.0 : stage === 2 ? 0.92 : stage === 3 ? 0.86 : 0.82;
    var eyeL = { x: hx - headR * 0.22, y: hy + 3, s: eyeS };
    var eyeR = { x: hx + headR * 0.56, y: hy + 1, s: eyeS * 0.88 };
    var flaming = !silhouette && (stage >= 5 || (state.equipped && state.equipped.aura === "au-flaming-eyes"));
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, stage, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, stage, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: hx, y: hy - headR * 0.95 + bob, s: eyeS },
      neck: { x: hx - 16, y: hy + headR + 10 + bob, s: 0.9 }
    };
  }

  /* 2. CIVICS — PIP-CHIME (Owl-Griffin & Phoenix) */
  function drawSpeciesCivics(ctx, stage, branch, pal, t, state, silhouette) {
    var isB = branch === "B";
    var lw = 2.6;
    var bob = Math.sin(t * 2.3 + 0.4) * (stage >= 5 ? 5.5 : 3.2);
    var wingFlap = Math.sin(t * 2.8) * (stage >= 3 ? 0.14 : 0.08);
    ctx.save();
    ctx.translate(0, bob);

    var headR = stage === 1 ? 42 : stage === 2 ? 39 : stage === 3 ? 36 : 34;
    var hx = stage === 1 ? 212 : stage === 2 ? 218 : stage === 3 ? 224 : 226;
    var hy = stage === 1 ? 198 : stage === 2 ? 178 : stage === 3 ? 160 : stage === 4 ? 148 : 138;
    var bodyY = stage === 1 ? 268 : stage === 2 ? 258 : stage === 3 ? 248 : 240;
    var bodyRx = stage === 1 ? 52 : stage === 2 ? 50 : stage === 3 ? 49 : isB ? 56 : 47;
    var bodyRy = stage === 1 ? 56 : stage === 2 ? 62 : stage === 3 ? 68 : 72;

    /* 2A. Flowing Solar-Gold & Indigo Phoenix Silk-Hair */
    var maneCount = stage === 1 ? 4 : stage === 2 ? 5 : stage === 3 ? 6 : stage === 4 ? 7 : 8;
    var maneLen = stage === 1 ? 86 : stage === 2 ? 106 : stage === 3 ? 128 : stage === 4 ? 146 : 162;
    for (var m = 0; m < maneCount; m++) {
      var frac = m / Math.max(1, maneCount - 1);
      drawFlowingHairStrand(ctx, {
        x: hx - headR * 0.65 - frac * 6,
        y: hy - headR * 0.56 + frac * 34,
        len: maneLen * (1.08 - Math.abs(frac - 0.32) * 0.28),
        dirX: -0.94,
        dirY: -0.28 + frac * 0.4,
        width: (stage >= 4 ? 24 : 20) * (1.05 - frac * 0.22),
        amp: (stage >= 4 ? 17 : 12) + m * 1.2,
        arch: -20 + frac * 16,
        droop: 6 + frac * 10,
        speed: 2.7 + m * 0.12,
        phase: m * 0.66,
        segs: 13,
        rootCol: isB && stage >= 4 ? "#2563EB" : (m % 2 === 0 ? pal.hairRoot : "#D97706"),
        midCol: isB && stage >= 4 ? "#60A5FA" : pal.hairMid,
        tipCol: pal.hairTip,
        bloomCol: isB && stage >= 4 ? "#93C5FD" : pal.hairBloom
      }, t, pal, silhouette);
    }

    /* 2B. Phoenix Ribbon Tail Plumes (Branch A) OR Lion-Griffin Tail (Branch B) */
    if (stage >= 4 && isB) {
      var lwag = Math.sin(t * 2.5) * 11;
      ctx.strokeStyle = silhouette ? "rgba(18,28,56,0.92)" : pal.accent;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx - 46, bodyY + 34);
      ctx.bezierCurveTo(hx - 96, bodyY + 38, hx - 124, bodyY - 4 + lwag, hx - 114, bodyY - 40 + lwag);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(hx - 114, bodyY - 48 + lwag, 14, 10, -0.5, 0, TWO_PI);
      fillCelShape(ctx, hx - 128, bodyY - 58 + lwag, hx - 98, bodyY - 38 + lwag, pal.accentBright, pal.accent, pal.accentDeep, pal.ink, 2.2, silhouette, pal.rim);
    } else {
      var pCount = stage >= 5 ? 4 : stage === 4 ? 3 : stage === 3 ? 2 : 1;
      for (var p = 0; p < pCount; p++) {
        drawFlowingHairStrand(ctx, {
          x: hx - 34,
          y: bodyY + 30 + p * 8,
          len: (stage >= 4 ? 116 : 66) + p * 12,
          dirX: -0.84,
          dirY: 0.42 - p * 0.14,
          width: stage >= 4 ? 22 : 18,
          amp: 11,
          arch: 12,
          droop: 10,
          speed: 2.3 + p * 0.2,
          phase: 1.2 + p * 0.8,
          segs: 12,
          rootCol: pal.bodyMid,
          midCol: stage >= 4 ? "#F97316" : pal.accent,
          tipCol: pal.accentBright,
          bloomCol: "#FDE047"
        }, t, pal, silhouette);
      }
    }

    /* 2C. Layered Feathered Wings (Attached at torso shoulders) */
    var wingSpan = stage === 1 ? 58 : stage === 2 ? 94 : stage === 3 ? 128 : stage === 4 ? 148 : 160;
    var wingY = bodyY - bodyRy * 0.34;
    ctx.save();
    ctx.translate(hx - 28, wingY);
    ctx.rotate(wingFlap);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wingSpan * 0.42, -wingSpan * 0.6, -wingSpan * 0.96, -wingSpan * 0.4, -wingSpan, 14);
    ctx.bezierCurveTo(-wingSpan * 0.78, 12, -wingSpan * 0.56, 26, -wingSpan * 0.66, 48);
    ctx.bezierCurveTo(-wingSpan * 0.42, 34, -wingSpan * 0.2, 42, -4, 38);
    ctx.closePath();
    fillCelShape(
      ctx, -wingSpan, -wingSpan * 0.5, 0, 48,
      isB && stage >= 4 ? "#E0F2FE" : (stage >= 4 ? "#FEF08A" : pal.wingTop),
      isB && stage >= 4 ? "#38BDF8" : pal.wingMid,
      stage >= 4 && !isB ? "#F97316" : pal.bodyBot,
      pal.ink, lw, silhouette, pal.rim
    );
    ctx.restore();

    ctx.save();
    ctx.translate(hx + 22, wingY - 2);
    ctx.rotate(-wingFlap);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(wingSpan * 0.36, -wingSpan * 0.54, wingSpan * 0.82, -wingSpan * 0.34, wingSpan * 0.8, 16);
    ctx.bezierCurveTo(wingSpan * 0.56, 16, wingSpan * 0.36, 30, 8, 36);
    ctx.closePath();
    fillCelShape(
      ctx, 0, -wingSpan * 0.5, wingSpan * 0.82, 36,
      isB && stage >= 4 ? "#BAE6FD" : pal.wingTop,
      isB && stage >= 4 ? "#2563EB" : pal.wingMid,
      pal.bodyBot,
      pal.ink, lw * 0.9, silhouette, pal.rim
    );
    ctx.restore();

    /* 2D. Plump Owl-Griffin Torso + Clipped Warm Cream Chest Plumage */
    ctx.beginPath();
    ctx.ellipse(hx - 10, bodyY, bodyRx, bodyRy, 0.08, 0, TWO_PI);
    fillCelShape(ctx, hx - bodyRx, bodyY - bodyRy, hx + bodyRx, bodyY + bodyRy, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(hx + 4, bodyY + 6, bodyRx * 0.68, bodyRy * 0.74, 0.05, 0, TWO_PI);
      var chG = ctx.createLinearGradient(hx, bodyY - bodyRy * 0.5, hx, bodyY + bodyRy * 0.7);
      chG.addColorStop(0, pal.belly);
      chG.addColorStop(1, pal.bellyShade);
      ctx.fillStyle = chG;
      ctx.fill();

      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      for (var c = 0; c < 3; c++) {
        var cy = bodyY - 12 + c * 16;
        ctx.beginPath();
        ctx.moveTo(hx - 8, cy - 3);
        ctx.quadraticCurveTo(hx + 4, cy + 6, hx + 16, cy - 3);
        ctx.stroke();
      }
      ctx.restore();
    }

    /* 2E. Grounded Golden Raptor Talons */
    var footY = bodyY + bodyRy - 4;
    for (var f = 0; f < 2; f++) {
      var fx = hx - 22 + f * 34;
      ctx.beginPath();
      ctx.moveTo(fx - 12, footY + 12);
      ctx.quadraticCurveTo(fx - 4, footY - 4, fx + 4, footY + 12);
      ctx.quadraticCurveTo(fx + 10, footY - 2, fx + 15, footY + 11);
      ctx.quadraticCurveTo(fx, footY + 18, fx - 12, footY + 12);
      ctx.closePath();
      fillCelShape(ctx, fx - 12, footY, fx + 14, footY + 16, pal.accentBright, pal.accent, pal.accentDeep, pal.ink, 2.2, silhouette, pal.rim);
    }

    /* 2F. Golden Laurel-Leaf Feather Ear-Tufts */
    var tuftSway = Math.sin(t * 2.4) * 3;
    ctx.beginPath();
    ctx.moveTo(hx - headR * 0.62, hy - headR * 0.54);
    ctx.bezierCurveTo(hx - headR * 1.44, hy - headR * 1.2 + tuftSway, hx - headR * 1.2, hy - headR * 0.45, hx - headR * 0.3, hy - headR * 0.85);
    ctx.closePath();
    fillCelShape(ctx, hx - headR * 1.4, hy - headR * 1.2, hx - headR * 0.3, hy - headR * 0.5, pal.accentBright, pal.accent, pal.bodyMid, pal.ink, 2.2, silhouette, pal.rim);

    ctx.beginPath();
    ctx.moveTo(hx + headR * 0.42, hy - headR * 0.72);
    ctx.bezierCurveTo(hx + headR * 1.22, hy - headR * 1.28 - tuftSway, hx + headR * 1.18, hy - headR * 0.48, hx + headR * 0.68, hy - headR * 0.44);
    ctx.closePath();
    fillCelShape(ctx, hx + headR * 0.4, hy - headR * 1.2, hx + headR * 1.2, hy - headR * 0.4, pal.accentBright, pal.accent, pal.bodyMid, pal.ink, 2.2, silhouette, pal.rim);

    /* 2G. Owl-Griffin Head + Soft Heart-Shaped Cream Facial Disc */
    ctx.beginPath();
    ctx.ellipse(hx, hy, headR * 1.04, headR * 0.94, 0, 0, TWO_PI);
    fillCelShape(ctx, hx - headR, hy - headR, hx + headR, hy + headR, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      ctx.moveTo(hx + 6, hy - headR * 0.32);
      ctx.bezierCurveTo(hx - headR * 0.52, hy - headR * 0.78, hx - headR * 0.92, hy + headR * 0.12, hx + 8, hy + headR * 0.74);
      ctx.bezierCurveTo(hx + headR * 0.96, hy + headR * 0.14, hx + headR * 0.66, hy - headR * 0.74, hx + 6, hy - headR * 0.32);
      ctx.closePath();
      ctx.fillStyle = pal.belly;
      ctx.fill();
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.65;
      ctx.stroke();
      ctx.restore();
    }

    drawForelockBangs(ctx, hx, hy, headR, headR * 0.94, t, pal, silhouette, { count: 3, width: 10 });

    var eyeS = stage === 1 ? 1.0 : stage === 2 ? 0.92 : stage === 3 ? 0.86 : 0.82;
    var eyeL = { x: hx - headR * 0.3, y: hy + 3, s: eyeS };
    var eyeR = { x: hx + headR * 0.46, y: hy + 2, s: eyeS * 0.9 };
    var flaming = !silhouette && (stage >= 5 || (state.equipped && state.equipped.aura === "au-flaming-eyes"));
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, stage, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, stage, state, flaming, true);

      ctx.beginPath();
      ctx.moveTo(hx + 4, hy + 11);
      ctx.lineTo(hx + 18, hy + 15);
      ctx.quadraticCurveTo(hx + 10, hy + 28, hx + 2, hy + 22);
      ctx.closePath();
      fillCelShape(ctx, hx + 2, hy + 11, hx + 18, hy + 26, pal.accentBright, pal.accent, pal.accentDeep, pal.ink, 2.1, false, pal.rim);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: hx, y: hy - headR * 0.92 + bob, s: eyeS },
      neck: { x: hx - 4, y: hy + headR + 6 + bob, s: 0.92 }
    };
  }

  /* 3. WORLD_EARLY — CINDER-FENNEC (Celestial Kitsune & Thunder-Kirin) */
  function drawSpeciesWorldEarly(ctx, stage, branch, pal, t, state, silhouette) {
    var isB = branch === "B";
    var lw = 2.6;
    var bob = Math.sin(t * 2.2 + 0.9) * (stage >= 5 ? 5.5 : 3.0);
    ctx.save();
    ctx.translate(0, bob);

    var headR = stage === 1 ? 39 : stage === 2 ? 36 : stage === 3 ? 34 : 33;
    var hx = stage === 1 ? 222 : stage === 2 ? 228 : stage === 3 ? 234 : 238;
    var hy = stage === 1 ? 204 : stage === 2 ? 184 : stage === 3 ? 166 : stage === 4 ? 152 : 144;
    var bodyX = hx - 22;
    var bodyY = stage === 1 ? 274 : stage === 2 ? 264 : stage === 3 ? 256 : 250;

    /* 3A. 1 -> 7 Fanned Lantern-Fire Kitsune Tails (OR Storm-Silk Kirin Tail on Branch B) */
    var tailCount = (isB && stage >= 4) ? 2 : (stage === 1 ? 1 : stage === 2 ? 2 : stage === 3 ? 3 : stage === 4 ? 5 : 7);
    for (var tc = 0; tc < tailCount; tc++) {
      var tf = tailCount === 1 ? 0.5 : tc / (tailCount - 1);
      var spreadAngle = lerp(-0.55, 0.45, tf);
      var tLen = (stage === 1 ? 96 : stage === 2 ? 114 : stage === 3 ? 132 : 152) * (1.0 - Math.abs(tf - 0.45) * 0.16);
      drawFlowingHairStrand(ctx, {
        x: bodyX - 24,
        y: bodyY + 26 - tf * 18,
        len: tLen,
        dirX: -Math.cos(spreadAngle) * 0.94,
        dirY: Math.sin(spreadAngle) * 0.72 - 0.34,
        width: (stage === 1 ? 34 : stage >= 4 ? 25 : 28),
        amp: 13 + tc * 1.0,
        arch: -24 + tf * 22,
        droop: 4,
        speed: 2.3 + tc * 0.15,
        phase: tc * 0.75,
        segs: 13,
        rootCol: isB && stage >= 4 ? "#1E3A8A" : pal.bodyMid,
        midCol: isB && stage >= 4 ? "#2DD4BF" : pal.accent,
        tipCol: isB && stage >= 4 ? "#CFFAFE" : "#FFFBEB",
        bloomCol: isB && stage >= 4 ? "#5EEAD4" : "#FDE047"
      }, t, pal, silhouette);
    }

    /* 3B. Flowing Apricot-to-Starlight Spirit Mane */
    var maneCount = stage === 1 ? 4 : stage === 2 ? 5 : stage === 3 ? 6 : 7;
    for (var m = 0; m < maneCount; m++) {
      var mf = m / Math.max(1, maneCount - 1);
      drawFlowingHairStrand(ctx, {
        x: hx - headR * 0.56 - mf * 8,
        y: hy - headR * 0.44 + mf * 28,
        len: (stage >= 4 ? 136 : 92) * (1.06 - mf * 0.18),
        dirX: -0.95,
        dirY: -0.32 + mf * 0.36,
        width: (stage >= 4 ? 22 : 18),
        amp: 13 + m * 1.2,
        arch: -18 + mf * 14,
        speed: 2.7 + m * 0.14,
        phase: 0.4 + m * 0.6,
        segs: 12,
        rootCol: isB && stage >= 4 ? "#0D9488" : pal.hairRoot,
        midCol: isB && stage >= 4 ? "#5EEAD4" : pal.hairMid,
        tipCol: pal.hairTip,
        bloomCol: isB && stage >= 4 ? "#99F6E4" : pal.hairBloom
      }, t, pal, silhouette);
    }

    /* 3C. Sleek Seated Fox / Kirin Torso + Plush Cream Chest Ruff */
    ctx.beginPath();
    ctx.moveTo(bodyX - 40, bodyY + 52);
    ctx.bezierCurveTo(bodyX - 54, bodyY - 4, bodyX - 24, bodyY - 56, hx - 12, hy + 26);
    ctx.lineTo(hx + 18, hy + 30);
    ctx.bezierCurveTo(bodyX + 54, bodyY - 6, bodyX + 48, bodyY + 54, bodyX + 26, bodyY + 60);
    ctx.closePath();
    fillCelShape(
      ctx, bodyX - 44, bodyY - 50, bodyX + 44, bodyY + 60,
      isB && stage >= 4 ? "#38BDF8" : pal.bodyTop,
      isB && stage >= 4 ? "#1E40AF" : pal.bodyMid,
      pal.bodyBot, pal.ink, lw, silhouette, pal.rim
    );

    ctx.beginPath();
    ctx.moveTo(hx - 24, hy + 26);
    ctx.bezierCurveTo(hx - 34, hy + 52, hx - 10, hy + 72, hx + 8, hy + 68);
    ctx.bezierCurveTo(hx + 32, hy + 62, hx + 32, hy + 38, hx + 18, hy + 24);
    ctx.closePath();
    fillCelShape(ctx, hx - 26, hy + 24, hx + 28, hy + 70, pal.belly, pal.belly, pal.bellyShade, pal.ink, 2.1, silhouette, pal.rim);

    var pY = bodyY + 58;
    for (var fp = 0; fp < 2; fp++) {
      var fx = bodyX - 18 + fp * 40;
      ctx.beginPath();
      ctx.ellipse(fx, pY, 16, 10, 0, 0, TWO_PI);
      fillCelShape(ctx, fx - 14, pY - 10, fx + 14, pY + 10, pal.belly, pal.accent, pal.bodyBot, pal.ink, 2.2, silhouette, pal.rim);
    }

    /* 3D. Oversized Velvety Fennec Ears + Kirin Thunder Antlers (4B/5B) */
    var earLen = stage === 1 ? 62 : stage === 2 ? 58 : 52;
    var eTwitch = Math.sin(t * 2.2) * 2.8;
    ctx.beginPath();
    ctx.moveTo(hx - headR * 0.65, hy - headR * 0.42);
    ctx.bezierCurveTo(hx - headR * 1.62, hy - headR - earLen * 0.68 + eTwitch, hx - headR * 0.88, hy - headR - earLen * 0.8, hx - headR * 0.14, hy - headR * 0.86);
    ctx.closePath();
    fillCelShape(ctx, hx - headR * 1.5, hy - headR - earLen, hx - headR * 0.1, hy - headR * 0.4, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      ctx.beginPath();
      ctx.moveTo(hx - headR * 0.56, hy - headR * 0.52);
      ctx.quadraticCurveTo(hx - headR * 1.24, hy - headR - earLen * 0.48 + eTwitch, hx - headR * 0.3, hy - headR * 0.78);
      ctx.closePath();
      ctx.fillStyle = pal.bellyShade;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(hx + headR * 0.28, hy - headR * 0.78);
    ctx.bezierCurveTo(hx + headR * 0.94, hy - headR - earLen * 0.72 - eTwitch, hx + headR * 1.52, hy - headR - earLen * 0.42, hx + headR * 0.74, hy - headR * 0.26);
    ctx.closePath();
    fillCelShape(ctx, hx + headR * 0.2, hy - headR - earLen, hx + headR * 1.5, hy - headR * 0.2, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      ctx.beginPath();
      ctx.moveTo(hx + headR * 0.42, hy - headR * 0.72);
      ctx.quadraticCurveTo(hx + headR * 1.12, hy - headR - earLen * 0.42 - eTwitch, hx + headR * 0.68, hy - headR * 0.38);
      ctx.closePath();
      ctx.fillStyle = pal.bellyShade;
      ctx.fill();
    }

    if (isB && stage >= 4) {
      ctx.strokeStyle = silhouette ? pal.rim : "#5EEAD4";
      ctx.lineWidth = stage === 5 ? 5.5 : 4.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx - 8, hy - headR * 0.84);
      ctx.bezierCurveTo(hx - 22, hy - headR - 40, hx + 6, hy - headR - 64, hx + 26, hy - headR - 54);
      ctx.moveTo(hx + 12, hy - headR * 0.86);
      ctx.bezierCurveTo(hx + 32, hy - headR - 38, hx + 54, hy - headR - 58, hx + 68, hy - headR - 38);
      ctx.stroke();
    }

    /* 3E. Soft-Cheeked Fox Head */
    ctx.beginPath();
    ctx.moveTo(hx - headR * 0.94, hy + 2);
    ctx.bezierCurveTo(hx - headR * 0.94, hy - headR * 1.04, hx + headR * 0.88, hy - headR * 1.04, hx + headR * 1.04, hy - 4);
    ctx.bezierCurveTo(hx + headR * 1.24, hy + 14, hx + headR * 1.06, hy + headR * 0.84, hx + 12, hy + headR * 0.92);
    ctx.bezierCurveTo(hx - headR * 0.68, hy + headR * 0.92, hx - headR * 0.96, hy + headR * 0.48, hx - headR * 0.94, hy + 2);
    ctx.closePath();
    fillCelShape(
      ctx, hx - headR, hy - headR, hx + headR, hy + headR,
      isB && stage >= 4 ? "#60A5FA" : pal.bodyTop,
      isB && stage >= 4 ? "#2563EB" : pal.bodyMid,
      pal.bodyBot, pal.ink, lw, silhouette, pal.rim
    );

    if (!silhouette) {
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(hx + headR * 0.28, hy + headR * 0.54, headR * 0.74, headR * 0.42, -0.05, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = pal.ink;
      ctx.beginPath(); ctx.ellipse(hx + headR * 0.76, hy + 14, 4.5, 3.2, 0, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx + headR * 0.46, hy + 22);
      ctx.quadraticCurveTo(hx + headR * 0.62, hy + 28, hx + headR * 0.74, hy + 21);
      ctx.quadraticCurveTo(hx + headR * 0.86, hy + 28, hx + headR * 0.96, hy + 20);
      ctx.stroke();
    }

    drawForelockBangs(ctx, hx, hy, headR, headR * 0.94, t, pal, silhouette, { count: 3, width: 10 });

    var eyeS = stage === 1 ? 1.0 : stage === 2 ? 0.92 : stage === 3 ? 0.86 : 0.82;
    var eyeL = { x: hx - headR * 0.22, y: hy + 3, s: eyeS };
    var eyeR = { x: hx + headR * 0.54, y: hy + 1, s: eyeS * 0.88 };
    var flaming = !silhouette && (stage >= 5 || (state.equipped && state.equipped.aura === "au-flaming-eyes"));
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, stage, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, stage, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: hx, y: hy - headR * 0.95 + bob, s: eyeS },
      neck: { x: hx - 2, y: hy + headR + 8 + bob, s: 0.92 }
    };
  }

  /* 4. WORLD_MODERN — QUILL-PIP (Sky-Sail Wyvern & Prismatic Dragon) */
  function drawSpeciesWorldModern(ctx, stage, branch, pal, t, state, silhouette) {
    var isB = branch === "B";
    var lw = 2.6;
    var bob = Math.sin(t * 2.4 + 1.4) * (stage >= 5 ? 5.5 : 3.2);
    var wingFlap = Math.sin(t * 2.6 + 0.5) * (stage >= 3 ? 0.13 : 0.08);
    ctx.save();
    ctx.translate(0, bob);

    var headR = stage === 1 ? 38 : stage === 2 ? 36 : stage === 3 ? 34 : 32;
    var hx = stage === 1 ? 228 : stage === 2 ? 236 : stage === 3 ? 242 : 246;
    var hy = stage === 1 ? 200 : stage === 2 ? 178 : stage === 3 ? 160 : stage === 4 ? 148 : 138;
    var torsoX = 196;
    var torsoY = stage === 1 ? 270 : stage === 2 ? 262 : 254;

    /* 4A. Translucent Opal/Cyan Sail-Wings with Glowing Golden Ribs */
    var span = stage === 1 ? 74 : stage === 2 ? 108 : stage === 3 ? 136 : stage === 4 ? 152 : 162;
    var wAnchorY = torsoY - 24;
    ctx.save();
    ctx.translate(torsoX - 18, wAnchorY);
    ctx.rotate(wingFlap);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-span * 0.36, -span * 0.84, -span * 0.94, -span * 0.74, -span, -8);
    ctx.bezierCurveTo(-span * 0.74, -4, -span * 0.52, 14, -span * 0.62, 42);
    ctx.bezierCurveTo(-span * 0.34, 24, -span * 0.14, 28, 4, 26);
    ctx.closePath();
    if (!silhouette) ctx.globalAlpha = 0.88;
    fillCelShape(
      ctx, -span, -span * 0.7, 0, 40,
      isB && stage >= 4 ? "#FEF08A" : pal.wingTop,
      isB && stage >= 4 ? "#FB923C" : pal.wingMid,
      stage >= 4 && !isB ? "#F472B6" : "#1D4ED8",
      pal.ink, lw, silhouette, pal.rim
    );
    ctx.globalAlpha = 1;
    if (!silhouette) {
      ctx.strokeStyle = pal.accentBright;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 2); ctx.quadraticCurveTo(-span * 0.52, -span * 0.4, -span * 0.9, -10);
      ctx.moveTo(0, 8); ctx.quadraticCurveTo(-span * 0.44, -span * 0.08, -span * 0.6, 34);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.translate(torsoX + 24, wAnchorY - 4);
    ctx.rotate(-wingFlap);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(span * 0.32, -span * 0.72, span * 0.78, -span * 0.5, span * 0.74, 8);
    ctx.bezierCurveTo(span * 0.5, 12, span * 0.28, 22, 6, 26);
    ctx.closePath();
    if (!silhouette) ctx.globalAlpha = 0.8;
    fillCelShape(ctx, 0, -span * 0.6, span * 0.76, 26, pal.wingTop, pal.wingMid, "#1D4ED8", pal.ink, lw * 0.85, silhouette, pal.rim);
    ctx.globalAlpha = 1;
    ctx.restore();

    /* 4B. Flowing Iridescent Aurora-Silk Mane */
    var maneCount = stage === 1 ? 4 : stage === 2 ? 5 : stage === 3 ? 6 : stage === 4 ? 7 : 8;
    for (var m = 0; m < maneCount; m++) {
      var mf = m / Math.max(1, maneCount - 1);
      drawFlowingHairStrand(ctx, {
        x: hx - headR * 0.58 - mf * 10,
        y: hy - headR * 0.52 + mf * 34,
        len: (stage >= 4 ? 144 : 96) * (1.05 - mf * 0.16),
        dirX: -0.94,
        dirY: -0.3 + mf * 0.4,
        width: (stage >= 4 ? 22 : 18),
        amp: 15 + m * 1.2,
        arch: -20 + mf * 16,
        speed: 2.9 + m * 0.13,
        phase: 0.7 + m * 0.64,
        segs: 13
      }, t, pal, silhouette);
    }

    /* 4C. Ribbon Tail Ending in Crystalline Prism Fin */
    var tailWag = Math.sin(t * 2.6) * 11;
    ctx.beginPath();
    ctx.moveTo(torsoX - 30, torsoY + 32);
    ctx.bezierCurveTo(torsoX - 86, torsoY + 52, torsoX - 130, torsoY + 8 + tailWag, torsoX - 116, torsoY - 36 + tailWag);
    ctx.bezierCurveTo(torsoX - 100, torsoY + 4 + tailWag * 0.5, torsoX - 66, torsoY + 26, torsoX - 24, torsoY + 18);
    ctx.closePath();
    fillCelShape(ctx, torsoX - 130, torsoY - 40, torsoX - 20, torsoY + 50, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    ctx.save();
    ctx.translate(torsoX - 120, torsoY - 42 + tailWag);
    ctx.rotate(-0.45 + tailWag * 0.015);
    drawDiamond(ctx, 0, 0, 12, 22);
    fillCelShape(ctx, -12, -22, 12, 22, "#FFFFFF", pal.hairMid, pal.hairTip, pal.ink, 2.2, silhouette, pal.rim);
    ctx.restore();

    /* 4D. Sinuous Wyvern Neck & Torso + Clipped Ribbed Ice-Blue Underbelly */
    ctx.beginPath();
    ctx.moveTo(torsoX - 38, torsoY + 48);
    ctx.bezierCurveTo(torsoX - 46, torsoY - 10, hx - 30, hy + 46, hx - 16, hy + 14);
    ctx.lineTo(hx + 16, hy + 18);
    ctx.bezierCurveTo(hx + 18, hy + 68, torsoX + 54, torsoY + 2, torsoX + 38, torsoY + 54);
    ctx.quadraticCurveTo(torsoX, torsoY + 74, torsoX - 38, torsoY + 48);
    ctx.closePath();
    fillCelShape(ctx, torsoX - 40, hy + 14, torsoX + 46, torsoY + 72, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(torsoX + 10, torsoY + 14, 24, 38, -0.14, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.fill();
      ctx.restore();
    }

    var fy = torsoY + 60;
    for (var f = 0; f < 2; f++) {
      var fx = torsoX - 16 + f * 38;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 17, 10, 0.08, 0, TWO_PI);
      fillCelShape(ctx, fx - 16, fy - 10, fx + 16, fy + 10, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, 2.3, silhouette, pal.rim);
    }

    /* 4E. Swept Pearl Dragon Horns */
    var hornLen = stage === 1 ? 24 : stage === 2 ? 32 : 42;
    ctx.beginPath();
    ctx.moveTo(hx - 14, hy - headR * 0.78);
    ctx.quadraticCurveTo(hx - 30, hy - headR - hornLen * 0.68, hx - 46, hy - headR - hornLen * 0.52);
    ctx.quadraticCurveTo(hx - 24, hy - headR * 0.9, hx - 4, hy - headR * 0.86);
    ctx.closePath();
    fillCelShape(ctx, hx - 48, hy - headR - hornLen, hx, hy - headR, "#FFFFFF", pal.rim, pal.accent, pal.ink, 2.1, silhouette, pal.rim);

    ctx.beginPath();
    ctx.moveTo(hx + 8, hy - headR * 0.86);
    ctx.quadraticCurveTo(hx + 2, hy - headR - hornLen * 0.78, hx - 16, hy - headR - hornLen * 0.82);
    ctx.quadraticCurveTo(hx + 4, hy - headR * 1.0, hx + 18, hy - headR * 0.82);
    ctx.closePath();
    fillCelShape(ctx, hx - 16, hy - headR - hornLen, hx + 18, hy - headR, "#FFFFFF", pal.rim, pal.accent, pal.ink, 2.1, silhouette, pal.rim);

    /* 4F. Expressive Wyvern Dragon Head */
    ctx.beginPath();
    ctx.moveTo(hx - headR * 0.94, hy + 2);
    ctx.bezierCurveTo(hx - headR * 0.94, hy - headR * 1.05, hx + headR * 0.88, hy - headR * 1.05, hx + headR * 1.12, hy - 4);
    ctx.bezierCurveTo(hx + headR * 1.28, hy + 14, hx + headR * 1.08, hy + headR * 0.88, hx + 10, hy + headR * 0.92);
    ctx.bezierCurveTo(hx - headR * 0.7, hy + headR * 0.92, hx - headR * 0.96, hy + headR * 0.45, hx - headR * 0.94, hy + 2);
    ctx.closePath();
    fillCelShape(ctx, hx - headR, hy - headR, hx + headR, hy + headR, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx + headR * 0.36, hy + headR * 0.46);
      ctx.quadraticCurveTo(hx + headR * 0.68, hy + headR * 0.58, hx + headR * 0.95, hy + headR * 0.34);
      ctx.stroke();
    }

    drawForelockBangs(ctx, hx, hy, headR, headR * 0.94, t, pal, silhouette, { count: 3, width: 10 });

    var eyeS = stage === 1 ? 1.0 : stage === 2 ? 0.92 : stage === 3 ? 0.86 : 0.82;
    var eyeL = { x: hx - headR * 0.22, y: hy + 3, s: eyeS };
    var eyeR = { x: hx + headR * 0.56, y: hy + 1, s: eyeS * 0.88 };
    var flaming = !silhouette && (stage >= 5 || (state.equipped && state.equipped.aura === "au-flaming-eyes"));
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, stage, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, stage, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: hx, y: hy - headR * 0.95 + bob, s: eyeS },
      neck: { x: hx - 8, y: hy + headR + 8 + bob, s: 0.9 }
    };
  }

  /* 5. US_CONFLICT — EMBER-FAWN (Forest-Spirit Dragon-Stag) */
  function drawSpeciesUsConflict(ctx, stage, branch, pal, t, state, silhouette) {
    var isB = branch === "B";
    var lw = 2.6;
    var bob = Math.sin(t * 2.0 + 1.8) * (stage >= 5 ? 5.0 : 2.8);
    ctx.save();
    ctx.translate(0, bob);

    /* Generous headroom so Stage 4/5 antlers + blossoms + hearth-lantern never clip y=0 */
    var headR = stage === 1 ? 38 : stage === 2 ? 36 : stage === 3 ? 34 : 33;
    var hx = stage === 1 ? 226 : stage === 2 ? 232 : stage === 3 ? 238 : 240;
    var hy = stage === 1 ? 204 : stage === 2 ? 184 : stage === 3 ? 168 : stage === 4 ? 156 : 148;
    var hipX = 166;
    var hipY = stage === 1 ? 270 : 260;

    /* 5A. Branch B Dove-Crowned Peacemaker Luminous Spirit Plume Wings */
    if (isB && stage >= 4) {
      var flap = Math.sin(t * 2.2) * 0.1;
      ctx.save();
      ctx.translate(hipX + 18, hipY - 22);
      ctx.rotate(flap);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-52, -92, -130, -84, -134, -10);
      ctx.bezierCurveTo(-98, -12, -70, 6, -80, 32);
      ctx.bezierCurveTo(-46, 16, -20, 18, 6, 14);
      ctx.closePath();
      fillCelShape(ctx, -132, -88, 6, 30, "#FFFFFF", "#DCFCE7", "#4ADE80", pal.ink, lw * 0.85, silhouette, pal.rim);
      ctx.restore();
    }

    /* 5B. Flowing Emerald-to-Liquid-Gold Spirit Mane */
    var maneCount = stage === 1 ? 4 : stage === 2 ? 5 : stage === 3 ? 6 : stage === 4 ? 7 : 8;
    for (var m = 0; m < maneCount; m++) {
      var mf = m / Math.max(1, maneCount - 1);
      drawFlowingHairStrand(ctx, {
        x: hx - headR * 0.56 - mf * 8,
        y: hy - headR * 0.44 + mf * 34,
        len: (stage >= 4 ? 138 : 92) * (1.06 - mf * 0.18),
        dirX: -0.95,
        dirY: -0.26 + mf * 0.4,
        width: (stage >= 4 ? 22 : 18),
        amp: 14 + m * 1.1,
        arch: -18 + mf * 16,
        speed: 2.4 + m * 0.13,
        phase: 0.9 + m * 0.62,
        segs: 13
      }, t, pal, silhouette);
    }

    /* 5C. Ethereal Deer Tail */
    drawFlowingHairStrand(ctx, {
      x: hipX - 38,
      y: hipY + 4,
      len: stage >= 4 ? 92 : 48,
      dirX: -0.88,
      dirY: -0.35,
      width: stage >= 4 ? 20 : 18,
      amp: 10,
      arch: -14,
      speed: 2.2,
      phase: 1.5,
      segs: 10,
      rootCol: pal.belly,
      midCol: pal.hairMid,
      tipCol: pal.hairTip,
      bloomCol: pal.hairBloom
    }, t, pal, silhouette);

    /* 5D. Graceful Forest-Spirit Deer Legs & Hooves */
    var hoofY = 338;
    var legs = [
      { x: hipX - 24, y: hipY + 24, w: 12 },
      { x: hipX + 4, y: hipY + 26, w: 11 },
      { x: hipX + 44, y: hipY + 22, w: 12 },
      { x: hipX + 64, y: hipY + 20, w: 11 }
    ];
    for (var l = 0; l < legs.length; l++) {
      var lg = legs[l];
      ctx.beginPath();
      ctx.moveTo(lg.x - lg.w * 0.55, lg.y);
      ctx.lineTo(lg.x - lg.w * 0.35, hoofY);
      ctx.lineTo(lg.x + lg.w * 0.4, hoofY);
      ctx.lineTo(lg.x + lg.w * 0.55, lg.y);
      ctx.closePath();
      fillCelShape(ctx, lg.x - 8, lg.y, lg.x + 8, hoofY, pal.bodyMid, pal.bodyBot, pal.ink, pal.ink, 2.1, silhouette, pal.rim);
      if (!silhouette) {
        ctx.fillStyle = pal.accent;
        ctx.beginPath(); ctx.ellipse(lg.x, hoofY, 6.5, 4, 0, 0, TWO_PI); ctx.fill();
      }
    }

    /* 5E. Slender Fawn/Stag Torso + Clipped Chest Fleece & Golden Fawn Spots */
    ctx.beginPath();
    ctx.moveTo(hipX - 44, hipY + 12);
    ctx.bezierCurveTo(hipX - 42, hipY - 36, hipX + 26, hipY - 36, hx - 16, hy + 18);
    ctx.lineTo(hx + 14, hy + 22);
    ctx.bezierCurveTo(hx + 14, hy + 66, hipX + 78, hipY + 8, hipX + 66, hipY + 34);
    ctx.bezierCurveTo(hipX + 34, hipY + 46, hipX - 24, hipY + 46, hipX - 44, hipY + 12);
    ctx.closePath();
    fillCelShape(ctx, hipX - 40, hy + 16, hipX + 74, hipY + 44, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(hipX + 56, hipY + 6, 26, 30, 0.2, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.fill();

      ctx.fillStyle = pal.accentBright;
      var spots = [[-16, -2, 5], [-4, -10, 4.5], [10, -4, 5.2], [-8, 10, 4], [12, 10, 3.8]];
      for (var sp = 0; sp < spots.length; sp++) {
        ctx.beginPath();
        ctx.ellipse(hipX + spots[sp][0], hipY + spots[sp][1], spots[sp][2], spots[sp][2] * 0.75, 0.2, 0, TWO_PI);
        ctx.fill();
      }
      ctx.restore();
    }

    /* 5F. Branching Glowing Antlers (Cleanly Framed Inside Canvas Headroom!) */
    var antH = stage === 1 ? 24 : stage === 2 ? 42 : stage === 3 ? 58 : stage === 4 ? 70 : 78;
    ctx.save();
    ctx.strokeStyle = silhouette ? pal.rim : (isB && stage >= 4 ? "#FEF3C7" : pal.accent);
    ctx.lineWidth = stage === 1 ? 3.4 : stage >= 4 ? 5.2 : 4.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy - headR * 0.85);
    ctx.bezierCurveTo(hx - 32, hy - headR - antH * 0.52, hx - 50, hy - headR - antH * 0.84, hx - 30, hy - headR - antH);
    if (stage >= 2) {
      ctx.moveTo(hx - 28, hy - headR - antH * 0.48);
      ctx.lineTo(hx - 54, hy - headR - antH * 0.62);
    }
    if (stage >= 4) {
      ctx.moveTo(hx - 36, hy - headR - antH * 0.78);
      ctx.lineTo(hx - 14, hy - headR - antH * 1.04);
    }
    ctx.moveTo(hx + 14, hy - headR * 0.88);
    ctx.bezierCurveTo(hx + 34, hy - headR - antH * 0.52, hx + 54, hy - headR - antH * 0.82, hx + 38, hy - headR - antH * 0.96);
    if (stage >= 2) {
      ctx.moveTo(hx + 32, hy - headR - antH * 0.46);
      ctx.lineTo(hx + 58, hy - headR - antH * 0.58);
    }
    if (stage >= 4) {
      ctx.moveTo(hx + 42, hy - headR - antH * 0.76);
      ctx.lineTo(hx + 22, hy - headR - antH * 1.02);
    }
    ctx.stroke();

    if (!silhouette) {
      if (isB && stage >= 4) {
        var bls = [[-36, 0.72], [-20, 0.96], [38, 0.68], [24, 0.94], [4, 0.86]];
        for (var b = 0; b < bls.length; b++) {
          var bx = hx + bls[b][0];
          var by = hy - headR - antH * bls[b][1];
          ctx.fillStyle = "#4ADE80";
          ctx.beginPath(); ctx.ellipse(bx - 6, by + 2, 7, 3.6, -0.5, 0, TWO_PI); ctx.fill();
          ctx.fillStyle = "#FEF9C3";
          ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, TWO_PI); ctx.fill();
        }
      } else {
        var lBob = Math.sin(t * 2.8) * 3.2;
        var lx = hx + 4;
        var ly = hy - headR - antH * 0.64 + lBob;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        var lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, stage >= 4 ? 30 : 22);
        lg.addColorStop(0, "#FEF9C3");
        lg.addColorStop(0.5, "#FBBF24");
        lg.addColorStop(1, "rgba(251,191,36,0)");
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.arc(lx, ly, stage >= 4 ? 30 : 22, 0, TWO_PI); ctx.fill();
        ctx.restore();
        ctx.fillStyle = "#FDE047";
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 2;
        drawDiamond(ctx, lx, ly, stage >= 3 ? 9 : 6.5, stage >= 3 ? 13 : 9.5);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();

    /* 5G. Soft Leaf-Shaped Deer Ears */
    ctx.beginPath();
    ctx.ellipse(hx - headR * 0.92, hy - headR * 0.42, 18, 8.5, -0.42, 0, TWO_PI);
    fillCelShape(ctx, hx - headR - 18, hy - headR * 0.6, hx - headR * 0.6, hy - headR * 0.2, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, 2.2, silhouette, pal.rim);
    ctx.beginPath();
    ctx.ellipse(hx + headR * 0.78, hy - headR * 0.48, 16, 7.8, 0.36, 0, TWO_PI);
    fillCelShape(ctx, hx + headR * 0.5, hy - headR * 0.6, hx + headR + 16, hy - headR * 0.2, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, 2.2, silhouette, pal.rim);

    /* 5H. Gentle Tapered Forest-Fawn Head */
    ctx.beginPath();
    ctx.moveTo(hx - headR * 0.88, hy + 2);
    ctx.bezierCurveTo(hx - headR * 0.88, hy - headR * 1.04, hx + headR * 0.82, hy - headR * 1.02, hx + headR * 1.02, hy - 4);
    ctx.bezierCurveTo(hx + headR * 1.24, hy + 14, hx + headR * 1.06, hy + headR * 0.86, hx + 12, hy + headR * 0.92);
    ctx.bezierCurveTo(hx - headR * 0.62, hy + headR * 0.92, hx - headR * 0.88, hy + headR * 0.48, hx - headR * 0.88, hy + 2);
    ctx.closePath();
    fillCelShape(ctx, hx - headR, hy - headR, hx + headR, hy + headR, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.fillStyle = pal.ink;
      ctx.beginPath(); ctx.ellipse(hx + headR * 0.92, hy + 12, 4.6, 3.2, 0, 0, TWO_PI); ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx + headR * 0.42, hy + 22);
      ctx.quadraticCurveTo(hx + headR * 0.68, hy + 28, hx + headR * 0.92, hy + 20);
      ctx.stroke();
    }

    drawForelockBangs(ctx, hx, hy, headR, headR * 0.94, t, pal, silhouette, { count: 3, width: 10 });

    var eyeS = stage === 1 ? 1.0 : stage === 2 ? 0.92 : stage === 3 ? 0.86 : 0.82;
    var eyeL = { x: hx - headR * 0.22, y: hy + 3, s: eyeS };
    var eyeR = { x: hx + headR * 0.54, y: hy + 1, s: eyeS * 0.88 };
    var flaming = !silhouette && (stage >= 5 || (state.equipped && state.equipped.aura === "au-flaming-eyes"));
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, stage, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, stage, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: hx, y: hy - headR * 0.95 + bob, s: eyeS },
      neck: { x: hx - 6, y: hy + headR + 8 + bob, s: 0.9 }
    };
  }

  /* 6. ECON_INQUIRY — FACET-KIT (Crystal-Panther & Sphinx-Dragon) */
  function drawSpeciesEconInquiry(ctx, stage, branch, pal, t, state, silhouette) {
    var isB = branch === "B";
    var lw = 2.6;
    var bob = Math.sin(t * 2.2 + 2.3) * (stage >= 5 ? 5.5 : 3.0);
    var wingFlap = Math.sin(t * 2.5) * 0.12;
    ctx.save();
    ctx.translate(0, bob);

    var headR = stage === 1 ? 39 : stage === 2 ? 36 : stage === 3 ? 34 : 33;
    var hx = stage === 1 ? 218 : stage === 2 ? 224 : stage === 3 ? 230 : 234;
    var hy = stage === 1 ? 202 : stage === 2 ? 182 : stage === 3 ? 164 : stage === 4 ? 150 : 142;
    var bodyX = hx - 20;
    var bodyY = stage === 1 ? 274 : stage === 2 ? 264 : 254;

    /* 6A. Stage 1-3 Aera Winged Feline Wings | Stage 4B/5B Astral Sphinx Wings | Stage 4A/5A Crystal Halo */
    if (stage <= 3) {
      var aw = stage === 1 ? 66 : stage === 2 ? 78 : 94;
      var aFlap = Math.sin(t * 3.4) * 0.16;
      ctx.save();
      ctx.translate(bodyX - 18, bodyY - 22);
      ctx.rotate(aFlap);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-aw * 0.42, -aw * 0.72, -aw * 0.96, -aw * 0.44, -aw, 6);
      ctx.bezierCurveTo(-aw * 0.68, 12, -aw * 0.44, 24, -aw * 0.52, 36);
      ctx.bezierCurveTo(-aw * 0.24, 26, -aw * 0.08, 28, 6, 22);
      ctx.closePath();
      fillCelShape(ctx, -aw, -aw * 0.6, 6, 36, "#FFFFFF", pal.wingTop, pal.wingBot, pal.ink, lw * 0.9, silhouette, pal.rim);
      ctx.restore();

      ctx.save();
      ctx.translate(bodyX + 22, bodyY - 24);
      ctx.rotate(-aFlap);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(aw * 0.36, -aw * 0.62, aw * 0.78, -aw * 0.38, aw * 0.74, 10);
      ctx.bezierCurveTo(aw * 0.46, 16, aw * 0.24, 24, 4, 22);
      ctx.closePath();
      fillCelShape(ctx, 0, -aw * 0.55, aw * 0.76, 24, "#FFFFFF", pal.wingTop, pal.wingMid, pal.ink, lw * 0.85, silhouette, pal.rim);
      ctx.restore();
    } else if (stage >= 4 && isB) {
      var sp = stage === 5 ? 162 : 142;
      ctx.save();
      ctx.translate(bodyX - 10, bodyY - 26);
      ctx.rotate(wingFlap);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-sp * 0.4, -sp * 0.74, -sp * 0.94, -sp * 0.54, -sp, 10);
      ctx.bezierCurveTo(-sp * 0.72, 12, -sp * 0.5, 28, -sp * 0.62, 50);
      ctx.bezierCurveTo(-sp * 0.34, 34, -sp * 0.12, 38, 6, 32);
      ctx.closePath();
      fillCelShape(ctx, -sp, -sp * 0.6, 6, 48, "#ECFEFF", "#67E8F9", "#6D28D9", pal.ink, lw, silhouette, pal.rim);
      ctx.restore();

      ctx.save();
      ctx.translate(bodyX + 26, bodyY - 28);
      ctx.rotate(-wingFlap);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(sp * 0.36, -sp * 0.64, sp * 0.78, -sp * 0.44, sp * 0.74, 14);
      ctx.bezierCurveTo(sp * 0.48, 16, sp * 0.26, 28, 6, 30);
      ctx.closePath();
      fillCelShape(ctx, 0, -sp * 0.6, sp * 0.76, 30, "#ECFEFF", "#A855F7", "#3B0764", pal.ink, lw * 0.9, silhouette, pal.rim);
      ctx.restore();
    } else if (stage >= 4 && !isB && !silhouette) {
      ctx.save();
      ctx.translate(hx - 14, hy + 26);
      ctx.rotate(t * 0.35);
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 3.4;
      ctx.globalAlpha = 0.74;
      ctx.beginPath(); ctx.arc(0, 0, stage === 5 ? 110 : 94, 0, TWO_PI); ctx.stroke();
      for (var cr = 0; cr < 6; cr++) {
        var ca = (cr * TWO_PI) / 6;
        ctx.fillStyle = cr % 2 === 0 ? "#FEF08A" : "#E879F9";
        drawDiamond(ctx, Math.cos(ca) * (stage === 5 ? 110 : 94), Math.sin(ca) * (stage === 5 ? 110 : 94), 7, 13);
        ctx.fill();
      }
      ctx.restore();
    }

    /* 6B. Flowing Amethyst-to-Liquid-Gold Royal Mane (Extra-Lush Crystal Lion Mane on 4A/5A!) */
    var maneCount = (stage >= 4 && !isB) ? 8 : (stage === 1 ? 4 : stage === 2 ? 5 : stage === 3 ? 6 : 7);
    var maneLen = (stage >= 4 && !isB) ? 152 : (stage >= 4 ? 140 : stage === 3 ? 122 : 88);
    for (var m = 0; m < maneCount; m++) {
      var mf = m / Math.max(1, maneCount - 1);
      drawFlowingHairStrand(ctx, {
        x: hx - headR * 0.56 - mf * 8,
        y: hy - headR * 0.5 + mf * 36,
        len: maneLen * (1.06 - Math.abs(mf - 0.35) * 0.25),
        dirX: -0.94,
        dirY: -0.3 + mf * 0.42,
        width: (stage >= 4 && !isB ? 26 : 21) * (1.05 - mf * 0.2),
        amp: 14 + m * 1.1,
        arch: -20 + mf * 16,
        speed: 2.6 + m * 0.13,
        phase: 0.5 + m * 0.6,
        segs: 13,
        rootCol: (stage >= 4 && !isB && m % 2 === 1) ? "#D97706" : pal.hairRoot,
        midCol: (stage >= 4 && !isB && m % 2 === 1) ? "#FACC15" : pal.hairMid,
        tipCol: pal.hairTip,
        bloomCol: pal.hairBloom
      }, t, pal, silhouette);
    }

    /* 6C. Sweeping Feline Tail Ending in Faceted Crystal Prism Tip */
    var tw = Math.sin(t * 2.5) * 10;
    ctx.beginPath();
    ctx.moveTo(bodyX - 32, bodyY + 34);
    ctx.bezierCurveTo(bodyX - 94, bodyY + 46, bodyX - 130, bodyY - 4 + tw, bodyX - 112, bodyY - 46 + tw);
    ctx.bezierCurveTo(bodyX - 94, bodyY - 12 + tw * 0.5, bodyX - 66, bodyY + 22, bodyX - 24, bodyY + 18);
    ctx.closePath();
    fillCelShape(ctx, bodyX - 130, bodyY - 50, bodyX - 20, bodyY + 46, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    ctx.save();
    ctx.translate(bodyX - 114, bodyY - 54 + tw);
    ctx.rotate(-0.35);
    drawDiamond(ctx, 0, 0, 13, 21);
    fillCelShape(ctx, -13, -21, 13, 21, "#FEF9C3", pal.accent, "#E879F9", pal.ink, 2.2, silhouette, pal.rim);
    ctx.restore();

    /* 6D. Sleek Velvety Panther / Sphinx Torso + Clipped Chest & Glowing Crystal Prism */
    ctx.beginPath();
    ctx.moveTo(bodyX - 36, bodyY + 52);
    ctx.bezierCurveTo(bodyX - 48, bodyY - 4, bodyX - 20, bodyY - 56, hx - 12, hy + 24);
    ctx.lineTo(hx + 18, hy + 26);
    ctx.bezierCurveTo(bodyX + 52, bodyY - 6, bodyX + 46, bodyY + 52, bodyX + 26, bodyY + 58);
    ctx.closePath();
    fillCelShape(ctx, bodyX - 42, bodyY - 50, bodyX + 44, bodyY + 58, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(bodyX + 18, bodyY + 6, 22, 34, -0.06, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.globalAlpha = 0.86;
      ctx.fill();
      ctx.restore();

      drawDiamond(ctx, bodyX + 18, bodyY - 2, 11, 16);
      fillCelShape(ctx, bodyX + 8, bodyY - 18, bodyX + 28, bodyY + 14, "#FFFFFF", "#FACC15", "#E879F9", pal.ink, 2, false, pal.rim);
    }

    var pY = bodyY + 58;
    for (var p = 0; p < 2; p++) {
      var px = bodyX - 16 + p * 40;
      ctx.beginPath();
      ctx.ellipse(px, pY, 17, 10, 0, 0, TWO_PI);
      fillCelShape(ctx, px - 16, pY - 10, px + 16, pY + 10, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, 2.3, silhouette, pal.rim);
    }

    /* 6E. Pointed Tufted Lynx Ears + Floating Gold Crystals */
    var earH = stage === 1 ? 46 : 42;
    var cFloat = Math.sin(t * 3.0) * 3.2;
    ctx.beginPath();
    ctx.moveTo(hx - headR * 0.72, hy - headR * 0.48);
    ctx.lineTo(hx - headR * 1.16, hy - headR - earH * 0.6);
    ctx.lineTo(hx - headR * 0.16, hy - headR * 0.88);
    ctx.closePath();
    fillCelShape(ctx, hx - headR * 1.2, hy - headR - earH, hx, hy - headR * 0.4, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    ctx.beginPath();
    ctx.moveTo(hx + headR * 0.24, hy - headR * 0.84);
    ctx.lineTo(hx + headR * 1.06, hy - headR - earH * 0.5);
    ctx.lineTo(hx + headR * 0.78, hy - headR * 0.34);
    ctx.closePath();
    fillCelShape(ctx, hx + headR * 0.2, hy - headR - earH, hx + headR * 1.1, hy - headR * 0.3, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      drawDiamond(ctx, hx - headR * 1.2, hy - headR - earH * 0.74 + cFloat, 6.5, 10.5);
      fillCelShape(ctx, hx - headR * 1.3, hy - headR - earH, hx - headR * 1.1, hy - headR - earH * 0.5, "#FEF9C3", "#FACC15", "#D97706", pal.ink, 1.8, false, pal.rim);
      drawDiamond(ctx, hx + headR * 1.1, hy - headR - earH * 0.64 - cFloat, 6, 9.5);
      fillCelShape(ctx, hx + headR, hy - headR - earH, hx + headR * 1.2, hy - headR - earH * 0.4, "#FEF9C3", "#FACC15", "#D97706", pal.ink, 1.8, false, pal.rim);
    }

    /* 6F. Sculpted Crystal-Panther / Sphinx Head */
    ctx.beginPath();
    ctx.moveTo(hx - headR * 0.96, hy + 2);
    ctx.bezierCurveTo(hx - headR * 0.96, hy - headR * 1.06, hx + headR * 0.9, hy - headR * 1.04, hx + headR * 1.04, hy - 2);
    ctx.bezierCurveTo(hx + headR * 1.1, hy + headR * 0.78, hx + 16, hy + headR * 0.96, hx - 2, hy + headR * 0.96);
    ctx.bezierCurveTo(hx - headR * 0.76, hy + headR * 0.92, hx - headR * 0.96, hy + headR * 0.48, hx - headR * 0.96, hy + 2);
    ctx.closePath();
    fillCelShape(ctx, hx - headR, hy - headR, hx + headR, hy + headR, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(hx + headR * 0.22, hy + headR * 0.54, headR * 0.64, headR * 0.36, 0, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.globalAlpha = 0.86;
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "#E879F9";
      ctx.beginPath();
      ctx.moveTo(hx + 8, hy + 13); ctx.lineTo(hx + 18, hy + 13); ctx.lineTo(hx + 13, hy + 19); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx + 2, hy + 24);
      ctx.quadraticCurveTo(hx + 8, hy + 29, hx + 13, hy + 22);
      ctx.quadraticCurveTo(hx + 18, hy + 29, hx + 25, hy + 23);
      ctx.stroke();

      if (isB && stage >= 4) {
        drawDiamond(ctx, hx + 4, hy - headR * 0.56, 7, 10);
        fillCelShape(ctx, hx - 4, hy - headR * 0.7, hx + 12, hy - headR * 0.4, "#ECFEFF", "#38BDF8", "#FACC15", pal.ink, 1.8, false, pal.rim);
      }
    }

    drawForelockBangs(ctx, hx, hy, headR, headR * 0.94, t, pal, silhouette, { count: 3, width: 10 });

    var eyeS = stage === 1 ? 1.0 : stage === 2 ? 0.92 : stage === 3 ? 0.86 : 0.82;
    var eyeL = { x: hx - headR * 0.24, y: hy + 3, s: eyeS };
    var eyeR = { x: hx + headR * 0.52, y: hy + 2, s: eyeS * 0.9 };
    var flaming = !silhouette && (stage >= 5 || state.eclipse || (state.equipped && state.equipped.aura === "au-flaming-eyes"));
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, stage, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, stage, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: hx, y: hy - headR * 0.95 + bob, s: eyeS },
      neck: { x: hx - 4, y: hy + headR + 8 + bob, s: 0.92 }
    };
  }

  /* ========================================================================
     8B. 12 GATE-KEY MAGICAL SPIRIT SPECIES DRAWERS (SILVER, GOLD & ECLIPSE)
     ======================================================================== */

  /* S1. SKY_FELINE — AERA-PUFF (Winged Sky-Feline Familiar) */
  function drawSpiritSkyFeline(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.6;
    var bob = Math.sin(t * 2.8) * 7.5;
    var flap = Math.sin(t * 5.2) * 0.24;
    var hx = 204, hy = 176, hr = 48;
    ctx.save();
    ctx.translate(0, bob);

    /* Fluttering Angelic Aera Feathered Wings */
    for (var side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.translate(hx + side * 34, hy + 56);
      ctx.scale(side, 1);
      ctx.rotate(-0.18 + flap);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(36, -68, 96, -54, 102, -4);
      ctx.bezierCurveTo(78, 4, 66, 22, 74, 38);
      ctx.bezierCurveTo(46, 28, 22, 34, 2, 24);
      ctx.closePath();
      fillCelShape(ctx, 0, -64, 102, 38, pal.wingTop, pal.wingMid, pal.wingBot, pal.ink, lw, silhouette, pal.rim);
      ctx.restore();
    }

    /* Curled Happy Sky-Blue Tail with White Tip */
    var tw = Math.sin(t * 3.1) * 10;
    ctx.beginPath();
    ctx.moveTo(hx - 24, hy + 96);
    ctx.bezierCurveTo(hx - 90, hy + 104, hx - 116, hy + 50 + tw, hx - 88, hy + 24 + tw);
    ctx.bezierCurveTo(hx - 70, hy + 46 + tw * 0.5, hx - 58, hy + 82, hx - 16, hy + 80);
    ctx.closePath();
    fillCelShape(ctx, hx - 116, hy + 20, hx - 16, hy + 104, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      ctx.beginPath();
      ctx.arc(hx - 90, hy + 26 + tw, 11, 0, TWO_PI);
      fillCelShape(ctx, hx - 102, hy + 14 + tw, hx - 78, hy + 38 + tw, "#FFFFFF", pal.belly, pal.bellyShade, pal.ink, 2.0, false, pal.rim);
    }

    /* Chibi Feline Body + White Belly + Star Scarf */
    ctx.beginPath();
    ctx.ellipse(hx, hy + 72, 42, 46, 0, 0, TWO_PI);
    fillCelShape(ctx, hx - 42, hy + 26, hx + 42, hy + 118, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      ctx.beginPath();
      ctx.ellipse(hx + 2, hy + 76, 26, 30, 0, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.fill();
      /* Cheerful Floating Paws */
      ctx.beginPath();
      ctx.ellipse(hx - 26, hy + 112, 13, 10, -0.2, 0, TWO_PI);
      ctx.ellipse(hx + 28, hy + 112, 13, 10, 0.2, 0, TWO_PI);
      fillCelShape(ctx, hx - 40, hy + 100, hx + 42, hy + 124, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, 2.2, false, pal.rim);
      /* Golden Star Scarf Collar */
      ctx.beginPath();
      ctx.roundRect(hx - 32, hy + 36, 64, 15, 8);
      fillCelShape(ctx, hx - 32, hy + 36, hx + 32, hy + 51, pal.accentBright, pal.accent, pal.accentDeep, pal.ink, 2.0, false, pal.rim);
      ctx.fillStyle = "#FFFFFF";
      drawFourPointStar(ctx, hx, hy + 43, 7, 2.5, t * 0.6);
    }

    /* Pointed Cat Ears */
    ctx.beginPath();
    ctx.moveTo(hx - 38, hy - 22); ctx.lineTo(hx - 54, hy - 74); ctx.lineTo(hx - 6, hy - 42); ctx.closePath();
    fillCelShape(ctx, hx - 54, hy - 74, hx - 6, hy - 22, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    ctx.beginPath();
    ctx.moveTo(hx + 38, hy - 22); ctx.lineTo(hx + 54, hy - 74); ctx.lineTo(hx + 6, hy - 42); ctx.closePath();
    fillCelShape(ctx, hx + 6, hy - 74, hx + 54, hy - 22, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      ctx.fillStyle = "#FBCFE8";
      ctx.beginPath(); ctx.moveTo(hx - 36, hy - 28); ctx.lineTo(hx - 46, hy - 58); ctx.lineTo(hx - 16, hy - 38); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(hx + 36, hy - 28); ctx.lineTo(hx + 46, hy - 58); ctx.lineTo(hx + 16, hy - 38); ctx.closePath(); ctx.fill();
    }

    /* Round Chibi Cat Head */
    ctx.beginPath();
    ctx.ellipse(hx, hy, hr, hr * 0.9, 0, 0, TWO_PI);
    fillCelShape(ctx, hx - hr, hy - hr, hx + hr, hy + hr, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      ctx.beginPath();
      ctx.ellipse(hx, hy + 18, 28, 16, 0, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.fill();
      ctx.fillStyle = "#FB7185";
      ctx.beginPath(); ctx.moveTo(hx - 5, hy + 10); ctx.lineTo(hx + 5, hy + 10); ctx.lineTo(hx, hy + 16); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.2; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(hx - 12, hy + 21); ctx.quadraticCurveTo(hx - 5, hy + 27, hx, hy + 19);
      ctx.quadraticCurveTo(hx + 5, hy + 27, hx + 12, hy + 21); ctx.stroke();
    }

    var eyeL = { x: hx - 20, y: hy - 2, s: 1.04 };
    var eyeR = { x: hx + 20, y: hy - 2, s: 1.04 };
    var flaming = !silhouette && Boolean(state.eclipse);
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 3, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 3, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: hx, y: hy - hr + bob, s: 1.0 },
      neck: { x: hx, y: hy + 44 + bob, s: 0.9 }
    };
  }

  /* S2. COMPASS_PENGUIN — PYXIS-PIP (Celestial Compass Avian) */
  function drawSpiritCompassPenguin(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.6;
    var bob = Math.sin(t * 2.6) * 4.5;
    var waddle = Math.sin(t * 3.4) * 0.08;
    var cx = 200, cy = 224;
    ctx.save();
    ctx.translate(0, bob);

    /* Fluttering Crimson Flippers */
    for (var side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.translate(cx + side * 46, cy - 6);
      ctx.scale(side, 1);
      ctx.rotate(0.35 + Math.sin(t * 4.2 + side) * 0.22);
      ctx.beginPath();
      ctx.ellipse(22, 16, 30, 14, 0.35, 0, TWO_PI);
      fillCelShape(ctx, -4, 0, 52, 34, pal.wingTop, pal.wingMid, pal.wingBot, pal.ink, lw, silhouette, pal.rim);
      ctx.restore();
    }

    /* Golden Webbed Feet */
    for (var f = -1; f <= 1; f += 2) {
      ctx.beginPath();
      ctx.ellipse(cx + f * 24, cy + 78, 19, 10, f * 0.14, 0, TWO_PI);
      fillCelShape(ctx, cx + f * 24 - 18, cy + 68, cx + f * 24 + 18, cy + 88, pal.accentBright, pal.accent, pal.accentDeep, pal.ink, 2.2, silhouette, pal.rim);
    }

    /* Plump Crimson Penguin Body + Snowy Belly */
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(waddle);
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 74, 0, 0, TWO_PI);
    fillCelShape(ctx, -56, -74, 56, 74, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      ctx.beginPath();
      ctx.ellipse(0, 14, 38, 52, 0, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.fill();
      /* Decorative Brass Sash Belt */
      ctx.beginPath();
      ctx.roundRect(-48, 8, 96, 12, 6);
      fillCelShape(ctx, -48, 8, 48, 20, pal.accentBright, pal.accent, pal.accentDeep, pal.ink, 2.0, false, pal.rim);
    }

    /* Celestial Brass Compass Crown on Head with Spinning Needle! */
    ctx.save();
    ctx.translate(0, -82);
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, TWO_PI);
    fillCelShape(ctx, -26, -26, 26, 26, pal.accentBright, pal.accent, pal.accentDeep, pal.ink, 2.4, silhouette, pal.rim);
    if (!silhouette) {
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, TWO_PI);
      ctx.fillStyle = "#0F172A";
      ctx.fill();
      /* Spinning Magnetic Compass Needle */
      ctx.save();
      ctx.rotate(Math.sin(t * 1.6) * 0.65 + t * 0.45);
      ctx.fillStyle = "#FB7185";
      ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#E0F2FE";
      ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#FACC15";
      ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, TWO_PI); ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    /* Crisp Golden Penguin Beak */
    if (!silhouette) {
      ctx.beginPath();
      ctx.moveTo(-10, -24); ctx.quadraticCurveTo(0, -30, 10, -24); ctx.lineTo(0, -10); ctx.closePath();
      fillCelShape(ctx, -10, -30, 10, -10, "#FEF08A", "#F59E0B", "#B45309", pal.ink, 2.2, false, pal.rim);
    }

    var eyeL = { x: -20, y: -38, s: 0.96 };
    var eyeR = { x: 20, y: -38, s: 0.96 };
    var flaming = !silhouette && Boolean(state.eclipse);
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 3, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 3, state, flaming, true);
    }
    ctx.restore();
    ctx.restore();
    return {
      eyeL: { x: cx - 20, y: cy - 38 + bob, s: 0.96 },
      eyeR: { x: cx + 20, y: cy - 38 + bob, s: 0.96 },
      crown: { x: cx, y: cy - 108 + bob, s: 0.92 },
      neck: { x: cx, y: cy + 12 + bob, s: 0.9 }
    };
  }

  /* S3. PENDULUM_OWL — CHRONO-CHIME (Celestial Pendulum Owl) */
  function drawSpiritPendulumOwl(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.6;
    var bob = Math.sin(t * 2.1) * 5.0;
    var swing = Math.sin(t * 2.9) * 0.42;
    var cx = 200, cy = 206;
    ctx.save();
    ctx.translate(0, bob);

    /* Arched Royal Sapphire Wings */
    for (var side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.translate(cx + side * 42, cy - 10);
      ctx.scale(side, 1);
      ctx.rotate(Math.sin(t * 2.4) * 0.12);
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.bezierCurveTo(54, -46, 98, -8, 86, 54);
      ctx.bezierCurveTo(58, 44, 34, 52, 2, 46);
      ctx.closePath();
      fillCelShape(ctx, 0, -44, 92, 54, pal.wingTop, pal.wingMid, pal.wingBot, pal.ink, lw, silhouette, pal.rim);
      ctx.restore();
    }

    /* Bronze Grandfather-Clock Owl Body */
    ctx.beginPath();
    ctx.ellipse(cx, cy + 26, 52, 64, 0, 0, TWO_PI);
    fillCelShape(ctx, cx - 52, cy - 38, cx + 52, cy + 90, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    /* Recessed Clock-Case Chest + Swinging Golden Pendulum! */
    if (!silhouette) {
      ctx.beginPath();
      ctx.roundRect(cx - 26, cy - 2, 52, 64, 22);
      ctx.fillStyle = "#172554";
      ctx.fill();
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 3.2;
      ctx.stroke();

      /* Swinging Brass Pendulum */
      ctx.save();
      ctx.translate(cx, cy + 8);
      ctx.rotate(swing);
      ctx.strokeStyle = "#FDE047";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 36); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 40, 10, 0, TWO_PI);
      fillCelShape(ctx, -10, 30, 10, 50, "#FEF9C3", "#FACC15", "#B45309", pal.ink, 1.8, false, pal.rim);
      ctx.restore();

      /* Mini Clock Dial Above Pendulum */
      ctx.beginPath();
      ctx.arc(cx, cy + 6, 13, 0, TWO_PI);
      ctx.fillStyle = "#FFFBEB";
      ctx.fill();
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(cx, cy + 6); ctx.lineTo(cx + Math.cos(t * 1.2) * 8, cy + 6 + Math.sin(t * 1.2) * 8); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy + 6); ctx.lineTo(cx, cy - 1); ctx.stroke();
    }

    /* Owl Head + Fanned Clock-Key Ear Tufts */
    for (var et = -1; et <= 1; et += 2) {
      ctx.beginPath();
      ctx.moveTo(cx + et * 24, cy - 62);
      ctx.lineTo(cx + et * 56, cy - 102);
      ctx.lineTo(cx + et * 42, cy - 48);
      ctx.closePath();
      fillCelShape(ctx, cx - 56, cy - 102, cx + 56, cy - 48, pal.accentBright, pal.accent, pal.accentDeep, pal.ink, lw, silhouette, pal.rim);
    }
    ctx.beginPath();
    ctx.ellipse(cx, cy - 46, 46, 38, 0, 0, TWO_PI);
    fillCelShape(ctx, cx - 46, cy - 84, cx + 46, cy - 8, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.beginPath();
      ctx.ellipse(cx, cy - 42, 34, 24, 0, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 7, cy - 36); ctx.lineTo(cx + 7, cy - 36); ctx.lineTo(cx, cy - 23); ctx.closePath();
      fillCelShape(ctx, cx - 7, cy - 36, cx + 7, cy - 23, "#FEF08A", "#F59E0B", "#92400E", pal.ink, 2.0, false, pal.rim);
    }

    var eyeL = { x: cx - 18, y: cy - 48, s: 0.96 };
    var eyeR = { x: cx + 18, y: cy - 48, s: 0.96 };
    var flaming = !silhouette && Boolean(state.eclipse);
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 3, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 3, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: cx, y: cy - 84 + bob, s: 0.92 },
      neck: { x: cx, y: cy - 6 + bob, s: 0.9 }
    };
  }

  /* S4. WINGED_KOI — HANE-RIPPLE (Gossamer Sky-Koi Spirit) */
  function drawSpiritWingedKoi(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.5;
    var bob = Math.sin(t * 2.5) * 8.0;
    var flap = Math.sin(t * 4.4) * 0.20;
    var cx = 216, cy = 200;
    ctx.save();
    ctx.translate(0, bob);

    /* Flowing Silk Ribbon Tail Fins */
    for (var f = 0; f < 4; f++) {
      var ff = f / 3;
      drawFlowingHairStrand(ctx, {
        x: cx - 64,
        y: cy + 8 + (ff - 0.5) * 26,
        len: 108 + (f % 2) * 22,
        dirX: -0.96,
        dirY: (ff - 0.5) * 0.65,
        width: 24,
        amp: 15,
        arch: (ff - 0.5) * 28,
        speed: 2.8 + f * 0.2,
        phase: f * 0.8,
        segs: 12,
        rootCol: pal.hairRoot,
        midCol: pal.hairMid,
        tipCol: pal.hairTip,
        bloomCol: pal.hairBloom
      }, t, pal, silhouette);
    }

    /* Translucent Gossamer Feather-Wing Pectoral Fins */
    ctx.save();
    ctx.translate(cx - 10, cy - 22);
    ctx.rotate(-0.25 + flap);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-40, -90, 48, -104, 78, -42);
    ctx.bezierCurveTo(50, -24, 34, -8, 6, 10);
    ctx.closePath();
    fillCelShape(ctx, -36, -98, 78, 10, pal.wingTop, pal.wingMid, pal.wingBot, pal.ink, lw, silhouette, pal.rim);
    ctx.restore();

    ctx.save();
    ctx.translate(cx + 8, cy + 20);
    ctx.rotate(0.28 - flap * 0.8);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-24, 68, 44, 76, 66, 26);
    ctx.bezierCurveTo(40, 18, 22, 6, 4, -6);
    ctx.closePath();
    fillCelShape(ctx, -20, -6, 66, 74, pal.wingTop, pal.wingMid, pal.wingBot, pal.ink, lw * 0.9, silhouette, pal.rim);
    ctx.restore();

    /* Sleek Curved Sky-Koi Body */
    ctx.beginPath();
    ctx.moveTo(cx + 76, cy - 6);
    ctx.bezierCurveTo(cx + 68, cy - 52, cx - 24, cy - 54, cx - 72, cy + 6);
    ctx.bezierCurveTo(cx - 26, cy + 56, cx + 62, cy + 48, cx + 76, cy - 6);
    ctx.closePath();
    fillCelShape(ctx, cx - 72, cy - 54, cx + 76, cy + 54, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      /* Coral-Rose Koi Markings */
      ctx.save();
      ctx.clip();
      ctx.fillStyle = pal.shellMid;
      ctx.globalAlpha = 0.82;
      ctx.beginPath(); ctx.ellipse(cx - 12, cy - 28, 30, 18, -0.2, 0, TWO_PI); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 28, cy + 22, 24, 15, 0.25, 0, TWO_PI); ctx.fill();
      ctx.restore();

      /* Flowing Golden Koi Whiskers */
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      var ws = Math.sin(t * 3.5) * 6;
      ctx.beginPath();
      ctx.moveTo(cx + 66, cy + 8);
      ctx.quadraticCurveTo(cx + 96, cy + 24 + ws, cx + 108, cy + 6 + ws);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 60, cy + 16);
      ctx.quadraticCurveTo(cx + 84, cy + 38 - ws, cx + 96, cy + 28 - ws);
      ctx.stroke();
    }

    var eyeL = { x: cx + 24, y: cy - 6, s: 1.02 };
    var eyeR = { x: cx + 56, y: cy - 8, s: 0.82 };
    var flaming = !silhouette && Boolean(state.eclipse);
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 3, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 3, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: cx + 18, y: cy - 48 + bob, s: 0.92 },
      neck: { x: cx - 4, y: cy + 38 + bob, s: 0.88 }
    };
  }

  /* S5. MACHIAS_GOLEM — ALCHE-CORE (Runic Machias Automaton) */
  function drawSpiritMachiasGolem(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.6;
    var bob = Math.sin(t * 2.2) * 6.0;
    var cx = 200, cy = 202;
    ctx.save();
    ctx.translate(0, bob);

    /* Orbiting Alchemical Shoulder Gears */
    if (!silhouette) {
      for (var gSide = -1; gSide <= 1; gSide += 2) {
        ctx.save();
        ctx.translate(cx + gSide * 84, cy - 16);
        ctx.rotate(t * gSide * 1.1);
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, TWO_PI); ctx.stroke();
        for (var gt = 0; gt < 8; gt++) {
          var ga = (gt * TWO_PI) / 8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ga) * 18, Math.sin(ga) * 18);
          ctx.lineTo(Math.cos(ga) * 28, Math.sin(ga) * 28);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    /* Hovering Armored Gauntlets */
    for (var arm = -1; arm <= 1; arm += 2) {
      var aFloat = Math.sin(t * 2.9 + arm) * 6;
      ctx.beginPath();
      ctx.roundRect(cx + arm * 76 - 18, cy + 16 + aFloat, 36, 48, 14);
      fillCelShape(ctx, cx + arm * 76 - 18, cy + 16 + aFloat, cx + arm * 76 + 18, cy + 64 + aFloat, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
      if (!silhouette) {
        drawDiamond(ctx, cx + arm * 76, cy + 40 + aFloat, 7, 11);
        ctx.fillStyle = pal.accent; ctx.fill();
      }
    }

    /* Sculpted Machias Torso + Glowing Aether Core */
    ctx.beginPath();
    ctx.moveTo(cx - 46, cy - 2);
    ctx.lineTo(cx + 46, cy - 2);
    ctx.lineTo(cx + 34, cy + 84);
    ctx.lineTo(cx, cy + 104);
    ctx.lineTo(cx - 34, cy + 84);
    ctx.closePath();
    fillCelShape(ctx, cx - 46, cy - 2, cx + 46, cy + 104, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      /* Glowing Cyan Crystal Core */
      ctx.beginPath(); ctx.arc(cx, cy + 38, 22, 0, TWO_PI);
      ctx.fillStyle = "#0F172A"; ctx.fill();
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 3; ctx.stroke();
      drawDiamond(ctx, cx, cy + 38, 13, 17);
      fillCelShape(ctx, cx - 13, cy + 21, cx + 13, cy + 55, "#FFFFFF", "#38BDF8", "#1D4ED8", pal.ink, 1.8, false, pal.rim);
    }

    /* Beveled Mecha-Crest Head + Antenna Fin */
    ctx.beginPath();
    ctx.moveTo(cx, cy - 110); ctx.lineTo(cx + 12, cy - 78); ctx.lineTo(cx - 12, cy - 78); ctx.closePath();
    fillCelShape(ctx, cx - 12, cy - 110, cx + 12, cy - 78, pal.accentBright, pal.accent, pal.accentDeep, pal.ink, 2.2, silhouette, pal.rim);

    ctx.beginPath();
    ctx.roundRect(cx - 48, cy - 82, 96, 72, 24);
    fillCelShape(ctx, cx - 48, cy - 82, cx + 48, cy - 10, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      /* Dark Sapphire Optical Visor Band framing bright Jewel Eyes */
      ctx.beginPath();
      ctx.roundRect(cx - 38, cy - 64, 76, 36, 14);
      ctx.fillStyle = "#0F172A";
      ctx.fill();
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 2; ctx.stroke();
    }

    var eyeL = { x: cx - 18, y: cy - 46, s: 0.92 };
    var eyeR = { x: cx + 18, y: cy - 46, s: 0.92 };
    var flaming = !silhouette && Boolean(state.eclipse);
    if (!silhouette) {
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 4, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 4, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: cx, y: cy - 88 + bob, s: 0.95 },
      neck: { x: cx, y: cy + 2 + bob, s: 0.95 }
    };
  }

  /* S6. VULCAN_TITAN — FROST-CRAG (Alpine Peak Guardian) */
  function drawSpiritVulcanTitan(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.7;
    var bob = Math.sin(t * 2.0) * 3.8;
    var cx = 200, cy = 206;
    ctx.save();
    ctx.translate(0, bob);

    /* Flowing Silver-Frost Alpine Mane Behind Shoulders */
    for (var m = 0; m < 6; m++) {
      var side = m < 3 ? -1 : 1;
      var idx = m % 3;
      drawFlowingHairStrand(ctx, {
        x: cx + side * 34,
        y: cy - 58 + idx * 24,
        len: 96 + idx * 14,
        dirX: side * 0.92,
        dirY: 0.22 + idx * 0.14,
        width: 24,
        amp: 10,
        arch: -10,
        speed: 2.2 + idx * 0.2,
        phase: m * 0.7,
        segs: 12,
        rootCol: pal.hairRoot,
        midCol: pal.hairMid,
        tipCol: pal.hairTip,
        bloomCol: pal.hairBloom
      }, t, pal, silhouette);
    }

    /* Broad Muscular Alpine Guardian Torso & Shoulders */
    ctx.beginPath();
    ctx.moveTo(cx - 66, cy + 16);
    ctx.bezierCurveTo(cx - 78, cy - 38, cx + 78, cy - 38, cx + 66, cy + 16);
    ctx.bezierCurveTo(cx + 58, cy + 88, cx + 34, cy + 104, cx, cy + 104);
    ctx.bezierCurveTo(cx - 34, cy + 104, cx - 58, cy + 88, cx - 66, cy + 16);
    ctx.closePath();
    fillCelShape(ctx, cx - 72, cy - 36, cx + 72, cy + 104, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 32, 36, 48, 0, 0, TWO_PI);
      ctx.fillStyle = pal.shellMid;
      ctx.fill();
      /* Glowing Mountain Rune Marks on Chest */
      ctx.fillStyle = "#FEF08A";
      for (var r = -1; r <= 1; r++) {
        drawDiamond(ctx, cx + r * 18, cy + 28 + Math.abs(r) * 10, 5, 8);
        ctx.fill();
      }
    }

    /* Twin Curved Alpine Horns */
    for (var h = -1; h <= 1; h += 2) {
      ctx.beginPath();
      ctx.moveTo(cx + h * 34, cy - 64);
      ctx.bezierCurveTo(cx + h * 76, cy - 78, cx + h * 78, cy - 118, cx + h * 48, cy - 118);
      ctx.bezierCurveTo(cx + h * 58, cy - 98, cx + h * 52, cy - 82, cx + h * 26, cy - 74);
      ctx.closePath();
      fillCelShape(ctx, cx - 78, cy - 118, cx + 78, cy - 64, "#FFFFFF", "#E0F2FE", "#94A3B8", pal.ink, lw, silhouette, pal.rim);
    }

    /* Noble Shaggy Highland Guardian Head */
    ctx.beginPath();
    ctx.ellipse(cx, cy - 48, 46, 42, 0, 0, TWO_PI);
    fillCelShape(ctx, cx - 46, cy - 90, cx + 46, cy - 6, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      ctx.beginPath();
      ctx.ellipse(cx, cy - 34, 30, 20, 0, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.fill();
      /* Two Glowing Forehead Peak Runes (5 total with chest!) */
      ctx.fillStyle = pal.accent;
      drawDiamond(ctx, cx - 9, cy - 72, 4.5, 7); ctx.fill();
      drawDiamond(ctx, cx + 9, cy - 72, 4.5, 7); ctx.fill();
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx - 12, cy - 26); ctx.quadraticCurveTo(cx, cy - 18, cx + 12, cy - 26); ctx.stroke();
    }

    var eyeL = { x: cx - 18, y: cy - 48, s: 0.94 };
    var eyeR = { x: cx + 18, y: cy - 48, s: 0.94 };
    var flaming = !silhouette && Boolean(state.eclipse);
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 4, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 4, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: cx, y: cy - 92 + bob, s: 0.95 },
      neck: { x: cx, y: cy - 4 + bob, s: 0.95 }
    };
  }

  /* S7. SAND_LEVIATHAN — DUNE-SERPENT (Oasis Sand-Wyrm) */
  function drawSpiritSandLeviathan(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.6;
    var bob = Math.sin(t * 2.3) * 5.5;
    var sway = Math.sin(t * 2.6) * 8;
    var hx = 216, hy = 148;
    ctx.save();
    ctx.translate(0, bob);

    /* Flowing Sun-Gold Sand Plumes */
    for (var p = 0; p < 5; p++) {
      var pf = p / 4;
      drawFlowingHairStrand(ctx, {
        x: hx - 22,
        y: hy - 14 + pf * 24,
        len: 112 + (p % 2) * 20,
        dirX: -0.95,
        dirY: -0.25 + pf * 0.4,
        width: 19,
        amp: 14,
        arch: -16,
        speed: 2.7 + p * 0.16,
        phase: p * 0.6,
        segs: 12,
        rootCol: pal.hairRoot,
        midCol: pal.hairMid,
        tipCol: pal.hairTip,
        bloomCol: pal.hairBloom
      }, t, pal, silhouette);
    }

    /* S-Coiled Armored Desert Wyrm Body */
    ctx.beginPath();
    ctx.moveTo(hx - 18, hy + 20);
    ctx.bezierCurveTo(hx - 64, hy + 66, hx + 66 + sway, hy + 82, hx + 36 + sway, hy + 128);
    ctx.bezierCurveTo(hx + 6, hy + 174, hx - 98, hy + 168, hx - 104 + sway * 0.6, hy + 114);
    ctx.bezierCurveTo(hx - 82, hy + 132, hx - 28, hy + 134, hx - 8 + sway * 0.5, hy + 110);
    ctx.bezierCurveTo(hx + 12, hy + 86, hx - 96, hy + 72, hx - 52, hy + 12);
    ctx.closePath();
    fillCelShape(ctx, hx - 104, hy + 12, hx + 68, hy + 172, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    /* Lapis-Lazuli Armored Hood Crest */
    ctx.beginPath();
    ctx.moveTo(hx - 54, hy + 10);
    ctx.bezierCurveTo(hx - 66, hy - 54, cx2(hx, 64), hy - 54, hx + 52, hy + 12);
    ctx.bezierCurveTo(hx + 24, hy + 30, hx - 24, hy + 30, hx - 54, hy + 10);
    ctx.closePath();
    fillCelShape(ctx, hx - 60, hy - 54, hx + 60, hy + 30, pal.shellTop, pal.shellMid, pal.shellBot, pal.ink, lw, silhouette, pal.rim);

    /* Sculpted Golden Serpent-Dragon Head */
    ctx.beginPath();
    ctx.ellipse(hx, hy, 40, 34, 0, 0, TWO_PI);
    fillCelShape(ctx, hx - 40, hy - 34, hx + 40, hy + 34, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      drawDiamond(ctx, hx, hy - 22, 8, 12);
      fillCelShape(ctx, hx - 8, hy - 34, hx + 8, hy - 10, "#CCFBF1", "#2DD4BF", "#0F766E", pal.ink, 1.8, false, pal.rim);
    }

    var eyeL = { x: hx - 14, y: hy + 2, s: 0.94 };
    var eyeR = { x: hx + 20, y: hy + 2, s: 0.88 };
    var flaming = !silhouette && Boolean(state.eclipse);
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 4, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 4, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: hx, y: hy - 44 + bob, s: 0.92 },
      neck: { x: hx - 4, y: hy + 36 + bob, s: 0.9 }
    };
  }
  function cx2(x, off) { return x + off; }

  /* S8. WORLD_SEED — SYLVA-ORB (Five-Orb World-Tree Sprite) */
  function drawSpiritWorldSeed(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.6;
    var bob = Math.sin(t * 2.1) * 6.0;
    var cx = 200, cy = 208;
    ctx.save();
    ctx.translate(0, bob);

    /* Branching Living-Wood Crown Antlers + Blossoming Emerald Canopy */
    ctx.strokeStyle = silhouette ? "rgba(18, 28, 56, 0.94)" : pal.shellMid;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    for (var b = -1; b <= 1; b += 2) {
      ctx.beginPath();
      ctx.moveTo(cx + b * 22, cy - 64);
      ctx.quadraticCurveTo(cx + b * 52, cy - 102, cx + b * 74, cy - 118);
      ctx.moveTo(cx + b * 46, cy - 92);
      ctx.lineTo(cx + b * 42, cy - 122);
      ctx.stroke();
    }

    /* Leafy Mantle Cloak */
    ctx.beginPath();
    ctx.moveTo(cx, cy - 22);
    ctx.bezierCurveTo(cx - 72, cy + 4, cx - 68, cy + 88, cx - 22, cy + 96);
    ctx.quadraticCurveTo(cx, cy + 112, cx + 22, cy + 96);
    ctx.bezierCurveTo(cx + 68, cy + 88, cx + 72, cy + 4, cx, cy - 22);
    ctx.closePath();
    fillCelShape(ctx, cx - 68, cy - 22, cx + 68, cy + 108, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    /* Living Cedar Inner Trunk Core */
    ctx.beginPath();
    ctx.ellipse(cx, cy + 42, 26, 44, 0, 0, TWO_PI);
    fillCelShape(ctx, cx - 26, cy - 2, cx + 26, cy + 86, pal.shellTop, pal.shellMid, pal.shellBot, pal.ink, 2.2, silhouette, pal.rim);

    /* Forest Sprite Head */
    ctx.beginPath();
    ctx.ellipse(cx, cy - 42, 42, 38, 0, 0, TWO_PI);
    fillCelShape(ctx, cx - 42, cy - 80, cx + 42, cy - 4, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      ctx.beginPath();
      ctx.ellipse(cx, cy - 36, 30, 24, 0, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.fill();
    }

    /* FIVE ORBITING DOMAIN RESONANCE ORBS (Geography, Civics, History, Economics, Inquiry) */
    if (!silhouette) {
      var orbCols = ["#2DD4BF", "#818CF8", "#FACC15", "#E879F9", "#4ADE80"];
      for (var o = 0; o < 5; o++) {
        var oa = t * 0.9 + (o * TWO_PI) / 5;
        var ox = cx + Math.cos(oa) * 98;
        var oy = cy - 6 + Math.sin(oa) * 66;
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = orbCols[o];
        ctx.globalAlpha = 0.35;
        ctx.beginPath(); ctx.arc(ox, oy, 16, 0, TWO_PI); ctx.fill();
        ctx.restore();
        ctx.beginPath(); ctx.arc(ox, oy, 10, 0, TWO_PI);
        fillCelShape(ctx, ox - 10, oy - 10, ox + 10, oy + 10, "#FFFFFF", orbCols[o], pal.ink, pal.ink, 1.8, false, pal.rim);
      }
    }

    var eyeL = { x: cx - 15, y: cy - 40, s: 0.96 };
    var eyeR = { x: cx + 15, y: cy - 40, s: 0.96 };
    var flaming = !silhouette && Boolean(state.eclipse);
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 4, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 4, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: cx, y: cy - 82 + bob, s: 0.92 },
      neck: { x: cx, y: cy - 2 + bob, s: 0.9 }
    };
  }

  /* S9. SOLAR_PHOENIX — IGNIS-AURA (Immortal Relic Phoenix with Triple Vertical Crest Gems) */
  function drawSpiritSolarPhoenix(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.6;
    var bob = Math.sin(t * 2.6) * 7.0;
    var flap = Math.sin(t * 3.4) * 0.18;
    var cx = 200, cy = 196;
    ctx.save();
    ctx.translate(0, bob);

    /* Flowing Molten-Gold Phoenix Tail Plumes */
    for (var tp = 0; tp < 5; tp++) {
      var tf = (tp - 2) * 0.28;
      drawFlowingHairStrand(ctx, {
        x: cx + (tp - 2) * 10,
        y: cy + 56,
        len: 105 + (tp === 2 ? 26 : 0),
        dirX: tf,
        dirY: 0.94,
        width: 19,
        amp: 12,
        arch: tf * 24,
        speed: 2.9 + tp * 0.15,
        phase: tp * 0.65,
        segs: 12,
        rootCol: pal.hairRoot,
        midCol: pal.hairMid,
        tipCol: pal.hairTip,
        bloomCol: pal.hairBloom
      }, t, pal, silhouette);
    }

    /* Sweeping Blazing Solar Phoenix Wings */
    for (var side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.translate(cx + side * 34, cy - 6);
      ctx.scale(side, 1);
      ctx.rotate(-0.14 + flap);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(44, -92, 128, -86, 134, -10);
      ctx.bezierCurveTo(106, -4, 90, 18, 102, 44);
      ctx.bezierCurveTo(66, 26, 42, 34, 46, 56);
      ctx.bezierCurveTo(22, 34, 8, 30, 0, 22);
      ctx.closePath();
      fillCelShape(ctx, 0, -88, 134, 56, pal.wingTop, pal.wingMid, pal.wingBot, pal.ink, lw, silhouette, pal.rim);
      ctx.restore();
    }

    /* Armored Golden-Crimson Torso */
    ctx.beginPath();
    ctx.ellipse(cx, cy + 20, 40, 52, 0, 0, TWO_PI);
    fillCelShape(ctx, cx - 40, cy - 32, cx + 40, cy + 72, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      /* Golden Chest Crest Plate */
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy - 6); ctx.lineTo(cx + 24, cy - 6); ctx.lineTo(cx + 14, cy + 44); ctx.lineTo(cx, cy + 56); ctx.lineTo(cx - 14, cy + 44); ctx.closePath();
      fillCelShape(ctx, cx - 24, cy - 6, cx + 24, cy + 56, pal.accentBright, pal.accent, pal.accentDeep, pal.ink, 2.0, false, pal.rim);
    }

    /* Royal Crowned Phoenix Head + Triple Vertical Forehead Gems! */
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 72); ctx.lineTo(cx, cy - 122); ctx.lineTo(cx + 18, cy - 72); ctx.closePath();
    fillCelShape(ctx, cx - 18, cy - 122, cx + 18, cy - 72, "#FEF08A", "#F97316", "#B91C1C", pal.ink, lw, silhouette, pal.rim);

    ctx.beginPath();
    ctx.ellipse(cx, cy - 48, 36, 33, 0, 0, TWO_PI);
    fillCelShape(ctx, cx - 36, cy - 81, cx + 36, cy - 15, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      /* Signature Triple Vertical Crest Gems */
      var gemY = [cy - 98, cy - 84, cy - 70];
      var gemCols = ["#FFFFFF", "#FDE047", "#FB7185"];
      for (var g = 0; g < 3; g++) {
        drawDiamond(ctx, cx, gemY[g], 5.5 - g * 0.4, 7.5 - g * 0.4);
        fillCelShape(ctx, cx - 6, gemY[g] - 8, cx + 6, gemY[g] + 8, "#FFFFFF", gemCols[g], "#991B1B", pal.ink, 1.5, false, pal.rim);
      }
      /* Sharp Golden Beak */
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 36); ctx.lineTo(cx + 8, cy - 36); ctx.lineTo(cx, cy - 20); ctx.closePath();
      fillCelShape(ctx, cx - 8, cy - 36, cx + 8, cy - 20, "#FEF9C3", "#FACC15", "#B45309", pal.ink, 2.0, false, pal.rim);
    }

    var eyeL = { x: cx - 16, y: cy - 46, s: 0.94 };
    var eyeR = { x: cx + 16, y: cy - 46, s: 0.94 };
    var flaming = !silhouette; /* Immortal Phoenix always shines with fiery eyes */
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 5, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 5, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: cx, y: cy - 116 + bob, s: 0.95 },
      neck: { x: cx, y: cy - 12 + bob, s: 0.9 }
    };
  }

  /* S10. NINE_TAIL_YOKAI — ASTRAL-KITSUNE (Nine-Tailed Spirit Fox) */
  function drawSpiritNineTailYokai(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.5;
    var bob = Math.sin(t * 2.4) * 6.0;
    var cx = 204, cy = 212;
    ctx.save();
    ctx.translate(0, bob);

    /* NINE RADIANT FLOWING SILK TAILS FANNING IN A MAJESTIC ARC */
    for (var k = 0; k < 9; k++) {
      var frac = (k / 8) - 0.5; /* -0.5 .. +0.5 */
      var ang = -Math.PI * 0.5 + frac * 2.5;
      drawFlowingHairStrand(ctx, {
        x: cx - 10 + frac * 34,
        y: cy + 36,
        len: 122 + (1 - Math.abs(frac) * 1.4) * 32,
        dirX: Math.cos(ang),
        dirY: Math.sin(ang),
        width: 22,
        amp: 13,
        arch: frac * 26,
        speed: 2.5 + (k % 3) * 0.25,
        phase: k * 0.55,
        segs: 13,
        rootCol: pal.bodyTop,
        midCol: pal.hairMid,
        tipCol: pal.hairTip,
        bloomCol: pal.hairBloom
      }, t, pal, silhouette);
    }

    /* Slender Moonlit Spirit Fox Body + Amethyst Sash */
    ctx.beginPath();
    ctx.ellipse(cx, cy + 34, 34, 48, 0, 0, TWO_PI);
    fillCelShape(ctx, cx - 34, cy - 14, cx + 34, cy + 82, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 36, 20, 32, 0, 0, TWO_PI);
      ctx.fillStyle = pal.belly;
      ctx.fill();
      /* Royal Violet Scarf Collar */
      ctx.beginPath();
      ctx.roundRect(cx - 28, cy - 6, 56, 14, 7);
      fillCelShape(ctx, cx - 28, cy - 6, cx + 28, cy + 8, "#F472B6", "#A855F7", "#4C1D95", pal.ink, 2.0, false, pal.rim);
    }

    /* Tall Pointed Kitsune Ears */
    for (var ke = -1; ke <= 1; ke += 2) {
      ctx.beginPath();
      ctx.moveTo(cx + ke * 14, cy - 58);
      ctx.lineTo(cx + ke * 48, cy - 122);
      ctx.lineTo(cx + ke * 38, cy - 42);
      ctx.closePath();
      fillCelShape(ctx, cx - 48, cy - 122, cx + 48, cy - 42, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
      if (!silhouette) {
        ctx.fillStyle = "#F472B6";
        ctx.beginPath();
        ctx.moveTo(cx + ke * 19, cy - 62);
        ctx.lineTo(cx + ke * 41, cy - 104);
        ctx.lineTo(cx + ke * 34, cy - 50);
        ctx.closePath();
        ctx.fill();
      }
    }

    /* Graceful Spirit Fox Head + Forehead Crescent Mark */
    ctx.beginPath();
    ctx.ellipse(cx, cy - 38, 38, 34, 0, 0, TWO_PI);
    fillCelShape(ctx, cx - 38, cy - 72, cx + 38, cy - 4, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);
    if (!silhouette) {
      ctx.fillStyle = pal.accent;
      drawDiamond(ctx, cx, cy - 58, 5, 8); ctx.fill();
      ctx.fillStyle = pal.ink;
      ctx.beginPath(); ctx.moveTo(cx - 4, cy - 22); ctx.lineTo(cx + 4, cy - 22); ctx.lineTo(cx, cy - 17); ctx.closePath(); ctx.fill();
    }

    var eyeL = { x: cx - 16, y: cy - 36, s: 0.96 };
    var eyeR = { x: cx + 16, y: cy - 36, s: 0.96 };
    var flaming = !silhouette;
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 5, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 5, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: cx, y: cy - 82 + bob, s: 0.95 },
      neck: { x: cx, y: cy - 2 + bob, s: 0.9 }
    };
  }

  /* S11. ABYSSAL_KRAKEN — THALASSA-DEEP (Abyssal Ocean Leviathan) */
  function drawSpiritAbyssalKraken(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.6;
    var bob = Math.sin(t * 2.1) * 7.0;
    var cx = 200, cy = 176;
    ctx.save();
    ctx.translate(0, bob);

    /* Six Undulating Bioluminescent Ocean Tentacles */
    for (var tn = 0; tn < 6; tn++) {
      var tf = (tn / 5) - 0.5;
      drawFlowingHairStrand(ctx, {
        x: cx + tf * 78,
        y: cy + 36,
        len: 108 + (tn % 2) * 20,
        dirX: tf * 0.72,
        dirY: 0.92,
        width: 24,
        amp: 15,
        arch: tf * 30,
        speed: 2.3 + tn * 0.22,
        phase: tn * 0.8,
        segs: 12,
        rootCol: pal.bodyMid,
        midCol: pal.bodyTop,
        tipCol: pal.hairTip,
        bloomCol: pal.hairBloom
      }, t, pal, silhouette);
    }

    /* Royal Golden-Coral Crown Atop Mantle */
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy - 68);
    ctx.lineTo(cx - 34, cy - 102);
    ctx.lineTo(cx - 12, cy - 84);
    ctx.lineTo(cx, cy - 112);
    ctx.lineTo(cx + 12, cy - 84);
    ctx.lineTo(cx + 34, cy - 102);
    ctx.lineTo(cx + 28, cy - 68);
    ctx.closePath();
    fillCelShape(ctx, cx - 34, cy - 112, cx + 34, cy - 68, "#FEF9C3", "#FACC15", "#B45309", pal.ink, 2.2, silhouette, pal.rim);

    /* Luminous Crowned Abyssal Mantle Dome */
    ctx.beginPath();
    ctx.ellipse(cx, cy - 14, 58, 66, 0, 0, TWO_PI);
    fillCelShape(ctx, cx - 58, cy - 80, cx + 58, cy + 52, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      /* Glowing Bioluminescent Mantle Spots */
      ctx.fillStyle = "#A5F3FC";
      ctx.globalAlpha = 0.82;
      ctx.beginPath(); ctx.arc(cx - 28, cy - 44, 6, 0, TWO_PI); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 28, cy - 44, 6, 0, TWO_PI); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy - 58, 7, 0, TWO_PI); ctx.fill();
      ctx.globalAlpha = 1;
    }

    var eyeL = { x: cx - 22, y: cy + 2, s: 1.02 };
    var eyeR = { x: cx + 22, y: cy + 2, s: 1.02 };
    var flaming = !silhouette;
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 5, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 5, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: cx, y: cy - 108 + bob, s: 0.95 },
      neck: { x: cx, y: cy + 44 + bob, s: 0.95 }
    };
  }

  /* S12. GRIMOIRE_SERAPH — CODEX-ETHER (Runic Grimoire Seraph) */
  function drawSpiritGrimoireSeraph(ctx, stage, branch, pal, t, state, silhouette) {
    var lw = 2.6;
    var bob = Math.sin(t * 2.3) * 7.5;
    var flap = Math.sin(t * 3.1) * 0.14;
    var cx = 200, cy = 198;
    ctx.save();
    ctx.translate(0, bob);

    /* Six Feathered Parchment-and-Amethyst Seraph Wings */
    for (var tier = 0; tier < 3; tier++) {
      var span = tier === 0 ? 128 : tier === 1 ? 106 : 82;
      var yOff = -28 + tier * 26;
      for (var side = -1; side <= 1; side += 2) {
        ctx.save();
        ctx.translate(cx + side * 36, cy + yOff);
        ctx.scale(side, 1);
        ctx.rotate((-0.3 + tier * 0.34) + flap * (tier === 1 ? -1 : 1));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(span * 0.42, -span * 0.46, span * 0.95, -span * 0.32, span, 6);
        ctx.bezierCurveTo(span * 0.65, 16, span * 0.32, 22, 0, 14);
        ctx.closePath();
        fillCelShape(ctx, 0, -span * 0.42, span, 22, pal.wingTop, pal.wingMid, pal.wingBot, pal.ink, lw * 0.85, silhouette, pal.rim);
        ctx.restore();
      }
    }

    /* Floating Obsidian & Gold Open Archival Grimoire */
    ctx.beginPath();
    ctx.moveTo(cx, cy - 48);
    ctx.quadraticCurveTo(cx - 42, cy - 62, cx - 72, cy - 46);
    ctx.lineTo(cx - 72, cy + 56);
    ctx.quadraticCurveTo(cx - 40, cy + 42, cx, cy + 58);
    ctx.quadraticCurveTo(cx + 40, cy + 42, cx + 72, cy + 56);
    ctx.lineTo(cx + 72, cy - 46);
    ctx.quadraticCurveTo(cx + 42, cy - 62, cx, cy - 48);
    ctx.closePath();
    fillCelShape(ctx, cx - 72, cy - 60, cx + 72, cy + 58, pal.bodyTop, pal.bodyMid, pal.bodyBot, pal.ink, lw, silhouette, pal.rim);

    if (!silhouette) {
      /* Illuminated Parchment Pages */
      ctx.beginPath();
      ctx.moveTo(cx, cy - 40);
      ctx.quadraticCurveTo(cx - 34, cy - 52, cx - 60, cy - 38);
      ctx.lineTo(cx - 60, cy + 44);
      ctx.quadraticCurveTo(cx - 32, cy + 32, cx, cy + 46);
      ctx.quadraticCurveTo(cx + 32, cy + 32, cx + 60, cy + 44);
      ctx.lineTo(cx + 60, cy - 38);
      ctx.quadraticCurveTo(cx + 34, cy - 52, cx, cy - 40);
      ctx.closePath();
      ctx.fillStyle = pal.belly;
      ctx.fill();
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 2.2; ctx.stroke();

      /* Glowing Center Spine + Starlight Crown Gem */
      ctx.strokeStyle = pal.accent; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy - 42); ctx.lineTo(cx, cy + 48); ctx.stroke();
      drawDiamond(ctx, cx, cy - 76, 12, 18);
      fillCelShape(ctx, cx - 12, cy - 94, cx + 12, cy - 58, "#FFFFFF", "#FACC15", "#9333EA", pal.ink, 2.0, false, pal.rim);
    }

    var eyeL = { x: cx - 28, y: cy - 2, s: 0.96 };
    var eyeR = { x: cx + 28, y: cy - 2, s: 0.96 };
    var flaming = !silhouette;
    if (!silhouette) {
      drawAnimeFaceExtras(ctx, eyeL, eyeR, pal, state, silhouette);
      drawSingleJewelEye(ctx, eyeL.x, eyeL.y, eyeL.s, pal, 5, state, flaming, false);
      drawSingleJewelEye(ctx, eyeR.x, eyeR.y, eyeR.s, pal, 5, state, flaming, true);
    }

    ctx.restore();
    return {
      eyeL: { x: eyeL.x, y: eyeL.y + bob, s: eyeL.s },
      eyeR: { x: eyeR.x, y: eyeR.y + bob, s: eyeR.s },
      crown: { x: cx, y: cy - 96 + bob, s: 0.95 },
      neck: { x: cx, y: cy + 56 + bob, s: 0.92 }
    };
  }

  var SPIRIT_SPECIES_SET = {
    sky_feline: true,
    compass_penguin: true,
    pendulum_owl: true,
    winged_koi: true,
    machias_golem: true,
    vulcan_titan: true,
    sand_leviathan: true,
    world_seed: true,
    solar_phoenix: true,
    nine_tail_yokai: true,
    abyssal_kraken: true,
    grimoire_seraph: true
  };

  var SPECIES_DRAWERS = {
    geo: drawSpeciesGeo,
    civics: drawSpeciesCivics,
    world_early: drawSpeciesWorldEarly,
    world_modern: drawSpeciesWorldModern,
    us_conflict: drawSpeciesUsConflict,
    econ_inquiry: drawSpeciesEconInquiry,
    sky_feline: drawSpiritSkyFeline,
    compass_penguin: drawSpiritCompassPenguin,
    pendulum_owl: drawSpiritPendulumOwl,
    winged_koi: drawSpiritWingedKoi,
    machias_golem: drawSpiritMachiasGolem,
    vulcan_titan: drawSpiritVulcanTitan,
    sand_leviathan: drawSpiritSandLeviathan,
    world_seed: drawSpiritWorldSeed,
    solar_phoenix: drawSpiritSolarPhoenix,
    nine_tail_yokai: drawSpiritNineTailYokai,
    abyssal_kraken: drawSpiritAbyssalKraken,
    grimoire_seraph: drawSpiritGrimoireSeraph
  };

  /* ========================================================================
     9. ZERO-GC POOLED PARTICLE SYSTEM (AMBIENT MOTES + HEARTS + 4-PT STARS)
     ======================================================================== */
  function createParticlePool(count) {
    var pool = [];
    for (var i = 0; i < count; i++) {
      pool.push({
        active: false,
        kind: "mote", // "mote" | "heart" | "star"
        x: 0, y: 0, vx: 0, vy: 0,
        size: 3, life: 0, maxLife: 1,
        color: "#FFFFFF", phase: Math.random() * TWO_PI
      });
    }
    return pool;
  }

  /* ========================================================================
     10. VCSCreatureEngine CLASS + SHARED MASTER 60FPS TICKER
     ======================================================================== */
  var activeEngines = new Set();
  var masterRafId = null;
  var lastFrameTs = 0;

  function masterTick(now) {
    if (!activeEngines.size) {
      masterRafId = null;
      return;
    }
    masterRafId = requestAnimationFrame(masterTick);
    if (typeof document !== "undefined" && document.hidden) {
      lastFrameTs = now;
      return;
    }
    var rawDt = lastFrameTs ? (now - lastFrameTs) / 1000 : 0.016;
    lastFrameTs = now;
    var dt = Math.min(0.05, Math.max(0.004, rawDt));

    activeEngines.forEach(function (eng) {
      if (eng._destroyed) {
        activeEngines.delete(eng);
        return;
      }
      if (eng._el && typeof document !== "undefined" && !document.contains(eng._el)) {
        eng.destroy();
        return;
      }
      if (!eng._visible) return;
      eng._stepAndDraw(dt);
    });
  }

  function ensureMasterLoop() {
    if (!masterRafId && activeEngines.size > 0 && typeof requestAnimationFrame === "function") {
      lastFrameTs = performance.now();
      masterRafId = requestAnimationFrame(masterTick);
    }
  }

  /* Shared IntersectionObserver across all mounted canvases */
  var sharedObserver = null;
  var elementToEngine = typeof WeakMap !== "undefined" ? new WeakMap() : null;
  function getSharedObserver() {
    if (!sharedObserver && typeof IntersectionObserver !== "undefined") {
      sharedObserver = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var ent = entries[i];
          var eng = elementToEngine ? elementToEngine.get(ent.target) : null;
          if (eng) eng._visible = ent.isIntersecting;
        }
      }, { rootMargin: "100px" });
    }
    return sharedObserver;
  }

  /* Shared global pointer tracker for silky cursor-tracking pupils */
  var globalPointer = { x: 0, y: 0, active: false };
  if (typeof window !== "undefined") {
    window.addEventListener("pointermove", function (ev) {
      globalPointer.x = ev.clientX;
      globalPointer.y = ev.clientY;
      globalPointer.active = true;
    }, { passive: true });
  }

  function VCSCreatureEngine(containerOrCanvas, config) {
    this._destroyed = false;
    this._visible = true;
    this._config = {};
    this._t = Math.random() * 6.0;
    this._blinkTimer = 2.2 + Math.random() * 2.6;
    this._blink = 0;
    this._happyTimer = 0;
    this._evolveRing = 0;
    this._lookX = 0;
    this._lookY = 0;
    this._calm = isCalmActive();
    this._frameAccum = 0;

    if (containerOrCanvas && containerOrCanvas.tagName === "CANVAS") {
      this._canvas = containerOrCanvas;
      this._el = containerOrCanvas.parentElement || containerOrCanvas;
    } else {
      this._el = containerOrCanvas;
      this._canvas = containerOrCanvas.querySelector("canvas") || document.createElement("canvas");
      if (!this._canvas.parentElement) containerOrCanvas.appendChild(this._canvas);
    }
    this._ctx = this._canvas.getContext("2d");

    this.update(config || {});

    var poolSize = this._config.lod === "hero" ? 36 : this._config.lod === "card" ? 16 : 8;
    this._particles = createParticlePool(poolSize);
    this._seedAmbientParticles();

    /* Listeners */
    var self = this;
    this._onReducedMotion = function (ev) {
      self._calm = Boolean(ev && ev.detail ? ev.detail.enabled : isCalmActive());
    };
    this._onClick = function () {
      if (!self._config.silhouette) self.triggerPet();
    };
    this._onKeyDown = function (e) {
      if ((e.key === "Enter" || e.key === " ") && !self._config.silhouette) {
        self.triggerPet();
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("vcs:reduced-motion-changed", this._onReducedMotion);
    }
    if (this._el && this._config.interactive !== false && !this._config.silhouette) {
      this._el.addEventListener("click", this._onClick);
      this._el.addEventListener("keydown", this._onKeyDown);
    }

    var obs = getSharedObserver();
    if (obs && this._el) {
      if (elementToEngine) elementToEngine.set(this._el, this);
      obs.observe(this._el);
    }

    this._resize();
    this._stepAndDraw(0.016);

    activeEngines.add(this);
    ensureMasterLoop();
  }

  VCSCreatureEngine.prototype._resize = function () {
    var w = Number(this._config.width) || 200;
    var h = Number(this._config.height) || 200;
    var dpr = Math.min(typeof window !== "undefined" ? (window.devicePixelRatio || 1) : 1, 2.0);
    this._cssW = w;
    this._cssH = h;
    this._dpr = dpr;
    this._canvas.width = Math.round(w * dpr);
    this._canvas.height = Math.round(h * dpr);
    this._canvas.style.width = w + "px";
    this._canvas.style.height = h + "px";
    this._canvas.style.display = "block";
  };

  VCSCreatureEngine.prototype.update = function (nextCfg) {
    var c = nextCfg || {};
    var branchLetter = (c.branch && typeof c.branch === "object" ? c.branch.id : c.branch) || "A";
    var branchCol = (c.branch && typeof c.branch === "object" ? c.branch.color : null) || null;
    var width = Number(c.width) || (c.mini ? 48 : 200);
    var height = Number(c.height) || (c.mini ? 48 : 200);
    var lod = c.lod || (c.mini || width <= 79 ? "badge" : width < 175 ? "card" : "hero");
    this._config = {
      lineageId: c.lineageId || c.creatureId || "geo",
      stage: Math.max(1, Math.min(5, Math.round(Number(c.stage) || 1))),
      branch: String(branchLetter).toUpperCase() === "B" ? "B" : "A",
      branchColor: branchCol,
      biomeSkin: c.biomeSkin || "default",
      eclipse: Boolean(c.eclipse),
      magicCircle: c.magicCircle || null,
      equipped: c.equipped || null,
      equippedRelic: c.equippedRelic || null,
      halos: Array.isArray(c.halos) ? c.halos : [],
      edgeBorderTier: c.edgeBorderTier || "none",
      pedestalTier: c.pedestalTier || "slate",
      prestigeAura: c.prestigeAura || "auto",
      ascendedShiny: Boolean(c.ascendedShiny),
      asymMarkings: Boolean(c.asymMarkings),
      flamingEyes: Boolean(c.flamingEyes),
      mood: c.mood || "curious",
      silhouette: Boolean(c.silhouette),
      mirrored: Boolean(c.mirrored),
      interactive: c.interactive !== false,
      width: width,
      height: height,
      lod: lod
    };
    this._pal = resolvePalette(this._config.lineageId, this._config.biomeSkin, this._config.eclipse, this._config.ascendedShiny);
    if (this._canvas) this._resize();
  };

  VCSCreatureEngine.prototype.setCalmMode = function (enabled) {
    this._calm = Boolean(enabled);
  };

  VCSCreatureEngine.prototype._seedAmbientParticles = function () {
    if (!this._particles) return;
    var n = Math.min(this._particles.length, this._config.lod === "hero" ? 12 : 5);
    for (var i = 0; i < n; i++) {
      var p = this._particles[i];
      p.active = true;
      p.kind = "mote";
      p.x = 40 + Math.random() * 320;
      p.y = 50 + Math.random() * 290;
      p.vx = (Math.random() - 0.5) * 12;
      p.vy = -8 - Math.random() * 14;
      p.size = 2.2 + Math.random() * 2.8;
      p.life = Math.random() * 3;
      p.maxLife = 2.6 + Math.random() * 2.4;
      p.color = i % 2 === 0 ? this._pal.hairTip : this._pal.accentBright;
    }
  };

  VCSCreatureEngine.prototype._spawnBurst = function (kind, count) {
    if (!this._particles) return;
    var spawned = 0;
    for (var i = 0; i < this._particles.length && spawned < count; i++) {
      var p = this._particles[i];
      if (p.kind !== "mote" && p.active) continue;
      if (p.kind === "mote" && i < 6) continue;
      var a = (spawned / Math.max(1, count)) * TWO_PI + (Math.random() - 0.5) * 0.4;
      var spd = kind === "star" ? (65 + Math.random() * 75) : (40 + Math.random() * 55);
      p.active = true;
      p.kind = kind;
      p.x = 200 + (Math.random() - 0.5) * 44;
      p.y = 186 + (Math.random() - 0.5) * 36;
      p.vx = Math.cos(a) * spd;
      p.vy = Math.sin(a) * spd - 36;
      p.size = kind === "heart" ? (7 + Math.random() * 4) : (6 + Math.random() * 5);
      p.life = 0;
      p.maxLife = 0.85 + Math.random() * 0.45;
      p.color = kind === "heart" ? (spawned % 2 === 0 ? "#FB7185" : "#FDE047") : (spawned % 2 === 0 ? "#FEF08A" : this._pal.hairBloom);
      spawned++;
    }
  };

  VCSCreatureEngine.prototype.triggerPet = function () {
    this._happyTimer = 1.25;
    this._spawnBurst("heart", this._config.lod === "hero" ? 10 : 6);
    this._spawnBurst("star", this._config.lod === "hero" ? 6 : 3);
  };

  VCSCreatureEngine.prototype.triggerEvolve = function () {
    this._happyTimer = 1.8;
    this._evolveRing = 1.0;
    this._spawnBurst("star", this._config.lod === "hero" ? 16 : 8);
  };

  VCSCreatureEngine.prototype._updateParticles = function (dt, calm) {
    var passiveCap = calm ? Math.max(2, Math.floor((this._config.lod === "hero" ? 12 : 5) * 0.35)) : (this._config.lod === "hero" ? 12 : 5);
    var passiveSeen = 0;
    var speedMult = calm ? 0.45 : 1.0;

    for (var i = 0; i < this._particles.length; i++) {
      var p = this._particles[i];
      if (!p.active) continue;
      if (p.kind === "mote") {
        passiveSeen++;
        if (passiveSeen > passiveCap) continue;
        p.life += dt * speedMult;
        p.x += (p.vx + Math.sin(this._t * 1.4 + p.phase) * 8) * dt * speedMult;
        p.y += p.vy * dt * speedMult;
        if (p.life >= p.maxLife || p.y < 24) {
          p.life = 0;
          p.x = 45 + Math.random() * 310;
          p.y = 300 + Math.random() * 55;
        }
      } else {
        /* Interactive burst particles ALWAYS animate crisply even in Calm Mode */
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= Math.pow(0.28, dt);
        p.vy = p.vy * Math.pow(0.42, dt) - 18 * dt;
        if (p.life >= p.maxLife) {
          p.active = false;
        }
      }
    }
  };

  VCSCreatureEngine.prototype._drawParticles = function (ctx, calm) {
    if (this._config.silhouette) return;
    var passiveCap = calm ? Math.max(2, Math.floor((this._config.lod === "hero" ? 12 : 5) * 0.35)) : (this._config.lod === "hero" ? 12 : 5);
    var passiveDrawn = 0;

    ctx.save();
    for (var i = 0; i < this._particles.length; i++) {
      var p = this._particles[i];
      if (!p.active) continue;
      var u = Math.min(1, p.life / Math.max(0.01, p.maxLife));
      var alpha = p.kind === "mote" ? Math.sin(u * Math.PI) * 0.78 : (1 - u * u);
      if (alpha <= 0.02) continue;

      if (p.kind === "mote") {
        passiveDrawn++;
        if (passiveDrawn > passiveCap) continue;
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, TWO_PI);
        ctx.fill();
      } else if (p.kind === "heart") {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        drawHeart(ctx, p.x, p.y, p.size * (0.75 + u * 0.35));
      } else {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        drawFourPointStar(ctx, p.x, p.y, p.size, p.size * 0.34, u * 2.2);
      }
    }

    /* Expanding Evolve Starlight Ring */
    if (this._evolveRing > 0.01) {
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 4 * this._evolveRing;
      ctx.globalAlpha = this._evolveRing * 0.85;
      ctx.beginPath();
      ctx.arc(200, 200, 40 + (1 - this._evolveRing) * 145, 0, TWO_PI);
      ctx.stroke();
    }
    ctx.restore();
  };

  VCSCreatureEngine.prototype._stepAndDraw = function (dt) {
    if (this._destroyed || !this._ctx) return;

    /* Slight throttle on small thumbnails (30fps) so 15+ simultaneous Sanctum canvases stay silky 60fps */
    if (this._config.lod !== "hero" && this._happyTimer <= 0) {
      this._frameAccum += dt;
      if (this._frameAccum < 0.028) return;
      dt = this._frameAccum;
      this._frameAccum = 0;
    }

    var calm = this._calm || isCalmActive();
    var speedScale = calm ? 0.45 : 1.0;
    this._t += dt * speedScale;

    /* Happy ^ ^ Timer & Evolve Ring */
    if (this._happyTimer > 0) this._happyTimer = Math.max(0, this._happyTimer - dt);
    if (this._evolveRing > 0) this._evolveRing = Math.max(0, this._evolveRing - dt * 1.4);

    /* Natural Periodic Blink */
    this._blinkTimer -= dt;
    if (this._blinkTimer <= 0) {
      var bProgress = -this._blinkTimer / 0.16;
      if (bProgress >= 1) {
        this._blink = 0;
        this._blinkTimer = 2.8 + Math.random() * 2.4;
      } else {
        this._blink = Math.sin(bProgress * Math.PI);
      }
    } else {
      this._blink = 0;
    }

    /* Smooth Pointer-Tracking Pupils (Hero & Card LOD) */
    if (globalPointer.active && this._canvas && !this._config.silhouette && this._config.lod !== "badge") {
      var rect = this._canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        var cx = rect.left + rect.width * 0.54;
        var cy = rect.top + rect.height * 0.46;
        var dx = (globalPointer.x - cx) / Math.max(140, rect.width);
        var dy = (globalPointer.y - cy) / Math.max(140, rect.height);
        var mag = Math.hypot(dx, dy);
        if (mag > 1) { dx /= mag; dy /= mag; }
        if (this._config.mirrored) dx = -dx;
        this._lookX = lerp(this._lookX, dx, Math.min(1, dt * 7));
        this._lookY = lerp(this._lookY, dy, Math.min(1, dt * 7));
      }
    }

    this._updateParticles(dt, calm);

    /* Render 400x400 Logical Scene Scaled to HiDPI Backing Store */
    var ctx = this._ctx;
    var scaleX = this._canvas.width / LOGICAL_SIZE;
    var scaleY = this._canvas.height / LOGICAL_SIZE;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

    var cfg = this._config;
    var pal = this._pal;
    var drawer = SPECIES_DRAWERS[cfg.lineageId] || SPECIES_DRAWERS.geo;
    var isSpirit = Boolean(SPIRIT_SPECIES_SET[cfg.lineageId]);
    var circleType = cfg.magicCircle || DEFAULT_MAGIC_CIRCLES[cfg.lineageId] || "zodiac";
    var renderState = {
      t: this._t,
      blink: this._blink,
      happyTimer: this._happyTimer,
      lookX: this._lookX,
      lookY: this._lookY,
      eclipse: cfg.eclipse,
      flamingEyes: cfg.flamingEyes,
      mood: cfg.mood,
      equipped: cfg.equipped
    };

    ctx.save();
    if (cfg.mirrored) {
      ctx.translate(LOGICAL_SIZE, 0);
      ctx.scale(-1, 1);
    }

    /* Layer 0: Atmospheric Sanctuary Backdrop, God-Rays, Contact Shadow & GeoZone Upgrading Pedestal */
    drawSanctuaryBackdrop(ctx, pal, cfg.stage, this._t, cfg.lod, cfg.silhouette, calm, cfg.pedestalTier);

    /* Layer 0A: Multi-Tier Prestige Aura (Celestial Rings / Aurora / Lightning / Constellations) */
    drawPrestigeAura(ctx, cfg.prestigeAura, cfg.stage, pal, this._t, cfg.lod, cfg.silhouette, calm);

    /* Layer 0B: Animated Arcane Magic Circle Sigil */
    drawMagicCircleSigil(ctx, circleType, pal, cfg.stage, this._t, cfg.eclipse, cfg.silhouette, cfg.lod, isSpirit);

    /* Layer 0C: Back-Hemisphere 3D Orbiting Boss Victory Halo Gems (Elena Young & William Shield) */
    drawOrbitingBossGems(ctx, cfg.halos, this._t, "back", cfg.lod, cfg.silhouette);

    /* Layer 0D: Tiered Glowing Edge Border (Bronze Ember / Silver Frost / Gold Solar / Prismatic) */
    drawPrestigeEdgeBorder(ctx, cfg.edgeBorderTier, pal, this._t, cfg.lod, cfg.silhouette, calm);

    /* Positive-Reinforcement Baby Schema Care Bounce (Happy Pet Tap or Post-Mission Proud Reaction) */
    ctx.save();
    if (!calm && !cfg.silhouette && cfg.lod !== "badge") {
      var hopPhase = this._happyTimer > 0 ? Math.sin(this._happyTimer * 14) : (cfg.mood === "proud" ? Math.sin(this._t * 3.6) * 0.25 : 0);
      if (Math.abs(hopPhase) > 0.01) {
        var hopY = -Math.max(0, hopPhase) * (this._happyTimer > 0 ? 12 : 5);
        var sx = 1 - hopPhase * 0.035;
        var sy = 1 + hopPhase * 0.04;
        ctx.translate(200, 336 + hopY);
        ctx.scale(sx, sy);
        ctx.translate(-200, -336);
      }
    }

    /* Layer 1: Back Hagoromo Scarf & Shop Back-Accessories */
    drawHagoromoScarf(ctx, "back", cfg.stage, this._t, pal, cfg.silhouette);
    var approxCrown = { x: 226, y: cfg.stage === 1 ? 156 : cfg.stage === 2 ? 136 : cfg.stage === 3 ? 114 : 94, s: cfg.stage === 1 ? 1 : 0.85 };
    drawShopBackAccessories(ctx, cfg.equipped, cfg.stage, this._t, pal, { crown: approxCrown }, cfg.silhouette, cfg.branchColor);

    /* Layer 2 & 3: Species Anatomy, Multi-Segment Flowing Hair & Jewel Anime Eyes */
    var anchors = drawer(ctx, cfg.stage, cfg.branch, pal, this._t, renderState, cfg.silhouette);

    /* Layer 3B: Unlockable Asymmetrical Rarity Markings (breaks symmetry for high-prestige earners) */
    if (cfg.asymMarkings) {
      drawAsymmetricalMarkings(ctx, anchors, pal, this._t, cfg.lod, cfg.silhouette);
    }

    /* Layer 4: Front Hagoromo Scarf, Shop Front-Accessories & Subfield Relics */
    drawHagoromoScarf(ctx, "front", cfg.stage, this._t, pal, cfg.silhouette);
    drawShopFrontAccessories(ctx, cfg.equipped, cfg.equippedRelic, cfg.halos, this._t, pal, anchors, cfg.lod, cfg.silhouette);
    ctx.restore();

    /* Layer 4B: Front-Hemisphere 3D Orbiting Boss Victory Halo Gems with Twinkling Light Flares */
    drawOrbitingBossGems(ctx, cfg.halos, this._t, "front", cfg.lod, cfg.silhouette);

    /* Layer 5: Pooled Ambient & Interactive Burst Particles */
    this._drawParticles(ctx, calm);

    ctx.restore();
  };

  VCSCreatureEngine.prototype.destroy = function () {
    if (this._destroyed) return;
    this._destroyed = true;
    activeEngines.delete(this);
    if (typeof window !== "undefined") {
      window.removeEventListener("vcs:reduced-motion-changed", this._onReducedMotion);
    }
    if (this._el) {
      this._el.removeEventListener("click", this._onClick);
      this._el.removeEventListener("keydown", this._onKeyDown);
      var obs = getSharedObserver();
      if (obs) {
        try { obs.unobserve(this._el); } catch (_) {}
      }
      if (elementToEngine) elementToEngine.delete(this._el);
    }
    if (this._canvas) {
      this._canvas.width = 0;
      this._canvas.height = 0;
    }
    this._ctx = null;
    this._canvas = null;
    this._el = null;
    this._particles = null;
  };

  /* ========================================================================
     11. MOUNTING REGISTRY (ZERO LEAKS ACROSS TAB SWITCHES & RE-RENDERS)
     ======================================================================== */
  var hostEngineMap = new Map();

  function pruneDisconnectedEngines() {
    hostEngineMap.forEach(function (eng, hostEl) {
      if (!hostEl || (typeof document !== "undefined" && !document.contains(hostEl))) {
        eng.destroy();
        hostEngineMap.delete(hostEl);
      }
    });
  }

  function destroyAllIn(rootEl) {
    hostEngineMap.forEach(function (eng, hostEl) {
      if (!rootEl || rootEl.contains(hostEl) || (typeof document !== "undefined" && !document.contains(hostEl))) {
        eng.destroy();
        hostEngineMap.delete(hostEl);
      }
    });
  }

  function mountAll(rootEl) {
    pruneDisconnectedEngines();
    var scope = rootEl || (typeof document !== "undefined" ? document : null);
    if (!scope || !scope.querySelectorAll) return 0;
    var hosts = scope.querySelectorAll("[data-vcs-creature-canvas]");
    var mounted = 0;
    for (var i = 0; i < hosts.length; i++) {
      var host = hosts[i];
      var raw = host.getAttribute("data-vcs-creature-canvas");
      if (!raw) continue;
      var cfg = null;
      try { cfg = JSON.parse(raw); } catch (_) { continue; }
      var existing = hostEngineMap.get(host);
      if (existing && !existing._destroyed) {
        existing.update(cfg);
      } else {
        var eng = new VCSCreatureEngine(host, cfg);
        hostEngineMap.set(host, eng);
      }
      mounted++;
    }
    return mounted;
  }

  function triggerAllEvolve(rootEl) {
    hostEngineMap.forEach(function (eng, hostEl) {
      if (!rootEl || rootEl.contains(hostEl)) eng.triggerEvolve();
    });
  }

  function getActiveCount() {
    pruneDisconnectedEngines();
    return activeEngines.size;
  }

  global.VCSCreatureEngine = VCSCreatureEngine;
  global.VCS_CREATURE_CANVAS_REGISTRY = {
    mountAll: mountAll,
    destroyAllIn: destroyAllIn,
    pruneDisconnectedEngines: pruneDisconnectedEngines,
    triggerAllEvolve: triggerAllEvolve,
    getActiveCount: getActiveCount
  };
})(typeof window !== "undefined" ? window : globalThis);
