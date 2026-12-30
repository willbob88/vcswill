/* ==========================================================================
   VCS SKILLS HUB V2 — PROJECT ZERO TOOLBOX & QUIZLET-STYLE STUDY ENGINE
   - Non-destructive 3-tab hub switcher on index.html keeping all 72 core
     skills, IDs, filters, and localStorage progress 100% intact.
   - Lazy renders Project Zero (83 routines across 10 official categories) and
     Social Studies Study Decks (8 built-in + custom Quizlet-imported decks).
   - Hooks every Quick Check & Study Deck mastery run directly into VCS_STATE
     (+25 XP / +15 Coins), Pet Arena, Training Missions, and Firebase Cloud Sync.
   ========================================================================== */
window.VCS_SKILLS_HUB_V2 = (function () {
  "use strict";

  var STORE_KEY = "vcs_skills_hub_v2";
  var activeHubTab = "core"; /* "core" | "pz" | "decks" */

  /* Project Zero Filter State */
  var pzCat = "all";
  var pzGrade = "all";
  var pzQuery = "";
  var pzPageLimit = 24;

  /* Study Decks & Active Studio State */
  var deckGradeFilter = "all";
  var activeDeckId = null;
  var activeStudyMode = null; /* "flash" | "match" | "quiz" */
  var flashState = { idx: 0, flipped: false, rewardedRun: false };
  var matchState = { pairs: [], tiles: [], selectedIdx: null, matchedPairs: 0, startMs: 0, penaltyMs: 0, timerId: null, finished: false };
  var quizState = { questions: [], idx: 0, score: 0, answered: false, finished: false };
  var importModalEl = null;

  var ICONS = {
    core: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5C3 3.7 3.7 3 4.5 3H9.5C10.9 3 12 4.1 12 5.5V16.5C12 15.7 11.3 15 10.5 15H4.5C3.7 15 3 14.3 3 13.5V4.5Z"/><path d="M17 4.5C17 3.7 16.3 3 15.5 3H14C12.9 3 12 3.9 12 5V16.5C12 15.7 12.7 15 13.5 15H15.5C16.3 15 17 14.3 17 13.5V4.5Z"/></svg>',
    pz: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="8.5" r="5.5"/><path d="M7.5 14.5H12.5M8.2 17H11.8"/><path d="M10 5.5V8.5L12 10"/></svg>',
    decks: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="11" height="12" rx="2"/><path d="M7 5V3.8C7 3 7.7 2.5 8.5 2.5H15.5C16.3 2.5 17 3.2 17 4V13.5C17 14.3 16.3 15 15.5 15H14"/></svg>'
  };

  /* ------------------------------------------------------------------------
     1. SAFE STORAGE, UTILS & REWARD / EVENT BRIDGE
     ------------------------------------------------------------------------ */
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === "object") {
        return {
          pzCompleted: parsed.pzCompleted && typeof parsed.pzCompleted === "object" ? parsed.pzCompleted : {},
          deckMastery: parsed.deckMastery && typeof parsed.deckMastery === "object" ? parsed.deckMastery : {},
          customDecks: Array.isArray(parsed.customDecks) ? parsed.customDecks : []
        };
      }
    } catch (e) { /* fallback cleanly */ }
    return { pzCompleted: {}, deckMastery: {}, customDecks: [] };
  }

  function saveStore(st) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(st));
    } catch (e) { /* ignore quota errors */ }
    try {
      window.dispatchEvent(new CustomEvent("vcs:state-changed", { detail: { source: "skills-hub-v2" } }));
    } catch (e) { /* ignore */ }
  }

  function updateStore(mutator) {
    var st = loadStore();
    mutator(st);
    saveStore(st);
    return st;
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }

  function copyText(text, btnEl) {
    var done = function () {
      if (!btnEl || !btnEl.parentNode) return;
      var old = btnEl.parentNode.querySelector(".sh-copied-toast");
      if (old) old.remove();
      var toast = document.createElement("span");
      toast.className = "sh-copied-toast";
      toast.textContent = "✓ Copied! Paste in Doc";
      btnEl.parentNode.appendChild(toast);
      setTimeout(function () { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 1450);
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text);
      done();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }

  /* Award XP (+25 XP) & Coins (+15 Coins) cleanly through VCS_STATE + Pet Arena & Training Missions hooks */
  function awardLearningReward(xpAdd, coinsAdd, sourceId, anchorEl, bannerLabel) {
    var STATE = window.VCS_STATE;
    var JUICE = window.VCS_JUICE;
    var leveledUp = false;
    var newLevel = 1;

    if (STATE && typeof STATE.updateState === "function") {
      var updated = STATE.updateState(function (s) {
        var prevLv = STATE.getExplorerProgress(s).level;
        s.xp = (s.xp || 0) + xpAdd;
        s.coins = (s.coins || 0) + coinsAdd;
        s.waterDrops = (s.waterDrops || 0) + 1;
        var pet = STATE.getActivePet(s);
        if (pet) pet.xp = (pet.xp || 0) + xpAdd;
        if (s.incubator && s.incubator.eggId && s.incubator.warmth < s.incubator.target) {
          s.incubator.warmth = Math.min(s.incubator.target, s.incubator.warmth + 1);
        }
        STATE.recordDailyLearningActivity(s, "skill");
        var nextProg = STATE.getExplorerProgress(s);
        newLevel = nextProg.level;
        leveledUp = newLevel > prevLv;
      });
      if (window.VCS_SHELL && typeof window.VCS_SHELL.syncHeader === "function") {
        window.VCS_SHELL.syncHeader(updated);
      }
    }

    if (JUICE) {
      JUICE.playChime(leveledUp ? "levelup" : 3);
      JUICE.spawnBurst(anchorEl, leveledUp ? 24 : 14, "gold");
      JUICE.floatBadge(anchorEl, (bannerLabel ? bannerLabel + " · " : "") + "+" + xpAdd + " XP · +" + coinsAdd + " Coins", "emerald");
    }

    try {
      window.dispatchEvent(new CustomEvent("vcs:quickcheck-pass", {
        detail: {
          skillId: sourceId,
          xp: xpAdd,
          coins: coinsAdd,
          drops: 1,
          leveledUp: leveledUp,
          newLevel: newLevel,
          anchorEl: anchorEl
        }
      }));
      window.dispatchEvent(new CustomEvent("vcs:state-changed", {
        detail: { source: "skills-hub-v2", skillId: sourceId }
      }));
    } catch (e) { /* ignore */ }
  }

  function getAllDecks() {
    var builtIn = (window.VCS_SS_DECKS && window.VCS_SS_DECKS.DECKS) || [];
    var custom = loadStore().customDecks || [];
    var all = builtIn.concat(custom);
    if (window.VCS_ROTATION && typeof window.VCS_ROTATION.filterReleased === "function") {
      return window.VCS_ROTATION.filterReleased(all);
    }
    return all;
  }

  function getDeckById(id) {
    return getAllDecks().find(function (d) { return d.id === id; }) || null;
  }

  /* ------------------------------------------------------------------------
     2. 3-TAB HUB SWITCHER MOUNTING (LAZY RENDERING FOR CHROMEBOOK 60FPS)
     ------------------------------------------------------------------------ */
  function stopMatchTimer() {
    if (matchState.timerId) {
      clearInterval(matchState.timerId);
      matchState.timerId = null;
    }
  }

  function readHubTabFromUrl() {
    var params = new URLSearchParams(window.location.search || "");
    var h = (params.get("hub") || params.get("tab") || "").toLowerCase();
    var hash = (window.location.hash || "").toLowerCase();
    if (h === "pz" || h === "project-zero" || hash === "#pz") return "pz";
    if (h === "decks" || h === "study-decks" || hash === "#decks") return "decks";
    return "core";
  }

  function syncHubTabUrl(tabId, historyMode) {
    if (historyMode === "none" || !window.history || typeof window.history.replaceState !== "function") return;
    try {
      var u = new URL(window.location.href);
      u.searchParams.delete("tab");
      if (tabId === "core") u.searchParams.delete("hub");
      else u.searchParams.set("hub", tabId);
      if (u.hash === "#pz" || u.hash === "#decks") u.hash = "";
      var nextUrl = u.pathname + u.search + u.hash;
      var curUrl = window.location.pathname + window.location.search + window.location.hash;
      if (nextUrl === curUrl) return;
      if (historyMode === "push") window.history.pushState({ vcsHubTab: tabId }, "", nextUrl);
      else window.history.replaceState({ vcsHubTab: tabId }, "", nextUrl);
    } catch (e) { /* ignore */ }
  }

  function setActiveHubTab(tabId, opts) {
    var o = opts || {};
    var normalized = (tabId === "pz" || tabId === "decks") ? tabId : "core";
    activeHubTab = normalized;
    stopMatchTimer();

    var coreIds = ["grade-sections", "finder-dock"];
    var finderContainer = document.querySelector("#finder > .container");
    if (finderContainer) {
      [".grade-picker", ".finder-toolbar", ".results-bar"].forEach(function (sel) {
        var el = finderContainer.querySelector(sel);
        if (el) el.hidden = normalized !== "core";
      });
    }
    coreIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = normalized !== "core";
    });

    var pzPanel = document.getElementById("sh-pz-panel");
    var decksPanel = document.getElementById("sh-decks-panel");
    if (pzPanel) pzPanel.hidden = normalized !== "pz";
    if (decksPanel) decksPanel.hidden = normalized !== "decks";

    document.querySelectorAll(".sh-hub-tab").forEach(function (btn) {
      var active = btn.getAttribute("data-sh-tab") === normalized;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (o.history !== "none") {
      syncHubTabUrl(normalized, o.history || "push");
    }

    if (normalized === "pz") renderProjectZeroPanel();
    if (normalized === "decks") renderDecksPanel();
  }

  function mountHubSwitcher() {
    var finderContainer = document.querySelector("#finder > .container");
    var headRow = document.getElementById("finder-head-row");
    var finderDock = document.getElementById("finder-dock") || (finderContainer && finderContainer.querySelector(".grade-picker"));
    var gradeSections = document.getElementById("grade-sections");
    if (!finderContainer || !finderDock || !gradeSections) return;

    var coreCount = (window.VCS_SKILLS_DATA && window.VCS_SKILLS_DATA.skills && window.VCS_SKILLS_DATA.skills.length) || 72;
    var pzCount = (window.VCS_PZ_ROUTINES && window.VCS_PZ_ROUTINES.ROUTINES && window.VCS_PZ_ROUTINES.ROUTINES.length) || 83;
    var deckCount = getAllDecks().length;

    var tabsBar = document.createElement("div");
    tabsBar.className = "sh-hub-tabs";
    tabsBar.id = "sh-hub-tabs";
    tabsBar.setAttribute("role", "tablist");
    tabsBar.setAttribute("aria-label", "Skills Hub sections");
    tabsBar.innerHTML =
      '<button type="button" class="sh-hub-tab is-active" role="tab" aria-selected="true" data-sh-tab="core" id="sh-tab-core">' +
        ICONS.core + '<span>Core Skills</span><span class="sh-tab-count">' + coreCount + '</span>' +
      '</button>' +
      '<button type="button" class="sh-hub-tab" role="tab" aria-selected="false" data-sh-tab="pz" id="sh-tab-pz">' +
        ICONS.pz + '<span>Project Zero</span><span class="sh-tab-count">' + pzCount + '</span>' +
      '</button>' +
      '<button type="button" class="sh-hub-tab" role="tab" aria-selected="false" data-sh-tab="decks" id="sh-tab-decks">' +
        ICONS.decks + '<span>Study Decks</span><span class="sh-tab-count" id="sh-deck-tab-count">' + deckCount + '</span>' +
      '</button>';

    if (headRow) {
      headRow.insertBefore(tabsBar, headRow.firstChild);
    } else {
      finderContainer.insertBefore(tabsBar, finderDock);
    }

    var pzPanel = document.createElement("section");
    pzPanel.id = "sh-pz-panel";
    pzPanel.className = "container sh-panel";
    pzPanel.hidden = true;
    gradeSections.parentNode.insertBefore(pzPanel, gradeSections.nextSibling);

    var decksPanel = document.createElement("section");
    decksPanel.id = "sh-decks-panel";
    decksPanel.className = "container sh-panel";
    decksPanel.hidden = true;
    gradeSections.parentNode.insertBefore(decksPanel, pzPanel.nextSibling);

    tabsBar.querySelectorAll(".sh-hub-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setActiveHubTab(btn.getAttribute("data-sh-tab"), { history: "push" });
      });
    });

    var initialTab = readHubTabFromUrl();
    if (initialTab !== "core") {
      setActiveHubTab(initialTab, { history: "replace" });
    }
    window.addEventListener("popstate", function () {
      var nextTab = readHubTabFromUrl();
      if (nextTab !== activeHubTab) {
        setActiveHubTab(nextTab, { history: "none" });
      }
    });

    window.addEventListener("vcs:curriculum-expanded", function () {
      var deckBadge = document.getElementById("sh-deck-tab-count");
      if (deckBadge) deckBadge.textContent = String(getAllDecks().length);
      if (activeHubTab === "decks") renderDecksPanel();
    });
  }

  /* ------------------------------------------------------------------------
     3. HARVARD PROJECT ZERO THINKING ROUTINES TOOLBOX (PART 2)
     ------------------------------------------------------------------------ */
  function getFilteredPzRoutines() {
    var bank = (window.VCS_PZ_ROUTINES && window.VCS_PZ_ROUTINES.ROUTINES) || [];
    var q = pzQuery.trim().toLowerCase();
    return bank.filter(function (item) {
      var catOk = pzCat === "all" || item.categories.indexOf(pzCat) !== -1;
      var gradeOk = pzGrade === "all" || item.grades.indexOf(pzGrade) !== -1;
      var qOk = !q ||
        item.title.toLowerCase().indexOf(q) !== -1 ||
        item.frame.toLowerCase().indexOf(q) !== -1 ||
        item.example.toLowerCase().indexOf(q) !== -1 ||
        item.steps.join(" ").toLowerCase().indexOf(q) !== -1;
      return catOk && gradeOk && qOk;
    });
  }

  function renderProjectZeroPanel() {
    var host = document.getElementById("sh-pz-panel");
    var PZ = window.VCS_PZ_ROUTINES;
    if (!host || !PZ) return;

    var store = loadStore();
    var completedCount = Object.keys(store.pzCompleted || {}).length;
    var totalCount = PZ.ROUTINES.length;
    var catLabelMap = {};
    PZ.CATEGORIES.forEach(function (c) { catLabelMap[c.id] = c.short; });

    var filtered = getFilteredPzRoutines();
    var visibleList = filtered.slice(0, pzPageLimit);

    var catPillsHtml =
      '<button type="button" class="sh-cat-pill' + (pzCat === "all" ? ' is-active' : '') + '" data-pz-cat="all">All 10 Categories (' + totalCount + ')</button>' +
      PZ.CATEGORIES.map(function (cat) {
        var cnt = PZ.ROUTINES.filter(function (item) { return item.categories.indexOf(cat.id) !== -1; }).length;
        return '<button type="button" class="sh-cat-pill' + (pzCat === cat.id ? ' is-active' : '') + '" data-pz-cat="' + esc(cat.id) + '">' +
          esc(cat.label) + ' (' + cnt + ')' +
        '</button>';
      }).join("");

    var cardsHtml = visibleList.length
      ? visibleList.map(function (item) {
          var isDone = Boolean(store.pzCompleted && store.pzCompleted[item.id]);
          var catBadges = item.categories.map(function (cid) {
            return '<span class="sh-tag">' + esc(catLabelMap[cid] || cid) + '</span>';
          }).join("");

          return (
            '<details class="sh-pz-card' + (isDone ? ' is-done' : '') + '" data-pz-id="' + esc(item.id) + '">' +
              '<summary class="sh-pz-summary">' +
                '<div class="sh-pz-summary-main">' +
                  '<div class="sh-pz-card-title">' + esc(item.title) + '</div>' +
                  '<div class="sh-pz-tags">' +
                    catBadges +
                    '<span class="sh-tag sh-tag--grade">' + esc(item.gradeLabel) + '</span>' +
                  '</div>' +
                '</div>' +
                '<span class="sh-reward-pill">' + (isDone ? '✓ Mastered' : '⚡ +25 XP · +15c') + '</span>' +
              '</summary>' +
              '<div class="sh-pz-body" data-pz-body="' + esc(item.id) + '"></div>' +
            '</details>'
          );
        }).join("")
      : '<p class="empty-state">No Project Zero routines matched that filter. Try clearing the search box or switching categories.</p>';

    var loadMoreHtml = filtered.length > visibleList.length
      ? '<div style="text-align:center;margin-top:1rem;"><button type="button" class="sh-btn sh-btn--secondary" id="sh-pz-load-more">Show More Routines (' + visibleList.length + ' of ' + filtered.length + ')</button></div>'
      : '';

    host.innerHTML =
      '<div class="sh-toolbar-card">' +
        '<div class="sh-pz-header">' +
          '<div>' +
            '<h2 class="sh-pz-title">Harvard Project Zero Thinking Routines Toolbox</h2>' +
            '<p class="sh-pz-sub">All 10 official categories (' + totalCount + ' deduplicated routines) with copyable academic frames, Social Studies examples, and +25 XP / +15 Coin Quick Checks.</p>' +
          '</div>' +
          '<span class="sh-pz-progress-pill" id="sh-pz-progress">' + completedCount + ' / ' + totalCount + ' Mastered</span>' +
        '</div>' +
        '<div class="sh-cat-pills" role="group" aria-label="Project Zero categories">' + catPillsHtml + '</div>' +
        '<div class="sh-filter-row">' +
          '<input type="search" class="sh-search-input" id="sh-pz-search" value="' + esc(pzQuery) + '" placeholder="Search See Think Wonder, Tug of War, Zoom In, Lenses, 3 Whys...">' +
          '<select class="sh-grade-select" id="sh-pz-grade" aria-label="Filter routines by grade">' +
            '<option value="all"' + (pzGrade === "all" ? " selected" : "") + '>All Grade Levels</option>' +
            '<option value="6"' + (pzGrade === "6" ? " selected" : "") + '>Grade 6 Fit</option>' +
            '<option value="8"' + (pzGrade === "8" ? " selected" : "") + '>Grade 8 Fit</option>' +
            '<option value="9"' + (pzGrade === "9" ? " selected" : "") + '>Grade 9 Fit</option>' +
            '<option value="11-12"' + (pzGrade === "11-12" ? " selected" : "") + '>Grades 11/12 Fit</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
      '<div class="sh-status-bar">' +
        '<span id="sh-pz-count-status">Showing ' + visibleList.length + ' of ' + filtered.length + ' routines</span>' +
        (pzCat !== "all" || pzGrade !== "all" || pzQuery
          ? '<button type="button" class="text-action" id="sh-pz-reset">Reset toolbox filters</button>'
          : '') +
      '</div>' +
      '<div class="sh-pz-grid" id="sh-pz-grid">' + cardsHtml + '</div>' +
      loadMoreHtml;

    /* Bind Category, Grade, Search & Lazy Details Expansion */
    host.querySelectorAll("[data-pz-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        pzCat = btn.getAttribute("data-pz-cat");
        pzPageLimit = 24;
        renderProjectZeroPanel();
      });
    });

    var searchEl = host.querySelector("#sh-pz-search");
    if (searchEl) {
      searchEl.addEventListener("input", function () {
        pzQuery = searchEl.value;
        pzPageLimit = 24;
        var pos = searchEl.selectionStart;
        renderProjectZeroPanel();
        var nextInput = document.getElementById("sh-pz-search");
        if (nextInput) { nextInput.focus(); nextInput.setSelectionRange(pos, pos); }
      });
    }

    var gradeEl = host.querySelector("#sh-pz-grade");
    if (gradeEl) {
      gradeEl.addEventListener("change", function () {
        pzGrade = gradeEl.value;
        pzPageLimit = 24;
        renderProjectZeroPanel();
      });
    }

    var resetBtn = host.querySelector("#sh-pz-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        pzCat = "all"; pzGrade = "all"; pzQuery = ""; pzPageLimit = 24;
        renderProjectZeroPanel();
      });
    }

    var moreBtn = host.querySelector("#sh-pz-load-more");
    if (moreBtn) {
      moreBtn.addEventListener("click", function () {
        pzPageLimit += 30;
        renderProjectZeroPanel();
      });
    }

    /* Lazy-hydrate each card's inner Steps, Copy Frame, Example & Quick Check ONLY when opened! */
    host.querySelectorAll(".sh-pz-card").forEach(function (det) {
      det.addEventListener("toggle", function () {
        if (!det.open) return;
        var id = det.getAttribute("data-pz-id");
        var body = det.querySelector('[data-pz-body="' + id + '"]');
        if (!body || body.getAttribute("data-hydrated") === "1") return;
        hydratePzCardBody(det, body, PZ.byId[id]);
      });
    });
  }

  function hydratePzCardBody(detailsEl, bodyEl, routine) {
    if (!routine) return;
    bodyEl.setAttribute("data-hydrated", "1");

    var q = routine.quiz;
    var order = shuffle([0, 1, 2]);
    var stepsHtml = '<ol class="sh-steps-list">' + routine.steps.map(function (s) {
      return '<li>' + esc(s) + '</li>';
    }).join("") + '</ol>';

    var choicesHtml = order.map(function (origIdx, idx) {
      return '<button type="button" class="sh-qc-choice" data-pz-choice="' + origIdx + '">' +
        '<strong>' + (idx + 1) + '.</strong> ' + esc(q.choices[origIdx]) +
      '</button>';
    }).join("");

    bodyEl.innerHTML =
      '<div>' +
        '<div class="sh-subhead">How to Use It (Steps)</div>' +
        stepsHtml +
      '</div>' +
      '<div class="sh-frame-box">' +
        '<div class="sh-frame-top">' +
          '<span class="sh-subhead" style="margin:0;">Formula / Sentence Frame</span>' +
          '<span class="sh-copy-wrap"><button type="button" class="sh-copy-btn" data-pz-copy="1">Copy Frame</button></span>' +
        '</div>' +
        '<p class="sh-frame-text">' + esc(routine.frame) + '</p>' +
      '</div>' +
      '<div class="sh-example-box">' +
        '<div class="sh-subhead" style="margin-top:0;">Social Studies Example</div>' +
        '<div>' + esc(routine.example) + '</div>' +
      '</div>' +
      '<div class="sh-qc-box">' +
        '<div class="sh-subhead" style="margin-top:0;">⚡ Quick Check (+25 XP · +15 Coins)</div>' +
        '<p class="sh-qc-q">' + esc(q.q) + '</p>' +
        '<div class="sh-qc-choices">' + choicesHtml + '</div>' +
        '<div class="sh-qc-feedback" hidden></div>' +
      '</div>';

    var copyBtn = bodyEl.querySelector("[data-pz-copy]");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(routine.frame, copyBtn);
      });
    }

    var fbEl = bodyEl.querySelector(".sh-qc-feedback");
    var choiceBtns = bodyEl.querySelectorAll("[data-pz-choice]");
    var answeredRight = false;
    var pzWrongClicks = 0;

    choiceBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (answeredRight) return;
        var chosen = Number(btn.getAttribute("data-pz-choice"));
        var isCorrect = chosen === q.answer;

        if (isCorrect) {
          answeredRight = true;
          choiceBtns.forEach(function (b) {
            b.disabled = true;
            if (Number(b.getAttribute("data-pz-choice")) === q.answer) b.classList.add("is-correct");
          });
          fbEl.hidden = false;
          fbEl.className = "sh-qc-feedback is-right";
          fbEl.textContent = "✓ Spot on! +25 XP & +15 Coins — " + q.feedback;

          var st = updateStore(function (s) { s.pzCompleted[routine.id] = true; });
          detailsEl.classList.add("is-done");
          var pill = detailsEl.querySelector(".sh-reward-pill");
          if (pill) pill.textContent = "✓ Mastered";
          var progPill = document.getElementById("sh-pz-progress");
          if (progPill && window.VCS_PZ_ROUTINES) {
            progPill.textContent = Object.keys(st.pzCompleted).length + " / " + window.VCS_PZ_ROUTINES.ROUTINES.length + " Mastered";
          }
          try {
            window.dispatchEvent(new CustomEvent("vcs:telemetry", {
              detail: { zone: "thinking", correct: true, firstTry: pzWrongClicks === 0, itemId: routine.id, itemLabel: routine.title }
            }));
          } catch (e) { /* ignore */ }
          awardLearningReward(25, 15, routine.id, btn, routine.title);
        } else {
          pzWrongClicks += 1;
          btn.classList.add("is-wrong");
          btn.disabled = true;
          fbEl.hidden = false;
          fbEl.className = "sh-qc-feedback is-wrong";
          fbEl.textContent = "Not quite — try another choice! Hint: " + q.feedback;
          try {
            window.dispatchEvent(new CustomEvent("vcs:telemetry", {
              detail: { zone: "thinking", correct: false, firstTry: false, itemId: routine.id, itemLabel: routine.title }
            }));
          } catch (e) { /* ignore */ }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. QUIZLET-STYLE SOCIAL STUDIES STUDY ENGINE (PART 3 & 4)
     ------------------------------------------------------------------------ */
  function renderDecksPanel() {
    var host = document.getElementById("sh-decks-panel");
    if (!host) return;
    stopMatchTimer();

    var tabCnt = document.getElementById("sh-deck-tab-count");
    var allDecks = getAllDecks();
    if (tabCnt) tabCnt.textContent = String(allDecks.length);

    if (activeDeckId && activeStudyMode) {
      renderStudyStudio(host, getDeckById(activeDeckId));
      return;
    }

    var store = loadStore();
    var filteredDecks = allDecks.filter(function (d) {
      if (deckGradeFilter === "all") return true;
      if (deckGradeFilter === "custom") return Boolean(d.custom);
      return d.grade === deckGradeFilter || d.grade === "all";
    });

    var gradeTabs = [
      { id: "all", label: "All Decks (" + allDecks.length + ")" },
      { id: "6", label: "Grade 6" },
      { id: "8", label: "Grade 8" },
      { id: "9", label: "Grade 9" },
      { id: "11-12", label: "Grades 11/12" },
      { id: "custom", label: "My Imported Decks (" + (store.customDecks || []).length + ")" }
    ].map(function (g) {
      return '<button type="button" class="sh-cat-pill' + (deckGradeFilter === g.id ? ' is-active' : '') + '" data-deck-grade="' + g.id + '">' + esc(g.label) + '</button>';
    }).join("");

    var decksHtml = filteredDecks.length
      ? filteredDecks.map(function (deck) {
          var m = (store.deckMastery && store.deckMastery[deck.id]) || {};
          var gotCount = Object.keys(m.gotIt || {}).length;
          var bestTxt = m.bestMatchMs ? ("Best Match: " + (m.bestMatchMs / 1000).toFixed(1) + "s") : "No Match time yet";

          return (
            '<article class="sh-deck-card" data-deck-card="' + esc(deck.id) + '">' +
              '<div class="sh-deck-top">' +
                '<div class="sh-pz-tags">' +
                  '<span class="sh-tag sh-tag--grade">' + esc(deck.gradeLabel) + '</span>' +
                  '<span class="sh-tag">' + esc(deck.domain || "Social Studies") + '</span>' +
                  (deck.custom ? '<span class="sh-tag sh-tag--done">Custom Import</span>' : '') +
                '</div>' +
                (deck.custom ? '<button type="button" class="sh-pin-mini-btn sh-btn--danger" data-delete-deck="' + esc(deck.id) + '" style="min-height:36px;padding:0.2rem 0.55rem;border-radius:8px;cursor:pointer;font-size:0.72rem;font-weight:700;">Delete</button>' : '') +
              '</div>' +
              '<h3 class="sh-deck-title">' + esc(deck.title) + '</h3>' +
              '<p class="sh-deck-desc">' + esc(deck.desc || (deck.cards.length + " custom terms imported from Quizlet.")) + '</p>' +
              '<div class="sh-deck-meta">' +
                '<span>' + deck.cards.length + ' Cards</span>' +
                '<span>·</span>' +
                '<span>Got It: ' + gotCount + '/' + deck.cards.length + '</span>' +
                '<span>·</span>' +
                '<span>' + esc(bestTxt) + '</span>' +
              '</div>' +
              '<div class="sh-deck-modes">' +
                '<button type="button" class="sh-btn sh-btn--primary" data-launch-deck="' + esc(deck.id) + '" data-launch-mode="flash">Flashcards</button>' +
                '<button type="button" class="sh-btn sh-btn--gold" data-launch-deck="' + esc(deck.id) + '" data-launch-mode="match">Timed Match</button>' +
                '<button type="button" class="sh-btn sh-btn--indigo" data-launch-deck="' + esc(deck.id) + '" data-launch-mode="quiz">Quick Quiz</button>' +
              '</div>' +
            '</article>'
          );
        }).join("")
      : '<p class="empty-state">No decks in this filter yet. Click <strong>+ Import from Quizlet</strong> to paste your own study set!</p>';

    host.innerHTML =
      '<div class="sh-toolbar-card">' +
        '<div class="sh-pz-header">' +
          '<div>' +
            '<h2 class="sh-pz-title">Social Studies Study Decks (Flashcards · Match · Quiz)</h2>' +
            '<p class="sh-pz-sub">Master key Social Studies concepts across 3 interactive modes—every completed mastery run awards <strong>XP &amp; Star Coins</strong> synced to your profile!</p>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;">' +
            '<button type="button" class="sh-btn sh-btn--indigo" id="sh-open-bounty-btn">🏆 + Stump the Class Bounty</button>' +
            '<button type="button" class="sh-btn sh-btn--gold" id="sh-open-import-btn">+ Import from Quizlet</button>' +
          '</div>' +
        '</div>' +
        '<div class="sh-cat-pills" role="group" aria-label="Filter study decks by grade">' + gradeTabs + '</div>' +
      '</div>' +
      '<div class="sh-decks-grid">' + decksHtml + '</div>';

    host.querySelectorAll("[data-deck-grade]").forEach(function (b) {
      b.addEventListener("click", function () {
        deckGradeFilter = b.getAttribute("data-deck-grade");
        renderDecksPanel();
      });
    });

    host.querySelectorAll("[data-launch-deck]").forEach(function (b) {
      b.addEventListener("click", function () {
        openDeckInMode(b.getAttribute("data-launch-deck"), b.getAttribute("data-launch-mode"));
      });
    });

    host.querySelectorAll("[data-delete-deck]").forEach(function (b) {
      b.addEventListener("click", function () {
        var did = b.getAttribute("data-delete-deck");
        updateStore(function (s) {
          s.customDecks = (s.customDecks || []).filter(function (d) { return d.id !== did; });
          if (s.deckMastery && s.deckMastery[did]) delete s.deckMastery[did];
        });
        renderDecksPanel();
      });
    });

    var impBtn = host.querySelector("#sh-open-import-btn");
    if (impBtn) impBtn.addEventListener("click", openQuizletImportModal);
    var bountyBtn = host.querySelector("#sh-open-bounty-btn");
    if (bountyBtn) {
      bountyBtn.addEventListener("click", function () {
        if (window.VCS_ENGAGEMENT && typeof window.VCS_ENGAGEMENT.openBountySubmissionModal === "function") {
          window.VCS_ENGAGEMENT.openBountySubmissionModal();
        }
      });
    }
  }

  function openDeckInMode(deckId, mode) {
    var deck = getDeckById(deckId);
    if (!deck || !deck.cards || !deck.cards.length) return;
    stopMatchTimer();
    activeDeckId = deckId;
    activeStudyMode = mode;

    if (mode === "flash") {
      flashState = { idx: 0, flipped: false, rewardedRun: false };
    } else if (mode === "match") {
      setupMatchGame(deck);
    } else if (mode === "quiz") {
      setupQuickQuiz(deck);
    }
    renderDecksPanel();
  }

  function renderStudyStudio(host, deck) {
    if (!deck) {
      activeDeckId = null;
      activeStudyMode = null;
      renderDecksPanel();
      return;
    }

    host.innerHTML =
      '<div class="sh-studio" id="sh-study-studio">' +
        '<div class="sh-studio-head">' +
          '<div>' +
            '<button type="button" class="sh-btn sh-btn--secondary" id="sh-back-decks" style="min-height:38px;margin-bottom:0.45rem;">&larr; All Study Decks</button>' +
            '<h2 class="sh-pz-title">' + esc(deck.title) + ' <span class="sh-tag sh-tag--grade" style="vertical-align:middle;">' + esc(deck.gradeLabel) + '</span></h2>' +
          '</div>' +
          '<div class="sh-mode-switch">' +
            '<button type="button" class="sh-btn ' + (activeStudyMode === "flash" ? "sh-btn--primary" : "sh-btn--secondary") + '" data-switch-mode="flash">3D Flashcards</button>' +
            '<button type="button" class="sh-btn ' + (activeStudyMode === "match" ? "sh-btn--gold" : "sh-btn--secondary") + '" data-switch-mode="match">Timed Match</button>' +
            '<button type="button" class="sh-btn ' + (activeStudyMode === "quiz" ? "sh-btn--indigo" : "sh-btn--secondary") + '" data-switch-mode="quiz">Quick Quiz</button>' +
          '</div>' +
        '</div>' +
        '<div id="sh-studio-body"></div>' +
      '</div>';

    host.querySelector("#sh-back-decks").addEventListener("click", function () {
      stopMatchTimer();
      activeDeckId = null;
      activeStudyMode = null;
      renderDecksPanel();
    });

    host.querySelectorAll("[data-switch-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        openDeckInMode(deck.id, b.getAttribute("data-switch-mode"));
      });
    });

    var body = host.querySelector("#sh-studio-body");
    if (activeStudyMode === "flash") renderFlashcardMode(body, deck);
    else if (activeStudyMode === "match") renderMatchMode(body, deck);
    else if (activeStudyMode === "quiz") renderQuizMode(body, deck);
  }

  /* ---- MODE 1: 3D FLIP FLASHCARDS (Click or Space to Flip + Mastery) ---- */
  function renderFlashcardMode(body, deck) {
    var store = loadStore();
    var m = (store.deckMastery && store.deckMastery[deck.id]) || { gotIt: {} };
    var gotMap = m.gotIt || {};
    var total = deck.cards.length;
    var idx = Math.max(0, Math.min(total - 1, flashState.idx));
    flashState.idx = idx;
    var card = deck.cards[idx];
    var gotCount = Object.keys(gotMap).length;
    var isGot = Boolean(gotMap[idx]);

    body.innerHTML =
      '<div class="sh-flash-wrap">' +
        '<div class="sh-flash-stats">' +
          '<span>Card ' + (idx + 1) + ' / ' + total + '</span>' +
          '<span>Mastered ("Got It"): <strong>' + gotCount + ' / ' + total + '</strong></span>' +
          '<span>Click card or press <strong>Space</strong> to flip</span>' +
        '</div>' +
        '<div class="sh-flip-scene" id="sh-flip-scene" tabindex="0" role="button" aria-label="Flip flashcard">' +
          '<div class="sh-flip-card' + (flashState.flipped ? ' is-flipped' : '') + '" id="sh-flip-card">' +
            '<div class="sh-flip-face sh-flip-face--front">' +
              '<span class="sh-face-kicker">Term · ' + (isGot ? '✓ Got It' : 'Still Learning') + '</span>' +
              '<div class="sh-face-term">' + esc(card.term) + '</div>' +
              '<span style="font-size:0.76rem;color:#4b5550;">Tap or press Space to reveal definition</span>' +
            '</div>' +
            '<div class="sh-flip-face sh-flip-face--back">' +
              '<span class="sh-face-kicker" style="color:#fde047;">Definition · ' + esc(card.term) + '</span>' +
              '<div class="sh-face-def">' + esc(card.def) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="sh-flash-controls">' +
          '<button type="button" class="sh-btn sh-btn--secondary" id="sh-fc-prev">&larr; Prev</button>' +
          '<button type="button" class="sh-btn sh-btn--danger" id="sh-fc-still">Still Learning</button>' +
          '<button type="button" class="sh-btn sh-btn--primary" id="sh-fc-got">✓ Got It!</button>' +
          '<button type="button" class="sh-btn sh-btn--secondary" id="sh-fc-next">Next &rarr;</button>' +
        '</div>' +
        (gotCount >= total
          ? '<div class="sh-qc-feedback is-right" style="text-align:center;">🎉 Deck Mastered (' + total + '/' + total + ')! Try Timed Match or Quick Quiz next!</div>'
          : '') +
      '</div>';

    var flipCard = function () {
      flashState.flipped = !flashState.flipped;
      var el = document.getElementById("sh-flip-card");
      if (el) el.classList.toggle("is-flipped", flashState.flipped);
    };

    body.querySelector("#sh-flip-scene").addEventListener("click", flipCard);
    body.querySelector("#sh-fc-prev").addEventListener("click", function () {
      flashState.idx = (idx - 1 + total) % total;
      flashState.flipped = false;
      renderFlashcardMode(body, deck);
    });
    body.querySelector("#sh-fc-next").addEventListener("click", function () {
      flashState.idx = (idx + 1) % total;
      flashState.flipped = false;
      renderFlashcardMode(body, deck);
    });
    body.querySelector("#sh-fc-still").addEventListener("click", function () {
      updateStore(function (s) {
        if (!s.deckMastery[deck.id]) s.deckMastery[deck.id] = { gotIt: {}, bestMatchMs: null, quizzesPassed: 0 };
        delete s.deckMastery[deck.id].gotIt[idx];
      });
      flashState.idx = (idx + 1) % total;
      flashState.flipped = false;
      renderFlashcardMode(body, deck);
    });
    body.querySelector("#sh-fc-got").addEventListener("click", function (ev) {
      var updated = updateStore(function (s) {
        if (!s.deckMastery[deck.id]) s.deckMastery[deck.id] = { gotIt: {}, bestMatchMs: null, quizzesPassed: 0 };
        s.deckMastery[deck.id].gotIt[idx] = true;
      });
      var newCount = Object.keys(updated.deckMastery[deck.id].gotIt).length;
      if (newCount >= total && !flashState.rewardedRun) {
        flashState.rewardedRun = true;
        awardLearningReward(25, 15, deck.id + "-flash", ev.currentTarget, "Deck Mastered!");
      }
      flashState.idx = (idx + 1) % total;
      flashState.flipped = false;
      renderFlashcardMode(body, deck);
    });
  }

  /* ---- MODE 2: TIMED MATCH GAME (Click OR Drag-and-Drop 6 Pairs) ---- */
  function setupMatchGame(deck) {
    stopMatchTimer();
    var count = Math.min(6, deck.cards.length);
    var picked = shuffle(deck.cards).slice(0, count);
    var tiles = [];
    picked.forEach(function (card, pIdx) {
      tiles.push({ pairId: pIdx, kind: "term", text: card.term, matched: false });
      tiles.push({ pairId: pIdx, kind: "def", text: card.def, matched: false });
    });
    matchState = {
      pairs: picked,
      tiles: shuffle(tiles),
      selectedIdx: null,
      matchedPairs: 0,
      startMs: Date.now(),
      penaltyMs: 0,
      timerId: null,
      finished: false
    };
  }

  function renderMatchMode(body, deck) {
    var store = loadStore();
    var m = (store.deckMastery && store.deckMastery[deck.id]) || {};
    var bestTxt = m.bestMatchMs ? ((m.bestMatchMs / 1000).toFixed(1) + "s") : "None yet";

    var tilesHtml = matchState.tiles.map(function (t, i) {
      return '<button type="button" draggable="true" class="sh-match-tile sh-match-tile--' + t.kind +
        (t.matched ? ' is-matched' : '') + (matchState.selectedIdx === i ? ' is-selected' : '') + '"' +
        ' data-match-idx="' + i + '">' +
        '<span style="font-family:JetBrains Mono,monospace;font-size:0.64rem;text-transform:uppercase;opacity:0.65;">' + (t.kind === "term" ? "Term" : "Definition") + '</span>' +
        '<span>' + esc(t.text) + '</span>' +
      '</button>';
    }).join("");

    body.innerHTML =
      '<div class="sh-match-top">' +
        '<div><strong>Pair all ' + matchState.pairs.length + ' terms with their definitions!</strong> Click two tiles or drag a Term onto its matching Definition.</div>' +
        '<div style="display:flex;align-items:center;gap:0.55rem;">' +
          '<span style="font-size:0.8rem;font-weight:700;color:#4b5550;">Personal Best: <strong id="sh-match-best">' + esc(bestTxt) + '</strong></span>' +
          '<span class="sh-stopwatch" id="sh-stopwatch">0.0s</span>' +
        '</div>' +
      '</div>' +
      '<div class="sh-match-grid" id="sh-match-grid">' + tilesHtml + '</div>' +
      '<div id="sh-match-done" style="margin-top:0.9rem;"></div>';

    if (!matchState.finished) {
      stopMatchTimer();
      matchState.timerId = setInterval(function () {
        var el = document.getElementById("sh-stopwatch");
        if (!el || matchState.finished) { stopMatchTimer(); return; }
        var elapsed = (Date.now() - matchState.startMs + matchState.penaltyMs) / 1000;
        el.textContent = elapsed.toFixed(1) + "s";
      }, 100);
    }

    function attemptPair(idxA, idxB, triggerEl) {
      if (matchState.finished || idxA === idxB || idxA == null || idxB == null) return;
      var a = matchState.tiles[idxA];
      var b = matchState.tiles[idxB];
      if (!a || !b || a.matched || b.matched) return;

      var grid = document.getElementById("sh-match-grid");
      var elA = grid && grid.querySelector('[data-match-idx="' + idxA + '"]');
      var elB = grid && grid.querySelector('[data-match-idx="' + idxB + '"]');

      if (a.pairId === b.pairId && a.kind !== b.kind) {
        a.matched = true;
        b.matched = true;
        matchState.selectedIdx = null;
        matchState.matchedPairs += 1;
        if (elA) { elA.classList.remove("is-selected"); elA.classList.add("is-matched"); }
        if (elB) { elB.classList.remove("is-selected"); elB.classList.add("is-matched"); }
        if (window.VCS_JUICE) window.VCS_JUICE.playChime(Math.min(6, matchState.matchedPairs));

        if (matchState.matchedPairs >= matchState.pairs.length) {
          matchState.finished = true;
          stopMatchTimer();
          var totalMs = Math.max(100, Date.now() - matchState.startMs + matchState.penaltyMs);
          var prevBest = m.bestMatchMs;
          var beatBest = !prevBest || totalMs < prevBest;
          updateStore(function (s) {
            if (!s.deckMastery[deck.id]) s.deckMastery[deck.id] = { gotIt: {}, bestMatchMs: null, quizzesPassed: 0 };
            if (beatBest) s.deckMastery[deck.id].bestMatchMs = totalMs;
          });

          var coins = beatBest && prevBest ? 25 : 15;
          var xp = 25;
          try {
            window.dispatchEvent(new CustomEvent("vcs:telemetry", {
              detail: { zone: "decks", matchCompleted: true, matchSec: Number((totalMs / 1000).toFixed(1)), itemId: deck.id, itemLabel: deck.title }
            }));
          } catch (e) { /* ignore */ }
          awardLearningReward(xp, coins, deck.id + "-match", triggerEl || grid, beatBest ? "New Best Time!" : "Match Complete!");
          var doneBox = document.getElementById("sh-match-done");
          if (doneBox) {
            doneBox.innerHTML =
              '<div class="sh-qc-feedback is-right" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.6rem;">' +
                '<span><strong>🏆 All Matched in ' + (totalMs / 1000).toFixed(1) + 's!</strong> ' +
                (beatBest ? (prevBest ? 'NEW PERSONAL BEST! (+15 Bonus Coins!)' : 'Personal Best recorded!') : 'Great run!') +
                ' Earned +' + xp + ' XP &amp; +' + coins + ' Coins.</span>' +
                '<button type="button" class="sh-btn sh-btn--gold" id="sh-match-again">Play Again</button>' +
              '</div>';
            doneBox.querySelector("#sh-match-again").addEventListener("click", function () {
              setupMatchGame(deck);
              renderMatchMode(body, deck);
            });
          }
          var bestEl = document.getElementById("sh-match-best");
          if (bestEl && beatBest) bestEl.textContent = (totalMs / 1000).toFixed(1) + "s";
        }
      } else {
        /* Mismatch shake + 1.0s penalty */
        matchState.selectedIdx = null;
        matchState.penaltyMs += 1000;
        [elA, elB].forEach(function (el) {
          if (!el) return;
          el.classList.remove("is-selected", "is-wrong");
          void el.offsetWidth;
          el.classList.add("is-wrong");
          setTimeout(function () { el.classList.remove("is-wrong"); }, 350);
        });
      }
    }

    var dragSourceIdx = null;
    body.querySelectorAll("[data-match-idx]").forEach(function (tileEl) {
      var idx = Number(tileEl.getAttribute("data-match-idx"));
      tileEl.addEventListener("click", function () {
        if (matchState.finished || matchState.tiles[idx].matched) return;
        if (matchState.selectedIdx === null) {
          matchState.selectedIdx = idx;
          tileEl.classList.add("is-selected");
        } else if (matchState.selectedIdx === idx) {
          matchState.selectedIdx = null;
          tileEl.classList.remove("is-selected");
        } else {
          attemptPair(matchState.selectedIdx, idx, tileEl);
        }
      });

      tileEl.addEventListener("dragstart", function (ev) {
        dragSourceIdx = idx;
        if (ev.dataTransfer) ev.dataTransfer.setData("text/plain", String(idx));
      });
      tileEl.addEventListener("dragover", function (ev) {
        ev.preventDefault();
        tileEl.classList.add("is-dragover");
      });
      tileEl.addEventListener("dragleave", function () {
        tileEl.classList.remove("is-dragover");
      });
      tileEl.addEventListener("drop", function (ev) {
        ev.preventDefault();
        tileEl.classList.remove("is-dragover");
        if (dragSourceIdx !== null && dragSourceIdx !== idx) {
          attemptPair(dragSourceIdx, idx, tileEl);
        }
        dragSourceIdx = null;
      });
    });
  }

  /* ---- MODE 3: QUICK QUIZ MODE (5 Auto-Generated MCQs, 80%+ -> +25 XP / +15c) ---- */
  function setupQuickQuiz(deck) {
    var pool = shuffle(deck.cards);
    var count = Math.min(5, pool.length);
    var questions = [];
    for (var i = 0; i < count; i++) {
      var target = pool[i];
      var distractors = shuffle(deck.cards.filter(function (c) { return c.term !== target.term; })).slice(0, 3);
      var opts = shuffle([target].concat(distractors)).map(function (c) {
        return { text: c.def, isRight: c.term === target.term };
      });
      questions.push({ term: target.term, correctDef: target.def, opts: opts });
    }
    quizState = { questions: questions, idx: 0, score: 0, answered: false, finished: false };
  }

  function renderQuizMode(body, deck) {
    if (quizState.finished) {
      var total = quizState.questions.length;
      var pct = Math.round((quizState.score / Math.max(1, total)) * 100);
      var passed = pct >= 80;
      body.innerHTML =
        '<div class="sh-quiz-wrap" style="text-align:center;">' +
          '<h3 class="sh-pz-title" style="margin-bottom:0.4rem;">' + (passed ? '🏆 Quiz Mastered!' : 'Good Practice Run!') + '</h3>' +
          '<p style="font-size:1.05rem;font-weight:700;margin:0 0 0.7rem;">You scored <strong>' + quizState.score + ' / ' + total + ' (' + pct + '%)</strong></p>' +
          '<div class="sh-qc-feedback ' + (passed ? 'is-right' : 'is-wrong') + '" style="margin-bottom:0.9rem;">' +
            (passed ? 'Scored 80%+! Awarded +25 XP & +15 Star Coins!' : 'Score 80% or higher (4/5) to earn +25 XP & +15 Star Coins. Try one more round!') +
          '</div>' +
          '<div style="display:flex;justify-content:center;gap:0.55rem;flex-wrap:wrap;">' +
            '<button type="button" class="sh-btn sh-btn--indigo" id="sh-quiz-retry">New 5-Question Quiz</button>' +
            '<button type="button" class="sh-btn sh-btn--primary" id="sh-quiz-flash">Review Flashcards</button>' +
          '</div>' +
        '</div>';
      body.querySelector("#sh-quiz-retry").addEventListener("click", function () {
        setupQuickQuiz(deck);
        renderQuizMode(body, deck);
      });
      body.querySelector("#sh-quiz-flash").addEventListener("click", function () {
        openDeckInMode(deck.id, "flash");
      });
      return;
    }

    var q = quizState.questions[quizState.idx];
    var totalQ = quizState.questions.length;
    var choicesHtml = q.opts.map(function (o, i) {
      return '<button type="button" class="sh-qc-choice" data-quiz-opt="' + i + '">' +
        '<strong>' + (i + 1) + '.</strong> ' + esc(o.text) +
      '</button>';
    }).join("");

    body.innerHTML =
      '<div class="sh-quiz-wrap">' +
        '<div class="sh-quiz-progress">' +
          '<span>Question ' + (quizState.idx + 1) + ' of ' + totalQ + '</span>' +
          '<span>Score: ' + quizState.score + ' · Need 80%+ for +25 XP &amp; +15c</span>' +
        '</div>' +
        '<p class="sh-quiz-prompt">Which definition best matches <strong>' + esc(q.term) + '</strong>?</p>' +
        '<div class="sh-qc-choices">' + choicesHtml + '</div>' +
        '<div id="sh-quiz-fb" class="sh-qc-feedback" hidden></div>' +
        '<div style="margin-top:0.75rem;display:flex;justify-content:flex-end;">' +
          '<button type="button" class="sh-btn sh-btn--primary" id="sh-quiz-next" hidden>Next Question &rarr;</button>' +
        '</div>' +
      '</div>';

    var fb = body.querySelector("#sh-quiz-fb");
    var nextBtn = body.querySelector("#sh-quiz-next");
    var optBtns = body.querySelectorAll("[data-quiz-opt]");

    optBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (quizState.answered) return;
        quizState.answered = true;
        var chosenIdx = Number(btn.getAttribute("data-quiz-opt"));
        var chosen = q.opts[chosenIdx];
        optBtns.forEach(function (b, bi) {
          b.disabled = true;
          if (q.opts[bi].isRight) b.classList.add("is-correct");
          else if (bi === chosenIdx && !chosen.isRight) b.classList.add("is-wrong");
        });
        if (chosen.isRight) {
          quizState.score += 1;
          fb.hidden = false;
          fb.className = "sh-qc-feedback is-right";
          fb.textContent = "✓ Correct! " + q.term + " — " + q.correctDef;
        } else {
          fb.hidden = false;
          fb.className = "sh-qc-feedback is-wrong";
          fb.textContent = "Not quite — " + q.term + ": " + q.correctDef;
        }
        try {
          window.dispatchEvent(new CustomEvent("vcs:telemetry", {
            detail: { zone: "decks", correct: Boolean(chosen.isRight), firstTry: true, itemId: deck.id + "-quiz", itemLabel: "Deck: " + deck.title }
          }));
        } catch (e) { /* ignore */ }
        nextBtn.hidden = false;
        nextBtn.textContent = quizState.idx + 1 >= totalQ ? "See Results →" : "Next Question →";
      });
    });

    nextBtn.addEventListener("click", function (ev) {
      if (quizState.idx + 1 >= totalQ) {
        quizState.finished = true;
        var pct = Math.round((quizState.score / Math.max(1, totalQ)) * 100);
        if (pct >= 80) {
          updateStore(function (s) {
            if (!s.deckMastery[deck.id]) s.deckMastery[deck.id] = { gotIt: {}, bestMatchMs: null, quizzesPassed: 0 };
            s.deckMastery[deck.id].quizzesPassed = (s.deckMastery[deck.id].quizzesPassed || 0) + 1;
          });
          awardLearningReward(25, 15, deck.id + "-quiz", ev.currentTarget, "Deck Quiz 80%+!");
        }
      } else {
        quizState.idx += 1;
        quizState.answered = false;
      }
      renderQuizMode(body, deck);
    });
  }

  /* ---- PART 4: 1-CLICK QUIZLET EXPORT IMPORTER (TAB OR CSV) ---- */
  function parseQuizletExport(rawText) {
    var lines = String(rawText || "").split(/\r?\n/);
    var cards = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var term = "";
      var def = "";
      if (line.indexOf("\t") !== -1) {
        var tabIdx = line.indexOf("\t");
        term = line.slice(0, tabIdx).trim();
        def = line.slice(tabIdx + 1).trim();
      } else if (line.indexOf(",") !== -1) {
        /* Quoted CSV-aware first-comma split */
        var m = line.match(/^"([^"]+)"\s*,\s*"?(.+?)"?$/);
        if (m) {
          term = m[1].trim();
          def = m[2].trim();
        } else {
          var cIdx = line.indexOf(",");
          term = line.slice(0, cIdx).trim();
          def = line.slice(cIdx + 1).trim();
        }
      } else if (line.indexOf(" - ") !== -1) {
        var hIdx = line.indexOf(" - ");
        term = line.slice(0, hIdx).trim();
        def = line.slice(hIdx + 3).trim();
      }
      if (term && def) cards.push({ term: term, def: def });
    }
    return cards;
  }

  function closeImportModal() {
    if (importModalEl && importModalEl.parentNode) importModalEl.parentNode.removeChild(importModalEl);
    importModalEl = null;
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock();
    } else if (document.body) {
      document.body.style.overflow = "";
    }
    if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.onModalClosed === "function") {
      window.VCS_NOTIFY.onModalClosed("sh-import");
    }
  }

  function openQuizletImportModal() {
    closeImportModal();
    var backdrop = document.createElement("div");
    backdrop.className = "sh-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "sh-import-title");

    backdrop.innerHTML =
      '<div class="sh-modal">' +
        '<button type="button" class="sh-modal-close" aria-label="Close importer">&times;</button>' +
        '<h2 class="sh-pz-title" id="sh-import-title" style="margin-bottom:0.25rem;">Import Study Deck from Quizlet</h2>' +
        '<p class="sh-pz-sub" style="margin-bottom:0.85rem;">In Quizlet, open any set → <strong>⋯ → Export → Copy text</strong>, then paste below (Tab or Comma separated, 1 card per line).</p>' +
        '<div style="display:grid;grid-template-columns:1fr auto;gap:0.5rem;margin-bottom:0.7rem;">' +
          '<input type="text" class="sh-search-input" id="sh-imp-title" maxlength="48" placeholder="Deck name (e.g. Unit 3: U.S. Constitution)">' +
          '<select class="sh-grade-select" id="sh-imp-grade" aria-label="Deck grade level">' +
            '<option value="6">Grade 6</option>' +
            '<option value="8">Grade 8</option>' +
            '<option value="9">Grade 9</option>' +
            '<option value="11-12">Grades 11/12</option>' +
            '<option value="all" selected>All Grades</option>' +
          '</select>' +
        '</div>' +
        '<textarea class="sh-textarea" id="sh-imp-raw" placeholder="Primary Source\tFirsthand evidence from the era studied\nFederalism\tPower shared between national and state governments\nSourcing\tChecking who made a document, when, and why\nCorroboration\tComparing multiple independent sources"></textarea>' +
        '<div id="sh-imp-preview" style="font-size:0.8rem;font-weight:700;color:#4b5550;margin:0.5rem 0 0.75rem;">Paste at least 4 Term + Definition lines to enable Flashcard, Match &amp; Quiz modes.</div>' +
        '<div style="display:flex;gap:0.5rem;justify-content:flex-end;">' +
          '<button type="button" class="sh-btn sh-btn--secondary" id="sh-imp-cancel">Cancel</button>' +
          '<button type="button" class="sh-btn sh-btn--primary" id="sh-imp-save" disabled>Save &amp; Study Deck</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(backdrop);
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock(true);
    } else if (document.body) {
      document.body.style.overflow = "hidden";
    }
    importModalEl = backdrop;

    var titleEl = backdrop.querySelector("#sh-imp-title");
    var gradeEl = backdrop.querySelector("#sh-imp-grade");
    var rawEl = backdrop.querySelector("#sh-imp-raw");
    var prevEl = backdrop.querySelector("#sh-imp-preview");
    var saveBtn = backdrop.querySelector("#sh-imp-save");

    function updatePreview() {
      var parsed = parseQuizletExport(rawEl.value);
      var hasTitle = titleEl.value.trim().length >= 2;
      if (parsed.length >= 4) {
        prevEl.style.color = "#065f46";
        prevEl.textContent = "✓ Ready! Parsed " + parsed.length + " cards (" + parsed[0].term + ", " + parsed[1].term + ", ...).";
        saveBtn.disabled = !hasTitle;
      } else {
        prevEl.style.color = "#4b5550";
        prevEl.textContent = "Parsed " + parsed.length + " valid cards (need at least 4 Term + Definition lines).";
        saveBtn.disabled = true;
      }
    }

    rawEl.addEventListener("input", updatePreview);
    titleEl.addEventListener("input", updatePreview);

    backdrop.querySelector(".sh-modal-close").addEventListener("click", closeImportModal);
    backdrop.querySelector("#sh-imp-cancel").addEventListener("click", closeImportModal);
    backdrop.addEventListener("click", function (ev) { if (ev.target === backdrop) closeImportModal(); });

    saveBtn.addEventListener("click", function () {
      var cards = parseQuizletExport(rawEl.value);
      var title = titleEl.value.trim();
      if (!title || cards.length < 4) return;
      var gVal = gradeEl.value;
      var gLabels = { "6": "Grade 6", "8": "Grade 8", "9": "Grade 9", "11-12": "Grades 11/12", "all": "All Grades" };
      var newDeck = {
        id: "custom-" + Date.now(),
        title: title,
        grade: gVal,
        gradeLabel: gLabels[gVal] || "All Grades",
        domain: "Custom Quizlet Deck",
        desc: cards.length + " imported cards ready for Flashcards, Timed Match, and Quick Quiz.",
        custom: true,
        cards: cards
      };
      updateStore(function (s) {
        s.customDecks.unshift(newDeck);
      });
      closeImportModal();
      openDeckInMode(newDeck.id, "flash");
    });
  }

  /* ------------------------------------------------------------------------
     5. KEYBOARD SHORTCUTS (SPACE FLIP, ARROWS, 1-4 QUIZ) & BOOT
     ------------------------------------------------------------------------ */
  function wireKeyboard() {
    window.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && importModalEl) {
        closeImportModal();
        return;
      }
      var tag = (ev.target && ev.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (activeHubTab !== "decks" || !activeDeckId) return;

      if (activeStudyMode === "flash") {
        if (ev.code === "Space" || ev.key === " ") {
          ev.preventDefault();
          var scene = document.getElementById("sh-flip-scene");
          if (scene) scene.click();
        } else if (ev.key === "ArrowRight") {
          var nxt = document.getElementById("sh-fc-next");
          if (nxt) nxt.click();
        } else if (ev.key === "ArrowLeft") {
          var prv = document.getElementById("sh-fc-prev");
          if (prv) prv.click();
        }
      } else if (activeStudyMode === "quiz" && ["1", "2", "3", "4"].indexOf(ev.key) !== -1) {
        var opt = document.querySelector('[data-quiz-opt="' + (Number(ev.key) - 1) + '"]');
        if (opt && !opt.disabled) opt.click();
      }
    });
  }

  function init() {
    if (!document.getElementById("finder")) return;
    mountHubSwitcher();
    wireKeyboard();
    window.addEventListener("vcs:state-changed", function (ev) {
      if (ev && ev.detail && (ev.detail.source === "cloud" || ev.detail.source === "logout")) {
        if (activeHubTab === "pz") renderProjectZeroPanel();
        if (activeHubTab === "decks") renderDecksPanel();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    setTimeout(init, 25);
  }

  return {
    STORE_KEY: STORE_KEY,
    parseQuizletExport: parseQuizletExport,
    setActiveHubTab: setActiveHubTab,
    getAllDecks: getAllDecks,
    openQuizletImportModal: openQuizletImportModal
  };
})();
