/* ==========================================================================
   VCS GRADES 6–12 SOCIAL STUDIES & ELA SKILLS HUB — INTERACTIVITY ENGINE
   Renders all Reading, Writing & Thinking skills from skills-data.js, drives
   live multi-filtering + search, colorful Material feedback, and Pet Coins.
   ========================================================================== */
(function () {
  "use strict";

  var DATA = window.VCS_SKILLS_DATA;
  if (!DATA) return;

  var MASTERED_STORAGE_KEY = "vcswill_hub_mastered_v2";
  var masteredMap = {};
  try {
    var saved = JSON.parse(localStorage.getItem(MASTERED_STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) {
      saved.forEach(function (id) { masteredMap[id] = true; });
    }
  } catch (e) {
    /* ignore */
  }

  var state = {
    skill: "all",
    grade: "all",
    category: "all",
    query: ""
  };

  function saveMastered() {
    try {
      localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(Object.keys(masteredMap)));
    } catch (e) {
      /* ignore */
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     1. RENDER SKILLS INTO READING, WRITING, AND THINKING COLUMNS
     ------------------------------------------------------------------------ */
  function buildSkillCard(sk) {
    var catInfo = DATA.categories[sk.category] || { label: sk.category };
    var isDone = Boolean(masteredMap[sk.id]);

    var details = document.createElement("details");
    details.className = "skill-item" + (isDone ? " is-explored" : "");
    details.setAttribute("data-id", sk.id);
    details.setAttribute("data-domain", sk.domain);
    details.setAttribute("data-cat", sk.category);
    details.setAttribute("data-grades", sk.grades.join(","));

    var stepsHtml = sk.steps.map(function (st) {
      return "<li>" + escapeHtml(st) + "</li>";
    }).join("");

    details.innerHTML =
      '<summary class="skill-summary" data-no-auto-plus>' +
        "<span>" +
          '<span class="skill-meta">' +
            '<span class="skill-cat-tag">' + escapeHtml(catInfo.label) + "</span>" +
            "<span>" + escapeHtml(sk.level) + "</span>" +
          "</span>" +
          '<span class="skill-title">' + escapeHtml(sk.title) + "</span>" +
          '<span class="skill-tagline">' + escapeHtml(sk.summary) + "</span>" +
        "</span>" +
        '<span class="skill-plus" aria-hidden="true">+</span>' +
      "</summary>" +
      '<div class="skill-body">' +
        '<ol class="skill-steps">' + stepsHtml + "</ol>" +
        '<div class="skill-template"><strong>Formula / Frame:</strong> ' + escapeHtml(sk.template) + "</div>" +
        '<p class="skill-example"><strong>Example:</strong> ' + escapeHtml(sk.example) + "</p>" +
        '<p class="skill-tip"><strong>Pro Tip:</strong> ' + escapeHtml(sk.tip) + "</p>" +
        '<div class="skill-footer">' +
          '<span class="skill-grade-label">Grades ' + sk.grades[0] + (sk.grades.length > 1 ? "–" + sk.grades[sk.grades.length - 1] : "") + "</span>" +
          '<div class="skill-btn-row">' +
            '<button type="button" class="copy-tpl-btn" data-no-auto-plus>Copy Frame</button>' +
            '<button type="button" class="mastery-btn' + (isDone ? " is-done" : "") + '" data-no-auto-plus' + (isDone ? " disabled" : "") + ">" +
              (isDone ? "✓ Mastered" : "Mark Understood (+10 Coins)") +
            "</button>" +
          "</div>" +
        "</div>" +
      "</div>";

    /* Expanding any skill card gives colorful Material "+1" & multi-area motivation! */
    details.addEventListener("toggle", function () {
      updateToggleAllLabel();
      if (details.open && window.VCS_FEEDBACK) {
        var summaryEl = details.querySelector(".skill-summary");
        window.VCS_FEEDBACK.trackAreaInteraction("skill:" + sk.id, summaryEl, sk.domain);
      }
    });

    var copyBtn = details.querySelector(".copy-tpl-btn");
    copyBtn.addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(sk.template).then(function () {
          copyBtn.textContent = "✓ Copied!";
          setTimeout(function () { copyBtn.textContent = "Copy Frame"; }, 1800);
        });
      }
      if (window.VCS_FEEDBACK) {
        window.VCS_FEEDBACK.reward(copyBtn, "+1 Frame Copied!", "cobalt");
      }
    });

    var masteryBtn = details.querySelector(".mastery-btn");
    masteryBtn.addEventListener("click", function () {
      if (masteredMap[sk.id]) return;
      masteredMap[sk.id] = true;
      saveMastered();

      details.classList.add("is-explored");
      masteryBtn.classList.add("is-done");
      masteryBtn.disabled = true;
      masteryBtn.textContent = "✓ Mastered";

      var count = Object.keys(masteredMap).length;
      var hitMilestone = count % 3 === 0;
      var stamps = Math.floor(count / 3);
      updateProgressUI();

      if (window.VCS_FEEDBACK) {
        if (hitMilestone) {
          window.VCS_FEEDBACK.bankHubCoins(25);
          window.VCS_FEEDBACK.celebrate(masteryBtn, "★ Stamp #" + stamps + "! +25 Pet Coins");
          window.VCS_FEEDBACK.showMotivationBanner(
            "★ Mastery Stamp #" + stamps + " Unlocked!",
            "3 more skills mastered! +25 Star Coins banked for your Mythic Pet Arena companion.",
            "gold"
          );
        } else if (window.VCS_FEEDBACK.rollCuriosityBonus()) {
          window.VCS_FEEDBACK.bankHubCoins(20);
          window.VCS_FEEDBACK.curiosityBurst(masteryBtn, "✦ Lucky Spark! +20 Pet Coins");
        } else {
          window.VCS_FEEDBACK.bankHubCoins(10);
          window.VCS_FEEDBACK.reward(masteryBtn, "✓ +1 Mastered · +10 Coins", "emerald");
        }
        syncCoinBadges();
      }
    });

    return details;
  }

  function renderAllSkills() {
    var containers = {
      reading: document.getElementById("list-reading"),
      writing: document.getElementById("list-writing"),
      thinking: document.getElementById("list-thinking")
    };
    Object.keys(containers).forEach(function (k) {
      if (containers[k]) containers[k].innerHTML = "";
    });

    DATA.skills.forEach(function (sk) {
      var target = containers[sk.domain];
      if (target) {
        target.appendChild(buildSkillCard(sk));
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. REFERENCE TABS & QUICK-JUMP BUTTONS
     ------------------------------------------------------------------------ */
  var refTabs = document.querySelectorAll("[data-ref-tab]");
  var refPanels = document.querySelectorAll("[data-ref-panel]");

  refTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-ref-tab");
      refTabs.forEach(function (btn) {
        var active = btn === tab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      refPanels.forEach(function (panel) {
        panel.hidden = panel.getAttribute("data-ref-panel") !== target;
      });
      if (window.VCS_FEEDBACK) {
        var dom = target === "reading-ref" ? "reading" : target === "writing-ref" ? "writing" : "thinking";
        window.VCS_FEEDBACK.trackAreaInteraction("reftab:" + target, tab, dom, "+1 Cheat Sheet");
      }
    });
  });

  document.querySelectorAll("[data-jump-cat]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.getAttribute("data-jump-cat") || "all";
      state.category = cat;
      state.skill = (DATA.categories[cat] && DATA.categories[cat].domain) || "all";
      applyFilters();
      var dir = document.getElementById("skills-directory");
      if (dir) dir.scrollIntoView({ behavior: "smooth" });
      if (window.VCS_FEEDBACK) {
        window.VCS_FEEDBACK.trackAreaInteraction("jump:" + cat, btn, state.skill, "+1 Jump!");
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. LIVE MULTI-FILTERING & SEARCH
     ------------------------------------------------------------------------ */
  var skillButtons = document.querySelectorAll("[data-skill-filter]");
  var gradeButtons = document.querySelectorAll("[data-grade-filter]");
  var catButtons = document.querySelectorAll("[data-cat-filter]");
  var searchInput = document.getElementById("skill-search");
  var statusEl = document.getElementById("filter-status");
  var emptyStateEl = document.getElementById("empty-state");
  var resetBtn = document.getElementById("reset-filters");
  var toggleAllBtn = document.getElementById("toggle-all-skills");
  var allExpanded = false;

  function updateToggleAllLabel() {
    if (!toggleAllBtn) return;
    var visibleItems = document.querySelectorAll(".skill-column:not(.is-hidden) .skill-item:not(.is-hidden)");
    var openCount = 0;
    visibleItems.forEach(function (item) {
      if (item.open) openCount += 1;
    });
    allExpanded = visibleItems.length > 0 && openCount === visibleItems.length;
    toggleAllBtn.textContent = allExpanded ? "Collapse all" : "Expand all";
    toggleAllBtn.hidden = visibleItems.length === 0;
  }

  function applyFilters() {
    skillButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-skill-filter") === state.skill);
    });
    gradeButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-grade-filter") === state.grade);
    });
    catButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-cat-filter") === state.category);
    });

    var q = state.query.trim().toLowerCase();
    var totalVisible = 0;
    var visibleCols = 0;

    document.querySelectorAll(".skill-column").forEach(function (col) {
      var dom = col.getAttribute("data-skill");
      var domMatches = state.skill === "all" || dom === state.skill;
      var colVisible = 0;

      col.querySelectorAll(".skill-item").forEach(function (item) {
        var cat = item.getAttribute("data-cat");
        var grades = (item.getAttribute("data-grades") || "").split(",");
        var text = item.textContent.toLowerCase();

        var matches =
          domMatches &&
          (state.grade === "all" || grades.indexOf(state.grade) !== -1) &&
          (state.category === "all" || cat === state.category) &&
          (!q || text.indexOf(q) !== -1);

        item.classList.toggle("is-hidden", !matches);
        if (matches) colVisible += 1;
      });

      var showCol = domMatches && colVisible > 0;
      col.classList.toggle("is-hidden", !showCol);
      var countPill = document.getElementById("count-" + dom);
      if (countPill) countPill.textContent = String(colVisible);

      if (showCol) {
        visibleCols += 1;
        totalVisible += colVisible;
      }
    });

    var grid = document.getElementById("skill-grid");
    if (grid) {
      grid.classList.toggle("is-single-skill", visibleCols === 1);
      grid.classList.toggle("is-two-skills", visibleCols === 2);
    }

    if (emptyStateEl) {
      emptyStateEl.hidden = totalVisible > 0;
    }

    if (statusEl) {
      var parts = [
        "Showing " + totalVisible + (totalVisible === 1 ? " skill" : " skills"),
        state.grade === "all" ? "Grades 6–12" : "Grade " + state.grade
      ];
      if (state.skill !== "all") {
        parts.push(state.skill.charAt(0).toUpperCase() + state.skill.slice(1));
      }
      if (state.category !== "all" && DATA.categories[state.category]) {
        parts.push(DATA.categories[state.category].label);
      }
      if (q) parts.push("“" + state.query.trim() + "”");
      statusEl.textContent = parts.join(" · ");
    }

    if (resetBtn) {
      resetBtn.hidden =
        state.skill === "all" &&
        state.grade === "all" &&
        state.category === "all" &&
        !q;
    }

    updateToggleAllLabel();
  }

  skillButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.skill = btn.getAttribute("data-skill-filter") || "all";
      if (state.category !== "all" && DATA.categories[state.category] && state.skill !== "all" && DATA.categories[state.category].domain !== state.skill) {
        state.category = "all";
      }
      applyFilters();
      if (window.VCS_FEEDBACK) {
        window.VCS_FEEDBACK.trackAreaInteraction("domain:" + state.skill, btn, state.skill === "all" ? "hub" : state.skill, "+1 " + btn.textContent);
      }
    });
  });

  gradeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.grade = btn.getAttribute("data-grade-filter") || "all";
      applyFilters();
      if (window.VCS_FEEDBACK) {
        window.VCS_FEEDBACK.trackAreaInteraction("grade:" + state.grade, btn, "hub", state.grade === "all" ? "+1 All Grades" : "+1 Grade " + state.grade);
      }
    });
  });

  catButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.getAttribute("data-cat-filter") || "all";
      state.category = cat;
      if (cat !== "all" && DATA.categories[cat]) {
        state.skill = DATA.categories[cat].domain;
      }
      applyFilters();
      if (window.VCS_FEEDBACK) {
        var dom = (DATA.categories[cat] && DATA.categories[cat].domain) || "hub";
        window.VCS_FEEDBACK.trackAreaInteraction("cat:" + cat, btn, dom, "+1 " + btn.textContent);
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
      state.skill = "all";
      state.grade = "all";
      state.category = "all";
      state.query = "";
      if (searchInput) searchInput.value = "";
      applyFilters();
    });
  }

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", function () {
      var targetOpen = !allExpanded;
      document
        .querySelectorAll(".skill-column:not(.is-hidden) .skill-item:not(.is-hidden)")
        .forEach(function (item) {
          item.open = targetOpen;
        });
      updateToggleAllLabel();
    });
  }

  /* ------------------------------------------------------------------------
     4. SCHOLAR MOMENTUM WIDGET, BANKED COINS & CALM MODE
     ------------------------------------------------------------------------ */
  function syncCoinBadges() {
    if (!window.VCS_FEEDBACK) return;
    var coins = window.VCS_FEEDBACK.getBankedHubCoins();
    var navBadge = document.getElementById("hub-coin-badge");
    if (navBadge) {
      navBadge.hidden = coins <= 0;
      navBadge.textContent = "+" + coins + " Coins";
    }
    var momCoins = document.getElementById("momentum-coins-pill");
    if (momCoins) {
      momCoins.textContent = coins + " Banked Coins";
    }
  }

  function updateProgressUI() {
    var masteredCount = Object.keys(masteredMap).length;
    var stampsEarned = Math.floor(masteredCount / 3);
    var cyclePos = masteredCount % 3;
    var showFull = masteredCount > 0 && cyclePos === 0;

    var frLabelEl = document.getElementById("fr-label");
    if (frLabelEl) {
      frLabelEl.textContent = stampsEarned > 0
        ? "Stamps: " + stampsEarned + " (" + cyclePos + "/3)"
        : "Next Stamp: " + cyclePos + "/3";
    }
    [1, 2, 3].forEach(function (n, i) {
      var dot = document.getElementById("fr-dot-" + n);
      if (dot) dot.classList.toggle("is-filled", showFull ? true : i < cyclePos);
    });

    var studyCounterEl = document.getElementById("study-counter");
    if (studyCounterEl && masteredCount > 0) {
      studyCounterEl.hidden = false;
      studyCounterEl.textContent = masteredCount + " mastered";
    }

    var exploreStats = window.VCS_FEEDBACK ? window.VCS_FEEDBACK.getExploreStats() : { areas: 0 };
    var areasEl = document.getElementById("momentum-areas");
    var mastEl = document.getElementById("momentum-mastered");
    var stampsEl = document.getElementById("momentum-stamps");
    if (areasEl) areasEl.textContent = String(exploreStats.areas);
    if (mastEl) mastEl.textContent = String(masteredCount);
    if (stampsEl) stampsEl.textContent = String(stampsEarned);

    var thresholds = [3, 6, 10, 15, 22, 30];
    var nextGoal = 30;
    var prevGoal = 0;
    for (var t = 0; t < thresholds.length; t++) {
      if (exploreStats.areas < thresholds[t]) {
        nextGoal = thresholds[t];
        prevGoal = t > 0 ? thresholds[t - 1] : 0;
        break;
      }
    }
    var pct = exploreStats.areas >= 30
      ? 100
      : Math.min(100, Math.round(((exploreStats.areas - prevGoal) / (nextGoal - prevGoal)) * 100));
    var fillEl = document.getElementById("momentum-meter-fill");
    if (fillEl) fillEl.style.width = pct + "%";

    var nextMsgEl = document.getElementById("momentum-next-msg");
    if (nextMsgEl) {
      if (exploreStats.areas >= 30) {
        nextMsgEl.textContent = "👑 Commons Legend! Visit Pet Arena to spend your Star Coins!";
      } else {
        var remaining = nextGoal - exploreStats.areas;
        nextMsgEl.textContent = "Explore " + remaining + " more " + (remaining === 1 ? "area" : "areas") + " to trigger your next motivational bonus!";
      }
    }

    syncCoinBadges();
  }

  document.addEventListener("vcs:explore", updateProgressUI);
  document.addEventListener("vcs:hubcoins", syncCoinBadges);

  var calmBtn = document.getElementById("calm-mode-btn");
  function syncCalmBtn() {
    if (!calmBtn || !window.VCS_FEEDBACK) return;
    var active = window.VCS_FEEDBACK.isCalmMode();
    calmBtn.textContent = active ? "Calm mode: On" : "Calm mode: Off";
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
          function () {
            copyStatus.textContent = "Copied " + email + "!";
          },
          function () {
            copyStatus.textContent = email;
          }
        );
      } else {
        copyStatus.textContent = email;
      }
    });
  }

  renderAllSkills();
  updateProgressUI();
  applyFilters();
})();
