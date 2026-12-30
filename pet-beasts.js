/* ==========================================================================
   VCS MYTHICAL BEASTS ENGINE — MODERN FANTASY COMIC x POKEMON OVERHAUL
   - Non-destructively maps all 6 saved species IDs (lumifox, otter, turtle,
     owlgriffin, maplesprite, lynx) to fantastical comic-book beasts.
   - 4 Evolution Generations per beast:
       Gen 1 (Spark / Hatchling, Lv 1-3)
       Gen 2 (Awakened / Mythic, Lv 4-7)
       Gen 3 (Ascended / Sovereign, Lv 8-9)
       Gen 4 (Astral / Prismatic Sovereign, Lv 10 or Mythic Rarity)
   - Layered Magical VFX on EVERY beast:
       1. Living Elemental Auras (SVG bloom + breathing radial/conic waves + motes)
       2. Orbiting Floating Charms behind & in front of beast with 4-pt star-glints
       3. Luminous Burning Eyes with white-hot core, animated corner flame-trails
          & 0.8s surge flare on pet tap / feed / Quick Check / level-up
   - Collectible Fantasy Beast Selector, Generation Preview & Evolution Cutscene
   - Strictly GPU-composited, Chromebook 60fps safe, zero localStorage regressions.
   ========================================================================== */
