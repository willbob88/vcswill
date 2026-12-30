/* ==========================================================================
   VCS UNIFIED CROSS-SITE SHELL, NAVIGATION, SETTINGS, STUDENT ID,
   3-STEP SPOTLIGHT ONBOARDING & MASTERY PASS (SHOW TEACHER) MODAL
   Renders identical sticky header & controls across index.html, pets.html,
   pets.html?tab=exp, and Scholar Mode with crisp ChromeOS-safe inline SVGs.
   ========================================================================== */
window.VCS_SHELL = (function () {
  "use strict";

  /* ChromeOS-safe crisp inline SVG icon library (zero tofu boxes!) */
  var ICONS = {
    logo: '<svg viewBox="0 0 28 28" width="24" height="24" fill="none" aria-hidden="true"><rect width="28" height="28" rx="7" fill="#185746"/><path d="M14 5L21 15H17L20 21H8L11 15H7L14 5Z" fill="#fde047"/><rect x="12.7" y="21" width="2.6" height="3.2" rx="1" fill="#fef6e4"/></svg>',
    skills: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5C3 3.7 3.7 3 4.5 3H9.5C10.9 3 12 4.1 12 5.5V16.5C12 15.7 11.3 15 10.5 15H4.5C3.7 15 3 14.3 3 13.5V4.5Z"/><path d="M17 4.5C17 3.7 16.3 3 15.5 3H14C12.9 3 12 3.9 12 5V16.5C12 15.7 12.7 15 13.5 15H15.5C16.3 15 17 14.3 17 13.5V4.5Z"/></svg>',
    exp: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M10 5.5L11.6 8.8L15 9.3L12.5 11.7L13.1 15L10 13.3L6.9 15L7.5 11.7L5 9.3L8.4 8.8L10 5.5Z"/></svg>',
    pet: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6.2" cy="7.2" r="1.6"/><circle cx="13.8" cy="7.2" r="1.6"/><circle cx="10" cy="5.2" r="1.6"/><path d="M5.5 13.5C5.5 10.8 7.5 9.2 10 9.2C12.5 9.2 14.5 10.8 14.5 13.5C14.5 15.2 13.1 16.3 11.5 16.3H8.5C6.9 16.3 5.5 15.2 5.5 13.5Z"/></svg>',
    scholar: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3L2.5 7L10 11L17.5 7L10 3Z"/><path d="M5.2 8.7V13.2C5.2 14.7 7.3 16 10 16C12.7 16 14.8 14.7 14.8 13.2V8.7"/><path d="M17.5 7V12.5"/></svg>',
    farm: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 17V9"/><path d="M10 11C10 7.5 7.2 5 3.5 5C3.5 8.6 6.2 11 10 11Z"/><path d="M10 9.5C10 6.2 12.6 4 16.5 4C16.5 7.4 13.8 9.5 10 9.5Z"/><path d="M4 17H16"/></svg>',
    quests: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="12" height="14" rx="2"/><path d="M7.5 7.5L9 9L12.5 6"/><path d="M7.5 12.5H12.5"/></svg>',
    boss: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2.5L16.5 5.5V10.5C16.5 14 13.7 16.7 10 17.8C6.3 16.7 3.5 14 3.5 10.5V5.5L10 2.5Z"/><path d="M7.5 10.2L9.4 12L12.8 8.2"/></svg>',
    shop: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7.5H16.5L15.4 16H4.6L3.5 7.5Z"/><path d="M7 7.5V5.5C7 3.8 8.3 2.5 10 2.5C11.7 2.5 13 3.8 13 5.5V7.5"/></svg>',
    idBadge: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="2.2"/><circle cx="7.5" cy="9.2" r="1.8"/><path d="M5 13.6C5.6 12.2 6.5 11.7 7.5 11.7C8.5 11.7 9.4 12.2 10 13.6"/><path d="M12.2 8.5H15"/><path d="M12.2 11.5H14.5"/></svg>',
    settings: '<svg viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="2.7"/><path d="M16.2 12.2a1.3 1.3 0 0 0 .26 1.43l.05.05a1.57 1.57 0 1 1-2.22 2.22l-.05-.05a1.3 1.3 0 0 0-1.43-.26 1.3 1.3 0 0 0-.79 1.19v.14a1.57 1.57 0 1 1-3.14 0v-.07a1.3 1.3 0 0 0-.85-1.19 1.3 1.3 0 0 0-1.43.26l-.05.05a1.57 1.57 0 1 1-2.22-2.22l.05-.05a1.3 1.3 0 0 0 .26-1.43 1.3 1.3 0 0 0-1.19-.79H3.4a1.57 1.57 0 1 1 0-3.14h.07a1.3 1.3 0 0 0 1.19-.85 1.3 1.3 0 0 0-.26-1.43l-.05-.05a1.57 1.57 0 1 1 2.22-2.22l.05.05a1.3 1.3 0 0 0 1.43.26h.06a1.3 1.3 0 0 0 .79-1.19V3.4a1.57 1.57 0 1 1 3.14 0v.07a1.3 1.3 0 0 0 .79 1.19 1.3 1.3 0 0 0 1.43-.26l.05-.05a1.57 1.57 0 1 1 2.22 2.22l-.05.05a1.3 1.3 0 0 0-.26 1.43v.06a1.3 1.3 0 0 0 1.19.79h.14a1.57 1.57 0 1 1 0 3.14h-.07a1.3 1.3 0 0 0-1.19.79Z"/></svg>',
    coin: '<svg viewBox="0 0 18 18" width="14" height="14" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="7.5" fill="#fbbf24" stroke="#92400e" stroke-width="1.4"/><path d="M9 4.6L10.3 7.3L13.2 7.7L11.1 9.7L11.6 12.6L9 11.2L6.4 12.6L6.9 9.7L4.8 7.7L7.7 7.3L9 4.6Z" fill="#78350f"/></svg>',
    drop: '<svg viewBox="0 0 18 18" width="14" height="14" fill="none" aria-hidden="true"><path d="M9 2.2C9 2.2 4 7.8 4 11.2C4 14 6.2 16 9 16C11.8 16 14 14 14 11.2C14 7.8 9 2.2 9 2.2Z" fill="#38bdf8" stroke="#0369a1" stroke-width="1.3"/><path d="M7.2 11.2C7.2 12.4 7.9 13.3 9 13.5" stroke="#e0f2fe" stroke-width="1.4" stroke-linecap="round"/></svg>',
    speaker: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8H7.2L11.5 4.5V15.5L7.2 12H4V8Z"/><path d="M14.3 7.3C15.2 8.1 15.7 9 15.7 10C15.7 11 15.2 11.9 14.3 12.7"/><path d="M16.4 5.4C17.7 6.6 18.4 8.2 18.4 10C18.4 11.8 17.7 13.4 16.4 14.6"/></svg>',
    speakerOff: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8H7.2L11.5 4.5V15.5L7.2 12H4V8Z"/><path d="M14.2 7.8L18 12.2M18 7.8L14.2 12.2"/></svg>',
    trophy: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5H14V8.2C14 10.6 12.2 12.4 10 12.4C7.8 12.4 6 10.6 6 8.2V3.5Z"/><path d="M6 5H3.8C3.8 7.5 4.8 9 6.3 9.4"/><path d="M14 5H16.2C16.2 7.5 15.2 9 13.7 9.4"/><path d="M10 12.4V15.5"/><path d="M7.2 16.5H12.8"/></svg>',
    backArrow: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 10H5"/><path d="M9.5 5.5L5 10L9.5 14.5"/></svg>',
    clipboard: '<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="12" height="13.5" rx="2"/><path d="M7.5 4V2.8C7.5 2.4 7.8 2 8.3 2H11.7C12.2 2 12.5 2.4 12.5 2.8V4"/><path d="M7.2 9.5H12.8M7.2 12.8H11"/></svg>',
    spark: '<svg viewBox="0 0 20 20" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M10 1.5L12.1 7.9L18.5 10L12.1 12.1L10 18.5L7.9 12.1L1.5 10L7.9 7.9L10 1.5Z"/></svg>'
  };

  var lastDisplayedCoins = null;
  var activePage = "skills"; // "skills" | "missions" | "pets" | "stats"
  var backupBannerDismissed = false;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Prompt 2: Convert any literal *italic* markdown cleanly into <em> HTML italics
   * while safely escaping all other characters (zero raw asterisks, zero XSS).
   */
  function formatRichText(str) {
    var escaped = escapeHtml(str);
    return escaped.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  }

  function detectActivePage() {
    var path = (window.location.pathname || "").toLowerCase();
    var params = new URLSearchParams(window.location.search || "");
    if (path.indexOf("pets.html") !== -1) {
      var t = (params.get("tab") || "").toLowerCase();
      if (t === "missions") return "missions";
      if (t === "stats") return "stats";
      return "pets";
    }
    return "skills";
  }

  function isPetsDocument() {
    return (window.location.pathname || "").toLowerCase().indexOf("pets.html") !== -1;
  }

  function getTrophyCountSummary() {
    if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.getSummary === "function") {
      return window.VCS_STATS_AWARDS.getSummary();
    }
    try {
      var raw = localStorage.getItem("vcs_stats_awards_v1");
      if (raw) {
        var parsed = JSON.parse(raw);
        var aw = (parsed && parsed.awards) || {};
        var keys = Object.keys(aw);
        var unclaimed = keys.filter(function (k) { return aw[k] && !aw[k].claimed; }).length;
        return { unlocked: keys.length, total: 21, unclaimed: unclaimed };
      }
    } catch (e) { /* ignore */ }
    return { unlocked: 0, total: 21, unclaimed: 0 };
  }

  function renderArchetypeCrestSvg(archetypeId, size) {
    var s = size || 22;
    var map = {
      cartographer: '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#0d7a5f" stroke="#fde68a" stroke-width="1.6"/><polygon points="12,5 14.5,12 12,19 9.5,12" fill="#fde047"/><circle cx="12" cy="12" r="1.8" fill="#185746"/></svg>',
      archivist: '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#9a6324" stroke="#fde68a" stroke-width="1.6"/><path d="M7.5 7H16.5V17H7.5V7Z" fill="#fef6e4" stroke="#78350f" stroke-width="1.2"/><path d="M9.5 10H14.5M9.5 13H13.5" stroke="#9a6324" stroke-width="1.4" stroke-linecap="round"/></svg>',
      rhetorician: '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#c84b31" stroke="#fde68a" stroke-width="1.6"/><path d="M7 16L15.5 6.5L17.5 8.5L9 18L6.5 18.5L7 16Z" fill="#fde047"/></svg>',
      truthseeker: '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#2b54a8" stroke="#fde68a" stroke-width="1.6"/><circle cx="11" cy="11" r="4" stroke="#fde047" stroke-width="2"/><path d="M14.2 14.2L17.5 17.5" stroke="#fde047" stroke-width="2" stroke-linecap="round"/></svg>'
    };
    return map[archetypeId] || map.cartographer;
  }

  var CLOUD_ICONS = {
    cloud: '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 15.5H15a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 6 7.4 3.5 3.5 0 0 0 5.5 15.5Z"/></svg>',
    check: '<svg viewBox="0 0 20 20" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5L8.2 14.2L15.8 6.4"/></svg>'
  };

  function readCachedCloudSession() {
    try {
      var raw = localStorage.getItem("vcs_auth_session_v1");
      if (!raw) return null;
      var s = JSON.parse(raw);
      return (s && s.normId && s.displayName) ? s : null;
    } catch (e) {
      return null;
    }
  }

  function buildInitialAuthPillHtml() {
    var session = readCachedCloudSession();
    if (!session) {
      return '<div id="as-nav-wrap" class="as-nav-wrap">' +
        '<button type="button" id="as-nav-pill" class="as-nav-pill as-nav-pill--icon" aria-label="Save Progress with Nickname and 3-Emoji PIN" title="Save Progress (Nickname + 3-Emoji PIN)">' +
          CLOUD_ICONS.cloud +
        '</button>' +
      '</div>';
    }
    return '<div id="as-nav-wrap" class="as-nav-wrap">' +
      '<button type="button" id="as-nav-pill" class="as-nav-pill as-nav-pill--icon is-signed-in" aria-label="Account: ' + escapeHtml(session.displayName) + ' (Saved)" title="Signed in as ' + escapeHtml(session.displayName) + ' — click to sync or switch users">' +
        '<span class="as-nav-avatar" aria-hidden="true">' + escapeHtml(session.avatarEmoji || "🦊") + '</span>' +
        '<span class="as-sync-dot" aria-hidden="true"></span>' +
      '</button>' +
    '</div>';
  }

  function buildPetsStatusStripHtml(st) {
    var prog = window.VCS_STATE.getExplorerProgress(st);
    var mult = window.VCS_STATE.getStreakMultiplier(st);
    var atRisk = window.VCS_STATE.isStreakAtRisk(st);
    var checkedCount = Object.keys(st.verifiedSkills || {}).length;
    var streakDays = (st.streak && st.streak.days) || 0;
    var streakLabel = atRisk
      ? "🔥 At Risk (" + streakDays + "d)"
      : "🔥 " + streakDays + "d · " + mult.toFixed(2).replace(/\.00$/, ".0") + "x";

    return '<div class="vcs-status-strip" id="vcs-pets-status-strip" aria-label="Mastery status and arena launchers">' +
      '<div class="vcs-status-strip-inner">' +
        '<div class="vcs-strip-left">' +
          '<span class="vcs-strip-crest" id="vcs-strip-crest">' + renderArchetypeCrestSvg(st.archetype, 22) + '</span>' +
          '<strong class="vcs-strip-rank" id="vcs-strip-rank">Lv. ' + prog.level + ' · ' + escapeHtml(prog.title) + '</strong>' +
          '<div class="vcs-strip-bar-wrap" title="Mastery &amp; Level progress">' +
            '<div class="vcs-strip-bar-track"><div class="vcs-strip-bar-fill" id="vcs-strip-bar-fill" style="width:' + prog.pct + '%"></div></div>' +
          '</div>' +
          '<span class="vcs-strip-verified" id="vcs-strip-verified" title="Verified Skills Mastery">✓ ' + checkedCount + '/72</span>' +
        '</div>' +
        '<div class="vcs-strip-right">' +
          '<span class="visitor-streak-chip' + (atRisk ? " is-at-risk" : "") + '" id="vcs-strip-streak" title="Daily Streak Coin Multiplier">' + escapeHtml(streakLabel) + '</span>' +
          '<div class="vcs-arena-launchers" id="vcs-arena-launchers"></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ------------------------------------------------------------------------
     1. MOUNT IDENTICAL 52PX SLIM STICKY TOP BAR ON EVERY PAGE
     ------------------------------------------------------------------------ */
  function mountHeader(pageOverride) {
    activePage = pageOverride || detectActivePage();
    var host = document.getElementById("vcs-unified-header");
    if (!host) return;

    var st = window.VCS_STATE.getState();
    applyUserPrefsToBody(st);

    var prog = window.VCS_STATE.getExplorerProgress(st);
    var trophySum = getTrophyCountSummary();
    var soundOn = window.VCS_JUICE ? window.VCS_JUICE.isSoundEnabled() : false;
    var onPets = isPetsDocument();

    var skillsLabel = onPets ? "Skills Hub" : "Skills";
    var skillsIcon = onPets ? ICONS.backArrow : ICONS.skills;
    var thirdLabel = st.scholarMode ? "Scholar Hub" : "Pet Arena";
    var thirdIcon = st.scholarMode ? ICONS.scholar : ICONS.pet;

    host.innerHTML =
      '<div class="vcs-header-bar">' +
        '<div class="vcs-header-inner">' +
          '<a class="vcs-brand" href="index.html" aria-label="VCS Skills Hub Home">' +
            '<span class="vcs-brand-icon" aria-hidden="true">' + ICONS.logo + '</span>' +
            '<span class="vcs-brand-text">VCS Skills Hub</span>' +
          '</a>' +
          '<nav class="vcs-dest-tabs" aria-label="Primary navigation">' +
            '<a class="vcs-dest-tab' + (activePage === "skills" ? " is-active" : "") + (onPets ? " vcs-dest-tab--back" : "") + '" href="index.html" data-dest="skills">' +
              skillsIcon + '<span>' + skillsLabel + '</span>' +
            '</a>' +
            '<a class="vcs-dest-tab' + (activePage === "pets" ? " is-active" : "") + '" href="pets.html" data-dest="pets" id="vcs-nav-third-tab">' +
              thirdIcon + '<span id="vcs-nav-third-label">' + thirdLabel + '</span>' +
            '</a>' +
            '<a class="vcs-dest-tab' + (activePage === "missions" ? " is-active" : "") + '" href="index.html#missions" data-dest="missions">' +
              ICONS.exp + '<span>Training Missions</span>' +
            '</a>' +
            '<a class="vcs-dest-tab vcs-dest-tab--trophies' + (activePage === "stats" ? " is-active" : "") + '" href="pets.html?tab=stats" data-dest="stats" id="vcs-nav-trophies-tab" title="Open Trophy Room &amp; Stats">' +
              ICONS.trophy + '<span>Trophies</span>' +
              '<span class="vcs-trophy-count" id="vcs-nav-trophies-count">' + trophySum.unlocked + '/' + trophySum.total + '</span>' +
              '<span class="sa-red-dot" data-sa-red-dot' + (trophySum.unclaimed > 0 ? '' : ' hidden') + '>' + (trophySum.unclaimed > 9 ? '9+' : (trophySum.unclaimed || '')) + '</span>' +
            '</a>' +
          '</nav>' +
          '<div class="vcs-header-right">' +
            '<button type="button" class="vcs-xp-pill" id="vcs-header-xp-pill" title="Lv. ' + prog.level + ' ' + escapeHtml(prog.title) + ' (' + prog.xp + ' XP) — Click to open Trophy Room &amp; Stats" aria-label="Level ' + prog.level + ', ' + prog.xp + ' XP — Open Trophy Room and Stats">' +
              '<span class="vcs-xp-lv" id="vcs-header-xp-lv">Lv.' + prog.level + '</span>' +
              '<span class="vcs-xp-val" id="vcs-header-xp-val">' + prog.xp + ' XP</span>' +
              '<span class="vcs-xp-mini-track" aria-hidden="true"><span class="vcs-xp-mini-fill" id="vcs-header-xp-fill" style="width:' + prog.pct + '%"></span></span>' +
            '</button>' +
            '<span class="vcs-coin-pill" id="vcs-header-coins" title="Star Coins earned from Quick Checks, Training Missions, Farm harvests, and Bosses">' +
              ICONS.coin + ' <strong id="vcs-header-coins-val">' + st.coins + '</strong>' +
            '</span>' +
            '<button type="button" class="vcs-icon-btn' + (soundOn ? " is-active" : "") + '" id="vcs-header-sound-btn" aria-pressed="' + soundOn + '" aria-label="' + (soundOn ? "Mute Sound Effects" : "Enable Sound Effects") + '" title="Sound Effects: ' + (soundOn ? "On" : "Off") + '">' +
              (soundOn ? ICONS.speaker : ICONS.speakerOff) +
            '</button>' +
            '<button type="button" class="vcs-id-chip" id="vcs-header-id-btn" hidden aria-hidden="true" title="Enter or switch your Student ID">' +
              ICONS.idBadge + ' <span id="vcs-header-id-text">' + escapeHtml(st.studentId === "guest" ? "Set ID" : st.studentDisplay) + '</span>' +
            '</button>' +
            buildInitialAuthPillHtml() +
            '<div class="vcs-settings-wrap">' +
              '<button type="button" class="vcs-icon-btn vcs-settings-btn" id="vcs-settings-toggle" aria-expanded="false" aria-haspopup="dialog" aria-label="Open Settings and Save Backup" title="Settings &amp; Save Backup">' +
                ICONS.settings +
              '</button>' +
              '<div class="vcs-settings-popover" id="vcs-settings-popover" hidden role="dialog" aria-label="Settings and Backup"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      (onPets ? buildPetsStatusStripHtml(st) : '');

    lastDisplayedCoins = st.coins;
    ensureSharedModals();
    wireHeaderEvents();
    renderBackupReminderIfNeeded(st);
    maybeShowFirstRunSpotlight(st);
  }

  function updateHeaderActivePage(nextPage) {
    if (!nextPage) return;
    activePage = nextPage;
    document.querySelectorAll('.vcs-dest-tab[data-dest="skills"], .vcs-dest-tab[data-dest="missions"], .vcs-dest-tab[data-dest="pets"], .vcs-dest-tab[data-dest="stats"]').forEach(function (tab) {
      tab.classList.toggle("is-active", tab.getAttribute("data-dest") === activePage);
    });
  }

  function syncHeaderTrophies() {
    var sum = getTrophyCountSummary();
    var countEl = document.getElementById("vcs-nav-trophies-count");
    if (countEl) countEl.textContent = sum.unlocked + "/" + sum.total;
    var tabEl = document.getElementById("vcs-nav-trophies-tab");
    if (tabEl) {
      tabEl.title = sum.unclaimed > 0
        ? (sum.unclaimed === 1 ? "1 trophy reward ready to claim" : sum.unclaimed + " trophy rewards ready to claim")
        : "Open Trophy Room & Stats (" + sum.unlocked + "/" + sum.total + " unlocked)";
    }
  }

  function syncSoundButton() {
    var btn = document.getElementById("vcs-header-sound-btn");
    if (!btn) return;
    var soundOn = window.VCS_JUICE ? window.VCS_JUICE.isSoundEnabled() : false;
    btn.classList.toggle("is-active", soundOn);
    btn.setAttribute("aria-pressed", String(soundOn));
    btn.setAttribute("aria-label", soundOn ? "Mute Sound Effects" : "Enable Sound Effects");
    btn.title = "Sound Effects: " + (soundOn ? "On" : "Off");
    btn.innerHTML = soundOn ? ICONS.speaker : ICONS.speakerOff;
  }

  function applyUserPrefsToBody(st) {
    if (!document.body) return;
    document.body.classList.toggle("vcs-dyslexia-font", Boolean(st && st.dyslexiaFont));
    document.body.classList.toggle("vcs-scholar-mode", Boolean(st && st.scholarMode));
  }

  function syncHeader(explicitState) {
    var st = explicitState || window.VCS_STATE.getState();
    applyUserPrefsToBody(st);

    var prog = window.VCS_STATE.getExplorerProgress(st);
    var coinValEl = document.getElementById("vcs-header-coins-val");
    if (coinValEl) {
      if (lastDisplayedCoins !== null && lastDisplayedCoins !== st.coins && window.VCS_JUICE) {
        window.VCS_JUICE.animateCounter(coinValEl, lastDisplayedCoins, st.coins);
        var coinPill = document.getElementById("vcs-header-coins");
        if (coinPill && st.coins > lastDisplayedCoins) {
          coinPill.classList.remove("is-earned");
          void coinPill.offsetWidth;
          coinPill.classList.add("is-earned");
        }
      } else {
        coinValEl.textContent = String(st.coins);
      }
      lastDisplayedCoins = st.coins;
    }

    var xpLvEl = document.getElementById("vcs-header-xp-lv");
    var xpValEl = document.getElementById("vcs-header-xp-val");
    var xpFillEl = document.getElementById("vcs-header-xp-fill");
    var xpPill = document.getElementById("vcs-header-xp-pill");
    if (xpLvEl) xpLvEl.textContent = "Lv." + prog.level;
    if (xpValEl) xpValEl.textContent = prog.xp + " XP";
    if (xpFillEl) xpFillEl.style.width = prog.pct + "%";
    if (xpPill) xpPill.title = "Lv. " + prog.level + " " + prog.title + " (" + prog.xp + " XP) — Click to open Trophy Room & Stats";

    var stripCrest = document.getElementById("vcs-strip-crest");
    var stripRank = document.getElementById("vcs-strip-rank");
    var stripFill = document.getElementById("vcs-strip-bar-fill");
    var stripVer = document.getElementById("vcs-strip-verified");
    var stripStreak = document.getElementById("vcs-strip-streak");
    if (stripCrest) stripCrest.innerHTML = renderArchetypeCrestSvg(st.archetype, 22);
    if (stripRank) stripRank.textContent = "Lv. " + prog.level + " · " + prog.title;
    if (stripFill) stripFill.style.width = prog.pct + "%";
    if (stripVer) stripVer.textContent = "✓ " + Object.keys(st.verifiedSkills || {}).length + "/72";
    if (stripStreak) {
      var mult = window.VCS_STATE.getStreakMultiplier(st);
      var atRisk = window.VCS_STATE.isStreakAtRisk(st);
      var days = (st.streak && st.streak.days) || 0;
      stripStreak.classList.toggle("is-at-risk", atRisk);
      stripStreak.textContent = atRisk
        ? "🔥 At Risk (" + days + "d)"
        : "🔥 " + days + "d · " + mult.toFixed(2).replace(/\.00$/, ".0") + "x";
    }

    var idTextEl = document.getElementById("vcs-header-id-text");
    if (idTextEl) {
      idTextEl.textContent = st.studentId === "guest" ? "Set ID" : st.studentDisplay;
    }

    var thirdTab = document.getElementById("vcs-nav-third-tab");
    if (thirdTab) {
      thirdTab.innerHTML = (st.scholarMode ? ICONS.scholar : ICONS.pet) +
        '<span id="vcs-nav-third-label">' + (st.scholarMode ? "Scholar Hub" : "Pet Arena") + '</span>';
    }

    syncHeaderTrophies();
    syncSoundButton();

    var pop = document.getElementById("vcs-settings-popover");
    if (pop && !pop.hidden) {
      renderSettingsPopover();
    }

    renderBackupReminderIfNeeded(st);
  }

  /* ------------------------------------------------------------------------
     2. SETTINGS POPOVER (Sound, Motion, Scholar Mode, Dyslexia Font,
        Identity/Naming, Nuzlocke, Backup/Restore Code + .vcs File)
     ------------------------------------------------------------------------ */
  function renderSettingsPopover() {
    var pop = document.getElementById("vcs-settings-popover");
    if (!pop) return;
    var st = window.VCS_STATE.getState();
    var soundOn = window.VCS_JUICE ? window.VCS_JUICE.isSoundEnabled() : false;
    var calmOn = window.VCS_JUICE ? window.VCS_JUICE.isCalmMode() : false;
    var pet = window.VCS_STATE.getActivePet(st);
    var unlockedTitles = window.VCS_STATE.getUnlockedTitles(st);

    var archOpts = Object.keys(window.VCS_STATE.ARCHETYPES).map(function (k) {
      var a = window.VCS_STATE.ARCHETYPES[k];
      return '<option value="' + a.id + '"' + (st.archetype === a.id ? " selected" : "") + '>' + a.name + ' (' + a.subtitle + ')</option>';
    }).join("");

    var titleOpts = unlockedTitles.map(function (t) {
      return '<option value="' + t.id + '"' + (st.equippedTitle === t.id ? " selected" : "") + '>' + t.label + '</option>';
    }).join("");

    pop.innerHTML =
      '<div class="vcs-pop-head">' +
        '<strong>Settings &amp; Save Backup</strong>' +
        '<button type="button" class="vcs-pop-close" id="vcs-pop-close" aria-label="Close settings">&times;</button>' +
      '</div>' +

      '<div class="vcs-pop-section">' +
        '<div class="vcs-toggle-row">' +
          '<span>Sound Effects</span>' +
          '<button type="button" class="vcs-pill-toggle" id="vcs-set-sound" aria-pressed="' + soundOn + '">' + (soundOn ? "On" : "Off") + '</button>' +
        '</div>' +
        '<div class="vcs-toggle-row">' +
          '<span>Motion</span>' +
          '<button type="button" class="vcs-pill-toggle" id="vcs-set-motion" aria-pressed="' + calmOn + '">' + (calmOn ? "Calm" : "Full") + '</button>' +
        '</div>' +
        '<div class="vcs-toggle-row">' +
          '<div><span>Scholar Mode</span><small class="vcs-pop-hint">Mastery rings &amp; badges without pet visuals (Grades 9–12)</small></div>' +
          '<button type="button" class="vcs-pill-toggle' + (st.scholarMode ? " is-on" : "") + '" id="vcs-set-scholar" aria-pressed="' + st.scholarMode + '">' + (st.scholarMode ? "On" : "Off") + '</button>' +
        '</div>' +
        '<div class="vcs-toggle-row">' +
          '<span>Dyslexia-Friendly Font</span>' +
          '<button type="button" class="vcs-pill-toggle' + (st.dyslexiaFont ? " is-on" : "") + '" id="vcs-set-dyslexia" aria-pressed="' + st.dyslexiaFont + '">' + (st.dyslexiaFont ? "On" : "Off") + '</button>' +
        '</div>' +
        '<div class="vcs-toggle-row">' +
          '<div><span>Hardcore Nuzlocke</span><small class="vcs-pop-hint">Optional challenge: double Boss Coins, but losing a Boss resets pet streak.</small></div>' +
          '<button type="button" class="vcs-pill-toggle' + (st.nuzlockeMode ? " is-on" : "") + '" id="vcs-set-nuzlocke" aria-pressed="' + st.nuzlockeMode + '">' + (st.nuzlockeMode ? "On" : "Off") + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="vcs-pop-section">' +
        '<div class="vcs-pop-subhead">Identity &amp; Companion</div>' +
        '<label class="vcs-field-label" for="vcs-set-petname">Companion Name</label>' +
        '<div class="vcs-inline-form">' +
          '<input type="text" id="vcs-set-petname" maxlength="18" value="' + escapeHtml(pet ? pet.name : "Lumi") + '" placeholder="Name your companion">' +
          '<button type="button" class="vcs-sm-btn" id="vcs-save-petname">Save</button>' +
        '</div>' +
        '<label class="vcs-field-label" for="vcs-set-archetype">Scholar Archetype</label>' +
        '<select id="vcs-set-archetype" class="vcs-select">' + archOpts + '</select>' +
        '<label class="vcs-field-label" for="vcs-set-title">Display Title (unlocks every 5 skills)</label>' +
        '<select id="vcs-set-title" class="vcs-select">' + titleOpts + '</select>' +
      '</div>' +

      '<div class="vcs-pop-section">' +
        '<div class="vcs-pop-subhead">Backup &amp; Restore Save</div>' +
        '<div class="vcs-pop-btn-row">' +
          '<button type="button" class="vcs-sm-btn vcs-sm-btn--accent" id="vcs-copy-save-code">Copy Backup Code</button>' +
          '<button type="button" class="vcs-sm-btn" id="vcs-download-vcs">Download Backup (.vcs)</button>' +
        '</div>' +
        '<div class="vcs-pop-btn-row" style="margin-top:0.4rem;">' +
          '<button type="button" class="vcs-sm-btn" id="vcs-restore-file-btn">Restore Backup File</button>' +
          '<input type="file" id="vcs-restore-file-input" accept=".vcs,.json,.txt" hidden>' +
          '<button type="button" class="vcs-sm-btn" id="vcs-switch-id-in-pop">Switch Student ID</button>' +
        '</div>' +
        '<label class="vcs-field-label" for="vcs-import-code" style="margin-top:0.55rem;">Paste VCS-SAVE Code</label>' +
        '<div class="vcs-inline-form">' +
          '<input type="text" id="vcs-import-code" placeholder="VCS-SAVE-3-...">' +
          '<button type="button" class="vcs-sm-btn vcs-sm-btn--gold" id="vcs-load-save-code">Load</button>' +
        '</div>' +
        '<div class="vcs-pop-status" id="vcs-pop-status" role="status" aria-live="polite"></div>' +
        '<div class="vcs-pop-danger-row">' +
          '<button type="button" class="vcs-link-danger" id="vcs-replay-tour">Replay 3-Step Guide</button>' +
          '<button type="button" class="vcs-link-danger" id="vcs-wipe-profile">Reset This Profile</button>' +
        '</div>' +
      '</div>';

    wirePopoverHandlers(pop);
  }

  function wirePopoverHandlers(pop) {
    var statusEl = pop.querySelector("#vcs-pop-status");
    function setStatus(msg, isErr) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = "vcs-pop-status" + (isErr ? " is-error" : " is-ok");
    }

    pop.querySelector("#vcs-pop-close").addEventListener("click", function (ev) {
      ev.stopPropagation();
      closeSettingsPopover();
    });

    pop.querySelector("#vcs-set-sound").addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (!window.VCS_JUICE) return;
      var next = window.VCS_JUICE.setSoundEnabled(!window.VCS_JUICE.isSoundEnabled());
      if (next) window.VCS_JUICE.playChime("open");
      renderSettingsPopover();
    });

    pop.querySelector("#vcs-set-motion").addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (!window.VCS_JUICE) return;
      window.VCS_JUICE.setCalmMode(!window.VCS_JUICE.isCalmMode());
      renderSettingsPopover();
    });

    pop.querySelector("#vcs-set-scholar").addEventListener("click", function (ev) {
      ev.stopPropagation();
      window.VCS_STATE.updateState(function (s) { s.scholarMode = !s.scholarMode; });
      renderSettingsPopover();
    });

    pop.querySelector("#vcs-set-dyslexia").addEventListener("click", function (ev) {
      ev.stopPropagation();
      window.VCS_STATE.updateState(function (s) { s.dyslexiaFont = !s.dyslexiaFont; });
      renderSettingsPopover();
    });

    pop.querySelector("#vcs-set-nuzlocke").addEventListener("click", function (ev) {
      ev.stopPropagation();
      window.VCS_STATE.updateState(function (s) { s.nuzlockeMode = !s.nuzlockeMode; });
      renderSettingsPopover();
    });

    pop.querySelector("#vcs-save-petname").addEventListener("click", function (ev) {
      ev.stopPropagation();
      var val = (pop.querySelector("#vcs-set-petname").value || "").trim().slice(0, 18);
      if (!val) return;
      window.VCS_STATE.updateState(function (s) {
        var p = window.VCS_STATE.getActivePet(s);
        if (p) p.name = val;
      });
      setStatus("Renamed companion to " + val + "!");
    });

    pop.querySelector("#vcs-set-archetype").addEventListener("change", function (ev) {
      var val = ev.target.value;
      window.VCS_STATE.updateState(function (s) { s.archetype = val; });
      setStatus("Scholar Archetype updated!");
    });

    pop.querySelector("#vcs-set-title").addEventListener("change", function (ev) {
      var val = ev.target.value;
      window.VCS_STATE.updateState(function (s) { s.equippedTitle = val; });
      setStatus("Display Title updated!");
    });

    pop.querySelector("#vcs-copy-save-code").addEventListener("click", function (ev) {
      ev.stopPropagation();
      var st = window.VCS_STATE.updateState(function (s) { s.hasBackedUp = true; });
      var code = window.VCS_STATE.encodeSaveCode(st);
      var copyFn = window.VCS_JUICE ? window.VCS_JUICE.copyText : function (t) { return navigator.clipboard.writeText(t); };
      copyFn(code).then(function () {
        setStatus("✓ Signed backup code copied!");
      }).catch(function () {
        setStatus("Copy failed — use Download Backup (.vcs) instead.", true);
      });
    });

    pop.querySelector("#vcs-download-vcs").addEventListener("click", function (ev) {
      ev.stopPropagation();
      window.VCS_STATE.exportBackupFile();
      setStatus("✓ Downloaded .vcs backup file!");
    });

    var fileInput = pop.querySelector("#vcs-restore-file-input");
    pop.querySelector("#vcs-restore-file-btn").addEventListener("click", function (ev) {
      ev.stopPropagation();
      fileInput.click();
    });
    fileInput.addEventListener("change", function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var res = window.VCS_STATE.decodeSaveCode(String(reader.result || ""));
        if (!res.ok) {
          setStatus(res.error, true);
          return;
        }
        applyRestoredState(res.state);
        setStatus("✓ Backup file restored cleanly!");
      };
      reader.readAsText(f);
      fileInput.value = "";
    });

    pop.querySelector("#vcs-load-save-code").addEventListener("click", function (ev) {
      ev.stopPropagation();
      var raw = (pop.querySelector("#vcs-import-code").value || "").trim();
      var res = window.VCS_STATE.decodeSaveCode(raw);
      if (!res.ok) {
        setStatus(res.error, true);
        return;
      }
      applyRestoredState(res.state);
      pop.querySelector("#vcs-import-code").value = "";
      setStatus("✓ Save code verified & restored!");
    });

    pop.querySelector("#vcs-switch-id-in-pop").addEventListener("click", function (ev) {
      ev.stopPropagation();
      closeSettingsPopover();
      openStudentIdModal();
    });

    pop.querySelector("#vcs-replay-tour").addEventListener("click", function (ev) {
      ev.stopPropagation();
      closeSettingsPopover();
      showSpotlight(0);
    });

    pop.querySelector("#vcs-wipe-profile").addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (window.confirm("Reset all skills, coins, farm plots, and pets for this Student ID?")) {
        window.VCS_STATE.wipeActiveProfile();
        setStatus("Profile reset.");
      }
    });
  }

  function applyRestoredState(restored) {
    var activeId = window.VCS_STATE.getActiveStudentId();
    window.VCS_STATE.updateState(function (cur) {
      Object.keys(restored).forEach(function (k) { cur[k] = restored[k]; });
      cur.studentId = activeId;
      cur.hasBackedUp = true;
    });
    if (window.VCS_JUICE) window.VCS_JUICE.playChime("celebrate");
  }

  function closeSettingsPopover() {
    var pop = document.getElementById("vcs-settings-popover");
    var btn = document.getElementById("vcs-settings-toggle");
    if (pop) pop.hidden = true;
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  var globalHeaderListenersBound = false;

  function openTrophyRoom(subTab) {
    closeSettingsPopover();
    if (isPetsDocument() && window.VCS_PETS_ROUTER && typeof window.VCS_PETS_ROUTER.navigate === "function") {
      window.VCS_PETS_ROUTER.navigate("stats", { statsSubTab: subTab || "trophies" });
      return;
    }
    if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.open === "function") {
      window.VCS_STATS_AWARDS.open(subTab || "trophies");
      return;
    }
    window.location.href = "pets.html?tab=stats";
  }

  function wireHeaderEvents() {
    var toggleBtn = document.getElementById("vcs-settings-toggle");
    var pop = document.getElementById("vcs-settings-popover");
    var idBtn = document.getElementById("vcs-header-id-btn");
    var xpPill = document.getElementById("vcs-header-xp-pill");
    var soundBtn = document.getElementById("vcs-header-sound-btn");
    var earlyAuthPill = document.getElementById("as-nav-pill");
    var destTabs = document.querySelector(".vcs-dest-tabs");

    if (xpPill) {
      xpPill.addEventListener("click", function () {
        openTrophyRoom("overview");
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (!window.VCS_JUICE) return;
        var next = window.VCS_JUICE.setSoundEnabled(!window.VCS_JUICE.isSoundEnabled());
        if (next) window.VCS_JUICE.playChime("open");
        syncSoundButton();
        if (pop && !pop.hidden) renderSettingsPopover();
      });
    }

    if (destTabs) {
      destTabs.addEventListener("click", function (ev) {
        var tab = ev.target && ev.target.closest ? ev.target.closest(".vcs-dest-tab[data-dest]") : null;
        if (!tab) return;
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
        var dest = tab.getAttribute("data-dest");
        if (dest === "stats") {
          ev.preventDefault();
          if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.close === "function") window.VCS_GEO_ZONE.close({ fromHistory: true });
          if (window.VCS_BOSS_ARENA && typeof window.VCS_BOSS_ARENA.close === "function") window.VCS_BOSS_ARENA.close({ fromHistory: true });
          openTrophyRoom("trophies");
          return;
        }
        if (isPetsDocument() && window.VCS_PETS_ROUTER && typeof window.VCS_PETS_ROUTER.navigate === "function") {
          if (dest === "pets" || dest === "missions") {
            ev.preventDefault();
            if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.close === "function") window.VCS_GEO_ZONE.close({ fromHistory: true });
            if (window.VCS_BOSS_ARENA && typeof window.VCS_BOSS_ARENA.close === "function") window.VCS_BOSS_ARENA.close({ fromHistory: true });
            if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.close === "function") window.VCS_STATS_AWARDS.close({ fromHistory: true });
            window.VCS_PETS_ROUTER.navigate(dest === "missions" ? "missions" : "companion", { history: "push" });
          }
        }
      });
    }

    if (toggleBtn && pop) {
      toggleBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var willOpen = pop.hidden;
        if (willOpen) renderSettingsPopover();
        pop.hidden = !willOpen;
        toggleBtn.setAttribute("aria-expanded", String(willOpen));
      });
      /* Prevent any click inside the popover from bubbling to document outside-click handler,
         even when innerHTML re-renders detach ev.target mid-bubble */
      pop.addEventListener("click", function (ev) {
        ev.stopPropagation();
      });
    }

    if (idBtn) {
      idBtn.addEventListener("click", function () {
        closeSettingsPopover();
        openStudentIdModal();
      });
    }

    if (earlyAuthPill && !earlyAuthPill._asBound) {
      earlyAuthPill.addEventListener("click", function () {
        if (!earlyAuthPill._asBound) {
          window.__VCS_AUTH_PENDING_CLICK = true;
        }
      });
    }

    if (!globalHeaderListenersBound) {
      globalHeaderListenersBound = true;
      document.addEventListener("click", function (ev) {
        var p = document.getElementById("vcs-settings-popover");
        var wrap = document.querySelector(".vcs-settings-wrap");
        if (!p || p.hidden || !wrap) return;
        var path = typeof ev.composedPath === "function" ? ev.composedPath() : null;
        var inside = path ? (path.indexOf(p) !== -1 || path.indexOf(wrap) !== -1) : (p.contains(ev.target) || wrap.contains(ev.target));
        if (!inside) {
          closeSettingsPopover();
        }
      });

      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") closeSettingsPopover();
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. SHARED MODALS: STUDENT ID PORTAL, MASTERY PASS & 3-STEP SPOTLIGHT
     ------------------------------------------------------------------------ */
  function ensureSharedModals() {
    if (!document.getElementById("vcs-id-dialog")) {
      var idDlg = document.createElement("dialog");
      idDlg.id = "vcs-id-dialog";
      idDlg.className = "vcs-modal";
      idDlg.setAttribute("aria-labelledby", "vcs-id-modal-title");
      idDlg.innerHTML =
        '<div class="vcs-modal-inner">' +
          '<div class="vcs-modal-head">' +
            '<div class="vcs-modal-icon-badge">' + ICONS.idBadge + '</div>' +
            '<h2 id="vcs-id-modal-title">Enter Your Student ID</h2>' +
            '<button type="button" class="vcs-pop-close" data-close-modal="vcs-id-dialog" aria-label="Close">&times;</button>' +
          '</div>' +
          '<p class="vcs-modal-sub">Scope your verified skills, coins, farm, and companion to your own ID so classmates on shared Chromebooks never overwrite your progress.</p>' +
          '<form id="vcs-id-modal-form" class="vcs-id-form">' +
            '<label class="vcs-field-label" for="vcs-id-modal-input">Student ID or Nickname (2–24 characters)</label>' +
            '<div class="vcs-inline-form">' +
              '<input type="text" id="vcs-id-modal-input" maxlength="24" autocomplete="off" spellcheck="false" placeholder="e.g. maya-6, alex24, or 1042" required>' +
              '<button type="submit" class="vcs-primary-btn">Save ID</button>' +
            '</div>' +
            '<div class="vcs-pop-status is-error" id="vcs-id-modal-err" hidden></div>' +
          '</form>' +
          '<div class="vcs-id-identity-grid">' +
            '<div>' +
              '<label class="vcs-field-label" for="vcs-id-pet-input">Companion Name</label>' +
              '<input type="text" id="vcs-id-pet-input" maxlength="18" placeholder="Lumi">' +
            '</div>' +
            '<div>' +
              '<label class="vcs-field-label" for="vcs-id-arch-select">Scholar Archetype</label>' +
              '<select id="vcs-id-arch-select" class="vcs-select"></select>' +
            '</div>' +
          '</div>' +
          '<div id="vcs-id-recent-wrap" class="vcs-recent-ids" hidden>' +
            '<div class="vcs-pop-subhead">Quick Return on This Device</div>' +
            '<div id="vcs-id-recent-list" class="vcs-recent-list"></div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(idDlg);
      wireStudentIdModal(idDlg);
    }

    if (!document.getElementById("vcs-pass-dialog")) {
      var passDlg = document.createElement("dialog");
      passDlg.id = "vcs-pass-dialog";
      passDlg.className = "vcs-modal vcs-modal--wide";
      passDlg.setAttribute("aria-labelledby", "vcs-pass-title");
      passDlg.innerHTML =
        '<div class="vcs-modal-inner vcs-pass-card" id="vcs-pass-printable">' +
          '<div class="vcs-modal-head vcs-no-print">' +
            '<div class="vcs-modal-icon-badge">' + ICONS.clipboard + '</div>' +
            '<h2 id="vcs-pass-title">Mastery Pass (Show Teacher)</h2>' +
            '<button type="button" class="vcs-pop-close" data-close-modal="vcs-pass-dialog" aria-label="Close">&times;</button>' +
          '</div>' +
          '<div id="vcs-pass-body"></div>' +
          '<div class="vcs-pass-actions vcs-no-print">' +
            '<button type="button" class="vcs-primary-btn" id="vcs-pass-print-btn">Print / Save PDF</button>' +
            '<button type="button" class="vcs-sm-btn" data-close-modal="vcs-pass-dialog">Close</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(passDlg);
      passDlg.querySelector("#vcs-pass-print-btn").addEventListener("click", function () {
        window.print();
      });
    }

    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      if (btn._vcsBound) return;
      btn._vcsBound = true;
      btn.addEventListener("click", function () {
        var dlg = document.getElementById(btn.getAttribute("data-close-modal"));
        if (dlg && dlg.open) dlg.close();
      });
    });
  }

  function wireStudentIdModal(dlg) {
    var form = dlg.querySelector("#vcs-id-modal-form");
    var input = dlg.querySelector("#vcs-id-modal-input");
    var errEl = dlg.querySelector("#vcs-id-modal-err");
    var petInput = dlg.querySelector("#vcs-id-pet-input");
    var archSel = dlg.querySelector("#vcs-id-arch-select");

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var raw = (input.value || "").trim();
      var norm = window.VCS_STATE.normalizeStudentId(raw);
      if (norm.length < 2) {
        errEl.hidden = false;
        errEl.textContent = "Use 2–24 letters, numbers, dashes, or underscores.";
        return;
      }
      errEl.hidden = true;
      window.VCS_STATE.setActiveStudentId(norm, raw);
      var petName = (petInput.value || "").trim().slice(0, 18);
      var arch = archSel.value;
      window.VCS_STATE.updateState(function (s) {
        if (petName) {
          var p = window.VCS_STATE.getActivePet(s);
          if (p) p.name = petName;
        }
        if (arch && window.VCS_STATE.ARCHETYPES[arch]) s.archetype = arch;
      });
      if (dlg.open) dlg.close();
      if (window.VCS_JUICE) window.VCS_JUICE.showBanner("Student Profile Active", "Progress is now saved under " + raw + ".", "emerald");
    });
  }

  function openStudentIdModal() {
    ensureSharedModals();
    var dlg = document.getElementById("vcs-id-dialog");
    if (!dlg) return;
    var st = window.VCS_STATE.getState();
    var pet = window.VCS_STATE.getActivePet(st);
    var input = dlg.querySelector("#vcs-id-modal-input");
    var petInput = dlg.querySelector("#vcs-id-pet-input");
    var archSel = dlg.querySelector("#vcs-id-arch-select");
    var errEl = dlg.querySelector("#vcs-id-modal-err");
    errEl.hidden = true;

    input.value = st.studentId === "guest" ? "" : st.studentDisplay;
    petInput.value = pet ? pet.name : "Lumi";
    archSel.innerHTML = Object.keys(window.VCS_STATE.ARCHETYPES).map(function (k) {
      var a = window.VCS_STATE.ARCHETYPES[k];
      return '<option value="' + a.id + '"' + (st.archetype === a.id ? " selected" : "") + '>' + a.name + ' (' + a.subtitle + ')</option>';
    }).join("");

    var dir = window.VCS_STATE.readDirectory();
    var recentWrap = dlg.querySelector("#vcs-id-recent-wrap");
    var recentList = dlg.querySelector("#vcs-id-recent-list");
    if (dir.length > 0) {
      recentWrap.hidden = false;
      recentList.innerHTML = dir.map(function (entry) {
        return '<button type="button" class="vcs-recent-chip" data-pick-id="' + escapeHtml(entry.id) + '" data-pick-disp="' + escapeHtml(entry.displayId || entry.id) + '">' +
          '<strong>' + escapeHtml(entry.displayId || entry.id) + '</strong>' +
          '<span>Lv. ' + (entry.level || 1) + ' · ' + (entry.skillsCount || 0) + ' skills</span>' +
        '</button>';
      }).join("");
      recentList.querySelectorAll("[data-pick-id]").forEach(function (b) {
        b.addEventListener("click", function () {
          window.VCS_STATE.setActiveStudentId(b.getAttribute("data-pick-id"), b.getAttribute("data-pick-disp"));
          if (dlg.open) dlg.close();
        });
      });
    } else {
      recentWrap.hidden = true;
    }

    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "open");
    setTimeout(function () { input.focus(); }, 60);
  }

  /* ------------------------------------------------------------------------
     4. MASTERY PASS (SHOW TEACHER) MODAL — SCREENSHOT & PRINT FRIENDLY
     ------------------------------------------------------------------------ */
  function openMasteryPass() {
    ensureSharedModals();
    var dlg = document.getElementById("vcs-pass-dialog");
    var body = document.getElementById("vcs-pass-body");
    if (!dlg || !body) return;

    var st = window.VCS_STATE.getState();
    var prog = window.VCS_STATE.getExplorerProgress(st);
    var mult = window.VCS_STATE.getStreakMultiplier(st);
    var todayKey = window.VCS_STATE.getLocalDateKey(0);
    var titleLabel = window.VCS_STATE.getTitleLabel(st.equippedTitle);
    var allSkills = (window.VCS_SKILLS_DATA && window.VCS_SKILLS_DATA.skills) || [];
    var constellations = (window.VCS_SKILLS_DATA && window.VCS_SKILLS_DATA.constellations) || [];

    var verifiedToday = [];
    var byGrade = { "6": { done: 0, total: 0 }, "8": { done: 0, total: 0 }, "9": { done: 0, total: 0 }, "11-12": { done: 0, total: 0 } };
    var totalDone = 0;

    allSkills.forEach(function (sk) {
      if (byGrade[sk.gradeGroup]) byGrade[sk.gradeGroup].total += 1;
      if (st.verifiedSkills && st.verifiedSkills[sk.id]) {
        totalDone += 1;
        if (byGrade[sk.gradeGroup]) byGrade[sk.gradeGroup].done += 1;
        var ts = st.verifiedAt && st.verifiedAt[sk.id];
        if (ts) {
          var dk = window.VCS_STATE.getLocalDateKey(0, new Date(ts));
          if (dk === todayKey) {
            var timeStr = new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
            verifiedToday.push({ title: sk.title, grade: sk.gradeGroup, time: timeStr });
          }
        }
      }
    });

    var completedConst = constellations.filter(function (c) {
      return c.skills.every(function (id) { return Boolean(st.verifiedSkills && st.verifiedSkills[id]); });
    });

    var todayHtml = verifiedToday.length
      ? '<ul class="vcs-pass-list">' + verifiedToday.map(function (item) {
          return '<li><span><strong>G' + escapeHtml(item.grade) + '</strong> · ' + escapeHtml(item.title) + '</span><span class="vcs-pass-time">' + escapeHtml(item.time) + '</span></li>';
        }).join("") + '</ul>'
      : '<p class="vcs-pass-empty">No skills verified yet today — pass a Quick Check to record today\'s timestamped proof!</p>';

    var constHtml = completedConst.length
      ? '<div class="vcs-pass-chips">' + completedConst.map(function (c) {
          return '<span class="vcs-pass-chip">★ ' + escapeHtml(c.name) + '</span>';
        }).join("") + '</div>'
      : '<p class="vcs-pass-empty">None completed yet (complete all 3 skills in any Constellation).</p>';

    body.innerHTML =
      '<div class="vcs-pass-banner">' +
        '<div class="vcs-pass-id-block">' +
          renderArchetypeCrestSvg(st.archetype, 40) +
          '<div>' +
            '<div class="vcs-pass-school">Vermont Commons School · Verified Mastery Pass</div>' +
            '<div class="vcs-pass-student">' + escapeHtml(st.studentId === "guest" ? "Guest Student (Set ID in Header)" : st.studentDisplay) + '</div>' +
            '<div class="vcs-pass-sub">' + escapeHtml(prog.archetype.name) + ' · ' + escapeHtml(titleLabel) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="vcs-pass-date">' +
          '<span>Date</span><strong>' + escapeHtml(todayKey) + '</strong>' +
        '</div>' +
      '</div>' +

      '<div class="vcs-pass-stats">' +
        '<div class="vcs-pass-stat"><span>Level</span><strong>Lv. ' + prog.level + '</strong><small>' + escapeHtml(prog.title) + '</small></div>' +
        '<div class="vcs-pass-stat"><span>Streak</span><strong>' + ((st.streak && st.streak.days) || 0) + 'd · ' + mult.toFixed(2).replace(/\.00$/, ".0") + 'x</strong><small>Daily Coin Multiplier</small></div>' +
        '<div class="vcs-pass-stat"><span>Total Skills</span><strong>' + totalDone + ' / ' + (allSkills.length || 72) + '</strong><small>Verified Mastery</small></div>' +
        '<div class="vcs-pass-stat"><span>Constellations</span><strong>' + completedConst.length + ' / ' + (constellations.length || 24) + '</strong><small>Completed Sets</small></div>' +
      '</div>' +

      '<div class="vcs-pass-section">' +
        '<h3>Verified Skills by Grade</h3>' +
        '<div class="vcs-pass-grades">' +
          '<div><span>Grade 6</span><strong>' + byGrade["6"].done + '/' + (byGrade["6"].total || 18) + '</strong></div>' +
          '<div><span>Grade 8</span><strong>' + byGrade["8"].done + '/' + (byGrade["8"].total || 18) + '</strong></div>' +
          '<div><span>Grade 9</span><strong>' + byGrade["9"].done + '/' + (byGrade["9"].total || 18) + '</strong></div>' +
          '<div><span>Grades 11/12</span><strong>' + byGrade["11-12"].done + '/' + (byGrade["11-12"].total || 18) + '</strong></div>' +
        '</div>' +
      '</div>' +

      '<div class="vcs-pass-section">' +
        '<h3>Verified Today (' + verifiedToday.length + ')</h3>' +
        todayHtml +
      '</div>' +

      '<div class="vcs-pass-section">' +
        '<h3>Completed Constellations</h3>' +
        constHtml +
      '</div>';

    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "open");
  }

  /* ------------------------------------------------------------------------
     5. 3-STEP FIRST-RUN SPOTLIGHT (10-SECOND ONBOARDING)
     ------------------------------------------------------------------------ */
  var SPOTLIGHT_STEPS = [
    {
      step: 1,
      title: "Pick Your Grade Tab",
      desc: "Choose Grade 6, 8, 9, or 11/12 to focus on your own 18 core Reading, Writing, and Thinking skills. We remember your grade automatically!",
      accent: "#185746"
    },
    {
      step: 2,
      title: "Expand a Skill & Pass Its Quick Check",
      desc: "Read the steps, formula, and example—then pass the interactive Quick Check to earn +35 XP, +40 Star Coins, and +2 Sun & Water Drops.",
      accent: "#d98a1c"
    },
    {
      step: 3,
      title: "Grow Your Companion, Farm, or Scholar Crest",
      desc: "Water crops on My Farm, hatch Mystery Eggs, challenge Bosses, or flip on Scholar Mode in Settings for a clean mastery dashboard.",
      accent: "#2b54a8"
    }
  ];

  function maybeShowFirstRunSpotlight(st) {
    if (!st || st.onboardingDone) return;
    /* Only auto-show on Skills Hub so direct links to Training Missions/Pets aren't blocked */
    if (activePage !== "skills") return;
    showSpotlight(0);
  }

  function showSpotlight(stepIdx) {
    var existing = document.getElementById("vcs-spotlight-overlay");
    if (!existing) {
      existing = document.createElement("div");
      existing.id = "vcs-spotlight-overlay";
      existing.className = "vcs-spotlight-overlay";
      existing.setAttribute("role", "dialog");
      existing.setAttribute("aria-modal", "true");
      existing.setAttribute("aria-label", "Quick 3-step welcome guide");
      document.body.appendChild(existing);
    }

    var idx = Math.max(0, Math.min(SPOTLIGHT_STEPS.length - 1, stepIdx || 0));
    var item = SPOTLIGHT_STEPS[idx];
    var isLast = idx === SPOTLIGHT_STEPS.length - 1;

    var dots = SPOTLIGHT_STEPS.map(function (s, i) {
      return '<span class="vcs-spot-dot' + (i === idx ? " is-active" : "") + '"></span>';
    }).join("");

    existing.innerHTML =
      '<div class="vcs-spotlight-card">' +
        '<div class="vcs-spot-top">' +
          '<span class="vcs-spot-step" style="background:' + item.accent + ';">Step ' + item.step + ' of 3</span>' +
          '<button type="button" class="vcs-spot-skip" id="vcs-spot-skip">Skip</button>' +
        '</div>' +
        '<h3>' + item.title + '</h3>' +
        '<p>' + item.desc + '</p>' +
        '<div class="vcs-spot-foot">' +
          '<div class="vcs-spot-dots">' + dots + '</div>' +
          '<div class="vcs-spot-btns">' +
            (idx > 0 ? '<button type="button" class="vcs-sm-btn" id="vcs-spot-prev">Back</button>' : '') +
            '<button type="button" class="vcs-primary-btn" id="vcs-spot-next">' + (isLast ? "Let's Go!" : "Next →") + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    syncScrollLock(true);

    function dismiss() {
      window.VCS_STATE.updateState(function (s) { s.onboardingDone = true; });
      if (existing.parentNode) existing.parentNode.removeChild(existing);
      syncScrollLock();
      if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.onModalClosed === "function") {
        window.VCS_NOTIFY.onModalClosed("spotlight");
      }
    }

    existing.querySelector("#vcs-spot-skip").addEventListener("click", dismiss);
    var prevBtn = existing.querySelector("#vcs-spot-prev");
    if (prevBtn) prevBtn.addEventListener("click", function () { showSpotlight(idx - 1); });
    existing.querySelector("#vcs-spot-next").addEventListener("click", function () {
      if (isLast) dismiss();
      else showSpotlight(idx + 1);
    });
  }

  /* ------------------------------------------------------------------------
     6. CENTRALIZED MODAL SCROLL LOCK (ELIMINATES DOUBLE VERTICAL SCROLLBAR)
     ------------------------------------------------------------------------ */
  function hasBlockingOverlayOpen() {
    if (typeof document === "undefined") return false;
    var selectors = [
      "#ba-overlay:not([hidden])",
      "#gz-overlay:not([hidden])",
      "#sa-overlay:not([hidden])",
      ".ez-cine-backdrop",
      ".ez-modal-backdrop",
      ".pa-modal-backdrop",
      ".as-modal-backdrop",
      ".sa-forge-backdrop",
      ".pb-evo-backdrop",
      ".sh-modal-backdrop",
      "#vcs-spotlight-overlay"
    ];
    for (var i = 0; i < selectors.length; i++) {
      if (document.querySelector(selectors[i])) return true;
    }
    return false;
  }

  function syncScrollLock(forceLocked) {
    if (typeof document === "undefined" || !document.body) return;
    var locked = forceLocked === true ? true : hasBlockingOverlayOpen();
    document.documentElement.classList.toggle("vcs-scroll-locked", locked);
    document.body.classList.toggle("vcs-scroll-locked", locked);
    document.body.style.overflow = locked ? "hidden" : "";
  }

  function pluralize(count, singular, plural) {
    var n = Number(count) || 0;
    return n === 1 ? singular : (plural || (singular + "s"));
  }

  /* ------------------------------------------------------------------------
     7. GENTLE NON-BLOCKING BACKUP REMINDER AT LEVEL 2+
     ------------------------------------------------------------------------ */
  function renderBackupReminderIfNeeded(st) {
    var existing = document.getElementById("vcs-backup-reminder");
    var prog = window.VCS_STATE.getExplorerProgress(st);
    var shouldShow = !backupBannerDismissed && prog.level >= 2 && !st.hasBackedUp;
    if (!shouldShow) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    if (existing) return;
    var header = document.getElementById("vcs-unified-header");
    if (!header) return;
    var bar = document.createElement("div");
    bar.id = "vcs-backup-reminder";
    bar.className = "vcs-backup-reminder";
    bar.innerHTML =
      '<div class="vcs-backup-reminder-inner">' +
        '<span>Level <strong>' + prog.level + '</strong> reached! Save a quick backup so your pet &amp; XP stay safe on shared Chromebooks.</span>' +
        '<div class="vcs-backup-reminder-actions">' +
          '<button type="button" class="vcs-sm-btn vcs-sm-btn--accent" id="vcs-quick-backup-btn">Save Backup (.vcs)</button>' +
          '<button type="button" class="vcs-sm-btn" id="vcs-dismiss-backup-btn" aria-label="Dismiss backup reminder">&times;</button>' +
        '</div>' +
      '</div>';
    header.insertAdjacentElement("afterend", bar);
    bar.querySelector("#vcs-quick-backup-btn").addEventListener("click", function () {
      window.VCS_STATE.exportBackupFile();
      if (bar.parentNode) bar.parentNode.removeChild(bar);
      if (window.VCS_JUICE) window.VCS_JUICE.showBanner("Backup Saved", "Your .vcs backup file is safely downloaded!", "emerald");
    });
    bar.querySelector("#vcs-dismiss-backup-btn").addEventListener("click", function () {
      backupBannerDismissed = true;
      if (bar.parentNode) bar.parentNode.removeChild(bar);
    });
  }

  document.addEventListener("vcs:statechange", function (ev) {
    syncHeader(ev.detail && ev.detail.state);
  });

  document.addEventListener("vcs:soundchange", function () {
    syncSoundButton();
  });

  window.addEventListener("vcs:awardschange", function () {
    syncHeaderTrophies();
  });

  window.addEventListener("vcs:state-changed", function () {
    syncHeaderTrophies();
  });

  return {
    ICONS: ICONS,
    escapeHtml: escapeHtml,
    formatRichText: formatRichText,
    pluralize: pluralize,
    renderArchetypeCrestSvg: renderArchetypeCrestSvg,
    mountHeader: mountHeader,
    updateHeaderActivePage: updateHeaderActivePage,
    syncHeader: syncHeader,
    syncHeaderTrophies: syncHeaderTrophies,
    syncSoundButton: syncSoundButton,
    openTrophyRoom: openTrophyRoom,
    syncScrollLock: syncScrollLock,
    hasBlockingOverlayOpen: hasBlockingOverlayOpen,
    closeSettingsPopover: closeSettingsPopover,
    openStudentIdModal: openStudentIdModal,
    openMasteryPass: openMasteryPass,
    showSpotlight: showSpotlight
  };
})();
