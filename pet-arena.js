/* ==========================================================================
   VCS PET ARENA — OPERANT CONDITIONING VISUAL ENGAGEMENT ENGINE (Prompt 26)
   Dedicated modular module (`window.VCS_PET_ARENA`) integrating non-destructively
   with index.html (Skills Hub) and pets.html (Pet Arena, My Farm & EXP Zone).

   Guardrails enforced:
   - Single versioned localStorage key (`vcs_pet_arena_v2`) in try/catch with
     strict default fallback; never overwrites existing VCS_STATE Coins or XP.
   - `locks` flags prevent spam-click double charges, stacked modals & corruption.
   - Pre-deduction Coin balance checks guarantee Coins never drop below 0.
   - Central timer registry clears all setInterval/setTimeout IDs cleanly.
   - Particle DOM cap + animationend + fallback timeout removal prevent DOM bloat.
   - Full null-guarding on all DOM queries and clean scroll restoration on modals.
   ========================================================================== */
window.VCS_PET_ARENA = (function () {
  "use strict";

  var STORAGE_KEY = "vcs_pet_arena_v2";
  var FLASH_DURATION_MS = 5 * 60 * 1000; // 5-minute rotating Flash Shop
  var SHAKE_COOLDOWN_MS = 15 * 1000;     // 15-second Shake Tree cooldown
  var PHANTOM_DELAY_MS = 45 * 1000;      // 45-second subtle reading nudge
  var MAX_DOM_PARTICLES = 60;

  /* Strict spam-click & race-condition locks (Part 1.4) */
  var locks = {
    egg: false,
    wheel: false,
    tree: false,
    feed: false,
    convert: false,
    flash: false,
    modalOpen: false
  };

  /* Central timer registry for zero memory leaks (Part 1.5) */
  var intervals = {};
  var timeouts = {};
  var activeParticleCount = 0;
  var activeModalEl = null;
  var activeConfirmEl = null;
  var shamingShownThisVisit = false;
  var petTapCount = 0;
  var speechIdx = 0;
  var lastRenderStamp = 0;

  /* ------------------------------------------------------------------------
     INLINE SVG ASSETS (Zero external image dependencies, ChromeOS safe)
     ------------------------------------------------------------------------ */
  var SVGS = {
    coin: '<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#fbbf24" stroke="#92400e" stroke-width="1.6"/><path d="M10 4.5L11.5 7.8L15 8.2L12.3 10.6L13 14.2L10 12.4L7 14.2L7.7 10.6L5 8.2L8.5 7.8Z" fill="#78350f"/></svg>',
    shard: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><polygon points="10,1.5 17,8 10,18.5 3,8" fill="#a855f7" stroke="#4c1d95" stroke-width="1.5"/><polygon points="10,1.5 14,8 10,18.5 6,8" fill="#e9d5ff" opacity="0.72"/></svg>',
    flame: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10.5 2C10.5 2 15.5 6.4 15.5 11.4C15.5 14.8 13.1 17.5 10 17.5C6.9 17.5 4.5 14.8 4.5 11.4C4.5 8.8 6.1 6.7 7.6 5.4C7.4 7.1 8.3 8.1 9.1 8.4C8.4 6.1 9.4 3.7 10.5 2Z" fill="#f97316" stroke="#9a3412" stroke-width="1.2"/><path d="M10 9.6C11.4 11 12.2 12.5 12.2 14C12.2 15.4 11.2 16.4 10 16.4C8.8 16.4 7.8 15.4 7.8 14C7.8 12.5 8.6 11 10 9.6Z" fill="#fde047"/></svg>',
    flameRisk: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10.5 2C10.5 2 15.5 6.4 15.5 11.4C15.5 14.8 13.1 17.5 10 17.5C6.9 17.5 4.5 14.8 4.5 11.4C4.5 8.8 6.1 6.7 7.6 5.4Z" fill="#94a3b8" stroke="#dc2626" stroke-width="1.5"/><path d="M8 7L11 11L9 14L12 17" stroke="#dc2626" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    raincloud: '<svg class="pa-raincloud" viewBox="0 0 88 54" width="76" height="46" aria-hidden="true">' +
      '<path d="M22 30 H66 A12 12 0 0 0 65 8 A16 16 0 0 0 34 7 A12 12 0 0 0 22 30 Z" fill="#64748b" stroke="#334155" stroke-width="2"/>' +
      '<line class="pa-raindrop" x1="28" y1="33" x2="25" y2="43" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>' +
      '<line class="pa-raindrop pa-raindrop--2" x1="44" y1="33" x2="41" y2="43" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>' +
      '<line class="pa-raindrop pa-raindrop--3" x1="60" y1="33" x2="57" y2="43" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>' +
    '</svg>',
    crate: '<svg viewBox="0 0 96 96" width="88" height="88" aria-hidden="true">' +
      '<path d="M48 10 C28 10 18 40 20 62 C22 80 34 88 48 88 C62 88 74 80 76 62 C78 40 68 10 48 10 Z" fill="#fef3c7" stroke="#78350f" stroke-width="3"/>' +
      '<path d="M22 50 Q48 64 74 50" fill="none" stroke="#d97706" stroke-width="4"/>' +
      '<polygon points="48,26 52,38 64,40 54,48 57,60 48,53 39,60 42,48 32,40 44,38" fill="#a855f7" stroke="#4c1d95" stroke-width="1.6"/>' +
    '</svg>',
    tree: '<svg viewBox="0 0 40 40" width="22" height="22" aria-hidden="true"><rect x="17" y="24" width="6" height="12" rx="2" fill="#78350f"/><circle cx="14" cy="19" r="8" fill="#16a34a"/><circle cx="26" cy="19" r="8" fill="#22c55e"/><circle cx="20" cy="12" r="9" fill="#ea580c" opacity="0.88"/></svg>',
    sparkle: '<svg viewBox="0 0 18 18" width="13" height="13" aria-hidden="true" style="vertical-align:-0.15em;flex-shrink:0;"><path d="M9 1.2L10.9 6.6L16.5 9L10.9 11.4L9 16.8L7.1 11.4L1.5 9L7.1 6.6Z" fill="#d97706" stroke="#9a3412" stroke-width="0.9" stroke-linejoin="round"/></svg>'
  };

  /* Rotating Shop exclusive cosmetics (5-minute refresh cycle) */
  var FLASH_ITEMS = [
    { id: "flash-maple-aura",    name: "Amber Sugarbush Halo",   coins: 35, shards: 5, tag: "Featured Rotation", desc: "Warm autumn ember shimmer for your companion." },
    { id: "flash-champlain-gem", name: "Lake Champlain Prism",   coins: 40, shards: 6, tag: "Featured Rotation", desc: "Shimmering deep-teal crystal crest badge." },
    { id: "flash-quill-charm",   name: "Gilded Scholar Charm",   coins: 30, shards: 4, tag: "Featured Rotation", desc: "Sparkling golden feather emblem for your profile." },
    { id: "flash-aurora-cape",   name: "Green Mtn Aurora Wrap",  coins: 45, shards: 7, tag: "Featured Rotation", desc: "Rare northern-lights gleam from Mount Mansfield." },
    { id: "flash-lantern-glow",  name: "Firefly Lantern Charm",  coins: 32, shards: 5, tag: "Featured Rotation", desc: "Cozy glowing twilight lantern companion flair." }
  ];

  /* Mystery Supply Chest Reward Table (Blue = Common, Purple = Rare, Gold = Legendary) */
  var CRATE_LOOT = {
    common: [
      { id: "cr-berry-pack", name: "Sunberry Treat Pouch", desc: "+15 Coins & +2 Star Shards!", coins: 15, shards: 2 },
      { id: "cr-clover-pin", name: "Vermont Clover Pin",   desc: "+18 Coins & +2 Star Shards!", coins: 18, shards: 2 },
      { id: "cr-oak-scroll", name: "Archivist Scroll Charm", desc: "+12 Coins & +3 Star Shards!", coins: 12, shards: 3 }
    ],
    rare: [
      { id: "cr-sapphire-compass", name: "Sapphire Compass Relic", desc: "+35 Coins & +4 Star Shards!", coins: 35, shards: 4 },
      { id: "cr-prism-lantern",    name: "Twilight Prism Lantern", desc: "+40 Coins & +4 Star Shards!", coins: 40, shards: 4 }
    ],
    legendary: [
      { id: "cr-starlight-crown",  name: "Starlight Summit Crown", desc: "LEGENDARY BONUS! +85 Coins & +8 Star Shards!", coins: 85, shards: 8 },
      { id: "cr-golden-quill-orb", name: "Golden Commons Orb",     desc: "LEGENDARY BONUS! +95 Coins & +9 Star Shards!", coins: 95, shards: 9 }
    ]
  };

  /* Shake Tree randomized micro-rewards */
  var TREE_DROPS = [
    { kind: "coins",  coins: 2, shards: 0, text: "Shook loose +2 Shiny Coins from the maple branches!" },
    { kind: "coins",  coins: 3, shards: 1, text: "Lucky branch! +3 Coins & +1 Star Shard dropped!" },
    { kind: "treat",  coins: 0, shards: 1, text: "Found a Sweet Maple Treat (+10% Happiness & +1 Shard)!" },
    { kind: "quote",  coins: 1, shards: 0, text: "A squirrel cheered you on! (+1 Coin & a funny pet quote)" },
    { kind: "shards", coins: 0, shards: 2, text: "Sparkling amber sap! +2 Star Shards fell from the tree!" }
  ];

  var TREE_QUOTES = [
    "\"If we master one more skill, I promise to share my maple syrup!\"",
    "\"Did you know? Careful readers spot fallacies twice as fast!\"",
    "\"Shake again in 15s—I think I saw a golden acorn up there!\""
  ];

  /* ------------------------------------------------------------------------
     1. TIMER MANAGEMENT & SAFE STATE PERSISTENCE (`vcs_pet_arena_v2`)
     ------------------------------------------------------------------------ */
  function setManagedInterval(key, fn, ms) {
    if (intervals[key]) clearInterval(intervals[key]);
    intervals[key] = setInterval(fn, ms);
    return intervals[key];
  }

  function clearManagedInterval(key) {
    if (intervals[key]) {
      clearInterval(intervals[key]);
      delete intervals[key];
    }
  }

  function setManagedTimeout(key, fn, ms) {
    if (timeouts[key]) clearTimeout(timeouts[key]);
    timeouts[key] = setTimeout(function () {
      delete timeouts[key];
      fn();
    }, ms);
    return timeouts[key];
  }

  function clearAllTimers() {
    Object.keys(intervals).forEach(function (k) { clearInterval(intervals[k]); delete intervals[k]; });
    Object.keys(timeouts).forEach(function (k) { clearTimeout(timeouts[k]); delete timeouts[k]; });
  }

  function getLocalDateKey() {
    if (window.VCS_STATE && typeof window.VCS_STATE.getLocalDateKey === "function") {
      return window.VCS_STATE.getLocalDateKey(0);
    }
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function getCurrentLevelSafe() {
    if (!window.VCS_STATE) return 1;
    try {
      var st = window.VCS_STATE.getState();
      return window.VCS_STATE.getExplorerProgress(st).level || 1;
    } catch (e) {
      return 1;
    }
  }

  function createDefaultArenaState() {
    var now = Date.now();
    return {
      version: 2,
      shards: 3,
      bondClicks: 0,
      lastCareAt: now,
      streakDays: 1,
      lastStreakDate: getLocalDateKey(),
      shakeCooldownUntil: 0,
      spinDate: "",
      freeSpinUsedToday: false,
      evolutionSteps: 3,   // Endowed Progress: pre-filled at 75% (3/4 steps to evolve!)
      evolutionStage: 1,
      flashItemIdx: 0,
      flashExpiresAt: now + FLASH_DURATION_MS,
      ownedFlashItems: [],
      ownedCrateItems: [],
      phantomUnread: 0,
      unclaimedRewards: 1,
      lastCelebratedLevel: getCurrentLevelSafe(),
      showNextActionBanner: false,
      lastTreeMsg: ""
    };
  }

  function loadArenaState() {
    var fallback = createDefaultArenaState();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return fallback;
      var merged = Object.assign({}, fallback, parsed);
      merged.version = 2;
      merged.shards = Math.max(0, Number(merged.shards) || 0);
      merged.bondClicks = Math.max(0, Number(merged.bondClicks) || 0);
      merged.lastCareAt = typeof merged.lastCareAt === "number" && merged.lastCareAt > 0 ? merged.lastCareAt : fallback.lastCareAt;
      merged.streakDays = Math.max(1, Number(merged.streakDays) || 1);
      merged.evolutionSteps = Math.max(0, Math.min(4, Number(merged.evolutionSteps)));
      if (isNaN(merged.evolutionSteps)) merged.evolutionSteps = 3;
      merged.evolutionStage = Math.max(1, Number(merged.evolutionStage) || 1);
      merged.ownedFlashItems = Array.isArray(merged.ownedFlashItems) ? merged.ownedFlashItems : [];
      merged.ownedCrateItems = Array.isArray(merged.ownedCrateItems) ? merged.ownedCrateItems : [];
      merged.phantomUnread = Math.max(0, Number(merged.phantomUnread) || 0);
      merged.unclaimedRewards = Math.max(0, Number(merged.unclaimedRewards) || 0);
      if (typeof merged.flashExpiresAt !== "number" || merged.flashExpiresAt <= Date.now()) {
        merged.flashItemIdx = (Number(merged.flashItemIdx) + 1) % FLASH_ITEMS.length;
        merged.flashExpiresAt = Date.now() + FLASH_DURATION_MS;
      }
      if (merged.spinDate !== getLocalDateKey()) {
        merged.spinDate = getLocalDateKey();
        merged.freeSpinUsedToday = false;
      }
      return merged;
    } catch (e) {
      return fallback;
    }
  }

  function saveArenaState(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) { /* ignore quota or private mode */ }
  }

  function updateArenaState(mutator) {
    var cur = loadArenaState();
    try {
      if (typeof mutator === "function") mutator(cur);
    } catch (e) { /* keep safe state */ }
    saveArenaState(cur);
    return cur;
  }

  /* Safe atomic Coin deduction & grant — NEVER touches XP or allows < 0 Coins */
  function getCoins() {
    if (!window.VCS_STATE) return 0;
    try { return Math.max(0, Number(window.VCS_STATE.getState().coins) || 0); } catch (e) { return 0; }
  }

  function spendCoinsSafely(cost) {
    if (!window.VCS_STATE || typeof cost !== "number" || cost <= 0) return false;
    var curCoins = getCoins();
    if (curCoins < cost) return false;
    var ok = false;
    window.VCS_STATE.updateState(function (s) {
      var bal = Number(s.coins) || 0;
      if (bal >= cost) {
        s.coins = Math.max(0, bal - cost);
        ok = true;
      }
    });
    return ok;
  }

  function addCoinsSafely(amount) {
    if (!window.VCS_STATE || typeof amount !== "number" || amount <= 0) return;
    window.VCS_STATE.updateState(function (s) {
      s.coins = Math.max(0, (Number(s.coins) || 0) + Math.round(amount));
    });
  }

  function isQuietMotion() {
    if (window.VCS_JUICE && typeof window.VCS_JUICE.isQuietMotion === "function") {
      return window.VCS_JUICE.isQuietMotion();
    }
    try {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { return false; }
  }

  function escapeHtml(str) {
    if (window.VCS_SHELL && typeof window.VCS_SHELL.escapeHtml === "function") {
      return window.VCS_SHELL.escapeHtml(str);
    }
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getPetInfo() {
    if (!window.VCS_STATE) return { name: "Lumi", species: "lumifox", care: { hunger: 85, clean: 90, happiness: 90 }, scholarMode: false };
    var st = window.VCS_STATE.getState();
    var pet = window.VCS_STATE.getActivePet(st);
    return {
      name: (pet && pet.name) || "Lumi",
      species: (pet && pet.species) || "lumifox",
      rarity: (pet && pet.rarity) || "common",
      care: (pet && pet.care) || { hunger: 85, clean: 90, happiness: 90 },
      scholarMode: Boolean(st && st.scholarMode),
      state: st
    };
  }

  /* ------------------------------------------------------------------------
     2. MOOD STATES (4 TIERS) & STREAK DECAY CALCULATION (PART 4)
     ------------------------------------------------------------------------ */
  function computePetMood(pa, petInfo) {
    var hrs = Math.max(0, (Date.now() - (pa.lastCareAt || Date.now())) / 3600000);
    var care = (petInfo && petInfo.care) || { hunger: 85, happiness: 90 };
    if (hrs >= 20 || care.hunger < 38 || care.happiness < 35) {
      return { id: "neglected", label: "Neglected", hint: "Shivering under a raincloud — Feed or pass a Quick Check!", sad: true };
    }
    if (hrs >= 14 || care.hunger < 58 || care.happiness < 55) {
      return { id: "bored", label: "Bored", hint: "Looking slumped — tap Feed or pass a Quick Check to cheer up!", sad: true };
    }
    if (hrs >= 6) {
      return { id: "content", label: "Content", hint: "Feeling calm — tap your pet or pass a check to reach Ecstatic!", sad: false };
    }
    return { id: "ecstatic", label: "Ecstatic", hint: "Glowing and energized from recent care & learning!", sad: false };
  }

  function computeStreakRisk(pa) {
    var elapsedMs = Math.max(0, Date.now() - (pa.lastCareAt || Date.now()));
    var eighteenHrs = 18 * 3600 * 1000;
    var twentyFourHrs = 24 * 3600 * 1000;
    if (elapsedMs >= eighteenHrs) {
      var remMs = Math.max(0, twentyFourHrs - elapsedMs);
      var hrs = Math.floor(remMs / 3600000);
      var mins = Math.floor((remMs % 3600000) / 60000);
      return { atRisk: true, label: "Streak at risk! " + hrs + "h " + mins + "m left" };
    }
    return { atRisk: false, label: pa.streakDays + "-Day Care Streak" };
  }

  function recordCareTouch(isRecovery) {
    var today = getLocalDateKey();
    var updated = updateArenaState(function (pa) {
      pa.lastCareAt = Date.now();
      if (pa.lastStreakDate !== today) {
        pa.streakDays = (pa.streakDays || 1) + 1;
        pa.lastStreakDate = today;
      }
      if (pa.evolutionSteps < 4) {
        pa.evolutionSteps += 1;
        if (pa.evolutionSteps >= 4) {
          pa.evolutionStage = (pa.evolutionStage || 1) + 1;
          pa.evolutionSteps = 3; // Re-endow next milestone at 75%!
          pa.shards = (pa.shards || 0) + 3;
        }
      }
    });
    if (isRecovery) {
      var stage = document.getElementById("hero-pet-tap");
      if (stage && !isQuietMotion()) {
        stage.classList.remove("pa-recovery-flash");
        void stage.offsetWidth;
        stage.classList.add("pa-recovery-flash");
      }
    }
    return updated;
  }

  /* ------------------------------------------------------------------------
     3. PARTICLE ENGINE WITH STRICT CAP & AUTO-CLEANUP (PART 1.5 & 2.1)
     ------------------------------------------------------------------------ */
  function attachAutoCleanup(el, fallbackMs) {
    activeParticleCount += 1;
    var cleaned = false;
    function removeNow() {
      if (cleaned) return;
      cleaned = true;
      activeParticleCount = Math.max(0, activeParticleCount - 1);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    }
    el.addEventListener("animationend", removeNow, { once: true });
    setTimeout(removeNow, fallbackMs || 1200);
  }

  function spawnTapParticles(x, y, isCrit) {
    if (isQuietMotion() || !document.body) return;
    var count = isCrit ? 9 : 5;
    var symbols = isCrit ? ["♥", "★", "★", "✨"] : ["♥", "★", "♥"];
    var colors = ["#e11d48", "#f59e0b", "#a855f7", "#16a34a"];
    for (var i = 0; i < count; i++) {
      if (activeParticleCount >= MAX_DOM_PARTICLES) break;
      var p = document.createElement("span");
      p.className = "pa-particle";
      p.setAttribute("aria-hidden", "true");
      p.textContent = symbols[i % symbols.length];
      p.style.left = x + "px";
      p.style.top = y + "px";
      p.style.color = colors[i % colors.length];
      p.style.fontSize = (isCrit ? 15 + (i % 3) * 3 : 13 + (i % 2) * 3) + "px";
      var dx = Math.round((Math.random() - 0.5) * (isCrit ? 120 : 76));
      var dy = -Math.round(45 + Math.random() * (isCrit ? 70 : 48));
      p.style.setProperty("--pa-dx", dx + "px");
      p.style.setProperty("--pa-dy", dy + "px");
      p.style.setProperty("--pa-dur", (650 + Math.round(Math.random() * 240)) + "ms");
      document.body.appendChild(p);
      attachAutoCleanup(p, 1050);
    }
  }

  function spawnFloatingBond(x, y, text) {
    if (!document.body || activeParticleCount >= MAX_DOM_PARTICLES) return;
    var el = document.createElement("div");
    el.className = "pa-float-bond";
    el.setAttribute("aria-hidden", "true");
    el.textContent = text || "+1 Bond";
    el.style.left = x + "px";
    el.style.top = (y - 14) + "px";
    document.body.appendChild(el);
    attachAutoCleanup(el, 1100);
  }

  function spawnConfettiBurst(originEl, count) {
    if (isQuietMotion() || !document.body) return;
    var cx = window.innerWidth * 0.5;
    var cy = window.innerHeight * 0.42;
    if (originEl && typeof originEl.getBoundingClientRect === "function") {
      var r = originEl.getBoundingClientRect();
      if (r.width > 0) {
        cx = r.left + r.width * 0.5;
        cy = r.top + r.height * 0.5;
      }
    }
    var colors = ["#f59e0b", "#16a34a", "#a855f7", "#e11d48", "#38bdf8", "#fde047"];
    var total = Math.min(count || 24, Math.max(0, MAX_DOM_PARTICLES - activeParticleCount));
    for (var i = 0; i < total; i++) {
      var c = document.createElement("span");
      c.className = "pa-confetti";
      c.setAttribute("aria-hidden", "true");
      c.style.left = cx + "px";
      c.style.top = cy + "px";
      c.style.background = colors[i % colors.length];
      var ang = (Math.PI * 2 * i) / Math.max(1, total) + (Math.random() - 0.5) * 0.4;
      var dist = 70 + Math.random() * 145;
      c.style.setProperty("--pa-dx", Math.round(Math.cos(ang) * dist) + "px");
      c.style.setProperty("--pa-dy", Math.round(Math.sin(ang) * dist - 20) + "px");
      c.style.setProperty("--pa-rot", Math.round((Math.random() - 0.5) * 720) + "deg");
      c.style.setProperty("--pa-dur", (820 + Math.round(Math.random() * 380)) + "ms");
      document.body.appendChild(c);
      attachAutoCleanup(c, 1450);
    }
  }

  /* Golden Coins Flying from Quick Check / EXP Card to Top-Nav Coin Counter (Part 2.1) */
  function launchFlyingCoins(sourceEl, count) {
    if (!document.body) return;
    var targetEl = document.getElementById("vcs-header-coins") || document.getElementById("vcs-nav-third-tab");
    if (!targetEl) return;

    function pulseTarget() {
      targetEl.classList.remove("pa-coin-pulse");
      void targetEl.offsetWidth;
      targetEl.classList.add("pa-coin-pulse");
      setTimeout(function () { targetEl.classList.remove("pa-coin-pulse"); }, 460);
    }

    if (isQuietMotion()) {
      pulseTarget();
      return;
    }

    var tRect = targetEl.getBoundingClientRect();
    var tx = tRect.left + tRect.width * 0.5;
    var ty = tRect.top + tRect.height * 0.5;
    var sx = window.innerWidth * 0.5;
    var sy = window.innerHeight * 0.55;
    if (sourceEl && typeof sourceEl.getBoundingClientRect === "function") {
      var sRect = sourceEl.getBoundingClientRect();
      if (sRect.width > 0) {
        sx = sRect.left + sRect.width * 0.5;
        sy = sRect.top + sRect.height * 0.5;
      }
    }

    var n = Math.min(count || 7, 10);
    for (var i = 0; i < n; i++) {
      (function (idx) {
        setTimeout(function () {
          if (activeParticleCount >= MAX_DOM_PARTICLES) return;
          var coin = document.createElement("span");
          coin.className = "pa-fly-coin";
          coin.setAttribute("aria-hidden", "true");
          coin.innerHTML = SVGS.coin;
          var jitterX = (Math.random() - 0.5) * 34;
          var jitterY = (Math.random() - 0.5) * 20;
          coin.style.left = (sx + jitterX) + "px";
          coin.style.top = (sy + jitterY) + "px";
          coin.style.setProperty("--pa-tx", Math.round(tx - (sx + jitterX)) + "px");
          coin.style.setProperty("--pa-ty", Math.round(ty - (sy + jitterY)) + "px");
          var dur = 640 + idx * 45;
          coin.style.setProperty("--pa-dur", dur + "ms");
          document.body.appendChild(coin);
          attachAutoCleanup(coin, dur + 200);
          if (idx === n - 1) setTimeout(pulseTarget, dur - 80);
        }, idx * 60);
      })(i);
    }
  }

  /* ------------------------------------------------------------------------
     4. MODAL LIFECYCLE (CLEAN SCROLL RESTORE, ZERO MODAL STACKING)
     ------------------------------------------------------------------------ */
  function closeActiveModal() {
    if (activeModalEl && activeModalEl.parentNode) {
      activeModalEl.parentNode.removeChild(activeModalEl);
    }
    activeModalEl = null;
    locks.modalOpen = false;
    locks.egg = false;
    locks.wheel = false;
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock();
    } else if (!activeConfirmEl && document.body) {
      document.body.style.overflow = "";
    }
    if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.onModalClosed === "function") {
      window.VCS_NOTIFY.onModalClosed("pa-modal");
    }
  }

  function closeConfirmModal() {
    if (activeConfirmEl && activeConfirmEl.parentNode) {
      activeConfirmEl.parentNode.removeChild(activeConfirmEl);
    }
    activeConfirmEl = null;
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock();
    } else if (!activeModalEl && document.body) {
      document.body.style.overflow = "";
    }
    if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.onModalClosed === "function") {
      window.VCS_NOTIFY.onModalClosed("pa-confirm");
    }
  }

  function openModal(html, opts) {
    var o = opts || {};
    if (o.isConfirm) {
      closeConfirmModal();
    } else {
      if (locks.modalOpen && !o.replace) return null;
      closeActiveModal();
      locks.modalOpen = true;
    }

    var backdrop = document.createElement("div");
    backdrop.className = "pa-modal-backdrop" + (o.isConfirm ? " pa-modal-backdrop--confirm" : "");
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.innerHTML =
      '<div class="pa-modal ' + (o.modalClass || "") + '">' +
        (o.hideCloseX ? '' : '<button type="button" class="pa-modal-close" aria-label="Close modal">&times;</button>') +
        html +
      '</div>';

    var closer = o.isConfirm ? closeConfirmModal : closeActiveModal;
    var xBtn = backdrop.querySelector(".pa-modal-close");
    if (xBtn) xBtn.addEventListener("click", closer);
    backdrop.addEventListener("click", function (ev) {
      if (ev.target === backdrop && !o.blockBackdropClose) closer();
    });

    document.body.appendChild(backdrop);
    if (window.VCS_SHELL && typeof window.VCS_SHELL.syncScrollLock === "function") {
      window.VCS_SHELL.syncScrollLock(true);
    } else if (document.body) {
      document.body.style.overflow = "hidden";
    }
    if (o.isConfirm) activeConfirmEl = backdrop;
    else activeModalEl = backdrop;
    return backdrop;
  }

  /* ------------------------------------------------------------------------
     5. ZERO-FRICTION NEXT-ACTION JUMP (PART 5.1)
     ------------------------------------------------------------------------ */
  function jumpToNextQuickCheck() {
    closeConfirmModal();
    closeActiveModal();
    if (window.VCS_SKILLS_BRIDGE && typeof window.VCS_SKILLS_BRIDGE.openNextSkill === "function") {
      window.VCS_SKILLS_BRIDGE.openNextSkill();
      return;
    }
    window.location.href = "index.html?jump=next";
  }

  /* ------------------------------------------------------------------------
     6. MYSTERY SUPPLY CHEST 2.5s CHOREOGRAPHED REVEAL (PART 2.2)
     ------------------------------------------------------------------------ */
  function openMysteryCrate(payWithShards) {
    if (locks.egg || locks.modalOpen) return;
    var costCoins = 30;
    var costShards = 5;
    var pa = loadArenaState();

    if (payWithShards) {
      if ((pa.shards || 0) < costShards) {
        var needShards = costShards - (pa.shards || 0);
        openLowCoinsPrompt("Need " + needShards + " more Star " + (needShards === 1 ? "Shard" : "Shards") + " to open a Mystery Supply Chest!");
        return;
      }
      updateArenaState(function (s) { s.shards = Math.max(0, (s.shards || 0) - costShards); });
    } else {
      if (!spendCoinsSafely(costCoins)) {
        var needCoins = Math.max(1, costCoins - getCoins());
        openLowCoinsPrompt("Need " + needCoins + " more " + (needCoins === 1 ? "Coin" : "Coins") + " to open a Mystery Supply Chest!");
        return;
      }
    }

    locks.egg = true;
    var roll = Math.random();
    var rarity = roll < 0.12 ? "legendary" : roll < 0.45 ? "rare" : "common";
    var pool = CRATE_LOOT[rarity];
    var prize = pool[Math.floor(Math.random() * pool.length)];
    var rarityMeta = {
      common:    { label: "COMMON",    color: "#60a5fa", beam: "is-common" },
      rare:      { label: "RARE",      color: "#c084fc", beam: "is-rare" },
      legendary: { label: "LEGENDARY", color: "#fde047", beam: "is-legendary" }
    }[rarity];

    var dlg = openModal(
      '<div style="font-size:0.74rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#64748b;">Mystery Supply Chest</div>' +
      '<h2 id="pa-crate-title" style="margin:0.2rem 0 0;font-size:1.3rem;">Opening Mystery Supply Chest...</h2>' +
      '<div class="pa-crate-stage" id="pa-crate-stage">' +
        '<div class="pa-crate-beams ' + rarityMeta.beam + '" id="pa-crate-beams"></div>' +
        '<div class="pa-crate-icon pa-egg-shake-1" id="pa-crate-icon">' + SVGS.crate + '</div>' +
        '<div class="pa-reveal-flash" id="pa-reveal-flash"></div>' +
      '</div>' +
      '<div id="pa-crate-actions" style="min-height:54px;display:flex;flex-direction:column;align-items:center;gap:0.35rem;">' +
        '<span style="font-size:0.82rem;color:#4b5550;font-weight:600;">Building energy...</span>' +
      '</div>',
      { blockBackdropClose: true, hideCloseX: true }
    );
    if (!dlg) { locks.egg = false; return; }

    var iconEl = dlg.querySelector("#pa-crate-icon");
    var beamsEl = dlg.querySelector("#pa-crate-beams");
    var flashEl = dlg.querySelector("#pa-reveal-flash");
    var stageEl = dlg.querySelector("#pa-crate-stage");
    var titleEl = dlg.querySelector("#pa-crate-title");
    var actsEl = dlg.querySelector("#pa-crate-actions");

    var finishReveal = function () {
      if (!activeModalEl) { locks.egg = false; return; }
      addCoinsSafely(prize.coins);
      updateArenaState(function (s) {
        s.shards = (s.shards || 0) + prize.shards;
        if (s.ownedCrateItems.indexOf(prize.id) === -1) s.ownedCrateItems.push(prize.id);
        s.unclaimedRewards = 0;
      });
      if (window.VCS_JUICE) window.VCS_JUICE.playChime(rarity === "legendary" ? "mythic" : "hatch");
      spawnConfettiBurst(stageEl, rarity === "legendary" ? 34 : 22);

      if (titleEl) titleEl.textContent = rarityMeta.label + " REVEAL!";
      if (iconEl) {
        iconEl.className = "pa-reveal-pop";
        iconEl.innerHTML =
          '<div style="display:inline-block;padding:0.2rem 0.65rem;border-radius:999px;background:' + rarityMeta.color + ';color:#111827;font-size:0.72rem;font-weight:900;margin-bottom:0.45rem;">★ ' + rarityMeta.label + '</div>' +
          '<div style="font-size:1.35rem;font-weight:800;margin-bottom:0.25rem;">' + escapeHtml(prize.name) + '</div>' +
          '<div style="font-size:0.9rem;color:#fef3c7;font-weight:700;">' + escapeHtml(prize.desc) + '</div>';
      }
      if (actsEl) {
        actsEl.innerHTML =
          '<button type="button" class="pa-cta-primary pa-cta-gold" id="pa-crate-claim">Claim &amp; Continue</button>';
        actsEl.querySelector("#pa-crate-claim").addEventListener("click", function () {
          closeActiveModal();
          renderEngagementDeck();
        });
      }
      locks.egg = false;
    };

    if (isQuietMotion()) {
      if (beamsEl) beamsEl.classList.add("is-active");
      setManagedTimeout("crateReveal", finishReveal, 250);
      return;
    }

    /* 2.5-second choreographed suspense sequence */
    if (window.VCS_JUICE) window.VCS_JUICE.playChime("crack", { step: 1 });
    setManagedTimeout("crateStep1", function () {
      if (iconEl) iconEl.className = "pa-crate-icon pa-egg-shake-2";
      if (beamsEl) beamsEl.classList.add("is-active");
      if (window.VCS_JUICE) window.VCS_JUICE.playChime("crack", { step: 2 });
    }, 650);

    setManagedTimeout("crateStep2", function () {
      if (iconEl) iconEl.className = "pa-crate-icon pa-egg-shake-3";
      if (window.VCS_JUICE) window.VCS_JUICE.playChime("crack", { step: 3 });
    }, 1300);

    setManagedTimeout("crateFlash", function () {
      if (flashEl) flashEl.classList.add("is-flashing");
    }, 1820);

    setManagedTimeout("crateDone", finishReveal, 2250);
  }

  /* ------------------------------------------------------------------------
     7. DAILY FORAGING CIRCULAR SPIN WHEEL (EXACT ANGLE MATH + TICKS + LOCK)
     ------------------------------------------------------------------------ */
  function openForageSpinModal() {
    if (locks.wheel || locks.modalOpen) return;
    var pa = loadArenaState();
    var isFree = !pa.freeSpinUsedToday;
    var costCoins = 15;

    var WHEEL_SLICES = [
      { id: "c1",  tier: "common",    label: "+8 Coins",    shortLabel: "+8c",        coins: 8,  shards: 0, fill: "#0f766e" },
      { id: "c2",  tier: "common",    label: "+1 Shard",    shortLabel: "+1★",        coins: 0,  shards: 1, fill: "#2563eb" },
      { id: "r1",  tier: "rare",      label: "+15c · +1★",  shortLabel: "+15c +1★",   coins: 15, shards: 1, fill: "#7c3aed" },
      { id: "c3",  tier: "common",    label: "Berry +6c",   shortLabel: "Berry +6c",  coins: 6,  shards: 1, fill: "#059669" },
      { id: "r2",  tier: "rare",      label: "+2 Shards",   shortLabel: "+2★",        coins: 5,  shards: 2, fill: "#0284c7" },
      { id: "leg", tier: "legendary", label: "★ LEGENDARY", shortLabel: "★ +50c +4★", coins: 50, shards: 4, fill: "#d97706" },
      { id: "c4",  tier: "common",    label: "+12 Coins",   shortLabel: "+12c",       coins: 12, shards: 0, fill: "#115e59" },
      { id: "r3",  tier: "rare",      label: "+10c · +1★",  shortLabel: "+10c +1★",   coins: 10, shards: 1, fill: "#4f46e5" }
    ];
    var SLICE_COUNT = WHEEL_SLICES.length;
    var SLICE_DEG = 360 / SLICE_COUNT;
    var CX = 150, CY = 150, R = 136;

    function polarToCartesian(cx, cy, r, degFromTop) {
      var rad = ((degFromTop - 90) * Math.PI) / 180;
      return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    }

    function buildWheelSvgHtml() {
      var paths = [];
      var labels = [];
      var pegs = [];
      for (var i = 0; i < SLICE_COUNT; i++) {
        var sl = WHEEL_SLICES[i];
        var startDeg = i * SLICE_DEG;
        var endDeg = (i + 1) * SLICE_DEG;
        var midDeg = startDeg + SLICE_DEG * 0.5;
        var p1 = polarToCartesian(CX, CY, R, startDeg);
        var p2 = polarToCartesian(CX, CY, R, endDeg);
        var d = "M " + CX + " " + CY + " L " + p1.x.toFixed(2) + " " + p1.y.toFixed(2) +
          " A " + R + " " + R + " 0 0 1 " + p2.x.toFixed(2) + " " + p2.y.toFixed(2) + " Z";
        paths.push(
          '<path class="pa-wheel-slice pa-wheel-slice--' + sl.tier + '" data-slice-idx="' + i + '" d="' + d + '" ' +
          'fill="' + sl.fill + '" stroke="#fef3c7" stroke-width="2"/>'
        );

        var lp = polarToCartesian(CX, CY, R * 0.64, midDeg);
        labels.push(
          '<text class="pa-wheel-label" x="' + lp.x.toFixed(1) + '" y="' + lp.y.toFixed(1) + '" ' +
          'transform="rotate(' + (midDeg - 90).toFixed(1) + ' ' + lp.x.toFixed(1) + ' ' + lp.y.toFixed(1) + ')" ' +
          'text-anchor="middle" dominant-baseline="middle">' + escapeHtml(sl.shortLabel) + '</text>'
        );

        var pegPt = polarToCartesian(CX, CY, R - 5, startDeg);
        pegs.push('<circle cx="' + pegPt.x.toFixed(1) + '" cy="' + pegPt.y.toFixed(1) + '" r="3.6" fill="#fef08a" stroke="#78350f" stroke-width="1.2"/>');
      }
      return (
        '<svg class="pa-wheel-svg" id="pa-wheel-svg" viewBox="0 0 300 300" width="272" height="272" role="img" aria-label="Daily Foraging Spin Wheel">' +
          '<circle cx="150" cy="150" r="144" fill="#1e293b" stroke="#fbbf24" stroke-width="5"/>' +
          '<g id="pa-wheel-rotator" class="pa-wheel-rotator" data-wheel-deg="0" data-wheel-target-idx="-1">' +
            paths.join("") +
            labels.join("") +
            pegs.join("") +
          '</g>' +
          '<circle cx="150" cy="150" r="24" fill="#0f172a" stroke="#fde047" stroke-width="3.5"/>' +
          '<text x="150" y="152" text-anchor="middle" dominant-baseline="middle" fill="#fde047" font-size="13" font-weight="900">★</text>' +
        '</svg>'
      );
    }

    var dlg = openModal(
      '<div style="font-size:0.74rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#d97706;">Daily Foraging Spin Wheel</div>' +
      '<h2 style="margin:0.18rem 0 0.18rem;font-size:1.24rem;">Spin for Treats, Coins &amp; Shards</h2>' +
      '<p style="margin:0;font-size:0.81rem;color:#4b5550;">Land on gold <strong>★ +50c +4★</strong> for the Legendary Haul!</p>' +
      '<div class="pa-wheel-stage" id="pa-wheel-stage">' +
        '<div class="pa-wheel-pointer" id="pa-wheel-pointer" aria-hidden="true"></div>' +
        buildWheelSvgHtml() +
      '</div>' +
      '<div id="pa-forage-result" style="min-height:26px;font-size:0.86rem;font-weight:800;color:#185746;margin-bottom:0.55rem;">Ready to spin!</div>' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:0.35rem;">' +
        '<button type="button" class="pa-cta-primary pa-cta-gold pa-cta-pulse" id="pa-spin-go">' +
          (isFree ? "Claim Free Daily Spin!" : "Spin Again (" + costCoins + " Coins)") +
        '</button>' +
        '<button type="button" class="pa-cta-muted" id="pa-spin-close">Not now</button>' +
      '</div>'
    );
    if (!dlg) return;

    var stageEl = dlg.querySelector("#pa-wheel-stage");
    var pointerEl = dlg.querySelector("#pa-wheel-pointer");
    var rotatorEl = dlg.querySelector("#pa-wheel-rotator");
    var resEl = dlg.querySelector("#pa-forage-result");
    var spinBtn = dlg.querySelector("#pa-spin-go");

    var cumulativeDeg = 0;
    var isSpinning = false;
    var tickTimers = [];
    var fallbackTimer = null;

    function clearSpinTimers() {
      tickTimers.forEach(function (t) { clearTimeout(t); });
      tickTimers = [];
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    }

    function scheduleTickAudio(durationMs, totalTicks) {
      if (isQuietMotion() || durationMs < 400) return;
      for (var k = 1; k <= totalTicks; k++) {
        (function (step) {
          var frac = step / totalTicks;
          /* Decelerating cubic spacing matching CSS ease-out wheel spin */
          var delay = Math.round(durationMs * (1 - Math.pow(1 - frac, 2.35)));
          var tid = setTimeout(function () {
            if (!isSpinning || !activeModalEl) return;
            if (window.VCS_JUICE) {
              window.VCS_JUICE.playChime("tick", { pitch: 0.92 + frac * 0.24 });
            }
            if (pointerEl) {
              pointerEl.classList.remove("is-ticking");
              void pointerEl.offsetWidth;
              pointerEl.classList.add("is-ticking");
            }
          }, delay);
          tickTimers.push(tid);
        })(k);
      }
    }

    dlg.querySelector("#pa-spin-close").addEventListener("click", function () {
      clearSpinTimers();
      isSpinning = false;
      locks.wheel = false;
      closeActiveModal();
    });

    spinBtn.addEventListener("click", function () {
      if (isSpinning || locks.wheel) return;

      var curPa = loadArenaState();
      var freeNow = !curPa.freeSpinUsedToday;
      if (!freeNow) {
        if (!spendCoinsSafely(costCoins)) {
          clearSpinTimers();
          closeActiveModal();
          var needF = Math.max(1, costCoins - getCoins());
          openLowCoinsPrompt("Need " + needF + " more " + (needF === 1 ? "Coin" : "Coins") + " to spin again!");
          return;
        }
      } else {
        updateArenaState(function (s) {
          s.freeSpinUsedToday = true;
          s.spinDate = getLocalDateKey();
          s.unclaimedRewards = 0;
        });
      }

      isSpinning = true;
      locks.wheel = true;
      spinBtn.disabled = true;
      if (resEl) resEl.textContent = "Spinning the Vermont Foraging Wheel...";

      /* Clear any prior winning highlight */
      if (stageEl) stageEl.classList.remove("has-winner");
      dlg.querySelectorAll(".pa-wheel-slice.is-winner").forEach(function (el) {
        el.classList.remove("is-winner");
      });

      /* 1. Determine winning slice index BEFORE animating */
      var isLegendary = Math.random() < 0.18;
      var nonLegIndices = [0, 1, 2, 3, 4, 6, 7];
      var targetIdx = isLegendary ? 5 : nonLegIndices[Math.floor(Math.random() * nonLegIndices.length)];
      var winner = WHEEL_SLICES[targetIdx];

      /* 2. Exact forward rotation angle so slice center lands squarely under 0deg (12 o'clock) */
      var sliceCenterDeg = (targetIdx + 0.5) * SLICE_DEG;
      var targetMod = (360 - (sliceCenterDeg % 360)) % 360;
      var curMod = ((cumulativeDeg % 360) + 360) % 360;
      var delta = (targetMod - curMod + 360) % 360;
      if (delta < 1) delta += 360;
      var reduced = isQuietMotion();
      var fullSpins = reduced ? 1 : (5 + Math.floor(Math.random() * 2));
      cumulativeDeg = cumulativeDeg + fullSpins * 360 + delta;

      var durationMs = reduced ? 180 : 3400;
      var settled = false;

      function settleSpin() {
        if (settled) return;
        settled = true;
        clearSpinTimers();
        if (rotatorEl) rotatorEl.removeEventListener("transitionend", onTransitionEnd);
        try {
          if (winner.coins > 0) addCoinsSafely(winner.coins);
          if (winner.shards > 0) updateArenaState(function (s) { s.shards = (s.shards || 0) + winner.shards; });
          recordCareTouch(false);

          var winSlice = dlg.querySelector('.pa-wheel-slice[data-slice-idx="' + targetIdx + '"]');
          if (winSlice) winSlice.classList.add("is-winner");
          if (stageEl) stageEl.classList.add("has-winner");

          if (resEl) {
            resEl.innerHTML = isLegendary
              ? '🌟 ★ LEGENDARY spin! Earned <strong>+50 Coins &amp; +4 Star Shards!</strong>'
              : '🌿 Landed on <strong>' + escapeHtml(winner.label) + '</strong>!';
          }
          if (window.VCS_JUICE) window.VCS_JUICE.playChime(isLegendary ? "mythic" : 4);
          spawnConfettiBurst(stageEl, isLegendary ? 34 : 18);
          renderEngagementDeck();
          syncNavAffordances();
        } finally {
          isSpinning = false;
          locks.wheel = false;
          if (spinBtn && document.body.contains(spinBtn)) {
            spinBtn.disabled = false;
            spinBtn.textContent = "Spin Again (" + costCoins + " Coins)";
          }
        }
      }

      function onTransitionEnd(ev) {
        if (ev && ev.target === rotatorEl && ev.propertyName === "transform") {
          settleSpin();
        }
      }

      try {
        if (rotatorEl) {
          rotatorEl.setAttribute("data-wheel-target-idx", String(targetIdx));
          rotatorEl.setAttribute("data-wheel-deg", cumulativeDeg.toFixed(2));
          rotatorEl.addEventListener("transitionend", onTransitionEnd);
          rotatorEl.style.transition = "transform " + durationMs + "ms cubic-bezier(0.12, 0.85, 0.16, 1)";
          rotatorEl.style.transform = "rotate(" + cumulativeDeg.toFixed(2) + "deg)";
        }
        if (window.VCS_JUICE) window.VCS_JUICE.playChime("open");
        scheduleTickAudio(durationMs, reduced ? 0 : 22);
        /* Guaranteed fallback if tab loses focus and transitionend never fires */
        fallbackTimer = setTimeout(settleSpin, durationMs + 100);
      } catch (err) {
        settleSpin();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. PULL-TO-REFRESH / SHAKE MAPLE TREE BONUS (PART 2.4)
     ------------------------------------------------------------------------ */
  function triggerShakeTree(btnEl) {
    if (locks.tree) return;
    var pa = loadArenaState();
    var now = Date.now();
    if (pa.shakeCooldownUntil > now) return;

    locks.tree = true;
    try {
      if (btnEl) {
        btnEl.disabled = true;
        btnEl.classList.add("pa-tree-shaking");
        btnEl.textContent = "Shaking branches...";
      }
      if (window.VCS_JUICE) window.VCS_JUICE.playChime("open");

      setManagedTimeout("treeShake", function () {
        try {
          var drop = TREE_DROPS[Math.floor(Math.random() * TREE_DROPS.length)];
          if (drop.coins > 0) addCoinsSafely(drop.coins);
          var msg = drop.text;
          if (drop.kind === "quote") {
            msg = TREE_QUOTES[Math.floor(Math.random() * TREE_QUOTES.length)] + " (+1 Coin!)";
          } else if (drop.kind === "treat" && window.VCS_STATE) {
            window.VCS_STATE.updateState(function (s) {
              var p = window.VCS_STATE.getActivePet(s);
              if (p && p.care) p.care.happiness = Math.min(100, (p.care.happiness || 75) + 10);
            });
          }
          updateArenaState(function (s) {
            s.shards = (s.shards || 0) + (drop.shards || 0);
            s.shakeCooldownUntil = Date.now() + SHAKE_COOLDOWN_MS;
            s.lastTreeMsg = msg;
          });
          if (btnEl && btnEl.getBoundingClientRect) {
            var r = btnEl.getBoundingClientRect();
            spawnTapParticles(r.left + r.width * 0.5, r.top, drop.shards > 0);
          }
          if (window.VCS_JUICE) window.VCS_JUICE.playChime(drop.shards > 0 ? 5 : 2);
        } finally {
          locks.tree = false;
          renderEngagementDeck();
          renderFarmMiniStrip();
          syncNavAffordances();
        }
      }, isQuietMotion() ? 180 : 1000);
    } catch (e) {
      locks.tree = false;
    }
  }

  /* ------------------------------------------------------------------------
     9. INFLATED LEVEL-UP FANFARE MODAL (PART 2.5)
     ------------------------------------------------------------------------ */
  function showLevelUpFanfare(newLevel, titleText) {
    if (locks.modalOpen) return;
    var pet = getPetInfo();
    var dlg = openModal(
      '<div style="font-size:0.78rem;font-weight:900;letter-spacing:0.08em;text-transform:uppercase;color:#b45309;">★ LEVEL UP FANFARE ★</div>' +
      '<div class="pa-levelup-badge">Lv. ' + newLevel + '</div>' +
      '<h2 style="margin:0.15rem 0 0.25rem;font-size:1.45rem;">Welcome to Level ' + newLevel + '!</h2>' +
      '<p style="margin:0;font-size:0.9rem;color:#4b5550;">' +
        'Rank Unlocked: <strong>' + escapeHtml(titleText || "Commons Scholar") + '</strong> · ' +
        escapeHtml(pet.name) + ' gained a radiant burst of energy + <strong>2 Bonus Star Shards!</strong>' +
      '</p>' +
      '<div class="pa-levelup-bar-track"><div class="pa-levelup-bar-fill" id="pa-lv-bar"></div></div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.5rem;">' +
        '<button type="button" class="pa-cta-primary pa-cta-gold pa-cta-pulse" id="pa-lv-claim">Claim &amp; Continue</button>' +
        '<button type="button" class="pa-cta-primary pa-cta-violet" id="pa-lv-trophies">🏆 View Trophy Room</button>' +
      '</div>',
      { modalClass: "pa-levelup-modal" }
    );
    if (!dlg) return;

    updateArenaState(function (s) {
      s.lastCelebratedLevel = Math.max(s.lastCelebratedLevel || 1, newLevel);
      s.shards = (s.shards || 0) + 2;
    });

    spawnConfettiBurst(dlg.querySelector(".pa-levelup-badge"), 34);
    if (window.VCS_JUICE) window.VCS_JUICE.playChime("levelup");

    setTimeout(function () {
      var bar = dlg.querySelector("#pa-lv-bar");
      if (bar) bar.style.width = "100%";
    }, 60);

    dlg.querySelector("#pa-lv-claim").addEventListener("click", function () {
      closeActiveModal();
      renderEngagementDeck();
    });
    var trBtn = dlg.querySelector("#pa-lv-trophies");
    if (trBtn) {
      trBtn.addEventListener("click", function () {
        closeActiveModal();
        if (window.VCS_SHELL && typeof window.VCS_SHELL.openTrophyRoom === "function") {
          window.VCS_SHELL.openTrophyRoom("trophies");
        } else if (window.VCS_STATS_AWARDS && typeof window.VCS_STATS_AWARDS.open === "function") {
          window.VCS_STATS_AWARDS.open("trophies");
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. CONFIRMATION SHAMING & LOW-COINS BRIDGE (PART 4.5 & 5.1)
     ------------------------------------------------------------------------ */
  function openLowCoinsPrompt(reasonText) {
    var pet = getPetInfo();
    var dlg = openModal(
      '<div style="font-size:0.75rem;font-weight:800;letter-spacing:0.05em;text-transform:uppercase;color:#d97706;">Earn More Coins Fast</div>' +
      '<h2 style="margin:0.25rem 0 0.35rem;font-size:1.22rem;">' + escapeHtml(reasonText || "Running low on Coins!") + '</h2>' +
      '<p style="margin:0 0 0.85rem;font-size:0.86rem;color:#4b5550;">Pass just 1 Quick Check on Skills Hub for instant Coins, XP, Water Drops, and Star Shards!</p>' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:0.45rem;">' +
        '<button type="button" class="pa-cta-primary pa-cta-pulse" id="pa-low-jump">Jump to Next Quick Check &rarr;</button>' +
        '<button type="button" class="pa-cta-muted" id="pa-low-decline">Not now</button>' +
      '</div>'
    );
    if (!dlg) return;
    dlg.querySelector("#pa-low-jump").addEventListener("click", jumpToNextQuickCheck);
    dlg.querySelector("#pa-low-decline").addEventListener("click", function () {
      closeActiveModal();
      openConfirmationShaming(null, "declined-check", pet);
    });
  }

  function openConfirmationShaming(pendingHref, reason, explicitPet) {
    var pet = explicitPet || getPetInfo();
    if (pet.scholarMode) {
      if (pendingHref) window.location.href = pendingHref;
      return;
    }
    var petArtHtml = window.VCS_ART
      ? '<div class="pa-mood-wrap pa-mood-neglected" style="margin:0.4rem auto;">' + SVGS.raincloud + window.VCS_ART.renderCompanionSvg(pet.species, { size: 120, rarity: pet.rarity }) + '</div>'
      : '';

    var msg = reason === "declined-check"
      ? escapeHtml(pet.name) + " was really hoping for a treat after one Quick Check..."
      : escapeHtml(pet.name) + " is still feeling hungry and gloomy under a raincloud!";

    var dlg = openModal(
      petArtHtml +
      '<h2 style="margin:0.25rem 0 0.3rem;font-size:1.2rem;">Wait — leave ' + escapeHtml(pet.name) + ' right now?</h2>' +
      '<p style="margin:0 0 0.9rem;font-size:0.85rem;color:#4b5550;">' + msg + '</p>' +
      '<div style="display:flex;flex-direction:column;align-items:center;gap:0.42rem;">' +
        '<button type="button" class="pa-cta-primary pa-cta-gold" id="pa-shame-stay">' +
          (reason === "declined-check" ? "Jump to Next Quick Check &rarr;" : "Stay &amp; Cheer Up " + escapeHtml(pet.name)) +
        '</button>' +
        '<button type="button" class="pa-cta-muted" id="pa-shame-leave">No thanks, I\'ll leave ' + escapeHtml(pet.name) + ' hungry.</button>' +
      '</div>',
      { isConfirm: true }
    );
    if (!dlg) return;

    dlg.querySelector("#pa-shame-stay").addEventListener("click", function () {
      closeConfirmModal();
      if (reason === "declined-check") {
        jumpToNextQuickCheck();
      } else {
        var feedBtn = document.getElementById("care-feed-btn");
        if (feedBtn) feedBtn.scrollIntoView({ behavior: isQuietMotion() ? "auto" : "smooth", block: "center" });
      }
    });

    dlg.querySelector("#pa-shame-leave").addEventListener("click", function () {
      shamingShownThisVisit = true;
      closeConfirmModal();
      if (pendingHref) window.location.href = pendingHref;
    });
  }

  /* ------------------------------------------------------------------------
     11. PART 3: TOP-NAV RED BADGE, PERIPHERAL GLOW & 45s PHANTOM TOAST
     ------------------------------------------------------------------------ */
  function isPetArenaPage() {
    var path = (window.location.pathname || "").toLowerCase();
    var tab = new URLSearchParams(window.location.search || "").get("tab") || "";
    return path.indexOf("pets.html") !== -1 && tab !== "exp";
  }

  function syncNavAffordances() {
    var tabEl = document.getElementById("vcs-nav-third-tab");
    if (!tabEl) return;
    var pet = getPetInfo();
    var existingBadge = tabEl.querySelector(".pa-nav-badge");
    if (pet.scholarMode) {
      tabEl.classList.remove("pa-nav-glow");
      if (existingBadge) existingBadge.remove();
      return;
    }

    tabEl.classList.add("pa-nav-host");
    var pa = loadArenaState();
    var coins = getCoins();
    var mood = computePetMood(pa, pet);

    /* Peripheral breathing glow & diagonal shimmer whenever unspent Coins >= 15 */
    tabEl.classList.toggle("pa-nav-glow", coins >= 15);

    /* Red Notification Badge count (Unread Itch — Part 3.1) */
    var count = 0;
    if (coins >= 15) count += 1;
    if (mood.sad || (pet.care && pet.care.hunger < 65)) count += 1;
    if (!pa.freeSpinUsedToday || pa.unclaimedRewards > 0) count += 1;
    if (pa.phantomUnread > 0) count += pa.phantomUnread;

    if (isPetArenaPage()) {
      /* Visiting Pet Arena clears unread itch on the top-nav button */
      if (pa.phantomUnread > 0) {
        updateArenaState(function (s) { s.phantomUnread = 0; });
      }
      if (existingBadge) existingBadge.remove();
      return;
    }

    if (count > 0) {
      if (!existingBadge) {
        existingBadge = document.createElement("span");
        existingBadge.className = "pa-nav-badge";
        tabEl.appendChild(existingBadge);
      }
      var shownCount = Math.min(9, count);
      existingBadge.textContent = String(shownCount);
      existingBadge.setAttribute("aria-label", shownCount + " Pet Arena rewards ready");
      tabEl.setAttribute("title", "Pet Arena — " + shownCount + " reward" + (shownCount === 1 ? "" : "s") + " or actions ready");
    } else {
      if (existingBadge) existingBadge.remove();
      tabEl.setAttribute("title", "Pet Arena & Cozy Farm");
    }
  }

  function startPhantomReadingTimer() {
    if (isPetArenaPage()) return;
    var pet = getPetInfo();
    if (pet.scholarMode) return;

    setManagedTimeout("phantomToast", function () {
      var curPet = getPetInfo();
      if (curPet.scholarMode || document.querySelector(".pa-toast, .ez-flash-toast")) return;
      if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.isDedupeSuppressed === "function" && window.VCS_NOTIFY.isDedupeSuppressed("ambient-nudge-toast")) {
        return;
      }

      var mountToast = function (done) {
        if (document.querySelector(".pa-toast, .ez-flash-toast")) {
          if (done) done();
          return false;
        }
        updateArenaState(function (s) { s.phantomUnread = Math.min(3, (s.phantomUnread || 0) + 1); });
        syncNavAffordances();

        var messages = [
          curPet.name + " found something shiny in the meadow!",
          curPet.name + " is thinking about you — come say hi!",
          curPet.name + " spotted a glowing Star Shard waiting for you!"
        ];
        var chosen = messages[Math.floor(Math.random() * messages.length)];

        var toast = document.createElement("aside");
        toast.className = "pa-toast";
        toast.setAttribute("role", "status");
        toast.innerHTML =
          '<div class="pa-toast-head">' +
            '<span style="display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:999px;background:#fef3c7;">' + SVGS.shard + '</span>' +
            '<div style="flex:1;min-width:0;font-size:0.84rem;font-weight:700;color:#181c1a;">' + escapeHtml(chosen) + '</div>' +
          '</div>' +
          '<div class="pa-toast-actions">' +
            '<a class="pa-cta-primary pa-cta-gold" style="min-height:38px;padding:0.35rem 0.78rem;font-size:0.78rem;" href="pets.html">Check Pet Arena &rarr;</a>' +
            '<button type="button" class="pa-cta-muted" id="pa-toast-dismiss">Not now</button>' +
          '</div>';

        document.body.appendChild(toast);
        toast.querySelector("#pa-toast-dismiss").addEventListener("click", function () {
          if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.markAmbientDismissed === "function") {
            window.VCS_NOTIFY.markAmbientDismissed("ambient-nudge-toast");
          }
          if (toast.parentNode) toast.parentNode.removeChild(toast);
          if (done) done();
        });
        return true;
      };

      if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.enqueueToast === "function") {
        window.VCS_NOTIFY.enqueueToast({
          id: "pa-phantom-toast",
          dedupeKey: "ambient-nudge-toast",
          priority: 10,
          show: mountToast,
          hide: function () {
            var existing = document.querySelector(".pa-toast");
            if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
          }
        });
      } else {
        mountToast();
      }
    }, PHANTOM_DELAY_MS);
  }

  /* ------------------------------------------------------------------------
     12. ENHANCE HERO PET SPRITE (JUICY TAPS + 4 MOOD OVERLAYS)
     ------------------------------------------------------------------------ */
  function enhanceHeroPetStage() {
    var tapBox = document.getElementById("hero-pet-tap");
    if (!tapBox) return;
    var pa = loadArenaState();
    var pet = getPetInfo();
    var mood = computePetMood(pa, pet);

    tapBox.classList.remove("pa-mood-ecstatic", "pa-mood-content", "pa-mood-bored", "pa-mood-neglected");
    tapBox.classList.add("pa-mood-wrap", "pa-mood-" + mood.id, "pa-pet-idle-bob");

    var existingCloud = tapBox.querySelector(".pa-raincloud");
    if (mood.id === "neglected") {
      if (!existingCloud) tapBox.insertAdjacentHTML("afterbegin", SVGS.raincloud);
    } else if (existingCloud) {
      existingCloud.remove();
    }

    /* Subtle pulse on Feed CTA when hungry or sad */
    var feedBtn = document.getElementById("care-feed-btn");
    if (feedBtn) {
      feedBtn.classList.toggle("pa-cta-pulse", mood.sad || (pet.care && pet.care.hunger < 75));
    }
  }

  function handleJuicyPetTap(ev, tapBox) {
    petTapCount += 1;
    var isCrit = petTapCount % 5 === 0 || Math.random() < 0.2;
    var rect = tapBox.getBoundingClientRect();
    var cx = ev.clientX || (rect.left + rect.width * 0.5);
    var cy = ev.clientY || (rect.top + rect.height * 0.35);

    spawnTapParticles(cx, cy, isCrit);
    spawnFloatingBond(cx, cy, isCrit ? "+2 Bond ★" : "+1 Bond");

    if (!isQuietMotion()) {
      if (isCrit) {
        var main = document.getElementById("main-content") || document.body;
        if (main) {
          main.classList.remove("pa-micro-shake");
          void main.offsetWidth;
          main.classList.add("pa-micro-shake");
        }
      }
      /* Apply squash-and-stretch on the live hero pet element after any sync re-render */
      setTimeout(function () {
        var liveBox = document.getElementById("hero-pet-tap");
        if (!liveBox) return;
        liveBox.classList.remove("pa-squash-bounce");
        void liveBox.offsetWidth;
        liveBox.classList.add("pa-squash-bounce");
      }, 35);
    }

    updateArenaState(function (s) {
      s.bondClicks = (s.bondClicks || 0) + (isCrit ? 2 : 1);
    });
  }

  /* ------------------------------------------------------------------------
     13. RENDER PET ARENA ENGAGEMENT DECK (COMPANION TAB & FARM STRIP)
     ------------------------------------------------------------------------ */
  function getReactiveLines(pet, pa, mood) {
    return [
      "Ooh, are we doing a Quick Check next? I can almost taste those bonus Coins!",
      "I'm at " + pa.evolutionSteps + "/4 steps toward my next evolution surge — just 1 more!",
      mood.sad ? "A quick snack or 1 Quick Check will chase my raincloud away!" : "Try the Daily Forage strip — the golden ★ LEGENDARY reward is glowing!",
      "We've collected " + (pa.shards || 0) + " Star Shards together! Want to open a Mystery Supply Chest?"
    ];
  }

  function startTypingIndicatorCycle() {
    clearManagedInterval("typingCycle");
    setManagedInterval("typingCycle", function () {
      var textEl = document.getElementById("pa-live-speech-text");
      if (!textEl) return;
      var pa = loadArenaState();
      var pet = getPetInfo();
      var mood = computePetMood(pa, pet);
      var lines = getReactiveLines(pet, pa, mood);

      if (!isQuietMotion()) {
        textEl.innerHTML = '<span class="pa-typing-dots" aria-label="Companion is typing"><span></span><span></span><span></span></span>';
      }
      setManagedTimeout("typingReveal", function () {
        var elNow = document.getElementById("pa-live-speech-text");
        if (!elNow) return;
        speechIdx = (speechIdx + 1) % lines.length;
        elNow.textContent = lines[speechIdx];
      }, isQuietMotion() ? 50 : 2000);
    }, 9000);
  }

  function startLiveDeckTimers() {
    setManagedInterval("deckClocks", function () {
      var pa = loadArenaState();
      var now = Date.now();

      /* Rotating Shop live ticking countdown + auto rotation */
      var flashClockEl = document.getElementById("pa-flash-clock");
      if (flashClockEl) {
        var rem = Math.max(0, (pa.flashExpiresAt || 0) - now);
        if (rem <= 0) {
          updateArenaState(function (s) {
            s.flashItemIdx = ((s.flashItemIdx || 0) + 1) % FLASH_ITEMS.length;
            s.flashExpiresAt = Date.now() + FLASH_DURATION_MS;
          });
          renderEngagementDeck();
          return;
        }
        var m = String(Math.floor(rem / 60000)).padStart(2, "0");
        var sc = String(Math.floor((rem % 60000) / 1000)).padStart(2, "0");
        flashClockEl.textContent = "Refreshes in " + m + ":" + sc;
      }

      /* Shake Tree cooldown countdown */
      document.querySelectorAll("[data-pa-shake-btn]").forEach(function (btn) {
        if (locks.tree) return;
        var remTree = Math.max(0, (pa.shakeCooldownUntil || 0) - now);
        if (remTree > 0) {
          btn.disabled = true;
          btn.textContent = "Tree Resting (" + Math.ceil(remTree / 1000) + "s)";
        } else {
          btn.disabled = false;
          btn.innerHTML = SVGS.tree + ' <span>Shake Maple Tree</span>';
        }
      });

      /* 18h+ Streak decay live countdown */
      var streakEl = document.getElementById("pa-streak-text");
      if (streakEl) {
        streakEl.textContent = computeStreakRisk(pa).label;
      }
    }, 1000);
  }

  function renderEngagementDeck() {
    var compPanel = document.getElementById("panel-companion");
    if (!compPanel) return;
    var pet = getPetInfo();
    if (pet.scholarMode) return;

    var host = document.getElementById("pa-arena-deck-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "pa-arena-deck-host";
      compPanel.insertBefore(host, compPanel.firstChild);
    }

    var pa = loadArenaState();
    var coins = getCoins();
    var mood = computePetMood(pa, pet);
    var streakInfo = computeStreakRisk(pa);
    var flashItem = FLASH_ITEMS[(pa.flashItemIdx || 0) % FLASH_ITEMS.length];
    var ownsFlash = pa.ownedFlashItems.indexOf(flashItem.id) !== -1;
    var flashRem = Math.max(0, (pa.flashExpiresAt || Date.now()) - Date.now());
    var fMin = String(Math.floor(flashRem / 60000)).padStart(2, "0");
    var fSec = String(Math.floor((flashRem % 60000) / 1000)).padStart(2, "0");

    var steps = Math.max(1, Math.min(4, pa.evolutionSteps || 3));
    var fillPct = Math.round((steps / 4) * 100);
    var missingPct = Math.max(0, 100 - fillPct);
    var lines = getReactiveLines(pet, pa, mood);
    var showNextBar = pa.showNextActionBanner || coins < 15 || mood.sad;

    host.innerHTML =
      '<section class="pa-arena-deck" aria-label="Companion Rewards and Daily Activities">' +
        '<div class="pa-deck-top">' +
          '<div class="pa-pet-presence">' +
            '<span class="pa-online-pill"><span class="pa-online-dot" aria-hidden="true"></span>' + escapeHtml(pet.name) + ' · Active &amp; Waiting</span>' +
            '<span class="pa-mood-badge pa-mood-badge--' + mood.id + '" title="' + escapeHtml(mood.hint) + '">Mood: ' + mood.label + '</span>' +
          '</div>' +
          '<div class="pa-deck-currencies">' +
            '<span class="pa-streak-pill' + (streakInfo.atRisk ? " pa-streak-pill--risk" : "") + '">' +
              (streakInfo.atRisk ? SVGS.flameRisk : SVGS.flame) +
              '<span id="pa-streak-text">' + escapeHtml(streakInfo.label) + '</span>' +
            '</span>' +
            '<span class="pa-shard-pill" title="Star Shards earned alongside Coins or converted from Coins">' +
              SVGS.shard + ' <strong>' + (pa.shards || 0) + ' Shards</strong>' +
            '</span>' +
            '<button type="button" class="pa-convert-btn" id="pa-convert-shards-btn"' + (coins < 10 ? " disabled" : "") + ' title="Convert 10 Star Coins into 2 Star Shards">10c &rarr; 2 Shards</button>' +
          '</div>' +
        '</div>' +

        /* Live Anticipation Speech Bubble with periodic 3-dot typing indicator */
        '<div class="pa-speech-live">' +
          '<strong style="color:#185746;white-space:nowrap;">' + escapeHtml(pet.name) + ':</strong>' +
          '<span id="pa-live-speech-text">' + escapeHtml(lines[speechIdx % lines.length]) + '</span>' +
        '</div>' +

        /* Endowed Progress Bar (Starts pre-filled at 75% / 3 of 4 steps!) */
        '<div class="pa-endowed-box">' +
          '<div class="pa-endowed-head">' +
            '<span>Next Evolution Radiance (Tier ' + (pa.evolutionStage || 1) + ')</span>' +
            '<span style="color:#b45309;">' + steps + '/4 steps to evolve! (' + fillPct + '%)</span>' +
          '</div>' +
          '<div class="pa-endowed-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + fillPct + '">' +
            '<div class="pa-endowed-fill" style="width:' + fillPct + '%"></div>' +
            (missingPct > 0 ? '<div class="pa-endowed-missing" style="width:' + missingPct + '%" title="Just 1 Quick Check or care step left!"></div>' : '') +
          '</div>' +
        '</div>' +

        /* 4 Study & Companion Activity Cards */
        '<div class="pa-cards-grid">' +
          /* Card 1: Mystery Supply Chest 2.5s Reveal */
          '<div class="pa-card">' +
            '<div>' +
              '<span class="pa-card-kicker">Study Reward</span>' +
              '<h3 class="pa-card-title">Mystery Supply Chest</h3>' +
              '<p class="pa-card-desc">Blue Common, Purple Rare, or Gold Legendary reveal with bonus Shards!</p>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:0.35rem;">' +
              '<button type="button" class="pa-cta-primary pa-cta-violet" id="pa-open-crate-coins">Open Chest (30c)</button>' +
              '<button type="button" class="pa-convert-btn" style="width:100%;" id="pa-open-crate-shards">Use 5 Star Shards</button>' +
            '</div>' +
          '</div>' +

          /* Card 2: Daily Foraging Spin Wheel */
          '<div class="pa-card">' +
            '<div>' +
              '<span class="pa-card-kicker">Daily Foraging</span>' +
              '<h3 class="pa-card-title">Forage Spin Wheel</h3>' +
              '<p class="pa-card-desc">Spin the wheel for bonus Coins, Star Shards, or land on gold ★ LEGENDARY!</p>' +
            '</div>' +
            '<button type="button" class="pa-cta-primary pa-cta-gold' + (!pa.freeSpinUsedToday ? " pa-cta-pulse" : "") + '" id="pa-open-forage-btn" data-pa-action="open-forage">' +
              (!pa.freeSpinUsedToday ? "Free Daily Spin!" : "Spin Again (15c)") +
            '</button>' +
          '</div>' +

          /* Card 3: Meadow Bonus / Shake Maple Tree Bonus */
          '<div class="pa-card">' +
            '<div>' +
              '<span class="pa-card-kicker">Meadow Bonus</span>' +
              '<h3 class="pa-card-title">Shake Maple Tree Bonus</h3>' +
              '<p class="pa-card-desc">' + escapeHtml(pa.lastTreeMsg || "Give the Vermont maple a shake for surprise Coins, Treats, or Shards!") + '</p>' +
            '</div>' +
            '<button type="button" class="pa-cta-primary" data-pa-shake-btn="1" data-pa-action="shake-tree"><span class="pa-maple-tree-icon" aria-hidden="true">' + SVGS.tree + '</span> <span>Shake Maple Tree</span></button>' +
          '</div>' +

          /* Card 4: Rotating Shop */
          '<div class="pa-card pa-card--flash">' +
            '<div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.25rem;flex-wrap:wrap;">' +
                '<span class="pa-card-kicker" style="color:#9a3412;">' + SVGS.sparkle + ' Rotating Shop</span>' +
                '<span class="pa-flash-timer" id="pa-flash-clock">Refreshes in ' + fMin + ':' + fSec + '</span>' +
              '</div>' +
              '<h3 class="pa-card-title">' + escapeHtml(flashItem.name) + '</h3>' +
              '<p class="pa-card-desc">' + escapeHtml(flashItem.desc) + ' <em>(' + flashItem.tag + ')</em></p>' +
            '</div>' +
            (ownsFlash
              ? '<span class="pa-online-pill" style="justify-content:center;">✓ Unlocked in Collection</span>'
              : '<button type="button" class="pa-cta-primary pa-cta-gold" id="pa-buy-flash-btn" data-pa-action="buy-flash">Unlock Item (' + flashItem.coins + 'c or ' + flashItem.shards + ' Shards)</button>') +
          '</div>' +
        '</div>' +

        /* Zero-Friction Next-Action Loop Banner */
        (showNextBar
          ? '<div class="pa-next-action-bar">' +
              '<div style="font-size:0.84rem;font-weight:700;color:#14532d;">Ready for your next reward surge? Pass 1 Quick Check for instant Coins, XP &amp; Star Shards!</div>' +
              '<div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">' +
                '<button type="button" class="pa-cta-primary pa-cta-pulse" id="pa-next-qc-btn" data-pa-action="next-qc">Jump to Next Quick Check &rarr;</button>' +
                '<button type="button" class="pa-cta-muted" id="pa-dismiss-next-bar" data-pa-action="dismiss-next">Not now</button>' +
              '</div>' +
            '</div>'
          : '') +
      '</section>';

    /* Single delegated listener on stable #pa-arena-deck-host so dynamic innerHTML never loses clicks */
    if (!host._paDelegated) {
      host._paDelegated = true;
      host.addEventListener("click", function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("button") : null;
        if (!btn || !host.contains(btn) || btn.disabled) return;
        var id = btn.id;
        var act = btn.getAttribute("data-pa-action");

        if (id === "pa-convert-shards-btn") {
          if (locks.convert) return;
          locks.convert = true;
          try {
            if (spendCoinsSafely(10)) {
              updateArenaState(function (s) { s.shards = (s.shards || 0) + 2; });
              if (window.VCS_JUICE) window.VCS_JUICE.playChime(3);
            }
          } finally {
            locks.convert = false;
            renderEngagementDeck();
            syncNavAffordances();
          }
          return;
        }

        if (id === "pa-open-crate-coins") { openMysteryCrate(false); return; }
        if (id === "pa-open-crate-shards") { openMysteryCrate(true); return; }
        if (id === "pa-open-forage-btn" || act === "open-forage") { openForageSpinModal(); return; }
        if (btn.hasAttribute("data-pa-shake-btn") || act === "shake-tree") { triggerShakeTree(btn); return; }

        if (id === "pa-buy-flash-btn" || act === "buy-flash") {
          if (locks.flash) return;
          locks.flash = true;
          var curPa = loadArenaState();
          var curFlash = FLASH_ITEMS[(curPa.flashItemIdx || 0) % FLASH_ITEMS.length];
          var bought = false;
          try {
            if ((curPa.shards || 0) >= curFlash.shards) {
              updateArenaState(function (s) {
                s.shards = Math.max(0, (s.shards || 0) - curFlash.shards);
                if (s.ownedFlashItems.indexOf(curFlash.id) === -1) s.ownedFlashItems.push(curFlash.id);
              });
              bought = true;
            } else if (spendCoinsSafely(curFlash.coins)) {
              updateArenaState(function (s) {
                if (s.ownedFlashItems.indexOf(curFlash.id) === -1) s.ownedFlashItems.push(curFlash.id);
              });
              bought = true;
            }
          } finally {
            locks.flash = false;
          }
          if (!bought) {
            openLowCoinsPrompt("Need " + Math.max(1, curFlash.coins - getCoins()) + " more Coins for " + curFlash.name + "!");
            return;
          }
          spawnConfettiBurst(btn, 20);
          if (window.VCS_JUICE) window.VCS_JUICE.playChime("levelup");
          renderEngagementDeck();
          syncNavAffordances();
          return;
        }

        if (id === "pa-next-qc-btn" || act === "next-qc") { jumpToNextQuickCheck(); return; }
        if (id === "pa-dismiss-next-bar" || act === "dismiss-next") {
          updateArenaState(function (s) { s.showNextActionBanner = false; });
          openConfirmationShaming(null, "declined-check", getPetInfo());
        }
      });
    }

    enhanceHeroPetStage();
  }

  /* Compact Shake Tree & Star Shards strip on My Farm tab too! */
  function renderFarmMiniStrip() {
    var farmPanel = document.getElementById("panel-farm");
    if (!farmPanel || farmPanel.hidden) return;
    var pet = getPetInfo();
    if (pet.scholarMode) return;
    var host = document.getElementById("pa-farm-mini-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "pa-farm-mini-host";
      var firstHeader = farmPanel.querySelector(".farm-header-bar");
      if (firstHeader && firstHeader.nextSibling) {
        farmPanel.insertBefore(host, firstHeader.nextSibling);
      } else {
        farmPanel.insertBefore(host, farmPanel.firstChild);
      }
    }
    var pa = loadArenaState();
    host.innerHTML =
      '<div class="pa-farm-strip">' +
        '<div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">' +
          '<span class="pa-shard-pill">' + SVGS.shard + ' <strong>' + (pa.shards || 0) + ' Star Shards</strong></span>' +
          '<span style="font-size:0.8rem;font-weight:700;color:#4c1d95;">' + escapeHtml(pa.lastTreeMsg || "Shake the Vermont Maple Tree for surprise micro-rewards!") + '</span>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">' +
          '<button type="button" class="pa-cta-primary" style="min-height:40px;padding:0.35rem 0.78rem;font-size:0.8rem;" data-pa-shake-btn="farm">' + SVGS.tree + ' <span>Shake Maple Tree</span></button>' +
          '<button type="button" class="pa-cta-primary pa-cta-gold" style="min-height:40px;padding:0.35rem 0.78rem;font-size:0.8rem;" id="pa-farm-forage-btn">Forage Spin</button>' +
        '</div>' +
      '</div>';

    var sBtn = host.querySelector("[data-pa-shake-btn]");
    if (sBtn) sBtn.addEventListener("click", function () { triggerShakeTree(sBtn); });
    var fBtn = host.querySelector("#pa-farm-forage-btn");
    if (fBtn) fBtn.addEventListener("click", openForageSpinModal);
  }

  /* ------------------------------------------------------------------------
     14. EVENT HOOKS & DOM OBSERVATION (NON-DESTRUCTIVE INTEGRATION)
     ------------------------------------------------------------------------ */
  function wireGlobalHooks() {
    /* Quick Check Passed (index.html) */
    window.addEventListener("vcs:quickcheck-pass", function (ev) {
      var d = (ev && ev.detail) || {};
      launchFlyingCoins(d.anchorEl, 7);
      var pa = recordCareTouch(true);
      updateArenaState(function (s) {
        s.shards = (s.shards || 0) + 1;
        s.showNextActionBanner = false;
      });
      syncNavAffordances();

      if (d.leveledUp && d.newLevel > (pa.lastCelebratedLevel || 1)) {
        if (window.VCS_EXP_ZONE) {
          /* EXP Zone owns the primary Level-Up cinematic (#ez-cine-backdrop); grant Star Shards quietly */
          updateArenaState(function (s) {
            s.lastCelebratedLevel = Math.max(s.lastCelebratedLevel || 1, d.newLevel);
            s.shards = (s.shards || 0) + 2;
          });
        } else {
          var prog = window.VCS_STATE ? window.VCS_STATE.getExplorerProgress(window.VCS_STATE.getState()) : { title: "Trail Scout" };
          if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.enqueueModal === "function") {
            window.VCS_NOTIFY.enqueueModal({
              id: "pa-levelup",
              priority: 95,
              delayMs: 280,
              show: function () { showLevelUpFanfare(d.newLevel, prog.title); }
            });
          } else {
            setManagedTimeout("lvUpModal", function () {
              showLevelUpFanfare(d.newLevel, prog.title);
            }, 550);
          }
        }
      }
    });

    /* EXP Zone Correct Answer (pets.html?tab=exp) */
    window.addEventListener("vcs:exp-pass", function (ev) {
      var d = (ev && ev.detail) || {};
      launchFlyingCoins(d.anchorEl, 6);
      var pa = recordCareTouch(true);
      updateArenaState(function (s) {
        if ((d.totalCorrect || 0) % 2 === 0) s.shards = (s.shards || 0) + 1;
      });
      syncNavAffordances();

      if (d.leveledUp && d.newLevel > (pa.lastCelebratedLevel || 1)) {
        if (window.VCS_EXP_ZONE) {
          updateArenaState(function (s) {
            s.lastCelebratedLevel = Math.max(s.lastCelebratedLevel || 1, d.newLevel);
            s.shards = (s.shards || 0) + 2;
          });
        } else {
          var prog = window.VCS_STATE ? window.VCS_STATE.getExplorerProgress(window.VCS_STATE.getState()) : { title: "Trail Scout" };
          if (window.VCS_NOTIFY && typeof window.VCS_NOTIFY.enqueueModal === "function") {
            window.VCS_NOTIFY.enqueueModal({
              id: "pa-levelup",
              priority: 95,
              delayMs: 280,
              show: function () { showLevelUpFanfare(d.newLevel, prog.title); }
            });
          } else {
            setManagedTimeout("lvUpModal", function () {
              showLevelUpFanfare(d.newLevel, prog.title);
            }, 450);
          }
        }
      }
    });

    /* Pet Fed (Companion / Farm Pantry / Meadow Treat) -> Instant Ecstatic Recovery + Next Action Bar */
    window.addEventListener("vcs:pet-fed", function () {
      recordCareTouch(true);
      updateArenaState(function (s) { s.showNextActionBanner = true; });
      setTimeout(function () {
        renderEngagementDeck();
        syncNavAffordances();
      }, 40);
    });

    /* Farm Crop Harvested -> Small Shard chance & flying coins */
    window.addEventListener("vcs:farm-harvest", function (ev) {
      var d = (ev && ev.detail) || {};
      if (d.crit && d.crit.mult >= 2) {
        launchFlyingCoins(d.anchorEl, 6);
        updateArenaState(function (s) { s.shards = (s.shards || 0) + 1; });
      }
      setTimeout(renderFarmMiniStrip, 40);
    });

    /* Keep Arena UI synced cleanly on VCS_STATE changes without infinite loops */
    document.addEventListener("vcs:statechange", function () {
      var now = Date.now();
      if (now - lastRenderStamp < 30) return;
      lastRenderStamp = now;
      setTimeout(function () {
        syncNavAffordances();
        renderEngagementDeck();
        renderFarmMiniStrip();
      }, 25);
    });

    /* Escape closes modals cleanly (never traps user!) */
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        if (activeConfirmEl) closeConfirmModal();
        else if (activeModalEl && !locks.egg && !locks.wheel) closeActiveModal();
      }
    });

    /* Juicy capture-phase pet click listener (fires before Companion re-renders!) */
    document.addEventListener("click", function (ev) {
      var tapBox = ev.target && ev.target.closest ? ev.target.closest("#hero-pet-tap") : null;
      if (tapBox) handleJuicyPetTap(ev, tapBox);
    }, true);

    /* Confirmation Shaming when trying to leave Pet Arena while pet is Bored or Neglected */
    document.addEventListener("click", function (ev) {
      if (!isPetArenaPage() || shamingShownThisVisit) return;
      var link = ev.target && ev.target.closest ? ev.target.closest('a.vcs-dest-tab[data-dest="skills"], a.vcs-dest-tab[data-dest="exp"]') : null;
      if (!link) return;
      var pet = getPetInfo();
      if (pet.scholarMode) return;
      var mood = computePetMood(loadArenaState(), pet);
      if (mood.sad) {
        ev.preventDefault();
        openConfirmationShaming(link.getAttribute("href"), "leaving-sad", pet);
      }
    });

    /* Watch arena tab switches on pets.html so Companion & Farm stay decorated */
    var tabsHost = document.getElementById("arena-tabs");
    if (tabsHost) {
      tabsHost.addEventListener("click", function () {
        setTimeout(function () {
          renderEngagementDeck();
          renderFarmMiniStrip();
          enhanceHeroPetStage();
        }, 40);
      });
    }

    window.addEventListener("beforeunload", clearAllTimers);
  }

  /* ------------------------------------------------------------------------
     15. BOOT
     ------------------------------------------------------------------------ */
  function init() {
    wireGlobalHooks();
    syncNavAffordances();
    renderEngagementDeck();
    renderFarmMiniStrip();
    enhanceHeroPetStage();
    startLiveDeckTimers();
    startTypingIndicatorCycle();
    startPhantomReadingTimer();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    setTimeout(init, 30);
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    loadState: loadArenaState,
    launchFlyingCoins: launchFlyingCoins,
    openMysteryCrate: openMysteryCrate,
    openForageSpinModal: openForageSpinModal,
    triggerShakeTree: triggerShakeTree,
    showLevelUpFanfare: showLevelUpFanfare,
    openConfirmationShaming: openConfirmationShaming,
    jumpToNextQuickCheck: jumpToNextQuickCheck,
    closeAllModals: function () { closeConfirmModal(); closeActiveModal(); },
    refresh: function () { syncNavAffordances(); renderEngagementDeck(); renderFarmMiniStrip(); enhanceHeroPetStage(); }
  };
})();