window.VCS_BEASTS = (function () {
  "use strict";

  var STORE_KEY = "vcs_pet_beasts_v1";
  var uidSeq = 0;
  var surgeTimers = new WeakMap();
  var cutsceneTimers = [];
  var cutsceneEl = null;
  var cutsceneActive = false;

  /* ------------------------------------------------------------------------
     1. SIX FANTASTICAL COMIC-BOOK BEAST ARCHETYPES (MAPPED 1:1 TO SAVED IDS)
     ------------------------------------------------------------------------ */
  var BEASTS = {
    lumifox: {
      id: "lumifox",
      baseName: "Lumifox",
      archetype: "Solar Kitsune",
      element: "Solar Wildfire",
      elemIcon: "flame",
      eggHint: "Meadow Egg",
      charmType: "solar-bell",
      moteShape: "spark",
      pal: {
        ink: "#16111f",
        bodyLight: "#ff7e36",
        bodyMid: "#d9481f",
        bodyDark: "#381c36",
        belly: "#fff5dc",
        rim: "#fef08a",
        accent: "#fbbf24",
        accent2: "#f43f5e",
        aura1: "#ff6b1a",
        aura2: "#fde047",
        eyeIris: "#ff9900",
        eyeRim: "#dc2626",
        flameOuter: "#ff5500",
        flameInner: "#fffbeb",
        skyTop: "#2b163b",
        skyBot: "#5c2535"
      },
      gens: [
        { gen: 1, tier: "Spark",     title: "Ember Kit",           req: "Lv. 1",  desc: "Compact solar kitsune hatchling with flame-tipped tail & 1 orbiting solar bell." },
        { gen: 2, tier: "Awakened",  title: "Blaze Kitsune",       req: "Lv. 4",  desc: "Curved obsidian-gold horns, 3 fanned ember tails & pulsing wildfire aura." },
        { gen: 3, tier: "Ascended",  title: "Solstice Sovereign",  req: "Lv. 8",  desc: "5 radiant tails, blazing solar wings, floating rune halo & 5 twinkling charms." },
        { gen: 4, tier: "Astral",    title: "Prismatic Solstice",  req: "Lv. 10 / Mythic", desc: "Iridescent Astral foil sovereign radiating celestial solar prisms." }
      ]
    },

    otter: {
      id: "otter",
      baseName: "Champlain Otter",
      archetype: "Astral Tide-Otter",
      element: "Astral Tide",
      elemIcon: "wave",
      eggHint: "River Egg",
      charmType: "crescent-moon",
      moteShape: "orb",
      pal: {
        ink: "#0f172a",
        bodyLight: "#38bdf8",
        bodyMid: "#1d4ed8",
        bodyDark: "#172554",
        belly: "#e0f7ff",
        rim: "#bae6fd",
        accent: "#22d3ee",
        accent2: "#818cf8",
        aura1: "#0ea5e9",
        aura2: "#818cf8",
        eyeIris: "#06b6d4",
        eyeRim: "#1e3a8a",
        flameOuter: "#38bdf8",
        flameInner: "#f0f9ff",
        skyTop: "#0f1c3f",
        skyBot: "#15406b"
      },
      gens: [
        { gen: 1, tier: "Spark",     title: "Ripple Pup",          req: "Lv. 1",  desc: "Star-freckled tide otter clutching an astral pearl with 1 orbiting crescent moon." },
        { gen: 2, tier: "Awakened",  title: "Tidecaller Otter",    req: "Lv. 4",  desc: "Sweeping crystal hydro-horns, glowing rune bracers & translucent ribbon fins." },
        { gen: 3, tier: "Ascended",  title: "Champlain Leviathan", req: "Lv. 8",  desc: "Spectral tide-wings, lunar rune halo, roaring star-vortex tail & 5 charms." },
        { gen: 4, tier: "Astral",    title: "Prismatic Leviathan", req: "Lv. 10 / Mythic", desc: "Iridescent Astral foil sovereign commanding deep cosmic tides." }
      ]
    },

    turtle: {
      id: "turtle",
      baseName: "Moss-Turtle",
      archetype: "Verdant Rune-Tortoise",
      element: "Verdant Rune",
      elemIcon: "leaf",
      eggHint: "Meadow Egg",
      charmType: "rune-stone",
      moteShape: "diamond",
      pal: {
        ink: "#0e1d16",
        bodyLight: "#34d399",
        bodyMid: "#059669",
        bodyDark: "#064e3b",
        belly: "#fef3c7",
        rim: "#bef264",
        accent: "#f59e0b",
        accent2: "#10b981",
        aura1: "#10b981",
        aura2: "#fbbf24",
        eyeIris: "#f59e0b",
        eyeRim: "#065f46",
        flameOuter: "#84cc16",
        flameInner: "#fef9c3",
        skyTop: "#0e2922",
        skyBot: "#1f4f38"
      },
      gens: [
        { gen: 1, tier: "Spark",     title: "Sprout Terrapin",     req: "Lv. 1",  desc: "Faceted jade-shell hatchling with a glowing amber rune & 1 floating runestone." },
        { gen: 2, tier: "Awakened",  title: "Runeshell Guardian",  req: "Lv. 4",  desc: "Jagged emerald carapace spikes, earthen brow-horns & amber magma rune seams." },
        { gen: 3, tier: "Ascended",  title: "Jade World-Titan",    req: "Lv. 8",  desc: "Crystal spirit-wings bursting from an ancient citadel shell + floating rune halo." },
        { gen: 4, tier: "Astral",    title: "Prismatic World-Titan", req: "Lv. 10 / Mythic", desc: "Iridescent diamond-jade sovereign etched with living celestial runes." }
      ]
    },

    owlgriffin: {
      id: "owlgriffin",
      baseName: "Owl-Griffin",
      archetype: "Frost-Tempest Griffin",
      element: "Frost Tempest",
      elemIcon: "bolt",
      eggHint: "River Egg",
      charmType: "frost-crystal",
      moteShape: "diamond",
      pal: {
        ink: "#15142b",
        bodyLight: "#cbd5e1",
        bodyMid: "#6366f1",
        bodyDark: "#312e81",
        belly: "#f8fafc",
        rim: "#e0f2fe",
        accent: "#a855f7",
        accent2: "#38bdf8",
        aura1: "#8b5cf6",
        aura2: "#bae6fd",
        eyeIris: "#a855f7",
        eyeRim: "#1e1b4b",
        flameOuter: "#c084fc",
        flameInner: "#f0f9ff",
        skyTop: "#1a183b",
        skyBot: "#2d356b"
      },
      gens: [
        { gen: 1, tier: "Spark",     title: "Frostlet Chick",      req: "Lv. 1",  desc: "Sharp-eyed frost-silver fledgling with crystal brow crest & 1 frost prism." },
        { gen: 2, tier: "Awakened",  title: "Galewing Griffin",    req: "Lv. 4",  desc: "Sweeping violet horn-plumes, wide feathered crystal wings & storm-rune chest." },
        { gen: 3, tier: "Ascended",  title: "Tempest Arch-Griffin",req: "Lv. 8",  desc: "Full spectral blizzard wings, arcane snowflake halo & crackling frost mane." },
        { gen: 4, tier: "Astral",    title: "Prismatic Arch-Griffin", req: "Lv. 10 / Mythic", desc: "Iridescent aurora-prism sovereign soaring above every logical fallacy." }
      ]
    },

    maplesprite: {
      id: "maplesprite",
      baseName: "Maple Sprite",
      archetype: "Cinder-Maple Spirit",
      element: "Cinder Maple",
      elemIcon: "maple",
      eggHint: "Meadow Egg",
      charmType: "maple-ember",
      moteShape: "spark",
      pal: {
        ink: "#231015",
        bodyLight: "#fb7185",
        bodyMid: "#e11d48",
        bodyDark: "#7f1d1d",
        belly: "#fef3c7",
        rim: "#fde68a",
        accent: "#f59e0b",
        accent2: "#fb923c",
        aura1: "#f43f5e",
        aura2: "#fbbf24",
        eyeIris: "#f97316",
        eyeRim: "#881337",
        flameOuter: "#f43f5e",
        flameInner: "#fef9c3",
        skyTop: "#33121c",
        skyBot: "#66221c"
      },
      gens: [
        { gen: 1, tier: "Spark",     title: "Emberling Sprite",    req: "Lv. 1",  desc: "Glowing autumn forest spirit in a crimson maple mantle with 1 amber sigil." },
        { gen: 2, tier: "Awakened",  title: "Blaze-Leaf Dryad",    req: "Lv. 4",  desc: "Sculpted amber-wood antlers, fiery layered leaf wings & golden sap runes." },
        { gen: 3, tier: "Ascended",  title: "Autumn Monarch",      req: "Lv. 8",  desc: "Blazing crimson phoenix-leaf wings, flaming crystal antlers & sun-maple halo." },
        { gen: 4, tier: "Astral",    title: "Prismatic Monarch",   req: "Lv. 10 / Mythic", desc: "Iridescent ember-foil spirit crowned in eternal Vermont autumn fire." }
      ]
    },

    lynx: {
      id: "lynx",
      baseName: "Summit Lynx",
      archetype: "Starlight Astral Lynx",
      element: "Celestial Nebula",
      elemIcon: "star",
      eggHint: "Starlight Egg",
      charmType: "star-sigil",
      moteShape: "orb",
      pal: {
        ink: "#120d24",
        bodyLight: "#a855f7",
        bodyMid: "#581c87",
        bodyDark: "#1e123b",
        belly: "#f5e9ff",
        rim: "#f9a8d4",
        accent: "#f472b6",
        accent2: "#38bdf8",
        aura1: "#c084fc",
        aura2: "#38bdf8",
        eyeIris: "#ec4899",
        eyeRim: "#3b0764",
        flameOuter: "#e879f9",
        flameInner: "#e0f2fe",
        skyTop: "#130d2b",
        skyBot: "#361a5c"
      },
      gens: [
        { gen: 1, tier: "Spark",     title: "Starpaw Kit",         req: "Lv. 1",  desc: "Obsidian-violet lynx kit with glowing constellation ears & 1 star-sigil." },
        { gen: 2, tier: "Awakened",  title: "Nebula Stalker",      req: "Lv. 4",  desc: "Curved crescent astral horns, magenta-cyan galaxy stripes & nebula scarf." },
        { gen: 3, tier: "Ascended",  title: "Eclipse Sovereign",   req: "Lv. 8",  desc: "Translucent nebula wings, roaring cosmic mane, eclipse halo & 5 charms." },
        { gen: 4, tier: "Astral",    title: "Prismatic Eclipse",   req: "Lv. 10 / Mythic", desc: "Iridescent Astral foil sovereign striding between constellations." }
      ]
    }
  };

  var SPECIES_ORDER = ["lumifox", "otter", "turtle", "owlgriffin", "maplesprite", "lynx"];

  /* ------------------------------------------------------------------------
     2. SAFE STATE STORAGE & GENERATION HELPERS
     ------------------------------------------------------------------------ */
  function readStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === "object") {
        return {
          lastSeenGen: parsed.lastSeenGen && typeof parsed.lastSeenGen === "object" ? parsed.lastSeenGen : {},
          previewGen: parsed.previewGen && typeof parsed.previewGen === "object" ? parsed.previewGen : {}
        };
      }
    } catch (e) { /* fallback cleanly */ }
    return { lastSeenGen: {}, previewGen: {} };
  }

  function writeStore(obj) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(obj));
    } catch (e) { /* ignore quota / private mode */ }
  }

  function getBeastMeta(speciesId) {
    return BEASTS[speciesId] || BEASTS.lumifox;
  }

  function getBeastGeneration(xp, rarity) {
    var lv = 1;
    try {
      if (window.VCS_STATE && typeof window.VCS_STATE.getExplorerProgress === "function") {
        lv = window.VCS_STATE.getExplorerProgress({ xp: xp || 0 }).level || 1;
      }
    } catch (e) { lv = 1; }
    if (lv >= 10 || rarity === "mythic") return 4;
    if (lv >= 8) return 3;
    if (lv >= 4) return 2;
    return 1;
  }

  function isReducedMotion() {
    if (document.body && document.body.classList.contains("is-calm-mode")) return true;
    try {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { return false; }
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function elemBadgeIcon(kind, color) {
    var c = color || "#fde047";
    if (kind === "wave") {
      return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 10 Q5 6 8 10 T14 10 M2 6 Q5 2 8 6 T14 6" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round"/></svg>';
    }
    if (kind === "leaf") {
      return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 C3 6 8 3 13 3 C13 9 10 13 3 13 Z" fill="' + c + '"/><path d="M3 13 L10 6" stroke="#064e3b" stroke-width="1.4"/></svg>';
    }
    if (kind === "bolt") {
      return '<svg viewBox="0 0 16 16" aria-hidden="true"><polygon points="9,1 3,9 8,9 7,15 13,7 8,7" fill="' + c + '"/></svg>';
    }
    if (kind === "maple") {
      return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1 L10 5 L14 4 L11.5 8 L14 10 L9.5 11 L8 15 L6.5 11 L2 10 L4.5 8 L2 4 L6 5 Z" fill="' + c + '"/></svg>';
    }
    if (kind === "star") {
      return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1 L9.8 6.2 L15 8 L9.8 9.8 L8 15 L6.2 9.8 L1 8 L6.2 6.2 Z" fill="' + c + '"/></svg>';
    }
    return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1 C11 5 13 7.4 13 10.2 C13 13 10.8 15 8 15 C5.2 15 3 13 3 10.2 C3 8 4.4 6 6 4.4 C6 6.2 7 7 7.6 6.2 C7.8 4.2 8 2.4 8 1 Z" fill="' + c + '"/></svg>';
  }

  /* ------------------------------------------------------------------------
     3. MAGICAL VFX SVG HELPERS: BURNING EYES, ORBITING CHARMS & HALOS
     ------------------------------------------------------------------------ */
  function starGlintPath(cx, cy, r) {
    var inner = r * 0.28;
    return "M" + cx + " " + (cy - r) +
      " L" + (cx + inner) + " " + (cy - inner) +
      " L" + (cx + r) + " " + cy +
      " L" + (cx + inner) + " " + (cy + inner) +
      " L" + cx + " " + (cy + r) +
      " L" + (cx - inner) + " " + (cy + inner) +
      " L" + (cx - r) + " " + cy +
      " L" + (cx - inner) + " " + (cy - inner) + " Z";
  }

  /* Burning Luminous Eyes with White-Hot Core, Elemental Iris, SVG Bloom & Corner Flame-Trails */
  function renderBurningEyes(lx, rx, y, pal, gen, uid, compact, sil) {
    if (sil) return "";
    var flameScale = gen >= 3 ? 1.32 : gen === 2 ? 1.12 : 0.86;
    var eyeRx = gen === 1 ? 6.8 : 7.4;
    var eyeRy = gen === 1 ? 7.6 : 6.4;
    var glowFilter = compact ? "" : ' filter="url(#pb_eyeglow_' + uid + ')"';

    function drawOneEye(cx, isLeft) {
      var dir = isLeft ? -1 : 1;
      var cornerX = cx + dir * (eyeRx - 0.8);
      var cornerY = y - 1.2;
      var fLen = 18 * flameScale;
      var fRise = 15 * flameScale;
      var clsOuter = isLeft ? "pb-eye-flame-l" : "pb-eye-flame-r";
      var clsInner = isLeft ? "pb-eye-flame-inner-l" : "pb-eye-flame-inner-r";

      /* Outer wispy flame trail sweeping upward & outward from eye corner */
      var outerFlamePath =
        "M" + cornerX + " " + (cornerY + 2.2) +
        " Q" + (cornerX + dir * (fLen * 0.55)) + " " + (cornerY - fRise * 0.35) + " " + (cornerX + dir * fLen) + " " + (cornerY - fRise) +
        " Q" + (cornerX + dir * (fLen * 0.72)) + " " + (cornerY - fRise * 0.12) + " " + (cornerX + dir * (fLen * 0.62)) + " " + (cornerY - fRise * 0.62) +
        " Q" + (cornerX + dir * (fLen * 0.32)) + " " + (cornerY - fRise * 0.42) + " " + cornerX + " " + (cornerY - 2.6) + " Z";

      /* Inner white-hot flame filament */
      var innerFlamePath =
        "M" + cornerX + " " + (cornerY + 1) +
        " Q" + (cornerX + dir * (fLen * 0.38)) + " " + (cornerY - fRise * 0.28) + " " + (cornerX + dir * (fLen * 0.66)) + " " + (cornerY - fRise * 0.68) +
        " Q" + (cornerX + dir * (fLen * 0.24)) + " " + (cornerY - fRise * 0.36) + " " + cornerX + " " + (cornerY - 1.5) + " Z";

      /* Comic expressive brow line (fiercer on Gen 2-4, cute arched on Gen 1) */
      var browPath = gen >= 2
        ? "M" + (cx - dir * (eyeRx + 2.2)) + " " + (y - 3.6) + " Q" + cx + " " + (y - 7.8) + " " + (cx + dir * (eyeRx + 2.8)) + " " + (y - 5.4)
        : "M" + (cx - dir * (eyeRx + 1)) + " " + (y - 6.6) + " Q" + cx + " " + (y - 9.4) + " " + (cx + dir * (eyeRx + 1.5)) + " " + (y - 6.2);

      return (
        '<g class="pb-eye-unit">' +
          /* Outer glowing aura halo */
          '<ellipse class="pb-eye-glow" cx="' + cx + '" cy="' + y + '" rx="' + (eyeRx + 4.2) + '" ry="' + (eyeRy + 3.6) + '" fill="' + pal.flameOuter + '" opacity="0.48"' + glowFilter + '/>' +
          /* Flickering corner flame trails */
          '<path class="' + clsOuter + '" d="' + outerFlamePath + '" fill="' + pal.flameOuter + '" opacity="0.94"' + glowFilter + '/>' +
          '<path class="' + clsInner + '" d="' + innerFlamePath + '" fill="' + pal.flameInner + '" opacity="0.96"/>' +
          /* Crisp comic ink eye socket */
          '<ellipse cx="' + cx + '" cy="' + y + '" rx="' + eyeRx + '" ry="' + eyeRy + '" fill="' + pal.ink + '" stroke="' + pal.ink + '" stroke-width="1.6"/>' +
          /* Radiant elemental iris */
          '<ellipse class="pb-eye-glow" cx="' + cx + '" cy="' + (y + 0.4) + '" rx="' + (eyeRx - 1.5) + '" ry="' + (eyeRy - 1.5) + '" fill="url(#pb_iris_' + uid + ')"/>' +
          /* White-hot luminous pupil core */
          '<ellipse cx="' + cx + '" cy="' + (y - 0.2) + '" rx="' + (eyeRx * 0.42) + '" ry="' + (eyeRy * 0.48) + '" fill="#ffffff" opacity="0.98"/>' +
          /* Comic specular sparkle dot */
          '<circle cx="' + (cx - dir * 2.1) + '" cy="' + (y - 2.4) + '" r="1.8" fill="#ffffff"/>' +
          /* Crisp comic brow ink stroke */
          '<path d="' + browPath + '" fill="none" stroke="' + pal.ink + '" stroke-width="2.5" stroke-linecap="round"/>' +
        '</g>'
      );
    }

    return '<g class="pb-eyes">' + drawOneEye(lx, true) + drawOneEye(rx, false) + '</g>';
  }

  /* Archetype-Specific Orbiting Charm Shapes + 4-Point Twinkling Star-Glint */
  function renderSingleCharm(charmType, x, y, scale, pal, orbitCls, glintDelayCls, compact) {
    var shape = "";
    if (charmType === "solar-bell") {
      shape =
        '<circle cx="0" cy="0" r="8.5" fill="' + pal.accent + '" stroke="' + pal.ink + '" stroke-width="1.9"/>' +
        '<path d="M-7 0 Q0 4 7 0" fill="none" stroke="' + pal.ink + '" stroke-width="1.5"/>' +
        '<circle cx="0" cy="3" r="2.2" fill="' + pal.flameOuter + '"/>' +
        '<path d="M-4 -8 Q0 -13 4 -8" fill="none" stroke="' + pal.rim + '" stroke-width="2"/>';
    } else if (charmType === "crescent-moon") {
      shape =
        '<path d="M4 -9 A9.5 9.5 0 1 0 4 9 A7 7 0 1 1 4 -9 Z" fill="' + pal.rim + '" stroke="' + pal.ink + '" stroke-width="1.7"/>' +
        '<circle cx="5" cy="0" r="2.6" fill="' + pal.accent + '"/>';
    } else if (charmType === "rune-stone") {
      shape =
        '<polygon points="0,-10 7.5,-3 5.5,9 -5.5,9 -7.5,-3" fill="#1e3a2f" stroke="' + pal.ink + '" stroke-width="1.8"/>' +
        '<path d="M0 -6 L0 5 M-3 -2 L0 -5 L3 -2 M-3 2 L3 -1" fill="none" stroke="' + pal.accent + '" stroke-width="1.8" stroke-linecap="round"/>';
    } else if (charmType === "frost-crystal") {
      shape =
        '<polygon points="0,-11 6.5,0 0,11 -6.5,0" fill="' + pal.rim + '" stroke="' + pal.ink + '" stroke-width="1.8"/>' +
        '<polygon points="0,-7 3.2,0 0,7 -3.2,0" fill="' + pal.accent + '" opacity="0.88"/>';
    } else if (charmType === "maple-ember") {
      shape =
        '<path d="M0 -10 L2.5 -4 L9 -5 L5 0 L8 4 L2 4 L0 10 L-2 4 L-8 4 L-5 0 L-9 -5 L-2.5 -4 Z" fill="' + pal.accent + '" stroke="' + pal.ink + '" stroke-width="1.6"/>' +
        '<circle cx="0" cy="0" r="2.5" fill="#fffbeb"/>';
    } else {
      shape =
        '<path d="' + starGlintPath(0, 0, 10) + '" fill="' + pal.accent + '" stroke="' + pal.ink + '" stroke-width="1.6"/>' +
        '<circle cx="0" cy="0" r="3" fill="' + pal.accent2 + '"/>';
    }

    var glint = compact ? "" :
      '<path class="pb-charm-glint ' + (glintDelayCls || "") + '" d="' + starGlintPath(5.5, -6.5, 6.2) + '" fill="#ffffff"/>';

    return (
      '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')">' +
        '<g class="pb-charm-orbit ' + orbitCls + '">' +
          shape +
          glint +
        '</g>' +
      '</g>'
    );
  }

  /* Splits orbiting charms across BACK layer (behind beast) & FRONT layer (in front) */
  function renderCharmLayers(beast, gen, compact, sil) {
    if (sil) return { back: "", front: "" };
    var ct = beast.charmType;
    var pal = beast.pal;
    var back = "";
    var front = "";

    if (gen <= 1) {
      front += renderSingleCharm(ct, 184, 72, 0.92, pal, "pb-charm-orbit--f1", "", compact);
    } else if (gen === 2) {
      back  += renderSingleCharm(ct, 52, 64, 0.84, pal, "pb-charm-orbit--b1", "pb-charm-glint--d1", compact);
      front += renderSingleCharm(ct, 188, 66, 0.95, pal, "pb-charm-orbit--f1", "", compact);
      front += renderSingleCharm(ct, 60, 146, 0.86, pal, "pb-charm-orbit--f2", "pb-charm-glint--d2", compact);
    } else {
      /* Gen 3 & Gen 4: 5 orbiting twinkling charms passing both behind & in front! */
      back  += renderSingleCharm(ct, 46, 58, 0.88, pal, "pb-charm-orbit--b1", "pb-charm-glint--d1", compact);
      back  += renderSingleCharm(ct, 194, 138, 0.85, pal, "pb-charm-orbit--b2", "pb-charm-glint--d3", compact);
      front += renderSingleCharm(ct, 194, 58, 1.0, pal, "pb-charm-orbit--f1", "", compact);
      front += renderSingleCharm(ct, 52, 148, 0.94, pal, "pb-charm-orbit--f2", "pb-charm-glint--d2", compact);
      front += renderSingleCharm(ct, 120, 34, 0.88, pal, "pb-charm-orbit--f3", "pb-charm-glint--d4", compact);
    }
    return { back: back, front: front };
  }

  /* Floating Rune Halo behind Sovereign (Gen 3 & Gen 4) */
  function renderSovereignHalo(pal, gen, isAstral, uid, compact) {
    if (gen < 3) return "";
    var strokeCol = isAstral ? "url(#pb_prism_" + uid + ")" : pal.rim;
    var filt = compact ? "" : ' filter="url(#pb_bloom_' + uid + ')"';
    return (
      '<g class="pb-halo-spin"' + filt + '>' +
        '<circle cx="120" cy="88" r="64" fill="none" stroke="' + strokeCol + '" stroke-width="2.4" stroke-dasharray="10 7" opacity="0.88"/>' +
        '<circle cx="120" cy="88" r="54" fill="none" stroke="' + pal.accent + '" stroke-width="1.6" stroke-dasharray="4 9" opacity="0.78"/>' +
        '<path d="' + starGlintPath(120, 24, 7) + '" fill="' + pal.rim + '"/>' +
        '<path d="' + starGlintPath(184, 88, 5.5) + '" fill="' + pal.accent + '"/>' +
        '<path d="' + starGlintPath(56, 88, 5.5) + '" fill="' + pal.accent2 + '"/>' +
      '</g>'
    );
  }

  /* ------------------------------------------------------------------------
     4. BESPOKE COMIC-BOOK x POKEMON SILHOUETTE GENERATORS (6 BEASTS x 4 GENS)
     ------------------------------------------------------------------------ */
  function renderLumifoxBody(pal, gen, uid, compact, sil) {
    var sw = 2.6;
    var wings = gen >= 3
      ? '<g class="pb-wing-l">' +
          '<path d="M90 116 Q42 74 22 92 Q36 112 24 128 Q56 132 86 134 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
          '<path d="M84 118 Q48 92 32 98" fill="none" stroke="' + pal.rim + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '</g>' +
        '<g class="pb-wing-r">' +
          '<path d="M150 116 Q198 74 218 92 Q204 112 216 128 Q184 132 154 134 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
          '<path d="M156 118 Q192 92 208 98" fill="none" stroke="' + pal.rim + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '</g>'
      : "";

    /* Fanned Flaming Kitsune Tails (1 -> 3 -> 5) */
    var tails = '<g class="pb-tail-sway">';
    if (gen >= 3) {
      tails += '<path d="M138 148 Q206 118 214 66 Q192 74 176 98 Q166 122 140 132 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>';
      tails += '<path d="M102 148 Q34 118 26 66 Q48 74 64 98 Q74 122 100 132 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>';
    }
    if (gen >= 2) {
      tails += '<path d="M142 152 Q212 148 206 96 Q188 98 172 118 Q160 134 140 138 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>';
      tails += '<path d="M192 98 Q206 98 203 114 Q190 112 186 104 Z" fill="' + pal.rim + '"/>';
      tails += '<path d="M98 152 Q36 146 42 102 Q58 106 72 124 Q84 138 100 140 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>';
    }
    tails +=
      '<path d="M136 154 Q194 162 192 112 Q176 102 160 124 Q152 140 134 142 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<path d="M178 108 Q192 110 189 128 Q176 125 173 115 Z" fill="' + pal.rim + '"/>' +
    '</g>';

    /* Curved Obsidian-Gold Astral Horns (Gen 2+) */
    var horns = gen >= 2
      ? '<path d="M100 64 Q88 38 72 34 Q86 48 92 68 Z" fill="' + pal.bodyDark + '" stroke="' + pal.ink + '" stroke-width="2.2"/>' +
        '<path d="M96 60 Q86 42 75 37" fill="none" stroke="' + pal.rim + '" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M140 64 Q152 38 168 34 Q154 48 148 68 Z" fill="' + pal.bodyDark + '" stroke="' + pal.ink + '" stroke-width="2.2"/>' +
        '<path d="M144 60 Q154 42 165 37" fill="none" stroke="' + pal.rim + '" stroke-width="1.8" stroke-linecap="round"/>'
      : "";

    /* Sovereign Mane (Gen 3+) */
    var mane = gen >= 3
      ? '<path d="M74 114 L64 130 L84 128 L88 146 L104 134 L120 148 L136 134 L152 146 L156 128 L176 130 L166 114 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="2.4" stroke-linejoin="round"/>'
      : "";

    return (
      wings + tails +
      /* Torso + 2-Step Cel Shadow */
      '<ellipse cx="120" cy="146" rx="' + (gen >= 2 ? 36 : 33) + '" ry="' + (gen >= 2 ? 31 : 28) + '" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<path d="M94 166 Q120 178 148 164 Q142 146 128 152 Q112 160 94 166 Z" fill="' + pal.bodyDark + '" opacity="0.48"/>' +
      /* Fluffy Solar Chest Ruff */
      '<path d="M96 128 Q120 118 144 128 L136 154 L120 162 L104 154 Z" fill="' + pal.belly + '" stroke="' + pal.ink + '" stroke-width="2.2" stroke-linejoin="round"/>' +
      /* Paws */
      '<ellipse cx="101" cy="172" rx="11" ry="7" fill="' + pal.bodyDark + '" stroke="' + pal.ink + '" stroke-width="2.2"/>' +
      '<ellipse cx="139" cy="172" rx="11" ry="7" fill="' + pal.bodyDark + '" stroke="' + pal.ink + '" stroke-width="2.2"/>' +
      mane +
      /* Oversized Comic Kitsune Ears */
      '<polygon points="86,84 68,36 108,66" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<polygon points="86,78 75,48 102,67" fill="' + pal.rim + '"/>' +
      '<polygon points="154,84 172,36 132,66" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<polygon points="154,78 165,48 138,67" fill="' + pal.rim + '"/>' +
      horns +
      /* Angular Fox Head + Dramatic Upper Rim Light */
      '<path d="M80 96 Q84 64 120 62 Q156 64 160 96 Q156 122 120 128 Q84 122 80 96 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<path d="M90 74 Q120 62 150 74" fill="none" stroke="' + pal.rim + '" stroke-width="2.8" stroke-linecap="round" opacity="0.82"/>' +
      /* White Cheek Tufts & Forehead Rune */
      '<path d="M84 106 Q102 124 120 126 Q138 124 156 106 Q142 112 120 108 Q98 112 84 106 Z" fill="' + pal.belly + '"/>' +
      '<polygon points="120,70 124,78 120,84 116,78" fill="' + pal.rim + '" stroke="' + pal.ink + '" stroke-width="1.2"/>' +
      /* Nose & Confident Comic Smirk */
      '<polygon points="115,108 125,108 120,113" fill="' + pal.ink + '"/>' +
      '<path d="M113 116 Q120 121 127 116" fill="none" stroke="' + pal.ink + '" stroke-width="2.2" stroke-linecap="round"/>' +
      renderBurningEyes(103, 137, 96, pal, gen, uid, compact, sil)
    );
  }

  function renderOtterBody(pal, gen, uid, compact, sil) {
    var sw = 2.6;
    var wings = gen >= 3
      ? '<g class="pb-wing-l">' +
          '<path d="M88 120 Q36 82 20 104 Q40 120 28 140 Q62 142 86 138 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" opacity="0.92"/>' +
          '<path d="M82 122 Q46 102 32 110" fill="none" stroke="' + pal.rim + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '</g>' +
        '<g class="pb-wing-r">' +
          '<path d="M152 120 Q204 82 220 104 Q200 120 212 140 Q178 142 154 138 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" opacity="0.92"/>' +
          '<path d="M158 122 Q194 102 208 110" fill="none" stroke="' + pal.rim + '" stroke-width="2.4" stroke-linecap="round"/>' +
        '</g>'
      : "";

    var tail =
      '<g class="pb-tail-sway">' +
        '<path d="M144 154 Q206 160 202 108 Q186 92 168 116 Q160 134 144 138 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
        (gen >= 2 ? '<path d="M198 112 Q216 96 208 82 Q194 94 188 106 Z" fill="' + pal.accent + '" stroke="' + pal.ink + '" stroke-width="2"/>' : '') +
        '<path d="M162 140 Q188 138 192 116" fill="none" stroke="' + pal.rim + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g>';

    var hydroHorns = gen >= 2
      ? '<path d="M94 68 Q74 44 64 52 Q76 62 88 74 Z" fill="' + pal.accent + '" stroke="' + pal.ink + '" stroke-width="2.2"/>' +
        '<path d="M146 68 Q166 44 176 52 Q164 62 152 74 Z" fill="' + pal.accent + '" stroke="' + pal.ink + '" stroke-width="2.2"/>'
      : "";

    return (
      wings + tail +
      /* Sleek Hydro Body */
      '<ellipse cx="120" cy="144" rx="' + (gen >= 2 ? 38 : 35) + '" ry="33" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<ellipse cx="120" cy="148" rx="23" ry="22" fill="' + pal.belly + '" stroke="' + pal.ink + '" stroke-width="1.8"/>' +
      /* Glowing Astral Tide Pearl Held in Paws */
      '<circle cx="120" cy="148" r="' + (gen >= 3 ? 13 : 10.5) + '" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="2.1"/>' +
      '<circle cx="116" cy="144" r="3.4" fill="#ffffff" opacity="0.9"/>' +
      /* Forepaws with Rune Bands */
      '<ellipse cx="99" cy="148" rx="10" ry="6.5" fill="' + pal.bodyDark + '" stroke="' + pal.ink + '" stroke-width="2.2"/>' +
      '<ellipse cx="141" cy="148" rx="10" ry="6.5" fill="' + pal.bodyDark + '" stroke="' + pal.ink + '" stroke-width="2.2"/>' +
      /* Ears */
      '<circle cx="84" cy="74" r="11" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<circle cx="156" cy="74" r="11" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      hydroHorns +
      /* Head + Rim Highlight */
      '<ellipse cx="120" cy="96" rx="39" ry="31" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<path d="M90 74 Q120 62 150 74" fill="none" stroke="' + pal.rim + '" stroke-width="2.8" stroke-linecap="round" opacity="0.85"/>' +
      /* Snout + Forehead Crescent Rune */
      '<ellipse cx="120" cy="110" rx="19" ry="12" fill="' + pal.belly + '" stroke="' + pal.ink + '" stroke-width="1.6"/>' +
      '<path d="M120 71 A6 6 0 1 0 120 81 A4.5 4.5 0 1 1 120 71 Z" fill="' + pal.rim + '"/>' +
      '<ellipse cx="120" cy="105" rx="6" ry="4" fill="' + pal.ink + '"/>' +
      '<path d="M113 113 Q120 118 127 113" fill="none" stroke="' + pal.ink + '" stroke-width="2.2" stroke-linecap="round"/>' +
      renderBurningEyes(102, 138, 94, pal, gen, uid, compact, sil)
    );
  }

  function renderTurtleBody(pal, gen, uid, compact, sil) {
    var sw = 2.6;
    var wings = gen >= 3
      ? '<g class="pb-wing-l">' +
          '<path d="M96 112 Q48 64 26 84 Q42 106 32 126 Q66 126 94 128 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
        '</g>' +
        '<g class="pb-wing-r">' +
          '<path d="M156 112 Q200 62 218 86 Q202 106 212 126 Q180 128 156 128 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
        '</g>'
      : "";

    var spires = gen >= 2
      ? '<polygon points="112,86 122,52 134,84" fill="' + pal.accent + '" stroke="' + pal.ink + '" stroke-width="2.3" stroke-linejoin="round"/>' +
        '<polygon points="134,90 150,62 154,94" fill="' + pal.bodyLight + '" stroke="' + pal.ink + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        (gen >= 3 ? '<polygon points="122,52 126,64 118,64" fill="#fef9c3"/>' : '')
      : '<path d="M132 90 Q138 68 150 62" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M148 62 Q162 52 162 66 Q152 72 148 62 Z" fill="' + pal.rim + '" stroke="' + pal.ink + '" stroke-width="1.8"/>';

    return (
      wings + spires +
      /* Armored Faceted Jade Shell */
      '<ellipse cx="132" cy="134" rx="52" ry="36" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<path d="M92 110 Q132 94 172 110" fill="none" stroke="' + pal.rim + '" stroke-width="2.8" stroke-linecap="round" opacity="0.82"/>' +
      /* Glowing Carved Shell Rune Plates */
      '<polygon points="112,110 134,102 156,112 150,136 116,136" fill="' + pal.bodyDark + '" stroke="' + pal.accent + '" stroke-width="2.2"/>' +
      '<path d="M134 108 L134 130 M124 118 L134 111 L144 118" fill="none" stroke="' + pal.rim + '" stroke-width="2.2" stroke-linecap="round"/>' +
      /* Shell Under-rim */
      '<path d="M84 148 Q132 164 180 148 L174 162 Q132 174 90 162 Z" fill="' + pal.belly + '" stroke="' + pal.ink + '" stroke-width="2.2"/>' +
      /* Armored Legs */
      '<rect x="86" y="156" width="22" height="20" rx="8" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="2.4"/>' +
      '<rect x="148" y="156" width="22" height="20" rx="8" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="2.4"/>' +
      /* Expressive Dragon-Tortoise Head + Brow Horns on Gen 2+ */
      (gen >= 2 ? '<polygon points="62,92 50,70 74,84" fill="' + pal.accent + '" stroke="' + pal.ink + '" stroke-width="2"/>' : '') +
      '<ellipse cx="82" cy="112" rx="28" ry="25" fill="' + pal.bodyLight + '" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<path d="M62 96 Q82 84 102 96" fill="none" stroke="' + pal.rim + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M70 124 Q82 130 94 123" fill="none" stroke="' + pal.ink + '" stroke-width="2.2" stroke-linecap="round"/>' +
      renderBurningEyes(71, 95, 108, pal, gen, uid, compact, sil)
    );
  }

  function renderOwlGriffinBody(pal, gen, uid, compact, sil) {
    var sw = 2.6;
    var wSpan = gen >= 3 ? 1 : gen === 2 ? 0.85 : 0.62;
    var wings =
      '<g class="pb-wing-l">' +
        '<path d="M90 116 Q' + (90 - 70 * wSpan) + ' ' + (70 - 12 * wSpan) + ' ' + (90 - 74 * wSpan) + ' 104 Q' + (90 - 54 * wSpan) + ' 126 ' + (90 - 62 * wSpan) + ' 142 Q64 144 88 136 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
        '<path d="M84 116 Q' + (84 - 52 * wSpan) + ' 92 ' + (84 - 64 * wSpan) + ' 104" fill="none" stroke="' + pal.rim + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '</g>' +
      '<g class="pb-wing-r">' +
        '<path d="M150 116 Q' + (150 + 70 * wSpan) + ' ' + (70 - 12 * wSpan) + ' ' + (150 + 74 * wSpan) + ' 104 Q' + (150 + 54 * wSpan) + ' 126 ' + (150 + 62 * wSpan) + ' 142 Q176 144 152 136 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
        '<path d="M156 116 Q' + (156 + 52 * wSpan) + ' 92 ' + (156 + 64 * wSpan) + ' 104" fill="none" stroke="' + pal.rim + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '</g>';

    var hornPlumes =
      '<polygon points="90,74 ' + (gen >= 2 ? '66,30' : '76,46') + ' 108,64" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<polygon points="150,74 ' + (gen >= 2 ? '174,30' : '164,46') + ' 132,64" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>';

    return (
      wings +
      /* Raptor-Lion Body */
      '<ellipse cx="120" cy="142" rx="36" ry="33" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<path d="M96 126 Q120 116 144 126 L138 158 L120 166 L102 158 Z" fill="' + pal.belly + '" stroke="' + pal.ink + '" stroke-width="2"/>' +
      /* Chest Tempest Rune */
      '<polygon points="120,130 128,142 120,154 112,142" fill="' + pal.accent + '" stroke="' + pal.ink + '" stroke-width="1.6"/>' +
      /* Golden Talons */
      '<path d="M98 172 L92 180 M104 173 L104 181 M110 172 L114 179" stroke="#f59e0b" stroke-width="3.6" stroke-linecap="round"/>' +
      '<path d="M130 172 L126 179 M136 173 L136 181 M142 172 L148 180" stroke="#f59e0b" stroke-width="3.6" stroke-linecap="round"/>' +
      hornPlumes +
      /* Regal Owl-Griffin Head + Rim Highlight */
      '<ellipse cx="120" cy="92" rx="37" ry="31" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<path d="M90 70 Q120 58 150 70" fill="none" stroke="' + pal.rim + '" stroke-width="2.8" stroke-linecap="round"/>' +
      /* Facial Feather Mask */
      '<path d="M88 94 Q104 76 120 88 Q136 76 152 94 Q142 114 120 116 Q98 114 88 94 Z" fill="' + pal.belly + '" stroke="' + pal.ink + '" stroke-width="1.6"/>' +
      /* Sharp Golden Beak */
      '<polygon points="113,100 127,100 120,114" fill="#fbbf24" stroke="' + pal.ink + '" stroke-width="2" stroke-linejoin="round"/>' +
      renderBurningEyes(103, 137, 92, pal, gen, uid, compact, sil)
    );
  }

  function renderMapleSpriteBody(pal, gen, uid, compact, sil) {
    var sw = 2.6;
    var wings = gen >= 2
      ? '<g class="pb-wing-l">' +
          '<path d="M92 118 Q44 74 24 94 Q42 112 28 134 Q64 136 90 136 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
        '</g>' +
        '<g class="pb-wing-r">' +
          '<path d="M148 118 Q196 74 216 94 Q198 112 212 134 Q176 136 150 136 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
        '</g>'
      : "";

    var antlers = gen >= 2
      ? '<path d="M98 62 Q82 36 68 38 M86 48 L78 28 M142 62 Q158 36 172 38 M154 48 L162 28" fill="none" stroke="' + pal.accent + '" stroke-width="4.2" stroke-linecap="round"/>' +
        '<path d="M98 62 Q82 36 68 38 M142 62 Q158 36 172 38" fill="none" stroke="' + pal.rim + '" stroke-width="1.6" stroke-linecap="round"/>'
      : "";

    return (
      wings +
      /* Dramatic Maple Crown Crest Behind Head */
      '<path d="M120 34 L136 62 L168 54 L150 86 L176 102 L144 114 L120 130 L96 114 L64 102 L90 86 L72 54 L104 62 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<path d="M120 42 L132 64 M120 42 L108 64" fill="none" stroke="' + pal.rim + '" stroke-width="2.4" stroke-linecap="round"/>' +
      antlers +
      /* Floating Spirit Robe / Torso */
      '<path d="M92 124 Q120 114 148 124 L156 164 Q138 156 120 174 Q102 156 84 164 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<ellipse cx="120" cy="144" rx="18" ry="16" fill="' + pal.belly + '" stroke="' + pal.ink + '" stroke-width="1.8"/>' +
      '<path d="M120 132 L126 144 L120 156 L114 144 Z" fill="' + pal.accent + '"/>' +
      /* Luminous Spirit Mask Face */
      '<circle cx="120" cy="96" r="30" fill="' + pal.belly + '" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<path d="M98 76 Q120 64 142 76" fill="none" stroke="' + pal.rim + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M112 112 Q120 118 128 112" fill="none" stroke="' + pal.ink + '" stroke-width="2.2" stroke-linecap="round"/>' +
      renderBurningEyes(105, 135, 95, pal, gen, uid, compact, sil)
    );
  }

  function renderLynxBody(pal, gen, uid, compact, sil) {
    var sw = 2.6;
    var wings = gen >= 3
      ? '<g class="pb-wing-l">' +
          '<path d="M88 118 Q36 70 18 96 Q38 114 26 138 Q60 140 86 136 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" opacity="0.92"/>' +
        '</g>' +
        '<g class="pb-wing-r">' +
          '<path d="M152 118 Q204 70 222 96 Q202 114 214 138 Q180 140 154 136 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" opacity="0.92"/>' +
        '</g>'
      : "";

    var tail =
      '<g class="pb-tail-sway">' +
        '<path d="M148 152 Q196 150 198 110 Q186 104 176 124 Q166 138 148 140 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
        '<circle cx="194" cy="110" r="6" fill="' + pal.accent2 + '" stroke="' + pal.ink + '" stroke-width="1.6"/>' +
      '</g>';

    var horns = gen >= 2
      ? '<path d="M98 66 Q84 36 102 26 Q94 44 104 64 Z" fill="' + pal.accent2 + '" stroke="' + pal.ink + '" stroke-width="2"/>' +
        '<path d="M142 66 Q156 36 138 26 Q146 44 136 64 Z" fill="' + pal.accent2 + '" stroke="' + pal.ink + '" stroke-width="2"/>'
      : "";

    return (
      wings + tail +
      /* Agile Celestial Feline Torso */
      '<ellipse cx="120" cy="144" rx="35" ry="31" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '"/>' +
      '<ellipse cx="120" cy="148" rx="20" ry="20" fill="' + pal.belly + '"/>' +
      /* Nebula Scarf / Starry Shoulder Stripes (Gen 2+) */
      (gen >= 2 ? '<path d="M84 124 Q120 136 156 124 L148 138 Q120 148 92 138 Z" fill="url(#pb_accent_' + uid + ')" stroke="' + pal.ink + '" stroke-width="2"/>' : '') +
      /* Paws */
      '<ellipse cx="101" cy="172" rx="11" ry="7" fill="' + pal.bodyDark + '" stroke="' + pal.ink + '" stroke-width="2.2"/>' +
      '<ellipse cx="139" cy="172" rx="11" ry="7" fill="' + pal.bodyDark + '" stroke="' + pal.ink + '" stroke-width="2.2"/>' +
      /* Tufted Lynx Ears + Starry Plumes */
      '<polygon points="84,84 72,38 108,66" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<line x1="72" y1="38" x2="64" y2="24" stroke="' + pal.accent + '" stroke-width="3.4" stroke-linecap="round"/>' +
      '<polygon points="156,84 168,38 132,66" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<line x1="168" y1="38" x2="176" y2="24" stroke="' + pal.accent + '" stroke-width="3.4" stroke-linecap="round"/>' +
      horns +
      /* Feline Head + Cheek Tufts */
      '<path d="M80 96 Q84 64 120 62 Q156 64 160 96 L166 106 L150 112 Q136 126 120 126 Q104 126 90 112 L74 106 Z" fill="url(#pb_body_' + uid + ')" stroke="' + pal.ink + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<path d="M90 73 Q120 61 150 73" fill="none" stroke="' + pal.rim + '" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="' + starGlintPath(120, 77, 6) + '" fill="' + pal.rim + '"/>' +
      '<polygon points="115,107 125,107 120,113" fill="' + pal.accent + '"/>' +
      '<path d="M113 116 Q120 121 127 116" fill="none" stroke="' + pal.ink + '" stroke-width="2.2" stroke-linecap="round"/>' +
      renderBurningEyes(103, 137, 95, pal, gen, uid, compact, sil)
    );
  }

  function renderAccessoryOverlay(branch, gen, headgear, sil) {
    if (sil) return "";
    var out = "";
    if (headgear === "leafcap" || headgear === "sugarcap") {
      out += '<path d="M96 62 Q120 34 144 62 Z" fill="' + (headgear === "sugarcap" ? "#dc2626" : "#15803d") + '" stroke="#11131d" stroke-width="2.2"/>' +
        '<circle cx="120" cy="39" r="5" fill="#fde047"/>';
    } else if (headgear === "goggles") {
      out += '<rect x="92" y="58" width="56" height="14" rx="7" fill="#334155" stroke="#11131d" stroke-width="1.8"/>' +
        '<circle cx="106" cy="65" r="6.5" fill="#38bdf8" stroke="#fde047" stroke-width="2"/>' +
        '<circle cx="134" cy="65" r="6.5" fill="#38bdf8" stroke="#fde047" stroke-width="2"/>';
    } else if (headgear === "crown") {
      out += '<path d="M96 58 L102 38 L112 49 L120 32 L128 49 L138 38 L144 58 Z" fill="#fbbf24" stroke="#11131d" stroke-width="2.1" stroke-linejoin="round"/>';
    } else if (headgear === "halo") {
      out += '<ellipse cx="120" cy="26" rx="28" ry="6.5" fill="none" stroke="#fde047" stroke-width="3.2"/>';
    } else if (gen >= 2 && branch === "thinking") {
      out += '<polygon points="120,30 125,44 120,52 115,44" fill="#fde047" stroke="#11131d" stroke-width="1.5"/>';
    }
    return out;
  }

  /* ------------------------------------------------------------------------
     5. MASTER RENDERER (HIGH-DPI SVG + LAYERED ELEMENTAL AURA + MOTES)
     ------------------------------------------------------------------------ */
  function renderBeastSvg(speciesId, opts) {
    var o = opts || {};
    var beast = getBeastMeta(speciesId);
    var pal = beast.pal;
    var uid = "pb" + (++uidSeq);
    var size = o.size || 210;
    var compact = Boolean(o.compact || size <= 95);
    var sil = Boolean(o.silhouette);
    var rarity = o.rarity || "common";
    var gen = o.stage ? Math.max(1, Math.min(4, Number(o.stage))) : (rarity === "mythic" ? 4 : 1);
    var isAstral = gen >= 4 || rarity === "mythic";
    var scenic = Boolean(o.scenic);
    var noShadow = Boolean(o.noShadow);
    var h = Math.round(size * 0.875);

    var bodyHtml = "";
    if (beast.id === "otter") bodyHtml = renderOtterBody(pal, gen, uid, compact, sil);
    else if (beast.id === "turtle") bodyHtml = renderTurtleBody(pal, gen, uid, compact, sil);
    else if (beast.id === "owlgriffin") bodyHtml = renderOwlGriffinBody(pal, gen, uid, compact, sil);
    else if (beast.id === "maplesprite") bodyHtml = renderMapleSpriteBody(pal, gen, uid, compact, sil);
    else if (beast.id === "lynx") bodyHtml = renderLynxBody(pal, gen, uid, compact, sil);
    else bodyHtml = renderLumifoxBody(pal, gen, uid, compact, sil);

    var charms = renderCharmLayers(beast, gen, compact, sil);

    var backdrop = scenic
      ? '<rect width="240" height="210" rx="18" fill="url(#pb_sky_' + uid + ')"/>' +
        '<circle cx="120" cy="108" r="82" fill="url(#pb_rad_' + uid + ')" opacity="0.45"/>' +
        '<path d="M0 164 Q60 144 120 156 T240 150 L240 210 L0 210 Z" fill="#0f172a" opacity="0.42"/>' +
        '<ellipse cx="120" cy="184" rx="64" ry="12" fill="#000000" opacity="0.34"/>'
      : (noShadow ? "" : '<ellipse cx="120" cy="186" rx="54" ry="10" fill="#0f172a" opacity="0.2"/>');

    var defs =
      '<defs>' +
        '<linearGradient id="pb_sky_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + pal.skyTop + '"/><stop offset="100%" stop-color="' + pal.skyBot + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="pb_body_' + uid + '" x1="0.15" y1="0" x2="0.85" y2="1">' +
          '<stop offset="0%" stop-color="' + pal.bodyLight + '"/>' +
          '<stop offset="56%" stop-color="' + pal.bodyMid + '"/>' +
          '<stop offset="100%" stop-color="' + pal.bodyDark + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="pb_accent_' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="' + pal.rim + '"/>' +
          '<stop offset="55%" stop-color="' + pal.accent + '"/>' +
          '<stop offset="100%" stop-color="' + pal.accent2 + '"/>' +
        '</linearGradient>' +
        '<radialGradient id="pb_rad_' + uid + '">' +
          '<stop offset="0%" stop-color="' + pal.aura2 + '" stop-opacity="0.85"/>' +
          '<stop offset="55%" stop-color="' + pal.aura1 + '" stop-opacity="0.38"/>' +
          '<stop offset="100%" stop-color="' + pal.aura1 + '" stop-opacity="0"/>' +
        '</radialGradient>' +
        '<radialGradient id="pb_iris_' + uid + '" cx="50%" cy="45%" r="55%">' +
          '<stop offset="0%" stop-color="#ffffff"/>' +
          '<stop offset="38%" stop-color="' + pal.rim + '"/>' +
          '<stop offset="76%" stop-color="' + pal.eyeIris + '"/>' +
          '<stop offset="100%" stop-color="' + pal.eyeRim + '"/>' +
        '</radialGradient>' +
        (isAstral
          ? '<linearGradient id="pb_prism_' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
              '<stop offset="0%" stop-color="#fde047"/><stop offset="33%" stop-color="#f472b6"/>' +
              '<stop offset="66%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#34d399"/>' +
            '</linearGradient>'
          : '') +
        (!compact
          ? '<filter id="pb_bloom_' + uid + '" x="-22%" y="-22%" width="144%" height="144%">' +
              '<feGaussianBlur stdDeviation="2.4" result="b"/>' +
              '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
            '</filter>' +
            '<filter id="pb_eyeglow_' + uid + '" x="-45%" y="-45%" width="190%" height="190%">' +
              '<feGaussianBlur stdDeviation="2.1" result="eg"/>' +
              '<feMerge><feMergeNode in="eg"/><feMergeNode in="SourceGraphic"/></feMerge>' +
            '</filter>'
          : '') +
        (sil
          ? '<filter id="pb_sil_' + uid + '"><feColorMatrix type="matrix" values="0 0 0 0 0.08  0 0 0 0 0.11  0 0 0 0 0.18  0 0 0 1 0"/></filter>'
          : '') +
      '</defs>';

    var svg =
      '<svg class="pb-svg' + (compact ? ' pb-svg--compact' : '') + '" viewBox="0 0 240 210" width="' + size + '" height="' + h + '" role="img" aria-label="' + esc(o.label || (beast.archetype + " Gen " + gen)) + '">' +
        defs +
        backdrop +
        (!sil && !compact ? '<circle cx="120" cy="112" r="' + (52 + gen * 10) + '" fill="url(#pb_rad_' + uid + ')" opacity="' + (0.28 + gen * 0.12) + '"/>' : '') +
        (!sil ? renderSovereignHalo(pal, gen, isAstral, uid, compact) : '') +
        /* LAYER 1: BACK ORBITING CHARMS (PASS BEHIND BEAST) */
        '<g class="pb-charms-back">' + charms.back + '</g>' +
        /* LAYER 2: BEAST BODY + BURNING EYES */
        '<g class="pb-body-float"' + (sil ? ' filter="url(#pb_sil_' + uid + ')" opacity="0.62"' : '') + '>' +
          bodyHtml +
          renderAccessoryOverlay(o.branch || "reading", gen, o.headgear, sil) +
        '</g>' +
        /* LAYER 3: FRONT ORBITING CHARMS (PASS IN FRONT OF BEAST) */
        '<g class="pb-charms-front">' + charms.front + '</g>' +
      '</svg>';

    if (compact || o.rawSvg || sil) return svg;

    /* Rising Elemental Motes HTML (GPU-only transform/opacity) */
    var moteCount = gen >= 3 ? 7 : gen === 2 ? 5 : 3;
    var motesHtml = '<div class="pb-motes" aria-hidden="true">';
    var xs = [18, 82, 34, 68, 50, 24, 76];
    var dxs = [14, -14, 10, -12, 8, -10, 16];
    for (var m = 0; m < moteCount; m++) {
      var mCol = m % 2 === 0 ? pal.aura2 : pal.aura1;
      var mCls = "pb-mote" + (beast.moteShape === "diamond" ? " pb-mote--diamond" : beast.moteShape === "spark" ? " pb-mote--spark" : "");
      motesHtml += '<span class="' + mCls + '" style="--pb-mx:' + xs[m % xs.length] + '%;--pb-mdx:' + dxs[m % dxs.length] + 'px;--pb-ms:' + (5 + (m % 3) * 2) + 'px;--pb-mc:' + mCol + ';--pb-md:' + (2.4 + (m % 3) * 0.55).toFixed(2) + 's;--pb-ml:-' + (m * 0.42).toFixed(2) + 's;"></span>';
    }
    motesHtml += '</div>';

    return (
      '<div class="pb-beast-stage pb-gen-' + gen + (scenic ? ' pb-beast-stage--scenic' : '') + (isAstral ? ' pb-is-astral' : '') + '"' +
        ' data-pb-species="' + esc(beast.id) + '" data-pb-gen="' + gen + '"' +
        ' style="--pb-aura-1:' + pal.aura1 + ';--pb-aura-2:' + pal.aura2 + ';width:' + size + 'px;">' +
        '<span class="pb-aura-radial" aria-hidden="true"></span>' +
        '<span class="pb-aura-conic" aria-hidden="true"></span>' +
        svg +
        motesHtml +
        (isAstral ? '<span class="pb-astral-foil" aria-hidden="true"></span>' : '') +
      '</div>'
    );
  }

  /* ------------------------------------------------------------------------
     6. BURNING EYE-FLAME SURGE (0.8s ON CLICK / FEED / QUICK CHECK / LEVEL-UP)
     ------------------------------------------------------------------------ */
  function triggerEyeSurge(scopeEl) {
    if (isReducedMotion()) return;
    var targets = [];
    if (scopeEl && scopeEl.classList && scopeEl.classList.contains("pb-beast-stage")) {
      targets.push(scopeEl);
    } else if (scopeEl && scopeEl.querySelector) {
      var found = scopeEl.querySelector(".pb-beast-stage");
      if (found) targets.push(found);
    }
    if (!targets.length) {
      var heroStage = document.querySelector("#hero-pet-tap .pb-beast-stage");
      if (heroStage) targets.push(heroStage);
    }
    targets.forEach(function (el) {
      var prevTimer = surgeTimers.get(el);
      if (prevTimer) clearTimeout(prevTimer);
      el.classList.remove("pb-eye-surge");
      void el.offsetWidth;
      el.classList.add("pb-eye-surge");
      var tid = setTimeout(function () {
        el.classList.remove("pb-eye-surge");
        surgeTimers.delete(el);
      }, 820);
      surgeTimers.set(el, tid);
    });
  }

  /* ------------------------------------------------------------------------
     7. EVOLUTION TRANSFORMATION CUTSCENE MODAL (PART 4.2)
     ------------------------------------------------------------------------ */
  function clearCutsceneTimers() {
    while (cutsceneTimers.length) {
      clearTimeout(cutsceneTimers.pop());
    }
  }

  function closeEvolutionCutscene() {
    clearCutsceneTimers();
    if (cutsceneEl && cutsceneEl.parentNode) {
      cutsceneEl.parentNode.removeChild(cutsceneEl);
    }
    cutsceneEl = null;
    cutsceneActive = false;
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock();
    } else if (document.body && !document.querySelector(".pa-modal-backdrop")) {
      document.body.style.overflow = "";
    }
    if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.onModalClosed === "function") {
      window.VCS_NOTIFY.onModalClosed("pb-evo");
    }
  }

  function playEvolutionCutscene(opts) {
    var o = opts || {};
    if (cutsceneActive) closeEvolutionCutscene();
    cutsceneActive = true;

    var beast = getBeastMeta(o.speciesId || "lumifox");
    var fromGen = Math.max(1, Math.min(3, Number(o.fromGen || 1)));
    var toGen = Math.max(2, Math.min(4, Number(o.toGen || fromGen + 1)));
    var petName = o.petName || beast.baseName;
    var toMeta = beast.gens[toGen - 1] || beast.gens[1];
    var isPreview = Boolean(o.isPreview);

    var backdrop = document.createElement("div");
    backdrop.className = "pb-evo-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "pb-evo-title");

    backdrop.innerHTML =
      '<div class="pb-evo-modal">' +
        '<button type="button" class="pb-evo-close" aria-label="Close evolution cutscene">&times;</button>' +
        '<span class="pb-evo-kicker" id="pb-evo-kicker">' + (isPreview ? "Evolution Preview" : "Generation Ascension!") + '</span>' +
        '<h2 class="pb-evo-title" id="pb-evo-title">' + esc(petName) + ' Is Evolving...</h2>' +
        '<div class="pb-evo-stage">' +
          '<div class="pb-evo-ring" id="pb-evo-ring" aria-hidden="true"></div>' +
          '<div class="pb-evo-creature" id="pb-evo-creature">' +
            renderBeastSvg(beast.id, { size: 214, stage: fromGen, rarity: fromGen >= 4 ? "mythic" : "rare" }) +
          '</div>' +
          '<div class="pb-evo-flash" id="pb-evo-flash" aria-hidden="true"></div>' +
        '</div>' +
        '<p class="pb-evo-desc" id="pb-evo-desc">Elemental energy is surging through ' + esc(petName) + '...</p>' +
        '<div class="pb-evo-actions" id="pb-evo-actions">' +
          '<button type="button" class="pb-btn pb-btn--secondary" id="pb-evo-skip-btn">Skip to Reveal</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock(true);
    } else if (document.body) {
      document.body.style.overflow = "hidden";
    }
    cutsceneEl = backdrop;

    var closeBtn = backdrop.querySelector(".pb-evo-close");
    var creatureEl = backdrop.querySelector("#pb-evo-creature");
    var ringEl = backdrop.querySelector("#pb-evo-ring");
    var flashEl = backdrop.querySelector("#pb-evo-flash");
    var titleEl = backdrop.querySelector("#pb-evo-title");
    var kickerEl = backdrop.querySelector("#pb-evo-kicker");
    var descEl = backdrop.querySelector("#pb-evo-desc");
    var actionsEl = backdrop.querySelector("#pb-evo-actions");
    var revealed = false;

    function finishReveal() {
      if (revealed || !cutsceneEl) return;
      revealed = true;
      clearCutsceneTimers();
      if (flashEl) {
        flashEl.classList.remove("is-flashing");
        void flashEl.offsetWidth;
        flashEl.classList.add("is-flashing");
      }
      if (ringEl) ringEl.classList.remove("is-spinning");
      if (creatureEl) {
        creatureEl.className = "pb-evo-creature pb-evo-emerge";
        creatureEl.innerHTML = renderBeastSvg(beast.id, {
          size: 224,
          stage: toGen,
          rarity: toGen >= 4 ? "mythic" : "epic"
        });
        triggerEyeSurge(creatureEl);
      }
      if (kickerEl) kickerEl.textContent = "Gen " + toGen + " · " + toMeta.tier + " Form";
      if (titleEl) titleEl.textContent = petName + " → " + toMeta.title + "!";
      if (descEl) descEl.textContent = toMeta.desc;
      if (actionsEl) {
        actionsEl.innerHTML = '<button type="button" class="pb-btn pb-btn--primary" id="pb-evo-done-btn">' + (isPreview ? "Awesome! Close Preview" : "Claim & Continue") + '</button>';
        var doneBtn = actionsEl.querySelector("#pb-evo-done-btn");
        if (doneBtn) doneBtn.addEventListener("click", closeEvolutionCutscene);
      }
      if (window.VCS_JUICE && typeof window.VCS_JUICE.playChime === "function") {
        window.VCS_JUICE.playChime("levelup");
      }
      if (window.VCS_FX && typeof window.VCS_FX.triggerRevealFanfare === "function") {
        window.VCS_FX.triggerRevealFanfare(creatureEl);
      }
    }

    if (closeBtn) closeBtn.addEventListener("click", closeEvolutionCutscene);
    backdrop.addEventListener("click", function (ev) {
      if (ev.target === backdrop && revealed) closeEvolutionCutscene();
    });

    var skipBtn = backdrop.querySelector("#pb-evo-skip-btn");
    if (skipBtn) skipBtn.addEventListener("click", finishReveal);

    if (isReducedMotion()) {
      finishReveal();
      return;
    }

    /* Choreographed 5-beat Evolution Transformation Sequence */
    cutsceneTimers.push(setTimeout(function () {
      if (creatureEl) creatureEl.classList.add("pb-evo-rising");
      if (descEl) descEl.textContent = petName + " rises into the elemental current...";
    }, 120));

    cutsceneTimers.push(setTimeout(function () {
      if (creatureEl) {
        creatureEl.classList.add("pb-evo-flare-eyes");
        triggerEyeSurge(creatureEl);
      }
      if (descEl) descEl.textContent = "Burning eyes flare white-gold as the aura awakens!";
    }, 760));

    cutsceneTimers.push(setTimeout(function () {
      if (ringEl) ringEl.classList.add("is-spinning");
      if (descEl) descEl.textContent = "Orbiting charms accelerate into a converging rune ring!";
    }, 1340));

    cutsceneTimers.push(setTimeout(function () {
      finishReveal();
    }, 2150));
  }

  /* ------------------------------------------------------------------------
     8. COLLECTIBLE FANTASY BEAST SELECTOR & GENERATION PREVIEW UI (PART 4.1)
     ------------------------------------------------------------------------ */
  function renderSanctuaryHtml(st) {
    var STATE = window.VCS_STATE;
    var FP = window.VCS_FARM_PETS;
    if (!STATE || !FP || !st) return "";

    var activePet = STATE.getActivePet(st);
    var prog = STATE.getExplorerProgress(st);
    var branch = STATE.getDominantSkillColumn(st, window.VCS_SKILLS_DATA && window.VCS_SKILLS_DATA.skills);
    var branchObj = FP.EVOLUTION_BRANCHES[branch] || FP.EVOLUTION_BRANCHES.reading;
    var ownedPets = st.pets || [];
    var store = readStore();
    var canFreeAdoptStarter = ownedPets.length <= 1;

    var unlockedCount = SPECIES_ORDER.filter(function (id) {
      return Boolean((st.petpedia && st.petpedia[id] && st.petpedia[id].unlocked) || ownedPets.some(function (p) { return p.species === id; }));
    }).length;

    var cardsHtml = SPECIES_ORDER.map(function (speciesId) {
      var beast = BEASTS[speciesId];
      var myPet = ownedPets.find(function (p) { return p.species === speciesId; });
      var unlocked = Boolean(myPet || (st.petpedia && st.petpedia[speciesId] && st.petpedia[speciesId].unlocked));
      var isActive = Boolean(myPet && activePet && myPet.id === activePet.id);
      var earnedGen = myPet ? getBeastGeneration(st.xp || 0, myPet.rarity) : getBeastGeneration(st.xp || 0, "common");

      var selectedGen = store.previewGen[speciesId] || earnedGen;
      if (selectedGen > earnedGen) selectedGen = earnedGen;
      var genMeta = beast.gens[selectedGen - 1] || beast.gens[0];

      var statusBadge = isActive
        ? '<span class="pb-status-pill pb-status-pill--active">Active Partner</span>'
        : myPet
        ? '<span class="pb-status-pill pb-status-pill--owned">Owned</span>'
        : canFreeAdoptStarter
        ? '<span class="pb-status-pill">Starter Choice</span>'
        : '<span class="pb-status-pill">' + esc(beast.eggHint) + '</span>';

      /* 4-Generation Preview Strip (Earned previews clickable; unearned = mysterious silhouettes) */
      var genStrip = '<div class="pb-gen-strip">';
      for (var g = 1; g <= 4; g++) {
        var gInfo = beast.gens[g - 1];
        var isUnlockedGen = unlocked && g <= earnedGen;
        var isSel = g === selectedGen && isUnlockedGen;
        var gLabel = g === 4 ? "Astral" : ("Gen " + g);
        genStrip +=
          '<button type="button" class="pb-gen-slot' + (isSel ? ' is-selected' : '') + (!isUnlockedGen ? ' is-locked' : '') + '"' +
            ' data-pb-preview-species="' + esc(speciesId) + '" data-pb-preview-gen="' + g + '" data-pb-locked="' + (isUnlockedGen ? "0" : "1") + '"' +
            ' title="' + esc(isUnlockedGen ? (gInfo.tier + ": " + gInfo.title + " — Click to preview") : ("Locked (" + gInfo.req + ") — Evolve or hatch Mythic to unlock!")) + '">' +
            (!isUnlockedGen ? '<span class="pb-gen-lock-tag" aria-hidden="true">&#128274;</span>' : '') +
            renderBeastSvg(speciesId, {
              size: 40,
              stage: g,
              compact: true,
              rawSvg: true,
              noShadow: true,
              silhouette: !isUnlockedGen,
              rarity: g === 4 ? "mythic" : "common"
            }) +
            '<span>' + gLabel + '</span>' +
          '</button>';
      }
      genStrip += '</div>';

      /* Action Buttons */
      var actionBtns = "";
      if (isActive) {
        var nextPreviewTo = earnedGen >= 2 ? earnedGen : 2;
        var nextPreviewFrom = Math.max(1, nextPreviewTo - 1);
        actionBtns =
          '<span class="pb-btn pb-btn--active-state" aria-label="Currently active companion">&#10003; Active</span>' +
          '<button type="button" class="pb-btn pb-btn--evo" data-pb-watch-evo="' + esc(speciesId) + '" data-pb-from="' + nextPreviewFrom + '" data-pb-to="' + nextPreviewTo + '">' +
            (earnedGen >= 2 ? "Replay Evolution" : "Preview Gen 2") +
          '</button>';
      } else if (myPet) {
        actionBtns =
          '<button type="button" class="pb-btn pb-btn--primary" data-pb-set-active="' + esc(myPet.id) + '">Set Active</button>' +
          (earnedGen >= 2
            ? '<button type="button" class="pb-btn pb-btn--evo" data-pb-watch-evo="' + esc(speciesId) + '" data-pb-from="' + (earnedGen - 1) + '" data-pb-to="' + earnedGen + '">Evolution</button>'
            : '');
      } else if (canFreeAdoptStarter) {
        actionBtns =
          '<button type="button" class="pb-btn pb-btn--primary" data-pb-adopt-starter="' + esc(speciesId) + '">Adopt Partner</button>' +
          '<button type="button" class="pb-btn pb-btn--secondary" data-pb-watch-evo="' + esc(speciesId) + '" data-pb-from="1" data-pb-to="2">Preview Evo</button>';
      } else {
        actionBtns =
          '<button type="button" class="pb-btn pb-btn--secondary" data-pb-go-shop="1">Hatch in ' + esc(beast.eggHint) + ' &rarr;</button>';
      }

      return (
        '<article class="pb-beast-card' + (isActive ? ' is-active-beast' : '') + '" style="--pb-card-accent:' + beast.pal.accent + ';" data-pb-card="' + esc(speciesId) + '">' +
          '<div class="pb-card-top">' +
            '<span class="pb-elem-pill">' + elemBadgeIcon(beast.elemIcon, beast.pal.rim) + '<span>' + esc(beast.element) + '</span></span>' +
            statusBadge +
          '</div>' +
          '<div class="pb-card-stage" data-pb-card-stage="' + esc(speciesId) + '">' +
            renderBeastSvg(speciesId, {
              size: 158,
              stage: selectedGen,
              rarity: myPet ? myPet.rarity : "common",
              branch: branch,
              noShadow: true
            }) +
          '</div>' +
          '<div class="pb-card-name-row">' +
            '<h4 class="pb-card-name">' + esc(beast.archetype) + '</h4>' +
            '<span class="pb-card-gen-label" data-pb-card-genlabel="' + esc(speciesId) + '">Gen ' + selectedGen + ' · ' + esc(genMeta.tier) + '</span>' +
          '</div>' +
          '<p class="pb-card-arch" data-pb-card-desc="' + esc(speciesId) + '">' + esc(genMeta.title) + ' — ' + esc(genMeta.desc) + '</p>' +
          '<div class="pb-gen-strip-label">Evolution Generations (Hover card to awaken aura)</div>' +
          genStrip +
          '<div class="pb-card-actions">' + actionBtns + '</div>' +
        '</article>'
      );
    }).join("");

    return (
      '<section class="pb-sanctuary-section" id="pb-sanctuary-deck" aria-label="Mythical Beast Sanctuary and Evolution Selector">' +
        '<div class="pb-sanctuary-head">' +
          '<div>' +
            '<h3 class="pb-sanctuary-title">Mythical Beast Sanctuary &amp; Evolutions (' + unlockedCount + '/6 Discovered)</h3>' +
            '<p class="pb-sanctuary-sub">Hover any collectible beast card to awaken its elemental aura, burning eyes &amp; orbiting charms. Reach <strong>Lv. 4 (Gen 2)</strong>, <strong>Lv. 8 (Gen 3)</strong> &amp; <strong>Lv. 10 / Mythic (Astral)</strong> to unlock every form!</p>' +
          '</div>' +
          '<div class="pb-sanctuary-badges">' +
            '<span class="pill-badge pill-badge--accent" title="Grows from your strongest Skills Hub column">' + esc(branchObj.name) + '</span>' +
            '<span class="pill-badge pill-badge--gold">Current Tier: Gen ' + getBeastGeneration(st.xp || 0, activePet && activePet.rarity) + ' · Lv. ' + prog.level + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="pb-sanctuary-grid">' + cardsHtml + '</div>' +
      '</section>'
    );
  }

  function bindSanctuaryEvents(host, onSwitchShop) {
    if (!host || !window.VCS_STATE) return;
    var STATE = window.VCS_STATE;

    /* 1. Interactive Generation Preview Slots */
    host.querySelectorAll("[data-pb-preview-species]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var spId = btn.getAttribute("data-pb-preview-species");
        var gen = Number(btn.getAttribute("data-pb-preview-gen") || 1);
        var isLocked = btn.getAttribute("data-pb-locked") === "1";
        var beast = getBeastMeta(spId);
        var genMeta = beast.gens[gen - 1] || beast.gens[0];

        if (isLocked) {
          if (window.VCS_JUICE && typeof window.VCS_JUICE.reward === "function") {
            window.VCS_JUICE.reward(btn, "Unlock Gen " + gen + " (" + genMeta.title + ") at " + genMeta.req + "!", "gold", 1);
          }
          return;
        }

        var store = readStore();
        store.previewGen[spId] = gen;
        writeStore(store);

        var card = host.querySelector('[data-pb-card="' + spId + '"]');
        if (!card) return;
        card.querySelectorAll(".pb-gen-slot").forEach(function (s) {
          s.classList.toggle("is-selected", Number(s.getAttribute("data-pb-preview-gen")) === gen);
        });
        var stageEl = card.querySelector('[data-pb-card-stage="' + spId + '"]');
        if (stageEl) {
          stageEl.innerHTML = renderBeastSvg(spId, {
            size: 158,
            stage: gen,
            rarity: gen >= 4 ? "mythic" : "rare",
            noShadow: true
          });
          triggerEyeSurge(stageEl);
        }
        var lblEl = card.querySelector('[data-pb-card-genlabel="' + spId + '"]');
        if (lblEl) lblEl.textContent = "Gen " + gen + " · " + genMeta.tier;
        var descEl = card.querySelector('[data-pb-card-desc="' + spId + '"]');
        if (descEl) descEl.textContent = genMeta.title + " — " + genMeta.desc;
      });
    });

    /* 2. Switch Active Owned Companion (preserves 100% of pet IDs, XP & Coins) */
    host.querySelectorAll("[data-pb-set-active]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var pid = btn.getAttribute("data-pb-set-active");
        STATE.updateState(function (s) {
          s.activePetId = pid;
        });
        if (window.VCS_JUICE && typeof window.VCS_JUICE.playChime === "function") {
          window.VCS_JUICE.playChime("open");
        }
        setTimeout(function () { triggerEyeSurge(); }, 60);
      });
    });

    /* 3. Adopt Starter Beast (only available while user has 1 starter pet; preserves ID, Coins, XP) */
    host.querySelectorAll("[data-pb-adopt-starter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var spId = btn.getAttribute("data-pb-adopt-starter");
        if (!BEASTS[spId]) return;
        STATE.updateState(function (s) {
          var p = STATE.getActivePet(s);
          if (!p) return;
          p.species = spId;
          if (!s.petpedia) s.petpedia = {};
          s.petpedia[spId] = { unlocked: true, bestRarity: p.rarity || "common" };
        });
        if (window.VCS_JUICE && typeof window.VCS_JUICE.celebrate === "function") {
          window.VCS_JUICE.celebrate(btn, "Adopted " + BEASTS[spId].archetype + "!");
        }
        setTimeout(function () { triggerEyeSurge(); }, 80);
      });
    });

    /* 4. Evolution Transformation Cutscene Replay / Preview */
    host.querySelectorAll("[data-pb-watch-evo]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var spId = btn.getAttribute("data-pb-watch-evo");
        var fromG = Number(btn.getAttribute("data-pb-from") || 1);
        var toG = Number(btn.getAttribute("data-pb-to") || 2);
        var st = STATE.getState();
        var active = STATE.getActivePet(st);
        var petName = active && active.species === spId ? active.name : BEASTS[spId].baseName;
        var currentEarned = getBeastGeneration(st.xp || 0, active && active.species === spId ? active.rarity : "common");
        playEvolutionCutscene({
          speciesId: spId,
          fromGen: fromG,
          toGen: toG,
          petName: petName,
          isPreview: toG > currentEarned
        });
      });
    });

    /* 5. Go to Shop for Eggs */
    host.querySelectorAll("[data-pb-go-shop]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (typeof onSwitchShop === "function") onSwitchShop();
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. AUTOMATIC GENERATION ADVANCE DETECTION, EYE-SURGE & VISIBILITY PAUSE
     ------------------------------------------------------------------------ */
  function syncGenerationCheck(st, isInitialBoot) {
    if (!window.VCS_STATE || !st) return;
    var pet = window.VCS_STATE.getActivePet(st);
    if (!pet) return;
    var curGen = getBeastGeneration(st.xp || 0, pet.rarity);
    var store = readStore();
    var prevGen = store.lastSeenGen[pet.id];

    if (typeof prevGen !== "number") {
      store.lastSeenGen[pet.id] = curGen;
      writeStore(store);
      return;
    }

    if (curGen > prevGen) {
      store.lastSeenGen[pet.id] = curGen;
      writeStore(store);
      if (!isInitialBoot) {
        setTimeout(function () {
          playEvolutionCutscene({
            speciesId: pet.species,
            fromGen: prevGen,
            toGen: curGen,
            petName: pet.name,
            isPreview: false
          });
        }, 380);
      }
    }
  }

  function syncVisibilityPause() {
    if (!document.body) return;
    var modalBlocking = Boolean(document.querySelector(".pa-modal-backdrop")) && !cutsceneActive;
    document.body.classList.toggle("pb-paused", Boolean(document.hidden || modalBlocking));
  }

  /* Non-destructive Patch of VCS_ART.renderCompanionSvg */
  function attachArtWrapper() {
    if (!window.VCS_ART || window.VCS_ART._pbWrapped) return;
    window.VCS_ART._legacyRenderCompanionSvg = window.VCS_ART.renderCompanionSvg;
    window.VCS_ART._pbWrapped = true;
    window.VCS_ART.renderCompanionSvg = function (speciesId, opts) {
      var o = opts || {};
      var merged = {};
      for (var k in o) {
        if (Object.prototype.hasOwnProperty.call(o, k)) merged[k] = o[k];
      }
      if (!merged.stage && window.VCS_STATE) {
        try {
          var st = window.VCS_STATE.getState();
          merged.stage = getBeastGeneration(st.xp || 0, merged.rarity);
        } catch (e) { merged.stage = 1; }
      }
      return renderBeastSvg(speciesId, merged);
    };
  }

  function init() {
    attachArtWrapper();

    if (window.VCS_STATE) {
      syncGenerationCheck(window.VCS_STATE.getState(), true);
    }

    /* Trigger 0.8s Eye-Flame Surge on pet clicks, feeds, Quick Checks & Training Missions passes */
    document.addEventListener("click", function (ev) {
      var t = ev.target && ev.target.closest
        ? ev.target.closest("#hero-pet-tap, #care-pet-btn, #care-feed-btn, #care-wash-btn")
        : null;
      if (t) {
        /* Delay slightly so it survives any immediate re-render of #panel-companion */
        setTimeout(function () { triggerEyeSurge(); }, 40);
      }
    });

    ["vcs:quickcheck-pass", "vcs:exp-pass", "vcs:pet-fed"].forEach(function (evtName) {
      window.addEventListener(evtName, function () {
        setTimeout(function () { triggerEyeSurge(); }, 50);
      });
    });

    var lastLv = null;
    try {
      if (window.VCS_STATE) lastLv = window.VCS_STATE.getExplorerProgress(window.VCS_STATE.getState()).level;
    } catch (e) { /* ignore */ }

    document.addEventListener("vcs:statechange", function (ev) {
      var st = (ev && ev.detail && ev.detail.state) || (window.VCS_STATE && window.VCS_STATE.getState());
      if (!st) return;
      try {
        var nextLv = window.VCS_STATE.getExplorerProgress(st).level;
        if (typeof lastLv === "number" && nextLv > lastLv) {
          setTimeout(function () { triggerEyeSurge(); }, 80);
        }
        lastLv = nextLv;
      } catch (e) { /* ignore */ }
      syncGenerationCheck(st, false);
    });

    /* Pause animations when tab hidden or ESC closes evolution cutscene */
    document.addEventListener("visibilitychange", syncVisibilityPause);
    window.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && cutsceneActive) {
        closeEvolutionCutscene();
      }
    });
  }

  /* Patch VCS_ART immediately upon script parse so pet-game.js's initial render uses Mythical Beasts! */
  attachArtWrapper();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return {
    BEASTS: BEASTS,
    SPECIES_ORDER: SPECIES_ORDER,
    getBeastMeta: getBeastMeta,
    getBeastGeneration: getBeastGeneration,
    renderBeastSvg: renderBeastSvg,
    renderSanctuaryHtml: renderSanctuaryHtml,
    bindSanctuaryEvents: bindSanctuaryEvents,
    triggerEyeSurge: triggerEyeSurge,
    playEvolutionCutscene: playEvolutionCutscene,
    closeEvolutionCutscene: closeEvolutionCutscene
  };
})();
