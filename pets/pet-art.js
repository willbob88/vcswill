/* ==========================================================================
   MYTHIC PET ARENA — FANTASTICAL POKÉMON-STYLE SVG CREATURE RENDERER
   Cel-shaded gradients, expressive creature eyes, elemental particles,
   dramatic 4-stage evolutions, dynamic palettes, headgear, relics & realms.
   ========================================================================== */
window.PET_ART = (function () {
  "use strict";

  var renderCounter = 0;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /* Shift a #RRGGBB hex color lighter (+pct) or darker (-pct) for cel-shading */
  function shadeHex(hex, pct) {
    if (!hex || hex.charAt(0) !== "#" || hex.length !== 7) return hex || "#888888";
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    if (pct >= 0) {
      r = Math.round(r + (255 - r) * pct);
      g = Math.round(g + (255 - g) * pct);
      b = Math.round(b + (255 - b) * pct);
    } else {
      var f = 1 + pct;
      r = Math.round(r * f);
      g = Math.round(g * f);
      b = Math.round(b * f);
    }
    var toHex = function (n) {
      var s = clamp(n, 0, 255).toString(16);
      return s.length === 1 ? "0" + s : s;
    };
    return "#" + toHex(r) + toHex(g) + toHex(b);
  }

  function getPalette(paletteId) {
    var list = window.PET_DATA.cosmetics.palettes;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === paletteId) return list[i];
    }
    return list[0];
  }

  function getBackdrop(backdropId) {
    var list = window.PET_DATA.cosmetics.backdrops;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === backdropId) return list[i];
    }
    return list[0];
  }

  function getElementForSpecies(speciesId) {
    var list = window.PET_DATA.species || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === speciesId) {
        return (window.PET_DATA.elements && window.PET_DATA.elements[list[i].element]) || null;
      }
    }
    return null;
  }

  /* Expressive anime/creature eye pair with iris, pupil, brow & dual shine */
  function renderEyes(lx, rx, y, irisColor, opts) {
    opts = opts || {};
    var rw = opts.rw || 5.4;
    var rh = opts.rh || 6.4;
    var fierce = opts.fierce ? true : false;
    var irisLight = shadeHex(irisColor, 0.35);

    function oneEye(cx, isLeft) {
      var dir = isLeft ? 1 : -1;
      var brow = fierce
        ? '<path d="M' + (cx - rw * 1.15) + " " + (y - rh * 0.7 - dir * 1.5) +
          " Q" + cx + " " + (y - rh * 1.1) + " " + (cx + rw * 1.15) + " " + (y - rh * 0.7 + dir * 2.2) +
          '" stroke="#141C24" stroke-width="2.4" stroke-linecap="round" fill="none"/>'
        : '<path d="M' + (cx - rw * 1.05) + " " + (y - rh * 0.75) +
          " Q" + cx + " " + (y - rh * 1.2) + " " + (cx + rw * 1.05) + " " + (y - rh * 0.75) +
          '" stroke="#141C24" stroke-width="2.1" stroke-linecap="round" fill="none"/>';

      return (
        '<ellipse cx="' + cx + '" cy="' + y + '" rx="' + rw + '" ry="' + rh + '" fill="#141C24"/>' +
        '<ellipse cx="' + cx + '" cy="' + (y + 0.9) + '" rx="' + (rw * 0.74) + '" ry="' + (rh * 0.72) + '" fill="' + irisColor + '"/>' +
        '<ellipse cx="' + cx + '" cy="' + (y + 1.8) + '" rx="' + (rw * 0.56) + '" ry="' + (rh * 0.42) + '" fill="' + irisLight + '" opacity="0.75"/>' +
        '<ellipse cx="' + cx + '" cy="' + (y - 0.2) + '" rx="' + (rw * 0.44) + '" ry="' + (rh * 0.52) + '" fill="#141C24"/>' +
        '<circle cx="' + (cx - dir * 1.5) + '" cy="' + (y - 2.3) + '" r="2.1" fill="#FFFFFF"/>' +
        '<circle cx="' + (cx + dir * 1.7) + '" cy="' + (y + 2.2) + '" r="1.05" fill="#FFFFFF" opacity="0.9"/>' +
        brow
      );
    }

    return oneEye(lx, true) + oneEye(rx, false);
  }

  /* 4-point star sparkle helper */
  function sparkle(x, y, size, color, opacity) {
    var s = size || 5;
    var r = s * 0.34;
    return (
      '<path d="M' + x + " " + (y - s) +
      " L" + (x + r) + " " + (y - r) +
      " L" + (x + s) + " " + y +
      " L" + (x + r) + " " + (y + r) +
      " L" + x + " " + (y + s) +
      " L" + (x - r) + " " + (y + r) +
      " L" + (x - s) + " " + y +
      " L" + (x - r) + " " + (y - r) +
      ' Z" fill="' + (color || "#FFF5C0") + '" opacity="' + (opacity || 0.9) + '"/>'
    );
  }

  /* ------------------------------------------------------------------------
     FANTASTICAL REALM BACKDROPS
     ------------------------------------------------------------------------ */
  function renderBackdropLayer(backdrop, showBackdrop, uid, glowColor) {
    if (!showBackdrop) {
      return '<ellipse cx="100" cy="148" rx="56" ry="10" fill="#000000" opacity="0.28"/>';
    }

    var scene = "";
    if (backdrop.id === "observatory") {
      scene =
        '<circle cx="160" cy="34" r="19" fill="#FFF2BF" opacity="0.22"/>' +
        '<circle cx="164" cy="31" r="14" fill="' + backdrop.bg1 + '" opacity="0.85"/>' +
        '<ellipse cx="100" cy="84" rx="84" ry="26" fill="none" stroke="#85C7FF" stroke-width="1" stroke-dasharray="4 6" opacity="0.32" transform="rotate(-12 100 84)"/>' +
        sparkle(30, 28, 5, "#FFF3C4", 0.9) +
        sparkle(174, 62, 4, "#9ED8FF", 0.85) +
        '<circle cx="62" cy="22" r="1.4" fill="#FFF"/><circle cx="128" cy="18" r="1.8" fill="#FFF"/>' +
        '<circle cx="44" cy="64" r="1.2" fill="#9ED8FF"/><circle cx="144" cy="52" r="1.2" fill="#FFF"/>';
    } else if (backdrop.id === "library") {
      scene =
        '<polygon points="14,142 26,34 38,142" fill="#3D1F4F" opacity="0.65"/>' +
        '<polygon points="162,142 174,34 186,142" fill="#3D1F4F" opacity="0.65"/>' +
        '<polygon points="22,68 26,56 30,68 26,80" fill="#FF9ED8" opacity="0.55"/>' +
        '<polygon points="170,68 174,56 178,68 174,80" fill="#FF9ED8" opacity="0.55"/>' +
        sparkle(46, 36, 4.5, "#FFB3E6", 0.8) +
        sparkle(154, 30, 5.5, "#FFE08A", 0.85) +
        '<circle cx="84" cy="24" r="1.5" fill="#FFB3E6" opacity="0.8"/>';
    } else if (backdrop.id === "shrine") {
      scene =
        '<path d="M-4 140 L48 64 L102 140 Z" fill="#1C1024" opacity="0.6"/>' +
        '<path d="M92 140 L146 56 L204 140 Z" fill="#1C1024" opacity="0.52"/>' +
        '<rect x="52" y="76" width="96" height="5" rx="2.5" fill="#DF4C3A" opacity="0.55"/>' +
        '<rect x="64" y="88" width="72" height="3.5" rx="1.8" fill="#DF4C3A" opacity="0.45"/>' +
        '<rect x="68" y="80" width="6" height="58" fill="#8C2B25" opacity="0.48"/>' +
        '<rect x="126" y="80" width="6" height="58" fill="#8C2B25" opacity="0.48"/>' +
        '<circle cx="34" cy="46" r="3.5" fill="#6CF5D6" opacity="0.7"/>' +
        '<circle cx="168" cy="42" r="4" fill="#FF9E7A" opacity="0.75"/>' +
        sparkle(156, 26, 4, "#FFE08A", 0.8);
    } else if (backdrop.id === "oasis") {
      scene =
        '<circle cx="154" cy="38" r="24" fill="#FFD166" opacity="0.28"/>' +
        '<circle cx="154" cy="38" r="15" fill="#FFF0B3" opacity="0.35"/>' +
        '<polygon points="18,136 52,82 86,136" fill="#4A2E14" opacity="0.65"/>' +
        '<polygon points="122,136 160,72 198,136" fill="#3D2410" opacity="0.58"/>' +
        '<path d="M0 132 Q55 112 115 128 T200 124 L200 170 L0 170 Z" fill="#2A190B" opacity="0.6"/>' +
        sparkle(42, 42, 4.5, "#FFE08A", 0.85) +
        sparkle(178, 70, 3.8, "#FFE08A", 0.75);
    } else if (backdrop.id === "aether-rift") {
      scene =
        '<path d="M18 32 L34 52 L24 54 L40 82" stroke="#FFD84D" stroke-width="2.2" fill="none" opacity="0.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M178 24 L162 46 L172 48 L158 76" stroke="#7CEBFF" stroke-width="2.2" fill="none" opacity="0.65" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<ellipse cx="52" cy="42" rx="34" ry="12" fill="#FFFFFF" opacity="0.07"/>' +
        '<ellipse cx="150" cy="34" rx="38" ry="14" fill="#FFFFFF" opacity="0.08"/>' +
        sparkle(96, 20, 4.5, "#C4CCFF", 0.85) +
        sparkle(36, 98, 3.5, "#FFD84D", 0.8);
    } else {
      /* courtyard -> Bio Sanctuary */
      scene =
        '<circle cx="38" cy="36" r="18" fill="#6CF5C2" opacity="0.1"/>' +
        '<circle cx="164" cy="40" r="22" fill="#FFE08A" opacity="0.14"/>' +
        '<path d="M0 136 Q40 108 92 128 T200 120 L200 170 L0 170 Z" fill="#0D2C2B" opacity="0.55"/>' +
        '<circle cx="34" cy="62" r="2.6" fill="#8AF2C8" opacity="0.8"/>' +
        '<circle cx="168" cy="54" r="3" fill="#FFE08A" opacity="0.8"/>' +
        '<circle cx="150" cy="86" r="2" fill="#8AF2C8" opacity="0.7"/>' +
        sparkle(48, 28, 4.5, "#8AF2C8", 0.85);
    }

    return (
      '<rect width="200" height="170" rx="14" fill="url(#bg_' + uid + ')"/>' +
      scene +
      /* Glowing Pokémon-style arena dais beneath creature */
      '<ellipse cx="100" cy="147" rx="68" ry="14" fill="' + backdrop.floor + '" opacity="0.82"/>' +
      '<ellipse cx="100" cy="146" rx="54" ry="9" fill="none" stroke="' + glowColor + '" stroke-width="1.6" opacity="0.45"/>' +
      '<ellipse cx="100" cy="146" rx="38" ry="6" fill="' + glowColor + '" opacity="0.16"/>'
    );
  }

  /* ------------------------------------------------------------------------
     ELEMENTAL AURA & LEGENDARY HALO RING (Stages 2–4)
     ------------------------------------------------------------------------ */
  function renderAuraLayer(stage, p, uid, elemGlow) {
    var baseGlow = '<circle cx="100" cy="90" r="' + (stage >= 3 ? 62 : 48) + '" fill="url(#aura_' + uid + ')" opacity="' + (stage >= 3 ? 0.55 : 0.32) + '"/>';
    if (stage === 1) return baseGlow;
    if (stage === 2) {
      return (
        baseGlow +
        sparkle(36, 48, 4.5, elemGlow, 0.85) +
        sparkle(166, 52, 4, p.accent, 0.8)
      );
    }
    if (stage === 3) {
      return (
        baseGlow +
        '<circle cx="100" cy="88" r="60" fill="none" stroke="' + elemGlow + '" stroke-width="1.8" stroke-dasharray="7 6" opacity="0.55" class="svg-spin"/>' +
        sparkle(28, 44, 5.5, elemGlow, 0.9) +
        sparkle(172, 48, 5, "#FFFFFF", 0.9) +
        sparkle(166, 122, 4, p.accent, 0.8)
      );
    }
    /* Stage 4: Legendary Mega-Evolution Aura */
    return (
      baseGlow +
      '<circle cx="100" cy="88" r="66" fill="none" stroke="' + elemGlow + '" stroke-width="2.4" stroke-dasharray="10 5 2 5" opacity="0.8" class="svg-spin"/>' +
      '<circle cx="100" cy="88" r="54" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-dasharray="3 7" opacity="0.55" class="svg-spin-rev"/>' +
      sparkle(24, 38, 6.5, "#FFF5C0", 0.95) +
      sparkle(176, 42, 6, elemGlow, 0.95) +
      sparkle(30, 126, 4.5, elemGlow, 0.85) +
      sparkle(172, 124, 5, "#FFF5C0", 0.9)
    );
  }

  /* ========================================================================
     #001 CHRONOKIT -> SANDSPHINX -> AEONPHINX -> SOLARCHON (History / Chrono)
     ======================================================================== */
  function renderSphinx(stage, p, uid) {
    var bodyFill = "url(#body_" + uid + ")";
    var accentFill = "url(#acc_" + uid + ")";
    var dark = shadeHex(p.primary, -0.32);

    var wings = "";
    if (stage === 2) {
      wings =
        '<path d="M74 96 Q34 62 32 96 Q48 112 74 108 Z" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M126 96 Q166 62 168 96 Q152 112 126 108 Z" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M70 98 Q46 82 40 94" stroke="' + p.accent + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
        '<path d="M130 98 Q154 82 160 94" stroke="' + p.accent + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
    } else if (stage >= 3) {
      wings =
        '<path d="M76 92 Q24 44 18 82 Q34 94 52 94 Q28 106 38 118 Q60 116 76 108 Z" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M124 92 Q176 44 182 82 Q166 94 148 94 Q172 106 162 118 Q140 116 124 108 Z" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M70 90 Q36 62 28 80" stroke="' + p.accent + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
        '<path d="M130 90 Q164 62 172 80" stroke="' + p.accent + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
        (stage >= 4
          ? '<path d="M74 84 Q34 32 48 56" stroke="#FFE08A" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
            '<path d="M126 84 Q166 32 152 56" stroke="#FFE08A" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
          : "");
    }

    var tail =
      '<path d="M126 124 Q158 122 154 96 Q152 84 144 90" stroke="' + dark + '" stroke-width="5.5" stroke-linecap="round" fill="none"/>' +
      '<polygon points="144,82 152,92 144,98 136,92" fill="' + accentFill + '" stroke="#162028" stroke-width="2"/>';

    /* Floating Chrono Hourglass Crystal */
    var chronoRune =
      stage >= 2
        ? '<g transform="translate(100,' + (stage >= 3 ? 28 : 34) + ')">' +
          '<polygon points="-7,-8 7,-8 0,0 7,8 -7,8 0,0" fill="#FFE08A" stroke="#162028" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<circle cx="0" cy="0" r="2" fill="' + p.accent + '"/>' +
          "</g>"
        : "";

    var nemes =
      '<path d="M74 62 L58 104 L76 100 L82 70 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M126 62 L142 104 L124 100 L118 70 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<line x1="66" y1="78" x2="78" y2="78" stroke="#FFE08A" stroke-width="2.2"/>' +
      '<line x1="63" y1="90" x2="76" y2="90" stroke="#FFE08A" stroke-width="2.2"/>' +
      '<line x1="122" y1="78" x2="134" y2="78" stroke="#FFE08A" stroke-width="2.2"/>' +
      '<line x1="124" y1="90" x2="137" y2="90" stroke="#FFE08A" stroke-width="2.2"/>';

    var scale = stage === 1 ? 'transform="translate(0,8) scale(0.92)" transform-origin="100 110"' : "";

    return (
      '<g ' + scale + ">" +
      wings +
      tail +
      /* Royal lion-cub / sphinx body */
      '<path d="M68 122 Q70 96 100 96 Q130 96 132 122 Q132 140 100 140 Q68 140 68 122 Z" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6"/>' +
      '<path d="M84 102 Q100 116 116 102 L112 134 Q100 138 88 134 Z" fill="' + p.secondary + '"/>' +
      /* Golden collar with jewel */
      '<path d="M78 100 Q100 115 122 100" stroke="#FFE08A" stroke-width="5.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M78 100 Q100 115 122 100" stroke="' + p.accent + '" stroke-width="2.2" fill="none" stroke-dasharray="4 4"/>' +
      '<polygon points="100,104 106,112 100,119 94,112" fill="' + p.accent + '" stroke="#162028" stroke-width="1.8"/>' +
      /* Paws */
      '<ellipse cx="80" cy="137" rx="11" ry="6.5" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4"/>' +
      '<ellipse cx="120" cy="137" rx="11" ry="6.5" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4"/>' +
      nemes +
      /* Pointed lynx/sphinx ears */
      '<polygon points="75,60 66,30 92,50" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<polygon points="125,60 134,30 108,50" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<polygon points="76,54 71,38 86,50" fill="' + p.secondary + '"/>' +
      '<polygon points="124,54 129,38 114,50" fill="' + p.secondary + '"/>' +
      /* Sculpted feline head */
      '<path d="M73 72 Q73 48 100 48 Q127 48 127 72 Q127 94 100 96 Q73 94 73 72 Z" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6"/>' +
      '<ellipse cx="100" cy="84" rx="14" ry="9" fill="' + p.secondary + '"/>' +
      /* Forehead gem */
      '<polygon points="100,52 105,59 100,65 95,59" fill="' + p.accent + '" stroke="#162028" stroke-width="1.6"/>' +
      renderEyes(87, 113, 73, p.accent, { fierce: stage >= 2 }) +
      '<polygon points="96,81 104,81 100,86" fill="#162028"/>' +
      '<path d="M94 88 Q100 92 106 88" stroke="#162028" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      chronoRune +
      "</g>"
    );
  }

  /* ========================================================================
     #002 FABLET -> QUILLFOX -> LOREKITSU -> MYTHOTAIL (English / Spirit)
     ======================================================================== */
  function renderKitsune(stage, p, uid) {
    var bodyFill = "url(#body_" + uid + ")";
    var accentFill = "url(#acc_" + uid + ")";

    function spiritTail(pathD, tipX, tipY) {
      return (
        '<path d="' + pathD + '" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<circle cx="' + tipX + '" cy="' + tipY + '" r="7" fill="' + p.secondary + '"/>' +
        '<path d="M' + tipX + " " + (tipY - 12) + " Q" + (tipX + 6) + " " + (tipY - 4) + " " + tipX + " " + (tipY + 2) +
        " Q" + (tipX - 6) + " " + (tipY - 4) + " " + tipX + " " + (tipY - 12) + ' Z" fill="' + accentFill + '" opacity="0.92"/>'
      );
    }

    var tails = "";
    if (stage === 1) {
      tails = spiritTail("M120 120 Q164 114 156 80 Q142 74 126 102 Z", 152, 82);
    } else if (stage === 2) {
      tails =
        spiritTail("M120 122 Q172 118 166 82 Q150 72 126 102 Z", 162, 82) +
        spiritTail("M116 108 Q154 64 136 46 Q120 56 114 96 Z", 136, 52);
    } else if (stage === 3) {
      tails =
        spiritTail("M118 122 Q176 124 172 84 Q152 72 124 102 Z", 168, 84) +
        spiritTail("M116 110 Q168 72 150 42 Q132 50 116 94 Z", 148, 48) +
        spiritTail("M84 110 Q32 72 50 42 Q68 50 84 94 Z", 52, 48) +
        spiritTail("M82 122 Q24 124 28 84 Q48 72 76 102 Z", 32, 84);
    } else {
      /* Stage 4: Legendary Six-Tail Spirit Fan */
      tails =
        spiritTail("M118 124 Q182 126 178 86 Q156 74 124 104 Z", 174, 86) +
        spiritTail("M116 112 Q176 74 160 40 Q140 48 118 94 Z", 158, 46) +
        spiritTail("M110 98 Q144 36 122 24 Q106 38 106 88 Z", 122, 30) +
        spiritTail("M90 98 Q56 36 78 24 Q94 38 94 88 Z", 78, 30) +
        spiritTail("M84 112 Q24 74 40 40 Q60 48 82 94 Z", 42, 46) +
        spiritTail("M82 124 Q18 126 22 86 Q44 74 76 104 Z", 26, 86);
    }

    /* Floating Spirit-Flame Will-o'-Wisps */
    var wisps =
      '<g opacity="0.9">' +
      '<path d="M40 62 Q46 50 42 40 Q34 50 38 62 Z" fill="' + p.accent + '"/>' +
      '<circle cx="40" cy="59" r="3" fill="#FFF"/>' +
      (stage >= 2
        ? '<path d="M162 56 Q168 44 164 34 Q156 44 160 56 Z" fill="' + p.accent + '"/>' +
          '<circle cx="162" cy="53" r="3" fill="#FFF"/>'
        : "") +
      "</g>";

    var scale = stage === 1 ? 'transform="translate(0,8) scale(0.92)" transform-origin="100 110"' : "";

    return (
      '<g ' + scale + ">" +
      tails +
      wisps +
      /* Fox body */
      '<ellipse cx="100" cy="120" rx="28" ry="22" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6"/>' +
      /* Fluffy spirit neck ruff */
      '<path d="M74 102 Q84 118 94 110 Q100 124 106 110 Q116 118 126 102 Q114 96 100 98 Q86 96 74 102 Z" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.2" stroke-linejoin="round"/>' +
      /* Tall pointed dark-tipped fox ears */
      '<polygon points="73,64 60,26 92,50" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<polygon points="127,64 140,26 108,50" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<polygon points="65,40 60,26 74,36" fill="#162028"/>' +
      '<polygon points="135,40 140,26 126,36" fill="#162028"/>' +
      '<polygon points="75,58 69,40 86,52" fill="' + p.secondary + '"/>' +
      '<polygon points="125,58 131,40 114,52" fill="' + p.secondary + '"/>' +
      /* Cheek tufts + fox head */
      '<path d="M70 74 Q66 50 100 48 Q134 50 130 74 L136 82 L124 86 Q100 102 76 86 L64 82 Z" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M74 80 Q100 96 126 80 Q120 98 100 100 Q80 98 74 80 Z" fill="' + p.secondary + '"/>' +
      /* Mystical forehead flame rune */
      '<path d="M100 52 Q105 59 100 65 Q95 59 100 52 Z" fill="' + p.accent + '"/>' +
      renderEyes(87, 113, 74, p.accent, { fierce: stage >= 3 }) +
      '<polygon points="96,83 104,83 100,88" fill="#162028"/>' +
      '<path d="M95 90 Q100 94 105 90" stroke="#162028" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      /* Dainty paws */
      '<ellipse cx="86" cy="138" rx="8" ry="5" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.3"/>' +
      '<ellipse cx="114" cy="138" rx="8" ry="5" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.3"/>' +
      "</g>"
    );
  }

  /* ========================================================================
     #003 NUMBLET -> GEOGRYPH -> AXIGRIFF -> AUREOGRYPH (Math / Prism)
     ======================================================================== */
  function renderGriffin(stage, p, uid) {
    var bodyFill = "url(#body_" + uid + ")";
    var accentFill = "url(#acc_" + uid + ")";
    var wingSpan = stage === 1 ? 0.72 : stage === 2 ? 0.96 : 1.12;

    /* Crystalline Prism Wings */
    var wings =
      '<g transform="translate(100,98) scale(' + wingSpan + ') translate(-100,-98)">' +
      '<polygon points="76,94 26,56 32,84 20,98 44,108 36,118 76,110" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<polygon points="124,94 174,56 168,84 180,98 156,108 164,118 124,110" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<polygon points="68,94 34,68 42,90" fill="' + accentFill + '" opacity="0.88"/>' +
      '<polygon points="132,94 166,68 158,90" fill="' + accentFill + '" opacity="0.88"/>' +
      "</g>";

    /* Orbiting Geometric Prism Ring & Floating Diamonds */
    var geoRing =
      stage >= 2
        ? '<ellipse cx="100" cy="96" rx="60" ry="18" fill="none" stroke="' + p.accent + '" stroke-width="2" stroke-dasharray="10 6" opacity="0.7" transform="rotate(-14 100 96)"/>' +
          '<polygon points="36,80 42,72 48,80 42,88" fill="#9ED8FF" stroke="#162028" stroke-width="1.6"/>' +
          '<polygon points="154,104 160,96 166,104 160,112" fill="' + p.accent + '" stroke="#162028" stroke-width="1.6"/>'
        : "";

    var scale = stage === 1 ? 'transform="translate(0,7) scale(0.93)" transform-origin="100 110"' : "";

    return (
      '<g ' + scale + ">" +
      wings +
      /* Lion tail with prism crystal tip */
      '<path d="M126 124 Q158 130 156 106" stroke="' + bodyFill + '" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      '<polygon points="156,94 164,104 156,114 148,104" fill="' + accentFill + '" stroke="#162028" stroke-width="2"/>' +
      /* Muscular crystal-plated body */
      '<ellipse cx="100" cy="118" rx="30" ry="22" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6"/>' +
      '<path d="M80 100 L100 128 L120 100 Q100 94 80 100 Z" fill="' + p.secondary + '" stroke="#162028" stroke-width="2" stroke-linejoin="round"/>' +
      '<polygon points="100,104 107,114 100,124 93,114" fill="' + accentFill + '" stroke="#162028" stroke-width="1.6"/>' +
      /* Sharp winged ear-tufts & prism crest */
      '<polygon points="78,58 64,28 94,50" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<polygon points="122,58 136,28 106,50" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
      (stage >= 3 ? '<polygon points="100,26 108,48 92,48" fill="' + accentFill + '" stroke="#162028" stroke-width="2"/>' : "") +
      /* Eagle-griffin head */
      '<ellipse cx="100" cy="72" rx="26" ry="22" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.6"/>' +
      '<path d="M78 62 Q100 54 122 62 L116 52 Q100 46 84 52 Z" fill="' + bodyFill + '"/>' +
      renderEyes(87, 113, 71, p.primary, { fierce: true }) +
      /* Sharp golden-prism beak */
      '<path d="M91 77 L109 77 L100 92 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<path d="M95 79 L105 79 L100 84 Z" fill="#FFF7D6" opacity="0.65"/>' +
      /* Talons */
      '<ellipse cx="84" cy="138" rx="9" ry="5.5" fill="' + accentFill + '" stroke="#162028" stroke-width="2.3"/>' +
      '<ellipse cx="116" cy="138" rx="9" ry="5.5" fill="' + accentFill + '" stroke="#162028" stroke-width="2.3"/>' +
      geoRing +
      "</g>"
    );
  }

  /* ========================================================================
     #004 SPROUTZEL -> PLUMELING -> QUETZALUX -> ASTRALCOATL (Science / Bio)
     ======================================================================== */
  function renderQuetzal(stage, p, uid) {
    var bodyFill = "url(#body_" + uid + ")";
    var accentFill = "url(#acc_" + uid + ")";

    var wings = "";
    if (stage >= 2) {
      wings =
        '<path d="M78 96 Q24 62 24 98 Q42 116 74 112 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M122 96 Q176 62 176 98 Q158 116 126 112 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M72 100 Q44 84 34 98" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.65"/>' +
        '<path d="M128 100 Q156 84 166 98" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.65"/>';
    }

    var plumes =
      stage >= 3
        ? '<path d="M78 54 Q62 20 84 36 Q96 12 104 34 Q122 14 118 38 Q138 22 122 54 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.3" stroke-linejoin="round"/>'
        : stage === 2
        ? '<path d="M82 54 Q70 28 88 38 Q100 18 110 38 Q128 28 118 54 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.3" stroke-linejoin="round"/>'
        : '<path d="M90 54 Q94 34 100 44 Q106 32 110 54 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.2" stroke-linejoin="round"/>';

    /* Floating Bio-Orbs / Planetary Spores */
    var bioOrbs =
      '<circle cx="42" cy="72" r="4.5" fill="#8AF2C8" stroke="#162028" stroke-width="1.6"/>' +
      '<circle cx="158" cy="74" r="4" fill="' + p.accent + '" stroke="#162028" stroke-width="1.6"/>' +
      (stage >= 3
        ? '<ellipse cx="100" cy="116" rx="58" ry="16" fill="none" stroke="#8AF2C8" stroke-width="1.8" stroke-dasharray="6 5" opacity="0.72"/>'
        : "");

    return (
      "<g>" +
      wings +
      /* Sinuous floating sky-serpent tail & coil */
      '<path d="M62 128 Q98 150 138 128 Q162 114 146 96 Q130 88 114 102 Q90 116 62 128 Z" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<path d="M78 128 Q102 138 128 122" stroke="' + p.secondary + '" stroke-width="6" stroke-linecap="round" fill="none"/>' +
      /* Feathered tail fan */
      '<path d="M56 126 Q38 116 34 132 Q48 142 64 132 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.2"/>' +
      /* Graceful serpent neck */
      '<path d="M84 114 Q84 78 100 68 Q116 78 116 114 Z" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6"/>' +
      '<path d="M92 110 Q100 88 108 110 Z" fill="' + p.secondary + '"/>' +
      plumes +
      /* Expressive dragon-serpent head */
      '<ellipse cx="100" cy="68" rx="27" ry="21" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6"/>' +
      '<ellipse cx="100" cy="76" rx="18" ry="10" fill="' + p.secondary + '"/>' +
      /* Bioluminescent forehead gem */
      '<circle cx="100" cy="54" r="4.2" fill="#8AF2C8" stroke="#162028" stroke-width="1.6"/>' +
      renderEyes(88, 112, 66, p.accent, { fierce: stage >= 3 }) +
      '<path d="M92 78 Q100 84 108 78" stroke="#162028" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      bioOrbs +
      "</g>"
    );
  }

  /* ========================================================================
     #005 CHIRPVOLT -> GALEWING -> THUNDRALIS -> TEMPESTRIX (Languages / Storm)
     ======================================================================== */
  function renderThunderbird(stage, p, uid) {
    var bodyFill = "url(#body_" + uid + ")";
    var accentFill = "url(#acc_" + uid + ")";
    var wingOut = stage === 1 ? 38 : stage === 2 ? 20 : 12;

    /* Jagged electric thunder-wings */
    var wings =
      '<path d="M78 92 L' + wingOut + " 64 L" + (wingOut + 14) + " 86 L" + (wingOut + 4) + " 96 L" + (wingOut + 18) + " 112 L78 112 Z" +
      '" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M122 92 L' + (200 - wingOut) + " 64 L" + (186 - wingOut) + " 86 L" + (196 - wingOut) + " 96 L" + (182 - wingOut) + " 112 L122 112 Z" +
      '" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<polyline points="74,96 ' + (wingOut + 24) + ",84 " + (wingOut + 32) + ",94 " + (wingOut + 14) + ',76" stroke="' + p.accent + '" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<polyline points="126,96 ' + (176 - wingOut) + ",84 " + (168 - wingOut) + ",94 " + (186 - wingOut) + ',76" stroke="' + p.accent + '" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';

    /* Crackling electric arcs around wings */
    var bolts =
      '<polyline points="26,48 36,56 30,62 42,72" stroke="#FFE169" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<polyline points="174,48 164,56 170,62 158,72" stroke="#FFE169" stroke-width="2.4" fill="none" stroke-linecap="round"/>';

    var scale = stage === 1 ? 'transform="translate(0,6) scale(0.92)" transform-origin="100 105"' : "";

    return (
      '<g ' + scale + ">" +
      wings +
      bolts +
      /* Forked lightning tail */
      '<polygon points="84,126 100,148 116,126" fill="' + accentFill + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
      /* Sleek falcon torso */
      '<ellipse cx="100" cy="108" rx="25" ry="26" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6"/>' +
      /* Fluffy storm-cloud chest puff */
      '<path d="M82 102 Q88 92 100 96 Q112 92 118 102 Q122 114 112 118 Q100 126 88 118 Q78 114 82 102 Z" fill="' + p.secondary + '" stroke="#162028" stroke-width="2"/>' +
      '<polygon points="100,98 106,108 100,118 94,108" fill="' + accentFill + '"/>' +
      /* Electrified head crest */
      '<polygon points="84,54 70,28 96,48" fill="' + accentFill + '" stroke="#162028" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<polygon points="116,54 130,28 104,48" fill="' + accentFill + '" stroke="#162028" stroke-width="2.3" stroke-linejoin="round"/>' +
      (stage >= 2 ? '<polygon points="100,24 107,48 93,48" fill="' + accentFill + '" stroke="#162028" stroke-width="2.2" stroke-linejoin="round"/>' : "") +
      /* Head */
      '<circle cx="100" cy="68" r="23" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6"/>' +
      /* Electric cheek bolts */
      '<circle cx="79" cy="76" r="4" fill="' + p.accent + '" opacity="0.9"/>' +
      '<circle cx="121" cy="76" r="4" fill="' + p.accent + '" opacity="0.9"/>' +
      renderEyes(89, 111, 66, p.accent, { fierce: true, rw: 5.2, rh: 6 }) +
      '<polygon points="93,73 107,73 100,86" fill="' + accentFill + '" stroke="#162028" stroke-width="2.2" stroke-linejoin="round"/>' +
      "</g>"
    );
  }

  /* ========================================================================
     #006 SPARKWYRM -> CINDERDRAKE -> PRISMWYRM -> AETHERDRAKE (Arts / Arcane)
     ======================================================================== */
  function renderWyrm(stage, p, uid) {
    var bodyFill = "url(#body_" + uid + ")";
    var accentFill = "url(#acc_" + uid + ")";
    var wingSpan = stage === 1 ? 0.6 : stage === 2 ? 0.95 : 1.12;

    /* Starlight Dragon Wings */
    var wings =
      '<g transform="translate(100,98) scale(' + wingSpan + ') translate(-100,-98)">' +
      '<path d="M76 94 L24 54 L30 98 Q48 94 56 106 Q66 102 74 112 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M124 94 L176 54 L170 98 Q152 94 144 106 Q134 102 126 112 Z" fill="' + accentFill + '" stroke="#162028" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<circle cx="44" cy="78" r="2.2" fill="#FFF5C0" opacity="0.85"/>' +
      '<circle cx="156" cy="78" r="2.2" fill="#FFF5C0" opacity="0.85"/>' +
      "</g>";

    /* Classic Fire-Dragon Tail with Blazing Starlight Flame! */
    var tail =
      '<path d="M124 124 Q162 128 160 100" stroke="' + bodyFill + '" stroke-width="8.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M124 124 Q162 128 160 100" stroke="#162028" stroke-width="11" stroke-linecap="round" fill="none" opacity="0.22"/>' +
      '<path d="M160 104 Q174 92 162 72 Q154 84 150 78 Q144 96 160 104 Z" fill="#FF6B35" stroke="#162028" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M160 100 Q167 92 161 82 Q154 92 160 100 Z" fill="#FFF08A"/>';

    var scale = stage === 1 ? 'transform="translate(0,7) scale(0.92)" transform-origin="100 110"' : "";

    return (
      '<g ' + scale + ">" +
      wings +
      tail +
      /* Dragon torso with plated belly */
      '<ellipse cx="100" cy="118" rx="29" ry="23" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6"/>' +
      '<ellipse cx="100" cy="120" rx="17" ry="16" fill="' + p.secondary + '"/>' +
      '<line x1="87" y1="112" x2="113" y2="112" stroke="' + p.primary + '" stroke-width="1.8" opacity="0.5"/>' +
      '<line x1="86" y1="120" x2="114" y2="120" stroke="' + p.primary + '" stroke-width="1.8" opacity="0.5"/>' +
      '<line x1="89" y1="128" x2="111" y2="128" stroke="' + p.primary + '" stroke-width="1.8" opacity="0.5"/>' +
      /* Glowing Arcane Chest Star Gem */
      '<polygon points="100,101 106,109 100,117 94,109" fill="' + p.accent + '" stroke="#162028" stroke-width="1.6"/>' +
      /* Curved dragon horns */
      '<path d="M78 56 Q64 34 72 24 Q82 36 90 48 Z" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M122 56 Q136 34 128 24 Q118 36 110 48 Z" fill="' + p.secondary + '" stroke="#162028" stroke-width="2.4" stroke-linejoin="round"/>' +
      /* Dragon head */
      '<path d="M72 74 Q72 48 100 48 Q128 48 128 74 Q128 95 100 96 Q72 95 72 74 Z" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.6"/>' +
      renderEyes(87, 113, 71, "#FFD43B", { fierce: stage >= 2 }) +
      /* Playful dragon grin & little fangs */
      '<path d="M88 84 Q100 91 112 84" stroke="#162028" stroke-width="2.3" fill="none" stroke-linecap="round"/>' +
      '<polygon points="92,85 95,89 97,85" fill="#FFFFFF"/>' +
      '<polygon points="103,85 105,89 108,85" fill="#FFFFFF"/>' +
      /* Clawed feet */
      '<ellipse cx="85" cy="138" rx="9" ry="5.5" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.3"/>' +
      '<ellipse cx="115" cy="138" rx="9" ry="5.5" fill="' + bodyFill + '" stroke="#162028" stroke-width="2.3"/>' +
      "</g>"
    );
  }

  /* ------------------------------------------------------------------------
     HEADGEAR & FLOATING MAGICAL RELICS
     ------------------------------------------------------------------------ */
  function renderHeadgear(headgearId) {
    if (!headgearId || headgearId === "none") return "";
    if (headgearId === "laurel") {
      return (
        '<path d="M72 52 Q86 36 100 43 Q114 36 128 52" stroke="#2CA068" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
        '<circle cx="79" cy="45" r="3.2" fill="#7BF2B8"/><circle cx="100" cy="41" r="3.6" fill="#FFD43B"/><circle cx="121" cy="45" r="3.2" fill="#7BF2B8"/>'
      );
    }
    if (headgearId === "spectacles") {
      return (
        '<circle cx="87" cy="71" r="9" fill="rgba(138,242,255,0.22)" stroke="#F2C14E" stroke-width="2.5"/>' +
        '<circle cx="113" cy="71" r="9" fill="rgba(138,242,255,0.22)" stroke="#F2C14E" stroke-width="2.5"/>' +
        '<line x1="96" y1="71" x2="104" y2="71" stroke="#F2C14E" stroke-width="2.5"/>'
      );
    }
    if (headgearId === "compass") {
      return (
        '<ellipse cx="100" cy="50" rx="31" ry="6.5" fill="#3B2B47" stroke="#162028" stroke-width="2.2"/>' +
        '<path d="M80 49 Q100 26 120 49 Z" fill="#5D4273" stroke="#162028" stroke-width="2.2"/>' +
        '<circle cx="100" cy="43" r="4.2" fill="#FFD43B"/>'
      );
    }
    if (headgearId === "crest") {
      return (
        '<path d="M78 48 Q100 24 122 48" stroke="#FFD43B" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
        '<polygon points="100,28 106,40 100,48 94,40" fill="#FF5964" stroke="#162028" stroke-width="1.8"/>'
      );
    }
    if (headgearId === "crown") {
      return (
        '<polygon points="81,50 83,30 93,41 100,26 107,41 117,30 119,50" fill="#FFD43B" stroke="#162028" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="42" r="3.4" fill="#4CF2D4" stroke="#162028" stroke-width="1.2"/>'
      );
    }
    if (headgearId === "halo") {
      return (
        '<ellipse cx="100" cy="24" rx="26" ry="6.5" fill="none" stroke="#FFE47A" stroke-width="3.8" opacity="0.95"/>' +
        sparkle(100, 17, 4.5, "#FFFFFF", 0.95)
      );
    }
    return "";
  }

  function renderRelic(relicId) {
    if (!relicId || relicId === "none") return "";
    if (relicId === "quill") {
      return (
        '<g transform="translate(154,116) rotate(-18)">' +
        '<path d="M0 18 Q6 -6 18 -16 Q18 6 4 18 Z" fill="#FF9233" stroke="#162028" stroke-width="1.8"/>' +
        '<line x1="0" y1="18" x2="16" y2="-12" stroke="#FFF7DF" stroke-width="1.6"/>' +
        "</g>"
      );
    }
    if (relicId === "scroll") {
      return (
        '<g transform="translate(148,116)">' +
        '<rect x="0" y="0" width="22" height="16" rx="3" fill="#5A3378" stroke="#FFD43B" stroke-width="2"/>' +
        '<polygon points="11,3 14,8 11,13 8,8" fill="#8AF2FF"/>' +
        "</g>"
      );
    }
    if (relicId === "shield") {
      return (
        '<g transform="translate(148,108)">' +
        '<path d="M12 0 L24 6 L22 19 L12 27 L2 19 L0 6 Z" fill="#2B74B8" stroke="#FFE08A" stroke-width="2.2"/>' +
        '<polygon points="12,5 17,13 12,20 7,13" fill="#8AF2FF"/>' +
        "</g>"
      );
    }
    if (relicId === "astrolabe") {
      return (
        '<g transform="translate(160,118)">' +
        '<circle cx="0" cy="0" r="12" fill="none" stroke="#FFD43B" stroke-width="2.4"/>' +
        '<ellipse cx="0" cy="0" rx="12" ry="5" fill="none" stroke="#8AF2FF" stroke-width="1.5" transform="rotate(-30)"/>' +
        '<circle cx="0" cy="0" r="3" fill="#FFFFFF"/>' +
        "</g>"
      );
    }
    if (relicId === "prism-orb") {
      return (
        '<g transform="translate(160,116)">' +
        '<circle cx="0" cy="0" r="13" fill="#8AF2FF" opacity="0.24"/>' +
        '<polygon points="0,-11 9,0 0,11 -9,0" fill="#7CEBFF" stroke="#162028" stroke-width="1.8"/>' +
        '<polygon points="0,-11 4,0 0,11 -4,0" fill="#FFFFFF" opacity="0.55"/>' +
        "</g>"
      );
    }
    return "";
  }

  /* ------------------------------------------------------------------------
     PUBLIC RENDER ENTRYPOINT
     ------------------------------------------------------------------------ */
  function renderPetSVG(options) {
    renderCounter += 1;
    var uid = "p" + renderCounter;
    var speciesId = options.species || "sphinx";
    var stage = options.stage || 1;
    var cosmetics = options.cosmetics || {};
    var palette = getPalette(cosmetics.palette || "sunlit-gold");
    var backdrop = getBackdrop(cosmetics.backdrop || "courtyard");
    var showBackdrop = options.showBackdrop !== false;
    var flip = options.flip ? ' transform="translate(200,0) scale(-1,1)"' : "";
    var elem = getElementForSpecies(speciesId);
    var elemGlow = elem ? elem.glow : "#FFE08A";

    var primaryLight = shadeHex(palette.primary, 0.28);
    var primaryDark = shadeHex(palette.primary, -0.22);
    var accentLight = shadeHex(palette.accent, 0.25);
    var accentDark = shadeHex(palette.accent, -0.18);

    var defs =
      "<defs>" +
      '<linearGradient id="bg_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + backdrop.bg1 + '"/>' +
      '<stop offset="100%" stop-color="' + backdrop.bg2 + '"/>' +
      "</linearGradient>" +
      '<linearGradient id="body_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + primaryLight + '"/>' +
      '<stop offset="55%" stop-color="' + palette.primary + '"/>' +
      '<stop offset="100%" stop-color="' + primaryDark + '"/>' +
      "</linearGradient>" +
      '<linearGradient id="acc_' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + accentLight + '"/>' +
      '<stop offset="100%" stop-color="' + accentDark + '"/>' +
      "</linearGradient>" +
      '<radialGradient id="aura_' + uid + '" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="' + elemGlow + '" stop-opacity="0.85"/>' +
      '<stop offset="65%" stop-color="' + palette.accent + '" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="' + palette.accent + '" stop-opacity="0"/>' +
      "</radialGradient>" +
      "</defs>";

    var body = "";
    if (speciesId === "kitsune") body = renderKitsune(stage, palette, uid);
    else if (speciesId === "quetzal") body = renderQuetzal(stage, palette, uid);
    else if (speciesId === "sphinx") body = renderSphinx(stage, palette, uid);
    else if (speciesId === "griffin") body = renderGriffin(stage, palette, uid);
    else if (speciesId === "thunderbird") body = renderThunderbird(stage, palette, uid);
    else body = renderWyrm(stage, palette, uid);

    var mythicCrown =
      stage >= 4 && (!cosmetics.headgear || cosmetics.headgear === "none")
        ? '<ellipse cx="100" cy="24" rx="22" ry="5.5" fill="none" stroke="#FFE47A" stroke-width="2.8" opacity="0.92"/>'
        : "";

    return (
      '<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      speciesId + " stage " + stage + '" class="pet-svg">' +
      defs +
      renderBackdropLayer(backdrop, showBackdrop, uid, elemGlow) +
      "<g" + flip + ">" +
      renderAuraLayer(stage, palette, uid, elemGlow) +
      '<g class="pet-bob">' +
      body +
      mythicCrown +
      renderHeadgear(cosmetics.headgear) +
      renderRelic(cosmetics.relic) +
      "</g></g></svg>"
    );
  }

  return {
    renderPetSVG: renderPetSVG
  };
})();
