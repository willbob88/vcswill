/* ==========================================================================
   VCS ONE-CLICK "GROWTH SNAPSHOT" (js/v2/growth-snapshot.js — Phase 4)
   Generates a clean, screenshot- & print-ready reflection card inside the
   Stats & Trophy Room showing mastered topics, accuracy, active time,
   and earned trophies — plus 1-click Download PNG & Print / Save PDF.
   ========================================================================== */
window.VCS_GROWTH_SNAPSHOT = (function () {
  "use strict";

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function gatherSnapshotData() {
    var st = (window.VCS_STATE && window.VCS_STATE.getState) ? window.VCS_STATE.getState() : {};
    var prog = (window.VCS_STATE && window.VCS_STATE.getExplorerProgress) ? window.VCS_STATE.getExplorerProgress(st) : { level: 1, title: "Trail Scout" };
    var sa = {};
    try { sa = JSON.parse(localStorage.getItem("vcs_stats_awards_v1") || "{}"); } catch (e) { /* ignore */ }
    var stats = sa.stats || {};
    var awards = sa.awards || {};
    var totalSkills = (window.VCS_SKILLS_DATA && window.VCS_SKILLS_DATA.skills && window.VCS_SKILLS_DATA.skills.length) || 72;
    var mastered = Object.keys(st.verifiedSkills || {}).filter(function (k) { return st.verifiedSkills[k]; }).length;
    var totalAns = (stats.totalCorrect || 0) + (stats.totalWrong || 0);
    var accPct = totalAns > 0 ? Math.round(((stats.totalCorrect || 0) / totalAns) * 100) : 100;
    var mins = Math.max(0, Math.round((stats.activeSeconds || 0) / 60));
    var nick = "Vermont Commons Scholar";
    try {
      var sess = JSON.parse(localStorage.getItem("vcs_auth_session_v1") || "null");
      if (sess && sess.displayName) nick = sess.displayName;
    } catch (e) { /* ignore */ }

    var geoCount = 0;
    try {
      var geo = JSON.parse(localStorage.getItem("vcs_geo_zone_v1") || "{}");
      geoCount = Object.keys(geo.conquered || {}).length;
    } catch (e) { /* ignore */ }

    return {
      nick: nick,
      date: new Date().toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }),
      level: prog.level || 1,
      rank: prog.title || "Trail Scout",
      xp: st.xp || 0,
      coins: st.coins || 0,
      mastered: mastered,
      totalSkills: totalSkills,
      accPct: accPct,
      correct: stats.totalCorrect || 0,
      wrong: stats.totalWrong || 0,
      bestStreak: stats.bestStreak || 0,
      activeMins: mins,
      trophies: Object.keys(awards).length,
      geoCount: geoCount
    };
  }

  function downloadPng(d) {
    var c = document.createElement("canvas");
    c.width = 960;
    c.height = 540;
    var ctx = c.getContext("2d");
    if (!ctx) return;

    var grad = ctx.createLinearGradient(0, 0, 960, 540);
    grad.addColorStop(0, "#0b1124");
    grad.addColorStop(0.6, "#16203c");
    grad.addColorStop(1, "#0f2922");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 540);

    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, 920, 500);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 16px monospace";
    ctx.fillText("VERMONT COMMONS SCHOOL · VCSWILL.COM GROWTH SNAPSHOT", 48, 66);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px Georgia, serif";
    ctx.fillText(d.nick, 48, 118);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 18px sans-serif";
    ctx.fillText("Level " + d.level + " · " + d.rank + "   |   Snapshot Date: " + d.date, 48, 152);

    var boxes = [
      ["SKILLS MASTERED", d.mastered + " / " + d.totalSkills, "#34d399"],
      ["ACCURACY", d.accPct + "% (" + d.correct + " right / " + d.wrong + " miss)", "#38bdf8"],
      ["ACTIVE STUDY TIME", d.activeMins + " mins", "#fde047"],
      ["TROPHIES EARNED", d.trophies + " / 21", "#c084fc"],
      ["GEO NATIONS LIT", d.geoCount + " / 45", "#fb923c"],
      ["BEST STREAK", d.bestStreak + "x Combo", "#f472b6"]
    ];

    boxes.forEach(function (b, idx) {
      var col = idx % 3;
      var row = Math.floor(idx / 3);
      var x = 48 + col * 296;
      var y = 192 + row * 145;
      ctx.fillStyle = "rgba(30, 41, 59, 0.88)";
      ctx.fillRect(x, y, 276, 122);
      ctx.strokeStyle = b[2];
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 276, 122);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "bold 14px monospace";
      ctx.fillText(b[0], x + 18, y + 36);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText(b[1], x + 18, y + 86);
    });

    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 15px sans-serif";
    ctx.fillText("Prepared for Student Self-Reflection & Parent-Teacher Conferences · Zero-PII Learning Record", 48, 496);

    var a = document.createElement("a");
    a.download = "vcs-growth-snapshot-" + new Date().toISOString().slice(0, 10) + ".png";
    a.href = c.toDataURL("image/png");
    a.click();
  }

  function open() {
    var old = document.getElementById("v2-snapshot-backdrop");
    if (old) old.remove();
    var d = gatherSnapshotData();

    var backdrop = document.createElement("div");
    backdrop.id = "v2-snapshot-backdrop";
    backdrop.className = "v2-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Student Growth Snapshot");
    backdrop.innerHTML =
      '<div class="v2-modal-card v2-modal-card--wide v2-snapshot-card">' +
        '<button type="button" class="v2-modal-close" id="v2-snap-close" aria-label="Close Snapshot">&times;</button>' +
        '<span class="v2-modal-kicker">Reflection &amp; Conference Summary · ' + esc(d.date) + '</span>' +
        '<h2 class="v2-modal-title">' + esc(d.nick) + '</h2>' +
        '<p class="v2-modal-sub">Level ' + d.level + ' · <strong>' + esc(d.rank) + '</strong> · ' + d.xp.toLocaleString() + ' Total XP</p>' +
        '<div class="v2-snap-grid">' +
          '<div class="v2-snap-box"><span>Skills Mastered</span><strong>' + d.mastered + ' / ' + d.totalSkills + '</strong></div>' +
          '<div class="v2-snap-box"><span>Accuracy Rating</span><strong>' + d.accPct + '%</strong></div>' +
          '<div class="v2-snap-box"><span>Active Study Time</span><strong>' + d.activeMins + ' mins</strong></div>' +
          '<div class="v2-snap-box"><span>Trophies Earned</span><strong>' + d.trophies + ' / 21</strong></div>' +
          '<div class="v2-snap-box"><span>GEO Nations Lit</span><strong>' + d.geoCount + ' / 45</strong></div>' +
          '<div class="v2-snap-box"><span>Best Streak</span><strong>' + d.bestStreak + 'x</strong></div>' +
        '</div>' +
        '<div class="v2-snap-actions">' +
          '<button type="button" class="v2-primary-btn" id="v2-snap-png">⬇ Download PNG Card</button>' +
          '<button type="button" class="v2-secondary-btn" id="v2-snap-print">🖨 Print / Save PDF</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    function close() { backdrop.remove(); }
    backdrop.querySelector("#v2-snap-close").addEventListener("click", close);
    backdrop.addEventListener("click", function (ev) { if (ev.target === backdrop) close(); });
    backdrop.querySelector("#v2-snap-png").addEventListener("click", function () { downloadPng(d); });
    backdrop.querySelector("#v2-snap-print").addEventListener("click", function () { window.print(); });
  }

  return { open: open, gatherSnapshotData: gatherSnapshotData };
})();
