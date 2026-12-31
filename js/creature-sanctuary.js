/* ==========================================================================
   VERMONT CREATURE SCHOOL — SOCIAL STUDIES EDITION (MAIN SPA CONTROLLER V2)
   6 Top-Level Destinations:
     1. Command Hub (Active Creature, Scholar Rank, Daily 3-Quests, Needs Work Bounty, GEO Portal)
     2. Standards Missions (6 Domains, Grade Filter, 5 Activity Modes, Bloom's Pyramid, Combo Streak)
     3. GEO Zone (Spatial Arena wired live to Terrapin-Atlas)
     4. Creature Sanctum (6 Lineages, 5-Stage Roadmaps, Branching, Biome Skins, Custom Names)
     5. Boss Arena (VCS Faculty Disciplinary Guardians + Leaderboard)
     6. Trophy Room & Shop (Standards Matrix, Bounties, Accolades, 28-Item Live-Preview Shop)
   Red-Team Patched:
     - Per-round choice shuffling (correct answer is never stuck on option A)
     - Zero-repeat seen-question prioritization across Quick Checks, Primary Sources & Question Forge
     - Browser Back/Forward history navigation (history.pushState + popstate) + timer cleanup
     - Keyboard shortcuts (1-4 choices, Enter next, Space flip, Escape close)
     - 1-click Obsidian Vanguard / Illuminated theme toggle & Sound mute toggle
   ========================================================================== */
import {
  EMOJI_ITEMS,
  VALID_GRADES,
  initFirebase,
  subscribeLiveConfig,
  isDeviceUnlocked,
  verifyDevicePasscode,
  validateNickname,
  loginOrCreateStudent,
  restoreStudentSession,
  generateRandomNickname,
  getLastExplorer,
  createGuestProfile,
  bufferStudentProgress,
  flushStudentProgress,
  getOfflineQueueStatus,
  flushOfflineWriteQueue,
  sanitizeProfile,
  listAllStudentsForTeacher
} from "./vcs-firebase.js?v=30";

import { GlobalFXStage } from "./graphics/globalFXStage.js?v=29";
import { attachPointerPhysics } from "./graphics/pointerFX.js?v=17";
import { synthAudio } from "./audio/synthEngine.js?v=17";
import { loadGeoDataset, getGeoHealthStatus } from "./geo/geoLoader.js?v=17";
import { getFogOfWarStats, getGeoContinentProgress, getWeakSpotQueue } from "./geo/geoFsrs.js?v=29";
import { startLoadingOverlay, setLoadingProgress, finishLoadingOverlay, hideLoadingOverlay } from "./loading-overlay.js?v=4";

import {
  SS_DOMAINS,
  C3_DIMENSIONS,
  BLOOM_META,
  QUICK_CHECKS,
  STUDY_DECKS,
  PRIMARY_SOURCE_CASES,
  QUESTION_FORGE_PROMPTS,
  PROJECT_ZERO_ROUTINES,
  getDomainById
} from "./ss-curriculum.js?v=28";

import {
  SS_CREATURES,
  STAGE_LABELS,
  GATE_KEY_TIERS,
  MAGICAL_SPIRIT_BESTIARY,
  GEO_BIOME_SKINS,
  SUBFIELD_RELICS,
  EDGE_BORDER_TIERS,
  SANCTUARY_PEDESTALS,
  PRESTIGE_AURAS,
  OVERHEAD_TITLES,
  CREATURE_MOODS,
  getSubfieldRelic,
  getCreatureMeta,
  getSpiritMeta,
  evaluateUnlockedSpirits,
  getActiveSpirit,
  evaluateCreatureEvolution,
  getCreatureDisplayName,
  resolveCreaturePrestige
} from "./ss-creatures.js?v=29";

import {
  AP_APEX_SKINS,
  RIBBON_CATALOG,
  TROPHY_CATALOG,
  getDailyQuestList,
  getNeedsWorkBounties,
  getDomainMedal,
  getPathwayToMastery,
  recordActivityCompletion
} from "./ss-rewards.js?v=29";

import { mountGeoZoneArena } from "./ss-geo-arena.js?v=29";
import { mountBossArena } from "./ss-boss-arena.js?v=29";
import { mountApMasteryArena, AP_COURSE_CATALOG } from "./ss-ap-arena.js?v=28";
import { mountSkillsHubPanel } from "./ss-skills-hub.js?v=28";
import {
  loadContentManifest,
  loadGradeShard,
  loadLegacyIdMap,
  resolveLegacyId,
  drawUniversalGradeItems,
  drawFreshItems,
  drawQuizArchiveItems,
  markItemServed,
  getCacheDiagnostics
} from "./ss-content-engine.js?v=24";

const SESSION_KEY = "vcs_ss_v3_session";
const GUEST_SESSION_KEY = "vcs_ss_v3_guest_session";
const SEEN_KEY = "vcs_ss_seen_v3";
const VALID_TABS = ["hub", "missions", "geo", "ap", "sanctum", "bosses", "trophy-shop"];
const loadedScripts = new Set();
const loadedStyles = new Set();
let activeRouteCleanup = null;

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getScholarRank(xp) {
  const v = Number(xp) || 0;
  if (v >= 2200) return { title: "Mythic Sovereign", icon: "👑" };
  if (v >= 1400) return { title: "Grand Historian", icon: "🏛️" };
  if (v >= 850) return { title: "C3 Strategist", icon: "💎" };
  if (v >= 450) return { title: "Chronicle Keeper", icon: "📜" };
  if (v >= 180) return { title: "Field Archivist", icon: "🧭" };
  return { title: "Novice Cartographer", icon: "🌱" };
}

function shuffleChoices(q) {
  const indexed = (q.choices || []).map((text, origIdx) => ({ text, ok: origIdx === Number(q.answerIndex) }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    ...q,
    choices: indexed.map((x) => x.text),
    answerIndex: Math.max(0, indexed.findIndex((x) => x.ok))
  };
}

function readSeenMap() {
  try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}"); } catch { return {}; }
}

function markSeenId(id) {
  if (!id) return;
  try {
    const m = readSeenMap();
    m[id] = Date.now();
    localStorage.setItem(SEEN_KEY, JSON.stringify(m));
  } catch { /* ignore */ }
}

const DOMAIN_DEFAULT_SUBFIELDS = {
  geo: ["environmental_history", "demography_urban"],
  civics: ["law_jurisprudence", "public_history"],
  world_early: ["archaeology", "comparative_religion"],
  world_modern: ["cultural_media_history", "global_issues_leadership"],
  us_conflict: ["peace_conflict_studies", "historiography_oral"],
  econ_inquiry: ["global_issues_leadership", "historiography_oral"]
};

function getDefaultSubfieldTags(domainId) {
  return DOMAIN_DEFAULT_SUBFIELDS[domainId] || ["public_history"];
}

function pickUnseenShuffled(pool, limit) {
  const seen = readSeenMap();
  const dedupMap = new Map();
  for (const item of pool) {
    const key = String(item.prompt || item.title || item.id || "").trim().toLowerCase();
    if (!dedupMap.has(key)) dedupMap.set(key, item);
  }
  const uniquePool = Array.from(dedupMap.values());
  const unseen = uniquePool.filter((item) => !seen[item.id]).sort(() => Math.random() - 0.5);
  const older = uniquePool.filter((item) => seen[item.id]).sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0));
  return [...unseen, ...older].slice(0, limit).map(shuffleChoices);
}

function loadClassicScript(src) {
  if (loadedScripts.has(src)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => { loadedScripts.add(src); resolve(); };
    s.onerror = () => reject(new Error("Failed to load " + src));
    document.head.appendChild(s);
  });
}

function loadStylesheet(href) {
  if (loadedStyles.has(href)) return Promise.resolve();
  return new Promise((resolve) => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    l.onload = () => { loadedStyles.add(href); resolve(); };
    l.onerror = () => resolve();
    document.head.appendChild(l);
  });
}

/* ==========================================================================
   APP STATE
   ========================================================================== */
const state = {
  profile: null,
  tab: "hub",
  hubPanel: "missions", /* missions | creatures | loadout | bragging */
  creatureMood: "curious", /* curious | energized | proud | playful */
  showShowcaseModal: false,
  /* VCS Scholar Entry Gate */
  authMode: getLastExplorer() ? "returning" : "new",
  authGrade: getLastExplorer()?.grade || "6",
  authNick: "",
  authPin: [],
  authError: "",
  /* AP Arena & Skills Hub */
  apCourseId: "ap-us-history",
  skillsAttachedSource: null,
  /* Standards Training Missions (Quizzes, Flashcards, Primary Sources, Inquiry) */
  missionDomain: "civics",
  missionGrade: "6",
  missionMode: "quickcheck",
  missionBloomFilter: null,
  missionIsBounty: false,
  /* Active Shuffled Rounds (Zero-Repeat) */
  qcPool: [],
  qcIdx: 0,
  qcScore: 0,
  qcCombo: 0,
  qcAnswered: null,
  qcEliminated: [],
  qcDone: false,
  deckIdx: 0,
  deckFlipped: false,
  psdActive: null,
  psdLockRemaining: 0,
  psdLockTimer: null,
  psdAnswered: null,
  psdHintShown: false,
  qfIdx: 0,
  qfChecks: [false, false, false, false],
  qfText: "",
  qfSubmitted: false,
  pzInputs: {},
  pzSubmitted: false,
  /* Creature Sanctum & Gate-Key Bestiary */
  sanctumSub: "lineages", /* lineages | bestiary */
  sanctumDetailTab: "evolution", /* evolution | style | relics */
  sanctumCreatureId: "geo",
  sanctumPreviewStage: null,
  sanctumPreviewBranch: null,
  sanctumPreviewEclipse: false,
  bestiaryTier: "all", /* all | silver | gold | eclipse */
  bestiaryPreviewId: null,
  /* Trophy Room & Shop */
  trophyShopSub: "skills",
  shopCategory: "headgear",
  shopPreviewItem: null,
  /* Topbar Tools Popover & Teacher Drawer */
  toolsMenuOpen: false,
  teacherOpen: false,
  teacherUnlocked: false,
  teacherStudents: []
};

let toastTimer = null;
function showToast(msg, warn = false) {
  let el = document.getElementById("ss-toast-el");
  if (!el) {
    el = document.createElement("div");
    el.id = "ss-toast-el";
    document.body.appendChild(el);
  }
  el.className = "ss-toast" + (warn ? " ss-toast--warn" : "");
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.display = "none"; }, 4200);
}

function applyTheme(themeName) {
  const t = themeName === "obsidian-vanguard" ? "obsidian-vanguard" : "vibrant-arcane";
  document.documentElement.setAttribute("data-theme", t);
}

function getSoundEnabled() {
  return localStorage.getItem("vcs_v2_sound") !== "off";
}

function getFrameClass(frameId) {
  const map = {
    "fr-woodcut-map": "ss-card--frame-woodcut",
    "fr-illuminated": "ss-card--frame-illuminated",
    "fr-marble-crest": "ss-card--frame-marble",
    "fr-champlain-slate": "ss-card--frame-champlain",
    "fr-astral-compass": "ss-card--frame-astral",
    "fr-archival-velvet": "ss-card--frame-velvet",
    "fr-mythic-gilded": "ss-card--frame-mythic"
  };
  return map[frameId] || "";
}

function clearPrimaryLockTimer() {
  if (state.psdLockTimer) {
    clearInterval(state.psdLockTimer);
    state.psdLockTimer = null;
  }
  state.psdLockRemaining = 0;
}

function mapCanonicalQc(it) {
  return {
    id: it.item_id,
    domain_id: it.domain_id,
    topic_id: it.topic_id,
    bloom_level: it.bloom_level,
    c3_dimension: it.c3_dimension,
    reading_level: it.reading_level,
    geo_anchor: it.geo_anchor,
    source_provenance: { badge: `${it.provenance.source_name} (${it.provenance.license})`, license: it.provenance.license },
    prompt: it.payload.prompt,
    choices: it.payload.choices,
    answerIndex: it.payload.answerIndex,
    explain: it.payload.explain
  };
}

function mapCanonicalPsd(it) {
  return {
    id: it.item_id,
    domain_id: it.domain_id,
    topic_id: it.topic_id,
    bloom_level: it.bloom_level,
    c3_dimension: it.c3_dimension,
    historical_thinking: (it.historical_skill || "sourcing").replace(/_/g, " "),
    reading_level: it.reading_level,
    geo_anchor: it.geo_anchor,
    source_provenance: { badge: `${it.provenance.source_name} (${it.provenance.license})`, license: it.provenance.license },
    title: it.payload.title,
    sourceA: it.payload.sourceA,
    sourceB: it.payload.sourceB,
    prompt: it.payload.prompt,
    choices: it.payload.choices,
    answerIndex: it.payload.answerIndex,
    explain: it.payload.explain
  };
}

function mapUniversalMcq(it, fallbackDomain) {
  return {
    id: it.id,
    domain_id: it.legacy_domain_id || fallbackDomain,
    core_domain: it.domain,
    secondary_domains: it.secondary_domains || [],
    subfield_tags: it.subfield_tags || [],
    bloom_level: it.blooms_level || 2,
    c3_dimension: (it.standards_alignments?.c3?.[0] || "D2").slice(0, 2),
    standards_alignments: it.standards_alignments || null,
    plain_language_glossary: it.plain_language_glossary || [],
    pz_routine_id: it.pz_routine_id || null,
    overlay_tags: it.overlay_tags || [],
    source_provenance: { badge: `${it.source_name} (${it.license})`, license: it.license, url: it.source_url },
    prompt: it.prompt,
    stimulus: it.stimulus || null,
    choices: it.choices,
    answerIndex: it.answerIndex,
    explain: it.rationale || it.explain || ""
  };
}

let roundLoadSeq = 0;

function startQuickCheckRound() {
  const domain = state.missionDomain;
  const studentGrade = state.profile?.grade === "AP" ? "12" : (state.profile?.grade || "6");
  const challengeMode = state.missionGrade === "All";
  const activeGrade = challengeMode ? studentGrade : (state.missionGrade === "AP" ? "12" : state.missionGrade);
    const seq = ++roundLoadSeq;
  state.qcIdx = 0;
  state.qcScore = 0;
  state.qcCombo = 0;
  state.qcAnswered = null;
  state.qcEliminated = [];
  state.qcDone = false;

  /* Synchronous fallback ready immediately if offline */
  let base = QUICK_CHECKS.filter((q) => q.domain_id === domain);
  if (!challengeMode) {
    const exact = base.filter((q) => q.grade_band === activeGrade || q.grade_band === "Universal");
    if (exact.length >= 3) base = exact;
  }
  state.qcPool = pickUnseenShuffled(base.length ? base : QUICK_CHECKS, 5);

  /* Hydrate from manifest-driven IndexedDB Grade 6-12 shard first, with legacy quiz archive fallback */
  const startedAt = Date.now();
  drawUniversalGradeItems(activeGrade, {
    legacyDomainId: challengeMode ? null : domain,
    formats: ["mcq", "stimulus_mcq"],
    count: 5
  }).then(async (univ) => {
    if (seq !== roundLoadSeq || state.missionDomain !== domain || state.qcIdx > 0 || state.qcAnswered !== null || state.qcEliminated.length > 0) return;
    if (Date.now() - startedAt > 2500) return;
    let chosen = univ;
    /* If specific legacy domain in Grade 7/10/11 has fewer than 3 items, top up from the same grade's shard */
    if (chosen.length < 3 && !challengeMode) {
      const broader = await drawUniversalGradeItems(activeGrade, {
        legacyDomainId: null,
        formats: ["mcq", "stimulus_mcq"],
        count: 5
      });
      if (seq !== roundLoadSeq || state.missionDomain !== domain || state.qcIdx > 0 || state.qcAnswered !== null || state.qcEliminated.length > 0) return;
      const seenIds = new Set(chosen.map((x) => x.id));
      for (const b of broader) {
        if (!seenIds.has(b.id) && chosen.length < 5) {
          seenIds.add(b.id);
          chosen.push(b);
        }
      }
    }
    if (chosen.length >= 3) {
      state.qcPool = chosen.map((it) => shuffleChoices(mapUniversalMcq(it, domain)));
      if (state.tab === "missions" && state.missionMode === "quickcheck") render();
      return;
    }
    drawQuizArchiveItems(domain, { count: 5, grade: activeGrade, challengeMode }).then((fresh) => {
      if (seq !== roundLoadSeq || !fresh.length || state.missionDomain !== domain || state.qcIdx > 0 || state.qcAnswered !== null || state.qcEliminated.length > 0) return;
      state.qcPool = fresh.map((q) => shuffleChoices({
        id: q.id,
        domain_id: q.primary_domain,
        secondary_domains: q.secondary_domains || [],
        subfield_tags: q.subfield_tags || [],
        bloom_level: q.bloom_level || 2,
        c3_dimension: q.c3_dimension || "D2",
        source_provenance: { badge: `${q.provenance?.source_name || "VCS Archive"} (${q.provenance?.license || "OER"})` },
        prompt: q.prompt,
        choices: q.choices,
        answerIndex: q.answerIndex,
        explain: q.explain
      }));
      if (state.tab === "missions" && state.missionMode === "quickcheck") render();
    });
  });
}

function startPrimarySourceCase() {
  clearPrimaryLockTimer();
  const domain = state.missionDomain;
  const grade = state.missionGrade === "All" ? (state.profile?.grade === "AP" ? "11" : (state.profile?.grade || "6")) : (state.missionGrade === "AP" ? "11" : state.missionGrade);
    const seq = ++roundLoadSeq;
  const cases = PRIMARY_SOURCE_CASES.filter((c) => c.domain_id === domain);
  const picked = pickUnseenShuffled(cases.length ? cases : PRIMARY_SOURCE_CASES, 1)[0];
  state.psdActive = { ...picked, domain_id: domain };
  markSeenId(picked.id);
  markItemServed(picked.id);

  const startedAt = Date.now();
  drawUniversalGradeItems(grade, { legacyDomainId: domain, format: "stimulus_mcq", count: 1 }).then(async (univStim) => {
    if (seq !== roundLoadSeq || state.missionDomain !== domain || state.psdAnswered !== null) return;
    if (Date.now() - startedAt > 2500) return;
    let pool = univStim.filter((x) => x.stimulus?.excerpt);
    if (!pool.length) {
      const anyStim = await drawUniversalGradeItems(grade, { format: "stimulus_mcq", count: 1 });
      if (seq !== roundLoadSeq || state.missionDomain !== domain || state.psdAnswered !== null) return;
      pool = anyStim.filter((x) => x.stimulus?.excerpt);
    }
    if (pool.length) {
      const it = pool[0];
      state.psdActive = shuffleChoices({
        id: it.id,
        domain_id: domain,
        core_domain: it.domain,
        bloom_level: it.blooms_level || 4,
        c3_dimension: (it.standards_alignments?.c3?.[0] || "D3").slice(0, 2),
        standards_alignments: it.standards_alignments || null,
        plain_language_glossary: it.plain_language_glossary || [],
        pz_routine_id: it.pz_routine_id || "pz-claim-support-question",
        historical_thinking: "Sourcing & Corroboration",
        source_provenance: { badge: `${it.source_name} (${it.license})`, license: it.license, url: it.source_url },
        title: it.title || it.stimulus.title || "Primary Source Case",
        sourceA: {
          label: it.stimulus.title || "Primary Source A",
          meta: [it.stimulus.author, it.stimulus.date].filter(Boolean).join(" · "),
          excerpt: it.stimulus.excerpt
        },
        sourceB: it.stimulus.source_b
          ? {
              label: it.stimulus.source_b.title || "Primary Source B",
              meta: [it.stimulus.source_b.author, it.stimulus.source_b.date].filter(Boolean).join(" · "),
              excerpt: it.stimulus.source_b.excerpt
            }
          : {
              label: "Historical Context & Standards Lens",
              meta: `${it.era} · ${it.domain}`,
              excerpt: `Corroborate Source A against broader ${it.era} developments (${(it.standards_alignments?.c3 || []).join(", ")}).`
            },
        prompt: it.prompt,
        choices: it.choices,
        answerIndex: it.answerIndex,
        explain: it.rationale || it.explain || ""
      });
      markSeenId(it.id);
      markItemServed(it.id);
      if (state.tab === "missions" && state.missionMode === "primary") render();
      return;
    }
    drawFreshItems(domain, "primary_source", { count: 1, grade }).then((fresh) => {
      if (seq !== roundLoadSeq || !fresh.length || state.missionDomain !== domain || state.psdAnswered !== null) return;
      const mapped = shuffleChoices({ ...mapCanonicalPsd(fresh[0]), domain_id: domain });
      state.psdActive = mapped;
      markSeenId(mapped.id);
      markItemServed(mapped.id);
      if (state.tab === "missions" && state.missionMode === "primary") render();
    });
  });
  state.psdAnswered = null;
  state.psdHintShown = false;
  state.psdLockRemaining = 1500; /* Red-Team Patch #2: 1.5s close-reading lock */
  state.psdLockTimer = setInterval(() => {
    state.psdLockRemaining = Math.max(0, state.psdLockRemaining - 250);
    if (state.psdLockRemaining <= 0) {
      clearPrimaryLockTimer();
    }
    const lockEl = document.getElementById("psd-lock-banner");
    if (lockEl && state.psdLockRemaining > 0) {
      lockEl.textContent = `⏳ Close-Reading Lock (${(state.psdLockRemaining / 1000).toFixed(1)}s) — Examine both primary sources before answering...`;
    } else if (state.tab === "missions" && state.missionMode === "primary") {
      render();
    }
  }, 250);
}

const fxStage = new GlobalFXStage({
  onStepDownNotice: (tierId) => showToast(`Graphics auto-tuned to ${tierId} for smooth performance`)
});
if (typeof window !== "undefined") {
  window.VCS_FX_STAGE = fxStage;
  window.VCS_AUDIO = synthAudio;
}

function computeFocusMood() {
  if (state.tab === "ap" || (state.tab === "missions" && ["primary", "routine", "qforge"].includes(state.missionMode))) {
    return "FOCUS_READING";
  }
  if (
    state.tab === "hub" ||
    state.tab === "geo" ||
    state.tab === "sanctum" ||
    state.tab === "trophy-shop" ||
    (state.tab === "missions" && ["quickcheck", "deck"].includes(state.missionMode))
  ) {
    return "EXPLORE";
  }
  return "CINEMA";
}

let activeViewTransition = null;
function runSafeViewTransition(domUpdateFn) {
  const calm = fxStage.governor.calmFx ||
    (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (calm || typeof document === "undefined" || typeof document.startViewTransition !== "function") {
    domUpdateFn();
    return;
  }
  try {
    if (activeViewTransition) {
      try { activeViewTransition.skipTransition(); } catch { /* already done */ }
      activeViewTransition = null;
    }
    const transition = document.startViewTransition(() => { domUpdateFn(); });
    activeViewTransition = transition;
    /* Silence expected Chrome AbortError rejections when skipTransition() interrupts an in-flight transition */
    transition.ready?.catch?.(() => {});
    transition.updateCallbackDone?.catch?.(() => {});
    /* Failsafe Back-Button Guard: never stall longer than 450ms */
    const guardTimer = setTimeout(() => {
      try { transition.skipTransition(); } catch { /* already finished */ }
      if (activeViewTransition === transition) activeViewTransition = null;
    }, 450);
    transition.finished
      ?.then?.(
        () => {
          clearTimeout(guardTimer);
          if (activeViewTransition === transition) activeViewTransition = null;
        },
        () => {
          clearTimeout(guardTimer);
          if (activeViewTransition === transition) activeViewTransition = null;
        }
      );
  } catch {
    domUpdateFn();
  }
}

function navigateTab(nextTab, { pushHistory = true, skipTransition = false } = {}) {
  const valid = VALID_TABS.includes(nextTab) ? nextTab : "hub";
  if (typeof activeRouteCleanup === "function") {
    try { activeRouteCleanup(); } catch { /* ignore */ }
    activeRouteCleanup = null;
  }
  clearPrimaryLockTimer();
  fxStage.onRouteExit();
  window.VCS_CREATURE_CANVAS_REGISTRY?.destroyAllIn(document.getElementById("vcs-app-root"));
  state.tab = valid;
  if (valid === "missions" && state.missionMode === "quickcheck" && !state.qcPool.length) {
    startQuickCheckRound();
  }
  if (valid === "missions" && state.missionMode === "primary") {
    startPrimarySourceCase();
  }
  if (pushHistory && typeof window !== "undefined" && window.history && window.location.hash !== "#" + valid) {
    try { window.history.pushState({ tab: valid }, "", "#" + valid); } catch { /* ignore */ }
  }
  if (skipTransition) {
    render();
  } else {
    runSafeViewTransition(() => render());
  }
}

function celebrateReward(res) {
  const engine = window.VCS_CREATURE_ENGINE;
  if (engine) {
    engine.spawnFloatingReward(`+${res.earnedXp} EXP  +${res.earnedCoins} 🪙`, "#fde047");
    if (res.evolved || res.mysteryRelic || res.earnedHalo || (res.newlyUnlockedRelics && res.newlyUnlockedRelics.length) || (res.newlyUnlockedSpirits && res.newlyUnlockedSpirits.length)) engine.playSfx("evolve");
    else if (res.qualified) engine.playSfx("coin");
  }
  /* Layer 1 GPU + Web Audio Feedback Choreography */
  const cx = typeof window !== "undefined" ? window.innerWidth * 0.5 : 640;
  const cy = typeof window !== "undefined" ? window.innerHeight * 0.45 : 360;
  if (res.evolved) {
    fxStage.triggerEvolutionBurst(cx, cy);
    window.VCS_CREATURE_CANVAS_REGISTRY?.triggerAllEvolve(document.getElementById("vcs-app-root"));
    synthAudio.playFanfare();
  } else if (res.mysteryRelic || res.earnedHalo || (res.newlyUnlockedRelics && res.newlyUnlockedRelics.length) || (res.newlyUnlockedSpirits && res.newlyUnlockedSpirits.length)) {
    fxStage.triggerShockwave(cx, cy, "#c084fc", 260);
    fxStage.triggerExpOrbs({ x: cx, y: cy + 40 }, { x: 180, y: 36 }, 14, "#fde047");
    synthAudio.playFanfare();
  } else if (res.bloomMult > 1) {
    fxStage.triggerShockwave(cx, cy, "#38bdf8", 210);
    fxStage.triggerExpOrbs({ x: cx, y: cy + 40 }, { x: 180, y: 36 }, 12, "#2dd4bf");
    fxStage.triggerSafeFlash();
    synthAudio.playCorrect(state.profile?.streak || 3);
  } else if (res.qualified) {
    fxStage.triggerExpOrbs({ x: cx, y: cy + 40 }, { x: 180, y: 36 }, 8, "#2dd4bf");
    synthAudio.playCorrect(state.profile?.streak || 1);
  }
  const parts = [`+${res.earnedXp} EXP`, `+${res.earnedCoins} Coins`];
  if (res.bloomMult > 1) parts.push(`Bloom ${res.bloomMult}x!`);
  if (res.relicBonusApplied) parts.push(`+5% Relic Bonus!`);
  if (res.spiritBonusApplied) parts.push(`🗝️ ${res.spiritBonusApplied}`);
  if (res.splashAwards && res.splashAwards.length) {
    parts.push(`+${res.splashAwards[0].xp} Splash EXP`);
  }
  if (res.evolved) parts.push(`EVOLVED to Stage ${res.newStage}!`);
  if (res.unlockedBiomeName) parts.push(`Unlocked ${res.unlockedBiomeName} Biome!`);
  if (res.newlyUnlockedRelics && res.newlyUnlockedRelics.length) parts.push(`Unlocked Relic: ${res.newlyUnlockedRelics.join(", ")}!`);
  if (res.newlyUnlockedSpirits && res.newlyUnlockedSpirits.length) parts.push(`🗝️ Gate Key Awakened: ${res.newlyUnlockedSpirits.join(", ")}!`);
  if (res.unlockedApexSkins && res.unlockedApexSkins.length) parts.push(`🎓 AP Apex Unlocked: ${res.unlockedApexSkins.join(", ")}!`);
  if (res.earnedHalo) parts.push(`+1 Rare Halo Gem!`);
  if (res.mysteryRelic) parts.push(res.mysteryRelic.title);
  if (res.diminishingNote) showToast(res.diminishingNote, true);
  else showToast(parts.join(" · "));
  if (state.profile) {
    state.creatureMood = "proud";
    saveSessionLocal(state.profile);
    bufferStudentProgress(state.profile);
  }
}

function saveSessionLocal(profile) {
  if (!profile) return;
  try {
    if (profile.isGuest) {
      const payload = JSON.stringify({ isGuest: true, profile });
      sessionStorage.setItem(SESSION_KEY, payload);
      localStorage.setItem(GUEST_SESSION_KEY, payload);
      return;
    }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      studentId: profile.studentId,
      pinHash: profile.pinHash,
      cohort: profile.cohort || "VCS",
      grade: profile.grade || "6"
    }));
    localStorage.removeItem(GUEST_SESSION_KEY);
  } catch { /* ignore */ }
}

