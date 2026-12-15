/* ==========================================================================
   VCS MYTHIC PET ARENA — CORE GAME ENGINE (v3)
   Streamlined Quiz-Driven Growth · Quiz-to-Attack VCS Staff Boss Battles ·
   White + Black Hat Operant Dopamine Loops · Multi-Pet Sanctuary & Delete Pet
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "vcswill_pet_v3";
  var DATA = window.PET_DATA;
  var ART = window.PET_ART;
  if (!DATA || !ART) return;

  var state = null;
  var selectedStarterId = DATA.species[0].id;
  var onboardingMode = "first"; // "first" | "adopt"
  var activeTab = "pet";
  var activeCustomTab = "cardFx";
  var soundEnabled = false;
  var audioCtx = null;

  var quizCurrent = null;
  var quizAnswered = false;
  var quizTimerHandle = null;
  var quizTimeLeft = 12;
  var quizRecentPrompts = [];
  var sessionStats = { correct: 0, bestStreak: 0, coins: 0 };

  var battleState = null;
  var battleQuizTimer = null;
  var battleQuizTimeLeft = 12;

  var flashSeed = Math.floor(Date.now() / 300000);
  var flashClockHandle = null;
  var toastTimer = null;
  var lastChestUnlock = null;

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
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = type || "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) { /* ignore */ }
  }

  function showToast(msg) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3400);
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
    if (el.weakAgainst && el.weakAgainst.indexOf(targetElemId) !== -1) return { mult: 0.88, label: "Resisted" };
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

  function computeStats(pet) {
    var sp = getSpecies(pet.species);
    var level = computeLevel(pet.xp || 0);
    var stage = computeStage(level);
    var bonus = pet.bonusStats || { hp: 0, power: 0, speed: 0, focus: 0 };
    var bondLv = Math.floor((pet.bond || 0) / 10) + 1;
    var mult = stage.statMult;

    var hp = Math.round((sp.baseStats.hp + (level - 1) * sp.growthPerLevel.hp) * mult) + (bonus.hp || 0) + (bondLv - 1) * 3;
    var power = Math.round((sp.baseStats.power + (level - 1) * sp.growthPerLevel.power) * mult) + (bonus.power || 0);
    var speed = Math.round((sp.baseStats.speed + (level - 1) * sp.growthPerLevel.speed) * mult) + (bonus.speed || 0);
    var focus = Math.round((sp.baseStats.focus + (level - 1) * sp.growthPerLevel.focus) * mult) + (bonus.focus || 0);

    if (pet.mysticPath === "solar") power = Math.round(power * 1.14);
    else if (pet.mysticPath === "lunar") focus = Math.round(focus * 1.14);
    else if (pet.mysticPath === "astral") speed = Math.round(speed * 1.14);

    return { level: level, stage: stage, bondLv: bondLv, hp: hp, power: power, speed: speed, focus: focus };
  }

  function getStreakMultiplier() {
    if (!state) return 1;
    if (state.feverRemaining > 0) return 2.0;
    if (state.streak >= 4) return 1.75;
    if (state.streak >= 3) return 1.5;
    if (state.streak >= 2) return 1.25;
    return 1.0;
  }

  function saveState() {
    if (!state) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.pets) && parsed.pets.length > 0) {
        ensureDailyFields(parsed);
        return parsed;
      }
    } catch (e) { return null; }
    return null;
  }

  function makePetObj(name, speciesId) {
    var sp = getSpecies(speciesId);
    var secondSkill = sp.starterSkill === "foxfire-lens" ? "chicago-aegis" : "foxfire-lens";
    return {
      id: "pet_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      name: (name || "").trim().slice(0, 18) || sp.name,
      species: sp.id,
      xp: 0,
      bond: 0,
      mysticPath: "none",
      bonusStats: { hp: 0, power: 0, speed: 0, focus: 0 },
      equippedSkills: [sp.starterSkill, secondSkill],
      cosmetics: {
        palette: sp.defaultPalette,
        backdrop: sp.defaultBackdrop,
        headgear: "none",
        relic: "none",
        cardFx: "none",
        frame: "classic",
        aura: "soft",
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
      hudDaily.textContent = "🗓 " + state.daily.visitStreak + "-Day";
      hudDaily.hidden = false;
    }
    hudLv.textContent = "Lv. " + info.level;
    hudCoins.textContent = "★ " + state.coins;
    hudShields.textContent = "🛡 " + state.shields;
    var mult = getStreakMultiplier();
    hudStreak.textContent = state.feverRemaining > 0
      ? "🔥 FEVER 2x"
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
      dailyKicker.textContent = "🗓 " + state.daily.visitStreak + "-DAY VISIT STREAK · COME BACK DAILY FOR MYTHIC CHESTS!";
    }
    var claimDailyBtn = document.getElementById("claim-daily-btn");
    if (claimDailyBtn) {
      claimDailyBtn.disabled = dailyClaimedToday;
      claimDailyBtn.textContent = dailyClaimedToday
        ? "✓ Checked In Today! (Day " + curDay + " Tomorrow)"
        : "🎁 Claim Day " + curDay + " Gift!";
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

    /* Tab Notification Pings */
    var pingPet = document.getElementById("ping-pet");
    if (pingPet) {
      var petAlerts = (dailyClaimedToday ? 0 : 1) + readyQuestCount + (grandReady ? 1 : 0);
      pingPet.hidden = petAlerts === 0;
      pingPet.textContent = String(petAlerts);
    }
    var pingShop = document.getElementById("ping-shop");
    if (pingShop) {
      pingShop.hidden = state.freeChests <= 0;
      pingShop.textContent = String(state.freeChests);
    }

    /* Pet Stage Card */
    document.getElementById("pet-display-name").textContent = pet.name + " the " + evolvedName;
    document.getElementById("pet-display-meta").textContent = "Stage " + info.stage.stage + " · " + info.stage.name;
    document.getElementById("pet-display-band").textContent = "Grades " + state.gradeBand;
    document.getElementById("pet-bond-label").textContent = "♥ Bond Lv. " + info.bondLv;

    var pathObj = DATA.mysticPaths.filter(function (p) { return p.id === pet.mysticPath; })[0];
    document.getElementById("pet-type-row").innerHTML =
      renderTypePill(sp.element, false) +
      '<span class="ability-chip">' + sp.ability.name + "</span>" +
      (pet.mysticPath && pet.mysticPath !== "none" && pathObj ? '<span class="ability-chip" style="border-color:' + pathObj.color + ';color:#fde68a;">' + pathObj.name + "</span>" : "");

    document.getElementById("pet-stage-art").innerHTML = ART.renderPetSVG({
      species: pet.species,
      stage: info.stage.stage,
      mysticPath: pet.mysticPath,
      cosmetics: pet.cosmetics
    });

    document.getElementById("pet-level-label").textContent = "Level " + info.level;
    document.getElementById("pet-xp-label").textContent = isMax ? pet.xp + " XP (MAX)" : pet.xp + " / " + nextCeiling + " XP";
    document.getElementById("pet-xp-bar").style.width = pct + "%";

    /* Operant Dopamine Gauges */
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
      pill.innerHTML = "<strong>" + pObj.name + "</strong><span>Lv. " + pInfo.level + " · " + getEvolvedName(pSp, pInfo.stage.stage) + "</span>";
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
    var sel = document.getElementById("quiz-subject");
    if (!sel || sel.options.length) return;
    DATA.quizSubjects.forEach(function (sub) {
      var opt = document.createElement("option");
      opt.value = sub.id;
      opt.textContent = sub.label;
      sel.appendChild(opt);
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
      cosmetics: pet.cosmetics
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

          var tags = ["+" + xp + " XP", "+" + coins + " Coins"];
          if (isFast) tags.push("⚡ FAST BONUS!");
          if (mult > 1) tags.push("🔥 " + mult + "x");
          if (jackpot) tags.push(jackpot);
          if (earnedChest) tags.push("🎁 +1 Free Chest!");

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
    if (mode === "boss") {
      bumpDailyQuest("boss1", 1);
      renderDashboard();
    }
    var pet = getActivePet();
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
        speedBuffTurns: 0
      },
      enemy: Object.assign(enemyObj, {
        cooldowns: {}, shieldPct: 0, counterMult: 0, weakenTurns: 0, speedBuffTurns: 0
      }),
      log: [
        "⚔ Battle Begins! " + pet.name + " faces " + enemyObj.name + " — " + enemyObj.sub + "!"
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

  function executeSingleAction(actor, target, moveId, actorIsPlayer, isLightningCrit) {
    if (actor.hp <= 0 || target.hp <= 0) return;

    var actorCard = actorIsPlayer ? "player-fighter-card" : "enemy-fighter-card";
    var targetCard = actorIsPlayer ? "enemy-fighter-card" : "player-fighter-card";
    var lungeClass = actorIsPlayer ? "anim-lunge-right" : "anim-lunge-left";
    var comboMult = actorIsPlayer ? getStreakMultiplier() : 1;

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

  function tickStatus(f) {
    Object.keys(f.cooldowns).forEach(function (k) { if (f.cooldowns[k] > 0) f.cooldowns[k] -= 1; });
    if (f.weakenTurns > 0) f.weakenTurns -= 1;
    if (f.speedBuffTurns > 0) f.speedBuffTurns -= 1;
  }

  function resolveBattleTurn(moveId, answeredCorrectly, isLightningCrit) {
    if (!battleState || battleState.over) return;
    var p = battleState.player;
    var e = battleState.enemy;
    var eMove = chooseEnemyMove();

    if (!answeredCorrectly) {
      battleState.log.unshift(p.name + "'s move fizzled after the missed question! " + e.name + " seizes the opening!");
      executeSingleAction(e, p, eMove, false, false);
    } else {
      var pSpeed = p.speed * (p.speedBuffTurns > 0 ? 1.25 : 1);
      var eSpeed = e.speed * (e.speedBuffTurns > 0 ? 1.25 : 1);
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

    tickStatus(p);
    tickStatus(e);
    battleState.turn += 1;

    if (e.hp <= 0 || p.hp <= 0) {
      battleState.over = true;
      var won = e.hp <= 0;
      if (won) {
        var firstTimeBadge = Boolean(e.badge && state.badges.indexOf(e.badge) === -1);
        if (firstTimeBadge) {
          state.badges.push(e.badge);
          state.freeChests += 1;
          battleState.log.unshift("🏆 VICTORY! Defeated " + e.name + " & earned [" + e.badge + "] + 🎁 Free Mystery Chest!");
          if (window.VCS_FEEDBACK) {
            window.VCS_FEEDBACK.celebrate(document.getElementById("battle-heading"), "🏆 " + e.badge + "!");
            window.VCS_FEEDBACK.showMotivationBanner("🏆 VCS Staff Boss Defeated!", "You earned " + e.badge + " + a Free Starlight Mystery Chest!", "gold");
          }
        } else {
          battleState.log.unshift("🏆 VICTORY! Earned +" + e.rewardXp + " XP & +" + e.rewardCoins + " Coins!");
        }
        awardProgress(e.rewardXp, e.rewardCoins, "mixed", 2, document.getElementById("battle-heading"));
      } else {
        var consXp = DATA.config.sparRewards.lossXp;
        var consCoins = DATA.config.sparRewards.lossCoins;
        battleState.log.unshift(p.name + " battled bravely! Earned +" + consXp + " XP & +" + consCoins + " Coins — train in Quiz Dojo & rematch!");
        awardProgress(consXp, consCoins, "mixed", 0);
      }
    }

    renderBattleView();
  }

  function renderStatusChips(fighter) {
    var chips = [];
    if (fighter.shieldPct > 0) chips.push('<span class="status-chip status-chip--buff">SHIELD</span>');
    if (fighter.speedBuffTurns > 0) chips.push('<span class="status-chip status-chip--buff">SPD ↑</span>');
    if (fighter.weakenTurns > 0) chips.push('<span class="status-chip status-chip--warn">DEF ↓</span>');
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
      doneBtn.textContent = "Return to VCS Boss Gauntlet";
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
        '<div class="move-btn-meta">Quiz Attack' + (strikeMatch.mult > 1 ? " · ★ SUPER EFFECTIVE!" : "") + "</div>";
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

      p.skills.forEach(function (sid) {
        var sk = getSkill(sid);
        var cd = p.cooldowns[sid] || 0;
        var match = sk.type === "heal" || sk.type === "shield" ? { mult: 1 } : getTypeMatchup(sk.element, e.element);
        var hintParts = [];
        if (cd > 0) hintParts.push("Cooldown: " + cd + " turns");
        else {
          if (match.mult > 1) hintParts.push("★ SUPER EFFECTIVE!");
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

  function updateFlashClock() {
    var now = Date.now();
    var newSeed = Math.floor(now / 300000);
    var remSec = Math.ceil((300000 - (now % 300000)) / 1000);
    var mm = String(Math.floor(remSec / 60)).padStart(2, "0");
    var ss = String(remSec % 60).padStart(2, "0");
    var badge = document.getElementById("flash-timer-badge");
    if (badge) badge.textContent = "⏳ FLASH " + mm + ":" + ss;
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
      species: pet.species, stage: info.stage.stage, mysticPath: pet.mysticPath, cosmetics: pet.cosmetics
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

    var hintEl = document.getElementById("customize-hint");
    var grid = document.getElementById("customize-grid");
    grid.innerHTML = "";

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
    renderArenaLobby();
    renderShop();
    var qBand = document.getElementById("quiz-band");
    if (qBand) qBand.value = state.gradeBand;
  }

  function showMainGame() {
    document.getElementById("onboarding-view").hidden = true;
    document.getElementById("game-shell").hidden = false;

    if (window.VCS_FEEDBACK && state) {
      var banked = window.VCS_FEEDBACK.claimHubCoins();
      if (banked > 0) {
        state.coins += banked;
        saveState();
        setTimeout(function () {
          window.VCS_FEEDBACK.celebrate(document.getElementById("hud-coins"), "★ +" + banked + " Coins from Skills Hub!");
          showToast("Claimed +" + banked + " Star Coins earned exploring the Skills Hub!");
        }, 250);
      }
    }
    renderAll();
  }

  function showOnboarding(mode) {
    onboardingMode = mode || "first";
    stopQuizTimer();
    document.getElementById("game-shell").hidden = true;
    var hudDaily = document.getElementById("hud-daily-streak");
    if (hudDaily) hudDaily.hidden = true;
    document.getElementById("hud-level").hidden = true;
    document.getElementById("hud-coins").hidden = true;
    document.getElementById("hud-streak").hidden = true;
    document.getElementById("hud-shields").hidden = true;
    document.getElementById("onboarding-view").hidden = false;
    document.getElementById("pet-name-input").value = "";
    renderOnboarding();
  }

  function switchTab(tabName) {
    activeTab = tabName;
    if (tabName !== "quiz") stopQuizTimer();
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
        switchTab("pet");
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById("pet-stage-art"), "✨ Hatched " + starter.name + "!");
        showToast(starter.name + " hatched! Claim your Day 1 Gift or jump into Quiz Dojo!");
      }
    });

    document.getElementById("cancel-adopt-btn").addEventListener("click", function () {
      showMainGame();
      switchTab("pet");
    });

    /* Main Tabs & Quick Dashboard CTAs */
    document.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () { switchTab(btn.getAttribute("data-tab")); });
    });
    document.getElementById("quick-go-quiz").addEventListener("click", function () { switchTab("quiz"); });
    document.getElementById("quick-go-arena").addEventListener("click", function () { switchTab("arena"); });
    document.getElementById("quick-go-shop").addEventListener("click", function () { switchTab("shop"); });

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

    /* Interactive Pet Tap-to-Bond (+1 ♥ Bond!) */
    document.getElementById("pet-stage-art").addEventListener("click", function (ev) {
      var pet = getActivePet();
      if (!pet) return;
      var prevBondLv = Math.floor((pet.bond || 0) / 10) + 1;
      pet.bond = (pet.bond || 0) + 1;
      var newBondLv = Math.floor(pet.bond / 10) + 1;
      bumpDailyQuest("bond5", 1);
      saveState();
      renderDashboard();
      playTone(620 + (pet.bond % 5) * 45, 0.08, "sine");
      if (window.VCS_FEEDBACK) {
        if (newBondLv > prevBondLv) {
          window.VCS_FEEDBACK.celebrate(ev.currentTarget, "♥ Bond Level " + newBondLv + "! +3 Max HP!");
          showToast(pet.name + "'s Bond reached Level " + newBondLv + "! (+3 Max HP)");
        } else {
          window.VCS_FEEDBACK.reward(ev.currentTarget, "♥ +1 Bond!", "coral");
        }
      }
    });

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

    document.getElementById("shop-buy-elixir").addEventListener("click", function (e) {
      if (state.coins < DATA.config.xpElixirCost) { showToast("Need " + DATA.config.xpElixirCost + " Coins!"); return; }
      state.coins -= DATA.config.xpElixirCost;
      awardProgress(80, 0, "mixed", 1, e.currentTarget);
      showToast("Drank Starlight XP Elixir! +80 XP & +1 All Stats!");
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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () { showToast("Copied Battle Code! Share with a classmate."); });
      }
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
    soundBtn.addEventListener("click", function () {
      soundEnabled = !soundEnabled;
      soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
      if (soundEnabled) playTone(520, 0.1, "triangle");
    });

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

    var saveDialog = document.getElementById("save-dialog");
    document.getElementById("open-save-modal").addEventListener("click", function () {
      document.getElementById("export-save-code").value = state ? encodeCode("VCS-SAVE-", state) : "Hatch a pet first!";
      document.getElementById("import-save-code").value = "";
      saveDialog.showModal();
    });
    document.getElementById("close-save-dialog").addEventListener("click", function () { saveDialog.close(); });
    document.getElementById("copy-save-code-btn").addEventListener("click", function () {
      if (!state) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(document.getElementById("export-save-code").value).then(function () {
          showToast("Save Code copied! Paste into a Google Doc to back up your Sanctuary.");
        });
      }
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
      showToast("Restored your Sanctuary successfully!");
    });
    document.getElementById("reset-all-btn").addEventListener("click", function () {
      localStorage.removeItem(STORAGE_KEY);
      state = null;
      battleState = null;
      quizCurrent = null;
      saveDialog.close();
      showOnboarding("first");
      showToast("Sanctuary wiped. Hatch a fresh companion!");
    });

    /* Start Flash Vault countdown clock */
    updateFlashClock();
    flashClockHandle = setInterval(updateFlashClock, 1000);

    /* Boot */
    state = loadState();
    if (state && state.pets && state.pets.length > 0) {
      showMainGame();
    } else {
      showOnboarding("first");
    }
  }

  init();
})();
