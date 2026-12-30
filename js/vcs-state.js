/* ==========================================================================
   VCS SHARED STATE ARCHITECTURE, MIGRATION, LOCAL DATES & SALTED CHECKSUM
   Single source of truth across index.html, pets.html, Training Missions & Scholar Mode.
   - Atomic updateState(mutatorFn) always reads fresh localStorage before writing
   - schemaVersion: 3 with automatic backwards-compatible v1/v2 migration
   - Cross-tab synchronization via window 'storage' events
   - Local-timezone YYYY-MM-DD and ISO week utilities (never UTC toISOString())
   - Pure JS salted FNV-1a 32-bit checksum for VCS-SAVE-... codes & .vcs files
   - Paid Peer Gauntlets capped at 2 unique hashes per local day
   - Automatic window.speechSynthesis.cancel() cleanup on unload / tab switch
   ========================================================================== */
window.VCS_STATE = (function () {
  "use strict";

  var SCHEMA_VERSION = 3;
  var ACTIVE_ID_KEY = "vcswill_active_id_v3";
  var PROFILE_PREFIX = "vcswill_profile_v3_";
  var DIRECTORY_KEY = "vcswill_pet_directory_v1";
  var PREFS_KEY = "vcswill_prefs_v3";

  /* Legacy v1/v2 keys checked during automatic migration */
  var LEGACY_KEYS = {
    hubVerified: "vcswill_hub_verified_v1",
    hubCoins: "vcswill_hub_coins_v1",
    visitorXp: "vcswill_visitor_xp_v1",
    visitorAreas: "vcswill_visitor_areas_v1",
    petV3: "vcswill_pet_v3",
    petIdPrefix: "vcswill_pet_id_",
    sound: "vcswill_sound_v1",
    calm: "vcswill_calm_mode_v1"
  };

  var CHECKSUM_SALT = "VCS-COMMONS-2026-F9A2#SALT!";
  var FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
  var FORTY_EIGHT_HOURS_MS = 48 * 60 * 60 * 1000;

  var LEGACY_SPECIES_MAP = {
    kitsune: "lumifox",
    sphinx: "otter",
    quetzal: "turtle",
    griffin: "owlgriffin",
    thunderbird: "maplesprite",
    wyrm: "lynx"
  };

  /* Single Source of Truth: 20-Level Explorer & RPG Progression Table */
  var EXPLORER_LEVELS = [
    { level: 1,  minXp: 0,    defaultTitle: "Trail Scout" },
    { level: 2,  minXp: 50,   defaultTitle: "Compass Apprentice" },
    { level: 3,  minXp: 130,  defaultTitle: "Terrain Reader" },
    { level: 4,  minXp: 240,  defaultTitle: "Mapmaker" },
    { level: 5,  minXp: 380,  defaultTitle: "Horizon Guide" },
    { level: 6,  minXp: 550,  defaultTitle: "Border Analyst" },
    { level: 7,  minXp: 760,  defaultTitle: "Atlas Architect" },
    { level: 8,  minXp: 1000, defaultTitle: "Master Cartographer" },
    { level: 9,  minXp: 1300, defaultTitle: "World Navigator" },
    { level: 10, minXp: 1650, defaultTitle: "Grand Cartographer" },
    { level: 11, minXp: 2050, defaultTitle: "Starlight Pathfinder" },
    { level: 12, minXp: 2480, defaultTitle: "Continental Scholar" },
    { level: 13, minXp: 2940, defaultTitle: "Meridian Keeper" },
    { level: 14, minXp: 3430, defaultTitle: "Expedition Laureate" },
    { level: 15, minXp: 3950, defaultTitle: "Summit Wayfinder" },
    { level: 16, minXp: 4500, defaultTitle: "Celestial Surveyor" },
    { level: 17, minXp: 5080, defaultTitle: "Global Chronicler" },
    { level: 18, minXp: 5690, defaultTitle: "Astral Navigator" },
    { level: 19, minXp: 6330, defaultTitle: "Commons Luminary" },
    { level: 20, minXp: 7000, defaultTitle: "Grand Sovereign" }
  ];

  /* 5 Medallion Visual Tiers (palette + crest badge tier; display name always comes from getRankTitle) */
  var RANK_TIERS = [
    { id: "spark",     minLv: 1,  tag: "Tier I · Initiate",   c1: "#34d399", c2: "#fde047", rim: "#a7f3d0", core: "#065f46" },
    { id: "ember",     minLv: 3,  tag: "Tier II · Vanguard",  c1: "#fb923c", c2: "#ef4444", rim: "#fde68a", core: "#7c2d12" },
    { id: "arcane",    minLv: 5,  tag: "Tier III · Adept",    c1: "#38bdf8", c2: "#6366f1", rim: "#bae6fd", core: "#1e3a8a" },
    { id: "mythic",    minLv: 7,  tag: "Tier IV · Master",    c1: "#c084fc", c2: "#ec4899", rim: "#f5d0fe", core: "#581c87" },
    { id: "sovereign", minLv: 9,  tag: "Tier V · Ascendant",  c1: "#fde047", c2: "#a855f7", rim: "#ffffff", core: "#3b0764" }
  ];

  var ARCHETYPES = {
    cartographer: {
      id: "cartographer",
      name: "Cartographer",
      subtitle: "Explorer",
      crestColor: "#0d7a5f",
      ranks: [
        "Trail Scout", "Compass Apprentice", "Terrain Reader", "Mapmaker", "Horizon Guide",
        "Border Analyst", "Atlas Architect", "Master Cartographer", "World Navigator", "Grand Cartographer",
        "Starlight Pathfinder", "Continental Scholar", "Meridian Keeper", "Expedition Laureate", "Summit Wayfinder",
        "Celestial Surveyor", "Global Chronicler", "Astral Navigator", "Commons Luminary", "Grand Sovereign"
      ]
    },
    archivist: {
      id: "archivist",
      name: "Archivist",
      subtitle: "Investigator",
      crestColor: "#9a6324",
      ranks: [
        "Page Seeker", "Source Clerk", "Document Sleuth", "Primary Keeper", "Chronicle Curator",
        "Footnote Master", "Archive Fellow", "Chief Archivist", "Memory Keeper", "Grand Archivist",
        "Codex Warden", "Manuscript Sage", "Registry Scholar", "Annals Keeper", "Vault Historian",
        "Royal Chronicler", "Timeless Scribe", "Imperial Curator", "Commons Historian", "Grand Sovereign"
      ]
    },
    rhetorician: {
      id: "rhetorician",
      name: "Rhetorician",
      subtitle: "Debater",
      crestColor: "#c84b31",
      ranks: [
        "Voice Starter", "Claim Builder", "Bridge Crafter", "Seminar Speaker", "Thesis Weaver",
        "Counterclaim Ace", "Harkness Leader", "Master Rhetorician", "Eloquent Scholar", "Grand Orator",
        "Forum Advocate", "Dialectics Fellow", "Civic Persuader", "Assembly Steward", "Laureate Speaker",
        "Summit Debater", "Statesman Scribe", "Voice of Reason", "Commons Orator", "Grand Sovereign"
      ]
    },
    truthseeker: {
      id: "truthseeker",
      name: "Truth-Seeker",
      subtitle: "Analyst",
      crestColor: "#2b54a8",
      ranks: [
        "Clue Spotter", "Bias Watch", "Logic Tester", "Fallacy Hunter", "Evidence Auditor",
        "Systems Thinker", "Lens Synthesist", "Master Truth-Seeker", "Clarity Sentinel", "Grand Analyst",
        "Inquiry Fellow", "Method Strategist", "Proof Architect", "Pattern Sage", "Epistemic Guide",
        "Synthesis Master", "Beacon of Inquiry", "High Investigator", "Commons Polymath", "Grand Sovereign"
      ]
    }
  };

  var IDENTITY_TITLES = [
    { minSkills: 0,  id: "newcomer",       label: "Commons Learner" },
    { minSkills: 5,  id: "source-sleuth",  label: "Source Detective" },
    { minSkills: 10, id: "thesis-arch",    label: "Thesis Architect" },
    { minSkills: 15, id: "fallacy-hunter", label: "Fallacy Hunter" },
    { minSkills: 20, id: "evidence-smith", label: "Evidence Weaver" },
    { minSkills: 25, id: "civic-envoy",    label: "Civic Strategist" },
    { minSkills: 30, id: "master-arch",    label: "Master Archivist" },
    { minSkills: 40, id: "lens-weaver",    label: "Critical Lens Weaver" },
    { minSkills: 50, id: "systems-sage",   label: "Systems Sage" },
    { minSkills: 60, id: "vcs-laureate",   label: "VCS Polymath" },
    { minSkills: 72, id: "commons-legend", label: "72-Skill Grandmaster" }
  ];

  /* ------------------------------------------------------------------------
     1. LOCAL-TIMEZONE DATE & ISO WEEK UTILITIES (NEVER UTC toISOString())
     ------------------------------------------------------------------------ */
  function getLocalDateKey(offsetDays, baseDate) {
    var d = baseDate ? new Date(baseDate.getTime()) : new Date();
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function getLocalIsoWeek(baseDate) {
    var d = baseDate ? new Date(baseDate.getTime()) : new Date();
    var localMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var dayNum = localMidnight.getDay() || 7; // Mon=1 .. Sun=7
    localMidnight.setDate(localMidnight.getDate() + 4 - dayNum);
    var yearStart = new Date(localMidnight.getFullYear(), 0, 1);
    var weekNo = Math.ceil((((localMidnight - yearStart) / 86400000) + 1) / 7);
    return {
      year: localMidnight.getFullYear(),
      week: weekNo,
      key: localMidnight.getFullYear() + "-W" + String(weekNo).padStart(2, "0")
    };
  }

  function getTimeUntilLocalMidnight() {
    var now = new Date();
    var tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    var ms = Math.max(0, tomorrow.getTime() - now.getTime());
    var totalMin = Math.floor(ms / 60000);
    var hours = Math.floor(totalMin / 60);
    var mins = totalMin % 60;
    var secs = Math.floor((ms % 60000) / 1000);
    return {
      ms: ms,
      hours: hours,
      mins: mins,
      secs: secs,
      hhmm: String(hours).padStart(2, "0") + ":" + String(mins).padStart(2, "0"),
      hhmmss: String(hours).padStart(2, "0") + ":" + String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0")
    };
  }

  function getTimeUntilNextMonday() {
    var now = new Date();
    var day = now.getDay(); // 0=Sun, 1=Mon ... 6=Sat
    var daysUntilMon = day === 0 ? 1 : (8 - day);
    var nextMon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilMon, 0, 0, 0, 0);
    var ms = Math.max(0, nextMon.getTime() - now.getTime());
    var days = Math.floor(ms / 86400000);
    var hours = Math.floor((ms % 86400000) / 3600000);
    return {
      ms: ms,
      days: days,
      hours: hours,
      label: days + "d " + hours + "h"
    };
  }

  /* Deterministic hash (pure JS FNV-1a 32-bit) for seeds & checksums */
  function fnv1a32(str) {
    var h = 0x811c9dc5;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0);
  }

  function fnv1aHex(str, salt) {
    var val = fnv1a32((salt || "") + "|" + String(str || ""));
    return val.toString(16).padStart(8, "0");
  }

  /* ------------------------------------------------------------------------
     2. SAFE SPEECH SYNTHESIS CLEANUP
     ------------------------------------------------------------------------ */
  function stopSpeech() {
    try {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (e) { /* ignore */ }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("beforeunload", stopSpeech);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopSpeech();
    });
  }

  /* ------------------------------------------------------------------------
     3. NORMALIZE STUDENT ID & DEFAULT STATE SCHEMA (schemaVersion: 3)
     ------------------------------------------------------------------------ */
  function normalizeStudentId(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "")
      .slice(0, 24);
  }

  function getActiveStudentId() {
    try {
      var id = normalizeStudentId(localStorage.getItem(ACTIVE_ID_KEY) || "");
      return id || "guest";
    } catch (e) {
      return "guest";
    }
  }

  function setActiveStudentId(rawId, displayLabel) {
    var norm = normalizeStudentId(rawId);
    if (!norm || norm.length < 2) return null;
    try {
      var prevId = getActiveStudentId();
      var hadExisting = Boolean(localStorage.getItem(PROFILE_PREFIX + norm));
      /* If switching from guest to a real ID that has no save yet, carry over guest progress */
      if (prevId === "guest" && norm !== "guest" && !hadExisting) {
        var guestRaw = localStorage.getItem(PROFILE_PREFIX + "guest");
        if (guestRaw) {
          var guestParsed = migrateSave(JSON.parse(guestRaw));
          guestParsed.studentId = norm;
          guestParsed.studentDisplay = (displayLabel || rawId || norm).trim().slice(0, 24);
          localStorage.setItem(PROFILE_PREFIX + norm, JSON.stringify(guestParsed));
        }
      }
      localStorage.setItem(ACTIVE_ID_KEY, norm);
    } catch (e) { /* ignore */ }

    var st = updateState(function (s) {
      s.studentId = norm;
      s.studentDisplay = (displayLabel || rawId || norm).trim().slice(0, 24);
    });
    updateDirectory(norm, st.studentDisplay, st);
    return st;
  }

  function makeStarterPet(speciesId, name) {
    var sp = speciesId || "lumifox";
    return {
      id: "pet_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      species: sp,
      name: (name || "Lumi").trim().slice(0, 18),
      rarity: "common",
      xp: 0,
      bond: 0,
      care: {
        hunger: 85,
        clean: 90,
        happiness: 90,
        lastTickAt: Date.now()
      },
      cosmetics: {
        cardFx: "none",
        frame: "classic",
        aura: "soft",
        backdrop: "vermont-meadow",
        headgear: "none"
      },
      evolutionBranch: "auto",
      hatchedAt: Date.now()
    };
  }

  function createEmptyFarm() {
    var tiles = [];
    for (var i = 0; i < 9; i++) {
      tiles.push({
        index: i,
        cropId: null,
        stage: 0, // 0=empty, 1=seed, 2=sprout (1 drop from ripe!), 3=ripe
        plantedAt: 0,
        lastWateredAt: 0
      });
    }
    return {
      tiles: tiles,
      seeds: {
        sunberry: 2,
        wheat: 1,
        mooncarrot: 0,
        maple: 0,
        starfruit: 0,
        honeycrisp: 0
      },
      pantry: {},
      upgrades: [],
      placedProps: [],
      ownedProps: ["hammock"],
      harvestCount: 0,
      sessionStreak: 0,
      playCoinsEarnedThisCycle: false,
      urgentBuyer: null,
      skyMood: "day"
    };
  }

  function createDefaultState(studentId, displayLabel) {
    var today = getLocalDateKey(0);
    var starter = makeStarterPet("lumifox", "Lumi");
    return {
      schemaVersion: SCHEMA_VERSION,
      studentId: studentId || "guest",
      studentDisplay: displayLabel || (studentId && studentId !== "guest" ? studentId : "Student"),
      gradeFilter: "6",
      scholarMode: false,
      dyslexiaFont: false,
      nuzlockeMode: false,
      onboardingDone: false,
      hasBackedUp: false,
      archetype: "cartographer",
      equippedTitle: "newcomer",
      xp: 0,
      coins: 40,
      waterDrops: 2,
      streakFreezeShields: 0,
      verifiedSkills: {},   // { skillId: true }
      verifiedAt: {},       // { skillId: timestampMs }
      polishedToday: {},    // { skillId: "YYYY-MM-DD" }
      constellations: {},   // { constellationId: { completedAt: ms } }
      seenQuestions: {},    // { skillId: [qIdx, ...] }
      streak: {
        days: 0,
        lastActiveDate: "",
        todaySkills: 0,
        todayQuizAnswers: 0,
        todayDate: today,
        lastFreezeAwardedAt: 0
      },
      dailyLogin: {
        lastClaimDate: "",
        cycleDay: 1
      },
      dailyQuests: {
        date: today,
        progress: { skills2: 0, exp3: 0, pet5: 0, harvest1: 0 },
        claimed: { skills2: false, exp3: false, pet5: false, harvest1: false }
      },
      missionStats: {
        date: today,
        streak: 0,
        bestStreak: 0,
        sprintCount: 0,
        sprintCorrect: 0,
        sprintXp: 0,
        sprintCoins: 0,
        sprintDrops: 0,
        blitzTimer: false,
        totalCorrect: 0,
        gradeFilter: "all",
        domainFilter: "all"
      },
      pets: [starter],
      activePetId: starter.id,
      petpedia: { lumifox: { unlocked: true, rarities: ["common"] } },
      incubator: {
        eggId: null,
        warmth: 0,
        target: 5
      },
      eggs: {},             // { meadow: 0, river: 0, starlight: 0 }
      eggShards: 0,
      farm: createEmptyFarm(),
      ownedCosmetics: {
        cardFx: ["none"],
        frames: ["classic"],
        auras: ["soft"],
        backdrops: ["vermont-meadow"],
        headgear: ["none"],
        crests: ["crest-starter"]
      },
      equippedCrest: "crest-starter",
      bossesDefeated: {},   // { bossId: { count, heroic, defeatedAt } }
      bossRelics: [],
      badges: [],
      discoveryNotes: [],
      gauntletsPaid: {},    // { "YYYY-MM-DD": ["hash1", "hash2"] }
      migrationNotes: [],
      updatedAt: Date.now()
    };
  }

  /* ------------------------------------------------------------------------
     4. BACKWARDS-COMPATIBLE SAVE MIGRATION (v1 / v2 -> schemaVersion: 3)
     Converts legacy Stardust (1 = 3 Coins) and BP (1 = 2 Coins),
     preserves every verified skill, coin, XP, pet, and badge.
     ------------------------------------------------------------------------ */
  function mapLegacySpecies(id) {
    if (!id) return "lumifox";
    if (LEGACY_SPECIES_MAP[id]) return LEGACY_SPECIES_MAP[id];
    var valid = ["lumifox", "otter", "turtle", "owlgriffin", "maplesprite", "lynx"];
    return valid.indexOf(id) !== -1 ? id : "lumifox";
  }

  function migrateSave(raw, fallbackId) {
    var base = createDefaultState(fallbackId || "guest");
    if (!raw || typeof raw !== "object") return base;

    var out = JSON.parse(JSON.stringify(base));
    out.schemaVersion = SCHEMA_VERSION;

    if (raw.studentId) out.studentId = normalizeStudentId(raw.studentId) || out.studentId;
    if (raw.studentDisplay) out.studentDisplay = String(raw.studentDisplay).slice(0, 24);
    if (raw.gradeFilter && ["all", "6", "8", "9", "11-12"].indexOf(raw.gradeFilter) !== -1) {
      out.gradeFilter = raw.gradeFilter;
    } else if (raw.gradeBand === "9-12") {
      out.gradeFilter = "9";
    }

    out.scholarMode = Boolean(raw.scholarMode);
    out.dyslexiaFont = Boolean(raw.dyslexiaFont);
    out.nuzlockeMode = Boolean(raw.nuzlockeMode);
    out.onboardingDone = Boolean(raw.onboardingDone || raw.schemaVersion >= 3 || (Array.isArray(raw.pets) && raw.pets.length > 0 && raw.version === 3));
    out.hasBackedUp = Boolean(raw.hasBackedUp);
    if (raw.archetype && ARCHETYPES[raw.archetype]) out.archetype = raw.archetype;
    if (raw.equippedTitle) out.equippedTitle = String(raw.equippedTitle);
    if (raw.equippedCrest) out.equippedCrest = String(raw.equippedCrest);

    /* Preserve XP & Coins */
    var xpVal = typeof raw.xp === "number" ? raw.xp : 0;
    var coinsVal = typeof raw.coins === "number" ? raw.coins : base.coins;

    /* Legacy Stardust (1 = 3 Coins) and BP (1 = 2 Coins) conversion */
    var migratedStardust = 0;
    var migratedBp = 0;
    if (raw.tokens && typeof raw.tokens === "object") {
      migratedStardust = Math.max(0, Number(raw.tokens.stardust) || 0);
      migratedBp = Math.max(0, Number(raw.tokens.bp) || 0);
    }
    if (typeof raw.stardust === "number" && raw.stardust > 0) migratedStardust += raw.stardust;
    if (typeof raw.bp === "number" && raw.bp > 0) migratedBp += raw.bp;

    var bonusFromLegacy = (migratedStardust * 3) + (migratedBp * 2);
    if (bonusFromLegacy > 0) {
      coinsVal += bonusFromLegacy;
      out.migrationNotes.push(
        "Converted " + migratedStardust + " Stardust & " + migratedBp + " BP into +" + bonusFromLegacy + " Star Coins!"
      );
    }

    out.coins = Math.max(0, Math.round(coinsVal));
    out.waterDrops = typeof raw.waterDrops === "number" ? Math.max(0, Math.round(raw.waterDrops)) : base.waterDrops;
    out.streakFreezeShields = typeof raw.streakFreezeShields === "number"
      ? Math.min(2, Math.max(0, raw.streakFreezeShields))
      : Math.min(2, Math.max(0, Number(raw.shields) || 0));

    /* Verified skills & verifiedAt timestamps */
    var nowMs = Date.now();
    if (raw.verifiedSkills && typeof raw.verifiedSkills === "object" && !Array.isArray(raw.verifiedSkills)) {
      Object.keys(raw.verifiedSkills).forEach(function (k) {
        if (raw.verifiedSkills[k]) out.verifiedSkills[k] = true;
      });
    } else if (Array.isArray(raw.verifiedSkills)) {
      raw.verifiedSkills.forEach(function (k) { if (k) out.verifiedSkills[k] = true; });
    }
    if (raw.verifiedAt && typeof raw.verifiedAt === "object") {
      Object.keys(raw.verifiedAt).forEach(function (k) {
        if (typeof raw.verifiedAt[k] === "number") out.verifiedAt[k] = raw.verifiedAt[k];
      });
    }
    /* Ensure every verified skill has a timestamp */
    Object.keys(out.verifiedSkills).forEach(function (k) {
      if (!out.verifiedAt[k]) out.verifiedAt[k] = nowMs;
    });

    if (raw.polishedToday && typeof raw.polishedToday === "object") out.polishedToday = Object.assign({}, raw.polishedToday);
    if (raw.constellations && typeof raw.constellations === "object") out.constellations = Object.assign({}, raw.constellations);
    if (raw.seenQuestions && typeof raw.seenQuestions === "object") out.seenQuestions = Object.assign({}, raw.seenQuestions);

    /* Streak migration */
    if (raw.streak && typeof raw.streak === "object") {
      out.streak = Object.assign({}, out.streak, raw.streak);
    } else if (raw.daily && typeof raw.daily.visitStreak === "number") {
      out.streak.days = Math.max(0, raw.daily.visitStreak);
      out.streak.lastActiveDate = raw.daily.lastVisitDate || "";
    }

    if (raw.dailyLogin && typeof raw.dailyLogin === "object") {
      out.dailyLogin = Object.assign({}, out.dailyLogin, raw.dailyLogin);
    } else if (raw.daily) {
      out.dailyLogin.lastClaimDate = raw.daily.lastClaimDate || "";
      out.dailyLogin.cycleDay = raw.daily.cycleDay || 1;
    }

    if (raw.dailyQuests && typeof raw.dailyQuests === "object" && raw.dailyQuests.date === getLocalDateKey(0)) {
      out.dailyQuests = {
        date: raw.dailyQuests.date,
        progress: Object.assign({}, out.dailyQuests.progress, raw.dailyQuests.progress || {}),
        claimed: Object.assign({}, out.dailyQuests.claimed, raw.dailyQuests.claimed || {})
      };
    }

    if (raw.missionStats && typeof raw.missionStats === "object") {
      out.missionStats = Object.assign({}, out.missionStats, raw.missionStats);
    }

    /* Pets & Petpedia migration */
    if (Array.isArray(raw.pets) && raw.pets.length > 0) {
      out.pets = raw.pets.map(function (p) {
        var sp = mapLegacySpecies(p.species);
        var petXp = Math.max(0, Number(p.xp) || 0);
        if (petXp > xpVal) xpVal = petXp;
        var care = p.care || {};
        return {
          id: p.id || ("pet_" + nowMs + "_" + Math.floor(Math.random() * 9999)),
          species: sp,
          name: (p.name || "Lumi").trim().slice(0, 18),
          rarity: p.rarity || (p.shiny ? "mythic" : "common"),
          xp: petXp,
          bond: Math.max(0, Number(p.bond) || 0),
          care: {
            hunger: typeof care.hunger === "number" ? care.hunger : (typeof care.fullness === "number" ? care.fullness : 85),
            clean: typeof care.clean === "number" ? care.clean : (typeof care.cleanliness === "number" ? care.cleanliness : 90),
            happiness: typeof care.happiness === "number" ? care.happiness : (typeof care.mood === "number" ? care.mood : 90),
            lastTickAt: care.lastTickAt || nowMs
          },
          cosmetics: Object.assign({
            cardFx: "none",
            frame: "classic",
            aura: "soft",
            backdrop: "vermont-meadow",
            headgear: "none"
          }, p.cosmetics || {}),
          evolutionBranch: p.evolutionBranch || "auto",
          hatchedAt: p.hatchedAt || nowMs
        };
      });
      out.activePetId = raw.activePetId && out.pets.some(function (x) { return x.id === raw.activePetId; })
        ? raw.activePetId
        : out.pets[0].id;
    }

    out.xp = Math.max(0, Math.round(xpVal));

    /* Petpedia */
    out.petpedia = (raw.petpedia && typeof raw.petpedia === "object") ? Object.assign({}, raw.petpedia) : {};
    out.pets.forEach(function (p) {
      if (!out.petpedia[p.species]) {
        out.petpedia[p.species] = { unlocked: true, rarities: [p.rarity || "common"] };
      } else {
        out.petpedia[p.species].unlocked = true;
        if (!Array.isArray(out.petpedia[p.species].rarities)) out.petpedia[p.species].rarities = [];
        if (out.petpedia[p.species].rarities.indexOf(p.rarity || "common") === -1) {
          out.petpedia[p.species].rarities.push(p.rarity || "common");
        }
      }
    });

    /* Eggs & Incubator */
    if (raw.incubator && typeof raw.incubator === "object") {
      out.incubator = Object.assign({ eggId: null, warmth: 0, target: 5 }, raw.incubator);
    } else if (raw.egg && typeof raw.egg === "object") {
      out.incubator = {
        eggId: "meadow",
        warmth: Math.min(5, Number(raw.egg.steps) || 0),
        target: 5
      };
    }
    if (raw.eggs && typeof raw.eggs === "object") {
      out.eggs = Object.assign({}, raw.eggs);
    }
    out.eggShards = Math.max(0, Number(raw.eggShards) || 0);

    /* Farm migration (ensure all 9 tiles exist) */
    if (raw.farm && typeof raw.farm === "object" && Array.isArray(raw.farm.tiles)) {
      var defFarm = createEmptyFarm();
      out.farm = Object.assign(defFarm, raw.farm);
      out.farm.seeds = Object.assign(createEmptyFarm().seeds, raw.farm.seeds || {});
      out.farm.pantry = Object.assign({}, raw.farm.pantry || {});
      out.farm.upgrades = Array.isArray(raw.farm.upgrades) ? raw.farm.upgrades.slice() : [];
      out.farm.placedProps = Array.isArray(raw.farm.placedProps) ? raw.farm.placedProps.slice(0, 2) : [];
      out.farm.ownedProps = Array.isArray(raw.farm.ownedProps) && raw.farm.ownedProps.length ? raw.farm.ownedProps.slice() : ["hammock"];
      if (["day", "golden", "dusk"].indexOf(out.farm.skyMood) === -1) out.farm.skyMood = "day";
      while (out.farm.tiles.length < 9) {
        out.farm.tiles.push({ index: out.farm.tiles.length, cropId: null, stage: 0, plantedAt: 0, lastWateredAt: 0 });
      }
    }

    /* Cosmetics */
    var rawCosm = raw.ownedCosmetics || raw.owned;
    if (rawCosm && typeof rawCosm === "object") {
      Object.keys(out.ownedCosmetics).forEach(function (cat) {
        if (Array.isArray(rawCosm[cat])) {
          var merged = out.ownedCosmetics[cat].slice();
          rawCosm[cat].forEach(function (item) {
            if (merged.indexOf(item) === -1) merged.push(item);
          });
          out.ownedCosmetics[cat] = merged;
        }
      });
    }

    if (raw.bossesDefeated && typeof raw.bossesDefeated === "object") out.bossesDefeated = Object.assign({}, raw.bossesDefeated);
    if (Array.isArray(raw.bossRelics)) out.bossRelics = raw.bossRelics.slice();
    if (Array.isArray(raw.badges)) out.badges = raw.badges.slice();
    if (Array.isArray(raw.discoveryNotes)) out.discoveryNotes = raw.discoveryNotes.slice();
    if (raw.gauntletsPaid && typeof raw.gauntletsPaid === "object") out.gauntletsPaid = Object.assign({}, raw.gauntletsPaid);
    out.updatedAt = raw.updatedAt || nowMs;

    return out;
  }

  /* Pull any legacy v1/v2 browser data on first load for an ID */
  function absorbLegacyBrowserKeys(st, normId) {
    try {
      var dirty = false;

      /* Legacy hub verified skills */
      var vRaw = localStorage.getItem(LEGACY_KEYS.hubVerified);
      if (vRaw) {
        var arr = JSON.parse(vRaw);
        if (Array.isArray(arr)) {
          arr.forEach(function (skillId) {
            if (skillId && !st.verifiedSkills[skillId]) {
              st.verifiedSkills[skillId] = true;
              st.verifiedAt[skillId] = Date.now();
              dirty = true;
            }
          });
        }
      }

      /* Legacy banked hub coins */
      var cRaw = parseInt(localStorage.getItem(LEGACY_KEYS.hubCoins), 10) || 0;
      if (cRaw > 0) {
        st.coins += cRaw;
        localStorage.removeItem(LEGACY_KEYS.hubCoins);
        dirty = true;
      }

      /* Legacy visitor XP */
      var xpRaw = parseInt(localStorage.getItem(LEGACY_KEYS.visitorXp), 10) || 0;
      if (xpRaw > st.xp) {
        st.xp = xpRaw;
        dirty = true;
      }

      /* Legacy per-ID pet save (vcswill_pet_id_<id>) or vcswill_pet_v3 */
      var legacyPetRaw = localStorage.getItem(LEGACY_KEYS.petIdPrefix + normId) ||
        (normId === "guest" ? localStorage.getItem(LEGACY_KEYS.petV3) : null);
      if (legacyPetRaw && !st._legacyPetImported) {
        var lp = JSON.parse(legacyPetRaw);
        var migrated = migrateSave(lp, normId);
        /* Merge without losing current verified skills */
        Object.keys(st.verifiedSkills).forEach(function (k) {
          migrated.verifiedSkills[k] = true;
          migrated.verifiedAt[k] = st.verifiedAt[k] || Date.now();
        });
        migrated.xp = Math.max(migrated.xp, st.xp);
        migrated.coins = Math.max(migrated.coins, st.coins);
        migrated._legacyPetImported = true;
        return { state: migrated, changed: true };
      }

      return { state: st, changed: dirty };
    } catch (e) {
      return { state: st, changed: false };
    }
  }

  /* ------------------------------------------------------------------------
     5. ATOMIC READ / WRITE & CROSS-TAB STORAGE SYNC
     ------------------------------------------------------------------------ */
  function readFreshState(explicitId) {
    var normId = normalizeStudentId(explicitId || getActiveStudentId()) || "guest";
    var key = PROFILE_PREFIX + normId;
    var parsed = null;
    try {
      var rawStr = localStorage.getItem(key);
      if (rawStr) {
        parsed = migrateSave(JSON.parse(rawStr), normId);
      }
    } catch (e) {
      parsed = null;
    }

    if (!parsed) {
      parsed = createDefaultState(normId);
      var absorbed = absorbLegacyBrowserKeys(parsed, normId);
      parsed = absorbed.state;
      if (absorbed.changed) {
        try { localStorage.setItem(key, JSON.stringify(parsed)); } catch (e2) { /* ignore */ }
      }
    }

    ensureDailyFreshness(parsed);
    tickAllPets(parsed);
    return parsed;
  }

  function ensureDailyFreshness(s) {
    var today = getLocalDateKey(0);
    var yesterday = getLocalDateKey(-1);

    if (!s.streak) {
      s.streak = { days: 0, lastActiveDate: "", todaySkills: 0, todayQuizAnswers: 0, todayDate: today, lastFreezeAwardedAt: 0 };
    }
    if (s.streak.todayDate !== today) {
      s.streak.todayDate = today;
      s.streak.todaySkills = 0;
      s.streak.todayQuizAnswers = 0;
    }
    /* Check if streak broke (>1 day gap) and auto-apply Freeze Shield if earned */
    if (s.streak.lastActiveDate && s.streak.lastActiveDate !== today && s.streak.lastActiveDate !== yesterday) {
      var twoDaysAgo = getLocalDateKey(-2);
      if (s.streak.lastActiveDate === twoDaysAgo && (s.streakFreezeShields || 0) > 0 && s.streak.days >= 2) {
        s.streakFreezeShields -= 1;
        s.streak.lastActiveDate = yesterday;
        s.streak.shieldSavedToday = today;
      } else if (s.streak.days > 0) {
        s.streak.days = 0;
      }
    }

    if (!s.dailyQuests || s.dailyQuests.date !== today) {
      s.dailyQuests = {
        date: today,
        progress: { skills2: 0, exp3: 0, pet5: 0, harvest1: 0 },
        claimed: { skills2: false, exp3: false, pet5: false, harvest1: false }
      };
    }

    if (!s.missionStats) {
      s.missionStats = createDefaultState().missionStats;
    }
    if (s.missionStats.date !== today) {
      s.missionStats.date = today;
      s.missionStats.streak = 0;
      s.missionStats.sprintCount = 0;
      s.missionStats.sprintCorrect = 0;
      s.missionStats.sprintXp = 0;
      s.missionStats.sprintCoins = 0;
      s.missionStats.sprintDrops = 0;
    }

    /* Prune old paid gauntlet dates (>3 days old) */
    if (s.gauntletsPaid && typeof s.gauntletsPaid === "object") {
      Object.keys(s.gauntletsPaid).forEach(function (dk) {
        if (dk !== today && dk !== yesterday) delete s.gauntletsPaid[dk];
      });
    }
  }

  function tickAllPets(s) {
    if (!s || !Array.isArray(s.pets)) return;
    var now = Date.now();
    s.pets.forEach(function (pet) {
      if (!pet.care) {
        pet.care = { hunger: 85, clean: 90, happiness: 90, lastTickAt: now };
        return;
      }
      var elapsedMin = Math.max(0, (now - (pet.care.lastTickAt || now)) / 60000);
      if (elapsedMin >= 15) {
        var steps = Math.min(35, Math.floor(elapsedMin / 15));
        pet.care.hunger = Math.max(15, Math.round(pet.care.hunger - steps * 2));
        pet.care.clean = Math.max(15, Math.round(pet.care.clean - steps * 1.5));
        if (pet.care.hunger < 40 || pet.care.clean < 40) {
          pet.care.happiness = Math.max(20, Math.round(pet.care.happiness - steps * 1.5));
        }
        pet.care.lastTickAt = now;
      }
    });
  }

  /**
   * Atomic state update: always reads fresh state from localStorage right before
   * running mutatorFn, stamps schemaVersion: 3 & updatedAt, persists, updates
   * directory, and notifies listeners in this tab.
   */
  function updateState(mutatorFn, explicitId) {
    var fresh = readFreshState(explicitId);
    if (typeof mutatorFn === "function") {
      mutatorFn(fresh);
    }
    fresh.schemaVersion = SCHEMA_VERSION;
    fresh.updatedAt = Date.now();
    var normId = normalizeStudentId(fresh.studentId || explicitId || getActiveStudentId()) || "guest";
    fresh.studentId = normId;
    var key = PROFILE_PREFIX + normId;
    try {
      localStorage.setItem(key, JSON.stringify(fresh));
      if (normId !== "guest") {
        updateDirectory(normId, fresh.studentDisplay || normId, fresh);
      }
    } catch (e) { /* ignore quota errors */ }

    if (typeof document !== "undefined") {
      document.dispatchEvent(new CustomEvent("vcs:statechange", {
        detail: { state: fresh, source: "local" }
      }));
    }
    return fresh;
  }

  /* Cross-tab sync: whenever another tab writes localStorage, broadcast update */
  if (typeof window !== "undefined") {
    window.addEventListener("storage", function (ev) {
      if (!ev || !ev.key) return;
      if (
        ev.key === ACTIVE_ID_KEY ||
        ev.key === PREFS_KEY ||
        ev.key === LEGACY_KEYS.sound ||
        ev.key === LEGACY_KEYS.calm ||
        ev.key.indexOf(PROFILE_PREFIX) === 0
      ) {
        var latest = readFreshState();
        document.dispatchEvent(new CustomEvent("vcs:statechange", {
          detail: { state: latest, source: "storage", key: ev.key }
        }));
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. DIRECTORY MANAGEMENT (Quick Return IDs on Device)
     ------------------------------------------------------------------------ */
  function readDirectory() {
    try {
      var list = JSON.parse(localStorage.getItem(DIRECTORY_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function updateDirectory(normId, displayId, st) {
    if (!normId || normId === "guest") return;
    var list = readDirectory().filter(function (e) { return e && e.id !== normId; });
    var pet = getActivePet(st);
    var lvl = getExplorerProgress(st).level;
    list.unshift({
      id: normId,
      displayId: displayId || normId,
      petName: pet ? pet.name : "Lumi",
      level: lvl,
      skillsCount: Object.keys((st && st.verifiedSkills) || {}).length,
      streak: (st && st.streak && st.streak.days) || 0,
      updatedAt: Date.now()
    });
    if (list.length > 12) list = list.slice(0, 12);
    try { localStorage.setItem(DIRECTORY_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }

  function wipeActiveProfile() {
    var id = getActiveStudentId();
    try {
      localStorage.removeItem(PROFILE_PREFIX + id);
      localStorage.removeItem(LEGACY_KEYS.petIdPrefix + id);
    } catch (e) { /* ignore */ }
    var fresh = createDefaultState(id, id === "guest" ? "Student" : id);
    fresh.onboardingDone = true;
    try { localStorage.setItem(PROFILE_PREFIX + id, JSON.stringify(fresh)); } catch (e) { /* ignore */ }
    document.dispatchEvent(new CustomEvent("vcs:statechange", { detail: { state: fresh, source: "wipe" } }));
    return fresh;
  }

  /* ------------------------------------------------------------------------
     7. SYNCHRONOUS SALTED FNV-1a CHECKSUM FOR VCS-SAVE CODES & .VCS FILES
     Format: VCS-SAVE-3-<8hex>-<base64>
     Also accepts legacy unsigned VCS-SAVE-<base64> seamlessly via migrateSave()
     ------------------------------------------------------------------------ */
  function toBase64Utf8(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function fromBase64Utf8(b64) {
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function encodeSaveCode(st) {
    var snapshot = migrateSave(st || readFreshState());
    snapshot.schemaVersion = SCHEMA_VERSION;
    var json = JSON.stringify(snapshot);
    var b64 = toBase64Utf8(json);
    var sig = fnv1aHex(b64, CHECKSUM_SALT);
    return "VCS-SAVE-3-" + sig + "-" + b64;
  }

  function decodeSaveCode(rawStr) {
    var trimmed = String(rawStr || "").trim();
    if (!trimmed) {
      return { ok: false, error: "Please paste a VCS-SAVE code first." };
    }
    /* Signed v3 format: VCS-SAVE-3-<8hex>-<base64> */
    if (trimmed.indexOf("VCS-SAVE-3-") === 0) {
      var rest = trimmed.slice("VCS-SAVE-3-".length);
      var dashIdx = rest.indexOf("-");
      if (dashIdx !== 8) {
        return { ok: false, error: "This save code is malformed or incomplete. Make sure you copied the entire code." };
      }
      var providedSig = rest.slice(0, 8).toLowerCase();
      var b64 = rest.slice(9).trim();
      var expectedSig = fnv1aHex(b64, CHECKSUM_SALT);
      if (providedSig !== expectedSig) {
        return { ok: false, error: "Checksum mismatch — this save code looks edited or cut off. Please copy a fresh backup code." };
      }
      try {
        var parsed = JSON.parse(fromBase64Utf8(b64));
        return { ok: true, state: migrateSave(parsed, getActiveStudentId()), verified: true };
      } catch (e) {
        return { ok: false, error: "Could not read save data from this code. Check that nothing was cut off." };
      }
    }

    /* Backwards-compatible legacy v1/v2 format: VCS-SAVE-<base64> */
    if (trimmed.indexOf("VCS-SAVE-") === 0) {
      try {
        var legacyB64 = trimmed.slice("VCS-SAVE-".length).trim();
        var legacyParsed = JSON.parse(fromBase64Utf8(legacyB64));
        return { ok: true, state: migrateSave(legacyParsed, getActiveStudentId()), legacy: true };
      } catch (e2) {
        return { ok: false, error: "Could not read legacy save code. Make sure the full VCS-SAVE-... string was copied." };
      }
    }

    /* Raw JSON .vcs file wrapper */
    if (trimmed.charAt(0) === "{") {
      try {
        var obj = JSON.parse(trimmed);
        if (obj && typeof obj.code === "string") {
          return decodeSaveCode(obj.code);
        }
        return { ok: true, state: migrateSave(obj, getActiveStudentId()) };
      } catch (e3) {
        return { ok: false, error: "That backup file is not valid .vcs backup data." };
      }
    }

    return { ok: false, error: "Unrecognized format. Paste a VCS-SAVE-3-... backup code or choose a .vcs file." };
  }

  function exportBackupFile(st) {
    var s = st || readFreshState();
    var code = encodeSaveCode(s);
    var payload = JSON.stringify({
      format: "vcswill-backup-v3",
      studentId: s.studentDisplay || s.studentId,
      exportedAt: getLocalDateKey(0),
      code: code
    }, null, 2);
    updateState(function (cur) { cur.hasBackedUp = true; });
    var blob = new Blob([payload], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    var safeName = (s.studentId || "student").replace(/[^a-z0-9_-]/gi, "");
    a.href = url;
    a.download = "vcs-backup-" + safeName + "-" + getLocalDateKey(0) + ".vcs";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
    return code;
  }

  /* ------------------------------------------------------------------------
     8. SHARED GAMEPLAY & PROGRESSION HELPERS
     ------------------------------------------------------------------------ */
  function getActivePet(st) {
    var s = st || readFreshState();
    if (!s.pets || !s.pets.length) return null;
    for (var i = 0; i < s.pets.length; i++) {
      if (s.pets[i].id === s.activePetId) return s.pets[i];
    }
    return s.pets[0];
  }

  function getRankTier(level) {
    var lv = Math.max(1, Math.min(EXPLORER_LEVELS.length, Number(level) || 1));
    var tier = RANK_TIERS[0];
    for (var i = 0; i < RANK_TIERS.length; i++) {
      if (lv >= RANK_TIERS[i].minLv) tier = RANK_TIERS[i];
    }
    return tier;
  }

  function getRankTitle(level, archetypeOrState) {
    var lv = Math.max(1, Math.min(EXPLORER_LEVELS.length, Number(level) || 1));
    var archId = null;
    if (typeof archetypeOrState === "string") {
      archId = archetypeOrState;
    } else if (archetypeOrState && typeof archetypeOrState === "object" && archetypeOrState.archetype) {
      archId = archetypeOrState.archetype;
    } else {
      var live = readFreshState();
      archId = live && live.archetype;
    }
    var arch = ARCHETYPES[archId] || ARCHETYPES.cartographer;
    var levelRow = EXPLORER_LEVELS[lv - 1] || EXPLORER_LEVELS[0];
    return arch.ranks[Math.min(arch.ranks.length - 1, lv - 1)] || levelRow.defaultTitle;
  }

  function getExplorerProgress(st) {
    var s = st || readFreshState();
    var xp = Math.max(0, Number(s.xp) || 0);
    var cur = EXPLORER_LEVELS[0];
    var next = EXPLORER_LEVELS[1];
    for (var i = 0; i < EXPLORER_LEVELS.length; i++) {
      if (xp >= EXPLORER_LEVELS[i].minXp) {
        cur = EXPLORER_LEVELS[i];
        next = EXPLORER_LEVELS[i + 1] || null;
      }
    }
    var frac = 1;
    var pct = 100;
    var xpToNext = 0;
    if (next) {
      var span = Math.max(1, next.minXp - cur.minXp);
      frac = Math.max(0, Math.min(1, (xp - cur.minXp) / span));
      pct = Math.min(100, Math.round(frac * 100));
      xpToNext = Math.max(0, next.minXp - xp);
    }
    var arch = ARCHETYPES[s.archetype] || ARCHETYPES.cartographer;
    var rankTitle = getRankTitle(cur.level, arch.id);
    var tier = getRankTier(cur.level);
    return {
      xp: xp,
      level: cur.level,
      title: rankTitle,
      rankTitle: rankTitle,
      archetype: arch,
      tier: tier,
      curMin: cur.minXp,
      nextMin: next ? next.minXp : null,
      next: next,
      frac: frac,
      pct: pct,
      xpToNext: xpToNext
    };
  }

  function getStreakMultiplier(st) {
    var s = st || readFreshState();
    var days = (s.streak && s.streak.days) || 0;
    if (days >= 14) return 2.0;
    if (days >= 7) return 1.5;
    if (days >= 3) return 1.25;
    return 1.0;
  }

  function isStreakAtRisk(st) {
    var s = st || readFreshState();
    var today = getLocalDateKey(0);
    if (!s.streak) return false;
    var activeToday = s.streak.lastActiveDate === today;
    return !activeToday && s.streak.days >= 1;
  }

  /**
   * Records qualifying daily learning activity (1 verified skill OR 3 Training Missions answers)
   * Updates consecutive local-calendar streak and awards 1 Freeze Shield every 5 days (max 2).
   */
  function recordDailyLearningActivity(s, kind) {
    var today = getLocalDateKey(0);
    ensureDailyFreshness(s);
    if (kind === "skill") s.streak.todaySkills = (s.streak.todaySkills || 0) + 1;
    if (kind === "quiz") s.streak.todayQuizAnswers = (s.streak.todayQuizAnswers || 0) + 1;

    var qualified = (s.streak.todaySkills >= 1) || (s.streak.todayQuizAnswers >= 3);
    var streakGrew = false;
    var earnedFreezeShield = false;
    if (qualified && s.streak.lastActiveDate !== today) {
      var yesterday = getLocalDateKey(-1);
      if (s.streak.lastActiveDate === yesterday) {
        s.streak.days = (s.streak.days || 0) + 1;
      } else {
        s.streak.days = Math.max(1, (s.streak.days || 0) === 0 ? 1 : 1);
      }
      s.streak.lastActiveDate = today;
      streakGrew = true;
      if (s.streak.days > 0 && s.streak.days % 5 === 0 && s.streak.lastFreezeAwardedAt !== s.streak.days) {
        s.streak.lastFreezeAwardedAt = s.streak.days;
        if ((s.streakFreezeShields || 0) < 2) {
          s.streakFreezeShields = (s.streakFreezeShields || 0) + 1;
          earnedFreezeShield = true;
        }
      }
    }
    return { streakGrew: streakGrew, days: s.streak.days, earnedFreezeShield: earnedFreezeShield };
  }

  function isSkillRusty(st, skillId) {
    var s = st || readFreshState();
    if (!s.verifiedSkills || !s.verifiedSkills[skillId]) return false;
    var ts = s.verifiedAt && s.verifiedAt[skillId];
    if (!ts) return false;
    return (Date.now() - ts) >= FOURTEEN_DAYS_MS;
  }

  function isTileWilting(tile) {
    if (!tile || !tile.cropId || tile.stage <= 0 || tile.stage >= 3) return false;
    var ref = tile.lastWateredAt || tile.plantedAt || 0;
    if (!ref) return false;
    return (Date.now() - ref) >= FORTY_EIGHT_HOURS_MS;
  }

  function getUnlockedFarmPlotCount(st) {
    var s = st || readFreshState();
    var count = Object.keys(s.verifiedSkills || {}).length;
    if (count >= 10) return 9; // 3x3
    if (count >= 4) return 6;  // 3x2
    return 4;                  // 2x2
  }

  function getFarmUrgency(st) {
    var s = st || readFreshState();
    var tiles = (s.farm && s.farm.tiles) || [];
    var unlocked = getUnlockedFarmPlotCount(s);
    var wilting = 0;
    var ripe = 0;
    var nearRipe = 0;
    for (var i = 0; i < unlocked; i++) {
      var t = tiles[i];
      if (!t || !t.cropId) continue;
      if (t.stage >= 3) ripe += 1;
      else if (isTileWilting(t)) wilting += 1;
      else if (t.stage === 2) nearRipe += 1;
    }
    return {
      wilting: wilting,
      ripe: ripe,
      nearRipe: nearRipe,
      drops: s.waterDrops || 0,
      hasBadge: wilting > 0 || ripe > 0 || (s.waterDrops || 0) > 0
    };
  }

  /* Paid Peer Gauntlet 2-per-day cap */
  function canPayGauntlet(st, hash) {
    var s = st || readFreshState();
    var today = getLocalDateKey(0);
    var paidList = (s.gauntletsPaid && s.gauntletsPaid[today]) || [];
    if (paidList.indexOf(hash) !== -1) return { allowed: false, reason: "already_completed" };
    if (paidList.length >= 2) return { allowed: false, reason: "daily_cap" };
    return { allowed: true, remaining: 2 - paidList.length };
  }

  function recordPaidGauntlet(s, hash) {
    var today = getLocalDateKey(0);
    if (!s.gauntletsPaid) s.gauntletsPaid = {};
    if (!Array.isArray(s.gauntletsPaid[today])) s.gauntletsPaid[today] = [];
    if (s.gauntletsPaid[today].indexOf(hash) === -1) {
      s.gauntletsPaid[today].push(hash);
    }
  }

  /* Deterministic Daily Mystery Skill per grade band (seeded by local YYYY-MM-DD) */
  function getDailyMysterySkillId(skillsList, gradeGroup) {
    if (!Array.isArray(skillsList) || !skillsList.length) return null;
    var pool = gradeGroup && gradeGroup !== "all"
      ? skillsList.filter(function (sk) { return sk.gradeGroup === gradeGroup; })
      : skillsList;
    if (!pool.length) pool = skillsList;
    var seed = fnv1a32("DAILY-2X|" + getLocalDateKey(0) + "|" + (gradeGroup || "all"));
    return pool[seed % pool.length].id;
  }

  /* Deterministic Hot Crop for today */
  function getTodayHotCropId(cropsList) {
    if (!Array.isArray(cropsList) || !cropsList.length) return "sunberry";
    var seed = fnv1a32("HOT-CROP|" + getLocalDateKey(0));
    return cropsList[seed % cropsList.length].id;
  }

  /* Deterministic Weekly Rotating Vault (2 items per local ISO week) */
  function getWeeklyVaultItems(vaultPool) {
    if (!Array.isArray(vaultPool) || vaultPool.length <= 2) return vaultPool || [];
    var wk = getLocalIsoWeek();
    var seed = fnv1a32("WEEKLY-VAULT|" + wk.key);
    var idx1 = seed % vaultPool.length;
    var idx2 = (idx1 + 1 + ((seed >>> 8) % (vaultPool.length - 1))) % vaultPool.length;
    return [vaultPool[idx1], vaultPool[idx2]];
  }

  /* Highest mastered skill column for branching pet evolution */
  function getDominantSkillColumn(st, allSkills) {
    var s = st || readFreshState();
    var counts = { reading: 0, writing: 0, thinking: 0 };
    var skills = allSkills || (window.VCS_SKILLS_DATA && window.VCS_SKILLS_DATA.skills) || [];
    skills.forEach(function (sk) {
      if (s.verifiedSkills && s.verifiedSkills[sk.id] && counts.hasOwnProperty(sk.domain)) {
        counts[sk.domain] += 1;
      }
    });
    if (counts.reading === 0 && counts.writing === 0 && counts.thinking === 0) return "reading";
    if (counts.thinking >= counts.reading && counts.thinking >= counts.writing) return "thinking";
    if (counts.writing >= counts.reading && counts.writing >= counts.thinking) return "writing";
    return "reading";
  }

  function getUnlockedTitles(st) {
    var count = Object.keys(((st || readFreshState()).verifiedSkills) || {}).length;
    return IDENTITY_TITLES.filter(function (t) { return count >= t.minSkills; });
  }

  function getTitleLabel(titleId) {
    for (var i = 0; i < IDENTITY_TITLES.length; i++) {
      if (IDENTITY_TITLES[i].id === titleId) return IDENTITY_TITLES[i].label;
    }
    return IDENTITY_TITLES[0].label;
  }

  /* Closest unfinished milestone for Goal-Gradient prompts */
  function getClosestMilestone(st, allSkills, constellations) {
    var s = st || readFreshState();
    var candidates = [];
    var verifiedCount = Object.keys(s.verifiedSkills || {}).length;
    var prog = getExplorerProgress(s);

    /* 1. Next Explorer Level */
    if (prog.next) {
      var skillsNeededForLv = Math.max(1, Math.ceil(prog.xpToNext / 35));
      candidates.push({
        pct: prog.pct / 100,
        label: skillsNeededForLv === 1
          ? "1 skill away from Lv. " + prog.next.level + "!"
          : prog.xpToNext + " XP to Lv. " + prog.next.level,
        type: "level"
      });
    }

    /* 2. Closest unfinished Constellation */
    if (Array.isArray(constellations)) {
      constellations.forEach(function (c) {
        var done = c.skills.filter(function (id) { return Boolean(s.verifiedSkills && s.verifiedSkills[id]); }).length;
        if (done > 0 && done < c.skills.length) {
          var rem = c.skills.length - done;
          candidates.push({
            pct: done / c.skills.length + 0.05,
            label: rem + (rem === 1 ? " skill" : " skills") + " left to complete " + c.name + "!",
            type: "constellation",
            constellationId: c.id,
            grade: c.gradeGroup
          });
        }
      });
    }

    /* 3. Skill Mastery Unlock Milestones (4, 10, 18, 30) */
    var unlocks = [
      { target: 4,  reward: "3×2 Farm Plot" },
      { target: 10, reward: "3×3 Farm Plot & Mini Greenhouse" },
      { target: 18, reward: "Aurora Prism Card FX & Treehouse" },
      { target: 30, reward: "Mythic Sovereign Relic" }
    ];
    for (var u = 0; u < unlocks.length; u++) {
      if (verifiedCount < unlocks[u].target) {
        var left = unlocks[u].target - verifiedCount;
        candidates.push({
          pct: verifiedCount / unlocks[u].target,
          label: "Verify " + left + " more " + (left === 1 ? "skill" : "skills") + " to unlock " + unlocks[u].reward + "!",
          type: "unlock",
          remaining: left,
          reward: unlocks[u].reward
        });
        break;
      }
    }

    candidates.sort(function (a, b) { return b.pct - a.pct; });
    return candidates[0] || { pct: 1, label: "All milestones mastered!", type: "done" };
  }

  /* ------------------------------------------------------------------------
     UNIFIED SHARED BOSS STATE (SYNCS VCS BOSS TOWER + PET ARENA BOSSES)
     ------------------------------------------------------------------------ */
  var BOSS_TOWER_KEY = "vcs_boss_arena_v1";

  function readTowerBossStore() {
    try {
      var raw = localStorage.getItem(BOSS_TOWER_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return (parsed && typeof parsed === "object") ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function getSharedBossState(explicitState) {
    var st = explicitState || readFreshState();
    var tower = readTowerBossStore() || {};
    var sharedMeta = (st && st.sharedBossMeta) || {};
    var today = getLocalDateKey(0);

    var towerDefeated = tower.defeated && typeof tower.defeated === "object" ? tower.defeated : {};
    var arenaDefeated = st && st.bossesDefeated && typeof st.bossesDefeated === "object" ? st.bossesDefeated : {};
    var towerCount = Object.keys(towerDefeated).length;
    var arenaCount = Object.keys(arenaDefeated).length;

    var dailyDate = (tower.dailyBountyDate === today || sharedMeta.dailyBountyDate === today) ? today : (tower.dailyBountyDate || sharedMeta.dailyBountyDate || "");
    var dailyBountyDoneToday = dailyDate === today;

    var badgeSet = {};
    (st.bossRelics || []).forEach(function (r) { if (r) badgeSet[r] = true; });
    Object.keys(tower.trophies || {}).forEach(function (bid) {
      var t = tower.trophies[bid];
      if (t && t.bossName) badgeSet[t.bossName + " Emblem"] = true;
    });

    return {
      towerDefeated: towerDefeated,
      arenaDefeated: arenaDefeated,
      towerCount: towerCount,
      towerTotal: 21,
      arenaCount: arenaCount,
      arenaTotal: 6,
      combinedDefeated: towerCount + arenaCount,
      combinedTotal: 27,
      dailyBountyDate: dailyDate,
      dailyBountyActive: !dailyBountyDoneToday,
      dailyBountyDoneToday: dailyBountyDoneToday,
      lastCooldownUntil: Math.max(Number(sharedMeta.cooldownUntil) || 0, Number(tower.cooldownUntil) || 0),
      totalWins: Math.max(Number(tower.totalWins) || 0, Number(sharedMeta.totalWins) || 0, towerCount + arenaCount),
      badges: Object.keys(badgeSet)
    };
  }

  function recordSharedBossWin(source, bossId, meta) {
    var m = meta || {};
    var today = getLocalDateKey(0);
    var bountyClaimedNow = Boolean(m.claimDailyBounty);

    /* 1. Sync into VCS_STATE */
    var updated = updateState(function (s) {
      if (!s.sharedBossMeta || typeof s.sharedBossMeta !== "object") {
        s.sharedBossMeta = { dailyBountyDate: "", totalWins: 0, cooldownUntil: 0, towerDefeatedIds: {} };
      }
      if (!s.sharedBossMeta.towerDefeatedIds || typeof s.sharedBossMeta.towerDefeatedIds !== "object") {
        s.sharedBossMeta.towerDefeatedIds = {};
      }
      if (source === "tower" && bossId) {
        s.sharedBossMeta.towerDefeatedIds[bossId] = today;
      }
      if (source === "arena" && bossId) {
        if (!s.bossesDefeated) s.bossesDefeated = {};
        s.bossesDefeated[bossId] = { heroic: Boolean(m.heroic), defeatedAt: Date.now() };
      }
      if (m.relic && s.bossRelics.indexOf(m.relic) === -1) {
        s.bossRelics.push(m.relic);
      }
      if (bountyClaimedNow) {
        s.sharedBossMeta.dailyBountyDate = today;
      }
      s.sharedBossMeta.totalWins = (Number(s.sharedBossMeta.totalWins) || 0) + 1;
      s.sharedBossMeta.lastWinAt = Date.now();
      if (m.cooldownMs) {
        s.sharedBossMeta.cooldownUntil = Date.now() + Number(m.cooldownMs);
      }
    });

    /* 2. Mirror shared daily bounty & total wins into vcs_boss_arena_v1 */
    try {
      var tower = readTowerBossStore() || { version: 1, defeated: {}, trophies: {}, dailyBountyDate: "", freeChallengeAll: false, totalWins: 0, totalBattles: 0 };
      if (bountyClaimedNow) tower.dailyBountyDate = today;
      if (source === "arena") {
        tower.totalWins = Math.max(Number(tower.totalWins) || 0, Number(updated.sharedBossMeta && updated.sharedBossMeta.totalWins) || 0);
      }
      if (m.cooldownMs) tower.cooldownUntil = Date.now() + Number(m.cooldownMs);
      localStorage.setItem(BOSS_TOWER_KEY, JSON.stringify(tower));
    } catch (e) { /* ignore */ }

    return getSharedBossState(updated);
  }

  return {
    SCHEMA_VERSION: SCHEMA_VERSION,
    EXPLORER_LEVELS: EXPLORER_LEVELS,
    RANK_TIERS: RANK_TIERS,
    ARCHETYPES: ARCHETYPES,
    IDENTITY_TITLES: IDENTITY_TITLES,
    getLocalDateKey: getLocalDateKey,
    getLocalIsoWeek: getLocalIsoWeek,
    getTimeUntilLocalMidnight: getTimeUntilLocalMidnight,
    getTimeUntilNextMonday: getTimeUntilNextMonday,
    fnv1a32: fnv1a32,
    fnv1aHex: fnv1aHex,
    stopSpeech: stopSpeech,
    normalizeStudentId: normalizeStudentId,
    getActiveStudentId: getActiveStudentId,
    setActiveStudentId: setActiveStudentId,
    createDefaultState: createDefaultState,
    createEmptyFarm: createEmptyFarm,
    makeStarterPet: makeStarterPet,
    migrateSave: migrateSave,
    getState: readFreshState,
    updateState: updateState,
    readDirectory: readDirectory,
    updateDirectory: updateDirectory,
    wipeActiveProfile: wipeActiveProfile,
    encodeSaveCode: encodeSaveCode,
    decodeSaveCode: decodeSaveCode,
    exportBackupFile: exportBackupFile,
    getActivePet: getActivePet,
    getRankTier: getRankTier,
    getRankTitle: getRankTitle,
    getExplorerProgress: getExplorerProgress,
    getStreakMultiplier: getStreakMultiplier,
    isStreakAtRisk: isStreakAtRisk,
    recordDailyLearningActivity: recordDailyLearningActivity,
    isSkillRusty: isSkillRusty,
    isTileWilting: isTileWilting,
    getUnlockedFarmPlotCount: getUnlockedFarmPlotCount,
    getFarmUrgency: getFarmUrgency,
    canPayGauntlet: canPayGauntlet,
    recordPaidGauntlet: recordPaidGauntlet,
    getDailyMysterySkillId: getDailyMysterySkillId,
    getTodayHotCropId: getTodayHotCropId,
    getWeeklyVaultItems: getWeeklyVaultItems,
    getDominantSkillColumn: getDominantSkillColumn,
    getUnlockedTitles: getUnlockedTitles,
    getTitleLabel: getTitleLabel,
    getClosestMilestone: getClosestMilestone,
    getSharedBossState: getSharedBossState,
    recordSharedBossWin: recordSharedBossWin
  };
})();