function clearSessionLocal() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(GUEST_SESSION_KEY);
  } catch { /* ignore */ }
}

function hideEntryGateCleanly(root) {
  const gate = root?.querySelector(".ss-gate-wrap");
  if (gate) {
    gate.style.opacity = "0";
    gate.style.visibility = "hidden";
    gate.style.display = "none";
  }
}

function getCompanionLabel(domainId, creatureSlot) {
  if (creatureSlot?.customName) return `${creatureSlot.customName} (${getCreatureDisplayName(domainId, creatureSlot)})`;
  return getCreatureDisplayName(domainId, creatureSlot);
}

/* ==========================================================================
   ENTRY GATE (VCS FLYING TURTLE + VCS ACCESS CODE + GRADES 6-12/AP + 3-EMOJI PIN)
   ========================================================================== */
function renderEntryGate(root) {
  const engine = window.VCS_CREATURE_ENGINE;
  const turtleSvg = engine ? engine.renderFlyingTurtleSvg() : "";
  const unlocked = isDeviceUnlocked();
  const last = getLastExplorer();

  if (!unlocked) {
    root.innerHTML = `
      <div class="ss-gate-wrap">
        <div class="ss-gate-card" style="text-align:center;">
          <div style="max-width:210px;margin:0 auto 0.5rem;">${turtleSvg}</div>
          <span class="ss-kicker">Vermont Commons School Access Gate</span>
          <h1 class="ss-title">Enter Today's Classroom Code</h1>
          <input type="text" id="gate-code-input" class="ss-input" placeholder="VCS Access Code" style="margin:0.75rem 0;">
          ${state.authError ? `<p style="color:#fb7185;font-size:0.84rem;">${esc(state.authError)}</p>` : ""}
          <button type="button" class="ss-btn ss-btn--gold" id="gate-code-submit" style="width:100%;">Unlock VCS Device</button>
        </div>
      </div>
    `;
    root.querySelector("#gate-code-submit")?.addEventListener("click", async () => {
      const code = root.querySelector("#gate-code-input")?.value || "";
      const res = await verifyDevicePasscode(code);
      state.authError = res.ok ? "" : res.error;
      render();
    });
    return;
  }

  const isUpperSchool = ["9", "10", "11", "12", "AP"].includes(state.authGrade);
  const newCtaLabel = isUpperSchool ? "Create VCS Scholar Profile & Enter" : "Create VCS Explorer Profile & Begin";

  root.innerHTML = `
    <div class="ss-gate-wrap">
      <div class="ss-gate-card">
        <div style="text-align:center;margin-bottom:0.85rem;">
          <div style="max-width:205px;margin:0 auto;">${turtleSvg}</div>
          <span class="ss-kicker">Vermont Commons School · Grades 6–12 &amp; AP Social Studies RPG</span>
          <h1 class="ss-title" style="font-size:1.65rem;">Vermont Creature School</h1>
          <p style="margin:0;color:var(--ss-muted);font-size:0.82rem;">VCS Scholars Only · Zero-PII Nickname + 3-Emoji PIN</p>
        </div>

        <div style="margin-bottom:0.65rem;">
          <div class="ss-chip-row" style="justify-content:center;margin-bottom:0;">
            <button type="button" class="ss-chip ${state.authMode === "returning" ? "is-active" : ""}" data-auth-mode="returning">Returning VCS Scholar</button>
            <button type="button" class="ss-chip ${state.authMode === "new" ? "is-active" : ""}" data-auth-mode="new">New VCS Scholar</button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:138px 1fr;gap:0.6rem;margin-bottom:0.75rem;">
          <div>
            <label for="auth-grade" style="font-size:0.75rem;color:var(--ss-muted);display:block;margin-bottom:0.25rem;">Grade / Track</label>
            <select id="auth-grade" class="ss-select">
              ${VALID_GRADES.map((g) => `<option value="${g}" ${state.authGrade === g ? "selected" : ""}>${g === "AP" ? "🎓 AP Track" : `Grade ${g}`}</option>`).join("")}
            </select>
          </div>
          <div>
            <label for="auth-nick" style="font-size:0.75rem;color:var(--ss-muted);display:block;margin-bottom:0.25rem;">Nickname (Letters &amp; Numbers)</label>
            <div style="display:flex;gap:0.4rem;">
              <input id="auth-nick" class="ss-input" maxlength="16" placeholder="${state.authMode === "returning" && last ? esc(last.displayName) : "e.g. MapleFox24"}" value="${esc(state.authNick)}">
              <button type="button" class="ss-btn ss-btn--sm" id="auth-rand-nick" title="Generate random nickname">🎲</button>
            </div>
          </div>
        </div>

        <div style="margin-bottom:0.85rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <label style="font-size:0.75rem;color:var(--ss-muted);">3-Emoji PIN (Masked for Privacy)</label>
            <span style="font-family:'JetBrains Mono',monospace;font-size:0.95rem;color:#fde047;">
              ${state.authPin.map(() => "●").join(" ")}${Array(Math.max(0, 3 - state.authPin.length)).fill("○").join(" ")}
            </span>
          </div>
          <div class="ss-emoji-grid">
            ${EMOJI_ITEMS.map((item) => `<button type="button" class="ss-emoji-btn" data-pin-em="${item.em}" title="${esc(item.label)}">${item.em}</button>`).join("")}
          </div>
          ${state.authPin.length ? `<button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="auth-clear-pin" style="margin-top:0.4rem;">Clear PIN</button>` : ""}
        </div>

        ${state.authError ? `<div style="color:#fda4af;background:rgba(244,63,94,0.14);border:1px solid #fb7185;padding:0.55rem 0.75rem;border-radius:10px;font-size:0.82rem;margin-bottom:0.75rem;">${esc(state.authError)}</div>` : ""}

        <div style="display:flex;flex-direction:column;gap:0.5rem;">
          <button type="button" class="ss-btn ss-btn--gold" id="auth-submit-btn" style="width:100%;">
            ${state.authMode === "new" ? newCtaLabel : "Enter VCS Creature Sanctuary"}
          </button>
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="auth-guest-btn">
            Quick VCS Classroom Practice (Local Device Only) &rarr;
          </button>
        </div>
      </div>
    </div>
  `;

  root.querySelectorAll("[data-auth-mode]").forEach((btn) => {
    btn.addEventListener("click", () => { state.authMode = btn.dataset.authMode; state.authError = ""; render(); });
  });
  root.querySelector("#auth-grade")?.addEventListener("change", (e) => { state.authGrade = e.target.value; render(); });
  root.querySelector("#auth-nick")?.addEventListener("input", (e) => { state.authNick = e.target.value; });
  root.querySelector("#auth-rand-nick")?.addEventListener("click", () => { state.authNick = generateRandomNickname(); render(); });
  root.querySelector("#auth-clear-pin")?.addEventListener("click", () => { state.authPin = []; render(); });
  root.querySelectorAll("[data-pin-em]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.authPin.length < 3) {
        state.authPin.push(btn.dataset.pinEm);
        engine?.playSfx("click");
        render();
      }
    });
  });

  root.querySelector("#auth-submit-btn")?.addEventListener("click", async () => {
    if (state.authPin.length < 3) {
      state.authError = "Please tap 3 emojis for your secret PIN.";
      render();
      return;
    }
    const res = await loginOrCreateStudent({
      nickname: state.authNick,
      pinArray: state.authPin,
      grade: state.authGrade,
      mode: state.authMode
    });
    if (!res.ok) {
      state.authError = res.error || "Could not sign in.";
      render();
      return;
    }
    hideEntryGateCleanly(root);
    state.profile = res.profile;
    state.missionGrade = res.profile.grade === "AP" ? "12" : (res.profile.grade || "6");
    state.sanctumCreatureId = res.profile.activeCreatureId || "geo";
    state.authError = "";
    applyTheme(res.profile.theme);
    saveSessionLocal(res.profile);
    engine?.playSfx("evolve");
    if (res.profile._justMigratedFounder) {
      showToast("🏛️ Founder's Relic Awarded! Legacy progress archived safely + Bonus Coins!", false);
    }
    navigateTab(res.profile.grade === "AP" ? "ap" : "hub", { skipTransition: true });
  });

  root.querySelector("#auth-guest-btn")?.addEventListener("click", () => {
    hideEntryGateCleanly(root);
    state.profile = createGuestProfile(state.authGrade);
    state.missionGrade = state.profile.grade === "AP" ? "12" : (state.profile.grade || "6");
    state.sanctumCreatureId = state.profile.activeCreatureId || "geo";
    applyTheme(state.profile.theme);
    saveSessionLocal(state.profile);
    engine?.playSfx("hit");
    navigateTab(state.profile.grade === "AP" ? "ap" : "hub", { skipTransition: true });
  });
}

/* ==========================================================================
   TAB 1: COMMAND HUB (WITH UNIFIED PATHWAY TO MASTERY BAR & AP PORTAL)
   ========================================================================== */
function renderPathwayToMasteryBanner(p) {
  const pw = getPathwayToMastery(p);
  const gradeLabel = pw.grade === "AP" ? "AP Track" : `Grade ${pw.grade}`;
  return `
    <details class="ss-mastery-strip" id="ss-pathway-bar">
      <summary>
        <div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap;flex:1;min-width:220px;">
          <span>📊 ${esc(gradeLabel)} Standards Mastery: <strong style="color:#fde047;">${pw.overallPct}%</strong></span>
          <div class="ss-bar-track" style="height:7px;max-width:150px;flex:1;min-width:75px;">
            <div class="ss-bar-fill" style="width:${pw.overallPct}%;background:linear-gradient(90deg,#2dd4bf,#38bdf8,#facc15);"></div>
          </div>
          <span style="font-size:0.75rem;color:var(--ss-muted);font-weight:600;">Bloom L${pw.highestBloomTier}/6 · Stage ${pw.maxCreatureStage}/5 · Boss ${pw.bossReadinessPct}%</span>
        </div>
        <span class="ss-strip-chevron">Domain Breakdown ▾</span>
      </summary>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:0.45rem;">
        ${pw.domainBreakdown.map((d) => `
          <div style="padding:0.4rem 0.55rem;border-radius:9px;background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.16);font-size:0.73rem;">
            <div style="display:flex;justify-content:space-between;margin-bottom:0.2rem;">
              <strong>${esc(d.name)}</strong>
              <span style="color:#5eead4;">${d.pct}%</span>
            </div>
            <div class="ss-bar-track" style="height:5px;"><div class="ss-bar-fill" style="width:${d.pct}%;"></div></div>
          </div>
        `).join("")}
      </div>
    </details>
  `;
}

