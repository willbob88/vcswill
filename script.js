/* ==========================================================================
   INTERACTIVITY FOR GRADES 6–12 SOCIAL STUDIES SKILLS HUB
   Handles reference tabs, 4-way filtering, expand/collapse all, and email copy.
   ========================================================================== */
(function () {
  "use strict";

  /* 1. Reference Tabs (Skills & Stems | Bloom's Taxonomy | NCSS C3) */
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
    });
  });

  /* 2. Multi-Filter State (Grade + Domain + Bloom's + Area) */
  var state = {
    grade: "all",
    skill: "all",
    bloom: "all",
    area: "all"
  };

  var gradeButtons = document.querySelectorAll("[data-grade-filter]");
  var skillButtons = document.querySelectorAll("[data-skill-filter]");
  var bloomButtons = document.querySelectorAll("[data-bloom-filter]");
  var areaButtons = document.querySelectorAll("[data-area-filter]");
  var gradeSections = document.querySelectorAll(".grade-section");
  var statusEl = document.getElementById("filter-status");
  var emptyStateEl = document.getElementById("empty-state");
  var resetBtn = document.getElementById("reset-filters");
  var toggleAllBtn = document.getElementById("toggle-all-skills");
  var allExpanded = false;

  var labels = {
    skill: {
      all: "All domains",
      reading: "Reading",
      writing: "Writing",
      thinking: "Thinking"
    },
    bloom: {
      all: "",
      remember: "Remember",
      understand: "Understand",
      apply: "Apply",
      analyze: "Analyze",
      evaluate: "Evaluate",
      create: "Create"
    },
    area: {
      all: "",
      causation: "Causation",
      comparison: "Comparison",
      ccot: "CCOT",
      "claim-testing": "Claim Testing",
      "prompt-stems": "Prompt Stems",
      inquiry: "Inquiry"
    }
  };

  function updateToggleAllLabel() {
    if (!toggleAllBtn) return;
    var visibleItems = document.querySelectorAll(".grade-section:not(.is-hidden) .skill-column:not(.is-hidden) .skill-item:not(.is-hidden)");
    var openCount = 0;
    visibleItems.forEach(function (item) {
      if (item.open) openCount += 1;
    });
    allExpanded = visibleItems.length > 0 && openCount === visibleItems.length;
    toggleAllBtn.textContent = allExpanded ? "Collapse all" : "Expand all";
    toggleAllBtn.hidden = visibleItems.length === 0;
  }

  function applyFilters() {
    gradeButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-grade-filter") === state.grade);
    });
    skillButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-skill-filter") === state.skill);
    });
    bloomButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-bloom-filter") === state.bloom);
    });
    areaButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-area-filter") === state.area);
    });

    var totalVisible = 0;

    gradeSections.forEach(function (section) {
      var grade = section.getAttribute("data-grade");
      var gradeMatches = state.grade === "all" || grade === state.grade;
      var visibleColumns = 0;

      section.querySelectorAll(".skill-column").forEach(function (col) {
        var skill = col.getAttribute("data-skill");
        var skillMatches = state.skill === "all" || skill === state.skill;
        var visibleItems = 0;

        col.querySelectorAll(".skill-item").forEach(function (item) {
          var bloom = item.getAttribute("data-bloom");
          var area = item.getAttribute("data-area");
          var matches =
            (state.bloom === "all" || bloom === state.bloom) &&
            (state.area === "all" || area === state.area);

          item.classList.toggle("is-hidden", !matches);
          if (matches) visibleItems += 1;
        });

        var showCol = gradeMatches && skillMatches && visibleItems > 0;
        col.classList.toggle("is-hidden", !showCol);
        if (showCol) {
          visibleColumns += 1;
          totalVisible += visibleItems;
        }
      });

      var grid = section.querySelector(".skill-grid");
      if (grid) {
        grid.classList.toggle("is-single-skill", visibleColumns === 1);
        grid.classList.toggle("is-two-skills", visibleColumns === 2);
      }

      section.classList.toggle("is-hidden", !(gradeMatches && visibleColumns > 0));
    });

    if (emptyStateEl) {
      emptyStateEl.hidden = totalVisible > 0;
    }

    if (statusEl) {
      var parts = [
        "Showing " + totalVisible + (totalVisible === 1 ? " skill" : " skills"),
        state.grade === "all" ? "Grades 6–12" : "Grade " + state.grade
      ];
      if (state.skill !== "all") parts.push(labels.skill[state.skill]);
      if (state.bloom !== "all") parts.push("Bloom's: " + labels.bloom[state.bloom]);
      if (state.area !== "all") parts.push(labels.area[state.area]);
      statusEl.textContent = parts.join(" · ");
    }

    if (resetBtn) {
      resetBtn.hidden =
        state.grade === "all" &&
        state.skill === "all" &&
        state.bloom === "all" &&
        state.area === "all";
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

  bloomButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.bloom = btn.getAttribute("data-bloom-filter") || "all";
      applyFilters();
    });
  });

  areaButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.area = btn.getAttribute("data-area-filter") || "all";
      applyFilters();
    });
  });

  /* Reference table quick-jump buttons */
  document.querySelectorAll("[data-jump-area]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.area = btn.getAttribute("data-jump-area") || "all";
      applyFilters();
      var gradesEl = document.getElementById("grades");
      if (gradesEl) gradesEl.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-jump-bloom]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.bloom = btn.getAttribute("data-jump-bloom") || "all";
      applyFilters();
      var gradesEl = document.getElementById("grades");
      if (gradesEl) gradesEl.scrollIntoView({ behavior: "smooth" });
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      state.grade = "all";
      state.skill = "all";
      state.bloom = "all";
      state.area = "all";
      applyFilters();
    });
  }

  /* 3. Expand / Collapse all + Ethical Operant Conditioning (FR-3 + Disclosed VR + Calm Mode) */
  var studyCounterEl = document.getElementById("study-counter");
  var frLabelEl = document.getElementById("fr-label");
  var frDots = [
    document.getElementById("fr-dot-1"),
    document.getElementById("fr-dot-2"),
    document.getElementById("fr-dot-3")
  ];
  var masteredCount = 0;
  var stampsEarned = 0;

  function updateMasteryUI() {
    var cyclePos = masteredCount % 3;
    var showFull = masteredCount > 0 && cyclePos === 0;
    if (frLabelEl) {
      frLabelEl.textContent = stampsEarned > 0
        ? "Stamps: " + stampsEarned + " (" + cyclePos + "/3)"
        : "Next Stamp: " + cyclePos + "/3";
    }
    frDots.forEach(function (dot, i) {
      if (!dot) return;
      dot.classList.toggle("is-filled", showFull ? true : i < cyclePos);
    });
    if (studyCounterEl && masteredCount > 0) {
      studyCounterEl.hidden = false;
      studyCounterEl.textContent = masteredCount + (masteredCount === 1 ? " skill mastered" : " skills mastered");
    }
  }

  /* Inject an autonomy-supportive "Mark Understood" button into every skill body */
  document.querySelectorAll(".skill-item").forEach(function (item) {
    item.addEventListener("toggle", updateToggleAllLabel);

    var body = item.querySelector(".skill-body");
    var c3 = body ? body.querySelector(".skill-c3") : null;
    if (!body || !c3) return;

    var footer = document.createElement("div");
    footer.className = "skill-footer";
    c3.parentNode.insertBefore(footer, c3);
    footer.appendChild(c3);

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mastery-btn";
    btn.textContent = "Mark Understood";
    btn.addEventListener("click", function () {
      if (item.classList.contains("is-explored")) return;
      item.classList.add("is-explored");
      btn.classList.add("is-done");
      btn.disabled = true;
      btn.textContent = "✓ Understood";

      masteredCount += 1;
      var hitMilestone = masteredCount % 3 === 0;
      if (hitMilestone) stampsEarned += 1;
      updateMasteryUI();

      if (window.VCS_FEEDBACK) {
        if (studyCounterEl) window.VCS_FEEDBACK.popElement(studyCounterEl);

        if (hitMilestone) {
          window.VCS_FEEDBACK.bankHubCoins(20);
          window.VCS_FEEDBACK.celebrate(btn, "★ Mastery Stamp #" + stampsEarned + "! +20 Pet Coins");
        } else if (window.VCS_FEEDBACK.rollCuriosityBonus()) {
          window.VCS_FEEDBACK.bankHubCoins(15);
          window.VCS_FEEDBACK.curiosityBurst(btn, "✦ Curiosity Bonus! +15 Pet Coins");
        } else {
          window.VCS_FEEDBACK.bankHubCoins(5);
          window.VCS_FEEDBACK.reward(btn, "✓ Understood · +5 Pet Coins", "success");
        }
      }
    });
    footer.appendChild(btn);
  });

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener("click", function () {
      var targetOpen = !allExpanded;
      document
        .querySelectorAll(".grade-section:not(.is-hidden) .skill-column:not(.is-hidden) .skill-item:not(.is-hidden)")
        .forEach(function (item) {
          item.open = targetOpen;
        });
      updateToggleAllLabel();
    });
  }

  /* Calm Mode off-ramp (autonomy & distraction-free reading) */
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

  /* Ethical schedule disclosure modal */
  var disclosureDialog = document.getElementById("disclosure-dialog");
  var openDisclosureBtn = document.getElementById("open-disclosure-btn");
  var closeDisclosureBtn = document.getElementById("close-disclosure-btn");
  if (disclosureDialog && openDisclosureBtn) {
    openDisclosureBtn.addEventListener("click", function () {
      disclosureDialog.showModal();
    });
  }
  if (disclosureDialog && closeDisclosureBtn) {
    closeDisclosureBtn.addEventListener("click", function () {
      disclosureDialog.close();
    });
  }

  /* Support direct links like #grade-8 */
  function syncFromHash() {
    var match = window.location.hash.match(/^#grade-(6|7|8|9|10|11|12)$/);
    if (match) {
      state.grade = match[1];
      applyFilters();
    }
  }
  syncFromHash();
  window.addEventListener("hashchange", syncFromHash);

  /* 4. Copy email button */
  var copyBtn = document.getElementById("copy-email-btn");
  var copyStatus = document.getElementById("copy-status");
  if (copyBtn && copyStatus) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "";
      if (!email) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () {
            copyStatus.textContent = "Copied!";
            if (window.VCS_FEEDBACK) window.VCS_FEEDBACK.reward(copyBtn, "✓ Copied!", "success");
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

  updateMasteryUI();
  applyFilters();
})();
