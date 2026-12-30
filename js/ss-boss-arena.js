/* ==========================================================================
   VERMONT CREATURE SCHOOL — VCS FACULTY & STAFF DISCIPLINARY GUARDIANS ARENA
   - Preserves all 21 beloved Vermont Commons School Faculty/Staff Bosses
     from data-bosses.js, re-themed as Social Studies Disciplinary Guardians
   - Red-Team Patch #7: Dynamically scales Boss HP & question pool by the
     student's grade band (6, 8, 9, 12) + allows 1 equipped Creature Perk
     per battle phase so evolution choices mechanically matter in combat
   - Multi-phase synthesis: Recall -> Primary Source -> GEO/Inquiry Strike
   - Nickname-only high-score leaderboard
   ========================================================================== */
import { QUICK_CHECKS, PRIMARY_SOURCE_CASES, GEO_CHALLENGES } from "./ss-curriculum.js?v=28";
import { getCreatureMeta, getCreatureDisplayName, getSubfieldRelic, getActiveSpirit } from "./ss-creatures.js?v=29";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getGradeScaling(grade) {
  const g = String(grade || "6").toUpperCase();
  if (g === "6") return { hpMult: 0.72, atkMult: 0.80, label: "Grade 6 Explorer", minGradeXp: 40 };
  if (g === "7") return { hpMult: 0.80, atkMult: 0.85, label: "Grade 7 Wayfarer", minGradeXp: 60 };
  if (g === "8") return { hpMult: 0.88, atkMult: 0.90, label: "Grade 8 Scholar", minGradeXp: 80 };
  if (g === "9") return { hpMult: 0.98, atkMult: 0.98, label: "Grade 9 Vanguard", minGradeXp: 110 };
  if (g === "10") return { hpMult: 1.05, atkMult: 1.04, label: "Grade 10 Archivist", minGradeXp: 130 };
  if (g === "11") return { hpMult: 1.12, atkMult: 1.08, label: "Grade 11 Strategist", minGradeXp: 150 };
  if (g === "12") return { hpMult: 1.18, atkMult: 1.12, label: "Grade 12 Honors", minGradeXp: 170 };
  return { hpMult: 1.32, atkMult: 1.22, label: "AP Apex Exam Tier", minGradeXp: 200 };
}

/**
 * Grade-Weighted Boss Damage Scaling:
 * Prevents lower-grade XP farming from trivializing upper-grade/AP bosses.
 * Evaluates current-grade weighted mastery to compute an authentic damage multiplier (0.72x–1.15x).
 */
function getGradeWeightedBossPower(profile) {
  const g = String(profile?.grade || "6").toUpperCase();
  const scale = getGradeScaling(g);
  const gStat = profile?.gradeMastery?.[g] || { weightedXp: 0 };
  const legacyFloor = (!gStat.weightedXp && profile?.xp > 0 && ["6", "8", "9", "12"].includes(g))
    ? Math.round(profile.xp * 0.4)
    : 0;
  const effXp = (gStat.weightedXp || 0) + legacyFloor;
  const ratio = Math.min(1.2, effXp / Math.max(1, scale.minGradeXp));
  const isUpper = ["9", "10", "11", "12", "AP"].includes(g);
  const dmgMult = isUpper ? Number((0.72 + Math.min(0.43, ratio * 0.38)).toFixed(2)) : Number((0.92 + Math.min(0.2, ratio * 0.18)).toFixed(2));
  return {
    grade: g,
    effXp,
    targetXp: scale.minGradeXp,
    dmgMult,
    readyPct: Math.min(100, Math.round((effXp / Math.max(1, scale.minGradeXp)) * 100))
  };
}

function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildBossQuestions(grade) {
  const g = String(grade || "6");
  /* Pull shuffled grade-aligned + universal questions across Recall, Primary Source, and GEO */
  const q1 = shuffleArr(QUICK_CHECKS.filter((q) => q.grade_band === g || q.grade_band === "Universal"));
  const q2 = shuffleArr(QUICK_CHECKS.filter((q) => q.grade_band !== g && q.grade_band !== "Universal"));
  const recallPick = [...q1, ...q2].slice(0, 3).map((q) => ({
    phase: "Phase 1 · Disciplinary Recall",
    prompt: q.prompt,
    sourceA: null,
    sourceB: null,
    clues: null,
    choices: q.choices,
    answerIndex: q.answerIndex,
    explain: q.explain,
    badge: q.source_provenance?.badge || "C3 Framework"
  }));

  const psdPool = shuffleArr(PRIMARY_SOURCE_CASES.filter((p) => p.grade_band === g || p.grade_band === "Universal"));
  const psdFallback = shuffleArr(PRIMARY_SOURCE_CASES.filter((p) => p.grade_band !== g && p.grade_band !== "Universal"));
  const psdPick = [...psdPool, ...psdFallback].slice(0, 2).map((p) => ({
    phase: "Phase 2 · Primary Source Synthesis",
    prompt: p.prompt,
    sourceA: p.sourceA || null,
    sourceB: p.sourceB || null,
    clues: null,
    choices: p.choices,
    answerIndex: p.answerIndex,
    explain: p.explain,
    badge: p.source_provenance?.badge || "Primary Source"
  }));

  const geoPool = shuffleArr(GEO_CHALLENGES.whereInWorld || []);
  const geoPick = geoPool.slice(0, 1).map((w) => ({
    phase: "Phase 3 · GEO Spatial Finisher",
    prompt: "Where in the World? Use all three geographic clues below to pinpoint the location:",
    sourceA: null,
    sourceB: null,
    clues: Array.isArray(w.clues) ? w.clues : [],
    choices: w.choices,
    answerIndex: w.answerIndex,
    explain: w.fact,
    badge: "GEO Zone"
  }));

  return [...recallPick, ...psdPick, ...geoPick].map((q) => {
    const indexed = q.choices.map((text, idx) => ({ text, ok: idx === q.answerIndex }));
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }
    return {
      ...q,
      choices: indexed.map((x) => x.text),
      answerIndex: Math.max(0, indexed.findIndex((x) => x.ok))
    };
  });
}

function readLocalLeaderboard() {
  try {
    return JSON.parse(localStorage.getItem("vcs_ss_boss_lb_v1") || "[]");
  } catch { return []; }
}

