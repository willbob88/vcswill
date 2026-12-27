/* ==========================================================================
   VCS SKILLS HUB — INTERACTIVITY, 5-FORMAT QUICK CHECKS, CONSTELLATIONS,
   SPARK SURGE VR DROPS, LIVE COMBO, MASTERY RUST, 2x DAILY SKILL & GAUNTLETS
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.VCS_SKILLS_DATA;
  var STATE = window.VCS_STATE;
  var SHELL = window.VCS_SHELL;
  var JUICE = window.VCS_JUICE;
  var FP = window.VCS_FARM_PETS;
  if (!DATA || !STATE || !SHELL) return;

  var COMBO_TIERS = [1.0, 1.5, 2.0, 3.0];
  var comboTierIdx = 0;
  var streakNoteCounter = 0;

  var ui = {
    grade: STATE.getState().gradeFilter || "6",
    skill: "all",
    constellation: "",
    query: "",
    missionsCollapsed: true,
    activeCardId: null,
    speakingSkillId: null
  };

  function shuffleIndices(len) {
    var arr = [];
    for (var i = 0; i < len; i++) arr.push(i);
    for (var j = arr.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var tmp = arr[j];
      arr[j] = arr[k];
      arr[k] = tmp;
    }
    return arr;
  }

  function getTodayFeaturedSet() {
    var map = {};
    ["6", "8", "9", "11-12"].forEach(function (g) {
      var id = STATE.getDailyMysterySkillId(DATA.skills, g);
      if (id) map[id] = g;
    });
    return map;
  }

  /* ------------------------------------------------------------------------
     1. READ ALOUD (UDL WEB SPEECH API WITH SAFE STOP & AUTO-CLEANUP)
     ------------------------------------------------------------------------ */
  function toggleReadAloud(sk, btn) {
    if (!window.speechSynthesis) {
      if (JUICE) JUICE.showBanner("Read Aloud Unavailable", "Your browser does not support text-to-speech.", "coral");
      return;
    }
    if (ui.speakingSkillId === sk.id) {
      STATE.stopSpeech();
      ui.speakingSkillId = null;
      syncReadAloudButtons();
      return;
    }
    STATE.stopSpeech();
    var cleanText =
      sk.title + ". Steps: " +
      sk.steps.map(function (s, idx) { return "Step " + (idx + 1) + ": " + s.replace(/\*/g, ""); }).join(". ") +
      ". Formula: " + sk.template.replace(/\*/g, "") +
      ". Tip: " + sk.tip.replace(/\*/g, "");
    var utter = new SpeechSynthesisUtterance(cleanText);
    utter.rate = 0.96;
    utter.onend = function () { ui.speakingSkillId = null; syncReadAloudButtons(); };
    utter.onerror = function () { ui.speakingSkillId = null; syncReadAloudButtons(); };
    ui.speakingSkillId = sk.id;
    syncReadAloudButtons();
    window.speechSynthesis.speak(utter);
  }

  function syncReadAloudButtons() {
    document.querySelectorAll(".read-aloud-btn").forEach(function (b) {
      var sid = b.getAttribute("data-speak-id");
      var active = ui.speakingSkillId === sid;
      b.classList.toggle("is-speaking", active);
      b.innerHTML = SHELL.ICONS.speaker + " <span>" + (active ? "Stop Reading" : "Read Aloud") + "</span>";
      b.setAttribute("aria-pressed", String(active));
    });
  }

  /* ------------------------------------------------------------------------
     2. PICK AN UNSEEN QUESTION FROM SKILL'S 3-ITEM ROTATING POOL
     ------------------------------------------------------------------------ */
  function pickQuestionForSkill(sk, st, excludeIndices) {
    var pool = (sk.quizzes || []).slice();
    if (window.VCS_CURRICULUM_EXPANSION && typeof window.VCS_CURRICULUM_EXPANSION.getSortedBank === "function") {
      var expGrade = sk.gradeGroup === "11-12" ? "12" : String(sk.gradeGroup || "");
      var expItems = window.VCS_CURRICULUM_EXPANSION.getSortedBank({ grade: expGrade });
      var domMap = { civics: "civics", geography: "geography", history: "history", economics: "history" };
      var targetDom = domMap[sk.ssDomain] || "";
      var matched = expItems.filter(function (it) {
        return !targetDom || (it.domain || "").toLowerCase().indexOf(targetDom) !== -1;
      });
      (matched.length ? matched : expItems).slice(0, 2).forEach(function (it) {
        var qc = window.VCS_CURRICULUM_EXPANSION.asQuickCheck(it);
        pool.push({
          type: "mcq",
          q: qc.prompt,
          choices: qc.options,
          answer: qc.correctIndex,
          hint: qc.hint,
          explain: qc.hint + (qc.source ? " (" + qc.source.institution + " · " + qc.source.framework + ")" : ""),
          isExpansion: true
        });
      });
    }
    if (!pool.length) return { idx: 0, item: null };
    var seen = ((st.seenQuestions && st.seenQuestions[sk.id]) || []).slice();
    var excl = excludeIndices || [];
    var candidates = [];
    for (var i = 0; i < pool.length; i++) {
      if (seen.indexOf(i) === -1 && excl.indexOf(i) === -1) candidates.push(i);
    }
    if (!candidates.length) {
      for (var j = 0; j < pool.length; j++) {
        if (excl.indexOf(j) === -1) candidates.push(j);
      }
    }
    if (!candidates.length) candidates = [0];
    var chosen = candidates[Math.floor(Math.random() * candidates.length)];
    return { idx: chosen, item: pool[chosen] };
  }

  /* ------------------------------------------------------------------------
     3. VARIABLE-RATIO "SPARK SURGE" MYSTERY DROP (15%–30% ON QUICK CHECKS)
     ------------------------------------------------------------------------ */
  function rollSparkSurge(st) {
    var chance = 0.15 + Math.min(0.15, comboTierIdx * 0.05); // 15%..30%
    if (Math.random() > chance) return null;
    var r = Math.random();
    if (r < 0.34) return { kind: "coins2x", label: "Spark Surge: 2x Bonus Coins (+40 Coins)!", coins: 40 };
    if (r < 0.56) return { kind: "seed", label: "Spark Surge: Rare Starfruit Seed for My Farm!", seedId: "starfruit" };
    if (r < 0.76) return { kind: "shard", label: "Spark Surge: +1 Mystery Egg Shard (3 = Free Egg)!", shards: 1 };
    if (r < 0.90) return { kind: "coins3x", label: "MEGA SURGE: 3x Bonus Coins (+80 Coins)!", coins: 80 };
    return { kind: "shield", label: "Spark Surge: +1 Streak Freeze Shield!", shield: 1 };
  }

  /* ------------------------------------------------------------------------
     4. AWARD QUICK CHECK / POLISH COMPLETION & CHECK CONSTELLATIONS
     ------------------------------------------------------------------------ */
  function handleSkillSuccess(sk, qIdx, isRetry, isPolish, anchorEl, qcBox, detailsEl) {
    var featuredMap = getTodayFeaturedSet();
    var isFeatured = Boolean(featuredMap[sk.id]);
    var comboMult = COMBO_TIERS[comboTierIdx];
    comboTierIdx = Math.min(COMBO_TIERS.length - 1, comboTierIdx + 1);
    streakNoteCounter += 1;

    var outcome = {
      xp: 0,
      coins: 0,
      drops: 0,
      leveledUp: false,
      constellationCompleted: null,
      surge: null,
      noteUnlocked: null
    };

    var updated = STATE.updateState(function (s) {
      var prevLevel = STATE.getExplorerProgress(s).level;
      var streakMult = STATE.getStreakMultiplier(s);

      if (!s.seenQuestions) s.seenQuestions = {};
      if (!Array.isArray(s.seenQuestions[sk.id])) s.seenQuestions[sk.id] = [];
      if (s.seenQuestions[sk.id].indexOf(qIdx) === -1) s.seenQuestions[sk.id].push(qIdx);
      if (s.seenQuestions[sk.id].length >= (sk.quizzes || []).length) s.seenQuestions[sk.id] = [qIdx];

      var baseXp = isPolish ? 15 : (isRetry ? 20 : 35);
      var baseCoins = isPolish ? 20 : (isRetry ? 25 : 40);
      var baseDrops = isPolish ? 1 : (isRetry ? 1 : 2);

      if (isFeatured && !isPolish) {
        baseCoins *= 2;
        baseDrops *= 2;
      }

      var totalCoins = Math.round(baseCoins * streakMult * (1 + (comboMult - 1) * 0.25));
      outcome.xp = baseXp;
      outcome.coins = totalCoins;
      outcome.drops = baseDrops;

      s.xp = (s.xp || 0) + baseXp;
      s.coins = (s.coins || 0) + totalCoins;
      s.waterDrops = (s.waterDrops || 0) + baseDrops;

      /* Also level active pet XP in tandem */
      var pet = STATE.getActivePet(s);
      if (pet) pet.xp = (pet.xp || 0) + baseXp;

      /* Mark verified & fresh timestamp (restores gold from Mastery Rust too) */
      s.verifiedSkills[sk.id] = true;
      s.verifiedAt[sk.id] = Date.now();
      if (isPolish) s.polishedToday[sk.id] = STATE.getLocalDateKey(0);

      /* Learning Warmth (+2 Warmth to any incubating egg) */
      if (s.incubator && s.incubator.eggId && s.incubator.warmth < s.incubator.target) {
        s.incubator.warmth = Math.min(s.incubator.target, s.incubator.warmth + 2);
      }

      /* Daily Streak & Daily Quest progress */
      STATE.recordDailyLearningActivity(s, "skill");
      if (s.dailyQuests && s.dailyQuests.progress) {
        s.dailyQuests.progress.skills2 = Math.min(2, (s.dailyQuests.progress.skills2 || 0) + 1);
      }
      if (s.farm) s.farm.playCoinsEarnedThisCycle = false;

      /* Check Constellation completion (+100 Coins + 1 Meadow Egg / Rare Seed) */
      var cObj = DATA.constellationById[sk.constellationId];
      if (cObj && !s.constellations[cObj.id]) {
        var allDone = cObj.skills.every(function (id) { return Boolean(s.verifiedSkills[id]); });
        if (allDone) {
          s.constellations[cObj.id] = { completedAt: Date.now() };
          s.coins += 100;
          if (!s.eggs) s.eggs = {};
          s.eggs.meadow = (s.eggs.meadow || 0) + 1;
          if (s.farm && s.farm.seeds) s.farm.seeds.maple = (s.farm.seeds.maple || 0) + 1;
          if (!s.badges) s.badges = [];
          var badgeName = cObj.name + " Star";
          if (s.badges.indexOf(badgeName) === -1) s.badges.push(badgeName);
          outcome.constellationCompleted = cObj;
        }
      }

      /* Variable-Ratio Spark Surge Drop */
      if (!isPolish) {
        var surge = rollSparkSurge(s);
        if (surge) {
          if (surge.coins) s.coins += surge.coins;
          if (surge.seedId && s.farm && s.farm.seeds) s.farm.seeds[surge.seedId] = (s.farm.seeds[surge.seedId] || 0) + 1;
          if (surge.shards) {
            s.eggShards = (s.eggShards || 0) + surge.shards;
            if (s.eggShards >= 3) {
              s.eggShards -= 3;
              if (!s.eggs) s.eggs = {};
              s.eggs.river = (s.eggs.river || 0) + 1;
              surge.label += " 3/3 Shards forged a River Egg!";
            }
          }
          if (surge.shield) s.streakFreezeShields = Math.min(2, (s.streakFreezeShields || 0) + 1);
          outcome.surge = surge;
        }
      }

      /* Unlock Discovery Note every 2 verified skills */
      var vTotal = Object.keys(s.verifiedSkills).length;
      if (FP && FP.DISCOVERY_NOTES && vTotal % 2 === 0) {
        var nextNote = FP.DISCOVERY_NOTES.find(function (n) { return (s.discoveryNotes || []).indexOf(n) === -1; });
        if (nextNote) {
          if (!Array.isArray(s.discoveryNotes)) s.discoveryNotes = [];
          s.discoveryNotes.push(nextNote);
          outcome.noteUnlocked = nextNote;
        }
      }

      outcome.leveledUp = STATE.getExplorerProgress(s).level > prevLevel;
    });

    if (outcome.leveledUp && window.VCS_NOTIFY && typeof window.VCS_NOTIFY.reserveModal === "function") {
      window.VCS_NOTIFY.reserveModal("ez-levelup", 2500);
    }

    /* Sensory Juice & Audio */
    if (JUICE) {
      if (outcome.leveledUp || outcome.constellationCompleted) {
        JUICE.playChime("levelup");
        JUICE.spawnBurst(anchorEl, 26, "mythic");
      } else {
        JUICE.playChime(comboTierIdx + 1);
        JUICE.spawnBurst(anchorEl, 14, sk.domain);
      }
      JUICE.floatBadge(
        anchorEl,
        "+" + outcome.xp + " XP · +" + outcome.coins + " Coins · +" + outcome.drops + " Drops",
        outcome.constellationCompleted ? "gold" : "emerald"
      );
      JUICE.sweepXpBar(document.getElementById("visitor-meter-fill"));

      if (outcome.constellationCompleted) {
        JUICE.showBanner(
          "Constellation Complete: " + outcome.constellationCompleted.name + "!",
          "+100 Bonus Coins, +1 Meadow Egg & +1 Vermont Maple Seed!",
          "gold"
        );
      } else if (outcome.leveledUp) {
        var p = STATE.getExplorerProgress(updated);
        JUICE.showBanner("Level Up! Lv. " + p.level + " · " + p.title, "Your skills and companion are growing stronger!", "gold");
      }
    }

    /* Non-destructive hook for Pet Arena visual engagement suite (flying coins, shards, mood recovery, level-up fanfare) */
    try {
      var newProg = STATE.getExplorerProgress(updated);
      window.dispatchEvent(new CustomEvent("vcs:quickcheck-pass", {
        detail: {
          skillId: sk.id,
          xp: outcome.xp,
          coins: outcome.coins,
          drops: outcome.drops,
          leveledUp: outcome.leveledUp,
          newLevel: newProg ? newProg.level : 1,
          anchorEl: anchorEl
        }
      }));
    } catch (e) { /* ignore */ }

    /* Update card classes immediately */
    if (detailsEl) {
      detailsEl.classList.add("is-done-card");
      detailsEl.classList.remove("is-rusty-card");
    }

    /* Relational Mirroring Reaction Bubble + Spark Surge Display */
    if (qcBox) {
      var petObj = STATE.getActivePet(updated);
      var speaker = updated.scholarMode ? "Scholar Mentor" : (petObj ? petObj.name : "Lumi");
      var reactionMsg = (sk.reaction || "{pet} cheered for your mastery of this skill!").replace(/\{pet\}/g, speaker);

      var reactDiv = document.createElement("div");
      reactDiv.className = "qc-reaction-bubble";
      reactDiv.innerHTML =
        SHELL.renderArchetypeCrestSvg(updated.archetype, 26) +
        '<div><span class="qc-reaction-speaker">' + SHELL.escapeHtml(speaker) + ':</span> ' +
        SHELL.escapeHtml(reactionMsg) +
        (outcome.noteUnlocked ? '<div style="margin-top:0.25rem;color:#0d6e56;font-weight:700;">New Discovery Note unlocked on Companion!</div>' : '') +
        '</div>';
      qcBox.appendChild(reactDiv);

      if (outcome.surge) {
        var surgeEl = document.createElement("div");
        surgeEl.className = "qc-surge-box";
        surgeEl.textContent = "Rolling Spark Surge...";
        qcBox.appendChild(surgeEl);
        if (JUICE && !JUICE.isQuietMotion()) {
          JUICE.playAnticipation(surgeEl, function () {
            surgeEl.textContent = "★ " + outcome.surge.label;
            JUICE.playChime("mythic");
          }, "mythic");
        } else {
          surgeEl.textContent = "★ " + outcome.surge.label;
        }
      }
    }

    syncAllHud(updated);
    renderMissionBar(updated);
    refreshCardStatusBadges(updated);
  }

  /* ------------------------------------------------------------------------
     5. RENDER INTERACTIVE QUICK CHECK (ALL 5 FORMATS + RETRY ROTATION)
     ------------------------------------------------------------------------ */
  function renderQuickCheck(qcBox, sk, detailsEl, st, opts) {
    var o = opts || {};
    var isVerified = Boolean(st.verifiedSkills && st.verifiedSkills[sk.id]);
    var isRusty = STATE.isSkillRusty(st, sk.id);
    var featuredMap = getTodayFeaturedSet();
    var isFeatured = Boolean(featuredMap[sk.id]);

    qcBox.className = "quick-check" + (isVerified && !isRusty ? " is-verified" : "") + (isRusty ? " is-rusty-qc" : "");

    if (isVerified && !isRusty && !o.forcePractice) {
      qcBox.innerHTML =
        '<div class="qc-head">' +
          '<span class="qc-badge qc-badge--done">✓ Mastered</span>' +
          '<button type="button" class="text-action qc-practice-btn">Try another question</button>' +
        '</div>' +
        '<p style="margin:0;font-size:0.83rem;color:#065f46;font-weight:600;">Verified skill mastery! Practice unseen questions anytime to keep sharp.</p>';
      qcBox.querySelector(".qc-practice-btn").addEventListener("click", function () {
        renderQuickCheck(qcBox, sk, detailsEl, STATE.getState(), { forcePractice: true, isPolish: false, practiceOnly: true });
      });
      return;
    }

    var exclude = o.excludeIndices || [];
    var picked = pickQuestionForSkill(sk, st, exclude);
    var q = picked.item;
    if (!q) return;

    var isRetry = Boolean(o.isRetry);
    var isPolish = Boolean(isRusty || o.isPolish);
    var practiceOnly = Boolean(o.practiceOnly);

    var typeLabels = {
      mcq: "Quick Check",
      "spot-the-fix": "Spot the Fix",
      "tap-the-error": "Tap the Error",
      "quick-sort": "Quick Sort",
      "scenario-choice": "Scenario"
    };

    var rewardText = practiceOnly
      ? "Practice Round"
      : isPolish
        ? "Polish to restore gold (+20 Coins · +1 Drop)"
        : isRetry
          ? "Retry: +20 XP · +25 Coins · +1 Drop"
          : (isFeatured ? "★ 2x TODAY: +35 XP · +80 Coins · +4 Drops" : "+35 XP · +40 Coins · +2 Drops");

    qcBox.innerHTML =
      '<div class="qc-head">' +
        '<div style="display:flex;align-items:center;gap:0.4rem;">' +
          '<span class="qc-badge' + (isPolish ? " qc-badge--rusty" : "") + '">' + (isPolish ? "Polish Review" : "Quick Check") + '</span>' +
          '<span class="qc-type-pill">' + (typeLabels[q.type] || "Challenge") + '</span>' +
        '</div>' +
        '<span class="qc-reward-tag">' + rewardText + '</span>' +
      '</div>' +
      (q.scenario ? '<div class="qc-scenario">' + SHELL.formatRichText(q.scenario) + '</div>' : '') +
      (q.flawed ? '<div class="qc-flawed"><strong>Draft to Fix:</strong> ' + SHELL.formatRichText(q.flawed) + '</div>' : '') +
      '<p class="qc-question">' + SHELL.formatRichText(q.q) + '</p>' +
      '<div class="qc-interactive-host"></div>' +
      '<div class="qc-feedback" hidden></div>';

    var host = qcBox.querySelector(".qc-interactive-host");
    var fbEl = qcBox.querySelector(".qc-feedback");
    var answered = false;

    function onCorrect(triggerBtn) {
      if (answered) return;
      answered = true;
      fbEl.hidden = false;
      fbEl.className = "qc-feedback is-correct";
      fbEl.innerHTML = "✓ Spot on! " + SHELL.formatRichText(q.explain);

      try {
        window.dispatchEvent(new CustomEvent("vcs:telemetry", {
          detail: { zone: sk.domain || "thinking", correct: true, firstTry: !isRetry, itemId: sk.id, itemLabel: sk.title }
        }));
      } catch (e) { /* ignore */ }

      if (practiceOnly) {
        if (JUICE) JUICE.reward(triggerBtn, "✓ Sharp review!", "emerald", 2);
      } else {
        handleSkillSuccess(sk, picked.idx, isRetry, isPolish, triggerBtn, qcBox, detailsEl);
      }
    }

    function onWrong(triggerBtn) {
      if (answered) return;
      answered = true;
      comboTierIdx = Math.max(0, comboTierIdx - 1);
      syncAllHud(STATE.getState());
      if (JUICE) JUICE.gentleMiss(triggerBtn);

      try {
        window.dispatchEvent(new CustomEvent("vcs:telemetry", {
          detail: { zone: sk.domain || "thinking", correct: false, firstTry: !isRetry, itemId: sk.id, itemLabel: sk.title }
        }));
      } catch (e) { /* ignore */ }

      var frameClue = sk.template
        ? '<div style="margin-top:0.3rem;font-size:0.79rem;color:#78350f;"><strong>Re-check the Formula / Frame above:</strong> ' + SHELL.formatRichText(sk.template) + '</div>'
        : (sk.tip ? '<div style="margin-top:0.3rem;font-size:0.79rem;color:#78350f;"><strong>Skill Tip:</strong> ' + SHELL.formatRichText(sk.tip) + '</div>' : '');

      fbEl.hidden = false;
      fbEl.className = "qc-feedback is-wrong";
      fbEl.innerHTML =
        '<div><strong>Nice try — you\'ve got this!</strong> ' + SHELL.formatRichText(q.hint || q.explain) + '</div>' +
        frameClue +
        '<button type="button" class="qc-retry-btn">Try a Fresh Question →</button>';

      fbEl.querySelector(".qc-retry-btn").addEventListener("click", function () {
        var nextExcl = exclude.concat([picked.idx]);
        renderQuickCheck(qcBox, sk, detailsEl, STATE.getState(), {
          isRetry: true,
          isPolish: isPolish,
          practiceOnly: practiceOnly,
          forcePractice: o.forcePractice,
          excludeIndices: nextExcl
        });
      });
    }

    /* Render format-specific interactive controls */
    if (q.type === "tap-the-error") {
      var segWrap = document.createElement("div");
      segWrap.className = "qc-tap-segments";
      q.segments.forEach(function (segText, sIdx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "qc-seg-btn";
        btn.setAttribute("data-key-idx", String(sIdx + 1));
        btn.innerHTML = SHELL.formatRichText(segText);
        btn.addEventListener("click", function () {
          if (answered) return;
          segWrap.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
          if (sIdx === q.errorIndex) {
            btn.classList.add("is-correct");
            onCorrect(btn);
          } else {
            btn.classList.add("is-wrong");
            onWrong(btn);
          }
        });
        segWrap.appendChild(btn);
      });
      host.appendChild(segWrap);
    } else if (q.type === "quick-sort") {
      var picks = {};
      var listWrap = document.createElement("div");
      listWrap.className = "qc-sort-list";
      var itemOrder = shuffleIndices(q.items.length);

      itemOrder.forEach(function (itemIdx) {
        var it = q.items[itemIdx];
        var row = document.createElement("div");
        row.className = "qc-sort-row";
        row.innerHTML = '<div class="qc-sort-text">' + SHELL.formatRichText(it.text) + '</div><div class="qc-sort-pills"></div>';
        var pillWrap = row.querySelector(".qc-sort-pills");

        q.categories.forEach(function (cat) {
          var pBtn = document.createElement("button");
          pBtn.type = "button";
          pBtn.className = "qc-sort-pill";
          pBtn.textContent = cat;
          pBtn.addEventListener("click", function () {
            if (answered) return;
            picks[itemIdx] = cat;
            pillWrap.querySelectorAll(".qc-sort-pill").forEach(function (x) {
              x.classList.toggle("is-picked", x === pBtn);
            });
            checkBtn.disabled = Object.keys(picks).length < q.items.length;
          });
          pillWrap.appendChild(pBtn);
        });
        listWrap.appendChild(row);
      });

      var checkBtn = document.createElement("button");
      checkBtn.type = "button";
      checkBtn.className = "qc-sort-submit";
      checkBtn.textContent = "Check Matches";
      checkBtn.disabled = true;
      checkBtn.addEventListener("click", function () {
        if (answered) return;
        listWrap.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
        checkBtn.disabled = true;
        var allRight = q.items.every(function (it, idx) { return picks[idx] === it.category; });
        if (allRight) onCorrect(checkBtn);
        else onWrong(checkBtn);
      });

      host.appendChild(listWrap);
      host.appendChild(checkBtn);
    } else {
      /* mcq, spot-the-fix, scenario-choice — ALWAYS shuffle choice order on render! */
      var choicesWrap = document.createElement("div");
      choicesWrap.className = "qc-choices";
      var order = shuffleIndices(q.choices.length);

      order.forEach(function (origIdx, displayIdx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "qc-choice-btn";
        btn.setAttribute("data-key-idx", String(displayIdx + 1));
        btn.innerHTML = '<span class="qc-keycap">' + (displayIdx + 1) + '</span><span>' + SHELL.formatRichText(q.choices[origIdx]) + '</span>';
        btn.addEventListener("click", function () {
          if (answered) return;
          choicesWrap.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
          if (origIdx === q.answer) {
            btn.classList.add("is-correct");
            onCorrect(btn);
          } else {
            btn.classList.add("is-wrong");
            onWrong(btn);
          }
        });
        choicesWrap.appendChild(btn);
      });
      host.appendChild(choicesWrap);
    }
  }

  /* ------------------------------------------------------------------------
     6. BUILD 3-STATE SKILL CARDS & CONSTELLATION STRIPS
     ------------------------------------------------------------------------ */
  function getConstellationBadgeText(cId, st) {
    var c = DATA.constellationById[cId];
    if (!c) return "";
    var done = c.skills.filter(function (id) { return Boolean(st.verifiedSkills && st.verifiedSkills[id]); }).length;
    return "◆ " + c.name + ": " + done + "/" + c.skills.length;
  }

  function buildSkillCard(sk, st, featuredMap) {
    var isVerified = Boolean(st.verifiedSkills && st.verifiedSkills[sk.id]);
    var isRusty = STATE.isSkillRusty(st, sk.id);
    var isFeatured = Boolean(featuredMap[sk.id]);

    var details = document.createElement("details");
    details.className = "skill-item" +
      (isRusty ? " is-rusty-card" : isVerified ? " is-done-card" : "") +
      (isFeatured && !isVerified ? " is-featured-card" : "");
    details.setAttribute("data-id", sk.id);
    details.setAttribute("data-domain", sk.domain);
    details.setAttribute("data-grade", sk.gradeGroup);
    details.setAttribute("data-constellation", sk.constellationId || "");

    var statusPill = isRusty
      ? '<span class="skill-status-pill skill-status-pill--rusty">Rusty · Polish +20c</span>'
      : isVerified
        ? '<span class="skill-status-pill skill-status-pill--done">✓ Mastered</span>'
        : isFeatured
          ? '<span class="skill-status-pill skill-status-pill--featured">★ 2x Today</span>'
          : '<span class="skill-status-pill skill-status-pill--unexplored">+40 Coins</span>';

    var stepsHtml = sk.steps.map(function (s) {
      return "<li>" + SHELL.formatRichText(s) + "</li>";
    }).join("");

    var reg = window.VCS_CURRICULUM_REGISTRY;
    if (reg && typeof reg.normalizeItem === "function") {
      reg.normalizeItem(sk, "core_skill");
    }
    var bloomInfo = reg && typeof reg.getBloomInfo === "function"
      ? reg.getBloomInfo(sk.bloom_level)
      : { level: 3, tier: "Apply", shortLabel: "L3 Apply", xpMultiplier: 1.3 };

    var ssLabel = sk.sub_discipline || ({ civics: "Civics", economics: "Economics", geography: "Geography", history: "History" }[sk.ssDomain] || "Social Studies");
    var fwChips = ["C3"];
    var hay = ((sk.title || "") + " " + (sk.tag || "") + " " + (sk.summary || "") + " " + (sk.template || "")).toLowerCase();
    if (hay.indexOf("sift") !== -1 || hay.indexOf("corroborat") !== -1 || hay.indexOf("sourc") !== -1 || hay.indexOf("lateral") !== -1) fwChips.push("DIG/SHEG");
    if (hay.indexOf("chicago") !== -1 || hay.indexOf("footnote") !== -1 || hay.indexOf("cit") !== -1) fwChips.push("Chicago");
    if (hay.indexOf("map") !== -1 || hay.indexOf("todals") !== -1 || hay.indexOf("projection") !== -1 || sk.ssDomain === "geography") fwChips.push("USGS/Geo");
    if (hay.indexOf("ccot") !== -1 || hay.indexOf("empires") !== -1 || hay.indexOf("silk") !== -1 || hay.indexOf("trade") !== -1 || hay.indexOf("historiog") !== -1) fwChips.push("OER/AP");
    if (hay.indexOf("see") !== -1 && hay.indexOf("wonder") !== -1 || hay.indexOf("routine") !== -1 || hay.indexOf("harkness") !== -1 || hay.indexOf("debate") !== -1) fwChips.push("Harkness");
    if (sk.domain === "writing") fwChips.push("CCSS");
    var fwChipsHtml = fwChips.slice(0, 3).map(function (fw) {
      return '<span class="skill-fw-chip" title="Aligned framework: ' + SHELL.escapeHtml(fw) + '">' + SHELL.escapeHtml(fw) + '</span>';
    }).join("");
    var bloomChipHtml = '<span class="v2-bloom-chip v2-bloom-chip--l' + bloomInfo.level + '" title="Bloom\'s Taxonomy: ' + SHELL.escapeHtml(bloomInfo.tier) + ' (' + bloomInfo.xpMultiplier + 'x mastery weight)">' + SHELL.escapeHtml(bloomInfo.shortLabel) + '</span>';

    details.innerHTML =
      '<summary class="skill-summary">' +
        '<span class="skill-summary-main">' +
          '<span class="skill-meta">' +
            '<span class="skill-cat-tag">' + SHELL.escapeHtml(sk.tag) + '</span>' +
            '<span class="skill-const-chip" data-const-chip="' + SHELL.escapeHtml(sk.constellationId) + '">' + SHELL.escapeHtml(getConstellationBadgeText(sk.constellationId, st)) + '</span>' +
            statusPill +
          '</span>' +
          '<span class="skill-title">' + SHELL.formatRichText(sk.title) + '</span>' +
          '<span class="skill-tagline">' + SHELL.formatRichText(sk.summary) + '</span>' +
        '</span>' +
        '<span class="skill-plus" aria-hidden="true">+</span>' +
      '</summary>' +
      '<div class="skill-body">' +
        '<div class="skill-body-toolbar">' +
          '<div class="skill-toolbar-pills">' +
            '<span class="skill-ss-pill">Domain: ' + SHELL.escapeHtml(ssLabel) + '</span>' +
            bloomChipHtml +
            fwChipsHtml +
          '</div>' +
          '<button type="button" class="read-aloud-btn" data-speak-id="' + SHELL.escapeHtml(sk.id) + '" aria-pressed="false">' +
            SHELL.ICONS.speaker + ' <span>Read Aloud</span>' +
          '</button>' +
        '</div>' +
        '<ol class="skill-steps">' + stepsHtml + '</ol>' +
        '<div class="skill-template">' +
          '<div class="skill-template-text"><strong>Formula / Frame:</strong> ' + SHELL.formatRichText(sk.template) + '</div>' +
          '<button type="button" class="copy-tpl-btn">Copy Frame</button>' +
        '</div>' +
        '<div class="skill-duo">' +
          '<p class="skill-example"><strong>Example:</strong> ' + SHELL.formatRichText(sk.example) + '</p>' +
          '<p class="skill-tip"><strong>Tip:</strong> ' + SHELL.formatRichText(sk.tip) + '</p>' +
        '</div>' +
        '<div class="quick-check"></div>' +
      '</div>';

    var qcBox = details.querySelector(".quick-check");
    var qcRendered = false;

    details.addEventListener("toggle", function () {
      if (details.open) {
        ui.activeCardId = sk.id;
        if (!isBulkToggling && !allExpanded) {
          promoteSkillCardToStage(details);
        }
        if (JUICE) JUICE.playChime("open");
        if (!qcRendered) {
          qcRendered = true;
          renderQuickCheck(qcBox, sk, details, STATE.getState());
        }
      } else {
        if (!isBulkToggling) {
          restoreSkillCardToList(details);
        }
        if (ui.speakingSkillId === sk.id) {
          STATE.stopSpeech();
          ui.speakingSkillId = null;
          syncReadAloudButtons();
        }
        if (ui.activeCardId === sk.id) ui.activeCardId = null;
      }
      updateToggleAllLabel();
    });

    details.querySelector(".read-aloud-btn").addEventListener("click", function (ev) {
      toggleReadAloud(sk, ev.currentTarget);
    });

    /* Copy Frame button — float toast cleanly ABOVE the formula box (zero text overlap!) */
    var copyBtn = details.querySelector(".copy-tpl-btn");
    var tplBox = details.querySelector(".skill-template");
    copyBtn.addEventListener("click", function () {
      var plainTemplate = sk.template.replace(/\*/g, "");
      var copyFn = JUICE ? JUICE.copyText : function (t) { return navigator.clipboard.writeText(t); };
      copyFn(plainTemplate).then(function () {
        copyBtn.textContent = "✓ Copied! Paste in Doc";
        setTimeout(function () { copyBtn.textContent = "Copy Frame"; }, 2200);
      }).catch(function () { /* ignore */ });
      if (JUICE) {
        var r = copyBtn.getBoundingClientRect();
        var tr = tplBox ? tplBox.getBoundingClientRect() : r;
        JUICE.floatBadge({ x: r.left + r.width / 2, y: tr.top - 6 }, "✓ Copied! Paste in Doc", "cobalt");
      }
    });

    return details;
  }

  var isBulkToggling = false;

  function restoreSkillCardToList(details) {
    if (!details || !details._homeList) return;
    var stage = details.parentElement && details.parentElement.classList.contains("skill-expanded-stage")
      ? details.parentElement
      : null;
    if (!stage) return;
    var list = details._homeList;
    var targetIdx = typeof details._homeIdx === "number" ? details._homeIdx : list.children.length;
    var inserted = false;
    for (var i = 0; i < list.children.length; i++) {
      var child = list.children[i];
      if (typeof child._homeIdx === "number" && child._homeIdx > targetIdx) {
        list.insertBefore(details, child);
        inserted = true;
        break;
      }
    }
    if (!inserted) list.appendChild(details);
    if (!stage.children.length) stage.hidden = true;
  }

  function restoreAllStagedCards(closeCards) {
    document.querySelectorAll(".skill-expanded-stage .skill-item").forEach(function (card) {
      if (closeCards) card.open = false;
      restoreSkillCardToList(card);
    });
  }

  function promoteSkillCardToStage(details) {
    if (!details) return;
    var block = details.closest(".grade-block");
    if (!block) return;
    var stage = block.querySelector(".skill-expanded-stage");
    if (!stage) return;

    /* Collapse & restore any other expanded card in this grade block so 3 columns stay balanced */
    var prevCards = stage.querySelectorAll(".skill-item");
    prevCards.forEach(function (other) {
      if (other !== details) {
        other.open = false;
        restoreSkillCardToList(other);
      }
    });

    /* Only promote to full-width row when multiple columns are visible */
    var visibleCols = block.querySelectorAll(".skill-column:not(.is-hidden)").length;
    if (visibleCols < 2) return;

    if (details.parentElement !== stage) {
      stage.appendChild(details);
    }
    stage.hidden = false;
    try {
      var rect = stage.getBoundingClientRect();
      if (rect.top < 76 || rect.top > window.innerHeight * 0.68) {
        stage.scrollIntoView({ behavior: JUICE && JUICE.isQuietMotion() ? "auto" : "smooth", block: "nearest" });
      }
    } catch (e) { /* ignore */ }
  }

  function renderGradeSections() {
    var host = document.getElementById("grade-sections-host");
    if (!host) return;
    host.innerHTML = "";
    var st = STATE.getState();
    var featuredMap = getTodayFeaturedSet();

    DATA.gradeAreas.forEach(function (ga) {
      var section = document.createElement("section");
      section.className = "grade-block";
      section.id = "grade-" + ga.id;
      section.setAttribute("data-grade", ga.id);

      var gradeConsts = DATA.constellations.filter(function (c) { return c.gradeGroup === ga.id; });
      var constHtml = gradeConsts.map(function (c) {
        var done = c.skills.filter(function (id) { return Boolean(st.verifiedSkills && st.verifiedSkills[id]); }).length;
        var isComplete = done === c.skills.length;
        return '<button type="button" class="constellation-pill' + (isComplete ? " is-complete" : "") + '" data-const-filter="' + c.id + '">' +
          '<span>' + (isComplete ? "★ " : "◆ ") + SHELL.escapeHtml(c.name) + '</span>' +
          '<span class="constellation-count">' + (isComplete ? "Complete" : done + "/" + c.skills.length) + '</span>' +
        '</button>';
      }).join("");

      section.innerHTML =
        '<div class="grade-block-header">' +
          '<h2>' + SHELL.escapeHtml(ga.label) + '</h2>' +
          '<p class="grade-block-focus">' + SHELL.escapeHtml(ga.focus) + '</p>' +
        '</div>' +
        '<div class="constellation-strip" aria-label="Grade Constellations">' + constHtml + '</div>' +
        '<div class="skill-expanded-stage" hidden aria-label="Active Skill Guide"></div>' +
        '<div class="skill-grid">' +
          '<div class="skill-column skill-column--reading" data-skill="reading">' +
            '<h3 class="skill-heading skill-heading--reading"><span>Reading</span><span class="skill-count-pill">6</span></h3>' +
            '<div class="skill-list"></div>' +
          '</div>' +
          '<div class="skill-column skill-column--writing" data-skill="writing">' +
            '<h3 class="skill-heading skill-heading--writing"><span>Writing</span><span class="skill-count-pill">6</span></h3>' +
            '<div class="skill-list"></div>' +
          '</div>' +
          '<div class="skill-column skill-column--thinking" data-skill="thinking">' +
            '<h3 class="skill-heading skill-heading--thinking"><span>Thinking</span><span class="skill-count-pill">6</span></h3>' +
            '<div class="skill-list"></div>' +
          '</div>' +
        '</div>';

      section.querySelectorAll("[data-const-filter]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var cid = btn.getAttribute("data-const-filter");
          ui.constellation = ui.constellation === cid ? "" : cid;
          applyFilters();
        });
      });

      var gradeSkills = DATA.skills.filter(function (s) { return s.gradeGroup === ga.id; });
      gradeSkills.forEach(function (sk) {
        var list = section.querySelector('.skill-column[data-skill="' + sk.domain + '"] .skill-list');
        if (list) {
          var cardEl = buildSkillCard(sk, st, featuredMap);
          cardEl._homeList = list;
          cardEl._homeIdx = list.children.length;
          list.appendChild(cardEl);
        }
      });

      host.appendChild(section);
    });
  }

  function refreshCardStatusBadges(st) {
    var featuredMap = getTodayFeaturedSet();
    document.querySelectorAll(".skill-item").forEach(function (item) {
      var sid = item.getAttribute("data-id");
      var cid = item.getAttribute("data-constellation");
      var isVerified = Boolean(st.verifiedSkills && st.verifiedSkills[sid]);
      var isRusty = STATE.isSkillRusty(st, sid);
      var isFeatured = Boolean(featuredMap[sid]);

      item.classList.toggle("is-done-card", isVerified && !isRusty);
      item.classList.toggle("is-rusty-card", isRusty);
      item.classList.toggle("is-featured-card", isFeatured && !isVerified);

      var pill = item.querySelector(".skill-status-pill");
      if (pill) {
        if (isRusty) { pill.className = "skill-status-pill skill-status-pill--rusty"; pill.textContent = "Rusty · Polish +20c"; }
        else if (isVerified) { pill.className = "skill-status-pill skill-status-pill--done"; pill.textContent = "✓ Mastered"; }
        else if (isFeatured) { pill.className = "skill-status-pill skill-status-pill--featured"; pill.textContent = "★ 2x Today"; }
        else { pill.className = "skill-status-pill skill-status-pill--unexplored"; pill.textContent = "+40 Coins"; }
      }

      var cChip = item.querySelector(".skill-const-chip");
      if (cChip && cid) cChip.textContent = getConstellationBadgeText(cid, st);
    });

    document.querySelectorAll("[data-const-filter]").forEach(function (btn) {
      var cid = btn.getAttribute("data-const-filter");
      var c = DATA.constellationById[cid];
      if (!c) return;
      var done = c.skills.filter(function (id) { return Boolean(st.verifiedSkills && st.verifiedSkills[id]); }).length;
      var complete = done === c.skills.length;
      btn.classList.toggle("is-complete", complete);
      btn.classList.toggle("is-active", ui.constellation === cid);
      btn.innerHTML = '<span>' + (complete ? "★ " : "◆ ") + SHELL.escapeHtml(c.name) + '</span>' +
        '<span class="constellation-count">' + (complete ? "Complete" : done + "/" + c.skills.length) + '</span>';
    });
  }

  /* ------------------------------------------------------------------------
     7. COLLAPSIBLE "PICK YOUR NEXT MISSION" 3-CARD BAR + LIVE COUNTDOWN
     ------------------------------------------------------------------------ */
  function jumpToSkill(skillId) {
    var sk = DATA.byId[skillId];
    if (!sk) return;
    if (ui.grade !== "all" && ui.grade !== sk.gradeGroup) {
      ui.grade = sk.gradeGroup;
      STATE.updateState(function (s) { s.gradeFilter = ui.grade; });
    }
    ui.skill = "all";
    ui.constellation = "";
    ui.query = "";
    var searchInputEl = document.getElementById("skill-search");
    if (searchInputEl) searchInputEl.value = "";
    syncSearchClearBtn();
    applyFilters();

    var card = document.querySelector('.skill-item[data-id="' + skillId + '"]');
    if (card) {
      card.open = true;
      card.scrollIntoView({ behavior: JUICE && JUICE.isQuietMotion() ? "auto" : "smooth", block: "center" });
    }
  }

  function renderMissionBar(st) {
    var grid = document.getElementById("mission-grid");
    if (!grid) return;
    grid.hidden = ui.missionsCollapsed;

    var activeGrade = ui.grade === "all" ? "6" : ui.grade;
    var gradeConsts = DATA.constellations.filter(function (c) { return c.gradeGroup === activeGrade; });

    /* 1. Quick Win: unverified skill closest to completing a Constellation */
    var quickWinSkill = null;
    var quickWinNote = "";
    var bestScore = -1;
    gradeConsts.forEach(function (c) {
      var unverified = c.skills.filter(function (id) { return !(st.verifiedSkills && st.verifiedSkills[id]); });
      if (!unverified.length) return;
      var done = c.skills.length - unverified.length;
      if (done > bestScore) {
        bestScore = done;
        quickWinSkill = DATA.byId[unverified[0]];
        quickWinNote = (c.skills.length - done) + " left for " + c.name + " (+100c)";
      }
    });
    if (!quickWinSkill) {
      quickWinSkill = DATA.skills.find(function (sk) { return !(st.verifiedSkills && st.verifiedSkills[sk.id]); }) || DATA.skills[0];
      quickWinNote = "Pass Quick Check for +40 Coins & +2 Drops";
    }

    /* 2. Today's 2x Mystery Skill + Live Countdown */
    var mysteryId = STATE.getDailyMysterySkillId(DATA.skills, activeGrade);
    var mysterySk = DATA.byId[mysteryId] || DATA.skills[0];
    var timeLeft = STATE.getTimeUntilLocalMidnight().hhmm;

    /* 3. Urgent Action (Wilting Crops > Rusty Skill > Water Drops Ready > Boss Battle) */
    var farmUrg = STATE.getFarmUrgency(st);
    var rustySk = DATA.skills.find(function (sk) { return STATE.isSkillRusty(st, sk.id); });
    var urgentCard = null;
    if (!st.scholarMode && farmUrg.wilting > 0) {
      urgentCard = {
        tag: "Urgent · My Farm",
        title: (farmUrg.wilting === 1 ? "Crop Wilting" : "Crops Wilting") + " on My Farm!",
        sub: farmUrg.wilting + " " + (farmUrg.wilting === 1 ? "plot needs" : "plots need") + " 1 Water Drop to revive",
        href: "pets.html?tab=farm"
      };
    } else if (rustySk) {
      urgentCard = { tag: "Urgent · Restore Gold", title: "Rusty Skill Ready to Polish", sub: rustySk.title + " (+20 Coins · +1 Drop)", skillId: rustySk.id };
    } else if (!st.scholarMode && farmUrg.ripe > 0) {
      urgentCard = {
        tag: "Ready · Harvest",
        title: farmUrg.ripe + " Ripe " + (farmUrg.ripe === 1 ? "Crop" : "Crops") + " Ready to Harvest!",
        sub: "Harvest for Golden 3x or Mythic 5x Coins",
        href: "pets.html?tab=farm"
      };
    } else if (!st.scholarMode && farmUrg.drops > 0) {
      urgentCard = {
        tag: "Farm Ready",
        title: farmUrg.drops + " Water " + (farmUrg.drops === 1 ? "Drop" : "Drops") + " Ready!",
        sub: "Water your Cozy Farm plots to grow crops",
        href: "pets.html?tab=farm"
      };
    } else {
      urgentCard = { tag: "Boss Challenge", title: "Face The Quote-Bomb Golem", sub: "5-question multi-format Boss gauntlet (+120c)", href: "pets.html?tab=bosses" };
    }

    grid.innerHTML =
      '<button type="button" class="mission-card" data-jump-skill="' + SHELL.escapeHtml(quickWinSkill.id) + '">' +
        '<span class="mission-card-top"><span>Quick Win</span><span>Grade ' + SHELL.escapeHtml(quickWinSkill.gradeGroup) + '</span></span>' +
        '<strong>' + SHELL.formatRichText(quickWinSkill.title) + '</strong>' +
        '<span class="mission-card-sub">' + SHELL.escapeHtml(quickWinNote) + '</span>' +
      '</button>' +

      '<button type="button" class="mission-card mission-card--mystery" data-jump-skill="' + SHELL.escapeHtml(mysterySk.id) + '">' +
        '<span class="mission-card-top"><span>★ Today\'s 2x Mystery</span><span id="mystery-countdown">Resets in ' + timeLeft + '</span></span>' +
        '<strong>' + SHELL.formatRichText(mysterySk.title) + '</strong>' +
        '<span class="mission-card-sub">Double Coins (+80c) &amp; Double Water Drops (+4)</span>' +
      '</button>' +

      (urgentCard.href
        ? '<a class="mission-card mission-card--urgent" href="' + urgentCard.href + '">' +
            '<span class="mission-card-top"><span>' + SHELL.escapeHtml(urgentCard.tag) + '</span><span>Go →</span></span>' +
            '<strong>' + SHELL.escapeHtml(urgentCard.title) + '</strong>' +
            '<span class="mission-card-sub">' + SHELL.escapeHtml(urgentCard.sub) + '</span>' +
          '</a>'
        : '<button type="button" class="mission-card mission-card--urgent" data-jump-skill="' + SHELL.escapeHtml(urgentCard.skillId) + '">' +
            '<span class="mission-card-top"><span>' + SHELL.escapeHtml(urgentCard.tag) + '</span><span>Polish →</span></span>' +
            '<strong>' + SHELL.escapeHtml(urgentCard.title) + '</strong>' +
            '<span class="mission-card-sub">' + SHELL.escapeHtml(urgentCard.sub) + '</span>' +
          '</button>');

    grid.querySelectorAll("[data-jump-skill]").forEach(function (b) {
      b.addEventListener("click", function () { jumpToSkill(b.getAttribute("data-jump-skill")); });
    });
  }

  /* ------------------------------------------------------------------------
     8. FILTERING, GRADE MEMORY & HUD SYNC
     ------------------------------------------------------------------------ */
  var gradeButtons = document.querySelectorAll("[data-grade-filter]");
  var skillButtons = document.querySelectorAll("[data-skill-filter]");
  var searchInput = document.getElementById("skill-search");
  var searchClearBtn = document.getElementById("skill-search-clear");
  var statusEl = document.getElementById("filter-status");
  var emptyStateEl = document.getElementById("empty-state");
  var resetBtn = document.getElementById("reset-filters");
  var clearConstBtn = document.getElementById("clear-constellation-btn");
  var toggleAllBtn = document.getElementById("toggle-all-skills");
  var allExpanded = false;

  function syncSearchClearBtn() {
    if (!searchClearBtn || !searchInput) return;
    searchClearBtn.hidden = !(searchInput.value && searchInput.value.length > 0);
  }

  function updateToggleAllLabel() {
    if (!toggleAllBtn) return;
    var visible = document.querySelectorAll(".grade-block:not(.is-hidden) .skill-item:not(.is-hidden)");
    var openCount = 0;
    visible.forEach(function (item) { if (item.open) openCount += 1; });
    allExpanded = visible.length > 0 && openCount === visible.length;
    toggleAllBtn.textContent = allExpanded ? "Collapse all" : "Expand all";
    toggleAllBtn.hidden = visible.length === 0;
  }

  function applyFilters() {
    syncSearchClearBtn();
    gradeButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-grade-filter") === ui.grade);
    });
    skillButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-skill-filter") === ui.skill);
    });
    document.querySelectorAll("[data-const-filter]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-const-filter") === ui.constellation);
    });

    var q = ui.query.trim().toLowerCase();
    var totalVisible = 0;

    document.querySelectorAll(".grade-block").forEach(function (block) {
      var gradeId = block.getAttribute("data-grade");
      var gradeMatches = ui.grade === "all" || gradeId === ui.grade;
      var visibleCols = 0;

      /* Evaluate matching across ALL skill cards in this block (including any promoted in .skill-expanded-stage) */
      block.querySelectorAll(".skill-column").forEach(function (col) {
        var dom = col.getAttribute("data-skill");
        var domMatches = ui.skill === "all" || dom === ui.skill;
        var colCount = 0;

        block.querySelectorAll('.skill-item[data-domain="' + dom + '"]').forEach(function (item) {
          var cid = item.getAttribute("data-constellation");
          var constMatch = !ui.constellation || cid === ui.constellation;
          var textMatch = !q || item.textContent.toLowerCase().indexOf(q) !== -1;
          var matches = gradeMatches && domMatches && constMatch && textMatch;
          item.classList.toggle("is-hidden", !matches);
          if (!matches && item.parentElement && item.parentElement.classList.contains("skill-expanded-stage")) {
            item.open = false;
            restoreSkillCardToList(item);
          }
          if (matches) colCount += 1;
        });

        var showCol = gradeMatches && domMatches && colCount > 0;
        col.classList.toggle("is-hidden", !showCol);
        var pill = col.querySelector(".skill-count-pill");
        if (pill) pill.textContent = String(colCount);
        if (showCol) {
          visibleCols += 1;
          totalVisible += colCount;
        }
      });

      var grid = block.querySelector(".skill-grid");
      if (grid) {
        grid.classList.toggle("is-single-skill", visibleCols === 1);
        grid.classList.toggle("is-two-skills", visibleCols === 2);
      }
      var stage = block.querySelector(".skill-expanded-stage");
      if (stage) {
        if (visibleCols < 2 && stage.children.length) {
          Array.prototype.slice.call(stage.children).forEach(restoreSkillCardToList);
        }
        stage.hidden = !gradeMatches || !stage.querySelector(".skill-item:not(.is-hidden)");
      }
      block.classList.toggle("is-hidden", !(gradeMatches && visibleCols > 0));
    });

    if (emptyStateEl) emptyStateEl.hidden = totalVisible > 0;
    if (clearConstBtn) clearConstBtn.hidden = !ui.constellation;
    if (resetBtn) resetBtn.hidden = ui.grade === "all" && ui.skill === "all" && !ui.constellation && !q;

    if (statusEl) {
      var gradeNames = { all: "All 4 Grades", "6": "Grade 6", "8": "Grade 8", "9": "Grade 9", "11-12": "Grades 11/12" };
      var parts = ["Showing " + totalVisible + (totalVisible === 1 ? " skill" : " skills"), gradeNames[ui.grade] || "All Grades"];
      if (ui.constellation && DATA.constellationById[ui.constellation]) parts.push("◆ " + DATA.constellationById[ui.constellation].name);
      if (ui.skill !== "all") parts.push(ui.skill.charAt(0).toUpperCase() + ui.skill.slice(1));
      if (q) parts.push("“" + ui.query.trim() + "”");
      statusEl.textContent = parts.join(" · ");
    }

    updateToggleAllLabel();
  }

  function syncAllHud(st) {
    var s = st || STATE.getState();
    var prog = STATE.getExplorerProgress(s);
    var mult = STATE.getStreakMultiplier(s);
    var atRisk = STATE.isStreakAtRisk(s);
    var checkedCount = Object.keys(s.verifiedSkills || {}).length;
    var milestone = STATE.getClosestMilestone(s, DATA.skills, DATA.constellations);
    var comboVal = COMBO_TIERS[comboTierIdx];

    var crestEl = document.getElementById("visitor-crest");
    var levelEl = document.getElementById("visitor-level-text");
    var titleEl = document.getElementById("visitor-title-tag");
    var goalEl = document.getElementById("visitor-goal-prompt");
    var comboEl = document.getElementById("visitor-combo-pill");
    var fillEl = document.getElementById("visitor-meter-fill");
    var barEl = document.getElementById("visitor-progressbar");
    var streakEl = document.getElementById("visitor-streak-chip");
    var dropsEl = document.getElementById("visitor-drops-chip");
    var checkedEl = document.getElementById("visitor-checked-chip");
    var footerPetBtn = document.getElementById("footer-pet-btn");

    if (crestEl) crestEl.innerHTML = SHELL.renderArchetypeCrestSvg(s.archetype, 26);
    if (levelEl) levelEl.textContent = "Lv. " + prog.level + " · " + prog.title;
    if (titleEl) titleEl.textContent = STATE.getTitleLabel(s.equippedTitle);
    if (goalEl) goalEl.textContent = milestone.label;
    if (comboEl) {
      comboEl.textContent = "Combo " + comboVal.toFixed(1) + "x";
      comboEl.classList.toggle("is-hot", comboTierIdx >= 2);
    }
    if (fillEl) fillEl.style.width = prog.pct + "%";
    if (barEl) barEl.setAttribute("aria-valuenow", String(prog.pct));

    if (streakEl) {
      streakEl.classList.toggle("is-at-risk", atRisk);
      streakEl.textContent = atRisk
        ? "🔥 At Risk (" + s.streak.days + "d)"
        : "🔥 " + ((s.streak && s.streak.days) || 0) + "d · " + mult.toFixed(2).replace(/\.00$/, ".0") + "x";
    }
    if (dropsEl) dropsEl.textContent = "💧 " + (s.waterDrops || 0);
    if (checkedEl) checkedEl.textContent = "✓ " + checkedCount + "/" + DATA.skills.length;
    if (footerPetBtn) footerPetBtn.textContent = s.scholarMode ? "Open Scholar Hub →" : "Open Pet Arena & Farm →";

    document.querySelectorAll("[data-grade-progress]").forEach(function (badge) {
      var g = badge.getAttribute("data-grade-progress");
      var subset = g === "all" ? DATA.skills : DATA.skills.filter(function (x) { return x.gradeGroup === g; });
      var done = subset.filter(function (x) { return Boolean(s.verifiedSkills && s.verifiedSkills[x.id]); }).length;
      badge.textContent = done + "/" + subset.length;
    });

    /* Goal-gradient micro-nudge inside each grade card */
    document.querySelectorAll("[data-grade-nudge]").forEach(function (el) {
      var g = el.getAttribute("data-grade-nudge");
      if (g === "all") {
        el.textContent = checkedCount + " of " + DATA.skills.length + " mastered";
        return;
      }
      var gConsts = DATA.constellations.filter(function (c) { return c.gradeGroup === g; });
      var near = null;
      gConsts.forEach(function (c) {
        var d = c.skills.filter(function (id) { return Boolean(s.verifiedSkills && s.verifiedSkills[id]); }).length;
        if (d > 0 && d < c.skills.length && (!near || d > near.d)) near = { c: c, d: d };
      });
      el.textContent = near ? (near.c.skills.length - near.d) + " left for " + near.c.name : "6 Constellations";
    });
  }

  /* ------------------------------------------------------------------------
     9. COMPETITIVE PEER "SKILL GAUNTLET" BUILDER & INCOMING URL MODAL
     ------------------------------------------------------------------------ */
  function openGauntletBuilder() {
    var dlg = document.getElementById("gauntlet-dialog");
    var body = document.getElementById("gauntlet-dialog-body");
    var title = document.getElementById("gauntlet-dialog-title");
    if (!dlg || !body) return;

    var st = STATE.getState();
    var verifiedIds = Object.keys(st.verifiedSkills || {}).filter(function (id) { return Boolean(DATA.byId[id]); });
    title.textContent = "Challenge a Friend — Skill Gauntlet";

    if (verifiedIds.length < 3) {
      body.innerHTML =
        '<p class="vcs-modal-sub">Pass at least <strong>3 Quick Checks</strong> first to build a custom 3-skill Gauntlet link for classmates! (You currently have ' + verifiedIds.length + '/3.)</p>' +
        '<button type="button" class="vcs-primary-btn" id="g-close-not-enough">Got it</button>';
      body.querySelector("#g-close-not-enough").addEventListener("click", function () { dlg.close(); });
      dlg.showModal();
      return;
    }

    var selected = verifiedIds.slice(0, 3);

    function renderBuilder() {
      var itemsHtml = verifiedIds.map(function (id) {
        var sk = DATA.byId[id];
        var isSel = selected.indexOf(id) !== -1;
        return '<button type="button" class="gauntlet-pick-item' + (isSel ? " is-selected" : "") + '" data-gpick="' + id + '">' +
          '<span>' + (isSel ? "✓" : "○") + '</span><span><strong>G' + sk.gradeGroup + '</strong> · ' + SHELL.escapeHtml(sk.title) + '</span>' +
        '</button>';
      }).join("");

      var baseUrl = window.location.origin + window.location.pathname;
      var fromName = encodeURIComponent(st.studentId === "guest" ? "Classmate" : st.studentDisplay);
      var link = selected.length === 3
        ? baseUrl + "?gauntlet=" + selected.join(",") + "&from=" + fromName + "&score=3&sec=45"
        : "";

      body.innerHTML =
        '<p class="vcs-modal-sub">Pick exactly <strong>3 verified skills</strong> below (' + selected.length + '/3 selected). Share your link so a classmate can try to beat your 3/3 benchmark!</p>' +
        '<div class="gauntlet-pick-grid">' + itemsHtml + '</div>' +
        (link
          ? '<label class="vcs-field-label" for="gauntlet-share-url">Your Challenge Link</label>' +
            '<input type="text" readonly class="gauntlet-url-box" id="gauntlet-share-url" value="' + SHELL.escapeHtml(link) + '">' +
            '<div style="display:flex;gap:0.5rem;flex-wrap:wrap;">' +
              '<button type="button" class="vcs-primary-btn" id="copy-gauntlet-link">Copy Challenge Link</button>' +
              '<button type="button" class="vcs-sm-btn" id="test-gauntlet-now">Play &amp; Set My Real Time</button>' +
            '</div>'
          : '<p style="font-size:0.82rem;color:#b83d24;font-weight:700;">Select ' + (3 - selected.length) + ' more skill(s) to generate your link.</p>');

      body.querySelectorAll("[data-gpick]").forEach(function (b) {
        b.addEventListener("click", function () {
          var id = b.getAttribute("data-gpick");
          var idx = selected.indexOf(id);
          if (idx !== -1) selected.splice(idx, 1);
          else if (selected.length < 3) selected.push(id);
          renderBuilder();
        });
      });

      var copyBtn = body.querySelector("#copy-gauntlet-link");
      if (copyBtn) {
        copyBtn.addEventListener("click", function () {
          JUICE.copyText(link).then(function () {
            copyBtn.textContent = "✓ Link Copied!";
            JUICE.floatBadge(copyBtn, "Challenge link copied!", "cobalt");
          });
        });
      }
      var playBtn = body.querySelector("#test-gauntlet-now");
      if (playBtn) {
        playBtn.addEventListener("click", function () {
          launchGauntletRunner(selected, st.studentDisplay || "You", null, null, true);
        });
      }
    }

    renderBuilder();
    dlg.showModal();
  }

  function launchGauntletRunner(skillIds, fromName, targetScore, targetSec, isAuthoring) {
    var dlg = document.getElementById("gauntlet-dialog");
    var body = document.getElementById("gauntlet-dialog-body");
    var title = document.getElementById("gauntlet-dialog-title");
    if (!dlg || !body) return;

    var skills = skillIds.map(function (id) { return DATA.byId[id]; }).filter(Boolean);
    if (skills.length < 3) return;

    var step = 0;
    var score = 0;
    var startedAt = Date.now();
    var hash = STATE.fnv1aHex(skillIds.slice().sort().join(",") + "|" + fromName, "GAUNTLET");

    title.textContent = isAuthoring
      ? "Set Your Benchmark Time (3 Questions)"
      : fromName + " Challenged You!";

    function renderStep() {
      if (step >= skills.length) {
        var elapsedSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        if (isAuthoring) {
          var baseUrl = window.location.origin + window.location.pathname;
          var url = baseUrl + "?gauntlet=" + skillIds.join(",") + "&from=" + encodeURIComponent(fromName) + "&score=" + score + "&sec=" + elapsedSec;
          body.innerHTML =
            '<div class="qc-feedback is-correct" style="margin-top:0;margin-bottom:0.8rem;">Benchmark Recorded: <strong>' + score + '/3 in ' + elapsedSec + 's!</strong></div>' +
            '<input type="text" readonly class="gauntlet-url-box" value="' + SHELL.escapeHtml(url) + '">' +
            '<button type="button" class="vcs-primary-btn" id="copy-bench-url">Copy Challenge Link</button>';
          body.querySelector("#copy-bench-url").addEventListener("click", function (ev) {
            JUICE.copyText(url);
            ev.currentTarget.textContent = "✓ Link Copied!";
          });
          return;
        }

        var beatMark = (score > targetScore) || (score === targetScore && elapsedSec < targetSec);
        var payCheck = STATE.canPayGauntlet(STATE.getState(), hash);
        var coinsWon = 0;
        var dropsWon = 0;

        if (payCheck.allowed && score >= 2) {
          coinsWon = 50 + (beatMark ? 25 : 0);
          dropsWon = 2;
          STATE.updateState(function (s) {
            s.coins += coinsWon;
            s.waterDrops += dropsWon;
            STATE.recordPaidGauntlet(s, hash);
          });
          if (JUICE) JUICE.playChime("celebrate");
        }

        var payoutNote = !payCheck.allowed
          ? (payCheck.reason === "already_completed"
              ? "You already claimed Coins for this specific gauntlet today—great practice!"
              : "You reached today's 2 paid Peer Gauntlet cap—awesome extra practice!")
          : score < 2
            ? "Score at least 2/3 to earn the +50 Coin Gauntlet reward—try again!"
            : "Earned +" + coinsWon + " Coins & +" + dropsWon + " Water Drops" + (beatMark ? " (includes +25 Bonus for beating " + fromName + "!)" : "!");

        body.innerHTML =
          '<div class="qc-feedback is-correct" style="margin-top:0;margin-bottom:0.75rem;">' +
            '<strong>Gauntlet Complete!</strong> You scored <strong>' + score + '/3 in ' + elapsedSec + 's</strong> vs. ' + SHELL.escapeHtml(fromName) + '\'s ' + targetScore + '/3 in ' + targetSec + 's.' +
          '</div>' +
          '<p style="font-weight:700;font-size:0.9rem;">' + SHELL.escapeHtml(payoutNote) + '</p>' +
          '<button type="button" class="vcs-primary-btn" id="finish-gauntlet-btn">Back to Skills Hub</button>';
        body.querySelector("#finish-gauntlet-btn").addEventListener("click", function () { dlg.close(); });
        return;
      }

      var sk = skills[step];
      /* Pick an MCQ/spot-the-fix/scenario item for clean timed gauntlet pacing */
      var q = sk.quizzes.find(function (item) { return Array.isArray(item.choices); }) || sk.quizzes[0];
      var order = shuffleIndices(q.choices.length);

      body.innerHTML =
        (!isAuthoring
          ? '<p class="vcs-modal-sub"><strong>' + SHELL.escapeHtml(fromName) + '</strong> scored <strong>' + targetScore + '/3 in ' + targetSec + 's</strong> — can you beat it?</p>'
          : '') +
        '<div class="qc-head"><span class="qc-badge">Question ' + (step + 1) + ' of 3</span><span class="qc-reward-tag">' + SHELL.escapeHtml(sk.title) + '</span></div>' +
        (q.scenario ? '<div class="qc-scenario">' + SHELL.formatRichText(q.scenario) + '</div>' : '') +
        (q.flawed ? '<div class="qc-flawed">' + SHELL.formatRichText(q.flawed) + '</div>' : '') +
        '<p class="qc-question">' + SHELL.formatRichText(q.q) + '</p>' +
        '<div class="qc-choices" id="gauntlet-choices"></div>' +
        '<div class="qc-feedback" id="gauntlet-fb" hidden></div>';

      var cWrap = body.querySelector("#gauntlet-choices");
      var fb = body.querySelector("#gauntlet-fb");
      order.forEach(function (origIdx, dIdx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "qc-choice-btn";
        btn.innerHTML = '<span class="qc-keycap">' + (dIdx + 1) + '</span><span>' + SHELL.formatRichText(q.choices[origIdx]) + '</span>';
        btn.addEventListener("click", function () {
          cWrap.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
          var ok = origIdx === q.answer;
          if (ok) {
            score += 1;
            btn.classList.add("is-correct");
            fb.className = "qc-feedback is-correct";
            fb.innerHTML = "✓ Correct! " + SHELL.formatRichText(q.explain);
            if (JUICE) JUICE.playChime(step + 1);
          } else {
            btn.classList.add("is-wrong");
            fb.className = "qc-feedback is-wrong";
            fb.innerHTML = "Not quite — " + SHELL.formatRichText(q.explain);
            if (JUICE) JUICE.gentleMiss(btn);
          }
          fb.hidden = false;
          var nextBtn = document.createElement("button");
          nextBtn.type = "button";
          nextBtn.className = "qc-retry-btn";
          nextBtn.textContent = step === 2 ? "See Results →" : "Next Question →";
          nextBtn.addEventListener("click", function () { step += 1; renderStep(); });
          fb.appendChild(document.createElement("br"));
          fb.appendChild(nextBtn);
        });
        cWrap.appendChild(btn);
      });
    }

    renderStep();
    if (!dlg.open) dlg.showModal();
  }

  function checkIncomingGauntletUrl() {
    var params = new URLSearchParams(window.location.search || "");
    var raw = params.get("gauntlet");
    if (!raw) return;
    var ids = raw.split(",").map(function (x) { return x.trim(); }).filter(function (id) { return Boolean(DATA.byId[id]); });
    if (ids.length < 3) return;
    var from = (params.get("from") || "Classmate").slice(0, 24);
    var score = Math.max(0, Math.min(3, parseInt(params.get("score"), 10) || 3));
    var sec = Math.max(5, Math.min(600, parseInt(params.get("sec"), 10) || 45));
    launchGauntletRunner(ids.slice(0, 3), from, score, sec, false);
  }

  /* ------------------------------------------------------------------------
     10. WIRE EVENTS, KEYBOARD SHORTCUTS (1-4) & LIVE TIMERS
     ------------------------------------------------------------------------ */
  gradeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      ui.grade = btn.getAttribute("data-grade-filter") || "all";
      ui.constellation = "";
      STATE.updateState(function (s) { s.gradeFilter = ui.grade; });
      applyFilters();
      renderMissionBar(STATE.getState());
    });
  });

  skillButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      ui.skill = btn.getAttribute("data-skill-filter") || "all";
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      ui.query = searchInput.value || "";
      applyFilters();
    });
  }

  if (searchClearBtn && searchInput) {
    searchClearBtn.addEventListener("click", function () {
      searchInput.value = "";
      ui.query = "";
      applyFilters();
      searchInput.focus();
    });
  }

  if (clearConstBtn) {
    clearConstBtn.addEventListener("click", function () {
      ui.constellation = "";
      applyFilters();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      ui.grade = "all";
      ui.skill = "all";
      ui.constellation = "";
      ui.query = "";
      if (searchInput) searchInput.value = "";
      applyFilters();
    });
  }

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", function () {
      var targetOpen = !allExpanded;
      isBulkToggling = true;
      restoreAllStagedCards(false);
      document
        .querySelectorAll(".grade-block:not(.is-hidden) .skill-item:not(.is-hidden)")
        .forEach(function (item) { item.open = targetOpen; });
      isBulkToggling = false;
      updateToggleAllLabel();
    });
  }

  var toggleMissionsBtn = document.getElementById("toggle-missions-btn");
  var closeMissionsBtn = document.getElementById("close-missions-btn");
  var missionSectionEl = document.getElementById("mission-section");
  function syncMissionsDrawer() {
    if (missionSectionEl) missionSectionEl.hidden = ui.missionsCollapsed;
    if (toggleMissionsBtn) {
      toggleMissionsBtn.setAttribute("aria-expanded", String(!ui.missionsCollapsed));
      toggleMissionsBtn.textContent = ui.missionsCollapsed ? "Missions" : "Missions ▾";
    }
  }
  syncMissionsDrawer();
  if (toggleMissionsBtn) {
    toggleMissionsBtn.addEventListener("click", function () {
      ui.missionsCollapsed = !ui.missionsCollapsed;
      syncMissionsDrawer();
    });
  }
  if (closeMissionsBtn) {
    closeMissionsBtn.addEventListener("click", function () {
      ui.missionsCollapsed = true;
      syncMissionsDrawer();
    });
  }

  var passBtn = document.getElementById("open-mastery-pass-btn");
  if (passBtn) passBtn.addEventListener("click", SHELL.openMasteryPass);

  var gauntletBtn = document.getElementById("open-gauntlet-builder-btn");
  if (gauntletBtn) gauntletBtn.addEventListener("click", openGauntletBuilder);

  var closeGauntletBtn = document.getElementById("close-gauntlet-dialog");
  if (closeGauntletBtn) {
    closeGauntletBtn.addEventListener("click", function () {
      var d = document.getElementById("gauntlet-dialog");
      if (d && d.open) d.close();
    });
  }

  /* Keyboard shortcuts 1-4 for active expanded Quick Check (Prompt 2) */
  document.addEventListener("keydown", function (ev) {
    if (["1", "2", "3", "4"].indexOf(ev.key) === -1) return;
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (!ui.activeCardId) return;
    var card = document.querySelector('.skill-item[data-id="' + ui.activeCardId + '"][open]');
    if (!card) return;
    var targetBtn = card.querySelector('[data-key-idx="' + ev.key + '"]:not(:disabled)');
    if (targetBtn) {
      ev.preventDefault();
      targetBtn.click();
    }
  });

  var copyEmailBtn = document.getElementById("copy-email-btn");
  var copyStatus = document.getElementById("copy-status");
  if (copyEmailBtn && copyStatus) {
    copyEmailBtn.addEventListener("click", function () {
      var email = copyEmailBtn.getAttribute("data-email") || "";
      if (!email) return;
      JUICE.copyText(email).then(
        function () { copyStatus.textContent = "Copied!"; },
        function () { copyStatus.textContent = email; }
      );
      JUICE.floatBadge(copyEmailBtn, "✓ Email Copied!", "emerald");
    });
  }

  /* Cross-tab state sync */
  document.addEventListener("vcs:statechange", function (ev) {
    var st = (ev.detail && ev.detail.state) || STATE.getState();
    syncAllHud(st);
    refreshCardStatusBadges(st);
    renderMissionBar(st);
  });

  /* Live midnight countdown tick every 30s */
  setInterval(function () {
    var cd = document.getElementById("mystery-countdown");
    if (cd) cd.textContent = "Resets in " + STATE.getTimeUntilLocalMidnight().hhmm;
  }, 30000);

  /* Zero-friction Next-Action Bridge for Pet Arena ("Jump to Next Quick Check") */
  function openNextUnverifiedSkill() {
    var st = STATE.getState();
    var activeGrade = ui.grade === "all" ? null : ui.grade;
    var nextSk = DATA.skills.find(function (sk) {
      return (!activeGrade || sk.gradeGroup === activeGrade) && !(st.verifiedSkills && st.verifiedSkills[sk.id]);
    }) || DATA.skills.find(function (sk) {
      return !(st.verifiedSkills && st.verifiedSkills[sk.id]);
    }) || DATA.skills[0];
    if (nextSk) jumpToSkill(nextSk.id);
  }
  window.VCS_SKILLS_BRIDGE = { openNextSkill: openNextUnverifiedSkill, jumpToSkill: jumpToSkill };

  /* Boot sequence */
  SHELL.mountHeader("skills");
  renderGradeSections();
  applyFilters();
  var initState = STATE.getState();
  syncAllHud(initState);
  renderMissionBar(initState);
  checkIncomingGauntletUrl();
  if (new URLSearchParams(window.location.search || "").get("jump") === "next") {
    setTimeout(openNextUnverifiedSkill, 120);
  }
})();
