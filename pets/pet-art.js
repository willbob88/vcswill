/* ==========================================================================
   VCS MYTHIC PET ARENA — CUTE & MYSTICAL SVG CREATURE RENDERER
   Chibi-mystical proportions, 6 custom eye styles, rosy blush cheeks,
   5 evolution stages, 7 auras, 3 Mystic Paths, 10 headgear, 9 relics &
   animated Card FX overlays (Holo Foil, Starlight Rain, Sakura, Runes, Nebula).
   ========================================================================== */
window.PET_ART = (function () {
  "use strict";

  var renderCounter = 0;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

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

  function findItem(list, id) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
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

  /* 4-point starlight sparkle */
  function sparkle(x, y, size, color, opacity, cls) {
    var s = size || 5;
    var r = s * 0.30;
    return (
      '<path class="' + (cls || "") + '" d="M' + x + " " + (y - s) +
      " L" + (x + r) + " " + (y - r) +
      " L" + (x + s) + " " + y +
      " L" + (x + r) + " " + (y + r) +
      " L" + x + " " + (y + s) +
      " L" + (x - r) + " " + (y + r) +
      " L" + (x - s) + " " + y +
      " L" + (x - r) + " " + (y - r) +
      ' Z" fill="' + (color || "#FFF6CC") + '" opacity="' + (opacity || 0.92) + '"/>'
    );
  }

  /* Adorable oversized glossy anime/mystical eyes + rosy cheeks */
  function renderCuteEyes(lx, rx, y, irisColor, eyeStyle) {
    var style = eyeStyle || "starry";
    var light = shadeHex(irisColor, 0.48);
    var deep = shadeHex(irisColor, -0.35);

    function oneEye(cx, isLeft) {
      var dir = isLeft ? 1 : -1;
      var rw = 6.2;
      var rh = 7.2;

      var innerMark = "";
      if (style === "lunar") {
        innerMark =
          '<circle cx="' + cx + '" cy="' + (y + 1.2) + '" r="2.7" fill="#FFF7C2" opacity="0.92"/>' +
          '<circle cx="' + (cx + dir * 1.1) + '" cy="' + (y + 0.8) + '" r="2.1" fill="' + deep + '"/>';
      } else if (style === "heart") {
        innerMark =
          '<path d="M' + cx + " " + (y + 3.6) +
          " C" + (cx - 3.2) + " " + (y + 1.4) + " " + (cx - 2.6) + " " + (y - 1.2) + " " + cx + " " + (y + 0.6) +
          " C" + (cx + 2.6) + " " + (y - 1.2) + " " + (cx + 3.2) + " " + (y + 1.4) + " " + cx + " " + (y + 3.6) +
          ' Z" fill="#FF94C2" opacity="0.95"/>';
      } else if (style === "gem") {
        innerMark =
          '<polygon points="' + cx + "," + (y - 2.6) + " " + (cx + 2.5) + "," + (y + 0.8) + " " + cx + "," + (y + 4.0) + " " + (cx - 2.5) + "," + (y + 0.8) + '" fill="#B8F6FF" opacity="0.9"/>';
      } else if (style === "oracle") {
        innerMark =
          '<circle cx="' + cx + '" cy="' + (y + 0.8) + '" r="3.4" fill="none" stroke="#FFE066" stroke-width="1.3" opacity="0.95"/>' +
          '<circle cx="' + cx + '" cy="' + (y + 0.8) + '" r="1.4" fill="#FFE066"/>';
      } else if (style === "galaxy") {
        innerMark =
          '<circle cx="' + cx + '" cy="' + (y + 1.1) + '" r="3.8" fill="#7C3AED" opacity="0.82"/>' +
          sparkle(cx, y + 1.0, 2.7, "#FFF9C4", 0.96) +
          '<circle cx="' + (cx + dir * 2.1) + '" cy="' + (y + 2.6) + '" r="0.9" fill="#67E8F9"/>';
      } else {
        /* starry kawaii default */
        innerMark = sparkle(cx + dir * 0.4, y + 2.0, 2.4, "#FFFFFF", 0.9);
      }

      return (
        '<ellipse cx="' + cx + '" cy="' + y + '" rx="' + rw + '" ry="' + rh + '" fill="#1A1728"/>' +
        '<ellipse cx="' + cx + '" cy="' + (y + 1.2) + '" rx="' + (rw * 0.78) + '" ry="' + (rh * 0.74) + '" fill="' + irisColor + '"/>' +
        '<ellipse cx="' + cx + '" cy="' + (y + 2.6) + '" rx="' + (rw * 0.62) + '" ry="' + (rh * 0.44) + '" fill="' + light + '" opacity="0.82"/>' +
        '<ellipse cx="' + cx + '" cy="' + (y - 0.5) + '" rx="' + (rw * 0.45) + '" ry="' + (rh * 0.48) + '" fill="#1A1728"/>' +
        innerMark +
        /* Big glossy kawaii highlights */
        '<circle cx="' + (cx - dir * 2.0) + '" cy="' + (y - 2.6) + '" r="2.4" fill="#FFFFFF"/>' +
        '<circle cx="' + (cx + dir * 2.0) + '" cy="' + (y + 2.7) + '" r="1.15" fill="#FFFFFF" opacity="0.92"/>' +
        /* Soft curved lash */
        '<path d="M' + (cx - rw - 0.6) + " " + (y - 2.8) + " Q" + cx + " " + (y - rh - 1.6) + " " + (cx + rw + 0.6) + " " + (y - 2.8) +
        '" stroke="#1A1728" stroke-width="2.1" stroke-linecap="round" fill="none"/>'
      );
    }

    var blush =
      '<ellipse cx="' + (lx - 7.5) + '" cy="' + (y + 7.2) + '" rx="4.4" ry="2.4" fill="#FF8DB4" opacity="0.55"/>' +
      '<ellipse cx="' + (rx + 7.5) + '" cy="' + (y + 7.2) + '" rx="4.4" ry="2.4" fill="#FF8DB4" opacity="0.55"/>';

    return oneEye(lx, true) + oneEye(rx, false) + blush;
  }

  /* ------------------------------------------------------------------------
     ENCHANTED REALM BACKDROPS
     ------------------------------------------------------------------------ */
  function renderBackdropLayer(backdrop, showBackdrop, uid, glowColor) {
    if (!showBackdrop) {
      return '<ellipse cx="100" cy="149" rx="54" ry="9.5" fill="#000000" opacity="0.28"/>';
    }

    var scene = "";
    if (backdrop.id === "sakura-shrine") {
      scene =
        '<circle cx="158" cy="34" r="20" fill="#FFF3C4" opacity="0.26"/>' +
        '<circle cx="158" cy="34" r="14" fill="#FFF8DC" opacity="0.48"/>' +
        '<path d="M-4 142 L48 76 L102 142 Z" fill="#1C0E29" opacity="0.55"/>' +
        '<path d="M98 142 L152 68 L206 142 Z" fill="#1C0E29" opacity="0.48"/>' +
        '<rect x="56" y="84" width="88" height="4.5" rx="2" fill="#F472B6" opacity="0.45"/>' +
        '<rect x="68" y="88" width="5" height="50" fill="#9D174D" opacity="0.4"/>' +
        '<rect x="127" y="88" width="5" height="50" fill="#9D174D" opacity="0.4"/>' +
        '<ellipse cx="32" cy="48" rx="4" ry="2.2" fill="#FBCFE8" opacity="0.85" transform="rotate(-24 32 48)"/>' +
        '<ellipse cx="172" cy="66" rx="4" ry="2.2" fill="#FBCFE8" opacity="0.8" transform="rotate(20 172 66)"/>' +
        sparkle(42, 28, 4.5, "#FDE68A", 0.9);
    } else if (backdrop.id === "chrono-dunes") {
      scene =
        '<circle cx="154" cy="38" r="24" fill="#FCD34D" opacity="0.24"/>' +
        '<circle cx="154" cy="38" r="14" fill="#FEF3C7" opacity="0.42"/>' +
        '<polygon points="18,136 52,82 86,136" fill="#4A2E1B" opacity="0.62"/>' +
        '<polygon points="122,136 160,74 198,136" fill="#3D2414" opacity="0.55"/>' +
        '<path d="M0 132 Q55 112 115 128 T200 122 L200 170 L0 170 Z" fill="#2A1810" opacity="0.58"/>' +
        sparkle(38, 40, 4.8, "#FDE68A", 0.9) +
        sparkle(178, 68, 3.8, "#FDE68A", 0.8);
    } else if (backdrop.id === "floating-islands") {
      scene =
        '<ellipse cx="36" cy="54" rx="22" ry="8" fill="#BAE6FD" opacity="0.16"/>' +
        '<polygon points="24,56 48,56 36,78" fill="#1E40AF" opacity="0.45"/>' +
        '<ellipse cx="164" cy="44" rx="24" ry="8" fill="#BAE6FD" opacity="0.18"/>' +
        '<polygon points="150,46 178,46 164,68" fill="#1E40AF" opacity="0.42"/>' +
        '<ellipse cx="100" cy="84" rx="84" ry="24" fill="none" stroke="#93C5FD" stroke-width="1" stroke-dasharray="4 6" opacity="0.34" transform="rotate(-10 100 84)"/>' +
        sparkle(26, 26, 5, "#E0F2FE", 0.92) +
        sparkle(176, 84, 4.2, "#FDE68A", 0.86);
    } else if (backdrop.id === "thunder-spire") {
      scene =
        '<path d="M20 28 L34 48 L24 50 L38 78" stroke="#FDE047" stroke-width="2.2" fill="none" opacity="0.65" stroke-linecap="round"/>' +
        '<path d="M178 24 L164 46 L174 48 L158 76" stroke="#7DD3FC" stroke-width="2.2" fill="none" opacity="0.65" stroke-linecap="round"/>' +
        '<ellipse cx="48" cy="40" rx="34" ry="11" fill="#FFFFFF" opacity="0.09"/>' +
        '<ellipse cx="152" cy="34" rx="36" ry="12" fill="#FFFFFF" opacity="0.09"/>' +
        sparkle(98, 22, 4.8, "#C7D2FE", 0.9);
    } else if (backdrop.id === "moonlit-library") {
      scene =
        '<path d="M162 20 A14 14 0 1 0 176 42 A11 11 0 1 1 162 20 Z" fill="#FEF08A" opacity="0.82"/>' +
        '<polygon points="14,142 26,38 38,142" fill="#3B1D54" opacity="0.62"/>' +
        '<polygon points="162,142 174,38 186,142" fill="#3B1D54" opacity="0.62"/>' +
        '<polygon points="22,68 26,56 30,68 26,80" fill="#F0ABFC" opacity="0.65"/>' +
        '<polygon points="170,68 174,56 178,68 174,80" fill="#F0ABFC" opacity="0.65"/>' +
        sparkle(48, 34, 4.5, "#F5D0FE", 0.88);
    } else if (backdrop.id === "crystal-cavern") {
      scene =
        '<polygon points="10,144 24,62 42,144" fill="#0E7490" opacity="0.58"/>' +
        '<polygon points="158,144 176,56 192,144" fill="#0E7490" opacity="0.58"/>' +
        '<polygon points="34,144 48,96 60,144" fill="#67E8F9" opacity="0.32"/>' +
        '<polygon points="142,144 156,92 168,144" fill="#67E8F9" opacity="0.32"/>' +
        sparkle(42, 42, 5, "#A5F3FC", 0.9) +
        sparkle(158, 34, 4.5, "#FDE68A", 0.85);
    } else if (backdrop.id === "cosmic-void") {
      scene =
        '<circle cx="48" cy="46" r="34" fill="#A855F7" opacity="0.22"/>' +
        '<circle cx="154" cy="42" r="38" fill="#EC4899" opacity="0.20"/>' +
        '<circle cx="100" cy="78" r="44" fill="#38BDF8" opacity="0.14"/>' +
        '<ellipse cx="100" cy="84" rx="86" ry="26" fill="none" stroke="#E9D5FF" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.42" transform="rotate(-14 100 84)"/>' +
        sparkle(26, 26, 6, "#FDE047", 0.95) +
        sparkle(174, 34, 5.5, "#67E8F9", 0.95) +
        sparkle(34, 114, 4.2, "#F472B6", 0.88) +
        sparkle(168, 118, 4.5, "#FFFFFF", 0.9);
    } else {
      /* starlit-meadow */
      scene =
        '<path d="M158 20 A13 13 0 1 0 172 40 A10 10 0 1 1 158 20 Z" fill="#FEF08A" opacity="0.8"/>' +
        '<circle cx="38" cy="40" r="18" fill="#6EE7B7" opacity="0.12"/>' +
        '<path d="M0 136 Q48 112 96 128 T200 120 L200 170 L0 170 Z" fill="#0B2E36" opacity="0.58"/>' +
        '<circle cx="32" cy="74" r="2.8" fill="#A7F3D0" opacity="0.85"/>' +
        '<circle cx="168" cy="64" r="3" fill="#FDE68A" opacity="0.85"/>' +
        sparkle(48, 28, 4.6, "#A7F3D0", 0.9);
    }

    return (
      '<rect width="200" height="170" rx="14" fill="url(#bg_' + uid + ')"/>' +
      scene +
      '<ellipse cx="100" cy="148" rx="68" ry="13.5" fill="' + backdrop.floor + '" opacity="0.82"/>' +
      '<ellipse cx="100" cy="147" rx="54" ry="8.5" fill="none" stroke="' + glowColor + '" stroke-width="1.7" opacity="0.55"/>' +
      '<ellipse cx="100" cy="147" rx="36" ry="5.5" fill="' + glowColor + '" opacity="0.18"/>'
    );
  }

  /* ------------------------------------------------------------------------
     CUSTOM MYSTIC AURAS + STAGE EVOLUTION RINGS + MYSTIC PATH SIGILS
     ------------------------------------------------------------------------ */
  function renderAuraLayer(stage, p, uid, elemGlow, auraId, mysticPath) {
    var html = '<circle cx="100" cy="90" r="' + (stage >= 3 ? 62 : 48) + '" fill="url(#aura_' + uid + ')" opacity="' + (stage >= 3 ? 0.56 : 0.36) + '"/>';

    /* Custom equippable Aura */
    if (auraId === "wisps") {
      html +=
        '<circle cx="34" cy="62" r="5" fill="' + p.accent + '" opacity="0.72" class="svg-float-slow"/>' +
        '<circle cx="166" cy="58" r="4.5" fill="' + elemGlow + '" opacity="0.78" class="svg-float-slow"/>' +
        '<circle cx="42" cy="120" r="3.5" fill="#FFFFFF" opacity="0.7"/>' +
        '<circle cx="160" cy="116" r="3.8" fill="' + p.accent + '" opacity="0.7"/>';
    } else if (auraId === "circle") {
      html +=
        '<circle cx="100" cy="90" r="62" fill="none" stroke="' + elemGlow + '" stroke-width="1.8" stroke-dasharray="6 5" opacity="0.68" class="svg-spin"/>' +
        '<circle cx="100" cy="90" r="52" fill="none" stroke="' + p.accent + '" stroke-width="1.2" stroke-dasharray="2 6" opacity="0.55" class="svg-spin-rev"/>';
    } else if (auraId === "moons") {
      html +=
        '<path d="M32 48 A10 10 0 1 0 44 62 A8 8 0 1 1 32 48 Z" fill="#FEF08A" opacity="0.88" class="svg-float-slow"/>' +
        '<path d="M168 48 A10 10 0 1 1 156 62 A8 8 0 1 0 168 48 Z" fill="#BAE6FD" opacity="0.88" class="svg-float-slow"/>';
    } else if (auraId === "starfall") {
      html +=
        '<circle cx="100" cy="88" r="63" fill="none" stroke="#FDE68A" stroke-width="1.8" stroke-dasharray="10 6" opacity="0.7" class="svg-spin"/>' +
        sparkle(28, 44, 6, "#FDE68A", 0.95) +
        sparkle(172, 46, 5.5, "#BAE6FD", 0.95) +
        sparkle(36, 126, 4.5, "#F9A8D4", 0.9) +
        sparkle(166, 124, 5, "#FFFFFF", 0.92);
    } else if (auraId === "wings") {
      html +=
        '<path d="M68 88 Q20 40 16 78 Q34 92 52 94 Q28 112 42 122 Q60 116 70 104 Z" fill="' + elemGlow + '" opacity="0.34" stroke="#FFFFFF" stroke-width="1.4"/>' +
        '<path d="M132 88 Q180 40 184 78 Q166 92 148 94 Q172 112 158 122 Q140 116 130 104 Z" fill="' + elemGlow + '" opacity="0.34" stroke="#FFFFFF" stroke-width="1.4"/>';
    } else if (auraId === "supernova") {
      html +=
        '<circle cx="100" cy="88" r="68" fill="none" stroke="#FDE047" stroke-width="2.4" stroke-dasharray="11 5 3 5" opacity="0.86" class="svg-spin"/>' +
        '<circle cx="100" cy="88" r="56" fill="none" stroke="#F472B6" stroke-width="1.6" stroke-dasharray="4 6" opacity="0.75" class="svg-spin-rev"/>' +
        sparkle(22, 34, 7, "#FDE047", 0.96) +
        sparkle(178, 38, 6.5, "#67E8F9", 0.96) +
        sparkle(24, 130, 5, "#F472B6", 0.9) +
        sparkle(176, 128, 5.5, "#FFFFFF", 0.94);
    }

    /* Stage 4–5 Celestial Evolution Rings */
    if (stage >= 4 && auraId !== "supernova") {
      html +=
        '<circle cx="100" cy="88" r="64" fill="none" stroke="' + elemGlow + '" stroke-width="2" stroke-dasharray="8 6" opacity="0.62" class="svg-spin"/>' +
        sparkle(26, 42, 5.5, "#FFF7C2", 0.92) +
        sparkle(174, 44, 5, elemGlow, 0.92);
    }
    if (stage >= 5) {
      html +=
        '<circle cx="100" cy="88" r="71" fill="none" stroke="#FFFFFF" stroke-width="1.3" stroke-dasharray="3 8" opacity="0.55" class="svg-spin-rev"/>';
    }

    /* Mystic Path Ascension Crest behind pet (Stage 3+ choice) */
    if (mysticPath === "solar") {
      html += '<circle cx="100" cy="70" r="36" fill="none" stroke="#F59E0B" stroke-width="2.2" stroke-dasharray="4 4" opacity="0.72" class="svg-spin"/>';
    } else if (mysticPath === "lunar") {
      html += '<path d="M100 22 A36 36 0 1 0 132 72 A28 28 0 1 1 100 22 Z" fill="#BAE6FD" opacity="0.28"/>';
    } else if (mysticPath === "astral") {
      html +=
        '<polyline points="26,56 46,38 66,48" fill="none" stroke="#E9D5FF" stroke-width="1.2" opacity="0.65"/>' +
        '<polyline points="174,56 154,38 134,48" fill="none" stroke="#E9D5FF" stroke-width="1.2" opacity="0.65"/>' +
        sparkle(46, 38, 3.8, "#E9D5FF", 0.92) +
        sparkle(154, 38, 3.8, "#E9D5FF", 0.92);
    }

    return html;
  }

  /* ========================================================================
     #001 LUMIFOX -> EMBERKIT -> ASTRALFOX -> CELESTAIL -> KITSUNOVA
     ======================================================================== */
  function renderKitsune(stage, p, uid, eyeStyle) {
    var bodyFill = "url(#body_" + uid + ")";
    var tailCount = stage === 1 ? 1 : stage === 2 ? 3 : stage === 3 ? 5 : stage === 4 ? 7 : 9;
    var tails = "";
    for (var i = 0; i < tailCount; i++) {
      var spread = tailCount === 1 ? 0 : (i / (tailCount - 1)) * 2 - 1;
      var angle = spread * (stage >= 4 ? 62 : 44);
      var len = stage >= 4 ? 60 : stage >= 2 ? 52 : 44;
      tails +=
        '<g transform="translate(100,122) rotate(' + angle + ')">' +
        '<path d="M0 0 Q' + (spread >= 0 ? 18 : -18) + " " + (-len * 0.55) + " 0 " + (-len) +
        " Q" + (spread >= 0 ? -15 : 15) + " " + (-len * 0.55) + ' 0 0 Z" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<path d="M-5 ' + (-len + 16) + " Q0 " + (-len - 3) + " 5 " + (-len + 16) + " Q0 " + (-len + 9) + ' -5 ' + (-len + 16) + ' Z" fill="' + p.secondary + '"/>' +
        "</g>";
    }

    var wisps =
      stage >= 2
        ? '<circle cx="38" cy="76" r="5" fill="' + p.accent + '" opacity="0.88" class="svg-float-slow"/>' +
          '<circle cx="162" cy="74" r="5" fill="' + p.accent + '" opacity="0.88" class="svg-float-slow"/>' +
          sparkle(38, 76, 3.6, "#FFFFFF", 0.95) + sparkle(162, 74, 3.6, "#FFFFFF", 0.95)
        : "";

    return (
      '<g class="pet-body">' +
      tails + wisps +
      /* Fluffy chibi body & neck ruff */
      '<ellipse cx="100" cy="119" rx="23" ry="20" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      '<path d="M78 106 Q100 124 122 106 Q116 96 100 100 Q84 96 78 106 Z" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2"/>' +
      /* Oversized adorable fox ears */
      '<path d="M74 68 L58 26 L92 50 Z" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M126 68 L142 26 L108 50 Z" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M73 61 L64 36 L86 52 Z" fill="#FFD1E3"/>' +
      '<path d="M127 61 L136 36 L114 52 Z" fill="#FFD1E3"/>' +
      /* Chibi round fox face */
      '<ellipse cx="100" cy="77" rx="30" ry="25" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      '<path d="M74 82 Q100 98 126 82 Q115 99 100 101 Q85 99 74 82 Z" fill="' + p.secondary + '"/>' +
      /* Mystic forehead star gem */
      sparkle(100, 58, 4.6, p.accent, 0.95) +
      renderCuteEyes(86, 114, 75, p.accent, eyeStyle) +
      /* Cute tiny nose & cat-like smile */
      '<ellipse cx="100" cy="83" rx="2.8" ry="2" fill="#1C1A2E"/>' +
      '<path d="M94 87 Q97 91 100 87 Q103 91 106 87" stroke="#1C1A2E" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      /* Little paws */
      '<ellipse cx="88" cy="137" rx="7.5" ry="5" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2"/>' +
      '<ellipse cx="112" cy="137" rx="7.5" ry="5" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2"/>' +
      "</g>"
    );
  }

  /* ========================================================================
     #002 CHRONOMEW -> SANDLYNX -> AEONSPHINX -> SOLARKIN -> SOLARCHON
     ======================================================================== */
  function renderSphinx(stage, p, uid, eyeStyle) {
    var bodyFill = "url(#body_" + uid + ")";
    var wings = "";
    if (stage >= 2) {
      var wScale = stage >= 4 ? 1.15 : 0.92;
      wings =
        '<g transform="translate(100,100) scale(' + wScale + ') translate(-100,-100)">' +
        '<path d="M74 96 Q28 54 22 86 Q38 102 54 98 Q34 114 48 120 Q64 116 76 108 Z" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M126 96 Q172 54 178 86 Q162 102 146 98 Q166 114 152 120 Q136 116 124 108 Z" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M70 94 Q40 70 32 84" stroke="' + p.accent + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M130 94 Q160 70 168 84" stroke="' + p.accent + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        "</g>";
    }

    return (
      '<g class="pet-body">' +
      wings +
      /* Curled glowing star-tail */
      '<path d="M122 126 Q152 124 150 96 Q148 82 138 86" stroke="' + bodyFill + '" stroke-width="7.5" fill="none" stroke-linecap="round"/>' +
      '<path d="M122 126 Q152 124 150 96 Q148 82 138 86" stroke="#1C1A2E" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.35"/>' +
      sparkle(139, 85, 5.5, "#FFE066", 0.96) +
      /* Sitting cute cat body */
      '<ellipse cx="100" cy="118" rx="26" ry="22" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      '<ellipse cx="100" cy="121" rx="14" ry="14" fill="' + p.secondary + '"/>' +
      /* Jeweled royal collar + floating hourglass */
      '<path d="M77 104 Q100 116 123 104" stroke="' + p.accent + '" stroke-width="5.5" fill="none" stroke-linecap="round"/>' +
      '<polygon points="96,108 104,108 100,114 104,120 96,120 100,114" fill="#FFE066" stroke="#1C1A2E" stroke-width="1.4"/>' +
      /* Cat ears */
      '<path d="M72 68 L64 34 L90 52 Z" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M128 68 L136 34 L110 52 Z" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M73 61 L69 43 L85 53 Z" fill="#FFD1E3"/>' +
      '<path d="M127 61 L131 43 L115 53 Z" fill="#FFD1E3"/>' +
      /* Round kitten head */
      '<ellipse cx="100" cy="76" rx="30" ry="25" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      /* Forehead moon crescent */
      '<path d="M97 56 A4.5 4.5 0 1 0 104 62 A3.6 3.6 0 1 1 97 56 Z" fill="#FFE066"/>' +
      renderCuteEyes(86, 114, 75, p.accent, eyeStyle) +
      '<ellipse cx="100" cy="83" rx="2.6" ry="1.9" fill="#FF8DB4"/>' +
      '<path d="M94 87 Q97 91 100 87 Q103 91 106 87" stroke="#1C1A2E" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      /* Cute paws */
      '<ellipse cx="87" cy="138" rx="8" ry="5.5" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2.1"/>' +
      '<ellipse cx="113" cy="138" rx="8" ry="5.5" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2.1"/>' +
      "</g>"
    );
  }

  /* ========================================================================
     #003 DEWDROP -> MISTWING -> PLUMEZEL -> AURORACOATL -> STARCOATL
     ======================================================================== */
  function renderQuetzal(stage, p, uid, eyeStyle) {
    var bodyFill = "url(#body_" + uid + ")";
    var plumes =
      stage >= 2
        ? '<path d="M76 96 Q34 62 28 92 Q46 108 76 108 Z" fill="' + p.accent + '" stroke="#1C1A2E" stroke-width="2.2"/>' +
          '<path d="M124 96 Q166 62 172 92 Q154 108 124 108 Z" fill="' + p.accent + '" stroke="#1C1A2E" stroke-width="2.2"/>'
        : "";
    var extraRibbon =
      stage >= 3
        ? '<path d="M118 128 Q160 112 162 72 Q164 50 148 44" stroke="' + p.accent + '" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="0.88"/>' +
          sparkle(148, 44, 5, "#FFE066", 0.95)
        : "";

    return (
      '<g class="pet-body">' +
      plumes + extraRibbon +
      /* Coiled luminous sky-serpent body */
      '<path d="M100 94 C132 94 134 128 100 132 C68 136 68 112 96 112" stroke="' + bodyFill + '" stroke-width="22" fill="none" stroke-linecap="round"/>' +
      '<path d="M100 94 C132 94 134 128 100 132 C68 136 68 112 96 112" stroke="#1C1A2E" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.28"/>' +
      /* Soft glowing belly stripe */
      '<path d="M100 99 C124 100 124 124 100 128" stroke="' + p.secondary + '" stroke-width="7.5" fill="none" stroke-linecap="round"/>' +
      /* Blossom feather crest */
      '<path d="M84 54 Q76 30 92 44 Q100 22 108 44 Q124 30 116 54 Z" fill="' + p.accent + '" stroke="#1C1A2E" stroke-width="2.1" stroke-linejoin="round"/>' +
      /* Round adorable head */
      '<ellipse cx="100" cy="74" rx="29" ry="24" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      '<ellipse cx="100" cy="84" rx="18" ry="11" fill="' + p.secondary + '" opacity="0.85"/>' +
      renderCuteEyes(86, 114, 72, "#22D3EE", eyeStyle) +
      /* Sweet smiling mouth */
      '<path d="M93 84 Q100 90 107 84" stroke="#1C1A2E" stroke-width="2.1" fill="none" stroke-linecap="round"/>' +
      /* Floating crystal dewdrop */
      '<path d="M44 104 Q48 92 52 104 A4.5 4.5 0 1 1 44 104 Z" fill="#A5F3FC" stroke="#1C1A2E" stroke-width="1.4" class="svg-float-slow"/>' +
      "</g>"
    );
  }

  /* ========================================================================
     #004 PEBBLEGRYPH -> PRISMBEAK -> RUNEGRYPH -> AETHERWING -> AUREOGRYPH
     ======================================================================== */
  function renderGriffin(stage, p, uid, eyeStyle) {
    var bodyFill = "url(#body_" + uid + ")";
    var wingSpan = stage >= 3 ? 1.15 : 0.92;

    return (
      '<g class="pet-body">' +
      /* Crystalline Owl-Griffin Wings */
      '<g transform="translate(100,104) scale(' + wingSpan + ') translate(-100,-104)">' +
      '<path d="M74 98 Q30 62 24 96 Q44 114 74 112 Z" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<path d="M126 98 Q170 62 176 96 Q156 114 126 112 Z" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<polygon points="34,88 46,84 42,96" fill="' + p.accent + '"/>' +
      '<polygon points="166,88 154,84 158,96" fill="' + p.accent + '"/>' +
      "</g>" +
      /* Round fluffy owl-griffin body */
      '<ellipse cx="100" cy="117" rx="27" ry="23" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      '<ellipse cx="100" cy="119" rx="18" ry="16" fill="' + p.secondary + '"/>' +
      /* Cute geometric diamond chest crystal */
      '<polygon points="100,104 107,114 100,124 93,114" fill="' + p.accent + '" stroke="#1C1A2E" stroke-width="1.6"/>' +
      /* Tufted crystal ears */
      '<path d="M74 60 L60 32 L88 48 Z" fill="' + p.accent + '" stroke="#1C1A2E" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M126 60 L140 32 L112 48 Z" fill="' + p.accent + '" stroke="#1C1A2E" stroke-width="2.2" stroke-linejoin="round"/>' +
      /* Big round owl face */
      '<ellipse cx="100" cy="75" rx="30" ry="25" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      '<ellipse cx="100" cy="77" rx="23" ry="17" fill="' + p.secondary + '" opacity="0.92"/>' +
      renderCuteEyes(86, 114, 74, "#38BDF8", eyeStyle) +
      /* Cute tiny golden beak */
      '<polygon points="96,79 104,79 100,86" fill="#FBBF24" stroke="#1C1A2E" stroke-width="1.7" stroke-linejoin="round"/>' +
      /* Little paws/talons */
      '<ellipse cx="87" cy="138" rx="8" ry="5" fill="#FBBF24" stroke="#1C1A2E" stroke-width="2"/>' +
      '<ellipse cx="113" cy="138" rx="8" ry="5" fill="#FBBF24" stroke="#1C1A2E" stroke-width="2"/>' +
      /* Orbiting prism gems at Stage 2+ */
      (stage >= 2
        ? '<polygon points="44,60 49,53 54,60 49,67" fill="#93C5FD" stroke="#1C1A2E" stroke-width="1.4" class="svg-float-slow"/>' +
          '<polygon points="146,60 151,53 156,60 151,67" fill="#FDE047" stroke="#1C1A2E" stroke-width="1.4" class="svg-float-slow"/>'
        : "") +
      "</g>"
    );
  }

  /* ========================================================================
     #005 SPARKLING -> NIMBUSJAY -> VOLTCREST -> STORMRALIS -> TEMPESRIX
     ======================================================================== */
  function renderThunderbird(stage, p, uid, eyeStyle) {
    var bodyFill = "url(#body_" + uid + ")";
    return (
      '<g class="pet-body">' +
      /* Fluffy glowing cloud cushion underneath */
      '<g opacity="0.95">' +
      '<circle cx="76" cy="134" r="14" fill="#EFF6FF" stroke="#1C1A2E" stroke-width="2"/>' +
      '<circle cx="100" cy="136" r="16" fill="#FFFFFF" stroke="#1C1A2E" stroke-width="2"/>' +
      '<circle cx="124" cy="134" r="14" fill="#EFF6FF" stroke="#1C1A2E" stroke-width="2"/>' +
      '<rect x="74" y="128" width="52" height="16" fill="#FFFFFF"/>' +
      "</g>" +
      /* Star-tipped thunder wings */
      '<path d="M74 96 Q24 54 20 88 L42 94 L28 110 Q56 114 76 106 Z" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<path d="M126 96 Q176 54 180 88 L158 94 L172 110 Q144 114 124 106 Z" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.3" stroke-linejoin="round"/>' +
      '<path d="M36 84 L52 94" stroke="' + p.accent + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M164 84 L148 94" stroke="' + p.accent + '" stroke-width="3" stroke-linecap="round"/>' +
      /* Puffball body */
      '<ellipse cx="100" cy="108" rx="26" ry="22" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      '<ellipse cx="100" cy="112" rx="16" ry="14" fill="' + p.secondary + '"/>' +
      /* Lightning tuft crest */
      '<path d="M92 50 L100 28 L104 44 L114 34 L108 52 Z" fill="' + p.accent + '" stroke="#1C1A2E" stroke-width="2" stroke-linejoin="round"/>' +
      /* Round cute bird head */
      '<ellipse cx="100" cy="74" rx="29" ry="24" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      renderCuteEyes(86, 114, 73, "#FDE047", eyeStyle) +
      '<polygon points="95,79 105,79 100,86" fill="#FBBF24" stroke="#1C1A2E" stroke-width="1.7" stroke-linejoin="round"/>' +
      (stage >= 3
        ? '<path d="M32 54 L42 64 L36 66 L46 78" stroke="#FDE047" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
          '<path d="M168 54 L158 64 L164 66 L154 78" stroke="#FDE047" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
        : "") +
      "</g>"
    );
  }

  /* ========================================================================
     #006 EMBERLING -> STARDRAKE -> PRISMWYRM -> NEBULADRAKE -> MYTHICWYRM
     ======================================================================== */
  function renderWyrm(stage, p, uid, eyeStyle) {
    var bodyFill = "url(#body_" + uid + ")";
    var wScale = stage >= 3 ? 1.16 : 0.88;
    return (
      '<g class="pet-body">' +
      /* Starry fairy-dragon wings */
      '<g transform="translate(100,100) scale(' + wScale + ') translate(-100,-100)">' +
      '<path d="M74 96 Q24 48 20 84 Q38 96 52 94 Q32 114 48 118 Q64 114 76 106 Z" fill="' + p.accent + '" opacity="0.88" stroke="#1C1A2E" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<path d="M126 96 Q176 48 180 84 Q162 96 148 94 Q168 114 152 118 Q136 114 124 106 Z" fill="' + p.accent + '" opacity="0.88" stroke="#1C1A2E" stroke-width="2.2" stroke-linejoin="round"/>' +
      sparkle(42, 82, 3.6, "#FFFFFF", 0.9) + sparkle(158, 82, 3.6, "#FFFFFF", 0.9) +
      "</g>" +
      /* Cute tail with glowing star-flame tip */
      '<path d="M122 126 Q154 126 154 96" stroke="' + bodyFill + '" stroke-width="9" fill="none" stroke-linecap="round"/>' +
      sparkle(155, 88, 9, "#FDE047", 0.96) +
      sparkle(155, 88, 5, "#FFFFFF", 0.98) +
      /* Cozy chibi dragon belly */
      '<ellipse cx="100" cy="118" rx="26" ry="22" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      '<ellipse cx="100" cy="120" rx="16" ry="15" fill="' + p.secondary + '"/>' +
      /* Heart-star crystal gem on chest */
      '<path d="M100 121 C91 114 93 106 100 111 C107 106 109 114 100 121 Z" fill="' + p.accent + '" stroke="#1C1A2E" stroke-width="1.5"/>' +
      /* Rounded pearl baby horns */
      '<path d="M77 56 Q68 38 76 32 Q84 40 88 50 Z" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2.1" stroke-linejoin="round"/>' +
      '<path d="M123 56 Q132 38 124 32 Q116 40 112 50 Z" fill="' + p.secondary + '" stroke="#1C1A2E" stroke-width="2.1" stroke-linejoin="round"/>' +
      /* Round adorable baby dragon head */
      '<ellipse cx="100" cy="75" rx="30" ry="24" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.4"/>' +
      renderCuteEyes(86, 114, 73, "#FDE047", eyeStyle) +
      '<path d="M92 85 Q100 91 108 85" stroke="#1C1A2E" stroke-width="2.1" fill="none" stroke-linecap="round"/>' +
      '<polygon points="94,86 96,90 98,86" fill="#FFFFFF"/>' +
      '<polygon points="102,86 104,90 106,86" fill="#FFFFFF"/>' +
      /* Cute stubby feet */
      '<ellipse cx="87" cy="138" rx="8.5" ry="5.5" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.1"/>' +
      '<ellipse cx="113" cy="138" rx="8.5" ry="5.5" fill="' + bodyFill + '" stroke="#1C1A2E" stroke-width="2.1"/>' +
      "</g>"
    );
  }

  /* ------------------------------------------------------------------------
     HEADGEAR (10 CUTE & MYSTICAL OPTIONS)
     ------------------------------------------------------------------------ */
  function renderHeadgear(id) {
    if (!id || id === "none") return "";
    if (id === "bow") {
      return (
        '<g transform="translate(100,48)">' +
        '<path d="M0 0 L-16 -10 Q-20 0 -14 8 Z" fill="#F472B6" stroke="#1C1A2E" stroke-width="1.8"/>' +
        '<path d="M0 0 L16 -10 Q20 0 14 8 Z" fill="#F472B6" stroke="#1C1A2E" stroke-width="1.8"/>' +
        '<circle cx="0" cy="0" r="4.5" fill="#FDE047" stroke="#1C1A2E" stroke-width="1.6"/>' +
        "</g>"
      );
    }
    if (id === "flowers") {
      return (
        '<path d="M74 52 Q100 38 126 52" stroke="#16A34A" stroke-width="3.6" fill="none" stroke-linecap="round"/>' +
        '<circle cx="82" cy="47" r="4.5" fill="#F9A8D4" stroke="#1C1A2E" stroke-width="1.3"/>' +
        '<circle cx="100" cy="43" r="5" fill="#FDE047" stroke="#1C1A2E" stroke-width="1.3"/>' +
        '<circle cx="118" cy="47" r="4.5" fill="#93C5FD" stroke="#1C1A2E" stroke-width="1.3"/>'
      );
    }
    if (id === "goggles") {
      return (
        '<circle cx="86" cy="73" r="9.5" fill="rgba(165,243,252,0.24)" stroke="#F59E0B" stroke-width="2.6"/>' +
        '<circle cx="114" cy="73" r="9.5" fill="rgba(165,243,252,0.24)" stroke="#F59E0B" stroke-width="2.6"/>' +
        '<line x1="95.5" y1="73" x2="104.5" y2="73" stroke="#F59E0B" stroke-width="2.6"/>'
      );
    }
    if (id === "wizard") {
      return (
        '<ellipse cx="100" cy="51" rx="34" ry="7" fill="#3B1D60" stroke="#1C1A2E" stroke-width="2.1"/>' +
        '<path d="M76 50 Q94 18 118 22 Q112 38 124 50 Z" fill="#5B21B6" stroke="#1C1A2E" stroke-width="2.1"/>' +
        sparkle(98, 36, 4.5, "#FDE047", 0.96)
      );
    }
    if (id === "tiara") {
      return (
        '<path d="M78 52 Q100 32 122 52" fill="none" stroke="#E2E8F0" stroke-width="3.6" stroke-linecap="round"/>' +
        '<polygon points="100,32 105,43 100,50 95,43" fill="#67E8F9" stroke="#1C1A2E" stroke-width="1.5"/>' +
        sparkle(100, 29, 3.6, "#FFFFFF", 0.95)
      );
    }
    if (id === "kitsune") {
      return (
        '<g transform="translate(124,46) rotate(18)">' +
        '<ellipse cx="0" cy="0" rx="11" ry="9" fill="#FFFFFF" stroke="#1C1A2E" stroke-width="1.8"/>' +
        '<path d="M-8 -5 L-11 -13 L-3 -8 Z" fill="#FFFFFF" stroke="#1C1A2E" stroke-width="1.6"/>' +
        '<path d="M8 -5 L11 -13 L3 -8 Z" fill="#FFFFFF" stroke="#1C1A2E" stroke-width="1.6"/>' +
        '<path d="M-6 0 Q-3 -2 0 0 M2 0 Q5 -2 8 0" stroke="#E11D48" stroke-width="1.6" fill="none"/>' +
        "</g>"
      );
    }
    if (id === "horns") {
      return (
        '<path d="M76 52 Q60 28 70 18 Q82 32 88 46 Z" fill="#A5F3FC" stroke="#1C1A2E" stroke-width="2"/>' +
        '<path d="M124 52 Q140 28 130 18 Q118 32 112 46 Z" fill="#A5F3FC" stroke="#1C1A2E" stroke-width="2"/>'
      );
    }
    if (id === "crown") {
      return (
        '<polygon points="81,51 83,31 93,42 100,26 107,42 117,31 119,51" fill="#FBBF24" stroke="#1C1A2E" stroke-width="2.1" stroke-linejoin="round"/>' +
        '<circle cx="100" cy="43" r="3.4" fill="#38BDF8" stroke="#1C1A2E" stroke-width="1.2"/>'
      );
    }
    if (id === "halo") {
      return (
        '<ellipse cx="100" cy="23" rx="26" ry="6.2" fill="none" stroke="#FDE047" stroke-width="3.8" opacity="0.96"/>' +
        sparkle(100, 16, 4.8, "#FFFFFF", 0.96)
      );
    }
    return "";
  }

  /* ------------------------------------------------------------------------
     FLOATING RELICS & MINI-FAMILIARS (9 OPTIONS)
     ------------------------------------------------------------------------ */
  function renderRelic(id) {
    if (!id || id === "none") return "";
    if (id === "lantern") {
      return (
        '<g transform="translate(158,112)" class="svg-float-slow">' +
        '<circle cx="0" cy="4" r="14" fill="#FDE047" opacity="0.22"/>' +
        '<rect x="-7" y="-5" width="14" height="18" rx="6" fill="#F59E0B" stroke="#1C1A2E" stroke-width="1.8"/>' +
        '<rect x="-4" y="-1" width="8" height="10" rx="3" fill="#FEF9C3"/>' +
        "</g>"
      );
    }
    if (id === "bell") {
      return (
        '<g transform="translate(158,114)" class="svg-float-slow">' +
        '<circle cx="0" cy="0" r="10" fill="#FDE047" stroke="#1C1A2E" stroke-width="1.8"/>' +
        '<line x1="-9" y1="0" x2="9" y2="0" stroke="#B45309" stroke-width="1.8"/>' +
        '<circle cx="0" cy="3" r="2.2" fill="#1C1A2E"/>' +
        "</g>"
      );
    }
    if (id === "wand") {
      return (
        '<g transform="translate(156,116) rotate(-25)" class="svg-float-slow">' +
        '<line x1="0" y1="16" x2="0" y2="-8" stroke="#F472B6" stroke-width="3.5" stroke-linecap="round"/>' +
        sparkle(0, -11, 8, "#FDE047", 0.98) +
        "</g>"
      );
    }
    if (id === "grimoire") {
      return (
        '<g transform="translate(148,112)" class="svg-float-slow">' +
        '<rect x="0" y="0" width="22" height="17" rx="3" fill="#6D28D9" stroke="#FDE047" stroke-width="2"/>' +
        sparkle(11, 8.5, 4.2, "#A5F3FC", 0.95) +
        "</g>"
      );
    }
    if (id === "moon-orb") {
      return (
        '<g transform="translate(160,114)" class="svg-float-slow">' +
        '<circle cx="0" cy="0" r="12" fill="#38BDF8" opacity="0.25"/>' +
        '<circle cx="0" cy="0" r="8.5" fill="#E0F2FE" stroke="#1C1A2E" stroke-width="1.6"/>' +
        '<path d="M-2 -5 A5 5 0 1 0 4 4 A4 4 0 1 1 -2 -5 Z" fill="#FBBF24"/>' +
        "</g>"
      );
    }
    if (id === "shield") {
      return (
        '<g transform="translate(148,104)" class="svg-float-slow">' +
        '<path d="M12 0 L24 6 L22 19 L12 27 L2 19 L0 6 Z" fill="#2563EB" stroke="#FDE047" stroke-width="2"/>' +
        '<polygon points="12,5 17,13 12,20 7,13" fill="#A5F3FC"/>' +
        "</g>"
      );
    }
    if (id === "astrolabe") {
      return (
        '<g transform="translate(160,116)" class="svg-float-slow">' +
        '<circle cx="0" cy="0" r="12" fill="none" stroke="#FBBF24" stroke-width="2.4"/>' +
        '<ellipse cx="0" cy="0" rx="12" ry="5" fill="none" stroke="#67E8F9" stroke-width="1.6" transform="rotate(-30)"/>' +
        '<circle cx="0" cy="0" r="3" fill="#FFFFFF"/>' +
        "</g>"
      );
    }
    if (id === "star-sprite") {
      return (
        '<g transform="translate(160,110)" class="svg-float-slow">' +
        '<circle cx="0" cy="0" r="13" fill="#FDE047" opacity="0.28"/>' +
        sparkle(0, 0, 11, "#FEF08A", 0.96) +
        '<circle cx="-2.5" cy="-0.5" r="1.3" fill="#1C1A2E"/>' +
        '<circle cx="2.5" cy="-0.5" r="1.3" fill="#1C1A2E"/>' +
        '<path d="M-1.8 2.2 Q0 3.8 1.8 2.2" stroke="#1C1A2E" stroke-width="1.1" fill="none"/>' +
        "</g>"
      );
    }
    return "";
  }

  /* ------------------------------------------------------------------------
     SVG CARD FX OVERLAY PARTICLES (Layered above creature inside card)
     ------------------------------------------------------------------------ */
  function renderCardFxSvg(cardFx) {
    if (!cardFx || cardFx === "none") return "";
    if (cardFx === "starlight-rain") {
      return (
        '<g class="fx-svg-layer">' +
        sparkle(24, 24, 5, "#FEF08A", 0.95, "svg-twinkle") +
        sparkle(62, 18, 3.8, "#FFFFFF", 0.9, "svg-twinkle") +
        sparkle(144, 22, 4.5, "#BAE6FD", 0.92, "svg-twinkle") +
        sparkle(178, 52, 5.2, "#FEF08A", 0.95, "svg-twinkle") +
        sparkle(22, 128, 4.2, "#BAE6FD", 0.88, "svg-twinkle") +
        sparkle(174, 134, 4.6, "#FFFFFF", 0.9, "svg-twinkle") +
        "</g>"
      );
    }
    if (cardFx === "sakura-drift") {
      return (
        '<g class="fx-svg-layer">' +
        '<ellipse cx="26" cy="30" rx="5" ry="2.6" fill="#FBCFE8" transform="rotate(-30 26 30)" class="svg-float-slow"/>' +
        '<ellipse cx="170" cy="40" rx="5.5" ry="2.8" fill="#F9A8D4" transform="rotate(24 170 40)" class="svg-float-slow"/>' +
        '<ellipse cx="44" cy="130" rx="4.5" ry="2.4" fill="#FBCFE8" transform="rotate(18 44 130)" class="svg-float-slow"/>' +
        '<ellipse cx="158" cy="136" rx="5" ry="2.5" fill="#F472B6" transform="rotate(-22 158 136)" class="svg-float-slow"/>' +
        "</g>"
      );
    }
    if (cardFx === "arcane-runes") {
      return (
        '<g class="fx-svg-layer" fill="#FDE68A" font-family="serif" font-size="11" opacity="0.82">' +
        '<text x="16" y="34" class="svg-twinkle">✦</text>' +
        '<text x="174" y="38" class="svg-twinkle">☾</text>' +
        '<text x="18" y="142" class="svg-twinkle">✧</text>' +
        '<text x="172" y="144" class="svg-twinkle">◈</text>' +
        "</g>"
      );
    }
    if (cardFx === "lightning-surge") {
      return (
        '<g class="fx-svg-layer" stroke="#FDE047" stroke-width="2" fill="none" stroke-linecap="round">' +
        '<path d="M14 26 L26 40 L18 42 L30 58" class="svg-twinkle"/>' +
        '<path d="M186 22 L174 38 L182 40 L168 56" class="svg-twinkle"/>' +
        "</g>"
      );
    }
    if (cardFx === "cosmic-nebula") {
      return (
        '<g class="fx-svg-layer">' +
        sparkle(22, 26, 6, "#FDE047", 0.98, "svg-twinkle") +
        sparkle(178, 28, 6, "#67E8F9", 0.98, "svg-twinkle") +
        sparkle(28, 138, 5, "#F472B6", 0.92, "svg-twinkle") +
        sparkle(174, 138, 5.5, "#E9D5FF", 0.95, "svg-twinkle") +
        "</g>"
      );
    }
    return "";
  }

  /* ------------------------------------------------------------------------
     PUBLIC RENDER ENTRYPOINT (Returns SVG wrapped in FX-ready card container)
     ------------------------------------------------------------------------ */
  function renderPetSVG(options) {
    renderCounter += 1;
    var uid = "p" + renderCounter;
    var speciesId = options.species || "kitsune";
    var stage = options.stage || 1;
    var cosmetics = options.cosmetics || {};
    var mysticPath = options.mysticPath || "none";
    var palette = findItem(window.PET_DATA.cosmetics.palettes, cosmetics.palette || "sakura-fox");
    var backdrop = findItem(window.PET_DATA.cosmetics.backdrops, cosmetics.backdrop || "starlit-meadow");
    var showBackdrop = options.showBackdrop !== false;
    var flip = options.flip ? ' transform="translate(200,0) scale(-1,1)"' : "";
    var elem = getElementForSpecies(speciesId);
    var elemGlow = elem ? elem.glow : "#FFE48A";

    var primaryLight = shadeHex(palette.primary, 0.30);
    var primaryDark = shadeHex(palette.primary, -0.20);

    var defs =
      "<defs>" +
      '<linearGradient id="bg_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + backdrop.bg1 + '"/>' +
      '<stop offset="100%" stop-color="' + backdrop.bg2 + '"/>' +
      "</linearGradient>" +
      '<linearGradient id="body_' + uid + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + primaryLight + '"/>' +
      '<stop offset="56%" stop-color="' + palette.primary + '"/>' +
      '<stop offset="100%" stop-color="' + primaryDark + '"/>' +
      "</linearGradient>" +
      '<radialGradient id="aura_' + uid + '" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="' + elemGlow + '" stop-opacity="0.88"/>' +
      '<stop offset="65%" stop-color="' + palette.accent + '" stop-opacity="0.25"/>' +
      '<stop offset="100%" stop-color="' + palette.accent + '" stop-opacity="0"/>' +
      "</radialGradient>" +
      "</defs>";

    var eyeStyle = cosmetics.eyes || "starry";
    var body = "";
    if (speciesId === "kitsune") body = renderKitsune(stage, palette, uid, eyeStyle);
    else if (speciesId === "quetzal") body = renderQuetzal(stage, palette, uid, eyeStyle);
    else if (speciesId === "sphinx") body = renderSphinx(stage, palette, uid, eyeStyle);
    else if (speciesId === "griffin") body = renderGriffin(stage, palette, uid, eyeStyle);
    else if (speciesId === "thunderbird") body = renderThunderbird(stage, palette, uid, eyeStyle);
    else body = renderWyrm(stage, palette, uid, eyeStyle);

    var mythicCrown =
      stage >= 5 && (!cosmetics.headgear || cosmetics.headgear === "none")
        ? '<ellipse cx="100" cy="22" rx="24" ry="5.5" fill="none" stroke="#FDE047" stroke-width="3" opacity="0.95"/>'
        : "";

    var status = options.status || {};
    var statusSvg = "";
    if (status.shiny) {
      statusSvg +=
        '<g class="fx-svg-layer">' +
        sparkle(26, 22, 6.2, "#FEF08A", 0.98, "svg-twinkle") +
        sparkle(174, 24, 5.8, "#F9A8D4", 0.96, "svg-twinkle") +
        sparkle(34, 140, 5.2, "#67E8F9", 0.95, "svg-twinkle") +
        sparkle(168, 136, 5.6, "#FDE047", 0.98, "svg-twinkle") +
        "</g>";
    }
    if (status.messy) {
      statusSvg +=
        '<g class="fx-svg-layer" opacity="0.92">' +
        '<circle cx="42" cy="136" r="8" fill="#8B6F4E" stroke="#4A3728" stroke-width="1.5"/>' +
        '<circle cx="50" cy="141" r="6" fill="#A0825E" stroke="#4A3728" stroke-width="1.3"/>' +
        '<path d="M44 124 Q40 116 45 109" stroke="#9CA3AF" stroke-width="2" fill="none" stroke-linecap="round" class="svg-float-slow"/>' +
        '<path d="M156 128 Q161 119 155 112" stroke="#9CA3AF" stroke-width="2" fill="none" stroke-linecap="round" class="svg-float-slow"/>' +
        '<circle cx="158" cy="138" r="7" fill="#8B6F4E" stroke="#4A3728" stroke-width="1.5"/>' +
        "</g>";
    }
    if (status.sick) {
      statusSvg +=
        '<g class="fx-svg-layer">' +
        '<ellipse cx="100" cy="34" rx="22" ry="6" fill="none" stroke="#84CC16" stroke-width="2.4" stroke-dasharray="5 4" class="svg-float-slow"/>' +
        '<circle cx="144" cy="54" r="5.5" fill="#A3E635" stroke="#1C1A2E" stroke-width="1.4" class="svg-float-slow"/>' +
        '<text x="132" y="42" font-size="14">🤢</text>' +
        "</g>";
    }
    if (status.hungry && !status.runaway) {
      statusSvg +=
        '<g class="fx-svg-layer svg-float-slow">' +
        '<rect x="134" y="18" width="46" height="24" rx="10" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/>' +
        '<text x="157" y="34" text-anchor="middle" font-size="13">🍎?</text>' +
        "</g>";
    }
    if (status.prism) {
      statusSvg +=
        '<g class="fx-svg-layer">' +
        '<ellipse cx="100" cy="24" rx="34" ry="8" fill="none" stroke="#38BDF8" stroke-width="2.4" opacity="0.9"/>' +
        '<ellipse cx="100" cy="24" rx="26" ry="5.5" fill="none" stroke="#F472B6" stroke-width="2.2" opacity="0.95"/>' +
        sparkle(100, 14, 6.5, "#FEF08A", 0.99, "svg-twinkle") +
        sparkle(56, 30, 4.4, "#67E8F9", 0.94, "svg-twinkle") +
        sparkle(144, 30, 4.4, "#F9A8D4", 0.94, "svg-twinkle") +
        "</g>";
    }
    if (status.runaway) {
      statusSvg +=
        '<g class="fx-svg-layer">' +
        '<rect x="18" y="64" width="164" height="40" rx="12" fill="rgba(15,23,42,0.84)" stroke="#F59E0B" stroke-width="2"/>' +
        '<text x="100" y="88" text-anchor="middle" fill="#FEF3C7" font-family="sans-serif" font-weight="700" font-size="12">💨 WANDERED OFF!</text>' +
        "</g>";
    }

    var bodyOpacity = status.runaway ? ' opacity="0.22"' : "";
    var svg =
      '<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      speciesId + " stage " + stage + '" class="pet-svg">' +
      defs +
      renderBackdropLayer(backdrop, showBackdrop, uid, elemGlow) +
      "<g" + flip + bodyOpacity + ">" +
      renderAuraLayer(stage, palette, uid, elemGlow, cosmetics.aura || "soft", mysticPath) +
      '<g class="pet-bob">' +
      body +
      mythicCrown +
      renderHeadgear(cosmetics.headgear) +
      renderRelic(cosmetics.relic) +
      "</g></g>" +
      renderCardFxSvg(cosmetics.cardFx) +
      statusSvg +
      "</svg>";

    if (options.wrapCard === false) return svg;

    var fxClass = cosmetics.cardFx && cosmetics.cardFx !== "none" ? " card-fx--" + cosmetics.cardFx : "";
    var frameClass = cosmetics.frame && cosmetics.frame !== "classic" ? " card-frame--" + cosmetics.frame : "";
    var shinyClass = status.shiny ? " card-is-shiny" : "";
    var prismClass = status.prism ? " card-is-prism" : "";
    var shinyPill = status.shiny ? '<span class="card-shiny-tag">★ SHINY</span>' : "";
    var prismPill = status.prism ? '<span class="card-prism-tag">👑 PRISM</span>' : "";
    return '<div class="pet-card-surface' + fxClass + frameClass + shinyClass + prismClass + '">' + svg + shinyPill + prismPill + '<div class="card-holo-sheen" aria-hidden="true"></div></div>';
  }

  return {
    renderPetSVG: renderPetSVG
  };
})();
