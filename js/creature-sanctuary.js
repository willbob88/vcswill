/* ==========================================================================
   VERMONT CREATURE SCHOOL (vcswill.com V2) — MAIN SANCTUARY & APP CONTROLLER
   Unifies Phases 2–6 cleanly in one fast, 60fps vanilla ES module:
     - Phase 2: Flying Turtle Entry Gate, Masked 3-Emoji PIN, Device Passcode,
                Adaptive Themes (Vibrant Arcane 6-8 / Obsidian Vanguard 9-12)
     - Phase 3: Creature Sanctuary (Sovereign Sphinx, Focus Fox, 3 Dormant
                Plugin Eggs), 5-Stage Evolutions, Branching Stage 3+ Forms,
                Resume Banner, GEO Zone integration, Hall of Legends + Ghost
     - Phase 4: 6-Tier Bloom's Skill Trees, Diagnostic Skip Trials, Tier 5-6
                Hybrid Verification (Self-Rubric + Peer Guild Gate + 4-Digit
                Teacher Seal), Subject-Integrated Boss Battles, Creature Vault,
                Flame Aura Redemption Quests, Printable Codex of Mastery
     - Phase 5: Real-Time Co-op Class Raids (clears Static fog), Live Question
                Wall & Stump-the-Class Bounties, Hidden Historical Easter Eggs
     - Phase 6: Firebase Teacher Command Center (Ctrl+Shift+T / #teacher-admin)
   ========================================================================== */
import {
  EMOJI_ITEMS,
  EMOJI_PALETTE,
  initFirebase,
  subscribeLiveConfig,
  getLiveConfig,
  getAccessGateConfig,
  isDeviceUnlocked,
  verifyDevicePasscode,
  getPinLockoutState,
  checkPinResetRequired,
  completeStudentPinReset,
  loginOrCreateStudent,
  restoreStudentSession,
  generateRandomNickname,
  getLastExplorer,
  createGuestProfile,
  saveStudentDebounced,
  saveStudentImmediate,
  exportSaveCrystal,
  importSaveCrystal,
  subscribeClassRaid,
  subscribeQuestionWall,
  postToQuestionWall,
  upvoteQuestionWallItem,
  submitCapstoneOrBounty,
  getLocalSubmissions,
  addPeerReview,
} from "./vcs-firebase.js?v=5";
import { mountBloomsPyramid } from "./blooms-pyramid.js?v=4";
import {
  startLoadingOverlay,
  setLoadingProgress,
  finishLoadingOverlay,
  hideLoadingOverlay,
  isLoadingOverlayVisible
} from "./loading-overlay.js?v=1";

/* Dynamic On-Demand Module & Asset Loaders (cached in memory once fetched) */
let combatModPromise = null;
let teacherModPromise = null;
let bossesLoadPromise = null;
let geoLoadPromise = null;
let bankLoadPromise = null;
const loadedScripts = new Set();
const loadedStyles = new Set();

function loadClassicScript(src) {
  if (loadedScripts.has(src)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => { loadedScripts.add(src); resolve(); };
    s.onerror = () => reject(new Error("Failed to load " + src));
    document.head.appendChild(s);
  });
}

function loadStylesheet(href) {
  if (loadedStyles.has(href)) return Promise.resolve();
  return new Promise((resolve) => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    l.onload = () => { loadedStyles.add(href); resolve(); };
    l.onerror = () => resolve();
    document.head.appendChild(l);
  });
}

async function launchBossOrNodeTrial(opts) {
  if (!combatModPromise) {
    startLoadingOverlay({ initialPct: 30, status: "Summoning Battle Arena..." });
    combatModPromise = import("./creature-combat.js?v=5");
  }
  try {
    const mod = await combatModPromise;
    finishLoadingOverlay();
    return mod.launchBossOrNodeTrial(opts);
  } catch (err) {
    combatModPromise = null;
    hideLoadingOverlay();
    showToast("Could not load Battle Arena. Check connection and try again.", true);
  }
}

async function ensureBossesLoaded() {
  if (window.VCS_BOSS_DATA) return;
  if (!bossesLoadPromise) {
    bossesLoadPromise = loadClassicScript("data-bosses.js?v=1").catch(() => { bossesLoadPromise = null; });
  }
  await bossesLoadPromise;
}

async function ensureGeoZoneLoaded() {
  if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.open === "function") return true;
  if (!geoLoadPromise) {
    startLoadingOverlay({ initialPct: 20, status: "Charting Equal Earth World Map..." });
    geoLoadPromise = (async () => {
      await loadStylesheet("geo-zone.css?v=2");
      setLoadingProgress(40, "Summoning Cartography Engine...");
      await Promise.all([
        loadClassicScript("js/vcs-state.js?v=7"),
        loadClassicScript("data-geo.js?v=2")
      ]);
      setLoadingProgress(75, "Calibrating GEO Expeditions...");
      await loadClassicScript("geo-zone.js?v=5");
      setLoadingProgress(100, "Clearing The Static...");
      finishLoadingOverlay();
      return true;
    })().catch(() => {
      geoLoadPromise = null;
      hideLoadingOverlay();
      return false;
    });
  }
  return geoLoadPromise;
}

const SESSION_KEY = "vcs_v2_active_student";

const SUBJECT_CREATURES = [
  {
    id: "sovereign-sphinx",
    name: "Sovereign Sphinx",
    subject: "Social Studies",
    tagline: "Guardian of Geography, World History, Civics & Primary Sources",
    active: true,
    pluginPath: null,
    subDomains: ["geography", "world-history", "civics", "primary-sources"]
  },
  {
    id: "focus-fox",
    name: "Focus Fox",
    subject: "The Sanctum · Strategy",
    tagline: "Master of Harvard Project Zero Routines, Inquiry & Executive Functioning",
    active: true,
    pluginPath: null,
    subDomains: ["project-zero", "question-gen", "planning"]
  },
  {
    id: "spark-serpent",
    name: "Spark Serpent",
    subject: "Science",
    tagline: "Dormant Egg · Sealed Rift — Awaiting Faculty Guardian",
    active: false,
    pluginPath: "data/subjects/science-curriculum.json",
    subDomains: []
  },
  {
    id: "matrix-manticore",
    name: "Matrix Manticore",
    subject: "Mathematics",
    tagline: "Dormant Egg · Sealed Rift — Awaiting Faculty Guardian",
    active: false,
    pluginPath: "data/subjects/math-curriculum.json",
    subDomains: []
  },
  {
    id: "lexicon-lynx",
    name: "Lexicon Lynx",
    subject: "English Language Arts",
    tagline: "Dormant Egg · Sealed Rift — Awaiting Faculty Guardian",
    active: false,
    pluginPath: "data/subjects/ela-curriculum.json",
    subDomains: []
  }
];

const VAULT_ITEMS = [
  { id: "perk-freeze", name: "Streak Freeze", type: "perk", cost: 40, icon: "❄️", desc: "Protects your study streak on sick days or absences." },
  { id: "perk-5050", name: "Scholar's Insight (50/50)", type: "perk", cost: 30, icon: "🔍", desc: "Eliminates 2 wrong choices on any tough trial question." },
  { id: "cos-crown", name: "Crown of the Commons", type: "cosmetic", cost: 80, icon: "👑", desc: "Golden academic crest worn above your creature." },
  { id: "cos-aura-gold", name: "Solar Mythic Aura", type: "cosmetic", cost: 110, icon: "🌟", desc: "Upgrades your creature's ambient glow to radiant solar gold." },
  { id: "cos-armor", name: "Vanguard Obsidian Plate", type: "cosmetic", cost: 120, icon: "🛡️", desc: "Tactical armor filigree for Boss Battles." }
];

const EASTER_EGGS = [
  {
    id: "egg-compass",
    title: "Secret of the 1777 Vermont Constitution",
    fact: "Vermont's 1777 Constitution was the first in North America to abolish property requirements for adult male voters and restrict adult slavery in its charter (though full abolition in practice took decades).",
    charm: "🧭 Explorer's Brass Compass"
  },
  {
    id: "egg-turtle",
    title: "Bitawbagok — The Waters Between",
    fact: "Long before 1609, the Abenaki people named Lake Champlain 'Bitawbagok' (The Waters Between) and navigated its islands by birchbark canoe.",
    charm: "🐢 Abenaki Star Shell"
  },
  {
    id: "egg-tambora",
    title: "1816: Vermont's Year Without a Summer",
    fact: "After Mount Tambora erupted in Indonesia in April 1815, volcanic ash cooled global temperatures so severely that snow fell across Vermont in June 1816!",
    charm: "❄️ Volcanic Frost Prism"
  }
];

let bank = { skillTrees: [], questions: [], pzRoutines: [], decks: [] };
let bankLoaded = false;
let oerSources = [];
let profile = null;
let currentView = "sanctuary"; /* sanctuary | domain | tower | legends | vault | qwall | codex */
let activeCreatureId = "sovereign-sphinx";
let activeSubDomain = "geography";
let raidState = { title: "6-Week Campaign: Pushing Back The Static", bossName: "The Static Leviathan", maxHp: 5000, currentHp: 3850, totalHits: 42, unlockedPerk: "10% Vault Discount" };
let qWallItems = [];
let entryPin = [];
let entryGrade = "6";
let compassClicks = 0;
let turtleClicks = 0;
let raidClicks = 0;
let watchdogTimer = null;

function showToast(msg, isError = false) {
  let stack = document.getElementById("vcs-toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "vcs-toast-stack";
    stack.className = "vcs-toast-stack";
    stack.setAttribute("aria-live", "polite");
    document.body.appendChild(stack);
  }
  const el = document.createElement("div");
  el.className = "vcs-toast" + (isError ? " vcs-toast--error" : "");
  el.textContent = msg;
  stack.appendChild(el);
  setTimeout(() => { el.remove(); }, 3800);
}

function unlockEasterEgg(eggIndex) {
  const egg = EASTER_EGGS[eggIndex];
  if (!egg || !profile) return;
  profile.easterEggs = Array.isArray(profile.easterEggs) ? profile.easterEggs : [];
  const isNew = !profile.easterEggs.includes(egg.id);
  if (isNew) {
    profile.easterEggs.push(egg.id);
    profile.coins = (profile.coins || 0) + 25;
    saveStudentDebounced(profile);
  }
  window.VCS_CREATURE_ENGINE?.playSfx("evolve");
  openModal(`
    <h2>✨ Secret Historical Easter Egg (${profile.easterEggs.length}/3)!</h2>
    <h3>${esc(egg.title)}</h3>
    <p>${esc(egg.fact)}</p>
    <p style="color:var(--vcs-accent-2);font-weight:800;">Unlocked Charm: ${esc(egg.charm)}${isNew ? " (+25 Coins)" : " (Already Collected)"}</p>
    <button type="button" class="vcs-btn" id="egg-close">Awesome!</button>
  `, (panel) => panel.querySelector("#egg-close")?.addEventListener("click", closeModal));
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function applyTheme(themeName) {
  const t = themeName === "obsidian-vanguard" ? "obsidian-vanguard" : "vibrant-arcane";
  document.documentElement.setAttribute("data-theme", t);
  if (profile) {
    profile.theme = t;
    saveStudentDebounced(profile);
  }
}

function getReactionLine(creatureId) {
  const act = profile?.lastActivity?.label || "";
  if (creatureId === "sovereign-sphinx") {
    if (act.toLowerCase().includes("geo")) return "🧭 Wearing my explorer's compass! Ready to chart another region?";
    if ((profile?.halos || []).length > 0) return "💎 Our Crystalline Halo shines bright—The Static cannot hold!";
    return "📜 Choose a Geography, History, Civics, or Primary Source trail to grow stronger.";
  }
  if ((profile?.clarityAuraUntil || 0) > Date.now()) {
    return "🔮 Clarity Aura is active (+15% Social Studies EXP)! Our strategy is razor-sharp.";
  }
  return "🦊 Complete a Harvard Project Zero routine to charge our +15% Clarity Aura!";
}

async function probePluginSubjects() {
  /* Parallel non-blocking background probe — never delays first paint */
  await Promise.all(SUBJECT_CREATURES.filter((c) => !c.active && c.pluginPath).map(async (c) => {
    try {
      const res = await fetch(c.pluginPath, { method: "HEAD" });
      if (res.ok) {
        c.active = true;
        c.tagline = `Hatched! Faculty Guardian module loaded from ${c.pluginPath}`;
      }
    } catch { /* remains dormant egg */ }
  }));
}

async function ensureBankLoaded(showOverlay = false) {
  if (bankLoaded) return bank;
  if (!bankLoadPromise) {
    if (showOverlay) startLoadingOverlay({ initialPct: 35, status: "Syncing Mastery & Curriculum..." });
    bankLoadPromise = (async () => {
      try {
        const [bankRes, oerRes] = await Promise.all([
          fetch("data/v2-curriculum-bank.json?v=1"),
          fetch("data/oer-primary-sources.json?v=1").catch(() => null)
        ]);
        if (bankRes && bankRes.ok) bank = await bankRes.json();
        if (oerRes && oerRes.ok) {
          const oerJson = await oerRes.json();
          oerSources = Array.isArray(oerJson.items) ? oerJson.items : [];
        }
      } catch { /* offline fallback */ }
      if (!bank || !Array.isArray(bank.skillTrees)) bank = { skillTrees: [], questions: [], pzRoutines: [], decks: [] };
      if (oerSources.length) {
        const seen = new Set((bank.questions || []).map((q) => q.id));
        oerSources.forEach((item) => {
          if (item && item.id && !seen.has(item.id)) {
            seen.add(item.id);
            bank.questions.push(item);
          }
        });
      }
      bankLoaded = true;
      if (showOverlay) finishLoadingOverlay();
      return bank;
    })();
  }
  return bankLoadPromise;
}

/* Phase 2: Clean Teardown & Blank-Screen Watchdog (eliminates Back-button freezes) */
function teardownActiveOverlays() {
  try {
    if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.close === "function") {
      window.VCS_GEO_ZONE.close({ fromHistory: true });
    }
  } catch { /* ignore */ }
  const backdrop = document.getElementById("vcs-modal-backdrop");
  if (backdrop) backdrop.hidden = true;
  document.body.style.overflow = "";
  document.body.classList.remove("gz-paused");
  hideLoadingOverlay();
}

function renderRecoveryCard(reason) {
  teardownActiveOverlays();
  const root = document.getElementById("vcs-app-root");
  if (!root) return;
  root.innerHTML = `
    <section class="vcs-entry-gate" style="min-height:80vh;display:flex;align-items:center;justify-content:center;">
      <div class="vcs-login-card" style="max-width:460px;text-align:center;">
        <div style="font-size:2.4rem;margin-bottom:0.4rem;">🐢</div>
        <h2 style="margin:0 0 0.4rem;font-family:var(--vcs-font-display);">The Static Interrupted This Portal</h2>
        <p style="font-size:0.86rem;color:var(--vcs-muted);margin:0 0 0.9rem;">
          ${esc(reason || "Don't worry—your creatures and XP are safe.")}
        </p>
        <button type="button" class="vcs-btn vcs-btn--gold vcs-btn--full" id="vcs-recovery-btn">✨ Click to Re-Enter Sanctuary</button>
      </div>
    </section>
  `;
  root.querySelector("#vcs-recovery-btn")?.addEventListener("click", () => {
    if (profile) navigateTo("sanctuary");
    else renderEntryGate();
  });
}

function scheduleBlankScreenWatchdog() {
  clearTimeout(watchdogTimer);
  watchdogTimer = setTimeout(() => {
    const root = document.getElementById("vcs-app-root");
    if (!root) return;
    if (root.innerHTML.trim() === "" && !isLoadingOverlayVisible()) {
      if (profile) {
        currentView = "sanctuary";
        renderAppShell();
      } else {
        renderEntryGate();
      }
      if (root.innerHTML.trim() === "") {
        renderRecoveryCard("The Static briefly blocked this view — tap below to restore it.");
      }
    }
  }, 1500);
}

function navigateTo(view, opts = {}) {
  if (!opts.keepOverlays) teardownActiveOverlays();
  currentView = view || "sanctuary";
  if (opts.creatureId) activeCreatureId = opts.creatureId;
  if (opts.subDomain) activeSubDomain = opts.subDomain;
  if (!opts.fromPopstate) {
    const hash = currentView === "domain"
      ? `#domain/${activeCreatureId}/${activeSubDomain}`
      : `#${currentView}`;
    try {
      if (window.location.hash !== hash) {
        history.pushState({ view: currentView, creatureId: activeCreatureId, subDomain: activeSubDomain }, "", hash);
      }
    } catch { /* ignore */ }
  }
  renderAppShell();
  scheduleBlankScreenWatchdog();
}

/* ==========================================================================
   LOGIN & AUTHENTICATION ENGINE — VCS GATEKEEPER, MASKED PIN & AUTO-LOGOUT
   ========================================================================== */
let entryMode = "returning"; /* "returning" (default) | "new" */
let entryNickDraft = "";
let entryPinConfirm = [];
let entryConfirmStep = false; /* true during step 2 of New Student or PIN Reset confirmation */
let pinResetTarget = null; /* { studentId, displayName, grade, xp } when teacher flagged pinResetRequired */
let forgotPinVisible = false;
let lockoutInterval = null;
let heroTurtleClicks = 0;
let heroTurtleTimer = null;

/* 45-Minute Shared Chromebook Inactivity Auto-Logout (44m warn -> 60s countdown -> save & logout) */
let idleWarnTimer = null;
let idleCountdownInterval = null;
let idleListenersAttached = false;

function stopIdleMonitor() {
  clearTimeout(idleWarnTimer);
  clearInterval(idleCountdownInterval);
  idleWarnTimer = null;
  idleCountdownInterval = null;
}

