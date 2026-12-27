/* ==========================================================================
   VERMONT CREATURE SCHOOL — 60fps GRAPHICS, EVOLUTION & COSMETICS ENGINE
   Renders:
     - Glowing Flying Turtle Academy Emblem (Hero Entry Gate)
     - 5-Stage Evolving Subject Creatures (Hatchling -> Mythic) + Silhouettes
     - 3 Stage-3+ Playstyle Branches (Sage/Oracle, Vanguard/Striker, Architect)
     - 24 Visual Cosmetics across 4 Rarity Tiers (Headgear, Armor/Cloaks,
       Auras/Trails, Relic Charms) rendered live on the creature SVG
     - Orbiting Crystalline Halo Gems (Mastery) + Flame Aura (Grit)
     - Full-bleed Ambient Canvas: The Static fog + Seasonal Vermont Vibes
     - Screen-shake & Web Audio SFX (respects Reduced Motion & Focus Lock)
   ========================================================================== */
(function (global) {
  "use strict";

  var audioCtx = null;

  var STAGE_NAMES = ["Hatchling", "Apprentice", "Guardian", "Ascendant", "Mythic"];
  var STAGE_THRESHOLDS = [0, 120, 350, 700, 1200];

  /* 24 Visual Cosmetics across 4 Rarity Tiers + 4 Equipment Slots */
  var VAULT_CATALOG = [
    /* HEADGEAR */
    { id: "hg-glasses", slot: "headgear", name: "Scholar Glasses", rarity: "Common", cost: 50, icon: "👓", desc: "Crisp reading spectacles for spotting primary-source clues." },
    { id: "hg-explorer", slot: "headgear", name: "Explorer Hat", rarity: "Common", cost: 75, icon: "🤠", desc: "Wide-brimmed field hat worn by Lake Champlain cartographers." },
    { id: "hg-beret", slot: "headgear", name: "Maple Beret", rarity: "Rare", cost: 180, icon: "🍁", desc: "Crimson Vermont autumn beret pinned with a golden leaf." },
    { id: "hg-helm", slot: "headgear", name: "Iron Vanguard Helm", rarity: "Rare", cost: 260, icon: "🪖", desc: "Forged battle helm built for Faculty Grandmaster trials." },
    { id: "hg-circlet", slot: "headgear", name: "Starlight Circlet", rarity: "Epic", cost: 520, icon: "💫", desc: "Radiant silver diadem humming with celestial clarity." },
    { id: "hg-crown", slot: "headgear", name: "Sovereign Golden Crown", rarity: "Mythic", cost: 1100, icon: "👑", desc: "Royal academic crown forged for true Mythic scholars." },

    /* ARMOR & CLOAKS */
    { id: "ar-scarf", slot: "armor", name: "Trail Scout Scarf", rarity: "Common", cost: 60, icon: "🧣", desc: "Warm emerald scarf fluttering in the Vermont mountain breeze." },
    { id: "ar-cloak", slot: "armor", name: "Archivist Cloak", rarity: "Common", cost: 90, icon: "🧥", desc: "Deep navy library cloak lined with stitched constellations." },
    { id: "ar-vest", slot: "armor", name: "Ranger Leather Vest", rarity: "Rare", cost: 210, icon: "🦺", desc: "Rugged expedition vest with map-scroll pockets." },
    { id: "ar-pauldrons", slot: "armor", name: "Vanguard Pauldrons", rarity: "Epic", cost: 480, icon: "🛡️", desc: "Polished cobalt shoulder plates that deflect Static blasts." },
    { id: "ar-obsidian", slot: "armor", name: "Obsidian Plate Armor", rarity: "Epic", cost: 650, icon: "⚔️", desc: "Sleek dark-mode battle armor etched with crimson trim." },
    { id: "ar-mantle", slot: "armor", name: "Mythic Starlight Mantle", rarity: "Mythic", cost: 1250, icon: "🌌", desc: "Woven nebula cape radiating gold-trimmed astral light." },

    /* AURAS & TRAILS */
    { id: "au-frost", slot: "aura", name: "Vermont Frost Mist", rarity: "Common", cost: 80, icon: "❄️", desc: "Cool crystalline winter mist swirling beneath your creature." },
    { id: "au-spores", slot: "aura", name: "Emerald Forest Spores", rarity: "Common", cost: 95, icon: "🌿", desc: "Soft glowing green firefly motes from the Green Mountains." },
    { id: "au-lightning", slot: "aura", name: "Storm Lightning Sparks", rarity: "Rare", cost: 240, icon: "⚡", desc: "Crackling electric arcs that surge on answer streaks." },
    { id: "au-solar", slot: "aura", name: "Solar Flame Aura", rarity: "Epic", cost: 540, icon: "🔥", desc: "Blazing golden ring that drives back The Static fog." },
    { id: "au-runes", slot: "aura", name: "Astral Rune Orbit", rarity: "Epic", cost: 680, icon: "🔮", desc: "Spinning violet geometric runes of analytical mastery." },
    { id: "au-supernova", slot: "aura", name: "Mythic Supernova Halo", rarity: "Mythic", cost: 1400, icon: "🌟", desc: "Prismatic double-ring aura reserved for Academy legends." },

    /* RELIC CHARMS */
    { id: "ch-compass", slot: "charm", name: "Brass Compass", rarity: "Common", cost: 55, icon: "🧭", desc: "Orbiting surveyor compass pointing true north." },
    { id: "ch-quill", slot: "charm", name: "Archivist Silver Quill", rarity: "Common", cost: 85, icon: "🪶", desc: "Floating feather quill for sharp thesis forging." },
    { id: "ch-scroll", slot: "charm", name: "Ancient Primary Scroll", rarity: "Rare", cost: 220, icon: "📜", desc: "Sealed historical manuscript orbiting at your side." },
    { id: "ch-shield", slot: "charm", name: "Commons Aegis Shield", rarity: "Rare", cost: 290, icon: "🔰", desc: "Miniaturized crest emblem of Vermont Commons." },
    { id: "ch-hourglass", slot: "charm", name: "Chronos Hourglass", rarity: "Epic", cost: 580, icon: "⏳", desc: "Golden sands of history floating in zero gravity." },
    { id: "ch-astrolabe", slot: "charm", name: "Mythic Brass Astrolabe", rarity: "Mythic", cost: 1150, icon: "🌐", desc: "Rotating celestial navigation relic of the Silk Road." }
  ];

  function playTone(freq, dur, type, vol) {
    if (document.documentElement.classList.contains("vcs-focus-lock")) return;
    if (localStorage.getItem("vcs_v2_sound") === "off") return;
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
      playTone(523.25, 0.11, "sawtooth", 0.09);
      setTimeout(function () { playTone(783.99, 0.16, "triangle", 0.1); }, 70);
      setTimeout(function () { playTone(1046.5, 0.24, "sine", 0.11); }, 140);
      triggerScreenShake();
    } else if (kind === "hit") {
      playTone(440, 0.1, "triangle", 0.08);
      setTimeout(function () { playTone(659.25, 0.15, "sine", 0.08); }, 65);
    } else if (kind === "damage") {
      playTone(170, 0.18, "sawtooth", 0.09);
      triggerScreenShake();
    } else if (kind === "evolve") {
      [392, 523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        setTimeout(function () { playTone(f, 0.22, "triangle", 0.09); }, i * 85);
      });
    } else {
      playTone(587.33, 0.08, "sine", 0.05);
    }
  }

  function triggerScreenShake() {
    if (document.documentElement.classList.contains("vcs-reduced-motion")) return;
    document.body.classList.remove("is-shaking");
    void document.body.offsetWidth;
    document.body.classList.add("is-shaking");
    setTimeout(function () { document.body.classList.remove("is-shaking"); }, 300);
  }

  function renderFlyingTurtleSvg() {
    return (
      '<svg viewBox="0 0 260 180" role="img" aria-label="Glowing Flying Turtle Emblem of Vermont Creature School">' +
        '<defs>' +
          '<linearGradient id="ft-shell" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#2dd4bf"/>' +
            '<stop offset="55%" stop-color="#0f766e"/>' +
            '<stop offset="100%" stop-color="#1e3a8a"/>' +
          '</linearGradient>' +
          '<linearGradient id="ft-wing" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#fde047"/>' +
            '<stop offset="50%" stop-color="#38bdf8"/>' +
            '<stop offset="100%" stop-color="#a855f7"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<ellipse cx="130" cy="96" rx="88" ry="52" fill="none" stroke="url(#ft-wing)" stroke-width="2" stroke-dasharray="6 6" opacity="0.7">' +
          '<animateTransform attributeName="transform" type="rotate" from="0 130 96" to="360 130 96" dur="18s" repeatCount="indefinite"/>' +
        '</ellipse>' +
        '<path d="M105 92 C60 40, 22 46, 18 78 C42 74, 58 84, 46 104 C72 98, 88 102, 105 104 Z" fill="url(#ft-wing)" opacity="0.92"/>' +
        '<path d="M155 92 C200 40, 238 46, 242 78 C218 74, 202 84, 214 104 C188 98, 172 102, 155 104 Z" fill="url(#ft-wing)" opacity="0.92"/>' +
        '<ellipse cx="130" cy="98" rx="44" ry="30" fill="url(#ft-shell)" stroke="#fde047" stroke-width="2.5"/>' +
        '<polygon points="130,74 148,88 142,110 118,110 112,88" fill="none" stroke="#99f6e4" stroke-width="2"/>' +
        '<circle cx="130" cy="94" r="6" fill="#fde047"/>' +
        '<ellipse cx="130" cy="56" rx="18" ry="15" fill="#14b8a6" stroke="#fde047" stroke-width="2"/>' +
        '<circle cx="123" cy="53" r="3.4" fill="#fef08a"/>' +
        '<circle cx="137" cy="53" r="3.4" fill="#fef08a"/>' +
        '<polygon points="130,26 135,38 147,38 137,45 141,56 130,49 119,56 123,45 113,38 125,38" fill="#fde047" opacity="0.9"/>' +
      '</svg>'
    );
  }

  function getStageFromXp(xp) {
    var v = Number(xp) || 0;
    if (v >= 1200) return 5;
    if (v >= 700) return 4;
    if (v >= 350) return 3;
    if (v >= 120) return 2;
    return 1;
  }

  function getBranchIdentity(playstyleStats, stage) {
    var p = playstyleStats || {};
    var a = p.accuracyWins || 0;
    var s = p.speedGeoWins || 0;
    var r = p.reflectionWins || 0;
    var trending = (s >= a && s >= r && s > 0)
      ? { id: "vanguard", label: "Vanguard / Striker", color: "#38bdf8", desc: "Lightning arcs & sharp armor from GEO speed wins" }
      : (r >= a && r >= s && r > 0)
        ? { id: "architect", label: "Architect / Tactician", color: "#c084fc", desc: "Crystalline geometry & astral halo from Project Zero inquiry" }
        : { id: "sage", label: "Sage / Oracle", color: "#fde047", desc: "Celestial runes & radiant aura from high-accuracy mastery" };
    if (stage < 3) return null;
    return trending;
  }

  function getTrendingBranch(playstyleStats) {
    return getBranchIdentity(playstyleStats, 3);
  }

  /* Render visual cosmetic SVG layers directly on the anime creature */
  function renderCosmeticOverlays(eq) {
    if (!eq || typeof eq !== "object") return { behind: "", front: "" };
    var behind = "";
    var front = "";

    /* 1. Auras & Trails (behind creature) */
    if (eq.aura === "au-frost") {
      behind += '<ellipse cx="90" cy="88" rx="66" ry="46" fill="none" stroke="#bae6fd" stroke-width="3" stroke-dasharray="4 6" opacity="0.85"/>';
    } else if (eq.aura === "au-spores") {
      behind += '<circle cx="38" cy="56" r="4" fill="#4ade80"/><circle cx="144" cy="50" r="3.5" fill="#86efac"/><circle cx="34" cy="110" r="3" fill="#22c55e"/><circle cx="148" cy="108" r="4" fill="#4ade80"/>';
    } else if (eq.aura === "au-lightning") {
      behind += '<polyline points="22,52 42,68 32,80 50,98" fill="none" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round"/><polyline points="158,52 138,68 148,80 130,98" fill="none" stroke="#fde047" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (eq.aura === "au-solar") {
      behind += '<circle cx="90" cy="84" r="60" fill="none" stroke="#f97316" stroke-width="3.5" opacity="0.85"/><circle cx="90" cy="84" r="52" fill="none" stroke="#fde047" stroke-width="2" stroke-dasharray="10 5"/>';
    } else if (eq.aura === "au-runes") {
      behind += '<polygon points="90,20 150,84 90,142 30,84" fill="none" stroke="#c084fc" stroke-width="2" opacity="0.85"/><circle cx="90" cy="84" r="58" fill="none" stroke="#a855f7" stroke-width="1.5" stroke-dasharray="6 4"/>';
    } else if (eq.aura === "au-supernova") {
      behind += '<circle cx="90" cy="84" r="64" fill="none" stroke="#fde047" stroke-width="3"/><circle cx="90" cy="84" r="54" fill="none" stroke="#f472b6" stroke-width="2.5" stroke-dasharray="8 4"/><circle cx="90" cy="84" r="44" fill="none" stroke="#38bdf8" stroke-width="2"/>';
    }

    /* 2. Armor & Cloaks */
    if (eq.armor === "ar-scarf") {
      front += '<path d="M68 85 Q90 96 112 85 L116 94 Q90 104 64 94 Z" fill="#10b981" stroke="#0f172a" stroke-width="1.5"/><path d="M104 92 L118 112 L106 114 L96 96 Z" fill="#059669" stroke="#0f172a" stroke-width="1.3"/>';
    } else if (eq.armor === "ar-cloak") {
      behind += '<path d="M54 80 L36 128 L144 128 L126 80 Z" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.8" opacity="0.92"/>';
    } else if (eq.armor === "ar-vest") {
      front += '<path d="M68 88 L112 88 L108 114 L72 114 Z" fill="#92400e" stroke="#fbbf24" stroke-width="1.6" opacity="0.92"/>';
    } else if (eq.armor === "ar-pauldrons") {
      front += '<path d="M54 90 Q64 74 78 88 Z M102 88 Q116 74 126 90 Z" fill="#0284c7" stroke="#e0f2fe" stroke-width="1.6"/>';
    } else if (eq.armor === "ar-obsidian") {
      front += '<polygon points="66,88 114,88 107,117 90,124 73,117" fill="#0f172a" stroke="#f43f5e" stroke-width="2"/>';
    } else if (eq.armor === "ar-mantle") {
      behind += '<path d="M46 76 L24 130 L156 130 L134 76 Z" fill="#312e81" stroke="#fde047" stroke-width="2.2" opacity="0.92"/>';
    }

    /* 3. Headgear (aligned to anime head center cx=90, eyes cy=65) */
    if (eq.headgear === "hg-glasses") {
      front += '<circle cx="80" cy="65" r="7" fill="rgba(56,189,248,0.16)" stroke="#e0f2fe" stroke-width="1.9"/><circle cx="100" cy="65" r="7" fill="rgba(56,189,248,0.16)" stroke="#e0f2fe" stroke-width="1.9"/><line x1="87" y1="65" x2="93" y2="65" stroke="#e0f2fe" stroke-width="1.9"/>';
    } else if (eq.headgear === "hg-explorer") {
      front += '<ellipse cx="90" cy="43" rx="28" ry="6" fill="#92400e" stroke="#fde047" stroke-width="1.5"/><path d="M74 43 L80 28 L100 28 L106 43 Z" fill="#b45309" stroke="#0f172a" stroke-width="1.3"/>';
    } else if (eq.headgear === "hg-beret") {
      front += '<ellipse cx="92" cy="42" rx="22" ry="9" fill="#be123c" stroke="#fda4af" stroke-width="1.5"/><circle cx="92" cy="32" r="3.2" fill="#fde047"/>';
    } else if (eq.headgear === "hg-helm") {
      front += '<path d="M68 54 Q90 26 112 54 L106 58 L74 58 Z" fill="#64748b" stroke="#e2e8f0" stroke-width="1.8"/><line x1="90" y1="32" x2="90" y2="56" stroke="#fde047" stroke-width="2.2"/>';
    } else if (eq.headgear === "hg-circlet") {
      front += '<path d="M70 49 Q90 38 110 49" fill="none" stroke="#e0f2fe" stroke-width="2.6"/><polygon points="90,34 94,42 90,48 86,42" fill="#38bdf8" stroke="#fff" stroke-width="1.1"/>';
    } else if (eq.headgear === "hg-crown") {
      front += '<polygon points="72,47 76,29 84,39 90,24 96,39 104,29 108,47" fill="#facc15" stroke="#0f172a" stroke-width="1.4"/><circle cx="90" cy="38" r="2.6" fill="#38bdf8"/>';
    }

    /* 4. Relic Charms (floating orbital relic to the right) */
    if (eq.charm) {
      var charmColor = eq.charm === "ch-astrolabe" ? "#fde047" : eq.charm === "ch-hourglass" ? "#c084fc" : eq.charm === "ch-shield" ? "#38bdf8" : "#fbbf24";
      front += '<g class="vcs-creature-mote" transform="translate(148 54)">' +
        '<circle cx="0" cy="0" r="12" fill="rgba(15,23,42,0.88)" stroke="' + charmColor + '" stroke-width="2"/>' +
        '<polygon points="0,-7 6,0 0,7 -6,0" fill="' + charmColor + '"/>' +
      '</g>';
    }

    return { behind: behind, front: front };
  }

  /* High-Craft Anime / Fantasy Cel-Shaded Base & Evolving Creature SVGs */
  var svgUid = 0;

  function renderAnimeEyes(irisColor, highlightColor, silhouette) {
    if (silhouette) {
      return (
        '<path d="M75 63 L85 65 L77 68 Z" fill="' + highlightColor + '" opacity="0.95"/>' +
        '<path d="M105 63 L95 65 L103 68 Z" fill="' + highlightColor + '" opacity="0.95"/>'
      );
    }
    return (
      '<g class="vcs-creature-eyes">' +
        /* Left Anime Eye */
        '<path d="M71 62 Q79 57 86 63 Q84 71 77 71 Q71 70 71 62 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.7"/>' +
        '<ellipse cx="79.5" cy="65.2" rx="4.2" ry="4.6" fill="' + irisColor + '"/>' +
        '<ellipse cx="79.5" cy="65.5" rx="2.1" ry="2.8" fill="#0f172a"/>' +
        '<circle cx="77.6" cy="63.3" r="1.7" fill="#ffffff"/>' +
        '<circle cx="81.4" cy="67.5" r="0.9" fill="' + highlightColor + '"/>' +
        '<path d="M70 62 Q78 55.5 87 62" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>' +
        /* Right Anime Eye */
        '<path d="M109 62 Q101 57 94 63 Q96 71 103 71 Q109 70 109 62 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.7"/>' +
        '<ellipse cx="100.5" cy="65.2" rx="4.2" ry="4.6" fill="' + irisColor + '"/>' +
        '<ellipse cx="100.5" cy="65.5" rx="2.1" ry="2.8" fill="#0f172a"/>' +
        '<circle cx="98.6" cy="63.3" r="1.7" fill="#ffffff"/>' +
        '<circle cx="102.4" cy="67.5" r="0.9" fill="' + highlightColor + '"/>' +
        '<path d="M110 62 Q102 55.5 93 62" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function renderSphinxArt(stage, silhouette, uid) {
    var ink = silhouette ? "#fde047" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#sph-body-" + uid + ")";
    var fillShadow = silhouette ? "#0f172a" : "#b45309";
    var fillWing = silhouette ? "#0b1120" : "url(#sph-wing-" + uid + ")";
    var fillMane = silhouette ? "#0f172a" : "url(#sph-mane-" + uid + ")";
    var wingSpread = stage >= 3 ? 6 : 0;

    return (
      '<defs>' +
        '<linearGradient id="sph-body-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#fde047"/>' +
          '<stop offset="52%" stop-color="#f59e0b"/>' +
          '<stop offset="100%" stop-color="#d97706"/>' +
        '</linearGradient>' +
        '<linearGradient id="sph-mane-' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#fef08a"/>' +
          '<stop offset="45%" stop-color="#ea580c"/>' +
          '<stop offset="100%" stop-color="#9a3412"/>' +
        '</linearGradient>' +
        '<linearGradient id="sph-wing-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#fef9c3"/>' +
          '<stop offset="50%" stop-color="#38bdf8"/>' +
          '<stop offset="100%" stop-color="#1d4ed8"/>' +
        '</linearGradient>' +
      '</defs>' +

      /* Heroic Sweeping Tail with Flame Tuft */
      '<g class="vcs-tail-sway">' +
        '<path d="M116 106 C144 106, 152 84, 144 68 C148 80, 138 96, 114 98 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.8"/>' +
        '<path d="M144 68 C138 56, 154 50, 158 64 C152 62, 152 72, 144 68 Z" fill="' + (silhouette ? "#fde047" : "#fef08a") + '" stroke="' + ink + '" stroke-width="1.4"/>' +
      '</g>' +

      /* Layered Cel-Shaded Anime Wings (Left & Right) */
      '<g class="vcs-wing-flap">' +
        '<path d="M62 84 L' + (22 - wingSpread) + ' 42 L34 64 L' + (18 - wingSpread) + ' 68 L42 84 L32 94 L62 96 Z" fill="' + fillWing + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M118 84 L' + (158 + wingSpread) + ' 42 L146 64 L' + (162 + wingSpread) + ' 68 L138 84 L148 94 L118 96 Z" fill="' + fillWing + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
        (!silhouette ? '<path d="M56 84 L32 54 L46 72 Z M124 84 L148 54 L134 72 Z" fill="#ffffff" opacity="0.35"/>' : '') +
      '</g>' +

      /* Muscular Sphinx Torso + Paws + Cel Shadow */
      '<path d="M64 90 Q90 80 116 90 L120 116 Q104 126 90 124 Q76 126 60 116 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
      (!silhouette ? '<path d="M90 88 Q106 88 116 92 L118 115 Q104 124 90 123 Z" fill="' + fillShadow + '" opacity="0.28"/>' : '') +
      /* Royal Chest Crest / Collar */
      '<path d="M72 88 L90 100 L108 88 L104 98 L90 108 L76 98 Z" fill="' + (silhouette ? "#1e293b" : "#0ea5e9") + '" stroke="' + (silhouette ? "#fde047" : "#fef08a") + '" stroke-width="1.5"/>' +
      '<polygon points="90,94 94,100 90,106 86,100" fill="#fde047"/>' +

      /* Front Paws */
      '<ellipse cx="73" cy="120" rx="10" ry="6" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.8"/>' +
      '<ellipse cx="107" cy="120" rx="10" ry="6" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.8"/>' +

      /* Dynamic Spiky Anime Mane */
      '<path d="M58 66 L50 50 L66 54 L66 36 L82 46 L90 30 L98 46 L114 36 L114 54 L130 50 L122 66 L128 80 L110 86 L90 92 L70 86 L52 80 Z" fill="' + fillMane + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
      (!silhouette ? '<path d="M90 33 L97 47 L112 39 L111 55 L124 53 L118 66 L123 79 L106 84 L90 89 Z" fill="#7c2d12" opacity="0.26"/>' : '') +

      /* Pointed Lion-Sphinx Ears */
      '<polygon points="66,54 58,34 78,46" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
      '<polygon points="114,54 122,34 102,46" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
      (!silhouette ? '<polygon points="66,50 62,39 74,47" fill="#fef08a"/><polygon points="114,50 118,39 106,47" fill="#fef08a"/>' : '') +

      /* Sculpted Anime Head + Chin */
      '<path d="M68 56 Q90 42 112 56 L110 74 Q98 84 90 84 Q82 84 70 74 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
      /* Rim Light on Forehead */
      (!silhouette ? '<path d="M74 52 Q90 45 106 52" fill="none" stroke="#fef9c3" stroke-width="2" stroke-linecap="round" opacity="0.85"/>' : '') +
      /* Glowing Forehead Diamond Rune */
      '<polygon points="90,48 94,54 90,60 86,54" fill="' + (silhouette ? "#38bdf8" : "#38bdf8") + '" stroke="#ffffff" stroke-width="1.1"/>' +

      /* Expressive Anime Eyes + Determined Smirk */
      renderAnimeEyes("#0284c7", "#fde047", silhouette) +
      (!silhouette ? '<polygon points="88,72 92,72 90,75" fill="#78350f"/><path d="M85 77 Q90 80 95 77" fill="none" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>' : '') +

      /* Stage 3+ Ascending Solar Crest */
      (stage >= 3 && !silhouette ? '<path d="M74 36 Q90 22 106 36" fill="none" stroke="#fde047" stroke-width="2.2" stroke-dasharray="4 3"/>' : '')
    );
  }

  function renderFoxArt(stage, silhouette, uid) {
    var ink = silhouette ? "#5eead4" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#fox-body-" + uid + ")";
    var fillTail = silhouette ? "#0b1120" : "url(#fox-tail-" + uid + ")";
    var fillRuff = silhouette ? "#0f172a" : "#e0f2fe";

    return (
      '<defs>' +
        '<linearGradient id="fox-body-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#5eead4"/>' +
          '<stop offset="50%" stop-color="#14b8a6"/>' +
          '<stop offset="100%" stop-color="#0369a1"/>' +
        '</linearGradient>' +
        '<linearGradient id="fox-tail-' + uid + '" x1="0" y1="1" x2="1" y2="0">' +
          '<stop offset="0%" stop-color="#0f766e"/>' +
          '<stop offset="55%" stop-color="#38bdf8"/>' +
          '<stop offset="100%" stop-color="#f0f9ff"/>' +
        '</linearGradient>' +
      '</defs>' +

      /* Twin Sweeping Astral Kitsune Tails */
      '<g class="vcs-tail-sway">' +
        '<path d="M108 106 C144 104, 162 72, 146 44 C144 64, 130 78, 108 88 Z" fill="' + fillTail + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M114 114 C150 116, 166 94, 158 70 C150 86, 134 96, 110 100 Z" fill="' + fillTail + '" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round" opacity="0.92"/>' +
        (stage >= 3 ? '<path d="M72 106 C36 104, 18 72, 34 44 C36 64, 50 78, 72 88 Z" fill="' + fillTail + '" stroke="' + ink + '" stroke-width="1.8" opacity="0.88"/>' : '') +
      '</g>' +

      /* Sleek Fox Body + Cel Shadow */
      '<path d="M66 90 Q90 82 114 90 L116 116 Q90 126 64 116 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
      (!silhouette ? '<path d="M90 88 Q104 88 114 92 L115 115 Q102 123 90 122 Z" fill="#0c4a6e" opacity="0.3"/>' : '') +

      /* Fluffy Spiky Anime Chest Ruff */
      '<path d="M66 84 L74 96 L82 90 L90 104 L98 90 L106 96 L114 84 Q90 88 66 84 Z" fill="' + fillRuff + '" stroke="' + ink + '" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<ellipse cx="75" cy="119" rx="9" ry="5.5" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.7"/>' +
      '<ellipse cx="105" cy="119" rx="9" ry="5.5" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.7"/>' +

      /* Tall Pointed Kitsune Ears with Twitch */
      '<g class="vcs-ear-twitch">' +
        '<polygon points="70,58 54,22 86,46" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<polygon points="110,58 126,22 94,46" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
        (!silhouette ? '<polygon points="70,53 60,30 81,47" fill="#fde047" opacity="0.9"/><polygon points="110,53 120,30 99,47" fill="#fde047" opacity="0.9"/>' : '') +
      '</g>' +

      /* Sharp Anime Fox Head with Cheek Tufts */
      '<path d="M64 62 L58 70 L68 74 L76 82 L90 86 L104 82 L112 74 L122 70 L116 62 Q112 46 90 44 Q68 46 64 62 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2" stroke-linejoin="round"/>' +
      /* White Cheek Fur Accent + Glowing Forehead Star Rune */
      (!silhouette ? '<path d="M65 71 L76 80 L90 84 L104 80 L115 71 Q102 74 90 74 Q78 74 65 71 Z" fill="#f0f9ff" opacity="0.9"/>' : '') +
      (!silhouette ? '<path d="M74 49 Q90 43 106 49" fill="none" stroke="#ccfbf1" stroke-width="2" stroke-linecap="round" opacity="0.85"/>' : '') +
      '<polygon points="90,47 93,53 90,59 87,53" fill="#fde047" stroke="#ffffff" stroke-width="1"/>' +
      /* Glowing Cyan Cheek Whisker Runes */
      (!silhouette ? '<line x1="64" y1="68" x2="70" y2="69" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/><line x1="116" y1="68" x2="110" y2="69" stroke="#fde047" stroke-width="1.6" stroke-linecap="round"/>' : '') +

      /* Expressive Amber-Gold Anime Eyes + Crisp Fox Nose */
      renderAnimeEyes("#f59e0b", "#fef08a", silhouette) +
      (!silhouette ? '<polygon points="88,73 92,73 90,76" fill="#0f172a"/><path d="M86 78 Q90 80.5 94 78" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>' : '')
    );
  }

  function renderDormantMythicEgg(creatureId, pal, width, height) {
    /* Dramatic glowing mythic silhouette inside a cracked arcane energy egg */
    var innerSilhouette = creatureId === "spark-serpent"
      ? '<path d="M74 96 C66 80, 108 78, 98 62 C92 54, 78 58, 86 48" fill="none" stroke="' + pal.secondary + '" stroke-width="6" stroke-linecap="round" opacity="0.72"/><circle cx="88" cy="48" r="3" fill="#ffffff"/>'
      : creatureId === "matrix-manticore"
        ? '<path d="M72 86 L62 66 L78 72 L90 54 L102 72 L118 66 L108 86 Z" fill="' + pal.secondary + '" opacity="0.65"/><circle cx="84" cy="74" r="2.2" fill="#ffffff"/><circle cx="96" cy="74" r="2.2" fill="#ffffff"/>'
        : '<path d="M72 90 L76 62 L66 50 L84 58 L96 58 L114 50 L104 62 L108 90 Z" fill="' + pal.secondary + '" opacity="0.65"/><circle cx="84" cy="68" r="2.2" fill="#ffffff"/><circle cx="96" cy="68" r="2.2" fill="#ffffff"/>';

    return (
      '<svg class="vcs-creature-svg vcs-creature-dormant" viewBox="0 0 180 145" width="' + width + '" height="' + height + '" aria-hidden="true">' +
        '<ellipse cx="90" cy="82" rx="46" ry="50" fill="' + pal.glow + '" opacity="0.16"/>' +
        '<ellipse cx="90" cy="80" rx="35" ry="46" fill="#0f172a" stroke="' + pal.primary + '" stroke-width="2.5"/>' +
        innerSilhouette +
        '<polyline points="72,56 84,68 78,78 94,90 88,104" fill="none" stroke="' + pal.secondary + '" stroke-width="2" stroke-linecap="round" opacity="0.9"/>' +
        '<polyline points="108,60 98,74 106,84" fill="none" stroke="' + pal.primary + '" stroke-width="1.6" stroke-linecap="round" opacity="0.75"/>' +
      '</svg>'
    );
  }

  function renderCreatureSvg(creatureId, opts) {
    var o = opts || {};
    var stage = Math.max(1, Math.min(5, Number(o.stage) || 1));
    var halos = Array.isArray(o.halos) ? o.halos : [];
    var flameLevel = Number(o.flameLevel) || 1;
    var branch = o.branch || null;
    var dormant = Boolean(o.dormant);
    var silhouette = Boolean(o.silhouette);
    var mini = Boolean(o.mini);
    var scale = 0.80 + stage * 0.052;
    var width = o.width || 175;
    var height = o.height || 145;
    var uid = (++svgUid);

    var pal = creatureId === "sovereign-sphinx"
      ? { primary: "#f59e0b", secondary: "#fde047", glow: "#fbbf24", mote: "#38bdf8" }
      : creatureId === "focus-fox"
        ? { primary: "#2dd4bf", secondary: "#38bdf8", glow: "#5eead4", mote: "#fde047" }
        : creatureId === "spark-serpent"
          ? { primary: "#22c55e", secondary: "#86efac", glow: "#4ade80", mote: "#bef264" }
          : creatureId === "matrix-manticore"
            ? { primary: "#818cf8", secondary: "#c4b5fd", glow: "#a5b4fc", mote: "#e0e7ff" }
            : { primary: "#f472b6", secondary: "#fbcfe8", glow: "#f9a8d4", mote: "#fde047" };

    if (dormant) {
      return renderDormantMythicEgg(creatureId, pal, width, height);
    }

    var cosmetics = (silhouette || mini) ? { behind: "", front: "" } : renderCosmeticOverlays(o.equipped);

    var haloMarkup = "";
    if (!silhouette && !mini) {
      halos.slice(0, 6).forEach(function (h, idx) {
        var angle = (idx / Math.max(1, Math.min(6, halos.length))) * Math.PI * 2;
        var gx = 90 + Math.cos(angle) * 46;
        var gy = 18 + Math.sin(angle) * 7;
        var gColor = h.color || pal.secondary;
        haloMarkup += '<polygon points="' + gx + ',' + (gy - 6) + ' ' + (gx + 5) + ',' + gy + ' ' + gx + ',' + (gy + 6) + ' ' + (gx - 5) + ',' + gy + '" fill="' + gColor + '" stroke="#ffffff" stroke-width="1"/>';
      });
    }

    var auraOpacity = silhouette ? 0.20 : Math.min(0.55, 0.16 + flameLevel * 0.07);
    var branchRing = (!silhouette && !mini && branch)
      ? '<circle cx="90" cy="82" r="58" fill="none" stroke="' + branch.color + '" stroke-width="2" stroke-dasharray="8 5" opacity="0.82"/>'
      : "";

    var motesMarkup = (!silhouette && !mini)
      ? '<g class="vcs-creature-motes" aria-hidden="true">' +
          '<circle class="vcs-creature-mote" cx="30" cy="48" r="2.6" fill="' + pal.secondary + '" opacity="0.85"/>' +
          '<circle class="vcs-creature-mote vcs-creature-mote--2" cx="152" cy="42" r="2.2" fill="' + pal.mote + '" opacity="0.85"/>' +
          '<polygon class="vcs-creature-mote vcs-creature-mote--3" points="26,104 29,108 26,112 23,108" fill="' + pal.mote + '" opacity="0.8"/>' +
          '<polygon class="vcs-creature-mote" points="154,102 157,106 154,110 151,106" fill="' + pal.secondary + '" opacity="0.8"/>' +
        '</g>'
      : "";

    var bodyShape = creatureId === "sovereign-sphinx"
      ? renderSphinxArt(stage, silhouette, uid)
      : renderFoxArt(stage, silhouette, uid);

    var interactiveAttr = (!silhouette && !mini)
      ? ' data-vcs-creature-interactive="true" data-creature-id="' + creatureId + '" role="button" tabindex="0" aria-label="Tap ' + creatureId.replace("-", " ") + ' to interact"'
      : ' aria-hidden="true"';

    return (
      '<svg class="vcs-creature-svg ' + (silhouette ? "is-silhouette" : "vcs-creature-alive") + (mini ? " is-mini" : "") + '" viewBox="0 0 180 145" width="' + width + '" height="' + height + '"' + interactiveAttr + '>' +
        '<ellipse cx="90" cy="88" rx="60" ry="44" fill="' + pal.glow + '" opacity="' + auraOpacity + '"/>' +
        branchRing +
        cosmetics.behind +
        motesMarkup +
        '<g class="vcs-creature-body" transform="translate(90 86) scale(' + scale.toFixed(2) + ') translate(-90 -86)">' +
          bodyShape +
          cosmetics.front +
        '</g>' +
        haloMarkup +
      '</svg>'
    );
  }

  /* Delegated Interactive Creature Reaction (Bounce + Eye Flare + Chime) */
  function triggerCreatureReaction(svgEl) {
    if (!svgEl) return;
    playSfx("hit");
    if (document.documentElement.classList.contains("vcs-reduced-motion")) return;
    svgEl.classList.remove("is-reacting");
    void svgEl.getBoundingClientRect();
    svgEl.classList.add("is-reacting");
    setTimeout(function () {
      svgEl.classList.remove("is-reacting");
    }, 520);
  }

  if (typeof document !== "undefined") {
    document.addEventListener("click", function (e) {
      var target = e.target && e.target.closest ? e.target.closest('[data-vcs-creature-interactive="true"]') : null;
      if (target) triggerCreatureReaction(target);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var target = e.target && e.target.closest ? e.target.closest('[data-vcs-creature-interactive="true"]') : null;
      if (target) {
        e.preventDefault();
        triggerCreatureReaction(target);
      }
    });
  }

  /* Ambient Canvas: The Static fog + Seasonal Vermont Vibes
     Clean rAF teardown + automatic pause when tab hidden or canvas offscreen */
  var fogStrength = 0.65;
  var ambientRafId = null;
  var ambientCleanup = null;

  function setStaticFogLevel(pctRemaining) {
    fogStrength = Math.max(0.08, Math.min(0.85, Number(pctRemaining) || 0.5));
  }

  function stopAmbientCanvas() {
    if (ambientRafId) {
      cancelAnimationFrame(ambientRafId);
      ambientRafId = null;
    }
    if (typeof ambientCleanup === "function") {
      try { ambientCleanup(); } catch (e) { /* ignore */ }
      ambientCleanup = null;
    }
  }

  function startAmbientCanvas(canvasId) {
    stopAmbientCanvas();
    var canvas = document.getElementById(canvasId || "vcs-ambient-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0;
    var isOnScreen = true;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    var io = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(function (entries) {
        isOnScreen = entries[0] ? entries[0].isIntersecting : true;
      });
      io.observe(canvas);
    }

    var month = new Date().getMonth();
    var season = (month === 11 || month === 0 || month === 1 || month === 2) ? "snow"
      : (month === 9) ? "leaves" : "motes";

    var particles = [];
    for (var i = 0; i < 42; i++) {
      particles.push({
        x: Math.random() * 1400,
        y: Math.random() * 900,
        r: 1.5 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.45,
        vy: season === "snow" ? (0.35 + Math.random() * 0.65) : season === "leaves" ? (0.4 + Math.random() * 0.5) : (-0.2 - Math.random() * 0.35),
        alpha: 0.22 + Math.random() * 0.45
      });
    }

    var lastTs = performance.now();
    var running = true;
    function tick(now) {
      if (!running) { ambientRafId = null; return; }
      ambientRafId = requestAnimationFrame(tick);
      if (document.visibilityState === "hidden" || !isOnScreen) return;
      if (document.documentElement.classList.contains("vcs-reduced-motion")) {
        ctx.clearRect(0, 0, w, h);
        return;
      }
      if (now - lastTs < 24) return;
      lastTs = now;

      ctx.clearRect(0, 0, w, h);
      var grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "rgba(15, 23, 42, 0)");
      grad.addColorStop(1, "rgba(2, 6, 23, " + (fogStrength * 0.55).toFixed(2) + ")");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x > w + 10) p.x = -10;
        if (p.x < -10) p.x = w + 10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = season === "snow"
          ? "rgba(224, 242, 254, " + p.alpha + ")"
          : season === "leaves"
            ? "rgba(251, 146, 60, " + p.alpha + ")"
            : "rgba(94, 234, 212, " + p.alpha + ")";
        ctx.fill();
      }
    }
    ambientRafId = requestAnimationFrame(tick);

    ambientCleanup = function () {
      running = false;
      window.removeEventListener("resize", resize);
      if (io) io.disconnect();
    };
  }

  global.VCS_CREATURE_ENGINE = {
    STAGE_NAMES: STAGE_NAMES,
    STAGE_THRESHOLDS: STAGE_THRESHOLDS,
    VAULT_CATALOG: VAULT_CATALOG,
    getStageFromXp: getStageFromXp,
    getBranchIdentity: getBranchIdentity,
    getTrendingBranch: getTrendingBranch,
    renderFlyingTurtleSvg: renderFlyingTurtleSvg,
    renderCreatureSvg: renderCreatureSvg,
    triggerCreatureReaction: triggerCreatureReaction,
    setStaticFogLevel: setStaticFogLevel,
    startAmbientCanvas: startAmbientCanvas,
    stopAmbientCanvas: stopAmbientCanvas,
    playSfx: playSfx,
    triggerScreenShake: triggerScreenShake
  };
})(typeof window !== "undefined" ? window : globalThis);
