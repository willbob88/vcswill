/* ==========================================================================
   MYTHIC PET ARENA — LAYERED ANIMATED SVG ART RENDERER
   Renders all 6 mythical/cultural companions across 4 evolution stages,
   with dynamic color palettes, headgear, relics, and arena backdrops.
   ========================================================================== */
window.PET_ART = (function () {
  "use strict";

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

  function renderBackdropLayer(backdrop, showBackdrop) {
    if (!showBackdrop) return "";
    var stars =
      backdrop.id === "observatory"
        ? '<circle cx="34" cy="28" r="1.8" fill="#FFF3C4" opacity="0.9"/><circle cx="72" cy="18" r="1.2" fill="#FFF3C4" opacity="0.7"/><circle cx="152" cy="24" r="2" fill="#FFF3C4" opacity="0.85"/><circle cx="176" cy="48" r="1.3" fill="#FFF3C4" opacity="0.75"/><path d="M168 20 L170 25 L175 27 L170 29 L168 34 L166 29 L161 27 L166 25 Z" fill="#FFE699" opacity="0.8"/>'
        : backdrop.id === "library"
        ? '<rect x="18" y="24" width="22" height="96" rx="2" fill="#3B2D20" opacity="0.6"/><rect x="160" y="24" width="22" height="96" rx="2" fill="#3B2D20" opacity="0.6"/><line x1="22" y1="48" x2="36" y2="48" stroke="#D9A84E" stroke-width="2" opacity="0.5"/><line x1="22" y1="74" x2="36" y2="74" stroke="#D9A84E" stroke-width="2" opacity="0.5"/><line x1="164" y1="48" x2="178" y2="48" stroke="#D9A84E" stroke-width="2" opacity="0.5"/>'
        : backdrop.id === "shrine"
        ? '<path d="M10 132 L58 66 L104 132 Z" fill="#132922" opacity="0.55"/><path d="M98 132 L148 58 L196 132 Z" fill="#132922" opacity="0.45"/><rect x="44" y="96" width="112" height="4" rx="2" fill="#D45B3E" opacity="0.45"/>'
        : backdrop.id === "oasis"
        ? '<circle cx="158" cy="36" r="18" fill="#F2C14E" opacity="0.28"/><path d="M0 126 Q55 104 115 124 T200 118 L200 165 L0 165 Z" fill="#4D371F" opacity="0.55"/>'
        : '<circle cx="156" cy="34" r="18" fill="#F6E3B4" opacity="0.16"/><path d="M24 128 Q100 116 176 128" stroke="#F6E3B4" stroke-width="1.5" opacity="0.18" fill="none"/>';

    return (
      '<defs><linearGradient id="bgGrad_' + backdrop.id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + backdrop.bg1 + '"/>' +
      '<stop offset="100%" stop-color="' + backdrop.bg2 + '"/>' +
      '</linearGradient></defs>' +
      '<rect width="200" height="170" rx="14" fill="url(#bgGrad_' + backdrop.id + ')"/>' +
      stars +
      '<ellipse cx="100" cy="144" rx="64" ry="12" fill="' + backdrop.floor + '" opacity="0.72"/>'
    );
  }

  function renderAuraLayer(stage, p) {
    if (stage < 3) return "";
    var outer =
      stage >= 4
        ? '<circle cx="100" cy="88" r="64" fill="none" stroke="' + p.accent + '" stroke-width="2" stroke-dasharray="6 5" opacity="0.65" class="svg-spin"/>' +
          '<circle cx="100" cy="88" r="52" fill="' + p.accent + '" opacity="0.13"/>'
        : '<circle cx="100" cy="88" r="56" fill="' + p.accent + '" opacity="0.12"/>' +
          '<circle cx="100" cy="88" r="56" fill="none" stroke="' + p.secondary + '" stroke-width="1.5" stroke-dasharray="4 6" opacity="0.4"/>';
    return outer;
  }

  function renderKitsune(stage, p) {
    var tails = "";
    if (stage === 1) {
      tails = '<path d="M124 116 Q156 106 150 82 Q140 76 130 96 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.5"/><path d="M148 84 Q143 81 139 88 L149 91 Z" fill="' + p.secondary + '"/>';
    } else if (stage === 2) {
      tails =
        '<path d="M122 114 Q162 114 162 84 Q146 74 128 98 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.5"/>' +
        '<path d="M120 106 Q152 72 134 56 Q120 64 116 96 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.5"/>' +
        '<circle cx="156" cy="86" r="6" fill="' + p.secondary + '"/><circle cx="136" cy="61" r="5.5" fill="' + p.secondary + '"/>';
    } else {
      tails =
        '<path d="M120 116 Q170 120 170 86 Q150 74 126 100 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.4"/>' +
        '<path d="M118 108 Q168 78 152 52 Q134 56 118 92 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.4"/>' +
        '<path d="M80 108 Q32 78 48 52 Q66 56 82 92 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.4"/>' +
        '<path d="M78 116 Q30 120 30 86 Q50 74 74 100 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.4"/>' +
        '<circle cx="164" cy="87" r="6" fill="' + p.secondary + '"/><circle cx="150" cy="56" r="5.5" fill="' + p.secondary + '"/>' +
        '<circle cx="50" cy="56" r="5.5" fill="' + p.secondary + '"/><circle cx="36" cy="87" r="6" fill="' + p.secondary + '"/>';
    }

    var bodyScale = stage === 1 ? 'transform="translate(0,8) scale(0.92)" transform-origin="100 100"' : "";
    var flame = stage >= 3 ? '<circle cx="100" cy="57" r="4" fill="' + p.accent + '"/>' : "";

    return (
      '<g ' + bodyScale + '>' +
      tails +
      '<ellipse cx="100" cy="116" rx="28" ry="22" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<ellipse cx="100" cy="120" rx="16" ry="14" fill="' + p.secondary + '"/>' +
      '<polygon points="74,64 66,34 90,52" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<polygon points="126,64 134,34 110,52" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<polygon points="74,58 70,42 84,52" fill="' + p.secondary + '"/>' +
      '<polygon points="126,58 130,42 116,52" fill="' + p.secondary + '"/>' +
      '<ellipse cx="100" cy="76" rx="29" ry="24" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<path d="M74 82 Q100 98 126 82 Q122 98 100 100 Q78 98 74 82 Z" fill="' + p.secondary + '"/>' +
      flame +
      '<circle cx="88" cy="75" r="4.2" fill="#172026"/><circle cx="112" cy="75" r="4.2" fill="#172026"/>' +
      '<circle cx="89.5" cy="73.5" r="1.5" fill="#FFFFFF"/><circle cx="113.5" cy="73.5" r="1.5" fill="#FFFFFF"/>' +
      '<polygon points="96,83 104,83 100,88" fill="#172026"/>' +
      '<ellipse cx="86" cy="136" rx="7" ry="4.5" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.2"/>' +
      '<ellipse cx="114" cy="136" rx="7" ry="4.5" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.2"/>' +
      '</g>'
    );
  }

  function renderQuetzal(stage, p) {
    var wings =
      stage >= 2
        ? '<path d="M76 98 Q34 74 36 106 Q54 118 76 112 Z" fill="' + p.accent + '" stroke="#172026" stroke-width="2.4"/>' +
          '<path d="M124 98 Q166 74 164 106 Q146 118 124 112 Z" fill="' + p.accent + '" stroke="#172026" stroke-width="2.4"/>'
        : "";
    var plumes =
      stage >= 2
        ? '<path d="M84 52 Q74 30 88 38 Q98 22 106 38 Q120 26 116 52 Z" fill="' + p.accent + '" stroke="#172026" stroke-width="2.2"/>'
        : '<path d="M92 54 Q100 38 108 54 Z" fill="' + p.accent + '" stroke="#172026" stroke-width="2.2"/>';

    return (
      '<g>' +
      wings +
      '<path d="M68 128 Q100 144 134 124 Q148 112 132 102 Q108 94 90 108 Q74 118 68 128 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<path d="M82 126 Q102 134 124 120" stroke="' + p.secondary + '" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      '<path d="M86 110 Q86 80 100 72 Q114 80 114 110 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<path d="M94 108 Q100 90 106 108 Z" fill="' + p.secondary + '"/>' +
      plumes +
      '<ellipse cx="100" cy="70" rx="26" ry="20" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<ellipse cx="100" cy="77" rx="18" ry="10" fill="' + p.secondary + '"/>' +
      '<circle cx="89" cy="67" r="4.2" fill="#172026"/><circle cx="111" cy="67" r="4.2" fill="#172026"/>' +
      '<circle cx="90.4" cy="65.6" r="1.5" fill="#FFFFFF"/><circle cx="112.4" cy="65.6" r="1.5" fill="#FFFFFF"/>' +
      '<path d="M93 78 Q100 83 107 78" stroke="#172026" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      (stage >= 3 ? '<circle cx="100" cy="58" r="3.5" fill="' + p.accent + '"/>' : "") +
      '</g>'
    );
  }

  function renderSphinx(stage, p) {
    var wings =
      stage >= 2
        ? '<path d="M74 96 Q38 68 42 102 Q58 112 76 108 Z" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.4"/>' +
          '<path d="M126 96 Q162 68 158 102 Q142 112 124 108 Z" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.4"/>'
        : "";
    var nemes =
      '<path d="M72 64 L62 102 L78 98 L82 70 Z" fill="' + p.accent + '" stroke="#172026" stroke-width="2.4"/>' +
      '<path d="M128 64 L138 102 L122 98 L118 70 Z" fill="' + p.accent + '" stroke="#172026" stroke-width="2.4"/>' +
      '<line x1="68" y1="80" x2="78" y2="80" stroke="' + p.secondary + '" stroke-width="2"/>' +
      '<line x1="122" y1="80" x2="132" y2="80" stroke="' + p.secondary + '" stroke-width="2"/>';

    return (
      '<g>' +
      wings +
      '<ellipse cx="100" cy="118" rx="34" ry="20" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<rect x="72" y="128" width="18" height="10" rx="5" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.3"/>' +
      '<rect x="110" y="128" width="18" height="10" rx="5" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.3"/>' +
      nemes +
      '<polygon points="78,60 72,38 92,52" fill="' + p.primary + '" stroke="#172026" stroke-width="2.5"/>' +
      '<polygon points="122,60 128,38 108,52" fill="' + p.primary + '" stroke="#172026" stroke-width="2.5"/>' +
      '<ellipse cx="100" cy="74" rx="25" ry="22" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<ellipse cx="100" cy="82" rx="13" ry="9" fill="' + p.secondary + '"/>' +
      '<circle cx="89" cy="72" r="4" fill="#172026"/><circle cx="111" cy="72" r="4" fill="#172026"/>' +
      '<circle cx="90.3" cy="70.7" r="1.4" fill="#FFFFFF"/><circle cx="112.3" cy="70.7" r="1.4" fill="#FFFFFF"/>' +
      '<polygon points="96,79 104,79 100,84" fill="#172026"/>' +
      '<path d="M84 102 Q100 112 116 102" stroke="' + p.accent + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      (stage >= 3 ? '<circle cx="100" cy="56" r="4" fill="' + p.accent + '" stroke="#172026" stroke-width="1.5"/>' : "") +
      '</g>'
    );
  }

  function renderGriffin(stage, p) {
    var wingSpan = stage >= 2 ? 1 : 0.72;
    var wings =
      '<g transform="translate(100,98) scale(' + wingSpan + ') translate(-100,-98)">' +
      '<path d="M74 96 Q28 60 32 98 Q50 118 76 110 Z" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.5"/>' +
      '<path d="M126 96 Q172 60 168 98 Q150 118 124 110 Z" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.5"/>' +
      '</g>';

    return (
      '<g>' +
      wings +
      '<ellipse cx="100" cy="116" rx="30" ry="22" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<ellipse cx="100" cy="112" rx="18" ry="15" fill="' + p.secondary + '"/>' +
      '<polygon points="78,60 72,38 92,54" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.4"/>' +
      '<polygon points="122,60 128,38 108,54" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.4"/>' +
      '<ellipse cx="100" cy="74" rx="26" ry="22" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<circle cx="88" cy="72" r="4.2" fill="#172026"/><circle cx="112" cy="72" r="4.2" fill="#172026"/>' +
      '<circle cx="89.4" cy="70.6" r="1.4" fill="#FFFFFF"/><circle cx="113.4" cy="70.6" r="1.4" fill="#FFFFFF"/>' +
      '<path d="M93 77 L107 77 L100 90 Z" fill="' + p.accent + '" stroke="#172026" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<ellipse cx="86" cy="136" rx="8" ry="5" fill="' + p.accent + '" stroke="#172026" stroke-width="2.2"/>' +
      '<ellipse cx="114" cy="136" rx="8" ry="5" fill="' + p.accent + '" stroke="#172026" stroke-width="2.2"/>' +
      '</g>'
    );
  }

  function renderThunderbird(stage, p) {
    var wingOuter = stage >= 2 ? 22 : 42;
    var wings =
      '<path d="M78 96 L' + wingOuter + ' 72 L' + (wingOuter + 8) + ' 92 L' + (wingOuter + 4) + ' 108 L78 112 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M122 96 L' + (200 - wingOuter) + ' 72 L' + (192 - wingOuter) + ' 92 L' + (196 - wingOuter) + ' 108 L122 112 Z" fill="' + p.primary + '" stroke="#172026" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M76 100 L' + (wingOuter + 14) + ' 88" stroke="' + p.accent + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M124 100 L' + (186 - wingOuter) + ' 88" stroke="' + p.accent + '" stroke-width="3" stroke-linecap="round"/>';

    return (
      '<g>' +
      wings +
      '<path d="M84 128 L100 144 L116 128 Z" fill="' + p.accent + '" stroke="#172026" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<ellipse cx="100" cy="108" rx="25" ry="26" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<polygon points="100,92 112,108 100,124 88,108" fill="' + p.secondary + '" stroke="#172026" stroke-width="2"/>' +
      '<polygon points="84,56 76,38 94,50" fill="' + p.accent + '" stroke="#172026" stroke-width="2.2"/>' +
      '<polygon points="116,56 124,38 106,50" fill="' + p.accent + '" stroke="#172026" stroke-width="2.2"/>' +
      '<circle cx="100" cy="68" r="22" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<circle cx="91" cy="66" r="4" fill="#FFFFFF"/><circle cx="109" cy="66" r="4" fill="#FFFFFF"/>' +
      '<circle cx="91" cy="66" r="2.2" fill="#172026"/><circle cx="109" cy="66" r="2.2" fill="#172026"/>' +
      '<polygon points="94,73 106,73 100,84" fill="' + p.accent + '" stroke="#172026" stroke-width="2.2" stroke-linejoin="round"/>' +
      '</g>'
    );
  }

  function renderWyrm(stage, p) {
    var wings =
      stage >= 2
        ? '<path d="M76 96 L32 64 L42 106 L74 112 Z" fill="' + p.accent + '" stroke="#172026" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path d="M124 96 L168 64 L158 106 L126 112 Z" fill="' + p.accent + '" stroke="#172026" stroke-width="2.5" stroke-linejoin="round"/>'
        : "";
    var tail =
      '<path d="M124 122 Q160 128 158 104" stroke="' + p.primary + '" stroke-width="8" stroke-linecap="round" fill="none"/>' +
      '<polygon points="154,96 168,100 156,110" fill="' + p.accent + '" stroke="#172026" stroke-width="2"/>';

    return (
      '<g>' +
      wings +
      tail +
      '<ellipse cx="100" cy="116" rx="29" ry="23" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<ellipse cx="100" cy="118" rx="16" ry="15" fill="' + p.secondary + '"/>' +
      '<line x1="88" y1="112" x2="112" y2="112" stroke="' + p.primary + '" stroke-width="1.8" opacity="0.5"/>' +
      '<line x1="88" y1="120" x2="112" y2="120" stroke="' + p.primary + '" stroke-width="1.8" opacity="0.5"/>' +
      '<path d="M80 54 L70 32 L90 48 Z" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M120 54 L130 32 L110 48 Z" fill="' + p.secondary + '" stroke="#172026" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<ellipse cx="100" cy="74" rx="27" ry="22" fill="' + p.primary + '" stroke="#172026" stroke-width="2.6"/>' +
      '<circle cx="88" cy="71" r="4.3" fill="#FFF3C4"/><circle cx="112" cy="71" r="4.3" fill="#FFF3C4"/>' +
      '<circle cx="88" cy="71" r="2.2" fill="#172026"/><circle cx="112" cy="71" r="2.2" fill="#172026"/>' +
      '<path d="M90 83 Q100 88 110 83" stroke="#172026" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="86" cy="136" rx="8" ry="5" fill="' + p.primary + '" stroke="#172026" stroke-width="2.2"/>' +
      '<ellipse cx="114" cy="136" rx="8" ry="5" fill="' + p.primary + '" stroke="#172026" stroke-width="2.2"/>' +
      '</g>'
    );
  }

  function renderHeadgear(headgearId) {
    if (!headgearId || headgearId === "none") return "";
    if (headgearId === "laurel") {
      return '<path d="M74 52 Q86 38 100 44 Q114 38 126 52" stroke="#2CA068" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="80" cy="46" r="3" fill="#63D19B"/><circle cx="100" cy="43" r="3.2" fill="#F2C14E"/><circle cx="120" cy="46" r="3" fill="#63D19B"/>';
    }
    if (headgearId === "spectacles") {
      return '<circle cx="88" cy="72" r="8.5" fill="rgba(255,255,255,0.22)" stroke="#E4A832" stroke-width="2.4"/><circle cx="112" cy="72" r="8.5" fill="rgba(255,255,255,0.22)" stroke="#E4A832" stroke-width="2.4"/><line x1="96.5" y1="72" x2="103.5" y2="72" stroke="#E4A832" stroke-width="2.4"/>';
    }
    if (headgearId === "compass") {
      return '<ellipse cx="100" cy="52" rx="30" ry="6.5" fill="#463527" stroke="#172026" stroke-width="2"/><path d="M80 51 Q100 30 120 51 Z" fill="#6B4F37" stroke="#172026" stroke-width="2"/><circle cx="100" cy="45" r="4" fill="#F2C14E"/>';
    }
    if (headgearId === "crest") {
      return '<path d="M80 50 Q100 28 120 50" stroke="#F2C14E" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="100" cy="42" r="5" fill="#D94E3B" stroke="#172026" stroke-width="1.8"/>';
    }
    if (headgearId === "crown") {
      return '<polygon points="82,52 84,34 94,44 100,30 106,44 116,34 118,52" fill="#F2C14E" stroke="#172026" stroke-width="2.2" stroke-linejoin="round"/><circle cx="100" cy="44" r="3" fill="#2A7F62"/>';
    }
    if (headgearId === "halo") {
      return '<ellipse cx="100" cy="28" rx="24" ry="6.5" fill="none" stroke="#FFE082" stroke-width="3.5" opacity="0.95"/>';
    }
    return "";
  }

  function renderRelic(relicId) {
    if (!relicId || relicId === "none") return "";
    if (relicId === "quill") {
      return '<g transform="translate(152,116) rotate(-20)"><path d="M0 16 Q6 -6 16 -14 Q16 4 4 16 Z" fill="#F2C14E" stroke="#172026" stroke-width="1.8"/><line x1="0" y1="16" x2="14" y2="-10" stroke="#FFF7DF" stroke-width="1.5"/></g>';
    }
    if (relicId === "scroll") {
      return '<g transform="translate(148,118)"><rect x="0" y="0" width="22" height="14" rx="3" fill="#F7E8C8" stroke="#172026" stroke-width="2"/><line x1="4" y1="5" x2="18" y2="5" stroke="#8C6D46" stroke-width="1.6"/><line x1="4" y1="9" x2="15" y2="9" stroke="#8C6D46" stroke-width="1.6"/></g>';
    }
    if (relicId === "shield") {
      return '<g transform="translate(148,108)"><path d="M12 0 L24 5 L22 18 L12 26 L2 18 L0 5 Z" fill="#2B6488" stroke="#F2C14E" stroke-width="2.2"/><circle cx="12" cy="12" r="4" fill="#F2C14E"/></g>';
    }
    if (relicId === "astrolabe") {
      return '<g transform="translate(158,118)"><circle cx="0" cy="0" r="12" fill="none" stroke="#F2C14E" stroke-width="2.4"/><circle cx="0" cy="0" r="6" fill="none" stroke="#FFE082" stroke-width="1.5"/><line x1="-12" y1="0" x2="12" y2="0" stroke="#F2C14E" stroke-width="1.6"/><circle cx="0" cy="0" r="2.2" fill="#FFF"/></g>';
    }
    return "";
  }

  function renderPetSVG(options) {
    var speciesId = options.species || "kitsune";
    var stage = options.stage || 1;
    var cosmetics = options.cosmetics || {};
    var palette = getPalette(cosmetics.palette || "amber-fox");
    var backdrop = getBackdrop(cosmetics.backdrop || "courtyard");
    var showBackdrop = options.showBackdrop !== false;
    var flip = options.flip ? ' transform="translate(200,0) scale(-1,1)"' : "";

    var body = "";
    if (speciesId === "kitsune") body = renderKitsune(stage, palette);
    else if (speciesId === "quetzal") body = renderQuetzal(stage, palette);
    else if (speciesId === "sphinx") body = renderSphinx(stage, palette);
    else if (speciesId === "griffin") body = renderGriffin(stage, palette);
    else if (speciesId === "thunderbird") body = renderThunderbird(stage, palette);
    else body = renderWyrm(stage, palette);

    var mythicCrown =
      stage >= 4 && (!cosmetics.headgear || cosmetics.headgear === "none")
        ? '<ellipse cx="100" cy="30" rx="20" ry="5" fill="none" stroke="#F2C14E" stroke-width="2.6" opacity="0.9"/>'
        : "";

    return (
      '<svg viewBox="0 0 200 170" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      speciesId + ' companion stage ' + stage + '" class="pet-svg">' +
      renderBackdropLayer(backdrop, showBackdrop) +
      '<g' + flip + '>' +
      renderAuraLayer(stage, palette) +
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