async function performStudentLogout(reasonMsg) {
  stopIdleMonitor();
  closeModal();
  if (profile && !profile.isGuest) {
    await saveStudentImmediate(profile);
  }
  const wasGuest = Boolean(profile?.isGuest);
  sessionStorage.removeItem(SESSION_KEY);
  profile = null;
  currentView = "sanctuary";
  entryPin = [];
  entryPinConfirm = [];
  entryConfirmStep = false;
  pinResetTarget = null;
  entryNickDraft = "";
  entryMode = wasGuest ? "new" : "returning";
  renderEntryGate();
  if (reasonMsg) showToast(reasonMsg);
}

function resetIdleTimer() {
  if (!profile) { stopIdleMonitor(); return; }
  clearTimeout(idleWarnTimer);
  clearInterval(idleCountdownInterval);
  const warnMs = typeof window.__VCS_IDLE_WARN_MS === "number" ? window.__VCS_IDLE_WARN_MS : (44 * 60 * 1000);
  idleWarnTimer = setTimeout(() => {
    if (!profile) return;
    let secsLeft = typeof window.__VCS_IDLE_COUNTDOWN_SECS === "number" ? window.__VCS_IDLE_COUNTDOWN_SECS : 60;
    openModal(`
      <div style="text-align:center;">
        <div style="font-size:2rem;margin-bottom:0.3rem;">🛡️</div>
        <h2 style="margin:0 0 0.4rem;">Still there?</h2>
        <p id="idle-warn-text" style="font-size:0.9rem;color:var(--vcs-muted);margin:0 0 0.9rem;">
          Logging out in <strong id="idle-secs">${secsLeft}s</strong> to protect your creatures on this shared device...
        </p>
        <div style="display:flex;gap:0.55rem;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="vcs-btn vcs-btn--gold" id="idle-stay-btn">Stay Logged In</button>
          <button type="button" class="vcs-btn vcs-btn--ghost" id="idle-logout-now">Save &amp; Log Out Now</button>
        </div>
      </div>
    `, (panel) => {
      panel.querySelector("#idle-stay-btn")?.addEventListener("click", () => {
        clearInterval(idleCountdownInterval);
        closeModal();
        resetIdleTimer();
      });
      panel.querySelector("#idle-logout-now")?.addEventListener("click", () => {
        performStudentLogout("✓ Progress saved! Ready for the next explorer.");
      });
      idleCountdownInterval = setInterval(() => {
        secsLeft -= 1;
        const el = document.getElementById("idle-secs");
        if (el) el.textContent = `${Math.max(0, secsLeft)}s`;
        if (secsLeft <= 0) {
          clearInterval(idleCountdownInterval);
          performStudentLogout("⏱️ Auto-saved & logged out after 45 minutes of inactivity.");
        }
      }, 1000);
    });
  }, warnMs);
}

function ensureIdleActivityListeners() {
  if (idleListenersAttached) return;
  idleListenersAttached = true;
  let lastTouch = 0;
  const onActivity = () => {
    if (!profile) return;
    const now = Date.now();
    if (now - lastTouch < 4000) return;
    lastTouch = now;
    if (!idleCountdownInterval) resetIdleTimer();
  };
  ["pointerdown", "keydown", "touchstart", "click"].forEach((evt) => {
    window.addEventListener(evt, onActivity, { passive: true });
  });
}

function renderMaskedPinSlotsHtml(arr) {
  return [0, 1, 2].map((i) => {
    const filled = i < arr.length;
    return `<span class="vcs-pin-slot ${filled ? "is-filled" : ""}" aria-hidden="true">${filled ? "●" : "○"}</span>`;
  }).join("");
}

function renderEntryGate() {
  stopIdleMonitor();
  clearInterval(lockoutInterval);
  const root = document.getElementById("vcs-app-root");
  const gateCfg = getAccessGateConfig();
  const needsDeviceCode = !isDeviceUnlocked();
  const engine = window.VCS_CREATURE_ENGINE;
  const lastExp = getLastExplorer();
  const lockState = getPinLockoutState();

  if (!entryNickDraft && entryMode === "returning" && lastExp && lastExp.displayName) {
    entryNickDraft = lastExp.displayName;
    if (lastExp.grade) entryGrade = String(lastExp.grade);
  }

  const activePinArr = entryConfirmStep ? entryPinConfirm : entryPin;

  root.innerHTML = `
    <section class="vcs-entry-gate" id="vcs-entry-gate">
      <div class="vcs-entry-grid">
        <div class="vcs-entry-hero">
          <h1 class="vcs-wordmark">Vermont Creature School</h1>
          <div class="vcs-turtle-stage" id="hero-flying-turtle" title="Vermont Creature School Emblem" style="cursor:pointer;">
            ${engine ? engine.renderFlyingTurtleSvg() : ""}
          </div>
          <p class="vcs-tagline">Bond with your academy creature, climb Bloom's Mastery Chains, and push back <strong>The Static</strong>.</p>
          <div class="vcs-hero-pills">
            <span class="vcs-stat-chip">🛡️ Zero-PII Nickname</span>
            <span class="vcs-stat-chip">☁️ Any-Device Cloud Save</span>
            <span class="vcs-stat-chip">🎓 Grades 6, 8, 9 &amp; 12</span>
          </div>
        </div>

        <div class="vcs-login-card">
          ${needsDeviceCode ? `
            <div id="gate-device-box">
              <div style="text-align:center;margin-bottom:0.65rem;">
                <span class="vcs-stat-chip">🔒 Vermont Commons School Gate</span>
                <h2 style="margin:0.45rem 0 0.2rem;font-size:1.15rem;">Verify This Classroom Device</h2>
                <p style="font-size:0.8rem;color:var(--vcs-muted);margin:0;">Enter the <strong>VCS Access Code</strong> from your teacher (only needed once on this browser).</p>
              </div>
              <label class="vcs-field-label" for="gate-device-input">VCS Access Code</label>
              <input type="password" id="gate-device-input" class="vcs-input" placeholder="e.g. VCS-TURTLE-26" autocomplete="off">
              <div class="vcs-error-msg" id="gate-device-err" role="alert"></div>
              <button type="button" class="vcs-btn vcs-btn--gold vcs-btn--full" id="gate-device-btn">🔓 Verify Classroom Device</button>
            </div>
          ` : pinResetTarget ? `
            <div id="gate-reset-box">
              <div style="padding:0.55rem 0.75rem;border-radius:10px;background:rgba(45,212,191,0.14);border:1px solid var(--vcs-border-strong);margin-bottom:0.75rem;">
                <strong style="color:#fde047;">🔑 Teacher PIN Reset Active</strong>
                <p style="margin:0.2rem 0 0;font-size:0.8rem;color:var(--vcs-text);">
                  Welcome back, <strong>${esc(pinResetTarget.displayName)}</strong> (Grade ${esc(pinResetTarget.grade)} · ${pinResetTarget.xp} XP safe!).
                  ${entryConfirmStep ? "Tap your <strong>same 3 emojis again</strong> to confirm your new PIN." : "Choose a brand-new <strong>3-Emoji Secret PIN</strong> below."}
                </p>
              </div>
              <div class="vcs-step-head">
                <label class="vcs-field-label">${entryConfirmStep ? "Step 2: Confirm New 3-Emoji PIN" : "Step 1: Choose New 3-Emoji PIN"}</label>
                <span class="vcs-field-hint" id="gate-pin-hint">${activePinArr.length}/3 picked</span>
              </div>
              <div class="vcs-pin-display">
                <div class="vcs-pin-slots" id="gate-pin-slots" aria-label="Masked PIN slots (${activePinArr.length} of 3 entered)">${renderMaskedPinSlotsHtml(activePinArr)}</div>
                <div style="display:flex;gap:0.25rem;">
                  <button type="button" class="vcs-nav-pill" id="gate-pin-back" aria-label="Remove last emoji" style="min-height:30px;padding:0.2rem 0.5rem;font-size:0.74rem;">⌫</button>
                  <button type="button" class="vcs-nav-pill" id="gate-pin-clear" style="min-height:30px;padding:0.2rem 0.5rem;font-size:0.74rem;">Clear</button>
                </div>
              </div>
              <div class="vcs-emoji-grid" id="gate-emoji-grid" role="group" aria-label="16-Emoji PIN Keyboard">
                ${EMOJI_ITEMS.map((item) => `<button type="button" class="vcs-emoji-btn" data-em="${item.em}" aria-label="Select ${item.label} emoji">${item.em}</button>`).join("")}
              </div>
              <div class="vcs-error-msg" id="gate-login-err" role="alert"></div>
              <div style="display:flex;gap:0.45rem;">
                <button type="button" class="vcs-btn vcs-btn--ghost" id="gate-reset-cancel">Cancel</button>
                <button type="button" class="vcs-btn vcs-btn--gold" id="gate-reset-submit" style="flex:1;">
                  ${entryConfirmStep ? "✓ Save New PIN & Enter Sanctuary" : "Next: Confirm PIN &rarr;"}
                </button>
              </div>
            </div>
          ` : `
            <div id="gate-login-box">
              <div class="vcs-gate-tabs" role="tablist" aria-label="Account Mode">
                <button type="button" role="tab" class="vcs-gate-tab ${entryMode === "returning" ? "is-active" : ""}" data-gate-mode="returning" aria-selected="${entryMode === "returning"}">🔑 Returning Student</button>
                <button type="button" role="tab" class="vcs-gate-tab ${entryMode === "new" ? "is-active" : ""}" data-gate-mode="new" aria-selected="${entryMode === "new"}">✨ New Student</button>
              </div>

              ${gateCfg.rosterOnlyMode ? `
                <div style="padding:0.38rem 0.6rem;border-radius:8px;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.4);font-size:0.75rem;margin-bottom:0.55rem;">
                  📋 <strong>Roster-Only Mode:</strong> New registrations must match your teacher's Grade + Nickname list.
                </div>
              ` : ""}

              <div class="vcs-step-head">
                <label class="vcs-field-label">1. Select Your Grade (${entryGrade === "9" || entryGrade === "12" ? "Obsidian Vanguard" : "Vibrant Arcane"})</label>
              </div>
              <div class="vcs-grade-row" role="group" aria-label="Grade Level">
                ${["6", "8", "9", "12"].map((g) => `
                  <button type="button" class="vcs-grade-btn ${entryGrade === g ? "is-active" : ""}" data-entry-grade="${g}" aria-pressed="${entryGrade === g}">
                    Gr. ${g}
                  </button>
                `).join("")}
              </div>

              <div class="vcs-step-head">
                <label class="vcs-field-label" for="gate-nick-input">2. ${entryMode === "new" ? "Choose a Nickname (No real last names)" : "Your Nickname"}</label>
                <span class="vcs-field-hint" id="gate-nick-hint">${entryNickDraft.length >= 2 ? "✓ Ready" : "2–16 letters/numbers"}</span>
              </div>
              <div class="vcs-input-row" style="margin-bottom:0.6rem;">
                <input type="text" id="gate-nick-input" class="vcs-input" value="${esc(entryNickDraft)}" placeholder="e.g. AlexM" maxlength="16" autocomplete="off">
                ${entryMode === "new" ? `<button type="button" class="vcs-nav-pill" id="gate-random-nick" title="Roll a fun random nickname" style="white-space:nowrap;">🎲 Random</button>` : ""}
              </div>

              <div class="vcs-step-head">
                <label class="vcs-field-label">
                  3. ${entryMode === "new"
                    ? (entryConfirmStep ? "Confirm Your 3-Emoji Secret PIN (Step 2 of 2)" : "Create Your 3-Emoji Secret PIN (Step 1 of 2)")
                    : "Tap Your 3-Emoji Secret PIN (Masked)"}
                </label>
                <span class="vcs-field-hint" id="gate-pin-hint">${activePinArr.length}/3 picked</span>
              </div>
              <div class="vcs-pin-display">
                <div class="vcs-pin-slots" id="gate-pin-slots" aria-label="Masked PIN slots (${activePinArr.length} of 3 entered)">${renderMaskedPinSlotsHtml(activePinArr)}</div>
                <div style="display:flex;gap:0.25rem;">
                  ${entryMode === "new" && entryConfirmStep ? `<button type="button" class="vcs-nav-pill" id="gate-pin-step1" style="min-height:30px;padding:0.2rem 0.5rem;font-size:0.74rem;">&larr; Redo</button>` : ""}
                  <button type="button" class="vcs-nav-pill" id="gate-pin-back" aria-label="Remove last emoji" title="Backspace" style="min-height:30px;padding:0.2rem 0.5rem;font-size:0.74rem;">⌫</button>
                  <button type="button" class="vcs-nav-pill" id="gate-pin-clear" style="min-height:30px;padding:0.2rem 0.5rem;font-size:0.74rem;">Clear</button>
                </div>
              </div>
              <div class="vcs-emoji-grid" id="gate-emoji-grid" role="group" aria-label="16-Emoji PIN Keyboard">
                ${EMOJI_ITEMS.map((item) => `<button type="button" class="vcs-emoji-btn" data-em="${item.em}" aria-label="Select ${item.label} emoji">${item.em}</button>`).join("")}
              </div>

              <div class="vcs-error-msg" id="gate-login-err" role="alert">${lockState.locked ? `Too many tries—take a breath and try again in ${lockState.secs}s.` : ""}</div>

              <button type="button" class="vcs-btn vcs-btn--gold vcs-btn--full" id="gate-enter-btn" ${lockState.locked ? "disabled" : ""}>
                ${lockState.locked
                  ? `⏳ Locked (${lockState.secs}s)`
                  : entryMode === "new"
                    ? (entryConfirmStep ? "✨ Confirm PIN & Hatch My Creature" : "Next: Confirm 3-Emoji PIN &rarr;")
                    : "🔑 Enter Sanctuary"}
              </button>

              ${entryMode === "returning" ? `
                <div style="text-align:center;margin-top:0.45rem;">
                  <button type="button" class="vcs-link-btn" id="gate-forgot-pin-btn" style="background:none;border:none;color:var(--vcs-accent-2);font-size:0.78rem;cursor:pointer;text-decoration:underline;">Forgot PIN?</button>
                  ${forgotPinVisible ? `
                    <div id="gate-forgot-pin-msg" style="margin-top:0.35rem;padding:0.45rem 0.65rem;border-radius:8px;background:rgba(250,204,21,0.12);border:1px solid rgba(250,204,21,0.35);font-size:0.77rem;color:var(--vcs-text);">
                      Ask your teacher to reset your PIN—your creatures and XP are completely safe!
                    </div>
                  ` : ""}
                </div>
              ` : ""}

              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;margin-top:0.65rem;padding-top:0.55rem;border-top:1px solid var(--vcs-border);font-size:0.74rem;">
                <button type="button" class="vcs-nav-pill" id="gate-guest-btn" style="min-height:32px;font-size:0.74rem;">🚀 Try as Guest</button>
                <button type="button" class="vcs-nav-pill" id="gate-import-crystal" style="min-height:32px;font-size:0.74rem;">💎 Import Save Code</button>
              </div>
            </div>
          `}
        </div>
      </div>

      <footer class="vcs-entry-footer">
        <span>Vermont Creature School · Vermont Commons School</span>
        <button type="button" id="gate-faculty-link" class="vcs-faculty-link">Faculty Portal</button>
      </footer>
    </section>

    <div class="vcs-modal-backdrop" id="vcs-modal-backdrop" hidden>
      <div class="vcs-modal-panel" id="vcs-modal-panel"></div>
    </div>
  `;

  /* Hidden Teacher Entry: Triple-click Flying Turtle OR subtle footer "Faculty Portal" link */
  root.querySelector("#hero-flying-turtle")?.addEventListener("click", () => {
    heroTurtleClicks += 1;
    clearTimeout(heroTurtleTimer);
    if (heroTurtleClicks >= 3) {
      heroTurtleClicks = 0;
      openTeacherModal();
      return;
    }
    heroTurtleTimer = setTimeout(() => { heroTurtleClicks = 0; }, 900);
  });
  root.querySelector("#gate-faculty-link")?.addEventListener("click", openTeacherModal);

  /* Live 60s Brute-Force Lockout Countdown */
  if (lockState.locked) {
    lockoutInterval = setInterval(() => {
      const st = getPinLockoutState();
      const errEl = root.querySelector("#gate-login-err");
      const btnEl = root.querySelector("#gate-enter-btn");
      if (!st.locked) {
        clearInterval(lockoutInterval);
        if (errEl) errEl.textContent = "";
        if (btnEl) {
          btnEl.disabled = false;
          btnEl.textContent = entryMode === "new" ? "✨ Confirm PIN & Hatch My Creature" : "🔑 Enter Sanctuary";
        }
      } else {
        if (errEl) errEl.textContent = `Too many tries—take a breath and try again in ${st.secs}s.`;
        if (btnEl) btnEl.textContent = `⏳ Locked (${st.secs}s)`;
      }
    }, 1000);
  }

  /* 1. VCS Access Code Gate Handler */
  if (needsDeviceCode) {
    const devInput = root.querySelector("#gate-device-input");
    const submitDev = async () => {
      const res = await verifyDevicePasscode(devInput ? devInput.value : "");
      if (res.ok) {
        window.VCS_CREATURE_ENGINE?.playSfx("evolve");
        renderEntryGate();
      } else {
        const err = root.querySelector("#gate-device-err");
        if (err) err.textContent = res.error;
      }
    };
    root.querySelector("#gate-device-btn")?.addEventListener("click", submitDev);
    devInput?.addEventListener("keydown", (e) => { if (e.key === "Enter") submitDev(); });
    return;
  }

  /* Shared Emoji Grid & Backspace Keyboard Support */
  const updatePinUI = () => {
    const arr = entryConfirmStep ? entryPinConfirm : entryPin;
    const slots = root.querySelector("#gate-pin-slots");
    const hint = root.querySelector("#gate-pin-hint");
    if (slots) {
      slots.innerHTML = renderMaskedPinSlotsHtml(arr);
      slots.setAttribute("aria-label", `Masked PIN slots (${arr.length} of 3 entered)`);
    }
    if (hint) hint.textContent = arr.length === 3 ? "✓ 3/3 ready!" : `${arr.length}/3 picked`;
  };

  root.querySelectorAll("[data-em]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const arr = entryConfirmStep ? entryPinConfirm : entryPin;
      if (arr.length >= 3) return;
      arr.push(btn.dataset.em);
      updatePinUI();
      window.VCS_CREATURE_ENGINE?.playSfx("click");
    });
  });

  root.querySelector("#gate-pin-back")?.addEventListener("click", () => {
    const arr = entryConfirmStep ? entryPinConfirm : entryPin;
    arr.pop();
    updatePinUI();
  });
  root.querySelector("#gate-pin-clear")?.addEventListener("click", () => {
    if (entryConfirmStep) entryPinConfirm = [];
    else entryPin = [];
    updatePinUI();
  });
  root.querySelector("#gate-emoji-grid")?.addEventListener("keydown", (e) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const arr = entryConfirmStep ? entryPinConfirm : entryPin;
      arr.pop();
      updatePinUI();
    }
  });

  /* 2. Teacher-Authorized PIN Reset Flow */
  if (pinResetTarget) {
    root.querySelector("#gate-reset-cancel")?.addEventListener("click", () => {
      pinResetTarget = null;
      entryPin = [];
      entryPinConfirm = [];
      entryConfirmStep = false;
      renderEntryGate();
    });
    root.querySelector("#gate-reset-submit")?.addEventListener("click", async () => {
      const errEl = root.querySelector("#gate-login-err");
      if (!entryConfirmStep) {
        if (entryPin.length !== 3) {
          errEl.textContent = "Tap 3 emojis to choose your new Secret PIN.";
          return;
        }
        entryConfirmStep = true;
        entryPinConfirm = [];
        renderEntryGate();
        return;
      }
      if (entryPinConfirm.length !== 3) {
        errEl.textContent = "Tap all 3 emojis again to confirm your new PIN.";
        return;
      }
      if (entryPin.join("") !== entryPinConfirm.join("")) {
        entryPinConfirm = [];
        updatePinUI();
        errEl.textContent = "Those 3 emojis didn't match your first entry. Try confirming again!";
        return;
      }
      const res = await completeStudentPinReset({
        grade: pinResetTarget.grade,
        nickname: pinResetTarget.displayName,
        newPinArray: entryPin
      });
      if (!res.ok) {
        errEl.textContent = res.error;
        return;
      }
      profile = res.profile;
      pinResetTarget = null;
      entryPin = [];
      entryPinConfirm = [];
      entryConfirmStep = false;
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ studentId: profile.studentId, pinHash: profile.pinHash }));
      applyTheme(profile.theme);
      window.VCS_CREATURE_ENGINE?.playSfx("evolve");
      showToast(`🔑 New PIN saved! Welcome back, ${profile.displayName} — all ${profile.xp} XP intact!`);
      renderAppShell();
    });
    return;
  }

  /* 3. Returning & New Student Flows */
  const nickInput = root.querySelector("#gate-nick-input");

  root.querySelectorAll("[data-gate-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      entryMode = btn.dataset.gateMode;
      entryNickDraft = nickInput ? nickInput.value.trim() : entryNickDraft;
      entryPin = [];
      entryPinConfirm = [];
      entryConfirmStep = false;
      forgotPinVisible = false;
      if (entryMode === "new" && lastExp && entryNickDraft === lastExp.displayName) entryNickDraft = "";
      renderEntryGate();
    });
  });

  root.querySelectorAll("[data-entry-grade]").forEach((btn) => {
    btn.addEventListener("click", () => {
      entryGrade = btn.dataset.entryGrade;
      applyTheme((entryGrade === "9" || entryGrade === "12") ? "obsidian-vanguard" : "vibrant-arcane");
      renderEntryGate();
    });
  });

  nickInput?.addEventListener("input", () => {
    entryNickDraft = nickInput.value.trim();
    const h = root.querySelector("#gate-nick-hint");
    if (h) h.textContent = entryNickDraft.length >= 2 ? "✓ Ready" : "2–16 letters/numbers";
  });
  nickInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") root.querySelector("#gate-enter-btn")?.click();
  });

  root.querySelector("#gate-random-nick")?.addEventListener("click", () => {
    entryNickDraft = generateRandomNickname();
    if (nickInput) nickInput.value = entryNickDraft;
    const h = root.querySelector("#gate-nick-hint");
    if (h) h.textContent = "✓ Ready";
    window.VCS_CREATURE_ENGINE?.playSfx("click");
  });

  root.querySelector("#gate-pin-step1")?.addEventListener("click", () => {
    entryConfirmStep = false;
    entryPin = [];
    entryPinConfirm = [];
    renderEntryGate();
  });

  root.querySelector("#gate-forgot-pin-btn")?.addEventListener("click", () => {
    forgotPinVisible = !forgotPinVisible;
    renderEntryGate();
  });

  root.querySelector("#gate-enter-btn")?.addEventListener("click", async () => {
    const errEl = root.querySelector("#gate-login-err");
    const nick = (nickInput ? nickInput.value : "").trim();
    entryNickDraft = nick;

    if (nick.length < 2) {
      errEl.textContent = "Step 2: Type your nickname (2–16 letters/numbers).";
      nickInput?.focus();
      return;
    }

    /* Check if Teacher flagged pinResetRequired BEFORE asking for old PIN */
    if (entryMode === "returning") {
      const resetCheck = await checkPinResetRequired(entryGrade, nick);
      if (resetCheck.required) {
        pinResetTarget = resetCheck;
        entryPin = [];
        entryPinConfirm = [];
        entryConfirmStep = false;
        renderEntryGate();
        return;
      }
    }

    /* New Student 2-Step PIN Confirmation */
    if (entryMode === "new") {
      if (!entryConfirmStep) {
        if (entryPin.length !== 3) {
          errEl.textContent = `Tap ${3 - entryPin.length} more emoji${3 - entryPin.length === 1 ? "" : "s"} to create your 3-Emoji PIN.`;
          return;
        }
        entryConfirmStep = true;
        entryPinConfirm = [];
        renderEntryGate();
        return;
      }
      if (entryPinConfirm.length !== 3) {
        errEl.textContent = `Confirm your PIN: tap ${3 - entryPinConfirm.length} more emoji${3 - entryPinConfirm.length === 1 ? "" : "s"}.`;
        return;
      }
      if (entryPin.join("") !== entryPinConfirm.join("")) {
        entryPinConfirm = [];
        updatePinUI();
        errEl.textContent = "Your confirmation emojis didn't match. Tap your 3 emojis again (or click Redo).";
        return;
      }
    } else if (entryPin.length !== 3) {
      errEl.textContent = `Tap ${3 - entryPin.length} more emoji${3 - entryPin.length === 1 ? "" : "s"} to complete your 3-Emoji PIN.`;
      return;
    }

    errEl.textContent = "Opening the Sanctuary gates...";
    const res = await loginOrCreateStudent({ nickname: nick, pinArray: entryPin, grade: entryGrade, mode: entryMode });
    if (res.pinResetRequired) {
      pinResetTarget = res;
      entryPin = [];
      entryPinConfirm = [];
      entryConfirmStep = false;
      renderEntryGate();
      return;
    }
    if (!res.ok) {
      if (res.locked) {
        renderEntryGate();
        return;
      }
      if (res.duplicate) {
        entryConfirmStep = false;
        entryPinConfirm = [];
      }
      errEl.textContent = res.error;
      return;
    }
    profile = res.profile;
    entryPin = [];
    entryPinConfirm = [];
    entryConfirmStep = false;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ studentId: profile.studentId, pinHash: profile.pinHash }));
    applyTheme(profile.theme);
    window.VCS_CREATURE_ENGINE?.playSfx("evolve");
    showToast(res.isNew ? `✨ Welcome to Vermont Creature School, ${profile.displayName}!` : `👋 Welcome back, ${profile.displayName}!`);
    renderAppShell();
  });

  root.querySelector("#gate-guest-btn")?.addEventListener("click", () => {
    profile = createGuestProfile(entryGrade);
    applyTheme(profile.theme);
    window.VCS_CREATURE_ENGINE?.playSfx("hit");
    showToast("🚀 Playing as Guest — register anytime to save across devices!");
    renderAppShell();
  });

  root.querySelector("#gate-import-crystal")?.addEventListener("click", () => {
    openModal(`
      <h2 style="margin-top:0;">💎 Import Save Code</h2>
      <p style="font-size:0.84rem;color:var(--vcs-muted);">Paste your emergency Save Crystal code below to restore your creature on this browser:</p>
      <textarea id="imp-crystal-input" class="vcs-input" rows="4" placeholder="VCS-CRYSTAL-V2:..."></textarea>
      <div id="imp-crystal-err" class="vcs-error-msg"></div>
      <div style="display:flex;gap:0.5rem;margin-top:0.5rem;">
        <button type="button" class="vcs-btn vcs-btn--gold" id="imp-crystal-go">Restore Creature</button>
        <button type="button" class="vcs-btn vcs-btn--ghost" id="imp-crystal-cancel">Cancel</button>
      </div>
    `, (panel) => {
      panel.querySelector("#imp-crystal-cancel")?.addEventListener("click", closeModal);
      panel.querySelector("#imp-crystal-go")?.addEventListener("click", () => {
        const res = importSaveCrystal(panel.querySelector("#imp-crystal-input").value);
        if (!res.ok) { panel.querySelector("#imp-crystal-err").textContent = res.error; return; }
        profile = res.profile;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ studentId: profile.studentId, pinHash: profile.pinHash }));
        applyTheme(profile.theme);
        closeModal();
        showToast("💎 Save Code restored cleanly!");
        renderAppShell();
      });
    });
  });
}

