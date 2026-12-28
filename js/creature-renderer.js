/* ==========================================================================
   VERMONT CREATURE SCHOOL — SOCIAL STUDIES EDITION
   60fps GRAPHICS, 6-LINEAGE ANIME CREATURES, EVOLUTION & LIVE COSMETICS ENGINE
   Renders:
     - Glowing Flying Turtle Academy Emblem (Hero Entry Gate)
     - 6 Social Studies Domain Creatures (Terrapin-Atlas, Gavel-Owl,
       Astrolabe-Fox, Sextant-Drake, Lantern-Stag, Prism-Lynx)
     - 5-Stage Visual Escalation (Stage 3 twinkling charms, Stage 4 dynamic
       branch aura, Stage 5 Flaming Eyes + Mythic Sovereign emblem)
     - Terrapin-Atlas Biome Skins (Alpine, Silk Road Desert, Maritime)
     - 28 Social Studies Shop Items rendered live on any creature
     - Full-bleed Ambient Canvas + Web Audio SFX + Confetti + Floating Rewards
   ========================================================================== */
(function (global) {
  "use strict";

  var audioCtx = null;
  var svgUid = 0;

  var STAGE_NAMES = ["Initiate", "Apprentice", "Scholar", "Specialist", "Mythic Sovereign"];
  var STAGE_THRESHOLDS = [0, 100, 280, 540, 900];

  /* 28 Social Studies Shop Items across 4 Categories */
  var SHOP_CATALOG = [
    /* 1. CREATURE HEADGEAR & REGALIA (7) */
    { id: "hg-astrolabe-halo", category: "headgear", slot: "headgear", name: "Brass Astrolabe Halo", rarity: "Rare", cost: 140, icon: "🌐", desc: "Rotating Silk Road brass astrolabe halo above your creature." },
    { id: "hg-laurel", category: "headgear", slot: "headgear", name: "Classical Laurel Wreath", rarity: "Common", cost: 65, icon: "🌿", desc: "Golden civic wreath worn by Athenian and Roman orators." },
    { id: "hg-compass-crest", category: "headgear", slot: "headgear", name: "Cartographer's Compass", rarity: "Common", cost: 75, icon: "🧭", desc: "Surveyor's brass compass pinned to your companion's brow." },
    { id: "hg-quill-plume", category: "headgear", slot: "headgear", name: "Archivist Quill Feather", rarity: "Common", cost: 60, icon: "🪶", desc: "Silver-dipped chronicle quill tucked beside the ear." },
    { id: "hg-diplomat-sash", category: "headgear", slot: "headgear", name: "Diplomatic Envoy Sash", rarity: "Rare", cost: 160, icon: "🎗️", desc: "Crimson-and-gold treaty sash signifying peacemaking mastery." },
    { id: "hg-spectacles", category: "headgear", slot: "headgear", name: "Primary Source Spectacles", rarity: "Common", cost: 50, icon: "👓", desc: "Fine reading lenses for spotting bias and subtext." },
    { id: "hg-sovereign-crown", category: "headgear", slot: "headgear", name: "Sovereign Commons Crown", rarity: "Mythic", cost: 420, icon: "👑", desc: "Radiant academic crown forged for Mythic Social Studies scholars." },

    /* 2. AURAS & VISUAL FX (7) */
    { id: "au-parchment-gold", category: "aura", slot: "aura", name: "Parchment Gold Sparkle", rarity: "Common", cost: 80, icon: "✨", desc: "Warm gilded dust motes drifting from illuminated manuscripts." },
    { id: "au-inkwell-nebula", category: "aura", slot: "aura", name: "Inkwell Nebula", rarity: "Rare", cost: 175, icon: "🌌", desc: "Swirling indigo-and-violet chronicle ink clouds." },
    { id: "au-northern-lights", category: "aura", slot: "aura", name: "Vermont Northern Lights", rarity: "Epic", cost: 280, icon: "🌠", desc: "Shimmering emerald and cyan aurora ribbons over the Green Mountains." },
    { id: "au-flaming-eyes", category: "aura", slot: "aura", name: "Flaming Eyes Unlock", rarity: "Mythic", cost: 480, icon: "🔥", desc: "Ignites mythic golden-cyan flame trails from your creature's eyes at any stage!" },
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
    } else if (kind === "evolve" || kind === "relic") {
      [392, 523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        setTimeout(function () { playTone(f, 0.22, "triangle", 0.09); }, i * 85);
      });
      spawnConfettiBurst();
    } else if (kind === "coin") {
      playTone(880, 0.09, "sine", 0.07);
      setTimeout(function () { playTone(1174.66, 0.14, "sine", 0.08); }, 60);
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

  function spawnFloatingReward(text, color) {
    if (typeof document === "undefined") return;
    var el = document.createElement("div");
    el.className = "vcs-float-reward";
    el.textContent = text;
    el.style.color = color || "#fde047";
    el.style.left = (46 + Math.random() * 10) + "%";
    el.style.top = (38 + Math.random() * 8) + "%";
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1300);
  }

  function spawnConfettiBurst() {
    if (typeof document === "undefined" || document.documentElement.classList.contains("vcs-reduced-motion")) return;
    var colors = ["#fde047", "#2dd4bf", "#38bdf8", "#c084fc", "#fb7185", "#4ade80"];
    var box = document.createElement("div");
    box.className = "vcs-confetti-layer";
    for (var i = 0; i < 36; i++) {
      var p = document.createElement("span");
      p.className = "vcs-confetti-piece";
      p.style.left = (15 + Math.random() * 70) + "%";
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.35).toFixed(2) + "s";
      p.style.transform = "rotate(" + Math.round(Math.random() * 360) + "deg)";
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 1900);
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
    if (v >= 900) return 5;
    if (v >= 540) return 4;
    if (v >= 280) return 3;
    if (v >= 100) return 2;
    return 1;
  }

  function renderAnimeEyes(irisColor, highlightColor, silhouette, flaming) {
    if (silhouette) {
      return (
        '<path d="M75 63 L85 65 L77 68 Z" fill="' + highlightColor + '" opacity="0.95"/>' +
        '<path d="M105 63 L95 65 L103 68 Z" fill="' + highlightColor + '" opacity="0.95"/>'
      );
    }
    var flameMarkup = flaming
      ? '<path class="vcs-flame-eye" d="M71 63 C60 54, 54 60, 46 50 C54 64, 62 68, 72 67 Z" fill="#fde047" opacity="0.92"/>' +
        '<path class="vcs-flame-eye" d="M109 63 C120 54, 126 60, 134 50 C126 64, 118 68, 108 67 Z" fill="#38bdf8" opacity="0.92"/>'
      : "";
    return (
      '<g class="vcs-creature-eyes">' +
        flameMarkup +
        '<path d="M71 62 Q79 57 86 63 Q84 71 77 71 Q71 70 71 62 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.7"/>' +
        '<ellipse cx="79.5" cy="65.2" rx="4.2" ry="4.6" fill="' + (flaming ? "#facc15" : irisColor) + '"/>' +
        '<ellipse cx="79.5" cy="65.5" rx="2.1" ry="2.8" fill="#0f172a"/>' +
        '<circle cx="77.6" cy="63.3" r="1.7" fill="#ffffff"/>' +
        '<path d="M70 62 Q78 55.5 87 62" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M109 62 Q101 57 94 63 Q96 71 103 71 Q109 70 109 62 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.7"/>' +
        '<ellipse cx="100.5" cy="65.2" rx="4.2" ry="4.6" fill="' + (flaming ? "#38bdf8" : irisColor) + '"/>' +
        '<ellipse cx="100.5" cy="65.5" rx="2.1" ry="2.8" fill="#0f172a"/>' +
        '<circle cx="98.6" cy="63.3" r="1.7" fill="#ffffff"/>' +
        '<path d="M110 62 Q102 55.5 93 62" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  /* 1. GEOGRAPHY: Terrapin-Atlas (Compass-Shelled Flying Turtle-Cub + Biome Skins) */
  function renderTerrapinAtlas(stage, silhouette, uid, biomeSkin, flaming) {
    var ink = silhouette ? "#2dd4bf" : "#0f172a";
    var c1 = biomeSkin === "alpine" ? "#bae6fd" : biomeSkin === "silk_road" ? "#fde047" : biomeSkin === "maritime" ? "#67e8f9" : "#2dd4bf";
    var c2 = biomeSkin === "alpine" ? "#0284c7" : biomeSkin === "silk_road" ? "#d97706" : biomeSkin === "maritime" ? "#0891b2" : "#0f766e";
    var c3 = biomeSkin === "alpine" ? "#1e293b" : biomeSkin === "silk_road" ? "#78350f" : biomeSkin === "maritime" ? "#1e1b4b" : "#1e3a8a";
    var fillShell = silhouette ? "#0b1120" : "url(#ta-shell-" + uid + ")";
    var fillBody = silhouette ? "#0f172a" : c1;
    var wingSpread = stage >= 3 ? 8 : 0;

    return (
      '<defs>' +
        '<linearGradient id="ta-shell-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="' + c1 + '"/>' +
          '<stop offset="55%" stop-color="' + c2 + '"/>' +
          '<stop offset="100%" stop-color="' + c3 + '"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<g class="vcs-wing-flap">' +
        '<path d="M58 92 C' + (26 - wingSpread) + ' 56, 16 66, 20 88 C38 86, 48 94, 58 102 Z" fill="' + (silhouette ? "#0b1120" : "#fde047") + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M122 92 C' + (154 + wingSpread) + ' 56, 164 66, 160 88 C142 86, 132 94, 122 102 Z" fill="' + (silhouette ? "#0b1120" : "#38bdf8") + '" stroke="' + ink + '" stroke-width="2"/>' +
      '</g>' +
      '<ellipse cx="90" cy="100" rx="40" ry="26" fill="' + fillShell + '" stroke="' + (silhouette ? "#2dd4bf" : "#fde047") + '" stroke-width="2.4"/>' +
      /* Compass Rose on Shell */
      '<polygon points="90,82 95,95 108,100 95,105 90,118 85,105 72,100 85,95" fill="' + (silhouette ? "#1e293b" : "#fde047") + '" opacity="0.9"/>' +
      '<circle cx="90" cy="100" r="4" fill="' + c3 + '"/>' +
      '<ellipse cx="66" cy="122" rx="10" ry="5.5" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.8"/>' +
      '<ellipse cx="114" cy="122" rx="10" ry="5.5" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.8"/>' +
      /* Head */
      '<path d="M68 62 Q90 44 112 62 L108 80 Q90 88 72 80 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      renderAnimeEyes("#0f766e", "#fde047", silhouette, flaming) +
      (!silhouette ? '<path d="M84 76 Q90 80 96 76" fill="none" stroke="#0f172a" stroke-width="1.7" stroke-linecap="round"/>' : '')
    );
  }

  /* 2. CIVICS: Gavel-Owl (Sharp-Eyed Owl on Bronze Scales Perch) */
  function renderGavelOwl(stage, silhouette, uid, flaming) {
    var ink = silhouette ? "#60a5fa" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#go-body-" + uid + ")";
    return (
      '<defs>' +
        '<linearGradient id="go-body-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#93c5fd"/><stop offset="55%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1e3a8a"/>' +
        '</linearGradient>' +
      '</defs>' +
      /* Bronze Scales Perch */
      '<line x1="48" y1="126" x2="132" y2="126" stroke="' + (silhouette ? "#60a5fa" : "#f59e0b") + '" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M46 126 L56 134 L36 134 Z M134 126 L144 134 L124 134 Z" fill="' + (silhouette ? "#1e293b" : "#fde047") + '" stroke="' + ink + '" stroke-width="1.4"/>' +
      /* Wings */
      '<g class="vcs-wing-flap">' +
        '<path d="M64 84 C36 74, 24 94, 38 114 C50 110, 58 106, 66 108 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M116 84 C144 74, 156 94, 142 114 C130 110, 122 106, 114 108 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      '</g>' +
      /* Owl Torso & Chest Feathers */
      '<ellipse cx="90" cy="96" rx="28" ry="26" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      (!silhouette ? '<ellipse cx="90" cy="100" rx="18" ry="17" fill="#e0f2fe" opacity="0.9"/>' : '') +
      /* Ear Tufts & Head */
      '<polygon points="66,54 54,32 78,46" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      '<polygon points="114,54 126,32 102,46" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      '<circle cx="90" cy="64" r="24" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      renderAnimeEyes("#f59e0b", "#fde047", silhouette, flaming) +
      '<polygon points="86,72 94,72 90,80" fill="' + (silhouette ? "#fde047" : "#f59e0b") + '" stroke="' + ink + '" stroke-width="1.3"/>'
    );
  }

  /* 3. EARLY WORLD HISTORY: Astrolabe-Fox (Desert Fennec + Brass Astrolabe Rings) */
  function renderAstrolabeFox(stage, silhouette, uid, flaming) {
    var ink = silhouette ? "#f59e0b" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#af-body-" + uid + ")";
    return (
      '<defs>' +
        '<linearGradient id="af-body-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/>' +
        '</linearGradient>' +
      '</defs>' +
      /* Glowing Brass Astrolabe Rings around Tail */
      '<g class="vcs-tail-sway">' +
        '<path d="M110 104 C144 102, 162 72, 146 46 C144 66, 130 80, 108 90 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<ellipse cx="144" cy="70" rx="18" ry="8" fill="none" stroke="#fde047" stroke-width="2" transform="rotate(-24 144 70)"/>' +
        (stage >= 3 ? '<ellipse cx="144" cy="70" rx="13" ry="5" fill="none" stroke="#38bdf8" stroke-width="1.6" transform="rotate(30 144 70)"/>' : '') +
      '</g>' +
      '<path d="M66 90 Q90 82 114 90 L116 116 Q90 126 64 116 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      '<path d="M68 86 L76 96 L90 104 L104 96 L112 86 Z" fill="' + (silhouette ? "#1e293b" : "#fef9c3") + '" stroke="' + ink + '" stroke-width="1.5"/>' +
      '<g class="vcs-ear-twitch">' +
        '<polygon points="70,58 46,18 86,46" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<polygon points="110,58 134,18 94,46" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
        (!silhouette ? '<polygon points="69,52 54,28 80,47" fill="#fef9c3"/><polygon points="111,52 126,28 100,47" fill="#fef9c3"/>' : '') +
      '</g>' +
      '<path d="M64 62 Q90 42 116 62 L110 78 Q90 88 70 78 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      renderAnimeEyes("#0284c7", "#fef08a", silhouette, flaming) +
      (!silhouette ? '<polygon points="88,73 92,73 90,76" fill="#78350f"/><path d="M85 78 Q90 81 95 78" fill="none" stroke="#0f172a" stroke-width="1.5"/>' : '')
    );
  }

  /* 4. MODERN WORLD NETWORKS: Sextant-Drake (Maritime Sail-Winged Dragon) */
  function renderSextantDrake(stage, silhouette, uid, flaming) {
    var ink = silhouette ? "#c084fc" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#sd-body-" + uid + ")";
    return (
      '<defs>' +
        '<linearGradient id="sd-body-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#d8b4fe"/><stop offset="50%" stop-color="#9333ea"/><stop offset="100%" stop-color="#1e1b4b"/>' +
        '</linearGradient>' +
      '</defs>' +
      /* Sail-like Maritime Dragon Wings */
      '<g class="vcs-wing-flap">' +
        '<path d="M62 84 L20 40 L30 74 L18 86 L46 96 L64 96 Z" fill="' + (silhouette ? "#0b1120" : "#38bdf8") + '" stroke="' + ink + '" stroke-width="2"/>' +
        '<path d="M118 84 L160 40 L150 74 L162 86 L134 96 L116 96 Z" fill="' + (silhouette ? "#0b1120" : "#38bdf8") + '" stroke="' + ink + '" stroke-width="2"/>' +
      '</g>' +
      '<path d="M66 88 Q90 80 114 88 L118 118 Q90 128 62 118 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      /* Brass Sextant Arc on Chest */
      '<path d="M78 96 A14 14 0 0 0 102 96 Z" fill="none" stroke="#fde047" stroke-width="2"/>' +
      /* Dragon Horns & Head */
      '<polygon points="72,50 58,28 80,44" fill="' + (silhouette ? "#c084fc" : "#fde047") + '" stroke="' + ink + '" stroke-width="1.6"/>' +
      '<polygon points="108,50 122,28 100,44" fill="' + (silhouette ? "#c084fc" : "#fde047") + '" stroke="' + ink + '" stroke-width="1.6"/>' +
      '<path d="M66 60 Q90 42 114 60 L110 78 Q90 86 70 78 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      renderAnimeEyes("#38bdf8", "#fde047", silhouette, flaming) +
      (!silhouette ? '<path d="M84 76 Q90 79 96 76" fill="none" stroke="#f8fafc" stroke-width="1.6"/>' : '')
    );
  }

  /* 5. U.S. HISTORY & COSTS OF WAR: Lantern-Stag (Watch-Lantern in Antlers) */
  function renderLanternStag(stage, silhouette, uid, flaming) {
    var ink = silhouette ? "#fb7185" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#ls-body-" + uid + ")";
    return (
      '<defs>' +
        '<linearGradient id="ls-body-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#fda4af"/><stop offset="50%" stop-color="#e11d48"/><stop offset="100%" stop-color="#4c0519"/>' +
        '</linearGradient>' +
      '</defs>' +
      /* Noble Antlers cradling glowing Watch-Lantern */
      '<path d="M74 48 C62 34, 52 24, 56 14 M64 32 L48 30 M106 48 C118 34, 128 24, 124 14 M116 32 L132 30" fill="none" stroke="' + (silhouette ? "#fb7185" : "#fde047") + '" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="90" cy="24" r="10" fill="#fde047" opacity="0.28"/>' +
      '<rect x="85" y="18" width="10" height="13" rx="2.5" fill="' + (silhouette ? "#fde047" : "#fef08a") + '" stroke="#92400e" stroke-width="1.5"/>' +
      /* Body */
      '<path d="M68 88 Q90 80 112 88 L114 118 Q90 126 66 118 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      '<path d="M74 88 L90 106 L106 88 Z" fill="' + (silhouette ? "#1e293b" : "#ffe4e6") + '" opacity="0.9"/>' +
      /* Head */
      '<path d="M68 58 Q90 44 112 58 L108 78 Q90 86 72 78 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      renderAnimeEyes("#f59e0b", "#fef08a", silhouette, flaming) +
      (!silhouette ? '<polygon points="88,73 92,73 90,76" fill="#0f172a"/>' : '')
    );
  }

  /* 6. ECONOMICS & INQUIRY: Prism-Lynx (Crystal-Lens Eyes Refracting Perspectives) */
  function renderPrismLynx(stage, silhouette, uid, flaming) {
    var ink = silhouette ? "#38bdf8" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#pl-body-" + uid + ")";
    return (
      '<defs>' +
        '<linearGradient id="pl-body-' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#bae6fd"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#312e81"/>' +
        '</linearGradient>' +
      '</defs>' +
      /* Crystal Prism Tail & Refraction Beams */
      (!silhouette ? '<line x1="90" y1="44" x2="46" y2="26" stroke="#f472b6" stroke-width="1.5" opacity="0.65"/><line x1="90" y1="44" x2="134" y2="26" stroke="#fde047" stroke-width="1.5" opacity="0.65"/>' : '') +
      '<path d="M66 90 Q90 82 114 90 L116 118 Q90 126 64 118 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      '<polygon points="90,88 99,102 90,114 81,102" fill="' + (silhouette ? "#38bdf8" : "#c084fc") + '" stroke="#ffffff" stroke-width="1.4"/>' +
      /* Tufted Lynx Ears */
      '<polygon points="66,56 56,28 80,46" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      '<polygon points="114,56 124,28 100,46" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      '<circle cx="56" cy="27" r="3" fill="#fde047"/><circle cx="124" cy="27" r="3" fill="#fde047"/>' +
      /* Head */
      '<path d="M64 62 L58 72 L70 78 L90 86 L110 78 L122 72 L116 62 Q110 44 90 44 Q70 44 64 62 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="2"/>' +
      renderAnimeEyes("#a855f7", "#38bdf8", silhouette, flaming) +
      (!silhouette ? '<polygon points="88,73 92,73 90,76" fill="#0f172a"/><path d="M85 78 Q90 81 95 78" fill="none" stroke="#0f172a" stroke-width="1.5"/>' : '')
    );
  }

  function renderCosmeticOverlays(eq) {
    if (!eq || typeof eq !== "object") return { behind: "", front: "", flamingOverride: false };
    var behind = "";
    var front = "";
    var flamingOverride = false;

    /* Auras */
    if (eq.aura === "au-parchment-gold") {
      behind += '<circle cx="90" cy="84" r="58" fill="none" stroke="#fde047" stroke-width="2.4" stroke-dasharray="6 6" opacity="0.85"/>';
    } else if (eq.aura === "au-inkwell-nebula") {
      behind += '<ellipse cx="90" cy="84" rx="64" ry="48" fill="rgba(126,34,206,0.22)" stroke="#c084fc" stroke-width="2.5"/>';
    } else if (eq.aura === "au-northern-lights") {
      behind += '<path d="M22 66 Q60 22 90 48 T158 60" fill="none" stroke="#2dd4bf" stroke-width="4" opacity="0.75"/><path d="M26 78 Q70 36 96 60 T156 72" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.7"/>';
    } else if (eq.aura === "au-flaming-eyes") {
      flamingOverride = true;
      behind += '<circle cx="90" cy="84" r="60" fill="none" stroke="#f97316" stroke-width="3" stroke-dasharray="10 5" opacity="0.85"/>';
    } else if (eq.aura === "au-silk-sandstorm") {
      behind += '<ellipse cx="90" cy="96" rx="66" ry="36" fill="none" stroke="#f59e0b" stroke-width="2.6" stroke-dasharray="12 5" opacity="0.8"/>';
    } else if (eq.aura === "au-civic-aegis") {
      behind += '<polygon points="90,18 152,84 90,142 28,84" fill="none" stroke="#60a5fa" stroke-width="2.2" opacity="0.85"/>';
    } else if (eq.aura === "au-supernova") {
      behind += '<circle cx="90" cy="84" r="64" fill="none" stroke="#fde047" stroke-width="3"/><circle cx="90" cy="84" r="54" fill="none" stroke="#f472b6" stroke-width="2.2" stroke-dasharray="8 4"/><circle cx="90" cy="84" r="44" fill="none" stroke="#38bdf8" stroke-width="2"/>';
    }

    /* Headgear & Regalia */
    if (eq.headgear === "hg-astrolabe-halo") {
      front += '<ellipse cx="90" cy="30" rx="22" ry="7" fill="none" stroke="#fde047" stroke-width="2.4"/><circle cx="90" cy="30" r="3.5" fill="#38bdf8"/>';
    } else if (eq.headgear === "hg-laurel") {
      front += '<path d="M68 48 Q78 36 90 42 Q102 36 112 48" fill="none" stroke="#4ade80" stroke-width="3.2" stroke-linecap="round"/><circle cx="90" cy="40" r="3" fill="#fde047"/>';
    } else if (eq.headgear === "hg-compass-crest") {
      front += '<circle cx="90" cy="44" r="8" fill="#0f172a" stroke="#fde047" stroke-width="2"/><polygon points="90,38 93,44 90,50 87,44" fill="#38bdf8"/>';
    } else if (eq.headgear === "hg-quill-plume") {
      front += '<path d="M112 48 C126 26, 138 22, 132 42 C124 46, 118 48, 112 48 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5"/>';
    } else if (eq.headgear === "hg-diplomat-sash") {
      front += '<path d="M68 88 L112 114 L104 120 L62 94 Z" fill="#be123c" stroke="#fde047" stroke-width="1.5"/>';
    } else if (eq.headgear === "hg-spectacles") {
      front += '<circle cx="79" cy="65" r="7.5" fill="rgba(56,189,248,0.16)" stroke="#e0f2fe" stroke-width="1.8"/><circle cx="101" cy="65" r="7.5" fill="rgba(56,189,248,0.16)" stroke="#e0f2fe" stroke-width="1.8"/><line x1="86.5" y1="65" x2="93.5" y2="65" stroke="#e0f2fe" stroke-width="1.8"/>';
    } else if (eq.headgear === "hg-sovereign-crown") {
      front += '<polygon points="72,46 76,27 84,37 90,22 96,37 104,27 108,46" fill="#facc15" stroke="#0f172a" stroke-width="1.5"/><circle cx="90" cy="36" r="2.8" fill="#38bdf8"/>';
    }

    return { behind: behind, front: front, flamingOverride: flamingOverride };
  }

  function renderCreatureSvg(creatureId, opts) {
    var o = opts || {};
    var id = creatureId || "geo";
    var stage = Math.max(1, Math.min(5, Number(o.stage) || 1));
    var halos = Array.isArray(o.halos) ? o.halos : [];
    var branch = o.branch || null;
    var biomeSkin = o.biomeSkin || "default";
    var silhouette = Boolean(o.silhouette);
    var mini = Boolean(o.mini);
    var scale = 0.80 + stage * 0.05;
    var width = o.width || 180;
    var height = o.height || 148;
    var uid = (++svgUid);

    var palMap = {
      geo: { glow: "#14b8a6", secondary: "#fde047", mote: "#38bdf8" },
      civics: { glow: "#3b82f6", secondary: "#fde047", mote: "#93c5fd" },
      world_early: { glow: "#d97706", secondary: "#fef08a", mote: "#38bdf8" },
      world_modern: { glow: "#9333ea", secondary: "#38bdf8", mote: "#f472b6" },
      us_conflict: { glow: "#e11d48", secondary: "#fde047", mote: "#fda4af" },
      econ_inquiry: { glow: "#0284c7", secondary: "#c084fc", mote: "#fde047" }
    };
    var pal = palMap[id] || palMap.geo;

    var cosmetics = (silhouette || mini) ? { behind: "", front: "", flamingOverride: false } : renderCosmeticOverlays(o.equipped);
    var flaming = !silhouette && !mini && (stage >= 5 || cosmetics.flamingOverride);

    /* Stage 3+: Twinkling Charms */
    var charmsMarkup = (!silhouette && !mini && stage >= 3)
      ? '<g class="vcs-creature-motes" aria-hidden="true">' +
          '<polygon class="vcs-creature-mote" points="28,46 32,52 28,58 24,52" fill="' + pal.secondary + '"/>' +
          '<polygon class="vcs-creature-mote vcs-creature-mote--2" points="152,44 156,50 152,56 148,50" fill="' + pal.mote + '"/>' +
          '<circle class="vcs-creature-mote vcs-creature-mote--3" cx="26" cy="106" r="3" fill="' + pal.mote + '"/>' +
          '<circle class="vcs-creature-mote" cx="154" cy="106" r="3" fill="' + pal.secondary + '"/>' +
        '</g>'
      : "";

    /* Stage 4+: Dynamic Aura & Branch Ring */
    var stageAura = "";
    if (!silhouette && !mini && stage >= 4) {
      var ringColor = (branch && branch.color) ? branch.color : pal.secondary;
      stageAura += '<circle cx="90" cy="84" r="60" fill="none" stroke="' + ringColor + '" stroke-width="2.4" stroke-dasharray="10 5" opacity="0.88">' +
        '<animateTransform attributeName="transform" type="rotate" from="0 90 84" to="360 90 84" dur="14s" repeatCount="indefinite"/>' +
      '</circle>';
    }
    if (!silhouette && !mini && stage >= 5) {
      stageAura += '<polygon points="90,8 95,18 106,18 97,24 100,34 90,28 80,34 83,24 74,18 85,18" fill="#fde047" opacity="0.95"/>';
    }

    var haloMarkup = "";
    if (!silhouette && !mini) {
      halos.slice(0, 6).forEach(function (h, idx) {
        var angle = (idx / Math.max(1, Math.min(6, halos.length))) * Math.PI * 2;
        var gx = 90 + Math.cos(angle) * 48;
        var gy = 18 + Math.sin(angle) * 7;
        haloMarkup += '<polygon points="' + gx + ',' + (gy - 6) + ' ' + (gx + 5) + ',' + gy + ' ' + gx + ',' + (gy + 6) + ' ' + (gx - 5) + ',' + gy + '" fill="' + (h.color || "#fde047") + '" stroke="#ffffff" stroke-width="1"/>';
      });
    }

    var bodyShape = id === "geo" ? renderTerrapinAtlas(stage, silhouette, uid, biomeSkin, flaming)
      : id === "civics" ? renderGavelOwl(stage, silhouette, uid, flaming)
      : id === "world_early" ? renderAstrolabeFox(stage, silhouette, uid, flaming)
      : id === "world_modern" ? renderSextantDrake(stage, silhouette, uid, flaming)
      : id === "us_conflict" ? renderLanternStag(stage, silhouette, uid, flaming)
      : renderPrismLynx(stage, silhouette, uid, flaming);

    var interactiveAttr = (!silhouette && !mini)
      ? ' data-vcs-creature-interactive="true" data-creature-id="' + id + '" role="button" tabindex="0" aria-label="Tap creature to interact"'
      : ' aria-hidden="true"';

    var auraOpacity = silhouette ? 0.16 : (0.18 + stage * 0.07);

    return (
      '<svg class="vcs-creature-svg ' + (silhouette ? "is-silhouette" : "vcs-creature-alive") + (mini ? " is-mini" : "") + '" viewBox="0 0 180 148" width="' + width + '" height="' + height + '"' + interactiveAttr + '>' +
        '<ellipse cx="90" cy="88" rx="60" ry="44" fill="' + pal.glow + '" opacity="' + auraOpacity.toFixed(2) + '"/>' +
        stageAura +
        cosmetics.behind +
        charmsMarkup +
        '<g class="vcs-creature-body" transform="translate(90 86) scale(' + scale.toFixed(2) + ') translate(-90 -86)">' +
          bodyShape +
          cosmetics.front +
        '</g>' +
        haloMarkup +
      '</svg>'
    );
  }

  function triggerCreatureReaction(svgEl) {
    if (!svgEl) return;
    playSfx("hit");
    if (document.documentElement.classList.contains("vcs-reduced-motion")) return;
    svgEl.classList.remove("is-reacting");
    void svgEl.getBoundingClientRect();
    svgEl.classList.add("is-reacting");
    setTimeout(function () { svgEl.classList.remove("is-reacting"); }, 520);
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
  var fogStrength = 0.55;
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
    for (var i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * 1400, y: Math.random() * 900,
        r: 1.4 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 0.4, vy: -0.18 - Math.random() * 0.32,
        alpha: 0.2 + Math.random() * 0.45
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
      var grad = ctx.createRadialGradient(w * 0.5, h * 0.4, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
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
        ctx.fillStyle = i % 3 === 0 ? "rgba(253, 224, 71, " + p.alpha + ")" : "rgba(45, 212, 191, " + p.alpha + ")";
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
    getStageFromXp: getStageFromXp,
    renderFlyingTurtleSvg: renderFlyingTurtleSvg,
    renderCreatureSvg: renderCreatureSvg,
    triggerCreatureReaction: triggerCreatureReaction,
    setStaticFogLevel: setStaticFogLevel,
    startAmbientCanvas: startAmbientCanvas,
    stopAmbientCanvas: stopAmbientCanvas,
    playSfx: playSfx,
    triggerScreenShake: triggerScreenShake,
    spawnFloatingReward: spawnFloatingReward,
    spawnConfettiBurst: spawnConfettiBurst
  };
})(typeof window !== "undefined" ? window : globalThis);
