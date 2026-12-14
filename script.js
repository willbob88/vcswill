/* ==========================================================================
   INTERACTIVITY FOR GRADES 6–12 HISTORICAL THINKING HUB
   You do not need to edit this file to update guides or links.
   ========================================================================== */
(function () {
  "use strict";

  /* 1. Automatic footer year */
  var yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. Grade, Skill & Focus Area Filtering */
  var activeGrade = "all";
  var activeSkill = "all";
  var activeArea = "all";

  var gradeButtons = document.querySelectorAll("[data-grade-filter]");
  var skillButtons = document.querySelectorAll("[data-skill-filter]");
  var areaButtons = document.querySelectorAll("[data-area-filter]");
  var gradeSections = document.querySelectorAll(".grade-section");
  var statusEl = document.getElementById("filter-status");
  var resetBtn = document.getElementById("reset-filters");

  var skillLabels = {
    all: "Reading, Writing & Thinking",
    reading: "Reading",
    writing: "Writing",
    thinking: "Thinking"
  };

  var areaLabels = {
    all: "All focus areas",
    causation: "Causation",
    comparison: "Comparison",
    ccot: "CCOT",
    "claim-testing": "Claim Testing",
    "prompt-stems": "Prompt Stems"
  };

  var areaCues = {
    causation:
      "<strong>Causation key words:</strong> Cause, effect, led to, lead to, emergence, resulted, bring about, give rise to, be the cause of, result in, produce, generate, spawn, precipitate, prompt, induce, promote, foster, provoke, trigger.",
    comparison:
      "<strong>Comparison key words:</strong> Similarities, differences, compare, contrast, set side-by-side, juxtapose, differentiate, liken, equate.",
    ccot:
      "<strong>CCOT key words:</strong> Continuities, changes, continuation, persistence, consistent, over time, two points in time.",
    "claim-testing":
      "<strong>Claim Testing key words:</strong> Defend, choose a side, using evidence.",
    "prompt-stems":
      "<strong>Prompt Stem cues:</strong> To what extent = weigh, evaluate, assess &middot; Evaluate/assess = how much (needs a value like &ldquo;a little&rdquo; or &ldquo;a lot&rdquo;) &middot; Analyze/develop = describe and explain &middot; Argue/argument = make a claim."
  };

  function applyFilters() {
    gradeButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-grade-filter") === activeGrade);
    });

    skillButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-skill-filter") === activeSkill);
    });

    areaButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-area-filter") === activeArea);
    });

    gradeSections.forEach(function (section) {
      var grade = section.getAttribute("data-grade");
      var gradeMatches = activeGrade === "all" || grade === activeGrade;

      var visibleColumns = 0;

      section.querySelectorAll(".skill-column").forEach(function (col) {
        var skill = col.getAttribute("data-skill");
        var skillMatches = activeSkill === "all" || skill === activeSkill;

        var visibleItems = 0;
        col.querySelectorAll(".resource-list li").forEach(function (item) {
          var area = item.getAttribute("data-area");
          var areaMatches = activeArea === "all" || area === activeArea;
          item.classList.toggle("is-hidden", !areaMatches);
          if (areaMatches) visibleItems += 1;
        });

        var showCol = skillMatches && visibleItems > 0;
        col.classList.toggle("is-hidden", !showCol);
        if (showCol) visibleColumns += 1;
      });

      var grid = section.querySelector(".skill-grid");
      if (grid) {
        grid.classList.toggle("is-single-skill", visibleColumns === 1);
        grid.classList.toggle("is-two-skills", visibleColumns === 2);
      }

      section.classList.toggle("is-hidden", !(gradeMatches && visibleColumns > 0));
    });

    if (statusEl) {
      var gradeText = activeGrade === "all" ? "all grades (6–12)" : "Grade " + activeGrade;
      var skillText = skillLabels[activeSkill] || skillLabels.all;
      var areaText = areaLabels[activeArea] || areaLabels.all;
      statusEl.textContent = "Showing " + gradeText + " · " + skillText + " · " + areaText;
    }

    if (resetBtn) {
      resetBtn.hidden = activeGrade === "all" && activeSkill === "all" && activeArea === "all";
    }
  }

  gradeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeGrade = btn.getAttribute("data-grade-filter") || "all";
      applyFilters();
    });
  });

  skillButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeSkill = btn.getAttribute("data-skill-filter") || "all";
      applyFilters();
    });
  });

  areaButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeArea = btn.getAttribute("data-area-filter") || "all";
      applyFilters();
    });
  });

  /* Clicking a skill inside the Reference Table filters to that focus area */
  document.querySelectorAll("[data-jump-area]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeArea = btn.getAttribute("data-jump-area") || "all";
      applyFilters();
      var gradesEl = document.getElementById("grades");
      if (gradesEl) {
        gradesEl.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      activeGrade = "all";
      activeSkill = "all";
      activeArea = "all";
      applyFilters();
    });
  }

  /* Support direct links like #grade-8 */
  function syncFromHash() {
    var match = window.location.hash.match(/^#grade-(6|7|8|9|10|11|12)$/);
    if (match) {
      activeGrade = match[1];
      applyFilters();
    }
  }
  syncFromHash();
  window.addEventListener("hashchange", syncFromHash);

  /* 3. Starter Study Guide Dialog
     If a resource link still has href="#", open its quick tip + key words in a clean dialog.
     Once you replace href="#" with a real URL (like a Google Doc or PDF),
     clicking it opens your link normally! */
  var dialog = document.getElementById("guide-dialog");
  var dialogMeta = document.getElementById("dialog-meta");
  var dialogTitle = document.getElementById("dialog-title");
  var dialogBody = document.getElementById("dialog-body");
  var dialogCues = document.getElementById("dialog-cues");
  var dialogClose = document.getElementById("dialog-close");
  var dialogDone = document.getElementById("dialog-done");

  if (dialog && typeof dialog.showModal === "function") {
    document.querySelectorAll(".resource-link").forEach(function (link) {
      link.addEventListener("click", function (event) {
        var href = link.getAttribute("href");
        var guideText = link.getAttribute("data-guide");

        if (href === "#" && guideText) {
          event.preventDefault();
          var section = link.closest(".grade-section");
          var column = link.closest(".skill-column");
          var listItem = link.closest("li");
          var gradeName = section ? "Grade " + section.getAttribute("data-grade") : "";
          var skillName = column ? column.querySelector(".skill-heading").textContent : "";
          var areaKey = listItem ? listItem.getAttribute("data-area") : "";
          var areaName = areaLabels[areaKey] || "";
          var titleEl = link.querySelector(".resource-title");

          dialogMeta.textContent = [gradeName, skillName, areaName].filter(Boolean).join(" · ");
          dialogTitle.textContent = titleEl ? titleEl.textContent : "Study Guide";
          dialogBody.textContent = guideText;

          if (dialogCues) {
            if (areaKey && areaCues[areaKey]) {
              dialogCues.innerHTML = areaCues[areaKey];
              dialogCues.hidden = false;
            } else {
              dialogCues.hidden = true;
            }
          }

          dialog.showModal();
        }
      });
    });

    [dialogClose, dialogDone].forEach(function (btn) {
      if (btn) {
        btn.addEventListener("click", function () {
          dialog.close();
        });
      }
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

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
            copyStatus.textContent = "Copied " + email + " to your clipboard.";
          },
          function () {
            copyStatus.textContent = "Email: " + email;
          }
        );
      } else {
        copyStatus.textContent = "Email: " + email;
      }
    });
  }
})();