/* ==========================================================================
   MAIN SANCTUARY APP SHELL & ROUTING
   ========================================================================== */
function renderAppShell() {
  ensureIdleActivityListeners();
  resetIdleTimer();
  const root = document.getElementById("vcs-app-root");
  const fogRemaining = Math.max(0.1, (raidState.currentHp || 0) / Math.max(1, raidState.maxHp || 5000));
  window.VCS_CREATURE_ENGINE?.setStaticFogLevel(fogRemaining);
  const soundOff = localStorage.getItem("vcs_v2_sound") === "off";

  root.innerHTML = `
    <div class="vcs-app-shell">
      <header class="vcs-hud-bar">
        <div class="vcs-container vcs-hud-inner">
          <button type="button" class="vcs-hud-brand" id="hud-home-btn" title="Vermont Creature School Sanctuary">
            <span id="hud-turtle-icon">🐢</span> <span>Vermont Creature School</span>
          </button>

          <nav class="vcs-hud-nav" aria-label="Sanctuary Navigation">
            <button type="button" class="vcs-nav-pill ${currentView === "sanctuary" ? "is-active" : ""}" data-nav="sanctuary">Sanctuary</button>
            <button type="button" class="vcs-nav-pill ${currentView === "tower" ? "is-active" : ""}" data-nav="tower">⚔️ Grandmasters</button>
            <button type="button" class="vcs-nav-pill ${currentView === "legends" ? "is-active" : ""}" data-nav="legends">🏆 Legends</button>
            <button type="button" class="vcs-nav-pill ${currentView === "vault" ? "is-active" : ""}" data-nav="vault" data-hide-on-focus-lock="true">🪙 Vault</button>
            <button type="button" class="vcs-nav-pill ${currentView === "qwall" ? "is-active" : ""}" data-nav="qwall">💬 Wall</button>
            <button type="button" class="vcs-nav-pill ${currentView === "codex" ? "is-active" : ""}" data-nav="codex">📖 Study Guide</button>
            <a class="vcs-nav-pill" href="classroom.html" style="text-decoration:none;">📽️ Class</a>
          </nav>

          <div class="vcs-hud-stats">
            <button type="button" class="vcs-stat-chip" id="hud-grade-btn" title="Click to switch Grade Level (6 / 8 / 9 / 12)" style="cursor:pointer;">Gr.${esc(profile.grade)}</button>
            <span class="vcs-stat-chip" title="Mastery Experience">⚡ ${profile.xp || 0} XP</span>
            <span class="vcs-stat-chip" title="Vault Coins" data-hide-on-focus-lock="true">🪙 ${profile.coins || 0}</span>
            <span class="vcs-stat-chip" title="Flame Aura Streak">🔥 ${profile.streak || 1}d</span>
            <button type="button" class="vcs-nav-pill" id="hud-sound-btn" title="${soundOff ? "Unmute sound effects" : "Mute sound effects"}" aria-label="Toggle sound">${soundOff ? "🔇" : "🔊"}</button>
            <button type="button" class="vcs-nav-pill" id="hud-theme-btn" title="Switch Vibrant Arcane / Obsidian Vanguard theme" aria-label="Switch theme">🎨</button>
            <button type="button" class="vcs-nav-pill vcs-logout-pill" id="hud-logout-btn" title="${profile.isGuest ? "Register a Nickname + 3-Emoji PIN to save progress" : "Save progress and log out on this Chromebook"}">${profile.isGuest ? "Save Progress" : "🚪 Log Out"}</button>
          </div>
        </div>
      </header>

      <main class="vcs-main-stage">
        <div class="vcs-container" id="vcs-view-host"></div>
      </main>

      <footer class="vcs-footer">
        <div class="vcs-container vcs-footer-inner">
          <span><strong>Vermont Creature School</strong> · Vermont Commons School · Signed in as <strong>${esc(profile.displayName)}</strong>${profile.curriculumArchitect ? " · 🏛️ Curriculum Architect" : ""}</span>
          <div style="display:flex;gap:0.65rem;align-items:center;">
            <button type="button" class="vcs-easter-compass" id="footer-easter-compass" title="An ancient brass compass...">🧭</button>
            <button type="button" class="vcs-faculty-link" id="footer-teacher-btn">Faculty Portal</button>
          </div>
        </div>
      </footer>
    </div>

    <div class="vcs-modal-backdrop" id="vcs-modal-backdrop" hidden>
      <div class="vcs-modal-panel" id="vcs-modal-panel"></div>
    </div>
  `;

  root.querySelector("#hud-home-btn")?.addEventListener("click", () => {
    turtleClicks += 1;
    if (turtleClicks === 5) {
      turtleClicks = 0;
      unlockEasterEgg(1);
      return;
    }
    navigateTo("sanctuary");
  });
  root.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateTo(btn.dataset.nav);
    });
  });
  root.querySelector("#hud-grade-btn")?.addEventListener("click", () => {
    const order = ["6", "8", "9", "12"];
    const nextG = order[(order.indexOf(String(profile.grade)) + 1) % order.length];
    profile.grade = nextG;
    saveStudentDebounced(profile);
    showToast(`Switched active curriculum filter to Grade ${nextG}`);
    renderAppShell();
  });
  root.querySelector("#hud-sound-btn")?.addEventListener("click", () => {
    const nextOff = localStorage.getItem("vcs_v2_sound") !== "off";
    localStorage.setItem("vcs_v2_sound", nextOff ? "off" : "on");
    showToast(nextOff ? "🔇 Sound effects muted" : "🔊 Sound effects enabled");
    renderAppShell();
  });
  root.querySelector("#hud-theme-btn")?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "obsidian-vanguard" ? "vibrant-arcane" : "obsidian-vanguard";
    applyTheme(next);
    showToast(next === "obsidian-vanguard" ? "🎨 Theme: Obsidian Vanguard (9–12)" : "🎨 Theme: Vibrant Arcane (6–8)");
  });
  root.querySelector("#hud-logout-btn")?.addEventListener("click", () => {
    performStudentLogout("✓ Saved & logged out cleanly! Ready for the next student.");
  });
  root.querySelector("#footer-teacher-btn")?.addEventListener("click", openTeacherModal);
  root.querySelector("#footer-easter-compass")?.addEventListener("click", () => {
    compassClicks += 1;
    if (compassClicks === 3) {
      compassClicks = 0;
      unlockEasterEgg(0);
    }
  });

  const host = root.querySelector("#vcs-view-host");
  const needsBank = ["domain", "legends", "codex"].includes(currentView);
  const needsBosses = ["domain", "tower"].includes(currentView);

  const mountTargetView = () => {
    if (currentView === "sanctuary") renderSanctuaryView(host);
    else if (currentView === "domain") renderDomainView(host);
    else if (currentView === "tower") renderGrandmasterTower(host);
    else if (currentView === "legends") renderHallOfLegends(host);
    else if (currentView === "vault") renderCreatureVault(host);
    else if (currentView === "qwall") renderQuestionWallView(host);
    else if (currentView === "codex") renderCodexView(host);
  };

  if ((needsBank && !bankLoaded) || (needsBosses && !window.VCS_BOSS_DATA)) {
    const viewSnapshot = currentView;
    startLoadingOverlay({ initialPct: 30, status: "Syncing Mastery & Halos..." });
    Promise.all([
      needsBank ? ensureBankLoaded(false) : Promise.resolve(),
      needsBosses ? ensureBossesLoaded() : Promise.resolve()
    ]).then(() => {
      finishLoadingOverlay();
      if (currentView === viewSnapshot && document.body.contains(host)) {
        mountTargetView();
      }
    }).catch(() => {
      hideLoadingOverlay();
      mountTargetView();
    });
  } else {
    mountTargetView();
  }
}

/* ==========================================================================
   PHASE 3: CREATURE SANCTUARY (SQUAD + DORMANT EGGS + RESUME + CO-OP RAID)
   ========================================================================== */
