/* ==========================================================================
   VCS EXP ZONE — AAA ARCANE RPG COMMAND CENTER & OPERANT CONDITIONING ENGINE
   - Non-destructive integration across index.html & pets.html?tab=exp
   - Safe versioned state under localStorage key `vcs_exp_zone_v2` (try/catch)
   - Never overwrites existing VCS_STATE XP, Levels, Coins, or Skills
   - Strict spam-click locks, timer cleanup, animationend DOM cleanup,
     60fps max-particle canvas cap & automatic document.hidden / Calm pause
   ========================================================================== */
window.VCS_EXP_ZONE = (function () {
  "use strict";

  var STORAGE_KEY = "vcs_exp_zone_v2";
  var COMBO_TIERS = [
    { mult: 1.0, label: "EXP Zone · 1.0x",           overdrive: false },
    { mult: 1.5, label: "EXP Zone Surge · 1.5x",     overdrive: false },
    { mult: 2.0, label: "EXP Zone Surge · 2.0x",     overdrive: true  },
    { mult: 3.0, label: "EXP Zone Overdrive · 3.0x", overdrive: true  }
  ];
  var COMBO_WINDOW_MS = 10 * 60 * 1000;   /* 10-minute draining plasma fuse */
  var DANGER_WINDOW_MS = 3 * 60 * 1000;   /* Crimson urgency under 3:00 */
  var FLASH_WINDOW_MS = 5 * 60 * 1000;    /* 5-minute limited-time Flash Surge */
  var MAX_FX_PARTICLES = 140;

  /* 20-Level RPG Progression Table — delegates to VCS_STATE.EXPLORER_LEVELS as single source of truth */
  var FALLBACK_LEVEL_XP = [
    0, 50, 130, 240, 380, 550, 760, 1000, 1300, 1650,
    2050, 2480, 2940, 3430, 3950, 4500, 5080, 5690, 6330, 7000
  ];

  /* 5 Collectible SVG Rank Medallion Visual Tiers (display rank name always comes from VCS_STATE.getRankTitle) */
  var RANK_TIERS = (window.VCS_STATE && window.VCS_STATE.RANK_TIERS) || [
    { id: "spark",     minLv: 1,  tag: "Tier I · Initiate",   c1: "#34d399", c2: "#fde047", rim: "#a7f3d0", core: "#065f46" },
    { id: "ember",     minLv: 3,  tag: "Tier II · Vanguard",  c1: "#fb923c", c2: "#ef4444", rim: "#fde68a", core: "#7c2d12" },
    { id: "arcane",    minLv: 5,  tag: "Tier III · Adept",    c1: "#38bdf8", c2: "#6366f1", rim: "#bae6fd", core: "#1e3a8a" },
    { id: "mythic",    minLv: 7,  tag: "Tier IV · Master",    c1: "#c084fc", c2: "#ec4899", rim: "#f5d0fe", core: "#581c87" },
    { id: "sovereign", minLv: 9,  tag: "Tier V · Ascendant",  c1: "#fde047", c2: "#a855f7", rim: "#ffffff", core: "#3b0764" }
  ];

  /* 20-Level Mastery Reward Track */
  var BATTLE_PASS = [
    { lv: 1,  kind: "coins", amount: 25,  label: "+25 Star Coins",       sub: "Initiate Cache",     icon: "coin" },
    { lv: 2,  kind: "drops", amount: 3,   label: "+3 Water Drops",       sub: "Harvest Boost",      icon: "drop" },
    { lv: 3,  kind: "egg",   eggId: "meadow", label: "Meadow Mystery Egg", sub: "Rare Companion",   icon: "egg" },
    { lv: 4,  kind: "coins", amount: 45,  label: "+45 Star Coins",       sub: "Ember Treasury",     icon: "coin" },
    { lv: 5,  kind: "spin",  amount: 2,   label: "2x XP Track Claims",   sub: "Bonus Reward Track", icon: "vault" },
    { lv: 6,  kind: "coins", amount: 60,  label: "+60 Star Coins",       sub: "Scholar Grant",      icon: "coin" },
    { lv: 7,  kind: "egg",   eggId: "river", label: "River Mystery Egg", sub: "Tide Companion",     icon: "egg" },
    { lv: 8,  kind: "drops", amount: 5,   label: "+5 Water Drops",       sub: "Storm Blessing",     icon: "drop" },
    { lv: 9,  kind: "coins", amount: 80,  label: "+80 Star Coins",       sub: "Sage Reliquary",     icon: "coin" },
    { lv: 10, kind: "egg",   eggId: "starlight", label: "Starlight Egg", sub: "Mythic Companion!",  icon: "egg" },
    { lv: 11, kind: "coins", amount: 90,  label: "+90 Star Coins",       sub: "Astral Stipend",     icon: "coin" },
    { lv: 12, kind: "spin",  amount: 2,   label: "2x XP Track Claims",   sub: "Double Bonus",       icon: "vault" },
    { lv: 13, kind: "drops", amount: 6,   label: "+6 Water Drops",       sub: "Lush Harvest",       icon: "drop" },
    { lv: 14, kind: "coins", amount: 105, label: "+105 Star Coins",      sub: "Archivist Hoard",    icon: "coin" },
    { lv: 15, kind: "egg",   eggId: "starlight", label: "Starlight Egg", sub: "Celestial Hatch",    icon: "egg" },
    { lv: 16, kind: "coins", amount: 120, label: "+120 Star Coins",      sub: "Sovereign Vault",    icon: "coin" },
    { lv: 17, kind: "spin",  amount: 3,   label: "3x XP Track Claims",   sub: "Triple Bonus",       icon: "vault" },
    { lv: 18, kind: "drops", amount: 8,   label: "+8 Water Drops",       sub: "Greenhouse Surge",   icon: "drop" },
    { lv: 19, kind: "coins", amount: 140, label: "+140 Star Coins",      sub: "Legend Coffers",     icon: "coin" },
    { lv: 20, kind: "jackpot", amount: 250, eggId: "starlight", label: "+250c & Starlight Egg", sub: "Grand Sovereign!", icon: "crown" }
  ];

  /* XP Reward Track Bonus Table */
  var VAULT_TILES = [
    { id: "xp25",    label: "+25 XP",             sub: "Study Spark",    kind: "xp",      amount: 25,  tier: "common" },
    { id: "c30",     label: "+30 Coins",          sub: "Gold Cache",     kind: "coins",   amount: 30,  tier: "common" },
    { id: "drops2",  label: "+2 Water Drops",     sub: "Meadow Dew",     kind: "drops",   amount: 2,   tier: "common" },
    { id: "xp50",    label: "+50 XP",             sub: "Rare Surge",     kind: "xp",      amount: 50,  tier: "rare" },
    { id: "c60",     label: "+60 Coins",          sub: "Scholar Stash",  kind: "coins",   amount: 60,  tier: "rare" },
    { id: "jackpot", label: "GRAND BONUS! +200 XP", sub: "& Starlight Egg", kind: "jackpot", amount: 200, tier: "jackpot" }
  ];

  /* Runtime Handles & Locks (Spam-Click & Leak Prevention) */
  var locks = {
    claim: false,
    bounty: false,
    vaultSpin: false,
    modal: false,
    crit: false
  };
  var timers = { intervals: {}, timeouts: {} };
  var activeModalEl = null;
  var activeCineEl = null;
  var activeCineDone = null;
  var fxCanvas = null;
  var fxCtx = null;
  var fxParticles = [];
  var fxRaf = null;
  var fxLastTs = 0;

  var chamberCanvas = null;
  var chamberCtx = null;
  var chamberStars = [];
  var chamberRaf = null;
  var chamberLastTs = 0;

  var pointer = { x: 0, y: 0, pending: false };
  var hoveredTiltEl = null;
  var counterCache = {};
  var uidCounter = 0;

  /* ------------------------------------------------------------------------
     1. SAFE TIMERS, UTILS & VERSIONED LOCALSTORAGE (`vcs_exp_zone_v2`)
     ------------------------------------------------------------------------ */
  function setManagedInterval(key, fn, ms) {
    if (timers.intervals[key]) clearInterval(timers.intervals[key]);
    timers.intervals[key] = setInterval(fn, ms);
  }

  function clearManagedInterval(key) {
    if (timers.intervals[key]) {
      clearInterval(timers.intervals[key]);
      delete timers.intervals[key];
    }
  }

  function setManagedTimeout(key, fn, ms) {
    if (timers.timeouts[key]) clearTimeout(timers.timeouts[key]);
    timers.timeouts[key] = setTimeout(function () {
      delete timers.timeouts[key];
      fn();
    }, ms);
  }

  function clearAllTimers() {
    Object.keys(timers.intervals).forEach(clearManagedInterval);
    Object.keys(timers.timeouts).forEach(function (k) {
      clearTimeout(timers.timeouts[k]);
      delete timers.timeouts[k];
    });
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isReducedMotion() {
    if (document.body && document.body.classList.contains("is-calm-mode")) return true;
    try {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { return false; }
  }

  function makeDefaultBounties() {
    /* Endowed Progress: pre-seeded at 66% - 85% completion */
    return [
      { id: "b_skill", title: "Complete 1 More Skill Check",    cur: 2,  target: 3,   rewardXp: 35, rewardCoins: 30, kind: "skill",   claimed: false },
      { id: "b_xp",    title: "15 XP Away from Mystery Cache",  cur: 85, target: 100, rewardXp: 40, rewardCoins: 35, kind: "xp",      claimed: false },
      { id: "b_exp",   title: "Answer 1 More EXP Zone Question",cur: 4,  target: 5,   rewardXp: 30, rewardCoins: 25, kind: "exp",     claimed: false }
    ];
  }

  function getBountyDisplayInfo(b) {
    var cur = Math.max(0, Number(b && b.cur) || 0);
    var target = Math.max(1, Number(b && b.target) || 1);
    var pct = Math.min(100, Math.round((cur / target) * 100));
    var rem = Math.max(0, target - cur);
    var ready = cur >= target;
    var labelMap = { skill: "Skill Check Bounty", xp: "XP Mystery Cache", exp: "EXP Zone Bounty" };
    if (ready) {
      return {
        ready: true,
        cur: cur,
        target: target,
        pct: 100,
        rem: 0,
        title: "Completed — Ready to Claim",
        subtitle: labelMap[b.kind] || "Study Goal Complete",
        helper: "Ready to claim!"
      };
    }
    var title;
    var helper;
    if (b.kind === "skill") {
      title = "Complete " + rem + " More Skill " + (rem === 1 ? "Check" : "Checks");
      helper = "Pass " + rem + " more " + (rem === 1 ? "check" : "checks") + " on Skills Hub";
    } else if (b.kind === "xp") {
      title = rem + " XP Away from Mystery Cache";
      helper = "Earn " + rem + " more XP below to complete!";
    } else {
      title = "Answer " + rem + " More EXP Zone " + (rem === 1 ? "Question" : "Questions");
      helper = "Answer " + rem + " more " + (rem === 1 ? "question" : "questions") + " below to complete!";
    }
    return { ready: false, cur: cur, target: target, pct: pct, rem: rem, title: title, subtitle: "", helper: helper };
  }

  function defaultEzState(currentLv) {
    return {
      v: 2,
      comboTier: 1, /* Start endowed at 1.5x Surge so the fuse & overdrive stakes feel live! */
      comboExpiresAt: Date.now() + COMBO_WINDOW_MS,
      claimedPassLevels: [],
      vaultSpins: 1, /* 1 free Welcome XP Reward Track claim + 1 on every Level-Up */
      bounties: makeDefaultBounties(),
      bountyCycle: 0,
      lastCelebratedLevel: currentLv || 1,
      flashExpiresAt: Date.now() + FLASH_WINDOW_MS,
      flashDismissedAt: 0
    };
  }

  function getCoreState() {
    try {
      if (window.VCS_STATE && typeof window.VCS_STATE.getState === "function") {
        return window.VCS_STATE.getState();
      }
    } catch (e) { /* fallback */ }
    return { xp: 0, coins: 0, waterDrops: 0, verifiedSkills: {}, expZone: {} };
  }

  function getRankInfoForLevel(lv, coreState) {
    var safeLv = Math.max(1, Math.min(20, Number(lv) || 1));
    var st = coreState || getCoreState();
    var tier = (window.VCS_STATE && typeof window.VCS_STATE.getRankTier === "function")
      ? window.VCS_STATE.getRankTier(safeLv)
      : RANK_TIERS[0];
    if (!window.VCS_STATE || typeof window.VCS_STATE.getRankTier !== "function") {
      for (var r = 0; r < RANK_TIERS.length; r++) {
        if (safeLv >= RANK_TIERS[r].minLv) tier = RANK_TIERS[r];
      }
    }
    var unifiedName = (window.VCS_STATE && typeof window.VCS_STATE.getRankTitle === "function")
      ? window.VCS_STATE.getRankTitle(safeLv, st)
      : "Trail Scout";
    return Object.assign({}, tier, { name: unifiedName });
  }

  function getRpgProgress(xpVal) {
    var core = getCoreState();
    var xp = Math.max(0, Number(xpVal) || 0);
    if (window.VCS_STATE && typeof window.VCS_STATE.getExplorerProgress === "function") {
      var unified = window.VCS_STATE.getExplorerProgress(Object.assign({}, core, { xp: xp }));
      var frac = unified.nextMin ? Math.max(0.03, Math.min(1, unified.frac)) : 1;
      var rankObj = Object.assign({}, unified.tier || getRankInfoForLevel(unified.level, core), {
        name: unified.title
      });
      return {
        level: unified.level,
        xp: unified.xp,
        curMin: unified.curMin,
        nextMin: unified.nextMin,
        xpToNext: unified.xpToNext,
        frac: frac,
        pct: unified.pct,
        rank: rankObj
      };
    }
    var lv = 1;
    var curMin = 0;
    var nextMin = FALLBACK_LEVEL_XP[1];
    for (var i = 0; i < FALLBACK_LEVEL_XP.length; i++) {
      if (xp >= FALLBACK_LEVEL_XP[i]) {
        lv = i + 1;
        curMin = FALLBACK_LEVEL_XP[i];
        nextMin = FALLBACK_LEVEL_XP[i + 1] || null;
      }
    }
    var f = nextMin ? Math.max(0.03, Math.min(1, (xp - curMin) / Math.max(1, nextMin - curMin))) : 1;
    var xpToNext = nextMin ? Math.max(0, nextMin - xp) : 0;
    return { level: lv, xp: xp, curMin: curMin, nextMin: nextMin, xpToNext: xpToNext, frac: f, pct: Math.round(f * 100), rank: getRankInfoForLevel(lv, core) };
  }

  function loadEzState() {
    var core = getCoreState();
    var curLv = getRpgProgress(core.xp).level;
    var base = defaultEzState(curLv);
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        saveEzState(base);
        return base;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return base;
      var out = {
        v: 2,
        comboTier: Math.max(0, Math.min(3, Number(parsed.comboTier) || 0)),
        comboExpiresAt: Number(parsed.comboExpiresAt) || 0,
        claimedPassLevels: Array.isArray(parsed.claimedPassLevels) ? parsed.claimedPassLevels : [],
        vaultSpins: Math.max(0, Number(parsed.vaultSpins) || 0),
        bounties: Array.isArray(parsed.bounties) && parsed.bounties.length === 3 ? parsed.bounties : makeDefaultBounties(),
        bountyCycle: Number(parsed.bountyCycle) || 0,
        lastCelebratedLevel: Math.max(1, Number(parsed.lastCelebratedLevel) || curLv),
        flashExpiresAt: Number(parsed.flashExpiresAt) || (Date.now() + FLASH_WINDOW_MS),
        flashDismissedAt: Number(parsed.flashDismissedAt) || 0
      };
      return out;
    } catch (e) {
      return base;
    }
  }

  function saveEzState(st) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (e) { /* ignore storage quota errors */ }
  }

  function updateEzState(mutator) {
    var st = loadEzState();
    mutator(st);
    saveEzState(st);
    return st;
  }

  function awardCoreRewards(xpAdd, coinsAdd, dropsAdd, eggId) {
    if (!window.VCS_STATE || typeof window.VCS_STATE.updateState !== "function") return null;
    return window.VCS_STATE.updateState(function (s) {
      if (xpAdd > 0) {
        s.xp = (s.xp || 0) + xpAdd;
        var pet = window.VCS_STATE.getActivePet(s);
        if (pet) pet.xp = (pet.xp || 0) + xpAdd;
      }
      if (coinsAdd > 0) s.coins = (s.coins || 0) + coinsAdd;
      if (dropsAdd > 0) s.waterDrops = (s.waterDrops || 0) + dropsAdd;
      if (eggId) {
        if (!s.eggs) s.eggs = {};
        s.eggs[eggId] = (s.eggs[eggId] || 0) + 1;
      }
    });
  }

  function countClaimables(ez, core) {
    var prog = getRpgProgress(core.xp);
    var passReady = BATTLE_PASS.filter(function (n) {
      return prog.level >= n.lv && ez.claimedPassLevels.indexOf(n.lv) === -1;
    }).length;
    var bountyReady = (ez.bounties || []).filter(function (b) {
      return !b.claimed && b.cur >= b.target;
    }).length;
    return passReady + bountyReady + (ez.vaultSpins || 0);
  }

  /* ------------------------------------------------------------------------
     2. INLINE SVG COLLECTIBLE RANK CRESTS & BATTLE PASS ICONS (PART 2.3)
     ------------------------------------------------------------------------ */
  function renderRankCrestSvg(rankObj, size) {
    var r = rankObj || RANK_TIERS[0];
    var uid = "ezc" + (++uidCounter);
    var s = size || 108;

    var innerEmblem = "";
    if (r.id === "spark") {
      innerEmblem = '<path d="M60 28 L66 50 L86 60 L66 70 L60 92 L54 70 L34 60 L54 50 Z" fill="url(#ez_m_' + uid + ')" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>';
    } else if (r.id === "ember") {
      innerEmblem = '<path d="M60 24 C74 42 82 54 80 70 C78 84 70 92 60 92 C50 92 42 84 40 70 C38 56 46 44 53 35 C53 45 58 48 60 40 Z" fill="url(#ez_m_' + uid + ')" stroke="#0f172a" stroke-width="2.2"/>' +
        '<path d="M60 52 C66 60 68 68 60 80 C52 68 54 60 60 52 Z" fill="#fef9c3"/>';
    } else if (r.id === "arcane") {
      innerEmblem = '<polygon points="60,24 88,60 60,96 32,60" fill="url(#ez_m_' + uid + ')" stroke="#0f172a" stroke-width="2.2"/>' +
        '<circle cx="60" cy="60" r="11" fill="#e0f2fe" stroke="#0f172a" stroke-width="2"/>';
    } else if (r.id === "mythic") {
      innerEmblem = '<path d="M60 22 L70 46 L94 46 L74 62 L82 88 L60 72 L38 88 L46 62 L26 46 L50 46 Z" fill="url(#ez_m_' + uid + ')" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<circle cx="60" cy="58" r="9" fill="#ffffff"/>';
    } else {
      innerEmblem = '<path d="M30 78 L36 40 L50 56 L60 28 L70 56 L84 40 L90 78 Z" fill="url(#ez_m_' + uid + ')" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<rect x="34" y="78" width="52" height="10" rx="4" fill="' + r.c1 + '" stroke="#0f172a" stroke-width="2"/>' +
        '<circle cx="60" cy="52" r="6" fill="#ffffff"/>';
    }

    return (
      '<svg class="ez-crest-svg" viewBox="0 0 120 120" width="' + s + '" height="' + s + '" role="img" aria-label="' + esc(r.name) + ' Rank Crest">' +
        '<defs>' +
          '<linearGradient id="ez_m_' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="' + r.rim + '"/>' +
            '<stop offset="52%" stop-color="' + r.c1 + '"/>' +
            '<stop offset="100%" stop-color="' + r.c2 + '"/>' +
          '</linearGradient>' +
          '<radialGradient id="ez_bg_' + uid + '">' +
            '<stop offset="0%" stop-color="' + r.c1 + '" stop-opacity="0.55"/>' +
            '<stop offset="100%" stop-color="' + r.core + '" stop-opacity="0.96"/>' +
          '</radialGradient>' +
          '<filter id="ez_b_' + uid + '" x="-25%" y="-25%" width="150%" height="150%">' +
            '<feGaussianBlur stdDeviation="2.6" result="g"/>' +
            '<feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge>' +
          '</filter>' +
        '</defs>' +
        /* Rotating Celestial Rune Ring */
        '<g class="ez-rune-ring">' +
          '<circle cx="60" cy="60" r="54" fill="none" stroke="' + r.c1 + '" stroke-width="1.8" stroke-dasharray="9 6" opacity="0.82"/>' +
          '<circle cx="60" cy="60" r="47" fill="none" stroke="' + r.rim + '" stroke-width="1.2" stroke-dasharray="3 8" opacity="0.72"/>' +
          '<circle cx="60" cy="6" r="3" fill="' + r.rim + '"/>' +
          '<circle cx="114" cy="60" r="2.6" fill="' + r.c1 + '"/>' +
          '<circle cx="60" cy="114" r="3" fill="' + r.c2 + '"/>' +
          '<circle cx="6" cy="60" r="2.6" fill="' + r.rim + '"/>' +
        '</g>' +
        /* Medallion Shield Base */
        '<polygon points="60,14 98,35 98,85 60,106 22,85 22,35" fill="url(#ez_bg_' + uid + ')" stroke="' + r.rim + '" stroke-width="2.4" filter="url(#ez_b_' + uid + ')"/>' +
        innerEmblem +
        /* Metallic Sheen Glint */
        '<path class="ez-crest-sheen" d="M38 30 L50 26 L44 38 Z" fill="#ffffff" opacity="0.85"/>' +
      '</svg>'
    );
  }

  function renderNodeIcon(kind) {
    if (kind === "egg") {
      return '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><path d="M14 3 C9 3 6 11 6.5 17 C7 22 10 25 14 25 C18 25 21 22 21.5 17 C22 11 19 3 14 3 Z" fill="#c084fc" stroke="#ffffff" stroke-width="1.6"/><circle cx="11.5" cy="12" r="2.4" fill="#fde047"/><circle cx="16.5" cy="17" r="2.8" fill="#38bdf8"/></svg>';
    }
    if (kind === "drop") {
      return '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><path d="M14 3 C14 3 6.5 11.5 6.5 17 C6.5 21.5 9.8 25 14 25 C18.2 25 21.5 21.5 21.5 17 C21.5 11.5 14 3 14 3 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.6"/></svg>';
    }
    if (kind === "vault") {
      return '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><rect x="4" y="5" width="20" height="18" rx="4" fill="#7c3aed" stroke="#fde047" stroke-width="1.8"/><circle cx="14" cy="14" r="4.5" fill="#fde047"/></svg>';
    }
    if (kind === "crown") {
      return '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><path d="M4 21 L6 9 L11 14 L14 6 L17 14 L22 9 L24 21 Z" fill="#fde047" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    }
    return '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><circle cx="14" cy="14" r="10" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.8"/><path d="M14 7.5 L15.8 11.8 L20.5 12.2 L16.9 15.2 L18 19.8 L14 17.3 L10 19.8 L11.1 15.2 L7.5 12.2 L12.2 11.8 Z" fill="#78350f"/></svg>';
  }

  var PADLOCK_SVG = '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="#fde047" stroke-width="1.8" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.6"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2"/></svg>';

  /* ------------------------------------------------------------------------
     3. HIGH-DPI FULL-VIEWPORT XP ORB & CONFETTI CANVAS (MAX 140 PARTICLES)
     ------------------------------------------------------------------------ */
  function ensureFxCanvas() {
    if (fxCanvas && fxCtx) return true;
    if (!document.body) return false;
    fxCanvas = document.getElementById("ez-fx-canvas");
    if (!fxCanvas) {
      fxCanvas = document.createElement("canvas");
      fxCanvas.id = "ez-fx-canvas";
      fxCanvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(fxCanvas);
    }
    fxCtx = fxCanvas.getContext("2d");
    resizeFxCanvas();
    return Boolean(fxCtx);
  }

  function resizeFxCanvas() {
    if (!fxCanvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    fxCanvas.width = Math.round(window.innerWidth * dpr);
    fxCanvas.height = Math.round(window.innerHeight * dpr);
  }

  function pushFxParticle(p) {
    if (fxParticles.length >= MAX_FX_PARTICLES) fxParticles.shift();
    fxParticles.push(p);
    startFxLoop();
  }

  function stepFxCanvas(ts) {
    if (document.hidden || isReducedMotion()) {
      fxRaf = null;
      if (fxCtx && fxCanvas) fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      fxParticles.length = 0;
      return;
    }
    var dt = fxLastTs ? Math.min(0.05, (ts - fxLastTs) / 1000) : 0.016;
    fxLastTs = ts;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var vw = window.innerWidth;
    var vh = window.innerHeight;

    fxCtx.save();
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fxCtx.clearRect(0, 0, vw, vh);

    for (var i = fxParticles.length - 1; i >= 0; i--) {
      var p = fxParticles[i];
      if (p.delay && p.delay > 0) {
        p.delay -= dt;
        continue;
      }
      p.life += dt;
      var t = p.life / p.maxLife;
      if (t >= 1) {
        if (typeof p.onDone === "function") p.onDone(p);
        fxParticles.splice(i, 1);
        continue;
      }

      if (p.kind === "xpOrb") {
        var u = 1 - t;
        var x = u * u * p.x0 + 2 * u * t * p.cx + t * t * p.x1;
        var y = u * u * p.y0 + 2 * u * t * p.cy + t * t * p.y1;
        fxCtx.save();
        fxCtx.globalCompositeOperation = "lighter";
        var grad = fxCtx.createRadialGradient(x, y, 1, x, y, p.r * 2.4);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.38, p.col1);
        grad.addColorStop(1, "rgba(99,102,241,0)");
        fxCtx.fillStyle = grad;
        fxCtx.beginPath();
        fxCtx.arc(x, y, p.r * 2.4, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      } else if (p.kind === "shockwave") {
        fxCtx.save();
        fxCtx.globalCompositeOperation = "lighter";
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = Math.max(1, 3.4 * (1 - t));
        fxCtx.globalAlpha = (1 - t) * 0.85;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, 8 + t * p.maxR, 0, Math.PI * 2);
        fxCtx.stroke();
        fxCtx.restore();
      } else if (p.kind === "confetti") {
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 420 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
        fxCtx.save();
        fxCtx.translate(p.x, p.y);
        fxCtx.rotate(p.rot);
        fxCtx.globalAlpha = Math.max(0, 1 - t);
        fxCtx.fillStyle = p.color;
        fxCtx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        fxCtx.restore();
      }
    }

    fxCtx.restore();

    if (fxParticles.length > 0) {
      fxRaf = window.requestAnimationFrame(stepFxCanvas);
    } else {
      fxRaf = null;
    }
  }

  function startFxLoop() {
    if (fxRaf || document.hidden || isReducedMotion()) return;
    if (!ensureFxCanvas()) return;
    fxLastTs = 0;
    fxRaf = window.requestAnimationFrame(stepFxCanvas);
  }

  function launchXpOrbs(anchorEl, count) {
    if (isReducedMotion() || !ensureFxCanvas()) return;
    var navExp = document.querySelector('.vcs-dest-tab[data-dest="exp"]');
    var tx = window.innerWidth * 0.5;
    var ty = 34;
    if (navExp) {
      var nr = navExp.getBoundingClientRect();
      if (nr.width > 0) { tx = nr.left + nr.width * 0.5; ty = nr.top + nr.height * 0.5; }
    }
    var sx = window.innerWidth * 0.5;
    var sy = window.innerHeight * 0.62;
    if (anchorEl && typeof anchorEl.getBoundingClientRect === "function") {
      var ar = anchorEl.getBoundingClientRect();
      if (ar.width > 0 && ar.height > 0) { sx = ar.left + ar.width * 0.5; sy = ar.top + ar.height * 0.5; }
    }

    var n = Math.min(10, Math.max(4, count || 7));
    for (var i = 0; i < n; i++) {
      var isLast = i === n - 1;
      pushFxParticle({
        kind: "xpOrb",
        x0: sx + (Math.random() - 0.5) * 44,
        y0: sy + (Math.random() - 0.5) * 26,
        cx: (sx + tx) * 0.5 + (Math.random() - 0.5) * 180,
        cy: Math.min(sy, ty) - 65 - Math.random() * 80,
        x1: tx,
        y1: ty,
        r: 4.5 + Math.random() * 2.6,
        col1: i % 2 === 0 ? "#38bdf8" : "#c084fc",
        delay: i * 0.055,
        life: 0,
        maxLife: 0.72 + i * 0.03,
        onDone: isLast ? function () {
          pushFxParticle({ kind: "shockwave", x: tx, y: ty, maxR: 48, color: "#38bdf8", life: 0, maxLife: 0.45 });
          pushFxParticle({ kind: "shockwave", x: tx, y: ty, maxR: 34, color: "#c084fc", life: 0, maxLife: 0.38 });
          if (navExp) {
            navExp.classList.remove("ez-nav-impact");
            void navExp.offsetWidth;
            navExp.classList.add("ez-nav-impact");
            setTimeout(function () { navExp.classList.remove("ez-nav-impact"); }, 520);
          }
        } : null
      });
    }
  }

  function burstConfetti(cx, cy, count) {
    if (isReducedMotion() || !ensureFxCanvas()) return;
    var x = cx || window.innerWidth * 0.5;
    var y = cy || window.innerHeight * 0.4;
    var cols = ["#38bdf8", "#a855f7", "#fde047", "#f472b6", "#34d399", "#fb923c"];
    var n = Math.min(54, count || 42);
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 120 + Math.random() * 340;
      pushFxParticle({
        kind: "confetti",
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 130,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 14,
        color: cols[i % cols.length],
        life: 0,
        maxLife: 1.0 + Math.random() * 0.75
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. INTERACTIVE CHAMBER STARFIELD & RISING EMBER BACKDROP (PART 2.1)
     ------------------------------------------------------------------------ */
  function stopChamberLoop() {
    if (chamberRaf) {
      window.cancelAnimationFrame(chamberRaf);
      chamberRaf = null;
    }
  }

  function initChamberCanvas(canvasEl) {
    chamberCanvas = canvasEl;
    if (!chamberCanvas) return;
    chamberCtx = chamberCanvas.getContext("2d");
    var rect = chamberCanvas.getBoundingClientRect();
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.max(300, Math.round(rect.width));
    var h = Math.max(260, Math.round(rect.height));
    chamberCanvas.width = Math.round(w * dpr);
    chamberCanvas.height = Math.round(h * dpr);

    if (!chamberStars.length) {
      for (var i = 0; i < 46; i++) {
        chamberStars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1 + Math.random() * 2.2,
          vy: -(8 + Math.random() * 18),
          vx: (Math.random() - 0.5) * 6,
          col: i % 3 === 0 ? "#fde047" : i % 3 === 1 ? "#38bdf8" : "#c084fc",
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    startChamberLoop();
  }

  function stepChamberCanvas(ts) {
    var viewExp = document.getElementById("view-exp");
    if (!chamberCanvas || !chamberCtx || !document.body.contains(chamberCanvas) || document.hidden || (viewExp && viewExp.hidden)) {
      chamberRaf = null;
      return;
    }
    var reduced = isReducedMotion();
    var dt = chamberLastTs ? Math.min(0.05, (ts - chamberLastTs) / 1000) : 0.016;
    chamberLastTs = ts;

    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = chamberCanvas.width / dpr;
    var h = chamberCanvas.height / dpr;
    chamberCtx.save();
    chamberCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    chamberCtx.clearRect(0, 0, w, h);

    for (var i = 0; i < chamberStars.length; i++) {
      var s = chamberStars[i];
      if (!reduced) {
        s.y += s.vy * dt;
        s.x += s.vx * dt;
        s.phase += dt * 2.2;
        if (s.y < -10) { s.y = h + 8; s.x = Math.random() * w; }
        if (s.x < -10) s.x = w + 8;
        if (s.x > w + 10) s.x = -8;
      }
      var alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
      chamberCtx.globalAlpha = alpha;
      chamberCtx.fillStyle = s.col;
      chamberCtx.beginPath();
      chamberCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      chamberCtx.fill();
    }
    chamberCtx.restore();

    if (!reduced) {
      chamberRaf = window.requestAnimationFrame(stepChamberCanvas);
    } else {
      chamberRaf = null;
    }
  }

  function startChamberLoop() {
    if (chamberRaf || !chamberCanvas) return;
    chamberLastTs = 0;
    chamberRaf = window.requestAnimationFrame(stepChamberCanvas);
  }

  /* ------------------------------------------------------------------------
     5. VARIABLE-RATIO CRITICAL XP SURGE (PART 3.1)
     ------------------------------------------------------------------------ */
  function triggerCriticalXpSurge(baseXp, triggerEl, force) {
    if (locks.crit) return false;
    /* Hidden variable-ratio roll (~28% chance unless forced for demo/QA) */
    if (!force && Math.random() > 0.28) return false;

    locks.crit = true;
    var mult = Math.random() < 0.35 ? 3 : 2;
    var bonusXp = Math.max(20, Math.round((baseXp || 25) * (mult - 1)));
    var xpHost = document.querySelector(".ez-plasma-track") || document.getElementById("visitor-progressbar") || triggerEl;

    if (xpHost && !isReducedMotion()) {
      xpHost.classList.add("ez-crit-tension");
    }

    var delayMs = isReducedMotion() ? 60 : 1150;
    setManagedTimeout("critReveal", function () {
      if (xpHost) xpHost.classList.remove("ez-crit-tension");
      awardCoreRewards(bonusXp, 0, 0, null);

      if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.isModalBusy === "function" && window.VCS_NOTIFY.isModalBusy()) {
        locks.crit = false;
        syncAllViews();
        return;
      }

      var pop = document.createElement("div");
      pop.className = "ez-crit-pop";
      pop.setAttribute("role", "status");
      pop.textContent = "BONUS! " + mult + "x SURGE +" + bonusXp + " XP!";
      document.body.appendChild(pop);

      var cleanup = function () {
        if (pop.parentNode) pop.parentNode.removeChild(pop);
        locks.crit = false;
      };
      pop.addEventListener("animationend", cleanup, { once: true });
      setTimeout(cleanup, 1800);

      burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.28, 36);
      if (window.VCS_JUICE && typeof window.VCS_JUICE.playChime === "function") {
        window.VCS_JUICE.playChime("levelup");
      }
      syncAllViews();
    }, delayMs);

    return true;
  }

  /* ------------------------------------------------------------------------
     6. HORIZONTAL XP REWARD TRACK MODAL (PART 3.5)
     ------------------------------------------------------------------------ */
  function closeVaultModal() {
    if (activeModalEl && activeModalEl.parentNode) {
      activeModalEl.parentNode.removeChild(activeModalEl);
    }
    activeModalEl = null;
    locks.modal = false;
    locks.vaultSpin = false;
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock();
    } else if (!activeCineEl && document.body && !document.querySelector(".pa-modal-backdrop")) {
      document.body.style.overflow = "";
    }
    if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.onModalClosed === "function") {
      window.VCS_NOTIFY.onModalClosed("ez-vault-modal");
    }
  }

  function openXpVaultModal() {
    if (locks.modal || activeModalEl) return;
    var ez = loadEzState();
    locks.modal = true;

    /* Build a 42-tile XP Reward Track with featured Grand Bonus tiles */
    var strip = [];
    for (var i = 0; i < 42; i++) {
      var tile = (i === 31 || i === 14) ? VAULT_TILES[5] : VAULT_TILES[i % 5];
      strip.push(tile);
    }

    var backdrop = document.createElement("div");
    backdrop.className = "ez-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "ez-vault-title");

    var tilesHtml = strip.map(function (t, idx) {
      var cls = t.tier === "jackpot" ? "ez-strip-tile--jackpot" : t.tier === "rare" ? "ez-strip-tile--rare" : "";
      return '<div class="ez-strip-tile ' + cls + '" data-ez-tile="' + idx + '">' +
        '<strong>' + esc(t.label) + '</strong><span>' + esc(t.sub) + '</span>' +
      '</div>';
    }).join("");

    backdrop.innerHTML =
      '<div class="ez-modal">' +
        '<button type="button" class="ez-modal-close" aria-label="Close XP Reward Track">&times;</button>' +
        '<span class="ez-rank-kicker">XP Reward Track · Level-Up Bonus</span>' +
        '<h2 id="ez-vault-title" style="margin:0.3rem 0 0.15rem;font-size:1.38rem;">XP Reward Track</h2>' +
        '<p id="ez-vault-sub" style="margin:0;font-size:0.84rem;color:#cbd5e1;">Bonus claims available: <strong id="ez-vault-spins-modal">' + ez.vaultSpins + '</strong> · Featured tile awards <strong>+200 XP &amp; Starlight Egg!</strong></p>' +
        '<div class="ez-strip-viewport">' +
          '<div class="ez-strip-pointer" aria-hidden="true"></div>' +
          '<div class="ez-strip-track" id="ez-strip-track">' + tilesHtml + '</div>' +
        '</div>' +
        '<div id="ez-vault-result" style="min-height:28px;font-size:0.9rem;font-weight:800;color:#fde047;margin-bottom:0.65rem;"></div>' +
        '<div style="display:flex;flex-direction:column;align-items:center;gap:0.35rem;">' +
          '<button type="button" class="ez-cta-primary" id="ez-spin-btn"' + (ez.vaultSpins <= 0 ? ' disabled' : '') + '>' +
            (ez.vaultSpins > 0 ? 'CLAIM TRACK BONUS (' + ez.vaultSpins + ' Free)' : 'Level Up to Earn Bonus Claims!') +
          '</button>' +
          '<button type="button" class="ez-muted-link" id="ez-vault-dismiss">Not now</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock(true);
    } else {
      document.body.style.overflow = "hidden";
    }
    activeModalEl = backdrop;

    var closeBtn = backdrop.querySelector(".ez-modal-close");
    var dismissBtn = backdrop.querySelector("#ez-vault-dismiss");
    var spinBtn = backdrop.querySelector("#ez-spin-btn");
    var trackEl = backdrop.querySelector("#ez-strip-track");
    var resEl = backdrop.querySelector("#ez-vault-result");
    var spinsLbl = backdrop.querySelector("#ez-vault-spins-modal");

    if (closeBtn) closeBtn.addEventListener("click", closeVaultModal);
    if (dismissBtn) dismissBtn.addEventListener("click", closeVaultModal);
    backdrop.addEventListener("click", function (ev) {
      if (ev.target === backdrop && !locks.vaultSpin) closeVaultModal();
    });

    if (spinBtn) {
      spinBtn.addEventListener("click", function () {
        if (locks.vaultSpin) return;
        var cur = loadEzState();
        if ((cur.vaultSpins || 0) <= 0) {
          closeVaultModal();
          jumpToNextQuickCheck();
          return;
        }

        locks.vaultSpin = true;
        spinBtn.disabled = true;
        spinBtn.textContent = "Drawing Bonus...";
        if (resEl) resEl.textContent = "Advancing XP Reward Track...";

        updateEzState(function (s) {
          s.vaultSpins = Math.max(0, (s.vaultSpins || 0) - 1);
        });
        if (spinsLbl) spinsLbl.textContent = String(loadEzState().vaultSpins);

        trackEl.querySelectorAll(".ez-strip-tile.is-winner").forEach(function (t) { t.classList.remove("is-winner"); });
        trackEl.style.transition = "none";
        trackEl.style.transform = "translate3d(0, 0, 0)";
        void trackEl.offsetWidth;

        var tiles = trackEl.querySelectorAll(".ez-strip-tile");
        var hitGrandBonus = Math.random() < 0.14;
        var targetIdx = hitGrandBonus ? 31 : (28 + Math.floor(Math.random() * 3) + (Math.random() < 0.5 ? 0 : 4));
        if (targetIdx === 31 && !hitGrandBonus) targetIdx = 32;
        var vpWidth = trackEl.parentElement ? trackEl.parentElement.clientWidth : 480;
        var centerOffset = vpWidth * 0.5;
        var targetTileEl = tiles[targetIdx];
        /* Always center the pre-determined target tile squarely under the pointer */
        var landingX = targetTileEl ? (targetTileEl.offsetLeft + targetTileEl.offsetWidth * 0.5) : (18 + targetIdx * 132 + 61);
        var translateX = Math.round(centerOffset - landingX);

        var reduced = isReducedMotion();
        var durMs = reduced ? 180 : 3400;
        var settled = false;
        var tickIds = [];

        function clearTicks() {
          tickIds.forEach(function (id) { clearTimeout(id); });
          tickIds = [];
        }

        function settleVaultSpin() {
          if (settled) return;
          settled = true;
          clearTicks();
          if (trackEl) trackEl.removeEventListener("transitionend", onVaultEnd);
          try {
            if (targetTileEl) targetTileEl.classList.add("is-winner");
            var won = strip[targetIdx];
            if (won.kind === "jackpot") {
              awardCoreRewards(200, 50, 0, "starlight");
              if (resEl) resEl.textContent = "★ GRAND BONUS!! +200 XP · +50 Coins · +1 Starlight Egg!";
              burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.42, 54);
            } else if (won.kind === "xp") {
              awardCoreRewards(won.amount, 0, 0, null);
              if (resEl) resEl.textContent = "Bonus Earned! Claimed " + won.label + "!";
            } else if (won.kind === "coins") {
              awardCoreRewards(0, won.amount, 0, null);
              if (resEl) resEl.textContent = "Bonus Earned! Claimed " + won.label + "!";
            } else {
              awardCoreRewards(0, 0, won.amount, null);
              if (resEl) resEl.textContent = "Bonus Earned! Claimed " + won.label + "!";
            }

            if (window.VCS_JUICE && typeof window.VCS_JUICE.playChime === "function") {
              window.VCS_JUICE.playChime(won.kind === "jackpot" ? "levelup" : "open");
            }
          } finally {
            locks.vaultSpin = false;
            var after = loadEzState();
            if (spinsLbl) spinsLbl.textContent = String(after.vaultSpins);
            if (spinBtn && document.body.contains(spinBtn)) {
              spinBtn.disabled = false;
              spinBtn.textContent = after.vaultSpins > 0
                ? "CLAIM AGAIN (" + after.vaultSpins + " Left)"
                : "Earn Another Claim (Jump to Quick Check →)";
            }
            syncAllViews();
          }
        }

        function onVaultEnd(ev) {
          if (ev && ev.target === trackEl && ev.propertyName === "transform") {
            settleVaultSpin();
          }
        }

        try {
          trackEl.addEventListener("transitionend", onVaultEnd);
          trackEl.style.transition = "transform " + durMs + "ms cubic-bezier(0.08, 0.88, 0.14, 1)";
          trackEl.style.transform = "translate3d(" + translateX + "px, 0, 0)";
          if (!reduced && window.VCS_JUICE && typeof window.VCS_JUICE.playChime === "function") {
            for (var tk = 1; tk <= 18; tk++) {
              (function (s) {
                var f = s / 18;
                tickIds.push(setTimeout(function () {
                  if (locks.vaultSpin) window.VCS_JUICE.playChime("tick", { pitch: 0.9 + f * 0.25 });
                }, Math.round(durMs * (1 - Math.pow(1 - f, 2.3)))));
              })(tk);
            }
          }
          setManagedTimeout("vaultDone", settleVaultSpin, durMs + 100);
        } catch (err) {
          settleVaultSpin();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. FULL-SCREEN AAA LEVEL-UP / RANK-UP CINEMATIC (PART 2.4)
     ------------------------------------------------------------------------ */
  function closeLevelUpCinematic() {
    if (activeCineEl && activeCineEl.parentNode) {
      activeCineEl.parentNode.removeChild(activeCineEl);
    }
    activeCineEl = null;
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock();
    } else if (!activeModalEl && document.body && !document.querySelector(".pa-modal-backdrop")) {
      document.body.style.overflow = "";
    }
    var doneCb = activeCineDone;
    activeCineDone = null;
    if (typeof doneCb === "function") {
      try { doneCb(); } catch (e) { /* ignore */ }
    }
    if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.onModalClosed === "function") {
      window.VCS_NOTIFY.onModalClosed("ez-levelup");
    }
  }

  function openLevelUpCinematic(prevLv, newLv, isPreview, onDone) {
    /* Close any duplicate Pet Arena level-up modal cleanly so modals never stack */
    if (window.VCS_PET_ARENA && typeof window.VCS_PET_ARENA.closeAllModals === "function") {
      window.VCS_PET_ARENA.closeAllModals();
    }
    if (activeCineEl) closeLevelUpCinematic();
    activeCineDone = typeof onDone === "function" ? onDone : null;

    var core = getCoreState();
    var oldRank = getRankInfoForLevel(prevLv || 1, core);
    var newRank = getRankInfoForLevel(newLv || 2, core);
    var passReward = BATTLE_PASS.find(function (p) { return p.lv === newLv; });

    var backdrop = document.createElement("div");
    backdrop.id = "ez-cine-backdrop";
    backdrop.className = "ez-cine-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "ez-cine-title");

    backdrop.innerHTML =
      '<div class="ez-cine-rays" aria-hidden="true"></div>' +
      '<div class="ez-cine-card">' +
        '<button type="button" class="ez-modal-close" aria-label="Close Level Up Cinematic">&times;</button>' +
        '<span class="ez-rank-kicker" id="ez-cine-kicker">' + (isPreview ? "Rank Ascension Preview" : "Level Up · Rank Forged!") + '</span>' +
        '<h2 id="ez-cine-title" style="margin:0.35rem 0 0.2rem;font-size:1.68rem;">Level ' + newLv + ' · ' + esc(newRank.name) + '</h2>' +
        '<div class="ez-cine-stage">' +
          '<div class="ez-cine-crest" id="ez-cine-crest">' + renderRankCrestSvg(oldRank, 122) + '</div>' +
          '<div class="ez-cine-flash" id="ez-cine-flash" aria-hidden="true"></div>' +
        '</div>' +
        '<p id="ez-cine-desc" style="margin:0 0 0.95rem;font-size:0.9rem;color:#e2e8f0;line-height:1.45;">' +
          (isPreview
            ? 'Shattering previous tier crest and forging ' + esc(newRank.name) + '!'
            : 'Unlocked <strong>+1 Free XP Reward Track Claim</strong>' + (passReward ? ' &amp; Mastery Track Tier ' + newLv + ' (' + esc(passReward.label) + ')!' : '!')) +
        '</p>' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.55rem;">' +
          '<button type="button" class="ez-cta-primary" id="ez-cine-claim" style="flex:1 1 180px;">CLAIM &amp; CONTINUE</button>' +
          '<button type="button" class="ez-cta-primary ez-cta-trophy" id="ez-cine-trophy" style="flex:1 1 160px;background:linear-gradient(135deg,#7c3aed,#4f46e5);border-color:#a78bfa;">🏆 View Trophy Room</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock(true);
    } else {
      document.body.style.overflow = "hidden";
    }
    activeCineEl = backdrop;

    var crestEl = backdrop.querySelector("#ez-cine-crest");
    var flashEl = backdrop.querySelector("#ez-cine-flash");
    var closeBtn = backdrop.querySelector(".ez-modal-close");
    var claimBtn = backdrop.querySelector("#ez-cine-claim");
    var trophyBtn = backdrop.querySelector("#ez-cine-trophy");

    var doClose = function () { closeLevelUpCinematic(); };
    if (closeBtn) closeBtn.addEventListener("click", doClose);
    if (claimBtn) claimBtn.addEventListener("click", doClose);
    if (trophyBtn) {
      trophyBtn.addEventListener("click", function () {
        closeLevelUpCinematic();
        if (window.VCS_SHELL && typeof window.VCS_SHELL.openTrophyRoom === "function") {
          window.VCS_SHELL.openTrophyRoom("trophies");
        } else if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.open === "function") {
          window.VCS_STATS_AWARDS.open("trophies");
        }
      });
    }
    backdrop.addEventListener("click", function (ev) { if (ev.target === backdrop) doClose(); });

    if (isReducedMotion()) {
      if (crestEl) crestEl.innerHTML = renderRankCrestSvg(newRank, 128);
      return;
    }

    /* Shatter old crest -> White-gold flash -> Forge new crest + Physics Confetti */
    setManagedTimeout("cineShatter", function () {
      if (crestEl) crestEl.classList.add("is-shattering");
    }, 180);

    setManagedTimeout("cineForge", function () {
      if (flashEl) flashEl.classList.add("is-flashing");
      if (crestEl) {
        crestEl.className = "ez-cine-crest is-forging";
        crestEl.innerHTML = renderRankCrestSvg(newRank, 128);
      }
      burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.42, 54);
      if (window.VCS_JUICE && typeof window.VCS_JUICE.playChime === "function") {
        window.VCS_JUICE.playChime("levelup");
      }
    }, 820);
  }

  /* ------------------------------------------------------------------------
     8. NAVIGATION JUMP, TOP-NAV SALIENCE BADGE & STUDY BONUS TOAST
     ------------------------------------------------------------------------ */
  function jumpToNextQuickCheck() {
    if (window.VCS_SKILLS_BRIDGE && typeof window.VCS_SKILLS_BRIDGE.openNextSkill === "function") {
      window.VCS_SKILLS_BRIDGE.openNextSkill();
      return;
    }
    window.location.href = "index.html?jump=next";
  }

  function syncTopNavSalience() {
    var navExp = document.querySelector('.vcs-dest-tab[data-dest="exp"]');
    if (!navExp) return;
    navExp.classList.add("ez-nav-enhanced");

    if (!navExp.querySelector(".ez-nav-shimmer-clip")) {
      var clip = document.createElement("span");
      clip.className = "ez-nav-shimmer-clip";
      clip.setAttribute("aria-hidden", "true");
      navExp.appendChild(clip);
    }

    var ez = loadEzState();
    var core = getCoreState();
    var count = countClaimables(ez, core);
    var badge = navExp.querySelector(".ez-nav-badge");
    if (count > 0) {
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "ez-nav-badge";
        badge.setAttribute("aria-label", count + " EXP Zone rewards ready to claim");
        navExp.appendChild(badge);
      }
      badge.textContent = count > 9 ? "9+" : String(count);
      navExp.title = count === 1 ? "1 EXP Zone reward ready to claim" : count + " EXP Zone rewards ready to claim";
    } else {
      if (badge) badge.remove();
      navExp.title = "EXP Zone — Thoughtful Streak Focus Arena & Reward Track";
    }
  }

  function maybeShowFlashToast() {
    /* Periodically show a subtle study bonus reminder on Skills Hub (deduplicated with Pet Arena) */
    if (document.getElementById("view-exp") && !document.getElementById("view-exp").hidden) return;
    if (document.querySelector(".ez-flash-toast, .pa-toast")) return;
    var ez = loadEzState();
    if (Date.now() - (ez.flashDismissedAt || 0) < 3 * 60 * 1000) return;

    setManagedTimeout("flashToast", function () {
      if (document.hidden || document.querySelector(".ez-flash-toast, .pa-toast")) return;
      if (window.VCS_NOTIFY && window.VCS_NOTIFY.isDedupeSuppressed("ambient-nudge-toast")) return;

      var renderFlashToast = function (done) {
        if (document.hidden || document.querySelector(".ez-flash-toast, .pa-toast")) {
          if (done) done();
          return false;
        }
        var st = loadEzState();
        var rem = Math.max(60000, (st.flashExpiresAt || (Date.now() + FLASH_WINDOW_MS)) - Date.now());
        if (rem <= 60000) {
          rem = FLASH_WINDOW_MS;
          updateEzState(function (s) { s.flashExpiresAt = Date.now() + FLASH_WINDOW_MS; });
        }
        var toast = document.createElement("aside");
        toast.className = "ez-flash-toast";
        toast.setAttribute("role", "status");
        toast.innerHTML =
          '<div class="ez-flash-toast-top">' +
            '<span class="ez-flash-pill">STUDY BONUS READY</span>' +
            '<span class="ez-flash-timer" id="ez-flash-clock">04:59</span>' +
          '</div>' +
          '<div style="font-size:0.84rem;font-weight:700;line-height:1.38;">Your <strong>EXP Zone Reward Track</strong> has unclaimed study bonuses &amp; an active multiplier!</div>' +
          '<div class="ez-flash-actions">' +
            '<a class="ez-cta-primary ez-cta-sm" href="pets.html?tab=exp" id="ez-flash-enter">Enter EXP Zone &rarr;</a>' +
            '<button type="button" class="ez-muted-link" id="ez-flash-dismiss">Not now</button>' +
          '</div>';

        document.body.appendChild(toast);
        var removeToast = function () {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
          if (done) done();
        };
        var enterLink = toast.querySelector("#ez-flash-enter");
        if (enterLink) {
          enterLink.addEventListener("click", function (ev) {
            if (window.VCS_PETS_ROUTER && typeof window.VCS_PETS_ROUTER.navigate === "function") {
              ev.preventDefault();
              removeToast();
              window.VCS_PETS_ROUTER.navigate("exp", { history: "push" });
            }
          });
        }
        var dismiss = toast.querySelector("#ez-flash-dismiss");
        if (dismiss) {
          dismiss.addEventListener("click", function () {
            updateEzState(function (s) { s.flashDismissedAt = Date.now(); });
            if (window.VCS_NOTIFY) window.VCS_NOTIFY.markAmbientDismissed("ambient-nudge-toast");
            removeToast();
          });
        }
        return true;
      };

      if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.enqueueToast === "function") {
        window.VCS_NOTIFY.enqueueToast({
          id: "ez-flash-toast",
          dedupeKey: "ambient-nudge-toast",
          priority: 15,
          show: renderFlashToast,
          hide: function () {
            var existing = document.querySelector(".ez-flash-toast");
            if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
          }
        });
      } else {
        renderFlashToast();
      }
    }, 35000);
  }

  /* ------------------------------------------------------------------------
     9. RENDER AAA ARCANE RPG COMMAND CENTER INSIDE `#view-exp` (PART 2 & 3)
     ------------------------------------------------------------------------ */
  function animateOdometer(el, key, targetNum, prefix, suffix) {
    if (!el) return;
    var prev = counterCache[key];
    counterCache[key] = targetNum;
    if (typeof prev !== "number" || prev === targetNum || isReducedMotion()) {
      el.textContent = (prefix || "") + targetNum + (suffix || "");
      return;
    }
    var start = performance.now();
    var dur = 420;
    function frame(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (prefix || "") + Math.round(prev + (targetNum - prev) * eased) + (suffix || "");
      if (p < 1) window.requestAnimationFrame(frame);
    }
    window.requestAnimationFrame(frame);
  }

  function renderCommandCenter() {
    var viewExp = document.getElementById("view-exp");
    if (!viewExp || viewExp.hidden) {
      stopChamberLoop();
      return;
    }

    var host = document.getElementById("ez-command-center-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "ez-command-center-host";
      viewExp.insertBefore(host, viewExp.firstChild);
    }

    var core = getCoreState();
    var ez = loadEzState();
    var prog = getRpgProgress(core.xp);
    var verifiedCount = Object.keys(core.verifiedSkills || {}).length;
    var totalSkills = (window.VCS_SKILLS_DATA && window.VCS_SKILLS_DATA.skills && window.VCS_SKILLS_DATA.skills.length) || 72;

    var comboObj = COMBO_TIERS[ez.comboTier] || COMBO_TIERS[0];
    var remMs = Math.max(0, (ez.comboExpiresAt || 0) - Date.now());
    if (ez.comboTier > 0 && remMs <= 0) {
      ez = updateEzState(function (s) {
        s.comboTier = Math.max(0, s.comboTier - 1);
        s.comboExpiresAt = s.comboTier > 0 ? (Date.now() + COMBO_WINDOW_MS) : 0;
      });
      comboObj = COMBO_TIERS[ez.comboTier];
      remMs = Math.max(0, (ez.comboExpiresAt || 0) - Date.now());
    }
    var fuseFrac = ez.comboTier > 0 ? Math.max(0.02, Math.min(1, remMs / COMBO_WINDOW_MS)) : 0;
    var isDanger = ez.comboTier > 0 && remMs > 0 && remMs <= DANGER_WINDOW_MS;
    var mm = String(Math.floor(remMs / 60000)).padStart(2, "0");
    var ss = String(Math.floor((remMs % 60000) / 1000)).padStart(2, "0");

    /* Bubbles HTML inside Liquid-Plasma XP Bar */
    var bubblesHtml = "";
    for (var b = 0; b < 7; b++) {
      bubblesHtml += '<span class="ez-bubble" style="--ez-bx:' + (10 + b * 12) + '%;--ez-bs:' + (4 + (b % 3)) + 'px;--ez-bd:' + (1.5 + (b % 3) * 0.45) + 's;--ez-bl:-' + (b * 0.3) + 's;"></span>';
    }

    /* Crackling Electric SVG Sparks when XP >= 80% */
    var sparksHtml =
      '<svg class="ez-spark-bolt" style="--ez-sx:76%;--ez-sd:0s;" viewBox="0 0 16 20" aria-hidden="true"><polyline points="9,1 3,10 8,10 6,19 13,9 8,9" fill="none" stroke="#fef08a" stroke-width="2" stroke-linejoin="round"/></svg>' +
      '<svg class="ez-spark-bolt" style="--ez-sx:86%;--ez-sd:0.25s;" viewBox="0 0 16 20" aria-hidden="true"><polyline points="9,1 3,10 8,10 6,19 13,9 8,9" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linejoin="round"/></svg>' +
      '<svg class="ez-spark-bolt" style="--ez-sx:92%;--ez-sd:0.45s;" viewBox="0 0 16 20" aria-hidden="true"><polyline points="9,1 3,10 8,10 6,19 13,9 8,9" fill="none" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/></svg>';

    /* 20-Tier Mastery Battle Pass Nodes */
    var nextShown = 0;
    var passHtml = BATTLE_PASS.map(function (node) {
      var claimed = ez.claimedPassLevels.indexOf(node.lv) !== -1;
      var unlocked = prog.level >= node.lv;
      var claimable = unlocked && !claimed;
      var isNext = !unlocked && nextShown < 3;
      if (isNext) nextShown += 1;

      var cls = "ez-pass-node ez-tilt";
      if (claimed) cls += " is-claimed";
      else if (claimable) cls += " is-claimable ez-holo-foil";
      else if (isNext) cls += " is-next-unlock ez-holo-foil";
      else cls += " is-locked";

      var beacon = claimable
        ? '<span class="ez-pass-beacon ez-pass-beacon--claim">READY!</span>'
        : isNext
        ? '<span class="ez-pass-beacon">NEXT UNLOCK</span>'
        : "";

      var cta = claimed
        ? '<span style="font-size:0.7rem;font-weight:800;color:#6ee7b7;">&#10003; Claimed</span>'
        : claimable
        ? '<button type="button" class="ez-cta-primary ez-cta-sm" data-ez-claim-pass="' + node.lv + '" style="width:100%;">CLAIM</button>'
        : '<span class="ez-pass-sub">Lv. ' + node.lv + ' Required</span>';

      return (
        '<div class="' + cls + '">' +
          beacon +
          '<span class="ez-pass-lv">TIER ' + node.lv + '</span>' +
          '<div class="ez-pass-icon">' +
            renderNodeIcon(node.icon) +
            (!unlocked ? '<span class="ez-padlock-shimmer" aria-hidden="true">' + PADLOCK_SVG + '</span>' : '') +
          '</div>' +
          '<div class="ez-pass-reward">' + esc(node.label) + '</div>' +
          '<div class="ez-pass-sub">' + esc(node.sub) + '</div>' +
          cta +
        '</div>'
      );
    }).join("");

    /* 3 Active Study Bounties with dynamic completion/progress titles & aligned footers */
    var bountiesHtml = (ez.bounties || []).map(function (b) {
      var info = getBountyDisplayInfo(b);
      return (
        '<div class="ez-bounty-card' + (info.ready ? ' is-ready ez-holo-foil' : '') + '">' +
          '<div class="ez-bounty-head">' +
            '<span>' + info.cur + ' / ' + info.target + ' (' + info.pct + '%)</span>' +
            '<span>+' + b.rewardXp + ' XP · +' + b.rewardCoins + 'c</span>' +
          '</div>' +
          '<div class="ez-bounty-name">' + esc(info.title) + '</div>' +
          (info.subtitle ? '<div class="ez-bounty-sub">' + esc(info.subtitle) + '</div>' : '') +
          '<div class="ez-bounty-footer">' +
            '<div class="ez-zeig-bar" aria-label="' + info.pct + '% complete">' +
              '<div class="ez-zeig-filled" style="width:' + info.pct + '%;"></div>' +
              (info.pct < 100 ? '<div class="ez-zeig-gap" aria-hidden="true"></div>' : '') +
            '</div>' +
            (info.ready
              ? '<button type="button" class="ez-cta-primary ez-cta-sm" data-ez-claim-bounty="' + esc(b.id) + '">CLAIM BOUNTY</button>'
              : (b.kind === "skill"
                ? '<button type="button" class="ez-cta-primary ez-cta-arcane ez-cta-sm" data-ez-jump-check="1">Finish on Skills Hub &rarr;</button>'
                : '<span class="ez-bounty-hint">' + esc(info.helper) + '</span>')) +
          '</div>' +
        '</div>'
      );
    }).join("");

    host.innerHTML =
      '<section class="ez-chamber" id="ez-command-chamber" aria-label="Arcane RPG EXP Command Center">' +
        '<canvas class="ez-chamber-canvas" id="ez-chamber-canvas" aria-hidden="true"></canvas>' +
        '<div class="ez-chamber-inner">' +
          /* TOP HERO COMMAND ROW */
          '<div class="ez-hero-grid">' +
            /* Collectible Rank Crest Card */
            '<div class="ez-glass-card ez-rank-card ez-tilt ez-holo-foil">' +
              '<span class="ez-rank-kicker">' + esc(prog.rank.tag) + '</span>' +
              '<div class="ez-crest-wrap">' + renderRankCrestSvg(prog.rank, 108) + '</div>' +
              '<h2 class="ez-rank-title">' + esc(prog.rank.name) + '</h2>' +
              '<div class="ez-rank-sub">Lv. ' + prog.level + ' Arcane Progression</div>' +
              '<button type="button" class="ez-cta-primary ez-cta-arcane ez-cta-sm" id="ez-preview-cine-btn" style="width:100%;">Preview Rank-Up Cinematic</button>' +
            '</div>' +

            /* Right Stack: Liquid-Plasma XP Bar + Live Combo Overdrive Fuse */
            '<div class="ez-right-stack">' +
              '<div class="ez-glass-card">' +
                '<div class="ez-xp-header">' +
                  '<div class="ez-xp-title">' +
                    '<span class="ez-lv-chip" id="ez-odo-lv">Lv. ' + prog.level + '</span>' +
                    '<span>Arcane Plasma Mastery</span>' +
                  '</div>' +
                  '<div class="ez-xp-nums">' +
                    '<span id="ez-odo-xp">' + prog.xp + ' XP</span>' +
                    '<span style="color:#7dd3fc;">' + (prog.nextMin ? (prog.xpToNext + ' XP to Lv. ' + (prog.level + 1)) : 'MAX RANK') + '</span>' +
                  '</div>' +
                '</div>' +
                '<div class="ez-plasma-track' + (prog.pct >= 80 ? ' is-supercharged' : '') + '" id="ez-plasma-track" style="--ez-xp-frac:' + prog.frac.toFixed(4) + ';">' +
                  '<div class="ez-plasma-fill"><div class="ez-plasma-flow"></div></div>' +
                  '<div class="ez-plasma-bubbles" aria-hidden="true">' + bubblesHtml + '</div>' +
                  '<div class="ez-plasma-edge-wrap"><span class="ez-plasma-edge" id="ez-plasma-edge"></span></div>' +
                  '<div class="ez-plasma-sparks" aria-hidden="true">' + sparksHtml + '</div>' +
                '</div>' +
                '<div class="ez-xp-metrics-row">' +
                  '<div class="ez-metric-tile"><span>Total Explorer XP</span><strong id="ez-metric-xp">' + prog.xp + '</strong></div>' +
                  '<div class="ez-metric-tile"><span>Skills Mastered</span><strong id="ez-metric-mastery">' + verifiedCount + '/' + totalSkills + '</strong></div>' +
                  '<div class="ez-metric-tile"><span>Star Coins</span><strong id="ez-metric-coins">' + (core.coins || 0) + '</strong></div>' +
                '</div>' +
              '</div>' +

              /* Live Combo Multiplier & Draining Plasma Fuse */
              '<div class="ez-glass-card ez-combo-card' + (isDanger ? ' ez-fuse--danger' : '') + '" id="ez-combo-card" style="--ez-fuse-frac:' + fuseFrac.toFixed(4) + ';">' +
                '<div class="ez-combo-top">' +
                  '<span class="ez-combo-pill' + (comboObj.overdrive ? ' is-overdrive' : '') + '" id="ez-combo-pill">' + esc(comboObj.label) + '</span>' +
                  '<span class="ez-fuse-clock" id="ez-fuse-clock">' + (ez.comboTier > 0 ? ('Fuse: ' + mm + ':' + ss + ' left') : 'Complete 1 Check to Ignite 1.5x!') + '</span>' +
                '</div>' +
                '<div class="ez-fuse-track"><div class="ez-fuse-fill" id="ez-fuse-fill"></div></div>' +
                '<div class="ez-fuse-warn">' +
                  '<span id="ez-fuse-msg">' + (isDanger
                    ? (comboObj.label + ' DECAYING — Pass 1 Quick Check or EXP question to lock it in!')
                    : 'Every accurate check escalates your multiplier up to 3.0x OVERDRIVE and resets the fuse.') + '</span>' +
                  '<button type="button" class="ez-cta-primary ez-cta-sm" data-ez-jump-check="1">Jump to Quick Check &rarr;</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          /* MASTERY REWARD TRACK (LV 1-20) */
          '<div class="ez-glass-card">' +
            '<div class="ez-section-head">' +
              '<div>' +
                '<h3 class="ez-section-title">Mastery Reward Track (Levels 1–20)</h3>' +
                '<div class="ez-section-sub">Unlock Coins, Mystery Eggs, Water Drops &amp; XP Reward Track Claims as you level up!</div>' +
              '</div>' +
              '<span class="ez-lv-chip">' + ez.claimedPassLevels.length + ' / 20 Claimed</span>' +
            '</div>' +
            '<div class="ez-pass-scroll" id="ez-pass-scroll">' + passHtml + '</div>' +
          '</div>' +

          /* ACTIVE ARCANE BOUNTIES + XP REWARD TRACK */
          '<div class="ez-lower-grid">' +
            '<div class="ez-glass-card">' +
              '<div class="ez-section-head">' +
                '<div>' +
                  '<h3 class="ez-section-title">Active Arcane Bounties</h3>' +
                  '<div class="ez-section-sub">Complete these active study goals to claim bonus XP, Star Coins, and Water Drops!</div>' +
                '</div>' +
              '</div>' +
              '<div class="ez-bounty-list">' + bountiesHtml + '</div>' +
            '</div>' +

            '<div class="ez-glass-card ez-vault-card ez-holo-foil">' +
              '<div>' +
                '<div class="ez-section-head" style="margin-bottom:0.35rem;">' +
                  '<h3 class="ez-section-title">XP Reward Track</h3>' +
                  '<span class="ez-vault-spin-badge" id="ez-vault-spin-count">' + ez.vaultSpins + ' Free ' + (ez.vaultSpins === 1 ? 'Claim' : 'Claims') + '</span>' +
                '</div>' +
                '<p style="margin:0;font-size:0.8rem;color:#e2e8f0;line-height:1.42;">Every Level-Up awards a free Reward Track Claim with a chance at the gleaming <strong>Grand Bonus: +200 XP &amp; Starlight Egg</strong>!</p>' +
              '</div>' +
              '<div style="display:flex;flex-direction:column;gap:0.35rem;">' +
                '<button type="button" class="ez-cta-primary" id="ez-open-vault-btn" style="width:100%;">OPEN XP REWARD TRACK (' + ez.vaultSpins + ')</button>' +
                '<button type="button" class="ez-muted-link" id="ez-test-crit-btn">Jump to Next Quick Check &rarr;</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';

    /* Align white-hot plasma leading edge cleanly */
    var track = document.getElementById("ez-plasma-track");
    var edge = document.getElementById("ez-plasma-edge");
    if (track && edge) {
      var tw = track.clientWidth || 300;
      edge.style.setProperty("--ez-edge-px", Math.max(8, Math.round(tw * prog.frac)) + "px");
    }

    /* Smooth rolling odometers */
    animateOdometer(document.getElementById("ez-metric-xp"), "ezXp", prog.xp, "", "");
    animateOdometer(document.getElementById("ez-metric-coins"), "ezCoins", core.coins || 0, "", "");
    animateOdometer(document.getElementById("ez-odo-xp"), "ezHeaderXp", prog.xp, "", " XP");

    /* Start interactive starfield/ember backdrop */
    initChamberCanvas(document.getElementById("ez-chamber-canvas"));

    /* Wire Command Center Interactions */
    wireCommandCenterEvents(host);
  }

  function wireCommandCenterEvents(host) {
    if (!host || host._ezDelegated) return;
    host._ezDelegated = true;

    host.addEventListener("click", function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
      if (!btn || !host.contains(btn) || btn.disabled) return;

      /* 1. Battle Pass Claims (Locked against spam-click with try/finally) */
      if (btn.hasAttribute("data-ez-claim-pass")) {
        if (locks.claim) return;
        var lv = Number(btn.getAttribute("data-ez-claim-pass"));
        var node = BATTLE_PASS.find(function (n) { return n.lv === lv; });
        if (!node) return;
        var core = getCoreState();
        if (getRpgProgress(core.xp).level < lv) return;
        var ez = loadEzState();
        if (ez.claimedPassLevels.indexOf(lv) !== -1) return;

        locks.claim = true;
        btn.disabled = true;
        try {
          updateEzState(function (s) {
            if (s.claimedPassLevels.indexOf(lv) === -1) s.claimedPassLevels.push(lv);
            if (node.kind === "spin") s.vaultSpins = (s.vaultSpins || 0) + (node.amount || 1);
          });

          if (node.kind === "coins") awardCoreRewards(0, node.amount, 0, null);
          else if (node.kind === "drops") awardCoreRewards(0, 0, node.amount, null);
          else if (node.kind === "egg") awardCoreRewards(0, 0, 0, node.eggId);
          else if (node.kind === "jackpot") awardCoreRewards(0, node.amount, 0, node.eggId);

          if (window.VCS_JUICE && typeof window.VCS_JUICE.celebrate === "function") {
            window.VCS_JUICE.celebrate(btn, "Claimed Tier " + lv + ": " + node.label + "!");
          }
          burstConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 30);
          triggerCriticalXpSurge(30, btn, false);
        } finally {
          setTimeout(function () {
            locks.claim = false;
            syncAllViews();
          }, 320);
        }
        return;
      }

      /* 2. Bounty Claims (Locked against spam-click with try/finally) */
      if (btn.hasAttribute("data-ez-claim-bounty")) {
        if (locks.bounty) return;
        var bid = btn.getAttribute("data-ez-claim-bounty");
        var ezB = loadEzState();
        var bounty = (ezB.bounties || []).find(function (b) { return b.id === bid; });
        if (!bounty || bounty.cur < bounty.target) return;

        locks.bounty = true;
        btn.disabled = true;
        try {
          awardCoreRewards(bounty.rewardXp, bounty.rewardCoins, 1, null);

          /* Immediately replace with a fresh endowed-progress bounty (66%-85% full) */
          updateEzState(function (s) {
            s.bountyCycle = (s.bountyCycle || 0) + 1;
            var idx = s.bounties.findIndex(function (x) { return x.id === bid; });
            if (idx !== -1) {
              if (bounty.kind === "skill") {
                s.bounties[idx] = { id: "b_skill_" + s.bountyCycle, title: "Verify 1 More Skill Card", cur: 2, target: 3, rewardXp: 35, rewardCoins: 30, kind: "skill", claimed: false };
              } else if (bounty.kind === "xp") {
                s.bounties[idx] = { id: "b_xp_" + s.bountyCycle, title: "20 XP Away from Arcane Stash", cur: 80, target: 100, rewardXp: 45, rewardCoins: 35, kind: "xp", claimed: false };
              } else {
                s.bounties[idx] = { id: "b_exp_" + s.bountyCycle, title: "Answer 1 More EXP Question", cur: 4, target: 5, rewardXp: 30, rewardCoins: 25, kind: "exp", claimed: false };
              }
            }
          });

          if (window.VCS_JUICE && typeof window.VCS_JUICE.celebrate === "function") {
            window.VCS_JUICE.celebrate(btn, "Bounty Claimed! +" + bounty.rewardXp + " XP · +" + bounty.rewardCoins + "c!");
          }
          triggerCriticalXpSurge(bounty.rewardXp, btn, false);
        } finally {
          setTimeout(function () {
            locks.bounty = false;
            syncAllViews();
          }, 320);
        }
        return;
      }

      /* 3. XP Reward Track Spinner */
      if (btn.id === "ez-open-vault-btn") {
        openXpVaultModal();
        return;
      }

      /* 4. Preview Rank-Up Cinematic */
      if (btn.id === "ez-preview-cine-btn") {
        var lvNow = getRpgProgress(getCoreState().xp).level;
        openLevelUpCinematic(lvNow, Math.min(20, lvNow + 1), true);
        return;
      }

      /* 5. Frictionless Jump Buttons */
      if (btn.id === "ez-test-crit-btn" || btn.hasAttribute("data-ez-jump-check")) {
        jumpToNextQuickCheck();
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. LIVE TICKING FUSE CLOCK, POINTER SPOTLIGHT & 3D TILT
     ------------------------------------------------------------------------ */
  function startLiveClock() {
    setManagedInterval("ezClock", function () {
      var ez = loadEzState();
      var now = Date.now();

      /* Update Overdrive Combo Fuse if mounted */
      var card = document.getElementById("ez-combo-card");
      if (card) {
        var rem = Math.max(0, (ez.comboExpiresAt || 0) - now);
        if (ez.comboTier > 0 && rem <= 0) {
          ez = updateEzState(function (s) {
            s.comboTier = Math.max(0, s.comboTier - 1);
            s.comboExpiresAt = s.comboTier > 0 ? (now + COMBO_WINDOW_MS) : 0;
          });
          rem = Math.max(0, (ez.comboExpiresAt || 0) - now);
        }
        var frac = ez.comboTier > 0 ? Math.max(0.02, Math.min(1, rem / COMBO_WINDOW_MS)) : 0;
        var danger = ez.comboTier > 0 && rem > 0 && rem <= DANGER_WINDOW_MS;
        var comboObj = COMBO_TIERS[ez.comboTier] || COMBO_TIERS[0];
        var mm = String(Math.floor(rem / 60000)).padStart(2, "0");
        var ss = String(Math.floor((rem % 60000) / 1000)).padStart(2, "0");

        card.style.setProperty("--ez-fuse-frac", frac.toFixed(4));
        card.classList.toggle("ez-fuse--danger", danger);
        var clk = document.getElementById("ez-fuse-clock");
        if (clk) clk.textContent = ez.comboTier > 0 ? ("Fuse: " + mm + ":" + ss + " left") : "Complete 1 Check to Ignite 1.5x!";
        var pill = document.getElementById("ez-combo-pill");
        if (pill) {
          pill.textContent = comboObj.label;
          pill.classList.toggle("is-overdrive", comboObj.overdrive);
        }
        var msg = document.getElementById("ez-fuse-msg");
        if (msg && danger) {
          msg.textContent = comboObj.label + " DECAYING — Pass 1 Quick Check or EXP question to lock it in!";
        }
      }

      /* Update Flash Toast Countdown if visible */
      var flashClk = document.getElementById("ez-flash-clock");
      if (flashClk) {
        var fRem = Math.max(0, (ez.flashExpiresAt || now) - now);
        var fm = String(Math.floor(fRem / 60000)).padStart(2, "0");
        var fs = String(Math.floor((fRem % 60000) / 1000)).padStart(2, "0");
        flashClk.textContent = fm + ":" + fs;
      }
    }, 1000);
  }

  function processPointerFrame() {
    pointer.pending = false;
    if (isReducedMotion()) return;
    var el = document.elementFromPoint(pointer.x, pointer.y);
    if (!el || !el.closest) return;

    var glass = el.closest(".ez-glass-card");
    if (glass) {
      var gr = glass.getBoundingClientRect();
      glass.style.setProperty("--ez-mx", Math.round(pointer.x - gr.left) + "px");
      glass.style.setProperty("--ez-my", Math.round(pointer.y - gr.top) + "px");
    }

    var tilt = el.closest(".ez-tilt");
    if (hoveredTiltEl && hoveredTiltEl !== tilt) {
      hoveredTiltEl.classList.remove("ez-tilting");
      hoveredTiltEl.style.transform = "";
    }
    hoveredTiltEl = tilt;
    if (tilt) {
      var tr = tilt.getBoundingClientRect();
      if (tr.width > 0 && tr.height > 0) {
        var nx = Math.max(-1, Math.min(1, ((pointer.x - tr.left) / tr.width) * 2 - 1));
        var ny = Math.max(-1, Math.min(1, ((pointer.y - tr.top) / tr.height) * 2 - 1));
        tilt.classList.add("ez-tilting");
        tilt.style.transform = "perspective(1000px) rotateX(" + (-ny * 6.5).toFixed(2) + "deg) rotateY(" + (nx * 7.5).toFixed(2) + "deg) translate3d(0, -2px, 0)";
      }
    }
  }

  /* ------------------------------------------------------------------------
     11. NON-DESTRUCTIVE EVENT HOOKS (QUICK CHECK, EXP PASS, LEVEL-UP)
     ------------------------------------------------------------------------ */
  function advanceProgressOnLearn(kind, xpEarned, anchorEl) {
    var prevState = loadEzState();
    var core = getCoreState();
    var newLv = getRpgProgress(core.xp).level;
    var prevLv = prevState.lastCelebratedLevel || 1;
    var leveledUp = newLv > prevLv;

    updateEzState(function (s) {
      /* Escalate Combo Multiplier & Reset 10-min Draining Fuse */
      s.comboTier = Math.min(3, (s.comboTier || 0) + 1);
      s.comboExpiresAt = Date.now() + COMBO_WINDOW_MS;

      /* Advance matching Bounties */
      (s.bounties || []).forEach(function (b) {
        if (b.kind === kind) b.cur = Math.min(b.target, (b.cur || 0) + 1);
        if (b.kind === "xp") b.cur = Math.min(b.target, (b.cur || 0) + Math.max(15, xpEarned || 25));
      });

      /* Grant +1 Free XP Vault Spin per Level-Up */
      if (leveledUp) {
        s.vaultSpins = (s.vaultSpins || 0) + (newLv - prevLv);
        s.lastCelebratedLevel = newLv;
      }
    });

    /* Reserve top-priority modal slot synchronously before async notifications drain */
    if (leveledUp && window.VCS_NOTIFY && typeof window.VCS_NOTIFY.reserveModal === "function") {
      window.VCS_NOTIFY.reserveModal("ez-levelup", 2500);
    }

    /* Launch Glowing Cyan/Violet XP Orbs into top-nav EXP Zone button! */
    launchXpOrbs(anchorEl, 7);

    /* Variable-Ratio CRITICAL XP SURGE roll (skip visual pop if Level-Up modal is incoming) */
    if (!leveledUp) {
      triggerCriticalXpSurge(xpEarned || 25, anchorEl, false);
    }

    /* Full-Screen Level-Up / Rank-Up Cinematic (Priority 1 in VCS_NOTIFY queue) */
    if (leveledUp) {
      if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.enqueueModal === "function") {
        window.VCS_NOTIFY.enqueueModal({
          id: "ez-levelup",
          priority: 100,
          delayMs: 260,
          show: function (done) {
            return openLevelUpCinematic(prevLv, newLv, false, done);
          }
        });
      } else {
        setManagedTimeout("ezLevelCine", function () {
          openLevelUpCinematic(prevLv, newLv, false);
        }, 550);
      }
    }

    syncAllViews();
  }

  function syncAllViews() {
    syncTopNavSalience();
    renderCommandCenter();
  }

  function syncVisibilityPause() {
    if (!document.body) return;
    document.body.classList.toggle("ez-paused", Boolean(document.hidden));
    if (document.hidden) {
      stopChamberLoop();
    } else {
      startChamberLoop();
      if (fxParticles.length) startFxLoop();
    }
  }

  function init() {
    syncAllViews();
    startLiveClock();
    maybeShowFlashToast();

    window.addEventListener("vcs:quickcheck-pass", function (ev) {
      var d = (ev && ev.detail) || {};
      advanceProgressOnLearn("skill", d.xp || 35, d.anchorEl);
    });

    window.addEventListener("vcs:exp-pass", function (ev) {
      var d = (ev && ev.detail) || {};
      advanceProgressOnLearn("exp", d.xp || 20, d.anchorEl);
    });

    document.addEventListener("vcs:statechange", function () {
      setTimeout(syncAllViews, 35);
    });

    window.addEventListener("pointermove", function (ev) {
      if (ev.pointerType && ev.pointerType !== "mouse") return;
      pointer.x = ev.clientX;
      pointer.y = ev.clientY;
      if (!pointer.pending) {
        pointer.pending = true;
        window.requestAnimationFrame(processPointerFrame);
      }
    }, { passive: true });

    window.addEventListener("resize", function () {
      resizeFxCanvas();
      var cc = document.getElementById("ez-chamber-canvas");
      if (cc) initChamberCanvas(cc);
    }, { passive: true });

    document.addEventListener("visibilitychange", syncVisibilityPause);
    window.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        if (activeCineEl) closeLevelUpCinematic();
        else if (activeModalEl && !locks.vaultSpin) closeVaultModal();
      }
    });
    window.addEventListener("beforeunload", function () {
      clearAllTimers();
      stopChamberLoop();
      if (fxRaf) window.cancelAnimationFrame(fxRaf);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    setTimeout(init, 25);
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    RANK_TIERS: RANK_TIERS,
    BATTLE_PASS: BATTLE_PASS,
    loadState: loadEzState,
    getRpgProgress: getRpgProgress,
    renderRankCrestSvg: renderRankCrestSvg,
    launchXpOrbs: launchXpOrbs,
    triggerCriticalXpSurge: triggerCriticalXpSurge,
    openXpVaultModal: openXpVaultModal,
    openLevelUpCinematic: openLevelUpCinematic,
    closeAllModals: function () { closeVaultModal(); closeLevelUpCinematic(); },
    refresh: syncAllViews
  };
})();
