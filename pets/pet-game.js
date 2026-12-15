/* ==========================================================================
   VCS MYTHIC PET ARENA — CORE GAME ENGINE (v3)
   Streamlined Quiz-Driven Growth · Quiz-to-Attack VCS Staff Boss Battles ·
   White + Black Hat Operant Dopamine Loops · Multi-Pet Sanctuary & Delete Pet
   ========================================================================== */
(function () {
  "use strict";

  var LEGACY_STORAGE_KEY = "vcswill_pet_v3";
  var ID_STORAGE_PREFIX = "vcswill_pet_id_";
  var DIRECTORY_KEY = "vcswill_pet_directory_v1";
  var DATA = window.PET_DATA;
  var ART = window.PET_ART;
  if (!DATA || !ART) return;

  var currentStudentId = "";
  var currentStudentDisplay = "";
  var state = null;
  var selectedStarterId = DATA.species[0].id;
  var onboardingMode = "first"; // "first" | "adopt"
  var activeTab = "pet";
  var requestedStartTab = "pet";
  var activePetSubtab = "today";
  var activeCustomTab = "cardFx";
  var soundEnabled = false;
  var audioCtx = null;
  var welcomePendingAction = null;

  var quizCurrent = null;
  var quizAnswered = false;
  var quizTimerHandle = null;
  var quizTimeLeft = 12;
  var quizRecentPrompts = [];
  var sessionStats = { correct: 0, bestStreak: 0, coins: 0 };

  var expCurrent = null;
  var expAnswered = false;
  var expTimerHandle = null;
  var expAutoNextHandle = null;
  var expTimeLeft = 15;
  var expQuestionStartedAt = 0;

  var battleState = null;
  var battleQuizTimer = null;
  var battleQuizTimeLeft = 12;

  var flashSeed = Math.floor(Date.now() / 300000);
  var flashClockHandle = null;
  var toastTimer = null;
  var lastChestUnlock = null;
  var pendingHatchPet = null;
  var quizWearCounter = 0;

  /* ------------------------------------------------------------------------
     HELPERS: ENCODING, AUDIO, TOASTS & LOOKUPS
     ------------------------------------------------------------------------ */
  function encodeCode(prefix, obj) {
    var json = JSON.stringify(obj);
    var bytes = new TextEncoder().encode(json);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return prefix + btoa(bin);
  }

  function decodeCode(prefix, raw) {
    var trimmed = (raw || "").trim();
    if (trimmed.indexOf(prefix) !== 0) return null;
    try {
      var bin = atob(trimmed.slice(prefix.length));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) {
      return null;
    }
  }

  function playTone(freq, duration, type) {
    if (!window.VCS_FEEDBACK || !window.VCS_FEEDBACK.playSound) return;
    if (type === "sawtooth" || freq <= 230) {
      window.VCS_FEEDBACK.playSound("gentleMiss");
    } else if (freq >= 820) {
      window.VCS_FEEDBACK.playSound("levelup");
    } else if (freq >= 700) {
      window.VCS_FEEDBACK.playSound("celebrate");
    } else if (type === "square") {
      window.VCS_FEEDBACK.playSound(freq >= 600 ? "crit" : "tap", { combo: (state && state.streak) || 2 });
    } else if (type === "sine") {
      window.VCS_FEEDBACK.playSound("bond", { combo: Math.max(1, Math.min(8, Math.round((freq - 500) / 45) + 1)) });
    } else {
      window.VCS_FEEDBACK.playSound("reward", { combo: (state && state.streak) || 1 });
    }
  }

  function showToast(msg) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3400);
  }

  function formatCountdown(ms) {
    var sec = Math.max(0, Math.ceil(ms / 1000));
    var mm = String(Math.floor(sec / 60)).padStart(2, "0");
    var ss = String(sec % 60).padStart(2, "0");
    return mm + ":" + ss;
  }

  function getSpecies(id) {
    for (var i = 0; i < DATA.species.length; i++) {
      if (DATA.species[i].id === id) return DATA.species[i];
    }
    return DATA.species[0];
  }

  function getSkill(id) {
    for (var i = 0; i < DATA.skills.length; i++) {
      if (DATA.skills[i].id === id) return DATA.skills[i];
    }
    return DATA.skills[0];
  }

  function getElement(elemId) {
    return (DATA.elements && DATA.elements[elemId]) || DATA.elements.spirit;
  }

  function getEvolvedName(sp, stageNum) {
    if (sp && Array.isArray(sp.evolutions) && sp.evolutions.length) {
      var idx = Math.max(0, Math.min(sp.evolutions.length - 1, (stageNum || 1) - 1));
      return sp.evolutions[idx];
    }
    return sp ? sp.name : "Companion";
  }

  function renderTypePill(elemId, small) {
    var el = getElement(elemId);
    return '<span class="type-pill' + (small ? " type-pill--sm" : "") + '" style="background:' + el.color + ";color:" + el.ink + ';">' + el.badge + "</span>";
  }

  function getTypeMatchup(moveElemId, targetElemId) {
    if (!moveElemId || !targetElemId) return { mult: 1, label: "" };
    var el = getElement(moveElemId);
    if (el.strongAgainst && el.strongAgainst.indexOf(targetElemId) !== -1) return { mult: 1.25, label: "Super Effective!" };
    if (el.weakAgainst && el.weakAgainst.indexOf(targetElemId) !== -1) return { mult: 0.72, label: "Resisted" };
    return { mult: 1, label: "" };
  }

  function computeLevel(xp) {
    var thresholds = DATA.config.levelThresholds;
    var level = 1;
    for (var i = 0; i < thresholds.length; i++) {
      if (xp >= thresholds[i]) level = i + 1;
    }
    return level;
  }

  function computeStage(level) {
    var current = DATA.stages[0];
    for (var i = 0; i < DATA.stages.length; i++) {
      if (level >= DATA.stages[i].minLevel) current = DATA.stages[i];
    }
    return current;
  }

  function getActivePet() {
    if (!state || !state.pets || !state.pets.length) return null;
    for (var i = 0; i < state.pets.length; i++) {
      if (state.pets[i].id === state.activePetId) return state.pets[i];
    }
    state.activePetId = state.pets[0].id;
    return state.pets[0];
  }

  /* Operant Care, Genetics (IVs) & Neglect Decay Helpers */
  function rollSingleIv(parentAvg) {
    var base = Math.floor(Math.random() * 15) + 1; // 1..15
    if (typeof parentAvg === "number" && Math.random() < 0.55) {
      var drift = Math.floor(Math.random() * 5) - 2;
      return Math.max(1, Math.min(15, Math.round(parentAvg + drift)));
    }
    return base;
  }

  function rollGenetics(ivsA, ivsB) {
    var keys = ["hp", "power", "speed", "focus"];
    var out = {};
    keys.forEach(function (k) {
      var avg = ivsA && ivsB ? (ivsA[k] + ivsB[k]) / 2 : ivsA ? ivsA[k] : null;
      out[k] = rollSingleIv(avg);
    });
    return out;
  }

  function getIvSummary(ivs) {
    var v = ivs || { hp: 10, power: 10, speed: 10, focus: 10 };
    var sum = (v.hp || 0) + (v.power || 0) + (v.speed || 0) + (v.focus || 0);
    var pct = Math.round((sum / 60) * 100);
    var starsCount = pct >= 92 ? 5 : pct >= 76 ? 4 : pct >= 58 ? 3 : pct >= 38 ? 2 : 1;
    var stars = "";
    for (var i = 0; i < 5; i++) stars += i < starsCount ? "★" : "☆";
    return { pct: pct, stars: stars, starsCount: starsCount };
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function ensurePetCare(pet) {
    if (!pet) return;
    if (!pet.care) {
      pet.care = { fullness: 82, cleanliness: 88, mood: 88, sick: false, runaway: false, lastTickAt: Date.now() };
    }
    if (!pet.ivs) {
      pet.ivs = { hp: 10, power: 10, speed: 10, focus: 10 };
    }
    if (typeof pet.shiny !== "boolean") pet.shiny = false;
    if (typeof pet.radiance !== "number") pet.radiance = 0;
    if (typeof pet.prismEvolved !== "boolean") pet.prismEvolved = false;
    if (pet.cosmetics) {
      if (pet.cosmetics.cardFx === "holo-prism") pet.cosmetics.cardFx = "aurora-prism";
      if (pet.cosmetics.aura === "starlight-halo") pet.cosmetics.aura = "starfall";
    }
  }

  function tickPetCare(pet) {
    if (!pet) return;
    ensurePetCare(pet);
    var now = Date.now();
    var elapsedMin = Math.max(0, (now - (pet.care.lastTickAt || now)) / 60000);
    if (elapsedMin >= 5) {
      var ticks = Math.floor(elapsedMin / 10);
      if (ticks > 0) {
        pet.care.fullness = Math.max(0, Math.round(pet.care.fullness - ticks * 2));
        pet.care.cleanliness = Math.max(0, Math.round(pet.care.cleanliness - ticks * 1.5));
        if (pet.care.fullness < 25 || pet.care.cleanliness < 25) {
          pet.care.mood = Math.max(0, Math.round(pet.care.mood - ticks * 2));
        }
        /* Extreme neglect (> 48 hours elapsed & 0 care) => Negative Punishment Runaway! */
        if (elapsedMin >= 2880 && pet.care.fullness === 0 && pet.care.cleanliness === 0) {
          pet.care.runaway = true;
        }
        pet.care.lastTickAt = now;
      }
    }
  }

  function applyCareWear(pet, fullLoss, cleanLoss) {
    if (!pet) return;
    ensurePetCare(pet);
    if (pet.care.runaway) return;
    pet.care.fullness = Math.max(0, Math.round(pet.care.fullness - (fullLoss || 0)));
    pet.care.cleanliness = Math.max(0, Math.round(pet.care.cleanliness - (cleanLoss || 0)));
    if (pet.care.fullness < 30 || pet.care.cleanliness < 30) {
      pet.care.mood = Math.max(0, Math.round(pet.care.mood - 4));
    }
    pet.care.lastTickAt = Date.now();
  }

  function getPetStatusFlags(pet) {
    if (!pet) return { shiny: false, prism: false, messy: false, sick: false, hungry: false, runaway: false };
    ensurePetCare(pet);
    return {
      shiny: Boolean(pet.shiny),
      prism: Boolean(pet.prismEvolved),
      messy: pet.care.cleanliness < 40,
      sick: Boolean(pet.care.sick),
      hungry: pet.care.fullness < 40,
      runaway: Boolean(pet.care.runaway)
    };
  }

  function computeStats(pet) {
    ensurePetCare(pet);
    var sp = getSpecies(pet.species);
    var level = computeLevel(pet.xp || 0);
    var stage = computeStage(level);
    var bonus = pet.bonusStats || { hp: 0, power: 0, speed: 0, focus: 0 };
    var ivs = pet.ivs || { hp: 10, power: 10, speed: 10, focus: 10 };
    var bondLv = Math.floor((pet.bond || 0) / 10) + 1;
    var mult = stage.statMult;

    var hp = Math.round((sp.baseStats.hp + (level - 1) * sp.growthPerLevel.hp) * mult * (1 + (ivs.hp || 0) * 0.01)) + (bonus.hp || 0) + (bondLv - 1) * 3;
    var power = Math.round((sp.baseStats.power + (level - 1) * sp.growthPerLevel.power) * mult * (1 + (ivs.power || 0) * 0.01)) + (bonus.power || 0);
    var speed = Math.round((sp.baseStats.speed + (level - 1) * sp.growthPerLevel.speed) * mult * (1 + (ivs.speed || 0) * 0.01)) + (bonus.speed || 0);
    var focus = Math.round((sp.baseStats.focus + (level - 1) * sp.growthPerLevel.focus) * mult * (1 + (ivs.focus || 0) * 0.01)) + (bonus.focus || 0);

    if (pet.mysticPath === "solar") power = Math.round(power * 1.14);
    else if (pet.mysticPath === "lunar") focus = Math.round(focus * 1.14);
    else if (pet.mysticPath === "astral") speed = Math.round(speed * 1.14);

    /* Chaining Payoff: Prism Evolution Permanent +12% All-Stat Ascension! */
    if (pet.prismEvolved) {
      hp = Math.round(hp * 1.12);
      power = Math.round(power * 1.12);
      speed = Math.round(speed * 1.12);
      focus = Math.round(focus * 1.12);
    }

    /* Operant Care Modifiers: Neglect/Sickness penalties vs Happy Synergy boost */
    var care = pet.care;
    if (care.fullness < 15 && care.cleanliness < 15) {
      hp = Math.round(hp * 0.88);
      power = Math.round(power * 0.85);
      speed = Math.round(speed * 0.85);
      focus = Math.round(focus * 0.85);
    } else {
      if (care.fullness < 40) power = Math.round(power * 0.90);
      if (care.cleanliness < 40) focus = Math.round(focus * 0.90);
      if (care.sick) speed = Math.round(speed * 0.85);
      if (care.mood >= 85 && !care.sick && care.fullness >= 50 && care.cleanliness >= 50) {
        power = Math.round(power * 1.05);
        focus = Math.round(focus * 1.05);
      }
    }

    return { level: level, stage: stage, bondLv: bondLv, hp: hp, power: power, speed: speed, focus: focus, ivSummary: getIvSummary(ivs) };
  }

  function getStreakMultiplier() {
    if (!state) return 1;
    if (state.feverRemaining > 0) return 2.0;
    if (state.streak >= 4) return 1.75;
    if (state.streak >= 3) return 1.5;
    if (state.streak >= 2) return 1.25;
    return 1.0;
  }

  function normalizeStudentId(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "");
  }

  function getStorageKeyForId(normId) {
    return ID_STORAGE_PREFIX + normId;
  }

  function readDirectory() {
    try {
      var list = JSON.parse(localStorage.getItem(DIRECTORY_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function updateDirectory(normId, displayId, stateObj) {
    if (!normId) return;
    var list = readDirectory().filter(function (entry) { return entry && entry.id !== normId; });
    var activePet = null;
    if (stateObj && Array.isArray(stateObj.pets) && stateObj.pets.length) {
      activePet = stateObj.pets.filter(function (p) { return p.id === stateObj.activePetId; })[0] || stateObj.pets[0];
    }
    list.unshift({
      id: normId,
      displayId: displayId || normId,
      petName: activePet ? activePet.name : "New Keeper",
      level: activePet ? computeLevel(activePet.xp || 0) : 1,
      streak: (stateObj && stateObj.daily && stateObj.daily.visitStreak) || 1,
      updatedAt: Date.now()
    });
    if (list.length > 12) list = list.slice(0, 12);
    try {
      localStorage.setItem(DIRECTORY_KEY, JSON.stringify(list));
    } catch (e) { /* ignore */ }
  }

  function hasLegacySave() {
    try {
      var raw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      return Boolean(parsed && Array.isArray(parsed.pets) && parsed.pets.length > 0);
    } catch (e) {
      return false;
    }
  }

  function saveState() {
    if (!state || !currentStudentId) return;
    try {
      localStorage.setItem(getStorageKeyForId(currentStudentId), JSON.stringify(state));
      updateDirectory(currentStudentId, currentStudentDisplay, state);
    } catch (e) { /* ignore */ }
  }

  function getDateKey(offsetDays) {
    var d = new Date();
    if (offsetDays) d.setDate(d.getDate() + offsetDays);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function ensureDailyFields(s) {
    if (!s) return;
    var today = getDateKey(0);
    var yesterday = getDateKey(-1);

    if (!s.daily) {
      s.daily = { visitStreak: 1, lastVisitDate: today, lastClaimDate: "", cycleDay: 1 };
    } else if (s.daily.lastVisitDate !== today) {
      if (s.daily.lastVisitDate === yesterday) {
        s.daily.visitStreak = (s.daily.visitStreak || 0) + 1;
      } else if (s.daily.lastVisitDate) {
        if ((s.shields || 0) > 0 && (s.daily.visitStreak || 0) >= 2) {
          s.shields -= 1;
          s.daily.visitStreak += 1;
          setTimeout(function () {
            showToast("🛡 Streak Shield saved your " + s.daily.visitStreak + "-Day Daily Streak!");
          }, 500);
        } else {
          s.daily.visitStreak = 1;
        }
      }
      s.daily.lastVisitDate = today;
    }

    if (!s.dailyQuests || s.dailyQuests.date !== today) {
      s.dailyQuests = {
        date: today,
        progress: { quiz3: 0, boss1: 0, bond5: 0 },
        claimed: { quiz3: false, boss1: false, bond5: false },
        grandClaimed: false
      };
    }

    /* EXP Zone: Living Multi-Color Orb (Daily reset at midnight!) */
    if (!s.expZone || s.expZone.date !== today) {
      s.expZone = {
        date: today,
        orbLevel: 3,
        peakOrb: 3,
        locked: false,
        xpToday: 0,
        correctToday: 0,
        streak: 0,
        resonance: 0,
        fastestSec: null
      };
    } else {
      if (typeof s.expZone.orbLevel !== "number") s.expZone.orbLevel = 3;
      if (s.expZone.orbLevel <= 0) s.expZone.locked = true;
    }

    /* Operant Care Inventory, Fixed-Interval Farm, Breeding Hatchery & Battle Mastery */
    if (typeof s.berries !== "number") s.berries = 2;
    if (typeof s.remedies !== "number") s.remedies = 2;
    if (typeof s.poffins !== "number") s.poffins = 0;
    if (!s.tokens) s.tokens = { hearts: 0, stardust: 0, bp: 0 };
    if (typeof s.tokens.hearts !== "number") s.tokens.hearts = 0;
    if (typeof s.tokens.stardust !== "number") s.tokens.stardust = 0;
    if (typeof s.tokens.bp !== "number") s.tokens.bp = 0;
    if (typeof s.shinyCharmActive !== "boolean") s.shinyCharmActive = false;
    if (!s.shaping) s.shaping = { claimed: [], completed: { hatch_first: true } };
    if (!Array.isArray(s.shaping.claimed)) s.shaping.claimed = [];
    if (!s.shaping.completed) s.shaping.completed = { hatch_first: true };
    s.shaping.completed.hatch_first = true;

    if (!s.farm) s.farm = { readyAt: 0 };
    if (typeof s.egg === "undefined") s.egg = null;
    if (typeof s.breedCooldownUntil !== "number") s.breedCooldownUntil = 0;
    if (typeof s.hasBredBefore !== "boolean") s.hasBredBefore = false;
    if (typeof s.battleWins !== "number") s.battleWins = 0;
    if (typeof s.battleWinStreak !== "number") s.battleWinStreak = 0;
    if (typeof s.battleCrateProgress !== "number") s.battleCrateProgress = 0;
    if (typeof s.nuzlockeMode !== "boolean") s.nuzlockeMode = false;

    if (Array.isArray(s.pets)) {
      s.pets.forEach(function (p) {
        ensurePetCare(p);
        tickPetCare(p);
      });
    }
  }

  function addTokens(hearts, stardust, bp) {
    if (!state) return;
    ensureDailyFields(state);
    if (hearts) state.tokens.hearts += hearts;
    if (stardust) state.tokens.stardust += stardust;
    if (bp) state.tokens.bp += bp;
  }

  function getActiveShapingStep() {
    if (!state || !DATA.shapingSteps) return null;
    ensureDailyFields(state);
    for (var i = 0; i < DATA.shapingSteps.length; i++) {
      var st = DATA.shapingSteps[i];
      if (state.shaping.claimed.indexOf(st.id) === -1) return st;
    }
    return null;
  }

  function markShapingDone(stepId) {
    if (!state || !stepId) return;
    ensureDailyFields(state);
    if (state.shaping.completed[stepId]) return;
    state.shaping.completed[stepId] = true;
    saveState();
    var active = getActiveShapingStep();
    if (active && active.id === stepId && window.VCS_FEEDBACK) {
      window.VCS_FEEDBACK.showMotivationBanner(
        "🎓 Trainer Journey Step " + active.step + " Ready!",
        active.icon + " " + active.title + " — Claim your reward on My Pet!",
        "gold"
      );
    }
  }

  function advanceEggIncubation() {
    if (!state || !state.egg) return;
    if (state.egg.steps >= state.egg.target) return;
    state.egg.steps += 1;
    saveState();
    if (state.egg.steps >= state.egg.target && window.VCS_FEEDBACK) {
      window.VCS_FEEDBACK.showMotivationBanner(
        "🐣 MYSTIC EGG READY TO HATCH!",
        "5/5 Quiz Steps complete! Go to My Pet to hatch & roll Genetic IVs + Shiny odds!",
        "violet"
      );
    }
  }

  function bumpDailyQuest(questId, amount) {
    if (!state) return;
    ensureDailyFields(state);
    var q = DATA.dailyQuests.filter(function (x) { return x.id === questId; })[0];
    if (!q) return;
    var prev = state.dailyQuests.progress[questId] || 0;
    var next = Math.min(q.target, prev + (amount || 1));
    state.dailyQuests.progress[questId] = next;
    saveState();
    if (prev < q.target && next >= q.target && window.VCS_FEEDBACK) {
      window.VCS_FEEDBACK.showMotivationBanner("🎯 Daily Quest Complete!", q.icon + " " + q.title + " — Claim your reward on My Pet!", "gold");
    }
  }

  function loadStateForId(normId, importLegacy) {
    if (!normId) return null;
    try {
      var raw = localStorage.getItem(getStorageKeyForId(normId));
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.pets) && parsed.pets.length > 0) {
          ensureDailyFields(parsed);
          return parsed;
        }
      }
      if (importLegacy) {
        var legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw) {
          var legacyParsed = JSON.parse(legacyRaw);
          if (legacyParsed && Array.isArray(legacyParsed.pets) && legacyParsed.pets.length > 0) {
            ensureDailyFields(legacyParsed);
            localStorage.setItem(getStorageKeyForId(normId), JSON.stringify(legacyParsed));
            localStorage.removeItem(LEGACY_STORAGE_KEY);
            return legacyParsed;
          }
        }
      }
    } catch (e) { return null; }
    return null;
  }

  function makePetObj(name, speciesId, opts) {
    var sp = getSpecies(speciesId);
    var o = opts || {};
    var secondSkill = sp.starterSkill === "foxfire-lens" ? "chicago-aegis" : "foxfire-lens";
    return {
      id: "pet_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      name: (name || "").trim().slice(0, 18) || sp.name,
      species: sp.id,
      xp: 0,
      bond: 0,
      mysticPath: "none",
      shiny: Boolean(o.shiny),
      ivs: o.ivs || {
        hp: 8 + Math.floor(Math.random() * 5),
        power: 8 + Math.floor(Math.random() * 5),
        speed: 8 + Math.floor(Math.random() * 5),
        focus: 8 + Math.floor(Math.random() * 5)
      },
      care: { fullness: 82, cleanliness: 88, mood: 88, sick: false, runaway: false, lastTickAt: Date.now() },
      bonusStats: { hp: 0, power: 0, speed: 0, focus: 0 },
      equippedSkills: [sp.starterSkill, secondSkill],
      cosmetics: {
        palette: o.palette || sp.defaultPalette,
        backdrop: sp.defaultBackdrop,
        headgear: "none",
        relic: "none",
        cardFx: o.shiny ? "aurora-prism" : "none",
        frame: o.shiny ? "celestial" : "classic",
        aura: o.shiny ? "starfall" : "soft",
        eyes: "starry"
      }
    };
  }

  function ensureBaseState(gradeBand) {
    if (state) return;
    var freeOwned = {};
    Object.keys(DATA.cosmetics).forEach(function (cat) {
      freeOwned[cat] = DATA.cosmetics[cat].filter(function (x) { return x.cost === 0; }).map(function (x) { return x.id; });
    });
    state = {
      version: 3,
      gradeBand: gradeBand || "6-8",
      coins: 80,
      shields: 1,
      berries: 2,
      remedies: 2,
      streak: 0,
      bestStreak: 0,
      feverRemaining: 0,
      chestProgress: 0,
      freeChests: 0,
      badges: [],
      unlockedSkills: DATA.skills.filter(function (s) { return s.unlockLevel <= 1; }).map(function (s) { return s.id; }),
      owned: freeOwned,
      pets: [],
      activePetId: ""
    };
    ensureDailyFields(state);
  }

  function awardProgress(xpGain, coinGain, statHint, statBoost, anchorEl) {
    var pet = getActivePet();
    if (!pet) return;
    var prevLevel = computeLevel(pet.xp);
    var prevStage = computeStage(prevLevel).stage;

    pet.xp = Math.max(0, (pet.xp || 0) + xpGain);
    state.coins = Math.max(0, (state.coins || 0) + coinGain);

    if (statBoost && statBoost > 0) {
      pet.bonusStats.hp += statBoost * 2;
      if (statHint === "power") pet.bonusStats.power += statBoost;
      else if (statHint === "speed") pet.bonusStats.speed += statBoost;
      else if (statHint === "focus") pet.bonusStats.focus += statBoost;
      else {
        pet.bonusStats.power += 1;
        pet.bonusStats.speed += 1;
        pet.bonusStats.focus += 1;
      }
    }

    var newLevel = computeLevel(pet.xp);
    var newStage = computeStage(newLevel).stage;
    if (newStage >= 2) markShapingDone("master_evolve");

    saveState();
    renderAll();

    if (newStage > prevStage) {
      var evolvedName = getEvolvedName(getSpecies(pet.species), newStage);
      playTone(660, 0.2, "square");
      setTimeout(function () { playTone(880, 0.28, "square"); }, 140);
      showToast("✨ EVOLUTION! " + pet.name + " evolved into " + evolvedName + " (Stage " + newStage + ")!");
      if (window.VCS_FEEDBACK) {
        window.VCS_FEEDBACK.celebrate(anchorEl || document.getElementById("hud-level"), "★ EVOLVED: " + evolvedName + "!");
        if (newStage === 3) {
          window.VCS_FEEDBACK.showMotivationBanner("✦ Stage 3 Unlocked!", "Visit My Pet to choose Solar, Lunar, or Astral Mystic Ascension!", "violet");
        }
      }
    } else if (newLevel > prevLevel) {
      playTone(587, 0.16, "triangle");
      showToast("★ LEVEL UP! " + pet.name + " reached Level " + newLevel + "!");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(anchorEl || document.getElementById("hud-level"), "★ LEVEL " + newLevel + "!");
    } else if (xpGain > 0 || coinGain > 0) {
      playTone(480, 0.1, "triangle");
      if (window.VCS_FEEDBACK) {
        window.VCS_FEEDBACK.reward(anchorEl || document.getElementById("hud-coins"), "+" + xpGain + " XP · +" + coinGain + " Coins", "gold");
      }
    }
  }

  /* Variable-Ratio Surprise Jackpot Drop */
  function rollLuckyJackpot(anchorEl) {
    if (!window.VCS_FEEDBACK || !window.VCS_FEEDBACK.rollCuriosityBonus()) return null;
    var pet = getActivePet();
    var drops = [
      { label: "✦ LUCKY JACKPOT! +30 Coins", coins: 30, xp: 0, stats: 0 },
      { label: "✦ STARLIGHT SURGE! +40 XP", coins: 10, xp: 40, stats: 0 },
      { label: "✦ MYSTIC SPARK! +2 All Stats", coins: 15, xp: 15, stats: 2 }
    ];
    var pick = drops[Math.floor(Math.random() * drops.length)];
    state.coins += pick.coins;
    sessionStats.coins += pick.coins;
    if (pet) {
      pet.xp += pick.xp;
      if (pick.stats > 0) {
        pet.bonusStats.hp += 6;
        pet.bonusStats.power += pick.stats;
        pet.bonusStats.speed += pick.stats;
        pet.bonusStats.focus += pick.stats;
      }
    }
    saveState();
    renderAll();
    window.VCS_FEEDBACK.curiosityBurst(anchorEl || document.getElementById("hud-coins"), pick.label);
    return pick.label;
  }

  /* ------------------------------------------------------------------------
     ONBOARDING / ADOPT NEW COMPANION
     ------------------------------------------------------------------------ */
  function renderOnboarding() {
    var titleEl = document.getElementById("onboarding-title");
    var subEl = document.getElementById("onboarding-sub");
    var btnEl = document.getElementById("start-journey-btn");
    var cancelBtn = document.getElementById("cancel-adopt-btn");

    if (onboardingMode === "adopt") {
      titleEl.textContent = "Adopt a New Sanctuary Companion";
      subEl.textContent = "Pick another adorable mystical species to raise, customize, and bring into VCS Staff Boss Battles!";
      btnEl.textContent = "Adopt Companion (" + DATA.config.adoptSlotCost + " Coins) →";
      cancelBtn.hidden = false;
    } else {
      titleEl.textContent = "Hatch Your Mystical Companion";
      subEl.textContent = "Answer VCS quizzes to evolve your pet across 5 mystical forms, unlock holographic card effects & chests, and challenge 18 real Vermont Commons School faculty bosses!";
      btnEl.textContent = "Hatch Companion →";
      cancelBtn.hidden = true;
    }

    var grid = document.getElementById("species-picker");
    grid.innerHTML = "";
    DATA.species.forEach(function (sp) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "species-card" + (sp.id === selectedStarterId ? " is-selected" : "");
      card.id = "starter-" + sp.id;
      card.innerHTML =
        '<div class="species-top-row">' +
          '<span class="dex-tag">' + sp.dexNo + " · " + sp.topicName + "</span>" +
          renderTypePill(sp.element, true) +
        "</div>" +
        '<div class="species-art">' +
          ART.renderPetSVG({
            species: sp.id,
            stage: 2,
            cosmetics: { palette: sp.defaultPalette, backdrop: sp.defaultBackdrop, cardFx: "starlight-rain", aura: "wisps", eyes: "starry" }
          }) +
        "</div>" +
        '<span class="species-tradition">' + sp.tradition + "</span>" +
        '<div class="species-name">' + sp.name + "</div>" +
        '<div class="evo-chain-preview">' + sp.evolutions.join(" → ") + "</div>" +
        '<p class="species-blurb">' + sp.blurb + "</p>";
      card.addEventListener("click", function () {
        selectedStarterId = sp.id;
        renderOnboarding();
      });
      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     TAB 1: MY PET & SANCTUARY DASHBOARD
     ------------------------------------------------------------------------ */
  function renderDashboard() {
    var pet = getActivePet();
    if (!pet) return;
    var sp = getSpecies(pet.species);
    var info = computeStats(pet);
    var evolvedName = getEvolvedName(sp, info.stage.stage);
    var thresholds = DATA.config.levelThresholds;
    var currentFloor = thresholds[info.level - 1] || 0;
    var nextCeiling = thresholds[info.level] || thresholds[thresholds.length - 1];
    var isMax = info.level >= thresholds.length;
    var pct = isMax ? 100 : Math.min(100, Math.round(((pet.xp - currentFloor) / (nextCeiling - currentFloor)) * 100));

    /* Top HUD */
    ensureDailyFields(state);
    var hudDaily = document.getElementById("hud-daily-streak");
    var hudLv = document.getElementById("hud-level");
    var hudCoins = document.getElementById("hud-coins");
    var hudStreak = document.getElementById("hud-streak");
    var hudShields = document.getElementById("hud-shields");
    if (hudDaily) {
      hudDaily.textContent = "🗓 " + state.daily.visitStreak + "d";
      hudDaily.hidden = false;
    }
    var hudIdBtn = document.getElementById("hud-student-id");
    var hudIdText = document.getElementById("hud-student-id-text");
    if (hudIdBtn && hudIdText && currentStudentId) {
      hudIdText.textContent = currentStudentDisplay || currentStudentId;
      hudIdBtn.hidden = false;
    }
    var saveMenuBtn = document.getElementById("open-save-modal");
    if (saveMenuBtn) saveMenuBtn.hidden = false;
    hudLv.textContent = "Lv. " + info.level;
    hudCoins.textContent = "★ " + state.coins;
    hudShields.textContent = "🛡 " + state.shields;
    var mult = getStreakMultiplier();
    hudStreak.textContent = state.feverRemaining > 0
      ? "🔥 2x"
      : "🔥 " + state.streak;
    hudStreak.classList.toggle("is-fever", state.feverRemaining > 0);
    hudLv.hidden = hudCoins.hidden = hudStreak.hidden = hudShields.hidden = false;

    /* 7-Day Daily Check-In Banner */
    var today = getDateKey(0);
    var dailyClaimedToday = state.daily.lastClaimDate === today;
    var curDay = state.daily.cycleDay || 1;
    var claimedDay = curDay === 1 ? 7 : curDay - 1;
    var dailyBanner = document.getElementById("daily-checkin-card");
    if (dailyBanner) dailyBanner.classList.toggle("is-claimed", dailyClaimedToday);
    var dailyKicker = document.getElementById("daily-streak-kicker");
    if (dailyKicker) {
      dailyKicker.textContent = "🗓 " + state.daily.visitStreak + "-DAY STREAK · DAY " + curDay + " OF 7";
    }
    var dailyHeading = document.getElementById("daily-banner-heading");
    if (dailyHeading) {
      var curDr = DATA.dailyRewards && DATA.dailyRewards[curDay - 1];
      dailyHeading.textContent = dailyClaimedToday
        ? "✓ Checked in! Day " + curDay + " tomorrow"
        : "Today: " + (curDr ? curDr.icon + " " + curDr.label : "Daily Gift Ready");
    }
    var claimDailyBtn = document.getElementById("claim-daily-btn");
    if (claimDailyBtn) {
      claimDailyBtn.disabled = dailyClaimedToday;
      claimDailyBtn.textContent = dailyClaimedToday
        ? "✓ Claimed"
        : "🎁 Claim Day " + curDay;
    }

    var calEl = document.getElementById("daily-calendar");
    if (calEl && DATA.dailyRewards) {
      calEl.innerHTML = "";
      DATA.dailyRewards.forEach(function (dr) {
        var isDone = dailyClaimedToday ? dr.day <= claimedDay : dr.day < curDay;
        var isToday = !dailyClaimedToday && dr.day === curDay;
        var cell = document.createElement("div");
        cell.className = "daily-day" + (isDone ? " is-done" : "") + (isToday ? " is-today" : "") + (dr.day === 7 ? " is-day7" : "");
        cell.innerHTML =
          '<span class="daily-day-num">Day ' + dr.day + (isDone ? " ✓" : "") + "</span>" +
          '<span class="daily-day-icon">' + dr.icon + "</span>" +
          '<span class="daily-day-lbl">' + dr.label + "</span>";
        calEl.appendChild(cell);
      });
    }

    /* Today's 3 Daily Quests */
    var questsWrap = document.getElementById("daily-quests-list");
    var readyQuestCount = 0;
    var claimedQuestCount = 0;
    if (questsWrap && DATA.dailyQuests) {
      questsWrap.innerHTML = "";
      DATA.dailyQuests.forEach(function (dq) {
        var prog = Math.min(dq.target, state.dailyQuests.progress[dq.id] || 0);
        var claimed = Boolean(state.dailyQuests.claimed[dq.id]);
        var ready = !claimed && prog >= dq.target;
        if (ready) readyQuestCount += 1;
        if (claimed) claimedQuestCount += 1;
        var qPct = Math.round((prog / dq.target) * 100);

        var row = document.createElement("div");
        row.className = "quest-row" + (ready ? " is-ready" : "") + (claimed ? " is-claimed" : "");
        row.innerHTML =
          "<div>" +
            '<div class="quest-row-title">' + dq.icon + " " + dq.title + " (" + prog + "/" + dq.target + ")</div>" +
            '<div class="quest-row-meta">Reward: +' + dq.coins + " Coins · +" + dq.xp + " XP" + (dq.shields ? " · +1 🛡" : "") + "</div>" +
            '<div class="meter meter--thin"><div class="meter-fill meter-fill--hp" style="width:' + qPct + '%"></div></div>' +
          "</div>";

        var qBtn = document.createElement("button");
        qBtn.type = "button";
        qBtn.className = "arcade-btn arcade-btn--sm " + (ready ? "arcade-btn--gold" : claimed ? "" : "arcade-btn--primary");
        if (claimed) {
          qBtn.disabled = true;
          qBtn.textContent = "Claimed ✓";
        } else if (ready) {
          qBtn.textContent = "🎁 Claim!";
          qBtn.addEventListener("click", function () {
            state.dailyQuests.claimed[dq.id] = true;
            if (dq.shields) state.shields += dq.shields;
            awardProgress(dq.xp, dq.coins, "mixed", 1, qBtn);
            if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(qBtn, "🎯 Quest Claimed!");
            showToast("Quest Complete: +" + dq.coins + " Coins & +" + dq.xp + " XP!");
          });
        } else {
          qBtn.textContent = dq.cta;
          qBtn.addEventListener("click", function () {
            if (dq.actionTab === "pet") {
              var artEl = document.getElementById("pet-stage-art");
              if (artEl) artEl.scrollIntoView({ behavior: "smooth", block: "center" });
            } else {
              switchTab(dq.actionTab);
            }
          });
        }
        row.appendChild(qBtn);
        questsWrap.appendChild(row);
      });
    }

    var qSummary = document.getElementById("daily-quests-summary");
    if (qSummary) qSummary.textContent = claimedQuestCount + " / 3 Done";

    var grandReady = claimedQuestCount === 3 && !state.dailyQuests.grandClaimed;
    var grandBtn = document.getElementById("claim-all-quests-btn");
    if (grandBtn) grandBtn.hidden = !grandReady;

    /* Shaping: 6-Step Trainer Journey (Successive Approximations) */
    var activeShape = getActiveShapingStep();
    var shapingReady = Boolean(activeShape && state.shaping.completed[activeShape.id]);
    var shapingCard = document.getElementById("shaping-card");
    if (shapingCard && DATA.shapingSteps) {
      var claimedCount = state.shaping.claimed.length;
      var totalSteps = DATA.shapingSteps.length;
      var shPill = document.getElementById("shaping-progress-pill");
      var shPips = document.getElementById("shaping-pips");
      var shTitle = document.getElementById("shaping-title");
      var shHint = document.getElementById("shaping-hint");
      var shReward = document.getElementById("shaping-reward");
      var shBtn = document.getElementById("shaping-action-btn");

      if (shPips) {
        shPips.innerHTML = "";
        for (var si = 0; si < totalSteps; si++) {
          var spip = document.createElement("span");
          spip.className = "pip" + (si < claimedCount ? " is-chest" : si === claimedCount && shapingReady ? " is-lit" : "");
          shPips.appendChild(spip);
        }
      }

      if (!activeShape) {
        shapingCard.classList.remove("is-ready");
        shapingCard.classList.add("is-complete");
        if (shPill) shPill.textContent = "🎓 Mastered (6/6) ✓";
        if (shTitle) shTitle.textContent = "👑 Trainer Journey Complete!";
        if (shHint) shHint.textContent = "You mastered Care, Quizzes, Bosses, Chaining, Token Exchange & Evolution!";
        if (shReward) shReward.textContent = "";
        if (shBtn) shBtn.hidden = true;
      } else {
        shapingCard.classList.toggle("is-ready", shapingReady);
        shapingCard.classList.remove("is-complete");
        if (shPill) shPill.textContent = "🎓 Step " + activeShape.step + " / " + totalSteps;
        if (shTitle) shTitle.textContent = activeShape.icon + " " + activeShape.title;
        if (shHint) shHint.textContent = activeShape.hint;
        if (shReward) shReward.textContent = "Reward: " + activeShape.rewardLabel;
        if (shBtn) {
          shBtn.hidden = false;
          shBtn.className = "arcade-btn " + (shapingReady ? "arcade-btn--gold" : "arcade-btn--primary arcade-btn--sm");
          shBtn.textContent = shapingReady ? "🎁 Claim Step " + activeShape.step + "!" : activeShape.cta + " →";
        }
      }
    }

    /* Token Economy Secondary Wallet */
    var tokHeartsEl = document.getElementById("tok-hearts");
    var tokDustEl = document.getElementById("tok-stardust");
    var tokBpEl = document.getElementById("tok-bp");
    if (tokHeartsEl) tokHeartsEl.textContent = String(state.tokens.hearts || 0);
    if (tokDustEl) tokDustEl.textContent = String(state.tokens.stardust || 0);
    if (tokBpEl) tokBpEl.textContent = String(state.tokens.bp || 0);

    /* Chaining: Starlight Kitchen -> Radiance -> Prism Evolution */
    var radVal = Math.min(100, pet.radiance || 0);
    var poffinPill = document.getElementById("poffin-stock-pill");
    if (poffinPill) poffinPill.textContent = "🧁 " + (state.poffins || 0) + " Poffin" + (state.poffins === 1 ? "" : "s");
    var radValEl = document.getElementById("pet-radiance-val");
    var radBarEl = document.getElementById("pet-radiance-bar");
    if (radValEl) radValEl.textContent = pet.prismEvolved ? "100 / 100 · 👑 PRISM ASCENDED!" : radVal + " / 100";
    if (radBarEl) radBarEl.style.width = (pet.prismEvolved ? 100 : radVal) + "%";

    var link1 = document.getElementById("chain-link-1");
    var link2 = document.getElementById("chain-link-2");
    var link3 = document.getElementById("chain-link-3");
    var link4 = document.getElementById("chain-link-4");
    var hasBerries = (state.berries || 0) >= 2 || (state.poffins || 0) > 0 || radVal > 0 || pet.prismEvolved;
    var hasPoffin = (state.poffins || 0) > 0 || radVal > 0 || pet.prismEvolved;
    var hasRad100 = radVal >= 100 || pet.prismEvolved;
    if (link1) { link1.classList.toggle("is-done", hasBerries); link1.classList.toggle("is-active", !hasBerries); }
    if (link2) { link2.classList.toggle("is-done", hasPoffin); link2.classList.toggle("is-active", hasBerries && !hasPoffin); }
    if (link3) { link3.classList.toggle("is-done", hasRad100); link3.classList.toggle("is-active", hasPoffin && !hasRad100); }
    if (link4) { link4.classList.toggle("is-done", Boolean(pet.prismEvolved)); link4.classList.toggle("is-active", hasRad100 && !pet.prismEvolved); }

    var craftBtn = document.getElementById("craft-poffin-btn");
    if (craftBtn) {
      var canCraft = (state.berries || 0) >= 2 && (state.tokens.stardust || 0) >= 2;
      craftBtn.disabled = !canCraft;
      craftBtn.textContent = "🧁 Craft Poffin (2 🍎 + 2 ✨)";
    }
    var feedPofBtn = document.getElementById("feed-poffin-btn");
    if (feedPofBtn) {
      feedPofBtn.disabled = (state.poffins || 0) <= 0 || pet.prismEvolved || radVal >= 100;
      feedPofBtn.textContent = pet.prismEvolved ? "👑 Prism Ascended!" : "✨ Feed Poffin (+25 Radiance)";
    }
    var prismBtn = document.getElementById("trigger-prism-btn");
    if (prismBtn) {
      prismBtn.hidden = pet.prismEvolved || radVal < 100;
    }

    var farmReady = Date.now() >= (state.farm.readyAt || 0);
    var eggReady = Boolean(state.egg && state.egg.steps >= state.egg.target);
    var prismReady = !pet.prismEvolved && radVal >= 100;
    var statusFlags = getPetStatusFlags(pet);
    var hasCareUrgent = statusFlags.hungry || statusFlags.messy || statusFlags.sick || statusFlags.runaway;

    /* Tab & Sub-Tab Notification Pings */
    var pingPet = document.getElementById("ping-pet");
    if (pingPet) {
      var petAlerts = (dailyClaimedToday ? 0 : 1) + (shapingReady ? 1 : 0) + readyQuestCount + (grandReady ? 1 : 0) + (farmReady ? 1 : 0) + (eggReady ? 1 : 0) + (prismReady ? 1 : 0) + (hasCareUrgent ? 1 : 0);
      pingPet.hidden = petAlerts === 0;
      pingPet.textContent = String(petAlerts);
    }
    var dotToday = document.getElementById("dot-pet-today");
    if (dotToday) dotToday.hidden = !(readyQuestCount > 0 || grandReady || farmReady || state.freeChests > 0);
    var dotEvolve = document.getElementById("dot-pet-evolve");
    if (dotEvolve) dotEvolve.hidden = !(eggReady || prismReady);
    var sancTabCount = document.getElementById("sanctuary-tab-count");
    if (sancTabCount) sancTabCount.textContent = String(state.pets.length);
    var pingShop = document.getElementById("ping-shop");
    if (pingShop) {
      pingShop.hidden = state.freeChests <= 0;
      pingShop.textContent = String(state.freeChests);
    }

    /* Pet Stage Card + Care Alerts + IV & Shiny Metadata */
    document.getElementById("pet-display-name").textContent = (pet.shiny ? "★ " : "") + pet.name + " the " + evolvedName;
    document.getElementById("pet-display-meta").textContent = "Stage " + info.stage.stage + " · " + info.stage.name + (pet.prismEvolved ? " · 👑 Prism Radiant" : "");
    document.getElementById("pet-display-band").textContent = "Grades " + state.gradeBand;
    document.getElementById("pet-bond-label").textContent = "♥ Bond Lv. " + info.bondLv;
    var ivLbl = document.getElementById("pet-iv-label");
    if (ivLbl && info.ivSummary) {
      ivLbl.textContent = "🧬 " + info.ivSummary.stars + " (" + info.ivSummary.pct + "% IV)";
    }

    var pathObj = DATA.mysticPaths.filter(function (p) { return p.id === pet.mysticPath; })[0];
    document.getElementById("pet-type-row").innerHTML =
      renderTypePill(sp.element, false) +
      '<span class="ability-chip">' + sp.ability.name + "</span>" +
      (pet.shiny ? '<span class="ability-chip" style="border-color:#facc15;color:#fde047;">✨ SHINY</span>' : "") +
      (pet.prismEvolved ? '<span class="ability-chip" style="border-color:#38bdf8;color:#bae6fd;">👑 PRISM +12%</span>' : "") +
      (pet.mysticPath && pet.mysticPath !== "none" && pathObj ? '<span class="ability-chip" style="border-color:' + pathObj.color + ';color:#fde68a;">' + pathObj.name + "</span>" : "");

    /* Negative Reinforcement / Neglect Alert Strip */
    var alertBanner = document.getElementById("pet-alert-banner");
    var alertText = document.getElementById("pet-alert-text");
    var rescueBtn = document.getElementById("rescue-pet-btn");
    if (alertBanner && alertText) {
      var alertMsgs = [];
      if (statusFlags.runaway) alertMsgs.push("💨 " + pet.name + " wandered off from neglect!");
      else {
        if (statusFlags.sick) alertMsgs.push("🤢 Overfed & Sluggish (-15% Spd) — Give 💊 Remedy!");
        if (statusFlags.messy) alertMsgs.push("🧹 Dusty & Messy (-10% Foc) — Click 🫧 Wash!");
        if (statusFlags.hungry) alertMsgs.push("🍽 Hungry (-10% Pwr) — Click 🍎 Feed!");
      }
      alertBanner.hidden = alertMsgs.length === 0;
      if (alertMsgs.length) alertText.textContent = alertMsgs[0];
      if (rescueBtn) {
        rescueBtn.hidden = !statusFlags.runaway;
        rescueBtn.textContent = state.coins >= DATA.config.rescueRunawayCost ? "Bring Back (" + DATA.config.rescueRunawayCost + "c)" : "Bring Back (Free)";
      }
    }

    document.getElementById("pet-stage-art").innerHTML = ART.renderPetSVG({
      species: pet.species,
      stage: info.stage.stage,
      mysticPath: pet.mysticPath,
      cosmetics: pet.cosmetics,
      status: statusFlags
    });

    /* Live Care Meters & 4-Button Care Bar */
    var care = pet.care;
    var fVal = document.getElementById("care-fullness-val");
    var fBar = document.getElementById("care-fullness-bar");
    var cVal = document.getElementById("care-clean-val");
    var cBar = document.getElementById("care-clean-bar");
    var mVal = document.getElementById("care-mood-val");
    var mBar = document.getElementById("care-mood-bar");
    if (fVal && fBar) {
      fVal.textContent = care.fullness + "%";
      fBar.style.width = care.fullness + "%";
      fBar.classList.toggle("meter-fill--warn", care.fullness < 40 || care.fullness >= 95);
    }
    if (cVal && cBar) {
      cVal.textContent = care.cleanliness + "%";
      cBar.style.width = care.cleanliness + "%";
      cBar.classList.toggle("meter-fill--warn", care.cleanliness < 40);
    }
    if (mVal && mBar) {
      mVal.textContent = care.mood + "%";
      mBar.style.width = care.mood + "%";
      mBar.classList.toggle("meter-fill--warn", care.mood < 40);
    }

    var berryPill = document.getElementById("berry-count-pill");
    if (berryPill) berryPill.textContent = String(state.berries || 0);
    var remedyPill = document.getElementById("remedy-count-pill");
    if (remedyPill) remedyPill.textContent = String(state.remedies || 0);

    var feedBtn = document.getElementById("care-feed-btn");
    var washBtn = document.getElementById("care-wash-btn");
    var petBtn = document.getElementById("care-pet-btn");
    var remBtn = document.getElementById("care-remedy-btn");
    if (feedBtn) {
      feedBtn.classList.toggle("is-urgent", statusFlags.hungry && !statusFlags.runaway);
      feedBtn.disabled = statusFlags.runaway;
    }
    if (washBtn) {
      washBtn.classList.toggle("is-urgent", statusFlags.messy && !statusFlags.runaway);
      washBtn.disabled = statusFlags.runaway;
    }
    if (petBtn) petBtn.disabled = statusFlags.runaway;
    if (remBtn) {
      remBtn.classList.toggle("is-urgent", statusFlags.sick && !statusFlags.runaway);
      remBtn.disabled = statusFlags.runaway || state.remedies <= 0;
    }

    document.getElementById("pet-level-label").textContent = "Level " + info.level;
    document.getElementById("pet-xp-label").textContent = isMax ? pet.xp + " XP (MAX)" : pet.xp + " / " + nextCeiling + " XP";
    document.getElementById("pet-xp-bar").style.width = pct + "%";

    /* Operant Dopamine Gauges: Streak Fever, Fixed-Ratio Chest, Fixed-Interval Berry Farm, Fixed-Ratio Battle Crate */
    var feverBox = document.getElementById("fever-box");
    feverBox.classList.toggle("is-fever", state.feverRemaining > 0);
    document.getElementById("fever-mult-label").textContent = state.feverRemaining > 0 ? "🔥 2.0x FEVER!" : mult + "x";
    document.getElementById("fever-sub").textContent = state.feverRemaining > 0
      ? "FEVER ACTIVE! " + state.feverRemaining + " boosted quizzes left (2x Coins & 1.5x XP)!"
      : "Hit 5 streak to trigger FEVER MODE! (🛡 " + state.shields + " Shield" + (state.shields === 1 ? "" : "s") + ")";
    var feverPips = document.getElementById("fever-pips");
    feverPips.innerHTML = "";
    var litCount = state.feverRemaining > 0 ? 5 : Math.min(5, state.streak);
    for (var f = 0; f < 5; f++) {
      var fp = document.createElement("span");
      fp.className = "pip" + (f < litCount ? " is-lit" : "");
      feverPips.appendChild(fp);
    }

    document.getElementById("chest-ready-count").textContent = state.freeChests + " Ready";
    var chestPips = document.getElementById("chest-pips");
    chestPips.innerHTML = "";
    for (var c = 0; c < 5; c++) {
      var cp = document.createElement("span");
      cp.className = "pip" + (c < state.chestProgress || state.freeChests > 0 ? " is-chest" : "");
      chestPips.appendChild(cp);
    }
    var freeChestBtn = document.getElementById("open-free-chest-btn");
    freeChestBtn.disabled = state.freeChests <= 0;
    freeChestBtn.textContent = state.freeChests > 0
      ? "🎁 Open Free Chest (" + state.freeChests + ")"
      : (5 - state.chestProgress) + " more quizzes for Free Chest";

    /* Fixed-Interval Starlight Berry Farm */
    renderFarmAndHatcheryClocks();

    /* Fixed-Ratio Battle Crate (Every 3 Wins) */
    var wsLbl = document.getElementById("win-streak-label");
    if (wsLbl) wsLbl.textContent = "Streak: " + (state.battleWinStreak || 0);
    var bcPips = document.getElementById("battle-crate-pips");
    if (bcPips) {
      bcPips.innerHTML = "";
      for (var bw = 0; bw < DATA.config.battleWinsPerCrate; bw++) {
        var bpip = document.createElement("span");
        bpip.className = "pip" + (bw < (state.battleCrateProgress || 0) ? " is-lit" : "");
        bcPips.appendChild(bpip);
      }
    }

    /* Stats */
    document.getElementById("stat-hp").textContent = info.hp;
    document.getElementById("stat-power").textContent = info.power;
    document.getElementById("stat-speed").textContent = info.speed;
    document.getElementById("stat-focus").textContent = info.focus;

    /* 5-Stage Evolution Track */
    var evoEl = document.getElementById("evo-track");
    evoEl.innerHTML = "";
    DATA.stages.forEach(function (st) {
      var div = document.createElement("div");
      div.className = "evo-step" + (info.level >= st.minLevel ? " is-reached" : "");
      div.innerHTML = "<strong>" + getEvolvedName(sp, st.stage) + "</strong><span>Lv. " + st.minLevel + "+</span>";
      evoEl.appendChild(div);
    });

    /* Mystic Ascension Path (Solar / Lunar / Astral at Lv. 8) */
    var pathGrid = document.getElementById("mystic-path-grid");
    pathGrid.innerHTML = "";
    DATA.mysticPaths.slice(1).forEach(function (mp) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "path-btn" + (pet.mysticPath === mp.id ? " is-active" : "");
      btn.disabled = info.level < mp.unlockLevel;
      btn.innerHTML = "<strong>" + mp.name + "</strong><span>" + mp.desc + "</span>";
      btn.addEventListener("click", function () {
        if (info.level < mp.unlockLevel) return;
        pet.mysticPath = mp.id;
        saveState();
        renderAll();
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(btn, "✦ " + mp.name + " Awakened!");
        showToast(pet.name + " ascended along the " + mp.name + "!");
      });
      pathGrid.appendChild(btn);
    });

    /* Breeding & Egg Hatchery */
    var hatchIdle = document.getElementById("hatchery-idle");
    var hatchActive = document.getElementById("hatchery-active");
    var partnerSel = document.getElementById("breed-partner-select");
    if (hatchIdle && hatchActive) {
      if (state.egg) {
        hatchIdle.hidden = true;
        hatchActive.hidden = false;
        var eDone = state.egg.steps >= state.egg.target;
        document.getElementById("egg-title").textContent = eDone
          ? "✨ Mystic Egg is Cracking Open!"
          : state.egg.parentAName + " × " + state.egg.parentBName + " Egg";
        document.getElementById("egg-steps-label").textContent = eDone
          ? "Ready! Click Hatch Now to roll Genetics IVs & Shiny odds!"
          : "Answer " + (state.egg.target - state.egg.steps) + " more Quiz Questions to Hatch (" + state.egg.steps + "/" + state.egg.target + ")";
        var eggPips = document.getElementById("egg-pips");
        eggPips.innerHTML = "";
        for (var ep = 0; ep < state.egg.target; ep++) {
          var eSpan = document.createElement("span");
          eSpan.className = "pip" + (ep < state.egg.steps ? " is-chest" : "");
          eggPips.appendChild(eSpan);
        }
        var hatchBtn = document.getElementById("hatch-egg-btn");
        if (hatchBtn) hatchBtn.hidden = !eDone;
        var eggBubble = document.getElementById("egg-icon-bubble");
        if (eggBubble) eggBubble.textContent = eDone ? "🐣" : "🥚";
      } else {
        hatchIdle.hidden = false;
        hatchActive.hidden = true;
        if (partnerSel) {
          var prevVal = partnerSel.value;
          partnerSel.innerHTML = "";
          var spiritOpt = document.createElement("option");
          spiritOpt.value = "spirit";
          spiritOpt.textContent = "✨ Sanctuary Spirit Partner (Mystery Species)";
          partnerSel.appendChild(spiritOpt);
          state.pets.forEach(function (other) {
            if (other.id === pet.id) return;
            var opt = document.createElement("option");
            opt.value = other.id;
            opt.textContent = other.name + " (" + getSpecies(other.species).name + ")";
            partnerSel.appendChild(opt);
          });
          if (prevVal) partnerSel.value = prevVal;
          if (!partnerSel.value) partnerSel.value = "spirit";
        }
      }
    }

    /* Multi-Pet Sanctuary Switcher */
    document.getElementById("sanctuary-count").textContent = String(state.pets.length);
    var sancList = document.getElementById("sanctuary-list");
    sancList.innerHTML = "";
    state.pets.forEach(function (pObj) {
      var pInfo = computeStats(pObj);
      var pSp = getSpecies(pObj.species);
      var pill = document.createElement("button");
      pill.type = "button";
      pill.className = "sanctuary-pill" + (pObj.id === pet.id ? " is-active" : "");
      pill.innerHTML = "<strong>" + (pObj.shiny ? "★ " : "") + escapeHtml(pObj.name) + "</strong><span>Lv. " + pInfo.level + " · " + escapeHtml(getEvolvedName(pSp, pInfo.stage.stage)) + " · " + pInfo.ivSummary.pct + "% IV</span>";
      pill.addEventListener("click", function () {
        state.activePetId = pObj.id;
        saveState();
        renderAll();
        showToast("Switched active companion to " + pObj.name + "!");
      });
      sancList.appendChild(pill);
    });

    var adoptBtn = document.getElementById("adopt-new-pet-btn");
    adoptBtn.disabled = state.pets.length >= DATA.config.maxPets || state.coins < DATA.config.adoptSlotCost;
    adoptBtn.textContent = state.pets.length >= DATA.config.maxPets
      ? "Sanctuary Full (4/4)"
      : "+ Adopt New Pet (" + DATA.config.adoptSlotCost + " Coins)";

    syncNuzlockeUI();

    /* VCS Faculty Badges */
    document.getElementById("badge-progress-count").textContent = String(state.badges.length);
    var badgesEl = document.getElementById("dashboard-badges");
    badgesEl.innerHTML = "";
    if (!state.badges.length) {
      badgesEl.innerHTML = '<span style="font-size:0.83rem;color:var(--ink-muted);">Challenge VCS Staff Bosses in the Arena to collect all 18 Faculty Badges!</span>';
    } else {
      state.badges.forEach(function (b) {
        var span = document.createElement("span");
        span.className = "victory-badge";
        span.textContent = "🏅 " + b;
        badgesEl.appendChild(span);
      });
    }
  }

  /* ------------------------------------------------------------------------
     TAB 2: QUIZ TRAINING DOJO (STREAMLINED DOPAMINE GROWTH)
     ------------------------------------------------------------------------ */
  function initQuizControls() {
    ["quiz-subject", "exp-subject"].forEach(function (selId) {
      var sel = document.getElementById(selId);
      if (!sel || sel.options.length) return;
      DATA.quizSubjects.forEach(function (sub) {
        var opt = document.createElement("option");
        opt.value = sub.id;
        opt.textContent = sub.label;
        sel.appendChild(opt);
      });
    });
  }

  function pickQuestion(band, topicFilterOrList) {
    var pool = DATA.questions.filter(function (q) {
      if (q.band !== band) return false;
      if (!topicFilterOrList || topicFilterOrList === "all") return true;
      if (Array.isArray(topicFilterOrList)) {
        return topicFilterOrList.indexOf(q.topic) !== -1 || topicFilterOrList.indexOf(q.group) !== -1;
      }
      return q.topic === topicFilterOrList || q.group === topicFilterOrList;
    });
    if (!pool.length) {
      /* Fallback across grade bands for narrow boss subjects */
      pool = DATA.questions.filter(function (q) {
        if (Array.isArray(topicFilterOrList)) {
          return topicFilterOrList.indexOf(q.topic) !== -1 || topicFilterOrList.indexOf(q.group) !== -1;
        }
        return q.topic === topicFilterOrList || q.group === topicFilterOrList;
      });
    }
    if (!pool.length) pool = DATA.questions;

    var fresh = pool.filter(function (q) { return quizRecentPrompts.indexOf(q.prompt) === -1; });
    var source = fresh.length ? fresh : pool;
    var picked = source[Math.floor(Math.random() * source.length)];
    quizRecentPrompts.push(picked.prompt);
    if (quizRecentPrompts.length > 10) quizRecentPrompts.shift();
    return picked;
  }

  function stopQuizTimer() {
    if (quizTimerHandle) {
      clearInterval(quizTimerHandle);
      quizTimerHandle = null;
    }
  }

  function startQuizTimer() {
    stopQuizTimer();
    quizTimeLeft = DATA.config.speedWindowSec;
    updateQuizTimerUI();
    quizTimerHandle = setInterval(function () {
      quizTimeLeft = Math.max(0, +(quizTimeLeft - 0.1).toFixed(1));
      updateQuizTimerUI();
      if (quizTimeLeft <= 0) stopQuizTimer();
    }, 100);
  }

  function updateQuizTimerUI() {
    var secEl = document.getElementById("quiz-timer-sec");
    var barEl = document.getElementById("quiz-timer-bar");
    var lblEl = document.getElementById("quiz-timer-label");
    if (!secEl || !barEl) return;
    var pct = Math.round((quizTimeLeft / DATA.config.speedWindowSec) * 100);
    barEl.style.width = pct + "%";
    secEl.textContent = Math.ceil(quizTimeLeft) + "s";
    if (lblEl) {
      lblEl.textContent = quizTimeLeft > 0
        ? "⚡ Speed Bonus Window (+8 Coins & +10 XP)"
        : "Take your time! Full base XP & Coins still active.";
    }
  }

  function renderQuizSidePet() {
    var pet = getActivePet();
    if (!pet) return;
    var info = computeStats(pet);
    var thresholds = DATA.config.levelThresholds;
    var floor = thresholds[info.level - 1] || 0;
    var ceil = thresholds[info.level] || thresholds[thresholds.length - 1];
    var pct = info.level >= thresholds.length ? 100 : Math.min(100, Math.round(((pet.xp - floor) / (ceil - floor)) * 100));

    document.getElementById("quiz-pet-name").textContent = pet.name;
    document.getElementById("quiz-pet-lv").textContent = "Lv. " + info.level;
    document.getElementById("quiz-pet-art").innerHTML = ART.renderPetSVG({
      species: pet.species,
      stage: info.stage.stage,
      mysticPath: pet.mysticPath,
      cosmetics: pet.cosmetics,
      status: getPetStatusFlags(pet)
    });
    document.getElementById("quiz-xp-label").textContent = info.level >= thresholds.length ? pet.xp + " XP (MAX)" : pet.xp + " / " + ceil + " XP";
    document.getElementById("quiz-xp-bar").style.width = pct + "%";
    document.getElementById("quiz-chest-mini").textContent = state.freeChests > 0
      ? "🎁 " + state.freeChests + " Ready!"
      : "Chest: " + state.chestProgress + "/5";

    var mult = getStreakMultiplier();
    var pill = document.getElementById("quiz-fever-pill");
    pill.textContent = state.feverRemaining > 0
      ? "🔥 FEVER 2.0x (" + state.feverRemaining + " left)"
      : "🔥 Streak " + state.streak + " · " + mult + "x";
    pill.classList.toggle("is-fever", state.feverRemaining > 0);

    document.getElementById("session-correct").textContent = String(sessionStats.correct);
    document.getElementById("session-best-streak").textContent = String(Math.max(sessionStats.bestStreak, state.bestStreak));
    document.getElementById("session-coins").textContent = String(sessionStats.coins);

    var openChestBtn = document.getElementById("quiz-open-chest-btn");
    openChestBtn.hidden = state.freeChests <= 0;
    if (state.freeChests > 0) openChestBtn.textContent = "🎁 Open Ready Mystery Chest (" + state.freeChests + ")!";

    /* Triple Live Pips inside Quiz Dojo */
    var qfCount = document.getElementById("quiz-fever-count");
    var qfPips = document.getElementById("quiz-fever-pips");
    var litF = state.feverRemaining > 0 ? 5 : Math.min(5, state.streak);
    if (qfCount) qfCount.textContent = state.feverRemaining > 0 ? "FEVER!" : litF + "/5";
    if (qfPips) {
      qfPips.innerHTML = "";
      for (var fi = 0; fi < 5; fi++) {
        var fpip = document.createElement("span");
        fpip.className = "pip" + (fi < litF ? " is-lit" : "");
        qfPips.appendChild(fpip);
      }
    }
    var qcCount = document.getElementById("quiz-chest-count");
    var qcPips = document.getElementById("quiz-chest-pips");
    if (qcCount) qcCount.textContent = state.freeChests > 0 ? "READY!" : state.chestProgress + "/5";
    if (qcPips) {
      qcPips.innerHTML = "";
      for (var ci = 0; ci < 5; ci++) {
        var cpip = document.createElement("span");
        cpip.className = "pip" + (ci < state.chestProgress || state.freeChests > 0 ? " is-chest" : "");
        qcPips.appendChild(cpip);
      }
    }
  }

  function loadNextQuizQuestion() {
    var band = document.getElementById("quiz-band").value || state.gradeBand;
    state.gradeBand = band;
    var subject = document.getElementById("quiz-subject").value || "all";
    quizCurrent = pickQuestion(band, subject);
    quizAnswered = false;
    renderQuizCard();
    startQuizTimer();
  }

  function renderQuizCard() {
    var stage = document.getElementById("quiz-stage");
    if (!stage || !quizCurrent) return;
    var q = quizCurrent;

    stage.innerHTML =
      '<div class="trial-meta">Grades ' + q.band + " · " + q.area + "</div>" +
      '<p class="trial-question" id="qz-prompt"></p>' +
      '<div class="choice-list" id="qz-choices"></div>' +
      '<div class="trial-feedback" id="qz-feedback" hidden></div>';

    document.getElementById("qz-prompt").textContent = q.prompt;
    var choicesEl = document.getElementById("qz-choices");

    q.choices.forEach(function (cText, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = cText;
      btn.addEventListener("click", function () {
        if (quizAnswered) return;
        quizAnswered = true;
        stopQuizTimer();

        var isCorrect = idx === q.answer;
        choicesEl.querySelectorAll(".choice-btn").forEach(function (cBtn, cIdx) {
          cBtn.disabled = true;
          if (cIdx === q.answer) cBtn.classList.add("is-correct");
          else if (cIdx === idx && !isCorrect) cBtn.classList.add("is-wrong");
        });

        var fb = document.getElementById("qz-feedback");
        fb.hidden = false;

        if (isCorrect) {
          var isFast = quizTimeLeft > 0;
          state.streak += 1;
          if (state.streak > state.bestStreak) state.bestStreak = state.streak;
          sessionStats.correct += 1;
          if (state.streak > sessionStats.bestStreak) sessionStats.bestStreak = state.streak;

          var triggeredFever = false;
          if (state.feverRemaining > 0) {
            state.feverRemaining -= 1;
          } else if (state.streak > 0 && state.streak % DATA.config.feverStreakThreshold === 0) {
            state.feverRemaining = DATA.config.feverQuestions;
            triggeredFever = true;
          }

          var mult = state.feverRemaining > 0 || triggeredFever ? 2.0 : getStreakMultiplier();
          var xp = Math.round((DATA.config.quizBaseXp + (isFast ? 10 : 0)) * (mult >= 2 ? 1.5 : 1 + (mult - 1) * 0.5));
          var coins = Math.round((DATA.config.quizBaseCoins + (isFast ? DATA.config.speedBonusCoins : 0)) * mult);
          sessionStats.coins += coins;

          /* Fixed-Ratio Chest Charge (every 5 correct = 1 Free Chest!) */
          state.chestProgress += 1;
          var earnedChest = false;
          if (state.chestProgress >= DATA.config.chestEveryCorrect) {
            state.chestProgress = 0;
            state.freeChests += 1;
            earnedChest = true;
          }

          /* Fixed-Ratio Egg Incubation + Gentle Care Wear + Token Economy Stardust */
          var dustGain = mult >= 2 ? 3 : 2;
          addTokens(0, dustGain, 0);
          markShapingDone("first_quiz");
          var hadEgg = Boolean(state.egg && state.egg.steps < state.egg.target);
          advanceEggIncubation();
          quizWearCounter += 1;
          if (quizWearCounter % 2 === 0) applyCareWear(getActivePet(), 5, 4);

          var statHint = q.group === "writing" || q.group === "arts" ? "power"
            : q.group === "thinking" || q.group === "math" || q.group === "spanish" ? "speed" : "focus";

          bumpDailyQuest("quiz3", 1);
          awardProgress(xp, coins, statHint, 1, btn);
          var jackpot = rollLuckyJackpot(btn);

          if (triggeredFever && window.VCS_FEEDBACK) {
            window.VCS_FEEDBACK.celebrate(btn, "🔥 FEVER MODE ACTIVATED! 2x COINS!");
            window.VCS_FEEDBACK.showMotivationBanner("🔥 FEVER MODE!", "5-Streak unlocked! Next 3 questions earn 2.0x Coins & 1.5x XP!", "coral");
          } else if (earnedChest && window.VCS_FEEDBACK) {
            window.VCS_FEEDBACK.celebrate(btn, "🎁 FREE MYSTERY CHEST UNLOCKED!");
          }

          var tags = ["+" + xp + " XP", "+" + coins + " Coins", "+" + dustGain + " ✨"];
          if (isFast) tags.push("⚡ FAST BONUS!");
          if (mult > 1) tags.push("🔥 " + mult + "x");
          if (jackpot) tags.push(jackpot);
          if (earnedChest) tags.push("🎁 +1 Free Chest!");
          if (hadEgg && state.egg) tags.push("🥚 Egg " + state.egg.steps + "/" + state.egg.target);

          fb.innerHTML =
            '<strong style="color:var(--emerald);">✓ Correct! ' + tags.join(" · ") + "</strong> " +
            '<div style="margin-top:0.35rem;"></div>' +
            '<div style="margin-top:0.65rem;"><button type="button" class="arcade-btn arcade-btn--primary arcade-btn--sm" id="qz-continue-btn">Next Question &rarr;</button></div>';
          fb.querySelector("div").textContent = q.explain;
        } else {
          playTone(210, 0.16, "sawtooth");
          if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.gentleMiss(btn);

          var shieldMsg = "";
          if (state.streak > 0 && state.shields > 0) {
            state.shields -= 1;
            shieldMsg = " · 🛡 Streak Shield saved your " + state.streak + "-streak!";
            if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(btn, "🛡 Shield Saved Streak!", "cobalt");
          } else {
            state.streak = 0;
            state.feverRemaining = 0;
          }
          saveState();
          renderAll();

          fb.innerHTML =
            '<strong style="color:var(--crimson);">Not quite!' + shieldMsg + "</strong> " +
            '<div style="margin-top:0.35rem;"></div>' +
            '<div style="margin-top:0.65rem;"><button type="button" class="arcade-btn arcade-btn--gold arcade-btn--sm" id="qz-continue-btn">Try Another Question &rarr;</button></div>';
          fb.querySelector("div").textContent = q.explain;
        }

        document.getElementById("qz-continue-btn").addEventListener("click", loadNextQuizQuestion);
      });
      choicesEl.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     TAB 2B: EXP ZONE — GROWING MULTI-COLOR ORB & SPEED-BONUS XP GAUNTLET
     ------------------------------------------------------------------------ */
  var EXP_ORB_STAGES = [
    { level: 0,  name: "Collapsed Starlight Dust", mult: 0.0 },
    { level: 1,  name: "Flickering Ember (CRITICAL!)", mult: 1.0 },
    { level: 2,  name: "Amber Spark", mult: 1.0 },
    { level: 3,  name: "Emerald Glow", mult: 1.0 },
    { level: 4,  name: "Aqua Surge", mult: 1.25 },
    { level: 5,  name: "Cobalt Nova", mult: 1.5 },
    { level: 6,  name: "Amethyst Pulse", mult: 1.75 },
    { level: 7,  name: "Rose Plasma", mult: 2.0 },
    { level: 8,  name: "Aurora Prism", mult: 2.25 },
    { level: 9,  name: "Celestial Radiance", mult: 2.5 },
    { level: 10, name: "SUPERNOVA OVERDRIVE", mult: 3.0 }
  ];

  function getExpOrbInfo(lvl) {
    var clamped = Math.max(0, Math.min(10, lvl || 0));
    return EXP_ORB_STAGES[clamped] || EXP_ORB_STAGES[3];
  }

  function getExpSpeedTier(remSec) {
    if (remSec >= 11.0) return { id: "lightning", label: "⚡ LIGHTNING 2.5x", mult: 2.5, baseXp: 24, cls: "" };
    if (remSec >= 7.0)  return { id: "blazing",   label: "🔥 BLAZING 1.8x",   mult: 1.8, baseXp: 24, cls: "is-blazing" };
    if (remSec >= 3.0)  return { id: "swift",     label: "✨ SWIFT 1.3x",     mult: 1.3, baseXp: 24, cls: "is-swift" };
    return { id: "steady", label: "✓ STEADY 1.0x", mult: 1.0, baseXp: 22, cls: "is-steady" };
  }

  function stopExpTimer() {
    if (expTimerHandle) {
      clearInterval(expTimerHandle);
      expTimerHandle = null;
    }
    if (expAutoNextHandle) {
      clearTimeout(expAutoNextHandle);
      expAutoNextHandle = null;
    }
  }

  function updateExpSpeedUI() {
    if (!state) return;
    ensureDailyFields(state);
    var ez = state.expZone;
    var orbInfo = getExpOrbInfo(ez.orbLevel);
    var tier = getExpSpeedTier(expTimeLeft);
    var projectedXp = Math.round(tier.baseXp * tier.mult * Math.max(1, orbInfo.mult));

    var tierEl = document.getElementById("exp-speed-tier");
    var projEl = document.getElementById("exp-speed-proj");
    var secEl = document.getElementById("exp-speed-sec");
    var barEl = document.getElementById("exp-speed-bar");

    if (tierEl) {
      tierEl.textContent = tier.label;
      tierEl.className = "exp-speed-tier" + (tier.cls ? " " + tier.cls : "");
    }
    if (projEl) projEl.textContent = "Next Right Answer: +" + projectedXp + " Pet XP";
    if (secEl) secEl.textContent = expTimeLeft.toFixed(1) + "s";
    if (barEl) barEl.style.width = Math.max(0, Math.min(100, Math.round((expTimeLeft / 15) * 100))) + "%";
  }

  function startExpTimer() {
    stopExpTimer();
    expTimeLeft = 15.0;
    expQuestionStartedAt = Date.now();
    updateExpSpeedUI();
    expTimerHandle = setInterval(function () {
      expTimeLeft = Math.max(0, +(expTimeLeft - 0.1).toFixed(1));
      updateExpSpeedUI();
      if (expTimeLeft <= 0) {
        clearInterval(expTimerHandle);
        expTimerHandle = null;
      }
    }, 100);
  }

  function getExpConfettiTier(streak, orbLevel, isMega) {
    if (isMega || streak >= 5 || orbLevel >= 10) return 5;
    if (streak >= 4 || orbLevel >= 8) return 4;
    if (streak >= 3 || orbLevel >= 6) return 3;
    if (streak >= 2 || orbLevel >= 5) return 2;
    return 1;
  }

  function triggerOrbMotion(mode) {
    var core = document.getElementById("exp-orb-core");
    if (core) {
      core.classList.remove("is-expanding", "is-shrinking");
      void core.offsetWidth;
      core.classList.add(mode === "shrink" ? "is-shrinking" : "is-expanding");
    }
    if (mode !== "shrink") {
      var chamber = document.getElementById("exp-orb-chamber");
      if (chamber) {
        chamber.classList.remove("is-flash-burst");
        void chamber.offsetWidth;
        chamber.classList.add("is-flash-burst");
      }
    }
  }

  function renderExpMidnightClock() {
    if (!state) return;
    var today = getDateKey(0);
    if (state.expZone && state.expZone.date !== today) {
      ensureDailyFields(state);
      saveState();
      renderExpZone();
      if (activeTab === "exp" && !expCurrent) loadNextExpQuestion();
      return;
    }
    var clockEl = document.getElementById("exp-midnight-clock");
    if (!clockEl || !state.expZone || !state.expZone.locked) return;
    var now = new Date();
    var midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    var diffSec = Math.max(0, Math.ceil((midnight.getTime() - now.getTime()) / 1000));
    var hh = String(Math.floor(diffSec / 3600)).padStart(2, "0");
    var mm = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0");
    var ss = String(diffSec % 60).padStart(2, "0");
    clockEl.textContent = hh + ":" + mm + ":" + ss;
  }

  function renderExpZone() {
    var pet = getActivePet();
    if (!pet || !state) return;
    ensureDailyFields(state);
    var ez = state.expZone;
    var orbLvl = Math.max(0, Math.min(10, ez.orbLevel || 0));
    var orbInfo = getExpOrbInfo(orbLvl);

    /* Tab ping shows when EXP Orb is active and ready to charge */
    var pingExp = document.getElementById("ping-exp");
    if (pingExp) {
      pingExp.hidden = Boolean(ez.locked);
      pingExp.textContent = orbLvl >= 8 ? "★" : String(orbLvl);
    }

    /* Cosmic Orb Chamber */
    var chamber = document.getElementById("exp-orb-chamber");
    if (chamber) chamber.setAttribute("data-orb-level", String(orbLvl));

    var stageTitle = document.getElementById("exp-orb-stage-name");
    if (stageTitle) {
      stageTitle.textContent = ez.locked
        ? "🌑 Collapsed — Recharging"
        : orbInfo.name + " · " + orbInfo.mult.toFixed(orbInfo.mult % 1 === 0 ? 1 : 2) + "x XP";
    }
    var energyPill = document.getElementById("exp-orb-energy-pill");
    if (energyPill) energyPill.textContent = orbLvl + " / 10";
    var todayXpPill = document.getElementById("exp-today-xp-pill");
    if (todayXpPill) todayXpPill.textContent = "+" + (ez.xpToday || 0) + " XP";

    var confettiTier = getExpConfettiTier(ez.streak || 0, orbLvl, false);
    var confettiPill = document.getElementById("exp-confetti-tier-pill");
    if (confettiPill) {
      confettiPill.textContent = ez.locked
        ? "🎉 Off"
        : confettiTier >= 5
          ? "🌈 MAX Lv.5"
          : "🎉 Lv." + confettiTier;
    }

    var multLbl = document.getElementById("exp-orb-mult-label");
    var subLbl = document.getElementById("exp-orb-sub-label");
    if (multLbl) multLbl.textContent = ez.locked ? "0x" : orbInfo.mult.toFixed(orbInfo.mult % 1 === 0 ? 1 : 2) + "x";
    if (subLbl) subLbl.textContent = ez.locked ? "LOCKED" : orbLvl >= 10 ? "MAX ORB" : "ENERGY " + orbLvl;

    var pipsEl = document.getElementById("exp-orb-pips");
    if (pipsEl) {
      pipsEl.innerHTML = "";
      for (var i = 0; i < 10; i++) {
        var sp = document.createElement("span");
        sp.className = "exp-orb-pip" + (i < orbLvl ? " is-filled" : "");
        pipsEl.appendChild(sp);
      }
    }

    var statusEl = document.getElementById("exp-orb-status");
    if (statusEl) {
      statusEl.className = "exp-orb-status";
      if (ez.locked) {
        statusEl.textContent = "🌑 Orb shrank to zero! Fresh psychedelic Orb unlocks at midnight.";
      } else if (orbLvl === 1) {
        statusEl.classList.add("is-critical");
        statusEl.textContent = "⚠ CRITICAL (1/10)! 1 more miss locks the Orb until tomorrow!";
      } else if (orbLvl >= 8) {
        statusEl.classList.add("is-supernova");
        statusEl.textContent = "🌈 PRISMATIC OVERDRIVE (" + orbInfo.mult + "x XP)! Keep the streak alive!";
      } else {
        statusEl.textContent = "Fast answers = up to 2.5x Speed XP! Right grows " + pet.name + "; wrong shrinks Orb.";
      }
    }

    /* Live Pet XP Feed Bar */
    var info = computeStats(pet);
    var thresholds = DATA.config.levelThresholds;
    var floor = thresholds[info.level - 1] || 0;
    var ceil = thresholds[info.level] || thresholds[thresholds.length - 1];
    var isMax = info.level >= thresholds.length;
    var pct = isMax ? 100 : Math.min(100, Math.round(((pet.xp - floor) / (ceil - floor)) * 100));

    var avatarEl = document.getElementById("exp-pet-avatar");
    if (avatarEl) {
      avatarEl.innerHTML = ART.renderPetSVG({
        species: pet.species,
        stage: info.stage.stage,
        mysticPath: pet.mysticPath,
        cosmetics: pet.cosmetics,
        status: getPetStatusFlags(pet)
      });
    }
    var petNameLv = document.getElementById("exp-pet-name-lv");
    if (petNameLv) petNameLv.textContent = pet.name + " · Lv. " + info.level;
    var petXpText = document.getElementById("exp-pet-xp-text");
    if (petXpText) petXpText.textContent = isMax ? pet.xp + " XP (MAX)" : pet.xp + " / " + ceil + " XP";
    var petXpBar = document.getElementById("exp-pet-xp-bar");
    if (petXpBar) petXpBar.style.width = pct + "%";

    /* 5-Pip Resonance Burst */
    var resLbl = document.getElementById("exp-res-label");
    if (resLbl) resLbl.textContent = (ez.resonance || 0) + "/5 · +50 XP";
    var resPips = document.getElementById("exp-res-pips");
    if (resPips) {
      resPips.innerHTML = "";
      for (var r = 0; r < 5; r++) {
        var rp = document.createElement("span");
        rp.className = "pip" + (r < (ez.resonance || 0) ? " is-lit" : "");
        resPips.appendChild(rp);
      }
    }

    /* Inline Stats & Lockout Summary */
    var fastestStr = typeof ez.fastestSec === "number" ? ez.fastestSec.toFixed(1) + "s" : "—";
    var stVal = document.getElementById("exp-streak-val");
    var pkVal = document.getElementById("exp-best-orb-val");
    var fsVal = document.getElementById("exp-fastest-val");
    if (stVal) stVal.textContent = String(ez.streak || 0);
    if (pkVal) pkVal.textContent = String(ez.peakOrb || orbLvl);
    if (fsVal) fsVal.textContent = fastestStr;

    var activeArea = document.getElementById("exp-active-area");
    var lockedArea = document.getElementById("exp-locked-area");
    if (activeArea) activeArea.hidden = Boolean(ez.locked);
    if (lockedArea) lockedArea.hidden = !ez.locked;

    if (ez.locked) {
      stopExpTimer();
      var sumXp = document.getElementById("exp-sum-xp");
      var sumCor = document.getElementById("exp-sum-correct");
      var sumPk = document.getElementById("exp-sum-peak");
      var sumFs = document.getElementById("exp-sum-fast");
      if (sumXp) sumXp.textContent = "+" + (ez.xpToday || 0);
      if (sumCor) sumCor.textContent = String(ez.correctToday || 0);
      if (sumPk) sumPk.textContent = String(ez.peakOrb || 3) + "/10";
      if (sumFs) sumFs.textContent = fastestStr;
      renderExpMidnightClock();
    } else {
      updateExpSpeedUI();
    }
  }

  function loadNextExpQuestion() {
    if (!state) return;
    ensureDailyFields(state);
    if (state.expZone.locked) {
      renderExpZone();
      return;
    }

    var bandEl = document.getElementById("exp-band");
    var subjEl = document.getElementById("exp-subject");
    var band = bandEl ? bandEl.value : state.gradeBand;
    var subject = subjEl ? subjEl.value : "all";
    state.gradeBand = band;

    expCurrent = pickQuestion(band, subject);
    expAnswered = false;

    var stage = document.getElementById("exp-quiz-stage");
    if (!stage) return;
    stage.innerHTML =
      '<div class="trial-meta">Grades ' + escapeHtml(expCurrent.band) + " · " + escapeHtml(expCurrent.area) + "</div>" +
      '<p class="trial-question" id="exp-q-prompt"></p>' +
      '<div class="exp-choices-2x2" id="exp-q-choices"></div>' +
      '<div class="trial-feedback" id="exp-q-feedback" hidden></div>';
    document.getElementById("exp-q-prompt").textContent = expCurrent.prompt;

    var choicesWrap = document.getElementById("exp-q-choices");
    var orbCore = document.getElementById("exp-orb-core");

    expCurrent.choices.forEach(function (choiceText, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = choiceText;
      btn.addEventListener("click", function () {
        if (expAnswered || state.expZone.locked) return;
        expAnswered = true;
        var elapsedSec = Math.max(0.2, +((Date.now() - expQuestionStartedAt) / 1000).toFixed(1));
        var remSnapshot = expTimeLeft;
        stopExpTimer();

        var isCorrect = idx === expCurrent.answer;
        choicesWrap.querySelectorAll(".choice-btn").forEach(function (cBtn, cIdx) {
          cBtn.disabled = true;
          if (cIdx === expCurrent.answer) cBtn.classList.add("is-correct");
          else if (cIdx === idx && !isCorrect) cBtn.classList.add("is-wrong");
        });

        var fb = document.getElementById("exp-q-feedback");
        fb.hidden = false;
        var ez = state.expZone;

        if (isCorrect) {
          var prevOrb = ez.orbLevel;
          var wasCritical = prevOrb <= 1;
          var tier = getExpSpeedTier(remSnapshot);
          var orbInfoBefore = getExpOrbInfo(prevOrb);

          /* Expand the Multi-Color Psychedelic Bubble! */
          ez.orbLevel = Math.min(10, prevOrb + 1);
          if (ez.orbLevel > (ez.peakOrb || 0)) ez.peakOrb = ez.orbLevel;
          ez.streak = (ez.streak || 0) + 1;
          ez.correctToday = (ez.correctToday || 0) + 1;
          if (ez.fastestSec === null || elapsedSec < ez.fastestSec) ez.fastestSec = elapsedSec;

          /* Speed-Tiered XP × Orb Size Multiplier */
          var earnedXp = Math.round(tier.baseXp * tier.mult * Math.max(1, orbInfoBefore.mult));
          var earnedCoins = tier.id === "lightning" ? 12 : tier.id === "blazing" ? 9 : 6;
          var bonusLines = [];

          /* Variable-Ratio Unpredictable Prismatic Surge (~18% on fast answers!) */
          var surged = (tier.id === "lightning" || tier.id === "blazing") && Math.random() < 0.18;
          if (surged) {
            var surgeExtra = Math.round(earnedXp * 0.75);
            earnedXp += surgeExtra;
            addTokens(0, 2, 0);
            bonusLines.push("🌈 PRISMATIC SURGE! +" + surgeExtra + " XP & +2 ✨");
          }

          /* Fixed-Ratio 5-Answer Orb Resonance Burst */
          ez.resonance = (ez.resonance || 0) + 1;
          var resonanceHit = false;
          if (ez.resonance >= 5) {
            ez.resonance = 0;
            resonanceHit = true;
            earnedXp += 50;
            earnedCoins += 15;
            addTokens(0, 3, 0);
            bonusLines.push("⚡ RESONANCE BURST! +50 XP, +15c & +3 ✨");
          }

          ez.xpToday = (ez.xpToday || 0) + earnedXp;
          addTokens(0, 1, 0);
          markShapingDone("first_quiz");
          bumpDailyQuest("quiz3", 1);
          advanceEggIncubation();

          var isSupernovaHit = ez.orbLevel === 10 && prevOrb < 10;
          var confettiTier = getExpConfettiTier(ez.streak, ez.orbLevel, resonanceHit || surged || isSupernovaHit);

          /* Feed ALL XP straight to the active pet! */
          awardProgress(earnedXp, earnedCoins, "mixed", tier.id === "lightning" ? 1 : 0, orbCore || btn);
          triggerOrbMotion("expand");

          if (window.VCS_FEEDBACK) {
            if (typeof window.VCS_FEEDBACK.spawnPsychedelicShower === "function") {
              window.VCS_FEEDBACK.spawnPsychedelicShower(confettiTier, orbCore || btn);
            }
            var orbRect = orbCore ? orbCore.getBoundingClientRect() : null;
            if (orbRect) {
              var ox = orbRect.left + orbRect.width / 2;
              var oy = orbRect.top + orbRect.height / 2;
              window.VCS_FEEDBACK.floatText({ x: ox, y: oy - 18 }, "+" + earnedXp + " PET XP!", confettiTier >= 4 || surged ? "violet" : "gold");
            }
            if (resonanceHit || isSupernovaHit) {
              window.VCS_FEEDBACK.playSound("levelup");
              window.VCS_FEEDBACK.vibrate("levelup");
              window.VCS_FEEDBACK.showMotivationBanner(
                isSupernovaHit ? "🌟 SUPERNOVA OVERDRIVE (3.0x XP)!" : "🌈 ORB RESONANCE BURST!",
                bonusLines.join(" ") || "Your Psychedelic Orb is at MAX power — 3.0x Pet XP!",
                "violet"
              );
            } else if (wasCritical) {
              window.VCS_FEEDBACK.showMotivationBanner(
                "✨ Orb Stabilized!",
                "Crisis averted! Your Orb grew back to Energy " + ez.orbLevel + "/10!",
                "emerald"
              );
            } else if (surged) {
              window.VCS_FEEDBACK.curiosityBurst(orbCore || btn, "🌈 PRISMATIC SURGE!");
            } else {
              window.VCS_FEEDBACK.playSound(tier.id === "lightning" ? "crit" : "reward", { combo: Math.min(8, ez.orbLevel) });
            }
          }

          fb.innerHTML =
            '<div class="exp-fb-copy">' +
              '<strong style="color:var(--emerald);">' + tier.label + " (" + elapsedSec.toFixed(1) + "s) · +" + earnedXp + " XP · +" + earnedCoins + "c · 🎉 Lv." + confettiTier + "</strong>" +
              (bonusLines.length ? '<div style="font-weight:700;color:#7c3aed;">' + escapeHtml(bonusLines.join(" · ")) + "</div>" : "") +
              '<div class="exp-fb-explain"></div>' +
            "</div>" +
            '<button type="button" class="arcade-btn arcade-btn--exp arcade-btn--sm" id="exp-next-btn">Next &rarr;</button>';
          fb.querySelector(".exp-fb-explain").textContent = expCurrent.explain;
          document.getElementById("exp-next-btn").addEventListener("click", loadNextExpQuestion);
          renderExpZone();
        } else {
          /* Wrong Answer: Shrink the Orb! If it reaches 0 -> Lock until tomorrow! */
          ez.orbLevel = Math.max(0, (ez.orbLevel || 0) - 1);
          ez.streak = 0;
          var collapsed = ez.orbLevel <= 0;
          if (collapsed) ez.locked = true;
          saveState();
          triggerOrbMotion("shrink");

          if (window.VCS_FEEDBACK) {
            window.VCS_FEEDBACK.gentleMiss(orbCore || btn);
            if (collapsed) {
              window.VCS_FEEDBACK.playSound("close");
              window.VCS_FEEDBACK.showMotivationBanner(
                "🌑 EXP Orb Collapsed!",
                "Your Orb shrank to zero energy for today. Come back tomorrow for a fresh Psychedelic Orb!",
                "coral"
              );
            } else if (ez.orbLevel === 1) {
              window.VCS_FEEDBACK.showMotivationBanner(
                "⚠ ORB CRITICAL (1/10)!",
                "One more wrong answer will collapse the Orb until tomorrow — take your time!",
                "coral"
              );
            }
          }

          if (collapsed) {
            var ch = document.getElementById("exp-orb-chamber");
            if (ch) ch.setAttribute("data-orb-level", "0");
            var ep = document.getElementById("exp-orb-energy-pill");
            if (ep) ep.textContent = "0 / 10";
            fb.innerHTML =
              '<div class="exp-fb-copy">' +
                '<strong style="color:var(--crimson);">🌑 Orb collapsed to 0! Come back tomorrow to recharge.</strong>' +
                '<div class="exp-fb-explain"></div>' +
              "</div>";
            fb.querySelector(".exp-fb-explain").textContent = expCurrent.explain;
            expAutoNextHandle = setTimeout(function () {
              renderExpZone();
            }, 1100);
          } else {
            fb.innerHTML =
              '<div class="exp-fb-copy">' +
                '<strong style="color:var(--crimson);">Orb shrank to ' + ez.orbLevel + "/10!</strong> " +
                '<span class="exp-fb-explain"></span>' +
              "</div>" +
              '<button type="button" class="arcade-btn arcade-btn--gold arcade-btn--sm" id="exp-next-btn">Keep Going &rarr;</button>';
            fb.querySelector(".exp-fb-explain").textContent = expCurrent.explain;
            document.getElementById("exp-next-btn").addEventListener("click", loadNextExpQuestion);
            renderExpZone();
          }
        }
      });
      choicesWrap.appendChild(btn);
    });

    renderExpZone();
    if (!expAnswered && !state.expZone.locked) startExpTimer();
  }

  /* ------------------------------------------------------------------------
     TAB 3: VCS STAFF BOSS GAUNTLET & QUIZ-TO-ATTACK BATTLES
     ------------------------------------------------------------------------ */
  function buildMyBattleCode() {
    var pet = getActivePet();
    var info = computeStats(pet);
    return encodeCode("VCS-PET-", {
      n: pet.name, sp: pet.species, lv: info.level, st: info.stage.stage,
      hp: info.hp, pw: info.power, sd: info.speed, fc: info.focus,
      sk: pet.equippedSkills, cs: pet.cosmetics, mp: pet.mysticPath
    });
  }

  function renderArenaLobby() {
    var spotlightEl = document.getElementById("next-boss-spotlight");
    var badgeCount = state.badges.length;
    if (spotlightEl) {
      var nextBoss = null;
      for (var bi = 0; bi < DATA.bosses.length; bi++) {
        var b = DATA.bosses[bi];
        var tObj = DATA.bossTiers.filter(function (t) { return t.tier === b.tier; })[0];
        if (tObj && badgeCount >= tObj.badgesRequired && state.badges.indexOf(b.badge) === -1) {
          nextBoss = b;
          break;
        }
      }
      if (!nextBoss) nextBoss = DATA.bosses[DATA.bosses.length - 1];
      spotlightEl.innerHTML =
        '<div class="spotlight-left">' +
          '<div class="spotlight-avatar">' +
            ART.renderPetSVG({ species: nextBoss.species, stage: nextBoss.stage, cosmetics: nextBoss.cosmetics }) +
          "</div>" +
          "<div>" +
            '<div class="spotlight-kicker">🎯 YOUR NEXT VCS BOSS CHALLENGE (LV. ' + nextBoss.level + ")</div>" +
            '<div style="font-family:var(--font-display);font-size:1.12rem;font-weight:700;">' + nextBoss.staffName + " — " + nextBoss.bossTitle + "</div>" +
            '<div style="font-size:0.8rem;color:var(--ink-muted);">Quiz Subject: <strong>' + nextBoss.subjectLabel + "</strong> · +" + nextBoss.rewardXp + " XP &amp; +" + nextBoss.rewardCoins + " Coins + 🎁 Chest</div>" +
          "</div>" +
        "</div>" +
        '<button type="button" class="arcade-btn arcade-btn--primary" id="spotlight-fight-btn">⚔ Battle ' + nextBoss.staffName.split(" ")[0] + " Now!</button>";

      var spotBtn = document.getElementById("spotlight-fight-btn");
      if (spotBtn) {
        spotBtn.addEventListener("click", function () { startBattle("boss", nextBoss); });
      }
    }

    var matchupBar = document.getElementById("type-matchup-bar");
    if (matchupBar) {
      matchupBar.innerHTML =
        '<strong style="font-family:var(--font-display);font-size:0.78rem;">Type Chart (1.25x):</strong>' +
        Object.keys(DATA.elements).map(function (k) {
          var el = DATA.elements[k];
          var beats = el.strongAgainst.map(function (t) { return getElement(t).label; }).join(" & ");
          return '<span class="type-matchup-item">' + renderTypePill(k, true) + " &gt; " + beats + "</span>";
        }).join("");
    }

    var container = document.getElementById("boss-tiers-container");
    container.innerHTML = "";

    DATA.bossTiers.forEach(function (tierObj) {
      var tierUnlocked = badgeCount >= tierObj.badgesRequired;
      var section = document.createElement("div");
      section.className = "boss-tier-block";

      var needed = Math.max(0, tierObj.badgesRequired - badgeCount);
      section.innerHTML =
        '<div class="boss-tier-head">' +
          "<div><h3>" + tierObj.title + "</h3>" +
          '<div style="font-size:0.78rem;color:var(--ink-muted);">' + tierObj.subtitle + "</div></div>" +
          '<span class="boss-tier-status' + (tierUnlocked ? "" : " is-locked") + '">' +
            (tierUnlocked ? "✓ UNLOCKED" : "🔒 Need " + needed + " more Badge" + (needed === 1 ? "" : "s")) +
          "</span>" +
        "</div>" +
        '<div class="boss-grid"></div>';

      var grid = section.querySelector(".boss-grid");
      DATA.bosses.filter(function (b) { return b.tier === tierObj.tier; }).forEach(function (boss) {
        var beaten = state.badges.indexOf(boss.badge) !== -1;
        var card = document.createElement("div");
        card.className = "boss-card" + (beaten ? " is-beaten" : "") + (!tierUnlocked ? " is-locked" : "") + (boss.tier === 5 ? " is-final" : "");
        card.innerHTML =
          "<div>" +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.35rem;margin-bottom:0.4rem;">' +
              '<span style="font-family:var(--font-mono);font-size:0.7rem;font-weight:700;color:var(--crimson);">LV. ' + boss.level + " · " + boss.badge + (beaten ? " ✓" : "") + "</span>" +
              renderTypePill(boss.element, true) +
            "</div>" +
            '<div style="max-width:' + (boss.tier === 5 ? "210px" : "155px") + ';margin:0 auto 0.5rem;">' +
              ART.renderPetSVG({ species: boss.species, stage: boss.stage, cosmetics: boss.cosmetics }) +
            "</div>" +
            '<div style="font-family:var(--font-display);font-weight:700;font-size:1.02rem;">' + boss.staffName + "</div>" +
            '<div style="font-size:0.76rem;font-weight:700;color:var(--emerald);">' + boss.bossTitle + " · " + boss.role + "</div>" +
            '<div style="font-size:0.75rem;color:var(--ink-muted);margin-top:0.15rem;"><strong>Quiz Focus:</strong> ' + boss.subjectLabel + "</div>" +
            '<p class="boss-quote">“' + boss.quote + '”</p>' +
            '<div style="font-family:var(--font-mono);font-size:0.72rem;">Reward: +' + boss.rewardXp + " XP · +" + boss.rewardCoins + " Coins" + (!beaten ? " + 🎁 Free Chest" : "") + "</div>" +
          "</div>";

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "arcade-btn arcade-btn--sm " + (beaten ? "" : "arcade-btn--primary");
        btn.id = "fight-boss-" + boss.id;
        btn.disabled = !tierUnlocked;
        btn.textContent = !tierUnlocked ? "🔒 Locked" : beaten ? "Rematch " + boss.staffName.split(" ")[0] : "Challenge " + boss.staffName.split(" ")[0] + " ⚔";
        btn.addEventListener("click", function () {
          if (!tierUnlocked) return;
          startBattle("boss", boss);
        });
        card.appendChild(btn);
        grid.appendChild(card);
      });

      container.appendChild(section);
    });

    document.getElementById("my-battle-code").value = buildMyBattleCode();

    var rivalSel = document.getElementById("practice-rival-select");
    if (!rivalSel.options.length) {
      DATA.practiceRivals.forEach(function (r, idx) {
        var opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = r.label;
        rivalSel.appendChild(opt);
      });
    }
  }

  function startBattle(mode, opponent) {
    var pet = getActivePet();
    if (!pet) return;
    ensurePetCare(pet);
    if (pet.care.runaway) {
      showToast(pet.name + " wandered off from neglect! Bring them back on My Pet first.");
      switchTab("pet");
      return;
    }
    if (mode === "boss") {
      bumpDailyQuest("boss1", 1);
      markShapingDone("first_boss");
      renderDashboard();
    }
    var pInfo = computeStats(pet);
    var playerSp = getSpecies(pet.species);
    var enemySp = getSpecies(opponent.species);

    var enemyObj = mode === "boss"
      ? {
          name: opponent.staffName,
          sub: opponent.bossTitle + " (" + opponent.subjectLabel + ")",
          quizTopics: opponent.quizTopics,
          subjectLabel: opponent.subjectLabel,
          species: opponent.species,
          element: opponent.element || enemySp.element,
          level: opponent.level,
          stage: opponent.stage,
          maxHp: opponent.stats.hp,
          hp: opponent.stats.hp,
          power: opponent.stats.power,
          speed: opponent.stats.speed,
          focus: opponent.stats.focus,
          skills: opponent.skills,
          cosmetics: opponent.cosmetics,
          rewardXp: opponent.rewardXp,
          rewardCoins: opponent.rewardCoins,
          badge: opponent.badge
        }
      : {
          name: opponent.name,
          sub: "Classmate Sparring Rival",
          quizTopics: "all",
          subjectLabel: "All VCS Subjects",
          species: opponent.species,
          element: enemySp.element,
          level: opponent.level,
          stage: opponent.stage,
          maxHp: opponent.stats.hp,
          hp: opponent.stats.hp,
          power: opponent.stats.power,
          speed: opponent.stats.speed,
          focus: opponent.stats.focus,
          skills: opponent.skills,
          cosmetics: opponent.cosmetics,
          rewardXp: DATA.config.sparRewards.winXp,
          rewardCoins: DATA.config.sparRewards.winCoins,
          badge: null
        };

    battleState = {
      mode: mode,
      turn: 1,
      over: false,
      pendingMove: null,
      player: {
        petId: pet.id,
        name: pet.name,
        species: pet.species,
        element: playerSp.element,
        mysticPath: pet.mysticPath,
        level: pInfo.level,
        stage: pInfo.stage.stage,
        maxHp: pInfo.hp,
        hp: pInfo.hp,
        power: pInfo.power,
        speed: pInfo.speed,
        focus: pInfo.focus,
        skills: pet.equippedSkills.slice(),
        cosmetics: pet.cosmetics,
        cooldowns: {},
        shieldPct: 0,
        counterMult: 0,
        weakenTurns: 0,
        speedBuffTurns: 0,
        poisonTurns: 0,
        paralyzeTurns: 0
      },
      enemy: Object.assign(enemyObj, {
        cooldowns: {}, shieldPct: 0, counterMult: 0, weakenTurns: 0, speedBuffTurns: 0, poisonTurns: 0, paralyzeTurns: 0
      }),
      log: [
        "⚔ Battle Begins! " + pet.name + " faces " + enemyObj.name + " — " + enemyObj.sub + (state.nuzlockeMode ? " [💀 NUZLOCKE 2x COINS!]" : "!")
      ]
    };

    document.getElementById("arena-lobby").hidden = true;
    document.getElementById("battle-active").hidden = false;
    document.getElementById("battle-heading").textContent = mode === "boss" ? "VCS Staff Boss: " + enemyObj.name : "Sparring vs. " + enemyObj.name;
    document.getElementById("battle-subheading").textContent = enemyObj.sub;
    document.getElementById("battle-subject-callout").textContent = enemyObj.subjectLabel;
    renderBattleView();
  }

  /* Quiz-to-Attack Modal: Every Move Requires Answering a Subject Question! */
  function stopBattleQuizTimer() {
    if (battleQuizTimer) {
      clearInterval(battleQuizTimer);
      battleQuizTimer = null;
    }
  }

  function promptMoveQuiz(moveId) {
    if (!battleState || battleState.over) return;
    var q = pickQuestion(state.gradeBand, battleState.enemy.quizTopics);
    var moveLabel = moveId === "strike"
      ? getElement(battleState.player.element).label + " Strike"
      : moveId === "guard"
      ? "Aegis Dodge & Heal"
      : getSkill(moveId).name;

    var dialog = document.getElementById("battle-quiz-dialog");
    document.getElementById("bq-title").textContent = "Answer to Unleash: " + moveLabel + "!";
    document.getElementById("bq-meta").textContent = "Grades " + q.band + " · " + q.area;
    document.getElementById("bq-prompt").textContent = q.prompt;

    var fb = document.getElementById("bq-feedback");
    fb.hidden = true;
    fb.innerHTML = "";

    var choicesEl = document.getElementById("bq-choices");
    choicesEl.innerHTML = "";

    battleQuizTimeLeft = DATA.config.speedWindowSec;
    var timerChip = document.getElementById("bq-timer-chip");
    var timerBar = document.getElementById("bq-timer-bar");
    timerChip.textContent = "⚡ " + Math.ceil(battleQuizTimeLeft) + "s";
    timerBar.style.width = "100%";

    stopBattleQuizTimer();
    battleQuizTimer = setInterval(function () {
      battleQuizTimeLeft = Math.max(0, +(battleQuizTimeLeft - 0.1).toFixed(1));
      timerChip.textContent = battleQuizTimeLeft > 0 ? "⚡ " + Math.ceil(battleQuizTimeLeft) + "s" : "Normal";
      timerBar.style.width = Math.round((battleQuizTimeLeft / DATA.config.speedWindowSec) * 100) + "%";
      if (battleQuizTimeLeft <= 0) stopBattleQuizTimer();
    }, 100);

    var answered = false;
    q.choices.forEach(function (cText, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = cText;
      btn.addEventListener("click", function () {
        if (answered) return;
        answered = true;
        stopBattleQuizTimer();

        var isCorrect = idx === q.answer;
        var isFast = isCorrect && battleQuizTimeLeft > 0;

        choicesEl.querySelectorAll(".choice-btn").forEach(function (cBtn, cIdx) {
          cBtn.disabled = true;
          if (cIdx === q.answer) cBtn.classList.add("is-correct");
          else if (cIdx === idx && !isCorrect) cBtn.classList.add("is-wrong");
        });

        if (isCorrect) {
          state.streak += 1;
          if (state.streak > state.bestStreak) state.bestStreak = state.streak;
          if (state.feverRemaining > 0) state.feverRemaining -= 1;
          else if (state.streak > 0 && state.streak % DATA.config.feverStreakThreshold === 0) {
            state.feverRemaining = DATA.config.feverQuestions;
          }
          state.chestProgress += 1;
          if (state.chestProgress >= DATA.config.chestEveryCorrect) {
            state.chestProgress = 0;
            state.freeChests += 1;
          }
          addTokens(0, 2, 0);
          markShapingDone("first_quiz");
          advanceEggIncubation();
          saveState();
          playTone(isFast ? 720 : 580, 0.14, "triangle");
          if (window.VCS_FEEDBACK) {
            window.VCS_FEEDBACK.reward(btn, isFast ? "⚡ LIGHTNING CRIT!" : "✓ MOVE POWERED!", isFast ? "crit" : "success");
          }
          setTimeout(function () {
            dialog.close();
            resolveBattleTurn(moveId, true, isFast);
          }, 420);
        } else {
          playTone(210, 0.16, "sawtooth");
          if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.gentleMiss(btn);
          var shieldNote = "";
          if (state.streak > 0 && state.shields > 0) {
            state.shields -= 1;
            shieldNote = " (🛡 Shield saved your streak!)";
          } else {
            state.streak = 0;
            state.feverRemaining = 0;
          }
          saveState();

          fb.hidden = false;
          fb.innerHTML =
            '<strong style="color:var(--crimson);">Move fizzled!' + shieldNote + "</strong> " +
            '<div style="margin-top:0.3rem;"></div>' +
            '<div style="margin-top:0.65rem;"><button type="button" class="arcade-btn arcade-btn--gold arcade-btn--sm" id="bq-continue">Continue Battle &rarr;</button></div>';
          fb.querySelector("div").textContent = q.explain;
          document.getElementById("bq-continue").addEventListener("click", function () {
            dialog.close();
            resolveBattleTurn(moveId, false, false);
          });
        }
      });
      choicesEl.appendChild(btn);
    });

    dialog.showModal();
  }

  function animateFighter(cardId, animClass) {
    var el = document.getElementById(cardId);
    if (!el) return;
    el.classList.remove("anim-shake", "anim-lunge-right", "anim-lunge-left");
    void el.offsetWidth;
    el.classList.add(animClass);
  }

  function calcMoveDamage(attacker, defender, skill, isLightningCrit, comboMult) {
    var baseStat = attacker.power;
    if (skill) {
      if (skill.stat === "speed") baseStat = attacker.speed;
      else if (skill.stat === "focus") baseStat = attacker.focus;
      else if (skill.stat === "hybrid") baseStat = (attacker.power + attacker.focus) * 0.6;
    }
    var mult = skill ? skill.powerMult : 1.0;
    var variance = 0.94 + Math.random() * 0.14;
    var raw = baseStat * mult * variance;

    var moveElem = skill ? skill.element : attacker.element;
    var stab = Boolean(skill && moveElem && moveElem === attacker.element);
    if (stab) raw *= 1.15;

    var typeMatch = getTypeMatchup(moveElem, defender.element);
    raw *= typeMatch.mult;

    if (defender.weakenTurns > 0) raw *= 1.24;
    if (isLightningCrit) raw *= attacker.mysticPath === "astral" ? 1.60 : 1.45;
    if (comboMult && comboMult > 1) raw *= 1 + (comboMult - 1) * 0.25;
    if (defender.shieldPct > 0 && !(skill && skill.pierce)) raw *= 1 - defender.shieldPct;

    return { dmg: Math.max(7, Math.round(raw)), typeMatch: typeMatch, stab: stab };
  }

  function triggerTypeBackfire(actor, target, actorCard) {
    if (target.hp <= 0 || actor.hp <= 0) return;
    var backfireDmg = Math.max(6, Math.round(target.power * 0.55));
    actor.hp = Math.max(0, actor.hp - backfireDmg);
    animateFighter(actorCard, "anim-shake");
    playTone(170, 0.18, "sawtooth");
    if (window.VCS_FEEDBACK) {
      window.VCS_FEEDBACK.gentleMiss(document.getElementById(actorCard));
      window.VCS_FEEDBACK.floatText(
        { x: window.innerWidth * 0.35, y: window.innerHeight * 0.4 },
        "⚠ BACKFIRE -" + backfireDmg + " HP!",
        "coral"
      );
    }
    battleState.log.unshift(
      "⚠ TYPE BACKFIRE! Poor matchup left " + actor.name + " wide open — " + target.name + " counter-strikes for " + backfireDmg + " dmg!"
    );
  }

  function maybeInflictBossAilment(target, targetCard) {
    if (target.hp <= 0) return;
    if (target.poisonTurns > 0 && target.paralyzeTurns > 0) return;
    if (Math.random() > 0.30) return;
    if (target.poisonTurns <= 0 && Math.random() < 0.55) {
      target.poisonTurns = 3;
      battleState.log.unshift("☠️ " + target.name + " was POISONED! (Drains HP each turn — use 💊 Remedy to cure!)");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.gentleMiss(document.getElementById(targetCard));
    } else if (target.paralyzeTurns <= 0) {
      target.paralyzeTurns = 2;
      battleState.log.unshift("⚡ " + target.name + " was PARALYZED! (Slowed & may stutter — use 💊 Remedy to cure!)");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.gentleMiss(document.getElementById(targetCard));
    }
  }

  function executeSingleAction(actor, target, moveId, actorIsPlayer, isLightningCrit) {
    if (actor.hp <= 0 || target.hp <= 0) return;

    var actorCard = actorIsPlayer ? "player-fighter-card" : "enemy-fighter-card";
    var targetCard = actorIsPlayer ? "enemy-fighter-card" : "player-fighter-card";
    var lungeClass = actorIsPlayer ? "anim-lunge-right" : "anim-lunge-left";
    var comboMult = actorIsPlayer ? getStreakMultiplier() : 1;

    /* Negative Reinforcement: Instant Remedy Action (Cures Poison & Paralysis!) */
    if (moveId === "remedy" && actorIsPlayer) {
      var hadStatus = actor.poisonTurns > 0 || actor.paralyzeTurns > 0 || actor.weakenTurns > 0;
      actor.poisonTurns = 0;
      actor.paralyzeTurns = 0;
      actor.weakenTurns = 0;
      var remHeal = Math.max(8, Math.round(actor.maxHp * 0.12));
      actor.hp = Math.min(actor.maxHp, actor.hp + remHeal);
      battleState.log.unshift(
        "💊 " + actor.name + " drank a Remedy! " +
        (hadStatus ? "Cleared Poison/Paralysis & restored +" : "Refreshed +") + remHeal + " HP!"
      );
      playTone(680, 0.18, "triangle");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById(actorCard), "💊 CURED! +" + remHeal + " HP");
      return;
    }

    /* Paralysis Stutter Check */
    if (actor.paralyzeTurns > 0 && Math.random() < 0.25) {
      animateFighter(actorCard, "anim-shake");
      battleState.log.unshift("⚡ " + actor.name + " is paralyzed and couldn't move! (Use 💊 Remedy to cure!)");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.gentleMiss(document.getElementById(actorCard));
      return;
    }

    actor.shieldPct = 0;
    actor.counterMult = 0;

    if (moveId === "guard") {
      var lunarBonus = actor.mysticPath === "lunar" ? 1.15 : 1.0;
      actor.shieldPct = Math.min(0.68, 0.52 * lunarBonus);
      var heal = Math.round(actor.maxHp * (isLightningCrit ? 0.18 : 0.13) * lunarBonus);
      actor.hp = Math.min(actor.maxHp, actor.hp + heal);
      battleState.log.unshift(actor.name + " performs Aegis Dodge" + (isLightningCrit ? " [⚡ FAST!]" : "") + " — blocks incoming damage & heals +" + heal + " HP!");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(document.getElementById(actorCard), "+" + heal + " HP · Guard", "success");
      playTone(380, 0.12, "sine");
      return;
    }

    if (moveId === "strike") {
      var res = calcMoveDamage(actor, target, null, isLightningCrit, comboMult);
      target.hp = Math.max(0, target.hp - res.dmg);
      animateFighter(actorCard, lungeClass);
      animateFighter(targetCard, "anim-shake");
      if (window.VCS_FEEDBACK) {
        var tag = isLightningCrit ? "⚡ CRIT! -" : res.typeMatch.mult > 1 ? "SUPER! -" : "-";
        window.VCS_FEEDBACK.reward(document.getElementById(targetCard), tag + res.dmg + " HP", isLightningCrit || res.typeMatch.mult > 1 ? "crit" : "gold");
      }
      battleState.log.unshift(
        actor.name + " unleashes " + getElement(actor.element).label + " Strike" +
        (isLightningCrit ? " [⚡ LIGHTNING CRIT!]" : "") + " for " + res.dmg + " dmg!" +
        (res.typeMatch.label ? " " + res.typeMatch.label : "")
      );
      playTone(isLightningCrit ? 680 : 300, 0.13, "square");
      handleCounter(actor, target, res.dmg);
      if (actorIsPlayer && res.typeMatch.mult < 1) triggerTypeBackfire(actor, target, actorCard);
      return;
    }

    var sk = getSkill(moveId);
    actor.cooldowns[sk.id] = sk.cooldown + 1;

    if (sk.type === "heal") {
      var lMult = actor.mysticPath === "lunar" ? 1.15 : 1.0;
      var restored = Math.round(actor.maxHp * sk.healPct * (isLightningCrit ? 1.25 : 1) * lMult);
      actor.hp = Math.min(actor.maxHp, actor.hp + restored);
      actor.weakenTurns = 0;
      battleState.log.unshift(actor.name + " casts " + sk.name + " and restores +" + restored + " HP!");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(document.getElementById(actorCard), "+" + restored + " HP", "success");
      playTone(540, 0.15, "sine");
      return;
    }

    if (sk.type === "shield") {
      actor.shieldPct = sk.shieldPct;
      actor.counterMult = sk.counterMult;
      battleState.log.unshift(actor.name + " raises " + sk.name + " (Shield + Counter ready)!");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(document.getElementById(actorCard), "🛡 Shield Ready!", "gold");
      playTone(420, 0.14, "triangle");
      return;
    }

    var totalDmg = 0;
    var lastRes = { typeMatch: { mult: 1, label: "" } };
    if (sk.type === "multi") {
      for (var h = 0; h < sk.hits; h++) {
        lastRes = calcMoveDamage(actor, target, sk, isLightningCrit, comboMult);
        totalDmg += lastRes.dmg;
      }
    } else {
      lastRes = calcMoveDamage(actor, target, sk, isLightningCrit, comboMult);
      totalDmg = lastRes.dmg;
    }

    target.hp = Math.max(0, target.hp - totalDmg);
    animateFighter(actorCard, lungeClass);
    animateFighter(targetCard, "anim-shake");

    if (window.VCS_FEEDBACK) {
      var pfx = isLightningCrit ? "⚡ CRIT! -" : lastRes.typeMatch.mult > 1 ? "SUPER! -" : "-";
      window.VCS_FEEDBACK.reward(document.getElementById(targetCard), pfx + totalDmg + " HP", isLightningCrit || lastRes.typeMatch.mult > 1 ? "crit" : "gold");
    }

    var extra = "";
    if (lastRes.typeMatch.label) extra += " " + lastRes.typeMatch.label;
    if (sk.effect === "weaken") { target.weakenTurns = 2; extra += " (Defense cracked!)"; }
    if (sk.buff === "speed") { actor.speedBuffTurns = 2; extra += " (Speed boosted!)"; }
    if (sk.type === "drain") {
      var drained = Math.max(6, Math.round(totalDmg * sk.drainPct));
      actor.hp = Math.min(actor.maxHp, actor.hp + drained);
      extra += " (Healed +" + drained + " HP!)";
    }

    battleState.log.unshift(
      actor.name + " unleashes " + sk.name + (isLightningCrit ? " [⚡ LIGHTNING CRIT!]" : "") + " for " + totalDmg + " dmg!" + extra
    );
    playTone(isLightningCrit ? 720 : 340, 0.15, "square");
    handleCounter(actor, target, totalDmg);
    if (actorIsPlayer && lastRes.typeMatch.mult < 1) triggerTypeBackfire(actor, target, actorCard);
    if (!actorIsPlayer) maybeInflictBossAilment(target, targetCard);
  }

  function handleCounter(attacker, defender, incomingDmg) {
    if (defender.hp > 0 && defender.counterMult > 0 && incomingDmg > 0) {
      var counterDmg = Math.max(6, Math.round(defender.power * defender.counterMult));
      attacker.hp = Math.max(0, attacker.hp - counterDmg);
      battleState.log.unshift(defender.name + " counters for " + counterDmg + " damage!");
    }
  }

  function chooseEnemyMove() {
    var enemy = battleState.enemy;
    var ready = enemy.skills.filter(function (sid) { return !(enemy.cooldowns[sid] > 0); });
    if (enemy.hp < enemy.maxHp * 0.38 && ready.indexOf("starforge-mend") !== -1) return "starforge-mend";
    if (ready.length && Math.random() < 0.62) return ready[Math.floor(Math.random() * ready.length)];
    return Math.random() < 0.16 ? "guard" : "strike";
  }

  function tickStatus(f, cardId) {
    Object.keys(f.cooldowns).forEach(function (k) { if (f.cooldowns[k] > 0) f.cooldowns[k] -= 1; });
    if (f.weakenTurns > 0) f.weakenTurns -= 1;
    if (f.speedBuffTurns > 0) f.speedBuffTurns -= 1;
    if (f.paralyzeTurns > 0) f.paralyzeTurns -= 1;
    if (f.poisonTurns > 0 && f.hp > 0) {
      var pDmg = Math.max(5, Math.round(f.maxHp * 0.08));
      f.hp = Math.max(0, f.hp - pDmg);
      f.poisonTurns -= 1;
      animateFighter(cardId, "anim-shake");
      battleState.log.unshift("☠️ Poison drained -" + pDmg + " HP from " + f.name + "!");
    }
  }

  function rollBattleLootDrop() {
    if (Math.random() > 0.50) return null;
    var r = Math.random();
    if (r < 0.12) {
      state.freeChests += 1;
      return "🎁 RARE LOOT DROP: +1 Free Mystery Chest!";
    }
    if (r < 0.42) {
      state.remedies += 1;
      return "💊 LOOT DROP: +1 Remedy Cure!";
    }
    if (r < 0.72) {
      state.berries += 1;
      return "🍎 LOOT DROP: +1 Starlight Berry!";
    }
    state.coins += 35;
    return "🪙 LOOT DROP: +35 Coin Treasure Pouch!";
  }

  function resolveBattleTurn(moveId, answeredCorrectly, isLightningCrit) {
    if (!battleState || battleState.over) return;
    var p = battleState.player;
    var e = battleState.enemy;
    var eMove = chooseEnemyMove();

    if (moveId === "remedy") {
      executeSingleAction(p, e, "remedy", true, false);
      if (e.hp > 0) executeSingleAction(e, p, eMove, false, false);
    } else if (!answeredCorrectly) {
      battleState.log.unshift(p.name + "'s move fizzled after the missed question! " + e.name + " seizes the opening!");
      executeSingleAction(e, p, eMove, false, false);
    } else {
      var pSpeed = p.speed * (p.speedBuffTurns > 0 ? 1.25 : 1) * (p.paralyzeTurns > 0 ? 0.55 : 1);
      var eSpeed = e.speed * (e.speedBuffTurns > 0 ? 1.25 : 1) * (e.paralyzeTurns > 0 ? 0.55 : 1);
      var pPrio = moveId !== "strike" && moveId !== "guard" && getSkill(moveId).priority;
      var ePrio = eMove !== "strike" && eMove !== "guard" && getSkill(eMove).priority;
      var playerFirst = pPrio && !ePrio ? true : ePrio && !pPrio ? false : pSpeed >= eSpeed;

      if (playerFirst) {
        executeSingleAction(p, e, moveId, true, isLightningCrit);
        if (e.hp > 0) executeSingleAction(e, p, eMove, false, false);
      } else {
        executeSingleAction(e, p, eMove, false, false);
        if (p.hp > 0) executeSingleAction(p, e, moveId, true, isLightningCrit);
      }
    }

    if (p.hp > 0 && e.hp > 0) {
      tickStatus(p, "player-fighter-card");
      tickStatus(e, "enemy-fighter-card");
    }
    battleState.turn += 1;

    if (e.hp <= 0 || p.hp <= 0) {
      battleState.over = true;
      var activePet = getActivePet();
      applyCareWear(activePet, 12, 10);

      var won = e.hp <= 0;
      if (won) {
        state.battleWins = (state.battleWins || 0) + 1;
        state.battleWinStreak = (state.battleWinStreak || 0) + 1;
        state.battleCrateProgress = (state.battleCrateProgress || 0) + 1;
        addTokens(0, 0, 5);

        var winCoins = state.nuzlockeMode ? e.rewardCoins * 2 : e.rewardCoins;
        var firstTimeBadge = Boolean(e.badge && state.badges.indexOf(e.badge) === -1);
        if (firstTimeBadge) {
          state.badges.push(e.badge);
          state.freeChests += 1;
          battleState.log.unshift("🏆 VICTORY! Defeated " + e.name + " & earned [" + e.badge + "] + 🎁 Free Mystery Chest + 5 ⚔ BP!");
          if (window.VCS_FEEDBACK) {
            window.VCS_FEEDBACK.celebrate(document.getElementById("battle-heading"), "🏆 " + e.badge + "!");
            window.VCS_FEEDBACK.showMotivationBanner("🏆 VCS Staff Boss Defeated!", "You earned " + e.badge + " + a Free Mystery Chest + 5 ⚔ BP!", "gold");
          }
        } else {
          battleState.log.unshift("🏆 VICTORY! Earned +" + e.rewardXp + " XP, +" + winCoins + " Coins & +5 ⚔ BP" + (state.nuzlockeMode ? " (2x Nuzlocke!)" : "!"));
        }

        /* Fixed Ratio (FR-3): Every 3 Wins => Victory Crate! */
        if (state.battleCrateProgress >= DATA.config.battleWinsPerCrate) {
          state.battleCrateProgress = 0;
          winCoins += 65;
          state.remedies += 1;
          addTokens(0, 0, 5);
          battleState.log.unshift("🏆 3-WIN VICTORY CRATE! Bonus +65 Coins, +1 💊 Remedy & +5 ⚔ BP!");
          if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.levelUpShower();
        }

        /* Variable Ratio: Surprise Battle Loot Drop! */
        var dropMsg = rollBattleLootDrop();
        if (dropMsg) battleState.log.unshift(dropMsg);

        awardProgress(e.rewardXp, winCoins, "mixed", 2, document.getElementById("battle-heading"));
      } else {
        /* Negative Punishment: Defeat Costs Coins & Resets Battle Win Streak (+ Nuzlocke Permadeath if enabled!) */
        var lostCoins = Math.min(state.coins, DATA.config.battleLossCoinPenalty);
        state.coins = Math.max(0, state.coins - lostCoins);
        var prevStreak = state.battleWinStreak || 0;
        state.battleWinStreak = 0;
        addTokens(0, 0, 2);
        var consXp = DATA.config.sparRewards.lossXp;

        if (state.nuzlockeMode && activePet) {
          var fallenName = activePet.name;
          state.pets = state.pets.filter(function (pt) { return pt.id !== activePet.id; });
          battleState.log.unshift("💀 NUZLOCKE LOSS! " + fallenName + " fainted and permanently left your Sanctuary! (-" + lostCoins + " Coins)");
          if (window.VCS_FEEDBACK) {
            window.VCS_FEEDBACK.showMotivationBanner("💀 Nuzlocke Loss", fallenName + " fell in Hardcore Nuzlocke Mode and left your Sanctuary.", "coral");
          }
          state.activePetId = state.pets.length ? state.pets[0].id : "";
          saveState();
        } else {
          battleState.log.unshift(
            "💸 DEFEAT PENALTY: Lost -" + lostCoins + " Coins" +
            (prevStreak > 0 ? " & " + prevStreak + "-Win Streak reset!" : "!") +
            " (+" + consXp + " XP & +2 ⚔ BP — heal/care & rematch!)"
          );
          awardProgress(consXp, 0, "mixed", 0);
        }
      }
    }

    renderBattleView();
  }

  function renderStatusChips(fighter) {
    var chips = [];
    if (fighter.shieldPct > 0) chips.push('<span class="status-chip status-chip--buff">SHIELD</span>');
    if (fighter.speedBuffTurns > 0) chips.push('<span class="status-chip status-chip--buff">SPD ↑</span>');
    if (fighter.weakenTurns > 0) chips.push('<span class="status-chip status-chip--warn">DEF ↓</span>');
    if (fighter.poisonTurns > 0) chips.push('<span class="status-chip status-chip--poison">☠️ POISON (' + fighter.poisonTurns + ")</span>");
    if (fighter.paralyzeTurns > 0) chips.push('<span class="status-chip status-chip--paralyze">⚡ PARALYZED (' + fighter.paralyzeTurns + ")</span>");
    return chips.join("");
  }

  function updateHpBarColor(barEl, pct) {
    barEl.classList.remove("meter-fill--hp-mid", "meter-fill--hp-low");
    if (pct <= 22) barEl.classList.add("meter-fill--hp-low");
    else if (pct <= 52) barEl.classList.add("meter-fill--hp-mid");
  }

  function renderBattleView() {
    var p = battleState.player;
    var e = battleState.enemy;
    var pPct = Math.round((p.hp / p.maxHp) * 100);
    var ePct = Math.round((e.hp / e.maxHp) * 100);

    document.getElementById("bf-player-name").textContent = p.name;
    document.getElementById("bf-player-lv").textContent = "Lv. " + p.level;
    document.getElementById("bf-player-type").innerHTML = renderTypePill(p.element, true);
    document.getElementById("bf-player-status").innerHTML = renderStatusChips(p);
    document.getElementById("bf-player-hp-text").textContent = p.hp + " / " + p.maxHp;
    var pBar = document.getElementById("bf-player-hp-bar");
    pBar.style.width = pPct + "%";
    updateHpBarColor(pBar, pPct);
    document.getElementById("bf-player-art").innerHTML = ART.renderPetSVG({
      species: p.species, stage: p.stage, mysticPath: p.mysticPath, cosmetics: p.cosmetics, showBackdrop: false, wrapCard: false
    });

    document.getElementById("bf-enemy-name").textContent = e.name;
    document.getElementById("bf-enemy-lv").textContent = "Lv. " + e.level;
    document.getElementById("bf-enemy-type").innerHTML = renderTypePill(e.element, true);
    document.getElementById("bf-enemy-status").innerHTML = renderStatusChips(e);
    document.getElementById("bf-enemy-hp-text").textContent = e.hp + " / " + e.maxHp;
    var eBar = document.getElementById("bf-enemy-hp-bar");
    eBar.style.width = ePct + "%";
    updateHpBarColor(eBar, ePct);
    document.getElementById("bf-enemy-art").innerHTML = ART.renderPetSVG({
      species: e.species, stage: e.stage, cosmetics: e.cosmetics, showBackdrop: false, flip: true, wrapCard: false
    });

    document.getElementById("battle-quiz-hint").hidden = battleState.over;

    var actionsEl = document.getElementById("battle-actions");
    actionsEl.innerHTML = "";
    if (battleState.over) {
      var doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "arcade-btn arcade-btn--primary";
      doneBtn.textContent = state.pets.length ? "Return to VCS Boss Gauntlet" : "Hatch New Companion";
      doneBtn.addEventListener("click", exitBattle);
      actionsEl.appendChild(doneBtn);
    } else {
      var strikeMatch = getTypeMatchup(p.element, e.element);
      var strikeBtn = document.createElement("button");
      strikeBtn.type = "button";
      strikeBtn.className = "arcade-btn arcade-btn--primary move-btn";
      strikeBtn.id = "move-strike";
      strikeBtn.innerHTML =
        '<div class="move-btn-top"><span>' + getElement(p.element).label + " Strike</span>" + renderTypePill(p.element, true) + "</div>" +
        '<div class="move-btn-meta">Quiz Attack' + (strikeMatch.mult > 1 ? " · ★ SUPER EFFECTIVE!" : strikeMatch.mult < 1 ? " · ⚠ RESISTED (Backfire!)" : "") + "</div>";
      strikeBtn.addEventListener("click", function () { promptMoveQuiz("strike"); });
      actionsEl.appendChild(strikeBtn);

      var guardBtn = document.createElement("button");
      guardBtn.type = "button";
      guardBtn.className = "arcade-btn move-btn";
      guardBtn.id = "move-guard";
      guardBtn.innerHTML =
        '<div class="move-btn-top"><span>Aegis Dodge &amp; Heal</span><span class="type-pill type-pill--sm" style="background:#efe8d8;color:#172329;">DEFENSE</span></div>' +
        '<div class="move-btn-meta">Quiz Move · Blocks 52% &amp; +13% HP</div>';
      guardBtn.addEventListener("click", function () { promptMoveQuiz("guard"); });
      actionsEl.appendChild(guardBtn);

      /* Instant Negative-Reinforcement Remedy Action (Cures Poison / Paralysis without a quiz!) */
      var hasAilment = p.poisonTurns > 0 || p.paralyzeTurns > 0;
      var remBattleBtn = document.createElement("button");
      remBattleBtn.type = "button";
      remBattleBtn.className = "arcade-btn " + (hasAilment ? "arcade-btn--gold" : "") + " move-btn";
      remBattleBtn.id = "move-remedy";
      remBattleBtn.disabled = (state.remedies || 0) <= 0;
      remBattleBtn.innerHTML =
        '<div class="move-btn-top"><span>💊 Use Remedy (' + (state.remedies || 0) + ')</span><span class="type-pill type-pill--sm" style="background:#dcfce7;color:#14532d;">INSTANT</span></div>' +
        '<div class="move-btn-meta">' + (hasAilment ? "⚡ Cures Poison/Paralysis Now!" : "Cures status + heals 12% HP") + "</div>";
      remBattleBtn.addEventListener("click", function () {
        if ((state.remedies || 0) <= 0) return;
        state.remedies -= 1;
        saveState();
        resolveBattleTurn("remedy", true, false);
      });
      actionsEl.appendChild(remBattleBtn);

      p.skills.forEach(function (sid) {
        var sk = getSkill(sid);
        var cd = p.cooldowns[sid] || 0;
        var match = sk.type === "heal" || sk.type === "shield" ? { mult: 1 } : getTypeMatchup(sk.element, e.element);
        var hintParts = [];
        if (cd > 0) hintParts.push("Cooldown: " + cd + " turns");
        else {
          if (match.mult > 1) hintParts.push("★ SUPER EFFECTIVE!");
          if (match.mult < 1) hintParts.push("⚠ RESISTED (Backfire!)");
          if (sk.element === p.element && sk.type !== "heal" && sk.type !== "shield") hintParts.push("STAB +15%");
          if (!hintParts.length) hintParts.push(sk.type === "heal" ? "Heal +30% HP" : sk.type === "shield" ? "Shield + Counter" : sk.area);
        }
        var sBtn = document.createElement("button");
        sBtn.type = "button";
        sBtn.className = "arcade-btn arcade-btn--cobalt move-btn";
        sBtn.disabled = cd > 0;
        sBtn.title = sk.desc;
        sBtn.innerHTML =
          '<div class="move-btn-top"><span>' + sk.name + "</span>" + renderTypePill(sk.element, true) + "</div>" +
          '<div class="move-btn-meta">' + hintParts.join(" · ") + "</div>";
        sBtn.addEventListener("click", function () { promptMoveQuiz(sid); });
        actionsEl.appendChild(sBtn);
      });
    }

    var logEl = document.getElementById("battle-log");
    logEl.innerHTML = "";
    battleState.log.slice(0, 14).forEach(function (entry) {
      var li = document.createElement("li");
      li.textContent = entry;
      logEl.appendChild(li);
    });
  }

  function exitBattle() {
    stopBattleQuizTimer();
    battleState = null;
    document.getElementById("battle-active").hidden = true;
    document.getElementById("arena-lobby").hidden = false;
    if (!state.pets || !state.pets.length) {
      showOnboarding("first");
      return;
    }
    renderAll();
  }

  /* ------------------------------------------------------------------------
     TAB 4: MYSTERY CHESTS, FLASH VAULT & DEEP CUSTOMIZATION
     ------------------------------------------------------------------------ */
  var COSMETIC_META = {
    cardFx:    { key: "cardFx",   label: "Card FX",  hint: "Equip dazzling Holographic Foil, Starlight Rain, Sakura Petals, Arcane Runes, Aurora & Cosmic Nebula card effects!" },
    frames:    { key: "frame",    label: "Frames",   hint: "Customize your companion's trading-card frame border." },
    auras:     { key: "aura",     label: "Auras",    hint: "Surround your pet with Spirit Wisps, Twin Moons, Crystal Wings, or a Supernova!" },
    palettes:  { key: "palette",  label: "Colors",   hint: "Unlock pastel, jewel, eclipse, and ★ Shiny colorways." },
    eyes:      { key: "eyes",     label: "Eyes",     hint: "Swap between Starry, Crescent Moon, Heart Sparkle, Crystal Diamond, Oracle & Galaxy Swirl eyes!" },
    headgear:  { key: "headgear", label: "Headgear", hint: "Dress up your mystical companion with ribbons, flower crowns, wizard hats, masks & celestial halos!" },
    relics:    { key: "relic",    label: "Relics",   hint: "Equip floating lanterns, wands, grimoires, or a cute Mini Star Sprite!" },
    backdrops: { key: "backdrop", label: "Realms",   hint: "Place your companion inside enchanted realms and cosmic sanctuaries." }
  };

  function getCollectionStats() {
    var total = 0;
    var owned = 0;
    Object.keys(COSMETIC_META).forEach(function (cat) {
      var list = DATA.cosmetics[cat] || [];
      list.forEach(function (item) {
        total += 1;
        if (item.cost === 0 || (state.owned[cat] && state.owned[cat].indexOf(item.id) !== -1)) owned += 1;
      });
    });
    return { owned: owned, total: total, pct: total ? Math.round((owned / total) * 100) : 0 };
  }

  function getFlashVaultDeals() {
    var candidates = [];
    Object.keys(COSMETIC_META).forEach(function (cat) {
      (DATA.cosmetics[cat] || []).forEach(function (item) {
        if (item.cost > 0 && item.rarity !== "common") {
          candidates.push({ cat: cat, item: item });
        }
      });
    });
    if (!candidates.length) return [];
    var idx1 = (flashSeed * 7) % candidates.length;
    var idx2 = (flashSeed * 13 + 5) % candidates.length;
    if (idx2 === idx1) idx2 = (idx1 + 1) % candidates.length;
    return [candidates[idx1], candidates[idx2]];
  }

  function syncNuzlockeUI() {
    if (!state) return;
    var on = Boolean(state.nuzlockeMode);
    var label = on ? "💀 Nuzlocke: ON (2x)" : "💀 Nuzlocke: Off";
    ["nuzlocke-toggle-btn", "save-nuzlocke-toggle"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = label;
      el.setAttribute("aria-pressed", String(on));
      el.classList.toggle("is-on", on);
    });
  }

  function renderFarmAndHatcheryClocks() {
    if (!state) return;
    ensureDailyFields(state);
    var now = Date.now();

    /* Fixed-Interval Starlight Berry Farm (Every 15 min) */
    var farmRem = (state.farm.readyAt || 0) - now;
    var farmReady = farmRem <= 0;
    var farmBox = document.getElementById("berry-farm-box");
    var farmTimerLbl = document.getElementById("farm-timer-label");
    var farmBtn = document.getElementById("harvest-farm-btn");
    if (farmBox) farmBox.classList.toggle("is-ready", farmReady);
    if (farmTimerLbl) farmTimerLbl.textContent = farmReady ? "READY!" : "⏳ " + formatCountdown(farmRem);
    if (farmBtn) {
      farmBtn.disabled = !farmReady;
      farmBtn.textContent = farmReady ? "🌾 Harvest Now!" : "Growing... (" + formatCountdown(farmRem) + ")";
    }

    /* Fixed-Interval Breeding Nest Cooldown (5 min) */
    var breedRem = (state.breedCooldownUntil || 0) - now;
    var breedReady = breedRem <= 0;
    var hatchPill = document.getElementById("hatchery-status-pill");
    var startBreedBtn = document.getElementById("start-breed-btn");
    if (hatchPill) {
      if (state.egg) {
        hatchPill.textContent = state.egg.steps >= state.egg.target ? "🐣 Ready to Hatch!" : "🥚 " + state.egg.steps + "/" + state.egg.target + " Quizzes";
      } else {
        hatchPill.textContent = breedReady ? "Ready to Breed" : "⏳ Nest " + formatCountdown(breedRem);
      }
    }
    if (startBreedBtn && !state.egg) {
      var cost = state.hasBredBefore ? DATA.config.breedCost : 0;
      startBreedBtn.disabled = !breedReady || (cost > 0 && state.coins < cost);
      startBreedBtn.textContent = !breedReady
        ? "⏳ Nest Cooling (" + formatCountdown(breedRem) + ")"
        : cost === 0
        ? "🥚 Breed Egg (Free 1st!)"
        : "🥚 Breed Egg (" + cost + "c)";
    }
  }

  function updateFlashClock() {
    var now = Date.now();
    var newSeed = Math.floor(now / 300000);
    var remSec = Math.ceil((300000 - (now % 300000)) / 1000);
    var mm = String(Math.floor(remSec / 60)).padStart(2, "0");
    var ss = String(remSec % 60).padStart(2, "0");
    var badge = document.getElementById("flash-timer-badge");
    if (badge) badge.textContent = "⏳ FLASH " + mm + ":" + ss;
    renderFarmAndHatcheryClocks();
    renderExpMidnightClock();
    if (newSeed !== flashSeed) {
      flashSeed = newSeed;
      if (state) renderShop();
    }
  }

  function openMysteryChest(tier) {
    var isFree = tier === "free";
    var isMythicFree = tier === "mythic_free";
    var isMythicTier = tier === "mythic" || isMythicFree;
    var cost = isFree || isMythicFree ? 0 : tier === "mythic" ? DATA.config.mythicChestCost : DATA.config.starlightChestCost;

    if (isFree) {
      if (state.freeChests <= 0) return;
      state.freeChests -= 1;
    } else if (!isMythicFree) {
      if (state.coins < cost) {
        showToast("Need " + cost + " Coins! Answer a few quizzes in the Dojo!");
        return;
      }
      state.coins -= cost;
    }

    var allowedRarities = isMythicTier ? ["rare", "epic", "mythic"] : ["common", "rare", "epic"];
    if (!isMythicTier && Math.random() < 0.14) allowedRarities.push("mythic");

    var unowned = [];
    Object.keys(COSMETIC_META).forEach(function (cat) {
      (DATA.cosmetics[cat] || []).forEach(function (item) {
        var isOwned = item.cost === 0 || (state.owned[cat] && state.owned[cat].indexOf(item.id) !== -1);
        if (!isOwned && allowedRarities.indexOf(item.rarity) !== -1) {
          unowned.push({ cat: cat, item: item });
        }
      });
    });

    var dialog = document.getElementById("chest-dialog");
    var iconEl = document.getElementById("chest-reveal-icon");
    var rarEl = document.getElementById("chest-reveal-rarity");
    var titleEl = document.getElementById("chest-dialog-title");
    var descEl = document.getElementById("chest-reveal-desc");
    var equipBtn = document.getElementById("chest-equip-btn");

    if (unowned.length > 0) {
      /* Weight higher rarities nicely in Mythic Chest */
      var pick = unowned[Math.floor(Math.random() * unowned.length)];
      if (isMythicTier) {
        var epics = unowned.filter(function (u) { return u.item.rarity === "mythic" || u.item.rarity === "epic"; });
        if (epics.length && Math.random() < 0.65) pick = epics[Math.floor(Math.random() * epics.length)];
      }
      if (!state.owned[pick.cat]) state.owned[pick.cat] = [];
      state.owned[pick.cat].push(pick.item.id);
      lastChestUnlock = pick;

      iconEl.textContent = pick.item.rarity === "mythic" ? "👑" : pick.item.rarity === "epic" ? "✨" : "🎁";
      rarEl.className = "rarity-pill rarity-pill--" + pick.item.rarity;
      rarEl.textContent = pick.item.rarity.toUpperCase() + " · " + COSMETIC_META[pick.cat].label;
      titleEl.textContent = pick.item.name + "!";
      descEl.textContent = "Unlocked a brand-new " + COSMETIC_META[pick.cat].label + " item for your Sanctuary!";
      equipBtn.hidden = false;
    } else {
      /* All cosmetics owned — Coin & XP Jackpot! */
      var bonusCoins = isMythicTier ? 200 : 95;
      var bonusXp = isMythicTier ? 150 : 75;
      state.coins += bonusCoins;
      var pet = getActivePet();
      if (pet) pet.xp += bonusXp;
      lastChestUnlock = null;

      iconEl.textContent = "💎";
      rarEl.className = "rarity-pill rarity-pill--mythic";
      rarEl.textContent = "STARLIGHT JACKPOT";
      titleEl.textContent = "+" + bonusCoins + " Coins & +" + bonusXp + " XP!";
      descEl.textContent = "You already own everything in this tier — enjoy a massive Starlight Jackpot!";
      equipBtn.hidden = true;
    }

    saveState();
    renderAll();
    playTone(740, 0.22, "triangle");
    if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById("hud-coins"), "🎁 Chest Unlocked!");
    dialog.showModal();
  }

  function renderShop() {
    var pet = getActivePet();
    if (!pet) return;
    var info = computeStats(pet);
    var colStats = getCollectionStats();

    document.getElementById("preview-pet-name").textContent = pet.name + " (Lv. " + info.level + ")";
    document.getElementById("preview-coins").textContent = "★ " + state.coins + " Coins";
    document.getElementById("customize-preview-art").innerHTML = ART.renderPetSVG({
      species: pet.species, stage: info.stage.stage, mysticPath: pet.mysticPath, cosmetics: pet.cosmetics, status: getPetStatusFlags(pet)
    });
    document.getElementById("collection-pct-label").textContent = colStats.owned + "/" + colStats.total + " (" + colStats.pct + "%)";
    document.getElementById("collection-pct-bar").style.width = colStats.pct + "%";

    var starChestBtn = document.getElementById("buy-starlight-chest");
    starChestBtn.textContent = state.freeChests > 0
      ? "Open FREE (" + state.freeChests + " Ready)"
      : "Open (" + DATA.config.starlightChestCost + " Coins)";
    starChestBtn.disabled = state.freeChests <= 0 && state.coins < DATA.config.starlightChestCost;
    document.getElementById("buy-mythic-chest").disabled = state.coins < DATA.config.mythicChestCost;

    /* Flash Vault Deals */
    var flashWrap = document.getElementById("flash-vault-items");
    flashWrap.innerHTML = "";
    getFlashVaultDeals().forEach(function (deal) {
      var discounted = Math.max(15, Math.round(deal.item.cost * 0.75));
      var owned = state.owned[deal.cat] && state.owned[deal.cat].indexOf(deal.item.id) !== -1;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "flash-mini-btn";
      btn.disabled = owned || state.coins < discounted;
      btn.innerHTML =
        "<span>" + deal.item.name + "</span>" +
        '<span style="color:var(--crimson);font-family:var(--font-mono);">' + (owned ? "Owned ✓" : discounted + "c") + "</span>";
      btn.addEventListener("click", function () {
        if (owned || state.coins < discounted) return;
        state.coins -= discounted;
        if (!state.owned[deal.cat]) state.owned[deal.cat] = [];
        state.owned[deal.cat].push(deal.item.id);
        pet.cosmetics[COSMETIC_META[deal.cat].key] = deal.item.id;
        saveState();
        renderAll();
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(btn, "⚡ Flash Deal Unlocked!");
        showToast("Snagged Flash Deal: " + deal.item.name + "!");
      });
      flashWrap.appendChild(btn);
    });

    document.querySelectorAll("[data-custom-tab]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-custom-tab") === activeCustomTab);
    });

    var tokStrip = document.getElementById("shop-token-strip");
    if (tokStrip) {
      tokStrip.hidden = activeCustomTab !== "tokens";
      var stH = document.getElementById("shop-tok-hearts");
      var stD = document.getElementById("shop-tok-stardust");
      var stB = document.getElementById("shop-tok-bp");
      var stC = document.getElementById("shop-charm-status");
      if (stH) stH.textContent = String(state.tokens.hearts || 0);
      if (stD) stD.textContent = String(state.tokens.stardust || 0);
      if (stB) stB.textContent = String(state.tokens.bp || 0);
      if (stC) stC.hidden = !state.shinyCharmActive;
    }

    var hintEl = document.getElementById("customize-hint");
    var grid = document.getElementById("customize-grid");
    grid.innerHTML = "";

    if (activeCustomTab === "tokens") {
      hintEl.textContent = "Exchange secondary tokens earned from Care (♥ Hearts), Quizzes/Farm (✨ Stardust), and Boss Battles (⚔ BP) for Vitamins, Breeding Items & Mythic Looks!";
      var curMeta = {
        hearts:   { icon: "♥", label: "Hearts" },
        stardust: { icon: "✨", label: "Stardust" },
        bp:       { icon: "⚔", label: "BP" }
      };

      (DATA.tokenShop || []).forEach(function (tItem) {
        var cm = curMeta[tItem.currency] || curMeta.hearts;
        var bal = state.tokens[tItem.currency] || 0;
        var alreadyOwnedCosm = tItem.type === "cosmetic" && state.owned[tItem.cosmeticCat] && state.owned[tItem.cosmeticCat].indexOf(tItem.cosmeticId) !== -1;
        var charmActive = tItem.type === "shinyCharm" && state.shinyCharmActive;

        var card = document.createElement("div");
        card.className = "catalog-item" + (alreadyOwnedCosm || charmActive ? " is-equipped" : "");
        card.innerHTML =
          "<div>" +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.25rem;">' +
              '<span class="rarity-pill rarity-pill--epic">' + tItem.badge + "</span>" +
              '<span style="font-family:var(--font-mono);font-size:0.72rem;font-weight:800;">' + cm.icon + " " + tItem.cost + " " + cm.label + "</span>" +
            "</div>" +
            '<div style="font-family:var(--font-display);font-weight:700;font-size:0.93rem;">' + tItem.name + "</div>" +
            '<div style="font-size:0.76rem;color:var(--ink-muted);margin-top:0.18rem;">' + tItem.desc + "</div>" +
          "</div>";

        var btn = document.createElement("button");
        btn.type = "button";
        btn.id = "buy-token-" + tItem.id;
        btn.className = "arcade-btn arcade-btn--sm " + (alreadyOwnedCosm || charmActive ? "" : "arcade-btn--gold");
        if (alreadyOwnedCosm) {
          btn.disabled = true;
          btn.textContent = "Owned ✓";
        } else if (charmActive) {
          btn.disabled = true;
          btn.textContent = "Active on Next Egg ✓";
        } else {
          btn.disabled = bal < tItem.cost;
          btn.textContent = "Exchange (" + tItem.cost + " " + cm.icon + ")";
          btn.addEventListener("click", function () {
            if ((state.tokens[tItem.currency] || 0) < tItem.cost) return;
            state.tokens[tItem.currency] -= tItem.cost;

            if (tItem.type === "vitamin") {
              pet.bonusStats.hp += 12;
              pet.bonusStats.power += 4;
              pet.bonusStats.speed += 4;
              pet.bonusStats.focus += 4;
              showToast("💊 Vitamin Tonic used! " + pet.name + " gained +12 HP & +4 Power/Speed/Focus!");
            } else if (tItem.type === "shinyCharm") {
              state.shinyCharmActive = true;
              showToast("✨ Shiny Prism Charm activated! Next hatched Egg has 50% Shiny odds & Min ★★★★ IVs!");
            } else if (tItem.type === "incubatorCore") {
              state.breedCooldownUntil = 0;
              if (state.egg) {
                state.egg.steps = Math.min(state.egg.target, state.egg.steps + 3);
                showToast("🥚 Incubator Core surged +3 Quiz Steps into your Egg!");
              } else {
                showToast("🥚 Incubator Core cleared your Breeding Nest Cooldown!");
              }
            } else if (tItem.type === "poffinPack") {
              state.poffins = (state.poffins || 0) + 2;
              showToast("🧁 Gourmet Pack! Added +2 Starlight Poffins to your Kitchen!");
            } else if (tItem.type === "cosmetic") {
              if (!state.owned[tItem.cosmeticCat]) state.owned[tItem.cosmeticCat] = [];
              state.owned[tItem.cosmeticCat].push(tItem.cosmeticId);
              pet.cosmetics[COSMETIC_META[tItem.cosmeticCat].key] = tItem.cosmeticId;
              showToast("Unlocked & equipped " + tItem.name + " from Token Vault!");
            }

            playTone(720, 0.18, "triangle");
            saveState();
            renderAll();
            if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(btn, "💎 " + tItem.name + "!");
          });
        }
        card.appendChild(btn);
        grid.appendChild(card);
      });
      return;
    }

    if (activeCustomTab === "skills") {
      var myElem = getSpecies(pet.species).element;
      hintEl.textContent = "Equip up to " + info.stage.maxSkills + " quiz-powered battle moves (" + pet.equippedSkills.length + "/" + info.stage.maxSkills + "). Unlock moves automatically by leveling up OR early with Coins!";

      DATA.skills.forEach(function (sk) {
        var unlocked = info.level >= sk.unlockLevel || state.unlockedSkills.indexOf(sk.id) !== -1;
        var equipped = pet.equippedSkills.indexOf(sk.id) !== -1;
        var isStab = sk.element === myElem;

        var card = document.createElement("div");
        card.className = "catalog-item" + (equipped ? " is-equipped" : "") + (!unlocked ? " is-locked" : "");
        card.innerHTML =
          "<div>" +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.3rem;margin-bottom:0.25rem;">' +
              renderTypePill(sk.element, true) +
              '<span style="font-family:var(--font-mono);font-size:0.65rem;font-weight:700;color:var(--emerald);">' + (isStab ? "★ STAB · " : "") + "Lv." + sk.unlockLevel + "</span>" +
            "</div>" +
            '<div style="font-family:var(--font-display);font-weight:700;font-size:0.93rem;">' + sk.name + "</div>" +
            '<div style="font-size:0.76rem;color:var(--ink-muted);margin-top:0.18rem;">' + sk.desc + "</div>" +
          "</div>";

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "arcade-btn arcade-btn--sm " + (equipped ? "" : unlocked ? "arcade-btn--primary" : "arcade-btn--gold");
        if (!unlocked) {
          btn.textContent = "Early Unlock (" + sk.coinUnlock + " Coins)";
          btn.disabled = state.coins < sk.coinUnlock;
          btn.addEventListener("click", function () {
            if (state.coins < sk.coinUnlock) return;
            state.coins -= sk.coinUnlock;
            state.unlockedSkills.push(sk.id);
            saveState();
            renderAll();
            if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(btn, "⚔ Unlocked " + sk.name + "!");
          });
        } else if (equipped) {
          btn.textContent = "Equipped (Unequip)";
          btn.addEventListener("click", function () {
            if (pet.equippedSkills.length <= 1) { showToast("Keep at least 1 battle move equipped."); return; }
            pet.equippedSkills = pet.equippedSkills.filter(function (id) { return id !== sk.id; });
            saveState();
            renderAll();
          });
        } else {
          btn.textContent = "Equip Move";
          btn.addEventListener("click", function () {
            if (pet.equippedSkills.length >= info.stage.maxSkills) { showToast("All " + info.stage.maxSkills + " slots full! Unequip one first."); return; }
            pet.equippedSkills.push(sk.id);
            saveState();
            renderAll();
          });
        }
        card.appendChild(btn);
        grid.appendChild(card);
      });
      return;
    }

    var meta = COSMETIC_META[activeCustomTab] || COSMETIC_META.cardFx;
    hintEl.textContent = meta.hint;
    var list = DATA.cosmetics[activeCustomTab] || [];

    list.forEach(function (item) {
      var owned = item.cost === 0 || (state.owned[activeCustomTab] && state.owned[activeCustomTab].indexOf(item.id) !== -1);
      var equipped = pet.cosmetics[meta.key] === item.id;

      var card = document.createElement("div");
      card.className = "catalog-item" + (equipped ? " is-equipped" : "");

      var swatchHtml = "";
      if (activeCustomTab === "palettes") {
        swatchHtml = '<div class="swatch-row"><span class="swatch" style="background:' + item.primary + '"></span><span class="swatch" style="background:' + item.secondary + '"></span><span class="swatch" style="background:' + item.accent + '"></span></div>';
      } else if (activeCustomTab === "backdrops") {
        swatchHtml = '<div class="swatch-row"><span class="swatch" style="background:' + item.bg1 + '"></span><span class="swatch" style="background:' + item.bg2 + '"></span></div>';
      } else if (activeCustomTab === "frames" && item.swatch) {
        swatchHtml = '<div class="swatch-row"><span class="swatch" style="background:' + item.swatch + '"></span></div>';
      }

      card.innerHTML =
        "<div>" +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.25rem;">' +
            '<span class="rarity-pill rarity-pill--' + (item.rarity || "common") + '">' + (item.rarity || "common") + "</span>" +
            '<span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-muted);">' + (owned ? "Owned" : item.cost + "c") + "</span>" +
          "</div>" +
          swatchHtml +
          '<div style="font-family:var(--font-display);font-weight:700;font-size:0.92rem;">' + item.name + "</div>" +
          (item.desc ? '<div style="font-size:0.74rem;color:var(--ink-muted);margin-top:0.15rem;">' + item.desc + "</div>" : "") +
        "</div>";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "arcade-btn arcade-btn--sm " + (equipped ? "" : owned ? "arcade-btn--primary" : "arcade-btn--gold");
      if (equipped) {
        btn.disabled = true;
        btn.textContent = "Equipped ✓";
      } else if (owned) {
        btn.textContent = "Equip";
        btn.addEventListener("click", function () {
          pet.cosmetics[meta.key] = item.id;
          saveState();
          renderAll();
          if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(document.getElementById("customize-preview-art"), "✨ Equipped!", "violet");
        });
      } else {
        btn.textContent = "Unlock (" + item.cost + " Coins)";
        btn.disabled = state.coins < item.cost;
        btn.addEventListener("click", function () {
          if (state.coins < item.cost) return;
          state.coins -= item.cost;
          if (!state.owned[activeCustomTab]) state.owned[activeCustomTab] = [];
          state.owned[activeCustomTab].push(item.id);
          pet.cosmetics[meta.key] = item.id;
          playTone(640, 0.16, "triangle");
          saveState();
          renderAll();
          showToast("Unlocked & equipped " + item.name + "!");
          if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById("customize-preview-art"), "★ " + item.name + "!");
        });
      }
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     MAIN RENDER & SHELL SWITCHING
     ------------------------------------------------------------------------ */
  function renderAll() {
    if (!state || !getActivePet()) return;
    renderDashboard();
    renderQuizSidePet();
    renderExpZone();
    renderArenaLobby();
    renderShop();
    var qBand = document.getElementById("quiz-band");
    if (qBand) qBand.value = state.gradeBand;
    var expBand = document.getElementById("exp-band");
    if (expBand) expBand.value = state.gradeBand;
  }

  function switchPetSubtab(subName) {
    activePetSubtab = subName || "today";
    document.querySelectorAll("[data-pet-subtab]").forEach(function (btn) {
      var act = btn.getAttribute("data-pet-subtab") === activePetSubtab;
      btn.classList.toggle("is-active", act);
      btn.setAttribute("aria-selected", String(act));
    });
    document.querySelectorAll("[data-pet-subpanel]").forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-pet-subpanel") !== activePetSubtab;
    });
  }

  function showIdGate() {
    stopQuizTimer();
    stopExpTimer();
    document.getElementById("game-shell").hidden = true;
    document.getElementById("onboarding-view").hidden = true;
    var gateEl = document.getElementById("id-gate-view");
    if (gateEl) gateEl.hidden = false;

    ["hud-student-id", "hud-daily-streak", "hud-level", "hud-coins", "hud-streak", "hud-shields", "open-save-modal"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = true;
    });

    var errEl = document.getElementById("id-gate-error");
    if (errEl) errEl.hidden = true;

    var legacyRow = document.getElementById("legacy-import-row");
    if (legacyRow) legacyRow.hidden = !hasLegacySave();

    var recentBox = document.getElementById("recent-ids-box");
    var recentList = document.getElementById("recent-ids-list");
    var dir = readDirectory();
    if (recentBox && recentList) {
      recentList.innerHTML = "";
      if (dir.length > 0) {
        recentBox.hidden = false;
        dir.forEach(function (entry) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "recent-id-chip";
          btn.innerHTML =
            "🪪 <strong>" + escapeHtml(entry.displayId) + "</strong>" +
            "<span>" + escapeHtml(entry.petName) + " · Lv." + entry.level + "</span>";
          btn.addEventListener("click", function () {
            openStudentId(entry.displayId, false);
          });
          recentList.appendChild(btn);
        });
      } else {
        recentBox.hidden = true;
      }
    }

    window.scrollTo(0, 0);
    var input = document.getElementById("student-id-input");
    if (input) {
      input.value = currentStudentDisplay || "";
      setTimeout(function () { input.focus(); }, 60);
    }
  }

  function showWelcomeCeremony(displayId, existingState) {
    var dialog = document.getElementById("welcome-dialog");
    if (!dialog) {
      if (existingState && existingState.pets && existingState.pets.length > 0) showMainGame();
      else showOnboarding("first");
      return;
    }

    var idBadge = document.getElementById("welcome-id-badge");
    var streakPill = document.getElementById("welcome-streak-pill");
    var artWrap = document.getElementById("welcome-art-wrap");
    var titleEl = document.getElementById("welcome-title");
    var subEl = document.getElementById("welcome-subtitle");
    var whiteTag = document.getElementById("welcome-white-tag");
    var whiteMsg = document.getElementById("welcome-white-msg");
    var blackTag = document.getElementById("welcome-black-tag");
    var blackMsg = document.getElementById("welcome-black-msg");
    var enterBtn = document.getElementById("welcome-enter-btn");

    var isReturning = Boolean(existingState && Array.isArray(existingState.pets) && existingState.pets.length > 0);
    var flashMsLeft = 300000 - (Date.now() % 300000);
    var flashClock = formatCountdown(flashMsLeft);

    if (isReturning) {
      state = existingState;
      ensureDailyFields(state);
      var pet = getActivePet();
      var sp = getSpecies(pet.species);
      var info = computeStats(pet);
      var evolvedName = getEvolvedName(sp, info.stage.stage);
      var statusFlags = getPetStatusFlags(pet);
      var today = getDateKey(0);
      var dailyClaimedToday = state.daily.lastClaimDate === today;
      var curDay = state.daily.cycleDay || 1;
      var farmReady = Date.now() >= (state.farm.readyAt || 0);
      var quizzesLeft = Math.max(1, 5 - (state.chestProgress || 0));

      idBadge.textContent = "🪪 ID: " + displayId;
      streakPill.textContent = "🗓 " + state.daily.visitStreak + "-Day Streak";
      artWrap.innerHTML = ART.renderPetSVG({
        species: pet.species,
        stage: info.stage.stage,
        mysticPath: pet.mysticPath,
        cosmetics: pet.cosmetics,
        status: statusFlags
      });
      titleEl.textContent = "Welcome back, " + displayId + "!";
      subEl.textContent = pet.name + " the " + evolvedName + " lit up the second you arrived! Every coin, pet, and badge is safe under your ID.";

      /* White-Hat Reinforcement: Belonging, Pride & Accomplishment */
      whiteTag.textContent = "🌟 Your Sanctuary Pride";
      whiteMsg.textContent =
        "Lv. " + info.level + " " + pet.name + " (♥ Bond Lv. " + info.bondLv + "), " +
        state.badges.length + "/18 VCS Boss Badges, and ★ " + state.coins + " Star Coins earned through your focus!";

      /* Black-Hat Reinforcement: Warm Loss-Avoidance, Scarcity & Curiosity */
      blackTag.textContent = "⏳ Live Right Now";
      var urgencyParts = [];
      if (!dailyClaimedToday) {
        urgencyParts.push("Claim Day " + curDay + " before midnight to protect your " + state.daily.visitStreak + "-Day Streak!");
      } else if (statusFlags.hungry || statusFlags.messy || statusFlags.sick) {
        urgencyParts.push(pet.name + " needs quick care to restore their +5% Happy Synergy boost!");
      }
      if (farmReady) {
        urgencyParts.push("Starlight Farm is READY to harvest (+35c & Berries).");
      }
      urgencyParts.push("Flash Vault (-25%) refreshes in " + flashClock + " · " + quizzesLeft + " quiz" + (quizzesLeft === 1 ? "" : "zes") + " to your next Mystery Chest!");
      blackMsg.textContent = urgencyParts.join(" ");

      enterBtn.textContent = "✨ Claim Welcome Spark (+10 Mood) & Enter →";
      welcomePendingAction = function () {
        ensurePetCare(pet);
        if (!pet.care.runaway) {
          pet.care.mood = Math.min(100, (pet.care.mood || 80) + 10);
          pet.care.lastTickAt = Date.now();
          saveState();
        }
        showMainGame();
        var targetTab = requestedStartTab || "pet";
        requestedStartTab = "pet";
        switchTab(targetTab);
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.celebrate(
            document.getElementById(targetTab === "exp" ? "exp-orb-core" : "pet-stage-art"),
            "💖 Welcome Spark! +10 Mood!"
          );
        }
        showToast("Welcome back, " + displayId + "! " + pet.name + " is thrilled to see you!");
      };
    } else {
      idBadge.textContent = "🪪 New ID: " + displayId;
      streakPill.textContent = "✨ Sanctuary Ready";
      artWrap.innerHTML = '<div class="welcome-egg-hero" aria-hidden="true">🥚</div>';
      titleEl.textContent = "Welcome to the Sanctuary, " + displayId + "!";
      subEl.textContent = "Your personal pet page is unlocked. Everything you earn will automatically save under your ID.";

      /* White-Hat Reinforcement: Epic Calling & Empowerment */
      whiteTag.textContent = "🌟 Keeper Starter Gift";
      whiteMsg.textContent = "You're starting with ★ 80 Star Coins, 1 🛡 Streak Shield, and 6 mystical species ready to grow alongside your VCS skills!";

      /* Black-Hat Reinforcement: Scarcity & Curiosity */
      blackTag.textContent = "⏳ Waiting Today";
      blackMsg.textContent = "Start your 7-Day Streak today (Day 7 unlocks a guaranteed Rare–Mythic Vault!) and catch the Flash Vault (-25%) refreshing in " + flashClock + "!";

      enterBtn.textContent = "✨ Pick My Mystical Pet →";
      welcomePendingAction = function () {
        showOnboarding("first");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.playSound("open");
        }
      };
    }

    if (window.VCS_FEEDBACK) {
      window.VCS_FEEDBACK.vibrate("levelup");
      window.VCS_FEEDBACK.levelUpShower();
    }
    dialog.showModal();
  }

  function openStudentId(rawId, allowLegacyImport) {
    var display = String(rawId || "").trim().slice(0, 24);
    var norm = normalizeStudentId(display);
    var errEl = document.getElementById("id-gate-error");

    if (norm.length < 2) {
      if (errEl) {
        errEl.textContent = "Please enter at least 2 letters or numbers for your Student ID.";
        errEl.hidden = false;
      }
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.gentleMiss(document.getElementById("student-id-input"));
      return;
    }

    if (errEl) errEl.hidden = true;
    currentStudentId = norm;
    currentStudentDisplay = display || norm;

    try {
      var url = new URL(window.location.href);
      url.searchParams.set("id", currentStudentDisplay);
      window.history.replaceState({}, "", url.toString());
    } catch (e) { /* ignore */ }

    var loaded = loadStateForId(norm, Boolean(allowLegacyImport));
    state = loaded;
    document.getElementById("id-gate-view").hidden = true;
    showWelcomeCeremony(currentStudentDisplay, loaded);
  }

  function showMainGame() {
    var gateEl = document.getElementById("id-gate-view");
    if (gateEl) gateEl.hidden = true;
    document.getElementById("onboarding-view").hidden = true;
    document.getElementById("game-shell").hidden = false;
    window.scrollTo(0, 0);

    if (window.VCS_FEEDBACK && state) {
      var banked = window.VCS_FEEDBACK.claimHubCoins();
      if (banked > 0) {
        state.coins += banked;
        saveState();
        setTimeout(function () {
          window.VCS_FEEDBACK.celebrate(document.getElementById("hud-coins"), "★ +" + banked + " Coins from Skills Hub!");
          showToast("Claimed +" + banked + " Star Coins earned on the Skills Hub!");
        }, 250);
      }
    }
    renderAll();
  }

  function showOnboarding(mode) {
    onboardingMode = mode || "first";
    stopQuizTimer();
    stopExpTimer();
    var gateEl = document.getElementById("id-gate-view");
    if (gateEl) gateEl.hidden = true;
    document.getElementById("game-shell").hidden = true;
    var hudDaily = document.getElementById("hud-daily-streak");
    if (hudDaily) hudDaily.hidden = true;
    document.getElementById("hud-level").hidden = true;
    document.getElementById("hud-coins").hidden = true;
    document.getElementById("hud-streak").hidden = true;
    document.getElementById("hud-shields").hidden = true;
    var hudIdBtn = document.getElementById("hud-student-id");
    var hudIdText = document.getElementById("hud-student-id-text");
    if (hudIdBtn && hudIdText && currentStudentId) {
      hudIdText.textContent = currentStudentDisplay || currentStudentId;
      hudIdBtn.hidden = false;
    }
    var saveMenuBtn = document.getElementById("open-save-modal");
    if (saveMenuBtn) saveMenuBtn.hidden = false;
    var onboardPill = document.getElementById("onboarding-id-pill");
    if (onboardPill && currentStudentId) {
      onboardPill.textContent = "🪪 Student ID: " + (currentStudentDisplay || currentStudentId);
    }
    document.getElementById("onboarding-view").hidden = false;
    document.getElementById("pet-name-input").value = "";
    window.scrollTo(0, 0);
    renderOnboarding();
  }

  function switchTab(tabName) {
    activeTab = tabName;
    if (tabName !== "quiz") stopQuizTimer();
    if (tabName !== "exp") stopExpTimer();
    var shellEl = document.getElementById("game-shell");
    if (shellEl) shellEl.classList.toggle("is-exp-mode", tabName === "exp");
    document.querySelectorAll("[data-tab]").forEach(function (btn) {
      var act = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("is-active", act);
      btn.setAttribute("aria-selected", String(act));
    });
    document.querySelectorAll("[data-tab-panel]").forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-tab-panel") !== tabName;
    });
    if (tabName === "quiz" && state && !quizCurrent) {
      loadNextQuizQuestion();
    } else if (tabName === "quiz" && state && !quizAnswered) {
      startQuizTimer();
    } else if (tabName === "exp" && state) {
      renderExpZone();
      if (!state.expZone.locked) {
        if (!expCurrent || expAnswered) loadNextExpQuestion();
        else startExpTimer();
      }
    }
  }

  /* ------------------------------------------------------------------------
     WIRE UP ALL EVENTS
     ------------------------------------------------------------------------ */
  function init() {
    initQuizControls();

    /* Random Name Picker in Onboarding */
    var randNameBtn = document.getElementById("random-name-btn");
    if (randNameBtn && DATA.randomNames && DATA.randomNames.length) {
      randNameBtn.addEventListener("click", function () {
        var input = document.getElementById("pet-name-input");
        var pool = DATA.randomNames.filter(function (n) { return n !== input.value; });
        var pick = pool[Math.floor(Math.random() * pool.length)] || DATA.randomNames[0];
        input.value = pick;
        playTone(580, 0.08, "triangle");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.vibrate("tap");
          window.VCS_FEEDBACK.popElement(input);
        }
      });
    }

    /* Onboarding / Adopt submit */
    document.getElementById("onboarding-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("pet-name-input").value;
      var band = document.getElementById("grade-band-select").value;

      if (onboardingMode === "adopt" && state) {
        if (state.pets.length >= DATA.config.maxPets) { showToast("Sanctuary is full (4/4)!"); return; }
        if (state.coins < DATA.config.adoptSlotCost) { showToast("Need " + DATA.config.adoptSlotCost + " Coins to adopt!"); return; }
        state.coins -= DATA.config.adoptSlotCost;
        var newPet = makePetObj(name, selectedStarterId);
        state.pets.push(newPet);
        state.activePetId = newPet.id;
        saveState();
        showMainGame();
        switchTab("pet");
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById("pet-stage-art"), "✨ Adopted " + newPet.name + "!");
        showToast("Welcome " + newPet.name + " to your Sanctuary!");
      } else {
        ensureBaseState(band);
        state.gradeBand = band;
        var starter = makePetObj(name, selectedStarterId);
        state.pets.push(starter);
        state.activePetId = starter.id;
        saveState();
        showMainGame();
        var startTab = requestedStartTab || "pet";
        requestedStartTab = "pet";
        switchTab(startTab);
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById(startTab === "exp" ? "exp-orb-core" : "pet-stage-art"), "✨ Hatched " + starter.name + "!");
        showToast(starter.name + " hatched! Claim your Day 1 Gift or charge the EXP Zone Orb!");
      }
    });

    document.getElementById("cancel-adopt-btn").addEventListener("click", function () {
      showMainGame();
      switchTab("pet");
    });

    /* Main Tabs, Pet Sub-Tabs & Quick Dashboard CTAs */
    document.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () { switchTab(btn.getAttribute("data-tab")); });
    });
    document.querySelectorAll("[data-pet-subtab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchPetSubtab(btn.getAttribute("data-pet-subtab"));
      });
    });
    document.getElementById("quick-go-quiz").addEventListener("click", function () { switchTab("quiz"); });
    var quickExpBtn = document.getElementById("quick-go-exp");
    if (quickExpBtn) quickExpBtn.addEventListener("click", function () { switchTab("exp"); });
    document.getElementById("quick-go-arena").addEventListener("click", function () { switchTab("arena"); });
    document.getElementById("quick-go-shop").addEventListener("click", function () { switchTab("shop"); });

    /* EXP Zone Controls & Lockout Navigation */
    var expBandSel = document.getElementById("exp-band");
    var expSubjSel = document.getElementById("exp-subject");
    if (expBandSel) expBandSel.addEventListener("change", loadNextExpQuestion);
    if (expSubjSel) expSubjSel.addEventListener("change", loadNextExpQuestion);
    var expGoPet = document.getElementById("exp-go-pet-btn");
    var expGoBoss = document.getElementById("exp-go-boss-btn");
    if (expGoPet) expGoPet.addEventListener("click", function () { switchTab("pet"); });
    if (expGoBoss) expGoBoss.addEventListener("click", function () { switchTab("arena"); });

    /* Compact 7-Day Calendar Drawer Toggle */
    var toggleCalBtn = document.getElementById("toggle-calendar-btn");
    var calDrawer = document.getElementById("daily-calendar-drawer");
    if (toggleCalBtn && calDrawer) {
      toggleCalBtn.addEventListener("click", function () {
        var opening = calDrawer.hidden;
        calDrawer.hidden = !opening;
        toggleCalBtn.setAttribute("aria-expanded", String(opening));
        toggleCalBtn.textContent = opening ? "7 Days ▴" : "7 Days ▾";
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.playSound(opening ? "open" : "close");
      });
    }

    /* 7-Day Daily Check-In Gift Claim */
    var claimDailyBtn = document.getElementById("claim-daily-btn");
    if (claimDailyBtn) {
      claimDailyBtn.addEventListener("click", function () {
        if (!state) return;
        ensureDailyFields(state);
        var today = getDateKey(0);
        if (state.daily.lastClaimDate === today) return;

        var curDay = state.daily.cycleDay || 1;
        var dr = DATA.dailyRewards[curDay - 1] || DATA.dailyRewards[0];
        state.daily.lastClaimDate = today;
        state.daily.cycleDay = curDay >= 7 ? 1 : curDay + 1;

        if (dr.shields) state.shields += dr.shields;
        if (dr.chests) state.freeChests += dr.chests;
        awardProgress(dr.xp || 0, dr.coins || 0, "mixed", 1, claimDailyBtn);

        playTone(780, 0.22, "triangle");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.vibrate("levelup");
          window.VCS_FEEDBACK.levelUpShower();
          window.VCS_FEEDBACK.celebrate(claimDailyBtn, dr.icon + " Day " + curDay + " Claimed!");
          window.VCS_FEEDBACK.showMotivationBanner(
            "🎁 Day " + curDay + " Daily Gift Claimed!",
            dr.label + (dr.xp ? " & +" + dr.xp + " XP" : "") + " — Come back tomorrow for Day " + state.daily.cycleDay + "!",
            "gold"
          );
        }
        showToast("Day " + curDay + " Gift Claimed: " + dr.label + "!");

        if (dr.mythicChest) {
          setTimeout(function () { openMysteryChest("mythic_free"); }, 480);
        }
      });
    }

    /* All-3 Daily Quests Grand Bonus */
    var claimAllQuestsBtn = document.getElementById("claim-all-quests-btn");
    if (claimAllQuestsBtn) {
      claimAllQuestsBtn.addEventListener("click", function () {
        if (!state) return;
        ensureDailyFields(state);
        var allDone = DATA.dailyQuests.every(function (dq) { return Boolean(state.dailyQuests.claimed[dq.id]); });
        if (!allDone || state.dailyQuests.grandClaimed) return;
        state.dailyQuests.grandClaimed = true;
        state.freeChests += 1;
        awardProgress(0, 100, "mixed", 1, claimAllQuestsBtn);
        playTone(840, 0.24, "triangle");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.vibrate("levelup");
          window.VCS_FEEDBACK.levelUpShower();
          window.VCS_FEEDBACK.showMotivationBanner(
            "👑 ALL 3 DAILY QUESTS COMPLETE!",
            "Grand Bonus unlocked: +1 Free Mystery Chest & +100 Star Coins!",
            "gold"
          );
        }
        showToast("Grand Bonus Claimed: +1 Free Mystery Chest & +100 Coins!");
      });
    }

    /* Shaping: Claim Step or Jump to Target Action */
    var shapingBtn = document.getElementById("shaping-action-btn");
    if (shapingBtn) {
      shapingBtn.addEventListener("click", function () {
        var step = getActiveShapingStep();
        if (!step) return;
        if (state.shaping.completed[step.id]) {
          state.shaping.claimed.push(step.id);
          addTokens(step.hearts || 0, step.stardust || 0, step.bp || 0);
          if (step.chests) state.freeChests += step.chests;
          if (step.berries) state.berries = (state.berries || 0) + step.berries;
          awardProgress(step.xp || 0, step.coins || 0, "mixed", 1, shapingBtn);
          playTone(780, 0.22, "triangle");
          if (window.VCS_FEEDBACK) {
            window.VCS_FEEDBACK.vibrate("levelup");
            window.VCS_FEEDBACK.levelUpShower();
            window.VCS_FEEDBACK.celebrate(shapingBtn, "🎓 Step " + step.step + " Complete!");
          }
          showToast("🎓 Claimed Step " + step.step + ": " + step.rewardLabel + "!");
        } else {
          if (step.id === "first_care") {
            var careEl = document.getElementById("pet-care-actions");
            if (careEl) careEl.scrollIntoView({ behavior: "smooth", block: "center" });
          } else if (step.id === "first_poffin") {
            switchTab("pet");
            switchPetSubtab("evolve");
            var kitEl = document.getElementById("kitchen-chain-card");
            if (kitEl) kitEl.scrollIntoView({ behavior: "smooth", block: "center" });
          } else {
            switchTab(step.actionTab || "quiz");
          }
        }
      });
    }

    /* Token Economy Quick Vault Jump */
    var openTokenVaultBtn = document.getElementById("open-token-vault-btn");
    if (openTokenVaultBtn) {
      openTokenVaultBtn.addEventListener("click", function () {
        activeCustomTab = "tokens";
        switchTab("shop");
        renderShop();
      });
    }

    /* Chaining: Starlight Kitchen -> Craft Poffin -> Raise Radiance -> Prism Evolution! */
    var craftPoffinBtn = document.getElementById("craft-poffin-btn");
    if (craftPoffinBtn) {
      craftPoffinBtn.addEventListener("click", function () {
        if (!state) return;
        ensureDailyFields(state);
        if ((state.berries || 0) < 2 || (state.tokens.stardust || 0) < 2) {
          showToast("Need 2 🍎 Berries & 2 ✨ Stardust to craft a Starlight Poffin!");
          return;
        }
        state.berries -= 2;
        state.tokens.stardust -= 2;
        state.poffins = (state.poffins || 0) + 1;
        saveState();
        renderAll();
        playTone(660, 0.16, "triangle");
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(craftPoffinBtn, "🧁 Crafted +1 Poffin!", "violet");
        showToast("Baked 1 Starlight Poffin! Feed it to your pet to raise Radiance (+25)!");
      });
    }

    var feedPoffinBtn = document.getElementById("feed-poffin-btn");
    if (feedPoffinBtn) {
      feedPoffinBtn.addEventListener("click", function () {
        var pet = getActivePet();
        if (!pet || !state || (state.poffins || 0) <= 0 || pet.prismEvolved) return;
        ensurePetCare(pet);
        if ((pet.radiance || 0) >= 100) return;
        state.poffins -= 1;
        pet.radiance = Math.min(100, (pet.radiance || 0) + 25);
        pet.care.mood = Math.min(100, pet.care.mood + 15);
        pet.bond = (pet.bond || 0) + 2;
        addTokens(1, 0, 0);
        markShapingDone("first_poffin");
        awardProgress(20, 0, "focus", 1, feedPoffinBtn);
        playTone(720, 0.18, "triangle");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.celebrate(document.getElementById("pet-stage-art"), "✨ +25 Radiance (" + pet.radiance + "/100)!");
          if (pet.radiance >= 100) {
            window.VCS_FEEDBACK.showMotivationBanner(
              "👑 100 RADIANCE REACHED!",
              pet.name + " is glowing! Click 'Trigger Prism Evolution!' in Starlight Kitchen for +12% ALL Stats!",
              "violet"
            );
          }
        }
        showToast(pet.name + " loved the Starlight Poffin! Radiance is now " + pet.radiance + "/100!");
      });
    }

    var triggerPrismBtn = document.getElementById("trigger-prism-btn");
    if (triggerPrismBtn) {
      triggerPrismBtn.addEventListener("click", function () {
        var pet = getActivePet();
        if (!pet || pet.prismEvolved || (pet.radiance || 0) < 100) return;
        pet.prismEvolved = true;
        markShapingDone("master_evolve");
        saveState();
        renderAll();
        playTone(880, 0.28, "triangle");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.vibrate("levelup");
          window.VCS_FEEDBACK.levelUpShower();
          window.VCS_FEEDBACK.celebrate(document.getElementById("pet-stage-art"), "👑 PRISM EVOLUTION!");
          window.VCS_FEEDBACK.showMotivationBanner(
            "👑 PRISM RADIANT EVOLUTION!",
            "Behavioral Chain Complete! " + pet.name + " permanently gained +12% to ALL stats & the Prismatic Halo!",
            "violet"
          );
        }
        showToast("👑 " + pet.name + " triggered Prism Evolution! Permanent +12% ALL Stats!");
      });
    }

    /* Interactive Pet Tap-to-Bond (+1 ♥ Bond, +Mood & +1 ♥ Love Heart!) */
    function handlePetBondTap(anchorEl) {
      var pet = getActivePet();
      if (!pet) return;
      ensurePetCare(pet);
      if (pet.care.runaway) {
        showToast(pet.name + " wandered off! Click 'Bring Back' to reunite.");
        return;
      }
      var prevBondLv = Math.floor((pet.bond || 0) / 10) + 1;
      pet.bond = (pet.bond || 0) + 1;
      pet.care.mood = Math.min(100, pet.care.mood + 6);
      pet.care.lastTickAt = Date.now();
      addTokens(1, 0, 0);
      var newBondLv = Math.floor(pet.bond / 10) + 1;
      bumpDailyQuest("bond5", 1);
      saveState();
      renderDashboard();
      playTone(620 + (pet.bond % 5) * 45, 0.08, "sine");
      if (window.VCS_FEEDBACK) {
        if (newBondLv > prevBondLv) {
          window.VCS_FEEDBACK.celebrate(anchorEl, "♥ Bond Level " + newBondLv + "! +3 Max HP!");
          showToast(pet.name + "'s Bond reached Level " + newBondLv + "! (+3 Max HP)");
        } else {
          window.VCS_FEEDBACK.reward(anchorEl, "♥ +1 Bond & +1 Heart!", "coral");
        }
      }
    }
    document.getElementById("pet-stage-art").addEventListener("click", function (ev) { handlePetBondTap(ev.currentTarget); });
    var carePetBtn = document.getElementById("care-pet-btn");
    if (carePetBtn) carePetBtn.addEventListener("click", function (ev) { handlePetBondTap(ev.currentTarget); });

    /* Pet Care: 🍎 Feed (Positive + Negative Reinforcement + Positive Punishment Overfeed!) */
    var careFeedBtn = document.getElementById("care-feed-btn");
    if (careFeedBtn) {
      careFeedBtn.addEventListener("click", function () {
        var pet = getActivePet();
        if (!pet) return;
        ensurePetCare(pet);
        if (pet.care.runaway) return;

        /* Positive Punishment: Overfeeding when already >= 95% full causes Sluggishness! */
        if (pet.care.fullness >= 95) {
          pet.care.sick = true;
          pet.care.mood = Math.max(0, pet.care.mood - 12);
          pet.care.lastTickAt = Date.now();
          saveState();
          renderDashboard();
          playTone(180, 0.22, "sawtooth");
          if (window.VCS_FEEDBACK) {
            window.VCS_FEEDBACK.gentleMiss(document.getElementById("pet-stage-art"));
            window.VCS_FEEDBACK.showMotivationBanner(
              "🤢 Overfed & Sluggish!",
              pet.name + " was already full (95%+) and got a tummy ache (-15% Speed). Give 💊 Remedy to cure!",
              "coral"
            );
          }
          showToast("🤢 Overfed! " + pet.name + " feels sluggish — use 💊 Remedy to cure!");
          return;
        }

        var wasHungry = pet.care.fullness < 40;
        var usedBerry = false;
        if ((state.berries || 0) > 0) {
          state.berries -= 1;
          usedBerry = true;
        }
        pet.care.fullness = Math.min(100, pet.care.fullness + (usedBerry ? 38 : 28));
        pet.care.mood = Math.min(100, pet.care.mood + 8);
        pet.bond = (pet.bond || 0) + 1;
        pet.care.lastTickAt = Date.now();
        addTokens(1, 0, 0);
        markShapingDone("first_care");
        if (usedBerry) {
          awardProgress(15, 0, "power", 0, careFeedBtn);
        } else {
          saveState();
          renderDashboard();
        }
        playTone(540, 0.12, "triangle");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.reward(
            document.getElementById("pet-stage-art"),
            wasHungry ? "✨ Hunger Relieved! +1 ♥" : usedBerry ? "🍎 Berry Fed! +15 XP · +1 ♥" : "🍎 Yummy! +1 ♥ Heart",
            "success"
          );
        }
        showToast(
          wasHungry
            ? "✨ Hunger alert cleared! " + pet.name + "'s Power is restored (+1 ♥ Heart)!"
            : usedBerry
            ? "Fed a Starlight Berry! +38% Fullness, +15 XP & +1 ♥ Heart!"
            : "Fed " + pet.name + "! (+28% Fullness, +1 Bond & +1 ♥ Heart)"
        );
      });
    }

    /* Pet Care: 🫧 Wash (Positive + Negative Reinforcement Relief!) */
    var careWashBtn = document.getElementById("care-wash-btn");
    if (careWashBtn) {
      careWashBtn.addEventListener("click", function () {
        var pet = getActivePet();
        if (!pet) return;
        ensurePetCare(pet);
        if (pet.care.runaway) return;

        var wasMessy = pet.care.cleanliness < 40;
        pet.care.cleanliness = Math.min(100, pet.care.cleanliness + 45);
        pet.care.mood = Math.min(100, pet.care.mood + 10);
        pet.bond = (pet.bond || 0) + 1;
        pet.care.lastTickAt = Date.now();
        addTokens(1, 0, 0);
        markShapingDone("first_care");
        saveState();
        renderDashboard();
        playTone(680, 0.14, "sine");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.reward(
            document.getElementById("pet-stage-art"),
            wasMessy ? "🫧 Mess Cleared! +1 ♥" : "🫧 Sparkling Clean! +1 ♥",
            "cobalt"
          );
        }
        showToast(
          wasMessy
            ? "🫧 Squeaky clean! Messy dust alert cleared & Focus restored (+1 ♥ Heart)!"
            : "Washed " + pet.name + "! Sparkling clean (+45% Clean & +1 ♥ Heart)"
        );
      });
    }

    /* Pet Care: 💊 Remedy (Negative Reinforcement — Cures Sluggish / Sickness!) */
    var careRemedyBtn = document.getElementById("care-remedy-btn");
    if (careRemedyBtn) {
      careRemedyBtn.addEventListener("click", function () {
        var pet = getActivePet();
        if (!pet) return;
        ensurePetCare(pet);
        if (pet.care.runaway) return;
        if ((state.remedies || 0) <= 0) {
          showToast("No Remedies left! Harvest Starlight Farm or buy in Chests & Looks (25c).");
          return;
        }
        var wasSick = pet.care.sick;
        state.remedies -= 1;
        pet.care.sick = false;
        pet.care.mood = Math.min(100, pet.care.mood + 20);
        if (pet.care.fullness < 50) pet.care.fullness = 55;
        if (pet.care.cleanliness < 50) pet.care.cleanliness = 55;
        pet.care.lastTickAt = Date.now();
        addTokens(1, 0, 0);
        saveState();
        renderDashboard();
        playTone(760, 0.18, "triangle");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.celebrate(
            document.getElementById("pet-stage-art"),
            wasSick ? "💊 Cured! Alert Cleared!" : "💊 Vitality Restored!"
          );
        }
        showToast(wasSick ? "💊 Cured " + pet.name + "! Sluggish alert removed & Speed restored!" : "Gave " + pet.name + " a refreshing Remedy!");
      });
    }

    /* Rescue Runaway Pet (Recover from Negative Punishment neglect!) */
    var rescuePetBtn = document.getElementById("rescue-pet-btn");
    if (rescuePetBtn) {
      rescuePetBtn.addEventListener("click", function () {
        var pet = getActivePet();
        if (!pet) return;
        ensurePetCare(pet);
        var cost = state.coins >= DATA.config.rescueRunawayCost ? DATA.config.rescueRunawayCost : 0;
        state.coins = Math.max(0, state.coins - cost);
        pet.care.runaway = false;
        pet.care.sick = false;
        pet.care.fullness = 65;
        pet.care.cleanliness = 65;
        pet.care.mood = 70;
        pet.care.lastTickAt = Date.now();
        saveState();
        renderAll();
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById("pet-stage-art"), "💛 Welcome Back, " + pet.name + "!");
        showToast("Reunited with " + pet.name + "! Keep them fed & clean!");
      });
    }

    /* Fixed-Interval Starlight Berry Farm Harvest (Every 15 Minutes) */
    var harvestFarmBtn = document.getElementById("harvest-farm-btn");
    if (harvestFarmBtn) {
      harvestFarmBtn.addEventListener("click", function () {
        if (!state) return;
        ensureDailyFields(state);
        if (Date.now() < (state.farm.readyAt || 0)) return;
        state.farm.readyAt = Date.now() + DATA.config.farmIntervalMs;
        state.berries = (state.berries || 0) + DATA.config.farmRewardBerries;
        state.remedies = (state.remedies || 0) + DATA.config.farmRewardRemedies;
        addTokens(0, 3, 0);
        awardProgress(10, DATA.config.farmRewardCoins, "mixed", 0, harvestFarmBtn);
        playTone(720, 0.2, "triangle");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.vibrate("levelup");
          window.VCS_FEEDBACK.celebrate(harvestFarmBtn, "🌾 +" + DATA.config.farmRewardCoins + "c · +2 🍎 · +1 💊 · +3 ✨!");
        }
        showToast("Harvested Starlight Farm: +" + DATA.config.farmRewardCoins + " Coins, +2 Berries, +1 Remedy & +3 ✨ Stardust!");
      });
    }

    /* Breeding & Egg Hatchery (Fixed Interval Cooldown + Fixed Ratio 5 Quizzes + Variable Ratio IVs & Shiny!) */
    var startBreedBtn = document.getElementById("start-breed-btn");
    if (startBreedBtn) {
      startBreedBtn.addEventListener("click", function () {
        var pet = getActivePet();
        if (!pet || !state || state.egg) return;
        ensureDailyFields(state);
        if (Date.now() < (state.breedCooldownUntil || 0)) {
          showToast("Breeding Nest is still cooling down!");
          return;
        }
        var cost = state.hasBredBefore ? DATA.config.breedCost : 0;
        if (state.coins < cost) {
          showToast("Need " + cost + " Coins to breed an Egg!");
          return;
        }
        state.coins -= cost;
        state.hasBredBefore = true;
        state.breedCooldownUntil = Date.now() + DATA.config.breedCooldownMs;

        var partnerId = document.getElementById("breed-partner-select").value;
        var partnerPet = state.pets.filter(function (p) { return p.id === partnerId; })[0];
        var chosenSpecies = partnerPet
          ? (Math.random() < 0.5 ? pet.species : partnerPet.species)
          : (Math.random() < 0.55 ? pet.species : DATA.species[Math.floor(Math.random() * DATA.species.length)].id);

        state.egg = {
          speciesId: chosenSpecies,
          parentAName: pet.name,
          parentBName: partnerPet ? partnerPet.name : "Spirit Partner",
          parentAIvs: pet.ivs || { hp: 10, power: 10, speed: 10, focus: 10 },
          parentBIvs: partnerPet ? partnerPet.ivs : null,
          steps: 0,
          target: DATA.config.eggHatchQuizzes,
          createdAt: Date.now()
        };
        saveState();
        renderAll();
        playTone(620, 0.16, "triangle");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.celebrate(startBreedBtn, "🥚 Mystic Egg Laid!");
          window.VCS_FEEDBACK.showMotivationBanner("🥚 Mystic Egg Incubating!", "Answer 5 Quiz Questions in Quiz Dojo or Battles to hatch & roll Genetic IVs + Shiny odds!", "violet");
        }
        showToast("Mystic Egg placed in Incubator! Answer 5 Quiz Questions to hatch!");
      });
    }

    var hatchDialog = document.getElementById("hatch-dialog");
    var hatchEggBtn = document.getElementById("hatch-egg-btn");
    if (hatchEggBtn && hatchDialog) {
      hatchEggBtn.addEventListener("click", function () {
        if (!state || !state.egg || state.egg.steps < state.egg.target) return;
        var egg = state.egg;
        var usedCharm = Boolean(state.shinyCharmActive);
        state.shinyCharmActive = false;
        var ivs = rollGenetics(egg.parentAIvs, egg.parentBIvs);
        if (usedCharm) {
          ivs.hp = Math.max(12, ivs.hp);
          ivs.power = Math.max(12, ivs.power);
          ivs.speed = Math.max(12, ivs.speed);
          ivs.focus = Math.max(12, ivs.focus);
        }
        var ivInfo = getIvSummary(ivs);
        var shinyOdds = usedCharm ? 0.50 : state.nuzlockeMode ? DATA.config.shinyNuzlockeChance : DATA.config.shinyBaseChance;
        var isShiny = Math.random() < shinyOdds;

        var randomName = DATA.randomNames[Math.floor(Math.random() * DATA.randomNames.length)] || "Starry";
        var shinyPalettes = ["shiny-nebula", "shiny-aurora", "shiny-solar"];
        var hatchPalette = isShiny ? shinyPalettes[Math.floor(Math.random() * shinyPalettes.length)] : null;
        pendingHatchPet = makePetObj(randomName, egg.speciesId, { ivs: ivs, shiny: isShiny, palette: hatchPalette });
        state.egg = null;
        markShapingDone("master_evolve");
        saveState();

        var sp = getSpecies(pendingHatchPet.species);
        var rarPill = document.getElementById("hatch-rarity-pill");
        rarPill.className = "rarity-pill rarity-pill--" + (isShiny ? "mythic" : ivInfo.starsCount >= 4 ? "epic" : "rare");
        rarPill.textContent = isShiny ? "✨ ULTRA-RARE SHINY VARIANT!" : ivInfo.starsCount >= 4 ? "🌟 HIGH-IV GENETICS!" : "🥚 NEW HATCHLING";
        document.getElementById("hatch-dialog-title").textContent = (isShiny ? "★ SHINY " : "🐣 ") + sp.name + " Hatched!";
        document.getElementById("hatch-pet-art").innerHTML = ART.renderPetSVG({
          species: pendingHatchPet.species,
          stage: 1,
          cosmetics: pendingHatchPet.cosmetics,
          status: { shiny: isShiny }
        });
        document.getElementById("hatch-iv-box").innerHTML =
          '<div><strong>Genetics Rating:</strong> ' + ivInfo.stars + " (" + ivInfo.pct + "% Perfect IV)" + (usedCharm ? " · ✨ Charm Boosted!" : "") + "</div>" +
          '<div class="hatch-iv-grid">' +
            '<div class="hatch-iv-cell">HP<br><strong>' + ivs.hp + '/15</strong></div>' +
            '<div class="hatch-iv-cell">PWR<br><strong>' + ivs.power + '/15</strong></div>' +
            '<div class="hatch-iv-cell">SPD<br><strong>' + ivs.speed + '/15</strong></div>' +
            '<div class="hatch-iv-cell">FOC<br><strong>' + ivs.focus + '/15</strong></div>' +
          "</div>";

        var nameIn = document.getElementById("hatch-name-input");
        nameIn.value = pendingHatchPet.name;
        var keepBtn = document.getElementById("hatch-keep-btn");
        keepBtn.disabled = state.pets.length >= DATA.config.maxPets;
        keepBtn.textContent = state.pets.length >= DATA.config.maxPets ? "Sanctuary Full (4/4)" : "✦ Keep in Sanctuary!";

        playTone(isShiny ? 880 : 680, 0.24, "triangle");
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.vibrate("levelup");
          if (isShiny || ivInfo.starsCount >= 4) window.VCS_FEEDBACK.levelUpShower();
        }
        renderAll();
        hatchDialog.showModal();
      });
    }

    var hatchKeepBtn = document.getElementById("hatch-keep-btn");
    if (hatchKeepBtn && hatchDialog) {
      hatchKeepBtn.addEventListener("click", function () {
        if (!pendingHatchPet || state.pets.length >= DATA.config.maxPets) return;
        var customName = (document.getElementById("hatch-name-input").value || "").trim().slice(0, 18);
        if (customName) pendingHatchPet.name = customName;
        if (pendingHatchPet.shiny && pendingHatchPet.cosmetics) {
          var grantPairs = [
            ["palettes", pendingHatchPet.cosmetics.palette],
            ["cardFx", pendingHatchPet.cosmetics.cardFx],
            ["frames", pendingHatchPet.cosmetics.frame],
            ["auras", pendingHatchPet.cosmetics.aura]
          ];
          grantPairs.forEach(function (pair) {
            if (!pair[1]) return;
            if (!state.owned[pair[0]]) state.owned[pair[0]] = [];
            if (state.owned[pair[0]].indexOf(pair[1]) === -1) state.owned[pair[0]].push(pair[1]);
          });
        }
        state.pets.push(pendingHatchPet);
        state.activePetId = pendingHatchPet.id;
        var keptName = pendingHatchPet.name;
        pendingHatchPet = null;
        hatchDialog.close();
        saveState();
        renderAll();
        showToast("Welcome " + keptName + " to your Sanctuary!");
      });
    }

    var hatchReleaseBtn = document.getElementById("hatch-release-btn");
    if (hatchReleaseBtn && hatchDialog) {
      hatchReleaseBtn.addEventListener("click", function () {
        pendingHatchPet = null;
        hatchDialog.close();
        awardProgress(80, 120, "mixed", 1, document.getElementById("hud-coins"));
        showToast("Shared hatchling with Sanctuary Guild: +120 Coins & +80 XP!");
      });
    }

    /* Adopt & Delete Pet Buttons */
    document.getElementById("adopt-new-pet-btn").addEventListener("click", function () {
      if (state.pets.length >= DATA.config.maxPets) { showToast("Sanctuary is full (4/4 pets)."); return; }
      if (state.coins < DATA.config.adoptSlotCost) { showToast("Need " + DATA.config.adoptSlotCost + " Coins!"); return; }
      showOnboarding("adopt");
    });

    var deleteDialog = document.getElementById("delete-pet-dialog");
    document.getElementById("delete-active-pet-btn").addEventListener("click", function () {
      var pet = getActivePet();
      if (!pet) return;
      var info = computeStats(pet);
      document.getElementById("delete-pet-msg").textContent =
        "Are you sure you want to release and delete " + pet.name + " (Lv. " + info.level + ")? " +
        (state.pets.length === 1
          ? "Since this is your only pet, you'll be taken to hatch a brand-new companion right away (your Coins, Cosmetics & VCS Badges stay safe!)."
          : "Your other Sanctuary pets, Coins, Cosmetics, and VCS Badges will stay safe.");
      deleteDialog.showModal();
    });
    document.getElementById("cancel-delete-pet").addEventListener("click", function () { deleteDialog.close(); });
    document.getElementById("cancel-delete-pet-2").addEventListener("click", function () { deleteDialog.close(); });
    document.getElementById("confirm-delete-pet").addEventListener("click", function () {
      var pet = getActivePet();
      if (!pet) return;
      var deletedName = pet.name;
      state.pets = state.pets.filter(function (p) { return p.id !== pet.id; });
      deleteDialog.close();
      if (state.pets.length > 0) {
        state.activePetId = state.pets[0].id;
        saveState();
        renderAll();
        showToast("Deleted " + deletedName + ". Switched to " + state.pets[0].name + ".");
      } else {
        state.activePetId = "";
        saveState();
        showOnboarding("first");
        showToast("Deleted " + deletedName + ". Hatch your new companion!");
      }
    });

    /* Quiz Dojo Controls */
    document.getElementById("next-quiz-btn").addEventListener("click", loadNextQuizQuestion);
    document.getElementById("quiz-band").addEventListener("change", loadNextQuizQuestion);
    document.getElementById("quiz-subject").addEventListener("change", loadNextQuizQuestion);
    document.getElementById("quiz-open-chest-btn").addEventListener("click", function () { openMysteryChest("free"); });
    document.getElementById("open-free-chest-btn").addEventListener("click", function () { openMysteryChest("free"); });

    function buyStreakShield(btnEl) {
      if (state.coins < DATA.config.streakShieldCost) { showToast("Need " + DATA.config.streakShieldCost + " Coins!"); return; }
      state.coins -= DATA.config.streakShieldCost;
      state.shields += 1;
      saveState();
      renderAll();
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(btnEl, "🛡 +1 Streak Shield!", "cobalt");
      showToast("Bought a Streak Shield! It auto-protects your combo if you miss a question.");
    }
    document.getElementById("quiz-buy-shield-btn").addEventListener("click", function (e) { buyStreakShield(e.currentTarget); });
    document.getElementById("shop-buy-shield").addEventListener("click", function (e) { buyStreakShield(e.currentTarget); });

    var shopRemBtn = document.getElementById("shop-buy-remedy");
    if (shopRemBtn) {
      shopRemBtn.addEventListener("click", function (e) {
        if (state.coins < DATA.config.remedyCost) { showToast("Need " + DATA.config.remedyCost + " Coins!"); return; }
        state.coins -= DATA.config.remedyCost;
        state.remedies = (state.remedies || 0) + 1;
        saveState();
        renderAll();
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(e.currentTarget, "💊 +1 Remedy!", "success");
        showToast("Bought 1 Remedy Cure (cures Poison/Paralysis in battle & Overfed Sluggishness)!");
      });
    }

    var shopBerryBtn = document.getElementById("shop-buy-berries");
    if (shopBerryBtn) {
      shopBerryBtn.addEventListener("click", function (e) {
        if (state.coins < DATA.config.berryCost) { showToast("Need " + DATA.config.berryCost + " Coins!"); return; }
        state.coins -= DATA.config.berryCost;
        state.berries = (state.berries || 0) + 1;
        saveState();
        renderAll();
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(e.currentTarget, "🍎 +1 Star Berry!", "gold");
        showToast("Bought 1 Starlight Berry (+38% Fullness & +15 XP when feeding)!");
      });
    }

    document.getElementById("shop-buy-elixir").addEventListener("click", function (e) {
      if (state.coins < DATA.config.xpElixirCost) { showToast("Need " + DATA.config.xpElixirCost + " Coins!"); return; }
      state.coins -= DATA.config.xpElixirCost;
      awardProgress(80, 0, "mixed", 1, e.currentTarget);
      showToast("Drank Starlight XP Elixir! +80 XP & +1 All Stats!");
    });

    /* Hardcore Nuzlocke Mode Toggle (Both Arena & Settings buttons) */
    function toggleNuzlocke() {
      if (!state) return;
      state.nuzlockeMode = !state.nuzlockeMode;
      saveState();
      syncNuzlockeUI();
      showToast(
        state.nuzlockeMode
          ? "💀 Nuzlocke Mode ON! 2x Battle Coins & 25% Shiny Egg odds — WARNING: fainted pets are permanently lost!"
          : "Nuzlocke Mode OFF. Standard safe battle rules active."
      );
    }
    ["nuzlocke-toggle-btn", "save-nuzlocke-toggle"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("click", toggleNuzlocke);
    });

    /* Randomize Owned Look in Chests & Looks */
    var randLookBtn = document.getElementById("randomize-look-btn");
    if (randLookBtn) {
      randLookBtn.addEventListener("click", function () {
        var pet = getActivePet();
        if (!pet || !state) return;
        Object.keys(COSMETIC_META).forEach(function (cat) {
          var meta = COSMETIC_META[cat];
          var ownedIds = (DATA.cosmetics[cat] || [])
            .filter(function (item) {
              return item.cost === 0 || (state.owned[cat] && state.owned[cat].indexOf(item.id) !== -1);
            })
            .map(function (item) { return item.id; });
          if (ownedIds.length) {
            pet.cosmetics[meta.key] = ownedIds[Math.floor(Math.random() * ownedIds.length)];
          }
        });
        playTone(660, 0.14, "triangle");
        saveState();
        renderAll();
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.curiosityBurst(document.getElementById("customize-preview-art"), "🎲 Fresh Look!");
        }
        showToast("Randomized " + pet.name + "'s style from your owned collection!");
      });
    }

    /* Mystery Chests */
    document.getElementById("buy-starlight-chest").addEventListener("click", function () {
      openMysteryChest(state.freeChests > 0 ? "free" : "starlight");
    });
    document.getElementById("buy-mythic-chest").addEventListener("click", function () { openMysteryChest("mythic"); });

    var chestDialog = document.getElementById("chest-dialog");
    document.getElementById("chest-close-btn").addEventListener("click", function () { chestDialog.close(); });
    document.getElementById("chest-equip-btn").addEventListener("click", function () {
      var pet = getActivePet();
      if (pet && lastChestUnlock) {
        pet.cosmetics[COSMETIC_META[lastChestUnlock.cat].key] = lastChestUnlock.item.id;
        saveState();
        renderAll();
        showToast("Equipped " + lastChestUnlock.item.name + "!");
      }
      chestDialog.close();
    });

    /* Customize Sub-tabs */
    document.querySelectorAll("[data-custom-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCustomTab = btn.getAttribute("data-custom-tab");
        renderShop();
      });
    });

    /* Arena Mode Toggles & Sparring */
    var bossModeBtn = document.getElementById("mode-boss-btn");
    var sparModeBtn = document.getElementById("mode-spar-btn");
    bossModeBtn.addEventListener("click", function () {
      bossModeBtn.classList.add("arcade-btn--primary");
      sparModeBtn.classList.remove("arcade-btn--primary");
      document.getElementById("boss-lobby").hidden = false;
      document.getElementById("spar-lobby").hidden = true;
    });
    sparModeBtn.addEventListener("click", function () {
      sparModeBtn.classList.add("arcade-btn--primary");
      bossModeBtn.classList.remove("arcade-btn--primary");
      document.getElementById("boss-lobby").hidden = true;
      document.getElementById("spar-lobby").hidden = false;
    });

    document.getElementById("copy-battle-code-btn").addEventListener("click", function () {
      var code = document.getElementById("my-battle-code").value;
      var doCopy = window.VCS_FEEDBACK && window.VCS_FEEDBACK.copyText
        ? window.VCS_FEEDBACK.copyText(code)
        : (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject());
      doCopy.then(function () { showToast("Copied Battle Code! Share with a classmate."); }).catch(function () {
        showToast("Select and copy the Battle Code box above.");
      });
    });
    document.getElementById("load-practice-rival-btn").addEventListener("click", function () {
      var idx = parseInt(document.getElementById("practice-rival-select").value, 10) || 0;
      var preset = DATA.practiceRivals[idx];
      document.getElementById("rival-battle-code").value = encodeCode("VCS-PET-", {
        n: preset.pet.name, sp: preset.pet.species, lv: preset.pet.level, st: preset.pet.stage,
        hp: preset.pet.stats.hp, pw: preset.pet.stats.power, sd: preset.pet.stats.speed, fc: preset.pet.stats.focus,
        sk: preset.pet.skills, cs: preset.pet.cosmetics
      });
      showToast("Loaded " + preset.pet.name + "'s Battle Code!");
    });
    document.getElementById("start-spar-btn").addEventListener("click", function () {
      var decoded = decodeCode("VCS-PET-", document.getElementById("rival-battle-code").value);
      if (!decoded || !decoded.n || !decoded.hp) { showToast("Invalid Battle Code! Paste a VCS-PET-... code or Load Preset."); return; }
      startBattle("spar", {
        name: String(decoded.n).slice(0, 18), species: decoded.sp || "kitsune",
        level: Number(decoded.lv) || 1, stage: Number(decoded.st) || 1,
        stats: { hp: Math.max(40, Number(decoded.hp) || 90), power: Number(decoded.pw) || 18, speed: Number(decoded.sd) || 18, focus: Number(decoded.fc) || 18 },
        skills: Array.isArray(decoded.sk) && decoded.sk.length ? decoded.sk : ["foxfire-lens"],
        cosmetics: decoded.cs || {}
      });
    });
    document.getElementById("exit-battle-btn").addEventListener("click", exitBattle);

    /* Sound, Calm Mode & Save/Load Dialog */
    var soundBtn = document.getElementById("sound-toggle");
    function syncSound() {
      if (!soundBtn || !window.VCS_FEEDBACK) return;
      var on = window.VCS_FEEDBACK.isSoundEnabled();
      soundEnabled = on;
      soundBtn.textContent = on ? "🔊 Sound: On" : "🔇 Sound: Off";
      soundBtn.setAttribute("aria-pressed", String(on));
    }
    if (soundBtn && window.VCS_FEEDBACK) {
      syncSound();
      soundBtn.addEventListener("click", function () {
        var next = window.VCS_FEEDBACK.setSoundEnabled(!window.VCS_FEEDBACK.isSoundEnabled());
        syncSound();
        if (next) window.VCS_FEEDBACK.playSound("open");
      });
    }

    var calmToggle = document.getElementById("calm-toggle");
    function syncCalm() {
      if (!calmToggle || !window.VCS_FEEDBACK) return;
      var active = window.VCS_FEEDBACK.isCalmMode();
      calmToggle.textContent = active ? "Motion: Calm" : "Motion: Full";
      calmToggle.setAttribute("aria-pressed", String(active));
    }
    if (calmToggle && window.VCS_FEEDBACK) {
      syncCalm();
      calmToggle.addEventListener("click", function () {
        window.VCS_FEEDBACK.setCalmMode(!window.VCS_FEEDBACK.isCalmMode());
        syncCalm();
      });
    }

    /* Student ID Portal & Welcome Ceremony Handlers */
    var idGateForm = document.getElementById("id-gate-form");
    if (idGateForm) {
      idGateForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var raw = document.getElementById("student-id-input").value;
        var legacyRow = document.getElementById("legacy-import-row");
        var legacyCheck = document.getElementById("legacy-import-check");
        var importLegacy = Boolean(legacyRow && !legacyRow.hidden && legacyCheck && legacyCheck.checked);
        openStudentId(raw, importLegacy);
      });
    }

    var welcomeDialog = document.getElementById("welcome-dialog");
    var welcomeEnterBtn = document.getElementById("welcome-enter-btn");
    function finishWelcome() {
      if (welcomeDialog && welcomeDialog.open) welcomeDialog.close();
      var fn = welcomePendingAction;
      welcomePendingAction = null;
      if (typeof fn === "function") fn();
    }
    if (welcomeEnterBtn) {
      welcomeEnterBtn.addEventListener("click", finishWelcome);
    }
    if (welcomeDialog) {
      welcomeDialog.addEventListener("cancel", function (e) {
        e.preventDefault();
        finishWelcome();
      });
    }

    /* Safe click-outside-backdrop close for informational modals + battle timer cleanup */
    ["save-dialog", "chest-dialog", "delete-pet-dialog"].forEach(function (dlgId) {
      var dlg = document.getElementById(dlgId);
      if (!dlg) return;
      dlg.addEventListener("click", function (ev) {
        if (ev.target === dlg) dlg.close();
      });
    });
    var battleQuizDlg = document.getElementById("battle-quiz-dialog");
    if (battleQuizDlg) {
      battleQuizDlg.addEventListener("close", function () { stopBattleQuizTimer(); });
    }

    var saveDialog = document.getElementById("save-dialog");
    function switchStudentIdFlow() {
      stopQuizTimer();
      stopExpTimer();
      stopBattleQuizTimer();
      ["save-dialog", "welcome-dialog", "battle-quiz-dialog", "chest-dialog", "hatch-dialog", "delete-pet-dialog"].forEach(function (dlgId) {
        var dlg = document.getElementById(dlgId);
        if (dlg && dlg.open) dlg.close();
      });
      battleState = null;
      quizCurrent = null;
      expCurrent = null;
      pendingHatchPet = null;
      welcomePendingAction = null;
      state = null;
      try {
        var url = new URL(window.location.href);
        url.searchParams.delete("id");
        window.history.replaceState({}, "", url.toString());
      } catch (e) { /* ignore */ }
      showIdGate();
    }

    var hudIdChip = document.getElementById("hud-student-id");
    if (hudIdChip) hudIdChip.addEventListener("click", switchStudentIdFlow);
    var switchIdBtn = document.getElementById("switch-student-id-btn");
    if (switchIdBtn) switchIdBtn.addEventListener("click", switchStudentIdFlow);

    document.getElementById("open-save-modal").addEventListener("click", function () {
      var curIdEl = document.getElementById("save-current-id");
      if (curIdEl) curIdEl.textContent = currentStudentDisplay || currentStudentId || "—";
      document.getElementById("export-save-code").value = state ? encodeCode("VCS-SAVE-", state) : "Hatch a pet first!";
      document.getElementById("import-save-code").value = "";
      saveDialog.showModal();
    });
    document.getElementById("close-save-dialog").addEventListener("click", function () { saveDialog.close(); });
    document.getElementById("copy-save-code-btn").addEventListener("click", function () {
      if (!state) return;
      var codeVal = document.getElementById("export-save-code").value;
      var doCopy = window.VCS_FEEDBACK && window.VCS_FEEDBACK.copyText
        ? window.VCS_FEEDBACK.copyText(codeVal)
        : (navigator.clipboard ? navigator.clipboard.writeText(codeVal) : Promise.reject());
      doCopy.then(function () {
        showToast("Backup Code copied! Paste it into a Google Doc to move to another computer.");
      }).catch(function () {
        showToast("Select and copy the Backup Code box above.");
      });
    });
    document.getElementById("load-save-code-btn").addEventListener("click", function () {
      var decoded = decodeCode("VCS-SAVE-", document.getElementById("import-save-code").value);
      if (!decoded || !Array.isArray(decoded.pets) || !decoded.pets.length) {
        showToast("Invalid Save Code. Copy the full VCS-SAVE-... code.");
        return;
      }
      state = decoded;
      ensureDailyFields(state);
      saveState();
      saveDialog.close();
      showMainGame();
      showToast("Restored Sanctuary into ID " + (currentStudentDisplay || currentStudentId) + "!");
    });
    document.getElementById("reset-all-btn").addEventListener("click", function () {
      if (currentStudentId) {
        localStorage.removeItem(getStorageKeyForId(currentStudentId));
      }
      stopExpTimer();
      state = null;
      battleState = null;
      quizCurrent = null;
      expCurrent = null;
      saveDialog.close();
      showOnboarding("first");
      showToast("Cleared save for ID " + (currentStudentDisplay || currentStudentId) + ". Hatch a fresh pet!");
    });

    /* Start Flash Vault countdown clock */
    updateFlashClock();
    flashClockHandle = setInterval(updateFlashClock, 1000);

    /* Boot: Support ?id= & ?tab=exp deep links, otherwise show Student ID Portal */
    var urlId = "";
    try {
      var params = new URLSearchParams(window.location.search);
      urlId = params.get("id") || "";
      var tabParam = params.get("tab") || "";
      if (["pet", "quiz", "exp", "arena", "shop"].indexOf(tabParam) !== -1) {
        requestedStartTab = tabParam;
      }
    } catch (e) { /* ignore */ }

    if (normalizeStudentId(urlId).length >= 2) {
      openStudentId(urlId, false);
    } else {
      showIdGate();
    }
  }

  init();
})();