function renderCommandHub() {
  const p = state.profile;
  const engine = window.VCS_CREATURE_ENGINE;
  const cId = p.activeCreatureId || "geo";
  const cSlot = p.creatures[cId];
  const cMeta = getCreatureMeta(cId);
  const dom = getDomainById(cId);
  const dStat = p.domainStats[cId];
  const evo = evaluateCreatureEvolution(cId, cSlot, dStat);
  const dispName = getCompanionLabel(cId, cSlot);
  const branchObj = cSlot.branch ? cMeta.branches[cSlot.branch] : null;
  const rank = getScholarRank(p.xp);
  const activeApex = AP_APEX_SKINS.find((s) => s.id === p.apProgress?.equippedApexSkin) || null;
  const activeSpirit = getActiveSpirit(p);
  const spiritEval = evaluateUnlockedSpirits(p, { persist: false });
  const spiritEclipse = Boolean(p.accolades?.spiritEclipse);
  const fog = getFogOfWarStats(p, 198);
  const contProg = getGeoContinentProgress(p, null);
  const pathway = getPathwayToMastery(p);
  const prestige = resolveCreaturePrestige(p, cId, fog.count, contProg.completedContinents.length);
  const moodObj = CREATURE_MOODS[state.creatureMood] || CREATURE_MOODS.curious;
  const curStageMeta = STAGE_LABELS.find((s) => s.stage === (cSlot.stage || 1)) || STAGE_LABELS[0];

  const heroOpts = {
    stage: cSlot.stage, branch: branchObj, biomeSkin: cSlot.biomeSkin,
    eclipse: Boolean(cSlot.eclipseMode), magicCircle: cMeta.magicCircle,
    equipped: cSlot.equipped, equippedRelic: getSubfieldRelic(cSlot.equippedRelic),
    halos: prestige.orbitingGems,
    edgeBorderTier: prestige.edgeBorderTier,
    pedestalTier: prestige.pedestalTier,
    prestigeAura: prestige.prestigeAura,
    ascendedShiny: prestige.ascendedShiny,
    asymMarkings: prestige.asymMarkings,
    flamingEyes: prestige.flamingEyes,
    mood: state.creatureMood,
    displayName: dispName, width: 224, height: 224, lod: "hero"
  };
  const svg = engine ? engine.renderCreatureSvg(cId, heroOpts) : "";

  const nextStageNum = Math.min(5, (cSlot.stage || 1) + 1);
  const nextStageMeta = cMeta.stages.find((s) => s.stage === nextStageNum) || cMeta.stages[cMeta.stages.length - 1];
  const nextStageShape = (STAGE_LABELS.find((s) => s.stage === nextStageNum) || STAGE_LABELS[0]).shapeLanguage;
  const nextStageLabel = nextStageNum === 4
    ? (branchObj ? branchObj.name : cMeta.branches.A.name)
    : nextStageNum === 5
      ? (branchObj ? branchObj.mythicName : cMeta.branches.A.mythicName)
      : nextStageMeta.name;
  const nextStageSvg = engine && cSlot.stage < 5
    ? engine.renderCreatureSvg(cId, {
        stage: nextStageNum,
        silhouette: true,
        biomeSkin: cSlot.biomeSkin,
        magicCircle: cMeta.magicCircle,
        branch: nextStageNum >= 4 ? (branchObj || cMeta.branches.A) : null,
        width: 56,
        height: 56,
        lod: "card"
      })
    : "";

  const spiritSvg = engine && activeSpirit
    ? engine.renderCreatureSvg(activeSpirit.id, {
        stage: 3, eclipse: spiritEclipse, magicCircle: activeSpirit.magicCircle,
        displayName: activeSpirit.name, width: 64, height: 64, lod: "card"
      })
    : "";
  const spiritTierMeta = GATE_KEY_TIERS.find((t) => t.id === activeSpirit?.keyTier) || GATE_KEY_TIERS[0];

  const dailyQuests = getDailyQuestList(p);
  const completedDaily = dailyQuests.filter((q) => q.done).length;
  const bounties = getNeedsWorkBounties(p);
  const topBounty = bounties[0] || null;
  const frameCls = getFrameClass(p.activeFrame);
  const xpRemaining = Math.max(0, evo.nextXpReq - (cSlot.xp || 0));
  const gradeLabel = p.grade === "AP" ? "AP Track" : `Grade ${p.grade || "8"}`;

  /* Smart 1-Click Next Recommended Mission copy */
  const recMissionLabel = cId === "geo"
    ? `Illuminate 1 World Map Country (${fog.count}/198 lit) for +100 Atlas EXP`
    : `Complete 1 ${gradeLabel} ${dom.shortName} Mission for +120 Evolution EXP`;

  const catalog = engine?.SHOP_CATALOG || [];
  const ownedGear = catalog.filter((it) => it.category !== "perk" && (p.ownedCosmetics || []).includes(it.id));
  const perkItems = catalog.filter((it) => it.category === "perk");
  const defeatedBosses = p.bossProgress?.defeated || [];
  const elenaDefeated = defeatedBosses.includes("elena-young");
  const shieldDefeated = defeatedBosses.includes("william-shield");
  const earnedRibbons = RIBBON_CATALOG.filter((r) => (p.accolades?.ribbons || []).includes(r.id));
  const earnedTrophies = TROPHY_CATALOG.filter((t) => (p.accolades?.trophies || []).includes(t.id));
  const activeBorderObj = EDGE_BORDER_TIERS.find((b) => b.id === prestige.edgeBorderTier) || EDGE_BORDER_TIERS[0];
  const activePedestalObj = SANCTUARY_PEDESTALS.find((pd) => pd.id === prestige.pedestalTier) || SANCTUARY_PEDESTALS[0];

  /* Centralized Right-Column RPG Panel Renderer */
  let rightPanelHtml = "";

  if (state.hubPanel === "creatures") {
    rightPanelHtml = `
      <section class="ss-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.65rem;">
          <div>
            <span class="ss-kicker" style="margin:0;">6 Social Studies Domain Companions · ${esc(cMeta.domainColorTheme || "")}</span>
            <h3 style="margin:0.1rem 0 0;font-size:0.98rem;">Switch Active Creature &amp; Evolution Route</h3>
          </div>
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" data-nav-go="sanctum">Full Sanctum &rarr;</button>
        </div>

        <div class="ss-hub-roster-grid" style="margin-bottom:0.85rem;">
          ${SS_CREATURES.map((cr) => {
            const slot = p.creatures[cr.id];
            const crDom = getDomainById(cr.id);
            const crEvo = evaluateCreatureEvolution(cr.id, slot, p.domainStats[cr.id]);
            const isAct = cr.id === cId;
            return `
              <button type="button" class="ss-hub-mission-card" data-switch-creature="${cr.id}" style="border-color:${isAct ? "#fde047" : "rgba(148,163,184,0.18)"};background:${isAct ? "rgba(250,204,21,0.1)" : "rgba(15,29,48,0.82)"};">
                <div style="display:flex;justify-content:space-between;width:100%;align-items:center;">
                  <strong style="font-size:0.82rem;color:${isAct ? "#fde047" : "var(--ss-text)"};">${crDom.icon} ${esc(getCompanionLabel(cr.id, slot))}</strong>
                  <span style="font-size:0.68rem;color:#5eead4;font-weight:700;">St.${slot.stage}/5</span>
                </div>
                <span style="font-size:0.7rem;color:var(--ss-muted);">${esc(cr.domainLabel || crDom.shortName)} · ${slot.xp} EXP</span>
                <div class="ss-bar-track" style="height:5px;width:100%;margin-top:0.2rem;"><div class="ss-bar-fill" style="width:${crEvo.progressPct}%"></div></div>
              </button>
            `;
          }).join("")}
        </div>

        <div style="padding-top:0.65rem;border-top:1px solid rgba(148,163,184,0.16);">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.45rem;">
            <div>
              <span class="ss-kicker" style="margin:0;">${esc(dispName)} · Circle &rarr; Square &rarr; Heroic Triangle</span>
              ${Array.isArray(cMeta.visualHooks) ? `<div style="font-size:0.68rem;color:var(--ss-muted);">Signature Hooks: ${cMeta.visualHooks.map((h) => esc(h)).join(" · ")}</div>` : ""}
            </div>
            <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="hub-evolve-burst">✨ Evolution Resonance Burst</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0.3rem;margin-bottom:0.65rem;">
            ${cMeta.stages.map((st) => {
              const unlocked = cSlot.stage >= st.stage;
              const isCur = cSlot.stage === st.stage;
              const sl = STAGE_LABELS.find((x) => x.stage === st.stage);
              const shapeShort = sl ? sl.shapeLanguage.split("·")[0].trim() : "";
              return `
                <div style="padding:0.4rem 0.28rem;border-radius:10px;text-align:center;background:rgba(15,23,42,0.72);border:1px solid ${isCur ? "#fde047" : unlocked ? "rgba(45,212,191,0.45)" : "rgba(148,163,184,0.16)"};opacity:${unlocked ? "1" : "0.6"};">
                  <div style="font-size:0.65rem;font-weight:800;color:${isCur ? "#fde047" : unlocked ? "#5eead4" : "var(--ss-muted)"};">St.${st.stage}</div>
                  <div style="font-size:0.68rem;font-weight:700;margin-top:0.15rem;line-height:1.2;">${esc(st.name)}</div>
                  <div style="font-size:0.58rem;color:#93c5fd;margin-top:0.1rem;">${esc(shapeShort)}</div>
                </div>
              `;
            }).join("")}
          </div>
          <div class="ss-grid-2" style="gap:0.45rem;">
            ${["A", "B"].map((bk) => {
              const br = cMeta.branches[bk];
              const chosen = cSlot.branch === bk;
              return `
                <button type="button" class="ss-hub-mission-card" data-hub-branch="${bk}" ${cSlot.stage < 4 ? "disabled" : ""} style="border-color:${chosen ? br.color : "rgba(148,163,184,0.18)"};opacity:${cSlot.stage < 4 ? "0.62" : "1"};">
                  <strong style="font-size:0.78rem;color:${br.color};">Branch ${bk}: ${esc(br.name)}</strong>
                  <span style="font-size:0.69rem;color:var(--ss-muted);">${esc(br.focus)}</span>
                  <span style="font-size:0.68rem;color:${chosen ? "#4ade80" : "#fde047"};font-weight:700;">${chosen ? "✓ Active Specialization" : cSlot.stage >= 4 ? "Click to Evolve →" : "Unlocks at Stage 4 (540 EXP)"}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </section>
    `;
  } else if (state.hubPanel === "loadout") {
    rightPanelHtml = `
      <section class="ss-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.65rem;">
          <div>
            <span class="ss-kicker" style="margin:0;">Academic Perks &amp; Creature Wardrobe</span>
            <h3 style="margin:0.1rem 0 0;font-size:0.98rem;">Live Loadout for ${esc(dispName)}</h3>
          </div>
          <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="hub-open-shop">🛍️ Full 28-Item Shop &rarr;</button>
        </div>

        <div style="margin-bottom:0.75rem;">
          <span class="ss-kicker" style="margin-bottom:0.35rem;display:block;">⚡ Active RPG &amp; Academic Perks (Use in Quizzes, GeoZone &amp; Bosses)</span>
          <div class="ss-hub-mission-grid">
            ${perkItems.map((pk) => {
              const qty = pk.perkKey ? (p.perks?.[pk.perkKey] || 0) : 0;
              const canAfford = (p.coins || 0) >= pk.cost;
              return `
                <div style="padding:0.55rem 0.65rem;border-radius:11px;background:rgba(15,23,42,0.75);border:1px solid ${qty > 0 ? "rgba(45,212,191,0.45)" : "rgba(148,163,184,0.16)"};display:flex;flex-direction:column;gap:0.2rem;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong style="font-size:0.8rem;">${pk.icon} ${esc(pk.name)}</strong>
                    <span class="ss-badge ss-badge--c3" style="font-size:0.66rem;">Owned: ${qty}</span>
                  </div>
                  <div style="font-size:0.7rem;color:var(--ss-muted);line-height:1.3;">${esc(pk.desc)}</div>
                  <button type="button" class="ss-btn ss-btn--sm ${canAfford ? "ss-btn--teal" : "ss-btn--ghost"}" style="margin-top:0.2rem;" data-hub-buy-perk="${pk.id}" ${canAfford ? "" : "disabled"}>
                    ${canAfford ? `Stock +1 (🪙 ${pk.cost})` : `Need 🪙 ${pk.cost}`}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="ss-prestige-group" id="hub-prestige-studio">
          <span class="ss-kicker" style="margin-bottom:0.35rem;display:block;">💎 Prestige Visual Layers (1 Pedestal · 1 Border · 1 Aura · 1 Title)</span>

          <div style="font-size:0.7rem;color:var(--ss-muted);margin-bottom:0.22rem;">Glowing Edge Border (Standards Mastery):</div>
          <div class="ss-chip-row" style="margin-bottom:0.42rem;">
            ${EDGE_BORDER_TIERS.map((bd) => {
              const unlocked = prestige.unlocked.edgeBorders.includes(bd.id);
              const active = prestige.edgeBorderTier === bd.id;
              return `<button type="button" class="ss-chip ${active ? "is-active" : ""}" data-hub-prestige-border="${bd.id}" ${unlocked ? "" : "disabled"} title="${esc(bd.reqText)}" style="${active ? `border-color:${bd.color};` : ""}">${unlocked ? "◆" : "🔒"} ${esc(bd.name)}</button>`;
            }).join("")}
          </div>

          <div style="font-size:0.7rem;color:var(--ss-muted);margin-bottom:0.22rem;">Sanctuary Pedestal (GeoZone Illuminated Countries):</div>
          <div class="ss-chip-row" style="margin-bottom:0.42rem;">
            ${SANCTUARY_PEDESTALS.map((pd) => {
              const unlocked = prestige.unlocked.pedestals.includes(pd.id);
              const active = prestige.pedestalTier === pd.id;
              return `<button type="button" class="ss-chip ${active ? "is-active" : ""}" data-hub-prestige-pedestal="${pd.id}" ${unlocked ? "" : "disabled"} title="${esc(pd.reqText)}">${unlocked ? pd.icon : "🔒"} ${esc(pd.name)}</button>`;
            }).join("")}
          </div>

          <div style="font-size:0.7rem;color:var(--ss-muted);margin-bottom:0.22rem;">Multi-Tier Prestige Aura:</div>
          <div class="ss-chip-row" style="margin-bottom:0.42rem;">
            ${PRESTIGE_AURAS.map((au) => {
              const unlocked = prestige.unlocked.auras.includes(au.id);
              const active = prestige.prestigeAura === au.id;
              return `<button type="button" class="ss-chip ${active ? "is-active" : ""}" data-hub-prestige-aura="${au.id}" ${unlocked ? "" : "disabled"} title="${esc(au.reqText)}">${unlocked ? au.icon : "🔒"} ${esc(au.name)}</button>`;
            }).join("")}
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:0.38rem;align-items:center;">
            <button type="button" class="ss-chip ${prestige.ascendedShiny ? "is-active" : ""}" id="hub-toggle-shiny" ${prestige.unlocked.shinyUnlocked ? "" : "disabled"} title="Unlocks at Stage 3, Bloom L5+, 500 XP, or Faculty Boss Victory">
              ${prestige.unlocked.shinyUnlocked ? "🌟" : "🔒"} Ascended Shiny ${prestige.ascendedShiny ? "ON" : "OFF"}
            </button>
            <button type="button" class="ss-chip ${prestige.asymMarkings ? "is-active" : ""}" id="hub-toggle-asym" ${prestige.unlocked.asymUnlocked ? "" : "disabled"} title="Unlocks at Bloom L4+, 10 GeoZone Lit, Stage 3, or Boss Victory">
              ${prestige.unlocked.asymUnlocked ? "⚡" : "🔒"} Asymmetrical Markings ${prestige.asymMarkings ? "ON" : "OFF"}
            </button>
            <select id="hub-prestige-title" class="ss-select" style="width:auto;min-height:32px;padding:0.2rem 0.55rem;font-size:0.72rem;font-weight:700;" aria-label="Select Overhead Prestige Title">
              ${OVERHEAD_TITLES.filter((t) => prestige.unlocked.titles.includes(t.id)).map((t) => `
                <option value="${t.id}" ${t.id === prestige.overheadTitleId ? "selected" : ""}>🏷️ ${esc(t.displayName)}</option>
              `).join("")}
            </select>
          </div>
        </div>

        <div style="padding-top:0.65rem;border-top:1px solid rgba(148,163,184,0.16);margin-bottom:0.7rem;">
          <span class="ss-kicker" style="margin-bottom:0.35rem;display:block;">👑 Wardrobe &amp; Visual Accessories (Click to Equip Live)</span>
          ${ownedGear.length ? `
            <div class="ss-chip-row" style="margin-bottom:0;">
              ${ownedGear.map((it) => {
                const isEq = it.slot === "frame" ? p.activeFrame === it.id : cSlot.equipped?.[it.slot] === it.id;
                return `<button type="button" class="ss-chip ${isEq ? "is-active" : ""}" data-hub-equip="${it.id}">${it.icon} ${esc(it.name)} ${isEq ? "✓" : ""}</button>`;
              }).join("")}
            </div>
          ` : `<p style="margin:0;font-size:0.78rem;color:var(--ss-muted);">Earn coins from Quizzes, GeoZone &amp; Bosses to unlock Crowns, Auras, and Profile Frames in the Shop!</p>`}
        </div>

        <div style="padding-top:0.65rem;border-top:1px solid rgba(148,163,184,0.16);">
          <span class="ss-kicker" style="margin-bottom:0.35rem;display:block;">✨ Orbiting Subfield Relics (+5% Matching Domain EXP)</span>
          <div class="ss-chip-row" style="margin-bottom:0;">
            ${SUBFIELD_RELICS.slice(0, 6).map((r) => {
              const unlocked = (p.accolades?.unlockedRelics || []).includes(r.id) || (Number(p.accolades?.subfieldMeters?.[r.id]) || 0) >= 100;
              const eq = cSlot.equippedRelic === r.id;
              return `
                <button type="button" class="ss-chip ${eq ? "is-active" : ""}" data-hub-equip-relic="${r.id}" ${unlocked ? "" : "disabled"} title="${esc(r.subfieldName)}">
                  ${unlocked ? r.icon : "🔒"} ${esc(r.relicName)} ${eq ? "✓" : ""}
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </section>
    `;
  } else if (state.hubPanel === "bragging") {
    rightPanelHtml = `
      <section class="ss-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.65rem;">
          <div>
            <span class="ss-kicker" style="margin:0;">Vermont Commons School Scholar Showcase</span>
            <h3 style="margin:0.1rem 0 0;font-size:0.98rem;">${rank.icon} ${esc(p.displayName)} · ${esc(rank.title)}</h3>
          </div>
          <div style="display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap;">
            <span class="ss-pill ss-pill--gold">💎 ${(p.halos || []).length} Halo Gems</span>
            <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="hub-open-showcase">📸 Showcase / Flex Card</button>
          </div>
        </div>

        <div style="margin-bottom:0.75rem;">
          <span class="ss-kicker" style="margin-bottom:0.35rem;display:block;">⚔️ VCS Social Studies Faculty Boss Victory Crests &amp; Orbiting Gems</span>
          <div class="ss-hub-crest-grid">
            <div class="ss-hub-crest-card ${elenaDefeated ? "is-unlocked" : ""}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:0.82rem;color:${elenaDefeated ? "#38bdf8" : "var(--ss-text)"};">✨ Elena Young Crest</strong>
                <span class="ss-badge ${elenaDefeated ? "ss-badge--c3" : ""}" style="font-size:0.65rem;">${elenaDefeated ? "✓ Earned" : "Locked"}</span>
              </div>
              <div style="font-size:0.7rem;color:var(--ss-muted);margin:0.2rem 0 0.4rem;">Archivist of Global Inquiry · Starlight-Phoenix</div>
              ${!elenaDefeated ? `<button type="button" class="ss-btn ss-btn--sm ss-btn--teal" data-nav-go="bosses">Challenge Boss &rarr;</button>` : `<span style="font-size:0.7rem;color:#38bdf8;font-weight:700;">💎 Starlight Halo Gem Orbiting Live!</span>`}
            </div>
            <div class="ss-hub-crest-card ${shieldDefeated ? "is-unlocked" : ""}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:0.82rem;color:${shieldDefeated ? "#fb923c" : "var(--ss-text)"};">🔥 William Shield Crest</strong>
                <span class="ss-badge ${shieldDefeated ? "ss-badge--c3" : ""}" style="font-size:0.65rem;">${shieldDefeated ? "✓ Earned" : "Locked"}</span>
              </div>
              <div style="font-size:0.7rem;color:var(--ss-muted);margin:0.2rem 0 0.4rem;">Arena Master &amp; Strategist · Shadow-Dragon</div>
              ${!shieldDefeated ? `<button type="button" class="ss-btn ss-btn--sm ss-btn--gold" data-nav-go="bosses">Challenge Boss &rarr;</button>` : `<span style="font-size:0.7rem;color:#fb923c;font-weight:700;">🔥 Wildfire Halo Gem Orbiting Live!</span>`}
            </div>
          </div>
        </div>

        <div style="margin-bottom:0.75rem;padding:0.55rem 0.65rem;border-radius:11px;background:rgba(15,23,42,0.72);border:1px solid var(--ss-border);">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.76rem;margin-bottom:0.35rem;">
            <strong>🌍 GeoZone Continents Illuminated</strong>
            <span style="color:#5eead4;font-weight:800;">${fog.count}/198 (${fog.pct}%) · ${activePedestalObj.icon} ${esc(activePedestalObj.name)}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0.3rem;font-size:0.66rem;">
            ${contProg.continents.map((ct) => `
              <div style="text-align:center;padding:0.28rem 0.2rem;border-radius:8px;background:rgba(15,29,48,0.8);border:1px solid ${ct.completed ? "#fde047" : "rgba(148,163,184,0.14)"};">
                <div>${ct.icon} ${esc(ct.continent)}</div>
                <strong style="color:${ct.completed ? "#fde047" : "#5eead4"};">${ct.count}/${ct.total}</strong>
              </div>
            `).join("")}
          </div>
        </div>

        <div style="margin-bottom:0.7rem;">
          <span class="ss-kicker" style="margin-bottom:0.3rem;display:block;">🔺 Bloom's Revised Taxonomy Pyramid (Peak: L${pathway.highestBloomTier})</span>
          <div class="ss-hub-bloom-strip">
            ${BLOOM_META.map((b) => {
              const reached = pathway.highestBloomTier >= b.level;
              return `
                <div style="padding:0.35rem 0.25rem;border-radius:9px;text-align:center;background:rgba(15,23,42,0.76);border:1px solid ${reached ? b.color : "rgba(148,163,184,0.16)"};opacity:${reached ? "1" : "0.52"};">
                  <div style="font-size:0.68rem;font-weight:800;color:${b.color};">L${b.level}</div>
                  <div style="font-size:0.62rem;color:var(--ss-text);">${esc(b.name)}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.45rem;padding-top:0.55rem;border-top:1px solid rgba(148,163,184,0.16);font-size:0.76rem;">
          <span>🎗️ Ribbons: <strong>${earnedRibbons.length}/${RIBBON_CATALOG.length}</strong> · 🏆 Trophies: <strong>${earnedTrophies.length}/${TROPHY_CATALOG.length}</strong></span>
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="hub-open-trophies">Full Trophy Room &amp; Standards &rarr;</button>
        </div>
      </section>
    `;
  } else {
    /* Default Panel: Training Missions & 1-Click Academic Launch */
    rightPanelHtml = `
      <div style="display:flex;flex-direction:column;gap:0.75rem;">
        <section class="ss-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.55rem;">
            <span class="ss-kicker" style="margin:0;">⚡ 1-Click Academic Training Missions (${esc(gradeLabel)})</span>
            <span style="font-size:0.72rem;color:#5eead4;font-weight:700;">C3 &amp; VT-AOE Standards</span>
          </div>
          <div class="ss-hub-mission-grid">
            <button type="button" class="ss-hub-mission-card" data-hub-launch-mission="missions:quickcheck">
              <strong style="font-size:0.84rem;">📚 Standards Quiz</strong>
              <span style="font-size:0.7rem;color:var(--ss-muted);">${esc(dom.shortName)} · +80–150 Evolution EXP</span>
            </button>
            <button type="button" class="ss-hub-mission-card" data-hub-launch-mission="geo:worldmap">
              <strong style="font-size:0.84rem;">🌍 GeoZone World Map</strong>
              <span style="font-size:0.7rem;color:var(--ss-muted);">${fog.count}/198 Illuminated · Permanent Glow</span>
            </button>
            <button type="button" class="ss-hub-mission-card" data-hub-launch-mission="missions:deck">
              <strong style="font-size:0.84rem;">🃏 FSRS Flashcards</strong>
              <span style="font-size:0.7rem;color:var(--ss-muted);">Spaced-Repetition Decks &amp; Relic XP</span>
            </button>
            <button type="button" class="ss-hub-mission-card" data-hub-launch-mission="missions:primary">
              <strong style="font-size:0.84rem;">🔎 Primary Sources</strong>
              <span style="font-size:0.7rem;color:var(--ss-muted);">Bloom L4–L5 · Rare Halo Gem Eligible</span>
            </button>
            <button type="button" class="ss-hub-mission-card" data-hub-launch-mission="skills:pz">
              <strong style="font-size:0.84rem;">💡 Project Zero &amp; Skills</strong>
              <span style="font-size:0.7rem;color:var(--ss-muted);">Harvard Thinking Routines + Standards</span>
            </button>
            <button type="button" class="ss-hub-mission-card" data-hub-launch-mission="bosses:faculty">
              <strong style="font-size:0.84rem;">⚔️ VCS Faculty Bosses</strong>
              <span style="font-size:0.7rem;color:var(--ss-muted);">Elena Young &amp; William Shield Crests</span>
            </button>
          </div>
        </section>

        <section class="ss-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">
            <span class="ss-kicker" style="margin:0;">Today's 3 Quests (${completedDaily}/3)</span>
            <span style="font-size:0.73rem;color:#fde047;font-weight:700;">All 3: +60 Coins</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.42rem;">
            ${dailyQuests.map((q) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;padding:0.5rem 0.68rem;border-radius:10px;background:rgba(15,23,42,0.68);border:1px solid ${q.done ? "rgba(74,222,128,0.45)" : "rgba(148,163,184,0.14)"};">
                <div style="min-width:0;">
                  <strong style="font-size:0.82rem;">${q.done ? "✅" : "○"} ${esc(q.title)}</strong>
                  <div style="font-size:0.72rem;color:var(--ss-muted);">${esc(q.desc)} · <span style="color:#fde047;">${esc(q.reward)}</span></div>
                </div>
                ${!q.done ? `<button type="button" class="ss-btn ss-btn--sm" data-dq-launch="${q.actionTab}:${q.actionMode}">Start &rarr;</button>` : ""}
              </div>
            `).join("")}
          </div>
        </section>

        ${topBounty ? `
          <section class="ss-card" style="padding:0.78rem 0.95rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.65rem;flex-wrap:wrap;">
              <div style="flex:1;min-width:170px;">
                <span class="ss-kicker" style="margin:0;">🎯 Needs-Work Bounty (+${topBounty.bonusCoins} Coins)</span>
                <h3 style="margin:0.12rem 0 0.1rem;font-size:0.92rem;">${topBounty.icon} ${esc(topBounty.domainName)}</h3>
                <p style="margin:0;font-size:0.75rem;color:var(--ss-muted);">${esc(topBounty.reason)}</p>
              </div>
              <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" data-bounty-launch="${topBounty.domainId}:${topBounty.targetMode}">Repair Quest &rarr;</button>
            </div>
          </section>
        ` : ""}
      </div>
    `;
  }

  const showcaseModalHtml = state.showShowcaseModal ? `
    <div class="ss-showcase-overlay" id="hub-showcase-modal" role="dialog" aria-modal="true" aria-label="VCS Scholar Showcase Card">
      <div class="ss-showcase-card ${frameCls}">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.45rem;">
          <span class="ss-kicker" style="margin:0;">Vermont Commons School · Official Scholar Flex Card</span>
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="hub-close-showcase">✕ Close</button>
        </div>
        ${prestige.overheadTitle?.label ? `<div><span class="ss-prestige-title-pill" style="color:${prestige.overheadTitle.color};">✨ ${esc(prestige.overheadTitle.label)}</span></div>` : ""}
        <h2 class="ss-title" style="margin:0.15rem 0 0.1rem;font-size:1.45rem;">${rank.icon} ${esc(p.displayName)} · ${esc(gradeLabel)}</h2>
        <div style="font-size:0.78rem;color:var(--ss-muted);margin-bottom:0.5rem;">${esc(dispName)} (Stage ${cSlot.stage}/5 · ${esc(cMeta.domainLabel)})</div>
        <div style="display:flex;justify-content:center;margin:0.35rem 0;">${engine ? engine.renderCreatureSvg(cId, { ...heroOpts, width: 210, height: 210 }) : ""}</div>
        <div style="display:flex;justify-content:center;gap:0.4rem;flex-wrap:wrap;margin:0.45rem 0 0.75rem;">
          <span class="ss-pill ss-pill--gold">⭐ ${p.xp} EXP</span>
          <span class="ss-pill ss-pill--teal">${activePedestalObj.icon} ${esc(activePedestalObj.name)}</span>
          <span class="ss-pill" style="border-color:${activeBorderObj.color};color:${activeBorderObj.accent};">◆ ${esc(activeBorderObj.name)}</span>
          ${prestige.ascendedShiny ? `<span class="ss-pill ss-pill--gold">🌟 Ascended Shiny</span>` : ""}
          <span class="ss-pill">🔺 Bloom L${pathway.highestBloomTier}</span>
        </div>
        <div class="ss-hub-crest-grid" style="text-align:left;margin-bottom:0.65rem;">
          <div class="ss-hub-crest-card ${elenaDefeated ? "is-unlocked" : ""}">
            <strong style="font-size:0.78rem;color:${elenaDefeated ? "#38bdf8" : "var(--ss-muted)"};">✨ Elena Young Crest: ${elenaDefeated ? "EARNED" : "Locked"}</strong>
          </div>
          <div class="ss-hub-crest-card ${shieldDefeated ? "is-unlocked" : ""}">
            <strong style="font-size:0.78rem;color:${shieldDefeated ? "#fb923c" : "var(--ss-muted)"};">🔥 William Shield Crest: ${shieldDefeated ? "EARNED" : "Locked"}</strong>
          </div>
        </div>
        <div style="font-size:0.74rem;color:#5eead4;">🌍 GeoZone Illuminated: <strong>${fog.count}/198 (${fog.pct}%)</strong> · Continents Complete: <strong>${contProg.completedContinents.length}/5</strong> · 🎗️ ${earnedRibbons.length} Ribbons · 🏆 ${earnedTrophies.length} Trophies</div>
      </div>
    </div>
  ` : "";

  return `
    ${p.accolades?.founderRelic?.awarded ? `
      <div class="ss-card ss-card--gold" style="margin-bottom:0.8rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;padding:0.6rem 0.9rem;">
        <span style="font-size:0.82rem;">🏛️ <strong>Founder's Relic:</strong> Legacy VCS progress preserved (+${p.accolades.founderRelic.bonusCoins} Coins)</span>
        ${(p.accolades.founderRelic.bonusChestPending || 0) > 0
          ? `<button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="hub-claim-founder-chest">🎁 Claim +${p.accolades.founderRelic.bonusChestPending} Coins</button>`
          : `<span class="ss-badge ss-badge--prov">Preserved</span>`}
      </div>
    ` : ""}

    ${renderPathwayToMasteryBanner(p)}

    <div class="ss-grid-hub">
      <!-- LEFT CENTERPIECE: LIVE ACTIVE CREATURE SANCTUARY -->
      <section class="ss-card ss-card--gold ${frameCls}">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.5rem;">
          <span class="ss-kicker" style="margin:0;">${rank.icon} ${esc(rank.title)} · Active Sanctuary</span>
          <div style="display:flex;align-items:center;gap:0.35rem;">
            ${prestige.ascendedShiny ? `<span class="ss-badge" style="border-color:#fde047;color:#fef08a;">🌟 Shiny</span>` : ""}
            ${cSlot.eclipseMode ? `<span class="ss-badge" style="border-color:#c084fc;color:#e9d5ff;">🌙 Eclipse</span>` : ""}
            ${activeApex ? `<span class="ss-badge ss-badge--prov" style="border-color:${activeApex.color};color:${activeApex.color};">${activeApex.icon} AP Apex</span>` : ""}
            <select id="hub-switch-creature" class="ss-select" style="width:auto;min-height:30px;padding:0.18rem 0.55rem;font-size:0.75rem;font-weight:700;" aria-label="Switch Active Companion">
              ${SS_CREATURES.map((cr) => `
                <option value="${cr.id}" ${cr.id === cId ? "selected" : ""}>${getDomainById(cr.id).icon} ${esc(p.creatures[cr.id]?.customName || getCreatureDisplayName(cr.id, p.creatures[cr.id]))} (St.${p.creatures[cr.id]?.stage || 1})</option>
              `).join("")}
            </select>
          </div>
        </div>

        <div class="ss-creature-stage ss-hero-glass" data-parallax-stage title="${esc(cMeta.tooltipLore)}" style="padding:0.85rem 0.9rem;">
          ${prestige.overheadTitle?.label ? `<div class="ss-prestige-title-pill" id="hub-overhead-title" style="color:${prestige.overheadTitle.color};">✨ ${esc(prestige.overheadTitle.label)}</div>` : ""}
          <div class="vcs-parallax-hero vcs-vt-hero" id="hub-hero-creature-wrap">${svg}</div>
          <h2 class="ss-title" style="margin:0.12rem 0 0.08rem;text-align:center;font-size:1.35rem;">${esc(dispName)}</h2>
          <div style="font-size:0.74rem;color:var(--ss-muted);margin-bottom:0.25rem;text-align:center;">
            Stage ${cSlot.stage}/5 (${esc(curStageMeta.shapeLanguage)}) · <span style="color:#67e8f9;">${esc(cMeta.domainColorTheme || cMeta.domainLabel)}</span>
          </div>

          <div class="ss-care-strip">
            <span class="ss-mood-pill ${state.creatureMood === "proud" ? "is-proud" : ""}" id="hub-mood-badge" title="${esc(moodObj.note)}">${moodObj.icon} ${esc(moodObj.label)}</span>
            <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="hub-pet-btn">💛 Pet / Cheer</button>
            <span class="ss-badge ss-badge--prov" style="font-size:0.66rem;">${activePedestalObj.icon} ${esc(activePedestalObj.name)}</span>
          </div>

          <div style="width:100%;max-width:390px;">
            <div style="display:flex;justify-content:space-between;font-size:0.74rem;margin-bottom:0.2rem;color:var(--ss-muted);">
              <span>Evolution Journey: <strong style="color:var(--ss-text);">${cSlot.xp} EXP</strong></span>
              <span>${cSlot.stage >= 5 ? "🌟 Mythic Apex Stage!" : `${xpRemaining} EXP to Stage ${nextStageNum}`}</span>
            </div>
            <div class="ss-bar-track" style="height:9px;"><div class="ss-bar-fill" style="width:${evo.progressPct}%"></div></div>
          </div>

          ${cSlot.stage < 5 ? `
            <div class="ss-hub-evo-next">
              <div style="flex-shrink:0;">${nextStageSvg}</div>
              <div style="flex:1;min-width:0;text-align:left;">
                <div style="font-size:0.68rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#5eead4;">Next Evolution · Stage ${nextStageNum} (${esc(nextStageShape.split("·")[0].trim())})</div>
                <strong style="font-size:0.85rem;display:block;">${esc(nextStageLabel)}</strong>
                <div style="font-size:0.71rem;color:var(--ss-muted);">${esc(nextStageMeta.reqText)}</div>
              </div>
              <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" data-hub-panel="creatures">Tree &rarr;</button>
            </div>
          ` : ""}

          <div style="width:100%;max-width:390px;margin-top:0.72rem;display:flex;flex-direction:column;gap:0.42rem;">
            <button type="button" class="ss-btn ss-btn--gold" id="hub-warmup-btn" style="width:100%;">
              ⚡ Next Recommended Mission &rarr;
            </button>
            <div style="font-size:0.72rem;color:var(--ss-muted);text-align:center;">${esc(recMissionLabel)}</div>
          </div>
        </div>

        ${activeSpirit ? `
          <div style="margin-top:0.65rem;padding:0.48rem 0.68rem;border-radius:12px;background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.2);display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">
            ${spiritSvg}
            <div style="flex:1;min-width:145px;">
              <div style="font-size:0.66rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:${spiritTierMeta.color};">🗝️ Summoned Gate-Key Familiar${spiritEclipse ? " · 🌙 Eclipse" : ""}</div>
              <strong style="font-size:0.86rem;display:block;">${activeSpirit.icon} ${esc(activeSpirit.name)}</strong>
              <div style="font-size:0.71rem;color:#fde047;">${esc(activeSpirit.bonus.label)}</div>
            </div>
            <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" data-open-bestiary="true">Bestiary (${spiritEval.unlockedIds.length}/12)</button>
          </div>
        ` : ""}
      </section>

      <!-- RIGHT COLUMN: INSTANT-SWITCHING CENTRALIZED RPG PANELS -->
      <div style="display:flex;flex-direction:column;">
        <div class="ss-hub-tabs" role="tablist" aria-label="Command Hub RPG Panels">
          <button type="button" role="tab" aria-selected="${state.hubPanel === "missions"}" class="ss-hub-tab-btn ${state.hubPanel === "missions" ? "is-active" : ""}" data-hub-panel="missions">🎯 Missions</button>
          <button type="button" role="tab" aria-selected="${state.hubPanel === "creatures"}" class="ss-hub-tab-btn ${state.hubPanel === "creatures" ? "is-active" : ""}" data-hub-panel="creatures">🐉 Evolution</button>
          <button type="button" role="tab" aria-selected="${state.hubPanel === "loadout"}" class="ss-hub-tab-btn ${state.hubPanel === "loadout" ? "is-active" : ""}" data-hub-panel="loadout">🎒 Perks &amp; Gear</button>
          <button type="button" role="tab" aria-selected="${state.hubPanel === "bragging"}" class="ss-hub-tab-btn ${state.hubPanel === "bragging" ? "is-active" : ""}" data-hub-panel="bragging">🏆 Bragging</button>
        </div>
        ${rightPanelHtml}
      </div>
    </div>
    ${showcaseModalHtml}
  `;
}

/* ==========================================================================
   TAB 2: TRAINING MISSIONS (6 DOMAINS, 5 ACTIVITY MODES & INTERACTIVE BLOOM'S PYRAMID)
   ========================================================================== */
function getCurrentExpBloomLevel() {
  if (state.missionDomain === "geo") {
    return state.missionBloomFilter || state.profile?.domainStats?.geo?.highestBloom || 3;
  }
  if (state.missionMode === "quickcheck") {
    const q = state.qcPool.length ? state.qcPool[state.qcIdx % state.qcPool.length] : null;
    return Number(q?.bloom_level) || 2;
  }
  if (state.missionMode === "deck") return 1;
  if (state.missionMode === "primary") {
    return Number(state.psdActive?.bloom_level) || 4;
  }
  if (state.missionMode === "qforge") {
    const domainPrompts = QUESTION_FORGE_PROMPTS.filter((q) => q.domain_id === state.missionDomain);
    const list = domainPrompts.length ? domainPrompts : QUESTION_FORGE_PROMPTS;
    const item = list[state.qfIdx % Math.max(1, list.length)];
    return Number(item?.bloom_level) || 6;
  }
  const routine = PROJECT_ZERO_ROUTINES.find((r) => r.domain_id === state.missionDomain) || PROJECT_ZERO_ROUTINES[0];
  return Number(routine?.bloom_level) || 5;
}

function renderBloomsPyramidWidget() {
  const dStat = state.profile.domainStats[state.missionDomain] || {};
  const highest = dStat.highestBloom || 1;
  const liveLevel = getCurrentExpBloomLevel();
  const rows = [...BLOOM_META].reverse();
  const selMeta = BLOOM_META.find((b) => b.level === liveLevel) || BLOOM_META[0];

  return `
    <aside class="ss-card" id="ss-bloom-widget" data-live-bloom="${liveLevel}">
      <span class="ss-kicker">Interactive Bloom's Revised Taxonomy</span>
      <h3 style="margin:0.1rem 0 0.2rem;font-size:1.02rem;">Climb for 1.5x–2.5x EXP</h3>
      <div style="font-size:0.75rem;color:var(--ss-muted);margin-bottom:0.45rem;">
        Active Level: <strong style="color:${selMeta.color};">L${selMeta.level} ${esc(selMeta.name)}</strong> (${selMeta.mult}x EXP)
      </div>
      <div class="ss-pyramid">
        ${rows.map((b) => {
          const wPct = 104 - b.level * 8;
          const reached = highest >= b.level;
          const isLive = b.level === liveLevel;
          const bg = isLive
            ? `linear-gradient(90deg, ${b.color}66, ${b.color}33)`
            : reached
              ? `linear-gradient(90deg, ${b.color}2b, ${b.color}14)`
              : "rgba(15,23,42,0.8)";
          const border = isLive ? b.color : reached ? `${b.color}99` : "var(--ss-border)";
          return `
            <button type="button" class="ss-pyramid-row ${isLive ? "is-selected is-live-bloom" : ""}" data-bloom-tier="${b.level}" aria-current="${isLive ? "step" : "false"}"
              style="width:${wPct}%;background:${bg};border-color:${border};">
              <span>L${b.level} ${b.name}${isLive ? '<span class="ss-bloom-live-badge">ACTIVE</span>' : ""}</span>
              <span style="font-size:0.72rem;color:#fde047;">${b.mult}x</span>
            </button>
          `;
        }).join("")}
      </div>
      <div style="margin-top:0.55rem;padding-top:0.5rem;border-top:1px solid rgba(148,163,184,0.15);font-size:0.72rem;color:var(--ss-muted);">
        <strong style="color:${selMeta.color};">L${selMeta.level} Verbs:</strong> ${selMeta.verbs.map((v) => esc(v)).join(" · ")}
      </div>
    </aside>
  `;
}

function renderExpActivityPanel() {
  const dom = getDomainById(state.missionDomain);

  /* 1. QUICK CHECKS (Shuffled Choices + Zero-Repeat + Combo Meter) */
  if (state.missionMode === "quickcheck") {
    if (!state.qcPool.length) startQuickCheckRound();
    const list = state.qcPool;
    if (state.qcDone) {
      const activeDomId = state.missionDomain || state.profile.activeCreatureId || "civics";
      const cSlot = state.profile.creatures?.[activeDomId] || state.profile.creatures?.geo;
      const cEvo = cSlot ? evaluateCreatureEvolution(activeDomId, cSlot, state.profile.domainStats?.[activeDomId]) : null;
      const cLabel = cSlot ? getCompanionLabel(activeDomId, cSlot) : "Companion";
      return `
        <div class="ss-card ss-card--gold" style="text-align:center;">
          <span class="ss-kicker">Training Mission Complete</span>
          <h3 class="ss-title">${dom.icon} ${esc(dom.shortName)} Sprint Finished!</h3>
          <p style="margin-bottom:0.65rem;">Score: <strong>${state.qcScore} / ${list.length}</strong> (${Math.round((state.qcScore / list.length) * 100)}%)</p>
          ${cSlot && cEvo ? `
            <div style="max-width:340px;margin:0 auto 0.85rem;padding:0.55rem 0.75rem;border-radius:10px;background:rgba(15,23,42,0.72);border:1px solid var(--ss-border);text-align:left;">
              <div style="display:flex;justify-content:space-between;font-size:0.76rem;margin-bottom:0.25rem;">
                <strong>🐉 ${esc(cLabel)} (St.${cSlot.stage}/5)</strong>
                <span style="color:#fde047;font-weight:700;">${cSlot.xp} EXP (${cEvo.progressPct}%)</span>
              </div>
              <div class="ss-bar-track" style="height:8px;"><div class="ss-bar-fill" style="width:${cEvo.progressPct}%"></div></div>
            </div>
          ` : ""}
          <div style="display:flex;justify-content:center;gap:0.55rem;flex-wrap:wrap;">
            <button type="button" class="ss-btn ss-btn--gold" data-nav-go="hub">🐉 Return to Creature Sanctuary</button>
            <button type="button" class="ss-btn ss-btn--teal" id="qc-retry">New Unseen Sprint</button>
            <button type="button" class="ss-btn ss-btn--ghost" data-mission-mode="primary">Primary Source Detective (1.5x EXP) &rarr;</button>
          </div>
        </div>
      `;
    }
    const q = list[state.qcIdx % list.length];
    return `
      <div class="ss-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.65rem;">
          <div style="display:flex;gap:0.35rem;flex-wrap:wrap;align-items:center;">
            <span class="ss-badge ss-badge--prov">📚 ${esc(q.source_provenance?.badge || "C3 Framework")}</span>
            <span class="ss-badge ss-badge--bloom">Bloom L${q.bloom_level}</span>
            <span class="ss-badge ss-badge--c3">C3 ${esc(q.c3_dimension)}</span>
            ${state.qcCombo >= 2 ? `<span class="ss-combo-pill">🔥 ${state.qcCombo}x COMBO!</span>` : ""}
            ${state.missionIsBounty ? `<span class="ss-badge" style="border-color:#facc15;color:#fde047;">🎯 Bounty +50 Coins</span>` : ""}
          </div>
          <span style="font-size:0.8rem;color:var(--ss-muted);">Q ${state.qcIdx + 1} / ${list.length} · Keys 1–4</span>
        </div>
        ${q.stimulus && q.stimulus.excerpt ? `
          <div class="ss-source-box" style="margin-bottom:0.65rem;">
            <strong style="font-size:0.8rem;color:#fde047;">${esc(q.stimulus.title || "Source Excerpt")}</strong>
            ${q.stimulus.author || q.stimulus.date ? `<div style="font-size:0.72rem;color:var(--ss-muted);">${esc([q.stimulus.author, q.stimulus.date].filter(Boolean).join(" · "))}</div>` : ""}
            <blockquote>"${esc(q.stimulus.excerpt)}"</blockquote>
          </div>
        ` : ""}
        ${Array.isArray(q.plain_language_glossary) && q.plain_language_glossary.length ? `
          <details class="ss-source-box" style="margin-bottom:0.65rem;border-left-color:#2dd4bf;">
            <summary style="cursor:pointer;font-size:0.76rem;font-weight:700;color:#5eead4;">📖 Plain-Language Glossary (${q.plain_language_glossary.length} Terms)</summary>
            <div style="margin-top:0.35rem;display:grid;gap:0.25rem;font-size:0.76rem;">
              ${q.plain_language_glossary.map((g) => `<div><strong style="color:#fde047;">${esc(g.term)}:</strong> ${esc(g.definition)}</div>`).join("")}
            </div>
          </details>
        ` : ""}
        <h3 style="margin:0.2rem 0 0.85rem;font-size:1.06rem;line-height:1.45;">${esc(q.prompt)}</h3>
        ${(state.profile.perks?.hint5050 || 0) > 0 && state.qcAnswered === null && !state.qcEliminated.length ? `
          <button type="button" class="ss-btn ss-btn--sm" style="margin-bottom:0.7rem;" id="qc-use-5050">🛡️ Use 50/50 Shield (${state.profile.perks.hint5050})</button>
        ` : ""}
        <div>
          ${q.choices.map((ch, ci) => {
            const elim = state.qcEliminated.includes(ci);
            let cls = "ss-choice-btn";
            if (state.qcAnswered !== null) {
              if (ci === q.answerIndex) cls += " is-correct";
              else if (ci === state.qcAnswered) cls += " is-wrong";
            }
            return `<button type="button" class="${cls}" data-qc-choice="${ci}" ${state.qcAnswered !== null || elim ? "disabled" : ""} style="${elim ? "opacity:0.25;text-decoration:line-through;" : ""}"><strong style="color:#94a3b8;margin-right:0.45rem;">${ci + 1}.</strong>${esc(ch)}</button>`;
          }).join("")}
        </div>
        ${state.qcAnswered !== null ? `
          <div class="ss-source-box" style="margin-top:0.65rem;border-left-color:${state.qcAnswered === q.answerIndex ? "#4ade80" : "#fb7185"};">
            <strong>${state.qcAnswered === q.answerIndex ? "✅ Correct!" : "❌ Review Evidence"}</strong>
            <p style="margin:0.3rem 0 0;font-size:0.85rem;">${esc(q.explain)}</p>
            <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" style="margin-top:0.65rem;" id="qc-next-btn">
              ${state.qcIdx + 1 >= list.length ? "Finish & Claim Rewards (Enter)" : "Next Question (Enter) &rarr;"}
            </button>
          </div>
        ` : ""}
      </div>
    `;
  }

  /* 2. STUDY DECKS */
  if (state.missionMode === "deck") {
    const deck = STUDY_DECKS.find((d) => d.domain_id === state.missionDomain) || STUDY_DECKS[0];
    const buckets = state.profile.studyProgress?.deckBuckets || {};
    const safeIdx = ((state.deckIdx % deck.cards.length) + deck.cards.length) % deck.cards.length;
    const card = deck.cards[safeIdx];
    const masteredCount = deck.cards.filter((c) => buckets[c.id] === "mastered").length;
    const cardStatus = buckets[card.id] || "learning";

    return `
      <div class="ss-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.75rem;">
          <div>
            <span class="ss-badge ss-badge--prov">📚 ${esc(deck.source_provenance.badge)}</span>
            <span class="ss-badge ss-badge--c3">Mastered: ${masteredCount} / ${deck.cards.length}</span>
          </div>
          <span style="font-size:0.8rem;color:var(--ss-muted);">Card ${safeIdx + 1} / ${deck.cards.length} · Space to Flip · &larr;/&rarr; Navigate</span>
        </div>

        <div class="ss-flip-card" id="deck-flip-card" role="button" tabindex="0">
          <span class="ss-kicker">${state.deckFlipped ? "Definition & Concept" : "Key Term — Click or Press Space to Flip"}</span>
          <h3 style="margin:0.4rem 0;font-size:${state.deckFlipped ? "1rem" : "1.35rem"};line-height:1.5;">
            ${esc(state.deckFlipped ? card.def : card.term)}
          </h3>
          <span style="font-size:0.76rem;color:var(--ss-muted);margin-top:0.5rem;">
            Bucket: <strong>${cardStatus === "mastered" ? "✅ Mastered" : "🔁 Still Learning"}</strong>
          </span>
        </div>

        <div style="display:flex;justify-content:center;align-items:center;gap:0.55rem;flex-wrap:wrap;margin-top:0.9rem;">
          <button type="button" class="ss-btn ss-btn--sm" id="deck-prev-btn" aria-label="Previous Card">&larr; Previous</button>
          <button type="button" class="ss-btn ss-btn--rose ss-btn--sm" id="deck-mark-learning">🔁 Still Learning</button>
          <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="deck-mark-mastered">✅ Mark Mastered (+EXP)</button>
          <button type="button" class="ss-btn ss-btn--sm" id="deck-next-btn" aria-label="Next Card">Next &rarr;</button>
        </div>
      </div>
    `;
  }

  /* 3. PRIMARY SOURCE DETECTIVE (Shuffled + Unseen + 1.5s Read Lock) */
  if (state.missionMode === "primary") {
    if (!state.psdActive || state.psdActive.domain_id !== state.missionDomain) {
      startPrimarySourceCase();
    }
    const item = state.psdActive;
    const locked = state.psdLockRemaining > 0 && state.psdAnswered === null;

    return `
      <div class="ss-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.65rem;">
          <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
            <span class="ss-badge ss-badge--prov">📜 ${esc(item.source_provenance.badge)}</span>
            <span class="ss-badge ss-badge--bloom">Bloom L${item.bloom_level} (1.5x EXP)</span>
            <span class="ss-badge ss-badge--c3">${esc(item.historical_thinking)}</span>
          </div>
          ${(state.profile.perks?.sourceMagnifier || 0) > 0 && !state.psdHintShown && state.psdAnswered === null ? `
            <button type="button" class="ss-btn ss-btn--sm" id="psd-use-lens">🔍 Magnifier (${state.profile.perks.sourceMagnifier})</button>
          ` : ""}
        </div>

        <h3 style="margin:0.15rem 0 0.65rem;">${esc(item.title)}</h3>
        <div class="ss-grid-2" style="margin-bottom:0.75rem;">
          <div class="ss-source-box">
            <strong style="font-size:0.82rem;color:#fde047;">${esc(item.sourceA.label)}</strong>
            <div style="font-size:0.74rem;color:var(--ss-muted);">${esc(item.sourceA.meta)}</div>
            <blockquote>"${esc(item.sourceA.excerpt)}"</blockquote>
          </div>
          <div class="ss-source-box" style="border-left-color:#38bdf8;">
            <strong style="font-size:0.82rem;color:#38bdf8;">${esc(item.sourceB.label)}</strong>
            <div style="font-size:0.74rem;color:var(--ss-muted);">${esc(item.sourceB.meta)}</div>
            <blockquote>"${esc(item.sourceB.excerpt)}"</blockquote>
          </div>
        </div>

        ${Array.isArray(item.plain_language_glossary) && item.plain_language_glossary.length ? `
          <details class="ss-source-box" style="margin-bottom:0.65rem;border-left-color:#2dd4bf;">
            <summary style="cursor:pointer;font-size:0.78rem;font-weight:700;color:#5eead4;">📖 Plain-Language Glossary Scaffold (${item.plain_language_glossary.length} Terms)</summary>
            <div style="margin-top:0.4rem;display:grid;gap:0.28rem;font-size:0.78rem;">
              ${item.plain_language_glossary.map((g) => `<div><strong style="color:#fde047;">${esc(g.term)}:</strong> ${esc(g.definition)}</div>`).join("")}
            </div>
          </details>
        ` : ""}

        <div style="display:flex;justify-content:flex-end;margin-bottom:0.5rem;">
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="psd-attach-pz-btn">💡 Run Harvard Project Zero Routine on this Source</button>
        </div>

        ${state.psdHintShown ? `<div style="font-size:0.82rem;color:#fde047;margin-bottom:0.6rem;">🔍 Magnifier Clue (${esc(item.historical_thinking || "Sourcing")}): Compare <strong>${esc(item.sourceA?.meta || item.sourceA?.label || "Source A")}</strong> against <strong>${esc(item.sourceB?.meta || item.sourceB?.label || "Source B")}</strong> — note who wrote each source, when, and what tension connects them.</div>` : ""}
        <p style="font-weight:700;margin:0.35rem 0 0.65rem;">${esc(item.prompt)}</p>
        ${locked ? `<div id="psd-lock-banner" style="font-size:0.78rem;color:#fde047;margin-bottom:0.5rem;">⏳ Close-Reading Lock (${(state.psdLockRemaining / 1000).toFixed(1)}s) — Examine both primary sources before answering...</div>` : ""}
        <div>
          ${item.choices.map((ch, ci) => {
            let cls = "ss-choice-btn";
            if (state.psdAnswered !== null) {
              if (ci === item.answerIndex) cls += " is-correct";
              else if (ci === state.psdAnswered) cls += " is-wrong";
            }
            return `<button type="button" class="${cls}" data-psd-choice="${ci}" ${locked || state.psdAnswered !== null ? "disabled" : ""}><strong style="color:#94a3b8;margin-right:0.45rem;">${ci + 1}.</strong>${esc(ch)}</button>`;
          }).join("")}
        </div>
        ${state.psdAnswered !== null ? `
          <div class="ss-source-box" style="margin-top:0.65rem;border-left-color:${state.psdAnswered === item.answerIndex ? "#4ade80" : "#fb7185"};">
            <strong>${state.psdAnswered === item.answerIndex ? "🔎 Case Corroborated! (+Halo Gem Awarded)" : "📜 Historical Evidence Review"}</strong>
            <p style="margin:0.3rem 0 0;font-size:0.85rem;">${esc(item.explain)}</p>
            <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" style="margin-top:0.6rem;" id="psd-next-btn">Next Unseen Case in ${esc(dom.shortName)} &rarr;</button>
          </div>
        ` : ""}
      </div>
    `;
  }

  /* 4. QUESTION FORGE */
  if (state.missionMode === "qforge") {
    const domainPrompts = QUESTION_FORGE_PROMPTS.filter((q) => q.domain_id === state.missionDomain);
    const qfList = domainPrompts.length ? domainPrompts : QUESTION_FORGE_PROMPTS;
    const item = qfList[state.qfIdx % Math.max(1, qfList.length)];
    const checkedCount = state.qfChecks.filter(Boolean).length;
    const trimmedQf = state.qfText.trim();
    const wordCount = trimmedQf ? trimmedQf.split(/\s+/).length : 0;
    const looksLikeQuestion = trimmedQf.includes("?") || /^(how|why|to what extent|should|what|which|in what ways)/i.test(trimmedQf);
    const canForge = trimmedQf.length >= 18 && wordCount >= 4 && looksLikeQuestion && checkedCount >= 4;

    return `
      <div class="ss-card">
        <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.6rem;">
          <span class="ss-badge ss-badge--prov">⚒️ ${esc(item.source_provenance.badge)}</span>
          <span class="ss-badge ss-badge--bloom">Bloom L${item.bloom_level} (2.0x–2.5x EXP + Halo Gem)</span>
        </div>
        <h3 style="margin:0.2rem 0 0.4rem;">Transform a Closed Fact into an Open C3 Compelling Question</h3>
        <div class="ss-source-box" style="border-left-color:#fb7185;">
          <strong style="font-size:0.78rem;color:#fda4af;">CLOSED FACTUAL QUESTION (Upgrade This!):</strong>
          <p style="margin:0.25rem 0 0;font-size:1rem;">"${esc(item.closedQuestion)}"</p>
        </div>
        <p style="font-size:0.84rem;color:var(--ss-muted);margin:0.4rem 0 0.7rem;">💡 Inquiry Angle: ${esc(item.contextHint)}</p>
        <textarea id="qf-textarea" class="ss-textarea" placeholder="Write your open-ended, evidence-based compelling question here (e.g., To what extent... / How did... / Should...)?" ${state.qfSubmitted ? "disabled" : ""}>${esc(state.qfText)}</textarea>
        <div id="qf-quality-hint" style="font-size:0.74rem;color:var(--ss-muted);margin-top:0.3rem;">Write at least 4 words ending in a question mark (?) and verify all 4 rubric criteria.</div>

        <div style="margin:0.75rem 0;">
          <div id="qf-rubric-count" style="font-size:0.78rem;font-weight:700;margin-bottom:0.4rem;">C3 Compelling Question Rubric Self-Check (${checkedCount}/4):</div>
          ${item.rubric.map((r, ri) => `
            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.82rem;margin-bottom:0.35rem;cursor:pointer;">
              <input type="checkbox" data-qf-check="${ri}" ${state.qfChecks[ri] ? "checked" : ""} ${state.qfSubmitted ? "disabled" : ""}>
              <span>${esc(r)}</span>
            </label>
          `).join("")}
        </div>

        ${!state.qfSubmitted
          ? `<button type="button" class="ss-btn ss-btn--gold" id="qf-submit-btn" ${canForge ? "" : "disabled"}>⚒️ Forge Compelling Question (+Halo Gem)</button>`
          : `
            <div class="ss-source-box" style="border-left-color:#4ade80;">
              <strong>🔥 Question Forged &amp; Logged to Portfolio!</strong>
              <p style="margin:0.35rem 0 0;font-size:0.84rem;"><strong>Model C3 Example for Comparison:</strong> "${esc(item.exampleCompelling)}"</p>
              <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" style="margin-top:0.6rem;" id="qf-new-btn">Next Question Forge Prompt &rarr;</button>
            </div>
          `}
      </div>
    `;
  }

  /* 5. HARVARD PROJECT ZERO THINKING ROUTINES */
  const routine = PROJECT_ZERO_ROUTINES.find((r) => r.domain_id === state.missionDomain) || PROJECT_ZERO_ROUTINES[0];
  const filledAll = routine.steps.every((st) => (state.pzInputs[st.key] || "").trim().length >= 8);

  return `
    <div class="ss-card">
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.6rem;">
        <span class="ss-badge ss-badge--prov">💡 ${esc(routine.source_provenance.badge)}</span>
        <span class="ss-badge ss-badge--bloom">${esc(routine.routineName)} · Bloom L${routine.bloom_level}</span>
        <span class="ss-badge ss-badge--c3">C3 ${esc(routine.c3_dimension)}</span>
      </div>
      <h3 style="margin:0.2rem 0 0.35rem;">${esc(routine.artifactTitle)}</h3>
      <div class="ss-source-box"><p style="margin:0;font-size:0.88rem;line-height:1.5;">${esc(routine.artifactPrompt)}</p></div>

      ${routine.steps.map((st) => `
        <div style="margin-bottom:0.7rem;">
          <label style="display:block;font-size:0.82rem;font-weight:700;margin-bottom:0.25rem;color:#fde047;">${esc(st.label)}</label>
          <textarea class="ss-textarea" data-pz-key="${st.key}" placeholder="${esc(st.placeholder)}" ${state.pzSubmitted ? "disabled" : ""}>${esc(state.pzInputs[st.key] || "")}</textarea>
        </div>
      `).join("")}

      ${!state.pzSubmitted
        ? `<button type="button" class="ss-btn ss-btn--gold" id="pz-submit-btn" ${filledAll ? "" : "disabled"}>💡 Complete Thinking Routine (+2.0x EXP &amp; Halo Gem)</button>`
        : `
          <div class="ss-source-box" style="border-left-color:#4ade80;">
            <strong>✅ Thinking Routine Saved to Your Archival Portfolio!</strong>
            <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" style="margin-top:0.55rem;" id="pz-reset-btn">Start Fresh Reflection</button>
          </div>
        `}
    </div>
  `;
}

function renderGeoSmartPortalCard() {
  const p = state.profile;
  const gStat = p.domainStats?.geo || { right: 0, wrong: 0 };
  const tot = (gStat.right || 0) + (gStat.wrong || 0);
  const acc = tot ? Math.round((gStat.right / tot) * 100) : 0;
  const fog = getFogOfWarStats(p, 198);
  const weakCount = getWeakSpotQueue(p, []).length;
  const geoName = p.creatures?.geo?.customName || getCreatureDisplayName("geo", p.creatures?.geo);

  return `
    <div class="ss-card ss-card--gold ss-hero-glass" data-tilt-card>
      <span class="ss-kicker">GEO Zone Smart Portal · Single Unified Geography Arena</span>
      <h3 class="ss-title" style="margin:0.15rem 0 0.45rem;">🌍 All Geography Practice Lives in the GEO Zone</h3>
      <p style="color:var(--ss-muted);font-size:0.86rem;margin:0 0 0.85rem;">
        To keep your 3D Globe, Fog-of-War World Atlas, FSRS Weak-Spot Radar, and ${esc(geoName)} Biome Skins 100% synced, every geography activity launches directly in the unified <strong>GEO Zone</strong>.
      </p>
      <div class="ss-grid-3" style="margin-bottom:0.9rem;">
        <div class="ss-card" style="padding:0.65rem;"><div style="font-size:0.72rem;color:var(--ss-muted);">GEO Accuracy</div><strong style="font-size:1.25rem;color:#2dd4bf;">${tot ? `${acc}%` : "New"}</strong></div>
        <div class="ss-card" style="padding:0.65rem;"><div style="font-size:0.72rem;color:var(--ss-muted);">Fog-of-War Atlas</div><strong style="font-size:1.25rem;color:#fde047;">${fog.pct}% (${fog.count}/${fog.total})</strong></div>
        <div class="ss-card" style="padding:0.65rem;"><div style="font-size:0.72rem;color:var(--ss-muted);">FSRS Weak Spots</div><strong style="font-size:1.25rem;color:#fb7185;">${weakCount} due</strong></div>
      </div>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
        <button type="button" class="ss-btn ss-btn--gold" data-geo-portal-preset="daily">🌟 Launch Daily Voyage</button>
        <button type="button" class="ss-btn ss-btn--teal" data-geo-portal-preset="expedition">🧭 Expedition Modes (6)</button>
        <button type="button" class="ss-btn" data-geo-portal-preset="needs_work">🎯 Repair Weak Spots (+50 🪙)</button>
        <button type="button" class="ss-btn" data-geo-portal-preset="vermont">🍁 Vermont &amp; NE Lab</button>
        <button type="button" class="ss-btn" data-geo-portal-preset="relic">🏛️ Time &amp; Place Relics</button>
      </div>
    </div>
  `;
}

function renderTrainingMissions() {
  const isGeoPortal = state.missionDomain === "geo";
  const activityHtml = isGeoPortal ? renderGeoSmartPortalCard() : renderExpActivityPanel();
  const bloomHtml = renderBloomsPyramidWidget();
  const studentGrade = state.profile?.grade === "AP" ? "12" : (state.profile?.grade || "6");
  const isMixAll = state.missionGrade === "All";
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.65rem;">
      <div>
        <span class="ss-kicker">Standards Missions · ${isMixAll ? "All Grades Mix (+25% EXP)" : `Grade ${esc(state.missionGrade || studentGrade)}`}</span>
        <h2 class="ss-title" style="margin:0;">Social Studies Practice</h2>
      </div>
      <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;">
        <button type="button" class="ss-chip ${isMixAll ? "is-active" : ""}" data-mission-grade="${isMixAll ? studentGrade : "All"}" title="Mix questions from Grades 6-12 for +25% Bonus EXP">
          ${isMixAll ? `✓ Mixing All Grades (+25% EXP)` : `🔥 Challenge All Grades (+25% EXP)`}
        </button>
      </div>
    </div>

    <div class="ss-chip-row" style="margin-bottom:0.55rem;">
      ${SS_DOMAINS.map((d) => `
        <button type="button" class="ss-chip ${state.missionDomain === d.id ? "is-active" : ""}" data-mission-domain="${d.id}">
          ${d.icon} ${esc(d.shortName)}${d.id === "geo" ? " → Map" : ""}
        </button>
      `).join("")}
    </div>

    ${isGeoPortal ? `
      <div class="ss-geo-layout">
        <div>${activityHtml}</div>
        ${bloomHtml}
      </div>
    ` : `
      <div class="ss-chip-row" style="margin-bottom:0.75rem;">
        <button type="button" class="ss-chip ${state.missionMode === "quickcheck" ? "is-active" : ""}" data-mission-mode="quickcheck">⚡ Quick Check</button>
        <button type="button" class="ss-chip ${state.missionMode === "deck" ? "is-active" : ""}" data-mission-mode="deck">🗂️ Flashcards</button>
        <button type="button" class="ss-chip ${state.missionMode === "primary" ? "is-active" : ""}" data-mission-mode="primary">🔎 Primary Source</button>
        <button type="button" class="ss-chip ${state.missionMode === "qforge" ? "is-active" : ""}" data-mission-mode="qforge">⚒️ Question Forge</button>
        <button type="button" class="ss-chip ${state.missionMode === "routine" ? "is-active" : ""}" data-mission-mode="routine">💡 Project Zero</button>
      </div>

      <div class="ss-geo-layout">
        <div>${activityHtml}</div>
        ${bloomHtml}
      </div>
    `}
  `;
}

/* ==========================================================================
   TAB 4: CREATURE SANCTUM (6 EVOLVING LINEAGES + 12 GATE-KEY BESTIARY SPECIES)
   ========================================================================== */
function renderCreatureSanctum() {
  const p = state.profile;
  const engine = window.VCS_CREATURE_ENGINE;
  const spiritEval = evaluateUnlockedSpirits(p, { persist: false });
  const unlockedSpiritSet = new Set(spiritEval.unlockedIds);
  const sub = state.sanctumSub === "bestiary" ? "bestiary" : "lineages";

  const sanctumHeader = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.9rem;">
      <div>
        <span class="ss-kicker">Magical Creature Sanctum · 18 Species · 96 Animated Forms</span>
        <h2 class="ss-title" style="margin:0;">${sub === "bestiary" ? "Gate-Key Magical Bestiary &amp; Summoning" : "Evolving Lineages, Eclipse Forms &amp; Regalia"}</h2>
      </div>
      <div class="ss-chip-row" style="margin:0;">
        <button type="button" class="ss-chip ${sub === "lineages" ? "is-active" : ""}" data-sanctum-sub="lineages">🧬 Core Lineages (6 · 84 Forms)</button>
        <button type="button" class="ss-chip ${sub === "bestiary" ? "is-active" : ""}" data-sanctum-sub="bestiary">🗝️ Gate-Key Bestiary (${unlockedSpiritSet.size}/12)</button>
      </div>
    </div>
  `;

  if (sub === "bestiary") {
    const activeSp = getActiveSpirit(p);
    const showcaseSp = getSpiritMeta(state.bestiaryPreviewId) || activeSp;
    const isShowUnlocked = unlockedSpiritSet.has(showcaseSp.id);
    const isShowActive = activeSp?.id === showcaseSp.id;
    const spiritEclipse = Boolean(p.accolades?.spiritEclipse);
    const showTier = GATE_KEY_TIERS.find((t) => t.id === showcaseSp.keyTier) || GATE_KEY_TIERS[0];
    const heroSpiritSvg = engine
      ? engine.renderCreatureSvg(showcaseSp.id, {
          stage: 4, eclipse: spiritEclipse, magicCircle: showcaseSp.magicCircle,
          displayName: showcaseSp.name, width: 215, height: 215, lod: "hero"
        })
      : "";
    const filteredSpirits = state.bestiaryTier === "all"
      ? MAGICAL_SPIRIT_BESTIARY
      : MAGICAL_SPIRIT_BESTIARY.filter((sp) => sp.keyTier === state.bestiaryTier);

    return `
      ${sanctumHeader}

      <section class="ss-card ss-card--gold" style="margin-bottom:1.1rem;border-color:${showTier.color};">
        <div class="ss-creature-stage ss-hero-glass" style="padding:0.95rem 1.1rem;">
          <div style="display:flex;align-items:center;justify-content:center;gap:1.35rem;flex-wrap:wrap;width:100%;">
            ${heroSpiritSvg}
            <div style="flex:1;min-width:230px;max-width:480px;text-align:left;">
              <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.35rem;">
                <span class="ss-badge" style="border-color:${showTier.color};color:${showTier.color};">${esc(showTier.label)}</span>
                <span class="ss-badge ss-badge--c3">${esc(showcaseSp.magicClass)}</span>
                <span class="ss-badge ss-badge--prov">${esc(showcaseSp.element)}</span>
                ${spiritEclipse ? `<span class="ss-badge" style="border-color:#c084fc;color:#e9d5ff;">🌙 Eclipse Resonance</span>` : ""}
              </div>
              <h3 style="margin:0.15rem 0 0.25rem;font-size:1.25rem;color:#fde047;">${showcaseSp.icon} ${esc(showcaseSp.name)} <span style="font-size:0.82rem;color:var(--ss-muted);font-weight:500;">— ${esc(showcaseSp.title)}</span></h3>
              <p style="margin:0 0 0.55rem;font-size:0.82rem;color:var(--ss-muted);line-height:1.45;">${esc(showcaseSp.lore)}</p>
              <div style="padding:0.45rem 0.65rem;border-radius:10px;background:rgba(15,23,42,0.75);border:1px solid rgba(250,204,21,0.35);font-size:0.8rem;margin-bottom:0.65rem;">
                <strong style="color:#fde047;">⚡ Summoned Passive:</strong> ${esc(showcaseSp.bonus.label)}
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">
                ${isShowUnlocked
                  ? (isShowActive
                      ? `<span class="ss-pill ss-pill--gold">✓ Summoned Partner Active</span>`
                      : `<button type="button" class="ss-btn ss-btn--teal ss-btn--sm" data-summon-spirit="${showcaseSp.id}">🗝️ Summon as Partner</button>`)
                  : `<button type="button" class="ss-btn ss-btn--gold ss-btn--sm" data-buy-spirit="${showcaseSp.id}" ${(p.coins || 0) < showcaseSp.coinCost ? "disabled" : ""}>🪙 Unlock Gate Key (${showcaseSp.coinCost} Coins)</button>
                     <span style="font-size:0.74rem;color:var(--ss-muted);">Or earn free: ${esc(showcaseSp.unlockHint)}</span>`}
                <button type="button" class="ss-btn ss-btn--sm" id="bestiary-toggle-eclipse" style="border-color:${spiritEclipse ? "#c084fc" : "var(--ss-border)"};color:${spiritEclipse ? "#e9d5ff" : "var(--ss-text)"};">
                  ${spiritEclipse ? "☀️ Standard Celestial Form" : "🌙 Activate Eclipse Form"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="ss-chip-row" style="margin-bottom:0.85rem;">
        <button type="button" class="ss-chip ${state.bestiaryTier === "all" ? "is-active" : ""}" data-bestiary-tier="all">🗝️ All Gate Keys (12)</button>
        ${GATE_KEY_TIERS.map((tier) => {
          const cnt = MAGICAL_SPIRIT_BESTIARY.filter((s) => s.keyTier === tier.id).length;
          return `<button type="button" class="ss-chip ${state.bestiaryTier === tier.id ? "is-active" : ""}" data-bestiary-tier="${tier.id}">${esc(tier.label)} (${cnt})</button>`;
        }).join("")}
      </div>

      <div class="ss-grid-3">
        ${filteredSpirits.map((sp) => {
          const has = unlockedSpiritSet.has(sp.id);
          const isAct = activeSp?.id === sp.id;
          const isPrev = showcaseSp?.id === sp.id;
          const tierObj = GATE_KEY_TIERS.find((t) => t.id === sp.keyTier) || GATE_KEY_TIERS[0];
          const cardSvg = engine
            ? engine.renderCreatureSvg(sp.id, {
                stage: 3, silhouette: !has, eclipse: has && spiritEclipse,
                magicCircle: sp.magicCircle, displayName: sp.name, width: 112, height: 112, lod: "card"
              })
            : "";
          return `
            <div class="ss-card" data-preview-spirit="${sp.id}" style="cursor:pointer;border-color:${isAct ? "#fde047" : isPrev ? tierObj.color : "var(--ss-border)"};display:flex;flex-direction:column;gap:0.45rem;padding:0.85rem;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.35rem;">
                <span class="ss-badge" style="border-color:${tierObj.color};color:${tierObj.color};font-size:0.68rem;">${esc(tierObj.label.replace(" Gate Keys", ""))}</span>
                <span style="font-size:0.72rem;color:${has ? "#4ade80" : "var(--ss-muted)"};font-weight:700;">${isAct ? "★ Active" : has ? "✓ Unlocked" : "🔒 Locked"}</span>
              </div>
              <div style="display:flex;justify-content:center;">${cardSvg}</div>
              <div style="text-align:center;">
                <strong style="font-size:0.98rem;">${sp.icon} ${esc(sp.name)}</strong>
                <div style="font-size:0.74rem;color:#c4b5fd;">${esc(sp.title)}</div>
                <div style="font-size:0.73rem;color:#fde047;margin-top:0.2rem;">${esc(sp.bonus.label)}</div>
                ${!has ? `<div style="font-size:0.7rem;color:var(--ss-muted);margin-top:0.2rem;">${esc(sp.unlockHint)}</div>` : ""}
              </div>
              <div style="display:flex;gap:0.4rem;margin-top:auto;padding-top:0.35rem;">
                ${has
                  ? `<button type="button" class="ss-btn ${isAct ? "ss-btn--gold" : "ss-btn--teal"} ss-btn--sm" style="flex:1;" data-summon-spirit="${sp.id}">${isAct ? "✓ Summoned" : "🗝️ Summon"}</button>`
                  : `<button type="button" class="ss-btn ss-btn--gold ss-btn--sm" style="flex:1;" data-buy-spirit="${sp.id}" ${(p.coins || 0) < sp.coinCost ? "disabled" : ""}>🪙 ${sp.coinCost} Coins</button>`}
                <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" data-preview-spirit="${sp.id}" title="Inspect Live Form">👁️</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  const cId = state.sanctumCreatureId || p.activeCreatureId || "geo";
  const cMeta = getCreatureMeta(cId);
  const cSlot = p.creatures[cId];
  const dispName = getCompanionLabel(cId, cSlot);
  const branchObj = cSlot.branch ? cMeta.branches[cSlot.branch] : null;
  const catalog = engine?.SHOP_CATALOG || [];
  const ownedGear = catalog.filter((it) => it.category !== "perk" && (p.ownedCosmetics || []).includes(it.id));
  const eclipseActive = Boolean(cSlot.eclipseMode);
  const pvEclipse = state.sanctumPreviewEclipse || eclipseActive;
  const detailTab = state.sanctumDetailTab || "evolution";

  return `
    ${sanctumHeader}

    <div class="ss-lineage-strip" role="tablist" aria-label="Core Evolving Lineages">
      ${SS_CREATURES.map((cr) => {
        const slot = p.creatures[cr.id];
        const isSel = cr.id === cId;
        const isActive = cr.id === p.activeCreatureId;
        const branchForMini = slot.branch ? cr.branches[slot.branch] : null;
        const miniSvg = engine
          ? engine.renderCreatureSvg(cr.id, {
              stage: slot.stage, branch: branchForMini, biomeSkin: slot.biomeSkin,
              eclipse: Boolean(slot.eclipseMode), magicCircle: cr.magicCircle,
              width: 48, height: 48, lod: "badge", mini: true
            })
          : "";
        return `
          <button type="button" class="ss-lineage-pill ${isSel ? "is-selected" : ""}" data-sanctum-select="${cr.id}" title="${esc(cr.tooltipLore)}">
            ${miniSvg}
            <div style="flex:1;min-width:0;">
              <strong style="font-size:0.78rem;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(getCompanionLabel(cr.id, slot))}</strong>
              <div style="font-size:0.68rem;color:var(--ss-muted);">St.${slot.stage}${isActive ? " · ★" : ""}${slot.eclipseMode ? " · 🌙" : ""}</div>
            </div>
          </button>
        `;
      }).join("")}
    </div>

    <section class="ss-card ss-card--gold" style="margin-bottom:0.9rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.55rem;margin-bottom:0.7rem;">
        <div>
          <span class="ss-kicker" style="margin:0;">${getDomainById(cId).icon} ${esc(getDomainById(cId).shortName)} · ${esc(cMeta.magicClass)}</span>
          <h3 style="margin:0.1rem 0 0;font-size:1.08rem;">${esc(dispName)} <span style="font-size:0.8rem;color:var(--ss-muted);font-weight:500;">(Stage ${cSlot.stage}/5 · ${cSlot.xp} EXP)</span></h3>
        </div>
        <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;">
          ${p.activeCreatureId !== cId ? `<button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="sanctum-set-active">★ Set Active</button>` : `<span class="ss-pill ss-pill--gold">★ Active</span>`}
        </div>
      </div>

      ${(() => {
        const pvStage = state.sanctumPreviewStage || cSlot.stage;
        const pvBranchKey = state.sanctumPreviewBranch || cSlot.branch || "A";
        const pvBranchObj = pvStage >= 4 ? (cMeta.branches[pvBranchKey] || cMeta.branches.A) : null;
        const pvFormName = pvStage === 5 && pvBranchObj
          ? pvBranchObj.mythicName
          : pvStage === 4 && pvBranchObj
            ? pvBranchObj.name
            : (cMeta.stages.find((s) => s.stage === pvStage)?.name || dispName);
        const heroCanvas = engine
          ? engine.renderCreatureSvg(cId, {
              stage: pvStage, branch: pvBranchObj, biomeSkin: cSlot.biomeSkin,
              eclipse: pvEclipse, magicCircle: cMeta.magicCircle,
              equipped: cSlot.equipped, equippedRelic: getSubfieldRelic(cSlot.equippedRelic),
              halos: p.halos, displayName: pvFormName, width: 205, height: 205, lod: "hero"
            })
          : "";
        return `
          <div class="ss-creature-stage ss-hero-glass" style="margin-bottom:0.85rem;padding:0.75rem 0.95rem;">
            <div style="display:flex;align-items:center;justify-content:center;gap:1.15rem;flex-wrap:wrap;width:100%;">
              ${heroCanvas}
              <div style="flex:1;min-width:220px;max-width:480px;text-align:left;">
                <div style="display:flex;gap:0.35rem;flex-wrap:wrap;margin-bottom:0.2rem;">
                  <span class="ss-badge ss-badge--c3">${esc(cMeta.element)}</span>
                  <span class="ss-badge ss-badge--prov">✨ ${esc(cMeta.signatureMagic)}</span>
                  ${pvEclipse ? `<span class="ss-badge" style="border-color:#c084fc;color:#e9d5ff;">🌙 ${esc(cMeta.eclipseTitle)}</span>` : ""}
                </div>
                <h4 style="margin:0.15rem 0 0.25rem;font-size:1.1rem;color:#fde047;">${esc(pvFormName)} <span style="font-size:0.78rem;color:var(--ss-muted);">(Stage ${pvStage}${pvStage >= 4 ? pvBranchKey : ""})</span></h4>
                <p style="margin:0 0 0.6rem;font-size:0.8rem;color:var(--ss-muted);line-height:1.45;">${esc(cMeta.tooltipLore)}</p>
                <div class="ss-chip-row" style="margin-bottom:0.5rem;">
                  <button type="button" class="ss-chip ${!state.sanctumPreviewStage ? "is-active" : ""}" data-sanctum-preview="current">Current (St.${cSlot.stage})</button>
                  <button type="button" class="ss-chip ${state.sanctumPreviewStage === 1 ? "is-active" : ""}" data-sanctum-preview="1:A">St.1</button>
                  <button type="button" class="ss-chip ${state.sanctumPreviewStage === 3 ? "is-active" : ""}" data-sanctum-preview="3:A">St.3</button>
                  <button type="button" class="ss-chip ${state.sanctumPreviewStage === 5 && state.sanctumPreviewBranch === "A" ? "is-active" : ""}" data-sanctum-preview="5:A">St.5A</button>
                  <button type="button" class="ss-chip ${state.sanctumPreviewStage === 5 && state.sanctumPreviewBranch === "B" ? "is-active" : ""}" data-sanctum-preview="5:B">St.5B</button>
                  <button type="button" class="ss-chip ${state.sanctumPreviewEclipse ? "is-active" : ""}" data-sanctum-preview-eclipse="true">🌙 Eclipse</button>
                </div>
                <button type="button" class="ss-btn ss-btn--sm" id="sanctum-toggle-eclipse" ${cSlot.stage < 3 ? "disabled" : ""} style="${eclipseActive ? "background:linear-gradient(135deg,#6d28d9,#a855f7);color:#ffffff;border-color:#e9d5ff;" : ""}" title="Eclipse Resonance unlocks permanently at Stage 3 (280 EXP)">
                  ${eclipseActive ? "🌙 Eclipse Form Equipped (Switch to Standard)" : cSlot.stage >= 3 ? "🌙 Equip Eclipse Resonance Form" : "🔒 Eclipse Form Unlocks at Stage 3 (280 EXP)"}
                </button>
              </div>
            </div>
          </div>
        `;
      })()}

      <div class="ss-chip-row" style="margin-bottom:0.8rem;">
        <button type="button" class="ss-chip ${detailTab === "evolution" ? "is-active" : ""}" data-sanctum-detail="evolution">📈 Evolution &amp; Branches</button>
        <button type="button" class="ss-chip ${detailTab === "style" ? "is-active" : ""}" data-sanctum-detail="style">🎨 Nickname, Biomes &amp; Gear</button>
        <button type="button" class="ss-chip ${detailTab === "relics" ? "is-active" : ""}" data-sanctum-detail="relics">🏺 Subfield Relics (10)</button>
      </div>

      ${detailTab === "evolution" ? `
        <div class="ss-roadmap">
          ${cMeta.stages.map((st) => {
            const unlocked = cSlot.stage >= st.stage;
            const isCur = cSlot.stage === st.stage;
            const stSvg = engine
              ? engine.renderCreatureSvg(cId, {
                  stage: st.stage, silhouette: !unlocked, biomeSkin: cSlot.biomeSkin,
                  eclipse: unlocked && pvEclipse, magicCircle: cMeta.magicCircle,
                  branch: st.stage >= 4 ? (branchObj || cMeta.branches.A) : null, width: 88, height: 88, lod: "card"
                })
              : "";
            const stLabel = st.stage === 4 && branchObj
              ? branchObj.name
              : st.stage === 5 && branchObj
                ? branchObj.mythicName
                : st.name;
            return `
              <div class="ss-roadmap-step ${unlocked ? "is-unlocked" : ""} ${isCur ? "is-current" : ""}" data-sanctum-preview="${st.stage}:${cSlot.branch || "A"}" style="cursor:pointer;">
                <div style="font-weight:800;color:${unlocked ? "#fde047" : "var(--ss-muted)"};margin-bottom:0.2rem;font-size:0.78rem;">Stage ${st.stage}</div>
                ${stSvg}
                <strong style="display:block;margin:0.15rem 0 0.1rem;font-size:0.82rem;">${esc(stLabel)}</strong>
                <div style="font-size:0.68rem;color:var(--ss-muted);line-height:1.3;">${esc(st.reqText)}</div>
              </div>
            `;
          }).join("")}
        </div>

        <div style="margin-top:0.85rem;padding-top:0.75rem;border-top:1px solid rgba(148,163,184,0.16);">
          <span class="ss-kicker">Stage 4/5 Branching Paths (Click Either Form to Preview)</span>
          <div class="ss-grid-2" style="margin-top:0.4rem;">
            ${["A", "B"].map((bk) => {
              const br = cMeta.branches[bk];
              const chosen = cSlot.branch === bk;
              const brS4Svg = engine
                ? engine.renderCreatureSvg(cId, {
                    stage: 4, branch: br, biomeSkin: cSlot.biomeSkin,
                    eclipse: pvEclipse, magicCircle: cMeta.magicCircle,
                    width: 84, height: 84, lod: "card"
                  })
                : "";
              const brS5Svg = engine
                ? engine.renderCreatureSvg(cId, {
                    stage: 5, branch: br, biomeSkin: cSlot.biomeSkin,
                    eclipse: pvEclipse, magicCircle: cMeta.magicCircle,
                    width: 92, height: 92, lod: "card"
                  })
                : "";
              return `
                <div class="ss-card" style="padding:0.75rem;border-color:${chosen ? br.color : "rgba(148,163,184,0.16)"};">
                  <div style="display:flex;align-items:center;justify-content:center;gap:0.45rem;margin-bottom:0.4rem;">
                    <div style="text-align:center;cursor:pointer;" data-sanctum-preview="4:${bk}">
                      ${brS4Svg}
                      <div style="font-size:0.65rem;color:var(--ss-muted);">Stage 4${bk}</div>
                    </div>
                    <span style="color:var(--ss-muted);font-weight:800;">&rarr;</span>
                    <div style="text-align:center;cursor:pointer;" data-sanctum-preview="5:${bk}">
                      ${brS5Svg}
                      <div style="font-size:0.65rem;color:#fde047;font-weight:700;">Stage 5${bk}</div>
                    </div>
                  </div>
                  <strong style="color:${br.color};font-size:0.9rem;">Branch ${bk}: ${esc(br.name)}</strong>
                  <div style="font-size:0.75rem;color:var(--ss-muted);margin:0.15rem 0 0.5rem;">${esc(br.focus)} · Stage 5: ${esc(br.mythicName)}</div>
                  <button type="button" class="ss-btn ${chosen ? "ss-btn--gold" : "ss-btn--sm"}" data-choose-branch="${bk}" ${cSlot.stage < 4 ? "disabled" : ""}>
                    ${chosen ? "✓ Specialization Active" : cSlot.stage >= 4 ? `Choose Branch ${bk}` : "Unlocks at Stage 4 (540 EXP)"}
                  </button>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      ` : detailTab === "style" ? `
        <div style="display:grid;gap:0.85rem;">
          <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
            <label for="sanctum-rename-input" style="font-size:0.8rem;color:var(--ss-muted);font-weight:700;">Custom Nickname:</label>
            <input type="text" id="sanctum-rename-input" class="ss-input" maxlength="16" style="width:185px;padding:0.38rem 0.65rem;font-size:0.82rem;" placeholder="e.g. Axiom-Draco" value="${esc(cSlot.customName || "")}">
            <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="sanctum-rename-btn">Save Name</button>
          </div>

          ${cId === "geo" ? `
            <div style="padding-top:0.75rem;border-top:1px solid rgba(148,163,184,0.16);">
              <span class="ss-kicker">GEO Zone Biome Skins</span>
              <div class="ss-chip-row" style="margin-top:0.4rem;margin-bottom:0;">
                ${GEO_BIOME_SKINS.map((b) => {
                  const has = (cSlot.unlockedBiomes || ["default"]).includes(b.id);
                  const eq = (cSlot.biomeSkin || "default") === b.id;
                  return `
                    <button type="button" class="ss-chip ${eq ? "is-active" : ""}" data-equip-biome="${b.id}" ${has ? "" : "disabled"} title="${esc(b.unlockHint)}">
                      ${has ? "🗺️" : "🔒"} ${esc(b.name)}
                    </button>
                  `;
                }).join("")}
              </div>
            </div>
          ` : ""}

          <div style="padding-top:0.75rem;border-top:1px solid rgba(148,163,184,0.16);">
            <span class="ss-kicker">Owned Regalia, Auras &amp; Frames</span>
            ${ownedGear.length ? `
              <div class="ss-chip-row" style="margin-top:0.4rem;margin-bottom:0;">
                ${ownedGear.map((it) => {
                  const isEq = it.slot === "frame" ? p.activeFrame === it.id : cSlot.equipped?.[it.slot] === it.id;
                  return `<button type="button" class="ss-chip ${isEq ? "is-active" : ""}" data-toggle-equip="${it.id}">${it.icon} ${esc(it.name)} ${isEq ? "✓" : ""}</button>`;
                }).join("")}
              </div>
            ` : `<p style="margin:0.3rem 0 0;font-size:0.82rem;color:var(--ss-muted);">Unlock Headgear, Auras, and Profile Frames in <strong>🏆 Rewards &amp; Shop</strong>.</p>`}
          </div>
        </div>
      ` : `
        <div>
          <span class="ss-kicker">10 Specialized Subfield Relics (+5% Matching Subfield EXP &amp; Orbiting Charm)</span>
          <div class="ss-grid-2" style="margin-top:0.45rem;">
            ${SUBFIELD_RELICS.map((r) => {
              const pct = Math.min(100, Number(p.accolades?.subfieldMeters?.[r.id]) || 0);
              const unlocked = (p.accolades?.unlockedRelics || []).includes(r.id) || pct >= 100;
              const eq = cSlot.equippedRelic === r.id;
              return `
                <div style="padding:0.55rem 0.7rem;border-radius:11px;background:rgba(15,23,42,0.72);border:1px solid ${eq ? r.color : unlocked ? "rgba(45,212,191,0.45)" : "rgba(148,163,184,0.15)"};">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                    <strong style="font-size:0.8rem;">${r.icon} ${esc(r.relicName)}</strong>
                    ${unlocked
                      ? `<button type="button" class="ss-btn ${eq ? "ss-btn--gold" : "ss-btn--teal"} ss-btn--sm" data-equip-relic="${r.id}">${eq ? "✓ Equipped" : "Equip"}</button>`
                      : `<span style="font-size:0.72rem;color:var(--ss-muted);">${pct}%</span>`}
                  </div>
                  <div style="font-size:0.71rem;color:var(--ss-muted);margin:0.15rem 0 0.3rem;">${esc(r.subfieldName)}</div>
                  <div class="ss-bar-track" style="height:5px;"><div class="ss-bar-fill" style="width:${pct}%;background:${r.color};"></div></div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `}
    </section>
  `;
}

/* ==========================================================================
   TAB 6: TROPHY ROOM & STOCKED 28-ITEM LIVE-PREVIEW SHOP
   ========================================================================== */
function renderTrophyAndShop() {
  const p = state.profile;
  const engine = window.VCS_CREATURE_ENGINE;
  const catalog = engine?.SHOP_CATALOG || [];

  const header = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:1rem;">
      <div>
        <span class="ss-kicker">Project Zero Studio, Multi-Framework Standards, Accolades &amp; Archival Armory</span>
        <h2 class="ss-title" style="margin:0;">Skills Hub, Trophy Room &amp; Shop</h2>
      </div>
      <div class="ss-chip-row" style="margin:0;">
        <button type="button" class="ss-chip ${state.trophyShopSub === "skills" ? "is-active" : ""}" data-ts-sub="skills">💡 Skills Hub &amp; Standards</button>
        <button type="button" class="ss-chip ${state.trophyShopSub === "trophy" ? "is-active" : ""}" data-ts-sub="trophy">🏆 Trophy Room &amp; Bounties</button>
        <button type="button" class="ss-chip ${state.trophyShopSub === "shop" ? "is-active" : ""}" data-ts-sub="shop">🛍️ Accessory &amp; Perks Shop (28)</button>
      </div>
    </div>
  `;

  if (state.trophyShopSub === "skills") {
    return `${header}<div id="ss-skills-hub-mount"></div>`;
  }

  if (state.trophyShopSub === "trophy") {
    const bounties = getNeedsWorkBounties(p);
    return `
      ${header}
      <section class="ss-card ss-card--gold" style="margin-bottom:1.1rem;">
        <span class="ss-kicker">🎯 Automated "Needs Work" Bounty Board (+50 Bonus Coins Each)</span>
        <p style="margin:0.15rem 0 0.75rem;font-size:0.84rem;color:var(--ss-muted);">Topics under 70% accuracy or untouched for 14+ days become high-value Bounty Quests.</p>
        <div class="ss-grid-3">
          ${bounties.slice(0, 3).map((b) => `
            <div class="ss-card" style="padding:0.85rem;display:flex;flex-direction:column;">
              <strong>${b.icon} ${esc(b.domainName)}</strong>
              <p style="font-size:0.78rem;color:var(--ss-muted);margin:0.3rem 0 0.65rem;flex:1;">${esc(b.reason)}</p>
              <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" style="width:100%;margin-top:auto;" data-bounty-launch="${b.domainId}:${b.targetMode}">
                Repair Bounty (+50 Coins)
              </button>
            </div>
          `).join("") || `<p style="color:#4ade80;margin:0;">🌟 Incredible! Every Social Studies domain is above 70% accuracy and active!</p>`}
        </div>
      </section>

      <section class="ss-card" style="margin-bottom:1.1rem;overflow-x:auto;">
        <span class="ss-kicker">Standards &amp; Skills Mastery Matrix</span>
        <table style="width:100%;border-collapse:collapse;font-size:0.82rem;margin-top:0.5rem;">
          <thead>
            <tr style="border-bottom:1px solid var(--ss-border);text-align:left;color:var(--ss-muted);">
              <th style="padding:0.5rem;">Domain</th>
              <th style="padding:0.5rem;">Medal</th>
              <th style="padding:0.5rem;">Accuracy</th>
              <th style="padding:0.5rem;">Bloom Depth</th>
              <th style="padding:0.5rem;">C3 (D1/D2/D3/D4)</th>
            </tr>
          </thead>
          <tbody>
            ${SS_DOMAINS.map((d) => {
              const st = p.domainStats[d.id] || {};
              const tot = (st.right || 0) + (st.wrong || 0);
              const acc = tot ? `${Math.round((st.right / tot) * 100)}%` : "—";
              const medal = getDomainMedal(st);
              const c3 = st.c3Progress || {};
              return `
                <tr style="border-bottom:1px solid rgba(148,163,184,0.12);">
                  <td style="padding:0.55rem 0.5rem;"><strong>${d.icon} ${esc(d.shortName)}</strong></td>
                  <td style="padding:0.55rem 0.5rem;color:${medal.color};font-weight:700;">${medal.icon} ${medal.tier}</td>
                  <td style="padding:0.55rem 0.5rem;">${acc}</td>
                  <td style="padding:0.55rem 0.5rem;">Level ${st.highestBloom || 1} / 6</td>
                  <td style="padding:0.55rem 0.5rem;font-family:'JetBrains Mono',monospace;font-size:0.75rem;">
                    ${C3_DIMENSIONS.map((cd) => `${cd.id}:${c3[cd.id] || 0}`).join(" · ")}
                  </td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </section>

      <section class="ss-card" style="margin-bottom:1.1rem;">
        <span class="ss-kicker">10 Specialized Subfield Mastery Meters (100% Unlocks Equippable Relic)</span>
        <div class="ss-grid-2" style="margin-top:0.55rem;">
          ${SUBFIELD_RELICS.map((r) => {
            const pct = Math.min(100, Number(p.accolades?.subfieldMeters?.[r.id]) || 0);
            const unlocked = (p.accolades?.unlockedRelics || []).includes(r.id) || pct >= 100;
            return `
              <div style="padding:0.55rem 0.7rem;border-radius:10px;background:rgba(15,23,42,0.75);border:1px solid ${unlocked ? r.color : "var(--ss-border)"};">
                <div style="display:flex;justify-content:space-between;font-size:0.8rem;">
                  <strong>${r.icon} ${esc(r.subfieldName)}</strong>
                  <span style="color:${unlocked ? "#4ade80" : "var(--ss-muted)"};font-weight:700;">${unlocked ? `✓ ${esc(r.relicName)}` : `${pct}%`}</span>
                </div>
                <div class="ss-bar-track" style="height:6px;margin-top:0.35rem;"><div class="ss-bar-fill" style="width:${pct}%;background:${r.color};"></div></div>
              </div>
            `;
          }).join("")}
        </div>
      </section>

      <div class="ss-grid-2">
        <section class="ss-card">
          <span class="ss-kicker">Session Ribbons (${(p.accolades?.ribbons || []).length} / ${RIBBON_CATALOG.length})</span>
          <div style="display:flex;flex-direction:column;gap:0.45rem;margin-top:0.5rem;">
            ${RIBBON_CATALOG.map((r) => {
              const has = (p.accolades?.ribbons || []).includes(r.id);
              return `
                <div style="display:flex;align-items:center;gap:0.6rem;padding:0.5rem 0.7rem;border-radius:10px;background:rgba(15,23,42,0.75);opacity:${has ? "1" : "0.45"};border:1px solid ${has ? "#2dd4bf" : "var(--ss-border)"};">
                  <span style="font-size:1.25rem;">${r.icon}</span>
                  <div><strong style="font-size:0.84rem;">${esc(r.name)}</strong><div style="font-size:0.74rem;color:var(--ss-muted);">${esc(r.desc)}</div></div>
                </div>
              `;
            }).join("")}
          </div>
        </section>

        <section class="ss-card">
          <span class="ss-kicker">Capstone 3D Trophies (${(p.accolades?.trophies || []).length} / ${TROPHY_CATALOG.length})</span>
          <div class="ss-grid-2" style="margin-top:0.5rem;">
            ${TROPHY_CATALOG.map((t) => {
              const has = (p.accolades?.trophies || []).includes(t.id);
              return `
                <div class="ss-trophy-card ${has ? "is-earned" : ""}" style="opacity:${has ? "1" : "0.5"};">
                  <div style="font-size:1.8rem;">${t.icon}</div>
                  <strong style="font-size:0.82rem;display:block;margin:0.2rem 0;">${esc(t.name)}</strong>
                  <div style="font-size:0.72rem;color:var(--ss-muted);">${esc(t.desc)}</div>
                </div>
              `;
            }).join("")}
          </div>
        </section>
      </div>
    `;
  }

  /* SHOP WITH LIVE CREATURE PREVIEW */
  const cId = p.activeCreatureId || "geo";
  const cSlot = p.creatures[cId];
  const prevItem = state.shopPreviewItem;
  const previewEq = { ...(cSlot.equipped || {}) };
  let previewFrame = p.activeFrame;
  if (prevItem && prevItem.category !== "perk") {
    if (prevItem.slot === "frame") previewFrame = prevItem.id;
    else previewEq[prevItem.slot] = prevItem.id;
  }
  const cMetaShop = getCreatureMeta(cId);
  const shopBranchObj = cSlot.branch ? cMetaShop.branches[cSlot.branch] : null;
  const shopDispName = cSlot.customName || getCreatureDisplayName(cId, cSlot);
  const previewSvg = engine
    ? engine.renderCreatureSvg(cId, {
        stage: cSlot.stage, branch: shopBranchObj, biomeSkin: cSlot.biomeSkin,
        eclipse: Boolean(cSlot.eclipseMode), magicCircle: cMetaShop.magicCircle,
        equipped: previewEq, equippedRelic: getSubfieldRelic(cSlot.equippedRelic),
        halos: p.halos, displayName: shopDispName, width: 220, height: 220, lod: "hero"
      })
    : "";

  const isPrevEquipped = prevItem && prevItem.category !== "perk"
    ? (prevItem.slot === "frame" ? p.activeFrame === prevItem.id : cSlot.equipped?.[prevItem.slot] === prevItem.id)
    : false;

  const items = state.shopCategory === "all" ? catalog : catalog.filter((it) => it.category === state.shopCategory);

  return `
    ${header}
    <div class="ss-geo-layout">
      <div>
        <div class="ss-chip-row">
          <button type="button" class="ss-chip ${state.shopCategory === "all" ? "is-active" : ""}" data-shop-cat="all">All (28)</button>
          <button type="button" class="ss-chip ${state.shopCategory === "headgear" ? "is-active" : ""}" data-shop-cat="headgear">👑 Headgear &amp; Regalia</button>
          <button type="button" class="ss-chip ${state.shopCategory === "aura" ? "is-active" : ""}" data-shop-cat="aura">✨ Auras &amp; FX</button>
          <button type="button" class="ss-chip ${state.shopCategory === "frame" ? "is-active" : ""}" data-shop-cat="frame">🖼️ Profile Frames</button>
          <button type="button" class="ss-chip ${state.shopCategory === "perk" ? "is-active" : ""}" data-shop-cat="perk">⚡ Study Perks</button>
        </div>

        <div class="ss-grid-3">
          ${items.map((it) => {
            const owned = it.category !== "perk" && (p.ownedCosmetics || []).includes(it.id);
            const isPrev = prevItem && prevItem.id === it.id;
            const perkCount = it.perkKey ? (p.perks?.[it.perkKey] || 0) : 0;
            return `
              <div class="ss-card" data-shop-preview="${it.id}" style="cursor:pointer;padding:0.85rem;border-color:${isPrev ? "#fde047" : owned ? "#2dd4bf" : "var(--ss-border)"};">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-size:1.45rem;">${it.icon}</span>
                  <span class="ss-badge ${it.rarity === "Mythic" ? "ss-badge--prov" : ""}">${esc(it.rarity)}</span>
                </div>
                <strong style="display:block;margin:0.35rem 0 0.2rem;font-size:0.88rem;">${esc(it.name)}</strong>
                <p style="margin:0 0 0.65rem;font-size:0.75rem;color:var(--ss-muted);min-height:2.2rem;">${esc(it.desc)}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span style="font-family:'JetBrains Mono',monospace;font-weight:800;color:#fde047;font-size:0.82rem;">🪙 ${it.cost}</span>
                  ${owned
                    ? `<span style="font-size:0.76rem;color:#4ade80;font-weight:700;">✓ Owned</span>`
                    : `<span style="font-size:0.74rem;color:var(--ss-sky);">${it.category === "perk" ? `Owned: ${perkCount}` : "Click to Preview"}</span>`}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <aside class="ss-card ${getFrameClass(previewFrame)}" style="position:sticky;top:4.8rem;">
        <span class="ss-kicker">Live Creature Preview</span>
        <div class="ss-creature-stage" style="margin:0.45rem 0;">${previewSvg}</div>
        ${prevItem ? `
          <h3 style="margin:0.3rem 0 0.15rem;font-size:1.02rem;">${prevItem.icon} ${esc(prevItem.name)}</h3>
          <p style="margin:0 0 0.7rem;font-size:0.8rem;color:var(--ss-muted);">${esc(prevItem.desc)}</p>
          ${(prevItem.category !== "perk" && (p.ownedCosmetics || []).includes(prevItem.id))
            ? `<button type="button" class="ss-btn ${isPrevEquipped ? "ss-btn--gold" : "ss-btn--teal"}" style="width:100%;" id="shop-equip-preview">${isPrevEquipped ? "✓ Equipped (Click to Unequip)" : "Equip Now"}</button>`
            : `<button type="button" class="ss-btn ss-btn--gold" style="width:100%;" id="shop-buy-preview" ${(p.coins || 0) < prevItem.cost ? "disabled" : ""}>
                ${(p.coins || 0) >= prevItem.cost ? `Confirm Purchase (${prevItem.cost} Coins)` : `Need ${prevItem.cost - (p.coins || 0)} More Coins`}
              </button>`}
        ` : `<p style="font-size:0.82rem;color:var(--ss-muted);margin:0;">Click any item on the left to preview it live on your active creature before buying!</p>`}
      </aside>
    </div>
  `;
}

/* ==========================================================================
   TEACHER ANALYTICS DRAWER
   ========================================================================== */
function renderTeacherDrawer() {
  if (!state.teacherOpen) return "";
  const list = state.teacherUnlocked && state.teacherStudents.length ? state.teacherStudents : [state.profile];
  let totalRight = 0, totalWrong = 0, totalMin = 0;
  const domainAcc = {};
  SS_DOMAINS.forEach((d) => { domainAcc[d.id] = { right: 0, wrong: 0 }; });
  list.forEach((s) => {
    totalRight += s?.accuracyHistory?.right || 0;
    totalWrong += s?.accuracyHistory?.wrong || 0;
    totalMin += s?.activeMinutes || 0;
    SS_DOMAINS.forEach((d) => {
      domainAcc[d.id].right += s?.domainStats?.[d.id]?.right || 0;
      domainAcc[d.id].wrong += s?.domainStats?.[d.id]?.wrong || 0;
    });
  });
  const classAcc = (totalRight + totalWrong) ? Math.round((totalRight / (totalRight + totalWrong)) * 100) : 0;

  const diag = fxStage.getDiagnostics();

  return `
    <div id="teacher-backdrop" style="position:fixed;inset:0;z-index:900;background:rgba(2,6,23,0.78);display:flex;justify-content:flex-end;">
      <div class="ss-hero-glass" style="width:100%;max-width:480px;background:rgba(11,23,40,0.92);border-left:1.5px solid var(--ss-gold);padding:1.25rem;overflow-y:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
          <div>
            <span class="ss-kicker">${state.teacherUnlocked ? "Teacher Command Drawer (Class Scope)" : "Scholar Progress & Diagnostics"}</span>
            <h3 style="margin:0;">${state.teacherUnlocked ? "Class Analytics &amp; GPU Diagnostics" : "Your Session Stats &amp; Teacher Gate"}</h3>
          </div>
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="teacher-close">✕ Close</button>
        </div>

        ${!state.teacherUnlocked ? `
          <div class="ss-card ss-card--gold" style="margin-bottom:0.9rem;padding:0.75rem;">
            <p style="margin:0 0 0.5rem;font-size:0.8rem;color:var(--ss-muted);">For student privacy on shared Chromebooks, class-wide roster analytics require Teacher Sign-In.</p>
            <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="teacher-open-full" data-teacher-open-full style="width:100%;">🔐 Teacher Sign-In &amp; Full Admin Panel &rarr;</button>
          </div>
        ` : ""}

        <div class="ss-grid-2" style="margin-bottom:0.9rem;">
          <div class="ss-card" style="padding:0.7rem;"><div style="font-size:0.74rem;color:var(--ss-muted);">${state.teacherUnlocked ? "Class Accuracy" : "Your Accuracy"}</div><strong style="font-size:1.35rem;color:#4ade80;">${classAcc}%</strong></div>
          <div class="ss-card" style="padding:0.7rem;"><div style="font-size:0.74rem;color:var(--ss-muted);">${state.teacherUnlocked ? "Active Study Time" : "Your Study Time"}</div><strong style="font-size:1.35rem;color:#38bdf8;">${totalMin}m</strong></div>
        </div>

        <div class="ss-card" style="margin-bottom:0.9rem;">
          <span class="ss-kicker">Top "Needs Work" Domains</span>
          ${SS_DOMAINS.map((d) => {
            const st = domainAcc[d.id];
            const tot = st.right + st.wrong;
            const acc = tot ? Math.round((st.right / tot) * 100) : 0;
            return `<div style="display:flex;justify-content:space-between;padding:0.35rem 0;border-bottom:1px solid rgba(148,163,184,0.12);font-size:0.82rem;">
              <span>${d.icon} ${esc(d.shortName)}</span>
              <strong style="color:${tot && acc < 70 ? "#fb7185" : "#2dd4bf"};">${tot ? `${acc}%` : "No data yet"}</strong>
            </div>`;
          }).join("")}
        </div>

        <div class="ss-card ss-card--gold" style="margin-bottom:0.9rem;" data-tilt-card data-foil-card>
          <span class="ss-kicker">Graphics Engine Telemetry (Layer 0/1/2)</span>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.35rem 0.65rem;font-size:0.76rem;margin:0.45rem 0 0.7rem;">
            <div>Renderer: <strong style="color:#2dd4bf;">${esc(diag.renderer)}</strong></div>
            <div>Display P3: <strong>${diag.displayP3 ? "Active" : "sRGB"}</strong></div>
            <div>FPS / EMA: <strong style="color:#fde047;">${diag.fps} fps (${diag.emaFrameMs}ms)</strong></div>
            <div>Tier: <strong>${esc(diag.activeTier)} (${esc(diag.mode)})</strong></div>
            <div>Particles: <strong>${diag.activeParticles} / ${diag.maxParticles}</strong></div>
            <div>Backing: <strong>${esc(diag.backingResolution)}</strong></div>
            <div>FX Mood: <strong>${esc(diag.mood)}</strong></div>
            <div>Shaders: <strong>${diag.warmedShaderCount}/${diag.totalShaders} Warm</strong></div>
          </div>

          <div style="display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap;margin-bottom:0.55rem;">
            <label style="font-size:0.74rem;color:var(--ss-muted);">Quality:
              <select id="gpu-quality-select" class="ss-select" style="width:auto;padding:0.25rem 0.5rem;font-size:0.76rem;margin-left:0.25rem;">
                ${["Auto", "Ultra", "High", "Balanced", "Eco"].map((m) => `<option value="${m}" ${diag.mode === m ? "selected" : ""}>${m}</option>`).join("")}
              </select>
            </label>
            <label style="font-size:0.74rem;color:var(--ss-muted);display:inline-flex;align-items:center;gap:0.3rem;cursor:pointer;">
              <input type="checkbox" id="gpu-max-cinema" ${diag.maxGpuCinema ? "checked" : ""}>
              Max GPU Cinema (Plugged In)
            </label>
          </div>

          <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
            <button type="button" class="ss-btn ss-btn--sm" id="gpu-test-shock">⚡ Shockwave</button>
            <button type="button" class="ss-btn ss-btn--sm" id="gpu-test-beam">🔥 Crit Beam</button>
            <button type="button" class="ss-btn ss-btn--sm" id="gpu-test-evolve">✨ Evolution Burst</button>
            <button type="button" class="ss-btn ss-btn--sm" id="gpu-test-foil">🌈 Foil Card</button>
            <button type="button" class="ss-btn ss-btn--sm" id="gpu-test-loss">🔄 Context Loss (${diag.contextLossRecoveries})</button>
          </div>
        </div>

        <div class="ss-card" style="margin-bottom:0.9rem;">
          <span class="ss-kicker">GEO Zone Self-Healing Data Health</span>
          ${(() => {
            const gh = getGeoHealthStatus();
            return `
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.3rem 0.6rem;font-size:0.75rem;margin:0.4rem 0 0.6rem;">
                <div>Source: <strong style="color:${gh.source === "lkg_fallback" ? "#fde047" : "#4ade80"};">${esc(gh.source)}</strong></div>
                <div>Version: <strong>${esc(gh.version)}</strong></div>
                <div>Countries: <strong>${gh.countryCount || 198} (${gh.microstateCount || 30} beacons)</strong></div>
                <div>Synced: <strong>${esc(String(gh.syncedAt || "—").slice(0, 10))}</strong></div>
              </div>
              <button type="button" class="ss-btn ss-btn--sm" id="geo-force-reload-manifest">🔄 Force Reload Fresh Manifest</button>
            `;
          })()}
        </div>

        <div class="ss-card" style="margin-bottom:0.9rem;">
          <span class="ss-kicker">Universal Shards IndexedDB Cache &amp; Offline Sync Queue</span>
          ${(() => {
            const cd = getCacheDiagnostics();
            const oq = getOfflineQueueStatus();
            return `
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.3rem 0.6rem;font-size:0.75rem;margin:0.4rem 0 0.6rem;">
                <div>Schema Ver: <strong style="color:#38bdf8;">${esc(cd.schemaVersion || "unloaded")}</strong></div>
                <div>Cached Shards: <strong style="color:#4ade80;">${cd.memoryShardCount || 0} loaded</strong></div>
                <div>IndexedDB: <strong>${cd.indexedDbSupported ? "Active" : "Memory Only"}</strong></div>
                <div>Offline Queue: <strong style="color:${oq.pendingCount ? "#fde047" : "#4ade80"};">${oq.pendingCount} pending (${oq.online ? "Online" : "Offline"})</strong></div>
              </div>
              <button type="button" class="ss-btn ss-btn--sm" id="teacher-flush-queue">☁️ Sync Offline Queue Now</button>
            `;
          })()}
        </div>

        <button type="button" class="ss-btn ss-btn--gold" style="width:100%;" id="teacher-open-full-bottom" data-teacher-open-full>Open Full Firebase Teacher Admin &rarr;</button>
      </div>
    </div>
  `;
}

/* ==========================================================================
   MAIN RENDER & EVENT WIRING
   ========================================================================== */
async function openClassicGeoOverlay() {
  try {
    await loadStylesheet("geo-zone.css?v=2");
    await Promise.all([loadClassicScript("js/vcs-state.js?v=28"), loadClassicScript("data-geo.js?v=2")]);
    await loadClassicScript("geo-zone.js?v=28");
    if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.open === "function") {
      window.VCS_GEO_ZONE.open();
    }
  } catch {
    showToast("Equal Earth Atlas is offline — use the built-in GEO Zone Spatial Arena!", true);
  }
}

async function ensureBossDataLoaded() {
  if (!window.VCS_BOSS_DATA) {
    await loadClassicScript("data-bosses.js?v=28").catch(() => {});
  }
}

function render() {
  const root = document.getElementById("vcs-app-root");
  if (!root) return;
  if (typeof activeRouteCleanup === "function") {
    try { activeRouteCleanup(); } catch { /* ignore */ }
    activeRouteCleanup = null;
  }
  window.VCS_CREATURE_CANVAS_REGISTRY?.destroyAllIn(root);

  if (!state.profile) {
    fxStage.setMood("CINEMA");
    renderEntryGate(root);
    return;
  }

  const p = state.profile;
  if (p.isGuest) saveSessionLocal(p);
  const level = 1 + Math.floor((p.xp || 0) / 200);
  const soundOn = synthAudio.isEnabled();
  const volPct = Math.round(synthAudio.getVolume() * 100);
  const calmOn = fxStage.governor.calmFx;
  const isObsidian = (p.theme || "vibrant-arcane") === "obsidian-vanguard";
  const streakCls = (p.streak || 0) >= 10 ? "ss-streak--mythic" : (p.streak || 0) >= 5 ? "ss-streak--blaze" : (p.streak || 0) >= 3 ? "ss-streak--hot" : "";
  const syncStatus = getOfflineQueueStatus();

  fxStage.setMood(computeFocusMood());
  fxStage.setBiomeAtmosphere(p.creatures?.geo?.biomeSkin || "default");

  let bodyHtml = "";
  if (state.tab === "hub") bodyHtml = renderCommandHub();
  else if (state.tab === "missions") bodyHtml = renderTrainingMissions();
  else if (state.tab === "ap") bodyHtml = `<div id="ss-ap-mount"></div>`;
  else if (state.tab === "geo") bodyHtml = `<div id="ss-geo-mount"></div>`;
  else if (state.tab === "sanctum") bodyHtml = renderCreatureSanctum();
  else if (state.tab === "bosses") bodyHtml = `<div id="ss-boss-mount"><p style="color:var(--ss-muted);">Summoning VCS Faculty Guardians...</p></div>`;
  else bodyHtml = renderTrophyAndShop();

  root.innerHTML = `
    <header class="ss-topbar">
      <div class="ss-brand">
        <span style="font-size:1.35rem;" aria-hidden="true">🐢</span>
        <div>
          <h1 class="ss-brand-title" aria-label="Vermont Creature School"><span class="ss-brand-full">Vermont Creature School</span><span class="ss-brand-short" aria-hidden="true">VCS</span></h1>
          <span class="ss-brand-sub">VCS Scholar · ${esc(p.displayName)}</span>
        </div>
      </div>
      <div class="ss-hud-bar" style="flex-wrap:nowrap;">
        <select id="ss-grade-switcher" class="ss-select ss-grade-switcher" aria-label="Switch Grade or AP Track" title="Switch Grade / AP Track">
          ${VALID_GRADES.map((g) => `<option value="${g}" ${String(p.grade) === g ? "selected" : ""}>${g === "AP" ? "🎓 AP" : `Gr. ${g}`}</option>`).join("")}
        </select>

        <div class="ss-hud-cluster" title="Level, Experience, Coins, Halo Gems &amp; Daily Streak">
          <span id="ss-hud-xp" style="color:#5eead4;">LVL ${level} · ${p.xp} XP</span>
          <span class="ss-hud-sep"></span>
          <span id="ss-hud-coins" style="color:#fde047;">🪙 ${p.coins}</span>
          <span class="ss-hud-sep ss-hud-hide-sm"></span>
          <span id="ss-hud-halos" class="ss-hud-hide-sm" style="color:#d8b4fe;">💎 ${(p.halos || []).length}</span>
          <span class="ss-hud-sep ss-hud-hide-sm"></span>
          <span class="ss-hud-hide-sm ${streakCls}" style="color:#fda4af;">🔥 ${p.streak}d</span>
        </div>

        <div class="ss-tools-wrap">
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="ss-tools-toggle" aria-expanded="${Boolean(state.toolsMenuOpen)}" aria-controls="ss-tools-popover" title="Settings, Audio &amp; Teacher Tools">
            ⚙️ <span class="ss-hud-hide-sm">Menu</span>${syncStatus.pendingCount > 0 ? " 📡" : ""}
          </button>
          <div id="ss-tools-popover" class="ss-tools-popover" ${state.toolsMenuOpen ? "" : "hidden"}>
            <div class="ss-tools-row">
              <span>Visual Motion</span>
              <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="ss-calm-btn" aria-pressed="${calmOn}">${calmOn ? "🌿 Calm ON" : "✨ Full FX"}</button>
            </div>
            <div class="ss-tools-row">
              <span>Color Theme</span>
              <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="ss-theme-btn">${isObsidian ? "🌌 Obsidian" : "🧭 Cartographer"}</button>
            </div>
            <div class="ss-tools-row">
              <span>Audio</span>
              <span class="ss-vol-wrap">
                <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="ss-sound-btn" style="padding:0.2rem 0.45rem;min-height:28px;">${soundOn ? "🔊" : "🔇"}</button>
                <input type="range" id="ss-vol-slider" class="ss-vol-slider" min="0" max="100" value="${volPct}" aria-label="Sound Volume">
              </span>
            </div>
            <div class="ss-tools-row">
              <span>Cloud Sync</span>
              <button type="button" class="ss-sync-pill ${syncStatus.pendingCount > 0 ? "is-queued" : ""}" id="ss-sync-pill">
                ${syncStatus.pendingCount > 0 ? `📡 ${syncStatus.pendingCount} Queued` : (syncStatus.online ? "☁️ Synced" : "📴 Offline Ready")}
              </button>
            </div>
            <div class="ss-tools-divider"></div>
            <div style="display:flex;gap:0.45rem;">
              <button type="button" class="ss-btn ss-btn--sm" id="ss-teacher-btn" style="flex:1;" title="Teacher Analytics (Ctrl+Shift+T)">📊 Teacher</button>
              <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="ss-logout-btn" style="flex:1;">Sign Out</button>
            </div>
          </div>
        </div>
      </div>
    </header>

    <nav class="ss-nav" aria-label="Primary Navigation">
      <button type="button" class="ss-nav-btn ${state.tab === "hub" ? "is-active" : ""}" data-nav-go="hub">🏠 Home</button>
      <button type="button" class="ss-nav-btn ${state.tab === "missions" ? "is-active" : ""}" data-nav-go="missions">📚 Missions</button>
      <button type="button" class="ss-nav-btn ${state.tab === "geo" ? "is-active" : ""}" data-nav-go="geo">🌍 GeoZone</button>
      <button type="button" class="ss-nav-btn ${state.tab === "ap" ? "is-active" : ""}" data-nav-go="ap">🎓 AP Studio</button>
      <button type="button" class="ss-nav-btn ${state.tab === "sanctum" ? "is-active" : ""}" data-nav-go="sanctum">🐉 Creatures</button>
      <button type="button" class="ss-nav-btn ${state.tab === "bosses" ? "is-active" : ""}" data-nav-go="bosses">⚔️ Bosses</button>
      <button type="button" class="ss-nav-btn ${state.tab === "trophy-shop" ? "is-active" : ""}" data-nav-go="trophy-shop">🏆 Trophies &amp; Shop</button>
    </nav>

    <main class="ss-main">${bodyHtml}</main>
    <footer class="ss-footer" aria-label="Vermont Creature School Footer">
      <span>Vermont Creature School · Grades 6–12 &amp; AP Social Studies (<strong>vcswill.com</strong>)</span>
      <span style="display:flex;gap:1rem;flex-wrap:wrap;">
        <a href="classroom.html">Class Projector</a>
        <span>Vermont Commons School Scholars · State &amp; Federal Standards</span>
      </span>
    </footer>
    ${renderTeacherDrawer()}
  `;

  /* Topbar Menu Popover Toggle */
  root.querySelector("#ss-tools-toggle")?.addEventListener("click", (ev) => {
    ev.stopPropagation();
    state.toolsMenuOpen = !state.toolsMenuOpen;
    const pop = root.querySelector("#ss-tools-popover");
    const btn = root.querySelector("#ss-tools-toggle");
    if (pop) pop.hidden = !state.toolsMenuOpen;
    if (btn) btn.setAttribute("aria-expanded", String(state.toolsMenuOpen));
  });
  root.querySelector("#ss-tools-popover")?.addEventListener("click", (ev) => ev.stopPropagation());

  /* Top-level Nav & Controls */
  root.querySelectorAll("[data-nav-go]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.toolsMenuOpen = false;
      synthAudio.playClick();
      state.missionIsBounty = false;
      if (btn.dataset.navGo === "sanctum") {
        state.sanctumCreatureId = state.profile.activeCreatureId || "geo";
      }
      navigateTab(btn.dataset.navGo);
    });
  });

  /* Persistent Grade / Track Switcher (6-12 + AP) */
  root.querySelector("#ss-grade-switcher")?.addEventListener("change", (e) => {
    const nextGrade = String(e.target.value);
    if (!VALID_GRADES.includes(nextGrade)) return;
    state.profile.grade = nextGrade;
    state.missionGrade = nextGrade === "AP" ? "12" : nextGrade;
    state.profile.theme = ["9", "10", "11", "12", "AP"].includes(nextGrade) ? "obsidian-vanguard" : "vibrant-arcane";
    applyTheme(state.profile.theme);
    saveSessionLocal(state.profile);
    bufferStudentProgress(state.profile);
    if (nextGrade === "AP") {
      showToast("🎓 Switched to AP Mastery Track!");
      navigateTab("ap");
      return;
    }
    loadGradeShard(nextGrade).catch(() => {});
    if (state.tab === "missions") {
      if (state.missionMode === "quickcheck") startQuickCheckRound();
      if (state.missionMode === "primary") startPrimarySourceCase();
    }
    showToast(`Switched active track to Grade ${nextGrade}`);
    render();
  });

  /* Offline Write Queue Sync Trigger */
  const handleFlushQueue = async () => {
    const res = await flushOfflineWriteQueue();
    if (res.flushed > 0) showToast(`☁️ Synced ${res.flushed} queued update(s) to cloud!`);
    else if (res.remaining > 0) showToast(`📡 Still offline — ${res.remaining} update(s) safely buffered.`, true);
    else showToast("☁️ All student progress is up to date!");
    render();
  };
  root.querySelector("#ss-sync-pill")?.addEventListener("click", handleFlushQueue);
  root.querySelector("#teacher-flush-queue")?.addEventListener("click", handleFlushQueue);

  /* Visual + Audio Companion Tap Feedback (works even when sound is muted) */
  root.querySelectorAll('[data-vcs-creature-interactive="true"]').forEach((svgEl) => {
    svgEl.addEventListener("click", () => {
      const cIdTap = svgEl.dataset.creatureId || state.profile.activeCreatureId || "geo";
      const slotTap = state.profile.creatures?.[cIdTap];
      const nameTap = slotTap?.customName || getCreatureDisplayName(cIdTap, slotTap);
      const quips = [
        `${nameTap} perks up — ready for your next inquiry!`,
        `${nameTap} shimmers with archival energy!`,
        `${nameTap} nods approvingly at your progress!`
      ];
      showToast(`✨ ${quips[Math.floor(Math.random() * quips.length)]}`);
    });
  });

  root.querySelector("#ss-calm-btn")?.addEventListener("click", () => {
    fxStage.governor.setCalmFx(!fxStage.governor.calmFx);
    showToast(fxStage.governor.calmFx ? "Calm FX enabled (Eco / Reduced Motion)" : "Full Hybrid GPU FX restored!");
    render();
  });

  root.querySelector("#ss-theme-btn")?.addEventListener("click", () => {
    state.profile.theme = isObsidian ? "vibrant-arcane" : "obsidian-vanguard";
    applyTheme(state.profile.theme);
    bufferStudentProgress(state.profile);
    render();
  });

  root.querySelector("#ss-sound-btn")?.addEventListener("click", () => {
    const next = !synthAudio.isEnabled();
    synthAudio.setEnabled(next);
    localStorage.setItem("vcs_v2_sound", next ? "on" : "off");
    if (next) synthAudio.playClick();
    render();
  });

  root.querySelector("#ss-vol-slider")?.addEventListener("input", (e) => {
    const v = Number(e.target.value) / 100;
    synthAudio.setVolume(v);
    synthAudio.setEnabled(v > 0);
    const btn = root.querySelector("#ss-sound-btn");
    if (btn) btn.textContent = v > 0 ? "🔊" : "🔇";
  });

  root.querySelector("#ss-logout-btn")?.addEventListener("click", async () => {
    if (typeof activeRouteCleanup === "function") {
      try { activeRouteCleanup(); } catch { /* ignore */ }
      activeRouteCleanup = null;
    }
    clearPrimaryLockTimer();
    fxStage.onRouteExit();
    await flushStudentProgress(state.profile, "sign_out");
    clearSessionLocal();
    state.profile = null;
    state.teacherOpen = false;
    state.teacherUnlocked = false;
    state.authPin = [];
    render();
  });

  root.querySelector("#ss-teacher-btn")?.addEventListener("click", async () => {
    state.teacherOpen = true;
    if (state.teacherUnlocked) {
      state.teacherStudents = await listAllStudentsForTeacher();
    }
    render();
  });

  root.querySelector("#teacher-close")?.addEventListener("click", () => { state.teacherOpen = false; render(); });
  root.querySelector("#teacher-backdrop")?.addEventListener("click", (e) => {
    if (e.target.id === "teacher-backdrop") { state.teacherOpen = false; render(); }
  });
  root.querySelector("#gpu-quality-select")?.addEventListener("change", (e) => {
    fxStage.governor.setManualMode(e.target.value);
    render();
  });
  root.querySelector("#gpu-max-cinema")?.addEventListener("change", (e) => {
    fxStage.governor.setMaxGpuCinema(e.target.checked);
    showToast(e.target.checked ? "Max GPU Cinema (high-performance) saved" : "Battery-friendly low-power GPU mode active");
    render();
  });
  root.querySelector("#gpu-test-shock")?.addEventListener("click", () => {
    fxStage.triggerShockwave(window.innerWidth * 0.45, window.innerHeight * 0.45, "#38bdf8", 260);
    synthAudio.playClick();
  });
  root.querySelector("#gpu-test-beam")?.addEventListener("click", () => {
    fxStage.triggerEnergyBeam({ x: 180, y: window.innerHeight * 0.55 }, { x: window.innerWidth * 0.55, y: 180 }, "#fde047");
    synthAudio.playBossStrike();
  });
  root.querySelector("#gpu-test-evolve")?.addEventListener("click", () => {
    fxStage.triggerEvolutionBurst(window.innerWidth * 0.45, window.innerHeight * 0.45);
    synthAudio.playFanfare();
  });
  root.querySelector("#gpu-test-foil")?.addEventListener("click", () => {
    fxStage.triggerShockwave(window.innerWidth * 0.45, window.innerHeight * 0.45, "#c084fc", 210);
    showToast("Hover any Trophy or Diagnostics card to inspect 3D Holographic Foil!");
  });
  root.querySelector("#gpu-test-loss")?.addEventListener("click", () => {
    const count = fxStage.simulateContextLoss();
    showToast(`Context Loss Recovery #${count} succeeded silently!`);
    render();
  });
  root.querySelectorAll("[data-teacher-open-full]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        const mod = await import("./v2-teacher-admin.js?v=31");
        if (mod && typeof mod.openTeacherAdminModal === "function") {
          state.teacherOpen = false;
          render();
          mod.openTeacherAdminModal({ onClose: () => render() });
        }
      } catch { showToast("Could not load full Teacher Admin module.", true); }
    });
  });

  /* Command Hub events */
  root.querySelector("#hub-claim-founder-chest")?.addEventListener("click", () => {
    const fr = state.profile.accolades?.founderRelic;
    if (!fr || !(fr.bonusChestPending > 0)) return;
    const bonus = fr.bonusChestPending;
    fr.bonusChestPending = 0;
    state.profile.coins = (state.profile.coins || 0) + bonus;
    window.VCS_CREATURE_ENGINE?.playSfx("evolve");
    showToast(`🎁 Founder's Relic Chest Claimed! +${bonus} Coins added!`);
    render();
    flushStudentProgress(state.profile, "shop_or_evolution");
  });

  root.querySelector("#hub-warmup-btn")?.addEventListener("click", () => {
    const activeDom = state.profile.activeCreatureId || "geo";
    if (activeDom === "geo") {
      /* Phase 3/4: GeoZone launches directly onto the Interactive World Map */
      state.geoPreset = { pillar: "atlas", flavor: "find" };
      navigateTab("geo");
      return;
    }
    state.missionDomain = activeDom;
    state.missionMode = "quickcheck";
    state.missionIsBounty = false;
    startQuickCheckRound();
    navigateTab("missions");
  });

  root.querySelectorAll("[data-hub-panel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextPanel = btn.dataset.hubPanel;
      if (["missions", "creatures", "loadout", "bragging"].includes(nextPanel)) {
        state.hubPanel = nextPanel;
        synthAudio.playClick();
        render();
      }
    });
  });

  root.querySelectorAll("[data-hub-launch-mission]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [dest, sub] = (btn.dataset.hubLaunchMission || "").split(":");
      const activeDom = state.profile.activeCreatureId || "civics";
      synthAudio.playClick();
      if (dest === "geo") {
        state.geoPreset = { pillar: "atlas", flavor: "find" };
        navigateTab("geo");
      } else if (dest === "skills") {
        state.trophyShopSub = "skills";
        navigateTab("trophy-shop");
      } else if (dest === "bosses") {
        navigateTab("bosses");
      } else if (dest === "missions") {
        state.missionDomain = activeDom === "geo" ? "civics" : activeDom;
        state.missionMode = sub || "quickcheck";
        state.missionIsBounty = false;
        if (state.missionMode === "quickcheck") startQuickCheckRound();
        else if (state.missionMode === "primary") startPrimarySourceCase();
        navigateTab("missions");
      }
    });
  });

  root.querySelector("#hub-open-shop")?.addEventListener("click", () => {
    state.trophyShopSub = "shop";
    synthAudio.playClick();
    navigateTab("trophy-shop");
  });
  root.querySelector("#hub-open-trophies")?.addEventListener("click", () => {
    state.trophyShopSub = "trophy";
    synthAudio.playClick();
    navigateTab("trophy-shop");
  });

  root.querySelector("#hub-evolve-burst")?.addEventListener("click", () => {
    const stageRect = root.querySelector(".ss-creature-stage")?.getBoundingClientRect();
    const cx = stageRect ? stageRect.left + stageRect.width * 0.5 : window.innerWidth * 0.35;
    const cy = stageRect ? stageRect.top + stageRect.height * 0.42 : window.innerHeight * 0.42;
    window.VCS_CREATURE_ENGINE?.playSfx("evolve");
    fxStage.triggerEvolutionBurst(cx, cy);
    window.VCS_CREATURE_CANVAS_REGISTRY?.triggerAllEvolve(root);
    const cId = state.profile.activeCreatureId || "geo";
    const cSlot = state.profile.creatures?.[cId];
    const disp = cSlot ? getCompanionLabel(cId, cSlot) : "Companion";
    showToast(`✨ ${disp} radiates Stage ${cSlot?.stage || 1} Evolution Resonance!`);
  });

  root.querySelectorAll("[data-hub-branch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cId = state.profile.activeCreatureId || "geo";
      const cSlot = state.profile.creatures?.[cId];
      if (!cSlot || (cSlot.stage || 1) < 4) return;
      cSlot.branch = btn.dataset.hubBranch === "B" ? "B" : "A";
      const stageRect = root.querySelector(".ss-creature-stage")?.getBoundingClientRect();
      const cx = stageRect ? stageRect.left + stageRect.width * 0.5 : window.innerWidth * 0.35;
      const cy = stageRect ? stageRect.top + stageRect.height * 0.42 : window.innerHeight * 0.42;
      window.VCS_CREATURE_ENGINE?.playSfx("evolve");
      fxStage.triggerEvolutionBurst(cx, cy);
      window.VCS_CREATURE_CANVAS_REGISTRY?.triggerAllEvolve(root);
      saveSessionLocal(state.profile);
      bufferStudentProgress(state.profile);
      showToast(`🌟 Evolved into ${getCompanionLabel(cId, cSlot)}!`);
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
    });
  });

  root.querySelectorAll("[data-hub-buy-perk]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const catalog = window.VCS_CREATURE_ENGINE?.SHOP_CATALOG || [];
      const item = catalog.find((x) => x.id === btn.dataset.hubBuyPerk);
      if (!item || !item.perkKey || (state.profile.coins || 0) < item.cost) return;
      state.profile.coins -= item.cost;
      state.profile.perks = state.profile.perks || {};
      state.profile.perks[item.perkKey] = (state.profile.perks[item.perkKey] || 0) + 1;
      window.VCS_CREATURE_ENGINE?.playSfx("purchase");
      saveSessionLocal(state.profile);
      bufferStudentProgress(state.profile);
      showToast(`⚡ Equipped +1 ${item.name}!`);
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
    });
  });

  root.querySelectorAll("[data-hub-equip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const catalog = window.VCS_CREATURE_ENGINE?.SHOP_CATALOG || [];
      const item = catalog.find((x) => x.id === btn.dataset.hubEquip);
      if (!item) return;
      const cId = state.profile.activeCreatureId || "geo";
      const cSlot = state.profile.creatures?.[cId];
      if (!cSlot) return;
      if (item.slot === "frame") {
        state.profile.activeFrame = state.profile.activeFrame === item.id ? null : item.id;
      } else {
        cSlot.equipped = cSlot.equipped || {};
        cSlot.equipped[item.slot] = cSlot.equipped[item.slot] === item.id ? null : item.id;
      }
      window.VCS_CREATURE_ENGINE?.playSfx("click");
      saveSessionLocal(state.profile);
      bufferStudentProgress(state.profile);
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
    });
  });

  root.querySelectorAll("[data-hub-equip-relic]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cId = state.profile.activeCreatureId || "geo";
      const cSlot = state.profile.creatures?.[cId];
      if (!cSlot) return;
      const rid = btn.dataset.hubEquipRelic;
      cSlot.equippedRelic = cSlot.equippedRelic === rid ? null : rid;
      window.VCS_CREATURE_ENGINE?.playSfx("click");
      saveSessionLocal(state.profile);
      bufferStudentProgress(state.profile);
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
    });
  });

  root.querySelector("#hub-pet-btn")?.addEventListener("click", () => {
    state.creatureMood = "playful";
    const heroHost = root.querySelector("#hub-hero-creature-wrap .vcs-creature-canvas-host");
    if (heroHost) heroHost.click();
    const stageRect = root.querySelector(".ss-creature-stage")?.getBoundingClientRect();
    const cx = stageRect ? stageRect.left + stageRect.width * 0.5 : window.innerWidth * 0.35;
    const cy = stageRect ? stageRect.top + stageRect.height * 0.42 : window.innerHeight * 0.42;
    synthAudio.playClick();
    fxStage.triggerExpOrbs({ x: cx, y: cy }, { x: cx, y: Math.max(40, cy - 90) }, 6, "#fde047");
    const badge = root.querySelector("#hub-mood-badge");
    if (badge) {
      badge.textContent = `${CREATURE_MOODS.playful.icon} ${CREATURE_MOODS.playful.label}`;
      badge.classList.add("is-proud");
    }
    const cId = state.profile.activeCreatureId || "geo";
    const cSlot = state.profile.creatures?.[cId];
    showToast(`💛 ${getCompanionLabel(cId, cSlot)} bounced happily! Bond warmth boosted!`);
  });

  const savePrestigePref = (key, val, toastMsg) => {
    state.profile.accolades = state.profile.accolades || {};
    state.profile.accolades.prestige = {
      ...(state.profile.accolades.prestige || {}),
      [key]: val
    };
    state.creatureMood = "energized";
    synthAudio.playClick();
    saveSessionLocal(state.profile);
    bufferStudentProgress(state.profile);
    if (toastMsg) showToast(toastMsg);
    render();
    flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
  };

  root.querySelectorAll("[data-hub-prestige-border]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.hubPrestigeBorder;
      const meta = EDGE_BORDER_TIERS.find((x) => x.id === id);
      savePrestigePref("edgeBorderTier", id, `◆ Edge Border set to ${meta?.name || id}!`);
    });
  });

  root.querySelectorAll("[data-hub-prestige-pedestal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.hubPrestigePedestal;
      const meta = SANCTUARY_PEDESTALS.find((x) => x.id === id);
      savePrestigePref("pedestalTier", id, `${meta?.icon || "🏛️"} Sanctuary Pedestal set to ${meta?.name || id}!`);
    });
  });

  root.querySelectorAll("[data-hub-prestige-aura]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.hubPrestigeAura;
      const meta = PRESTIGE_AURAS.find((x) => x.id === id);
      savePrestigePref("prestigeAura", id, `${meta?.icon || "✨"} Prestige Aura set to ${meta?.name || id}!`);
    });
  });

  root.querySelector("#hub-toggle-shiny")?.addEventListener("click", () => {
    const cur = Boolean(state.profile.accolades?.prestige?.ascendedShiny);
    savePrestigePref("ascendedShiny", !cur, !cur ? "🌟 Ascended (Shiny) Palette Activated!" : "Classic Domain Palette Restored");
  });

  root.querySelector("#hub-toggle-asym")?.addEventListener("click", () => {
    const cur = state.profile.accolades?.prestige?.asymMarkings;
    const nextVal = cur === undefined ? false : !cur;
    savePrestigePref("asymMarkings", nextVal, nextVal ? "⚡ Asymmetrical Rarity Markings Enabled!" : "Asymmetrical Markings Hidden");
  });

  root.querySelector("#hub-prestige-title")?.addEventListener("change", (e) => {
    const id = e.target.value;
    const meta = OVERHEAD_TITLES.find((t) => t.id === id);
    savePrestigePref("overheadTitleId", id, meta?.label ? `🏷️ Overhead Title: ${meta.label}` : "Overhead Title Hidden");
  });

  root.querySelector("#hub-open-showcase")?.addEventListener("click", () => {
    state.showShowcaseModal = true;
    synthAudio.playClick();
    render();
  });

  root.querySelector("#hub-close-showcase")?.addEventListener("click", () => {
    state.showShowcaseModal = false;
    render();
  });

  root.querySelector("#hub-showcase-modal")?.addEventListener("click", (e) => {
    if (e.target && e.target.id === "hub-showcase-modal") {
      state.showShowcaseModal = false;
      render();
    }
  });

  root.querySelector("#hub-switch-creature")?.addEventListener("change", (e) => {
    const nextId = e.target.value;
    if (state.profile.creatures?.[nextId]) {
      state.profile.activeCreatureId = nextId;
      state.creatureMood = "energized";
      saveSessionLocal(state.profile);
      bufferStudentProgress(state.profile);
      render();
    }
  });

  root.querySelectorAll("[data-switch-creature]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.profile.activeCreatureId = btn.dataset.switchCreature;
      saveSessionLocal(state.profile);
      bufferStudentProgress(state.profile);
      render();
    });
  });

  root.querySelectorAll("[data-dq-launch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [tab, mode] = btn.dataset.dqLaunch.split(":");
      if (tab === "missions") {
        state.missionMode = mode;
        if (mode === "quickcheck") startQuickCheckRound();
      } else if (tab === "geo") {
        state.geoPreset = { pillar: "atlas", flavor: "find" };
      }
      navigateTab(tab);
    });
  });

  root.querySelectorAll("[data-bounty-launch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [dId, mode] = btn.dataset.bountyLaunch.split(":");
      if (dId === "geo" || mode === "geo") {
        state.geoPreset = { pillar: "atlas", flavor: "find", repairWeakSpots: true };
        navigateTab("geo");
      } else {
        state.missionDomain = dId;
        state.missionMode = mode;
        state.missionIsBounty = true;
        if (mode === "quickcheck") startQuickCheckRound();
        navigateTab("missions");
      }
    });
  });

  /* Standards Missions events */
  root.querySelectorAll("[data-mission-domain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      clearPrimaryLockTimer();
      state.missionDomain = btn.dataset.missionDomain;
      state.deckIdx = 0; state.deckFlipped = false;
      state.qfIdx = 0; state.qfSubmitted = false; state.qfText = ""; state.qfChecks = [false, false, false, false];
      state.pzSubmitted = false; state.pzInputs = {};
      startQuickCheckRound();
      if (state.missionMode === "primary") startPrimarySourceCase();
      render();
    });
  });

  root.querySelectorAll("[data-mission-grade]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.missionGrade = btn.dataset.missionGrade;
      startQuickCheckRound();
      render();
    });
  });

  root.querySelectorAll("[data-mission-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      clearPrimaryLockTimer();
      state.missionMode = btn.dataset.missionMode;
      if (state.missionMode === "quickcheck") startQuickCheckRound();
      if (state.missionMode === "primary") startPrimarySourceCase();
      render();
    });
  });

  root.querySelectorAll("[data-bloom-tier], [data-bloom-verb]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lv = Number(btn.dataset.bloomTier || btn.dataset.bloomVerb);
      state.missionBloomFilter = lv;
      clearPrimaryLockTimer();
      if (lv <= 2) { state.missionMode = "quickcheck"; startQuickCheckRound(); }
      else if (lv <= 4) { state.missionMode = "primary"; startPrimarySourceCase(); }
      else if (lv === 5) state.missionMode = "routine";
      else state.missionMode = "qforge";
      render();
    });
  });

  /* Quick Check Handlers */
  root.querySelector("#qc-use-5050")?.addEventListener("click", () => {
    const q = state.qcPool[state.qcIdx % state.qcPool.length];
    if (!q || (state.profile.perks?.hint5050 || 0) <= 0) return;
    state.profile.perks.hint5050 -= 1;
    state.qcEliminated = q.choices.map((_, i) => i).filter((i) => i !== q.answerIndex).slice(0, 2);
    bufferStudentProgress(state.profile);
    render();
  });

  root.querySelectorAll("[data-qc-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.qcAnswered !== null) return;
      const ci = Number(btn.dataset.qcChoice);
      const q = state.qcPool[state.qcIdx % state.qcPool.length];
      markSeenId(q.id);
      markItemServed(q.id);
      state.qcAnswered = ci;
      if (ci === q.answerIndex) {
        state.qcScore += 1;
        state.qcCombo += 1;
        window.VCS_CREATURE_ENGINE?.playSfx(state.qcCombo >= 3 ? "crit" : "hit");
      } else {
        state.qcCombo = 0;
        window.VCS_CREATURE_ENGINE?.playSfx("damage");
      }
      render();
    });
  });

  root.querySelector("#qc-next-btn")?.addEventListener("click", () => {
    if (state.qcDone || state.qcAnswered === null) return;
    const list = state.qcPool;
    if (state.qcIdx + 1 >= list.length) {
      state.qcDone = true;
      const secDomains = list.flatMap((q) => q.secondary_domains || []);
      const rawSfTags = list.flatMap((q) => q.subfield_tags || []);
      const sfTags = rawSfTags.length ? rawSfTags : getDefaultSubfieldTags(state.missionDomain);
      const qIds = list.map((q) => q.id).filter(Boolean);
      const maxBloom = Math.max(2, ...list.map((q) => Number(q.bloom_level) || 2));
      const mergedStandards = {};
      for (const item of list) {
        if (item.standards_alignments && typeof item.standards_alignments === "object") {
          for (const [fw, codes] of Object.entries(item.standards_alignments)) {
            if (!Array.isArray(codes)) continue;
            mergedStandards[fw] = Array.from(new Set([...(mergedStandards[fw] || []), ...codes]));
          }
        }
      }
      const res = recordActivityCompletion(state.profile, {
        domainId: state.missionDomain,
        coreDomain: list[0]?.core_domain || null,
        activityGrade: state.missionGrade === "All" ? state.profile.grade : state.missionGrade,
        standardsAlignments: Object.keys(mergedStandards).length ? mergedStandards : null,
        activityKey: `qc-${state.missionDomain}-${state.missionGrade}`,
        activityType: "quickcheck",
        bloomLevel: maxBloom,
        c3Dimension: "D2",
        rightCount: state.qcScore,
        totalCount: list.length,
        baseXp: 50,
        baseCoins: 30,
        isBounty: state.missionIsBounty,
        secondaryDomains: secDomains,
        subfieldTags: sfTags,
        questionIds: qIds,
        challengeMode: state.missionGrade === "All"
      });
      state.missionIsBounty = false;
      celebrateReward(res);
      render();
      flushStudentProgress(state.profile, "activity_complete");
    } else {
      state.qcIdx += 1;
      state.qcAnswered = null;
      state.qcEliminated = [];
      render();
    }
  });

  root.querySelector("#qc-retry")?.addEventListener("click", () => {
    startQuickCheckRound();
    render();
  });

  /* Study Deck Handlers */
  root.querySelector("#deck-flip-card")?.addEventListener("click", () => {
    state.deckFlipped = !state.deckFlipped;
    synthAudio.playFlip();
    window.VCS_CREATURE_ENGINE?.playSfx("click");
    render();
  });
  root.querySelector("#deck-prev-btn")?.addEventListener("click", () => {
    const deck = STUDY_DECKS.find((d) => d.domain_id === state.missionDomain) || STUDY_DECKS[0];
    state.deckIdx = (((state.deckIdx - 1) % deck.cards.length) + deck.cards.length) % deck.cards.length;
    state.deckFlipped = false;
    synthAudio.playClick();
    render();
  });
  root.querySelector("#deck-next-btn")?.addEventListener("click", () => {
    const deck = STUDY_DECKS.find((d) => d.domain_id === state.missionDomain) || STUDY_DECKS[0];
    state.deckIdx = (state.deckIdx + 1) % deck.cards.length;
    state.deckFlipped = false;
    synthAudio.playClick();
    render();
  });
  root.querySelector("#deck-mark-learning")?.addEventListener("click", () => {
    const deck = STUDY_DECKS.find((d) => d.domain_id === state.missionDomain) || STUDY_DECKS[0];
    const safeIdx = ((state.deckIdx % deck.cards.length) + deck.cards.length) % deck.cards.length;
    const card = deck.cards[safeIdx];
    state.profile.studyProgress.deckBuckets[card.id] = "learning";
    state.deckIdx = (safeIdx + 1) % deck.cards.length;
    state.deckFlipped = false;
    bufferStudentProgress(state.profile);
    render();
  });
  root.querySelector("#deck-mark-mastered")?.addEventListener("click", async () => {
    const deck = STUDY_DECKS.find((d) => d.domain_id === state.missionDomain) || STUDY_DECKS[0];
    const safeIdx = ((state.deckIdx % deck.cards.length) + deck.cards.length) % deck.cards.length;
    const card = deck.cards[safeIdx];
    state.profile.studyProgress.deckBuckets[card.id] = "mastered";
    const res = recordActivityCompletion(state.profile, {
      domainId: state.missionDomain,
      activityGrade: state.missionGrade === "All" ? state.profile.grade : state.missionGrade,
      activityKey: `deck-${card.id}`, activityType: "deck",
      bloomLevel: 1, c3Dimension: "D2", rightCount: 1, totalCount: 1, baseXp: 15, baseCoins: 8,
      subfieldTags: getDefaultSubfieldTags(state.missionDomain)
    });
    celebrateReward(res);
    state.deckIdx = (safeIdx + 1) % deck.cards.length;
    state.deckFlipped = false;
    render();
    flushStudentProgress(state.profile, "activity_complete").catch(() => {});
  });

  /* Primary Source Detective Handlers */
  root.querySelector("#psd-use-lens")?.addEventListener("click", () => {
    if ((state.profile.perks?.sourceMagnifier || 0) <= 0) return;
    state.profile.perks.sourceMagnifier -= 1;
    state.psdHintShown = true;
    bufferStudentProgress(state.profile);
    render();
  });
  root.querySelector("#psd-attach-pz-btn")?.addEventListener("click", () => {
    const item = state.psdActive;
    if (!item) return;
    state.skillsAttachedSource = {
      id: item.id,
      title: item.title || item.sourceA?.label || "Primary Source",
      author: item.sourceA?.meta || item.source_provenance?.badge || "",
      excerpt: item.sourceA?.excerpt || "",
      recommendedRoutineId: item.pz_routine_id || "pz-see-think-wonder",
      standards_alignments: item.standards_alignments || null
    };
    state.trophyShopSub = "skills";
    navigateTab("trophy-shop");
  });
  root.querySelectorAll("[data-psd-choice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = state.psdActive;
      if (!item || state.psdAnswered !== null || state.psdLockRemaining > 0) return;
      const ci = Number(btn.dataset.psdChoice);
      state.psdAnswered = ci;
      const ok = ci === item.answerIndex;
      const res = recordActivityCompletion(state.profile, {
        domainId: state.missionDomain,
        coreDomain: item.core_domain || null,
        activityGrade: state.missionGrade === "All" ? state.profile.grade : state.missionGrade,
        standardsAlignments: item.standards_alignments || null,
        activityKey: item.id, activityType: "primary",
        bloomLevel: item.bloom_level || 4, c3Dimension: "D3", rightCount: ok ? 1 : 0, totalCount: 1,
        baseXp: 65, baseCoins: 35, isBounty: state.missionIsBounty,
        subfieldTags: (item.subfield_tags && item.subfield_tags.length) ? item.subfield_tags : getDefaultSubfieldTags(state.missionDomain)
      });
      state.missionIsBounty = false;
      celebrateReward(res);
      render();
      flushStudentProgress(state.profile, "activity_complete");
    });
  });
  root.querySelector("#psd-next-btn")?.addEventListener("click", () => {
    startPrimarySourceCase();
    render();
  });

  /* Question Forge Handlers (in-place rubric updates — zero full re-render flicker) */
  const syncQfButton = () => {
    const trimmed = state.qfText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const isQ = trimmed.includes("?") || /^(how|why|to what extent|should|what|which|in what ways)/i.test(trimmed);
    const checked = state.qfChecks.filter(Boolean).length;
    const countEl = root.querySelector("#qf-rubric-count");
    if (countEl) countEl.textContent = `C3 Compelling Question Rubric Self-Check (${checked}/4):`;
    const btn = root.querySelector("#qf-submit-btn");
    if (btn) btn.disabled = !(trimmed.length >= 18 && words >= 4 && isQ && checked >= 4);
  };
  root.querySelector("#qf-textarea")?.addEventListener("input", (e) => {
    state.qfText = e.target.value;
    syncQfButton();
  });
  root.querySelectorAll("[data-qf-check]").forEach((cb) => {
    cb.addEventListener("change", () => {
      state.qfChecks[Number(cb.dataset.qfCheck)] = cb.checked;
      syncQfButton();
    });
  });
  root.querySelector("#qf-submit-btn")?.addEventListener("click", () => {
    if (state.qfSubmitted) return;
    state.qfSubmitted = true;
    state.profile.studyProgress.forgedQuestions = [
      { domain: state.missionDomain, text: state.qfText.trim(), ts: new Date().toISOString() },
      ...(state.profile.studyProgress.forgedQuestions || [])
    ].slice(0, 20);
    const res = recordActivityCompletion(state.profile, {
      domainId: state.missionDomain,
      coreDomain: "Inquiry & Skills",
      activityGrade: state.missionGrade === "All" ? state.profile.grade : state.missionGrade,
      standardsAlignments: { c3: ["D1.1.6-8", "D1.1.9-12"] },
      activityKey: `qf-${state.missionDomain}-${state.qfIdx}`, activityType: "qforge",
      bloomLevel: 6, c3Dimension: "D1", rightCount: 1, totalCount: 1, baseXp: 60, baseCoins: 40,
      subfieldTags: getDefaultSubfieldTags(state.missionDomain)
    });
    celebrateReward(res);
    render();
    flushStudentProgress(state.profile, "activity_complete");
  });
  root.querySelector("#qf-new-btn")?.addEventListener("click", () => {
    state.qfIdx += 1;
    state.qfSubmitted = false; state.qfText = ""; state.qfChecks = [false, false, false, false];
    render();
  });

  /* Project Zero Routine Handlers */
  root.querySelectorAll("[data-pz-key]").forEach((ta) => {
    ta.addEventListener("input", () => {
      state.pzInputs[ta.dataset.pzKey] = ta.value;
      const routine = PROJECT_ZERO_ROUTINES.find((r) => r.domain_id === state.missionDomain) || PROJECT_ZERO_ROUTINES[0];
      const btn = root.querySelector("#pz-submit-btn");
      if (btn) btn.disabled = !routine.steps.every((st) => (state.pzInputs[st.key] || "").trim().length >= 8);
    });
  });
  root.querySelector("#pz-submit-btn")?.addEventListener("click", () => {
    if (state.pzSubmitted) return;
    const routine = PROJECT_ZERO_ROUTINES.find((r) => r.domain_id === state.missionDomain) || PROJECT_ZERO_ROUTINES[0];
    state.pzSubmitted = true;
    state.profile.studyProgress.savedRoutines = [
      { id: routine.id, name: routine.routineName, domain: state.missionDomain, responses: { ...state.pzInputs }, ts: new Date().toISOString() },
      ...(state.profile.studyProgress.savedRoutines || [])
    ].slice(0, 20);
    const res = recordActivityCompletion(state.profile, {
      domainId: state.missionDomain,
      coreDomain: "Inquiry & Skills",
      activityGrade: state.missionGrade === "All" ? state.profile.grade : state.missionGrade,
      standardsAlignments: { c3: ["D3.3.6-8", "D3.3.9-12"] },
      activityKey: routine.id, activityType: "routine",
      bloomLevel: routine.bloom_level || 5, c3Dimension: routine.c3_dimension || "D3",
      rightCount: 1, totalCount: 1, baseXp: 60, baseCoins: 40,
      subfieldTags: getDefaultSubfieldTags(state.missionDomain)
    });
    celebrateReward(res);
    render();
    flushStudentProgress(state.profile, "activity_complete");
  });
  root.querySelector("#pz-reset-btn")?.addEventListener("click", () => { state.pzSubmitted = false; state.pzInputs = {}; render(); });

  /* Helper to live-refresh HUD stats capsule without tearing down mounted sub-arenas */
  const syncHudPills = () => {
    const xpEl = document.getElementById("ss-hud-xp");
    const coinEl = document.getElementById("ss-hud-coins");
    const haloEl = document.getElementById("ss-hud-halos");
    if (xpEl) xpEl.textContent = `LVL ${1 + Math.floor((state.profile.xp || 0) / 200)} · ${state.profile.xp} XP`;
    if (coinEl) coinEl.textContent = `🪙 ${state.profile.coins}`;
    if (haloEl) haloEl.textContent = `💎 ${(state.profile.halos || []).length}`;
  };

  /* AP Mastery Arena Mount */
  if (state.tab === "ap") {
    const apHost = root.querySelector("#ss-ap-mount");
    const handle = mountApMasteryArena({
      hostEl: apHost,
      profile: state.profile,
      initialCourseId: state.apCourseId || AP_COURSE_CATALOG[3].id,
      onActivityComplete: async (payload) => {
        if (payload.courseId) state.apCourseId = payload.courseId;
        const res = recordActivityCompletion(state.profile, {
          ...payload,
          subfieldTags: getDefaultSubfieldTags(payload.domainId || "us_conflict")
        });
        celebrateReward(res);
        syncHudPills();
        await flushStudentProgress(state.profile, "activity_complete");
      },
      onLaunchProjectZero: (sourcePayload) => {
        state.skillsAttachedSource = sourcePayload;
        state.trophyShopSub = "skills";
        navigateTab("trophy-shop");
      },
      onEquipApexSkin: (skinId) => {
        state.profile.apProgress = state.profile.apProgress || { mcqRight: 0, mcqTotal: 0, frqsCompleted: 0, coursesStudied: [], fsrsCards: {}, apexSkins: [], equippedApexSkin: null };
        state.profile.apProgress.equippedApexSkin = state.profile.apProgress.equippedApexSkin === skinId ? null : skinId;
        showToast(state.profile.apProgress.equippedApexSkin ? "🎓 AP Apex Halo Equipped!" : "AP Apex Halo unequipped.");
        flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
      },
      onNotify: (msg, warn) => showToast(msg, Boolean(warn))
    });
    activeRouteCleanup = handle?.destroy || null;
  }

  /* GEO Smart Portal Deep-Link Presets & Teacher Manifest Reload */
  root.querySelectorAll("[data-geo-portal-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.geoPortalPreset;
      if (k === "daily") state.geoPreset = { pillar: "daily" };
      else if (k === "expedition") state.geoPreset = { pillar: "expedition", expeditionMode: "silhouette" };
      else if (k === "needs_work") state.geoPreset = { pillar: "atlas", flavor: "find", repairWeakSpots: true };
      else if (k === "vermont") state.geoPreset = { pillar: "atlas", flavor: "vermont" };
      else if (k === "relic") state.geoPreset = { pillar: "relic" };
      else state.geoPreset = null;
      synthAudio.playClick();
      navigateTab("geo");
    });
  });

  root.querySelector("#geo-force-reload-manifest")?.addEventListener("click", async () => {
    try {
      const b = await loadGeoDataset({ forceReload: true });
      showToast(`GEO Manifest reloaded (${b.health.source} · ${b.countries.length} countries)`);
      render();
    } catch {
      showToast("GEO Manifest reload failed — LKG protection active", true);
    }
  });

  /* GEO Zone Mount (Defaults to Interactive World Map with Permanent ISO-3 Country Illumination) */
  if (state.tab === "geo") {
    const geoHost = root.querySelector("#ss-geo-mount");
    const presetToUse = state.geoPreset || null;
    state.geoPreset = null;
    mountGeoZoneArena({
      hostEl: geoHost,
      profile: state.profile,
      preset: presetToUse,
      onGeoComplete: (payload) => {
        const res = recordActivityCompletion(state.profile, {
          domainId: "geo",
          coreDomain: "Geography",
          activityGrade: state.profile.grade || "8",
          standardsAlignments: payload.standardsAlignments || { ngs: ["NGS.1", "NGS.3"], c3: ["D2.Geo.1.6-8", "D2.Geo.2.9-12"], overlay_standards: { VT: ["VT-AOE.6-8.GEO"] } },
          activityKey: payload.activityKey,
          activityType: "geo",
          bloomLevel: payload.bloomLevel || 3,
          c3Dimension: "D2",
          rightCount: payload.rightCount,
          totalCount: payload.totalCount,
          baseXp: payload.baseXp || 45,
          baseCoins: payload.baseCoins || 25,
          biomeUnlock: payload.biomeUnlock,
          completedContinents: payload.completedContinents || [],
          subfieldTags: getDefaultSubfieldTags("geo")
        });
        /* Atomic immediate persistence across localStorage, offline vault, and Firebase */
        saveSessionLocal(state.profile);
        bufferStudentProgress(state.profile);
        celebrateReward(res);
        syncHudPills();
        flushStudentProgress(state.profile, "geo_illuminate").catch(() => {});
      },
      onLaunchClassicGeo: openClassicGeoOverlay,
      onOpenSanctum: (id) => { state.sanctumSub = "lineages"; state.sanctumCreatureId = id; navigateTab("sanctum"); }
    });
  }

  /* Hub Shortcut to Gate-Key Bestiary */
  root.querySelectorAll("[data-open-bestiary]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sanctumSub = "bestiary";
      navigateTab("sanctum");
    });
  });

  /* Creature Sanctum & Gate-Key Bestiary Handlers */
  root.querySelectorAll("[data-sanctum-sub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sanctumSub = btn.dataset.sanctumSub === "bestiary" ? "bestiary" : "lineages";
      synthAudio.playClick();
      render();
    });
  });
  root.querySelectorAll("[data-sanctum-detail]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sanctumDetailTab = btn.dataset.sanctumDetail || "evolution";
      synthAudio.playClick();
      render();
    });
  });
  root.querySelectorAll("[data-sanctum-select]").forEach((card) => {
    card.addEventListener("click", () => {
      state.sanctumCreatureId = card.dataset.sanctumSelect;
      state.sanctumPreviewStage = null;
      state.sanctumPreviewBranch = null;
      state.sanctumPreviewEclipse = false;
      render();
    });
  });
  root.querySelectorAll("[data-sanctum-preview]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.sanctumPreview;
      if (val === "current") {
        state.sanctumPreviewStage = null;
        state.sanctumPreviewBranch = null;
      } else {
        const [stStr, brStr] = val.split(":");
        state.sanctumPreviewStage = Math.max(1, Math.min(5, Number(stStr) || 1));
        state.sanctumPreviewBranch = brStr === "B" ? "B" : "A";
      }
      synthAudio.playClick();
      render();
    });
  });
  root.querySelectorAll("[data-sanctum-preview-eclipse]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.sanctumPreviewEclipse = !state.sanctumPreviewEclipse;
      synthAudio.playClick();
      render();
    });
  });
  root.querySelector("#sanctum-toggle-eclipse")?.addEventListener("click", () => {
    const cId = state.sanctumCreatureId || state.profile.activeCreatureId || "geo";
    const slot = state.profile.creatures[cId];
    if (!slot || (slot.stage || 1) < 3) {
      showToast("Eclipse Resonance unlocks permanently at Stage 3 (280 EXP)!", true);
      return;
    }
    slot.eclipseMode = !slot.eclipseMode;
    state.sanctumPreviewEclipse = Boolean(slot.eclipseMode);
    window.VCS_CREATURE_ENGINE?.playSfx(slot.eclipseMode ? "evolve" : "hit");
    showToast(slot.eclipseMode ? "🌙 Eclipse Resonance Form Activated!" : "☀️ Returned to Standard Celestial Form.");
    render();
    flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
  });
  root.querySelectorAll("[data-bestiary-tier]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.bestiaryTier = btn.dataset.bestiaryTier || "all";
      synthAudio.playClick();
      render();
    });
  });
  root.querySelectorAll("[data-preview-spirit]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      if (ev.target.closest("[data-summon-spirit],[data-buy-spirit]")) return;
      state.bestiaryPreviewId = el.dataset.previewSpirit || null;
      synthAudio.playClick();
      render();
    });
  });
  root.querySelectorAll("[data-summon-spirit]").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const spId = btn.dataset.summonSpirit;
      const sp = getSpiritMeta(spId);
      const evalRes = evaluateUnlockedSpirits(state.profile, { persist: true });
      if (!sp || !evalRes.unlockedIds.includes(spId)) return;
      state.profile.accolades = state.profile.accolades || {};
      state.profile.accolades.activeSpiritId = spId;
      state.bestiaryPreviewId = spId;
      window.VCS_CREATURE_ENGINE?.playSfx("hit");
      synthAudio.playClick();
      showToast(`🗝️ Summoned ${sp.name} (${sp.bonus.label})!`);
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
    });
  });
  root.querySelectorAll("[data-buy-spirit]").forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const spId = btn.dataset.buySpirit;
      const sp = getSpiritMeta(spId);
      if (!sp) return;
      const evalRes = evaluateUnlockedSpirits(state.profile, { persist: true });
      if (evalRes.unlockedIds.includes(spId)) return;
      if ((state.profile.coins || 0) < sp.coinCost) {
        showToast(`Need ${sp.coinCost} Coins (or earn free: ${sp.unlockHint}).`, true);
        return;
      }
      state.profile.coins = Math.max(0, (state.profile.coins || 0) - sp.coinCost);
      state.profile.accolades = state.profile.accolades || {};
      state.profile.accolades.unlockedSpirits = Array.from(new Set([...evalRes.unlockedIds, spId]));
      state.profile.accolades.activeSpiritId = spId;
      state.bestiaryPreviewId = spId;
      window.VCS_CREATURE_ENGINE?.playSfx("evolve");
      synthAudio.playFanfare();
      showToast(`🗝️ Gate Key Awakened & Summoned: ${sp.name}!`);
      syncHudPills();
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
    });
  });
  root.querySelector("#bestiary-toggle-eclipse")?.addEventListener("click", () => {
    state.profile.accolades = state.profile.accolades || {};
    state.profile.accolades.spiritEclipse = !state.profile.accolades.spiritEclipse;
    window.VCS_CREATURE_ENGINE?.playSfx(state.profile.accolades.spiritEclipse ? "evolve" : "hit");
    showToast(state.profile.accolades.spiritEclipse ? "🌙 Gate-Key Spirits Resonating in Eclipse Form!" : "☀️ Gate-Key Spirits Restored to Standard Form.");
    render();
    flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
  });
  root.querySelector("#sanctum-rename-btn")?.addEventListener("click", () => {
    const raw = (root.querySelector("#sanctum-rename-input")?.value || "").trim().replace(/\s+/g, " ");
    if (!raw) {
      state.profile.creatures[state.sanctumCreatureId].customName = "";
      showToast("Companion name reset to default.");
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
      return;
    }
    if (raw.length < 2 || raw.length > 20 || !/^[a-zA-Z0-9][a-zA-Z0-9 -]*[a-zA-Z0-9]$/.test(raw)) {
      showToast("Companion names may use 2–20 letters, numbers, spaces, or hyphens (e.g. Axiom-Sphinx).", true);
      return;
    }
    state.profile.creatures[state.sanctumCreatureId].customName = raw;
    showToast(`Companion named "${raw}"!`);
    render();
    flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
  });
  root.querySelector("#sanctum-set-active")?.addEventListener("click", () => {
    state.profile.activeCreatureId = state.sanctumCreatureId;
    showToast("Active Social Studies Companion updated!");
    render();
    flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
  });
  root.querySelectorAll("[data-choose-branch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cId = state.sanctumCreatureId;
      state.profile.creatures[cId].branch = btn.dataset.chooseBranch;
      const evo = evaluateCreatureEvolution(cId, state.profile.creatures[cId], state.profile.domainStats[cId]);
      state.profile.creatures[cId].stage = evo.stage;
      window.VCS_CREATURE_ENGINE?.playSfx("evolve");
      showToast(`Branch ${btn.dataset.chooseBranch} Evolution Locked In!`);
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
    });
  });
  root.querySelectorAll("[data-equip-biome]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.profile.creatures.geo.biomeSkin = btn.dataset.equipBiome;
      const geoLabel = state.profile.creatures?.geo?.customName || getCreatureDisplayName("geo", state.profile.creatures?.geo);
      showToast(`${geoLabel} Biome Skin equipped!`);
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
    });
  });
  root.querySelectorAll("[data-equip-relic]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rId = btn.dataset.equipRelic;
      const slot = state.profile.creatures[state.sanctumCreatureId];
      slot.equippedRelic = slot.equippedRelic === rId ? null : rId;
      const rObj = getSubfieldRelic(rId);
      window.VCS_CREATURE_ENGINE?.playSfx("hit");
      showToast(slot.equippedRelic ? `Equipped ${rObj?.relicName || rId} (+5% Subfield EXP)!` : "Subfield Relic unequipped.");
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
    });
  });
  root.querySelectorAll("[data-toggle-equip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const itemId = btn.dataset.toggleEquip;
      const it = (window.VCS_CREATURE_ENGINE?.SHOP_CATALOG || []).find((x) => x.id === itemId);
      if (!it) return;
      if (it.slot === "frame") {
        state.profile.activeFrame = state.profile.activeFrame === itemId ? null : itemId;
      } else {
        const eq = state.profile.creatures[state.sanctumCreatureId].equipped;
        eq[it.slot] = eq[it.slot] === itemId ? null : itemId;
      }
      render();
      flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
    });
  });

  /* Boss Arena Mount */
  if (state.tab === "bosses") {
    ensureBossDataLoaded().then(() => {
      const host = document.querySelector("#ss-boss-mount");
      if (!host) return;
      mountBossArena({
        hostEl: host,
        profile: state.profile,
        onBossVictory: ({ boss, domainId, rightCount, totalCount }) => {
          const res = recordActivityCompletion(state.profile, {
            domainId,
            activityGrade: state.profile.grade || "8",
            activityKey: `boss-${boss.id}`, activityType: "boss",
            bloomLevel: 5, c3Dimension: "D3", rightCount, totalCount,
            baseXp: boss.xp || 80, baseCoins: boss.coins || 70,
            subfieldTags: getDefaultSubfieldTags(domainId)
          });
          celebrateReward(res);
          syncHudPills();
          flushStudentProgress(state.profile, "activity_complete").catch(() => {});
        }
      });
    });
  }

  /* Skills Hub Mount (inside Skills, Trophy & Shop tab) */
  if (state.tab === "trophy-shop" && state.trophyShopSub === "skills") {
    const skillsHost = root.querySelector("#ss-skills-hub-mount");
    const handle = mountSkillsHubPanel({
      hostEl: skillsHost,
      profile: state.profile,
      attachedSource: state.skillsAttachedSource,
      onRoutineComplete: (payload) => {
        const res = recordActivityCompletion(state.profile, {
          ...payload,
          subfieldTags: getDefaultSubfieldTags(payload.domainId || "econ_inquiry")
        });
        celebrateReward(res);
        syncHudPills();
        flushStudentProgress(state.profile, "activity_complete").catch(() => {});
      }
    });
    activeRouteCleanup = handle?.destroy || null;
  }

  /* Trophy Room & Shop Handlers */
  root.querySelectorAll("[data-ts-sub]").forEach((btn) => {
    btn.addEventListener("click", () => { state.trophyShopSub = btn.dataset.tsSub; render(); });
  });
  root.querySelectorAll("[data-shop-cat]").forEach((btn) => {
    btn.addEventListener("click", () => { state.shopCategory = btn.dataset.shopCat; render(); });
  });
  root.querySelectorAll("[data-shop-preview]").forEach((card) => {
    card.addEventListener("click", () => {
      const item = (window.VCS_CREATURE_ENGINE?.SHOP_CATALOG || []).find((x) => x.id === card.dataset.shopPreview);
      state.shopPreviewItem = item || null;
      window.VCS_CREATURE_ENGINE?.playSfx("click");
      render();
    });
  });
  root.querySelector("#shop-buy-preview")?.addEventListener("click", () => {
    const it = state.shopPreviewItem;
    if (!it || (state.profile.coins || 0) < it.cost) return;
    state.profile.coins -= it.cost;
    if (it.category === "perk" && it.perkKey) {
      state.profile.perks[it.perkKey] = (state.profile.perks[it.perkKey] || 0) + 1;
      window.VCS_CREATURE_ENGINE?.playSfx("evolve");
      showToast(`Purchased: ${it.name} (+1)!`);
    } else {
      if (!state.profile.ownedCosmetics.includes(it.id)) state.profile.ownedCosmetics.push(it.id);
      if (it.slot === "frame") state.profile.activeFrame = it.id;
      else state.profile.creatures[state.profile.activeCreatureId || "geo"].equipped[it.slot] = it.id;
      window.VCS_CREATURE_ENGINE?.playSfx("evolve");
      showToast(`Unlocked & Equipped: ${it.name}!`);
    }
    render();
    flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
  });
  root.querySelector("#shop-equip-preview")?.addEventListener("click", () => {
    const it = state.shopPreviewItem;
    if (!it) return;
    let nowEquipped = true;
    if (it.slot === "frame") {
      nowEquipped = state.profile.activeFrame !== it.id;
      state.profile.activeFrame = nowEquipped ? it.id : null;
    } else {
      const eq = state.profile.creatures[state.profile.activeCreatureId || "geo"].equipped;
      nowEquipped = eq[it.slot] !== it.id;
      eq[it.slot] = nowEquipped ? it.id : null;
    }
    showToast(nowEquipped ? `Equipped ${it.name}!` : `Unequipped ${it.name}.`);
    render();
    flushStudentProgress(state.profile, "shop_or_evolution").catch(() => {});
  });

  window.VCS_CREATURE_ENGINE?.observeCreatureAnimations(root);
}