function renderSanctuaryView(host) {
  const engine = window.VCS_CREATURE_ENGINE;
  const raidPct = Math.round(((raidState.currentHp || 0) / Math.max(1, raidState.maxHp || 5000)) * 100);
  const clearedPct = 100 - raidPct;

  host.innerHTML = `
    ${profile.lastActivity ? `
      <div class="vcs-resume-strip">
        <div>
          <strong style="color:var(--vcs-accent-2);">⚡ Pick Up Where You Left Off:</strong>
          <span>${esc(profile.lastActivity.label)}</span>
        </div>
        <button type="button" class="vcs-btn vcs-btn--gold" id="sanctuary-resume-btn">Resume Quest &rarr;</button>
      </div>
    ` : ""}

    <div class="vcs-raid-banner">
      <div class="vcs-raid-top">
        <div>
          <span style="font-family:var(--vcs-font-mono);font-size:0.72rem;color:var(--vcs-accent-2);text-transform:uppercase;">Live Co-op Class Raid · ${esc(raidState.title)}</span>
          <h2 id="raid-cleared-title" style="margin:0.15rem 0 0;font-size:1.1rem;cursor:pointer;" title="The Static weakens as your class answers accurately">${esc(raidState.bossName)} — Static Fog Cleared: ${clearedPct}%</h2>
        </div>
        <span class="vcs-stat-chip" id="raid-hp-text">HP ${raidState.currentHp} / ${raidState.maxHp} · ${raidState.totalHits} Class Hits</span>
      </div>
      <div class="vcs-bar-track"><div class="vcs-bar-fill" id="raid-hp-fill" style="width:${raidPct}%;"></div></div>
      <div style="display:flex;justify-content:space-between;font-size:0.76rem;color:var(--vcs-muted);margin-top:0.35rem;flex-wrap:wrap;gap:0.4rem;">
        <span>Every mastered node &amp; boss hit weakens the World Boss across all classmates' screens!</span>
        <span>Class Perk: <strong>${esc(raidState.unlockedPerk)}</strong></span>
      </div>
    </div>

    <h2 style="margin:0 0 0.7rem;font-family:var(--vcs-font-display);">Your Academy Creature Squad (Grade ${esc(profile.grade)})</h2>
    <div class="vcs-squad-grid">
      ${SUBJECT_CREATURES.map((c) => {
        const cState = profile.creatures?.[c.id] || { xp: 0, stage: 1 };
        const stage = engine ? engine.getStageFromXp(cState.xp) : 1;
        const stageName = engine ? engine.STAGE_NAMES[stage - 1] : "Hatchling";
        const branch = engine ? engine.getBranchIdentity(profile.playstyleStats, stage) : null;
        const cHalos = (profile.halos || []).filter((h) => h.subject === c.id);
        return `
          <article class="vcs-creature-card ${c.active ? "" : "vcs-creature-card--dormant"}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.4rem;">
              <div>
                <span style="font-size:0.72rem;font-weight:800;text-transform:uppercase;color:var(--vcs-accent-2);">${esc(c.subject)}</span>
                <h3 style="margin:0.1rem 0 0;font-size:1.15rem;">${esc(c.name)}</h3>
              </div>
              ${c.active ? `<span class="vcs-stat-chip">Stage ${stage} · ${stageName}</span>` : `<span class="vcs-stat-chip">🔒 Sealed Rift</span>`}
            </div>

            <div class="vcs-creature-stage">
              ${engine ? engine.renderCreatureSvg(c.id, { stage, equipped: cState.equipped, halos: cHalos, flameLevel: profile.flameAura?.level || 1, branch, dormant: !c.active }) : ""}
            </div>

            ${c.active ? (() => {
              const thresholds = [0, 120, 350, 700, 1200];
              const nextGoal = thresholds[Math.min(4, stage)] || 1200;
              const pct = stage >= 5 ? 100 : Math.min(100, Math.round(((cState.xp || 0) / nextGoal) * 100));
              const nextLabel = stage >= 5 ? "MAX MYTHIC STAGE" : `${cState.xp || 0} / ${nextGoal} XP -> ${engine.STAGE_NAMES[stage]}`;
              return `
                <div class="vcs-evo-bar-wrap">
                  <div class="vcs-evo-bar-head"><span>Evolution Progress</span><span>${nextLabel}</span></div>
                  <div class="vcs-bar-track" style="height:8px;"><div class="vcs-bar-fill" style="width:${pct}%;background:linear-gradient(90deg,#2dd4bf,#fde047);"></div></div>
                </div>
              `;
            })() : ""}

            <p style="margin:0;font-size:0.82rem;color:var(--vcs-muted);">${esc(c.tagline)}</p>
            ${c.active && branch ? `<div style="font-size:0.76rem;color:${branch.color};font-weight:800;">★ Branch Form: ${esc(branch.label)}</div>` : ""}
            ${c.active ? `<div class="vcs-creature-speech">${esc(getReactionLine(c.id))}</div>` : ""}

            ${c.active
              ? `<button type="button" class="vcs-btn vcs-btn--full" data-open-creature="${c.id}">Enter ${esc(c.name)}'s Domain &rarr;</button>`
              : `<button type="button" class="vcs-btn vcs-btn--ghost vcs-btn--full" disabled>Dormant Egg · Drop JSON to Hatch</button>`}
          </article>
        `;
      }).join("")}
    </div>
  `;

  host.querySelector("#raid-cleared-title")?.addEventListener("click", () => {
    raidClicks += 1;
    if (raidClicks === 3) {
      raidClicks = 0;
      unlockEasterEgg(2);
    }
  });

  host.querySelector("#sanctuary-resume-btn")?.addEventListener("click", () => {
    navigateTo("domain", {
      creatureId: profile.lastActivity.creatureId || "sovereign-sphinx",
      subDomain: profile.lastActivity.subDomain || "geography"
    });
  });

  host.querySelectorAll("[data-open-creature]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cid = btn.dataset.openCreature;
      const c = SUBJECT_CREATURES.find((x) => x.id === cid);
      navigateTo("domain", { creatureId: cid, subDomain: c?.subDomains?.[0] || "geography" });
    });
  });
}

/* ==========================================================================
   PHASE 4: DOMAIN PAGE, 6-TIER BLOOM'S SKILL TREES, GEO ZONE & PZ ROUTINES
   ========================================================================== */
function renderDomainView(host) {
  const creature = SUBJECT_CREATURES.find((c) => c.id === activeCreatureId) || SUBJECT_CREATURES[0];
  const trees = (bank.skillTrees || []).filter((t) => t.creatureId === activeCreatureId);
  const currentTree = trees.find((t) => t.id === activeSubDomain) || trees[0];
  const bosses = (window.VCS_BOSS_DATA && window.VCS_BOSS_DATA.BOSSES) || [];

  host.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.85rem;">
      <div>
        <button type="button" class="vcs-nav-pill" id="dom-back-btn">&larr; Back to Sanctuary</button>
        <h2 style="margin:0.45rem 0 0;font-family:var(--vcs-font-display);">${esc(creature.name)} · ${esc(creature.subject)} (Grade ${esc(profile.grade)})</h2>
      </div>
      <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
        ${activeSubDomain === "geography" ? `<button type="button" class="vcs-btn vcs-btn--gold" id="dom-launch-geo">🌍 Launch Interactive GEO Zone Map</button>` : ""}
        ${activeCreatureId === "sovereign-sphinx" ? `<button type="button" class="vcs-btn vcs-btn--ghost" id="dom-study-decks">🃏 Study Decks (Flashcards)</button>` : ""}
        <button type="button" class="vcs-btn vcs-btn--ghost" id="dom-skip-trial">⚡ Diagnostic Skip Trial (Leapfrog Tiers 1–2)</button>
      </div>
    </div>

    <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.9rem;">
      ${trees.map((t) => `
        <button type="button" class="vcs-nav-pill ${t.id === activeSubDomain ? "is-active" : ""}" data-sd="${t.id}">
          ${t.icon} ${esc(t.label)}
        </button>
      `).join("")}
    </div>

    ${(() => {
      const engine = window.VCS_CREATURE_ENGINE;
      const cState = profile.creatures?.[activeCreatureId] || { xp: 0, stage: 1, equipped: {} };
      const curXp = cState.xp || 0;
      const curStage = engine ? engine.getStageFromXp(curXp) : 1;
      const thresholds = engine?.STAGE_THRESHOLDS || [0, 120, 350, 700, 1200];
      const names = engine?.STAGE_NAMES || ["Hatchling", "Apprentice", "Guardian", "Ascendant", "Mythic"];
      const trending = engine?.getTrendingBranch?.(profile.playstyleStats) || { id: "sage", label: "Sage / Oracle" };
      const branches = [
        { id: "sage", label: "Sage / Oracle", icon: "✨", desc: "High Accuracy & Primary Sources" },
        { id: "vanguard", label: "Vanguard / Striker", icon: "⚡", desc: "GEO Zone & Speed Mastery" },
        { id: "architect", label: "Architect / Tactician", icon: "🔮", desc: "Project Zero & Inquiry" }
      ];
      return `
        <section class="vcs-evo-roadmap" aria-label="Creature Evolution Roadmap">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;">
            <strong style="font-size:0.92rem;">🧬 ${esc(creature.name)} 5-Stage Evolution Roadmap</strong>
            <span class="vcs-stat-chip">Current XP: ${curXp} · Stage ${curStage}/5 (${names[curStage - 1]})</span>
          </div>
          <div class="vcs-evo-steps">
            ${names.map((stName, i) => {
              const sNum = i + 1;
              const req = thresholds[i];
              const unlocked = curXp >= req;
              const isCur = sNum === curStage;
              return `
                <div class="vcs-evo-step ${unlocked ? "is-unlocked" : "is-locked"} ${isCur ? "is-current" : ""}">
                  ${engine ? engine.renderCreatureSvg(activeCreatureId, { stage: sNum, silhouette: !unlocked, equipped: unlocked ? cState.equipped : null, width: 78, height: 64 }) : ""}
                  <strong style="font-size:0.78rem;">Stage ${sNum} · ${stName}</strong>
                  <span style="font-size:0.7rem;color:${unlocked ? "#6ee7b7" : "var(--vcs-accent-2)"};">
                    ${unlocked ? "✓ Unlocked" : `${curXp} / ${req} XP`}
                  </span>
                </div>
              `;
            }).join("")}
          </div>
          <div class="vcs-branch-row">
            ${branches.map((br) => `
              <div class="vcs-branch-pill ${trending.id === br.id ? "is-trending" : ""}">
                <strong>${br.icon} ${br.label}</strong> ${trending.id === br.id ? '<span style="color:var(--vcs-accent-2);">(Trending!)</span>' : ""}<br>
                <span style="color:var(--vcs-muted);font-size:0.72rem;">Stage 3+ · ${br.desc}</span>
              </div>
            `).join("")}
          </div>
        </section>
      `;
    })()}

    <div id="dom-bloom-pyramid-slot" style="margin-bottom:1rem;"></div>

    <div id="dom-combat-slot"></div>

    ${activeSubDomain === "project-zero" ? renderProjectZeroQuickStrip() : ""}

    <div class="vcs-tree-grid">
      ${(currentTree?.nodes || []).map((node) => {
        const mastered = Boolean(profile.masteredNodes?.[node.id]);
        const prereqMet = !node.prerequisiteId || Boolean(profile.masteredNodes?.[node.prerequisiteId]);
        const boss = node.miniBossId ? bosses.find((b) => b.id === node.miniBossId) : null;
        return `
          <div class="vcs-node-card ${!prereqMet ? "is-locked" : ""} ${mastered ? "is-mastered" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="v2-bloom-chip v2-bloom-chip--l${node.bloomsTier}">Tier ${node.bloomsTier} · ${esc(node.bloomsName)} (${esc(node.tierBadge)})</span>
              <span>${mastered ? "✓ Mastered" : prereqMet ? "Unlocked" : "🔒 Locked"}</span>
            </div>
            <h3 style="margin:0.2rem 0 0;font-size:0.95rem;">${esc(node.title)}</h3>
            ${boss ? `<div style="font-size:0.78rem;color:var(--vcs-accent-2);">⚔️ Trial Grandmaster: ${esc(boss.name)}</div>` : ""}
            ${node.requiresHybridSeal ? `<div style="font-size:0.76rem;color:var(--vcs-muted);">Hybrid Capstone: Self-Rubric + Peer Guild Gate + 4-Digit Teacher Seal</div>` : ""}
            <div style="margin-top:auto;padding-top:0.45rem;">
              ${!prereqMet
                ? `<button type="button" class="vcs-btn vcs-btn--ghost vcs-btn--full" disabled>Master Tier ${node.bloomsTier - 1} First</button>`
                : node.requiresHybridSeal
                  ? `<button type="button" class="vcs-btn vcs-btn--gold vcs-btn--full" data-capstone-node="${node.id}">✍️ Open Tier ${node.bloomsTier} Capstone</button>`
                  : `<button type="button" class="vcs-btn vcs-btn--full" data-battle-node="${node.id}">${boss ? "⚔️ Challenge Grandmaster" : "Play Mastery Trial"}</button>`}
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;

  mountBloomsPyramid({
    mountEl: host.querySelector("#dom-bloom-pyramid-slot"),
    profile,
    bank,
    creatureId: activeCreatureId,
    scopeCreatureId: activeCreatureId,
    onLaunchQuest: (cid, sd) => {
      if (cid !== activeCreatureId || sd !== activeSubDomain) {
        navigateTo("domain", { creatureId: cid, subDomain: sd });
      } else {
        host.querySelector(".vcs-tree-grid")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  });

  host.querySelector("#dom-back-btn")?.addEventListener("click", () => { navigateTo("sanctuary"); });
  host.querySelectorAll("[data-sd]").forEach((btn) => {
    btn.addEventListener("click", () => { navigateTo("domain", { creatureId: activeCreatureId, subDomain: btn.dataset.sd }); });
  });
  host.querySelector("#dom-launch-geo")?.addEventListener("click", async () => {
    profile.lastActivity = { creatureId: "sovereign-sphinx", subDomain: "geography", label: "GEO Zone World Map Expedition" };
    profile.playstyleStats.speedGeoWins = (profile.playstyleStats.speedGeoWins || 0) + 1;
    saveStudentDebounced(profile);
    const loaded = await ensureGeoZoneLoaded();
    if (loaded && window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.open === "function") {
      window.VCS_GEO_ZONE.open();
    } else {
      showToast("GEO Zone Map could not load right now — check your connection and try again.", true);
    }
  });

  host.querySelector("#dom-study-decks")?.addEventListener("click", () => {
    const g = String(profile.grade || "6");
    const gradeDecks = (bank.decks || []).filter((d) => String(d.grade) === g);
    const decksToUse = gradeDecks.length ? gradeDecks : (bank.decks || []);
    const allCards = decksToUse.flatMap((d) => (d.cards || []).map((c) => ({ ...c, deckTitle: d.title })));
    if (!allCards.length) { showToast("No flashcards found for this grade yet.", true); return; }
    let ci = 0;
    let flipped = false;
    function renderCard(panel) {
      const card = allCards[ci % allCards.length];
      panel.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
          <div>
            <span class="vcs-stat-chip">🃏 Study Decks · Grade ${esc(g)} (${(ci % allCards.length) + 1}/${allCards.length})</span>
            <h2 style="margin:0.3rem 0 0;font-size:1.05rem;">${esc(card.deckTitle || "Social Studies Flashcards")}</h2>
          </div>
          <button type="button" class="vcs-nav-pill" id="fc-close">&times; Close</button>
        </div>
        <div class="vcs-flashcard" id="fc-card" tabindex="0" role="button" aria-label="Flip flashcard">
          <span style="font-size:0.72rem;text-transform:uppercase;color:var(--vcs-accent-2);font-weight:800;">${flipped ? "Definition / Evidence" : "Term / Concept (Click to Flip)"}</span>
          <div style="font-size:1.05rem;font-weight:700;line-height:1.45;">${esc(flipped ? (card.def || card.back || "") : (card.term || card.front || ""))}</div>
        </div>
        <div style="display:flex;justify-content:space-between;gap:0.5rem;margin-top:0.85rem;flex-wrap:wrap;">
          <button type="button" class="vcs-btn vcs-btn--ghost" id="fc-flip">🔄 Flip Card</button>
          <button type="button" class="vcs-btn vcs-btn--gold" id="fc-gotit">✓ Got It! (+10 XP &amp; Next)</button>
        </div>
      `;
      panel.querySelector("#fc-close")?.addEventListener("click", closeModal);
      const doFlip = () => { flipped = !flipped; renderCard(panel); };
      panel.querySelector("#fc-card")?.addEventListener("click", doFlip);
      panel.querySelector("#fc-flip")?.addEventListener("click", doFlip);
      panel.querySelector("#fc-gotit")?.addEventListener("click", () => {
        profile.xp = (profile.xp || 0) + 10;
        if (profile.creatures?.["sovereign-sphinx"]) {
          profile.creatures["sovereign-sphinx"].xp = (profile.creatures["sovereign-sphinx"].xp || 0) + 10;
          profile.creatures["sovereign-sphinx"].stage = window.VCS_CREATURE_ENGINE.getStageFromXp(profile.creatures["sovereign-sphinx"].xp);
        }
        saveStudentDebounced(profile);
        window.VCS_CREATURE_ENGINE?.playSfx("click");
        ci += 1;
        flipped = false;
        renderCard(panel);
      });
    }
    openModal("", renderCard);
  });

  /* Harvard Project Zero routine completion -> grants +15% Clarity Aura for 20 min */
  host.querySelector("#pz-complete-clarity-btn")?.addEventListener("click", () => {
    const prevStage = profile.creatures["focus-fox"].stage || 1;
    profile.clarityAuraUntil = Date.now() + 20 * 60 * 1000;
    profile.playstyleStats.reflectionWins = (profile.playstyleStats.reflectionWins || 0) + 1;
    profile.xp = (profile.xp || 0) + 35;
    profile.creatures["focus-fox"].xp = (profile.creatures["focus-fox"].xp || 0) + 35;
    profile.creatures["focus-fox"].stage = window.VCS_CREATURE_ENGINE.getStageFromXp(profile.creatures["focus-fox"].xp);
    saveStudentDebounced(profile);
    window.VCS_CREATURE_ENGINE?.playSfx("evolve");
    showToast("🔮 +15% Clarity Aura active for 20 min on all Social Studies battles!");
    renderAppShell();
    if (profile.creatures["focus-fox"].stage > prevStage) {
      showEvolutionModal("focus-fox", profile.creatures["focus-fox"].stage);
    }
  });

  function getGradeFilteredQuestions(subDom) {
    const g = String(profile.grade || "6");
    let pool = (bank.questions || []).filter((q) => String(q.grade) === g && q.subDomain === subDom);
    if (pool.length < 4) pool = (bank.questions || []).filter((q) => String(q.grade) === g);
    if (pool.length < 4) pool = bank.questions || [];
    return pool.slice().sort(() => Math.random() - 0.5);
  }

  host.querySelector("#dom-skip-trial")?.addEventListener("click", () => {
    const slot = host.querySelector("#dom-combat-slot");
    const node = currentTree.nodes[1] || currentTree.nodes[0];
    launchBossOrNodeTrial({
      hostEl: slot,
      profile,
      creatureId: activeCreatureId,
      node,
      boss: null,
      questions: getGradeFilteredQuestions(activeSubDomain),
      isSkipTrial: true,
      onCancel: () => { slot.innerHTML = ""; },
      onComplete: (res) => {
        if (res.won) {
          profile.masteredNodes[currentTree.nodes[0].id] = true;
          profile.masteredNodes[currentTree.nodes[1].id] = true;
        }
        const evolvedStage = applyTrialRewards(res, node);
        renderAppShell();
        if (evolvedStage) showEvolutionModal(activeCreatureId, evolvedStage);
      }
    });
  });

  host.querySelectorAll("[data-battle-node]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const node = currentTree.nodes.find((n) => n.id === btn.dataset.battleNode);
      const boss = node.miniBossId ? bosses.find((b) => b.id === node.miniBossId) : null;
      const slot = host.querySelector("#dom-combat-slot");
      profile.lastActivity = { creatureId: activeCreatureId, subDomain: activeSubDomain, label: node.title };
      saveStudentDebounced(profile);
      launchBossOrNodeTrial({
        hostEl: slot,
        profile,
        creatureId: activeCreatureId,
        node,
        boss,
        questions: getGradeFilteredQuestions(activeSubDomain),
        onCancel: () => { slot.innerHTML = ""; },
        onComplete: (res) => {
          if (res.won) profile.masteredNodes[node.id] = true;
          const evolvedStage = applyTrialRewards(res, node);
          renderAppShell();
          if (evolvedStage) showEvolutionModal(activeCreatureId, evolvedStage);
        }
      });
    });
  });

  host.querySelectorAll("[data-capstone-node]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const node = currentTree.nodes.find((n) => n.id === btn.dataset.capstoneNode);
      openCapstoneModal(node);
    });
  });
}

