/* ==========================================================================
   VCS CLASSROOM PROJECTOR CONTROLLER (js/v2/classroom-screen.js)
   Powers the 20m/5m Timer, Daily Project Zero Routine, Fair No-Repeat
   Student Name Randomizer, Live Co-op Class Raid bar, and Question Wall.
   ========================================================================== */
(function () {
  "use strict";

  var ROSTER_KEY = "vcs_class_roster_v1";
  var BAG_KEY = "vcs_class_bag_v1";

  /* 1. Live Clock */
  function updateClock() {
    var el = document.getElementById("cs-live-clock");
    if (!el) return;
    var now = new Date();
    el.textContent = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  updateClock();
  setInterval(updateClock, 15000);

  /* Fullscreen toggle */
  var fsBtn = document.getElementById("cs-fullscreen-btn");
  if (fsBtn) {
    fsBtn.addEventListener("click", function () {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(function () {});
      } else if (document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    });
  }

  /* 2. 20m / 5m Work Interval Timer */
  var totalSec = 1200;
  var remSec = 1200;
  var running = false;
  var timerId = null;

  function renderTimer() {
    var disp = document.getElementById("cs-timer-display");
    var fill = document.getElementById("cs-timer-fill");
    var m = Math.floor(remSec / 60);
    var s = remSec % 60;
    if (disp) disp.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    if (fill) fill.style.width = Math.max(0, Math.round((remSec / Math.max(1, totalSec)) * 100)) + "%";
  }

  function playGentleBell() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.92);
    } catch (e) { /* ignore */ }
  }

  function stopTimer() {
    running = false;
    if (timerId) { clearInterval(timerId); timerId = null; }
    var btn = document.getElementById("cs-timer-toggle");
    if (btn) btn.textContent = "▶ Start Timer";
  }

  document.querySelectorAll("[data-cs-preset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      stopTimer();
      document.querySelectorAll("[data-cs-preset]").forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      totalSec = Number(btn.getAttribute("data-cs-preset")) || 1200;
      remSec = totalSec;
      renderTimer();
    });
  });

  var toggleBtn = document.getElementById("cs-timer-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      if (running) {
        stopTimer();
      } else {
        running = true;
        toggleBtn.textContent = "⏸ Pause Timer";
        timerId = setInterval(function () {
          remSec = Math.max(0, remSec - 1);
          renderTimer();
          if (remSec <= 0) {
            stopTimer();
            playGentleBell();
          }
        }, 1000);
      }
    });
  }

  var resetBtn = document.getElementById("cs-timer-reset");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      stopTimer();
      remSec = totalSec;
      renderTimer();
    });
  }
  renderTimer();

  /* 3. Daily Harvard Project Zero Thinking Routine */
  var pzList = (window.VCS_PZ_ROUTINES && window.VCS_PZ_ROUTINES.ROUTINES) || [];
  var pzIdx = 0;
  if (window.VCS_ROTATION && typeof window.VCS_ROTATION.getDailySpotlights === "function") {
    var spot = window.VCS_ROTATION.getDailySpotlights();
    if (spot.pzRoutine) {
      var found = pzList.indexOf(spot.pzRoutine);
      if (found >= 0) pzIdx = found;
    }
  }

  function renderPz() {
    var r = pzList[pzIdx];
    if (!r) return;
    document.getElementById("cs-pz-name").textContent = r.title || r.name || "Thinking Routine";
    document.getElementById("cs-pz-purpose").textContent = r.purpose || r.summary || r.example || r.frame || "";
    var stepsEl = document.getElementById("cs-pz-steps");
    var steps = Array.isArray(r.prompts) ? r.prompts : (Array.isArray(r.steps) ? r.steps : []);
    stepsEl.innerHTML = steps.slice(0, 4).map(function (st) {
      return "<li>" + String(st).replace(/</g, "&lt;") + "</li>";
    }).join("");
  }
  renderPz();

  var pzNext = document.getElementById("cs-pz-next");
  if (pzNext) {
    pzNext.addEventListener("click", function () {
      if (!pzList.length) return;
      pzIdx = (pzIdx + 1) % pzList.length;
      renderPz();
    });
  }

  /* 4. Fair No-Repeat Student Name Randomizer */
  function loadRoster() {
    try {
      var raw = localStorage.getItem(ROSTER_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch (e) { /* ignore */ }
    return ["Alex", "Jordan", "Maya", "Sam", "Taylor", "Riley", "Avery", "Casey"];
  }

  function loadBag(roster) {
    try {
      var raw = localStorage.getItem(BAG_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) return parsed.filter(function (n) { return roster.indexOf(n) !== -1; });
    } catch (e) { /* ignore */ }
    return roster.slice();
  }

  var roster = loadRoster();
  var bag = loadBag(roster);
  if (!bag.length) bag = roster.slice();

  function syncBagMeta() {
    var meta = document.getElementById("cs-picked-meta");
    if (meta) meta.textContent = bag.length + " of " + roster.length + " students remaining in this round.";
  }
  syncBagMeta();

  var pickBtn = document.getElementById("cs-pick-btn");
  if (pickBtn) {
    pickBtn.addEventListener("click", function () {
      if (!roster.length) return;
      if (!bag.length) bag = roster.slice();
      var idx = Math.floor(Math.random() * bag.length);
      var chosen = bag.splice(idx, 1)[0];
      try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (e) { /* ignore */ }
      document.getElementById("cs-picked-name").textContent = chosen;
      syncBagMeta();
    });
  }

  var bagResetBtn = document.getElementById("cs-bag-reset-btn");
  if (bagResetBtn) {
    bagResetBtn.addEventListener("click", function () {
      bag = roster.slice();
      try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (e) { /* ignore */ }
      document.getElementById("cs-picked-name").textContent = "Bag Reset — Ready!";
      syncBagMeta();
    });
  }

  var editBtn = document.getElementById("cs-roster-edit-btn");
  var editor = document.getElementById("cs-roster-editor");
  var input = document.getElementById("cs-roster-input");
  if (editBtn && editor && input) {
    editBtn.addEventListener("click", function () {
      editor.hidden = !editor.hidden;
      if (!editor.hidden) input.value = roster.join("\n");
    });
  }
  var saveBtn = document.getElementById("cs-roster-save-btn");
  if (saveBtn && input && editor) {
    saveBtn.addEventListener("click", function () {
      var names = input.value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (names.length) {
        roster = names;
        bag = roster.slice();
        try {
          localStorage.setItem(ROSTER_KEY, JSON.stringify(roster));
          localStorage.setItem(BAG_KEY, JSON.stringify(bag));
        } catch (e) { /* ignore */ }
        editor.hidden = true;
        syncBagMeta();
      }
    });
  }

  /* 5. Live Co-op Raid & Question Wall buttons */
  var raidBtn = document.getElementById("cs-raid-bonus-btn");
  if (raidBtn) {
    raidBtn.addEventListener("click", function () {
      if (window.VCS_ENGAGEMENT) window.VCS_ENGAGEMENT.contributeRaidDamage(50, "Class Check-In");
    });
  }

  var qWallBtn = document.getElementById("cs-open-qwall");
  if (qWallBtn) {
    qWallBtn.addEventListener("click", function () {
      if (window.VCS_QUESTION_WALL && typeof window.VCS_QUESTION_WALL.open === "function") {
        window.VCS_QUESTION_WALL.open();
      }
    });
  }
})();
