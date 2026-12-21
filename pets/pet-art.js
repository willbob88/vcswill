/* ==========================================================================
   VCS VERMONT COMPANION, EGG, COZY FARM CROP, PROP & BOSS SVG ART ENGINE
   Zero external image dependencies — crisp scalable inline SVGs for ChromeOS.
   - 6 collectible Vermont companions + Petpedia silhouettes
   - 5-Tier Rarity visual auras (Rare, Epic, Mythic Starlight)
   - Branching skill-based evolution gear (Reading Specs/Cloak, Writing Quill, Thinking Compass Crown)
   - 3-stage Farm Crops + Wilting state + 5 Interactive Props + 6 Thematic Bosses
   ========================================================================== */
window.VCS_ART = (function () {
  "use strict";

  var uidCounter = 0;

  function star(x, y, s, fill, op) {
    var r = s * 0.32;
    return '<path d="M' + x + ' ' + (y - s) + ' L' + (x + r) + ' ' + (y - r) + ' L' + (x + s) + ' ' + y +
      ' L' + (x + r) + ' ' + (y + r) + ' L' + x + ' ' + (y + s) + ' L' + (x - r) + ' ' + (y + r) +
      ' L' + (x - s) + ' ' + y + ' L' + (x - r) + ' ' + (y - r) + ' Z" fill="' + (fill || "#fde047") + '" opacity="' + (op || 0.92) + '"/>';
  }

  function cuteEyes(lx, rx, y, iris) {
    function eye(cx) {
      return '<ellipse cx="' + cx + '" cy="' + y + '" rx="5.6" ry="6.4" fill="#181c1a"/>' +
        '<ellipse cx="' + cx + '" cy="' + (y + 1.1) + '" rx="4.1" ry="4.4" fill="' + iris + '"/>' +
        '<ellipse cx="' + cx + '" cy="' + (y - 0.5) + '" rx="2.4" ry="2.6" fill="#181c1a"/>' +
        '<circle cx="' + (cx - 1.9) + '" cy="' + (y - 2.3) + '" r="2.1" fill="#ffffff"/>' +
        '<circle cx="' + (cx + 1.8) + '" cy="' + (y + 2.2) + '" r="1" fill="#ffffff" opacity="0.9"/>';
    }
    return eye(lx) + eye(rx) +
      '<ellipse cx="' + (lx - 7.5) + '" cy="' + (y + 6.5) + '" rx="4.2" ry="2.2" fill="#f472b6" opacity="0.48"/>' +
      '<ellipse cx="' + (rx + 7.5) + '" cy="' + (y + 6.5) + '" rx="4.2" ry="2.2" fill="#f472b6" opacity="0.48"/>';
  }

  function renderRarityAura(rarity, uid) {
    if (rarity === "rare") {
      return '<circle cx="100" cy="96" r="64" fill="none" stroke="#3b82f6" stroke-width="2.2" stroke-dasharray="7 5" opacity="0.72" class="art-spin"/>' +
        star(34, 48, 5, "#93c5fd", 0.9) + star(166, 54, 4.5, "#60a5fa", 0.88);
    }
    if (rarity === "epic") {
      return '<circle cx="100" cy="94" r="68" fill="url(#epic_' + uid + ')" opacity="0.42"/>' +
        '<circle cx="100" cy="94" r="62" fill="none" stroke="#a855f7" stroke-width="2.4" stroke-dasharray="10 5" opacity="0.82" class="art-spin"/>' +
        star(30, 42, 6, "#e9d5ff", 0.95) + star(170, 46, 5.5, "#67e8f9", 0.95) + star(164, 134, 4.5, "#f472b6", 0.9);
    }
    if (rarity === "mythic") {
      return '<circle cx="100" cy="94" r="72" fill="url(#mythic_' + uid + ')" opacity="0.52"/>' +
        '<circle cx="100" cy="94" r="66" fill="none" stroke="#fde047" stroke-width="2.6" stroke-dasharray="8 4" opacity="0.9" class="art-spin"/>' +
        '<circle cx="100" cy="94" r="56" fill="none" stroke="#f472b6" stroke-width="1.6" stroke-dasharray="3 6" opacity="0.8" class="art-spin-rev"/>' +
        star(26, 36, 7, "#fde047", 0.98) + star(174, 38, 6.5, "#38bdf8", 0.98) + star(32, 140, 5.5, "#f472b6", 0.92) + star(168, 138, 5.5, "#34d399", 0.92);
    }
    if (rarity === "uncommon") {
      return '<circle cx="100" cy="98" r="56" fill="#10b981" opacity="0.14"/>' + star(38, 54, 4, "#6ee7b7", 0.85);
    }
    return '<circle cx="100" cy="100" r="50" fill="#fde68a" opacity="0.12"/>';
  }

  function renderEvolutionGear(branch, stage, headgear) {
    var html = "";
    if (stage >= 2) {
      if (branch === "reading") {
        /* Archivist Cloak & Specs */
        html += '<path d="M62 114 Q100 100 138 114 L146 144 Q100 156 54 144 Z" fill="#0d6e56" opacity="0.88" stroke="#fde68a" stroke-width="1.5"/>' +
          '<circle cx="85" cy="84" r="8.5" fill="none" stroke="#d97706" stroke-width="2.2"/>' +
          '<circle cx="115" cy="84" r="8.5" fill="none" stroke="#d97706" stroke-width="2.2"/>' +
          '<line x1="93.5" y1="84" x2="106.5" y2="84" stroke="#d97706" stroke-width="2"/>';
      } else if (branch === "writing") {
        /* Golden Quill Aura */
        html += '<g class="art-bob">' +
          '<path d="M148 112 Q168 78 174 52 Q156 64 144 96 Z" fill="#fde047" stroke="#b45309" stroke-width="1.6"/>' +
          '<line x1="145" y1="115" x2="171" y2="57" stroke="#92400e" stroke-width="1.8"/>' +
          star(162, 46, 5, "#fbbf24", 0.95) +
          '</g>';
      } else if (branch === "thinking") {
        /* Compass Crown */
        html += '<g>' +
          '<path d="M78 52 L86 36 L100 44 L114 36 L122 52 Z" fill="#2b54a8" stroke="#fde047" stroke-width="1.8"/>' +
          '<polygon points="100,26 104,38 100,48 96,38" fill="#fde047"/>' +
          '</g>';
      }
    }
    if (stage >= 3) {
      /* Stage 3 elevated starlight wings/halo */
      html += star(100, 22, 6, "#fde047", 0.96) +
        '<ellipse cx="100" cy="30" rx="22" ry="5" fill="none" stroke="#fde68a" stroke-width="2" opacity="0.85"/>';
    }

    /* Optional shop headgear */
    if (headgear === "leafcap" || headgear === "sugarcap") {
      html += '<path d="M76 58 Q100 32 124 58 Z" fill="' + (headgear === "sugarcap" ? "#c84b31" : "#15803d") + '" stroke="#181c1a" stroke-width="1.6"/>' +
        '<circle cx="100" cy="36" r="5" fill="#fde047"/>';
    } else if (headgear === "goggles") {
      html += '<rect x="74" y="54" width="52" height="12" rx="6" fill="#475569"/>' +
        '<circle cx="86" cy="60" r="6" fill="#38bdf8" stroke="#fde047" stroke-width="1.8"/>' +
        '<circle cx="114" cy="60" r="6" fill="#38bdf8" stroke="#fde047" stroke-width="1.8"/>';
    } else if (headgear === "crown") {
      html += '<path d="M78 54 L84 36 L94 46 L100 32 L106 46 L116 36 L122 54 Z" fill="#fbbf24" stroke="#92400e" stroke-width="1.6"/>';
    } else if (headgear === "halo") {
      html += '<ellipse cx="100" cy="28" rx="24" ry="5.5" fill="none" stroke="#fde047" stroke-width="3"/>';
    }
    return html;
  }

  function renderSpeciesBody(speciesId) {
    if (speciesId === "otter") {
      /* Champlain Otter */
      return (
        '<path d="M132 126 Q166 132 162 104 Q156 96 142 110" fill="#2c6170" stroke="#181c1a" stroke-width="2.2" stroke-linecap="round"/>' +
        '<ellipse cx="100" cy="122" rx="34" ry="30" fill="#3b7a8c" stroke="#181c1a" stroke-width="2.2"/>' +
        '<ellipse cx="100" cy="126" rx="22" ry="20" fill="#e6f6f9"/>' +
        '<circle cx="72" cy="66" r="10" fill="#3b7a8c" stroke="#181c1a" stroke-width="2"/>' +
        '<circle cx="128" cy="66" r="10" fill="#3b7a8c" stroke="#181c1a" stroke-width="2"/>' +
        '<ellipse cx="100" cy="84" rx="33" ry="27" fill="#4c91a4" stroke="#181c1a" stroke-width="2.2"/>' +
        '<ellipse cx="100" cy="95" rx="16" ry="11" fill="#f0fafc"/>' +
        '<ellipse cx="100" cy="91" rx="5.5" ry="3.8" fill="#181c1a"/>' +
        '<path d="M95 97 Q100 101 105 97" stroke="#181c1a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        /* Skipping stone held on belly */
        '<ellipse cx="100" cy="127" rx="11" ry="7" fill="#bae6fd" stroke="#0369a1" stroke-width="1.8"/>' +
        '<ellipse cx="83" cy="126" rx="8" ry="5.5" fill="#2c6170" stroke="#181c1a" stroke-width="1.8"/>' +
        '<ellipse cx="117" cy="126" rx="8" ry="5.5" fill="#2c6170" stroke="#181c1a" stroke-width="1.8"/>' +
        cuteEyes(86, 114, 83, "#0284c7")
      );
    }
    if (speciesId === "turtle") {
      /* Moss-Turtle */
      return (
        '<ellipse cx="104" cy="116" rx="44" ry="30" fill="#2e7d5b" stroke="#181c1a" stroke-width="2.2"/>' +
        '<path d="M64 124 Q104 136 144 124" fill="#d4b483" stroke="#181c1a" stroke-width="2"/>' +
        '<polygon points="88,96 106,90 122,98 118,116 92,116" fill="#1e5c42" stroke="#181c1a" stroke-width="1.4" opacity="0.7"/>' +
        /* Cute clover sprout on shell */
        '<path d="M112 86 Q116 68 124 64" stroke="#15803d" stroke-width="2.4" fill="none"/>' +
        '<circle cx="122" cy="62" r="6" fill="#84cc16" stroke="#15803d" stroke-width="1.5"/>' +
        '<circle cx="130" cy="66" r="5.5" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/>' +
        /* Head */
        '<circle cx="66" cy="96" r="22" fill="#52b788" stroke="#181c1a" stroke-width="2.2"/>' +
        '<ellipse cx="78" cy="142" rx="11" ry="7" fill="#40916c" stroke="#181c1a" stroke-width="2"/>' +
        '<ellipse cx="126" cy="142" rx="11" ry="7" fill="#40916c" stroke="#181c1a" stroke-width="2"/>' +
        '<path d="M58 104 Q64 109 71 104" stroke="#181c1a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        cuteEyes(57, 75, 92, "#15803d")
      );
    }
    if (speciesId === "owlgriffin") {
      /* Owl-Griffin */
      return (
        '<path d="M52 106 Q34 86 48 72 Q62 84 68 108 Z" fill="#6474b5" stroke="#181c1a" stroke-width="2"/>' +
        '<path d="M148 106 Q166 86 152 72 Q138 84 132 108 Z" fill="#6474b5" stroke="#181c1a" stroke-width="2"/>' +
        '<ellipse cx="100" cy="120" rx="33" ry="29" fill="#4c5c96" stroke="#181c1a" stroke-width="2.2"/>' +
        '<ellipse cx="100" cy="124" rx="22" ry="19" fill="#eef2ff"/>' +
        '<polygon points="74,64 64,44 88,58" fill="#4c5c96" stroke="#181c1a" stroke-width="2"/>' +
        '<polygon points="126,64 136,44 112,58" fill="#4c5c96" stroke="#181c1a" stroke-width="2"/>' +
        '<ellipse cx="100" cy="82" rx="31" ry="27" fill="#5b6db0" stroke="#181c1a" stroke-width="2.2"/>' +
        '<ellipse cx="100" cy="86" rx="23" ry="18" fill="#eef2ff"/>' +
        '<polygon points="95,88 105,88 100,97" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/>' +
        '<ellipse cx="86" cy="146" rx="9" ry="5" fill="#f59e0b" stroke="#181c1a" stroke-width="1.8"/>' +
        '<ellipse cx="114" cy="146" rx="9" ry="5" fill="#f59e0b" stroke="#181c1a" stroke-width="1.8"/>' +
        cuteEyes(86, 114, 82, "#4338ca")
      );
    }
    if (speciesId === "maplesprite") {
      /* Maple Sprite */
      return (
        '<path d="M100 32 L114 54 L138 48 L124 74 L144 88 L118 96 L100 108 L82 96 L56 88 L76 74 L62 48 L86 54 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="2"/>' +
        '<ellipse cx="100" cy="124" rx="28" ry="24" fill="#c25927" stroke="#181c1a" stroke-width="2.2"/>' +
        '<ellipse cx="100" cy="126" rx="18" ry="16" fill="#fef3c7"/>' +
        '<circle cx="100" cy="86" r="26" fill="#fef3c7" stroke="#181c1a" stroke-width="2.2"/>' +
        '<path d="M94 97 Q100 102 106 97" stroke="#181c1a" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
        /* Floating amber dewdrop */
        '<path d="M148 76 C148 76 141 86 141 91 C141 95 144 98 148 98 C152 98 155 95 155 91 C155 86 148 76 148 76 Z" fill="#fbbf24" stroke="#92400e" stroke-width="1.5" class="art-bob"/>' +
        cuteEyes(88, 112, 85, "#c2410c")
      );
    }
    if (speciesId === "lynx") {
      /* Summit Lynx */
      return (
        '<path d="M130 126 Q152 122 148 106" stroke="#6d4c7d" stroke-width="11" stroke-linecap="round" fill="none"/>' +
        '<ellipse cx="100" cy="122" rx="32" ry="27" fill="#6d4c7d" stroke="#181c1a" stroke-width="2.2"/>' +
        '<ellipse cx="100" cy="125" rx="20" ry="18" fill="#f5f0fa"/>' +
        /* Pointed tufted lynx ears */
        '<polygon points="70,74 64,42 90,62" fill="#6d4c7d" stroke="#181c1a" stroke-width="2.2"/>' +
        '<polygon points="130,74 136,42 110,62" fill="#6d4c7d" stroke="#181c1a" stroke-width="2.2"/>' +
        '<line x1="64" y1="42" x2="60" y2="33" stroke="#181c1a" stroke-width="2.4" stroke-linecap="round"/>' +
        '<line x1="136" y1="42" x2="140" y2="33" stroke="#181c1a" stroke-width="2.4" stroke-linecap="round"/>' +
        '<ellipse cx="100" cy="84" rx="32" ry="26" fill="#7f5b91" stroke="#181c1a" stroke-width="2.2"/>' +
        '<polygon points="96,91 104,91 100,96" fill="#f472b6"/>' +
        '<path d="M94 98 Q100 102 106 98" stroke="#181c1a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        cuteEyes(86, 114, 83, "#7c3aed")
      );
    }
    /* Default: Lumifox */
    return (
      /* Fluffy glowing fox tail */
      '<path d="M126 128 Q174 128 168 86 Q158 76 144 96 Q138 112 124 116 Z" fill="#d95d39" stroke="#181c1a" stroke-width="2.2"/>' +
      '<path d="M158 84 Q170 86 167 102 Q156 100 154 90 Z" fill="#fef3c7"/>' +
      /* Body & fluffy chest */
      '<ellipse cx="98" cy="123" rx="31" ry="26" fill="#d95d39" stroke="#181c1a" stroke-width="2.2"/>' +
      '<ellipse cx="98" cy="126" rx="20" ry="18" fill="#fff3e6"/>' +
      /* Tall fox ears */
      '<polygon points="70,74 62,40 92,60" fill="#d95d39" stroke="#181c1a" stroke-width="2.2"/>' +
      '<polygon points="72,69 68,49 86,61" fill="#fde68a"/>' +
      '<polygon points="126,74 134,40 104,60" fill="#d95d39" stroke="#181c1a" stroke-width="2.2"/>' +
      '<polygon points="124,69 128,49 110,61" fill="#fde68a"/>' +
      /* Head */
      '<ellipse cx="98" cy="84" rx="32" ry="26" fill="#e56b45" stroke="#181c1a" stroke-width="2.2"/>' +
      '<path d="M72 92 Q98 108 124 92 Q112 110 98 110 Q84 110 72 92 Z" fill="#fff3e6"/>' +
      '<polygon points="94,91 102,91 98,95" fill="#181c1a"/>' +
      '<path d="M93 98 Q98 102 103 98" stroke="#181c1a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      star(162, 74, 5, "#fde047", 0.95) +
      cuteEyes(84, 112, 83, "#d97706")
    );
  }

  function renderCompanionSvg(speciesId, opts) {
    var o = opts || {};
    var uid = "c" + (++uidCounter);
    var size = o.size || 180;
    var rarity = o.rarity || "common";
    var stage = o.stage || 1;
    var branch = o.branch || "reading";
    var sil = Boolean(o.silhouette);
    var scenic = Boolean(o.scenic);

    var backdrop = scenic
      ? '<rect width="200" height="170" rx="16" fill="url(#sky_' + uid + ')"/>' +
        '<path d="M0 132 Q45 104 100 120 T200 112 L200 170 L0 170 Z" fill="#c7e6c9"/>' +
        '<path d="M0 144 Q60 130 130 142 T200 138 L200 170 L0 170 Z" fill="#9bd2a3"/>' +
        '<circle cx="164" cy="34" r="16" fill="#fef08a" opacity="0.85"/>' +
        '<ellipse cx="100" cy="148" rx="46" ry="9" fill="#185746" opacity="0.22"/>'
      : '<ellipse cx="100" cy="152" rx="44" ry="8" fill="#181c1a" opacity="0.14"/>';

    var bodyGroup = '<g class="art-bob"' + (sil ? ' filter="url(#sil_' + uid + ')" opacity="0.45"' : '') + '>' +
      renderSpeciesBody(speciesId || "lumifox") +
      (sil ? '' : renderEvolutionGear(branch, stage, o.headgear)) +
      '</g>';

    return '<svg viewBox="0 0 200 170" width="' + size + '" height="' + Math.round(size * 0.85) + '" role="img" aria-label="' + (o.label || speciesId) + '">' +
      '<defs>' +
        '<linearGradient id="sky_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#e4f3f0"/><stop offset="100%" stop-color="#fef9ec"/>' +
        '</linearGradient>' +
        '<radialGradient id="epic_' + uid + '"><stop offset="0%" stop-color="#c084fc"/><stop offset="100%" stop-color="#c084fc" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="mythic_' + uid + '"><stop offset="0%" stop-color="#fde047"/><stop offset="55%" stop-color="#f472b6" stop-opacity="0.5"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient>' +
        '<filter id="sil_' + uid + '"><feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.22  0 0 0 0 0.2  0 0 0 1 0"/></filter>' +
      '</defs>' +
      backdrop +
      (sil ? '' : renderRarityAura(rarity, uid)) +
      bodyGroup +
      '</svg>';
  }

  function renderEggSvg(eggId, crackStage, size) {
    var s = size || 92;
    var cols = {
      meadow: { base: "#dcfce7", spot: "#16a34a", glow: "#86efac" },
      river: { base: "#e0f2fe", spot: "#0284c7", glow: "#7dd3fc" },
      starlight: { base: "#f3e8ff", spot: "#7c3aed", glow: "#f472b6" }
    }[eggId || "meadow"] || { base: "#fef3c7", spot: "#d97706", glow: "#fde047" };

    var cracks = "";
    if (crackStage >= 1) cracks += '<path d="M52 54 L60 62 L54 70" stroke="#181c1a" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    if (crackStage >= 2) cracks += '<path d="M74 44 L66 56 L72 66 L64 76" stroke="#181c1a" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    if (crackStage >= 3) cracks += '<path d="M40 66 L54 62 L66 72 L80 62" stroke="#fde047" stroke-width="3.2" fill="none" stroke-linecap="round"/>';

    return '<svg viewBox="0 0 120 120" width="' + s + '" height="' + s + '" aria-hidden="true">' +
      '<circle cx="60" cy="64" r="' + (36 + (crackStage || 0) * 6) + '" fill="' + cols.glow + '" opacity="' + (0.28 + (crackStage || 0) * 0.16) + '"/>' +
      '<path d="M60 18 C36 18 26 54 28 76 C30 98 44 106 60 106 C76 106 90 98 92 76 C94 54 84 18 60 18 Z" fill="' + cols.base + '" stroke="#181c1a" stroke-width="2.6"/>' +
      '<circle cx="46" cy="54" r="7" fill="' + cols.spot + '" opacity="0.72"/>' +
      '<circle cx="74" cy="70" r="9" fill="' + cols.spot + '" opacity="0.65"/>' +
      '<circle cx="56" cy="86" r="5" fill="' + cols.spot + '" opacity="0.6"/>' +
      '<ellipse cx="47" cy="40" rx="5" ry="9" fill="#ffffff" opacity="0.55" transform="rotate(-18 47 40)"/>' +
      cracks +
      '</svg>';
  }

  /* 3 Crisp SVG Farm Crop Growth Stages + Reversible Wilting State */
  function renderCropSvg(cropId, stage, wilting) {
    var cols = {
      sunberry: { fruit: "#e11d48", leaf: "#16a34a" },
      wheat: { fruit: "#eab308", leaf: "#65a30d" },
      mooncarrot: { fruit: "#7c3aed", leaf: "#0d9488" },
      maple: { fruit: "#ea580c", leaf: "#d97706" },
      honeycrisp: { fruit: "#dc2626", leaf: "#15803d" },
      starfruit: { fruit: "#facc15", leaf: "#0284c7" }
    }[cropId] || { fruit: "#16a34a", leaf: "#15803d" };

    var wiltFilter = wilting ? ' opacity="0.68" transform="rotate(11 50 75)"' : '';
    var leafCol = wilting ? "#8a8566" : cols.leaf;

    if (!cropId || stage <= 0) {
      return '<svg viewBox="0 0 100 90" width="76" height="68" aria-hidden="true">' +
        '<ellipse cx="50" cy="68" rx="34" ry="12" fill="#8d6748" opacity="0.45"/>' +
        '<path d="M36 66 Q50 58 64 66" stroke="#6d4c33" stroke-width="2" fill="none" stroke-dasharray="4 4"/>' +
        '</svg>';
    }
    if (stage === 1) {
      /* Stage 1: Planted Seed Mound */
      return '<svg viewBox="0 0 100 90" width="76" height="68" aria-hidden="true">' +
        '<ellipse cx="50" cy="70" rx="32" ry="11" fill="#7a5436"/>' +
        '<g' + wiltFilter + '>' +
          '<ellipse cx="44" cy="63" rx="6" ry="4" fill="#d9a05b" stroke="#4a2e16" stroke-width="1.4"/>' +
          '<ellipse cx="56" cy="65" rx="5.5" ry="3.8" fill="#d9a05b" stroke="#4a2e16" stroke-width="1.4"/>' +
          '<path d="M50 62 Q50 52 55 48" stroke="' + leafCol + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '</g>' +
        '</svg>';
    }
    if (stage === 2) {
      /* Stage 2: Sprout (1 Drop from Ripe!) */
      return '<svg viewBox="0 0 100 90" width="76" height="68" aria-hidden="true">' +
        '<ellipse cx="50" cy="74" rx="32" ry="10" fill="#7a5436"/>' +
        '<g' + wiltFilter + '>' +
          '<path d="M50 72 L50 38" stroke="' + leafCol + '" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path d="M50 54 Q30 42 28 54 Q36 64 50 58 Z" fill="' + leafCol + '"/>' +
          '<path d="M50 50 Q70 38 72 50 Q64 60 50 54 Z" fill="' + leafCol + '"/>' +
          '<circle cx="50" cy="36" r="7" fill="' + (wilting ? "#a18a62" : cols.fruit) + '" opacity="0.85"/>' +
        '</g>' +
        '</svg>';
    }
    /* Stage 3: Ready to Harvest! */
    var fruitVisual = "";
    if (cropId === "wheat") {
      fruitVisual = '<ellipse cx="42" cy="30" rx="6" ry="14" fill="#f59e0b" transform="rotate(-14 42 30)"/>' +
        '<ellipse cx="50" cy="24" rx="6.5" ry="16" fill="#facc15"/>' +
        '<ellipse cx="58" cy="30" rx="6" ry="14" fill="#f59e0b" transform="rotate(14 58 30)"/>';
    } else if (cropId === "mooncarrot") {
      fruitVisual = '<polygon points="40,42 60,42 50,76" fill="#7c3aed" stroke="#4c1d95" stroke-width="1.8"/>' +
        '<path d="M50 42 Q38 22 30 28 M50 42 Q50 18 50 24 M50 42 Q62 22 70 28" stroke="#0d9488" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
    } else if (cropId === "maple") {
      fruitVisual = '<rect x="46" y="46" width="8" height="28" rx="3" fill="#78350f"/>' +
        '<path d="M50 12 L58 28 L74 26 L64 40 L72 50 L50 46 L28 50 L36 40 L26 26 L42 28 Z" fill="#ea580c" stroke="#9a3412" stroke-width="1.6"/>';
    } else if (cropId === "starfruit") {
      fruitVisual = star(50, 38, 22, "#facc15", 1) + star(50, 38, 12, "#fef9c3", 0.9);
    } else {
      fruitVisual = '<circle cx="38" cy="40" r="11" fill="' + cols.fruit + '" stroke="#181c1a" stroke-width="1.6"/>' +
        '<circle cx="60" cy="42" r="11" fill="' + cols.fruit + '" stroke="#181c1a" stroke-width="1.6"/>' +
        '<circle cx="50" cy="29" r="12" fill="' + cols.fruit + '" stroke="#181c1a" stroke-width="1.6"/>' +
        '<circle cx="46" cy="25" r="3" fill="#ffffff" opacity="0.6"/>';
    }

    return '<svg viewBox="0 0 100 90" width="76" height="68" aria-hidden="true">' +
      '<ellipse cx="50" cy="76" rx="34" ry="10" fill="#6b482c"/>' +
      '<path d="M50 74 L50 40" stroke="' + cols.leaf + '" stroke-width="4"/>' +
      '<path d="M50 60 Q26 48 24 62 Q36 70 50 64 Z" fill="' + cols.leaf + '"/>' +
      '<path d="M50 58 Q74 46 76 60 Q64 68 50 62 Z" fill="' + cols.leaf + '"/>' +
      fruitVisual +
      star(22, 22, 5, "#fde047", 0.95) + star(80, 20, 4.5, "#fde047", 0.92) +
      '</svg>';
  }

  function renderPropSvg(propId) {
    if (propId === "yarnball") {
      return '<svg viewBox="0 0 64 56" width="54" height="46" aria-hidden="true"><circle cx="32" cy="30" r="18" fill="#db2777" stroke="#831843" stroke-width="2"/><path d="M18 26 Q32 16 46 28 M18 36 Q32 26 46 36 M26 14 Q36 30 28 46" stroke="#fbcfe8" stroke-width="2" fill="none"/><path d="M46 40 Q56 44 58 36" stroke="#db2777" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>';
    }
    if (propId === "pondprop") {
      return '<svg viewBox="0 0 64 56" width="54" height="46" aria-hidden="true"><ellipse cx="32" cy="34" rx="26" ry="15" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/><ellipse cx="26" cy="32" rx="7" ry="4" fill="#f97316"/><circle cx="44" cy="36" r="5" fill="#22c55e"/></svg>';
    }
    if (propId === "bookshelf") {
      return '<svg viewBox="0 0 64 56" width="54" height="46" aria-hidden="true"><rect x="12" y="10" width="40" height="38" rx="4" fill="#92400e" stroke="#451a03" stroke-width="2"/><rect x="17" y="16" width="7" height="12" fill="#ef4444"/><rect x="25" y="16" width="7" height="12" fill="#3b82f6"/><rect x="33" y="16" width="7" height="12" fill="#eab308"/><rect x="17" y="32" width="12" height="10" fill="#10b981"/><rect x="31" y="32" width="14" height="10" fill="#a855f7"/></svg>';
    }
    if (propId === "campfire" || propId === "fireflyjar") {
      return '<svg viewBox="0 0 64 56" width="54" height="46" aria-hidden="true"><rect x="14" y="38" width="36" height="8" rx="4" fill="#78350f"/><path d="M32 10 Q44 26 38 38 Q32 34 26 38 Q20 26 32 10 Z" fill="#f97316"/><path d="M32 20 Q38 30 34 38 L30 38 Q26 30 32 20 Z" fill="#fde047"/></svg>';
    }
    /* Cozy Hammock */
    return '<svg viewBox="0 0 64 56" width="54" height="46" aria-hidden="true"><rect x="8" y="14" width="6" height="34" rx="2" fill="#78350f"/><rect x="50" y="14" width="6" height="34" rx="2" fill="#78350f"/><path d="M12 22 Q32 42 52 22 Q32 34 12 22 Z" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/></svg>';
  }

  function renderBossSvg(bossId, color) {
    var c = color || "#c84b31";
    var sigil = {
      "boss-quote-golem": '<rect x="38" y="34" width="64" height="62" rx="14" fill="' + c + '" stroke="#181c1a" stroke-width="3"/><text x="70" y="72" text-anchor="middle" fill="#fde047" font-family="Georgia,serif" font-size="34" font-weight="700">“ ”</text>',
      "boss-fallacy-hydra": '<circle cx="48" cy="54" r="18" fill="' + c + '" stroke="#181c1a" stroke-width="2.5"/><circle cx="70" cy="40" r="20" fill="' + c + '" stroke="#181c1a" stroke-width="2.5"/><circle cx="92" cy="54" r="18" fill="' + c + '" stroke="#181c1a" stroke-width="2.5"/><path d="M52 70 Q70 96 88 70" stroke="#fde047" stroke-width="4" fill="none"/>',
      "boss-single-story-sphinx": '<polygon points="70,22 108,88 32,88" fill="' + c + '" stroke="#181c1a" stroke-width="3"/><circle cx="70" cy="60" r="14" fill="#fde047"/><circle cx="70" cy="60" r="6" fill="#181c1a"/>',
      "boss-drift-leviathan": '<path d="M24 72 Q48 34 74 58 T116 48 Q106 88 70 90 Q36 90 24 72 Z" fill="' + c + '" stroke="#181c1a" stroke-width="3"/><circle cx="88" cy="58" r="5" fill="#fde047"/>',
      "boss-echo-chimera": '<circle cx="70" cy="58" r="30" fill="none" stroke="' + c + '" stroke-width="6"/><circle cx="70" cy="58" r="18" fill="' + c + '" opacity="0.85"/><circle cx="70" cy="58" r="7" fill="#fde047"/>',
      "boss-systems-sovereign": '<circle cx="70" cy="58" r="30" fill="' + c + '" stroke="#181c1a" stroke-width="3"/><circle cx="70" cy="58" r="20" fill="none" stroke="#fde047" stroke-width="2.5" stroke-dasharray="5 4"/><polygon points="70,32 76,58 70,84 64,58" fill="#fde047"/>'
    }[bossId] || '<circle cx="70" cy="58" r="28" fill="' + c + '"/>';

    return '<svg viewBox="0 0 140 116" width="120" height="100" aria-hidden="true">' +
      '<rect width="140" height="116" rx="14" fill="#132620"/>' +
      sigil +
      '</svg>';
  }

  return {
    renderCompanionSvg: renderCompanionSvg,
    renderEggSvg: renderEggSvg,
    renderCropSvg: renderCropSvg,
    renderPropSvg: renderPropSvg,
    renderBossSvg: renderBossSvg
  };
})();