function renderProjectZeroQuickStrip() {
  const list = bank.pzRoutines || [];
  const dayIdx = Math.floor(Date.now() / 86400000) % Math.max(1, list.length);
  const daily = list[dayIdx] || { name: "See, Think, Wonder", purpose: "Observe carefully, interpret evidence, and generate questions." };
  return `
    <div class="vcs-resume-strip" style="margin-bottom:0.9rem;">
      <div>
        <strong style="color:var(--vcs-accent-2);">🔮 Today's Harvard Project Zero Routine: ${esc(daily.name)}</strong>
        <div style="font-size:0.82rem;color:var(--vcs-muted);">${esc(daily.purpose)}</div>
      </div>
      <button type="button" class="vcs-btn vcs-btn--gold" id="pz-complete-clarity-btn">Complete Routine (+15% Clarity Aura)</button>
    </div>
  `;
}

function showEvolutionModal(creatureId, newStage) {
  const engine = window.VCS_CREATURE_ENGINE;
  const creature = SUBJECT_CREATURES.find((c) => c.id === creatureId);
  const prevStage = Math.max(1, newStage - 1);
  const prevName = engine ? engine.STAGE_NAMES[prevStage - 1] : `Stage ${prevStage}`;
  const stageName = engine ? engine.STAGE_NAMES[newStage - 1] : `Stage ${newStage}`;
  const branch = engine ? engine.getBranchIdentity(profile.playstyleStats, newStage) : null;
  const eq = profile.creatures?.[creatureId]?.equipped || {};
  engine?.playSfx("evolve");
  openModal(`
    <div style="text-align:center;">
      <span class="vcs-stat-chip">⚡ CREATURE EVOLUTION UNLOCKED!</span>
      <h2 style="margin:0.5rem 0 0.25rem;font-family:var(--vcs-font-display);">${esc(creature?.name || "Your Creature")} evolved to Stage ${newStage}: ${esc(stageName)}!</h2>
      ${branch ? `<p style="color:${branch.color};font-weight:800;margin:0.2rem 0 0.6rem;">★ Playstyle Branch Awakened: ${esc(branch.label)}</p>` : ""}
      <div style="display:flex;align-items:center;justify-content:center;gap:0.9rem;flex-wrap:wrap;margin:0.75rem 0;">
        <div style="opacity:0.72;">
          ${engine ? engine.renderCreatureSvg(creatureId, { stage: prevStage, equipped: eq, width: 110, height: 92 }) : ""}
          <div style="font-size:0.74rem;color:var(--vcs-muted);">Before: ${esc(prevName)}</div>
        </div>
        <div style="font-size:1.6rem;color:var(--vcs-accent-2);font-weight:900;">&rarr;</div>
        <div>
          ${engine ? engine.renderCreatureSvg(creatureId, { stage: newStage, equipped: eq, halos: profile.halos || [], flameLevel: profile.flameAura?.level || 1, branch, width: 155, height: 130 }) : ""}
          <div style="font-size:0.82rem;color:#6ee7b7;font-weight:800;">Now: ${esc(stageName)}!</div>
        </div>
      </div>
      <button type="button" class="vcs-btn vcs-btn--gold" id="evo-ok-btn">Continue Adventure!</button>
    </div>
  `, (p) => p.querySelector("#evo-ok-btn")?.addEventListener("click", closeModal));
}

function applyTrialRewards(res, node) {
  let evolvedStage = null;
  profile.xp = (profile.xp || 0) + res.xpEarned;
  profile.coins = (profile.coins || 0) + res.coinsEarned;
  profile.nodeAttempts[node.id] = (profile.nodeAttempts[node.id] || 0) + (res.won ? 1 : 0);
  if (res.won) {
    profile.playstyleStats.accuracyWins = (profile.playstyleStats.accuracyWins || 0) + 1;
    profile.flameAura.gritPoints = (profile.flameAura.gritPoints || 0) + 20;
    profile.flameAura.level = Math.min(5, 1 + Math.floor(profile.flameAura.gritPoints / 60));
  }
  const cObj = profile.creatures[activeCreatureId];
  if (cObj) {
    const prevStage = cObj.stage || 1;
    cObj.xp = (cObj.xp || 0) + res.xpEarned;
    cObj.stage = window.VCS_CREATURE_ENGINE.getStageFromXp(cObj.xp);
    if (cObj.stage > prevStage) evolvedStage = cObj.stage;
  }
  if (res.haloUnlocked && !(profile.halos || []).some((h) => h.id === res.haloUnlocked.id)) {
    profile.halos.push(res.haloUnlocked);
  }
  saveStudentDebounced(profile);
  return evolvedStage;
}

/* Tier 5-6 Hybrid Verification: Self-Rubric -> Pending EXP -> Peer Guild Gate -> 4-Digit Teacher Seal */
let sealFails = 0;
let sealLockUntil = 0;

function openCapstoneModal(node) {
  const subs = getLocalSubmissions().filter((s) =>
    s.studentId !== profile.studentId &&
    (s.peerReviews || []).length < 2 &&
    !(s.peerReviews || []).some((r) => r.reviewer === profile.displayName)
  );
  openModal(`
    <h2 style="margin-top:0;">✍️ ${esc(node.title)}</h2>
    <p style="color:var(--vcs-muted);font-size:0.86rem;">${esc(node.capstonePrompt)}</p>
    <textarea id="cap-text" class="vcs-input" rows="4" placeholder="Write your evidence-backed argument or original compelling inquiry question..."></textarea>

    <div style="margin:0.75rem 0;display:flex;flex-direction:column;gap:0.35rem;font-size:0.84rem;">
      <strong>3-Point Self-Audit Rubric (Unlocks immediate +90 Pending EXP):</strong>
      <label><input type="checkbox" class="cap-rubric"> Clear claim or compelling inquiry question</label>
      <label><input type="checkbox" class="cap-rubric"> Grounded in at least one specific historical/geographic source</label>
      <label><input type="checkbox" class="cap-rubric"> Explains reasoning in my own words</label>
    </div>

    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:1rem;">
      <button type="button" class="vcs-btn vcs-btn--gold" id="cap-submit-btn">Submit &amp; Claim Pending EXP</button>
      <button type="button" class="vcs-btn vcs-btn--ghost" id="cap-close-btn">Cancel</button>
    </div>

    <hr style="border-color:var(--vcs-border);">
    <div style="margin-top:0.75rem;">
      <h3 style="margin:0 0 0.35rem;font-size:0.95rem;">🔏 Have a 4-Digit Teacher Seal Code?</h3>
      <div style="display:flex;gap:0.45rem;">
        <input type="text" id="cap-seal-input" class="vcs-input" style="max-width:160px;" maxlength="4" placeholder="4-digit code">
        <button type="button" class="vcs-btn" id="cap-seal-btn">Verify Teacher Seal</button>
      </div>
      <div id="cap-seal-msg" style="font-size:0.8rem;margin-top:0.3rem;color:var(--vcs-accent-2);"></div>
    </div>

    ${subs.length ? `
      <div style="margin-top:0.9rem;padding:0.75rem;border-radius:12px;background:rgba(15,23,42,0.7);border:1px solid var(--vcs-border);">
        <h3 style="margin:0 0 0.35rem;font-size:0.92rem;">📜 Peer-Review Guild Gate (+25 Scribe Coins)</h3>
        <p style="font-size:0.8rem;color:var(--vcs-muted);margin:0 0 0.45rem;"><strong>${esc(subs[0].displayName)}:</strong> ${esc(subs[0].content)}</p>
        <button type="button" class="vcs-btn vcs-btn--ghost" id="cap-peer-approve">✓ Approve Peer Rubric (+25 Coins)</button>
      </div>
    ` : ""}
  `, (panel) => {
    panel.querySelector("#cap-close-btn")?.addEventListener("click", closeModal);
    panel.querySelector("#cap-submit-btn")?.addEventListener("click", async () => {
      const text = panel.querySelector("#cap-text").value.trim();
      const checks = Array.from(panel.querySelectorAll(".cap-rubric")).map((c) => c.checked);
      if (text.length < 20 || checks.some((c) => !c)) {
        showToast("Write at least 20 characters and check all 3 self-audit boxes.", true);
        return;
      }
      await submitCapstoneOrBounty({
        type: "capstone",
        studentId: profile.studentId,
        displayName: profile.displayName,
        grade: profile.grade,
        nodeId: node.id,
        title: node.title,
        content: text,
        selfRubric: checks
      });
      profile.pendingXp = (profile.pendingXp || 0) + 90;
      profile.masteredNodes[node.id] = true;
      saveStudentDebounced(profile);
      window.VCS_CREATURE_ENGINE?.playSfx("evolve");
      closeModal();
      showToast("✍️ Capstone submitted! +90 Pending EXP earned (awaiting Teacher Seal).");
      renderAppShell();
    });
    panel.querySelector("#cap-seal-btn")?.addEventListener("click", async () => {
      const msgEl = panel.querySelector("#cap-seal-msg");
      if (Date.now() < sealLockUntil) {
        msgEl.textContent = `Too many failed codes. Wait ${Math.ceil((sealLockUntil - Date.now()) / 1000)}s.`;
        return;
      }
      const code = panel.querySelector("#cap-seal-input").value.trim();
      const cfg = getLiveConfig();
      const h = await sha256Hex("vcs_seal:" + code);
      if (cfg.activeTeacherSealHash && h === cfg.activeTeacherSealHash) {
        sealFails = 0;
        profile.xp = (profile.xp || 0) + (profile.pendingXp || 90);
        profile.pendingXp = 0;
        if (!profile.teacherSealedNodes.includes(node.id)) profile.teacherSealedNodes.push(node.id);
        saveStudentDebounced(profile);
        msgEl.textContent = "✓ Teacher Seal Verified! Pending EXP locked in as Mythic credit!";
        showToast("🔏 Teacher Seal verified! Mythic credit unlocked!");
      } else {
        sealFails += 1;
        if (sealFails >= 5) {
          sealFails = 0;
          sealLockUntil = Date.now() + 60000;
          msgEl.textContent = "5 incorrect codes. Teacher Seal locked for 60s.";
        } else {
          msgEl.textContent = "Code did not match the current Teacher Seal. Ask your teacher for today's 4-digit code.";
        }
      }
    });
    panel.querySelector("#cap-peer-approve")?.addEventListener("click", async () => {
      await addPeerReview(subs[0].id, profile.displayName, [true, true, true]);
      profile.coins = (profile.coins || 0) + 25;
      saveStudentDebounced(profile);
      showToast("✓ Peer review logged! You earned +25 Scribe Coins.");
      closeModal();
      renderAppShell();
    });
  });
}

/* ==========================================================================
   VCS FACULTY TRIAL GRANDMASTER TOWER (ALL 21 FACULTY/STAFF BOSSES)
   ========================================================================== */
