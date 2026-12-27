/* ==========================================================================
   VCS PHASE 5: TEACHER ADMIN TOOLS, STICKING POINT HEATMAP & FOCUS LOCK
   - Question-Level Sticking Point Heatmap (>40% miss rate highlighted red)
   - Teacher "Focus Lock" Toggle (hides Pet Arena & mutes game audio cleanly)
   - "Stump the Class" Student Bounty Review Queue (Approve / Reject)
   - One-Click CSV Spreadsheet Export (active time, accuracy, completion)
   - Quick Launch to Projector Class Screen (classroom.html) & PIN Reset
   ========================================================================== */
window.VCS_TEACHER_TOOLS = (function () {
  "use strict";

  var HEATMAP_KEY = "vcs_question_heatmap_v1";
  var FOCUS_LOCK_KEY = "vcs_focus_lock_v1";

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* 1. Question-Level Sticking Point Heatmap */
  function loadHeatmap() {
    try {
      var raw = localStorage.getItem(HEATMAP_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function recordQuestionOutcome(itemId, label, correct) {
    if (!itemId) return;
    var map = loadHeatmap();
    if (!map[itemId]) map[itemId] = { id: itemId, label: label || itemId, right: 0, wrong: 0 };
    if (correct) map[itemId].right += 1;
    else map[itemId].wrong += 1;
    map[itemId].label = label || map[itemId].label;
    try { localStorage.setItem(HEATMAP_KEY, JSON.stringify(map)); } catch (e) { /* ignore */ }
  }

  function getStickingPoints() {
    var map = loadHeatmap();
    return Object.keys(map).map(function (k) {
      var r = map[k];
      var tot = (r.right || 0) + (r.wrong || 0);
      var missPct = tot > 0 ? Math.round(((r.wrong || 0) / tot) * 100) : 0;
      return { id: r.id, label: r.label, right: r.right || 0, wrong: r.wrong || 0, total: tot, missPct: missPct, flagged: missPct > 40 && tot >= 1 };
    }).sort(function (a, b) { return b.missPct - a.missPct || b.wrong - a.wrong; });
  }

  /* 2. Teacher "Focus Lock" Toggle */
  function isFocusLocked() {
    try { return localStorage.getItem(FOCUS_LOCK_KEY) === "1"; } catch (e) { return false; }
  }

  function applyFocusLock(locked) {
    document.documentElement.classList.toggle("vcs-focus-lock", Boolean(locked));
    if (locked) {
      try { localStorage.setItem("vcs_sound_on_v1", "0"); } catch (e) { /* ignore */ }
      if (window.VCS_JUICE && typeof window.VCS_JUICE.setSoundEnabled === "function") {
        window.VCS_JUICE.setSoundEnabled(false);
      }
      var seasonal = document.getElementById("v2-seasonal-canvas");
      if (seasonal) seasonal.style.display = "none";
    }
  }

  function setFocusLock(locked) {
    try { localStorage.setItem(FOCUS_LOCK_KEY, locked ? "1" : "0"); } catch (e) { /* ignore */ }
    applyFocusLock(locked);
  }

  /* 3. One-Click CSV Spreadsheet Export */
  function exportCsv() {
    var rows = [["Nickname", "Date", "Skills_Completed", "Total_Skills", "Accuracy_Pct", "Right", "Wrong", "Active_Minutes", "Trophies_Earned"]];
    var snap = (window.VCS_GROWTH_SNAPSHOT && window.VCS_GROWTH_SNAPSHOT.gatherSnapshotData)
      ? window.VCS_GROWTH_SNAPSHOT.gatherSnapshotData()
      : { nick: "Student", date: new Date().toISOString().slice(0, 10), mastered: 0, totalSkills: 72, accPct: 100, correct: 0, wrong: 0, activeMins: 0, trophies: 0 };

    rows.push([
      '"' + String(snap.nick).replace(/"/g, '""') + '"',
      snap.date,
      snap.mastered,
      snap.totalSkills,
      snap.accPct,
      snap.correct,
      snap.wrong,
      snap.activeMins,
      snap.trophies
    ]);

    /* Also append any cached cloud roster rows if present in DOM table */
    document.querySelectorAll(".sa-roster-table tbody tr").forEach(function (tr) {
      var cells = Array.from(tr.querySelectorAll("td")).map(function (td) {
        return '"' + (td.textContent || "").trim().replace(/"/g, '""') + '"';
      });
      if (cells.length >= 7) {
        rows.push([cells[0], cells[1], cells[5], snap.totalSkills, cells[3], cells[4], "", cells[2], cells[6]]);
      }
    });

    var csv = rows.map(function (r) { return r.join(","); }).join("\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "vcswill-class-stats-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* 4. Teacher Admin Control Center Modal */
  function open() {
    var old = document.getElementById("v2-teacher-backdrop");
    if (old) old.remove();

    var backdrop = document.createElement("div");
    backdrop.id = "v2-teacher-backdrop";
    backdrop.className = "v2-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Teacher Control Center");
    document.body.appendChild(backdrop);

    function close() { backdrop.remove(); }

    function render() {
      var locked = isFocusLocked();
      var points = getStickingPoints();
      var flagged = points.filter(function (p) { return p.flagged; });
      var bounties = (window.VCS_ENGAGEMENT && window.VCS_ENGAGEMENT.getBounties) ? window.VCS_ENGAGEMENT.getBounties() : [];
      var pendingBounties = bounties.filter(function (b) { return b.status === "pending"; });

      backdrop.innerHTML =
        '<div class="v2-modal-card v2-modal-card--wide">' +
          '<button type="button" class="v2-modal-close" id="v2-ta-close" aria-label="Close Teacher Hub">&times;</button>' +
          '<span class="v2-modal-kicker">Teacher Administration &amp; Classroom Controls</span>' +
          '<h2 class="v2-modal-title">🎓 Teacher Control Center</h2>' +

          '<div class="v2-ta-toolbar">' +
            '<label class="v2-ta-switch">' +
              '<input type="checkbox" id="v2-focus-lock-toggle" ' + (locked ? 'checked' : '') + '>' +
              '<span><strong>Focus Lock</strong> (Hides Pet Arena &amp; mutes game audio; keeps Skills, Decks &amp; GEO open)</span>' +
            '</label>' +
            '<div class="v2-ta-quick-btns">' +
              '<a class="v2-secondary-btn" href="classroom.html">🖥 Projector Class Screen</a>' +
              '<button type="button" class="v2-primary-btn" id="v2-ta-csv">⬇ Export CSV Spreadsheet</button>' +
              '<button type="button" class="v2-secondary-btn" id="v2-ta-pin-reset">🔑 Open Emoji PIN Reset</button>' +
            '</div>' +
          '</div>' +

          '<section class="v2-ta-section">' +
            '<h3>🔥 Question-Level Sticking Point Heatmap (' + flagged.length + ' flagged &gt;40% miss rate)</h3>' +
            (points.length
              ? '<div class="v2-heatmap-list">' +
                  points.slice(0, 12).map(function (pt) {
                    return '<div class="v2-heatmap-row' + (pt.flagged ? ' is-flagged' : '') + '">' +
                      '<div><strong>' + esc(pt.label) + '</strong><span>' + pt.right + ' right · ' + pt.wrong + ' wrong</span></div>' +
                      '<span class="v2-heatmap-pct">' + pt.missPct + '% missed' + (pt.flagged ? ' · RETEACH' : '') + '</span>' +
                    '</div>';
                  }).join("") +
                '</div>'
              : '<p class="v2-modal-sub">No question attempts logged on this device yet. Answered questions will appear here automatically.</p>') +
          '</section>' +

          '<section class="v2-ta-section">' +
            '<h3>📝 Student "Stump the Class" Bounties (' + pendingBounties.length + ' pending review)</h3>' +
            (pendingBounties.length
              ? '<div class="v2-bounty-queue">' +
                  pendingBounties.map(function (b) {
                    return '<div class="v2-bounty-review-item">' +
                      '<div>' +
                        '<strong>Grade ' + esc(b.grade) + ' · ' + esc(b.topic) + '</strong> <span style="opacity:0.75;">by ' + esc(b.author) + '</span>' +
                        '<p style="margin:0.25rem 0;">' + esc(b.prompt) + '</p>' +
                        '<div style="font-size:0.78rem;color:#065f46;"><strong>Answer:</strong> ' + esc(b.answer) + '</div>' +
                      '</div>' +
                      '<div class="v2-bounty-review-btns">' +
                        '<button type="button" class="v2-primary-btn" data-ta-approve="' + esc(b.id) + '">✓ Approve (+Badge)</button>' +
                        '<button type="button" class="v2-secondary-btn" data-ta-reject="' + esc(b.id) + '">✕ Reject</button>' +
                      '</div>' +
                    '</div>';
                  }).join("") +
                '</div>'
              : '<p class="v2-modal-sub">No pending student question bounties right now.</p>') +
          '</section>' +
        '</div>';

      backdrop.querySelector("#v2-ta-close").addEventListener("click", close);
      backdrop.querySelector("#v2-focus-lock-toggle").addEventListener("change", function (ev) {
        setFocusLock(ev.target.checked);
      });
      backdrop.querySelector("#v2-ta-csv").addEventListener("click", exportCsv);
      backdrop.querySelector("#v2-ta-pin-reset").addEventListener("click", function () {
        close();
        window.location.hash = "#teacher-admin";
      });
      backdrop.querySelectorAll("[data-ta-approve]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (window.VCS_ENGAGEMENT) window.VCS_ENGAGEMENT.approveBounty(btn.getAttribute("data-ta-approve"));
          render();
        });
      });
      backdrop.querySelectorAll("[data-ta-reject]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (window.VCS_ENGAGEMENT) window.VCS_ENGAGEMENT.rejectBounty(btn.getAttribute("data-ta-reject"));
          render();
        });
      });
    }

    backdrop.addEventListener("click", function (ev) { if (ev.target === backdrop) close(); });
    render();
  }

  /* Listen to telemetry for Heatmap & apply Focus Lock on load */
  window.addEventListener("vcs:telemetry", function (ev) {
    var d = (ev && ev.detail) || {};
    if (d.itemId) recordQuestionOutcome(d.itemId, d.itemLabel || d.itemId, Boolean(d.correct));
  });

  /* Keyboard shortcut Ctrl+Shift+M opens Teacher Control Center directly */
  document.addEventListener("keydown", function (ev) {
    if (ev.ctrlKey && ev.shiftKey && (ev.key === "M" || ev.key === "m")) {
      ev.preventDefault();
      open();
    }
  });

  applyFocusLock(isFocusLocked());

  return {
    open: open,
    isFocusLocked: isFocusLocked,
    setFocusLock: setFocusLock,
    getStickingPoints: getStickingPoints,
    exportCsv: exportCsv
  };
})();
