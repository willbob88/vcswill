/* ==========================================================================
   VCS SKILLS HELP — INTERACTIVITY, QUICK-CHECK QUIZ GATING & LEVEL BAR
   Students earn Explorer XP and Pet Arena Star Coins ONLY by passing the
   reading-comprehension Quick Check quiz inside each skill card. All buttons,
   lights, Material ink ripples, sparks, and haptics stay crisp and responsive!
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.VCS_SKILLS_DATA;
  if (!DATA) return;

  var VERIFIED_KEY = "vcswill_hub_verified_v1";
  var verifiedMap = {};
  try {
    var saved = JSON.parse(localStorage.getItem(VERIFIED_KEY) || "[]");
    if (Array.isArray(saved)) saved.forEach(function (id) { verifiedMap[id] = true; });
  } catch (e) { /* ignore */ }

  var state = {
    grade: "all",
    skill: "all",
    query: ""
  };

  function saveVerified() {
    try { localStorage.setItem(VERIFIED_KEY, JSON.stringify(Object.keys(verifiedMap))); } catch (e) { /* ignore */ }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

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

  /* ------------------------------------------------------------------------
     1. BUILD GRADE-BY-GRADE SECTIONS WITH QUICK-CHECK QUIZZES
     ------------------------------------------------------------------------ */
  function buildSkillCard(sk) {
    var isVerified = Boolean(verifiedMap[sk.id]);
    var details = document.createElement("details");
    details.className = "skill-item" + (isVerified ? " is-done-card" : "");
    details.setAttribute("data-id", sk.id);
    details.setAttribute("data-domain", sk.domain);
    details.setAttribute("data-grade", sk.gradeGroup);

    var stepsHtml = sk.steps.map(function (st) {
      return "<li>" + escapeHtml(st) + "</li>";
    }).join("");

    details.innerHTML =
      '<summary class="skill-summary">' +
        "<span>" +
          '<span class="skill-meta"><span class="skill-cat-tag">' + escapeHtml(sk.tag) + "</span></span>" +
          '<span class="skill-title">' + escapeHtml(sk.title) + "</span>" +
          '<span class="skill-tagline">' + escapeHtml(sk.summary) + "</span>" +
        "</span>" +
        '<span class="skill-plus" aria-hidden="true">+</span>' +
      "</summary>" +
      '<div class="skill-body">' +
        '<ol class="skill-steps">' + stepsHtml + "</ol>" +
        '<div class="skill-template">' +
          '<div><strong>Formula / Frame:</strong> ' + escapeHtml(sk.template) + "</div>" +
          '<button type="button" class="copy-tpl-btn">Copy Frame</button>' +
        "</div>" +
        '<p class="skill-example"><strong>Example:</strong> ' + escapeHtml(sk.example) + "</p>" +
        '<p class="skill-tip"><strong>Tip:</strong> ' + escapeHtml(sk.tip) + "</p>" +
        '<div class="quick-check' + (isVerified ? " is-verified" : "") + '"></div>' +
      "</div>";

    /* Expanding a card gives tactile visual lights, spatialized open/close audio & haptics ONLY — no free XP/coins */
    details.addEventListener("toggle", function () {
      updateToggleAllLabel();
      if (window.VCS_FEEDBACK) {
        var summaryEl = details.querySelector(".skill-summary");
        var rect = summaryEl ? summaryEl.getBoundingClientRect() : null;
        var cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
        if (details.open) {
          window.VCS_FEEDBACK.vibrate("expand");
          window.VCS_FEEDBACK.playSound("open", { x: cx });
          if (rect) window.VCS_FEEDBACK.spawnSparks(cx, rect.top + 20, 8, sk.domain);
        } else {
          window.VCS_FEEDBACK.playSound("close", { x: cx });
        }
      }
    });

    /* Copy Frame gives clean tactile feedback — no free XP/coins */
    var copyBtn = details.querySelector(".copy-tpl-btn");
    copyBtn.addEventListener("click", function () {
      var doCopy = window.VCS_FEEDBACK && window.VCS_FEEDBACK.copyText
        ? window.VCS_FEEDBACK.copyText(sk.template)
        : (navigator.clipboard ? navigator.clipboard.writeText(sk.template) : Promise.reject());
      doCopy.then(function () {
        copyBtn.textContent = "✓ Copied!";
        setTimeout(function () { copyBtn.textContent = "Copy Frame"; }, 1800);
      }).catch(function () { /* ignore */ });
      if (window.VCS_FEEDBACK) {
        window.VCS_FEEDBACK.reward(copyBtn, "✓ Frame Copied!", "cobalt");
      }
    });

    /* Render Reading-Comprehension Quick Check Mini-Quiz */
    var qcBox = details.querySelector(".quick-check");
    if (sk.quiz && qcBox) {
      if (isVerified) {
        qcBox.innerHTML =
          '<div class="qc-head"><span class="qc-badge qc-badge--done">✓ Quick Check Passed</span></div>' +
          '<p class="qc-explain">' + escapeHtml(sk.quiz.explain) + "</p>";
      } else {
        var missedOnce = false;
        var order = shuffleIndices(sk.quiz.choices.length);

        qcBox.innerHTML =
          '<div class="qc-head">' +
            '<span class="qc-badge">⚡ Quick Check</span>' +
            '<span class="qc-reward-tag">Pass to earn +25 XP &amp; +15 Coins</span>' +
          "</div>" +
          '<p class="qc-question">' + escapeHtml(sk.quiz.q) + "</p>" +
          '<div class="qc-choices"></div>' +
          '<div class="qc-feedback" hidden></div>';

        var choicesWrap = qcBox.querySelector(".qc-choices");
        var fbEl = qcBox.querySelector(".qc-feedback");

        order.forEach(function (origIdx) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "qc-choice-btn";
          btn.textContent = sk.quiz.choices[origIdx];

          btn.addEventListener("click", function () {
            if (verifiedMap[sk.id]) return;

            if (origIdx === sk.quiz.answer) {
              verifiedMap[sk.id] = true;
              saveVerified();

              var xpEarned = missedOnce ? 15 : 25;
              var coinsEarned = missedOnce ? 10 : 15;

              btn.classList.add("is-correct");
              choicesWrap.querySelectorAll(".qc-choice-btn").forEach(function (b) { b.disabled = true; });
              details.classList.add("is-done-card");
              qcBox.classList.add("is-verified");

              var badgeEl = qcBox.querySelector(".qc-badge");
              if (badgeEl) {
                badgeEl.textContent = "✓ Verified!";
                badgeEl.classList.add("qc-badge--done");
              }
              var rewardEl = qcBox.querySelector(".qc-reward-tag");
              if (rewardEl) {
                rewardEl.textContent = "+" + xpEarned + " XP · +" + coinsEarned + " Pet Coins!";
              }

              fbEl.hidden = false;
              fbEl.className = "qc-feedback is-correct";
              fbEl.textContent = "✓ Spot on! " + sk.quiz.explain;

              if (window.VCS_FEEDBACK) {
                window.VCS_FEEDBACK.bankHubCoins(coinsEarned);
                window.VCS_FEEDBACK.spawnConfetti(btn, 24, sk.domain);
                window.VCS_FEEDBACK.awardVisitorXp(
                  xpEarned,
                  "quiz:" + sk.id,
                  btn,
                  sk.domain,
                  "✓ Verified! +" + xpEarned + " XP · +" + coinsEarned + " Coins"
                );
              }
              syncVisitorBar(false);
            } else {
              missedOnce = true;
              btn.classList.add("is-wrong");
              btn.disabled = true;

              fbEl.hidden = false;
              fbEl.className = "qc-feedback is-wrong";
              fbEl.textContent = "Not quite — re-read the Steps & Tip above, then try another answer! (Retry earns +15 XP & +10 Coins)";

              var rewardEl2 = qcBox.querySelector(".qc-reward-tag");
              if (rewardEl2) rewardEl2.textContent = "Retry for +15 XP & +10 Coins";

              if (window.VCS_FEEDBACK) {
                window.VCS_FEEDBACK.gentleMiss(btn);
              }
            }
          });

          choicesWrap.appendChild(btn);
        });
      }
    }

    return details;
  }

  function renderGradeSections() {
    var host = document.getElementById("grade-sections-host");
    if (!host) return;
    host.innerHTML = "";

    DATA.gradeAreas.forEach(function (ga) {
      var section = document.createElement("section");
      section.className = "grade-block";
      section.id = "grade-" + ga.id;
      section.setAttribute("data-grade", ga.id);

      section.innerHTML =
        '<div class="grade-block-header">' +
          "<h2>" + escapeHtml(ga.label) + "</h2>" +
          '<p class="grade-block-focus">' + escapeHtml(ga.focus) + "</p>" +
        "</div>" +
        '<div class="skill-grid">' +
          '<div class="skill-column skill-column--reading" data-skill="reading">' +
            '<h3 class="skill-heading skill-heading--reading"><span>📖 Reading</span><span class="skill-count-pill">4</span></h3>' +
            '<div class="skill-list"></div>' +
          "</div>" +
          '<div class="skill-column skill-column--writing" data-skill="writing">' +
            '<h3 class="skill-heading skill-heading--writing"><span>✍️ Writing</span><span class="skill-count-pill">4</span></h3>' +
            '<div class="skill-list"></div>' +
          "</div>" +
          '<div class="skill-column skill-column--thinking" data-skill="thinking">' +
            '<h3 class="skill-heading skill-heading--thinking"><span>🧠 Thinking</span><span class="skill-count-pill">4</span></h3>' +
            '<div class="skill-list"></div>' +
          "</div>" +
        "</div>";

      var gradeSkills = DATA.skills.filter(function (s) { return s.gradeGroup === ga.id; });
      gradeSkills.forEach(function (sk) {
        var list = section.querySelector('.skill-column[data-skill="' + sk.domain + '"] .skill-list');
        if (list) list.appendChild(buildSkillCard(sk));
      });

      host.appendChild(section);
    });
  }

  /* ------------------------------------------------------------------------
     2. SIMPLE FILTERING & INSTANT SEARCH (VISUAL LIGHTS ONLY, NO FREE XP)
     ------------------------------------------------------------------------ */
  var gradeButtons = document.querySelectorAll("[data-grade-filter]");
  var skillButtons = document.querySelectorAll("[data-skill-filter]");
  var searchInput = document.getElementById("skill-search");
  var statusEl = document.getElementById("filter-status");
  var emptyStateEl = document.getElementById("empty-state");
  var resetBtn = document.getElementById("reset-filters");
  var toggleAllBtn = document.getElementById("toggle-all-skills");
  var allExpanded = false;

  function updateToggleAllLabel() {
    if (!toggleAllBtn) return;
    var visible = document.querySelectorAll(".grade-block:not(.is-hidden) .skill-column:not(.is-hidden) .skill-item:not(.is-hidden)");
    var openCount = 0;
    visible.forEach(function (item) { if (item.open) openCount += 1; });
    allExpanded = visible.length > 0 && openCount === visible.length;
    toggleAllBtn.textContent = allExpanded ? "Collapse all" : "Expand all";
    toggleAllBtn.hidden = visible.length === 0;
  }

  function applyFilters() {
    gradeButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-grade-filter") === state.grade);
    });
    skillButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-skill-filter") === state.skill);
    });

    var q = state.query.trim().toLowerCase();
    var totalVisible = 0;

    document.querySelectorAll(".grade-block").forEach(function (block) {
      var gradeId = block.getAttribute("data-grade");
      var gradeMatches = state.grade === "all" || gradeId === state.grade;
      var visibleCols = 0;

      block.querySelectorAll(".skill-column").forEach(function (col) {
        var dom = col.getAttribute("data-skill");
        var domMatches = state.skill === "all" || dom === state.skill;
        var colCount = 0;

        col.querySelectorAll(".skill-item").forEach(function (item) {
          var matches = gradeMatches && domMatches && (!q || item.textContent.toLowerCase().indexOf(q) !== -1);
          item.classList.toggle("is-hidden", !matches);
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

      block.classList.toggle("is-hidden", !(gradeMatches && visibleCols > 0));
    });

    if (emptyStateEl) emptyStateEl.hidden = totalVisible > 0;

    if (statusEl) {
      var gradeNames = { all: "Grades 6, 8, 9 & 11/12", "6": "Grade 6", "8": "Grade 8", "9": "Grade 9", "11-12": "Grades 11/12 Elective" };
      var parts = [
        "Showing " + totalVisible + (totalVisible === 1 ? " skill" : " skills"),
        gradeNames[state.grade] || "All Grades"
      ];
      if (state.skill !== "all") parts.push(state.skill.charAt(0).toUpperCase() + state.skill.slice(1));
      if (q) parts.push("“" + state.query.trim() + "”");
      statusEl.textContent = parts.join(" · ");
    }

    if (resetBtn) {
      resetBtn.hidden = state.grade === "all" && state.skill === "all" && !q;
    }

    updateToggleAllLabel();
  }

  gradeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.grade = btn.getAttribute("data-grade-filter") || "all";
      applyFilters();
    });
  });

  skillButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.skill = btn.getAttribute("data-skill-filter") || "all";
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      state.query = searchInput.value || "";
      applyFilters();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      state.grade = "all";
      state.skill = "all";
      state.query = "";
      if (searchInput) searchInput.value = "";
      applyFilters();
    });
  }

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", function () {
      var targetOpen = !allExpanded;
      document
        .querySelectorAll(".grade-block:not(.is-hidden) .skill-column:not(.is-hidden) .skill-item:not(.is-hidden)")
        .forEach(function (item) { item.open = targetOpen; });
      updateToggleAllLabel();
    });
  }

  /* ------------------------------------------------------------------------
     3. LIVE VISITOR EXPLORER LEVEL BAR & PET COIN SYNC
     ------------------------------------------------------------------------ */
  function syncVisitorBar(leveledUp) {
    if (!window.VCS_FEEDBACK) return;
    var prog = window.VCS_FEEDBACK.getVisitorProgress();
    var coins = window.VCS_FEEDBACK.getBankedHubCoins();
    var checkedCount = Object.keys(verifiedMap).length;

    var iconEl = document.getElementById("visitor-icon");
    var levelTextEl = document.getElementById("visitor-level-text");
    var fillEl = document.getElementById("visitor-meter-fill");
    var barEl = document.getElementById("visitor-progressbar");
    var nextEl = document.getElementById("visitor-xp-next");
    var checkedEl = document.getElementById("visitor-checked-chip");
    var coinsChip = document.getElementById("visitor-coins-chip");
    var navBadge = document.getElementById("hub-coin-badge");
    var barWrap = document.getElementById("visitor-bar");

    if (iconEl) iconEl.textContent = prog.icon;
    if (levelTextEl) levelTextEl.textContent = "Lv. " + prog.level + " · " + prog.title;
    if (fillEl) fillEl.style.width = prog.pct + "%";
    if (barEl) barEl.setAttribute("aria-valuenow", String(prog.pct));
    if (nextEl) {
      nextEl.textContent = prog.next
        ? prog.xpToNext + " XP to Lv. " + prog.next.level
        : "MAX LEGEND (" + prog.xp + " XP)";
    }
    if (checkedEl) checkedEl.textContent = "✓ " + checkedCount + "/" + DATA.skills.length;
    if (coinsChip) coinsChip.textContent = "★ " + coins + " Coins";
    if (navBadge) {
      navBadge.hidden = coins <= 0;
      navBadge.textContent = "+" + coins + " Coins";
    }

    document.querySelectorAll("[data-grade-progress]").forEach(function (badge) {
      var g = badge.getAttribute("data-grade-progress");
      var subset = g === "all" ? DATA.skills : DATA.skills.filter(function (s) { return s.gradeGroup === g; });
      var done = subset.filter(function (s) { return Boolean(verifiedMap[s.id]); }).length;
      badge.textContent = done + "/" + subset.length;
    });

    if (leveledUp && barWrap) {
      barWrap.classList.remove("is-levelup-flash");
      void barWrap.offsetWidth;
      barWrap.classList.add("is-levelup-flash");
    }
  }

  document.addEventListener("vcs:visitorxp", function (ev) {
    syncVisitorBar(Boolean(ev.detail && ev.detail.leveledUp));
  });
  document.addEventListener("vcs:hubcoins", function () { syncVisitorBar(false); });

  /* Motion / Calm Toggle + Tactile Sound Toggle + Copy Teacher Email */
  var soundBtn = document.getElementById("sound-toggle");
  function syncSoundBtn() {
    if (!soundBtn || !window.VCS_FEEDBACK) return;
    var on = window.VCS_FEEDBACK.isSoundEnabled();
    soundBtn.textContent = on ? "🔊 Sound: On" : "🔇 Sound: Off";
    soundBtn.setAttribute("aria-pressed", String(on));
  }
  if (soundBtn && window.VCS_FEEDBACK) {
    syncSoundBtn();
    soundBtn.addEventListener("click", function () {
      var next = window.VCS_FEEDBACK.setSoundEnabled(!window.VCS_FEEDBACK.isSoundEnabled());
      syncSoundBtn();
      if (next) window.VCS_FEEDBACK.playSound("open");
    });
  }

  var calmBtn = document.getElementById("calm-mode-btn");
  function syncCalmBtn() {
    if (!calmBtn || !window.VCS_FEEDBACK) return;
    var active = window.VCS_FEEDBACK.isCalmMode();
    calmBtn.textContent = active ? "Motion: Calm" : "Motion: Full";
    calmBtn.setAttribute("aria-pressed", String(active));
  }
  if (calmBtn && window.VCS_FEEDBACK) {
    syncCalmBtn();
    calmBtn.addEventListener("click", function () {
      window.VCS_FEEDBACK.setCalmMode(!window.VCS_FEEDBACK.isCalmMode());
      syncCalmBtn();
    });
  }

  var copyBtn = document.getElementById("copy-email-btn");
  var copyStatus = document.getElementById("copy-status");
  if (copyBtn && copyStatus) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "";
      if (!email) return;
      var doCopy = window.VCS_FEEDBACK && window.VCS_FEEDBACK.copyText
        ? window.VCS_FEEDBACK.copyText(email)
        : (navigator.clipboard ? navigator.clipboard.writeText(email) : Promise.reject());
      doCopy.then(
        function () { copyStatus.textContent = "Copied!"; },
        function () { copyStatus.textContent = email; }
      );
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(copyBtn, "✓ Email Copied!", "emerald");
    });
  }

  renderGradeSections();
  applyFilters();
  syncVisitorBar(false);
})();