function renderGrandmasterTower(host) {
  const bosses = (window.VCS_BOSS_DATA && window.VCS_BOSS_DATA.BOSSES) || [];
  const tiers = (window.VCS_BOSS_DATA && window.VCS_BOSS_DATA.TIERS) || [];
  const haloIds = new Set((profile.halos || []).map((h) => h.id));

  host.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.85rem;">
      <div>
        <button type="button" class="vcs-nav-pill" id="tower-back-btn">&larr; Back to Sanctuary</button>
        <h2 style="margin:0.45rem 0 0;font-family:var(--vcs-font-display);">⚔️ VCS Faculty Trial Grandmaster Tower (${haloIds.size}/${bosses.length} Halos)</h2>
        <p style="margin:0.2rem 0 0;font-size:0.84rem;color:var(--vcs-muted);">Challenge all 21 Vermont Commons School Trial Grandmasters to earn orbiting Crystalline Halo Gems!</p>
      </div>
    </div>

    <div id="tower-combat-slot" style="margin-bottom:0.9rem;"></div>

    ${tiers.map((t) => {
      const tierBosses = bosses.filter((b) => b.tier === t.tier);
      return `
        <h3 style="margin:0.9rem 0 0.5rem;font-size:0.98rem;color:${esc(t.accent || "#fde047")};">${esc(t.name)} — ${esc(t.subtitle)}</h3>
        <div class="vcs-tree-grid">
          ${tierBosses.map((b) => {
            const defeated = haloIds.has("halo-" + b.id);
            return `
              <div class="vcs-node-card ${defeated ? "is-mastered" : ""}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.35rem;">
                  <span style="font-size:0.72rem;font-weight:800;color:${esc(b.pal?.secondary || "#fde047")};">${esc(b.element)}</span>
                  <span style="font-size:0.74rem;font-weight:800;">${defeated ? "💎 Halo Earned" : `HP ${b.maxHp}`}</span>
                </div>
                <h4 style="margin:0.15rem 0 0;font-size:0.98rem;">${esc(b.name)}</h4>
                <div style="font-size:0.78rem;color:var(--vcs-muted);">${esc(b.title)} · <em>${esc(b.beastName)}</em></div>
                <div style="font-size:0.76rem;font-style:italic;color:var(--vcs-text);margin:0.25rem 0;">"${esc(b.quips?.intro || "")}"</div>
                <button type="button" class="vcs-btn ${defeated ? "vcs-btn--ghost" : "vcs-btn--gold"} vcs-btn--full" data-tower-boss="${esc(b.id)}" style="margin-top:auto;">
                  ${defeated ? "⚔️ Rematch Grandmaster" : "⚔️ Challenge Grandmaster"}
                </button>
              </div>
            `;
          }).join("")}
        </div>
      `;
    }).join("")}
  `;

  host.querySelector("#tower-back-btn")?.addEventListener("click", () => navigateTo("sanctuary"));
  host.querySelectorAll("[data-tower-boss]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const boss = bosses.find((b) => b.id === btn.dataset.towerBoss);
      if (!boss) return;
      const g = String(profile.grade || "6");
      let pool = (bank.questions || []).filter((q) => String(q.grade) === g);
      if (pool.length < 6) pool = bank.questions || [];
      const slot = host.querySelector("#tower-combat-slot");
      slot?.scrollIntoView({ behavior: "smooth", block: "start" });
      launchBossOrNodeTrial({
        hostEl: slot,
        profile,
        creatureId: "sovereign-sphinx",
        node: { id: "tower-" + boss.id, bloomsTier: Math.min(5, boss.tier + 1), bloomsName: "Grandmaster", title: boss.name },
        boss,
        questions: pool.slice().sort(() => Math.random() - 0.5),
        onCancel: () => { slot.innerHTML = ""; },
        onComplete: (res) => {
          const evolvedStage = applyTrialRewards(res, { id: "tower-" + boss.id, bloomsTier: boss.tier + 1 });
          renderAppShell();
          if (evolvedStage) showEvolutionModal("sovereign-sphinx", evolvedStage);
        }
      });
    });
  });
}

/* ==========================================================================
   VISUAL MASTERY TROPHY ROOM ("HALL OF LEGENDS") — 3 WINGS + BLOOM'S PYRAMID
   ========================================================================== */
let legendsWing = "campaigns"; /* "campaigns" | "skills" | "standards" */
let selectedSealId = "seal-map-detective";

function renderCircularRingSvg(pct, color) {
  const r = 24;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.max(0, Math.min(100, pct)) / 100) * circ;
  return `
    <svg class="vcs-ring-svg" viewBox="0 0 60 60" width="60" height="60" aria-hidden="true">
      <circle cx="30" cy="30" r="${r}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="5"/>
      <circle cx="30" cy="30" r="${r}" fill="none" stroke="${color}" stroke-width="5"
              stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
              transform="rotate(-90 30 30)"/>
      <text x="30" y="34" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="800" font-family="var(--vcs-font-mono)">${pct}%</text>
    </svg>
  `;
}

function renderHallOfLegends(host) {
  const trees = bank.skillTrees || [];
  const masteredMap = profile.masteredNodes || {};
  const halos = profile.halos || [];
  const ghostXp = profile.weeklyGhostXp || Math.max(50, Math.round((profile.xp || 0) * 0.8));
  const deltaGhost = (profile.xp || 0) - ghostXp;

  /* 1. Compute Curriculum Campaign stats (Progress Ring + Boss Gem Sockets) */
  const campaignColors = {
    geography: "#2dd4bf",
    "world-history": "#f59e0b",
    civics: "#38bdf8",
    "primary-sources": "#c084fc",
    "project-zero": "#f472b6",
    "question-gen": "#60a5fa",
    planning: "#34d399"
  };

  const domainStats = trees.map((t) => {
    const nodes = t.nodes || [];
    const done = nodes.filter((n) => Boolean(masteredMap[n.id]));
    const pct = Math.round((done.length / Math.max(1, nodes.length)) * 100);
    const highestTier = done.length ? Math.max(...done.map((n) => n.bloomsTier || 1)) : 0;
    const bossNodes = nodes.filter((n) => Boolean(n.miniBossId));
    const gemSockets = (bossNodes.length ? bossNodes : nodes.slice(0, 3)).slice(0, 3).map((bn) => ({
      id: bn.id,
      title: bn.title,
      lit: Boolean(masteredMap[bn.id])
    }));
    return {
      ...t,
      doneCount: done.length,
      totalNodes: nodes.length,
      pct,
      highestTier,
      gemSockets,
      color: campaignColors[t.id] || "#2dd4bf"
    };
  });

  const statByTree = Object.fromEntries(domainStats.map((d) => [d.id, d]));

  /* 2. Core Skills Wing (Skill Constellations / Relic Medallions) */
  const coreSkills = [
    {
      id: "sk-main-idea",
      icon: "📖",
      name: "Main Idea & Text Decoding",
      tagline: "Separate Topic from the author's #1 Point",
      treeId: "world-history",
      creatureId: "sovereign-sphinx",
      targetNodes: 2
    },
    {
      id: "sk-race-cer",
      icon: "✍️",
      name: "RACE / CER Evidence Writing",
      tagline: "Claim + Primary Evidence + Reasoning",
      treeId: "civics",
      creatureId: "sovereign-sphinx",
      targetNodes: 2
    },
    {
      id: "sk-optic",
      icon: "🗺️",
      name: "OPTIC Visual & Map Analysis",
      tagline: "Decode TODALS, projections & visual bias",
      treeId: "geography",
      creatureId: "sovereign-sphinx",
      targetNodes: 2
    },
    {
      id: "sk-sift",
      icon: "🔍",
      name: "SIFT Lateral Reading",
      tagline: "Stop, Investigate, Find Better Coverage, Trace",
      treeId: "primary-sources",
      creatureId: "sovereign-sphinx",
      targetNodes: 2
    },
    {
      id: "sk-corroborate",
      icon: "⚖️",
      name: "Primary Source Corroboration",
      tagline: "Cross-check competing historical witnesses",
      treeId: "primary-sources",
      creatureId: "sovereign-sphinx",
      targetNodes: 4
    },
    {
      id: "sk-pz",
      icon: "🔮",
      name: "Harvard Project Zero Routines",
      tagline: "See-Think-Wonder, Step Inside & Claim-Support",
      treeId: "project-zero",
      creatureId: "focus-fox",
      targetNodes: 2
    }
  ].map((sk) => {
    const tStat = statByTree[sk.treeId] || { doneCount: 0, totalNodes: 6 };
    const done = Math.min(sk.targetNodes, tStat.doneCount);
    const pct = Math.round((done / sk.targetNodes) * 100);
    const state = pct >= 100 ? "mastered" : done > 0 ? "in-progress" : "locked";
    return { ...sk, done, pct, state, remaining: Math.max(0, sk.targetNodes - done) };
  });

  /* 3. Standards Vault Wing (Collectible Mastery Seals with Official Codes) */
  const standardSeals = [
    {
      id: "seal-map-detective",
      icon: "🧭",
      title: "Map Distortion Detective",
      code: "NCSS C3 D2.Geo.1–4 · Geography for Life Std. 1",
      framework: "C3 Framework + USGS",
      desc: "Analyze Equal Earth vs. Mercator projections, TODALS map elements, and spatial relationships.",
      treeId: "geography",
      creatureId: "sovereign-sphinx",
      targetNodes: 2
    },
    {
      id: "seal-primary-architect",
      icon: "📜",
      title: "Primary Source Architect",
      code: "CCSS.ELA-LITERACY.RH.6-8.1 / RH.9-10.1",
      framework: "CCSS + LOC / NARA",
      desc: "Cite specific textual evidence from authentic public-domain primary sources to support analysis.",
      treeId: "primary-sources",
      creatureId: "sovereign-sphinx",
      targetNodes: 2
    },
    {
      id: "seal-evidence-builder",
      icon: "🏛️",
      title: "Civic Evidence Builder",
      code: "NCSS C3 D2.Civ.2, D4.1 · VCS Civics",
      framework: "C3 Civics",
      desc: "Construct evidence-backed civic claims weighing constitutional principles and community impact.",
      treeId: "civics",
      creatureId: "sovereign-sphinx",
      targetNodes: 2
    },
    {
      id: "seal-global-navigator",
      icon: "🐪",
      title: "Global Network Navigator",
      code: "NCSS C3 D2.His.1–4 · OER World History",
      framework: "C3 History + AP/OER",
      desc: "Trace trade routes, cultural diffusion, and continuity & change across Afro-Eurasia and the Americas.",
      treeId: "world-history",
      creatureId: "sovereign-sphinx",
      targetNodes: 2
    },
    {
      id: "seal-sift-verifier",
      icon: "🛡️",
      title: "Critical SIFT Verifier",
      code: "DIG / SHEG Civic Online Reasoning · C3 D3.2",
      framework: "DIG / SHEG",
      desc: "Evaluate source reliability, perspective, and corroboration across competing historical claims.",
      treeId: "primary-sources",
      creatureId: "sovereign-sphinx",
      targetNodes: 3
    },
    {
      id: "seal-thinking-strategist",
      icon: "💡",
      title: "Visible Thinking Strategist",
      code: "Harvard Project Zero · VCS Inquiry & Metacognition",
      framework: "Project Zero + VCS",
      desc: "Apply visible thinking routines and compelling question design to deepen inquiry.",
      treeId: "project-zero",
      creatureId: "focus-fox",
      targetNodes: 2
    }
  ].map((s) => {
    const tStat = statByTree[s.treeId] || { doneCount: 0 };
    const done = Math.min(s.targetNodes, tStat.doneCount);
    const pct = Math.round((done / s.targetNodes) * 100);
    const remaining = Math.max(0, s.targetNodes - done);
    return { ...s, done, pct, remaining, unlocked: remaining === 0 };
  });

  /* 4. "Next Breakthrough" Spotlight: 2 closest-to-unlocking Seals / Skills */
  const breakthroughCandidates = standardSeals
    .filter((s) => !s.unlocked)
    .sort((a, b) => a.remaining - b.remaining || b.pct - a.pct);
  const nextBreakthroughs = (breakthroughCandidates.length ? breakthroughCandidates : standardSeals).slice(0, 2);

  /* Priority Training (2 weakest areas) */
  const priorityAreas = domainStats.slice().sort((a, b) => a.pct - b.pct || a.doneCount - b.doneCount).slice(0, 2);

  /* Visual Trophy & Accolade Case (unlocked + locked silhouettes) */
  const trophies = [
    { id: "tr-first", icon: "⚡", name: "First Mastery", unlocked: Object.keys(masteredMap).length >= 1, hint: "Master your first Bloom's Skill Tree node" },
    { id: "tr-halo", icon: "💎", name: "Grandmaster Challenger", unlocked: halos.length >= 1, hint: "Defeat any VCS Faculty Trial Grandmaster" },
    { id: "tr-halos5", icon: "👑", name: "Council Conqueror", unlocked: halos.length >= 5, hint: "Collect 5 Crystalline Boss Halo Gems" },
    { id: "tr-streak", icon: "🔥", name: "Streak Guardian", unlocked: (profile.streak || 1) >= 3, hint: "Reach a 3-day active study streak" },
    { id: "tr-arch", icon: "🏛️", name: "Curriculum Architect", unlocked: Boolean(profile.curriculumArchitect), hint: "Have a Stump-the-Class question approved by your teacher" },
    { id: "tr-eggs", icon: "🧭", name: "Vermont Historian", unlocked: (profile.easterEggs || []).length >= 3, hint: "Discover all 3 hidden historical Easter Eggs" },
    { id: "tr-stage3", icon: "🐉", name: "Guardian Awakening", unlocked: (profile.creatures?.["sovereign-sphinx"]?.stage || 1) >= 3 || (profile.creatures?.["focus-fox"]?.stage || 1) >= 3, hint: "Evolve any creature to Stage 3 (Guardian)" },
    { id: "tr-mythic", icon: "🌟", name: "Mythic Scholar", unlocked: (profile.creatures?.["sovereign-sphinx"]?.stage || 1) >= 5 || (profile.creatures?.["focus-fox"]?.stage || 1) >= 5, hint: "Evolve any creature to Stage 5 (Mythic · 1,200 XP)" }
  ];

  const activeSeal = standardSeals.find((s) => s.id === selectedSealId) || standardSeals[0];

  host.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.9rem;">
      <div>
        <button type="button" class="vcs-nav-pill" id="leg-back-btn">&larr; Back to Sanctuary</button>
        <h2 style="margin:0.45rem 0 0;font-family:var(--vcs-font-display);">🏆 Hall of Legends · ${esc(profile.displayName)} (Grade ${esc(profile.grade)})</h2>
        <p style="margin:0.2rem 0 0;font-size:0.84rem;color:var(--vcs-muted);">Visual Mastery Trophy Room · Curriculum Campaigns, Core Skills, Standards Vault &amp; Bloom's Pyramid</p>
      </div>
      <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
        <button type="button" class="vcs-btn vcs-btn--gold" id="leg-snapshot-btn">📸 Print Growth Snapshot</button>
        <button type="button" class="vcs-btn vcs-btn--ghost" id="leg-crystal-btn">💎 Export Save Crystal</button>
      </div>
    </div>

    <div id="leg-redemption-slot" style="margin-bottom:0.85rem;"></div>

    <!-- NEXT BREAKTHROUGH SPOTLIGHT (2 CLOSEST-TO-UNLOCKING TROPHIES/STANDARDS) -->
    <section class="vcs-breakthrough-box" aria-label="Next Breakthrough Spotlight">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.55rem;">
        <strong style="font-size:0.96rem;color:#fde047;">⚡ Next Breakthrough Spotlight — Closest Mastery Seals to Ignite</strong>
        <span class="vcs-stat-chip">${standardSeals.filter((s) => s.unlocked).length}/${standardSeals.length} Seals Lit · ${halos.length} Boss Halos</span>
      </div>
      <div class="vcs-breakthrough-grid">
        ${nextBreakthroughs.map((bt) => `
          <div class="vcs-breakthrough-card">
            <div style="display:flex;align-items:center;gap:0.65rem;">
              <span class="vcs-seal-orb ${bt.unlocked ? "is-lit" : ""}">${bt.icon}</span>
              <div>
                <strong style="font-size:0.9rem;">${esc(bt.title)}</strong>
                <div style="font-size:0.76rem;color:#a5f3fc;margin-top:0.12rem;">
                  ${bt.unlocked
                    ? "✓ Seal Ignited! Replay anytime for bonus XP."
                    : `${bt.remaining} more quest${bt.remaining === 1 ? "" : "s"} to ignite the ${esc(bt.title)} Seal!`}
                </div>
              </div>
            </div>
            <button type="button" class="vcs-btn vcs-btn--gold" data-train-creature="${esc(bt.creatureId)}" data-train-sd="${esc(bt.treeId)}" style="white-space:nowrap;min-height:36px;">
              Train Now &rarr;
            </button>
          </div>
        `).join("")}
      </div>
    </section>

    <!-- CENTERPIECE: INTERACTIVE BLOOM'S TAXONOMY ASCENDANT PYRAMID -->
    <div id="leg-bloom-pyramid-slot" style="margin-bottom:1.1rem;"></div>

    <!-- 3 DEDICATED TROPHY ROOM WINGS -->
    <section class="vcs-trophy-wings" aria-label="Trophy Room Wings">
      <div class="vcs-wing-tabs" role="tablist" aria-label="Mastery Trophy Wings">
        <button type="button" role="tab" class="vcs-wing-tab ${legendsWing === "campaigns" ? "is-active" : ""}" data-wing="campaigns" aria-selected="${legendsWing === "campaigns"}">
          🗺️ Curriculum Campaigns (${domainStats.length})
        </button>
        <button type="button" role="tab" class="vcs-wing-tab ${legendsWing === "skills" ? "is-active" : ""}" data-wing="skills" aria-selected="${legendsWing === "skills"}">
          ✨ Core Skills (${coreSkills.filter((s) => s.state === "mastered").length}/${coreSkills.length})
        </button>
        <button type="button" role="tab" class="vcs-wing-tab ${legendsWing === "standards" ? "is-active" : ""}" data-wing="standards" aria-selected="${legendsWing === "standards"}">
          🏛️ Standards Vault (${standardSeals.filter((s) => s.unlocked).length}/${standardSeals.length})
        </button>
      </div>

      ${legendsWing === "campaigns" ? `
        <div class="vcs-campaign-grid">
          ${domainStats.map((d) => `
            <article class="vcs-campaign-banner" style="--camp-color:${d.color};">
              <div class="vcs-campaign-top">
                <div style="display:flex;align-items:center;gap:0.65rem;">
                  ${renderCircularRingSvg(d.pct, d.color)}
                  <div>
                    <span class="v2-bloom-chip v2-bloom-chip--l${Math.max(1, d.highestTier)}">Bloom T${d.highestTier}/6</span>
                    <h3 style="margin:0.25rem 0 0;font-size:0.98rem;">${d.icon} ${esc(d.label)}</h3>
                    <div style="font-size:0.74rem;color:var(--vcs-muted);">${d.doneCount}/${d.totalNodes} Quests Mastered</div>
                  </div>
                </div>
              </div>
              <div class="vcs-gem-socket-row" aria-label="Milestone Boss Gem Sockets">
                <span style="font-size:0.72rem;color:var(--vcs-muted);font-weight:700;">Boss Gems:</span>
                ${d.gemSockets.map((g, gi) => `
                  <span class="vcs-gem-socket ${g.lit ? "is-lit" : ""}" title="${esc(g.title)} (${g.lit ? "Mastered" : "Locked"})">
                    ${g.lit ? "💎" : "◇"} <small>M${gi + 1}</small>
                  </span>
                `).join("")}
              </div>
              <button type="button" class="vcs-btn vcs-btn--ghost vcs-btn--full" data-train-creature="${esc(d.creatureId)}" data-train-sd="${esc(d.id)}" style="margin-top:auto;min-height:36px;">
                Enter Campaign &rarr;
              </button>
            </article>
          `).join("")}
        </div>
      ` : legendsWing === "skills" ? `
        <div class="vcs-skill-constellation-grid">
          ${coreSkills.map((sk) => `
            <article class="vcs-skill-medallion is-${sk.state}">
              <div class="vcs-medallion-badge">
                <span class="vcs-medallion-icon">${sk.icon}</span>
                <span class="vcs-medallion-state">
                  ${sk.state === "mastered" ? "✓ Mastered" : sk.state === "in-progress" ? `⚡ ${sk.pct}%` : "🔒 Locked"}
                </span>
              </div>
              <h3 style="margin:0.35rem 0 0.15rem;font-size:0.94rem;">${esc(sk.name)}</h3>
              <p style="margin:0 0 0.5rem;font-size:0.76rem;color:var(--vcs-muted);">${esc(sk.tagline)}</p>
              <div class="vcs-bar-track" style="height:7px;margin-bottom:0.55rem;">
                <div class="vcs-bar-fill" style="width:${sk.pct}%;background:linear-gradient(90deg,#38bdf8,#fde047);"></div>
              </div>
              <button type="button" class="vcs-btn ${sk.state === "mastered" ? "vcs-btn--ghost" : "vcs-btn--gold"} vcs-btn--full" data-train-creature="${esc(sk.creatureId)}" data-train-sd="${esc(sk.treeId)}" style="margin-top:auto;min-height:36px;">
                ${sk.state === "mastered" ? "✓ Review Relic" : "Practice Skill &rarr;"}
              </button>
            </article>
          `).join("")}
        </div>
      ` : `
        <div class="vcs-standards-vault-layout">
          <div class="vcs-seal-grid">
            ${standardSeals.map((seal) => `
              <button type="button"
                      class="vcs-mastery-seal ${seal.unlocked ? "is-unlocked" : "is-locked"} ${activeSeal.id === seal.id ? "is-selected" : ""}"
                      data-seal-id="${esc(seal.id)}"
                      title="${esc(seal.code)} — ${seal.pct}% mastered">
                <span class="vcs-seal-orb ${seal.unlocked ? "is-lit" : ""}">${seal.icon}</span>
                <strong style="font-size:0.86rem;">${esc(seal.title)}</strong>
                <span style="font-size:0.72rem;color:${seal.unlocked ? "#6ee7b7" : "var(--vcs-muted)"};">
                  ${seal.unlocked ? "✓ Seal Ignited" : `${seal.pct}% · Tap to Inspect`}
                </span>
              </button>
            `).join("")}
          </div>

          <aside class="vcs-seal-inspector" role="region" aria-label="Standard Mastery Seal Inspection">
            <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.55rem;">
              <span class="vcs-seal-orb vcs-seal-orb--lg ${activeSeal.unlocked ? "is-lit" : ""}">${activeSeal.icon}</span>
              <div>
                <span class="vcs-stat-chip">${esc(activeSeal.framework)}</span>
                <h3 style="margin:0.25rem 0 0;font-size:1.05rem;">${esc(activeSeal.title)}</h3>
              </div>
            </div>
            <div class="vcs-seal-code-box">
              <span style="font-size:0.7rem;color:var(--vcs-muted);text-transform:uppercase;">Official Standard Alignment</span>
              <div style="font-family:var(--vcs-font-mono);font-size:0.82rem;color:var(--vcs-accent-2);font-weight:700;margin-top:0.15rem;">${esc(activeSeal.code)}</div>
            </div>
            <p style="font-size:0.82rem;color:var(--vcs-muted);margin:0.6rem 0;">${esc(activeSeal.desc)}</p>
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.25rem;">
              <span>Standard Mastery</span>
              <strong>${activeSeal.pct}% (${activeSeal.done}/${activeSeal.targetNodes} quests)</strong>
            </div>
            <div class="vcs-bar-track" style="height:9px;margin-bottom:0.8rem;">
              <div class="vcs-bar-fill" style="width:${activeSeal.pct}%;background:linear-gradient(90deg,#2dd4bf,#fde047);"></div>
            </div>
            <button type="button" class="vcs-btn vcs-btn--gold vcs-btn--full" data-train-creature="${esc(activeSeal.creatureId)}" data-train-sd="${esc(activeSeal.treeId)}">
              ${activeSeal.unlocked ? "✓ Replay Standard Quests &rarr;" : "⚡ Train This Standard &rarr;"}
            </button>
          </aside>
        </div>
      `}
    </section>

    <!-- PRIORITY TRAINING (NEEDS WORK) -->
    <section class="vcs-priority-box" aria-label="Priority Training Needs Work" style="margin-top:1.1rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;margin-bottom:0.55rem;">
        <strong style="font-size:0.94rem;color:#fecdd3;">🎯 Priority Training (Needs Work — 2 Least-Practiced Areas)</strong>
        <span style="font-size:0.76rem;color:var(--vcs-muted);">Jump straight in to balance your scholar build!</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:0.65rem;">
        ${priorityAreas.map((area) => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;padding:0.65rem 0.8rem;border-radius:12px;background:rgba(2,6,23,0.68);border:1px solid rgba(251,113,133,0.45);">
            <div>
              <strong>${area.icon} ${esc(area.label)}</strong>
              <div style="font-size:0.75rem;color:var(--vcs-muted);">${area.pct}% mastered · Bloom's Tier ${area.highestTier}/6</div>
            </div>
            <button type="button" class="vcs-btn vcs-btn--gold" data-train-creature="${esc(area.creatureId)}" data-train-sd="${esc(area.id)}" style="white-space:nowrap;">Train Now &rarr;</button>
          </div>
        `).join("")}
      </div>
    </section>

    <!-- PERSONAL GHOST + FLAME AURA REDEMPTION -->
    <div class="vcs-tree-grid" style="margin-bottom:1.1rem;">
      <div class="vcs-node-card">
        <span style="font-size:0.74rem;color:var(--vcs-accent-2);font-weight:800;">👻 PERSONAL GHOST PACING</span>
        <h3 style="margin:0.2rem 0 0;">${deltaGhost >= 0 ? `+${deltaGhost} XP Ahead` : `${Math.abs(deltaGhost)} XP Behind`}</h3>
        <p style="margin:0;font-size:0.8rem;color:var(--vcs-muted);">Current: ${profile.xp || 0} XP vs. Personal Ghost (${ghostXp} XP). Beat your own best!</p>
      </div>
      <div class="vcs-node-card">
        <span style="font-size:0.74rem;color:var(--vcs-accent-2);font-weight:800;">🔥 FLAME AURA (GRIT &amp; GROWTH)</span>
        <h3 style="margin:0.2rem 0 0;">Flame Tier ${profile.flameAura?.level || 1} · ${profile.streak || 1}-Day Streak</h3>
        <p style="margin:0;font-size:0.8rem;color:var(--vcs-muted);">Missed questions ready for Redemption: <strong>${(profile.missedQueue || []).length}</strong></p>
        ${(profile.missedQueue || []).length ? `<button type="button" class="vcs-btn" id="leg-redemption-btn" style="margin-top:0.35rem;">🔥 Start Redemption Quest</button>` : ""}
      </div>
    </div>

    <!-- VISUAL TROPHY & HALO CASE (UNLOCKED + LOCKED SILHOUETTES) -->
    <h3 style="margin:0 0 0.55rem;font-size:1rem;">💎 Academy Accolades &amp; Boss Halo Case (${trophies.filter((t) => t.unlocked).length}/${trophies.length} Accolades · ${halos.length} Boss Halos)</h3>
    <div class="vcs-trophy-grid">
      ${trophies.map((t) => `
        <div class="vcs-trophy-tile ${t.unlocked ? "" : "is-locked"}" title="${esc(t.hint)}">
          <div style="font-size:1.7rem;">${t.unlocked ? t.icon : "🔒"}</div>
          <strong style="display:block;font-size:0.84rem;margin-top:0.2rem;">${esc(t.name)}</strong>
          <div style="font-size:0.72rem;color:var(--vcs-muted);margin-top:0.2rem;">${t.unlocked ? "✓ Unlocked" : esc(t.hint)}</div>
        </div>
      `).join("")}
    </div>
  `;

  /* Mount centerpiece Bloom's Ascendant Pyramid */
  mountBloomsPyramid({
    mountEl: host.querySelector("#leg-bloom-pyramid-slot"),
    profile,
    bank,
    creatureId: activeCreatureId || "sovereign-sphinx",
    scopeCreatureId: null,
    onLaunchQuest: (cid, sd) => navigateTo("domain", { creatureId: cid, subDomain: sd })
  });

  host.querySelector("#leg-back-btn")?.addEventListener("click", () => navigateTo("sanctuary"));
  host.querySelectorAll("[data-wing]").forEach((btn) => {
    btn.addEventListener("click", () => {
      legendsWing = btn.dataset.wing;
      window.VCS_CREATURE_ENGINE?.playSfx("click");
      renderHallOfLegends(host);
    });
  });
  host.querySelectorAll("[data-seal-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedSealId = btn.dataset.sealId;
      window.VCS_CREATURE_ENGINE?.playSfx("click");
      renderHallOfLegends(host);
    });
  });
  host.querySelectorAll("[data-train-sd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateTo("domain", { creatureId: btn.dataset.trainCreature, subDomain: btn.dataset.trainSd });
    });
  });
  host.querySelector("#leg-snapshot-btn")?.addEventListener("click", () => window.print());
  host.querySelector("#leg-crystal-btn")?.addEventListener("click", () => {
    const code = exportSaveCrystal(profile);
    navigator.clipboard?.writeText(code).catch(() => {});
    openModal(`
      <h2>💎 Your Save Crystal Backup Code</h2>
      <p style="font-size:0.84rem;color:var(--vcs-muted);">Copied to clipboard! Keep this emergency fail-safe code in your notes to restore your creature on any browser.</p>
      <textarea class="vcs-input" rows="4" readonly>${esc(code)}</textarea>
      <button type="button" class="vcs-btn" id="crys-ok" style="margin-top:0.75rem;">Done</button>
    `, (p) => p.querySelector("#crys-ok")?.addEventListener("click", closeModal));
  });
  host.querySelector("#leg-redemption-btn")?.addEventListener("click", () => {
    const missedIds = new Set(profile.missedQueue || []);
    const missedQs = (bank.questions || []).filter((q) => missedIds.has(q.id));
    const slot = host.querySelector("#leg-redemption-slot");
    launchBossOrNodeTrial({
      hostEl: slot,
      profile,
      creatureId: "sovereign-sphinx",
      node: { id: "redemption-quest", bloomsTier: 3, bloomsName: "Redemption", title: "Flame Aura Redemption Quest" },
      boss: null,
      questions: missedQs.length ? missedQs : (bank.questions || []).slice(0, 4),
      onCancel: () => { slot.innerHTML = ""; },
      onComplete: (res) => {
        if (res.won) {
          profile.missedQueue = [];
          profile.flameAura.gritPoints = (profile.flameAura.gritPoints || 0) + 45;
          profile.flameAura.redemptions = (profile.flameAura.redemptions || 0) + 1;
          profile.flameAura.level = Math.min(5, 1 + Math.floor(profile.flameAura.gritPoints / 60));
          showToast("🔥 Redemption Quest conquered! Your Flame Aura burned brighter!");
        }
        profile.xp = (profile.xp || 0) + res.xpEarned;
        profile.coins = (profile.coins || 0) + res.coinsEarned;
        saveStudentDebounced(profile);
        renderAppShell();
      }
    });
  });
}

/* ==========================================================================
   TASK 4: STOCKED CREATURE VAULT (24 COSMETICS + LIVE TRY-ON + PERKS)
   ========================================================================== */
let vaultTab = "headgear"; /* headgear | armor | aura | charm | perks */
let vaultCreatureId = "sovereign-sphinx";
let vaultPreviewItem = null;

function renderCreatureVault(host) {
  const engine = window.VCS_CREATURE_ENGINE;
  const catalog = engine?.VAULT_CATALOG || [];
  const cState = profile.creatures?.[vaultCreatureId] || { xp: 0, stage: 1, equipped: {} };
  if (!cState.equipped || Array.isArray(cState.equipped)) {
    cState.equipped = { headgear: null, armor: null, aura: null, charm: null };
  }

  /* Merge equipped items with live try-on preview item */
  const previewEquipped = { ...cState.equipped };
  if (vaultPreviewItem && vaultPreviewItem.slot) {
    previewEquipped[vaultPreviewItem.slot] = vaultPreviewItem.id;
  }

  const tabs = [
    { id: "headgear", label: "👑 Headgear (6)" },
    { id: "armor", label: "🛡️ Armor & Cloaks (6)" },
    { id: "aura", label: "✨ Auras & Trails (6)" },
    { id: "charm", label: "🧭 Relic Charms (6)" },
    { id: "perks", label: "⚡ Strategic Perks" }
  ];

  const itemsInTab = catalog.filter((it) => it.slot === vaultTab);

  host.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.85rem;">
      <div>
        <button type="button" class="vcs-nav-pill" id="vault-back-btn">&larr; Back to Sanctuary</button>
        <h2 style="margin:0.45rem 0 0;font-family:var(--vcs-font-display);">🪙 Creature Vault · ${profile.coins || 0} Coins Available</h2>
      </div>
      <span class="vcs-stat-chip">Tap any item for a Live Try-On before buying!</span>
    </div>

    <div class="vcs-vault-layout">
      <!-- LEFT: LIVE TRY-ON CREATURE STAGE -->
      <aside class="vcs-vault-preview" aria-label="Live Creature Try-On Preview">
        <div style="display:flex;justify-content:center;gap:0.35rem;margin-bottom:0.6rem;">
          <button type="button" class="vcs-nav-pill ${vaultCreatureId === "sovereign-sphinx" ? "is-active" : ""}" data-vc="sovereign-sphinx">Sovereign Sphinx</button>
          <button type="button" class="vcs-nav-pill ${vaultCreatureId === "focus-fox" ? "is-active" : ""}" data-vc="focus-fox">Focus Fox</button>
        </div>
        <div class="vcs-creature-stage" style="height:175px;">
          ${engine ? engine.renderCreatureSvg(vaultCreatureId, {
            stage: engine.getStageFromXp(cState.xp || 0),
            equipped: previewEquipped,
            halos: (profile.halos || []).filter((h) => h.subject === vaultCreatureId),
            flameLevel: profile.flameAura?.level || 1,
            width: 175, height: 150
          }) : ""}
        </div>
        <div style="margin-top:0.55rem;font-size:0.8rem;">
          ${vaultPreviewItem
            ? `<strong style="color:var(--vcs-accent-2);">👀 Previewing: ${esc(vaultPreviewItem.name)}</strong><br><button type="button" class="vcs-nav-pill" id="vault-clear-preview" style="margin-top:0.35rem;">Reset Preview</button>`
            : `<span style="color:var(--vcs-muted);">Click any accessory to try it on live!</span>`}
        </div>
        <div style="margin-top:0.65rem;font-size:0.74rem;color:var(--vcs-muted);text-align:left;border-top:1px solid var(--vcs-border);padding-top:0.5rem;">
          <div><strong>Equipped Slots:</strong></div>
          <div>Headgear: ${esc(cState.equipped.headgear || "None")}</div>
          <div>Armor: ${esc(cState.equipped.armor || "None")}</div>
          <div>Aura: ${esc(cState.equipped.aura || "None")}</div>
          <div>Charm: ${esc(cState.equipped.charm || "None")}</div>
        </div>
      </aside>

      <!-- RIGHT: CATEGORY TABS + 24 COSMETICS / PERKS -->
      <div>
        <div style="display:flex;gap:0.35rem;flex-wrap:wrap;margin-bottom:0.85rem;">
          ${tabs.map((tb) => `
            <button type="button" class="vcs-nav-pill ${vaultTab === tb.id ? "is-active" : ""}" data-vtab="${tb.id}">${tb.label}</button>
          `).join("")}
        </div>

        ${vaultTab === "perks" ? `
          <div class="vcs-tree-grid">
            <div class="vcs-node-card">
              <div style="font-size:1.7rem;">❄️</div>
              <h3 style="margin:0.15rem 0 0;">Streak Freeze</h3>
              <p style="margin:0;font-size:0.8rem;color:var(--vcs-muted);">Automatically protects your study streak if you miss a day (sick day or absence).</p>
              <div class="vcs-stat-chip" style="align-self:flex-start;">In Inventory: ${profile.perks?.streakFreeze || 0}</div>
              <button type="button" class="vcs-btn vcs-btn--gold vcs-btn--full" data-buy-perk="freeze" style="margin-top:auto;">Buy for 40 Coins</button>
            </div>
            <div class="vcs-node-card">
              <div style="font-size:1.7rem;">🔍</div>
              <h3 style="margin:0.15rem 0 0;">50/50 Battle Hint</h3>
              <p style="margin:0;font-size:0.8rem;color:var(--vcs-muted);">Eliminates 2 wrong choices during any Mastery Battle or Grandmaster Trial.</p>
              <div class="vcs-stat-chip" style="align-self:flex-start;">In Inventory: ${profile.perks?.hint5050 || 0}</div>
              <button type="button" class="vcs-btn vcs-btn--gold vcs-btn--full" data-buy-perk="5050" style="margin-top:auto;">Buy for 30 Coins</button>
            </div>
          </div>
        ` : `
          <div class="vcs-tree-grid">
            ${itemsInTab.map((item) => {
              const owned = (profile.ownedCosmetics || []).includes(item.id);
              const isEquipped = cState.equipped[item.slot] === item.id;
              const isPreview = vaultPreviewItem && vaultPreviewItem.id === item.id;
              return `
                <div class="vcs-node-card ${isPreview ? "is-mastered" : ""}" data-preview-id="${esc(item.id)}" style="cursor:pointer;">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:1.5rem;">${item.icon}</span>
                    <span class="vcs-rarity-chip vcs-rarity--${esc(item.rarity)}">${esc(item.rarity)}</span>
                  </div>
                  <h3 style="margin:0.15rem 0 0;font-size:0.96rem;">${esc(item.name)}</h3>
                  <p style="margin:0;font-size:0.78rem;color:var(--vcs-muted);">${esc(item.desc)}</p>
                  <div style="display:flex;gap:0.35rem;margin-top:auto;padding-top:0.4rem;">
                    ${owned ? `
                      <button type="button" class="vcs-btn ${isEquipped ? "vcs-btn--ghost" : "vcs-btn--gold"} vcs-btn--full" data-equip-id="${esc(item.id)}">
                        ${isEquipped ? "✓ Equipped (Unequip)" : "Equip Now"}
                      </button>
                    ` : `
                      <button type="button" class="vcs-btn vcs-btn--ghost" data-try-id="${esc(item.id)}" style="flex:1;">👀 Try On</button>
                      <button type="button" class="vcs-btn vcs-btn--gold" data-buy-cos="${esc(item.id)}" style="flex:1;">🪙 ${item.cost}</button>
                    `}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>
    </div>
  `;

  host.querySelector("#vault-back-btn")?.addEventListener("click", () => { vaultPreviewItem = null; navigateTo("sanctuary"); });
  host.querySelectorAll("[data-vc]").forEach((b) => {
    b.addEventListener("click", () => { vaultCreatureId = b.dataset.vc; renderCreatureVault(host); });
  });
  host.querySelectorAll("[data-vtab]").forEach((b) => {
    b.addEventListener("click", () => { vaultTab = b.dataset.vtab; renderCreatureVault(host); });
  });
  host.querySelector("#vault-clear-preview")?.addEventListener("click", () => {
    vaultPreviewItem = null;
    renderCreatureVault(host);
  });

  host.querySelectorAll("[data-try-id], [data-preview-id]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (e.target.closest("[data-buy-cos], [data-equip-id]")) return;
      const id = el.dataset.tryId || el.dataset.previewId;
      const found = catalog.find((x) => x.id === id);
      if (found) {
        vaultPreviewItem = found;
        window.VCS_CREATURE_ENGINE?.playSfx("click");
        renderCreatureVault(host);
      }
    });
  });

  host.querySelectorAll("[data-buy-cos]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = catalog.find((x) => x.id === btn.dataset.buyCos);
      if (!item) return;
      if ((profile.coins || 0) < item.cost) {
        showToast(`Need ${item.cost - (profile.coins || 0)} more Coins — master a node or challenge a Grandmaster!`, true);
        return;
      }
      profile.coins -= item.cost;
      if (!profile.ownedCosmetics.includes(item.id)) profile.ownedCosmetics.push(item.id);
      cState.equipped[item.slot] = item.id;
      vaultPreviewItem = null;
      saveStudentDebounced(profile);
      window.VCS_CREATURE_ENGINE?.playSfx("evolve");
      showToast(`✨ Purchased & equipped ${item.name}!`);
      renderAppShell();
    });
  });

  host.querySelectorAll("[data-equip-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = catalog.find((x) => x.id === btn.dataset.equipId);
      if (!item) return;
      cState.equipped[item.slot] = (cState.equipped[item.slot] === item.id) ? null : item.id;
      vaultPreviewItem = null;
      saveStudentDebounced(profile);
      window.VCS_CREATURE_ENGINE?.playSfx("click");
      showToast(cState.equipped[item.slot] ? `✓ Equipped ${item.name}!` : `Unequipped ${item.name}.`);
      renderCreatureVault(host);
    });
  });

  host.querySelectorAll("[data-buy-perk]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kind = btn.dataset.buyPerk;
      const cost = kind === "freeze" ? 40 : 30;
      if ((profile.coins || 0) < cost) { showToast("Not enough Coins yet!", true); return; }
      profile.coins -= cost;
      if (kind === "freeze") profile.perks.streakFreeze = (profile.perks.streakFreeze || 0) + 1;
      else profile.perks.hint5050 = (profile.perks.hint5050 || 0) + 1;
      saveStudentDebounced(profile);
      window.VCS_CREATURE_ENGINE?.playSfx("hit");
      showToast(kind === "freeze" ? "❄️ Streak Freeze added to inventory!" : "🔍 50/50 Battle Hint added to inventory!");
      renderAppShell();
    });
  });
}

