/* ==========================================================================
   VERMONT CREATURE SCHOOL — SOCIAL STUDIES EDITION (V3 ART ENGINE)
   60fps SMOOTH CEL-SHADED ANIME / MYTHICAL CREATURES & 5-STAGE EVOLUTION
   - Smooth organic cubic Bezier curves, multi-stop radial/linear gradients,
     SVG glow filters, rim lighting, and expressive anime eyes
   - True anatomical evolution across Stages 1 -> 5:
       Stage 1 (Initiate): Spirited juvenile companion
       Stage 2 (Apprentice): Extended wings/tails + glowing chest sigil
       Stage 3 (Scholar): Ceremonial regalia + twinkling star charms
       Stage 4 (Specialist): Branch A/B energy plumes + rotating arcane ring
       Stage 5 (Mythic Sovereign): Blazing flaming eyes + celestial crown +
                                   full mythic wingspan & stardust aura
   - 28 Social Studies Shop Items rendered live on any creature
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
    el.style.left = (44 + Math.random() * 12) + "%";
    el.style.top = (36 + Math.random() * 8) + "%";
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1300);
  }

  function spawnConfettiBurst() {
    if (typeof document === "undefined" || document.documentElement.classList.contains("vcs-reduced-motion")) return;
    var colors = ["#fde047", "#2dd4bf", "#38bdf8", "#c084fc", "#fb7185", "#4ade80"];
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

  function renderFlyingTurtleSvg() {
    return (
      '<svg viewBox="0 0 260 180" role="img" aria-label="Glowing Flying Turtle Emblem of Vermont Creature School">' +
        '<defs>' +
          '<linearGradient id="ft-shell" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#5eead4"/><stop offset="50%" stop-color="#0f766e"/><stop offset="100%" stop-color="#1e3a8a"/>' +
          '</linearGradient>' +
          '<linearGradient id="ft-wing" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#c084fc"/>' +
          '</linearGradient>' +
          '<filter id="ft-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
        '</defs>' +
        '<ellipse cx="130" cy="96" rx="90" ry="52" fill="none" stroke="url(#ft-wing)" stroke-width="2" stroke-dasharray="6 6" opacity="0.72">' +
          '<animateTransform attributeName="transform" type="rotate" from="0 130 96" to="360 130 96" dur="18s" repeatCount="indefinite"/>' +
        '</ellipse>' +
        '<path d="M105 92 C60 36, 20 44, 16 78 C40 72, 58 84, 46 104 C72 96, 88 102, 105 104 Z" fill="url(#ft-wing)" opacity="0.95" filter="url(#ft-glow)"/>' +
        '<path d="M155 92 C200 36, 240 44, 244 78 C220 72, 202 84, 214 104 C188 96, 172 102, 155 104 Z" fill="url(#ft-wing)" opacity="0.95" filter="url(#ft-glow)"/>' +
        '<ellipse cx="130" cy="98" rx="44" ry="30" fill="url(#ft-shell)" stroke="#fde047" stroke-width="2.5"/>' +
        '<path d="M130 74 L148 88 L142 110 L118 110 L112 88 Z" fill="none" stroke="#99f6e4" stroke-width="2"/>' +
        '<circle cx="130" cy="94" r="6" fill="#fde047"/>' +
        '<ellipse cx="130" cy="56" rx="18" ry="15" fill="#14b8a6" stroke="#fde047" stroke-width="2"/>' +
        '<circle cx="123" cy="53" r="3.4" fill="#fef08a"/><circle cx="137" cy="53" r="3.4" fill="#fef08a"/>' +
        '<polygon points="130,24 135,36 147,36 137,43 141,54 130,47 119,54 123,43 113,36 125,36" fill="#fde047" filter="url(#ft-glow)"/>' +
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

  /* Expressive Cel-Shaded Anime Eyes with Catchlights & Optional Blazing Flames */
  function renderAnimeEyes(irisTop, irisBot, silhouette, flaming, cy) {
    var y = cy || 64;
    if (silhouette) {
      return (
        '<path d="M74 ' + (y - 2) + ' Q80 ' + (y - 4) + ' 86 ' + (y + 1) + ' Q80 ' + (y + 3) + ' 74 ' + (y + 1) + ' Z" fill="' + irisTop + '" opacity="0.95"/>' +
        '<path d="M106 ' + (y - 2) + ' Q100 ' + (y - 4) + ' 94 ' + (y + 1) + ' Q100 ' + (y + 3) + ' 106 ' + (y + 1) + ' Z" fill="' + irisTop + '" opacity="0.95"/>'
      );
    }
    var flames = flaming
      ? '<path class="vcs-flame-eye" d="M72 ' + (y - 1) + ' C58 ' + (y - 14) + ', 50 ' + (y - 4) + ', 40 ' + (y - 18) + ' C48 ' + (y + 2) + ', 60 ' + (y + 8) + ', 73 ' + (y + 5) + ' Z" fill="#fde047" opacity="0.94"/>' +
        '<path class="vcs-flame-eye" d="M71 ' + (y) + ' C62 ' + (y - 7) + ', 56 ' + (y - 1) + ', 50 ' + (y - 9) + ' C55 ' + (y + 3) + ', 64 ' + (y + 5) + ', 72 ' + (y + 3) + ' Z" fill="#38bdf8" opacity="0.9"/>' +
        '<path class="vcs-flame-eye" d="M108 ' + (y - 1) + ' C122 ' + (y - 14) + ', 130 ' + (y - 4) + ', 140 ' + (y - 18) + ' C132 ' + (y + 2) + ', 120 ' + (y + 8) + ', 107 ' + (y + 5) + ' Z" fill="#fde047" opacity="0.94"/>' +
        '<path class="vcs-flame-eye" d="M109 ' + (y) + ' C118 ' + (y - 7) + ', 124 ' + (y - 1) + ', 130 ' + (y - 9) + ' C125 ' + (y + 3) + ', 116 ' + (y + 5) + ', 108 ' + (y + 3) + ' Z" fill="#38bdf8" opacity="0.9"/>'
      : "";
    return (
      '<g class="vcs-creature-eyes">' +
        flames +
        /* Left Eye */
        '<path d="M70 ' + (y - 1) + ' C73 ' + (y - 9) + ', 84 ' + (y - 9) + ', 87 ' + (y - 1) + ' C85 ' + (y + 7) + ', 73 ' + (y + 8) + ', 70 ' + (y - 1) + ' Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.6"/>' +
        '<ellipse cx="79.5" cy="' + (y + 0.5) + '" rx="4.8" ry="5.4" fill="' + (flaming ? "#facc15" : irisTop) + '"/>' +
        '<ellipse cx="79.5" cy="' + (y + 2.2) + '" rx="3.4" ry="3" fill="' + (flaming ? "#f97316" : irisBot) + '"/>' +
        '<ellipse cx="79.5" cy="' + (y + 0.5) + '" rx="2.1" ry="2.9" fill="#0f172a"/>' +
        '<circle cx="77.2" cy="' + (y - 2) + '" r="1.9" fill="#ffffff"/>' +
        '<circle cx="81.8" cy="' + (y + 2.8) + '" r="1.0" fill="#ffffff" opacity="0.85"/>' +
        '<path d="M68 ' + (y - 1) + ' C73 ' + (y - 10) + ', 85 ' + (y - 9) + ', 88 ' + (y - 1) + '" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>' +
        /* Right Eye */
        '<path d="M110 ' + (y - 1) + ' C107 ' + (y - 9) + ', 96 ' + (y - 9) + ', 93 ' + (y - 1) + ' C95 ' + (y + 7) + ', 107 ' + (y + 8) + ', 110 ' + (y - 1) + ' Z" fill="#f8fafc" stroke="#0f172a" stroke-width="1.6"/>' +
        '<ellipse cx="100.5" cy="' + (y + 0.5) + '" rx="4.8" ry="5.4" fill="' + (flaming ? "#38bdf8" : irisTop) + '"/>' +
        '<ellipse cx="100.5" cy="' + (y + 2.2) + '" rx="3.4" ry="3" fill="' + (flaming ? "#6366f1" : irisBot) + '"/>' +
        '<ellipse cx="100.5" cy="' + (y + 0.5) + '" rx="2.1" ry="2.9" fill="#0f172a"/>' +
        '<circle cx="98.2" cy="' + (y - 2) + '" r="1.9" fill="#ffffff"/>' +
        '<circle cx="102.8" cy="' + (y + 2.8) + '" r="1.0" fill="#ffffff" opacity="0.85"/>' +
        '<path d="M112 ' + (y - 1) + ' C107 ' + (y - 10) + ', 95 ' + (y - 9) + ', 92 ' + (y - 1) + '" fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  /* 1. GEOGRAPHY: Terrapin-Atlas (Flowing Celestial Flying Turtle-Spirit + Biome Skins) */
  function renderTerrapinAtlas(stage, silhouette, uid, biomeSkin, flaming) {
    var ink = silhouette ? "#2dd4bf" : "#0f172a";
    var c1 = biomeSkin === "alpine" ? "#e0f2fe" : biomeSkin === "silk_road" ? "#fef08a" : biomeSkin === "maritime" ? "#a5f3fc" : "#5eead4";
    var c2 = biomeSkin === "alpine" ? "#0284c7" : biomeSkin === "silk_road" ? "#d97706" : biomeSkin === "maritime" ? "#0891b2" : "#0f766e";
    var c3 = biomeSkin === "alpine" ? "#1e293b" : biomeSkin === "silk_road" ? "#78350f" : biomeSkin === "maritime" ? "#1e1b4b" : "#1e3a8a";
    var fillShell = silhouette ? "#0b1120" : "url(#ta-shell-" + uid + ")";
    var fillWing = silhouette ? "#0b1120" : "url(#ta-wing-" + uid + ")";
    var fillSkin = silhouette ? "#0f172a" : "url(#ta-skin-" + uid + ")";
    var wSpan = stage >= 4 ? 14 : stage >= 2 ? 7 : 0;

    return (
      '<defs>' +
        '<radialGradient id="ta-shell-' + uid + '" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="' + c1 + '"/><stop offset="55%" stop-color="' + c2 + '"/><stop offset="100%" stop-color="' + c3 + '"/></radialGradient>' +
        '<linearGradient id="ta-wing-' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#2dd4bf"/></linearGradient>' +
        '<linearGradient id="ta-skin-' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="' + c1 + '"/><stop offset="100%" stop-color="' + c2 + '"/></linearGradient>' +
      '</defs>' +
      /* Sweeping Feathered/Astral Wings (Grow dramatically from Stage 1 -> 5) */
      '<g class="vcs-wing-flap">' +
        '<path d="M60 92 C' + (28 - wSpan) + ' 42, ' + (12 - wSpan) + ' 58, 16 86 C32 82, 42 90, 34 104 C48 98, 56 100, 62 104 Z" fill="' + fillWing + '" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M120 92 C' + (152 + wSpan) + ' 42, ' + (168 + wSpan) + ' 58, 164 86 C148 82, 138 90, 146 104 C132 98, 124 100, 118 104 Z" fill="' + fillWing + '" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/>' +
        (stage >= 3 && !silhouette ? '<path d="M56 90 C32 58, 22 68, 26 84 C38 80, 48 86, 56 90 Z M124 90 C148 58, 158 68, 154 84 C142 80, 132 86, 124 90 Z" fill="#ffffff" opacity="0.35"/>' : '') +
      '</g>' +
      /* Flowing Water/Wind Ribbon Tail (Stage 2+) */
      (stage >= 2 ? '<path class="vcs-tail-sway" d="M114 114 C138 124, 156 112, 152 96 C146 108, 134 114, 112 108 Z" fill="' + fillWing + '" opacity="0.88"/>' : '') +
      /* Smooth Domed Compass Shell */
      '<path d="M48 104 C48 74, 132 74, 132 104 C132 122, 112 128, 90 128 C68 128, 48 122, 48 104 Z" fill="' + fillShell + '" stroke="' + (silhouette ? "#2dd4bf" : "#fde047") + '" stroke-width="2.2"/>' +
      (!silhouette ? '<path d="M58 92 C72 78, 108 78, 122 92" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.45"/>' : '') +
      /* Ornate 8-Point Compass Rose Emblem */
      '<path d="M90 84 L94 97 L107 101 L94 105 L90 118 L86 105 L73 101 L86 97 Z" fill="' + (silhouette ? "#1e293b" : "#fde047") + '" opacity="0.92"/>' +
      '<circle cx="90" cy="101" r="4.2" fill="' + c3 + '" stroke="#fef08a" stroke-width="1"/>' +
      /* Graceful Paws */
      '<path d="M58 118 C54 128, 70 130, 74 121 Z M122 118 C126 128, 110 130, 106 121 Z" fill="' + fillSkin + '" stroke="' + ink + '" stroke-width="1.6"/>' +
      /* Smooth Expressive Anime Head + Head Crest */
      '<path d="M66 64 C66 42, 114 42, 114 64 C114 78, 103 87, 90 87 C77 87, 66 78, 66 64 Z" fill="' + fillSkin + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      (stage >= 3 ? '<path d="M82 45 C86 30, 94 30, 98 45 C93 40, 87 40, 82 45 Z" fill="#fde047" stroke="' + ink + '" stroke-width="1.3"/>' : '') +
      (!silhouette ? '<path d="M74 50 C84 44, 96 44, 106 50" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.6"/>' : '') +
      renderAnimeEyes("#0d9488", "#0f766e", silhouette, flaming, 64) +
      (!silhouette ? '<path d="M84 76 Q90 81 96 76" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linecap="round"/>' : '')
    );
  }

  /* 2. CIVICS: Gavel-Owl (Regal Mythical Owl + Flowing Plumes & Golden Scales) */
  function renderGavelOwl(stage, silhouette, uid, flaming) {
    var ink = silhouette ? "#60a5fa" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#go-body-" + uid + ")";
    var fillPlume = silhouette ? "#0f172a" : "url(#go-plume-" + uid + ")";
    var wingLift = stage >= 4 ? 14 : stage >= 2 ? 6 : 0;

    return (
      '<defs>' +
        '<radialGradient id="go-body-' + uid + '" cx="42%" cy="30%" r="72%"><stop offset="0%" stop-color="#bfdbfe"/><stop offset="50%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1e3a8a"/></radialGradient>' +
        '<linearGradient id="go-plume-' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="55%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient>' +
      '</defs>' +
      /* Sweeping Owl Wings */
      '<g class="vcs-wing-flap">' +
        '<path d="M64 84 C32 ' + (62 - wingLift) + ', 18 82, 28 112 C42 108, 52 104, 66 110 Z" fill="' + fillPlume + '" stroke="' + ink + '" stroke-width="1.8"/>' +
        '<path d="M116 84 C148 ' + (62 - wingLift) + ', 162 82, 152 112 C138 108, 128 104, 114 110 Z" fill="' + fillPlume + '" stroke="' + ink + '" stroke-width="1.8"/>' +
      '</g>' +
      /* Ornate Bronze Scales Perch */
      '<path d="M44 128 Q90 122 136 128" fill="none" stroke="' + (silhouette ? "#60a5fa" : "#f59e0b") + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M44 128 C38 136, 52 136, 48 128 M136 128 C130 136, 144 136, 140 128" fill="' + (silhouette ? "#1e293b" : "#fde047") + '"/>' +
      /* Smooth Curved Torso + Soft Ivory Chest */
      '<path d="M64 84 C58 108, 70 126, 90 126 C110 126, 122 108, 116 84 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      (!silhouette ? '<path d="M73 88 C71 108, 80 121, 90 121 C100 121, 109 108, 107 88 Q90 94 73 88 Z" fill="#eff6ff" opacity="0.92"/>' : '') +
      (stage >= 2 && !silhouette ? '<path d="M84 98 L90 92 L96 98 L90 108 Z" fill="#fde047" stroke="#1e3a8a" stroke-width="1.2"/>' : '') +
      /* Flowing Swept-Back Anime Ear Plumes */
      '<path d="M68 52 C54 32, 46 28, 52 46 C58 50, 64 54, 68 58 Z" fill="' + fillPlume + '" stroke="' + ink + '" stroke-width="1.7"/>' +
      '<path d="M112 52 C126 32, 134 28, 128 46 C122 50, 116 54, 112 58 Z" fill="' + fillPlume + '" stroke="' + ink + '" stroke-width="1.7"/>' +
      /* Smooth Rounded Head + Brow Crest */
      '<path d="M64 64 C64 42, 116 42, 116 64 C116 80, 104 88, 90 88 C76 88, 64 80, 64 64 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      (!silhouette ? '<path d="M72 52 Q90 44 108 52" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.55"/>' : '') +
      renderAnimeEyes("#f59e0b", "#b45309", silhouette, flaming, 64) +
      '<path d="M86 72 Q90 70 94 72 L90 81 Z" fill="' + (silhouette ? "#fde047" : "#f59e0b") + '" stroke="' + ink + '" stroke-width="1.3"/>'
    );
  }

  /* 3. EARLY WORLD HISTORY: Astrolabe-Fox (Graceful Celestial Kitsune + Brass Astrolabe) */
  function renderAstrolabeFox(stage, silhouette, uid, flaming) {
    var ink = silhouette ? "#f59e0b" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#af-body-" + uid + ")";
    var fillTail = silhouette ? "#0b1120" : "url(#af-tail-" + uid + ")";

    return (
      '<defs>' +
        '<radialGradient id="af-body-' + uid + '" cx="42%" cy="30%" r="72%"><stop offset="0%" stop-color="#fef08a"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></radialGradient>' +
        '<linearGradient id="af-tail-' + uid + '" x1="0" y1="1" x2="1" y2="0"><stop offset="0%" stop-color="#d97706"/><stop offset="55%" stop-color="#fde047"/><stop offset="100%" stop-color="#fffbeb"/></linearGradient>' +
      '</defs>' +
      /* Flowing Multi-Tail Kitsune Plumes (1 tail Stage 1 -> 2 tails Stage 2 -> 3 tails Stage 4+) */
      '<g class="vcs-tail-sway">' +
        '<path d="M108 108 C148 104, 168 68, 148 38 C146 60, 132 78, 106 90 Z" fill="' + fillTail + '" stroke="' + ink + '" stroke-width="1.8"/>' +
        (stage >= 2 ? '<path d="M112 114 C154 118, 170 90, 158 64 C148 84, 132 98, 108 102 Z" fill="' + fillTail + '" stroke="' + ink + '" stroke-width="1.6" opacity="0.92"/>' : '') +
        (stage >= 4 ? '<path d="M72 108 C32 104, 14 68, 34 38 C36 60, 50 78, 74 90 Z" fill="' + fillTail + '" stroke="' + ink + '" stroke-width="1.6" opacity="0.9"/>' : '') +
        /* Orbiting Brass Astrolabe Rings */
        '<ellipse cx="144" cy="68" rx="20" ry="8" fill="none" stroke="#fde047" stroke-width="2" transform="rotate(-24 144 68)"/>' +
        (stage >= 3 ? '<ellipse cx="144" cy="68" rx="14" ry="5.5" fill="none" stroke="#38bdf8" stroke-width="1.6" transform="rotate(32 144 68)"/>' : '') +
      '</g>' +
      /* Sleek Fox Body & Fluffy Neck Ruff */
      '<path d="M68 88 C62 110, 72 124, 90 124 C108 124, 118 110, 112 88 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      '<path d="M66 84 C74 98, 82 96, 90 106 C98 96, 106 98, 114 84 Q90 90 66 84 Z" fill="' + (silhouette ? "#1e293b" : "#fffbeb") + '" stroke="' + ink + '" stroke-width="1.5"/>' +
      /* Tall Curved Fennec Ears */
      '<g class="vcs-ear-twitch">' +
        '<path d="M70 58 C56 36, 44 18, 48 16 C64 24, 78 38, 86 48 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
        '<path d="M110 58 C124 36, 136 18, 132 16 C116 24, 102 38, 94 48 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
        (!silhouette ? '<path d="M69 52 C59 36, 53 26, 54 24 C66 30, 75 40, 81 48 Z M111 52 C121 36, 127 26, 126 24 C114 30, 105 40, 99 48 Z" fill="#fef9c3"/>' : '') +
      '</g>' +
      /* Graceful Sculpted Fox Face */
      '<path d="M64 64 C62 46, 118 46, 116 64 C116 74, 106 82, 90 88 C74 82, 64 74, 64 64 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      (!silhouette ? '<path d="M67 72 C76 80, 84 84, 90 86 C96 84, 104 80, 113 72 Q90 77 67 72 Z" fill="#fffbeb" opacity="0.9"/>' : '') +
      renderAnimeEyes("#0284c7", "#1e3a8a", silhouette, flaming, 64) +
      (!silhouette ? '<ellipse cx="90" cy="75" rx="2.4" ry="1.7" fill="#78350f"/><path d="M85 79 Q90 82 95 79" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>' : '')
    );
  }

  /* 4. MODERN WORLD NETWORKS: Sextant-Drake (Sleek Maritime Aether-Dragon) */
  function renderSextantDrake(stage, silhouette, uid, flaming) {
    var ink = silhouette ? "#c084fc" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#sd-body-" + uid + ")";
    var fillWing = silhouette ? "#0b1120" : "url(#sd-wing-" + uid + ")";
    var wingSpan = stage >= 4 ? 14 : stage >= 2 ? 7 : 0;

    return (
      '<defs>' +
        '<radialGradient id="sd-body-' + uid + '" cx="40%" cy="30%" r="72%"><stop offset="0%" stop-color="#e9d5ff"/><stop offset="50%" stop-color="#9333ea"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient>' +
        '<linearGradient id="sd-wing-' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#67e8f9"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#6366f1"/></linearGradient>' +
      '</defs>' +
      /* Sweeping Billowing Sail-Dragon Wings */
      '<g class="vcs-wing-flap">' +
        '<path d="M64 84 C' + (28 - wingSpan) + ' 38, ' + (14 - wingSpan) + ' 44, 22 76 C34 74, 40 84, 30 98 C46 94, 56 96, 64 100 Z" fill="' + fillWing + '" stroke="' + ink + '" stroke-width="1.9"/>' +
        '<path d="M116 84 C' + (152 + wingSpan) + ' 38, ' + (166 + wingSpan) + ' 44, 158 76 C146 74, 140 84, 150 98 C134 94, 124 96, 116 100 Z" fill="' + fillWing + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      '</g>' +
      /* Serpentine Dragon Tail */
      '<path class="vcs-tail-sway" d="M112 110 C142 122, 162 104, 154 84 C148 98, 134 108, 110 102 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.7"/>' +
      /* Dragon Torso + Golden Sextant Crest */
      '<path d="M66 86 C60 110, 72 126, 90 126 C108 126, 120 110, 114 86 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      '<path d="M77 96 C82 112, 98 112, 103 96 Z" fill="none" stroke="#fde047" stroke-width="2.2"/>' +
      /* Swept Mythical Dragon Horns */
      '<path d="M72 50 C60 32, 54 22, 62 20 C70 28, 76 38, 82 46 Z" fill="' + (silhouette ? "#c084fc" : "#fde047") + '" stroke="' + ink + '" stroke-width="1.5"/>' +
      '<path d="M108 50 C120 32, 126 22, 118 20 C110 28, 104 38, 98 46 Z" fill="' + (silhouette ? "#c084fc" : "#fde047") + '" stroke="' + ink + '" stroke-width="1.5"/>' +
      /* Smooth Anime Dragon Head */
      '<path d="M66 62 C66 42, 114 42, 114 62 C114 78, 102 86, 90 88 C78 86, 66 78, 66 62 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      renderAnimeEyes("#38bdf8", "#0369a1", silhouette, flaming, 64) +
      (!silhouette ? '<path d="M84 77 Q90 81 96 77" fill="none" stroke="#f8fafc" stroke-width="1.6" stroke-linecap="round"/>' : '')
    );
  }

  /* 5. U.S. HISTORY & COSTS OF WAR: Lantern-Stag (Noble Spirit Stag + Glowing Watch-Lantern) */
  function renderLanternStag(stage, silhouette, uid, flaming) {
    var ink = silhouette ? "#fb7185" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#ls-body-" + uid + ")";
    var antlerReach = stage >= 4 ? 10 : stage >= 2 ? 5 : 0;

    return (
      '<defs>' +
        '<radialGradient id="ls-body-' + uid + '" cx="42%" cy="30%" r="72%"><stop offset="0%" stop-color="#fecdd3"/><stop offset="50%" stop-color="#e11d48"/><stop offset="100%" stop-color="#4c0519"/></radialGradient>' +
        '<radialGradient id="ls-glow-' + uid + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.9"/><stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      /* Graceful Branching Antlers Cradling the Watch-Lantern */
      '<path d="M74 48 C' + (58 - antlerReach) + ' 34, ' + (48 - antlerReach) + ' 20, 56 10 M62 32 C52 28, 44 26, 40 20 M106 48 C' + (122 + antlerReach) + ' 34, ' + (132 + antlerReach) + ' 20, 124 10 M118 32 C128 28, 136 26, 140 20" fill="none" stroke="' + (silhouette ? "#fb7185" : "#fde047") + '" stroke-width="3.2" stroke-linecap="round"/>' +
      (!silhouette ? '<circle cx="90" cy="24" r="18" fill="url(#ls-glow-' + uid + ')"/>' : '') +
      '<path d="M84 18 Q90 13 96 18 L95 31 Q90 34 85 31 Z" fill="' + (silhouette ? "#fde047" : "#fef08a") + '" stroke="#92400e" stroke-width="1.5"/>' +
      /* Flowing Ethereal Cape/Mane (Stage 3+) */
      (stage >= 3 ? '<path d="M62 86 C42 96, 36 118, 56 124 L124 124 C144 118, 138 96, 118 86 Z" fill="' + (silhouette ? "#0f172a" : "#fda4af") + '" opacity="0.32"/>' : '') +
      /* Noble Torso & Ivory Chest */
      '<path d="M68 86 C62 110, 72 126, 90 126 C108 126, 118 110, 112 86 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      (!silhouette ? '<path d="M76 88 C80 104, 86 112, 90 114 C94 112, 100 104, 104 88 Z" fill="#fff1f2" opacity="0.92"/>' : '') +
      /* Graceful Ears + Head */
      '<path d="M66 56 C54 48, 52 58, 64 64 Z M114 56 C126 48, 128 58, 116 64 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.6"/>' +
      '<path d="M68 60 C68 42, 112 42, 112 60 C112 76, 102 86, 90 88 C78 86, 68 76, 68 60 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      renderAnimeEyes("#f59e0b", "#b45309", silhouette, flaming, 63) +
      (!silhouette ? '<ellipse cx="90" cy="75" rx="2.5" ry="1.8" fill="#0f172a"/>' : '')
    );
  }

  /* 6. ECONOMICS & INQUIRY: Prism-Lynx (Sleek Crystal-Lens Astral Lynx) */
  function renderPrismLynx(stage, silhouette, uid, flaming) {
    var ink = silhouette ? "#38bdf8" : "#0f172a";
    var fillBody = silhouette ? "#0b1120" : "url(#pl-body-" + uid + ")";

    return (
      '<defs>' +
        '<radialGradient id="pl-body-' + uid + '" cx="42%" cy="30%" r="72%"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="50%" stop-color="#0284c7"/><stop offset="100%" stop-color="#312e81"/></radialGradient>' +
      '</defs>' +
      /* Prismatic Refraction Rays (Stage 2+) */
      (!silhouette && stage >= 2 ? '<path d="M90 42 L34 18 M90 42 L146 18 M90 42 L26 48 M90 42 L154 48" stroke="#c084fc" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.6"/>' : '') +
      /* Flowing Astral Lynx Tail */
      '<path class="vcs-tail-sway" d="M110 108 C142 108, 156 86, 146 66 C140 82, 128 96, 108 98 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.8"/>' +
      /* Sleek Feline Body + Crystal Heart Prism */
      '<path d="M68 88 C62 110, 72 126, 90 126 C108 126, 118 110, 112 88 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      '<path d="M90 88 L100 102 L90 116 L80 102 Z" fill="' + (silhouette ? "#38bdf8" : "#c084fc") + '" stroke="#ffffff" stroke-width="1.5"/>' +
      /* Swept Tufted Lynx Ears */
      '<g class="vcs-ear-twitch">' +
        '<path d="M68 56 C58 36, 52 24, 58 24 C68 30, 76 40, 82 48 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
        '<path d="M112 56 C122 36, 128 24, 122 24 C112 30, 104 40, 98 48 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
        '<circle cx="56" cy="24" r="3.2" fill="#fde047"/><circle cx="124" cy="24" r="3.2" fill="#fde047"/>' +
      '</g>' +
      /* Soft Curved Cheek Tufts & Anime Lynx Face */
      '<path d="M64 62 C58 72, 62 78, 72 80 C80 86, 86 88, 90 88 C94 88, 100 86, 108 80 C118 78, 122 72, 116 62 C112 44, 68 44, 64 62 Z" fill="' + fillBody + '" stroke="' + ink + '" stroke-width="1.9"/>' +
      renderAnimeEyes("#c084fc", "#4f46e5", silhouette, flaming, 64) +
      (!silhouette ? '<ellipse cx="90" cy="75" rx="2.3" ry="1.6" fill="#0f172a"/><path d="M85 79 Q90 82 95 79" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>' : '')
    );
  }

  function renderCosmeticOverlays(eq) {
    if (!eq || typeof eq !== "object") return { behind: "", front: "", flamingOverride: false };
    var behind = "";
    var front = "";
    var flamingOverride = false;

    if (eq.aura === "au-parchment-gold") {
      behind += '<circle cx="90" cy="84" r="60" fill="none" stroke="#fde047" stroke-width="2.4" stroke-dasharray="6 6" opacity="0.88"/>';
    } else if (eq.aura === "au-inkwell-nebula") {
      behind += '<ellipse cx="90" cy="84" rx="66" ry="48" fill="rgba(126,34,206,0.24)" stroke="#c084fc" stroke-width="2.5"/>';
    } else if (eq.aura === "au-northern-lights") {
      behind += '<path d="M18 66 Q60 18 90 48 T162 58" fill="none" stroke="#2dd4bf" stroke-width="4.5" opacity="0.8"/><path d="M22 80 Q70 34 96 60 T160 72" fill="none" stroke="#38bdf8" stroke-width="3.2" opacity="0.72"/>';
    } else if (eq.aura === "au-flaming-eyes") {
      flamingOverride = true;
      behind += '<circle cx="90" cy="84" r="62" fill="none" stroke="#f97316" stroke-width="3" stroke-dasharray="10 5" opacity="0.88"/>';
    } else if (eq.aura === "au-silk-sandstorm") {
      behind += '<ellipse cx="90" cy="96" rx="68" ry="36" fill="none" stroke="#f59e0b" stroke-width="2.6" stroke-dasharray="12 5" opacity="0.82"/>';
    } else if (eq.aura === "au-civic-aegis") {
      behind += '<polygon points="90,16 154,84 90,144 26,84" fill="none" stroke="#60a5fa" stroke-width="2.2" opacity="0.88"/>';
    } else if (eq.aura === "au-supernova") {
      behind += '<circle cx="90" cy="84" r="66" fill="none" stroke="#fde047" stroke-width="3"/><circle cx="90" cy="84" r="56" fill="none" stroke="#f472b6" stroke-width="2.2" stroke-dasharray="8 4"/><circle cx="90" cy="84" r="46" fill="none" stroke="#38bdf8" stroke-width="2"/>';
    }

    if (eq.headgear === "hg-astrolabe-halo") {
      front += '<ellipse cx="90" cy="28" rx="24" ry="7" fill="none" stroke="#fde047" stroke-width="2.5"/><circle cx="90" cy="28" r="3.6" fill="#38bdf8"/>';
    } else if (eq.headgear === "hg-laurel") {
      front += '<path d="M66 47 Q78 35 90 41 Q102 35 114 47" fill="none" stroke="#4ade80" stroke-width="3.2" stroke-linecap="round"/><circle cx="90" cy="39" r="3.2" fill="#fde047"/>';
    } else if (eq.headgear === "hg-compass-crest") {
      front += '<circle cx="90" cy="43" r="8" fill="#0f172a" stroke="#fde047" stroke-width="2"/><polygon points="90,37 93,43 90,49 87,43" fill="#38bdf8"/>';
    } else if (eq.headgear === "hg-quill-plume") {
      front += '<path d="M112 48 C126 24, 140 20, 134 42 C126 46, 118 48, 112 48 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5"/>';
    } else if (eq.headgear === "hg-diplomat-sash") {
      front += '<path d="M68 88 L112 114 L104 120 L62 94 Z" fill="#be123c" stroke="#fde047" stroke-width="1.5"/>';
    } else if (eq.headgear === "hg-spectacles") {
      front += '<circle cx="79" cy="64" r="7.5" fill="rgba(56,189,248,0.16)" stroke="#e0f2fe" stroke-width="1.8"/><circle cx="101" cy="64" r="7.5" fill="rgba(56,189,248,0.16)" stroke="#e0f2fe" stroke-width="1.8"/><line x1="86.5" y1="64" x2="93.5" y2="64" stroke="#e0f2fe" stroke-width="1.8"/>';
    } else if (eq.headgear === "hg-sovereign-crown") {
      front += '<path d="M72 46 L76 26 L84 36 L90 20 L96 36 L104 26 L108 46 Z" fill="#facc15" stroke="#0f172a" stroke-width="1.5"/><circle cx="90" cy="35" r="2.8" fill="#38bdf8"/>';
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
    var scale = 0.84 + stage * 0.042;
    var width = o.width || 190;
    var height = o.height || 156;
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

    var charmsMarkup = (!silhouette && !mini && stage >= 3)
      ? '<g class="vcs-creature-motes" aria-hidden="true">' +
          '<polygon class="vcs-creature-mote" points="26,44 30,50 26,56 22,50" fill="' + pal.secondary + '"/>' +
          '<polygon class="vcs-creature-mote vcs-creature-mote--2" points="154,42 158,48 154,54 150,48" fill="' + pal.mote + '"/>' +
          '<circle class="vcs-creature-mote vcs-creature-mote--3" cx="24" cy="108" r="3" fill="' + pal.mote + '"/>' +
          '<circle class="vcs-creature-mote" cx="156" cy="108" r="3" fill="' + pal.secondary + '"/>' +
        '</g>'
      : "";

    var stageAura = "";
    if (!silhouette && !mini && stage >= 4) {
      var ringColor = (branch && branch.color) ? branch.color : pal.secondary;
      stageAura += '<circle cx="90" cy="84" r="62" fill="none" stroke="' + ringColor + '" stroke-width="2.4" stroke-dasharray="10 5" opacity="0.9">' +
        '<animateTransform attributeName="transform" type="rotate" from="0 90 84" to="360 90 84" dur="14s" repeatCount="indefinite"/>' +
      '</circle>';
    }
    if (!silhouette && !mini && stage >= 5) {
      stageAura += '<polygon points="90,6 95,16 106,16 97,22 100,32 90,26 80,32 83,22 74,16 85,16" fill="#fde047" opacity="0.96"/>';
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

    /* Live Equipped Subfield Relic Orbital Charm + Aura Ring */
    var relicMarkup = "";
    if (!silhouette && !mini && o.equippedRelic) {
      var rColor = o.equippedRelic.color || "#fde047";
      relicMarkup =
        '<g class="vcs-creature-mote" transform="translate(152 46)">' +
          '<circle cx="0" cy="0" r="14" fill="rgba(7,17,30,0.9)" stroke="' + rColor + '" stroke-width="2.2"/>' +
          '<polygon points="0,-8 7,0 0,8 -7,0" fill="' + rColor + '" opacity="0.92"/>' +
          '<circle cx="0" cy="0" r="2.6" fill="#ffffff"/>' +
        '</g>';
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

    var auraOpacity = silhouette ? 0.16 : (0.20 + stage * 0.08);

    return (
      '<svg class="vcs-creature-svg ' + (silhouette ? "is-silhouette" : "vcs-creature-alive") + (mini ? " is-mini" : "") + '" viewBox="0 0 180 148" width="' + width + '" height="' + height + '"' + interactiveAttr + '>' +
        '<defs>' +
          '<radialGradient id="aura-bg-' + uid + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="' + pal.glow + '" stop-opacity="' + auraOpacity.toFixed(2) + '"/><stop offset="100%" stop-color="' + pal.glow + '" stop-opacity="0"/></radialGradient>' +
        '</defs>' +
        '<ellipse cx="90" cy="86" rx="74" ry="56" fill="url(#aura-bg-' + uid + ')"/>' +
        stageAura +
        cosmetics.behind +
        charmsMarkup +
        '<g class="vcs-creature-body" transform="translate(90 86) scale(' + scale.toFixed(2) + ') translate(-90 -86)">' +
          bodyShape +
          cosmetics.front +
        '</g>' +
        haloMarkup +
        relicMarkup +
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
