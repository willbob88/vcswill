/* ==========================================================================
   MYTHIC PET ARENA — CORE GAME ENGINE
   100% static client-side engine: localStorage + Save Codes + Battle Codes.
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "vcswill_pet_v2";
  var LEGACY_STORAGE_KEYS = ["vcswill_pet_v1"];
  var DATA = window.PET_DATA;
  var ART = window.PET_ART;

  var state = null;
  var selectedStarterId = DATA.species[0].id;
  var activeTab = "pet";
  var activeCustomTab = "skills";
  var soundEnabled = false;
  var audioCtx = null;

  var trialState = null;
  var battleState = null;
  var toastTimer = null;

  /* ------------------------------------------------------------------------
     HELPERS: ENCODING, AUDIO, TOASTS & LOOKUPS
     ------------------------------------------------------------------------ */
  function encodeCode(prefix, obj) {
    var json = JSON.stringify(obj);
    var bytes = new TextEncoder().encode(json);
    var bin = "";
    for (var i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return prefix + btoa(bin);
  }

  function decodeCode(prefix, raw) {
    var trimmed = (raw || "").trim();
    if (trimmed.indexOf(prefix) !== 0) return null;
    try {
      var b64 = trimmed.slice(prefix.length);
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      var json = new TextDecoder().decode(bytes);
      return JSON.parse(json);
    } catch (e) {
      return null;
    }
  }

  function playTone(freq, duration, type) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        var AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtx = new AudioContextClass();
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
    } catch (e) {
      /* Ignore audio restrictions */
    }
  }

  function showToast(msg) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 3400);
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
    var map = DATA.elements || {};
    return map[elemId] || map.chrono || { id: "chrono", label: "Chrono", badge: "⏳ CHRONO", color: "#D48A1E", ink: "#1A140A", strongAgainst: [], weakAgainst: [] };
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
    return (
      '<span class="type-pill' + (small ? " type-pill--sm" : "") + '" style="background:' + el.color + ";color:" + el.ink + ';">' +
      el.badge +
      "</span>"
    );
  }

  function getTypeMatchup(moveElemId, targetElemId) {
    if (!moveElemId || !targetElemId) return { mult: 1, label: "" };
    var el = getElement(moveElemId);
    if (el.strongAgainst && el.strongAgainst.indexOf(targetElemId) !== -1) {
      return { mult: 1.25, label: "Super Effective!" };
    }
    if (el.weakAgainst && el.weakAgainst.indexOf(targetElemId) !== -1) {
      return { mult: 0.88, label: "Not very effective..." };
    }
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

  function computeStats(petState) {
    var sp = getSpecies(petState.species);
    var level = computeLevel(petState.xp);
    var stage = computeStage(level);
    var bonus = petState.bonusStats || { hp: 0, power: 0, speed: 0, focus: 0 };
    var mult = stage.statMult;

    return {
      level: level,
      stage: stage,
      hp: Math.round((sp.baseStats.hp + (level - 1) * sp.growthPerLevel.hp) * mult) + (bonus.hp || 0),
      power: Math.round((sp.baseStats.power + (level - 1) * sp.growthPerLevel.power) * mult) + (bonus.power || 0),
      speed: Math.round((sp.baseStats.speed + (level - 1) * sp.growthPerLevel.speed) * mult) + (bonus.speed || 0),
      focus: Math.round((sp.baseStats.focus + (level - 1) * sp.growthPerLevel.focus) * mult) + (bonus.focus || 0)
    };
  }

  function saveState() {
    if (!state) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* Storage full or blocked */
    }
  }

  function loadState() {
    try {
      LEGACY_STORAGE_KEYS.forEach(function (oldKey) {
        localStorage.removeItem(oldKey);
      });
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.species && parsed.name) return parsed;
    } catch (e) {
      return null;
    }
    return null;
  }

  function awardProgress(xpGain, coinGain, domain, statBoost) {
    var prevLevel = computeLevel(state.xp);
    var prevStage = computeStage(prevLevel).stage;

    state.xp = Math.max(0, state.xp + xpGain);
    state.coins = Math.max(0, state.coins + coinGain);

    if (statBoost && statBoost > 0) {
      state.bonusStats.hp += statBoost * 3;
      if (domain === "reading") state.bonusStats.focus += statBoost;
      else if (domain === "writing") state.bonusStats.power += statBoost;
      else if (domain === "thinking") state.bonusStats.speed += statBoost;
      else {
        state.bonusStats.power += 1;
        state.bonusStats.speed += 1;
        state.bonusStats.focus += 1;
      }
    }

    var newLevel = computeLevel(state.xp);
    var newStageObj = computeStage(newLevel);

    saveState();
    renderAll();

    if (newStageObj.stage > prevStage) {
      var evolvedSpecies = getEvolvedName(getSpecies(state.species), newStageObj.stage);
      playTone(660, 0.22, "square");
      setTimeout(function () { playTone(880, 0.3, "square"); }, 140);
      showToast("EVOLUTION! " + state.name + " evolved into " + evolvedSpecies + " (Stage " + newStageObj.stage + ")!");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById("hud-level"), "★ EVOLVED: " + evolvedSpecies + "!");
    } else if (newLevel > prevLevel) {
      playTone(587, 0.18, "triangle");
      showToast("LEVEL UP! " + state.name + " reached Level " + newLevel + "!");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById("hud-level"), "★ LEVEL " + newLevel + "!");
    } else if (xpGain > 0) {
      playTone(440, 0.1, "triangle");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(document.getElementById("hud-coins"), "+" + xpGain + " XP · +" + coinGain + " Coins", "gold");
    }
  }

  /* ------------------------------------------------------------------------
     ONBOARDING (CHOOSE ELEMENTAL STARTER COMPANION)
     ------------------------------------------------------------------------ */
  function renderOnboarding() {
    var grid = document.getElementById("species-picker");
    grid.innerHTML = "";

    DATA.species.forEach(function (sp) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "species-card" + (sp.id === selectedStarterId ? " is-selected" : "");
      btn.id = "starter-" + sp.id;
      var evoChain = Array.isArray(sp.evolutions) ? sp.evolutions.join(" → ") : sp.name;
      btn.innerHTML =
        '<div class="species-top-row">' +
        '<span class="dex-tag">' + (sp.dexNo || "#000") + " · " + sp.topicName + "</span>" +
        renderTypePill(sp.element, true) +
        "</div>" +
        '<div class="species-art">' +
        ART.renderPetSVG({
          species: sp.id,
          stage: 2,
          cosmetics: { palette: sp.defaultPalette, backdrop: sp.defaultBackdrop || "courtyard" }
        }) +
        "</div>" +
        '<span class="species-tradition">' + sp.tradition + "</span>" +
        '<div class="species-name">' + sp.name + "</div>" +
        '<div class="evo-chain-preview">' + evoChain + "</div>" +
        '<p class="species-blurb">' + sp.blurb + "</p>" +
        '<div class="species-spec">' + sp.specialty + "</div>";

      btn.addEventListener("click", function () {
        selectedStarterId = sp.id;
        renderOnboarding();
      });

      grid.appendChild(btn);
    });
  }

  function defaultGoalForTopic(topicId) {
    var map = {
      history: "History: Causation & Claims",
      english: "English: Close Reading & Essays",
      math: "Math: Equations & Proofs",
      science: "Science: Experiments & Data",
      languages: "World Languages: Context & Fluency",
      arts: "Arts & Design: Critique & Iteration"
    };
    return map[topicId] || "History: Causation & Claims";
  }

  function createStarterPet(name, speciesId, gradeBand) {
    var sp = getSpecies(speciesId);
    var freePalettes = DATA.cosmetics.palettes
      .filter(function (p) { return p.cost === 0; })
      .map(function (p) { return p.id; });
    var homeBackdrop = sp.defaultBackdrop || "courtyard";
    var ownedBackdrops = homeBackdrop === "courtyard" ? ["courtyard"] : ["courtyard", homeBackdrop];
    var secondSkill = sp.starterSkill === "counterclaim-guard" ? "rhetorical-feint" : "counterclaim-guard";

    state = {
      version: 1,
      name: name.trim().slice(0, 18) || sp.name,
      species: sp.id,
      gradeBand: gradeBand || "6-8",
      xp: 0,
      coins: 40,
      bonusStats: { hp: 0, power: 0, speed: 0, focus: 0 },
      equippedSkills: [sp.starterSkill, secondSkill],
      cosmetics: {
        palette: sp.defaultPalette,
        headgear: "none",
        relic: "none",
        backdrop: homeBackdrop
      },
      owned: {
        palettes: freePalettes,
        headgear: ["none"],
        relics: ["none"],
        backdrops: ownedBackdrops
      },
      gradeLog: [],
      badges: [],
      trialsDone: 0,
      battlesWon: 0,
      goal: defaultGoalForTopic(sp.topicId),
      motto: ""
    };
    saveState();
    showMainGame();
    showToast(state.name + " the " + sp.name + " hatched (" + getElement(sp.element).label + " · " + sp.topicName + ")!");
  }

  /* Disclosed 25% Variable-Ratio Curiosity Bonus (guaranteed every 5th action) */
  function triggerCuriosityBonus(anchorEl) {
    if (!window.VCS_FEEDBACK || !window.VCS_FEEDBACK.rollCuriosityBonus()) return null;
    var drops = [
      { label: "✦ Curiosity Bonus! +25 Coins", coins: 25, xp: 0, allStats: 0 },
      { label: "✦ Curiosity Bonus! +35 XP", coins: 0, xp: 35, allStats: 0 },
      { label: "✦ Curiosity Spark! +1 All Stats", coins: 10, xp: 15, allStats: 1 }
    ];
    var pick = drops[Math.floor(Math.random() * drops.length)];
    state.coins += pick.coins;
    state.xp += pick.xp;
    if (pick.allStats > 0) {
      state.bonusStats.hp += 4;
      state.bonusStats.power += 1;
      state.bonusStats.speed += 1;
      state.bonusStats.focus += 1;
    }
    saveState();
    renderAll();
    window.VCS_FEEDBACK.curiosityBurst(anchorEl || document.getElementById("hud-coins"), pick.label);
    showToast(pick.label + " (25% Curiosity Discovery)");
    return pick.label;
  }

  /* ------------------------------------------------------------------------
     TAB 1: MY PET DASHBOARD
     ------------------------------------------------------------------------ */
  function renderDashboard() {
    var sp = getSpecies(state.species);
    var info = computeStats(state);
    var evolvedName = getEvolvedName(sp, info.stage.stage);
    var thresholds = DATA.config.levelThresholds;
    var currentFloor = thresholds[info.level - 1] || 0;
    var nextCeiling = thresholds[info.level] || thresholds[thresholds.length - 1];
    var isMax = info.level >= thresholds.length;
    var pct = isMax ? 100 : Math.min(100, Math.round(((state.xp - currentFloor) / (nextCeiling - currentFloor)) * 100));

    document.getElementById("hud-level").textContent = "Lv. " + info.level;
    document.getElementById("hud-coins").textContent = state.coins + " Coins";
    document.getElementById("hud-level").hidden = false;
    document.getElementById("hud-coins").hidden = false;

    document.getElementById("pet-display-name").textContent = state.name + " the " + evolvedName;
    document.getElementById("pet-display-meta").textContent =
      (sp.dexNo ? sp.dexNo + " · " : "") + "Stage " + info.stage.stage + " · " + sp.topicName;
    document.getElementById("pet-display-band").textContent = "Grades " + state.gradeBand;

    var typeRow = document.getElementById("pet-type-row");
    if (typeRow) {
      var abilHtml = sp.ability
        ? '<span class="ability-chip" title="' + sp.ability.desc + '">Ability: ' + sp.ability.name + "</span>"
        : "";
      typeRow.innerHTML = renderTypePill(sp.element, false) + abilHtml;
    }

    var mottoEl = document.getElementById("pet-display-motto");
    if (mottoEl) {
      var parts = [];
      if (state.goal) parts.push("Focus: " + state.goal);
      if (state.motto) parts.push("“" + state.motto + "”");
      mottoEl.textContent = parts.join(" · ");
      mottoEl.hidden = !parts.length;
    }

    document.getElementById("pet-stage-art").innerHTML = ART.renderPetSVG({
      species: state.species,
      stage: info.stage.stage,
      cosmetics: state.cosmetics
    });

    document.getElementById("pet-level-label").textContent = "Level " + info.level;
    document.getElementById("pet-xp-label").textContent = isMax
      ? state.xp + " XP (MAX LEVEL)"
      : state.xp + " / " + nextCeiling + " XP";
    document.getElementById("pet-xp-bar").style.width = pct + "%";

    document.getElementById("stat-hp").textContent = info.hp;
    document.getElementById("stat-power").textContent = info.power;
    document.getElementById("stat-speed").textContent = info.speed;
    document.getElementById("stat-focus").textContent = info.focus;

    /* Fixed-Ratio Mastery Milestone bars (every 3 assignments / every 3 trials) */
    var gradeCount = state.gradeLog ? state.gradeLog.length : 0;
    var gradeCycle = gradeCount % 3;
    var gradeLabelEl = document.getElementById("quest-grades-label");
    var gradeBarEl = document.getElementById("quest-grades-bar");
    if (gradeLabelEl && gradeBarEl) {
      gradeLabelEl.textContent = gradeCycle + " / 3 logged · +75 XP & +30 Coins";
      gradeBarEl.style.width = Math.round((gradeCycle / 3) * 100) + "%";
    }

    var trialsCount = state.trialsDone || 0;
    var trialCycle = trialsCount % 3;
    var trialLabelEl = document.getElementById("quest-trials-label");
    var trialBarEl = document.getElementById("quest-trials-bar");
    if (trialLabelEl && trialBarEl) {
      trialLabelEl.textContent = trialCycle + " / 3 trials · +60 Coins & +2 Stats";
      trialBarEl.style.width = Math.round((trialCycle / 3) * 100) + "%";
    }

    var goalSel = document.getElementById("scholar-goal-select");
    if (goalSel && state.goal) goalSel.value = state.goal;
    var mottoInput = document.getElementById("pet-motto-input");
    if (mottoInput && document.activeElement !== mottoInput) {
      mottoInput.value = state.motto || "";
    }

    var evoEl = document.getElementById("evo-track");
    evoEl.innerHTML = "";
    DATA.stages.forEach(function (st) {
      var div = document.createElement("div");
      div.className = "evo-step" + (info.level >= st.minLevel ? " is-reached" : "");
      var formName = getEvolvedName(sp, st.stage);
      div.innerHTML = "<strong>" + formName + "</strong><span>Lv. " + st.minLevel + "+</span>";
      evoEl.appendChild(div);
    });

    var skillsEl = document.getElementById("dashboard-skills");
    skillsEl.innerHTML = "";
    state.equippedSkills.forEach(function (sid) {
      var sk = getSkill(sid);
      var span = document.createElement("span");
      span.className = "skill-chip";
      span.innerHTML = renderTypePill(sk.element, true) + " " + sk.name;
      skillsEl.appendChild(span);
    });

    var badgesEl = document.getElementById("dashboard-badges");
    badgesEl.innerHTML = "";
    if (!state.badges.length) {
      badgesEl.innerHTML = '<span style="font-size:0.84rem;color:var(--ink-muted);">Defeat Gym Bosses in the Battle Arena to collect all 6 Elemental Badges.</span>';
    } else {
      state.badges.forEach(function (b) {
        var span = document.createElement("span");
        span.className = "victory-badge";
        span.textContent = b;
        badgesEl.appendChild(span);
      });
    }
  }

  /* ------------------------------------------------------------------------
     TAB 2: LOG GRADES & POINTS
     ------------------------------------------------------------------------ */
  function initGradeSelects() {
    var letterSel = document.getElementById("grade-letter");
    Object.keys(DATA.config.letterGrades).forEach(function (k) {
      var opt = document.createElement("option");
      opt.value = k;
      opt.textContent = DATA.config.letterGrades[k].label;
      if (k === "A") opt.selected = true;
      letterSel.appendChild(opt);
    });

    var rubricSel = document.getElementById("grade-rubric");
    Object.keys(DATA.config.rubricScores).forEach(function (k) {
      var opt = document.createElement("option");
      opt.value = k;
      opt.textContent = DATA.config.rubricScores[k].label;
      if (k === "4") opt.selected = true;
      rubricSel.appendChild(opt);
    });
  }

  function getTopicInfo(topicId) {
    var list = DATA.topics || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === topicId) return list[i];
    }
    return { id: "history", name: "History & Social Studies", short: "History", stat: "focus" };
  }

  function calculateGradeReward() {
    var mode = document.getElementById("grade-mode").value;
    var domain = document.getElementById("grade-domain").value;
    var topicEl = document.getElementById("grade-topic");
    var topicId = topicEl ? topicEl.value : "history";
    var topicInfo = getTopicInfo(topicId);
    var xp = 0;
    var coins = 0;
    var statBoost = 1;
    var scoreLabel = "";

    if (mode === "letter") {
      var key = document.getElementById("grade-letter").value;
      var row = DATA.config.letterGrades[key];
      xp = row.xp;
      coins = row.coins;
      statBoost = row.statBoost;
      scoreLabel = "Grade " + key;
    } else if (mode === "rubric") {
      var rKey = document.getElementById("grade-rubric").value;
      var rRow = DATA.config.rubricScores[rKey];
      xp = rRow.xp;
      coins = rRow.coins;
      statBoost = rRow.statBoost;
      scoreLabel = "Rubric " + rKey + "/4";
    } else {
      var pts = parseInt(document.getElementById("grade-points").value, 10) || 10;
      pts = Math.max(10, Math.min(100, pts));
      xp = Math.round(pts * 1.15);
      coins = Math.round(pts * 0.4);
      statBoost = pts >= 85 ? 3 : pts >= 60 ? 2 : 1;
      scoreLabel = pts + " pts";
    }

    var isTopicMatch = Boolean(state && getSpecies(state.species).topicId === topicId);
    if (isTopicMatch) {
      xp = Math.round(xp * (DATA.config.topicMatchMultiplier || 1.15));
    }

    var statName = domain === "reading" ? "Focus" : domain === "writing" ? "Power" : "Speed";
    return {
      xp: xp,
      coins: coins,
      statBoost: statBoost,
      domain: domain,
      topicId: topicId,
      topicShort: topicInfo.short,
      isTopicMatch: isTopicMatch,
      statName: statName,
      scoreLabel: scoreLabel
    };
  }

  function updateGradePreview() {
    var mode = document.getElementById("grade-mode").value;
    document.getElementById("field-letter").hidden = mode !== "letter";
    document.getElementById("field-rubric").hidden = mode !== "rubric";
    document.getElementById("field-points").hidden = mode !== "points";

    var r = calculateGradeReward();
    document.getElementById("grade-reward-preview").textContent =
      "Reward: +" + r.xp + " XP" + (r.isTopicMatch ? " (+15% Topic Match!)" : "") +
      " · +" + r.coins + " Coins · +" + r.statBoost + " " + r.statName + " & +" + (r.statBoost * 3) + " HP";
  }

  function renderGradeLog() {
    var list = document.getElementById("grade-log-list");
    document.getElementById("grade-log-count").textContent = String(state.gradeLog.length);
    list.innerHTML = "";

    if (!state.gradeLog.length) {
      list.innerHTML = '<li style="font-size:0.86rem;color:var(--ink-muted);">No assignments logged yet. Add your first grade or class points on the left!</li>';
      return;
    }

    state.gradeLog.forEach(function (entry, idx) {
      var li = document.createElement("li");
      li.className = "grade-log-item";
      li.innerHTML =
        "<div>" +
        '<div class="grade-log-title"></div>' +
        '<div class="grade-log-meta"></div>' +
        "</div>" +
        '<button type="button" class="arcade-btn arcade-btn--sm" data-del-grade="' + idx + '">Remove</button>';
      li.querySelector(".grade-log-title").textContent = entry.title + " (" + entry.scoreLabel + ")";
      var topicPrefix = entry.topicShort ? entry.topicShort.toUpperCase() + " · " : "";
      li.querySelector(".grade-log-meta").textContent =
        topicPrefix + entry.domain.toUpperCase() + " · +" + entry.xp + " XP · +" + entry.coins + " Coins · " + entry.date;
      list.appendChild(li);
    });

    list.querySelectorAll("[data-del-grade]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-del-grade"), 10);
        var entry = state.gradeLog[idx];
        if (!entry) return;
        state.gradeLog.splice(idx, 1);
        state.xp = Math.max(0, state.xp - entry.xp);
        state.coins = Math.max(0, state.coins - entry.coins);
        state.bonusStats.hp = Math.max(0, state.bonusStats.hp - entry.statBoost * 3);
        if (entry.domain === "reading") state.bonusStats.focus = Math.max(0, state.bonusStats.focus - entry.statBoost);
        else if (entry.domain === "writing") state.bonusStats.power = Math.max(0, state.bonusStats.power - entry.statBoost);
        else if (entry.domain === "thinking") state.bonusStats.speed = Math.max(0, state.bonusStats.speed - entry.statBoost);
        saveState();
        renderAll();
        showToast("Removed entry and adjusted XP & stats.");
      });
    });
  }

  /* ------------------------------------------------------------------------
     TAB 3: BUILT-IN ALL-SUBJECT SKILL TRIALS
     ------------------------------------------------------------------------ */
  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function topicToDomain(topicId) {
    var info = getTopicInfo(topicId);
    if (info.stat === "power") return "writing";
    if (info.stat === "speed") return "thinking";
    return "reading";
  }

  function startTrial() {
    var band = document.getElementById("trial-band").value;
    var topic = document.getElementById("trial-topic").value;
    var pool = DATA.questions.filter(function (q) {
      return q.band === band && (topic === "mixed" || q.topic === topic);
    });
    if (pool.length < 3) {
      pool = DATA.questions.filter(function (q) { return q.band === band; });
    }

    trialState = {
      band: band,
      topic: topic,
      domain: topic === "mixed" ? "mixed" : topicToDomain(topic),
      questions: shuffle(pool).slice(0, 3),
      index: 0,
      correct: 0,
      answered: false
    };

    renderTrialQuestion();
  }

  function renderTrialQuestion() {
    var stage = document.getElementById("trial-stage");
    stage.hidden = false;

    if (trialState.index >= trialState.questions.length) {
      var cfg = DATA.config.trialRewards;
      var xp = trialState.correct * cfg.xpPerCorrect + cfg.completionBonusXp;
      var coins = trialState.correct * cfg.coinsPerCorrect + cfg.completionBonusCoins;
      var boost = trialState.correct >= 2 ? 2 : 1;
      state.trialsDone += 1;

      var hitTrialMilestone = state.trialsDone % 3 === 0;
      if (hitTrialMilestone) {
        coins += 60;
        state.bonusStats.power += 2;
        state.bonusStats.speed += 2;
        state.bonusStats.focus += 2;
        state.bonusStats.hp += 6;
      }

      awardProgress(xp, coins, trialState.domain, boost);
      var bonusMsg = "";
      if (hitTrialMilestone) {
        bonusMsg = " · ★ 3-Trial Milestone: +60 Coins & +2 All Stats!";
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById("trial-stage"), "★ 3-Trial Milestone!");
      } else {
        var curiosityHit = triggerCuriosityBonus(document.getElementById("trial-stage"));
        if (curiosityHit) bonusMsg = " · " + curiosityHit;
      }

      stage.innerHTML =
        '<div class="trial-card">' +
        '<div class="trial-meta">Trial Complete</div>' +
        '<p class="trial-question">You got ' + trialState.correct + " out of " + trialState.questions.length + " correct!</p>" +
        '<div class="reward-preview" style="margin-bottom:1rem;">Earned: +' + xp + " XP · +" + coins + " Coins · Stat Boost Applied!" + bonusMsg + "</div>" +
        '<button type="button" class="arcade-btn arcade-btn--primary" id="trial-again-btn">Run Another Trial</button>' +
        "</div>";
      document.getElementById("trial-again-btn").addEventListener("click", startTrial);
      return;
    }

    var q = trialState.questions[trialState.index];
    stage.innerHTML =
      '<div class="trial-card">' +
      '<div class="trial-meta">Question ' + (trialState.index + 1) + " of " + trialState.questions.length + " · Grades " + q.band + " · " + q.area + "</div>" +
      '<p class="trial-question" id="tq-text"></p>' +
      '<div class="choice-list" id="tq-choices"></div>' +
      '<div class="trial-feedback" id="tq-feedback" hidden></div>' +
      "</div>";

    document.getElementById("tq-text").textContent = q.prompt;
    var choicesEl = document.getElementById("tq-choices");
    q.choices.forEach(function (choiceText, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = choiceText;
      btn.addEventListener("click", function () {
        if (trialState.answered) return;
        trialState.answered = true;
        var isCorrect = idx === q.answer;
        if (isCorrect) {
          trialState.correct += 1;
          playTone(580, 0.14, "triangle");
          if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(btn, "✓ Correct!", "success");
        } else {
          playTone(220, 0.16, "sawtooth");
          if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.gentleMiss(btn);
        }

        choicesEl.querySelectorAll(".choice-btn").forEach(function (cBtn, cIdx) {
          cBtn.disabled = true;
          if (cIdx === q.answer) cBtn.classList.add("is-correct");
          else if (cIdx === idx && !isCorrect) cBtn.classList.add("is-wrong");
        });

        var fb = document.getElementById("tq-feedback");
        fb.hidden = false;
        fb.innerHTML =
          "<strong>" + (isCorrect ? "Correct! " : "Good try! ") + "</strong>" +
          '<span></span><div style="margin-top:0.65rem;"><button type="button" class="arcade-btn arcade-btn--primary arcade-btn--sm" id="tq-next-btn">' +
          (trialState.index + 1 === trialState.questions.length ? "Finish & Claim Rewards" : "Next Question →") +
          "</button></div>";
        fb.querySelector("span").textContent = q.explain;
        document.getElementById("tq-next-btn").addEventListener("click", function () {
          trialState.index += 1;
          trialState.answered = false;
          renderTrialQuestion();
        });
      });
      choicesEl.appendChild(btn);
    });
  }

  /* ------------------------------------------------------------------------
     TAB 4: SKILLS & COSMETIC LOOKS
     ------------------------------------------------------------------------ */
  function renderCustomize() {
    var info = computeStats(state);
    document.getElementById("preview-pet-name").textContent = state.name + " (Lv. " + info.level + ")";
    document.getElementById("preview-coins").textContent = state.coins + " Coins";
    document.getElementById("customize-preview-art").innerHTML = ART.renderPetSVG({
      species: state.species,
      stage: info.stage.stage,
      cosmetics: state.cosmetics
    });

    document.querySelectorAll("[data-custom-tab]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-custom-tab") === activeCustomTab);
    });

    var hintEl = document.getElementById("customize-hint");
    var grid = document.getElementById("customize-grid");
    grid.innerHTML = "";

    if (activeCustomTab === "skills") {
      var myElement = getSpecies(state.species).element;
      hintEl.textContent =
        "Equip up to " + info.stage.maxSkills + " elemental moves (" + state.equippedSkills.length + "/" + info.stage.maxSkills + " equipped). Moves matching your type gain +15% STAB bonus!";

      DATA.skills.forEach(function (sk) {
        var unlocked = info.level >= sk.unlockLevel;
        var equipped = state.equippedSkills.indexOf(sk.id) !== -1;
        var isStab = sk.element === myElement;

        var card = document.createElement("div");
        card.className = "catalog-item" + (equipped ? " is-equipped" : "") + (!unlocked ? " is-locked" : "");
        card.innerHTML =
          "<div>" +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.35rem;margin-bottom:0.28rem;">' +
          renderTypePill(sk.element, true) +
          '<span style="font-family:var(--font-mono);font-size:0.68rem;font-weight:700;color:var(--emerald);">' +
          (isStab ? "★ STAB +15% · " : "") + "LV. " + sk.unlockLevel + "+</span>" +
          "</div>" +
          '<div style="font-family:var(--font-display);font-weight:700;font-size:0.96rem;">' + sk.name + "</div>" +
          '<div style="font-family:var(--font-mono);font-size:0.68rem;color:var(--ink-muted);">' + sk.area + "</div>" +
          '<div style="font-size:0.8rem;color:var(--ink-muted);margin-top:0.2rem;">' + sk.desc + "</div>" +
          "</div>";

        var actionBtn = document.createElement("button");
        actionBtn.type = "button";
        actionBtn.className = "arcade-btn arcade-btn--sm" + (equipped ? "" : " arcade-btn--primary");
        if (!unlocked) {
          actionBtn.disabled = true;
          actionBtn.textContent = "Unlocks at Lv. " + sk.unlockLevel;
        } else if (equipped) {
          actionBtn.textContent = "Equipped (Unequip)";
          actionBtn.addEventListener("click", function () {
            if (state.equippedSkills.length <= 1) {
              showToast("Keep at least 1 battle move equipped.");
              return;
            }
            state.equippedSkills = state.equippedSkills.filter(function (id) { return id !== sk.id; });
            saveState();
            renderAll();
          });
        } else {
          actionBtn.textContent = "Equip Move";
          actionBtn.addEventListener("click", function () {
            if (state.equippedSkills.length >= info.stage.maxSkills) {
              showToast("All " + info.stage.maxSkills + " slots full! Unequip one first.");
              return;
            }
            state.equippedSkills.push(sk.id);
            saveState();
            renderAll();
          });
        }
        card.appendChild(actionBtn);
        grid.appendChild(card);
      });
      return;
    }

    var slotMap = {
      palettes: { key: "palette", list: DATA.cosmetics.palettes, hint: "Spend Star Coins to unlock vibrant elemental & ★ Shiny palettes." },
      headgear: { key: "headgear", list: DATA.cosmetics.headgear, hint: "Equip magical crests, crowns, goggles, or celestial halos." },
      relics: { key: "relic", list: DATA.cosmetics.relics, hint: "Equip floating arcane artifacts and prisms beside your companion." },
      backdrops: { key: "backdrop", list: DATA.cosmetics.backdrops, hint: "Switch your companion's elemental realm backdrop." }
    };

    var cfg = slotMap[activeCustomTab];
    hintEl.textContent = cfg.hint;

    cfg.list.forEach(function (item) {
      var owned = state.owned[activeCustomTab].indexOf(item.id) !== -1 || item.cost === 0;
      var equipped = state.cosmetics[cfg.key] === item.id;

      var card = document.createElement("div");
      card.className = "catalog-item" + (equipped ? " is-equipped" : "");

      var swatchHtml = "";
      if (activeCustomTab === "palettes") {
        swatchHtml =
          '<div class="swatch-row">' +
          '<span class="swatch" style="background:' + item.primary + '"></span>' +
          '<span class="swatch" style="background:' + item.secondary + '"></span>' +
          '<span class="swatch" style="background:' + item.accent + '"></span>' +
          "</div>";
      } else if (activeCustomTab === "backdrops") {
        swatchHtml =
          '<div class="swatch-row">' +
          '<span class="swatch" style="background:' + item.bg1 + '"></span>' +
          '<span class="swatch" style="background:' + item.bg2 + '"></span>' +
          "</div>";
      }

      card.innerHTML =
        "<div>" +
        swatchHtml +
        '<div style="font-family:var(--font-display);font-weight:700;font-size:0.95rem;">' + item.name + "</div>" +
        '<div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--ink-muted);">' +
        (owned ? "Owned" : item.cost + " Coins") +
        "</div>" +
        "</div>";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "arcade-btn arcade-btn--sm" + (equipped ? "" : owned ? " arcade-btn--primary" : " arcade-btn--gold");

      if (equipped) {
        btn.disabled = true;
        btn.textContent = "Equipped";
      } else if (owned) {
        btn.textContent = "Equip";
        btn.addEventListener("click", function () {
          state.cosmetics[cfg.key] = item.id;
          saveState();
          renderAll();
          if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(document.getElementById("customize-preview-art"), "✓ Equipped!", "success");
        });
      } else {
        btn.textContent = "Unlock (" + item.cost + " Coins)";
        btn.disabled = state.coins < item.cost;
        btn.addEventListener("click", function () {
          if (state.coins < item.cost) return;
          state.coins -= item.cost;
          state.owned[activeCustomTab].push(item.id);
          state.cosmetics[cfg.key] = item.id;
          playTone(640, 0.16, "triangle");
          saveState();
          renderAll();
          showToast("Unlocked & equipped " + item.name + "!");
          if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.celebrate(document.getElementById("customize-preview-art"), "★ Unlocked " + item.name + "!");
        });
      }

      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     TAB 5: BATTLE ARENA (ELEMENTAL GYM BOSSES + CLASSMATE SPARRING)
     ------------------------------------------------------------------------ */
  function buildMyBattleCode() {
    var info = computeStats(state);
    return encodeCode("VCS-PET-", {
      n: state.name,
      sp: state.species,
      lv: info.level,
      st: info.stage.stage,
      hp: info.hp,
      pw: info.power,
      sd: info.speed,
      fc: info.focus,
      sk: state.equippedSkills,
      cs: state.cosmetics
    });
  }

  function renderArenaLobby() {
    var matchupBar = document.getElementById("type-matchup-bar");
    if (matchupBar && DATA.elements) {
      var keys = Object.keys(DATA.elements);
      matchupBar.innerHTML =
        '<strong style="font-family:var(--font-display);font-size:0.8rem;margin-right:0.25rem;">Type Chart (1.25x):</strong>' +
        keys.map(function (k) {
          var el = DATA.elements[k];
          var beats = el.strongAgainst.map(function (t) { return getElement(t).label; }).join(" & ");
          return '<span class="type-matchup-item">' + renderTypePill(k, true) + " &gt; " + beats + "</span>";
        }).join("");
    }

    var bossGrid = document.getElementById("boss-grid");
    bossGrid.innerHTML = "";

    DATA.bosses.forEach(function (boss) {
      var beaten = state.badges.indexOf(boss.badge) !== -1;
      var bossElem = boss.element || getSpecies(boss.species).element;
      var card = document.createElement("div");
      card.className = "boss-card" + (beaten ? " is-beaten" : "");
      card.innerHTML =
        "<div>" +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.35rem;margin-bottom:0.45rem;">' +
        '<span style="font-family:var(--font-mono);font-size:0.72rem;font-weight:700;color:var(--crimson);">LV. ' + boss.level + " · " + boss.badge + (beaten ? " ✓" : "") + "</span>" +
        renderTypePill(bossElem, true) +
        "</div>" +
        '<div style="max-width:155px;margin:0 auto 0.5rem;">' +
        ART.renderPetSVG({
          species: boss.species,
          stage: boss.stage,
          cosmetics: { palette: boss.palette, headgear: boss.headgear, relic: boss.relic, backdrop: boss.backdrop }
        }) +
        "</div>" +
        '<div style="font-family:var(--font-display);font-weight:700;font-size:1.02rem;">' + boss.name + "</div>" +
        '<div style="font-size:0.79rem;color:var(--ink-muted);">' + boss.title + "</div>" +
        '<div style="font-family:var(--font-mono);font-size:0.74rem;margin-top:0.35rem;">Reward: +' + boss.rewardXp + " XP · +" + boss.rewardCoins + " Coins</div>" +
        "</div>";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "arcade-btn arcade-btn--primary arcade-btn--sm";
      btn.id = "fight-boss-" + boss.id;
      btn.textContent = beaten ? "Rematch Gym Boss" : "Challenge Gym Boss";
      btn.addEventListener("click", function () {
        startBattle("boss", boss);
      });
      card.appendChild(btn);
      bossGrid.appendChild(card);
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
    var pInfo = computeStats(state);
    var playerSp = getSpecies(state.species);
    var enemySp = getSpecies(opponent.species);
    var enemyObj;
    if (mode === "boss") {
      enemyObj = {
        name: opponent.name,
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
        cosmetics: {
          palette: opponent.palette,
          headgear: opponent.headgear,
          relic: opponent.relic,
          backdrop: opponent.backdrop
        },
        rewardXp: opponent.rewardXp,
        rewardCoins: opponent.rewardCoins,
        badge: opponent.badge
      };
    } else {
      enemyObj = {
        name: opponent.name,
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
    }

    battleState = {
      mode: mode,
      turn: 1,
      over: false,
      critCharged: false,
      critAttemptedThisTurn: false,
      player: {
        name: state.name,
        species: state.species,
        element: playerSp.element,
        level: pInfo.level,
        stage: pInfo.stage.stage,
        maxHp: pInfo.hp,
        hp: pInfo.hp,
        power: pInfo.power,
        speed: pInfo.speed,
        focus: pInfo.focus,
        skills: state.equippedSkills.slice(),
        cosmetics: state.cosmetics,
        cooldowns: {},
        shieldPct: 0,
        counterMult: 0,
        weakenTurns: 0,
        speedBuffTurns: 0
      },
      enemy: Object.assign(enemyObj, {
        cooldowns: {},
        shieldPct: 0,
        counterMult: 0,
        weakenTurns: 0,
        speedBuffTurns: 0
      }),
      log: [
        "Wild Arena Battle! " + state.name + " (" + getElement(playerSp.element).label + ") faces " +
        enemyObj.name + " (" + getElement(enemyObj.element).label + ")!"
      ]
    };

    document.getElementById("arena-lobby").hidden = true;
    document.getElementById("battle-active").hidden = false;
    document.getElementById("battle-heading").textContent =
      mode === "boss" ? "Gym Battle: " + enemyObj.name : "Classmate Sparring vs. " + enemyObj.name;
    renderBattleView();
  }

  function animateFighter(cardId, animClass) {
    var el = document.getElementById(cardId);
    if (!el) return;
    el.classList.remove("anim-shake", "anim-lunge-right", "anim-lunge-left");
    void el.offsetWidth;
    el.classList.add(animClass);
  }

  function calcMoveDamage(attacker, defender, skill, isCritCharged) {
    var baseStat = attacker.power;
    if (skill) {
      if (skill.stat === "speed") baseStat = attacker.speed;
      else if (skill.stat === "focus") baseStat = attacker.focus;
      else if (skill.stat === "hybrid") baseStat = (attacker.power + attacker.focus) * 0.6;
    }
    var mult = skill ? skill.powerMult : 0.95;
    var variance = 0.92 + Math.random() * 0.16;
    var raw = baseStat * mult * variance;

    var moveElem = skill ? skill.element : attacker.element;
    var stab = Boolean(skill && moveElem && moveElem === attacker.element);
    if (stab) raw *= 1.15;

    var typeMatch = getTypeMatchup(moveElem, defender.element);
    raw *= typeMatch.mult;

    if (defender.weakenTurns > 0) raw *= 1.22;
    if (isCritCharged) raw *= 1.5;
    if (defender.shieldPct > 0 && !(skill && skill.pierce)) {
      raw *= 1 - defender.shieldPct;
    }
    return {
      dmg: Math.max(6, Math.round(raw)),
      typeMatch: typeMatch,
      stab: stab
    };
  }

  function executeSingleAction(actor, target, moveId, actorIsPlayer) {
    if (actor.hp <= 0 || target.hp <= 0) return;

    var actorCard = actorIsPlayer ? "player-fighter-card" : "enemy-fighter-card";
    var targetCard = actorIsPlayer ? "enemy-fighter-card" : "player-fighter-card";
    var lungeClass = actorIsPlayer ? "anim-lunge-right" : "anim-lunge-left";

    actor.shieldPct = 0;
    actor.counterMult = 0;

    if (moveId === "guard") {
      actor.shieldPct = 0.5;
      var heal = Math.round(actor.maxHp * 0.1);
      actor.hp = Math.min(actor.maxHp, actor.hp + heal);
      battleState.log.unshift(actor.name + " raises Guard (blocks 50% damage) and recovers +" + heal + " HP.");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(document.getElementById(actorCard), "+" + heal + " HP · Guard", "success");
      playTone(360, 0.12, "sine");
      return;
    }

    if (moveId === "strike") {
      var crit = actorIsPlayer && battleState.critCharged;
      var strikeRes = calcMoveDamage(actor, target, null, crit);
      var dmg = strikeRes.dmg;
      target.hp = Math.max(0, target.hp - dmg);
      animateFighter(actorCard, lungeClass);
      animateFighter(targetCard, "anim-shake");
      var isSuper = strikeRes.typeMatch.mult > 1;
      if (window.VCS_FEEDBACK) {
        var tag = crit ? "CRIT! -" : isSuper ? "SUPER! -" : "-";
        window.VCS_FEEDBACK.reward(document.getElementById(targetCard), tag + dmg + " HP", crit || isSuper ? "crit" : "gold");
      }
      battleState.log.unshift(
        actor.name + " uses " + getElement(actor.element).label + " Strike" +
        (crit ? " [SCHOLAR CRIT!]" : "") +
        " for " + dmg + " damage!" +
        (strikeRes.typeMatch.label ? " " + strikeRes.typeMatch.label : "")
      );
      if (actorIsPlayer) battleState.critCharged = false;
      playTone(crit || isSuper ? 640 : 280, 0.12, "square");
      handleCounter(actor, target, dmg);
      return;
    }

    var sk = getSkill(moveId);
    actor.cooldowns[sk.id] = sk.cooldown + 1;

    if (sk.type === "heal") {
      var restored = Math.round(actor.maxHp * sk.healPct);
      actor.hp = Math.min(actor.maxHp, actor.hp + restored);
      actor.weakenTurns = 0;
      battleState.log.unshift(actor.name + " uses " + sk.name + " and restores +" + restored + " HP!");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(document.getElementById(actorCard), "+" + restored + " HP", "success");
      playTone(520, 0.15, "sine");
      return;
    }

    if (sk.type === "shield") {
      actor.shieldPct = sk.shieldPct;
      actor.counterMult = sk.counterMult;
      battleState.log.unshift(actor.name + " activates " + sk.name + " (shield + counter ready)!");
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(document.getElementById(actorCard), "Shield Ready!", "gold");
      playTone(410, 0.14, "triangle");
      return;
    }

    var useCrit = actorIsPlayer && battleState.critCharged;
    var totalDmg = 0;
    var lastRes = { typeMatch: { mult: 1, label: "" }, stab: false };
    if (sk.type === "multi") {
      for (var h = 0; h < sk.hits; h++) {
        lastRes = calcMoveDamage(actor, target, sk, useCrit);
        totalDmg += lastRes.dmg;
      }
    } else {
      lastRes = calcMoveDamage(actor, target, sk, useCrit);
      totalDmg = lastRes.dmg;
    }

    target.hp = Math.max(0, target.hp - totalDmg);
    animateFighter(actorCard, lungeClass);
    animateFighter(targetCard, "anim-shake");
    var superHit = lastRes.typeMatch.mult > 1;
    if (window.VCS_FEEDBACK) {
      var prefix = useCrit ? "CRIT! -" : superHit ? "SUPER! -" : "-";
      window.VCS_FEEDBACK.reward(document.getElementById(targetCard), prefix + totalDmg + " HP", useCrit || superHit ? "crit" : "gold");
    }

    var extra = "";
    if (lastRes.typeMatch.label) extra += " " + lastRes.typeMatch.label;
    if (sk.effect === "weaken") {
      target.weakenTurns = 2;
      extra += " (Defense cracked!)";
    }
    if (sk.buff === "speed") {
      actor.speedBuffTurns = 2;
      extra += " (Speed boosted!)";
    }
    if (sk.type === "drain") {
      var drained = Math.max(5, Math.round(totalDmg * sk.drainPct));
      actor.hp = Math.min(actor.maxHp, actor.hp + drained);
      extra += " (Healed +" + drained + " HP!)";
    }

    battleState.log.unshift(
      actor.name + " uses " + sk.name + (useCrit ? " [SCHOLAR CRIT!]" : "") + " for " + totalDmg + " damage!" + extra
    );
    if (actorIsPlayer) battleState.critCharged = false;
    playTone(useCrit || superHit ? 680 : 320, 0.15, "square");
    handleCounter(actor, target, totalDmg);
  }

  function handleCounter(attacker, defender, incomingDmg) {
    if (defender.hp > 0 && defender.counterMult > 0 && incomingDmg > 0) {
      var counterDmg = Math.max(5, Math.round(defender.power * defender.counterMult));
      attacker.hp = Math.max(0, attacker.hp - counterDmg);
      battleState.log.unshift(defender.name + " counters for " + counterDmg + " damage!");
    }
  }

  function chooseEnemyMove() {
    var enemy = battleState.enemy;
    var ready = enemy.skills.filter(function (sid) {
      return !(enemy.cooldowns[sid] > 0);
    });
    if (enemy.hp < enemy.maxHp * 0.4 && ready.indexOf("draft-and-forge") !== -1) {
      return "draft-and-forge";
    }
    if (ready.length && Math.random() < 0.68) {
      return ready[Math.floor(Math.random() * ready.length)];
    }
    return Math.random() < 0.18 ? "guard" : "strike";
  }

  function tickStatus(fighter) {
    Object.keys(fighter.cooldowns).forEach(function (k) {
      if (fighter.cooldowns[k] > 0) fighter.cooldowns[k] -= 1;
    });
    if (fighter.weakenTurns > 0) fighter.weakenTurns -= 1;
    if (fighter.speedBuffTurns > 0) fighter.speedBuffTurns -= 1;
  }

  function playerTakeTurn(moveId) {
    if (!battleState || battleState.over) return;

    var p = battleState.player;
    var e = battleState.enemy;
    var eMove = chooseEnemyMove();

    var pSpeed = p.speed * (p.speedBuffTurns > 0 ? 1.25 : 1);
    var eSpeed = e.speed * (e.speedBuffTurns > 0 ? 1.25 : 1);
    var pPriority = moveId !== "strike" && moveId !== "guard" && getSkill(moveId).priority;
    var ePriority = eMove !== "strike" && eMove !== "guard" && getSkill(eMove).priority;

    var playerFirst = pPriority && !ePriority ? true : ePriority && !pPriority ? false : pSpeed >= eSpeed;

    if (playerFirst) {
      executeSingleAction(p, e, moveId, true);
      if (e.hp > 0) executeSingleAction(e, p, eMove, false);
    } else {
      executeSingleAction(e, p, eMove, false);
      if (p.hp > 0) executeSingleAction(p, e, moveId, true);
    }

    tickStatus(p);
    tickStatus(e);
    battleState.turn += 1;
    battleState.critAttemptedThisTurn = false;

    if (e.hp <= 0 || p.hp <= 0) {
      battleState.over = true;
      var won = e.hp <= 0;
      if (won) {
        state.battlesWon += 1;
        var xpReward = e.rewardXp;
        var coinReward = e.rewardCoins;
        if (e.badge && state.badges.indexOf(e.badge) === -1) {
          state.badges.push(e.badge);
          battleState.log.unshift("VICTORY! Earned Gym Badge [" + e.badge + "] + " + xpReward + " XP & " + coinReward + " Coins!");
        } else {
          battleState.log.unshift("VICTORY! " + p.name + " earned +" + xpReward + " XP & +" + coinReward + " Coins!");
        }
        awardProgress(xpReward, coinReward, "mixed", 1);
      } else {
        var consXp = DATA.config.sparRewards.lossXp;
        var consCoins = DATA.config.sparRewards.lossCoins;
        battleState.log.unshift(p.name + " fought bravely! Earned +" + consXp + " training XP & +" + consCoins + " Coins.");
        awardProgress(consXp, consCoins, "mixed", 0);
      }
    }

    renderBattleView();
  }

  function renderStatusChips(fighter, extraCritReady) {
    var chips = [];
    if (extraCritReady) chips.push('<span class="status-chip">CRIT 1.5x</span>');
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
    var pTypeEl = document.getElementById("bf-player-type");
    if (pTypeEl) pTypeEl.innerHTML = renderTypePill(p.element, true);
    var pStatusEl = document.getElementById("bf-player-status");
    if (pStatusEl) pStatusEl.innerHTML = renderStatusChips(p, battleState.critCharged);
    document.getElementById("bf-player-hp-text").textContent = p.hp + " / " + p.maxHp;
    var pBar = document.getElementById("bf-player-hp-bar");
    pBar.style.width = pPct + "%";
    updateHpBarColor(pBar, pPct);
    document.getElementById("bf-player-art").innerHTML = ART.renderPetSVG({
      species: p.species,
      stage: p.stage,
      cosmetics: p.cosmetics,
      showBackdrop: false
    });

    document.getElementById("bf-enemy-name").textContent = e.name;
    document.getElementById("bf-enemy-lv").textContent = "Lv. " + e.level;
    var eTypeEl = document.getElementById("bf-enemy-type");
    if (eTypeEl) eTypeEl.innerHTML = renderTypePill(e.element, true);
    var eStatusEl = document.getElementById("bf-enemy-status");
    if (eStatusEl) eStatusEl.innerHTML = renderStatusChips(e, false);
    document.getElementById("bf-enemy-hp-text").textContent = e.hp + " / " + e.maxHp;
    var eBar = document.getElementById("bf-enemy-hp-bar");
    eBar.style.width = ePct + "%";
    updateHpBarColor(eBar, ePct);
    document.getElementById("bf-enemy-art").innerHTML = ART.renderPetSVG({
      species: e.species,
      stage: e.stage,
      cosmetics: e.cosmetics,
      showBackdrop: false,
      flip: true
    });

    var critBanner = document.getElementById("crit-banner");
    var critStatus = document.getElementById("crit-status-text");
    var critBtn = document.getElementById("charge-crit-btn");
    if (battleState.over) {
      critBanner.hidden = true;
    } else {
      critBanner.hidden = false;
      if (battleState.critCharged) {
        critStatus.innerHTML = "<strong>SCHOLAR CRIT CHARGED!</strong> Your next attack deals 1.5x damage.";
        critBtn.disabled = true;
        critBtn.textContent = "Charged!";
      } else if (battleState.critAttemptedThisTurn) {
        critStatus.textContent = "Scholar Crit already attempted this turn. Choose your move below!";
        critBtn.disabled = true;
        critBtn.textContent = "Next Turn";
      } else {
        critStatus.innerHTML = "Answer 1 quick school skill question to charge your next attack into a <strong>1.5x Scholar Crit</strong>!";
        critBtn.disabled = false;
        critBtn.textContent = "Charge Scholar Crit";
      }
    }

    var actionsEl = document.getElementById("battle-actions");
    actionsEl.innerHTML = "";

    if (battleState.over) {
      var doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "arcade-btn arcade-btn--primary";
      doneBtn.id = "battle-return-btn";
      doneBtn.textContent = "Return to Arena Lobby";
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
        '<div class="move-btn-meta">Basic Attack' + (strikeMatch.mult > 1 ? " · ★ SUPER EFFECTIVE!" : "") + "</div>";
      strikeBtn.addEventListener("click", function () { playerTakeTurn("strike"); });
      actionsEl.appendChild(strikeBtn);

      var guardBtn = document.createElement("button");
      guardBtn.type = "button";
      guardBtn.className = "arcade-btn move-btn";
      guardBtn.id = "move-guard";
      guardBtn.innerHTML =
        '<div class="move-btn-top"><span>Aegis Guard</span><span class="type-pill type-pill--sm" style="background:#efe8d8;color:#172329;">DEFENSE</span></div>' +
        '<div class="move-btn-meta">Blocks 50% dmg &amp; +10% HP</div>';
      guardBtn.addEventListener("click", function () { playerTakeTurn("guard"); });
      actionsEl.appendChild(guardBtn);

      p.skills.forEach(function (sid) {
        var sk = getSkill(sid);
        var cd = p.cooldowns[sid] || 0;
        var match = sk.type === "heal" || sk.type === "shield" ? { mult: 1, label: "" } : getTypeMatchup(sk.element, e.element);
        var stab = sk.element === p.element && sk.type !== "heal" && sk.type !== "shield";
        var hintParts = [];
        if (cd > 0) hintParts.push("Cooldown: " + cd + " turns");
        else {
          if (match.mult > 1) hintParts.push("★ SUPER EFFECTIVE!");
          else if (match.mult < 1) hintParts.push("Resisted (0.88x)");
          if (stab) hintParts.push("STAB +15%");
          if (!hintParts.length) hintParts.push(sk.type === "heal" ? "Heal +28% HP" : sk.type === "shield" ? "Shield + Counter" : sk.area);
        }

        var sBtn = document.createElement("button");
        sBtn.type = "button";
        sBtn.className = "arcade-btn arcade-btn--cobalt move-btn";
        sBtn.disabled = cd > 0;
        sBtn.title = sk.desc;
        sBtn.innerHTML =
          '<div class="move-btn-top"><span>' + sk.name + "</span>" + renderTypePill(sk.element, true) + "</div>" +
          '<div class="move-btn-meta">' + hintParts.join(" · ") + "</div>";
        sBtn.addEventListener("click", function () { playerTakeTurn(sid); });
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

  function openCritQuestion() {
    if (!battleState || battleState.over || battleState.critAttemptedThisTurn) return;
    var pool = DATA.questions.filter(function (q) { return q.band === state.gradeBand; });
    var q = pool[Math.floor(Math.random() * pool.length)];

    var dialog = document.getElementById("crit-dialog");
    document.getElementById("crit-q-meta").textContent = "Grades " + q.band + " · " + q.area;
    document.getElementById("crit-q-prompt").textContent = q.prompt;
    var choicesEl = document.getElementById("crit-q-choices");
    choicesEl.innerHTML = "";

    q.choices.forEach(function (cText, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "choice-btn";
      btn.textContent = cText;
      btn.addEventListener("click", function () {
        battleState.critAttemptedThisTurn = true;
        if (idx === q.answer) {
          battleState.critCharged = true;
          playTone(680, 0.16, "triangle");
          showToast("Correct! Scholar Crit (1.5x) charged!");
        } else {
          playTone(230, 0.15, "sawtooth");
          showToast("Not quite — " + q.explain);
        }
        dialog.close();
        renderBattleView();
      });
      choicesEl.appendChild(btn);
    });

    dialog.showModal();
  }

  function exitBattle() {
    battleState = null;
    document.getElementById("battle-active").hidden = true;
    document.getElementById("arena-lobby").hidden = false;
    renderAll();
  }

  /* ------------------------------------------------------------------------
     MAIN RENDER & SHELL SWITCHING
     ------------------------------------------------------------------------ */
  function renderAll() {
    if (!state) return;
    renderDashboard();
    renderGradeLog();
    renderCustomize();
    renderArenaLobby();
    document.getElementById("trial-band").value = state.gradeBand;
  }

  function showMainGame() {
    document.getElementById("onboarding-view").hidden = true;
    document.getElementById("game-shell").hidden = false;

    if (state) {
      var homeTopic = getSpecies(state.species).topicId || "history";
      var gradeTopicEl = document.getElementById("grade-topic");
      if (gradeTopicEl) gradeTopicEl.value = homeTopic;
      var trialTopicEl = document.getElementById("trial-topic");
      if (trialTopicEl) trialTopicEl.value = homeTopic;
    }

    if (window.VCS_FEEDBACK && state) {
      var banked = window.VCS_FEEDBACK.claimHubCoins();
      if (banked > 0) {
        state.coins += banked;
        saveState();
        setTimeout(function () {
          window.VCS_FEEDBACK.celebrate(document.getElementById("hud-coins"), "★ +" + banked + " Coins from Skills Hub!");
          showToast("Claimed +" + banked + " Scholar Coins earned on the Skills Hub!");
        }, 250);
      }
    }

    renderAll();
    updateGradePreview();
  }

  function showOnboarding() {
    document.getElementById("game-shell").hidden = true;
    document.getElementById("hud-level").hidden = true;
    document.getElementById("hud-coins").hidden = true;
    document.getElementById("onboarding-view").hidden = false;
    renderOnboarding();
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll("[data-tab]").forEach(function (btn) {
      var isAct = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-selected", String(isAct));
    });
    document.querySelectorAll("[data-tab-panel]").forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-tab-panel") !== tabName;
    });
  }

  /* ------------------------------------------------------------------------
     WIRE UP ALL EVENTS
     ------------------------------------------------------------------------ */
  function init() {
    initGradeSelects();
    updateGradePreview();

    /* Onboarding submit */
    document.getElementById("onboarding-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("pet-name-input").value;
      var band = document.getElementById("grade-band-select").value;
      createStarterPet(name, selectedStarterId, band);
    });

    /* Main game tabs */
    document.querySelectorAll("[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    /* Sound toggle (starts muted for classrooms) */
    var soundBtn = document.getElementById("sound-toggle");
    soundBtn.addEventListener("click", function () {
      soundEnabled = !soundEnabled;
      soundBtn.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
      if (soundEnabled) playTone(520, 0.1, "triangle");
    });

    /* Calm Mode off-ramp toggle (autonomy & distraction-free play) */
    var calmToggle = document.getElementById("calm-toggle");
    function syncCalmToggle() {
      if (!calmToggle || !window.VCS_FEEDBACK) return;
      var active = window.VCS_FEEDBACK.isCalmMode();
      calmToggle.textContent = active ? "Calm: On" : "Calm: Off";
      calmToggle.setAttribute("aria-pressed", String(active));
    }
    if (calmToggle && window.VCS_FEEDBACK) {
      syncCalmToggle();
      calmToggle.addEventListener("click", function () {
        window.VCS_FEEDBACK.setCalmMode(!window.VCS_FEEDBACK.isCalmMode());
        syncCalmToggle();
      });
    }

    /* Transparent Odds & Design modal */
    var oddsDialog = document.getElementById("odds-dialog");
    var openOddsBtn = document.getElementById("open-odds-modal");
    var closeOddsBtn = document.getElementById("close-odds-dialog");
    if (oddsDialog && openOddsBtn) {
      openOddsBtn.addEventListener("click", function () { oddsDialog.showModal(); });
    }
    if (oddsDialog && closeOddsBtn) {
      closeOddsBtn.addEventListener("click", function () { oddsDialog.close(); });
    }

    /* White Hat Scholar Goal & Custom Pet Motto */
    var goalSel = document.getElementById("scholar-goal-select");
    if (goalSel) {
      goalSel.addEventListener("change", function () {
        if (!state) return;
        state.goal = goalSel.value;
        saveState();
        renderDashboard();
        if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(goalSel, "Goal Updated!", "success");
      });
    }
    var mottoInput = document.getElementById("pet-motto-input");
    if (mottoInput) {
      mottoInput.addEventListener("change", function () {
        if (!state) return;
        state.motto = mottoInput.value.trim().slice(0, 36);
        saveState();
        renderDashboard();
        if (state.motto && window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.reward(mottoInput, "Motto Saved!", "gold");
        }
      });
    }

    /* Grade logger form */
    ["grade-mode", "grade-letter", "grade-rubric", "grade-points", "grade-domain", "grade-topic"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("change", updateGradePreview);
      el.addEventListener("input", updateGradePreview);
    });

    document.getElementById("grade-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var titleInput = document.getElementById("assignment-name");
      var title = titleInput.value.trim();
      if (!title) return;
      var r = calculateGradeReward();
      var today = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" });

      state.gradeLog.unshift({
        title: title,
        scoreLabel: r.scoreLabel,
        domain: r.domain,
        topicId: r.topicId,
        topicShort: r.topicShort,
        xp: r.xp,
        coins: r.coins,
        statBoost: r.statBoost,
        date: today
      });

      titleInput.value = "";
      var hitGradeMilestone = state.gradeLog.length % 3 === 0;
      var bonusXp = hitGradeMilestone ? 75 : 0;
      var bonusCoins = hitGradeMilestone ? 30 : 0;

      awardProgress(r.xp + bonusXp, r.coins + bonusCoins, r.domain, r.statBoost);

      if (hitGradeMilestone) {
        if (window.VCS_FEEDBACK) {
          window.VCS_FEEDBACK.celebrate(document.getElementById("log-grade-btn"), "★ 3-Assignment Milestone! +75 XP & +30 Coins");
        }
        showToast("★ 3-Assignment Milestone! Logged " + title + " (+75 Bonus XP & +30 Bonus Coins!)");
      } else {
        var discovery = triggerCuriosityBonus(document.getElementById("log-grade-btn"));
        if (!discovery) {
          showToast("Logged " + title + " (" + r.topicShort + ")! +" + r.xp + " XP & +" + r.coins + " Coins.");
        }
      }
    });

    /* Skill trials */
    document.getElementById("start-trial-btn").addEventListener("click", startTrial);

    /* Customize sub-tabs */
    document.querySelectorAll("[data-custom-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCustomTab = btn.getAttribute("data-custom-tab");
        renderCustomize();
      });
    });

    /* Arena mode toggles */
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

    /* Copy battle code & sparring launch */
    document.getElementById("copy-battle-code-btn").addEventListener("click", function () {
      var code = document.getElementById("my-battle-code").value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () {
          showToast("Copied your Battle Code! Share it with a classmate to spar.");
        });
      } else {
        showToast("Select and copy the Battle Code box above.");
      }
    });

    document.getElementById("load-practice-rival-btn").addEventListener("click", function () {
      var idx = parseInt(document.getElementById("practice-rival-select").value, 10) || 0;
      var preset = DATA.practiceRivals[idx];
      var encoded = encodeCode("VCS-PET-", {
        n: preset.pet.name,
        sp: preset.pet.species,
        lv: preset.pet.level,
        st: preset.pet.stage,
        hp: preset.pet.stats.hp,
        pw: preset.pet.stats.power,
        sd: preset.pet.stats.speed,
        fc: preset.pet.stats.focus,
        sk: preset.pet.skills,
        cs: preset.pet.cosmetics
      });
      document.getElementById("rival-battle-code").value = encoded;
      showToast("Loaded " + preset.pet.name + "'s Battle Code!");
    });

    document.getElementById("start-spar-btn").addEventListener("click", function () {
      var raw = document.getElementById("rival-battle-code").value;
      var decoded = decodeCode("VCS-PET-", raw);
      if (!decoded || !decoded.n || !decoded.hp) {
        showToast("Invalid Battle Code. Paste a VCS-PET-... code or click Load Preset.");
        return;
      }
      startBattle("spar", {
        name: String(decoded.n).slice(0, 18),
        species: decoded.sp || "sphinx",
        level: Number(decoded.lv) || 1,
        stage: Number(decoded.st) || 1,
        stats: {
          hp: Math.max(40, Number(decoded.hp) || 85),
          power: Math.max(10, Number(decoded.pw) || 16),
          speed: Math.max(10, Number(decoded.sd) || 16),
          focus: Math.max(10, Number(decoded.fc) || 16)
        },
        skills: Array.isArray(decoded.sk) && decoded.sk.length ? decoded.sk : ["counterclaim-guard"],
        cosmetics: decoded.cs || {}
      });
    });

    document.getElementById("exit-battle-btn").addEventListener("click", exitBattle);
    document.getElementById("charge-crit-btn").addEventListener("click", openCritQuestion);
    document.getElementById("close-crit-dialog").addEventListener("click", function () {
      document.getElementById("crit-dialog").close();
    });

    /* Portable Save / Load Code modal */
    var saveDialog = document.getElementById("save-dialog");
    document.getElementById("open-save-modal").addEventListener("click", function () {
      document.getElementById("export-save-code").value = state ? encodeCode("VCS-SAVE-", state) : "Hatch a pet first to generate a Save Code.";
      document.getElementById("import-save-code").value = "";
      saveDialog.showModal();
    });

    document.getElementById("close-save-dialog").addEventListener("click", function () {
      saveDialog.close();
    });

    document.getElementById("copy-save-code-btn").addEventListener("click", function () {
      var code = document.getElementById("export-save-code").value;
      if (!state) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () {
          showToast("Save Code copied! Paste it into a Google Doc to keep your pet safe.");
        });
      }
    });

    document.getElementById("load-save-code-btn").addEventListener("click", function () {
      var raw = document.getElementById("import-save-code").value;
      var decoded = decodeCode("VCS-SAVE-", raw);
      if (!decoded || !decoded.species || !decoded.name) {
        showToast("Could not read Save Code. Make sure you copied the full VCS-SAVE-... text.");
        return;
      }
      state = decoded;
      saveState();
      saveDialog.close();
      showMainGame();
      showToast("Restored " + state.name + " successfully!");
    });

    document.getElementById("reset-pet-btn").addEventListener("click", function () {
      localStorage.removeItem(STORAGE_KEY);
      state = null;
      battleState = null;
      saveDialog.close();
      showOnboarding();
      showToast("Reset complete. Pick a new companion!");
    });

    /* Boot */
    state = loadState();
    if (state) {
      showMainGame();
    } else {
      showOnboarding();
    }
  }

  init();
})();
