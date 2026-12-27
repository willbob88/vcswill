/* ==========================================================================
   VCS LIVE CLASSROOM "QUESTION WALL" (js/v2/question-wall.js — Phase 4)
   Students submit lesson inquiry questions & upvote classmates' questions
   so curiosity is visible to the whole room before discussions.
   Offline-first (`vcs_question_wall_v1`) with cross-tab storage sync.
   ========================================================================== */
window.VCS_QUESTION_WALL = (function () {
  "use strict";

  var STORE_KEY = "vcs_question_wall_v1";
  var VOTES_KEY = "vcs_question_wall_votes_v1";

  var STARTER_QUESTIONS = [
    {
      id: "qw-seed-1",
      author: "Class Starter",
      grade: "All",
      text: "How do two maps of the same region tell completely different stories about power?",
      votes: 3,
      createdAt: "Today"
    }
  ];

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function loadWall() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length) return parsed;
    } catch (e) { /* ignore */ }
    return STARTER_QUESTIONS.slice();
  }

  function saveWall(list) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
  }

  function loadVotes() {
    try {
      var raw = localStorage.getItem(VOTES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function saveVotes(v) {
    try { localStorage.setItem(VOTES_KEY, JSON.stringify(v)); } catch (e) { /* ignore */ }
  }

  function addQuestion(text, author) {
    var clean = String(text || "").trim().slice(0, 200);
    if (!clean) return null;
    var list = loadWall();
    var nick = author || "Anonymous Scholar";
    try {
      var sess = JSON.parse(localStorage.getItem("vcs_auth_session_v1") || "null");
      if (!author && sess && sess.displayName) nick = sess.displayName;
    } catch (e) { /* ignore */ }
    var item = {
      id: "qw-" + Date.now() + "-" + Math.floor(Math.random() * 999),
      author: nick,
      text: clean,
      votes: 1,
      createdAt: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
    };
    list.unshift(item);
    saveWall(list);
    var votes = loadVotes();
    votes[item.id] = true;
    saveVotes(votes);
    return item;
  }

  function toggleUpvote(id) {
    var list = loadWall();
    var votes = loadVotes();
    var target = list.find(function (q) { return q.id === id; });
    if (!target) return;
    if (votes[id]) {
      target.votes = Math.max(0, (target.votes || 1) - 1);
      delete votes[id];
    } else {
      target.votes = (target.votes || 0) + 1;
      votes[id] = true;
    }
    saveWall(list);
    saveVotes(votes);
  }

  function open() {
    var old = document.getElementById("v2-qwall-backdrop");
    if (old) old.remove();

    var backdrop = document.createElement("div");
    backdrop.id = "v2-qwall-backdrop";
    backdrop.className = "v2-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Live Classroom Question Wall");
    document.body.appendChild(backdrop);
    if (window.VCS_SHELL && window.VCS_SHELL.syncScrollLock) window.VCS_SHELL.syncScrollLock(true);

    function close() {
      backdrop.remove();
      if (window.VCS_SHELL && window.VCS_SHELL.syncScrollLock) window.VCS_SHELL.syncScrollLock();
    }

    function render() {
      var list = loadWall().slice().sort(function (a, b) { return (b.votes || 0) - (a.votes || 0); });
      var votes = loadVotes();
      backdrop.innerHTML =
        '<div class="v2-modal-card v2-modal-card--wide">' +
          '<button type="button" class="v2-modal-close" id="v2-qwall-close" aria-label="Close Question Wall">&times;</button>' +
          '<span class="v2-modal-kicker">Live Classroom Discussion Board</span>' +
          '<h2 class="v2-modal-title">💬 Live Question Wall</h2>' +
          '<p class="v2-modal-sub">Post a question during the lesson and upvote classmates\' questions to spotlight them for discussion!</p>' +
          '<form id="v2-qwall-form" class="v2-qwall-form">' +
            '<input type="text" id="v2-qwall-input" maxlength="200" required placeholder="What are you wondering about today\'s topic?">' +
            '<button type="submit" class="v2-primary-btn">Post Question</button>' +
          '</form>' +
          '<div class="v2-qwall-list">' +
            list.map(function (q) {
              var voted = Boolean(votes[q.id]);
              return '<article class="v2-qwall-item">' +
                '<button type="button" class="v2-qwall-vote' + (voted ? ' is-voted' : '') + '" data-qw-vote="' + esc(q.id) + '" aria-pressed="' + voted + '">' +
                  '<span>▲</span><strong>' + (q.votes || 0) + '</strong>' +
                '</button>' +
                '<div class="v2-qwall-body">' +
                  '<p class="v2-qwall-text">' + esc(q.text) + '</p>' +
                  '<span class="v2-qwall-meta">' + esc(q.author) + ' · ' + esc(q.createdAt || "Today") + '</span>' +
                '</div>' +
              '</article>';
            }).join("") +
          '</div>' +
        '</div>';

      backdrop.querySelector("#v2-qwall-close").addEventListener("click", close);
      backdrop.querySelector("#v2-qwall-form").addEventListener("submit", function (ev) {
        ev.preventDefault();
        var inp = backdrop.querySelector("#v2-qwall-input");
        if (inp && inp.value.trim()) {
          addQuestion(inp.value.trim());
          render();
        }
      });
      backdrop.querySelectorAll("[data-qw-vote]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          toggleUpvote(btn.getAttribute("data-qw-vote"));
          render();
        });
      });
    }

    backdrop.addEventListener("click", function (ev) { if (ev.target === backdrop) close(); });
    render();
  }

  function mountLauncherButton() {
    var host = document.getElementById("vcs-arena-launchers");
    if (!host || document.getElementById("v2-qwall-btn")) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.id = "v2-qwall-btn";
    btn.className = "v2-strip-pill-btn";
    btn.title = "Open Live Classroom Question Wall";
    btn.innerHTML = "💬 Q-Wall";
    btn.addEventListener("click", open);
    host.appendChild(btn);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountLauncherButton);
  } else {
    setTimeout(mountLauncherButton, 120);
  }

  return {
    open: open,
    addQuestion: addQuestion,
    toggleUpvote: toggleUpvote,
    getQuestions: loadWall
  };
})();