function renderQuestionWallView(host) {
  host.innerHTML = `
    <div style="margin-bottom:0.85rem;">
      <button type="button" class="vcs-nav-pill" id="qwall-back-btn">&larr; Back to Sanctuary</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1rem;">
      <section class="vcs-node-card">
        <h2 style="margin:0;font-size:1.15rem;">💬 Live Classroom Question Wall</h2>
        <div style="display:flex;gap:0.45rem;margin:0.5rem 0;">
          <input type="text" id="qw-input" class="vcs-input" placeholder="Ask a question for today's discussion...">
          <button type="button" class="vcs-btn" id="qw-post-btn">Post</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:0.45rem;">
          ${qWallItems.length ? qWallItems.map((it) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;padding:0.55rem 0.7rem;border-radius:10px;background:rgba(15,23,42,0.7);border:1px solid var(--vcs-border);">
              <div><strong>${esc(it.text)}</strong><div style="font-size:0.72rem;color:var(--vcs-muted);">${esc(it.author)} · Grade ${esc(it.grade)}</div></div>
              <button type="button" class="vcs-nav-pill" data-upvote="${esc(it.id)}">▲ ${it.upvotes || 1}</button>
            </div>
          `).join("") : '<p style="font-size:0.82rem;color:var(--vcs-muted);">No questions yet — spark today\'s inquiry!</p>'}
        </div>
      </section>

      <section class="vcs-node-card">
        <h2 style="margin:0;font-size:1.15rem;">🏛️ "Stump the Class" Question Bounties</h2>
        <p style="margin:0;font-size:0.8rem;color:var(--vcs-muted);">Write an original Study Deck question. If your teacher approves it, you earn the rare <strong>Curriculum Architect</strong> badge + bonus EXP!</p>
        <textarea id="bounty-text" class="vcs-input" rows="3" placeholder="Write your question + correct answer + 3 distractors..."></textarea>
        <button type="button" class="vcs-btn vcs-btn--gold" id="bounty-submit-btn">Submit to Teacher Queue</button>
      </section>
    </div>
  `;
  host.querySelector("#qwall-back-btn")?.addEventListener("click", () => navigateTo("sanctuary"));
  host.querySelector("#qw-post-btn")?.addEventListener("click", async () => {
    const val = host.querySelector("#qw-input").value.trim();
    if (!val) return;
    qWallItems = await postToQuestionWall({ text: val, author: profile.displayName, grade: profile.grade });
    showToast("💬 Question posted to the live board!");
    renderQuestionWallView(host);
  });
  host.querySelectorAll("[data-upvote]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      qWallItems = await upvoteQuestionWallItem(btn.dataset.upvote);
      renderQuestionWallView(host);
    });
  });
  host.querySelector("#bounty-submit-btn")?.addEventListener("click", async () => {
    const val = host.querySelector("#bounty-text").value.trim();
    if (val.length < 15) { showToast("Include both your question and answer (15+ chars).", true); return; }
    await submitCapstoneOrBounty({
      type: "bounty",
      studentId: profile.studentId,
      displayName: profile.displayName,
      grade: profile.grade,
      title: "Stump the Class Bounty",
      content: val
    });
    host.querySelector("#bounty-text").value = "";
    showToast("🏛️ Sent to the Teacher Review Queue! Approve = Curriculum Architect badge!");
  });
}

function renderCodexView(host) {
  const masteredIds = Object.keys(profile.masteredNodes || {});
  const entries = (bank.questions || []).filter((q) => String(q.grade) === String(profile.grade)).slice(0, Math.max(6, masteredIds.length * 3));
  const gradeOer = oerSources.filter((s) => String(s.grade) === String(profile.grade));
  const shownOer = gradeOer.length ? gradeOer : oerSources.slice(0, 6);

  host.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
      <div>
        <button type="button" class="vcs-nav-pill" id="codex-back-btn">&larr; Back to Sanctuary</button>
        <h2 style="margin:0.45rem 0 0;font-family:var(--vcs-font-display);">📖 Printable Study Guide &amp; Primary Sources</h2>
        <p style="margin:0.15rem 0 0;font-size:0.82rem;color:var(--vcs-muted);">Grade ${esc(profile.grade)} exam study notes &amp; verified Public-Domain / Open-Access (OER) primary sources.</p>
      </div>
      <button type="button" class="vcs-btn vcs-btn--gold" id="codex-print-btn">🖨️ Print Study Guide</button>
    </div>

    ${shownOer.length ? `
      <h3 style="margin:0.2rem 0 0.55rem;font-size:1rem;color:var(--vcs-accent-2);">📚 Open-Source Primary Source Library (Public Domain &amp; CC0 — Grade ${esc(profile.grade)})</h3>
      <div class="vcs-tree-grid" style="margin-bottom:1.25rem;">
        ${shownOer.map((src) => `
          <article class="vcs-node-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;">
              <span class="v2-bloom-chip v2-bloom-chip--l${src.bloom_level || 3}">L${src.bloom_level || 3} ${esc(src.bloom_tier || "Apply")}</span>
              <span style="font-size:0.7rem;color:#6ee7b7;font-family:var(--vcs-font-mono);">${esc(src.provenance?.license_type || "Public Domain")}</span>
            </div>
            <h4 style="margin:0.2rem 0 0;font-size:0.94rem;">${esc(src.title)}</h4>
            <blockquote style="margin:0.35rem 0;padding:0.45rem 0.65rem;border-left:3px solid var(--vcs-accent-2);background:rgba(2,6,23,0.55);font-size:0.8rem;font-style:italic;color:var(--vcs-text);">"${esc(src.excerpt)}"</blockquote>
            <div style="font-size:0.76rem;color:var(--vcs-muted);margin-top:auto;">
              Source: <a href="${esc(src.provenance?.source_url || "#")}" target="_blank" rel="noopener noreferrer" style="color:var(--vcs-accent);font-weight:700;">${esc(src.provenance?.attribution || "Open-Access Repository")} ↗</a>
            </div>
          </article>
        `).join("")}
      </div>
    ` : ""}

    <h3 style="margin:0.2rem 0 0.55rem;font-size:1rem;">🗝️ Unlocked Mastery Review Entries</h3>
    <div class="vcs-tree-grid">
      ${entries.map((q) => `
        <div class="vcs-node-card">
          <span class="v2-bloom-chip v2-bloom-chip--l${q.bloom_level || 2}">L${q.bloom_level || 2} · ${esc(q.topic)}</span>
          <strong style="font-size:0.88rem;">${esc(q.prompt)}</strong>
          <div style="font-size:0.82rem;color:#6ee7b7;"><strong>Key Answer:</strong> ${esc((q.choices || [])[q.answerIndex] || "")}</div>
          <div style="font-size:0.78rem;color:var(--vcs-muted);">${esc(q.explain || "")}</div>
        </div>
      `).join("")}
    </div>
  `;
  host.querySelector("#codex-back-btn")?.addEventListener("click", () => navigateTo("sanctuary"));
  host.querySelector("#codex-print-btn")?.addEventListener("click", () => window.print());
}

