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

  /* Render visual cosmetic SVG layers directly on the creature */
  function renderCosmeticOverlays(eq) {
    if (!eq || typeof eq !== "object") return { behind: "", front: "" };
    var behind = "";
    var front = "";

    /* 1. Auras & Trails (behind creature) */
    if (eq.aura === "au-frost") {
      behind += '<ellipse cx="90" cy="90" rx="64" ry="44" fill="none" stroke="#bae6fd" stroke-width="3" stroke-dasharray="4 6" opacity="0.85"/>';
    } else if (eq.aura === "au-spores") {
      behind += '<circle cx="42" cy="60" r="4" fill="#4ade80"/><circle cx="142" cy="54" r="3.5" fill="#86efac"/><circle cx="38" cy="110" r="3" fill="#22c55e"/><circle cx="146" cy="108" r="4" fill="#4ade80"/>';
    } else if (eq.aura === "au-lightning") {
      behind += '<polyline points="26,56 44,72 34,82 52,98" fill="none" stroke="#38bdf8" stroke-width="2.6"/><polyline points="154,56 136,72 146,82 128,98" fill="none" stroke="#fde047" stroke-width="2.6"/>';
    } else if (eq.aura === "au-solar") {
      behind += '<circle cx="90" cy="84" r="58" fill="none" stroke="#f97316" stroke-width="3.5" opacity="0.85"/><circle cx="90" cy="84" r="50" fill="none" stroke="#fde047" stroke-width="2" stroke-dasharray="10 5"/>';
    } else if (eq.aura === "au-runes") {
      behind += '<polygon points="90,22 148,84 90,140 32,84" fill="none" stroke="#c084fc" stroke-width="2" opacity="0.85"/><circle cx="90" cy="84" r="56" fill="none" stroke="#a855f7" stroke-width="1.5" stroke-dasharray="6 4"/>';
    } else if (eq.aura === "au-supernova") {
      behind += '<circle cx="90" cy="84" r="62" fill="none" stroke="#fde047" stroke-width="3"/><circle cx="90" cy="84" r="52" fill="none" stroke="#f472b6" stroke-width="2.5" stroke-dasharray="8 4"/><circle cx="90" cy="84" r="42" fill="none" stroke="#38bdf8" stroke-width="2"/>';
    }

    /* 2. Armor & Cloaks */
    if (eq.armor === "ar-scarf") {
      front += '<path d="M68 84 Q90 94 112 84 L116 93 Q90 102 64 93 Z" fill="#10b981" stroke="#fde047" stroke-width="1.2"/>';
    } else if (eq.armor === "ar-cloak") {
      behind += '<path d="M56 80 L40 124 L140 124 L124 80 Z" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.8" opacity="0.92"/>';
    } else if (eq.armor === "ar-vest") {
      front += '<path d="M66 86 L114 86 L110 112 L70 112 Z" fill="#92400e" stroke="#fbbf24" stroke-width="1.5" opacity="0.9"/>';
    } else if (eq.armor === "ar-pauldrons") {
      front += '<path d="M54 88 Q64 74 76 88 Z M104 88 Q116 74 126 88 Z" fill="#0284c7" stroke="#e0f2fe" stroke-width="1.6"/>';
    } else if (eq.armor === "ar-obsidian") {
      front += '<polygon points="64,86 116,86 108,116 90,122 72,116" fill="#0f172a" stroke="#f43f5e" stroke-width="2"/>';
    } else if (eq.armor === "ar-mantle") {
      behind += '<path d="M48 76 L26 128 L154 128 L132 76 Z" fill="#312e81" stroke="#fde047" stroke-width="2.2" opacity="0.92"/>';
    }

    /* 3. Headgear */
    if (eq.headgear === "hg-glasses") {
      front += '<circle cx="82" cy="70" r="6" fill="none" stroke="#e0f2fe" stroke-width="1.8"/><circle cx="98" cy="70" r="6" fill="none" stroke="#e0f2fe" stroke-width="1.8"/><line x1="88" y1="70" x2="92" y2="70" stroke="#e0f2fe" stroke-width="1.8"/>';
    } else if (eq.headgear === "hg-explorer") {
      front += '<ellipse cx="90" cy="48" rx="28" ry="6" fill="#92400e" stroke="#fde047" stroke-width="1.4"/><path d="M74 48 L80 34 L100 34 L106 48 Z" fill="#b45309"/>';
    } else if (eq.headgear === "hg-beret") {
      front += '<ellipse cx="92" cy="46" rx="22" ry="9" fill="#be123c" stroke="#fda4af" stroke-width="1.4"/><circle cx="92" cy="36" r="3" fill="#fde047"/>';
    } else if (eq.headgear === "hg-helm") {
      front += '<path d="M68 58 Q90 30 112 58 L106 62 L74 62 Z" fill="#64748b" stroke="#e2e8f0" stroke-width="1.8"/><line x1="90" y1="36" x2="90" y2="60" stroke="#fde047" stroke-width="2"/>';
    } else if (eq.headgear === "hg-circlet") {
      front += '<path d="M70 54 Q90 42 110 54" fill="none" stroke="#e0f2fe" stroke-width="2.6"/><polygon points="90,38 94,46 90,52 86,46" fill="#38bdf8" stroke="#fff" stroke-width="1"/>';
    } else if (eq.headgear === "hg-crown") {
      front += '<polygon points="72,52 76,34 84,44 90,30 96,44 104,34 108,52" fill="#facc15" stroke="#ffffff" stroke-width="1.5"/>';
    }

    /* 4. Relic Charms (floating orbital relic to the right) */
    if (eq.charm) {
      var charmColor = eq.charm === "ch-astrolabe" ? "#fde047" : eq.charm === "ch-hourglass" ? "#c084fc" : eq.charm === "ch-shield" ? "#38bdf8" : "#fbbf24";
      front += '<g transform="translate(146 56)">' +
        '<circle cx="0" cy="0" r="12" fill="rgba(15,23,42,0.85)" stroke="' + charmColor + '" stroke-width="2"/>' +
        '<polygon points="0,-7 6,0 0,7 -6,0" fill="' + charmColor + '"/>' +
      '</g>';
    }

    return { behind: behind, front: front };
  }

  function renderCreatureSvg(creatureId, opts) {
    var o = opts || {};
    var stage = Math.max(1, Math.min(5, Number(o.stage) || 1));
    var halos = Array.isArray(o.halos) ? o.halos : [];
    var flameLevel = Number(o.flameLevel) || 1;
    var branch = o.branch || null;
    var dormant = Boolean(o.dormant);
    var silhouette = Boolean(o.silhouette);
    var scale = 0.78 + stage * 0.065;
    var width = o.width || 165;
    var height = o.height || 138;

    var pal = creatureId === "sovereign-sphinx"
      ? { primary: "#f59e0b", secondary: "#fde047", glow: "#fbbf24" }
      : creatureId === "focus-fox"
        ? { primary: "#2dd4bf", secondary: "#38bdf8", glow: "#5eead4" }
        : creatureId === "spark-serpent"
          ? { primary: "#22c55e", secondary: "#86efac", glow: "#4ade80" }
          : creatureId === "matrix-manticore"
            ? { primary: "#818cf8", secondary: "#c4b5fd", glow: "#a5b4fc" }
            : { primary: "#f472b6", secondary: "#fbcfe8", glow: "#f9a8d4" };

    if (dormant) {
      return (
        '<svg viewBox="0 0 180 145" width="' + width + '" height="' + height + '" aria-hidden="true">' +
          '<ellipse cx="90" cy="82" rx="34" ry="44" fill="#1e293b" stroke="' + pal.primary + '" stroke-width="2.5" stroke-dasharray="6 4"/>' +
          '<path d="M72 72 L90 54 L108 72 L90 104 Z" fill="' + pal.primary + '" opacity="0.28"/>' +
          '<circle cx="90" cy="78" r="10" fill="' + pal.secondary + '" opacity="0.85"/>' +
        '</svg>'
      );
    }

    var cosmetics = silhouette ? { behind: "", front: "" } : renderCosmeticOverlays(o.equipped);

    var haloMarkup = "";
    if (!silhouette) {
      halos.slice(0, 6).forEach(function (h, idx) {
        var angle = (idx / Math.max(1, Math.min(6, halos.length))) * Math.PI * 2;
        var gx = 90 + Math.cos(angle) * 44;
        var gy = 22 + Math.sin(angle) * 8;
        var gColor = h.color || pal.secondary;
        haloMarkup += '<polygon points="' + gx + ',' + (gy - 6) + ' ' + (gx + 5) + ',' + gy + ' ' + gx + ',' + (gy + 6) + ' ' + (gx - 5) + ',' + gy + '" fill="' + gColor + '" stroke="#ffffff" stroke-width="1"/>';
      });
    }

    var auraOpacity = silhouette ? 0.22 : Math.min(0.65, 0.16 + flameLevel * 0.08);
    var branchRing = (!silhouette && branch)
      ? '<circle cx="90" cy="82" r="54" fill="none" stroke="' + branch.color + '" stroke-width="2" stroke-dasharray="8 5" opacity="0.8"/>'
      : "";

    var bodyShape = creatureId === "sovereign-sphinx"
      ? '<path d="M44 92 L24 60 L58 72 Z M136 92 L156 60 L122 72 Z" fill="' + (silhouette ? "#0f172a" : pal.secondary) + '" opacity="0.9"/>' +
        '<ellipse cx="90" cy="96" rx="34" ry="26" fill="' + (silhouette ? "#0f172a" : pal.primary) + '" stroke="' + (silhouette ? pal.secondary : "#fff") + '" stroke-width="1.5"/>' +
        '<polygon points="70,66 90,42 110,66 102,88 78,88" fill="' + (silhouette ? "#0f172a" : pal.primary) + '" stroke="' + pal.secondary + '" stroke-width="2"/>' +
        '<circle cx="82" cy="70" r="3.6" fill="#fef08a"/><circle cx="98" cy="70" r="3.6" fill="#fef08a"/>'
      : '<path d="M118 106 C148 96, 154 64, 134 54 C138 74, 126 84, 110 92 Z" fill="' + (silhouette ? "#0f172a" : pal.secondary) + '" opacity="0.9"/>' +
        '<ellipse cx="90" cy="98" rx="30" ry="24" fill="' + (silhouette ? "#0f172a" : pal.primary) + '" stroke="' + (silhouette ? pal.secondary : "#fff") + '" stroke-width="1.5"/>' +
        '<polygon points="68,66 62,38 82,56" fill="' + (silhouette ? "#0f172a" : pal.secondary) + '" stroke="' + pal.secondary + '" stroke-width="1.2"/>' +
        '<polygon points="112,66 118,38 98,56" fill="' + (silhouette ? "#0f172a" : pal.secondary) + '" stroke="' + pal.secondary + '" stroke-width="1.2"/>' +
        '<circle cx="90" cy="70" r="21" fill="' + (silhouette ? "#0f172a" : pal.primary) + '" stroke="' + pal.secondary + '" stroke-width="2"/>' +
        '<circle cx="82" cy="69" r="3.5" fill="#fef08a"/><circle cx="98" cy="69" r="3.5" fill="#fef08a"/>';

    return (
      '<svg viewBox="0 0 180 145" width="' + width + '" height="' + height + '" aria-hidden="true">' +
        '<ellipse cx="90" cy="86" rx="58" ry="44" fill="' + pal.glow + '" opacity="' + auraOpacity + '"/>' +
        branchRing +
        cosmetics.behind +
        '<g transform="translate(90 86) scale(' + scale.toFixed(2) + ') translate(-90 -86)">' +
          bodyShape +
          cosmetics.front +
        '</g>' +
        haloMarkup +
      '</svg>'
    );
  }

  /* Ambient Canvas: The Static fog + Seasonal Vermont Vibes */
  var fogStrength = 0.65;

  function setStaticFogLevel(pctRemaining) {
    fogStrength = Math.max(0.08, Math.min(0.85, Number(pctRemaining) || 0.5));
  }

  function startAmbientCanvas(canvasId) {
    var canvas = document.getElementById(canvasId || "vcs-ambient-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0;
    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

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
    function tick(now) {
      requestAnimationFrame(tick);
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
    requestAnimationFrame(tick);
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
    setStaticFogLevel: setStaticFogLevel,
    startAmbientCanvas: startAmbientCanvas,
    playSfx: playSfx,
    triggerScreenShake: triggerScreenShake
  };
})(typeof window !== "undefined" ? window : globalThis);