/* ==========================================================================
   BOOT & GLOBAL LISTENERS (HISTORY BACK/FORWARD, KEYBOARD, GEO SYNC)
   ========================================================================== */
async function boot() {
  startLoadingOverlay({ immediate: false, initialPct: 15, status: "Opening the Mastery Sanctuary..." });
  window.VCS_CREATURE_ENGINE?.startAmbientCanvas("vcs-ambient-canvas");
  fxStage.mount(document.getElementById("vcs-fx-stage"));
  attachPointerPhysics(document.getElementById("vcs-app-root"));
  subscribeLiveConfig(() => {});
  initFirebase().catch(() => {});

  setLoadingProgress(45, "Syncing Manifest & Standards Registry...");
  loadContentManifest().catch(() => {});
  loadLegacyIdMap().catch(() => {});

  if (typeof window !== "undefined") {
    window.VCS_UNIVERSAL_API = {
      resolveLegacyId,
      getCacheDiagnostics,
      getOfflineQueueStatus,
      flushOfflineWriteQueue,
      loadGradeShard,
      getPathwayToMastery: () => (state.profile ? getPathwayToMastery(state.profile) : null)
    };
  }

  /* Browser Back / Forward Navigation (Zero Blank-Page Freeze) */
  window.addEventListener("popstate", (ev) => {
    if (!state.profile) return;
    if (state.teacherOpen) { state.teacherOpen = false; render(); return; }
    const hashTab = (window.location.hash || "").replace("#", "");
    const target = ev.state?.tab || (VALID_TABS.includes(hashTab) ? hashTab : "hub");
    navigateTab(target, { pushHistory: false });
  });

  /* Browser Back/Forward Cache (bfcache) Freeze Recovery */
  window.addEventListener("pageshow", (ev) => {
    if (!ev.persisted) return;
    hideLoadingOverlay();
    if (activeViewTransition) {
      try { activeViewTransition.skipTransition?.(); } catch { /* ignore */ }
      activeViewTransition = null;
    }
    state.toolsMenuOpen = false;
    window.VCS_CREATURE_ENGINE?.startAmbientCanvas("vcs-ambient-canvas");
    render();
  });

  /* Offline Queue Auto-Sync Toast & Pill Refresh */
  window.addEventListener("vcs:offline-queue-synced", (ev) => {
    const flushed = ev?.detail?.flushed || 0;
    if (flushed > 0) showToast(`☁️ Synced ${flushed} offline progress update(s) to cloud!`);
    const pill = document.getElementById("ss-sync-pill");
    if (pill) {
      const st = getOfflineQueueStatus();
      pill.classList.toggle("is-queued", st.pendingCount > 0);
      pill.textContent = st.pendingCount > 0 ? `📡 ${st.pendingCount} Queued` : (st.online ? "☁️ Synced" : "📴 Offline Ready");
    }
  });

  /* Classic Equal Earth VCS_GEO_ZONE completion sync */
  window.addEventListener("vcs:state-changed", (ev) => {
    if (!state.profile || !ev?.detail?.geoDelta) return;
    const res = recordActivityCompletion(state.profile, {
      domainId: "geo", coreDomain: "Geography", activityGrade: state.profile.grade || "6",
      activityKey: "classic-geo-atlas", activityType: "geo",
      bloomLevel: 3, c3Dimension: "D2", rightCount: 1, totalCount: 1, baseXp: 45, baseCoins: 25
    });
    celebrateReward(res);
    render();
    flushStudentProgress(state.profile, "activity_complete").catch(() => {});
  });

  /* Keyboard Shortcuts (1-4 choices, Enter next, Space flip, Escape close, Ctrl+Shift+T Teacher) */
  window.addEventListener("keydown", async (e) => {
    if (!state.profile) return;
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "t") {
      e.preventDefault();
      state.teacherOpen = !state.teacherOpen;
      if (state.teacherOpen) state.teacherStudents = await listAllStudentsForTeacher();
      render();
      return;
    }
    if (e.key === "Escape" && state.teacherOpen) {
      state.teacherOpen = false;
      render();
      return;
    }
    if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;

    if (state.tab === "missions") {
      if (state.missionMode === "quickcheck") {
        if (["1", "2", "3", "4"].includes(e.key) && state.qcAnswered === null) {
          document.querySelector(`[data-qc-choice="${Number(e.key) - 1}"]:not(:disabled)`)?.click();
        } else if (e.key === "Enter" && state.qcAnswered !== null) {
          document.getElementById("qc-next-btn")?.click();
        }
      } else if (state.missionMode === "primary") {
        if (["1", "2", "3", "4"].includes(e.key) && state.psdAnswered === null && state.psdLockRemaining <= 0) {
          document.querySelector(`[data-psd-choice="${Number(e.key) - 1}"]:not(:disabled)`)?.click();
        } else if (e.key === "Enter" && state.psdAnswered !== null) {
          document.getElementById("psd-next-btn")?.click();
        }
      } else if (state.missionMode === "deck") {
        if (e.key === " ") {
          e.preventDefault();
          document.getElementById("deck-flip-card")?.click();
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          document.getElementById("deck-prev-btn")?.click();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          document.getElementById("deck-next-btn")?.click();
        }
      }
    }
  });

  /* Close Topbar Menu popover smoothly on outside click or Escape */
  document.addEventListener("click", () => {
    if (!state.toolsMenuOpen) return;
    state.toolsMenuOpen = false;
    const pop = document.getElementById("ss-tools-popover");
    const btn = document.getElementById("ss-tools-toggle");
    if (pop) pop.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.toolsMenuOpen) {
      state.toolsMenuOpen = false;
      const pop = document.getElementById("ss-tools-popover");
      const btn = document.getElementById("ss-tools-toggle");
      if (pop) pop.hidden = true;
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  });

  /* Bidirectional sync between Aa Accessibility Tools Reduced Motion and Header FX toggle */
  window.addEventListener("vcs:reduced-motion-changed", (ev) => {
    const enabled = Boolean(ev?.detail?.enabled);
    const btn = document.getElementById("ss-calm-btn");
    if (btn) {
      btn.textContent = enabled ? "🌿 Calm ON" : "✨ Full FX";
      btn.setAttribute("aria-pressed", String(enabled));
    }
  });

  /* Restore active student or guest session (preserves Guest mode across classroom.html round-trip) */
  setLoadingProgress(75, "Restoring Scholar Profile & Companions...");
  try {
    const rawSess = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(GUEST_SESSION_KEY);
    const saved = JSON.parse(rawSess || "null");
    if (saved?.isGuest && saved?.profile) {
      const cleanLocal = sanitizeProfile(saved.profile);
      cleanLocal.isGuest = true;
      state.profile = cleanLocal;
      state.missionGrade = cleanLocal.grade === "AP" ? "12" : (cleanLocal.grade || "6");
      state.sanctumCreatureId = cleanLocal.activeCreatureId || "geo";
      applyTheme(cleanLocal.theme);
      saveSessionLocal(cleanLocal);
      const hashTab = (window.location.hash || "").replace("#", "");
      state.tab = VALID_TABS.includes(hashTab) ? hashTab : "hub";
    } else if (saved?.studentId && saved?.pinHash) {
      const restored = await restoreStudentSession(saved.studentId, saved.pinHash, saved.cohort || "VCS", saved.grade || null);
      if (restored) {
        state.profile = restored;
        state.missionGrade = restored.grade === "AP" ? "12" : (restored.grade || "6");
        state.sanctumCreatureId = restored.activeCreatureId || "geo";
        applyTheme(restored.theme);
        const hashTab = (window.location.hash || "").replace("#", "");
        if (VALID_TABS.includes(hashTab)) state.tab = hashTab;
      }
    }
  } catch { /* ignore */ }

  /* Phase 1: Instant interactive shell paint */
  render();
  finishLoadingOverlay();

  /* Phase 2: Asynchronous GPU FX hydration & 6-shader pre-warmup (never blocks Login/FCP) */
  const scheduleHydration = typeof window !== "undefined" && typeof window.requestIdleCallback === "function"
    ? (fn) => window.requestIdleCallback(fn, { timeout: 600 })
    : (fn) => setTimeout(fn, 120);
  scheduleHydration(() => { fxStage.hydrateAsync().catch(() => {}); });
}

boot();