/* ==========================================================================
   MODAL & TEACHER ADMIN HELPERS
   ========================================================================== */
function ensureModalNodes() {
  let bd = document.getElementById("vcs-modal-backdrop");
  let panel = document.getElementById("vcs-modal-panel");
  if (!bd) {
    const wrap = document.createElement("div");
    wrap.id = "vcs-modal-backdrop";
    wrap.className = "vcs-modal-backdrop";
    wrap.innerHTML = '<div class="vcs-modal-panel" id="vcs-modal-panel"></div>';
    document.body.appendChild(wrap);
    bd = wrap;
    panel = wrap.querySelector("#vcs-modal-panel");
  }
  if (!bd.dataset.wiredBackdrop) {
    bd.dataset.wiredBackdrop = "1";
    bd.addEventListener("click", (e) => {
      if (e.target === bd) closeModal();
    });
  }
  return { bd, panel };
}
function openModal(html, wireFn) {
  const { bd, panel } = ensureModalNodes();
  panel.setAttribute("tabindex", "-1");
  panel.innerHTML = html;
  bd.hidden = false;
  panel.focus();
  if (typeof wireFn === "function") wireFn(panel);
}
function closeModal() {
  const bd = document.getElementById("vcs-modal-backdrop");
  if (bd) bd.hidden = true;
}
async function openTeacherModal() {
  const { bd, panel } = ensureModalNodes();
  panel.setAttribute("tabindex", "-1");
  bd.hidden = false;
  panel.innerHTML = `<p style="text-align:center;padding:1rem;color:var(--vcs-muted);">Opening Faculty Command Center...</p>`;
  try {
    if (!teacherModPromise) {
      teacherModPromise = import("./v2-teacher-admin.js?v=5");
    }
    const mod = await teacherModPromise;
    await mod.renderTeacherAdminPanel(panel, closeModal);
    panel.focus();
  } catch (err) {
    teacherModPromise = null;
    panel.innerHTML = `<p class="vcs-error-msg">Could not load Faculty Command Center. Check your connection and try again.</p><button type="button" class="vcs-btn" id="ta-err-close">Close</button>`;
    panel.querySelector("#ta-err-close")?.addEventListener("click", closeModal);
  }
}

/* ==========================================================================
   GLOBAL CRASH RECOVERY, BFCACHE (pageshow) & NON-BLOCKING COLD BOOT
   ========================================================================== */
window.addEventListener("error", () => {
  const root = document.getElementById("vcs-app-root");
  if (root && root.innerHTML.trim() === "") {
    renderRecoveryCard("A portal hiccup occurred — tap below to return safely.");
  }
});
window.addEventListener("unhandledrejection", () => {
  const root = document.getElementById("vcs-app-root");
  if (root && root.innerHTML.trim() === "") {
    renderRecoveryCard("A network hiccup occurred — tap below to continue offline or retry.");
  }
});

/* bfcache restoration (e.g., returning via browser Back from classroom.html or external link) */
window.addEventListener("pageshow", (ev) => {
  if (ev.persisted) {
    teardownActiveOverlays();
    window.VCS_CREATURE_ENGINE?.startAmbientCanvas("vcs-ambient-canvas");
    if (profile) renderAppShell();
    else renderEntryGate();
    scheduleBlankScreenWatchdog();
  }
});

/* Clean teardown before leaving page so bfcache snapshots are crisp */
window.addEventListener("pagehide", () => {
  window.VCS_CREATURE_ENGINE?.stopAmbientCanvas?.();
  hideLoadingOverlay();
});

async function boot() {
  /* Phase 4: Honest 0%-100% Loading Bar on Cold Boot */
  startLoadingOverlay({
    immediate: true,
    initialPct: 15,
    status: "Opening the Sanctuary Gate...",
    onTimeout: () => {
      /* 8-second never-stuck fail-safe: immediately paint local UI */
      hideLoadingOverlay();
      if (profile) renderAppShell();
      else renderEntryGate();
      showToast("📶 Slow connection detected — running in fast offline mode!");
    }
  });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  /* Stage 2 (25-55%): Graphics Engine */
  setLoadingProgress(38, "Summoning Creatures & Graphics...");
  window.VCS_CREATURE_ENGINE?.startAmbientCanvas("vcs-ambient-canvas");

  /* Wire Global Event Listeners BEFORE rendering */
  window.addEventListener("vcs:state-changed", (ev) => {
    if (!profile || !ev?.detail || ev.detail.source !== "geo-zone") return;
    profile.xp = (profile.xp || 0) + 15;
    profile.coins = (profile.coins || 0) + 10;
    profile.playstyleStats.speedGeoWins = (profile.playstyleStats.speedGeoWins || 0) + 1;
    if (profile.creatures?.["sovereign-sphinx"]) {
      profile.creatures["sovereign-sphinx"].xp = (profile.creatures["sovereign-sphinx"].xp || 0) + 15;
      profile.creatures["sovereign-sphinx"].stage = window.VCS_CREATURE_ENGINE.getStageFromXp(profile.creatures["sovereign-sphinx"].xp);
    }
    saveStudentDebounced(profile);
  });

  /* Bulletproof Browser Back / Forward Handler — NEVER freezes on a blank page */
  window.addEventListener("popstate", (ev) => {
    const h = (window.location.hash || "").replace(/^#/, "");
    /* If returning to #geo-zone, let geo-zone.js reopen without tearing it down */
    if (h === "geo-zone") {
      if (!profile) renderEntryGate();
      return;
    }
    teardownActiveOverlays();
    if (!profile) {
      renderEntryGate();
      scheduleBlankScreenWatchdog();
      return;
    }
    const st = ev.state;
    if (st && st.view) {
      navigateTo(st.view, { creatureId: st.creatureId, subDomain: st.subDomain, fromPopstate: true, keepOverlays: true });
      return;
    }
    if (h.startsWith("domain/")) {
      const parts = h.split("/");
      navigateTo("domain", { creatureId: parts[1] || "sovereign-sphinx", subDomain: parts[2] || "geography", fromPopstate: true, keepOverlays: true });
    } else if (["sanctuary", "tower", "legends", "vault", "qwall", "codex"].includes(h)) {
      navigateTo(h, { fromPopstate: true, keepOverlays: true });
    } else {
      navigateTo("sanctuary", { fromPopstate: true, keepOverlays: true });
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "t") {
      e.preventDefault();
      openTeacherModal();
    } else if (e.key === "Escape") {
      closeModal();
    }
  });

  /* Stage 3 (55-85%): Fast Local Session Restore (Non-Blocking Firebase Hydration!) */
  setLoadingProgress(68, "Syncing Mastery & Halos...");
  let restoredLocal = false;
  try {
    const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    if (saved && saved.studentId && saved.pinHash) {
      /* Instant local cache paint if available, then hydrate from Firestore in background */
      const localVault = JSON.parse(localStorage.getItem("vcs_v2_local_students") || "{}");
      const cached = localVault[saved.studentId];
      if (cached && cached.pinHash === saved.pinHash && cached.pinResetRequired !== true) {
        profile = cached;
        applyTheme(profile.theme);
        restoredLocal = true;
      }
      /* Background Firestore refresh without blocking initial paint */
      restoreStudentSession(saved.studentId, saved.pinHash).then((fresh) => {
        if (fresh) {
          profile = fresh;
          applyTheme(profile.theme);
          renderAppShell();
          if (profile._streakFreezeUsed) {
            delete profile._streakFreezeUsed;
            showToast("❄️ Streak Freeze protected your study streak while you were away!");
          }
        }
      }).catch(() => {});
    }
  } catch { /* fallback to Entry Gate */ }

  /* Stage 4 (85-100%): Final Render Immediately (< 1.5s Chromebook Target) */
  setLoadingProgress(92, "Clearing The Static...");
  if (restoredLocal && profile) {
    renderAppShell();
  } else {
    renderEntryGate();
  }
  finishLoadingOverlay();
  scheduleBlankScreenWatchdog();

  if (window.location.hash === "#teacher-admin") {
    openTeacherModal();
  }

  /* Non-Blocking Background Hydration (Firebase subscriptions + parallel dormant-egg probes) */
  initFirebase().then(() => {
    subscribeLiveConfig((cfg) => {
      const locked = Boolean(cfg.focusLock);
      document.documentElement.classList.toggle("vcs-focus-lock", locked);
      if (locked && profile && currentView === "vault") {
        navigateTo("sanctuary");
        showToast("🔇 Teacher Focus Lock active — Creature Vault paused.");
      }
      /* If Access Gate was just activated while on Login screen, re-render gate */
      if (!profile && !isDeviceUnlocked() && document.getElementById("gate-login-box")) {
        renderEntryGate();
      }
    });
    subscribeClassRaid(null, (r) => {
      raidState = r;
      const fogRem = Math.max(0.1, (r.currentHp || 0) / Math.max(1, r.maxHp || 5000));
      window.VCS_CREATURE_ENGINE?.setStaticFogLevel(fogRem);
      const raidPct = Math.round(((r.currentHp || 0) / Math.max(1, r.maxHp || 5000)) * 100);
      const fill = document.getElementById("raid-hp-fill");
      const hpText = document.getElementById("raid-hp-text");
      const titleEl = document.getElementById("raid-cleared-title");
      if (fill) fill.style.width = raidPct + "%";
      if (hpText) hpText.textContent = `HP ${r.currentHp} / ${r.maxHp} · ${r.totalHits} Class Hits`;
      if (titleEl) titleEl.textContent = `${r.bossName} — Static Fog Cleared: ${100 - raidPct}%`;
    });
    subscribeQuestionWall("vcs-main-room", (items) => { qWallItems = items; });
  }).catch(() => {});

  /* Parallel background probe for dormant subject plugins (never blocks boot) */
  probePluginSubjects();
}

boot();
