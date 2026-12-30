/* ==========================================================================
   VCS PET ARENA, COZY FARM ENGINE, TRAINING MISSIONS FOCUS ARENA & SCHOLAR HUB
   Centralized through window.VCS_STATE — zero data overwrite, full cross-tab
   sync, progressive disclosure, egg hatching, roaming meadow, and Boss battles.
   ========================================================================== */
(function () {
  "use strict";

  var STATE = window.VCS_STATE;
  var SHELL = window.VCS_SHELL;
  var JUICE = window.VCS_JUICE;
  var ART = window.VCS_ART;
  var FP = window.VCS_FARM_PETS;
  var EXP_BANK = window.VCS_EXP_BANK;
  var SKILLS = window.VCS_SKILLS_DATA;
  if (!STATE || !SHELL || !ART || !FP) return;

  var VALID_ARENA_TABS = ["companion", "farm", "quests", "bosses", "shop", "stats"];

  function parseRouteFromUrl() {
    var p = new URLSearchParams(window.location.search || "");
    var raw = (p.get("tab") || "").toLowerCase();
    if (raw === "exp") return { isExp: true, arenaTab: null };
    if (VALID_ARENA_TABS.indexOf(raw) !== -1) return { isExp: false, arenaTab: raw };
    return { isExp: false, arenaTab: "companion" };
  }

  var initialRoute = parseRouteFromUrl();
  var isExpRoute = initialRoute.isExp;
  var activeArenaTab = initialRoute.arenaTab || "companion";
  var activeStatsSubTab = "trophies";
  var activeMarketTab = "buy";
  var plantingTileIndex = null;
  var selectedMeadowPetId = null;
  var discoveryIdx = 0;
  var heroicWager = false;
  var activeBossRun = null;

  /* Training Missions Runtime State */
  var expState = {
    current: null,
    order: [],
    answered: false,
    graceReady: false,
    graceTimer: null,
    blitzTimer: null,
    blitzRem: 12,
    recentIds: [],
    sprintResults: []
  };

  /* Roaming Meadow Loop & Fresh-Water Soil Darkening Tracker */
  var meadowInterval = null;
  var meadowPositions = {};
  var urgentClockInterval = null;
  var freshWateredTiles = {};
  var freshWaterTimer = null;

  function unmountFarmAtmosphere() {
    if (window.FarmFX && typeof window.FarmFX.unmount === "function") {
      window.FarmFX.unmount();
    }
  }

  function shuffleIndices(len) {
    var arr = [];
    for (var i = 0; i < len; i++) arr.push(i);
    for (var j = arr.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var tmp = arr[j]; arr[j] = arr[k]; arr[k] = tmp;
    }
    return arr;
  }

  function getPetStage(xp, rarity) {
    if (window.VCS_BEASTS && typeof window.VCS_BEASTS.getBeastGeneration === "function") {
      return window.VCS_BEASTS.getBeastGeneration(xp, rarity);
    }
    var lv = STATE.getExplorerProgress({ xp: xp }).level;
    if (lv >= 8) return 3;
    if (lv >= 4) return 2;
    return 1;
  }

  function pluralSkill(n) {
    var count = Math.max(1, Number(n) || 0);
    return count + " more " + (count === 1 ? "Skill" : "Skills");
  }

  function pluralCoin(n) {
    var count = Math.max(1, Number(n) || 0);
    return count + " more " + (count === 1 ? "Coin" : "Coins");
  }

  function syncRouteUrl(targetTab, historyMode) {
    if (historyMode === "none" || !window.history || typeof window.history.replaceState !== "function") return;
    try {
      var u = new URL(window.location.href);
      if (targetTab === "companion") u.searchParams.delete("tab");
      else u.searchParams.set("tab", targetTab);
      var nextUrl = u.pathname + u.search + u.hash;
      var curUrl = window.location.pathname + window.location.search + window.location.hash;
      if (nextUrl === curUrl) return;
      if (historyMode === "push") window.history.pushState({ vcsPetsTab: targetTab }, "", nextUrl);
      else window.history.replaceState({ vcsPetsTab: targetTab }, "", nextUrl);
    } catch (e) { /* ignore */ }
  }

  function navigateToRoute(targetTab, opts) {
    var o = opts || {};
    var normalized = String(targetTab || "companion").toLowerCase();
    if (normalized === "exp") {
      isExpRoute = true;
    } else {
      isExpRoute = false;
      activeArenaTab = VALID_ARENA_TABS.indexOf(normalized) !== -1 ? normalized : "companion";
      if (activeArenaTab === "stats" && (o.statsSubTab === "overview" || o.statsSubTab === "trophies")) {
        activeStatsSubTab = o.statsSubTab;
      }
      normalized = activeArenaTab;
    }

    if (o.history !== "none") {
      syncRouteUrl(normalized, o.history || "push");
    }

    if (typeof SHELL.updateHeaderActivePage === "function") {
      SHELL.updateHeaderActivePage(isExpRoute ? "exp" : (activeArenaTab === "stats" ? "stats" : "pets"));
    }

    var st = STATE.getState();
    if (!isExpRoute && activeArenaTab === "farm") {
      ensureUrgentBuyer(st);
      st = STATE.getState();
    }
    renderCurrentView(st);

    
    if (window.VCS_PET_ARENA && typeof window.VCS_PET_ARENA.refresh === "function") {
      setTimeout(function () { window.VCS_PET_ARENA.refresh(); }, 30);
    }
  }

  window.VCS_PETS_ROUTER = {
    navigate: navigateToRoute,
    getActiveRoute: function () { return isExpRoute ? "exp" : activeArenaTab; }
  };

  /* ========================================================================
     1. ROUTER: TRAINING MISSIONS vs SCHOLAR MODE vs 6-TAB PET ARENA, FARM & TROPHIES
     ======================================================================== */
  function renderCurrentView(explicitState) {
    var st = explicitState || STATE.getState();
    var expSec = document.getElementById("view-exp");
    var schSec = document.getElementById("view-scholar");
    var petSec = document.getElementById("view-pets");

    /* Keep persistent sub-tab bar visible & synced across Training Missions, Scholar Mode & Pet Arena */
    renderArenaTabs(st);

    if (isExpRoute) {
      expSec.hidden = false;
      schSec.hidden = true;
      petSec.hidden = true;
      stopMeadowLoop();
      unmountFarmAtmosphere();
      renderExpView(st);
      return;
    }

    expSec.hidden = true;
    if (st.scholarMode && activeArenaTab !== "stats") {
      schSec.hidden = false;
      petSec.hidden = true;
      stopMeadowLoop();
      unmountFarmAtmosphere();
      renderScholarHub(st);
      return;
    }

    schSec.hidden = true;
    petSec.hidden = false;
    renderActiveArenaPanel(st);
  }

  /* ========================================================================
     2. VIEW A: TRAINING MISSIONS — THOUGHTFUL STREAKS, 35/65 FOCUS ARENA & 5-SPRINT
     ======================================================================== */
  var EXP_GRADES = [
    { id: "all", label: "All Grades" },
    { id: "6", label: "Grade 6" },
    { id: "8", label: "Grade 8" },
    { id: "9", label: "Grade 9" },
    { id: "11-12", label: "Grades 11/12" }
  ];
  var EXP_DOMAINS = [
    { id: "all", label: "All Social Studies" },
    { id: "civics", label: "Civics" },
    { id: "economics", label: "Economics" },
    { id: "geography", label: "Geography" },
    { id: "history", label: "History" },
    { id: "ct", label: "Critical Thinking & Fallacies" }
  ];

  function getThoughtfulMultiplier(streak) {
    if (streak >= 6) return { mult: 2.5, tier: 4, label: "Radiant Insight · 2.5x" };
    if (streak >= 4) return { mult: 2.0, tier: 3, label: "Sharp Synthesis · 2.0x" };
    if (streak >= 2) return { mult: 1.5, tier: 2, label: "Building Focus · 1.5x" };
    return { mult: 1.0, tier: 1, label: "Calm Focus · 1.0x" };
  }

  function renderExpView(st) {
    var ez = st.missionStats || {};
    var gHost = document.getElementById("exp-grade-filters");
    var dHost = document.getElementById("exp-domain-filters");

    gHost.innerHTML = EXP_GRADES.map(function (g) {
      return '<button type="button" class="exp-filter-pill' + ((ez.gradeFilter || "all") === g.id ? " is-active" : "") + '" data-exp-g="' + g.id + '">' + g.label + '</button>';
    }).join("");
    dHost.innerHTML = EXP_DOMAINS.map(function (d) {
      return '<button type="button" class="exp-filter-pill' + ((ez.domainFilter || "all") === d.id ? " is-active" : "") + '" data-exp-d="' + d.id + '">' + d.label + '</button>';
    }).join("");

    if (!gHost._expDelegated) {
      gHost._expDelegated = true;
      gHost.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("[data-exp-g]") : null;
        if (!btn) return;
        var val = btn.getAttribute("data-exp-g");
        STATE.updateState(function (s) { s.missionStats.gradeFilter = val; });
        loadNextExpQuestion();
      });
    }
    if (!dHost._expDelegated) {
      dHost._expDelegated = true;
      dHost.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("[data-exp-d]") : null;
        if (!btn) return;
        var val = btn.getAttribute("data-exp-d");
        STATE.updateState(function (s) { s.missionStats.domainFilter = val; });
        loadNextExpQuestion();
      });
    }

    syncExpOrbAndStats(st);
    if (!expState.current) loadNextExpQuestion();
  }

  function syncExpOrbAndStats(st) {
    var ez = st.missionStats || {};
    var streak = ez.streak || 0;
    var info = getThoughtfulMultiplier(streak);
    var prog = STATE.getExplorerProgress(st);

    var card = document.getElementById("exp-orb-card");
    if (card) card.setAttribute("data-tier", String(info.tier));
    var multEl = document.getElementById("exp-orb-mult");
    var stEl = document.getElementById("exp-orb-streak");
    var capEl = document.getElementById("exp-orb-caption");
    var blitzBtn = document.getElementById("exp-blitz-toggle");

    if (multEl) multEl.textContent = info.mult.toFixed(1) + "x";
    if (stEl) stEl.textContent = "Streak " + streak;
    if (capEl) capEl.textContent = info.label + " — +1 Water Drop every accurate answer!";
    if (blitzBtn) {
      blitzBtn.setAttribute("aria-pressed", String(Boolean(ez.blitzTimer)));
      blitzBtn.textContent = ez.blitzTimer ? "Blitz Timer: On" : "Blitz Timer: Off";
    }

    document.getElementById("exp-stat-lv").textContent = "Lv. " + prog.level;
    document.getElementById("exp-stat-drops").textContent = String(st.waterDrops || 0);
    document.getElementById("exp-stat-best").textContent = String(ez.bestStreak || 0);

    var sprintCount = ez.sprintCount || 0;
    document.getElementById("exp-sprint-count").textContent = sprintCount + " / 5";
    var dotsHtml = "";
    for (var i = 0; i < 5; i++) {
      var res = expState.sprintResults[i];
      dotsHtml += '<span class="exp-sprint-dot' + (res === true ? " is-right" : res === false ? " is-wrong" : "") + '"></span>';
    }
    document.getElementById("exp-sprint-dots").innerHTML = dotsHtml;
  }

  function stopExpTimers() {
    clearTimeout(expState.graceTimer);
    clearInterval(expState.blitzTimer);
  }

  function pickExpQuestion(st) {
    var ez = st.missionStats || {};
    var pool = (EXP_BANK && EXP_BANK.questions) || [];
    var gf = ez.gradeFilter || "all";
    var df = ez.domainFilter || "all";

    var filtered = pool.filter(function (q) {
      if (window.VCS_ROTATION && typeof window.VCS_ROTATION.isReleased === "function" && !window.VCS_ROTATION.isReleased(q)) {
        return false;
      }
      var gOk = gf === "all" || q.grade === gf;
      var dOk = df === "all" ? true : df === "ct" ? Boolean(q.criticalThinking) : q.ssDomain === df;
      return gOk && dOk;
    });
    if (!filtered.length) filtered = pool;
    var picked = null;
    if (window.VCS_ROTATION && typeof window.VCS_ROTATION.pickUnseen === "function") {
      var ordered = window.VCS_ROTATION.pickUnseen("standards-mission:" + gf + ":" + df, filtered, function (q) { return q.id; });
      picked = ordered[0] || filtered[0];
      if (picked && picked.id) window.VCS_ROTATION.markSeen("standards-mission:" + gf + ":" + df, picked.id);
    } else {
      var fresh = filtered.filter(function (q) { return expState.recentIds.indexOf(q.id) === -1; });
      if (!fresh.length) {
        expState.recentIds = [];
        fresh = filtered;
      }
      picked = fresh[Math.floor(Math.random() * fresh.length)];
    }
    expState.recentIds.push(picked.id);
    if (expState.recentIds.length > 24) expState.recentIds.shift();
    return picked;
  }

  function loadNextExpQuestion() {
    stopExpTimers();
    var st = STATE.getState();
    var qCard = document.getElementById("exp-question-card");
    var sumCard = document.getElementById("exp-summary-card");
    if (qCard) qCard.hidden = false;
    if (sumCard) sumCard.hidden = true;

    var q = pickExpQuestion(st);
    var reg = window.VCS_CURRICULUM_REGISTRY;
    if (reg && typeof reg.normalizeItem === "function") {
      reg.normalizeItem(q, "standards_quiz");
    }
    expState.current = q;
    expState.order = shuffleIndices(q.choices.length);
    expState.answered = false;
    expState.graceReady = false;

    var domNames = { civics: "Civics", economics: "Economics", geography: "Geography", history: "History" };
    var domainLabel = q.sub_discipline || domNames[q.ssDomain] || q.subject_area || "Social Studies";
    document.getElementById("exp-q-domain").textContent = "Grade " + q.grade + " · " + domainLabel;
    var ctTag = document.getElementById("exp-q-ct");
    if (q.isExpansion && q.source && q.source.framework) {
      ctTag.hidden = false;
      ctTag.textContent = q.source.framework;
    } else {
      ctTag.hidden = !q.criticalThinking;
      ctTag.textContent = q.fallacyTag ? "Logic: " + q.fallacyTag : "Critical Thinking";
    }
    var bloomEl = document.getElementById("exp-q-bloom");
    if (bloomEl && reg && typeof reg.getBloomInfo === "function") {
      var bInfo = reg.getBloomInfo(q.bloom_level);
      bloomEl.hidden = false;
      bloomEl.className = "v2-bloom-chip v2-bloom-chip--l" + bInfo.level;
      bloomEl.textContent = bInfo.shortLabel;
      bloomEl.title = "Bloom's Taxonomy: " + bInfo.tier + " (" + bInfo.xpMultiplier + "x XP bonus)";
    }

    var graceBadge = document.getElementById("exp-grace-badge");
    graceBadge.classList.remove("is-ready");
    graceBadge.textContent = "Read Carefully (2s)...";

    document.getElementById("exp-q-prompt").innerHTML = SHELL.formatRichText(q.q);

    var drawer = document.getElementById("exp-why-drawer");
    drawer.className = "exp-why-drawer";
    document.getElementById("exp-why-placeholder").hidden = false;
    document.getElementById("exp-why-content").hidden = true;

    var cHost = document.getElementById("exp-choices-list");
    cHost.innerHTML = "";
    expState.order.forEach(function (origIdx, dIdx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "exp-choice-card";
      btn.setAttribute("data-exp-key", String(dIdx + 1));
      btn.innerHTML = '<span class="exp-keycap">' + (dIdx + 1) + '</span><span>' + SHELL.formatRichText(q.choices[origIdx]) + '</span>';
      btn.addEventListener("click", function () { handleExpAnswer(origIdx, btn); });
      cHost.appendChild(btn);
    });

    window.__vcsExp5050Apply = function () {
      if (expState.answered) return false;
      var wrongEls = [];
      cHost.querySelectorAll(".exp-choice-card").forEach(function (b, idx) {
        if (!b.disabled && expState.order[idx] !== q.answer) wrongEls.push(b);
      });
      if (wrongEls.length < 2) return false;
      wrongEls.slice(0, 2).forEach(function (b) {
        b.disabled = true;
        b.style.opacity = "0.34";
        b.style.textDecoration = "line-through";
      });
      return true;
    };

    /* 2-second "Read Carefully" grace window */
    expState.graceTimer = setTimeout(function () {
      expState.graceReady = true;
      if (!expState.answered) {
        graceBadge.classList.add("is-ready");
        graceBadge.textContent = "Ready — Pick Your Best Answer";
      }
    }, 2000);

    /* Optional Blitz Timer */
    var blitzBar = document.getElementById("exp-blitz-bar");
    var blitzFill = document.getElementById("exp-blitz-fill");
    if (st.missionStats && st.missionStats.blitzTimer) {
      blitzBar.hidden = false;
      expState.blitzRem = 12;
      blitzFill.style.width = "100%";
      expState.blitzTimer = setInterval(function () {
        expState.blitzRem = Math.max(0, expState.blitzRem - 0.15);
        blitzFill.style.width = Math.round((expState.blitzRem / 12) * 100) + "%";
        if (expState.blitzRem <= 0) {
          clearInterval(expState.blitzTimer);
          if (!expState.answered) handleExpAnswer(-1, null);
        }
      }, 150);
    } else {
      blitzBar.hidden = true;
    }
  }

  function handleExpAnswer(chosenOrigIdx, btnEl) {
    if (expState.answered || !expState.current) return;
    expState.answered = true;
    stopExpTimers();

    var q = expState.current;
    var isRight = chosenOrigIdx === q.answer;
    var cHost = document.getElementById("exp-choices-list");

    try {
      window.dispatchEvent(new CustomEvent("vcs:telemetry", {
        detail: {
          zone: q.skillDomain || (q.ssDomain === "geography" ? "geo" : "thinking"),
          correct: isRight,
          firstTry: true,
          itemId: q.id || ("exp-" + (q.ssDomain || "general")),
          itemLabel: "EXP: " + (q.ssDomain || "Social Studies")
        }
      }));
    } catch (e) { /* ignore */ }

    cHost.querySelectorAll(".exp-choice-card").forEach(function (b, idx) {
      b.disabled = true;
      if (expState.order[idx] === q.answer) b.classList.add("is-correct");
      else if (b === btnEl && !isRight) b.classList.add("is-wrong");
    });

    var prevLevel = STATE.getExplorerProgress(STATE.getState()).level;
    var xpGain = 0;
    var coinGain = 0;
    var dropGain = 0;
    var completedSprint = false;
    var sprintSnap = null;

    var updated = STATE.updateState(function (s) {
      var ez = s.missionStats;
      ez.sprintCount = (ez.sprintCount || 0) + 1;

      if (isRight) {
        var multInfo = getThoughtfulMultiplier(ez.streak || 0);
        ez.streak = (ez.streak || 0) + 1;
        ez.bestStreak = Math.max(ez.bestStreak || 0, ez.streak);
        ez.totalCorrect = (ez.totalCorrect || 0) + 1;
        var blitzBonus = ez.blitzTimer && expState.blitzRem > 4 ? 1.2 : 1.0;
        var activeEv = (window.VCS_ROTATION && typeof window.VCS_ROTATION.getActiveBonusEvent === "function")
          ? window.VCS_ROTATION.getActiveBonusEvent()
          : null;
        var eventMult = activeEv ? (Number(activeEv.multiplier) || 1) : 1;
        var bloomMult = (window.VCS_CURRICULUM_REGISTRY && typeof window.VCS_CURRICULUM_REGISTRY.getBloomMultiplier === "function")
          ? window.VCS_CURRICULUM_REGISTRY.getBloomMultiplier(q.bloom_level)
          : 1.0;

        xpGain = Math.round(18 * multInfo.mult * blitzBonus * eventMult * bloomMult);
        coinGain = Math.round(12 * multInfo.mult * STATE.getStreakMultiplier(s));
        dropGain = 1;

        s.xp = (s.xp || 0) + xpGain;
        s.coins = (s.coins || 0) + coinGain;
        s.waterDrops = (s.waterDrops || 0) + dropGain;
        var pet = STATE.getActivePet(s);
        if (pet) pet.xp = (pet.xp || 0) + xpGain;

        /* +1 Learning Warmth to incubating egg */
        if (s.incubator && s.incubator.eggId && s.incubator.warmth < s.incubator.target) {
          s.incubator.warmth = Math.min(s.incubator.target, s.incubator.warmth + 1);
        }

        /* Unlock Discovery Note every 5 EXP answers */
        if (ez.totalCorrect % 5 === 0) {
          var nextNote = FP.DISCOVERY_NOTES.find(function (n) { return (s.discoveryNotes || []).indexOf(n) === -1; });
          if (nextNote) s.discoveryNotes.push(nextNote);
        }

        ez.sprintCorrect = (ez.sprintCorrect || 0) + 1;
        ez.sprintXp = (ez.sprintXp || 0) + xpGain;
        ez.sprintCoins = (ez.sprintCoins || 0) + coinGain;
        ez.sprintDrops = (ez.sprintDrops || 0) + dropGain;

        STATE.recordDailyLearningActivity(s, "exp");
        if (s.dailyQuests && s.dailyQuests.progress) {
          s.dailyQuests.progress.exp3 = Math.min(3, (s.dailyQuests.progress.exp3 || 0) + 1);
        }
        if (s.farm) s.farm.playCoinsEarnedThisCycle = false;
      } else {
        /* Thoughtful Streak drops down gracefully on miss */
        ez.streak = Math.max(0, (ez.streak || 0) - 2);
      }

      if (ez.sprintCount >= 5) {
        completedSprint = true;
        sprintSnap = {
          xp: ez.sprintXp || 0,
          coins: ez.sprintCoins || 0,
          drops: ez.sprintDrops || 0,
          correct: ez.sprintCorrect || 0
        };
        ez.sprintCount = 0;
        ez.sprintCorrect = 0;
        ez.sprintXp = 0;
        ez.sprintCoins = 0;
        ez.sprintDrops = 0;
      }
    });

    expState.sprintResults.push(isRight);
    syncExpOrbAndStats(updated);

    var drawer = document.getElementById("exp-why-drawer");
    document.getElementById("exp-why-placeholder").hidden = true;
    document.getElementById("exp-why-content").hidden = false;

    var whyText = document.getElementById("exp-why-text");
    var nextBtn = document.getElementById("exp-next-btn");

    if (isRight) {
      drawer.className = "exp-why-drawer is-right";
      whyText.innerHTML = '<strong>✓ Correct! +' + xpGain + ' XP · +' + coinGain + ' Coins · +1 Drop</strong> — ' + SHELL.formatRichText(q.explain);
      nextBtn.textContent = completedSprint ? "View 5-Question Summary →" : "Next Question →";
      if (JUICE) {
        JUICE.playChime(Math.min(6, updated.missionStats.streak || 1));
        JUICE.spawnBurst(btnEl || drawer, 14, "gold");
        JUICE.floatBadge(btnEl || drawer, "+" + xpGain + " XP · +" + coinGain + "c · +1 Drop", "emerald");
      }
      try {
        var newLv = STATE.getExplorerProgress(updated).level;
        if (newLv > prevLevel && window.VCS_NOTIFY && typeof window.VCS_NOTIFY.reserveModal === "function") {
          window.VCS_NOTIFY.reserveModal("ez-levelup", 2500);
        }
        window.dispatchEvent(new CustomEvent("vcs:exp-pass", {
          detail: {
            xp: xpGain,
            coins: coinGain,
            drops: dropGain,
            totalCorrect: (updated.missionStats && updated.missionStats.totalCorrect) || 0,
            leveledUp: newLv > prevLevel,
            newLevel: newLv,
            anchorEl: btnEl || drawer
          }
        }));
      } catch (e) { /* ignore */ }
    } else {
      drawer.className = "exp-why-drawer is-wrong";
      var prefix = chosenOrigIdx === -1 ? "Time's up! " : "Why? ";
      whyText.innerHTML = '<strong>' + prefix + '</strong>' + SHELL.formatRichText(q.explain);
      nextBtn.textContent = completedSprint ? "View 5-Question Summary →" : "Got it → Next";
      if (JUICE) JUICE.gentleMiss(btnEl || drawer);
    }

    nextBtn.onclick = function () {
      if (completedSprint && sprintSnap) {
        expState.sprintResults = [];
        showExpSprintSummary(sprintSnap, STATE.getState());
      } else {
        loadNextExpQuestion();
      }
    };
  }

  function showExpSprintSummary(snap, st) {
    document.getElementById("exp-question-card").hidden = true;
    var sumCard = document.getElementById("exp-summary-card");
    sumCard.hidden = false;
    document.getElementById("exp-summary-title").textContent = "5-Question Sprint Complete!";
    document.getElementById("exp-summary-line").textContent =
      "+" + snap.xp + " XP · +" + snap.coins + " Coins · +" + snap.drops + " Water Drops · " + snap.correct + "/5 Accuracy";

    var farmBtn = document.getElementById("exp-go-farm-btn");
    var compBtn = document.getElementById("exp-go-comp-btn");
    if (st.scholarMode) {
      farmBtn.href = "index.html";
      farmBtn.textContent = "Go to Skills Hub";
      compBtn.textContent = "Visit Scholar Hub";
    } else {
      farmBtn.href = "pets.html?tab=farm";
      farmBtn.textContent = "Water My Farm";
      compBtn.textContent = "Visit Companion";
    }
    if (JUICE) JUICE.playChime("celebrate");
  }

  /* ========================================================================
     3. VIEW B: SCHOLAR MODE — MASTERY RINGS, BADGES, BOSSES & CREST SHOP
     ======================================================================== */
  function renderRingSvg(label, done, total, color) {
    var pct = total > 0 ? Math.round((done / total) * 100) : 0;
    var r = 34;
    var c = 2 * Math.PI * r;
    var offset = c * (1 - pct / 100);
    return '<div class="ring-card">' +
      '<svg class="ring-svg" width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">' +
        '<circle cx="42" cy="42" r="' + r + '" fill="none" stroke="#e6dfd1" stroke-width="8"/>' +
        '<circle cx="42" cy="42" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '" transform="rotate(-90 42 42)"/>' +
        '<text x="42" y="46" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="14" font-weight="700" fill="#181c1a">' + pct + '%</text>' +
      '</svg>' +
      '<strong>' + SHELL.escapeHtml(label) + '</strong>' +
      '<div style="font-size:0.78rem;color:var(--muted);">' + done + ' / ' + total + ' Verified</div>' +
    '</div>';
  }

  function renderScholarHub(st) {
    var host = document.getElementById("scholar-host");
    if (!host) return;
    var prog = STATE.getExplorerProgress(st);
    var mult = STATE.getStreakMultiplier(st);
    var allSkills = (SKILLS && SKILLS.skills) || [];
    var verifiedCount = Object.keys(st.verifiedSkills || {}).length;
    var weeklyVault = STATE.getWeeklyVaultItems(FP.WEEKLY_VAULT_POOL);
    var vaultReset = STATE.getTimeUntilNextMonday().label;

    var byGrade = { "6": [0, 0], "8": [0, 0], "9": [0, 0], "11-12": [0, 0] };
    var bySS = { civics: [0, 0], economics: [0, 0], geography: [0, 0], history: [0, 0] };
    allSkills.forEach(function (sk) {
      if (byGrade[sk.gradeGroup]) {
        byGrade[sk.gradeGroup][1] += 1;
        if (st.verifiedSkills[sk.id]) byGrade[sk.gradeGroup][0] += 1;
      }
      if (bySS[sk.ssDomain]) {
        bySS[sk.ssDomain][1] += 1;
        if (st.verifiedSkills[sk.id]) bySS[sk.ssDomain][0] += 1;
      }
    });

    var badgesHtml = (st.badges || []).concat(st.bossRelics || []).map(function (b) {
      return '<span class="pill-badge pill-badge--gold">★ ' + SHELL.escapeHtml(b) + '</span>';
    }).join("") || '<span style="font-size:0.84rem;color:var(--muted);">Complete Constellations or Boss Challenges to earn Academic Badges &amp; Relics!</span>';

    var crestHtml = FP.SHOP_COSMETICS.crests.map(function (cr) {
      var owned = (st.ownedCosmetics.crests || []).indexOf(cr.id) !== -1;
      var equipped = st.equippedCrest === cr.id;
      var locked = verifiedCount < cr.minSkills;
      return '<div class="shop-card">' +
        '<div><span class="pill-badge">' + cr.rarity + '</span><h4 style="margin:0.35rem 0 0.2rem;">' + SHELL.escapeHtml(cr.name) + '</h4>' +
        '<p style="margin:0;font-size:0.8rem;color:var(--muted);">' + SHELL.escapeHtml(cr.desc) + '</p></div>' +
        (equipped
          ? '<button type="button" class="action-btn action-btn--primary" disabled>Equipped</button>'
          : owned
            ? '<button type="button" class="action-btn action-btn--primary" data-equip-crest="' + cr.id + '">Equip Crest</button>'
            : locked
              ? '<a class="action-btn" href="index.html">Verify ' + pluralSkill(cr.minSkills - verifiedCount) + ' &rarr;</a>'
              : st.coins >= cr.cost
                ? '<button type="button" class="action-btn action-btn--gold" data-buy-crest="' + cr.id + '">Unlock (' + cr.cost + 'c)</button>'
                : '<a class="action-btn" href="index.html">Need ' + pluralCoin(cr.cost - st.coins) + ' &rarr; Pass 1 Skill Check</a>') +
      '</div>';
    }).join("");

    var vaultHtml = weeklyVault.map(function (v) {
      var cat = v.kind === "prop" ? "crests" : v.kind;
      var owned = (st.ownedCosmetics[cat] || []).indexOf(v.targetId) !== -1;
      return '<div class="shop-card vault-card">' +
        '<div><span class="pill-badge pill-badge--gold">⏳ Weekly Vault · ' + vaultReset + '</span>' +
        '<h4 style="margin:0.35rem 0 0.2rem;">' + SHELL.escapeHtml(v.name) + '</h4>' +
        '<p style="margin:0;font-size:0.8rem;color:#78350f;">' + SHELL.escapeHtml(v.desc) + '</p></div>' +
        (owned
          ? '<span class="pill-badge pill-badge--accent">✓ Owned</span>'
          : st.coins >= v.cost
            ? '<button type="button" class="action-btn action-btn--primary" data-buy-vault="' + v.id + '">Claim (' + v.cost + 'c)</button>'
            : '<a class="action-btn" href="index.html">Need ' + pluralCoin(v.cost - st.coins) + ' &rarr; Pass 1 Skill Check</a>') +
      '</div>';
    }).join("");

    host.innerHTML =
      '<div class="card-panel" style="margin-bottom:1rem;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;">' +
        '<div style="display:flex;align-items:center;gap:0.85rem;">' +
          SHELL.renderArchetypeCrestSvg(st.archetype, 46) +
          '<div>' +
            '<span class="pill-badge pill-badge--accent">Scholar Mode Active</span>' +
            '<h1 style="margin:0.25rem 0 0.1rem;font-size:1.55rem;">' + SHELL.escapeHtml(st.studentDisplay) + ' · ' + SHELL.escapeHtml(prog.title) + '</h1>' +
            '<div style="font-size:0.86rem;color:var(--muted);">Lv. ' + prog.level + ' · ' + SHELL.escapeHtml(STATE.getTitleLabel(st.equippedTitle)) + ' · Study Streak: <strong>' + (st.streak.days || 0) + 'd (' + mult.toFixed(2).replace(/\.00$/, ".0") + 'x Coins)</strong></div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;">' +
          '<button type="button" class="action-btn action-btn--gold" id="sch-open-pass">Mastery Pass</button>' +
          '<a class="action-btn action-btn--primary" href="index.html">Continue Skills Hub &rarr;</a>' +
        '</div>' +
      '</div>' +

      '<h2 style="font-size:1.2rem;margin-bottom:0.6rem;">Skill Mastery by Grade</h2>' +
      '<div class="rings-grid">' +
        renderRingSvg("Grade 6", byGrade["6"][0], byGrade["6"][1], "#0d6e56") +
        renderRingSvg("Grade 8", byGrade["8"][0], byGrade["8"][1], "#b83d24") +
        renderRingSvg("Grade 9", byGrade["9"][0], byGrade["9"][1], "#244894") +
        renderRingSvg("Grades 11/12", byGrade["11-12"][0], byGrade["11-12"][1], "#b4690e") +
      '</div>' +

      '<h2 style="font-size:1.2rem;margin-bottom:0.6rem;">Mastery by Social Studies Domain</h2>' +
      '<div class="rings-grid">' +
        renderRingSvg("Civics", bySS.civics[0], bySS.civics[1], "#244894") +
        renderRingSvg("Economics", bySS.economics[0], bySS.economics[1], "#b4690e") +
        renderRingSvg("Geography", bySS.geography[0], bySS.geography[1], "#0d6e56") +
        renderRingSvg("History", bySS.history[0], bySS.history[1], "#b83d24") +
      '</div>' +

      '<div class="card-panel" style="margin-bottom:1rem;">' +
        '<h2 style="font-size:1.15rem;margin-bottom:0.5rem;">Earned Academic Badges &amp; Boss Relics</h2>' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;">' + badgesHtml + '</div>' +
      '</div>' +

      '<div class="card-panel" style="margin-bottom:1rem;">' +
        '<h2 style="font-size:1.15rem;margin-bottom:0.45rem;">Scholar Crest Shop &amp; Weekly Vault (Rotates in ' + vaultReset + ')</h2>' +
        '<div class="shop-grid">' + vaultHtml + crestHtml + '</div>' +
      '</div>' +

      '<div class="card-panel" id="scholar-bosses-host"></div>';

    host.querySelector("#sch-open-pass").addEventListener("click", SHELL.openMasteryPass);
    host.querySelectorAll("[data-equip-crest]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-equip-crest");
        STATE.updateState(function (s) { s.equippedCrest = id; });
      });
    });
    host.querySelectorAll("[data-buy-crest]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-buy-crest");
        var item = FP.SHOP_COSMETICS.crests.find(function (x) { return x.id === id; });
        if (!item) return;
        STATE.updateState(function (s) {
          if (s.coins < item.cost) return;
          s.coins -= item.cost;
          if (s.ownedCosmetics.crests.indexOf(id) === -1) s.ownedCosmetics.crests.push(id);
          s.equippedCrest = id;
        });
        if (JUICE) JUICE.playChime("celebrate");
      });
    });
    wireVaultButtons(host);
    renderBossesInto(host.querySelector("#scholar-bosses-host"), st);
  }

  /* ========================================================================
     4. VIEW C: 6-TAB PET ARENA, COZY FARM & TROPHY ROOM
     ======================================================================== */
  function getTrophyTabSummary() {
    if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.getSummary === "function") {
      return window.VCS_STATS_AWARDS.getSummary();
    }
    try {
      var raw = localStorage.getItem("vcs_stats_awards_v1");
      if (raw) {
        var p = JSON.parse(raw);
        var keys = Object.keys((p && p.awards) || {});
        return { unlocked: keys.length, total: 21, unclaimed: 0 };
      }
    } catch (e) { /* ignore */ }
    return { unlocked: 0, total: 21, unclaimed: 0 };
  }

  function renderArenaTabs(st) {
    var nav = document.getElementById("arena-tabs");
    if (!nav) return;
    var urg = STATE.getFarmUrgency(st);
    var trSum = getTrophyTabSummary();
    var currentTabId = isExpRoute ? "exp" : activeArenaTab;
    var tabs = [
      { id: "companion", label: "Companion", icon: SHELL.ICONS.pet },
      { id: "farm",      label: "My Farm",   icon: SHELL.ICONS.farm, pulse: urg.hasBadge },
      { id: "quests",    label: "Quests",    icon: SHELL.ICONS.quests },
      { id: "bosses",    label: "Bosses",    icon: SHELL.ICONS.boss },
      { id: "shop",      label: "Shop",      icon: SHELL.ICONS.shop },
      { id: "exp",       label: "Training Missions",  icon: SHELL.ICONS.exp },
      { id: "stats",     label: "Trophies",  icon: SHELL.ICONS.trophy, badge: trSum.unlocked + "/" + trSum.total, pulse: trSum.unclaimed > 0 }
    ];
    nav.innerHTML = tabs.map(function (t) {
      var isAct = currentTabId === t.id;
      return '<button type="button" class="arena-tab-btn' + (isAct ? " is-active" : "") + '" role="tab" aria-selected="' + isAct + '" data-arena-tab="' + t.id + '">' +
        t.icon + '<span>' + t.label + '</span>' +
        (t.badge ? '<span class="pill-badge pill-badge--gold" style="padding:0.06rem 0.36rem;font-size:0.68rem;">🏆 ' + t.badge + '</span>' : '') +
        (t.pulse ? '<span class="tab-pulse-dot" title="Reward or action ready!"></span>' : '') +
      '</button>';
    }).join("");

    if (!nav._arenaDelegated) {
      nav._arenaDelegated = true;
      nav.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("[data-arena-tab]") : null;
        if (!btn || !nav.contains(btn)) return;
        navigateToRoute(btn.getAttribute("data-arena-tab"), { history: "push" });
      });
    }
  }

  function renderStatsTab() {
    var host = document.getElementById("panel-stats");
    if (!host) return;
    if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.renderEmbedded === "function") {
      window.VCS_STATS_AWARDS.renderEmbedded(host, activeStatsSubTab);
    } else {
      host.innerHTML = '<div class="card-panel"><p style="margin:0;">Loading Stats &amp; 3D Trophy Room...</p></div>';
      setTimeout(function () {
        if (activeArenaTab === "stats" && window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.renderEmbedded === "function") {
          window.VCS_STATS_AWARDS.renderEmbedded(host, activeStatsSubTab);
        }
      }, 150);
    }
  }

  function renderActiveArenaPanel(st) {
    ["companion", "farm", "quests", "bosses", "shop", "stats"].forEach(function (t) {
      var el = document.getElementById("panel-" + t);
      if (el) el.hidden = t !== activeArenaTab;
    });
    if (activeArenaTab !== "farm") {
      stopMeadowLoop();
      unmountFarmAtmosphere();
    }

    if (activeArenaTab === "companion") renderCompanionTab(st);
    else if (activeArenaTab === "farm") renderFarmTab(st);
    else if (activeArenaTab === "quests") renderQuestsTab(st);
    else if (activeArenaTab === "bosses") renderBossesInto(document.getElementById("panel-bosses"), st);
    else if (activeArenaTab === "shop") renderShopTab(st);
    else if (activeArenaTab === "stats") renderStatsTab();
  }

  /* ------------------------------------------------------------------------
     TAB 1: COMPANION (SIDE-BY-SIDE LUMI + 2x2 REWARD DOCK FOR 1280x650 FIT)
     ------------------------------------------------------------------------ */
  function renderCompanionTab(st) {
    var host = document.getElementById("panel-companion");
    if (!host) return;
    var pet = STATE.getActivePet(st);
    var sp = FP.getSpecies(pet.species);
    var prog = STATE.getExplorerProgress(st);
    var branch = STATE.getDominantSkillColumn(st, SKILLS && SKILLS.skills);
    var branchObj = FP.EVOLUTION_BRANCHES[branch] || FP.EVOLUTION_BRANCHES.reading;
    var stage = getPetStage(st.xp || 0, pet.rarity);
    var beastMeta = window.VCS_BEASTS && window.VCS_BEASTS.getBeastMeta ? window.VCS_BEASTS.getBeastMeta(pet.species) : null;
    var genInfo = beastMeta && beastMeta.gens ? (beastMeta.gens[stage - 1] || beastMeta.gens[0]) : null;
    var rarityObj = FP.RARITY_TABLE.find(function (r) { return r.id === (pet.rarity || "common"); }) || FP.RARITY_TABLE[0];

    var care = pet.care || { hunger: 85, clean: 90, happiness: 90 };
    var careAlerts = [];
    if (care.hunger < 45) careAlerts.push("Hungry — tap Feed to restore energy!");
    if (care.clean < 45) careAlerts.push("Dusty & Messy (-10% Focus) — tap Wash below!");
    if (care.happiness < 45) careAlerts.push("Needs attention — tap Pet for a happiness boost!");

    var notes = st.discoveryNotes || [];
    var activeNote = notes.length
      ? notes[discoveryIdx % notes.length]
      : "Pass 2 Quick Checks on Skills Hub or 5 Training Missions answers to unlock quirky Vermont & History Discovery Notes!";

    var favCrop = FP.getCrop(sp.favoriteCrop);
    var pantryCount = Object.keys((st.farm && st.farm.pantry) || {}).reduce(function (a, k) { return a + (st.farm.pantry[k] || 0); }, 0);
    var hasFavCrop = Boolean(st.farm && st.farm.pantry && st.farm.pantry[sp.favoriteCrop] > 0);

    var inc = st.incubator || { eggId: null, warmth: 0, target: 5 };
    var ownedEggs = st.eggs || {};
    var eggKeysOwned = Object.keys(ownedEggs).filter(function (k) { return (ownedEggs[k] || 0) > 0; });

    var incHtml = "";
    if (inc.eggId) {
      var eggObj = FP.getEgg(inc.eggId);
      var ready = inc.warmth >= inc.target;
      incHtml =
        '<div class="incubator-box">' +
          ART.renderEggSvg(inc.eggId, ready ? 2 : 0, 76) +
          '<div style="flex:1;min-width:0;">' +
            '<strong>' + SHELL.escapeHtml(eggObj.name) + ' Incubating</strong>' +
            '<div style="font-size:0.8rem;color:var(--muted);margin:0.15rem 0 0.35rem;">Learning Warmth: <strong>' + inc.warmth + ' / ' + inc.target + '</strong> (Quick Check = +2 · EXP = +1)</div>' +
            '<div class="meter-track"><div class="meter-bar meter-bar--xp" style="width:' + Math.round((inc.warmth / inc.target) * 100) + '%"></div></div>' +
          '</div>' +
          (ready ? '<button type="button" class="action-btn action-btn--gold" id="comp-hatch-btn">Hatch Egg!</button>' : '') +
        '</div>';
    } else if (eggKeysOwned.length) {
      incHtml = '<p style="margin:0 0 0.55rem;font-size:0.84rem;color:var(--muted);">Place an owned Mystery Egg into the Incubator:</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;">' +
        eggKeysOwned.map(function (eid) {
          var eo = FP.getEgg(eid);
          return '<button type="button" class="action-btn action-btn--primary" data-place-egg="' + eid + '">Incubate ' + eo.name + ' (' + ownedEggs[eid] + ')</button>';
        }).join("") + '</div>';
    } else {
      incHtml = '<p style="margin:0 0 0.55rem;font-size:0.84rem;color:var(--muted);">Buy a Mystery Egg in the Shop or finish a 3-skill Constellation to earn a free Meadow Egg!</p>' +
        '<button type="button" class="action-btn action-btn--gold" id="go-shop-eggs">Browse Mystery Eggs &rarr;</button>';
    }

    var unlockedBosses = prog.level >= 3;
    var sanctuaryDeckHtml = window.VCS_BEASTS && typeof window.VCS_BEASTS.renderSanctuaryHtml === "function"
      ? window.VCS_BEASTS.renderSanctuaryHtml(st)
      : "";

    var petpediaHtml =
      '<div class="card-panel" style="background:#f5fbf8;border-color:#b9d7ca;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.4rem;margin-bottom:0.35rem;">' +
          '<h3 style="margin:0;font-size:1.02rem;">Evolution Path: Gen ' + stage + '/4</h3>' +
          '<span class="pill-badge pill-badge--accent" title="Grows automatically from your highest mastered Skills Hub column">' + branchObj.name + '</span>' +
        '</div>' +
        '<p style="margin:0 0 0.6rem;font-size:0.82rem;color:var(--muted);">' +
          (genInfo ? '<strong>' + SHELL.escapeHtml(genInfo.tier + ' · ' + genInfo.title) + '</strong> — ' + SHELL.escapeHtml(genInfo.desc) + ' ' : '') +
          'Advance at <strong>Lv. 4 (Gen 2)</strong>, <strong>Lv. 8 (Gen 3)</strong> &amp; <strong>Lv. 10 / Mythic (Astral)</strong>.' +
        '</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;">' +
          '<a class="action-btn action-btn--primary" href="index.html">Pass 1 Skill Check (+35 XP · +40c) &rarr;</a>' +
          '<button type="button" class="action-btn" id="comp-watch-evo-btn">' + (stage >= 2 ? 'Replay Evolution Cutscene' : 'Preview Gen 2 Evolution') + '</button>' +
        '</div>' +
      '</div>';

    var cardFxClass = pet.cosmetics && pet.cosmetics.cardFx && pet.cosmetics.cardFx !== "none" ? " fx-" + pet.cosmetics.cardFx : "";
    var heroSubtitle = beastMeta && genInfo
      ? beastMeta.archetype + ' · Gen ' + stage + ' ' + genInfo.tier + ' · ' + beastMeta.element
      : sp.name + ' · ' + sp.region + ' · Stage ' + stage;

    host.innerHTML =
      '<div class="companion-top-split">' +
        '<div class="hero-diorama hero-diorama--compact' + cardFxClass + '">' +
          '<div class="hero-top">' +
            '<div>' +
              '<h2 class="hero-name">' + SHELL.escapeHtml(pet.name) + '</h2>' +
              '<div class="hero-meta">' + SHELL.escapeHtml(heroSubtitle) + '</div>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:0.32rem;justify-content:flex-end;">' +
              '<span class="pill-badge" style="background:' + rarityObj.bg + ';color:' + rarityObj.color + ';" title="Companion rarity hatched from Mystery Eggs">' + rarityObj.label + '</span>' +
              '<span class="pill-badge pill-badge--accent" title="Explorer & Companion Level earned from verified skills and Training Missions">Lv. ' + prog.level + '</span>' +
            '</div>' +
          '</div>' +

          (careAlerts.length ? '<div class="care-alert-banner">' + SHELL.escapeHtml(careAlerts[0]) + '</div>' : '') +

          '<div class="hero-stage-art" id="hero-pet-tap" title="Tap your companion to pet them and ignite their burning eyes!">' +
            ART.renderCompanionSvg(pet.species, {
              size: 168,
              scenic: true,
              rarity: pet.rarity,
              stage: stage,
              branch: branch,
              headgear: pet.cosmetics && pet.cosmetics.headgear
            }) +
          '</div>' +

          '<div class="pet-speech-bubble">' +
            '<div><strong>' + SHELL.escapeHtml(pet.name) + ':</strong> ' + SHELL.escapeHtml(activeNote) + '</div>' +
            (notes.length > 1 ? '<button type="button" class="action-btn" id="next-note-btn" style="padding:0.2rem 0.55rem;font-size:0.72rem;min-height:30px;">Next Note</button>' : '') +
          '</div>' +

          '<div class="care-meters">' +
            '<div class="care-meter-box" title="Hunger: Keep full by feeding snacks or Favorite Farm Crops (+2x Happiness!)">' +
              '<div class="care-meter-head"><span>Hunger</span><span>' + care.hunger + '%</span></div>' +
              '<div class="meter-track"><div class="meter-bar meter-bar--hunger" style="width:' + care.hunger + '%"></div></div>' +
            '</div>' +
            '<div class="care-meter-box" title="Clean: Wash away dust to keep Focus sharp">' +
              '<div class="care-meter-head"><span>Clean</span><span>' + care.clean + '%</span></div>' +
              '<div class="meter-track"><div class="meter-bar meter-bar--clean" style="width:' + care.clean + '%"></div></div>' +
            '</div>' +
            '<div class="care-meter-box" title="Happiness: Grows when you pet, wash, and feed favorite treats">' +
              '<div class="care-meter-head"><span>Happiness</span><span>' + care.happiness + '%</span></div>' +
              '<div class="meter-track"><div class="meter-bar meter-bar--happy" style="width:' + care.happiness + '%"></div></div>' +
            '</div>' +
          '</div>' +

          '<div class="care-buttons">' +
            '<button type="button" class="action-btn action-btn--gold" id="care-feed-btn" title="' + (hasFavCrop ? "Feeds favorite " + favCrop.name + " for 2x Happiness & Bond!" : "Feed a farm crop or snack to boost Hunger") + '">' +
              (hasFavCrop ? "Feed " + favCrop.name + " (2x!)" : pantryCount > 0 ? "Feed Crop (" + pantryCount + ")" : "Feed Snack") +
            '</button>' +
            '<button type="button" class="action-btn action-btn--sky" id="care-wash-btn" title="Wash your companion clean">Wash</button>' +
            '<button type="button" class="action-btn action-btn--primary" id="care-pet-btn" title="Pet for instant Happiness and Bond">Pet</button>' +
          '</div>' +

          '<div>' +
            '<div style="display:flex;justify-content:space-between;font-size:0.75rem;font-weight:700;margin-bottom:0.2rem;">' +
              '<span>Lv. ' + prog.level + ' · ' + SHELL.escapeHtml(prog.title) + '</span>' +
              '<span>' + (prog.next ? prog.xpToNext + ' XP to Lv. ' + prog.next.level : 'MAX LEVEL') + '</span>' +
            '</div>' +
            '<div class="meter-track"><div class="meter-bar meter-bar--xp" style="width:' + prog.pct + '%"></div></div>' +
          '</div>' +
        '</div>' +

        '<div id="pa-arena-deck-host" class="companion-reward-dock"></div>' +
      '</div>' +

      '<div class="companion-lower-row">' +
        '<div class="card-panel">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">' +
            '<h3 style="margin:0;font-size:1.04rem;">Egg Incubator</h3>' +
            '<span class="pill-badge pill-badge--sky" title="Earned from verified skills and Training Missions">' + (st.waterDrops || 0) + ' Water Drops</span>' +
          '</div>' +
          incHtml +
        '</div>' +

        petpediaHtml +

        '<div class="card-panel">' +
          '<h3 style="margin:0 0 0.4rem;font-size:1.02rem;">Fastest Way to Grow</h3>' +
          '<p style="margin:0 0 0.65rem;font-size:0.83rem;color:var(--muted);">Quick Checks give <strong>+35 XP, +40 Coins, +2 Water Drops &amp; +2 Egg Warmth</strong> every time!</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;">' +
            '<a class="action-btn action-btn--primary" href="index.html">Go to Skills Hub &rarr;</a>' +
            '<a class="action-btn action-btn--gold" href="pets.html?tab=exp">Open Training Missions</a>' +
            (unlockedBosses ? '<button type="button" class="action-btn" id="comp-go-boss">Face Bosses</button>' : '') +
          '</div>' +
        '</div>' +
      '</div>' +
      sanctuaryDeckHtml;

    /* Wire Companion Care Actions */
    function doPet(triggerEl) {
      STATE.updateState(function (s) {
        var p = STATE.getActivePet(s);
        if (!p) return;
        p.care.happiness = Math.min(100, (p.care.happiness || 70) + 12);
        p.bond = (p.bond || 0) + 2;
        if (s.dailyQuests && s.dailyQuests.progress) {
          s.dailyQuests.progress.pet5 = Math.min(5, (s.dailyQuests.progress.pet5 || 0) + 1);
        }
      });
      if (JUICE) JUICE.reward(triggerEl, "♥ +Happiness & Bond!", "coral", 2);
    }

    host.querySelector("#care-pet-btn").addEventListener("click", function (ev) { doPet(ev.currentTarget); });
    host.querySelector("#hero-pet-tap").addEventListener("click", function (ev) { doPet(ev.currentTarget); });

    host.querySelector("#care-wash-btn").addEventListener("click", function (ev) {
      STATE.updateState(function (s) {
        var p = STATE.getActivePet(s);
        if (!p) return;
        p.care.clean = 100;
        p.care.happiness = Math.min(100, (p.care.happiness || 70) + 6);
        p.bond = (p.bond || 0) + 1;
      });
      if (JUICE) JUICE.reward(ev.currentTarget, "Sparkling Clean!", "cobalt", 1);
    });

    host.querySelector("#care-feed-btn").addEventListener("click", function (ev) {
      var usedFav = false;
      var fedName = "Trail Snack";
      STATE.updateState(function (s) {
        var p = STATE.getActivePet(s);
        if (!p) return;
        var spInfo = FP.getSpecies(p.species);
        var pantry = (s.farm && s.farm.pantry) || {};
        if (pantry[spInfo.favoriteCrop] > 0) {
          pantry[spInfo.favoriteCrop] -= 1;
          usedFav = true;
          fedName = FP.getCrop(spInfo.favoriteCrop).name;
        } else {
          var anyCrop = Object.keys(pantry).find(function (k) { return pantry[k] > 0; });
          if (anyCrop) {
            pantry[anyCrop] -= 1;
            fedName = FP.getCrop(anyCrop).name;
          }
        }
        p.care.hunger = Math.min(100, (p.care.hunger || 70) + (usedFav ? 35 : 22));
        p.care.happiness = Math.min(100, (p.care.happiness || 70) + (usedFav ? 24 : 10));
        p.bond = (p.bond || 0) + (usedFav ? 6 : 2);
      });
      if (JUICE) {
        if (usedFav) JUICE.celebrate(ev.currentTarget, "♥ Favorite " + fedName + "! 2x Happiness & Bond!");
        else JUICE.reward(ev.currentTarget, "Fed " + fedName + "!", "emerald", 1);
      }
      try {
        window.dispatchEvent(new CustomEvent("vcs:pet-fed", { detail: { fav: usedFav, food: fedName, anchorEl: ev.currentTarget } }));
      } catch (e) { /* ignore */ }
    });

    var nextNoteBtn = host.querySelector("#next-note-btn");
    if (nextNoteBtn) {
      nextNoteBtn.addEventListener("click", function () {
        discoveryIdx += 1;
        renderCompanionTab(STATE.getState());
      });
    }

    host.querySelectorAll("[data-place-egg]").forEach(function (b) {
      b.addEventListener("click", function () {
        var eid = b.getAttribute("data-place-egg");
        STATE.updateState(function (s) {
          if (!s.eggs || (s.eggs[eid] || 0) <= 0) return;
          s.eggs[eid] -= 1;
          s.incubator = { eggId: eid, warmth: 0, target: 5 };
        });
        if (JUICE) JUICE.playChime("open");
      });
    });

    var hatchBtn = host.querySelector("#comp-hatch-btn");
    if (hatchBtn) hatchBtn.addEventListener("click", openEggHatchModal);

    var switchToShop = function () {
      navigateToRoute("shop", { history: "push" });
    };

    var goEggsBtn = host.querySelector("#go-shop-eggs");
    if (goEggsBtn) goEggsBtn.addEventListener("click", switchToShop);

    var watchEvoBtn = host.querySelector("#comp-watch-evo-btn");
    if (watchEvoBtn && window.VCS_BEASTS && typeof window.VCS_BEASTS.playEvolutionCutscene === "function") {
      watchEvoBtn.addEventListener("click", function () {
        var toG = stage >= 2 ? stage : 2;
        var fromG = Math.max(1, toG - 1);
        window.VCS_BEASTS.playEvolutionCutscene({
          speciesId: pet.species,
          fromGen: fromG,
          toGen: toG,
          petName: pet.name,
          isPreview: stage < 2
        });
      });
    }

    var goBossBtn = host.querySelector("#comp-go-boss");
    if (goBossBtn) {
      goBossBtn.addEventListener("click", function () {
        navigateToRoute("bosses", { history: "push" });
      });
    }

    host.querySelectorAll("[data-switch-pet]").forEach(function (b) {
      b.addEventListener("click", function () {
        var pid = b.getAttribute("data-switch-pet");
        STATE.updateState(function (s) { s.activePetId = pid; });
      });
    });

    if (window.VCS_BEASTS && typeof window.VCS_BEASTS.bindSanctuaryEvents === "function") {
      window.VCS_BEASTS.bindSanctuaryEvents(host, switchToShop);
    }
  }

  /* 3-TAP CRACK-AND-HATCH MODAL WITH VISIBLE 5-TIER RARITY TABLE */
  function openEggHatchModal() {
    var st = STATE.getState();
    var inc = st.incubator;
    if (!inc || !inc.eggId || inc.warmth < inc.target) return;
    var eggObj = FP.getEgg(inc.eggId);
    var dlg = document.getElementById("egg-hatch-dialog");
    var body = document.getElementById("egg-hatch-body");
    var taps = 0;

    var oddsHtml = '<div class="rarity-odds-strip">' + FP.RARITY_TABLE.map(function (r) {
      return '<span class="rarity-odds-chip" style="background:' + r.bg + ';color:' + r.color + ';">' + r.label + ' ' + r.pct + '%</span>';
    }).join("") + '</div>';

    function renderTapStage() {
      body.innerHTML =
        '<div class="egg-hatch-stage">' +
          '<span class="pill-badge pill-badge--gold">Tap ' + (3 - taps) + ' more ' + (3 - taps === 1 ? "time" : "times") + ' to hatch!</span>' +
          '<h2 id="egg-hatch-title" style="margin:0.45rem 0 0.2rem;">' + SHELL.escapeHtml(eggObj.name) + ' Is Cracking!</h2>' +
          oddsHtml +
          '<div id="egg-tap-target" style="cursor:pointer;display:inline-block;margin:0.65rem 0;">' +
            ART.renderEggSvg(eggObj.id, taps, 130) +
          '</div>' +
          '<div><button type="button" class="action-btn action-btn--gold" id="egg-tap-btn">Tap Egg (' + taps + '/3)</button></div>' +
        '</div>';

      function handleTap() {
        taps += 1;
        var tgt = body.querySelector("#egg-tap-target");
        if (JUICE) JUICE.playChime("crack", { step: taps });
        if (taps < 3) {
          renderTapStage();
          var nextTgt = body.querySelector("#egg-tap-target");
          if (JUICE && nextTgt) JUICE.spawnBurst(nextTgt, 8 + taps * 4, "gold");
          return;
        }
        /* Final Crack -> Roll 5-Tier Rarity & Vermont Species! */
        var rarity = FP.rollRarity(Boolean(eggObj.rarityBoost));
        var spId = eggObj.pool[Math.floor(Math.random() * eggObj.pool.length)];
        var sp = FP.getSpecies(spId);

        STATE.updateState(function (s) {
          s.incubator = { eggId: null, warmth: 0, target: 5 };
          var existing = s.pets.find(function (p) { return p.species === spId; });
          if (existing) {
            var rankIdx = function (id) { return FP.RARITY_TABLE.findIndex(function (r) { return r.id === id; }); };
            if (rankIdx(rarity.id) > rankIdx(existing.rarity || "common")) existing.rarity = rarity.id;
            existing.bond = (existing.bond || 0) + 10;
            s.activePetId = existing.id;
          } else {
            var newPet = STATE.makeStarterPet(spId, sp.name);
            newPet.rarity = rarity.id;
            s.pets.push(newPet);
            s.activePetId = newPet.id;
          }
          if (!s.petpedia) s.petpedia = {};
          if (!s.petpedia[spId]) s.petpedia[spId] = { unlocked: true, rarities: [rarity.id] };
          else {
            s.petpedia[spId].unlocked = true;
            if (s.petpedia[spId].rarities.indexOf(rarity.id) === -1) s.petpedia[spId].rarities.push(rarity.id);
          }
        });

        if (JUICE) {
          JUICE.playChime("hatch");
          JUICE.spawnBurst(tgt, 28, rarity.id === "mythic" ? "mythic" : "gold");
        }

        body.innerHTML =
          '<div class="egg-hatch-stage">' +
            '<span class="pill-badge" style="background:' + rarity.bg + ';color:' + rarity.color + ';border:1.5px solid ' + rarity.color + ';">' + rarity.label.toUpperCase() + ' HATCH!</span>' +
            '<h2 style="margin:0.45rem 0 0.25rem;">' + SHELL.escapeHtml(sp.name) + ' Joined You!</h2>' +
            '<p style="margin:0 0 0.65rem;font-size:0.86rem;color:var(--muted);">' + SHELL.escapeHtml(sp.blurb) + ' (' + SHELL.escapeHtml(rarity.aura) + ')</p>' +
            ART.renderCompanionSvg(spId, { size: 175, rarity: rarity.id, scenic: true }) +
            '<div style="margin-top:0.85rem;"><button type="button" class="action-btn action-btn--primary" id="egg-done-btn">Awesome!</button></div>' +
          '</div>';
        body.querySelector("#egg-done-btn").addEventListener("click", function () { dlg.close(); });
      }

      body.querySelector("#egg-tap-target").addEventListener("click", handleTap);
      body.querySelector("#egg-tap-btn").addEventListener("click", handleTap);
    }

    renderTapStage();
    dlg.showModal();
  }

  /* ------------------------------------------------------------------------
     TAB 2: MY FARM (COZY PLOT + OPERANT CONDITIONING + ROAMING PET MEADOW)
     ------------------------------------------------------------------------ */
  function ensureUrgentBuyer(st) {
    var now = Date.now();
    if (st.farm && st.farm.urgentBuyer && st.farm.urgentBuyer.expiresAt > now) return st.farm.urgentBuyer;
    var crop = FP.CROPS[Math.floor(Math.random() * FP.CROPS.length)];
    var buyer = { cropId: crop.id, expiresAt: now + 20 * 60 * 1000 };
    STATE.updateState(function (s) { s.farm.urgentBuyer = buyer; });
    return buyer;
  }

  function markTilesFreshlyWatered(indices) {
    var exp = Date.now() + 1800;
    indices.forEach(function (idx) { freshWateredTiles[idx] = exp; });
    clearTimeout(freshWaterTimer);
    freshWaterTimer = setTimeout(function () {
      var now = Date.now();
      Object.keys(freshWateredTiles).forEach(function (k) {
        if (freshWateredTiles[k] <= now) delete freshWateredTiles[k];
      });
      document.querySelectorAll(".farm-tile--fresh-water").forEach(function (el) {
        var slot = parseInt(el.getAttribute("data-farm-tile"), 10);
        if (!freshWateredTiles[slot] || freshWateredTiles[slot] <= now) {
          el.classList.remove("farm-tile--fresh-water");
        }
      });
    }, 1850);
  }

  function getDiscoveredFavLabel(st, cropId) {
    var sp = FP.SPECIES.find(function (s) { return s.favoriteCrop === cropId; });
    if (!sp) return "";
    var unlocked = Boolean(st.petpedia && st.petpedia[sp.id] && st.petpedia[sp.id].unlocked);
    if (!unlocked) return "";
    var ownedPet = (st.pets || []).find(function (p) { return p.species === sp.id; });
    return (ownedPet ? ownedPet.name : sp.name) + "'s Fav";
  }

  function renderFarmTab(st) {
    var host = document.getElementById("panel-farm");
    if (!host) return;
    var now = Date.now();
    var farm = st.farm || STATE.createEmptyFarm();
    var unlockedCount = STATE.getUnlockedFarmPlotCount(st);
    var verifiedCount = Object.keys(st.verifiedSkills || {}).length;
    var hotCropId = STATE.getTodayHotCropId(FP.CROPS);
    var hotCrop = FP.getCrop(hotCropId);
    var urgent = (farm.urgentBuyer && farm.urgentBuyer.expiresAt > now) ? farm.urgentBuyer : ensureUrgentBuyer(st);
    var urgentCrop = FP.getCrop(urgent.cropId);
    var streakBonusPct = Math.min(75, (farm.sessionStreak || 0) * 15);
    var ownedUpgrades = farm.upgrades || [];
    var hasGreenhouse = ownedUpgrades.indexOf("greenhouse") !== -1;
    var skyMood = (farm.skyMood && ["day", "golden", "dusk"].indexOf(farm.skyMood) !== -1) ? farm.skyMood : "day";

    /* Determine visible tiles: show unlocked tiles + next overgrown wildflower blueprint right beside them! */
    var tilesToRender = unlockedCount === 4 ? 6 : 9;
    var tilesHtml = "";
    for (var i = 0; i < tilesToRender; i++) {
      if (i >= unlockedCount) {
        var reqSkills = unlockedCount === 4 ? 4 : 10;
        var needed = Math.max(1, reqSkills - verifiedCount);
        tilesHtml +=
          '<a class="farm-tile farm-tile--locked" data-slot="' + i + '" href="index.html" title="Verify skills on Skills Hub to clear and expand your garden plot">' +
            ART.renderLockedMeadowPatchSvg() +
            '<span class="farm-tile-pill">' +
              '<span class="farm-tile-name">' + reqSkills + ' Skills to Clear</span>' +
              '<span class="farm-tile-sub">Need ' + needed + ' more &rarr;</span>' +
            '</span>' +
          '</a>';
        continue;
      }

      var tile = farm.tiles[i] || { index: i, cropId: null, stage: 0 };
      var isFreshWater = Boolean(freshWateredTiles[i] && freshWateredTiles[i] > now);
      var waterCls = isFreshWater ? " farm-tile--fresh-water" : "";

      if (!tile.cropId || tile.stage <= 0) {
        tilesHtml +=
          '<button type="button" class="farm-tile farm-tile--empty' + waterCls + '" data-slot="' + i + '" data-farm-tile="' + i + '">' +
            ART.renderTilledSoilBedSvg(isFreshWater) +
            '<span class="farm-tile-pill">' +
              '<span class="farm-tile-name">Empty Soil</span>' +
              '<span class="farm-tile-sub">Tap to Plant</span>' +
            '</span>' +
          '</button>';
      } else {
        var crop = FP.getCrop(tile.cropId);
        var wilting = STATE.isTileWilting(tile);
        var cls = tile.stage >= 3 ? "farm-tile--ripe" : wilting ? "farm-tile--wilting" : tile.stage === 2 ? "farm-tile--stage2" : "";
        var sub = tile.stage >= 3
          ? "Ready! Tap to Harvest"
          : wilting
            ? "Parched! 1 Drop revives"
            : tile.stage === 2
              ? "1 Drop from Ripe!"
              : "Stage 1/3 · Water me";
        tilesHtml +=
          '<button type="button" class="farm-tile ' + cls + waterCls + '" data-slot="' + i + '" data-farm-tile="' + i + '">' +
            ART.renderCropSvg(tile.cropId, tile.stage, wilting) +
            '<span class="farm-tile-pill">' +
              '<span class="farm-tile-name">' + SHELL.escapeHtml(crop.name) + '</span>' +
              '<span class="farm-tile-sub">' + sub + '</span>' +
            '</span>' +
          '</button>';
      }
    }

    /* Seed picker popover if an empty tile is selected */
    var seedPickerHtml = "";
    if (plantingTileIndex !== null) {
      var ownedSeedBtns = FP.CROPS.filter(function (c) { return (farm.seeds[c.id] || 0) > 0; }).map(function (c) {
        return '<button type="button" class="action-btn action-btn--primary" data-plant-seed="' + c.id + '">' +
          ART.renderCropSvg(c.id, 3, false, 24) +
          '<span>' + SHELL.escapeHtml(c.name) + ' (' + farm.seeds[c.id] + ')</span>' +
        '</button>';
      }).join("");
      seedPickerHtml =
        '<div class="seed-picker-bar">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.45rem;">' +
            '<strong>Plant a Seed in Tile #' + (plantingTileIndex + 1) + '</strong>' +
            '<button type="button" class="text-action" id="cancel-plant-btn">Cancel</button>' +
          '</div>' +
          (ownedSeedBtns
            ? '<div style="display:flex;flex-wrap:wrap;gap:0.4rem;">' + ownedSeedBtns + '</div>'
            : '<p style="margin:0;font-size:0.82rem;color:var(--muted);">You have 0 seeds left — buy fresh seeds in the Market Stall below!</p>') +
        '</div>';
    }

    /* Active Land Upgrades Badges */
    var upgradeBadges = ownedUpgrades.map(function (uid) {
      var u = FP.LAND_UPGRADES.find(function (x) { return x.id === uid; });
      return u ? '<span class="pill-badge pill-badge--accent">✓ ' + SHELL.escapeHtml(u.name) + '</span>' : '';
    }).join("");

    /* Living Roaming Pet Meadow (up to 3 unlocked pets + 2 subtle ground prop rings) */
    var roamingPets = (st.pets || []).slice(0, 3);
    var placedProps = (farm.placedProps || []).slice(0, 2);
    var propRingsHtml = [0, 1].map(function (slotIdx) {
      var pid = placedProps[slotIdx];
      return '<div class="meadow-prop-ring meadow-prop-ring--' + slotIdx + (pid ? " is-filled" : "") + '">' +
        (pid
          ? '<div class="meadow-prop-slot" title="Placed Meadow Prop">' + ART.renderPropSvg(pid) + '</div>'
          : '<span class="meadow-prop-ring-hint">Prop Slot ' + (slotIdx + 1) + '</span>') +
      '</div>';
    }).join("");

    var petsInMeadowHtml = roamingPets.map(function (p, idx) {
      var prev = meadowPositions[p.id];
      var pos = prev || { x: 14 + idx * 28, y: 24 + (idx % 2) * 24, facing: idx % 2 === 0 ? "right" : "left" };
      if (!pos.facing) pos.facing = "right";
      meadowPositions[p.id] = pos;
      return '<button type="button" class="roaming-pet" data-meadow-pet="' + p.id + '" data-facing="' + pos.facing + '" style="left:' + pos.x + '%;top:' + pos.y + '%;">' +
        '<span class="roaming-pet-stage">' +
          '<span class="roaming-pet-bob"><span class="roaming-pet-sprite">' +
            ART.renderCompanionSvg(p.species, { size: 74, rarity: p.rarity, noShadow: true }) +
          '</span></span>' +
          '<span class="roaming-pet-shadow" aria-hidden="true"></span>' +
        '</span>' +
        '<span class="roaming-pet-label">' + SHELL.escapeHtml(p.name) + '</span>' +
      '</button>';
    }).join("");

    var meadowPopoverHtml = "";
    if (selectedMeadowPetId) {
      var mPet = roamingPets.find(function (x) { return x.id === selectedMeadowPetId; });
      if (mPet) {
        var mp = meadowPositions[mPet.id] || { x: 48, y: 40 };
        meadowPopoverHtml =
          '<div class="pet-interact-popover" style="left:' + Math.max(26, Math.min(74, mp.x + 12)) + '%;top:' + Math.max(22, mp.y) + '%;">' +
            '<button type="button" class="pet-interact-btn" data-mp-act="pet">♥ Pet</button>' +
            '<button type="button" class="pet-interact-btn" data-mp-act="treat">🍓 Treat</button>' +
            '<button type="button" class="pet-interact-btn" data-mp-act="play">🎾 Play</button>' +
          '</div>';
      }
    }

    var activePropText = placedProps.length && roamingPets.length
      ? roamingPets[0].name + " loves " + (FP.FARM_PROPS.find(function (x) { return x.id === placedProps[0]; }) || FP.FARM_PROPS[0]).idleText + "!"
      : "Tap a companion to interact or place props on the meadow rings!";

    /* Prompt 25: Visual Market Stall (Crop Icons, Corner Ribbons, Compact Scannable Chips) */
    var urgentActive = Boolean(urgent && urgent.expiresAt > now);
    var marketBodyHtml = "";
    if (activeMarketTab === "buy") {
      marketBodyHtml = '<div class="market-grid">' + FP.CROPS.map(function (c) {
        var owned = farm.seeds[c.id] || 0;
        var canBuy = st.coins >= c.seedCost;
        var isHot = c.id === hotCropId;
        var isUrg = urgentActive && c.id === urgent.cropId;
        var cardCls = "market-item" + (isUrg ? " market-item--urgent" : isHot ? " market-item--hot" : "");
        var ribbons = (isUrg || isHot)
          ? '<div class="market-ribbons">' +
              (isHot ? '<span class="market-ribbon market-ribbon--hot">🔥 +50% Hot</span>' : '') +
              (isUrg ? '<span class="market-ribbon market-ribbon--urgent">⚡ +100% Urgent</span>' : '') +
            '</div>'
          : '';
        var favLabel = getDiscoveredFavLabel(st, c.id);
        return '<div class="' + cardCls + '">' +
          ribbons +
          '<div>' +
            '<div class="market-item-head">' +
              '<div class="market-crop-icon">' + ART.renderCropSvg(c.id, 3, false, 44) + '</div>' +
              '<div style="flex:1;min-width:0;">' +
                '<strong style="display:block;line-height:1.2;">' + SHELL.escapeHtml(c.name) + '</strong>' +
                '<span style="font-size:0.74rem;color:var(--muted);">Owned Seeds: <strong>' + owned + '</strong></span>' +
              '</div>' +
            '</div>' +
            '<div class="seed-meta-chips">' +
              '<span class="seed-chip seed-chip--drop" title="Takes 2 Water Drops from planted seed to ripe harvest">💧 2 Drops</span>' +
              '<span class="seed-chip" title="Base selling value before Hot Crop, Urgent Buyer, or Streak bonuses">Sells ~' + c.sellPrice + 'c</span>' +
              (favLabel ? '<span class="seed-chip seed-chip--fav" title="Feeding this crop grants 2x Happiness & Bond!">♥ ' + SHELL.escapeHtml(favLabel) + '</span>' : '') +
            '</div>' +
          '</div>' +
          (canBuy
            ? '<button type="button" class="action-btn action-btn--gold" data-buy-seed="' + c.id + '">Buy Seed (' + c.seedCost + 'c)</button>'
            : '<a class="action-btn" href="index.html">Need ' + (c.seedCost - st.coins) + 'c &rarr; Pass 1 Skill Check</a>') +
        '</div>';
      }).join("") + '</div>';
    } else {
      var pantryKeys = Object.keys(farm.pantry || {}).filter(function (k) { return (farm.pantry[k] || 0) > 0; });
      if (!pantryKeys.length) {
        marketBodyHtml = '<p style="margin:0.75rem 0 0;font-size:0.86rem;color:var(--muted);">Your Pantry Basket is empty! Water planted crops with Water Drops to harvest ripe produce.</p>';
      } else {
        marketBodyHtml = '<div class="market-grid">' + pantryKeys.map(function (cid) {
          var crop = FP.getCrop(cid);
          var qty = farm.pantry[cid];
          var isHot = cid === hotCropId;
          var isUrg = urgentActive && cid === urgent.cropId;
          var mult = 1 + (isHot ? 0.5 : 0) + (isUrg ? 1.0 : 0) + (streakBonusPct / 100) + (hasGreenhouse ? 0.1 : 0);
          var unitPrice = Math.round(crop.sellPrice * mult);
          var activePet = STATE.getActivePet(st);
          var isFav = activePet && FP.getSpecies(activePet.species).favoriteCrop === cid;
          var favLabel = getDiscoveredFavLabel(st, cid);
          var cardCls = "market-item" + (isUrg ? " market-item--urgent" : isHot ? " market-item--hot" : "");
          var ribbons = (isUrg || isHot)
            ? '<div class="market-ribbons">' +
                (isHot ? '<span class="market-ribbon market-ribbon--hot">🔥 +50% Hot</span>' : '') +
                (isUrg ? '<span class="market-ribbon market-ribbon--urgent">⚡ +100% Urgent</span>' : '') +
              '</div>'
            : '';
          return '<div class="' + cardCls + '">' +
            ribbons +
            '<div>' +
              '<div class="market-item-head">' +
                '<div class="market-crop-icon">' + ART.renderCropSvg(cid, 3, false, 44) + '</div>' +
                '<div style="flex:1;min-width:0;">' +
                  '<strong style="display:block;line-height:1.2;">' + SHELL.escapeHtml(crop.name) + ' &times;' + qty + '</strong>' +
                  '<div style="font-size:0.78rem;color:var(--muted);margin-top:0.12rem;">Value: <strong>' + unitPrice + ' Coins</strong> each</div>' +
                '</div>' +
              '</div>' +
              (favLabel ? '<div class="seed-meta-chips"><span class="seed-chip seed-chip--fav">♥ ' + SHELL.escapeHtml(favLabel) + '</span></div>' : '') +
            '</div>' +
            '<div style="display:flex;gap:0.4rem;">' +
              '<button type="button" class="action-btn action-btn--gold" style="flex:1;" data-sell-crop="' + cid + '">Sell 1 (+' + unitPrice + 'c)</button>' +
              '<button type="button" class="action-btn action-btn--primary" data-feed-pantry="' + cid + '">' + (isFav ? "Feed 2x!" : "Feed Pet") + '</button>' +
            '</div>' +
          '</div>';
        }).join("") + '</div>';
      }
    }

    var remUrgentMs = Math.max(0, urgent.expiresAt - now);
    var urgMin = String(Math.floor(remUrgentMs / 60000)).padStart(2, "0");
    var urgSec = String(Math.floor((remUrgentMs % 60000) / 1000)).padStart(2, "0");
    var urgPct = Math.max(0, Math.min(100, (remUrgentMs / (20 * 60 * 1000)) * 100)).toFixed(1);

    host.innerHTML =
      '<div class="farm-header-bar">' +
        '<div>' +
          '<h2 style="margin:0;font-size:1.35rem;">VCS Cozy Farm &amp; Meadow</h2>' +
          '<div style="font-size:0.83rem;color:var(--muted);">Earn Water Drops from Quick Checks (+2) &amp; Training Missions (+1) to grow and harvest!</div>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;">' +
          '<span class="pill-badge pill-badge--sky" title="Sun & Water Drops earned from quizzes">' + SHELL.ICONS.drop + ' <strong>' + (st.waterDrops || 0) + ' Drops</strong></span>' +
          (streakBonusPct > 0 ? '<span class="pill-badge pill-badge--gold">Harvest Streak +' + streakBonusPct + '%</span>' : '') +
          '<button type="button" class="action-btn action-btn--sky" id="farm-water-all-btn">💧 Water All Crops</button>' +
        '</div>' +
      '</div>' +

      '<div id="farm-bridge-alert" hidden class="care-alert-banner" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;"></div>' +

      /* PROMPT 22-25: UNIFIED FULL-WIDTH 2.5D VERMONT MEADOW PANORAMA */
      '<section class="farm-panorama" id="farm-panorama" data-sky-mood="' + skyMood + '" aria-label="Vermont Cozy Farm and Meadow Panorama">' +
        ART.renderPanoramaBackdropSvg(ownedUpgrades, skyMood) +

        /* Top-Right Unobtrusive Sky-Mood Selector Pill */
        '<div class="farm-sky-toggle" role="group" aria-label="Sky lighting mood">' +
          '<button type="button" class="farm-sky-btn' + (skyMood === "day" ? " is-active" : "") + '" data-set-sky="day" aria-pressed="' + (skyMood === "day") + '">☀️ <span class="sky-label-full">Beautiful </span>Day</button>' +
          '<button type="button" class="farm-sky-btn' + (skyMood === "golden" ? " is-active" : "") + '" data-set-sky="golden" aria-pressed="' + (skyMood === "golden") + '">🌅 <span class="sky-label-full">Golden </span>Hour</button>' +
          '<button type="button" class="farm-sky-btn' + (skyMood === "dusk" ? " is-active" : "") + '" data-set-sky="dusk" aria-pressed="' + (skyMood === "dusk") + '">✨ <span class="sky-label-full">Firefly </span>Dusk</button>' +
        '</div>' +

        /* Integrated Left-to-Right Playable Layout sitting on the meadow ground plane */
        '<div class="farm-panorama-stage">' +
          /* LEFT: Illustrated Cedar Raised-Bed Timber Frame (+ optional Arched Mini Greenhouse) */
          '<div class="farm-raised-bed' + (hasGreenhouse ? " has-greenhouse" : "") + '">' +
            '<span class="bed-post bed-post--tl" aria-hidden="true"></span>' +
            '<span class="bed-post bed-post--tr" aria-hidden="true"></span>' +
            '<span class="bed-post bed-post--bl" aria-hidden="true"></span>' +
            '<span class="bed-post bed-post--br" aria-hidden="true"></span>' +
            (hasGreenhouse ? ART.renderGreenhouseArchSvg() : '') +
            '<div class="farm-bed-inner">' +
              '<div class="farm-bed-header">' +
                '<span class="farm-bed-title">Garden Beds (' + unlockedCount + ' Active)</span>' +
                '<span class="farm-bed-odds" title="Bonus Harvest Odds: 72% Normal, 16% Giant 2x, 9% Golden 3x, 3% Mythic 5x">Bonus Harvest up to 5&times;!</span>' +
              '</div>' +
              (upgradeBadges ? '<div class="farm-upgrades-badges">' + upgradeBadges + '</div>' : '') +
              '<div class="farm-tiles-grid' + (unlockedCount === 4 ? " farm-tiles-grid--starter" : "") + '">' + tilesHtml + '</div>' +
              seedPickerHtml +
            '</div>' +
          '</div>' +

          /* RIGHT: Seamless Roaming Pet Meadow (Zero Dividing Box!) */
          '<div class="farm-meadow-zone">' +
            '<div class="farm-meadow-hud">' +
              '<span class="pill-badge pill-badge--accent">' + roamingPets.length + ' Playing</span>' +
              '<span>' + SHELL.escapeHtml(activePropText) + '</span>' +
            '</div>' +
            '<div class="meadow-open-stage" id="meadow-stage">' +
              propRingsHtml +
              petsInMeadowHtml +
              meadowPopoverHtml +
            '</div>' +
            '<div class="meadow-prop-tray">' +
              '<strong>Meadow Props (' + placedProps.length + '/2):</strong>' +
              (farm.ownedProps || ["hammock"]).map(function (pid) {
                var pObj = FP.FARM_PROPS.find(function (x) { return x.id === pid; }) || { name: pid };
                var placed = placedProps.indexOf(pid) !== -1;
                return '<button type="button" class="action-btn' + (placed ? " action-btn--primary" : "") + '" style="min-height:44px;padding:0.2rem 0.65rem;font-size:0.75rem;" data-toggle-prop="' + pid + '">' + (placed ? "✓ " : "+ ") + SHELL.escapeHtml(pObj.name) + '</button>';
              }).join("") +
            '</div>' +
          '</div>' +
        '</div>' +

        /* Transparent HiDPI Canvas Layer for Wind, Leaves, Pollen/Fireflies, Butterflies & Interactive FX */
        '<canvas class="farm-atmosphere-canvas" aria-hidden="true"></canvas>' +
      '</section>' +

      /* Rustic Wooden-Rail Divider */
      '<div class="farm-rail-divider" aria-hidden="true">' +
        '<span class="farm-rail-line"></span>' +
        '<span class="farm-rail-badge">Vermont Farmstand &amp; Land Upgrades</span>' +
        '<span class="farm-rail-line"></span>' +
      '</div>' +

      /* Visual Market Stall Bar */
      '<div class="card-panel" style="margin-bottom:1rem;">' +
        '<div class="market-banners">' +
          '<div class="market-banner market-banner--hot">' +
            '<div class="market-banner-icon">' + ART.renderCropSvg(hotCropId, 3, false, 40) + '</div>' +
            '<div class="market-banner-body">🔥 Today\'s Hot Crop (+50% Coins): <strong>' + SHELL.escapeHtml(hotCrop.name) + '</strong></div>' +
          '</div>' +
          '<div class="market-banner market-banner--urgent">' +
            '<div class="market-banner-icon">' + ART.renderCropSvg(urgent.cropId, 3, false, 40) + '</div>' +
            '<div class="market-banner-body">' +
              '<div>⚡ Urgent Buyer (+100% Coins): <strong>' + SHELL.escapeHtml(urgentCrop.name) + '</strong> — <span id="urgent-buyer-clock">' + urgMin + ':' + urgSec + '</span> left!</div>' +
              '<div class="urgent-bar-track"><div class="urgent-bar-fill" id="urgent-buyer-bar" style="width:' + urgPct + '%"></div></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:0.45rem;">' +
          '<button type="button" class="action-btn' + (activeMarketTab === "buy" ? " action-btn--primary" : "") + '" id="mkt-tab-buy">Buy Seeds</button>' +
          '<button type="button" class="action-btn' + (activeMarketTab === "sell" ? " action-btn--primary" : "") + '" id="mkt-tab-sell">Sell Harvest &amp; Pantry</button>' +
        '</div>' +
        marketBodyHtml +
      '</div>' +

      /* Visual Farm Land Upgrades Showcase with Illustrated Thumbnails */
      '<div class="card-panel">' +
        '<h3 style="margin:0 0 0.55rem;font-size:1.06rem;">Farm Land Upgrades</h3>' +
        '<div class="shop-grid">' + FP.LAND_UPGRADES.map(function (u) {
          var owned = ownedUpgrades.indexOf(u.id) !== -1;
          var locked = verifiedCount < u.minSkills;
          return '<div class="shop-card">' +
            '<div class="upgrade-card-head">' +
              '<div class="upgrade-thumb">' + ART.renderUpgradeIconSvg(u.id, 54) + '</div>' +
              '<div style="flex:1;min-width:0;">' +
                '<strong>' + SHELL.escapeHtml(u.name) + '</strong>' +
                '<p style="margin:0.18rem 0 0;font-size:0.78rem;color:var(--muted);">' + SHELL.escapeHtml(u.desc) + '</p>' +
              '</div>' +
            '</div>' +
            (owned
              ? '<span class="pill-badge pill-badge--accent">✓ Built on Farm</span>'
              : locked
                ? '<a class="action-btn" href="index.html">Verify ' + pluralSkill(u.minSkills - verifiedCount) + ' &rarr;</a>'
                : st.coins >= u.cost
                  ? '<button type="button" class="action-btn action-btn--gold" data-buy-upgrade="' + u.id + '">Build (' + u.cost + 'c)</button>'
                  : '<a class="action-btn" href="index.html">Need ' + (u.cost - st.coins) + 'c &rarr; Pass 1 Skill Check</a>') +
          '</div>';
        }).join("") + '</div>' +
      '</div>';

    wireFarmHandlers(host);
    var panEl = host.querySelector("#farm-panorama");
    if (window.FarmFX && panEl) {
      window.FarmFX.mount(panEl, skyMood);
    }
    startMeadowLoop();
    startUrgentClock();
  }

  function wireFarmHandlers(host) {
    /* Sky-Mood Lighting Toggle (Beautiful Day / Golden Hour / Firefly Dusk) */
    host.querySelectorAll("[data-set-sky]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var nextMood = btn.getAttribute("data-set-sky");
        if (window.FarmFX) window.FarmFX.setSkyMood(nextMood);
        STATE.updateState(function (s) {
          if (!s.farm) s.farm = STATE.createEmptyFarm();
          s.farm.skyMood = nextMood;
        });
      });
    });

    /* Water All Crops + Zeigarnik Action Bridge + Canvas Water Droplets & Splash Rings */
    host.querySelector("#farm-water-all-btn").addEventListener("click", function (ev) {
      var st = STATE.getState();
      var unlocked = STATE.getUnlockedFarmPlotCount(st);
      var growable = [];
      for (var i = 0; i < unlocked; i++) {
        var t = st.farm.tiles[i];
        if (t && t.cropId && t.stage > 0 && t.stage < 3) growable.push(t);
      }
      if (!growable.length) {
        if (JUICE) JUICE.showBanner("Nothing Needs Water", "Plant seeds on empty soil tiles first, or harvest your ripe crops!", "emerald");
        return;
      }
      if ((st.waterDrops || 0) <= 0) {
        var near = growable.find(function (t) { return t.stage === 2; }) || growable[0];
        var cname = FP.getCrop(near.cropId).name;
        var alertEl = host.querySelector("#farm-bridge-alert");
        alertEl.hidden = false;
        alertEl.innerHTML =
          '<span>Your <strong>' + SHELL.escapeHtml(cname) + '</strong> is ' + (3 - near.stage) + ' Drop from ripe! Pass 1 Quick Check to earn +2 Water Drops!</span>' +
          '<a class="action-btn action-btn--primary" href="index.html">Pass 1 Quick Check &rarr;</a>';
        if (JUICE) JUICE.gentleMiss(ev.currentTarget);
        return;
      }

      /* Fire canvas droplet arcs onto every tile about to receive water */
      var wateredIndices = [];
      var dropsLeft = st.waterDrops || 0;
      for (var k = 0; k < unlocked && dropsLeft > 0; k++) {
        var tk = st.farm.tiles[k];
        if (tk && tk.cropId && tk.stage > 0 && tk.stage < 3) {
          wateredIndices.push(k);
          dropsLeft -= 1;
          var tileEl = host.querySelector('[data-farm-tile="' + k + '"]');
          if (window.FarmFX && tileEl) window.FarmFX.waterTile(tileEl);
        }
      }
      markTilesFreshlyWatered(wateredIndices);

      var watered = 0;
      STATE.updateState(function (s) {
        var uCount = STATE.getUnlockedFarmPlotCount(s);
        for (var j = 0; j < uCount; j++) {
          var tl = s.farm.tiles[j];
          if (tl && tl.cropId && tl.stage > 0 && tl.stage < 3 && s.waterDrops > 0) {
            s.waterDrops -= 1;
            tl.stage = Math.min(3, tl.stage + 1);
            tl.lastWateredAt = Date.now();
            watered += 1;
          }
        }
      });
      if (JUICE && watered > 0) {
        JUICE.playChime("water");
        JUICE.spawnBurst(ev.currentTarget, 14, "farm");
        JUICE.floatBadge(ev.currentTarget, "Watered " + watered + (watered === 1 ? " crop!" : " crops!"), "cobalt");
      }
    });

    /* Click tile: Plant empty, Water growing, or Harvest ripe with VR Crit Jackpot! */
    host.querySelectorAll("[data-farm-tile]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-farm-tile"), 10);
        var st = STATE.getState();
        var tile = st.farm.tiles[idx];

        if (!tile.cropId || tile.stage <= 0) {
          plantingTileIndex = idx;
          renderFarmTab(st);
          return;
        }
        if (tile.stage < 3) {
          if ((st.waterDrops || 0) <= 0) {
            var cname = FP.getCrop(tile.cropId).name;
            var alertEl = host.querySelector("#farm-bridge-alert");
            alertEl.hidden = false;
            alertEl.innerHTML =
              '<span>Your <strong>' + SHELL.escapeHtml(cname) + '</strong> needs 1 Water Drop! Pass 1 Quick Check (+2 Drops) →</span>' +
              '<a class="action-btn action-btn--primary" href="index.html">Go to Skills Hub &rarr;</a>';
            return;
          }
          if (window.FarmFX) window.FarmFX.waterTile(btn);
          markTilesFreshlyWatered([idx]);
          STATE.updateState(function (s) {
            s.waterDrops -= 1;
            s.farm.tiles[idx].stage = Math.min(3, s.farm.tiles[idx].stage + 1);
            s.farm.tiles[idx].lastWateredAt = Date.now();
          });
          if (JUICE) {
            JUICE.playChime("water");
            JUICE.floatBadge(btn, "Grew +1 Stage!", "cobalt");
          }
          return;
        }

        /* Stage 3 -> Harvest with 400ms suspense shimmer & Variable-Ratio Crit Roll! */
        if (btn.dataset.harvesting === "1") return;
        btn.dataset.harvesting = "1";
        var cropObj = FP.getCrop(tile.cropId);
        var crit = FP.rollHarvestCrit();
        var doHarvest = function () {
          if (window.FarmFX) window.FarmFX.harvestBurst(btn, crit.id);
          var bonusCoins = crit.mult > 1 ? Math.round(cropObj.sellPrice * (crit.mult - 1)) : 0;
          STATE.updateState(function (s) {
            var cid = s.farm.tiles[idx].cropId;
            if (!cid) return;
            s.farm.tiles[idx] = { index: idx, cropId: null, stage: 0, plantedAt: 0, lastWateredAt: 0 };
            s.farm.pantry[cid] = (s.farm.pantry[cid] || 0) + 1;
            s.farm.harvestCount = (s.farm.harvestCount || 0) + 1;
            if (bonusCoins > 0) s.coins += bonusCoins;
            if (crit.bonusSeed) s.farm.seeds.starfruit = (s.farm.seeds.starfruit || 0) + 1;
            if (s.dailyQuests && s.dailyQuests.progress) {
              s.dailyQuests.progress.harvest1 = Math.min(1, (s.dailyQuests.progress.harvest1 || 0) + 1);
            }
          });
          if (JUICE) {
            JUICE.playChime(crit.mult >= 3 ? "mythic" : Math.min(6, (st.farm.harvestCount || 0) + 1));
            JUICE.spawnBurst(btn, crit.mult >= 3 ? 26 : 14, crit.mult >= 3 ? "mythic" : "farm");
            JUICE.floatBadge(btn, crit.label + (bonusCoins ? " (+" + bonusCoins + "c!)" : " (+1 Pantry)"), crit.tone);
          }
          try {
            window.dispatchEvent(new CustomEvent("vcs:farm-harvest", { detail: { crit: crit, cropId: tile.cropId, anchorEl: btn } }));
          } catch (e) { /* ignore */ }
        };

        if (JUICE && !JUICE.isQuietMotion()) {
          btn.classList.add("vcs-wobble-600");
          setTimeout(doHarvest, 400);
        } else {
          doHarvest();
        }
      });
    });

    var cancelPlant = host.querySelector("#cancel-plant-btn");
    if (cancelPlant) {
      cancelPlant.addEventListener("click", function () {
        plantingTileIndex = null;
        renderFarmTab(STATE.getState());
      });
    }

    host.querySelectorAll("[data-plant-seed]").forEach(function (b) {
      b.addEventListener("click", function () {
        var cid = b.getAttribute("data-plant-seed");
        var idx = plantingTileIndex;
        plantingTileIndex = null;
        STATE.updateState(function (s) {
          if ((s.farm.seeds[cid] || 0) <= 0) return;
          s.farm.seeds[cid] -= 1;
          s.farm.tiles[idx] = { index: idx, cropId: cid, stage: 1, plantedAt: Date.now(), lastWateredAt: Date.now() };
        });
        if (JUICE) JUICE.playChime("plant");
      });
    });

    /* Roaming Meadow Pet Tap & 3-Icon Popover + Canvas Hearts */
    host.querySelectorAll("[data-meadow-pet]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var pid = b.getAttribute("data-meadow-pet");
        if (window.FarmFX) window.FarmFX.petHearts(b);
        selectedMeadowPetId = selectedMeadowPetId === pid ? null : pid;
        renderFarmTab(STATE.getState());
      });
    });

    host.querySelectorAll("[data-mp-act]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        var act = b.getAttribute("data-mp-act");
        var pid = selectedMeadowPetId;
        var petBtn = host.querySelector('[data-meadow-pet="' + pid + '"]');
        selectedMeadowPetId = null;
        if (act === "pet") {
          if (window.FarmFX) window.FarmFX.petHearts(petBtn || ev.currentTarget);
          STATE.updateState(function (s) {
            var p = s.pets.find(function (x) { return x.id === pid; });
            if (p) { p.bond = (p.bond || 0) + 2; p.care.happiness = Math.min(100, (p.care.happiness || 70) + 10); }
          });
          if (JUICE) JUICE.reward(ev.currentTarget, "♥ Happy Jump! +Bond", "coral", 2);
        } else if (act === "treat") {
          var stNow = STATE.getState();
          var pObj = stNow.pets.find(function (x) { return x.id === pid; });
          var pantry = (stNow.farm && stNow.farm.pantry) || {};
          var favId = pObj && FP.getSpecies(pObj.species).favoriteCrop;
          var chosen = (favId && pantry[favId] > 0) ? favId : Object.keys(pantry).find(function (k) { return pantry[k] > 0; });
          if (!chosen) {
            if (JUICE) JUICE.showBanner("Pantry Empty", "Harvest a crop first to toss a treat to your roaming companion!", "gold");
            renderFarmTab(stNow);
            return;
          }
          if (window.FarmFX) window.FarmFX.petHearts(petBtn || ev.currentTarget);
          var isFav = chosen === favId;
          STATE.updateState(function (s) {
            s.farm.pantry[chosen] -= 1;
            var p = s.pets.find(function (x) { return x.id === pid; });
            if (p) {
              p.care.hunger = Math.min(100, (p.care.hunger || 70) + (isFav ? 35 : 20));
              p.care.happiness = Math.min(100, (p.care.happiness || 70) + (isFav ? 25 : 12));
              p.bond = (p.bond || 0) + (isFav ? 6 : 2);
            }
          });
          if (JUICE) JUICE.celebrate(ev.currentTarget, isFav ? "🍓 Favorite Treat! 2x Bond!" : "🍓 Yummy Treat!");
          try { window.dispatchEvent(new CustomEvent("vcs:pet-fed", { detail: { fav: isFav, anchorEl: ev.currentTarget } })); } catch (e) { /* ignore */ }
        } else if (act === "play") {
          if (window.FarmFX) window.FarmFX.petHearts(petBtn || ev.currentTarget);
          var gaveCoins = false;
          STATE.updateState(function (s) {
            if (!s.farm.playCoinsEarnedThisCycle) {
              s.farm.playCoinsEarnedThisCycle = true;
              s.coins += 5;
              gaveCoins = true;
            }
            var p = s.pets.find(function (x) { return x.id === pid; });
            if (p) p.care.happiness = Math.min(100, (p.care.happiness || 70) + 8);
          });
          if (JUICE) JUICE.reward(ev.currentTarget, gaveCoins ? "🎾 Playtime! +5 Bonus Coins!" : "🎾 Fun Bounce!", "gold", 3);
        }
      });
    });

    /* Toggle Meadow Props (max 2 slots) */
    host.querySelectorAll("[data-toggle-prop]").forEach(function (b) {
      b.addEventListener("click", function () {
        var pid = b.getAttribute("data-toggle-prop");
        STATE.updateState(function (s) {
          var list = s.farm.placedProps || [];
          var i = list.indexOf(pid);
          if (i !== -1) list.splice(i, 1);
          else {
            if (list.length >= 2) list.shift();
            list.push(pid);
          }
          s.farm.placedProps = list;
        });
      });
    });

    /* Market Stall Tabs & Buy/Sell/Feed */
    host.querySelector("#mkt-tab-buy").addEventListener("click", function () { activeMarketTab = "buy"; renderFarmTab(STATE.getState()); });
    host.querySelector("#mkt-tab-sell").addEventListener("click", function () { activeMarketTab = "sell"; renderFarmTab(STATE.getState()); });

    host.querySelectorAll("[data-buy-seed]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        var cid = b.getAttribute("data-buy-seed");
        var crop = FP.getCrop(cid);
        STATE.updateState(function (s) {
          if (s.coins < crop.seedCost) return;
          s.coins -= crop.seedCost;
          s.farm.seeds[cid] = (s.farm.seeds[cid] || 0) + 1;
        });
        if (JUICE) JUICE.reward(ev.currentTarget, "+1 " + crop.name + " Seed!", "emerald", 1);
      });
    });

    host.querySelectorAll("[data-sell-crop]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        var cid = b.getAttribute("data-sell-crop");
        var crop = FP.getCrop(cid);
        var earned = 0;
        var nextStreak = 0;
        STATE.updateState(function (s) {
          if ((s.farm.pantry[cid] || 0) <= 0) return;
          var isHot = cid === STATE.getTodayHotCropId(FP.CROPS);
          var isUrg = s.farm.urgentBuyer && s.farm.urgentBuyer.cropId === cid && s.farm.urgentBuyer.expiresAt > Date.now();
          var streakPct = Math.min(75, (s.farm.sessionStreak || 0) * 15);
          var gh = (s.farm.upgrades || []).indexOf("greenhouse") !== -1 ? 0.1 : 0;
          earned = Math.round(crop.sellPrice * (1 + (isHot ? 0.5 : 0) + (isUrg ? 1.0 : 0) + (streakPct / 100) + gh));
          s.farm.pantry[cid] -= 1;
          s.coins += earned;
          s.farm.sessionStreak = (s.farm.sessionStreak || 0) + 1;
          nextStreak = s.farm.sessionStreak;
        });
        if (JUICE && earned > 0) JUICE.reward(ev.currentTarget, "+" + earned + " Coins! (Streak x" + nextStreak + ")", "gold", Math.min(6, nextStreak));
      });
    });

    host.querySelectorAll("[data-feed-pantry]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        var cid = b.getAttribute("data-feed-pantry");
        var isFav = false;
        var firstPetBtn = host.querySelector("[data-meadow-pet]");
        if (window.FarmFX && firstPetBtn) window.FarmFX.petHearts(firstPetBtn);
        STATE.updateState(function (s) {
          if ((s.farm.pantry[cid] || 0) <= 0) return;
          s.farm.pantry[cid] -= 1;
          var p = STATE.getActivePet(s);
          if (p) {
            isFav = FP.getSpecies(p.species).favoriteCrop === cid;
            p.care.hunger = Math.min(100, (p.care.hunger || 70) + (isFav ? 35 : 22));
            p.care.happiness = Math.min(100, (p.care.happiness || 70) + (isFav ? 25 : 12));
            p.bond = (p.bond || 0) + (isFav ? 6 : 2);
          }
        });
        if (JUICE) JUICE.reward(ev.currentTarget, isFav ? "♥ Favorite Crop! 2x Happiness!" : "Fed Companion!", "coral", 3);
      });
    });

    host.querySelectorAll("[data-buy-upgrade]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        var uid = b.getAttribute("data-buy-upgrade");
        var u = FP.LAND_UPGRADES.find(function (x) { return x.id === uid; });
        if (!u) return;
        STATE.updateState(function (s) {
          if (s.coins < u.cost || s.farm.upgrades.indexOf(uid) !== -1) return;
          s.coins -= u.cost;
          s.farm.upgrades.push(uid);
        });
        if (JUICE) JUICE.celebrate(ev.currentTarget, "Built " + u.name + "!");
      });
    });
  }

  function startMeadowLoop() {
    stopMeadowLoop();
    if (JUICE && JUICE.isQuietMotion()) return;
    meadowInterval = setInterval(function () {
      if (activeArenaTab !== "farm" || selectedMeadowPetId) return;
      document.querySelectorAll(".roaming-pet").forEach(function (node) {
        var pid = node.getAttribute("data-meadow-pet");
        var prev = meadowPositions[pid] || { x: 25, y: 30, facing: "right" };
        var nx = 8 + Math.round(Math.random() * 68);
        var ny = 12 + Math.round(Math.random() * 44);
        var facing = nx < prev.x ? "left" : nx > prev.x ? "right" : (prev.facing || "right");
        meadowPositions[pid] = { x: nx, y: ny, facing: facing };
        node.setAttribute("data-facing", facing);
        node.style.left = nx + "%";
        node.style.top = ny + "%";
      });
    }, 3800);
  }

  function stopMeadowLoop() {
    clearInterval(meadowInterval);
    meadowInterval = null;
  }

  function startUrgentClock() {
    clearInterval(urgentClockInterval);
    urgentClockInterval = setInterval(function () {
      var el = document.getElementById("urgent-buyer-clock");
      var bar = document.getElementById("urgent-buyer-bar");
      if (!el && !bar) return;
      var st = STATE.getState();
      var ub = st.farm && st.farm.urgentBuyer;
      if (!ub) return;
      var ms = Math.max(0, ub.expiresAt - Date.now());
      if (el) el.textContent = String(Math.floor(ms / 60000)).padStart(2, "0") + ":" + String(Math.floor((ms % 60000) / 1000)).padStart(2, "0");
      if (bar) bar.style.width = Math.max(0, Math.min(100, (ms / (20 * 60 * 1000)) * 100)).toFixed(1) + "%";
    }, 1000);
  }

  /* ------------------------------------------------------------------------
     TAB 3: QUESTS (REBALANCED ECONOMY + SKILL MASTERY MILESTONE BRIDGES)
     ------------------------------------------------------------------------ */
  function renderQuestsTab(st) {
    var host = document.getElementById("panel-quests");
    if (!host) return;
    var today = STATE.getLocalDateKey(0);
    var dl = st.dailyLogin || { lastClaimDate: "", cycleDay: 1 };
    var canClaimDaily = dl.lastClaimDate !== today;
    var curDay = dl.cycleDay || 1;
    var verifiedCount = Object.keys(st.verifiedSkills || {}).length;

    var daysHtml = FP.DAILY_LOGIN_REWARDS.map(function (r) {
      var isToday = r.day === curDay;
      var isDone = r.day < curDay || (isToday && !canClaimDaily);
      return '<div class="login-day-box' + (isDone ? " is-done" : isToday ? " is-today" : "") + '">' +
        '<div><strong>Day ' + r.day + '</strong></div>' +
        '<div>' + SHELL.escapeHtml(r.label) + '</div>' +
      '</div>';
    }).join("");

    var dq = st.dailyQuests || { progress: {}, claimed: {} };
    var questsHtml = FP.DAILY_QUESTS.map(function (q) {
      var cur = dq.progress[q.id] || 0;
      var done = cur >= q.target;
      var claimed = Boolean(dq.claimed[q.id]);
      return '<div class="quest-row">' +
        '<div>' +
          '<strong>' + SHELL.escapeHtml(q.title) + '</strong>' +
          '<div style="font-size:0.79rem;color:var(--muted);">Progress: ' + cur + '/' + q.target + ' · Reward: +' + q.coins + ' Coins, +' + q.xp + ' XP' + (q.drops ? ', +' + q.drops + ' Drops' : '') + '</div>' +
        '</div>' +
        (claimed
          ? '<span class="pill-badge pill-badge--accent">✓ Claimed</span>'
          : done
            ? '<button type="button" class="action-btn action-btn--gold" data-claim-quest="' + q.id + '">Claim Reward!</button>'
            : q.link
              ? '<a class="action-btn action-btn--primary" href="' + q.link + '">' + q.cta + ' &rarr;</a>'
              : '<button type="button" class="action-btn" data-jump-tab="' + q.tab + '">' + q.cta + '</button>') +
      '</div>';
    }).join("");

    var milestonesHtml = FP.SKILL_MILESTONES.map(function (m) {
      var done = verifiedCount >= m.skills;
      var rem = Math.max(0, m.skills - verifiedCount);
      return '<div class="quest-row">' +
        '<div>' +
          '<span class="pill-badge">' + m.skills + ' Verified Skills</span> ' +
          '<strong>' + SHELL.escapeHtml(m.reward) + '</strong>' +
        '</div>' +
        (done
          ? '<span class="pill-badge pill-badge--accent">✓ Unlocked!</span>'
          : '<a class="action-btn action-btn--primary" href="index.html">Verify ' + pluralSkill(rem) + ' &rarr;</a>') +
      '</div>';
    }).join("");

    host.innerHTML =
      '<div class="card-panel" style="margin-bottom:1rem;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;">' +
          '<div><h2 style="margin:0;font-size:1.2rem;">7-Day Check-In Bonus</h2><p style="margin:0.15rem 0 0;font-size:0.83rem;color:var(--muted);">Check in daily for Coins, Water Drops, and a Day 7 Meadow Egg!</p></div>' +
          (canClaimDaily
            ? '<button type="button" class="action-btn action-btn--gold" id="claim-login-btn">Claim Day ' + curDay + ' Gift!</button>'
            : '<span class="pill-badge pill-badge--accent">✓ Claimed Today</span>') +
        '</div>' +
        '<div class="login-days-grid">' + daysHtml + '</div>' +
      '</div>' +

      '<div class="quests-grid">' +
        '<div class="card-panel"><h2 style="font-size:1.15rem;margin-bottom:0.65rem;">Today\'s Quests</h2>' + questsHtml + '</div>' +
        '<div class="card-panel"><h2 style="font-size:1.15rem;margin-bottom:0.65rem;">Skill Mastery Unlocks (' + verifiedCount + '/72)</h2>' + milestonesHtml + '</div>' +
      '</div>';

    var loginBtn = host.querySelector("#claim-login-btn");
    if (loginBtn) {
      loginBtn.addEventListener("click", function (ev) {
        var r = FP.DAILY_LOGIN_REWARDS[(curDay - 1) % 7];
        STATE.updateState(function (s) {
          s.coins += r.coins;
          s.waterDrops += r.drops;
          if (r.egg) s.eggs[r.egg] = (s.eggs[r.egg] || 0) + 1;
          s.dailyLogin = { lastClaimDate: today, cycleDay: curDay >= 7 ? 1 : curDay + 1 };
        });
        if (JUICE) JUICE.reward(ev.currentTarget, "Claimed " + r.label + "!", "gold", 3);
      });
    }

    host.querySelectorAll("[data-claim-quest]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        var qid = b.getAttribute("data-claim-quest");
        var q = FP.DAILY_QUESTS.find(function (x) { return x.id === qid; });
        if (!q) return;
        STATE.updateState(function (s) {
          if (s.dailyQuests.claimed[qid]) return;
          s.dailyQuests.claimed[qid] = true;
          s.coins += q.coins;
          s.xp += q.xp;
          s.waterDrops += (q.drops || 0);
        });
        if (JUICE) JUICE.celebrate(ev.currentTarget, "+" + q.coins + " Coins · +" + q.xp + " XP!");
      });
    });

    host.querySelectorAll("[data-jump-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        navigateToRoute(b.getAttribute("data-jump-tab"), { history: "push" });
      });
    });
  }

  /* ------------------------------------------------------------------------
     TAB 4: SKILL-CLUSTERED BOSSES + OPTIONAL BONUS CHALLENGE MODE (25c ENTRY)
     ------------------------------------------------------------------------ */
  function renderBossesInto(host, st) {
    if (!host) return;
    if (activeBossRun) {
      renderActiveBossBattle(host, st);
      return;
    }
    var verifiedCount = Object.keys(st.verifiedSkills || {}).length;
    var canStake = st.coins >= 25;
    var sharedBoss = typeof STATE.getSharedBossState === "function"
      ? STATE.getSharedBossState(st)
      : { towerCount: 0, towerTotal: 21, arenaCount: Object.keys(st.bossesDefeated || {}).length, arenaTotal: 6, combinedDefeated: Object.keys(st.bossesDefeated || {}).length, combinedTotal: 27, dailyBountyActive: true, badges: st.bossRelics || [] };

    host.innerHTML =
      '<div class="ba-inline-banner" id="ba-inline-tower-banner">' +
        '<div>' +
          '<span class="ba-kicker">UNIFIED BOSS RECORD · ' + sharedBoss.combinedDefeated + ' / ' + sharedBoss.combinedTotal + ' TOTAL DEFEATED · ' + (sharedBoss.dailyBountyActive ? 'DAILY BOUNTY ACTIVE (+50c)' : '✓ DAILY BOUNTY CLAIMED') + '</span>' +
          '<h3>VCS Faculty Boss Tower (' + sharedBoss.towerCount + ' / ' + sharedBoss.towerTotal + ' Defeated)</h3>' +
          '<p style="margin:0;font-size:0.84rem;color:#cbd5e1;">Shared progress with Pet Arena Bosses (' + sharedBoss.arenaCount + '/' + sharedBoss.arenaTotal + ' defeated · ' + sharedBoss.badges.length + ' Relics &amp; Emblems). Battle 21 VCS faculty companions with Ultimate Pet Finishers!</p>' +
        '</div>' +
        '<button type="button" class="ba-battle-cta" id="ba-open-from-pets" style="width:auto;padding:0.65rem 1.25rem;">⚔️ Enter VCS Faculty Boss Tower &rarr;</button>' +
      '</div>' +
      '<div class="card-panel">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.75rem;">' +
          '<div>' +
            '<h2 style="margin:0;font-size:1.3rem;">Skill-Clustered Boss Gauntlets (' + sharedBoss.arenaCount + '/' + sharedBoss.arenaTotal + ')</h2>' +
            '<p style="margin:0.15rem 0 0;font-size:0.84rem;color:var(--muted);">Each Boss tests a themed 5-question multi-format gauntlet. Wins count toward your shared Daily Boss Bounty &amp; Relic count!</p>' +
          '</div>' +
          '<button type="button" class="action-btn' + (heroicWager ? " action-btn--gold" : "") + '" id="boss-heroic-toggle" aria-pressed="' + heroicWager + '" title="Optional Bonus Challenge Mode: spend 25 Coins entry to earn a 3x reward (+360 Coins) + exclusive Boss Relic if you score 4/5 or better.">' +
            (heroicWager ? "⭐ Bonus Challenge Mode: ON (25c Entry → +360c!)" : "⭐ Bonus Challenge Mode: Off (25c Entry for 3×)") +
          '</button>' +
        '</div>' +
        '<div class="boss-grid">' + FP.BOSSES.map(function (b) {
          var locked = verifiedCount < b.minSkills;
          var defeated = Boolean(st.bossesDefeated && st.bossesDefeated[b.id]);
          return '<div class="boss-card' + (defeated ? " is-defeated" : "") + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<span class="pill-badge' + (defeated ? " pill-badge--accent" : "") + '">' + (defeated ? "✓ Defeated" : "5 Questions") + '</span>' +
              '<span class="pill-badge pill-badge--gold">+' + (heroicWager ? 360 : b.baseCoins) + 'c</span>' +
            '</div>' +
            '<div style="text-align:center;">' + ART.renderBossSvg(b.id, b.color) + '</div>' +
            '<h3 style="margin:0;font-size:1.05rem;">' + SHELL.escapeHtml(b.name) + '</h3>' +
            '<div style="font-size:0.79rem;color:var(--muted);">' + SHELL.escapeHtml(b.subtitle) + '</div>' +
            '<div style="font-size:0.76rem;color:var(--accent);font-weight:700;">Relic: ' + SHELL.escapeHtml(b.relic) + '</div>' +
            (locked
              ? '<a class="action-btn" href="index.html">Verify ' + pluralSkill(b.minSkills - verifiedCount) + ' &rarr;</a>'
              : (heroicWager && !canStake)
                ? '<a class="action-btn" href="index.html">Need ' + (25 - st.coins) + 'c for Bonus Challenge &rarr;</a>'
                : '<button type="button" class="action-btn action-btn--primary" data-start-boss="' + b.id + '">' + (heroicWager ? "Start Bonus Challenge (25c) →" : "Challenge Boss →") + '</button>') +
          '</div>';
        }).join("") + '</div>' +
      '</div>';

    var openTowerBtn = host.querySelector("#ba-open-from-pets");
    if (openTowerBtn) {
      openTowerBtn.addEventListener("click", function () {
        if (window.VCS_BOSS_ARENA && typeof window.VCS_BOSS_ARENA.open === "function") {
          window.VCS_BOSS_ARENA.open();
        }
      });
    }

    host.querySelector("#boss-heroic-toggle").addEventListener("click", function () {
      heroicWager = !heroicWager;
      renderBossesInto(host, STATE.getState());
    });

    host.querySelectorAll("[data-start-boss]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var bid = btn.getAttribute("data-start-boss");
        var boss = FP.BOSSES.find(function (x) { return x.id === bid; });
        if (!boss) return;
        var staked = false;
        if (heroicWager) {
          if (STATE.getState().coins < 25) return;
          STATE.updateState(function (s) { s.coins -= 25; });
          staked = true;
        }
        activeBossRun = {
          boss: boss,
          step: 0,
          bossHp: 100,
          playerHp: 3,
          correct: 0,
          heroic: staked
        };
        renderBossesInto(host, STATE.getState());
      });
    });
  }

  function renderActiveBossBattle(host, st) {
    var run = activeBossRun;
    var b = run.boss;

    if (run.step >= b.questions.length || run.playerHp <= 0) {
      var won = run.playerHp > 0 && run.correct >= 4;
      var coinsWon = 0;
      var xpWon = 0;
      var bountyBonus = 0;
      if (won) {
        var nuzMult = st.nuzlockeMode ? 2 : 1;
        var sharedBefore = typeof STATE.getSharedBossState === "function" ? STATE.getSharedBossState(st) : { dailyBountyActive: false };
        bountyBonus = sharedBefore.dailyBountyActive ? 50 : 0;
        coinsWon = (run.heroic ? 360 : b.baseCoins) * nuzMult + bountyBonus;
        xpWon = b.baseXp;
        STATE.updateState(function (s) {
          s.coins += coinsWon;
          s.xp += xpWon;
          s.waterDrops += 3;
          s.bossesDefeated[b.id] = { heroic: run.heroic, defeatedAt: Date.now() };
          if (s.bossRelics.indexOf(b.relic) === -1) s.bossRelics.push(b.relic);
        });
        if (typeof STATE.recordSharedBossWin === "function") {
          STATE.recordSharedBossWin("arena", b.id, {
            heroic: run.heroic,
            relic: b.relic,
            claimDailyBounty: bountyBonus > 0
          });
        }
        if (JUICE) JUICE.playChime("levelup");
      } else {
        if (st.nuzlockeMode) {
          STATE.updateState(function (s) { s.missionStats.streak = 0; });
        }
        if (JUICE) JUICE.playChime("wrong");
      }

      host.innerHTML =
        '<div class="card-panel boss-battle-stage" style="text-align:center;">' +
          ART.renderBossSvg(b.id, b.color) +
          '<h2 style="margin:0.5rem 0 0.25rem;">' + (won ? "Victory! " + SHELL.escapeHtml(b.name) + " Defeated!" : "Defeated — Regroup & Review!") + '</h2>' +
          '<p style="font-size:0.92rem;color:var(--muted);">Score: <strong>' + run.correct + ' / 5</strong>' +
            (won
              ? ' · Earned <strong>+' + coinsWon + ' Coins' + (bountyBonus ? ' (includes +50 Daily Bounty!)' : '') + ', +' + xpWon + ' XP, +3 Water Drops</strong> &amp; Relic: <strong>' + SHELL.escapeHtml(b.relic) + '</strong>!'
              : (run.heroic ? ' · Bonus Challenge entry used. Score 4/5 or better next time to earn the 3× reward!' : ' · Score at least 4/5 to topple the Boss!')) +
          '</p>' +
          '<button type="button" class="action-btn action-btn--primary" id="boss-finish-btn">Return to Boss Lobby</button>' +
        '</div>';
      host.querySelector("#boss-finish-btn").addEventListener("click", function () {
        activeBossRun = null;
        renderBossesInto(host, STATE.getState());
      });
      return;
    }

    var q = b.questions[run.step];
    host.innerHTML =
      '<div class="card-panel boss-battle-stage">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">' +
          '<div><h2 style="margin:0;font-size:1.22rem;">' + SHELL.escapeHtml(b.name) + (run.heroic ? ' · ⭐ Bonus Challenge' : '') + '</h2>' +
          '<div style="font-size:0.8rem;color:var(--muted);">Question ' + (run.step + 1) + ' of 5 · Score 4/5 to win</div></div>' +
          '<button type="button" class="action-btn" id="boss-leave-btn">Leave</button>' +
        '</div>' +
        '<div class="boss-hp-row">' +
          '<div class="care-meter-box"><div class="care-meter-head"><span>Your Shields</span><span>' + run.playerHp + ' / 3</span></div>' +
            '<div class="meter-track"><div class="meter-bar meter-bar--hunger" style="width:' + Math.round((run.playerHp / 3) * 100) + '%"></div></div></div>' +
          '<div class="care-meter-box"><div class="care-meter-head"><span>Boss HP</span><span>' + run.bossHp + '%</span></div>' +
            '<div class="meter-track"><div class="meter-bar meter-bar--happy" style="width:' + run.bossHp + '%"></div></div></div>' +
        '</div>' +
        (q.scenario ? '<div class="qc-scenario" style="margin-bottom:0.6rem;padding:0.65rem;background:var(--bg);border-left:4px solid var(--thinking);border-radius:8px;">' + SHELL.formatRichText(q.scenario) + '</div>' : '') +
        (q.flawed ? '<div style="margin-bottom:0.6rem;padding:0.65rem;background:#fff3f2;border:1px dashed #d47b74;border-radius:8px;font-style:italic;"><strong>Draft:</strong> ' + SHELL.formatRichText(q.flawed) + '</div>' : '') +
        '<p style="font-size:1.05rem;font-weight:700;margin:0 0 0.75rem;">' + SHELL.formatRichText(q.q) + '</p>' +
        '<div id="boss-q-host"></div>' +
        '<div id="boss-q-fb" hidden style="margin-top:0.75rem;"></div>' +
      '</div>';

    host.querySelector("#boss-leave-btn").addEventListener("click", function () {
      activeBossRun = null;
      renderBossesInto(host, STATE.getState());
    });

    var qHost = host.querySelector("#boss-q-host");
    var fb = host.querySelector("#boss-q-fb");

    function settleMove(isRight, btnEl) {
      if (isRight) {
        run.correct += 1;
        run.bossHp = Math.max(0, run.bossHp - 25);
        if (JUICE) JUICE.reward(btnEl, "Direct Hit! -25% Boss HP", "emerald", run.correct);
      } else {
        run.playerHp = Math.max(0, run.playerHp - 1);
        if (JUICE) JUICE.gentleMiss(btnEl);
      }
      fb.hidden = false;
      fb.innerHTML =
        '<div style="padding:0.65rem 0.8rem;border-radius:10px;background:' + (isRight ? "#d1fae5;color:#064e3b" : "#fee2e2;color:#7f1d1d") + ';font-size:0.86rem;font-weight:600;">' +
          '<strong>' + (isRight ? "✓ Hit!" : "Shield Cracked!") + '</strong> ' + SHELL.formatRichText(q.explain) +
        '</div>' +
        '<button type="button" class="action-btn action-btn--primary" style="margin-top:0.55rem;" id="boss-next-step">' +
          (run.step >= 4 || run.playerHp <= 0 ? "See Battle Outcome →" : "Next Round →") +
        '</button>';
      fb.querySelector("#boss-next-step").addEventListener("click", function () {
        run.step += 1;
        renderBossesInto(host, STATE.getState());
      });
    }

    if (q.type === "tap-the-error") {
      var wrap = document.createElement("div");
      wrap.style.cssText = "display:flex;flex-wrap:wrap;gap:0.45rem;";
      q.segments.forEach(function (seg, idx) {
        var bEl = document.createElement("button");
        bEl.type = "button";
        bEl.className = "action-btn";
        bEl.innerHTML = SHELL.formatRichText(seg);
        bEl.addEventListener("click", function () {
          wrap.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
          settleMove(idx === q.errorIndex, bEl);
        });
        wrap.appendChild(bEl);
      });
      qHost.appendChild(wrap);
    } else {
      var list = document.createElement("div");
      list.className = "exp-choices-list";
      var order = shuffleIndices(q.choices.length);
      order.forEach(function (origIdx, dIdx) {
        var bEl = document.createElement("button");
        bEl.type = "button";
        bEl.className = "exp-choice-card";
        bEl.innerHTML = '<span class="exp-keycap">' + (dIdx + 1) + '</span><span>' + SHELL.formatRichText(q.choices[origIdx]) + '</span>';
        bEl.addEventListener("click", function () {
          list.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
          var ok = origIdx === q.answer;
          bEl.classList.add(ok ? "is-correct" : "is-wrong");
          settleMove(ok, bEl);
        });
        list.appendChild(bEl);
      });
      qHost.appendChild(list);
    }
  }

  /* ------------------------------------------------------------------------
     TAB 5: SHOP (EGGS, WEEKLY ROTATING VAULT, CHESTS, CARD FX & PROPS)
     ------------------------------------------------------------------------ */
  function wireVaultButtons(container) {
    container.querySelectorAll("[data-buy-vault]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        var vid = b.getAttribute("data-buy-vault");
        var v = FP.WEEKLY_VAULT_POOL.find(function (x) { return x.id === vid; });
        if (!v) return;
        STATE.updateState(function (s) {
          if (s.coins < v.cost) return;
          s.coins -= v.cost;
          if (v.kind === "prop") {
            if (s.farm.ownedProps.indexOf(v.targetId) === -1) s.farm.ownedProps.push(v.targetId);
          } else {
            if (!s.ownedCosmetics[v.kind]) s.ownedCosmetics[v.kind] = [];
            if (s.ownedCosmetics[v.kind].indexOf(v.targetId) === -1) s.ownedCosmetics[v.kind].push(v.targetId);
            if (v.kind === "crests") s.equippedCrest = v.targetId;
            else {
              var p = STATE.getActivePet(s);
              if (p && p.cosmetics) p.cosmetics[v.kind] = v.targetId;
            }
          }
        });
        if (JUICE) JUICE.celebrate(ev.currentTarget, "Claimed Weekly Vault: " + v.name + "!");
      });
    });
  }

  function renderShopTab(st) {
    var host = document.getElementById("panel-shop");
    if (!host) return;
    var verifiedCount = Object.keys(st.verifiedSkills || {}).length;
    var weeklyVault = STATE.getWeeklyVaultItems(FP.WEEKLY_VAULT_POOL);
    var vaultReset = STATE.getTimeUntilNextMonday().label;
    var pet = STATE.getActivePet(st);

    function affordBtn(cost, attr, label) {
      if (st.coins >= cost) {
        return '<button type="button" class="action-btn action-btn--gold" ' + attr + '>' + label + ' (' + cost + 'c)</button>';
      }
      return '<a class="action-btn" href="index.html">Need ' + pluralCoin(cost - st.coins) + ' &rarr; Pass 1 Skill Check</a>';
    }

    var eggsHtml = FP.EGGS.map(function (egg) {
      var owned = (st.eggs && st.eggs[egg.id]) || 0;
      return '<div class="shop-card">' +
        '<div style="display:flex;align-items:center;gap:0.65rem;">' +
          ART.renderEggSvg(egg.id, 0, 62) +
          '<div><strong>' + SHELL.escapeHtml(egg.name) + '</strong>' +
          '<div style="font-size:0.75rem;color:var(--muted);">Owned: ' + owned + ' · 5 Warmth to Hatch</div></div>' +
        '</div>' +
        '<p style="margin:0;font-size:0.79rem;color:var(--muted);">' + SHELL.escapeHtml(egg.desc) + '</p>' +
        affordBtn(egg.cost, 'data-buy-egg="' + egg.id + '"', "Buy Egg") +
      '</div>';
    }).join("");

    var vaultHtml = weeklyVault.map(function (v) {
      var owned = v.kind === "prop"
        ? (st.farm.ownedProps || []).indexOf(v.targetId) !== -1
        : ((st.ownedCosmetics[v.kind] || []).indexOf(v.targetId) !== -1);
      return '<div class="shop-card vault-card">' +
        '<div><span class="pill-badge pill-badge--gold">⏳ Weekly Rotation — Refreshes in ' + vaultReset + '</span>' +
        '<h4 style="margin:0.35rem 0 0.2rem;">' + SHELL.escapeHtml(v.name) + '</h4>' +
        '<p style="margin:0;font-size:0.79rem;color:#78350f;">' + SHELL.escapeHtml(v.desc) + '</p></div>' +
        (owned ? '<span class="pill-badge pill-badge--accent">✓ Owned</span>' : affordBtn(v.cost, 'data-buy-vault="' + v.id + '"', "Unlock Featured Item")) +
      '</div>';
    }).join("");

    var propsHtml = FP.FARM_PROPS.map(function (pr) {
      var owned = (st.farm.ownedProps || []).indexOf(pr.id) !== -1;
      return '<div class="shop-card">' +
        '<div style="display:flex;align-items:center;gap:0.65rem;">' + ART.renderPropSvg(pr.id) +
          '<div><strong>' + SHELL.escapeHtml(pr.name) + '</strong><div style="font-size:0.76rem;color:var(--muted);">Interactive Meadow Prop</div></div></div>' +
        (owned ? '<span class="pill-badge pill-badge--accent">✓ Owned (Place on My Farm)</span>' : affordBtn(pr.cost, 'data-buy-prop="' + pr.id + '"', "Buy Prop")) +
      '</div>';
    }).join("");

    var fxHtml = FP.SHOP_COSMETICS.cardFx.concat(FP.SHOP_COSMETICS.headgear).filter(function (c) { return c.cost > 0; }).map(function (item) {
      var cat = FP.SHOP_COSMETICS.cardFx.indexOf(item) !== -1 ? "cardFx" : "headgear";
      var owned = (st.ownedCosmetics[cat] || []).indexOf(item.id) !== -1;
      var equipped = pet && pet.cosmetics && pet.cosmetics[cat] === item.id;
      var locked = verifiedCount < (item.minSkills || 0);
      return '<div class="shop-card">' +
        '<div><span class="pill-badge">' + (cat === "cardFx" ? "Card FX" : "Accessory") + '</span>' +
        '<h4 style="margin:0.3rem 0 0.15rem;">' + SHELL.escapeHtml(item.name) + '</h4>' +
        (item.desc ? '<p style="margin:0;font-size:0.78rem;color:var(--muted);">' + SHELL.escapeHtml(item.desc) + '</p>' : '') + '</div>' +
        (equipped
          ? '<span class="pill-badge pill-badge--accent">✓ Equipped</span>'
          : owned
            ? '<button type="button" class="action-btn action-btn--primary" data-equip-cosm="' + cat + ':' + item.id + '">Equip</button>'
            : locked
              ? '<a class="action-btn" href="index.html">Verify ' + pluralSkill(item.minSkills - verifiedCount) + ' &rarr;</a>'
              : affordBtn(item.cost, 'data-buy-cosm="' + cat + ':' + item.id + '"', "Unlock")) +
      '</div>';
    }).join("");

    host.innerHTML =
      '<div class="card-panel" style="margin-bottom:1rem;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;">' +
          '<h2 style="margin:0;font-size:1.22rem;">Mystery Eggs &amp; Surprise Chests</h2>' +
          '<div class="rarity-odds-strip" style="margin:0;">' + FP.RARITY_TABLE.map(function (r) {
            return '<span class="rarity-odds-chip" style="background:' + r.bg + ';color:' + r.color + ';">' + r.label + ' ' + r.pct + '%</span>';
          }).join("") + '</div>' +
        '</div>' +
        '<div class="shop-grid">' + eggsHtml + '</div>' +
        '<div style="margin-top:0.85rem;padding-top:0.85rem;border-top:1px solid var(--border);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.65rem;">' +
          '<div><strong>Starlight Surprise Chest</strong><div style="font-size:0.8rem;color:var(--muted);">Unlocks a Rare Seed bundle, Mystery Egg, Water Drops, or bonus Coins!</div></div>' +
          affordBtn(60, 'id="open-surprise-chest-btn"', "Open Chest") +
        '</div>' +
      '</div>' +

      '<div class="card-panel" style="margin-bottom:1rem;">' +
        '<h2 style="margin:0 0 0.25rem;font-size:1.18rem;">⏳ Weekly Rotating Vault (Rotates in ' + vaultReset + ')</h2>' +
        '<div class="shop-grid shop-grid--vault">' + vaultHtml + '</div>' +
      '</div>' +

      '<div class="card-panel" style="margin-bottom:1rem;">' +
        '<h2 style="margin:0 0 0.25rem;font-size:1.18rem;">Meadow Props for Roaming Pets</h2>' +
        '<div class="shop-grid">' + propsHtml + '</div>' +
      '</div>' +

      '<div class="card-panel">' +
        '<h2 style="margin:0 0 0.25rem;font-size:1.18rem;">Card FX &amp; Companion Accessories</h2>' +
        '<div class="shop-grid">' + fxHtml + '</div>' +
      '</div>';

    host.querySelectorAll("[data-buy-egg]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        var eid = b.getAttribute("data-buy-egg");
        var egg = FP.getEgg(eid);
        STATE.updateState(function (s) {
          if (s.coins < egg.cost) return;
          s.coins -= egg.cost;
          if (!s.incubator || !s.incubator.eggId) s.incubator = { eggId: eid, warmth: 0, target: 5 };
          else s.eggs[eid] = (s.eggs[eid] || 0) + 1;
        });
        if (JUICE) JUICE.reward(ev.currentTarget, "Bought " + egg.name + "!", "gold", 2);
      });
    });

    var chestBtn = host.querySelector("#open-surprise-chest-btn");
    if (chestBtn) {
      chestBtn.addEventListener("click", function (ev) {
        if (STATE.getState().coins < 60) return;
        JUICE.playAnticipation(ev.currentTarget, function () {
          var r = Math.random();
          var prizeText = "";
          STATE.updateState(function (s) {
            if (s.coins < 60) return;
            s.coins -= 60;
            if (r < 0.35) { s.farm.seeds.starfruit = (s.farm.seeds.starfruit || 0) + 2; prizeText = "+2 Rare Starfruit Seeds!"; }
            else if (r < 0.65) { s.waterDrops += 6; s.coins += 25; prizeText = "+6 Water Drops & +25 Coins!"; }
            else if (r < 0.88) { s.eggs.river = (s.eggs.river || 0) + 1; prizeText = "+1 River Mystery Egg!"; }
            else { s.coins += 130; prizeText = "MYTHIC BONUS: +130 Star Coins!"; }
          });
          JUICE.playChime("mythic");
          JUICE.showBanner("Starlight Chest Opened!", prizeText, "mythic");
        }, "mythic");
      });
    }

    host.querySelectorAll("[data-buy-prop]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        var pid = b.getAttribute("data-buy-prop");
        var pr = FP.FARM_PROPS.find(function (x) { return x.id === pid; });
        if (!pr) return;
        STATE.updateState(function (s) {
          if (s.coins < pr.cost) return;
          s.coins -= pr.cost;
          if (s.farm.ownedProps.indexOf(pid) === -1) s.farm.ownedProps.push(pid);
        });
        if (JUICE) JUICE.reward(ev.currentTarget, "Unlocked " + pr.name + "!", "emerald", 2);
      });
    });

    host.querySelectorAll("[data-buy-cosm]").forEach(function (b) {
      b.addEventListener("click", function (ev) {
        var parts = b.getAttribute("data-buy-cosm").split(":");
        var cat = parts[0], id = parts[1];
        var item = (FP.SHOP_COSMETICS[cat] || []).find(function (x) { return x.id === id; });
        if (!item) return;
        STATE.updateState(function (s) {
          if (s.coins < item.cost) return;
          s.coins -= item.cost;
          if (!s.ownedCosmetics[cat]) s.ownedCosmetics[cat] = [];
          if (s.ownedCosmetics[cat].indexOf(id) === -1) s.ownedCosmetics[cat].push(id);
          var p = STATE.getActivePet(s);
          if (p && p.cosmetics) p.cosmetics[cat] = id;
        });
        if (JUICE) JUICE.celebrate(ev.currentTarget, "Unlocked & Equipped " + item.name + "!");
      });
    });

    host.querySelectorAll("[data-equip-cosm]").forEach(function (b) {
      b.addEventListener("click", function () {
        var parts = b.getAttribute("data-equip-cosm").split(":");
        STATE.updateState(function (s) {
          var p = STATE.getActivePet(s);
          if (p && p.cosmetics) p.cosmetics[parts[0]] = parts[1];
        });
      });
    });

    wireVaultButtons(host);
  }

  /* ========================================================================
     5. GLOBAL EVENTS, KEYBOARD SHORTCUTS (1-4), URL ROUTING & BOOT
     ======================================================================== */
  var blitzBtn = document.getElementById("exp-blitz-toggle");
  if (blitzBtn) {
    blitzBtn.addEventListener("click", function () {
      STATE.updateState(function (s) { s.missionStats.blitzTimer = !s.missionStats.blitzTimer; });
      loadNextExpQuestion();
    });
  }

  var keepGoingBtn = document.getElementById("exp-keep-going-btn");
  if (keepGoingBtn) keepGoingBtn.addEventListener("click", loadNextExpQuestion);

  /* Keyboard 1-4 + Escape back to Skills Hub in Training Missions */
  document.addEventListener("keydown", function (ev) {
    if (!isExpRoute) return;
    if (ev.key === "Escape") {
      if (SHELL.hasBlockingOverlayOpen && SHELL.hasBlockingOverlayOpen()) return;
      var pop = document.getElementById("vcs-settings-popover");
      if (pop && !pop.hidden) return;
      window.location.href = "index.html";
      return;
    }
    if (["1", "2", "3", "4"].indexOf(ev.key) === -1) return;
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    var target = document.querySelector('[data-exp-key="' + ev.key + '"]:not(:disabled)');
    if (target) {
      ev.preventDefault();
      target.click();
    }
  });

  /* Intercept same-page pets.html links so clicking Training Missions / Pet Arena / Farm / etc. switches cleanly without reload */
  document.addEventListener("click", function (ev) {
    if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
    var anchor = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!anchor) return;
    var href = anchor.getAttribute("href") || "";
    if (!href || href.charAt(0) === "#" || /^https?:\/\//i.test(href)) return;
    var cleanPath = href.split("?")[0].split("#")[0].replace(/^\.\//, "").toLowerCase();
    if (cleanPath !== "pets.html" && cleanPath !== "") return;
    if (cleanPath === "" && href.indexOf("?tab=") === -1) return;
    try {
      var parsed = new URL(href, window.location.href);
      var targetTab = (parsed.searchParams.get("tab") || "companion").toLowerCase();
      ev.preventDefault();
      if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.close === "function") window.VCS_GEO_ZONE.close();
      if (window.VCS_BOSS_ARENA && typeof window.VCS_BOSS_ARENA.close === "function") window.VCS_BOSS_ARENA.close();
      if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.close === "function") window.VCS_STATS_AWARDS.close();
      navigateToRoute(targetTab, { history: "push" });
    } catch (_) {}
  });

  /* Browser Back/Forward URL routing across Training Missions and Pet Arena tabs */
  window.addEventListener("popstate", function () {
    var route = parseRouteFromUrl();
    navigateToRoute(route.isExp ? "exp" : route.arenaTab, { history: "none" });
  });

  /* Live Trophy tab badge sync on award unlock/claim */
  window.addEventListener("vcs:awardschange", function () {
    renderArenaTabs(STATE.getState());
  });

  /* Cross-tab & state reactive re-render */
  document.addEventListener("vcs:statechange", function (ev) {
    var st = (ev.detail && ev.detail.state) || STATE.getState();
    if (isExpRoute) syncExpOrbAndStats(st);
    else renderCurrentView(st);
  });

  SHELL.mountHeader(isExpRoute ? "exp" : (activeArenaTab === "stats" ? "stats" : "pets"));
  renderCurrentView(STATE.getState());
})();
