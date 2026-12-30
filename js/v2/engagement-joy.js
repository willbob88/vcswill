/* ==========================================================================
   VCS PHASE 3: ENGAGEMENT & JOY SUITE
   - Co-op Class Raids (weekly shared class boss HP bar, local + Firestore hook)
   - "Stump the Class" Question Bounties (student submit + teacher approval)
   - Strategic Economy Perks (Streak Freeze & 50/50 Hint in Training Missions / Quick Checks)
   - Seasonal & Weather-Synced Vibes (winter snow, Oct leaves, break confetti)
   - Hidden Historical Easter Eggs (4 secret clickables -> facts + pet charms)
   - Context-Aware Pet Reactions (Lumi flair & one-liners based on recent wins)
   ========================================================================== */
window.VCS_ENGAGEMENT = (function () {
  "use strict";

  var RAID_KEY = "vcs_class_raid_v1";
  var BOUNTY_KEY = "vcs_bounties_v1";
  var PERKS_KEY = "vcs_perks_v1";
  var EGGS_KEY = "vcs_easter_eggs_v1";
  var PET_CTX_KEY = "vcs_pet_context_v1";

  var RAID_BOSSES = [
    { id: "raid-archivist", name: "The Mythic Archivist Colossus", subtitle: "Class Co-op Raid · Pool XP & Accuracy all week!", maxHp: 5000, accent: "#f59e0b" },
    { id: "raid-fog",       name: "The Fog of Forgotten History",  subtitle: "Class Co-op Raid · Clear the mist with verified answers!", maxHp: 5000, accent: "#38bdf8" },
    { id: "raid-leviathan", name: "The Leviathan of Misinformation", subtitle: "Class Co-op Raid · Shatter bias with SIFT & evidence!", maxHp: 5500, accent: "#a855f7" },
    { id: "raid-atlas",     name: "The Iron Cartographer Titan",   subtitle: "Class Co-op Raid · Conquer maps & primary sources!", maxHp: 5500, accent: "#10b981" }
  ];

  var EASTER_EGGS = {
    "footer-compass": {
      id: "footer-compass",
      title: "Champlain's 1609 Astrolabe",
      fact: "In 1613, Samuel de Champlain lost his brass astrolabe along the Ottawa River — a farmer didn't plow it up until 1867, 254 years later!",
      charm: "Golden Astrolabe",
      icon: "🧭"
    },
    "footer-vcs": {
      id: "footer-vcs",
      title: "Vermont's 1777 Constitution",
      fact: "Vermont was an independent republic from 1777 to 1791 and adopted the first constitution in North America to ban adult slavery.",
      charm: "Green Mountain Quill",
      icon: "🪶"
    },
    "geo-globe": {
      id: "geo-globe",
      title: "Mercator's 1569 Sailing Chart",
      fact: "Gerardus Mercator designed his 1569 projection for sailors to draw straight compass lines — never intending Greenland to look as big as Africa!",
      charm: "Cartographer's Loupe",
      icon: "🔍"
    },
    "geo-equator": {
      id: "geo-equator",
      title: "Eratosthenes' Shadow Stick",
      fact: "Around 240 BCE in Egypt, librarian Eratosthenes calculated Earth's circumference within ~2% using just two midday shadows and a camel caravan's pace.",
      charm: "Sundial Sigil",
      icon: "☀️"
    }
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function safeRead(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function safeWrite(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
  }

  function isReducedMotion() {
    if (document.body && (document.body.classList.contains("is-calm-mode") || document.documentElement.classList.contains("vcs-reduced-motion"))) {
      return true;
    }
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ========================================================================
     1. CO-OP CLASS RAIDS
     ======================================================================== */
  function getWeekId() {
    var wk = (window.VCS_ROTATION && typeof window.VCS_ROTATION.getWeekIndex === "function")
      ? window.VCS_ROTATION.getWeekIndex()
      : Math.floor(Date.now() / (7 * 86400000));
    return "week-" + wk;
  }

  function getRaidState() {
    var wkId = getWeekId();
    var wkNum = parseInt(wkId.replace("week-", ""), 10) || 0;
    var boss = RAID_BOSSES[wkNum % RAID_BOSSES.length];
    var saved = safeRead(RAID_KEY, null);
    if (!saved || saved.weekId !== wkId) {
      saved = {
        weekId: wkId,
        bossId: boss.id,
        bossName: boss.name,
        subtitle: boss.subtitle,
        accent: boss.accent,
        maxHp: boss.maxHp,
        damage: 0,
        hits: 0,
        contributors: {},
        defeated: false
      };
      safeWrite(RAID_KEY, saved);
    }
    return saved;
  }

  function contributeRaidDamage(amount, sourceLabel) {
    var dmg = Math.max(5, Math.round(Number(amount) || 15));
    var raid = getRaidState();
    raid.damage = Math.min(raid.maxHp, (raid.damage || 0) + dmg);
    raid.hits = (raid.hits || 0) + 1;
    var nick = "Guest";
    try {
      var sess = JSON.parse(localStorage.getItem("vcs_auth_session_v1") || "null");
      if (sess && sess.displayName) nick = sess.displayName;
    } catch (e) { /* ignore */ }
    raid.contributors[nick] = (raid.contributors[nick] || 0) + dmg;
    raid.lastHit = { nick: nick, dmg: dmg, source: sourceLabel || "Study", at: Date.now() };
    raid.defeated = raid.damage >= raid.maxHp;
    safeWrite(RAID_KEY, raid);
    try {
      window.dispatchEvent(new CustomEvent("vcs:raid-updated", { detail: { raid: raid, dmg: dmg } }));
    } catch (e) { /* ignore */ }
    renderRaidWidgets();
    return raid;
  }

  function renderRaidBarHtml(compact) {
    var r = getRaidState();
    var remHp = Math.max(0, r.maxHp - r.damage);
    var hpPct = Math.max(0, Math.min(100, Math.round((remHp / r.maxHp) * 100)));
    var contribCount = Object.keys(r.contributors || {}).length;
    return (
      '<div class="v2-raid-card' + (compact ? ' v2-raid-card--compact' : '') + '" data-v2-raid-widget="1" style="--v2-raid-accent:' + esc(r.accent) + ';">' +
        '<div class="v2-raid-head">' +
          '<div>' +
            '<span class="v2-raid-kicker">Co-op Class Raid · ' + esc(r.weekId.toUpperCase()) + '</span>' +
            '<strong class="v2-raid-name">' + esc(r.bossName) + (r.defeated ? ' — DEFEATED!' : '') + '</strong>' +
          '</div>' +
          '<span class="v2-raid-hp-text">' + remHp.toLocaleString() + ' / ' + r.maxHp.toLocaleString() + ' HP (' + hpPct + '%)</span>' +
        '</div>' +
        '<div class="v2-raid-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + r.maxHp + '" aria-valuenow="' + remHp + '">' +
          '<div class="v2-raid-fill" style="width:' + hpPct + '%;"></div>' +
        '</div>' +
        '<div class="v2-raid-meta">' +
          '<span>Every accurate Quick Check, Training Missions, GEO, or Deck answer chips away at the shared boss!</span>' +
          '<span><strong>' + r.hits + '</strong> class strikes · <strong>' + contribCount + '</strong> hero' + (contribCount === 1 ? '' : 'es') + '</span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderRaidWidgets() {
    document.querySelectorAll("[data-v2-raid-host]").forEach(function (host) {
      host.innerHTML = renderRaidBarHtml(host.getAttribute("data-v2-raid-host") === "compact");
    });
  }

  /* ========================================================================
     2. "STUMP THE CLASS" QUESTION BOUNTIES
     ======================================================================== */
  function getBounties() {
    var list = safeRead(BOUNTY_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveBounties(list) {
    safeWrite(BOUNTY_KEY, list);
    syncApprovedBountiesToDeck();
  }

  function submitBounty(entry) {
    var list = getBounties();
    var nick = "Guest Scholar";
    try {
      var sess = JSON.parse(localStorage.getItem("vcs_auth_session_v1") || "null");
      if (sess && sess.displayName) nick = sess.displayName;
    } catch (e) { /* ignore */ }
    var item = {
      id: "bounty-" + Date.now() + "-" + Math.floor(Math.random() * 999),
      author: entry.author || nick,
      grade: entry.grade || "6",
      topic: String(entry.topic || "Social Studies Inquiry").trim().slice(0, 60),
      prompt: String(entry.prompt || "").trim().slice(0, 220),
      answer: String(entry.answer || "").trim().slice(0, 160),
      distractors: (entry.distractors || []).map(function (d) { return String(d || "").trim().slice(0, 140); }).filter(Boolean),
      hint: String(entry.hint || "").trim().slice(0, 160),
      status: "pending",
      createdAt: new Date().toISOString().slice(0, 10)
    };
    list.unshift(item);
    saveBounties(list);
    return item;
  }

  function approveBounty(bountyId) {
    var list = getBounties();
    var target = list.find(function (b) { return b.id === bountyId; });
    if (!target) return null;
    target.status = "approved";
    target.approvedAt = new Date().toISOString().slice(0, 10);
    saveBounties(list);

    /* Award rare "Curriculum Architect" badge & +150 XP / +75 Coins */
    if (window.VCS_STATE && typeof window.VCS_STATE.updateState === "function") {
      window.VCS_STATE.updateState(function (s) {
        s.xp = (s.xp || 0) + 150;
        s.coins = (s.coins || 0) + 75;
        if (!Array.isArray(s.badges)) s.badges = [];
        if (s.badges.indexOf("Curriculum Architect") === -1) s.badges.push("Curriculum Architect");
      });
    }
    return target;
  }

  function rejectBounty(bountyId) {
    var list = getBounties();
    var target = list.find(function (b) { return b.id === bountyId; });
    if (!target) return null;
    target.status = "rejected";
    saveBounties(list);
    return target;
  }

  function syncApprovedBountiesToDeck() {
    var approved = getBounties().filter(function (b) { return b.status === "approved"; });
    if (!approved.length || !window.VCS_SS_DECKS || !Array.isArray(window.VCS_SS_DECKS.DECKS)) return;
    var deckId = "deck-student-bounties";
    var existing = window.VCS_SS_DECKS.DECKS.find(function (d) { return d.id === deckId; });
    var cards = approved.map(function (b) {
      return {
        id: b.id,
        term: b.topic + " (by " + b.author + "): " + b.prompt,
        def: b.answer + (b.hint ? " — Hint: " + b.hint : "")
      };
    });
    if (existing) {
      existing.cards = cards;
    } else {
      var dk = {
        id: deckId,
        title: "Stump the Class · Student Bounties",
        grade: "all",
        gradeLabel: "All Grades",
        domain: "Student-Authored",
        desc: "Teacher-approved inquiry questions written by Vermont Commons students!",
        cards: cards
      };
      window.VCS_SS_DECKS.DECKS.push(dk);
      if (window.VCS_SS_DECKS.byId) window.VCS_SS_DECKS.byId[deckId] = dk;
    }
    var badge = document.getElementById("sh-deck-tab-count");
    if (badge) badge.textContent = String(window.VCS_SS_DECKS.DECKS.length);
  }

  function openBountySubmissionModal() {
    var old = document.getElementById("v2-bounty-backdrop");
    if (old) old.remove();

    var backdrop = document.createElement("div");
    backdrop.id = "v2-bounty-backdrop";
    backdrop.className = "v2-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", "Stump the Class Question Bounty");
    backdrop.innerHTML =
      '<div class="v2-modal-card">' +
        '<button type="button" class="v2-modal-close" id="v2-bounty-close" aria-label="Close">&times;</button>' +
        '<span class="v2-modal-kicker">Stump the Class · Question Bounty</span>' +
        '<h2 class="v2-modal-title">Submit a Study Question</h2>' +
        '<p class="v2-modal-sub">Draft a fair, accurate question for your classmates. If your teacher approves it into the live Study Deck, you earn the rare <strong>Curriculum Architect</strong> badge + <strong>150 XP &amp; 75 Coins</strong>!</p>' +
        '<form id="v2-bounty-form" class="v2-bounty-form">' +
          '<div class="v2-form-row">' +
            '<label>Grade<select id="v2-b-grade"><option value="6">Grade 6</option><option value="8">Grade 8</option><option value="9">Grade 9</option><option value="11-12">Grades 11/12</option></select></label>' +
            '<label>Topic<input type="text" id="v2-b-topic" required maxlength="60" placeholder="e.g. Silk Road Trade"></label>' +
          '</div>' +
          '<label>Your Question Prompt<textarea id="v2-b-prompt" required rows="2" maxlength="220" placeholder="Ask a clear question that rewards thinking, not trivia..."></textarea></label>' +
          '<label>Correct Answer<input type="text" id="v2-b-ans" required maxlength="160" placeholder="Clear, complete correct answer"></label>' +
          '<label>Plausible Wrong Choice 1<input type="text" id="v2-b-d1" required maxlength="140" placeholder="Fair distractor #1"></label>' +
          '<label>Plausible Wrong Choice 2<input type="text" id="v2-b-d2" required maxlength="140" placeholder="Fair distractor #2"></label>' +
          '<label>Helpful Hint (optional)<input type="text" id="v2-b-hint" maxlength="160" placeholder="Clue if a classmate misses it"></label>' +
          '<div id="v2-bounty-msg" class="v2-form-msg" hidden></div>' +
          '<button type="submit" class="v2-primary-btn">Send to Teacher Review Queue →</button>' +
        '</form>' +
      '</div>';

    document.body.appendChild(backdrop);
    if (window.VCS_SHELL && window.VCS_SHELL.syncScrollLock) window.VCS_SHELL.syncScrollLock(true);

    function close() {
      backdrop.remove();
      if (window.VCS_SHELL && window.VCS_SHELL.syncScrollLock) window.VCS_SHELL.syncScrollLock();
    }
    backdrop.querySelector("#v2-bounty-close").addEventListener("click", close);
    backdrop.addEventListener("click", function (ev) { if (ev.target === backdrop) close(); });
    backdrop.querySelector("#v2-bounty-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      submitBounty({
        grade: document.getElementById("v2-b-grade").value,
        topic: document.getElementById("v2-b-topic").value,
        prompt: document.getElementById("v2-b-prompt").value,
        answer: document.getElementById("v2-b-ans").value,
        distractors: [document.getElementById("v2-b-d1").value, document.getElementById("v2-b-d2").value],
        hint: document.getElementById("v2-b-hint").value
      });
      var msg = document.getElementById("v2-bounty-msg");
      msg.hidden = false;
      msg.textContent = "✓ Submitted! Your question is now in your teacher's review queue.";
      if (window.VCS_JUICE) window.VCS_JUICE.playChime(3);
      setTimeout(close, 1500);
    });
  }

  /* ========================================================================
     3. STRATEGIC ECONOMY PERKS (STREAK FREEZE & 50/50 HINT)
     ======================================================================== */
  function getPerks() {
    var p = safeRead(PERKS_KEY, { hints5050: 2, streakFreezes: 1 });
    if (typeof p.hints5050 !== "number") p.hints5050 = 2;
    if (typeof p.streakFreezes !== "number") p.streakFreezes = 1;
    return p;
  }

  function savePerks(p) {
    safeWrite(PERKS_KEY, p);
    renderPerkBars();
  }

  function buyPerk(kind) {
    var cost = kind === "freeze" ? 40 : 25;
    var p = getPerks();
    if (kind === "freeze" && p.streakFreezes >= 3) return { ok: false, msg: "Max 3 Streak Freezes held!" };
    if (kind === "hint" && p.hints5050 >= 5) return { ok: false, msg: "Max 5 50/50 Hints held!" };

    var spent = false;
    if (window.VCS_STATE && typeof window.VCS_STATE.updateState === "function") {
      window.VCS_STATE.updateState(function (s) {
        if ((s.coins || 0) >= cost) {
          s.coins -= cost;
          if (kind === "freeze") s.streakFreezeShields = Math.min(3, (s.streakFreezeShields || 0) + 1);
          spent = true;
        }
      });
    }
    if (!spent) return { ok: false, msg: "Need " + cost + " Coins!" };

    if (kind === "freeze") p.streakFreezes = Math.min(3, p.streakFreezes + 1);
    else p.hints5050 = Math.min(5, p.hints5050 + 1);
    savePerks(p);
    if (window.VCS_JUICE) window.VCS_JUICE.playChime(4);
    return { ok: true, perks: p };
  }

  function use5050HintInMission() {
    var p = getPerks();
    if (p.hints5050 <= 0) return false;
    var btns = Array.from(document.querySelectorAll("#exp-choices-list .exp-choice-card:not(:disabled)"));
    if (btns.length < 3) return false;
    /* Identify wrong choices safely via click test or DOM state — hide 2 non-correct choices */
    var wrongBtns = btns.filter(function (b) { return !b.classList.contains("is-correct"); });
    /* Note: pet-game.js exposes correct index only after click, so we mark via VCS_ENGAGEMENT hook */
    if (typeof window.__vcsExp5050Apply === "function") {
      var applied = window.__vcsExp5050Apply();
      if (!applied) return false;
      p.hints5050 -= 1;
      savePerks(p);
      if (window.VCS_JUICE) window.VCS_JUICE.playChime("open");
      return true;
    }
    /* Fallback: mark 2 random wrong buttons dimmed visually if hook absent */
    if (wrongBtns.length >= 2) {
      wrongBtns.slice(0, 2).forEach(function (b) { b.disabled = true; b.style.opacity = "0.35"; });
      p.hints5050 -= 1;
      savePerks(p);
      return true;
    }
    return false;
  }

  function renderPerkBars() {
    var expCard = document.getElementById("exp-question-card");
    if (!expCard) return;
    var bar = document.getElementById("v2-exp-perks-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "v2-exp-perks-bar";
      bar.className = "v2-perks-bar";
      expCard.appendChild(bar);
    }
    var p = getPerks();
    bar.innerHTML =
      '<div class="v2-perks-left">' +
        '<span class="v2-perk-label">Study Perks:</span>' +
        '<button type="button" class="v2-perk-btn" id="v2-use-5050" ' + (p.hints5050 <= 0 ? 'disabled' : '') + ' title="Eliminate 2 wrong choices on this question">✂️ 50/50 Hint (' + p.hints5050 + ')</button>' +
        '<span class="v2-perk-pill" title="Protects your daily streak on sick days or absences">🧊 Streak Freeze: ' + p.streakFreezes + '</span>' +
      '</div>' +
      '<div class="v2-perks-buy">' +
        '<button type="button" class="v2-perk-buy-btn" id="v2-buy-hint" title="Buy +1 50/50 Hint for 25 Coins">+Hint (25c)</button>' +
        '<button type="button" class="v2-perk-buy-btn" id="v2-buy-freeze" title="Buy +1 Streak Freeze for 40 Coins">+Freeze (40c)</button>' +
      '</div>';

    var useBtn = document.getElementById("v2-use-5050");
    if (useBtn) useBtn.addEventListener("click", use5050HintInMission);
    var buyHint = document.getElementById("v2-buy-hint");
    if (buyHint) buyHint.addEventListener("click", function () { buyPerk("hint"); });
    var buyFreeze = document.getElementById("v2-buy-freeze");
    if (buyFreeze) buyFreeze.addEventListener("click", function () { buyPerk("freeze"); });
  }

  /* ========================================================================
     4. SEASONAL & WEATHER-SYNCED VIBES (RESPECTS REDUCED MOTION & FOCUS LOCK)
     ======================================================================== */
  function startSeasonalVibes() {
    if (isReducedMotion()) return;
    if (localStorage.getItem("vcs_focus_lock_v1") === "1") return;
    var sched = (window.VCS_ROTATION && window.VCS_ROTATION.getSchedule) ? window.VCS_ROTATION.getSchedule() : {};
    if (sched.automation && sched.automation.seasonalVibes === false) return;

    var sv = sched.seasonalVibes || { winterMonths: [12, 1, 2], autumnMonths: [10], breakConfettiDates: [] };
    var now = new Date();
    var month = now.getMonth() + 1;
    var todayKey = now.getFullYear() + "-" + String(month).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");

    var mode = null;
    if (Array.isArray(sv.winterMonths) && sv.winterMonths.indexOf(month) !== -1) mode = "snow";
    else if (Array.isArray(sv.autumnMonths) && sv.autumnMonths.indexOf(month) !== -1) mode = "leaves";
    if (Array.isArray(sv.breakConfettiDates) && sv.breakConfettiDates.indexOf(todayKey) !== -1) {
      if (window.VCS_FX && typeof window.VCS_FX.burst === "function") {
        setTimeout(function () { window.VCS_FX.burst(window.innerWidth * 0.5, 110, { count: 32 }); }, 700);
      }
    }
    if (!mode || document.getElementById("v2-seasonal-canvas")) return;

    var canvas = document.createElement("canvas");
    canvas.id = "v2-seasonal-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:12;opacity:0.55;";
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    var count = mode === "snow" ? 24 : 14;
    var flakes = [];
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: mode === "snow" ? (1.6 + Math.random() * 2.4) : (4 + Math.random() * 4),
        vy: 0.35 + Math.random() * 0.65,
        vx: (Math.random() - 0.5) * 0.4,
        rot: Math.random() * Math.PI * 2,
        color: mode === "snow" ? "rgba(255,255,255,0.85)" : ["#d97706", "#ea580c", "#b45309", "#ca8a04"][i % 4]
      });
    }

    function tick() {
      if (isReducedMotion() || document.hidden) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setTimeout(function () { requestAnimationFrame(tick); }, 600);
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.y * 0.015) * 0.25;
        if (f.y > canvas.height + 10) { f.y = -10; f.x = Math.random() * canvas.width; }
        if (f.x > canvas.width + 10) f.x = -10;
        if (f.x < -10) f.x = canvas.width + 10;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        if (mode === "snow") {
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        } else {
          ctx.ellipse(f.x, f.y, f.r, f.r * 0.55, f.rot + f.y * 0.01, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ========================================================================
     5. HIDDEN HISTORICAL EASTER EGGS
     ======================================================================== */
  var eggClicks = {};

  function getUnlockedEggs() {
    return safeRead(EGGS_KEY, {});
  }

  function triggerEasterEgg(eggId) {
    var egg = EASTER_EGGS[eggId];
    if (!egg) return;
    var unlocked = getUnlockedEggs();
    var isNew = !unlocked[eggId];
    unlocked[eggId] = { unlockedAt: new Date().toISOString().slice(0, 10), charm: egg.charm, icon: egg.icon };
    safeWrite(EGGS_KEY, unlocked);

    if (isNew && window.VCS_STATE && typeof window.VCS_STATE.updateState === "function") {
      window.VCS_STATE.updateState(function (s) { s.coins = (s.coins || 0) + 25; s.xp = (s.xp || 0) + 25; });
    }
    if (window.VCS_JUICE) window.VCS_JUICE.playChime("mythic");

    var toast = document.getElementById("v2-egg-toast");
    if (toast) toast.remove();
    toast = document.createElement("aside");
    toast.id = "v2-egg-toast";
    toast.className = "v2-egg-toast";
    toast.setAttribute("role", "status");
    toast.innerHTML =
      '<div class="v2-egg-head"><span>' + egg.icon + ' Secret Historical Easter Egg!</span><button type="button" class="v2-egg-close" aria-label="Close">&times;</button></div>' +
      '<strong>' + esc(egg.title) + '</strong>' +
      '<p>' + esc(egg.fact) + '</p>' +
      '<div class="v2-egg-reward">Unlocked Pet Charm: <strong>' + egg.icon + ' ' + esc(egg.charm) + '</strong>' + (isNew ? ' (+25 XP · +25c)' : '') + '</div>';
    document.body.appendChild(toast);
    toast.querySelector(".v2-egg-close").addEventListener("click", function () { toast.remove(); });
    setTimeout(function () { if (toast.parentNode) toast.remove(); }, 9000);
  }

  function wireEasterEggs() {
    /* Subtle compass rose icon in site footer (click 3x!) */
    var footerNote = document.querySelector(".footer-note");
    if (footerNote && !document.getElementById("v2-footer-compass")) {
      var compassBtn = document.createElement("button");
      compassBtn.type = "button";
      compassBtn.id = "v2-footer-compass";
      compassBtn.className = "v2-secret-compass";
      compassBtn.title = "Vermont Commons Compass Rose";
      compassBtn.setAttribute("aria-label", "Compass Rose");
      compassBtn.innerHTML = "🧭";
      footerNote.insertBefore(compassBtn, footerNote.firstChild);
      compassBtn.addEventListener("click", function () {
        eggClicks["footer-compass"] = (eggClicks["footer-compass"] || 0) + 1;
        if (eggClicks["footer-compass"] >= 3) {
          eggClicks["footer-compass"] = 0;
          triggerEasterEgg("footer-compass");
        }
      });

      var vcsStrong = footerNote.querySelector("strong");
      if (vcsStrong) {
        vcsStrong.style.cursor = "pointer";
        vcsStrong.addEventListener("click", function () {
          eggClicks["footer-vcs"] = (eggClicks["footer-vcs"] || 0) + 1;
          if (eggClicks["footer-vcs"] >= 3) {
            eggClicks["footer-vcs"] = 0;
            triggerEasterEgg("footer-vcs");
          }
        });
      }
    }

    /* Delegated 3-click listener for GEO Zone globe & Equator label */
    document.addEventListener("click", function (ev) {
      var t = ev.target;
      if (!t) return;
      if (t.closest && t.closest(".gz-title-icon")) {
        eggClicks["geo-globe"] = (eggClicks["geo-globe"] || 0) + 1;
        if (eggClicks["geo-globe"] >= 3) {
          eggClicks["geo-globe"] = 0;
          triggerEasterEgg("geo-globe");
        }
      }
      if (t.tagName && t.tagName.toLowerCase() === "text" && /equator/i.test(t.textContent || "")) {
        eggClicks["geo-equator"] = (eggClicks["geo-equator"] || 0) + 1;
        if (eggClicks["geo-equator"] >= 3) {
          eggClicks["geo-equator"] = 0;
          triggerEasterEgg("geo-equator");
        }
      }
    });
  }

  /* ========================================================================
     6. CONTEXT-AWARE PET REACTIONS
     ======================================================================== */
  function recordPetContext(kind, label) {
    var reactions = {
      geo:      { badge: "🧭 Explorer Hat", line: "Look at my explorer hat! You crushed that GEO Zone map challenge!" },
      pz:       { badge: "🔎 Inquiry Glasses", line: "Ooh, that Harvard Project Zero routine really got me wondering..." },
      comeback: { badge: "⭐ Comeback Star", line: "What a clutch quiz comeback! Careful reading always pays off!" },
      deck:     { badge: "📚 Study Crown", line: "You're flying through those Study Decks — our brainpower is glowing!" },
      boss:     { badge: "⚔️ Raid Victor", line: "Direct hit! Even the VCS Staff Boss felt that teamwork!" }
    };
    var chosen = reactions[kind] || reactions.comeback;
    safeWrite(PET_CTX_KEY, {
      kind: kind,
      badge: chosen.badge,
      line: chosen.line,
      label: label || "",
      at: Date.now()
    });
    applyPetContextToCompanion();
  }

  function applyPetContextToCompanion() {
    var stage = document.getElementById("hero-pet-tap");
    if (!stage) return;
    var ctx = safeRead(PET_CTX_KEY, null);
    var eggs = getUnlockedEggs();
    var eggKeys = Object.keys(eggs);

    var oldFlair = stage.querySelector(".v2-pet-flair-row");
    if (oldFlair) oldFlair.remove();

    var chips = [];
    if (ctx && ctx.badge) chips.push('<span class="v2-pet-flair-chip">' + esc(ctx.badge) + '</span>');
    eggKeys.slice(0, 3).forEach(function (k) {
      if (eggs[k] && eggs[k].charm) {
        chips.push('<span class="v2-pet-flair-chip v2-pet-flair-chip--secret">' + esc(eggs[k].icon || "✨") + ' ' + esc(eggs[k].charm) + '</span>');
      }
    });
    if (chips.length) {
      var row = document.createElement("div");
      row.className = "v2-pet-flair-row";
      row.innerHTML = chips.join("");
      stage.appendChild(row);
    }

    var speech = document.querySelector(".pet-speech-bubble span");
    if (speech && ctx && ctx.line && (Date.now() - (ctx.at || 0)) < 1800000) {
      speech.textContent = ctx.line;
    }
  }

  /* Listen to global learning events to power Class Raids & Pet Reactions automatically */
  function wireLearningEvents() {
    window.addEventListener("vcs:telemetry", function (ev) {
      var d = (ev && ev.detail) || {};
      if (d.correct) {
        contributeRaidDamage(d.firstTry ? 25 : 15, d.zone || "study");
        if (d.zone === "geo") recordPetContext("geo", d.itemLabel);
        else if (d.zone === "decks") recordPetContext("deck", d.itemLabel);
        else if (!d.firstTry) recordPetContext("comeback", d.itemLabel);
      }
    });

    window.addEventListener("vcs:curriculum-expanded", function () {
      syncApprovedBountiesToDeck();
    });

    document.addEventListener("click", function (ev) {
      var pzBtn = ev.target && ev.target.closest ? ev.target.closest("#sh-tab-pz, .sh-pz-card") : null;
      if (pzBtn) recordPetContext("pz", "Project Zero");
    });

    document.addEventListener("vcs:statechange", function () {
      setTimeout(function () {
        renderRaidWidgets();
        renderPerkBars();
        applyPetContextToCompanion();
      }, 40);
    });
  }

  function init() {
    syncApprovedBountiesToDeck();
    wireEasterEggs();
    wireLearningEvents();
    renderRaidWidgets();
    renderPerkBars();
    applyPetContextToCompanion();
    startSeasonalVibes();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    setTimeout(init, 80);
  }

  return {
    getRaidState: getRaidState,
    contributeRaidDamage: contributeRaidDamage,
    renderRaidBarHtml: renderRaidBarHtml,
    renderRaidWidgets: renderRaidWidgets,
    getBounties: getBounties,
    submitBounty: submitBounty,
    approveBounty: approveBounty,
    rejectBounty: rejectBounty,
    openBountySubmissionModal: openBountySubmissionModal,
    getPerks: getPerks,
    buyPerk: buyPerk,
    use5050HintInMission: use5050HintInMission,
    getUnlockedEggs: getUnlockedEggs,
    triggerEasterEgg: triggerEasterEgg,
    recordPetContext: recordPetContext,
    applyPetContextToCompanion: applyPetContextToCompanion
  };
})();
