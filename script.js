/* ==========================================================================
   VCS SKILLS HELP — INTERACTIVITY & VISITOR LEVEL-UP BAR CONTROLLER
   Cleanly renders Grades 6, 8, 9 & 11/12 Combined Elective, drives effortless
   filtering & search, and rewards every exploration with haptics, visuals & XP.
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.VCS_SKILLS_DATA;
  if (!DATA) return;

  var MASTERED_KEY = "vcswill_hub_mastered_v3";
  var masteredMap = {};
  try {
    var saved = JSON.parse(localStorage.getItem(MASTERED_KEY) || "[]");
    if (Array.isArray(saved)) saved.forEach(function (id) { masteredMap[id] = true; });
  } catch (e) { /* ignore */ }

  var state = {
    grade: "all",
    skill: "all",
    query: ""
  };

  function saveMastered() {
    try { localStorage.setItem(MASTERED_KEY, JSON.stringify(Object.keys(masteredMap))); } catch (e) { /* ignore */ }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     1. BUILD GRADE-BY-GRADE SECTIONS (6, 8, 9, 11/12 ELECTIVE)
     ------------------------------------------------------------------------ */
  function buildSkillCard(sk) {
    var isDone = Boolean(masteredMap[sk.id]);
    var details = document.createElement("details");
    details.className = "skill-item" + (isDone ? " is-done-card" : "");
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
        '<div class="skill-template"><strong>Formula / Frame:</strong> ' + escapeHtml(sk.template) + "</div>" +
        '<p class="skill-example"><strong>Example:</strong> ' + escapeHtml(sk.example) + "</p>" +
        '<p class="skill-tip"><strong>Tip:</strong> ' + escapeHtml(sk.tip) + "</p>" +
        '<div class="skill-btn-row">' +
          '<button type="button" class="copy-tpl-btn">Copy Frame (+8 XP)</button>' +
          '<button type="button" class="mastery-btn' + (isDone ? " is-done" : "") + '"' + (isDone ? " disabled" : "") + ">" +
            (isDone ? "✓ Got It!" : "✓ Got It! (+20 XP & +10 Coins)") +
          "</button>" +
        "</div>" +
      "</div>";

    /* Expanding any skill gives strong haptic + XP growth + Pet Coins */
    var openedOnce = false;
    details.addEventListener("toggle", function () {
      updateToggleAllLabel();
      if (details.open && window.VCS_FEEDBACK) {
        var summaryEl = details.querySelector(".skill-summary");
        var xpAmt = openedOnce ? 3 : 12;
        if (!openedOnce) {
          openedOnce = true;
          window.VCS_FEEDBACK.bankHubCoins(2);
        }
        window.VCS_FEEDBACK.awardVisitorXp(xpAmt, "skill:" + sk.id, summaryEl, sk.domain);
      }
    });

    var copyBtn = details.querySelector(".copy-tpl-btn");
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(sk.template).then(function () {
          copyBtn.textContent = "✓ Copied!";
          setTimeout(function () { copyBtn.textContent = "Copy Frame (+8 XP)"; }, 1800);
        });
      }
      if (window.VCS_FEEDBACK) {
        window.VCS_FEEDBACK.awardVisitorXp(8, "copy:" + sk.id, copyBtn, "thinking", "✓ Frame Copied! +8 XP");
      }
    });

    var masteryBtn = details.querySelector(".mastery-btn");
    masteryBtn.addEventListener("click", function () {
      if (masteredMap[sk.id]) return;
      masteredMap[sk.id] = true;
      saveMastered();

      details.classList.add("is-done-card");
      masteryBtn.classList.add("is-done");
      masteryBtn.disabled = true;
      masteryBtn.textContent = "✓ Got It!";

      if (window.VCS_FEEDBACK) {
        window.VCS_FEEDBACK.bankHubCoins(10);
        window.VCS_FEEDBACK.spawnConfetti(masteryBtn, 22, sk.domain);
        window.VCS_FEEDBACK.awardVisitorXp(20, "done:" + sk.id, masteryBtn, sk.domain, "★ Got It! +20 XP · +10 Coins");
      }
    });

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
     2. SIMPLE FILTERING & INSTANT SEARCH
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
      if (window.VCS_FEEDBACK) {
        var label = state.grade === "all" ? "All Grades" : state.grade === "11-12" ? "Grades 11/12" : "Grade " + state.grade;
        window.VCS_FEEDBACK.awardVisitorXp(4, "grade:" + state.grade, btn, "hub", "+4 XP · " + label);
      }
    });
  });

  skillButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.skill = btn.getAttribute("data-skill-filter") || "all";
      applyFilters();
      if (window.VCS_FEEDBACK) {
        window.VCS_FEEDBACK.awardVisitorXp(4, "domain:" + state.skill, btn, state.skill === "all" ? "hub" : state.skill, "+4 XP · " + btn.textContent);
      }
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

    var iconEl = document.getElementById("visitor-icon");
    var levelTextEl = document.getElementById("visitor-level-text");
    var fillEl = document.getElementById("visitor-meter-fill");
    var barEl = document.getElementById("visitor-progressbar");
    var nextEl = document.getElementById("visitor-xp-next");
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
    if (coinsChip) coinsChip.textContent = "★ " + coins + " Pet Coins";
    if (navBadge) {
      navBadge.hidden = coins <= 0;
      navBadge.textContent = "+" + coins + " Coins";
    }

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

  /* Motion / Calm Toggle + Copy Teacher Email */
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
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () { copyStatus.textContent = "Copied!"; },
          function () { copyStatus.textContent = email; }
        );
      } else {
        copyStatus.textContent = email;
      }
      if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(copyBtn, "✓ Email Copied!", "emerald");
    });
  }

  renderGradeSections();
  applyFilters();
  syncVisitorBar(false);
})();
