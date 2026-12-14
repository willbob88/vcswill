/* ==========================================================================
   SIMPLE INTERACTIVITY FOR GRADES 6–12 STUDY HUB
   You do not need to edit this file to update guides or links.
   ========================================================================== */
(function () {
  "use strict";

  /* 1. Automatic footer year */
  var yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. Grade & Skill Filtering */
  var activeGrade = "all";
  var activeSkill = "all";

  var gradeButtons = document.querySelectorAll("[data-grade-filter]");
  var skillButtons = document.querySelectorAll("[data-skill-filter]");
  var gradeSections = document.querySelectorAll(".grade-section");
  var statusEl = document.getElementById("filter-status");
  var resetBtn = document.getElementById("reset-filters");

  var skillLabels = {
    all: "Reading, Writing & Thinking",
    reading: "Reading",
    writing: "Writing",
    thinking: "Thinking"
  };

  function applyFilters() {
    gradeButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-grade-filter") === activeGrade);
    });

    skillButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-skill-filter") === activeSkill);
    });

    gradeSections.forEach(function (section) {
      var grade = section.getAttribute("data-grade");
      var gradeMatches = activeGrade === "all" || grade === activeGrade;
      section.classList.toggle("is-hidden", !gradeMatches);

      var grid = section.querySelector(".skill-grid");
      if (grid) {
        grid.classList.toggle("is-single-skill", activeSkill !== "all");
      }

      section.querySelectorAll(".skill-column").forEach(function (col) {
        var skill = col.getAttribute("data-skill");
        var skillMatches = activeSkill === "all" || skill === activeSkill;
        col.classList.toggle("is-hidden", !skillMatches);
      });
    });

    if (statusEl) {
      var gradeText = activeGrade === "all" ? "all grades (6–12)" : "Grade " + activeGrade;
      var skillText = skillLabels[activeSkill] || skillLabels.all;
      statusEl.textContent = "Showing " + gradeText + " · " + skillText;
    }

    if (resetBtn) {
      resetBtn.hidden = activeGrade === "all" && activeSkill === "all";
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

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      activeGrade = "all";
      activeSkill = "all";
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
     If a resource link still has href="#", open its quick tip in a clean dialog.
     Once you replace href="#" with a real URL (like a Google Doc or PDF),
     clicking it opens your link normally! */
  var dialog = document.getElementById("guide-dialog");
  var dialogMeta = document.getElementById("dialog-meta");
  var dialogTitle = document.getElementById("dialog-title");
  var dialogBody = document.getElementById("dialog-body");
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
          var gradeName = section ? "Grade " + section.getAttribute("data-grade") : "";
          var skillName = column ? column.querySelector(".skill-heading").textContent : "";
          var titleEl = link.querySelector(".resource-title");

          dialogMeta.textContent = [gradeName, skillName].filter(Boolean).join(" · ");
          dialogTitle.textContent = titleEl ? titleEl.textContent : "Study Guide";
          dialogBody.textContent = guideText;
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