function recordLocalLeaderboard(nickname, bossName, score, grade) {
  const lb = readLocalLeaderboard();
  lb.push({ nickname, bossName, score, grade, ts: new Date().toISOString().slice(0, 10) });
  lb.sort((a, b) => b.score - a.score);
  try { localStorage.setItem("vcs_ss_boss_lb_v1", JSON.stringify(lb.slice(0, 12))); } catch { /* ignore */ }
}

let bossSvgCounter = 0;

function renderBossSpriteSvg(boss, { width = 136, height = 136, compact = false } = {}) {
  bossSvgCounter += 1;
  const uid = `vcs_boss_${bossSvgCounter}`;
  const b = boss || {};
  const p = b.pal || { primary: "#f59e0b", secondary: "#fde047", dark: "#451a03", aura: "#fbbf24", eye: "#fef08a", beam: "#fde047" };
  const sil = b.silhouette || "griffin";
  const ink = "#101324";
  const sw = compact ? 3.2 : 2.6;
  const hasFlames = Boolean(b.twinFlameEyes || b.tier >= 4);

  let backWings = "";
  let tail = "";
  let body = "";
  let headAndCrest = "";
  let face = "";

  if (sil === "griffin") {
    /* Luminous Griffin-Owl / Tempest Griffin: feathered owl wings, facial disc, hooked golden beak, ear plumes */
    backWings = `
      <g class="vcs-wing-flap">
        <path d="M84 114 C36 62, 14 78, 22 122 C44 112, 60 120, 48 144 C66 134, 78 134, 90 132 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M136 114 C184 62, 206 78, 198 122 C176 112, 160 120, 172 144 C154 134, 142 134, 130 132 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M34 102 C50 96, 66 102, 80 112 M186 102 C170 96, 154 102, 140 112" fill="none" stroke="${p.secondary}" stroke-width="2" opacity="0.78"/>
      </g>`;
    tail = `<path class="vcs-tail-sway" d="M96 164 L110 194 L124 164 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    body = `
      <path d="M78 112 C72 148, 84 172, 110 174 C136 172, 148 148, 142 112 C136 96, 84 96, 78 112 Z" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M92 116 C96 146, 124 146, 128 116 C120 128, 100 128, 92 116 Z" fill="${p.secondary}" opacity="0.9"/>
      <path d="M88 170 L82 182 M94 172 L92 184 M126 172 L128 184 M132 170 L138 182" stroke="${p.secondary}" stroke-width="3.2" stroke-linecap="round"/>`;
    headAndCrest = `
      <g class="vcs-ear-twitch">
        <path d="M84 74 C66 44, 54 44, 62 66 C68 74, 76 78, 82 82 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}"/>
        <path d="M136 74 C154 44, 166 44, 158 66 C152 74, 144 78, 138 82 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}"/>
      </g>
      <ellipse cx="110" cy="86" rx="34" ry="30" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M84 82 C92 68, 106 72, 110 82 C114 72, 128 68, 136 82 C138 98, 124 108, 110 108 C96 108, 82 98, 84 82 Z" fill="#fef3c7" opacity="0.88"/>`;
    face = `<path d="M104 94 Q110 90 116 94 L110 108 Z" fill="#facc15" stroke="${ink}" stroke-width="2.2"/>`;
  } else if (sil === "stag") {
    /* Runic Stone Stag / Floating Nebula Deer: grand branching antlers & noble deer head */
    backWings = `
      <g class="vcs-ear-twitch">
        <path d="M88 64 C66 46, 48 34, 38 18 M62 42 L58 20 M70 50 L44 46" fill="none" stroke="${p.secondary}" stroke-width="5" stroke-linecap="round"/>
        <path d="M132 64 C154 46, 172 34, 182 18 M158 42 L162 20 M150 50 L176 46" fill="none" stroke="${p.secondary}" stroke-width="5" stroke-linecap="round"/>
      </g>`;
    body = `
      <path d="M80 114 C74 148, 84 176, 110 178 C136 176, 146 148, 140 114 C132 98, 88 98, 80 114 Z" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>
      <polygon points="110,118 124,136 110,156 96,136" fill="${p.secondary}" opacity="0.85" stroke="${ink}" stroke-width="2"/>`;
    headAndCrest = `
      <path d="M82 72 L64 60 L78 84 Z M138 72 L156 60 L142 84 Z" fill="${p.primary}" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M82 82 C82 58, 138 58, 138 82 C138 104, 124 118, 110 118 C96 118, 82 104, 82 82 Z" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>`;
    face = `<ellipse cx="110" cy="104" rx="8" ry="5" fill="${ink}"/><path d="M104 112 Q110 116 116 112" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`;
  } else if (sil === "phoenix" || sil === "pegasus") {
    /* Starlight Phoenix / Fractal Thunder Hawk / Flame-Maned Pegasus */
    backWings = `
      <g class="vcs-wing-flap">
        <path d="M82 114 C24 44, 10 88, 28 134 C48 118, 62 128, 52 152 C70 138, 80 136, 90 134 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M138 114 C196 44, 210 88, 192 134 C172 118, 158 128, 168 152 C150 138, 140 136, 130 134 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>`;
    tail = `<path class="vcs-tail-sway" d="M92 162 C98 188, 110 202, 110 202 C110 202, 122 188, 128 162 L110 176 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}"/>`;
    body = `<ellipse cx="110" cy="138" rx="32" ry="38" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>`;
    headAndCrest = `
      <path d="M96 62 L110 26 L124 62 L116 54 L110 66 L104 54 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      <ellipse cx="110" cy="86" rx="30" ry="27" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>`;
    face = sil === "phoenix"
      ? `<path d="M104 94 Q110 89 116 94 L110 108 Z" fill="#fde047" stroke="${ink}" stroke-width="2.2"/>`
      : `<path d="M98 102 Q110 112 122 102" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (sil === "dragon" || sil === "chimera" || sil === "leviathan") {
    /* Dragon / Chimera / Three-Winged Celestial Leviathan */
    const extraWings = sil === "leviathan"
      ? `<path d="M84 96 C26 24, 8 46, 36 88 Z M136 96 C194 24, 212 46, 184 88 Z" fill="${p.aura}" stroke="${ink}" stroke-width="${sw}" opacity="0.9"/>
         <path d="M84 142 C24 148, 22 184, 62 170 Z M136 142 C196 148, 198 184, 158 170 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}" opacity="0.9"/>`
      : "";
    backWings = `
      <g class="vcs-wing-flap">
        ${extraWings}
        <path d="M84 114 C22 52, 12 104, 44 142 L88 134 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <path d="M136 114 C198 52, 208 104, 176 142 L132 134 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      </g>`;
    tail = `<path class="vcs-tail-sway" d="M132 162 C164 172, 186 148, 178 122 L166 138 L146 148 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}"/>`;
    body = `
      <path d="M78 110 C70 148, 86 176, 110 178 C134 176, 150 148, 142 110 C134 94, 86 94, 78 110 Z" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M94 122 L126 122 L120 166 L100 166 Z" fill="${p.secondary}" opacity="0.82"/>`;
    const crown = sil === "chimera" || sil === "leviathan"
      ? `<polygon points="94,58 100,38 110,50 120,38 126,58" fill="#fde047" stroke="${ink}" stroke-width="2.2"/>`
      : "";
    headAndCrest = `
      <path d="M86 68 L62 30 L96 58 Z M134 68 L158 30 L124 58 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
      ${crown}
      <path d="M78 86 C78 58, 142 58, 142 86 C142 108, 126 118, 110 118 C94 118, 78 108, 78 86 Z" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>`;
    face = `<path d="M98 104 L104 109 L110 104 L116 109 L122 104" fill="none" stroke="${p.eye}" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (sil === "serpent") {
    /* Ethereal Raven-Serpent */
    backWings = `
      <g class="vcs-wing-flap">
        <path d="M80 104 C28 66, 22 116, 66 126 Z M140 104 C192 66, 198 116, 154 126 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}"/>
      </g>`;
    body = `<path d="M84 96 C82 126, 144 128, 136 156 C130 176, 76 184, 72 162 C70 144, 114 142, 110 116 Z" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>`;
    headAndCrest = `
      <path d="M98 58 Q110 30 122 58 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}"/>
      <ellipse cx="110" cy="84" rx="30" ry="26" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>`;
    face = `<path d="M100 100 Q110 108 120 100" fill="none" stroke="${p.eye}" stroke-width="2.3" stroke-linecap="round"/>`;
  } else if (sil === "bear" || sil === "sphinx") {
    /* Armored Rune-Bear / Astral Time-Sphinx */
    backWings = sil === "sphinx"
      ? `<g class="vcs-wing-flap"><path d="M80 114 C24 58, 22 118, 66 138 Z M140 114 C196 58, 198 118, 154 138 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}"/></g>`
      : `<path d="M60 116 Q50 152 74 166 L86 152 Z M160 116 Q170 152 146 166 L134 152 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}"/>`;
    body = `
      <rect x="70" y="100" width="80" height="78" rx="32" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M92 120 L110 112 L128 120 L110 150 Z" fill="${p.secondary}" opacity="0.85" stroke="${ink}" stroke-width="2"/>`;
    headAndCrest = sil === "sphinx"
      ? `<path d="M72 98 L82 54 L138 54 L148 98 L134 114 L86 114 Z" fill="${p.secondary}" stroke="${ink}" stroke-width="${sw}"/>
         <ellipse cx="110" cy="86" rx="28" ry="26" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>`
      : `<circle cx="80" cy="66" r="13" fill="${p.primary}" stroke="${ink}" stroke-width="${sw}"/>
         <circle cx="140" cy="66" r="13" fill="${p.primary}" stroke="${ink}" stroke-width="${sw}"/>
         <ellipse cx="110" cy="86" rx="35" ry="30" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>`;
    face = `<ellipse cx="110" cy="100" rx="12" ry="8" fill="#fef3c7" opacity="0.88"/><ellipse cx="110" cy="98" rx="5" ry="3.5" fill="${ink}"/>`;
  } else {
    /* Fox, Wolf, Feline (Astral Fox, Winged Kitsune, Prism Wolf, Lynx, Panther, Jaguar) */
    backWings = sil === "fox"
      ? `<g class="vcs-tail-sway">
           <path d="M74 148 C24 134, 24 84, 68 106 C38 104, 38 138, 72 158 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}"/>
           <path d="M146 148 C196 134, 196 84, 152 106 C182 104, 182 138, 148 158 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}"/>
         </g>`
      : `<g class="vcs-wing-flap">
           <path d="M80 116 C30 74, 32 124, 72 138 Z M140 116 C190 74, 188 124, 148 138 Z" fill="url(#${uid}_w)" stroke="${ink}" stroke-width="${sw}"/>
         </g>`;
    body = `
      <path d="M78 112 C74 148, 86 176, 110 178 C134 176, 146 148, 142 112 C134 96, 86 96, 78 112 Z" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>
      <path d="M94 114 L110 134 L126 114 L118 156 L102 156 Z" fill="#fef3c7" opacity="0.86"/>`;
    headAndCrest = `
      <g class="vcs-ear-twitch">
        <polygon points="82,76 66,32 102,62" fill="${p.primary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <polygon points="138,76 154,32 118,62" fill="${p.primary}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>
        <polygon points="83,70 73,44 96,63" fill="${p.secondary}"/>
        <polygon points="137,70 147,44 124,63" fill="${p.secondary}"/>
      </g>
      <path d="M76 86 C76 58, 144 58, 144 86 C142 106, 124 118, 110 118 C96 118, 78 106, 76 86 Z" fill="url(#${uid}_b)" stroke="${ink}" stroke-width="${sw}"/>`;
    face = `<polygon points="106,99 114,99 110,104" fill="${ink}"/><path d="M101 108 Q110 113 119 108" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  const eyeFlames = hasFlames
    ? `<path class="vcs-flame-eye" d="M88 86 C72 76, 60 80, 50 70 C62 88, 74 96, 90 92 Z" fill="${p.beam}" opacity="0.88"/>
       <path class="vcs-flame-eye" d="M132 86 C148 76, 160 80, 170 70 C158 88, 146 96, 130 92 Z" fill="${p.beam}" opacity="0.88"/>`
    : "";

  const eyes = `
    ${eyeFlames}
    <g>
      <path d="M86 84 C90 74, 102 76, 104 86 C100 94, 88 94, 86 84 Z" fill="#ffffff" stroke="${ink}" stroke-width="2.2"/>
      <circle cx="96" cy="85" r="4.8" fill="${p.eye}"/>
      <path d="M96 81 L98.5 85 L96 89 L93.5 85 Z" fill="${ink}"/>
      <circle cx="93.5" cy="82.5" r="1.8" fill="#ffffff"/>
      <path d="M134 84 C130 74, 118 76, 116 86 C120 94, 132 94, 134 84 Z" fill="#ffffff" stroke="${ink}" stroke-width="2.2"/>
      <circle cx="124" cy="85" r="4.8" fill="${p.eye}"/>
      <path d="M124 81 L126.5 85 L124 89 L121.5 85 Z" fill="${ink}"/>
      <circle cx="121.5" cy="82.5" r="1.8" fill="#ffffff"/>
    </g>`;

  const angularAura = (b.isSocialStudiesFaculty || (b.tier || 1) >= 3)
    ? `<polygon points="110,8 144,32 198,28 186,82 214,112 186,144 198,196 144,188 110,214 76,188 22,196 34,144 6,112 34,82 22,28 76,32" fill="none" stroke="${p.aura}" stroke-width="2" opacity="0.58"/>
       <polygon points="110,18 184,58 184,162 110,202 36,162 36,58" fill="none" stroke="${p.secondary}" stroke-width="1.5" stroke-dasharray="12 6" opacity="0.46"/>`
    : `<circle cx="110" cy="112" r="82" fill="none" stroke="${p.aura}" stroke-width="1.6" stroke-dasharray="10 7" opacity="0.5"/>`;

  return `
    <svg class="vcs-creature-svg vcs-creature-alive vcs-boss-svg${b.isSocialStudiesFaculty ? " is-faculty-tower" : ""}" viewBox="0 0 220 220" width="${width}" height="${height}" role="img" aria-label="${esc(b.name || "Guardian")} — ${esc(b.beastName || "Disciplinary Guardian")}" style="flex-shrink:0;">
      <defs>
        <radialGradient id="${uid}_aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${p.aura}" stop-opacity="0.38"/>
          <stop offset="70%" stop-color="${p.primary}" stop-opacity="0.12"/>
          <stop offset="100%" stop-color="${p.dark}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${uid}_b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${p.primary}"/>
          <stop offset="68%" stop-color="${p.dark}"/>
          <stop offset="100%" stop-color="${p.secondary}"/>
        </linearGradient>
        <linearGradient id="${uid}_w" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${p.secondary}"/>
          <stop offset="100%" stop-color="${p.primary}"/>
        </linearGradient>
      </defs>
      <circle cx="110" cy="112" r="98" fill="url(#${uid}_aura)"/>
      ${angularAura}
      <ellipse cx="110" cy="192" rx="58" ry="12" fill="rgba(2,6,23,0.52)"/>
      ${backWings}
      ${tail}
      ${body}
      ${headAndCrest}
      ${eyes}
      ${face}
      <circle class="vcs-creature-mote" cx="38" cy="54" r="3.5" fill="${p.secondary}"/>
      <circle class="vcs-creature-mote vcs-creature-mote--2" cx="182" cy="64" r="3" fill="${p.aura}"/>
      <circle class="vcs-creature-mote vcs-creature-mote--3" cx="174" cy="166" r="2.8" fill="${p.eye}"/>
    </svg>`;
}

export function mountBossArena({ hostEl, profile, onBossVictory }) {
  if (!hostEl) return;
  const engine = window.VCS_CREATURE_ENGINE;
  const bossData = window.VCS_BOSS_DATA || {
    TIERS: [{ tier: 1, name: "Tier 1 — Campus Gatekeepers", unlockAt: 0 }],
    BOSSES: [{
      id: "char-danis", num: 1, tier: 1, name: "Char Danis", title: "Guardian of the Front Desk",
      beastName: "Luminous Griffin-Owl", silhouette: "griffin",
      pal: { primary: "#f59e0b", secondary: "#fde047", dark: "#451a03", aura: "#fbbf24", eye: "#fef08a", beam: "#fde047" },
      maxHp: 560, atk: 18, coins: 65, xp: 60,
      quips: { intro: "Prove your Social Studies mastery!", playerCrit: "Sharp evidence!", bossAttack: "Check your sources!", defeat: "Cleared for the upper halls!" }
    }]
  };

  let activeBoss = null;
  let battleState = null;

  function startBattle(boss) {
    activeBoss = boss;
    const scale = getGradeScaling(profile.grade);
    const maxHp = Math.round((boss.maxHp || 480) * scale.hpMult);
    const questions = buildBossQuestions(profile.grade);
    const activeSpirit = getActiveSpirit(profile);
    const bonusHp = activeSpirit?.bonus?.kind === "boss_hp" ? (Number(activeSpirit.bonus.value) || 15) : 0;
    const startPlayerHp = 100 + bonusHp;
    battleState = {
      questions,
      idx: 0,
      answeredCount: 0,
      playerHp: startPlayerHp,
      playerMaxHp: startPlayerHp,
      bossHp: maxHp,
      bossMaxHp: maxHp,
      atk: Math.round((boss.atk || 18) * scale.atkMult),
      perkUsedThisPhase: false,
      doubleNextStrike: false,
      perkShield: false,
      wardArmed: false,
      eliminatedChoices: [],
      answered: false,
      chosenIdx: null,
      rightCount: 0,
      score: 0,
      log: `${boss.name} (${boss.title}): "${boss.quips?.intro || "Show me your inquiry skills!"}"`
    };
    engine?.playSfx("hit");
    /* Signature WebGPU/PixiJS Boss Entrance Aura for Social Studies Faculty Masters */
    const bx = window.innerWidth * 0.68;
    const by = 220;
    if (typeof window.VCS_FX_STAGE?.triggerBossEntranceAura === "function") {
      window.VCS_FX_STAGE.triggerBossEntranceAura(boss.id, bx, by);
    } else {
      window.VCS_FX_STAGE?.triggerShockwave(bx, by, boss.pal?.aura || "#fde047", 240);
    }
    if (boss.id === "elena-young" || boss.id === "william-shield") {
      window.VCS_AUDIO?.playBossStrike?.();
    }
    render();
  }

  function renderBattle() {
    const b = activeBoss;
    const st = battleState;
    const cId = profile.activeCreatureId || "geo";
    const cMeta = getCreatureMeta(cId);
    const cSlot = profile.creatures[cId];
    const activeSpirit = getActiveSpirit(profile);
    const stageName = getCreatureDisplayName(cId, cSlot);
    const cName = cSlot.customName ? `${cSlot.customName} (${stageName})` : stageName;
    const shortName = cSlot.customName || stageName;
    const branchObj = cSlot.branch ? cMeta.branches[cSlot.branch] : null;
    const creatureSvg = engine
      ? engine.renderCreatureSvg(cId, {
          stage: cSlot.stage, branch: branchObj, biomeSkin: cSlot.biomeSkin,
          eclipse: Boolean(cSlot.eclipseMode), magicCircle: cMeta.magicCircle,
          equipped: cSlot.equipped, equippedRelic: getSubfieldRelic(cSlot.equippedRelic),
          halos: profile.halos, displayName: shortName, width: 124, height: 124, lod: "card"
        })
      : "";
    const bossSize = b.isSocialStudiesFaculty ? 196 : (b.tier >= 3 ? 176 : 158);
    const bossSvg = renderBossSpriteSvg(b, { width: bossSize, height: bossSize });

    if (st.bossHp <= 0 || st.playerHp <= 0 || st.idx >= st.questions.length) {
      const answeredTotal = Math.max(1, st.answeredCount || st.idx);
      const won = st.playerHp > 0 && (st.bossHp <= 0 || st.rightCount >= Math.ceil(st.questions.length * 0.65));
      if (won && st.bossHp > 0) {
        st.bossHp = 0; /* Mastery Finisher clears remaining HP cleanly */
      }
      if (won && !st._recorded) {
        st._recorded = true;
        profile.bossProgress = profile.bossProgress || { defeated: [], highScores: {} };
        if (!profile.bossProgress.defeated.includes(b.id)) profile.bossProgress.defeated.push(b.id);
        const finalScore = st.score + st.playerHp * 3;
        profile.bossProgress.highScores[b.id] = Math.max(finalScore, profile.bossProgress.highScores[b.id] || 0);
        recordLocalLeaderboard(profile.displayName, b.name, finalScore, profile.grade);
        engine?.playSfx("evolve");
        if (typeof onBossVictory === "function") {
          onBossVictory({
            boss: b,
            domainId: cId,
            rightCount: st.rightCount,
            totalCount: answeredTotal,
            score: finalScore
          });
        }
      }
      return `
        <div class="ss-card ss-card--gold" style="text-align:center;max-width:680px;margin:0 auto;">
          <span class="ss-kicker">${won ? "VCS Faculty Guardian Cleared!" : "Retreat & Regroup"}</span>
          <h2 class="ss-title">${won ? `🏆 Victory over ${esc(b.name)}!` : `⚔️ ${esc(b.name)} Held the Line`}</h2>
          ${won && b.victoryCrestName ? `<div style="margin:0.35rem 0 0.6rem;display:flex;justify-content:center;gap:0.45rem;flex-wrap:wrap;"><span class="ss-pill ss-pill--gold">🏅 Unlocked Crest: ${esc(b.victoryCrestName)}</span>${b.victoryHaloName ? `<span class="ss-pill ss-pill--teal">💎 Orbiting Gem: ${esc(b.victoryHaloName)}</span>` : ""}</div>` : ""}
          <div style="display:flex;justify-content:center;align-items:center;gap:1.25rem;margin:0.5rem 0;">
            ${creatureSvg}
            <span style="font-weight:800;color:var(--ss-muted);">VS</span>
            <div style="opacity:${won ? "0.45" : "1"};">${bossSvg}</div>
          </div>
          <p style="color:var(--ss-muted);">${won ? esc(b.quips?.defeat || "Outstanding synthesis!") : "Review your Primary Source Detective cases or upgrade your companion, then challenge again!"}</p>
          <div style="display:flex;justify-content:center;gap:0.65rem;flex-wrap:wrap;margin:1rem 0;">
            <span class="ss-pill ss-pill--teal">Accuracy: ${st.rightCount} / ${answeredTotal}</span>
            <span class="ss-pill ss-pill--gold">Battle Score: ${st.score + (won ? st.playerHp * 3 : 0)}</span>
          </div>
          <div style="display:flex;justify-content:center;gap:0.6rem;flex-wrap:wrap;">
            ${!won ? `<button type="button" class="ss-btn ss-btn--teal" id="boss-retry-battle">⚔️ Retry Battle</button>` : ""}
            <button type="button" class="ss-btn ss-btn--gold" id="boss-return-roster">Return to Boss Roster</button>
          </div>
        </div>
      `;
    }

    const q = st.questions[st.idx];
    const pPct = Math.max(0, Math.round((st.playerHp / st.playerMaxHp) * 100));
    const bPct = Math.max(0, Math.round((st.bossHp / st.bossMaxHp) * 100));
    const bossShieldPhase = st.idx >= 3 && st.idx <= 4;
    const wardCount = profile.perks?.bossShield || 0;
    const bossCardClass = `ss-card ss-boss-tower-card${b.isSocialStudiesFaculty ? " is-faculty" : ""}${b.id === "elena-young" ? " is-elena" : ""}`;

    return `
      <div class="ss-card ss-card--gold">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
          <div>
            <span class="ss-badge ss-badge--bloom">${esc(q.phase)}</span>
            <span class="ss-badge ss-badge--prov">${esc(q.badge)}</span>
            ${bossShieldPhase ? `<span class="ss-badge" style="border-color:#fb7185;color:#fda4af;">🛡️ Boss Shield Phase — Primary Evidence Breaks Shield!</span>` : ""}
          </div>
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="boss-flee">&larr; Exit Battle</button>
        </div>

        <div class="ss-boss-versus-grid">
          <div class="ss-card" style="padding:0.85rem;display:flex;flex-direction:column;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:0.75rem;">
              ${creatureSvg}
              <div style="flex:1;">
                <span class="ss-kicker">Your VCS Companion</span>
                <div><strong>${esc(cName)}</strong> <span style="font-size:0.75rem;color:var(--ss-muted);">Stage ${cSlot.stage}${cSlot.eclipseMode ? " · 🌙 Eclipse" : ""}</span></div>
                <div style="font-size:0.78rem;margin:0.3rem 0 0.2rem;">HP ${st.playerHp} / ${st.playerMaxHp}</div>
                <div class="ss-bar-track"><div class="ss-bar-fill" style="width:${pPct}%;background:linear-gradient(90deg,#4ade80,#2dd4bf);"></div></div>
                ${activeSpirit ? `<div style="margin-top:0.35rem;font-size:0.72rem;color:#c4b5fd;">🗝️ Partner: <strong>${esc(activeSpirit.name)}</strong> (${esc(activeSpirit.bonus.label)})</div>` : ""}
              </div>
            </div>
            <div style="margin-top:0.65rem;display:flex;gap:0.45rem;flex-wrap:wrap;align-items:center;">
              <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="boss-use-perk" ${st.perkUsedThisPhase || st.answered ? "disabled" : ""}>
                ✨ Companion Perk: ${esc(cMeta.bossPerk.name)}
              </button>
              ${st.wardArmed
                ? `<span class="ss-badge ss-badge--c3" id="boss-ward-active">🛡️ Shield Ward Armed (${wardCount})</span>`
                : (wardCount > 0
                    ? `<button type="button" class="ss-btn ss-btn--sm" id="boss-use-ward" ${st.answered ? "disabled" : ""}>🛡️ Shield Ward (${wardCount})</button>`
                    : "")}
            </div>
          </div>

          <div class="${bossCardClass}" style="padding:0.85rem;border-color:${b.isSocialStudiesFaculty ? (b.pal?.aura || "#facc15") : "rgba(148,163,184,0.28)"};">
            <div style="display:flex;align-items:center;gap:0.85rem;">
              <div style="flex:1;min-width:0;">
                <span class="ss-kicker" style="color:${b.pal?.secondary || "#fde047"};">${b.isSocialStudiesFaculty ? "⚡ Towering VCS Social Studies Faculty Master" : `VCS Disciplinary Guardian · Tier ${b.tier}`}</span>
                <h3 style="margin:0.12rem 0 0.15rem;font-size:1.22rem;">${esc(b.name)}</h3>
                <div style="font-size:0.78rem;color:var(--ss-muted);margin-bottom:0.42rem;">${esc(b.title)} · <strong>${esc(b.beastName || "Guardian Beast")}</strong></div>
                <div style="font-size:0.78rem;margin-bottom:0.22rem;">Boss HP ${st.bossHp} / ${st.bossMaxHp}</div>
                <div class="ss-bar-track"><div class="ss-bar-fill" style="width:${bPct}%;background:linear-gradient(90deg,${b.pal?.primary || "#fb7185"},${b.pal?.secondary || "#f97316"});"></div></div>
                ${b.victoryHaloName ? `<div style="margin-top:0.35rem;font-size:0.7rem;color:#fde047;">💎 Victory Reward: <strong>${esc(b.victoryHaloName)}</strong></div>` : ""}
              </div>
              ${bossSvg}
            </div>
            <p style="margin:0.55rem 0 0;font-size:0.8rem;color:#fde047;font-style:italic;">${esc(st.log)}</p>
          </div>
        </div>

        ${(q.sourceA || q.sourceB) ? `
          <div class="ss-grid-2" style="margin-bottom:0.75rem;">
            ${q.sourceA ? `
              <div class="ss-source-box">
                <strong style="font-size:0.8rem;color:#fde047;">${esc(q.sourceA.label)}</strong>
                ${q.sourceA.meta ? `<div style="font-size:0.72rem;color:var(--ss-muted);">${esc(q.sourceA.meta)}</div>` : ""}
                <blockquote>"${esc(q.sourceA.excerpt)}"</blockquote>
              </div>
            ` : ""}
            ${q.sourceB ? `
              <div class="ss-source-box" style="border-left-color:#38bdf8;">
                <strong style="font-size:0.8rem;color:#38bdf8;">${esc(q.sourceB.label)}</strong>
                ${q.sourceB.meta ? `<div style="font-size:0.72rem;color:var(--ss-muted);">${esc(q.sourceB.meta)}</div>` : ""}
                <blockquote>"${esc(q.sourceB.excerpt)}"</blockquote>
              </div>
            ` : ""}
          </div>
        ` : ""}
        <h3 style="margin:0.35rem 0 0.75rem;font-size:1.05rem;">Q${st.idx + 1}/${st.questions.length}: ${esc(q.prompt)}</h3>
        ${q.clues && q.clues.length ? `
          <div class="ss-source-box" style="margin-bottom:0.75rem;">
            ${q.clues.map((cl) => `<p style="margin:0.22rem 0;font-size:0.86rem;">${esc(cl)}</p>`).join("")}
          </div>
        ` : ""}
        <div>
          ${q.choices.map((ch, ci) => {
            const hidden = st.eliminatedChoices.includes(ci);
            let cls = "ss-choice-btn";
            if (st.answered) {
              if (ci === q.answerIndex) cls += " is-correct";
              else if (ci === st.chosenIdx) cls += " is-wrong";
            }
            return `<button type="button" class="${cls}" data-boss-choice="${ci}" ${st.answered || hidden ? "disabled" : ""} style="${hidden ? "opacity:0.28;text-decoration:line-through;" : ""}">${esc(ch)}</button>`;
          }).join("")}
        </div>
        ${st.answered ? `
          <div class="ss-source-box" style="margin-top:0.6rem;border-left-color:${st.chosenIdx === q.answerIndex ? "#4ade80" : "#fb7185"};">
            <strong>${st.chosenIdx === q.answerIndex ? "⚡ Critical Evidence Strike!" : "🛡️ Boss Counterattacked!"}</strong>
            <p style="margin:0.25rem 0 0;font-size:0.84rem;">${esc(q.explain)}</p>
            <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" style="margin-top:0.6rem;" id="boss-next-q">Continue &rarr;</button>
          </div>
        ` : ""}
      </div>
    `;
  }

  let activeTierFilter = "3";

  function renderRoster() {
    const defeated = profile.bossProgress?.defeated || [];
    const scale = getGradeScaling(profile.grade);
    const power = getGradeWeightedBossPower(profile);
    const lb = readLocalLeaderboard();
    const selectedTier = activeTierFilter == null ? "3" : String(activeTierFilter);
    const visibleTiers = selectedTier === "all"
      ? bossData.TIERS
      : bossData.TIERS.filter((t) => String(t.tier) === selectedTier);

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.75rem;">
        <div>
          <span class="ss-kicker">Vermont Commons School · Social Studies Faculty &amp; Staff Guardians</span>
          <h2 class="ss-title" style="margin:0;">VCS Boss Arena</h2>
        </div>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
          <span class="ss-pill ss-pill--teal">${esc(scale.label)} · ${Math.round(power.dmgMult * 100)}% Power</span>
          <span class="ss-pill ss-pill--gold">Defeated: ${defeated.length} / ${bossData.BOSSES.length}</span>
        </div>
      </div>

      <div class="ss-chip-row" style="margin-bottom:0.9rem;">
        <button type="button" class="ss-chip ${selectedTier === "3" ? "is-active" : ""}" data-boss-tier="3">🔥 Social Studies Faculty (2)</button>
        ${bossData.TIERS.filter((t) => t.tier !== 3).map((t) => {
          const unlocked = defeated.length >= (t.unlockAt || 0);
          const cnt = bossData.BOSSES.filter((b) => b.tier === t.tier).length;
          return `<button type="button" class="ss-chip ${selectedTier === String(t.tier) ? "is-active" : ""}" data-boss-tier="${t.tier}">
            ${unlocked ? "⚔️" : "🔒"} Tier ${t.tier} (${cnt})
          </button>`;
        }).join("")}
        <button type="button" class="ss-chip ${selectedTier === "all" ? "is-active" : ""}" data-boss-tier="all">All (${bossData.BOSSES.length})</button>
      </div>

      ${visibleTiers.map((tierObj) => {
        const tierBosses = bossData.BOSSES.filter((b) => b.tier === tierObj.tier);
        const unlocked = defeated.length >= (tierObj.unlockAt || 0);
        const gridCls = tierObj.tier === 3 ? "ss-grid-2" : "ss-grid-3";
        return `
          <section style="margin-bottom:1.1rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.5rem;">
              <h3 style="margin:0;font-size:0.98rem;color:${tierObj.accent || "#fde047"};">${esc(tierObj.name)}</h3>
              <span style="font-size:0.76rem;color:var(--ss-muted);">${unlocked ? "Unlocked for All VCS Scholars" : `Defeat ${tierObj.unlockAt} Bosses to Unlock`}</span>
            </div>
            <div class="${gridCls}">
              ${tierBosses.map((b) => {
                const isBeat = defeated.includes(b.id);
                const stars = "★".repeat(Math.min(5, b.tier + 1));
                const scaledHp = Math.round((b.maxHp || 500) * scale.hpMult);
                const isFacultySpotlight = Boolean(b.isSocialStudiesFaculty);
                return `
                  <div class="ss-card ${isFacultySpotlight ? "ss-card--gold" : ""}" style="opacity:${unlocked ? "1" : "0.55"};border-color:${isBeat ? "#4ade80" : isFacultySpotlight ? (b.pal?.aura || "#facc15") : "rgba(148,163,184,0.16)"};padding:0.9rem;">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.25rem;">
                      <span style="color:#facc15;font-size:0.8rem;">${stars}</span>
                      <span class="ss-badge ${isBeat ? "ss-badge--c3" : ""}">${isBeat ? "✓ Defeated" : `HP ${scaledHp}`}</span>
                    </div>
                    <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.55rem;">
                      ${renderBossSpriteSvg(b, { width: isFacultySpotlight ? 84 : 56, height: isFacultySpotlight ? 84 : 56, compact: !isFacultySpotlight })}
                      <div style="min-width:0;flex:1;">
                        <h4 style="margin:0.1rem 0;font-size:${isFacultySpotlight ? "1.05rem" : "0.95rem"};">${esc(b.name)}</h4>
                        <div style="font-size:0.76rem;color:var(--ss-muted);">${esc(b.title)}</div>
                        ${isFacultySpotlight ? `<div style="font-size:0.72rem;color:#5eead4;margin-top:0.2rem;">🐉 ${esc(b.beastName)} · 🏅 ${esc(b.victoryCrestName)}</div>` : ""}
                      </div>
                    </div>
                    <button type="button" class="ss-btn ${isBeat ? "" : "ss-btn--gold"} ss-btn--sm" style="width:100%;" data-challenge-boss="${esc(b.id)}" ${unlocked ? "" : "disabled"}>
                      ${isBeat ? "⚔️ Rematch" : `⚔️ Challenge ${isFacultySpotlight ? esc(b.name) : "Guardian"}`}
                    </button>
                  </div>
                `;
              }).join("")}
            </div>
          </section>
        `;
      }).join("")}

      <details class="ss-mastery-strip" style="margin-top:0.8rem;">
        <summary>
          <span>🏆 VCS Scholars Boss Arena Leaderboard (${lb.length} ${lb.length === 1 ? "Entry" : "Entries"})</span>
          <span class="ss-strip-chevron">View Board ▾</span>
        </summary>
        ${lb.length
          ? `<div style="display:grid;gap:0.4rem;">
              ${lb.slice(0, 6).map((row, i) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:0.42rem 0.65rem;border-radius:10px;background:rgba(15,23,42,0.75);font-size:0.82rem;">
                  <span><strong>#${i + 1} ${esc(row.nickname)}</strong> (Gr. ${esc(row.grade)}) vs. ${esc(row.bossName)}</span>
                  <span class="ss-pill ss-pill--gold">${row.score} pts</span>
                </div>
              `).join("")}
            </div>`
          : `<p style="margin:0;color:var(--ss-muted);font-size:0.82rem;">Defeat any Disciplinary Guardian to claim the #1 spot on the board!</p>`}
      </details>
    `;
  }

  function render() {
    window.VCS_CREATURE_CANVAS_REGISTRY?.destroyAllIn(hostEl);
    hostEl.innerHTML = activeBoss ? renderBattle() : renderRoster();
    window.VCS_CREATURE_CANVAS_REGISTRY?.mountAll(hostEl);

    hostEl.querySelectorAll("[data-boss-tier]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTierFilter = btn.dataset.bossTier;
        render();
      });
    });

    hostEl.querySelectorAll("[data-challenge-boss]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = bossData.BOSSES.find((x) => x.id === btn.dataset.challengeBoss);
        if (b) startBattle(b);
      });
    });

    hostEl.querySelector("#boss-flee")?.addEventListener("click", () => { window.VCS_FX_STAGE?.setBossPhase(1); activeBoss = null; battleState = null; render(); });
    hostEl.querySelector("#boss-return-roster")?.addEventListener("click", () => { window.VCS_FX_STAGE?.setBossPhase(1); activeBoss = null; battleState = null; render(); });
    hostEl.querySelector("#boss-retry-battle")?.addEventListener("click", () => { if (activeBoss) startBattle(activeBoss); });

    hostEl.querySelector("#boss-use-perk")?.addEventListener("click", () => {
      if (!battleState || battleState.perkUsedThisPhase) return;
      const cId = profile.activeCreatureId || "geo";
      const cSlot = profile.creatures[cId];
      const actorName = cSlot?.customName || getCreatureDisplayName(cId, cSlot);
      const q = battleState.questions[battleState.idx];
      battleState.perkUsedThisPhase = true;
      engine?.playSfx("crit");
      if (cId === "geo") {
        battleState.bossHp = Math.max(0, battleState.bossHp - 60);
        battleState.log = `${actorName} unleashed Cartographer's Strike for 60 spatial damage!`;
      } else if (cId === "civics") {
        battleState.perkShield = true;
        battleState.playerHp = Math.min(battleState.playerMaxHp, battleState.playerHp + 20);
        battleState.log = `${actorName} invoked Constitutional Veto (+20 HP & Shield Active)!`;
      } else if (cId === "world_early" || cId === "econ_inquiry") {
        const wrongs = q.choices.map((_, i) => i).filter((i) => i !== q.answerIndex).slice(0, 2);
        battleState.eliminatedChoices = wrongs;
        if (cId === "econ_inquiry") battleState.bossHp = Math.max(0, battleState.bossHp - 35);
        battleState.log = `${actorName} eliminated two false distractors via Historical Thinking!`;
      } else if (cId === "world_modern") {
        battleState.doubleNextStrike = true;
        battleState.log = `${actorName} charged Enlightenment Surge (2x Next Strike)!`;
      } else {
        battleState.playerHp = Math.min(battleState.playerMaxHp, battleState.playerHp + 30);
        battleState.log = `${actorName} restored +30 HP with the Lantern of Witness!`;
      }
      render();
    });

    hostEl.querySelector("#boss-use-ward")?.addEventListener("click", () => {
      if ((profile.perks?.bossShield || 0) > 0 && battleState && !battleState.wardArmed) {
        /* Arm the Shield Ward without consuming it until it actually absorbs damage on a wrong answer */
        battleState.wardArmed = true;
        battleState.log = "Boss Shield Ward armed — will absorb damage only if you miss an answer!";
        render();
      }
    });

    hostEl.querySelectorAll("[data-boss-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!battleState || battleState.answered) return;
        const ci = Number(btn.dataset.bossChoice);
        const q = battleState.questions[battleState.idx];
        battleState.answered = true;
        battleState.answeredCount = (battleState.answeredCount || 0) + 1;
        battleState.chosenIdx = ci;
        const cSlot = profile.creatures[profile.activeCreatureId || "geo"];
        if (ci === q.answerIndex) {
          battleState.rightCount += 1;
          const power = getGradeWeightedBossPower(profile);
          const activeSpirit = getActiveSpirit(profile);
          const spiritCritMult = activeSpirit?.bonus?.kind === "boss_crit" ? (1 + (Number(activeSpirit.bonus.pct) || 10) / 100) : 1.0;
          const baseDmg = Math.round((95 + (cSlot.stage || 1) * 18) * power.dmgMult * spiritCritMult);
          const dmg = battleState.doubleNextStrike ? baseDmg * 2 : baseDmg;
          battleState.doubleNextStrike = false;
          battleState.bossHp = Math.max(0, battleState.bossHp - dmg);
          battleState.score += 120;
          battleState.log = `${activeBoss.name}: "${activeBoss.quips?.playerCrit || "Direct hit!"}" (-${dmg} HP · ${Math.round(power.dmgMult * 100)}% Grade Power)`;
          engine?.playSfx("crit");
          window.VCS_AUDIO?.playBossStrike();
          const hpRatio = battleState.bossHp / Math.max(1, battleState.bossMaxHp);
          const phase = hpRatio <= 0.34 ? 3 : hpRatio <= 0.67 ? 2 : 1;
          window.VCS_FX_STAGE?.setBossPhase(phase);
          const crRect = hostEl.querySelector(".vcs-creature-svg")?.getBoundingClientRect();
          const bossRect = hostEl.querySelector(".vcs-boss-svg")?.getBoundingClientRect();
          const btnRect = btn.getBoundingClientRect();
          window.VCS_FX_STAGE?.triggerEnergyBeam(
            crRect ? { x: crRect.left + crRect.width * 0.65, y: crRect.top + crRect.height * 0.4 } : null,
            bossRect ? { x: bossRect.left + bossRect.width * 0.5, y: bossRect.top + bossRect.height * 0.45 } : { x: btnRect.left + btnRect.width * 0.5, y: Math.max(120, btnRect.top - 90) },
            phase === 3 ? "#fb7185" : "#fde047"
          );
          if (!document.documentElement.classList.contains("vcs-calm-fx") && !document.documentElement.classList.contains("vcs-reduced-motion")) {
            document.body.classList.add("is-shaking");
            setTimeout(() => document.body.classList.remove("is-shaking"), 280);
          }
        } else {
          if (battleState.perkShield) {
            battleState.perkShield = false;
            battleState.log = "Constitutional Veto Shield absorbed the Boss's counterattack (0 damage taken)!";
            engine?.playSfx("hit");
            window.VCS_AUDIO?.playClick();
          } else if (battleState.wardArmed && (profile.perks?.bossShield || 0) > 0) {
            battleState.wardArmed = false;
            profile.perks.bossShield = Math.max(0, (profile.perks.bossShield || 0) - 1);
            battleState.log = "Shield Ward absorbed the Boss's counterattack (0 damage taken)!";
            engine?.playSfx("hit");
            window.VCS_AUDIO?.playClick();
          } else {
            battleState.playerHp = Math.max(0, battleState.playerHp - battleState.atk);
            battleState.log = `${activeBoss.name}: "${activeBoss.quips?.bossAttack || "Check your evidence!"}" (-${battleState.atk} HP)`;
            engine?.playSfx("damage");
            window.VCS_AUDIO?.playWrong();
          }
        }
        render();
      });
    });

    hostEl.querySelector("#boss-next-q")?.addEventListener("click", () => {
      battleState.idx += 1;
      battleState.answered = false;
      battleState.chosenIdx = null;
      battleState.eliminatedChoices = [];
      /* Reset creature perk every new phase (every 2 questions) */
      if (battleState.idx % 2 === 0) battleState.perkUsedThisPhase = false;
      render();
    });
  }

  render();
}
