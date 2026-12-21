/* ==========================================================================
   VCS VERMONT COMPANION, EGG, COZY FARM PANORAMA, BESPOKE CROPS,
   LAND UPGRADES, PROPS & BOSS SVG ART ENGINE
   Zero external image dependencies — crisp painterly multi-layered SVGs.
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
        html += '<path d="M62 114 Q100 100 138 114 L146 144 Q100 156 54 144 Z" fill="#0d6e56" opacity="0.88" stroke="#fde68a" stroke-width="1.5"/>' +
          '<circle cx="85" cy="84" r="8.5" fill="none" stroke="#d97706" stroke-width="2.2"/>' +
          '<circle cx="115" cy="84" r="8.5" fill="none" stroke="#d97706" stroke-width="2.2"/>' +
          '<line x1="93.5" y1="84" x2="106.5" y2="84" stroke="#d97706" stroke-width="2"/>';
      } else if (branch === "writing") {
        html += '<g class="art-bob">' +
          '<path d="M148 112 Q168 78 174 52 Q156 64 144 96 Z" fill="#fde047" stroke="#b45309" stroke-width="1.6"/>' +
          '<line x1="145" y1="115" x2="171" y2="57" stroke="#92400e" stroke-width="1.8"/>' +
          star(162, 46, 5, "#fbbf24", 0.95) +
          '</g>';
      } else if (branch === "thinking") {
        html += '<g>' +
          '<path d="M78 52 L86 36 L100 44 L114 36 L122 52 Z" fill="#2b54a8" stroke="#fde047" stroke-width="1.8"/>' +
          '<polygon points="100,26 104,38 100,48 96,38" fill="#fde047"/>' +
          '</g>';
      }
    }
    if (stage >= 3) {
      html += star(100, 22, 6, "#fde047", 0.96) +
        '<ellipse cx="100" cy="30" rx="22" ry="5" fill="none" stroke="#fde68a" stroke-width="2" opacity="0.85"/>';
    }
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
        '<ellipse cx="100" cy="127" rx="11" ry="7" fill="#bae6fd" stroke="#0369a1" stroke-width="1.8"/>' +
        '<ellipse cx="83" cy="126" rx="8" ry="5.5" fill="#2c6170" stroke="#181c1a" stroke-width="1.8"/>' +
        '<ellipse cx="117" cy="126" rx="8" ry="5.5" fill="#2c6170" stroke="#181c1a" stroke-width="1.8"/>' +
        cuteEyes(86, 114, 83, "#0284c7")
      );
    }
    if (speciesId === "turtle") {
      return (
        '<ellipse cx="104" cy="116" rx="44" ry="30" fill="#2e7d5b" stroke="#181c1a" stroke-width="2.2"/>' +
        '<path d="M64 124 Q104 136 144 124" fill="#d4b483" stroke="#181c1a" stroke-width="2"/>' +
        '<polygon points="88,96 106,90 122,98 118,116 92,116" fill="#1e5c42" stroke="#181c1a" stroke-width="1.4" opacity="0.7"/>' +
        '<path d="M112 86 Q116 68 124 64" stroke="#15803d" stroke-width="2.4" fill="none"/>' +
        '<circle cx="122" cy="62" r="6" fill="#84cc16" stroke="#15803d" stroke-width="1.5"/>' +
        '<circle cx="130" cy="66" r="5.5" fill="#4ade80" stroke="#15803d" stroke-width="1.5"/>' +
        '<circle cx="66" cy="96" r="22" fill="#52b788" stroke="#181c1a" stroke-width="2.2"/>' +
        '<ellipse cx="78" cy="142" rx="11" ry="7" fill="#40916c" stroke="#181c1a" stroke-width="2"/>' +
        '<ellipse cx="126" cy="142" rx="11" ry="7" fill="#40916c" stroke="#181c1a" stroke-width="2"/>' +
        '<path d="M58 104 Q64 109 71 104" stroke="#181c1a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        cuteEyes(57, 75, 92, "#15803d")
      );
    }
    if (speciesId === "owlgriffin") {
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
      return (
        '<path d="M100 32 L114 54 L138 48 L124 74 L144 88 L118 96 L100 108 L82 96 L56 88 L76 74 L62 48 L86 54 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="2"/>' +
        '<ellipse cx="100" cy="124" rx="28" ry="24" fill="#c25927" stroke="#181c1a" stroke-width="2.2"/>' +
        '<ellipse cx="100" cy="126" rx="18" ry="16" fill="#fef3c7"/>' +
        '<circle cx="100" cy="86" r="26" fill="#fef3c7" stroke="#181c1a" stroke-width="2.2"/>' +
        '<path d="M94 97 Q100 102 106 97" stroke="#181c1a" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
        '<path d="M148 76 C148 76 141 86 141 91 C141 95 144 98 148 98 C152 98 155 95 155 91 C155 86 148 76 148 76 Z" fill="#fbbf24" stroke="#92400e" stroke-width="1.5" class="art-bob"/>' +
        cuteEyes(88, 112, 85, "#c2410c")
      );
    }
    if (speciesId === "lynx") {
      return (
        '<path d="M130 126 Q152 122 148 106" stroke="#6d4c7d" stroke-width="11" stroke-linecap="round" fill="none"/>' +
        '<ellipse cx="100" cy="122" rx="32" ry="27" fill="#6d4c7d" stroke="#181c1a" stroke-width="2.2"/>' +
        '<ellipse cx="100" cy="125" rx="20" ry="18" fill="#f5f0fa"/>' +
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
      '<path d="M126 128 Q174 128 168 86 Q158 76 144 96 Q138 112 124 116 Z" fill="#d95d39" stroke="#181c1a" stroke-width="2.2"/>' +
      '<path d="M158 84 Q170 86 167 102 Q156 100 154 90 Z" fill="#fef3c7"/>' +
      '<ellipse cx="98" cy="123" rx="31" ry="26" fill="#d95d39" stroke="#181c1a" stroke-width="2.2"/>' +
      '<ellipse cx="98" cy="126" rx="20" ry="18" fill="#fff3e6"/>' +
      '<polygon points="70,74 62,40 92,60" fill="#d95d39" stroke="#181c1a" stroke-width="2.2"/>' +
      '<polygon points="72,69 68,49 86,61" fill="#fde68a"/>' +
      '<polygon points="126,74 134,40 104,60" fill="#d95d39" stroke="#181c1a" stroke-width="2.2"/>' +
      '<polygon points="124,69 128,49 110,61" fill="#fde68a"/>' +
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
    var noFloorShadow = Boolean(o.noShadow);

    var backdrop = scenic
      ? '<rect width="200" height="170" rx="16" fill="url(#sky_' + uid + ')"/>' +
        '<path d="M0 132 Q45 104 100 120 T200 112 L200 170 L0 170 Z" fill="#c7e6c9"/>' +
        '<path d="M0 144 Q60 130 130 142 T200 138 L200 170 L0 170 Z" fill="#9bd2a3"/>' +
        '<circle cx="164" cy="34" r="16" fill="#fef08a" opacity="0.85"/>' +
        '<ellipse cx="100" cy="148" rx="46" ry="9" fill="#185746" opacity="0.22"/>'
      : (noFloorShadow ? '' : '<ellipse cx="100" cy="152" rx="44" ry="8" fill="#181c1a" opacity="0.14"/>');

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

  /* ========================================================================
     PROMPT 22 & 24: 2.5D SUNLIT VERMONT MEADOW PANORAMA & COZY FARMHOUSE
     Renders sky (day / golden / dusk), sunlight shafts, 3 drifting clouds,
     layered Green Mountains, rolling hills, farmhouse with curling chimney
     smoke, swaying Vermont Maple tree, optional Reading Treehouse, Stone Path,
     Koi Pond, Warm Campfire, swaying grass tufts, wildflowers & dirt path.
     ======================================================================== */
  function renderPanoramaBackdropSvg(upgradesList, skyMood) {
    var uid = "pan" + (++uidCounter);
    var ups = Array.isArray(upgradesList) ? upgradesList : [];
    var mood = skyMood || "day";
    var hasStone = ups.indexOf("stone-path") !== -1;
    var hasKoi = ups.indexOf("koi-pond") !== -1;
    var hasCamp = ups.indexOf("campfire") !== -1;
    var hasTreehouse = ups.indexOf("treehouse") !== -1;

    var pal = mood === "golden"
      ? {
          sky0: "#f59e6c", sky1: "#fcd7a1", sky2: "#fff2d1",
          mtn1: "#8f8389", mtn2: "#6c736b",
          hill1: "#a7be72", hill2: "#81a85d",
          gnd0: "#97bc6b", gnd1: "#74a152", gnd2: "#578441",
          cloud: "#fff3df", sunCol: "#fde047", winFill: "#ffe799", winGlow: "0.75",
          beamOp: "0.28"
        }
      : mood === "dusk"
      ? {
          sky0: "#1e2a4a", sky1: "#3b4c7a", sky2: "#6f698a",
          mtn1: "#3d4e66", mtn2: "#2c3d4f",
          hill1: "#3c5c4c", hill2: "#2f4d3f",
          gnd0: "#476e4e", gnd1: "#355a3e", gnd2: "#274731",
          cloud: "#9aa5c4", sunCol: "#fef9c3", winFill: "#fde047", winGlow: "1",
          beamOp: "0.08"
        }
      : {
          /* Crisp Beautiful Day (#7EC8E3 -> #C9EAF7 -> #FAF3DC + #8BA89B/#6E9180 + #97C47B->#5E944D) */
          sky0: "#7EC8E3", sky1: "#C9EAF7", sky2: "#FAF3DC",
          mtn1: "#8BA89B", mtn2: "#6E9180",
          hill1: "#A8CF89", hill2: "#8BBD70",
          gnd0: "#97C47B", gnd1: "#78AE62", gnd2: "#5E944D",
          cloud: "#FFFFFF", sunCol: "#FFF4B8", winFill: "#DDF2FD", winGlow: "0.4",
          beamOp: "0.22"
        };

    /* Subtle twilight stars for Firefly Dusk */
    var duskStars = mood === "dusk"
      ? star(140, 32, 3.2, "#fef9c3", 0.9) + star(360, 48, 2.8, "#e0f2fe", 0.85) +
        star(620, 26, 3.5, "#fef9c3", 0.92) + star(840, 52, 2.5, "#fde68a", 0.8) +
        star(1020, 34, 3.2, "#ffffff", 0.88) + '<circle cx="980" cy="48" r="18" fill="#fef9c3" opacity="0.92"/>' +
        '<circle cx="988" cy="44" r="15" fill="#2c3a61"/>'
      : '<circle cx="96" cy="42" r="34" fill="' + pal.sunCol + '" opacity="0.45"/>' +
        '<circle cx="96" cy="42" r="20" fill="' + pal.sunCol + '" opacity="0.88"/>';

    /* Diagonal golden sunlight shafts from top-left */
    var sunbeams =
      '<g opacity="' + pal.beamOp + '" class="pan-sunbeams">' +
        '<polygon points="30,0 190,0 440,560 220,560" fill="url(#beam_' + uid + ')"/>' +
        '<polygon points="150,0 280,0 640,560 470,560" fill="url(#beam_' + uid + ')"/>' +
        '<polygon points="300,0 385,0 820,560 710,560" fill="url(#beam_' + uid + ')"/>' +
      '</g>';

    /* 3 Slow-drifting layered SVG clouds */
    var clouds =
      '<g class="pan-cloud pan-cloud--1" opacity="0.86">' +
        '<path d="M180 62 Q196 42 224 46 Q244 30 274 44 Q298 44 306 62 Z" fill="' + pal.cloud + '"/>' +
      '</g>' +
      '<g class="pan-cloud pan-cloud--2" opacity="0.78">' +
        '<path d="M540 50 Q556 32 586 36 Q610 18 642 36 Q666 36 672 52 Z" fill="' + pal.cloud + '"/>' +
      '</g>' +
      '<g class="pan-cloud pan-cloud--3" opacity="0.72">' +
        '<path d="M880 72 Q896 54 922 58 Q940 44 968 56 Q990 56 996 72 Z" fill="' + pal.cloud + '"/>' +
      '</g>';

    /* Layered Vermont Green Mountain silhouettes + sunlit rolling hills */
    var mountainsAndHills =
      '<path d="M0 166 Q120 84 248 128 Q376 68 520 124 Q668 66 830 120 Q980 78 1200 136 L1200 225 L0 225 Z" fill="' + pal.mtn1 + '"/>' +
      '<path d="M0 184 Q165 118 330 152 Q495 100 670 148 Q855 96 1030 146 Q1125 126 1200 150 L1200 230 L0 230 Z" fill="' + pal.mtn2 + '"/>' +
      '<path d="M0 198 Q280 154 580 184 Q890 146 1200 188 L1200 255 L0 255 Z" fill="' + pal.hill1 + '"/>' +
      '<path d="M0 212 Q340 176 660 202 Q940 174 1200 208 L1200 560 L0 560 Z" fill="url(#gnd_' + uid + ')"/>';

    /* Curving dirt garden path from farmhouse porch -> garden beds -> meadow */
    var gardenPath =
      '<path d="M202 192 C242 224 316 238 386 276 C452 312 528 364 646 392 C748 416 830 412 912 442" ' +
        'fill="none" stroke="#c8ab80" stroke-width="34" stroke-linecap="round" opacity="0.68"/>' +
      '<path d="M202 192 C242 224 316 238 386 276 C452 312 528 364 646 392 C748 416 830 412 912 442" ' +
        'fill="none" stroke="#dec69e" stroke-width="20" stroke-linecap="round" opacity="0.6"/>';

    /* Upgrade 1: Stone Path — curved cobblestone stepping stones */
    var stonePathSvg = hasStone
      ? '<g class="pan-upgrade-stone">' +
          [
            [218, 202, 13, 6, 16], [254, 222, 14, 6.5, 18], [292, 238, 15, 7, 14],
            [334, 254, 14, 6.5, 18], [380, 274, 15, 7, 24], [430, 304, 16, 7, 26],
            [488, 336, 16, 7.5, 22], [552, 366, 16, 7.5, 16], [618, 386, 16, 7.5, 10],
            [684, 399, 15, 7, 6], [750, 410, 16, 7.5, 6], [818, 420, 15, 7, 10],
            [884, 434, 15, 7, 14]
          ].map(function (st) {
            return '<ellipse cx="' + st[0] + '" cy="' + st[1] + '" rx="' + st[2] + '" ry="' + st[3] +
              '" fill="#cbd5e1" stroke="#64748b" stroke-width="1.6" transform="rotate(' + st[4] + ' ' + st[0] + ' ' + st[1] + ')"/>' +
              '<ellipse cx="' + (st[0] - 2) + '" cy="' + (st[1] - 1.2) + '" rx="' + (st[2] * 0.55) + '" ry="' + (st[3] * 0.45) +
              '" fill="#f1f5f9" opacity="0.72" transform="rotate(' + st[4] + ' ' + st[0] + ' ' + st[1] + ')"/>';
          }).join("") +
        '</g>'
      : '';

    /* Upgrade 2: Koi Pond — shimmering blue-teal meadow pond with lily pads, ripples & 2 koi */
    var koiPondSvg = hasKoi
      ? '<g class="pan-upgrade-koi" transform="translate(868, 238)">' +
          '<ellipse cx="86" cy="54" rx="84" ry="38" fill="#5b7f5a" opacity="0.45"/>' +
          '<ellipse cx="84" cy="50" rx="78" ry="34" fill="url(#koi_' + uid + ')" stroke="#4c736b" stroke-width="3"/>' +
          '<ellipse cx="76" cy="46" rx="58" ry="22" fill="none" stroke="#bae6fd" stroke-width="1.3" opacity="0.6" class="koi-ripple"/>' +
          '<ellipse cx="94" cy="54" rx="34" ry="12" fill="none" stroke="#e0f2fe" stroke-width="1.1" opacity="0.55" class="koi-ripple"/>' +
          /* Stepping stones rim */
          '<ellipse cx="22" cy="30" rx="11" ry="6" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>' +
          '<ellipse cx="144" cy="32" rx="12" ry="6.5" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>' +
          /* Lily pads + blossom */
          '<path d="M40 44 A11 7 0 1 1 36 39 L44 43 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.2"/>' +
          '<path d="M126 56 A12 8 0 1 1 122 50 L130 55 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.2"/>' +
          '<circle cx="128" cy="52" r="4" fill="#fbcfe8"/><circle cx="128" cy="52" r="1.6" fill="#fde047"/>' +
          /* 2 animated orange/white koi fish */
          '<g class="koi-fish-1">' +
            '<ellipse cx="68" cy="50" rx="10" ry="4.2" fill="#f97316"/>' +
            '<ellipse cx="66" cy="50" rx="4.5" ry="2.5" fill="#ffffff"/>' +
            '<polygon points="58,50 51,46 51,54" fill="#fb923c"/>' +
          '</g>' +
          '<g class="koi-fish-2">' +
            '<ellipse cx="104" cy="44" rx="8.5" ry="3.6" fill="#ffffff"/>' +
            '<ellipse cx="106" cy="44" rx="4" ry="2.2" fill="#ef4444"/>' +
            '<polygon points="112,44 118,40.5 118,47.5" fill="#fca5a5"/>' +
          '</g>' +
        '</g>'
      : '';

    /* Upgrade 4: Warm Campfire — stone-ring hearth near meadow edge with flickering flames */
    var campfireSvg = hasCamp
      ? '<g class="pan-upgrade-campfire" transform="translate(1010, 396)">' +
          '<ellipse cx="44" cy="44" rx="42" ry="18" fill="#181c1a" opacity="0.22"/>' +
          '<circle cx="44" cy="30" r="34" fill="#f59e0b" opacity="' + (mood === "dusk" ? "0.34" : "0.14") + '"/>' +
          /* Logs */
          '<rect x="24" y="34" width="40" height="7" rx="3" fill="#78350f" transform="rotate(14 44 37)"/>' +
          '<rect x="24" y="34" width="40" height="7" rx="3" fill="#5c280b" transform="rotate(-16 44 37)"/>' +
          /* Stone ring */
          '<ellipse cx="22" cy="42" rx="7" ry="4.5" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>' +
          '<ellipse cx="36" cy="47" rx="8" ry="4.8" fill="#cbd5e1" stroke="#475569" stroke-width="1.2"/>' +
          '<ellipse cx="52" cy="47" rx="8" ry="4.8" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>' +
          '<ellipse cx="66" cy="42" rx="7" ry="4.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.2"/>' +
          /* Flickering flames + rising sparks */
          '<g class="campfire-flame">' +
            '<path d="M44 6 Q58 24 52 38 Q44 33 36 38 Q30 24 44 6 Z" fill="#f97316"/>' +
            '<path d="M44 16 Q52 28 48 38 L40 38 Q36 28 44 16 Z" fill="#fde047"/>' +
          '</g>' +
          '<circle cx="38" cy="12" r="2" fill="#fde047" class="campfire-spark-1"/>' +
          '<circle cx="50" cy="8" r="1.8" fill="#fb923c" class="campfire-spark-2"/>' +
        '</g>'
      : '';

    /* Cozy Vermont Farmhouse (upper-left hillside, cleanly visible above raised garden beds) */
    var farmhouse =
      '<g class="pan-farmhouse" transform="translate(74, 70)">' +
        /* Dappled hillside contact shadow */
        '<ellipse cx="104" cy="120" rx="92" ry="15" fill="#2d4c26" opacity="0.32"/>' +
        /* Stone chimney + curling smoke wisps */
        '<rect x="136" y="10" width="22" height="56" rx="2" fill="#8b8b85" stroke="#52524c" stroke-width="1.8"/>' +
        '<line x1="136" y1="24" x2="158" y2="24" stroke="#696963" stroke-width="1.3"/>' +
        '<line x1="136" y1="36" x2="158" y2="36" stroke="#696963" stroke-width="1.3"/>' +
        '<rect x="133" y="6" width="28" height="6" rx="2" fill="#6b6b64"/>' +
        '<g class="chimney-smoke">' +
          '<circle cx="148" cy="-4" r="7" fill="#ffffff" opacity="0.55" class="smoke-puff smoke-puff--1"/>' +
          '<circle cx="158" cy="-18" r="9.5" fill="#ffffff" opacity="0.42" class="smoke-puff smoke-puff--2"/>' +
          '<circle cx="171" cy="-34" r="12" fill="#ffffff" opacity="0.28" class="smoke-puff smoke-puff--3"/>' +
        '</g>' +
        /* Warm cream clapboard main walls */
        '<rect x="34" y="54" width="132" height="64" rx="2" fill="#f7eed9" stroke="#5e4b35" stroke-width="2"/>' +
        '<line x1="34" y1="68" x2="166" y2="68" stroke="#e2d4b5" stroke-width="1.2"/>' +
        '<line x1="34" y1="82" x2="166" y2="82" stroke="#e2d4b5" stroke-width="1.2"/>' +
        '<line x1="34" y1="96" x2="166" y2="96" stroke="#e2d4b5" stroke-width="1.2"/>' +
        '<line x1="34" y1="110" x2="166" y2="110" stroke="#e2d4b5" stroke-width="1.2"/>' +
        /* Timber corner trim */
        '<rect x="34" y="54" width="6" height="64" fill="#8b623f"/>' +
        '<rect x="160" y="54" width="6" height="64" fill="#8b623f"/>' +
        /* Pitched cedar-shingle roof */
        '<polygon points="18,58 100,14 182,58" fill="#8f4d31" stroke="#4e2615" stroke-width="2.2"/>' +
        '<line x1="38" y1="46" x2="162" y2="46" stroke="#723a22" stroke-width="1.5" opacity="0.7"/>' +
        '<line x1="58" y1="35" x2="142" y2="35" stroke="#723a22" stroke-width="1.5" opacity="0.7"/>' +
        '<line x1="76" y1="25" x2="124" y2="25" stroke="#723a22" stroke-width="1.5" opacity="0.7"/>' +
        /* Cozy porch + front door */
        '<polygon points="104,88 158,88 164,96 98,96" fill="#723a22"/>' +
        '<rect x="116" y="88" width="24" height="30" rx="2" fill="#784222" stroke="#4e2615" stroke-width="1.6"/>' +
        '<circle cx="135" cy="104" r="2" fill="#fde047"/>' +
        '<rect x="103" y="96" width="4" height="22" fill="#8b623f"/>' +
        '<rect x="153" y="96" width="4" height="22" fill="#8b623f"/>' +
        '<rect x="98" y="114" width="66" height="6" rx="2" fill="#a8794c"/>' +
        /* Paned cottage windows with warm reflection / dusk glow */
        '<rect x="52" y="70" width="28" height="24" rx="2" fill="' + pal.winFill + '" stroke="#5e4b35" stroke-width="2"/>' +
        '<rect x="52" y="70" width="28" height="24" rx="2" fill="#fde047" opacity="' + pal.winGlow + '"/>' +
        '<line x1="66" y1="70" x2="66" y2="94" stroke="#5e4b35" stroke-width="1.6"/>' +
        '<line x1="52" y1="82" x2="80" y2="82" stroke="#5e4b35" stroke-width="1.6"/>' +
        '<rect x="48" y="94" width="36" height="4" rx="1.5" fill="#185746"/>' +
        /* Attic gable window */
        '<circle cx="100" cy="40" r="8" fill="' + pal.winFill + '" stroke="#5e4b35" stroke-width="1.8"/>' +
        '<circle cx="100" cy="40" r="8" fill="#fde047" opacity="' + pal.winGlow + '"/>' +
        '<line x1="100" y1="32" x2="100" y2="48" stroke="#5e4b35" stroke-width="1.4"/>' +
        '<line x1="92" y1="40" x2="108" y2="40" stroke="#5e4b35" stroke-width="1.4"/>' +
      '</g>';

    /* Upgrade 5: Reading Treehouse nestled in the Vermont Maple tree */
    var treehouseSvg = hasTreehouse
      ? '<g class="pan-upgrade-treehouse">' +
          /* Rope ladder hanging down */
          '<line x1="296" y1="118" x2="296" y2="172" stroke="#a16207" stroke-width="2"/>' +
          '<line x1="308" y1="118" x2="308" y2="172" stroke="#a16207" stroke-width="2"/>' +
          '<line x1="296" y1="128" x2="308" y2="128" stroke="#d97706" stroke-width="2"/>' +
          '<line x1="296" y1="140" x2="308" y2="140" stroke="#d97706" stroke-width="2"/>' +
          '<line x1="296" y1="152" x2="308" y2="152" stroke="#d97706" stroke-width="2"/>' +
          '<line x1="296" y1="164" x2="308" y2="164" stroke="#d97706" stroke-width="2"/>' +
          /* Wooden deck & cozy cabin */
          '<rect x="284" y="108" width="56" height="8" rx="2" fill="#8b5a2b" stroke="#4a2e16" stroke-width="1.6"/>' +
          '<rect x="292" y="82" width="40" height="27" rx="2" fill="#d9a05b" stroke="#5c3614" stroke-width="1.6"/>' +
          '<polygon points="284,84 312,64 340,84" fill="#7c3d1e" stroke="#4a200d" stroke-width="1.8"/>' +
          '<rect x="305" y="89" width="14" height="12" rx="1.5" fill="#fef08a" stroke="#5c3614" stroke-width="1.4"/>' +
          /* Glowing study lantern */
          '<circle cx="287" cy="104" r="5" fill="#fde047" opacity="0.65"/>' +
          '<circle cx="287" cy="104" r="2.6" fill="#fef9c3"/>' +
        '</g>'
      : '';

    /* Large Swaying Vermont Maple Tree beside the farmhouse (leans with --wind-tilt!) */
    var mapleTree =
      '<g class="pan-maple-tree">' +
        /* Dappled tree shade on grass */
        '<ellipse cx="336" cy="200" rx="76" ry="16" fill="#2c4e24" opacity="0.28"/>' +
        /* Sturdy trunk & roots */
        '<path d="M322 198 Q326 162 324 126 L342 126 Q340 162 352 198 Z" fill="#6b4426" stroke="#402613" stroke-width="2"/>' +
        '<path d="M332 138 L304 116 M334 132 L362 112" stroke="#6b4426" stroke-width="6" stroke-linecap="round"/>' +
        /* Layered wind-responsive foliage clusters */
        '<g class="wind-sway-canopy">' +
          '<circle cx="300" cy="102" r="36" fill="#4f8b42"/>' +
          '<circle cx="364" cy="102" r="34" fill="#529144"/>' +
          '<circle cx="332" cy="72" r="42" fill="#65a84e"/>' +
          '<circle cx="308" cy="78" r="28" fill="#82bd5a"/>' +
          '<circle cx="354" cy="80" r="26" fill="#d97724" opacity="0.72"/>' +
          '<circle cx="326" cy="56" r="24" fill="#9bd16a" opacity="0.88"/>' +
          '<circle cx="342" cy="68" r="18" fill="#f59e0b" opacity="0.68"/>' +
          treehouseSvg +
        '</g>' +
      '</g>';

    /* Layered swaying grass tufts & wildflower clusters (clover, daisies, buttercups) */
    var tuftCoords = [
      [56, 294], [148, 274], [434, 274], [526, 286], [640, 268], [768, 292],
      [940, 396], [1110, 336], [620, 466], [760, 494], [912, 502], [1132, 496],
      [82, 498], [462, 506]
    ];
    var grassTufts = tuftCoords.map(function (pt, idx) {
      var col = idx % 2 === 0 ? "#487f39" : "#568f43";
      return '<g transform="translate(' + pt[0] + ',' + pt[1] + ')">' +
        '<g class="wind-sway-tuft">' +
          '<path d="M0 0 Q-5 -10 -9 -16 M0 0 Q0 -12 2 -19 M0 0 Q6 -9 10 -15" stroke="' + col + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
        '</g>' +
      '</g>';
    }).join("");

    var flowerCoords = [
      [112, 282, "#ffffff", "#facc15"], [484, 296, "#fde047", "#ca8a04"],
      [602, 292, "#ffffff", "#f59e0b"], [724, 326, "#fde047", "#b45309"],
      [818, 368, "#fbcfe8", "#db2777"], [652, 488, "#ffffff", "#facc15"],
      [856, 484, "#fde047", "#ca8a04"], [1072, 368, "#ffffff", "#f59e0b"],
      [982, 514, "#fbcfe8", "#db2777"], [508, 468, "#fde047", "#b45309"]
    ];
    var wildflowers = flowerCoords.map(function (fl) {
      return '<g transform="translate(' + fl[0] + ',' + fl[1] + ')">' +
        '<g class="wind-sway-tuft">' +
          '<line x1="0" y1="0" x2="0" y2="-11" stroke="#3f7531" stroke-width="1.8"/>' +
          '<circle cx="-3" cy="-12" r="2.7" fill="' + fl[2] + '"/>' +
          '<circle cx="3" cy="-12" r="2.7" fill="' + fl[2] + '"/>' +
          '<circle cx="0" cy="-15" r="2.7" fill="' + fl[2] + '"/>' +
          '<circle cx="0" cy="-9.5" r="2.7" fill="' + fl[2] + '"/>' +
          '<circle cx="0" cy="-12" r="2.1" fill="' + fl[3] + '"/>' +
        '</g>' +
      '</g>';
    }).join("");

    return '<svg class="farm-panorama-svg" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMin meet" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="sky_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + pal.sky0 + '"/>' +
          '<stop offset="56%" stop-color="' + pal.sky1 + '"/>' +
          '<stop offset="100%" stop-color="' + pal.sky2 + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="gnd_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + pal.gnd0 + '"/>' +
          '<stop offset="48%" stop-color="' + pal.gnd1 + '"/>' +
          '<stop offset="88%" stop-color="' + pal.gnd2 + '"/>' +
          '<stop offset="100%" stop-color="' + pal.gnd2 + '"/>' +
        '</linearGradient>' +
        '<linearGradient id="beam_' + uid + '" x1="0" y1="0" x2="0.4" y2="1">' +
          '<stop offset="0%" stop-color="#fff8cc" stop-opacity="0.9"/>' +
          '<stop offset="100%" stop-color="#fff8cc" stop-opacity="0"/>' +
        '</linearGradient>' +
        '<radialGradient id="koi_' + uid + '" cx="45%" cy="40%" r="65%">' +
          '<stop offset="0%" stop-color="#67e8f9"/><stop offset="55%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#0c4a6e"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<rect width="1200" height="240" fill="url(#sky_' + uid + ')"/>' +
      duskStars +
      clouds +
      mountainsAndHills +
      '<rect y="540" width="1200" height="60" fill="' + pal.gnd2 + '"/>' +
      sunbeams +
      gardenPath +
      stonePathSvg +
      koiPondSvg +
      farmhouse +
      mapleTree +
      grassTufts +
      wildflowers +
      campfireSvg +
    '</svg>';
  }

  /* ========================================================================
     PROMPT 24: BESPOKE MULTI-LAYERED SVGs FOR SOIL BEDS, LOCKED WILDFLOWER
     PLOTS & ALL 6 CROPS ACROSS EVERY GROWTH STAGE + PARCHED WILTED STATE
     ======================================================================== */
  function renderTilledSoilBedSvg(watered) {
    var earthDark = watered ? "#4a2f1d" : "#6c482d";
    var earthMid = watered ? "#5c3b24" : "#805738";
    var furrow = watered ? "#382214" : "#563720";
    return '<svg viewBox="0 0 110 88" width="90" height="72" aria-hidden="true">' +
      /* Recessed soil bed with bevel shadow */
      '<rect x="6" y="22" width="98" height="58" rx="14" fill="' + earthDark + '" stroke="#422817" stroke-width="2"/>' +
      '<rect x="10" y="26" width="90" height="50" rx="11" fill="' + earthMid + '"/>' +
      /* Curved dark-earth tilled furrows */
      '<path d="M18 39 Q55 33 92 39" stroke="' + furrow + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M16 52 Q55 46 94 52" stroke="' + furrow + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M18 65 Q55 59 92 65" stroke="' + furrow + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      /* Subtle soil clods & pebbles */
      '<circle cx="28" cy="45" r="2.2" fill="#a0744f" opacity="0.75"/>' +
      '<circle cx="76" cy="43" r="2.6" fill="#4a2e1a" opacity="0.65"/>' +
      '<ellipse cx="64" cy="58" rx="3.4" ry="2" fill="#9c7250" opacity="0.7"/>' +
      '<circle cx="36" cy="69" r="2" fill="#3f2716" opacity="0.6"/>' +
    '</svg>';
  }

  function renderLockedMeadowPatchSvg() {
    return '<svg viewBox="0 0 110 88" width="88" height="70" aria-hidden="true">' +
      /* Overgrown wildflower meadow patch */
      '<ellipse cx="55" cy="64" rx="46" ry="18" fill="#6aa056" opacity="0.7"/>' +
      '<path d="M22 66 Q18 52 14 46 M26 66 Q26 50 30 44 M78 68 Q74 52 70 46 M84 68 Q88 52 94 48 M46 72 Q44 58 40 52" stroke="#3c6e2f" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      /* Tiny wildflowers */
      '<circle cx="20" cy="46" r="4" fill="#ffffff"/><circle cx="20" cy="46" r="1.8" fill="#facc15"/>' +
      '<circle cx="88" cy="49" r="3.8" fill="#fde047"/><circle cx="88" cy="49" r="1.6" fill="#ca8a04"/>' +
      '<circle cx="36" cy="56" r="3.4" fill="#fbcfe8"/><circle cx="36" cy="56" r="1.4" fill="#db2777"/>' +
      /* Rustic wooden signpost + lock emblem */
      '<rect x="52" y="28" width="6" height="40" rx="2" fill="#784421" stroke="#42220d" stroke-width="1.4"/>' +
      '<rect x="34" y="20" width="42" height="22" rx="4" fill="#c78d4e" stroke="#5c3614" stroke-width="1.8"/>' +
      '<path d="M51 31 V27 A4 4 0 0 1 59 27 V31" fill="none" stroke="#42220d" stroke-width="2"/>' +
      '<rect x="49" y="30" width="12" height="9" rx="2" fill="#fde047" stroke="#5c3614" stroke-width="1.5"/>' +
    '</svg>';
  }

  function renderCropSvg(cropId, stage, wilting, size) {
    var w = size || 84;
    var h = Math.round(w * 0.8);
    if (!cropId || stage <= 0) {
      return renderTilledSoilBedSvg(false);
    }

    var uid = "crp" + (++uidCounter);
    var soil =
      '<ellipse cx="55" cy="74" rx="40" ry="12" fill="#5e3d24"/>' +
      '<ellipse cx="55" cy="72" rx="34" ry="9" fill="#785032"/>' +
      '<path d="M28 73 Q55 68 82 73" stroke="#492d19" stroke-width="2" fill="none"/>';

    if (stage === 1) {
      /* Stage 1: Seeded Mound + tiny emerging shoot */
      var seedCol = { sunberry: "#be123c", wheat: "#d97706", mooncarrot: "#7c3aed", maple: "#c2410c", honeycrisp: "#dc2626", starfruit: "#ca8a04" }[cropId] || "#a16207";
      var leafC = wilting ? "#9c8f5c" : "#22c55e";
      return '<svg viewBox="0 0 110 88" width="' + w + '" height="' + h + '" aria-hidden="true">' +
        soil +
        '<g' + (wilting ? ' transform="rotate(14 55 70)" opacity="0.75"' : '') + '>' +
          '<ellipse cx="55" cy="68" rx="16" ry="7" fill="#4f331d"/>' +
          '<ellipse cx="47" cy="65" rx="4.5" ry="3" fill="' + seedCol + '" stroke="#3b1d0b" stroke-width="1.1"/>' +
          '<ellipse cx="62" cy="66" rx="4.2" ry="2.8" fill="' + seedCol + '" stroke="#3b1d0b" stroke-width="1.1"/>' +
          '<path d="M55 66 Q54 52 57 46" stroke="' + leafC + '" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
          '<path d="M56 50 Q46 44 44 50 Q50 55 56 52 Z" fill="' + leafC + '"/>' +
          '<path d="M56 49 Q66 43 68 49 Q62 54 56 51 Z" fill="' + (wilting ? "#b09e66" : "#4ade80") + '"/>' +
        '</g>' +
      '</svg>';
    }

    if (stage === 2) {
      /* Stage 2: Leafy Sprout / Near-Ripe Bud (with gentle golden glow unless parched/wilted!) */
      var budCols = {
        sunberry: { bud: "#f43f5e", leaf: "#16a34a" },
        wheat: { bud: "#f59e0b", leaf: "#65a30d" },
        mooncarrot: { bud: "#a855f7", leaf: "#0d9488" },
        maple: { bud: "#ea580c", leaf: "#d97706" },
        honeycrisp: { bud: "#ef4444", leaf: "#15803d" },
        starfruit: { bud: "#facc15", leaf: "#0284c7" }
      }[cropId] || { bud: "#16a34a", leaf: "#15803d" };
      var lCol = wilting ? "#9c8d58" : budCols.leaf;
      var bCol = wilting ? "#a38756" : budCols.bud;
      return '<svg viewBox="0 0 110 88" width="' + w + '" height="' + h + '" aria-hidden="true">' +
        (wilting ? '' : '<circle cx="55" cy="40" r="24" fill="#fde047" opacity="0.22"/>') +
        soil +
        '<g class="' + (wilting ? '' : 'wind-sway-crop') + '"' + (wilting ? ' transform="rotate(18 55 72)" opacity="0.78"' : '') + '>' +
          '<path d="M55 70 Q53 50 55 34" stroke="' + lCol + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
          '<path d="M55 58 Q30 46 28 58 Q38 68 55 61 Z" fill="' + lCol + '" stroke="#14532d" stroke-width="1.2"/>' +
          '<path d="M55 54 Q80 42 82 54 Q72 64 55 57 Z" fill="' + lCol + '" stroke="#14532d" stroke-width="1.2"/>' +
          '<path d="M55 44 Q38 30 35 40 Q43 48 55 46 Z" fill="' + (wilting ? "#b5a468" : "#4ade80") + '"/>' +
          '<path d="M55 42 Q72 28 75 38 Q67 46 55 44 Z" fill="' + (wilting ? "#b5a468" : "#4ade80") + '"/>' +
          '<circle cx="55" cy="31" r="9.5" fill="' + bCol + '" stroke="#3b1d0b" stroke-width="1.5"/>' +
          '<circle cx="52" cy="28" r="2.6" fill="#ffffff" opacity="0.5"/>' +
        '</g>' +
      '</svg>';
    }

    /* Stage 3: Bespoke Lush Ripe Harvest Artwork for all 6 Crops! */
    var ripeBody = "";
    if (cropId === "sunberry") {
      ripeBody =
        '<defs><radialGradient id="sb_' + uid + '" cx="35%" cy="30%"><stop offset="0%" stop-color="#fda4af"/><stop offset="55%" stop-color="#e11d48"/><stop offset="100%" stop-color="#9f1239"/></radialGradient></defs>' +
        '<path d="M55 70 L55 42" stroke="#15803d" stroke-width="4.2"/>' +
        '<path d="M55 60 Q28 46 25 60 Q38 70 55 62 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.3"/>' +
        '<path d="M55 58 Q82 44 85 58 Q72 68 55 60 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.3"/>' +
        '<circle cx="40" cy="41" r="13" fill="url(#sb_' + uid + ')" stroke="#4c0519" stroke-width="1.6"/>' +
        '<circle cx="70" cy="43" r="12.5" fill="url(#sb_' + uid + ')" stroke="#4c0519" stroke-width="1.6"/>' +
        '<circle cx="55" cy="27" r="14" fill="url(#sb_' + uid + ')" stroke="#4c0519" stroke-width="1.6"/>' +
        '<circle cx="50" cy="22" r="3.4" fill="#fff1f2" opacity="0.8"/>' +
        '<circle cx="36" cy="37" r="2.6" fill="#fff1f2" opacity="0.72"/>';
    } else if (cropId === "wheat") {
      ripeBody =
        '<defs><linearGradient id="wh_' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="100%" stop-color="#d97706"/></linearGradient></defs>' +
        '<path d="M40 70 Q36 46 34 26 M55 70 L55 18 M70 70 Q74 46 76 26" stroke="#a16207" stroke-width="3" fill="none"/>' +
        '<ellipse cx="34" cy="29" rx="7.5" ry="15" fill="url(#wh_' + uid + ')" stroke="#854d0e" stroke-width="1.4" transform="rotate(-14 34 29)"/>' +
        '<ellipse cx="55" cy="23" rx="8.5" ry="18" fill="url(#wh_' + uid + ')" stroke="#854d0e" stroke-width="1.5"/>' +
        '<ellipse cx="76" cy="29" rx="7.5" ry="15" fill="url(#wh_' + uid + ')" stroke="#854d0e" stroke-width="1.4" transform="rotate(14 76 29)"/>' +
        '<rect x="36" y="54" width="38" height="6" rx="3" fill="#b45309"/>';
    } else if (cropId === "mooncarrot") {
      ripeBody =
        '<defs><linearGradient id="mc_' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c084fc"/><stop offset="55%" stop-color="#7c3aed"/><stop offset="100%" stop-color="#4c1d95"/></linearGradient></defs>' +
        '<path d="M55 36 Q38 14 28 22 M55 36 Q55 10 55 18 M55 36 Q72 14 82 22" stroke="#0d9488" stroke-width="4.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M39 36 Q55 30 71 36 L58 74 Q55 78 52 74 Z" fill="url(#mc_' + uid + ')" stroke="#3b0764" stroke-width="1.8"/>' +
        '<path d="M46 46 L58 44 M49 56 L58 55" stroke="#e9d5ff" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>';
    } else if (cropId === "maple") {
      ripeBody =
        '<defs><linearGradient id="mp_' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="55%" stop-color="#ea580c"/><stop offset="100%" stop-color="#9a3412"/></linearGradient></defs>' +
        '<rect x="50" y="48" width="10" height="24" rx="3" fill="#78350f" stroke="#451a03" stroke-width="1.4"/>' +
        '<path d="M55 10 L63 26 L82 22 L70 38 L80 50 L55 46 L30 50 L40 38 L28 22 L47 26 Z" fill="url(#mp_' + uid + ')" stroke="#7c2d12" stroke-width="1.8"/>' +
        '<path d="M55 18 L55 44 M55 32 L40 28 M55 32 L70 28" stroke="#fef3c7" stroke-width="1.5" opacity="0.7"/>';
    } else if (cropId === "honeycrisp") {
      ripeBody =
        '<defs><radialGradient id="hc_' + uid + '" cx="35%" cy="30%"><stop offset="0%" stop-color="#fde047"/><stop offset="48%" stop-color="#ef4444"/><stop offset="100%" stop-color="#991b1b"/></radialGradient></defs>' +
        '<path d="M55 24 Q58 14 64 12" stroke="#78350f" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M58 18 Q72 10 76 20 Q66 26 58 21 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.3"/>' +
        '<path d="M55 26 C36 22 26 38 30 56 C33 70 46 74 55 68 C64 74 77 70 80 56 C84 38 74 22 55 26 Z" fill="url(#hc_' + uid + ')" stroke="#7f1d1d" stroke-width="1.8"/>' +
        '<ellipse cx="42" cy="39" rx="5" ry="9" fill="#ffffff" opacity="0.38" transform="rotate(-18 42 39)"/>';
    } else {
      /* Starfruit */
      ripeBody =
        '<defs><radialGradient id="sf_' + uid + '" cx="40%" cy="35%"><stop offset="0%" stop-color="#fef9c3"/><stop offset="60%" stop-color="#facc15"/><stop offset="100%" stop-color="#ca8a04"/></radialGradient></defs>' +
        '<path d="M55 70 L55 54" stroke="#0284c7" stroke-width="4"/>' +
        '<path d="M55 12 L64 34 L88 36 L70 51 L75 74 L55 61 L35 74 L40 51 L22 36 L46 34 Z" fill="url(#sf_' + uid + ')" stroke="#854d0e" stroke-width="1.8"/>' +
        star(55, 42, 11, "#ffffff", 0.72);
    }

    return '<svg viewBox="0 0 110 88" width="' + w + '" height="' + h + '" aria-hidden="true">' +
      (size && size < 60 ? '' : soil) +
      ripeBody +
      star(20, 18, 5, "#fde047", 0.96) +
      star(90, 20, 4.5, "#fef08a", 0.92) +
    '</svg>';
  }

  /* Detailed Illustrated Thumbnail Icons for the 5 Farm Land Upgrade Cards */
  function renderUpgradeIconSvg(upgradeId, size) {
    var s = size || 52;
    if (upgradeId === "stone-path") {
      return '<svg viewBox="0 0 64 52" width="' + s + '" height="' + Math.round(s * 0.8) + '" aria-hidden="true">' +
        '<rect width="64" height="52" rx="10" fill="#d9f0d2"/>' +
        '<ellipse cx="18" cy="38" rx="11" ry="6" fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>' +
        '<ellipse cx="34" cy="27" rx="12" ry="6.5" fill="#e2e8f0" stroke="#475569" stroke-width="1.6"/>' +
        '<ellipse cx="48" cy="15" rx="10" ry="5.5" fill="#cbd5e1" stroke="#475569" stroke-width="1.6"/>' +
      '</svg>';
    }
    if (upgradeId === "koi-pond") {
      return '<svg viewBox="0 0 64 52" width="' + s + '" height="' + Math.round(s * 0.8) + '" aria-hidden="true">' +
        '<rect width="64" height="52" rx="10" fill="#d9f0d2"/>' +
        '<ellipse cx="32" cy="28" rx="25" ry="15" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>' +
        '<ellipse cx="24" cy="27" rx="7" ry="3.2" fill="#f97316"/>' +
        '<circle cx="44" cy="30" r="6" fill="#22c55e"/><circle cx="44" cy="29" r="2.2" fill="#fbcfe8"/>' +
      '</svg>';
    }
    if (upgradeId === "greenhouse") {
      return '<svg viewBox="0 0 64 52" width="' + s + '" height="' + Math.round(s * 0.8) + '" aria-hidden="true">' +
        '<rect width="64" height="52" rx="10" fill="#e0f2fe"/>' +
        '<path d="M10 42 V24 A22 18 0 0 1 54 24 V42 Z" fill="#bae6fd" opacity="0.85" stroke="#0284c7" stroke-width="2.2"/>' +
        '<line x1="22" y1="10" x2="22" y2="42" stroke="#0284c7" stroke-width="1.4"/>' +
        '<line x1="42" y1="10" x2="42" y2="42" stroke="#0284c7" stroke-width="1.4"/>' +
        '<line x1="10" y1="26" x2="54" y2="26" stroke="#0284c7" stroke-width="1.4"/>' +
        '<circle cx="32" cy="36" r="5" fill="#16a34a"/>' +
      '</svg>';
    }
    if (upgradeId === "campfire") {
      return '<svg viewBox="0 0 64 52" width="' + s + '" height="' + Math.round(s * 0.8) + '" aria-hidden="true">' +
        '<rect width="64" height="52" rx="10" fill="#fef3c7"/>' +
        '<rect x="16" y="34" width="32" height="7" rx="3" fill="#78350f"/>' +
        '<path d="M32 8 Q44 22 39 36 Q32 31 25 36 Q20 22 32 8 Z" fill="#f97316"/>' +
        '<path d="M32 18 Q38 26 35 36 L29 36 Q26 26 32 18 Z" fill="#fde047"/>' +
      '</svg>';
    }
    /* Reading Treehouse */
    return '<svg viewBox="0 0 64 52" width="' + s + '" height="' + Math.round(s * 0.8) + '" aria-hidden="true">' +
      '<rect width="64" height="52" rx="10" fill="#dcfce7"/>' +
      '<rect x="27" y="28" width="10" height="20" fill="#78350f"/>' +
      '<circle cx="20" cy="24" r="13" fill="#4f8b42"/><circle cx="44" cy="24" r="13" fill="#65a84e"/>' +
      '<rect x="20" y="18" width="24" height="16" rx="2" fill="#d9a05b" stroke="#5c3614" stroke-width="1.6"/>' +
      '<polygon points="16,19 32,7 48,19" fill="#8f4d31" stroke="#4e2615" stroke-width="1.6"/>' +
      '<rect x="28" y="23" width="8" height="7" fill="#fef08a"/>' +
    '</svg>';
  }

  /* Arched Translucent Glass Conservatory Roof Dome arching cleanly over the Garden Beds (Mini Greenhouse upgrade) */
  function renderGreenhouseArchSvg() {
    var uid = "gh" + (++uidCounter);
    return '<svg class="farm-greenhouse-arch" viewBox="0 0 420 74" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="ghGlass_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.72"/>' +
          '<stop offset="65%" stop-color="#bae6fd" stop-opacity="0.46"/>' +
          '<stop offset="100%" stop-color="#7dd3fc" stop-opacity="0.28"/>' +
        '</linearGradient>' +
        '<linearGradient id="ghGlint_' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.78"/>' +
          '<stop offset="100%" stop-color="#ffffff" stop-opacity="0.06"/>' +
        '</linearGradient>' +
      '</defs>' +
      /* Translucent arched conservatory roof shell resting neatly on top of the timber frame */
      '<path d="M8 72 C14 18, 92 8, 210 8 C328 8, 406 18, 412 72 Z" fill="url(#ghGlass_' + uid + ')" stroke="#f0f9ff" stroke-width="3.5"/>' +
      '<path d="M8 72 C14 18, 92 8, 210 8 C328 8, 406 18, 412 72 Z" fill="none" stroke="#0284c7" stroke-width="2" opacity="0.82"/>' +
      /* Curved structural ribs & purlin bar */
      '<path d="M98 72 Q122 22 210 8 M156 72 Q172 24 210 8 M210 72 V8 M264 72 Q248 24 210 8 M322 72 Q298 22 210 8" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.78"/>' +
      '<path d="M22 44 Q210 24 398 44" fill="none" stroke="#e0f2fe" stroke-width="2" opacity="0.85"/>' +
      /* Diagonal sunlit glass glints */
      '<polygon points="48,68 92,16 130,14 82,68" fill="url(#ghGlint_' + uid + ')"/>' +
      '<polygon points="244,12 276,16 248,68 218,68" fill="url(#ghGlint_' + uid + ')" opacity="0.75"/>' +
      /* Decorative greenhouse ridge finial */
      '<circle cx="210" cy="8" r="5" fill="#fde047" stroke="#0369a1" stroke-width="1.6"/>' +
      '<rect x="4" y="68" width="412" height="6" rx="3" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.4"/>' +
    '</svg>';
  }

  /* Detailed SVGs for Placed Meadow Props (with soft grounded contact shadow) */
  function renderPropSvg(propId) {
    var shadow = '<ellipse cx="36" cy="52" rx="26" ry="6" fill="#183018" opacity="0.24"/>';
    if (propId === "yarnball") {
      return '<svg viewBox="0 0 72 60" width="66" height="54" aria-hidden="true">' + shadow +
        '<circle cx="34" cy="32" r="19" fill="#db2777" stroke="#831843" stroke-width="2"/>' +
        '<path d="M19 28 Q34 17 49 30 M19 38 Q34 27 49 38 M28 14 Q38 32 30 49" stroke="#fbcfe8" stroke-width="2" fill="none"/>' +
        '<path d="M50 42 Q61 48 64 38" stroke="#db2777" stroke-width="2.8" fill="none" stroke-linecap="round"/>' +
      '</svg>';
    }
    if (propId === "pondprop") {
      return '<svg viewBox="0 0 72 60" width="66" height="54" aria-hidden="true">' + shadow +
        '<ellipse cx="36" cy="36" rx="28" ry="15" fill="#38bdf8" stroke="#0369a1" stroke-width="2.2"/>' +
        '<ellipse cx="28" cy="34" rx="7.5" ry="3.8" fill="#f97316"/>' +
        '<circle cx="48" cy="38" r="5.5" fill="#22c55e"/><circle cx="48" cy="37" r="2" fill="#fbcfe8"/>' +
      '</svg>';
    }
    if (propId === "bookshelf") {
      return '<svg viewBox="0 0 72 60" width="66" height="54" aria-hidden="true">' + shadow +
        '<rect x="14" y="10" width="44" height="40" rx="4" fill="#92400e" stroke="#451a03" stroke-width="2"/>' +
        '<rect x="18" y="15" width="36" height="14" fill="#5c280b"/>' +
        '<rect x="20" y="17" width="6" height="12" fill="#ef4444"/>' +
        '<rect x="27" y="16" width="7" height="13" fill="#3b82f6"/>' +
        '<rect x="35" y="18" width="6" height="11" fill="#eab308"/>' +
        '<rect x="42" y="16" width="8" height="13" fill="#10b981"/>' +
        '<rect x="18" y="33" width="36" height="13" fill="#5c280b"/>' +
        '<rect x="21" y="35" width="12" height="11" fill="#a855f7"/>' +
        '<rect x="35" y="36" width="14" height="10" fill="#f97316"/>' +
      '</svg>';
    }
    if (propId === "campfire" || propId === "fireflyjar") {
      return '<svg viewBox="0 0 72 60" width="66" height="54" aria-hidden="true">' + shadow +
        '<rect x="16" y="38" width="40" height="9" rx="4" fill="#78350f" stroke="#451a03" stroke-width="1.6"/>' +
        '<path d="M36 10 Q48 26 42 40 Q36 35 30 40 Q24 26 36 10 Z" fill="#f97316"/>' +
        '<path d="M36 20 Q42 30 38 40 L34 40 Q30 30 36 20 Z" fill="#fde047"/>' +
      '</svg>';
    }
    /* Cozy Hammock */
    return '<svg viewBox="0 0 72 60" width="66" height="54" aria-hidden="true">' + shadow +
      '<rect x="9" y="14" width="6" height="36" rx="2.5" fill="#78350f" stroke="#451a03" stroke-width="1.4"/>' +
      '<rect x="57" y="14" width="6" height="36" rx="2.5" fill="#78350f" stroke="#451a03" stroke-width="1.4"/>' +
      '<path d="M14 22 Q36 44 58 22 Q36 36 14 22 Z" fill="#f59e0b" stroke="#92400e" stroke-width="1.8"/>' +
      '<path d="M22 28 Q36 38 50 28" stroke="#fef3c7" stroke-width="2" fill="none"/>' +
    '</svg>';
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
    renderPanoramaBackdropSvg: renderPanoramaBackdropSvg,
    renderGreenhouseArchSvg: renderGreenhouseArchSvg,
    renderTilledSoilBedSvg: renderTilledSoilBedSvg,
    renderLockedMeadowPatchSvg: renderLockedMeadowPatchSvg,
    renderCropSvg: renderCropSvg,
    renderUpgradeIconSvg: renderUpgradeIconSvg,
    renderPropSvg: renderPropSvg,
    renderBossSvg: renderBossSvg
  };
})();
