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
  EMOJI_PALETTE,
  initFirebase,
  subscribeLiveConfig,
  getLiveConfig,
  isDeviceUnlocked,
  verifyDevicePasscode,
  loginOrCreateStudent,
  restoreStudentSession,
  saveStudentDebounced,
  exportSaveCrystal,
  importSaveCrystal,
  subscribeClassRaid,
  subscribeQuestionWall,
  postToQuestionWall,
  upvoteQuestionWallItem,
  submitCapstoneOrBounty,
  getLocalSubmissions,
  addPeerReview,
  sha256Hex
} from "./vcs-firebase.js";
import { launchBossOrNodeTrial } from "./creature-combat.js";
import { renderTeacherAdminPanel } from "./v2-teacher-admin.js";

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
    fact: "Vermont's 1777 Constitution was the first in North America to explicitly ban adult slavery and establish universal manhood suffrage!",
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
    fact: "After Mount Tambora erupted in Indonesia in 1815, volcanic ash cooled the globe so much that snow fell across Vermont in June 1816!",
    charm: "❄️ Volcanic Frost Prism"
  }
];

let bank = null;
let profile = null;
let currentView = "sanctuary"; /* sanctuary | domain | legends | vault | qwall | codex */
let activeCreatureId = "sovereign-sphinx";
let activeSubDomain = "geography";
let raidState = { title: "6-Week Campaign: Pushing Back The Static", bossName: "The Static Leviathan", maxHp: 5000, currentHp: 3850, totalHits: 42, unlockedPerk: "10% Vault Discount" };
let qWallItems = [];
let entryPin = [];
let entryGrade = "6";
let compassClicks = 0;
let turtleClicks = 0;
let raidClicks = 0;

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
  for (const c of SUBJECT_CREATURES) {
    if (c.active || !c.pluginPath) continue;
    try {
      const res = await fetch(c.pluginPath, { method: "HEAD" });
      if (res.ok) {
        c.active = true;
        c.tagline = `Hatched! Faculty Guardian module loaded from ${c.pluginPath}`;
      }
    } catch { /* remains dormant egg */ }
  }
}

async function loadBank() {
  try {
    const res = await fetch("data/v2-curriculum-bank.json?v=1");
    if (res.ok) bank = await res.json();
  } catch { /* offline fallback */ }
  if (!bank) bank = { skillTrees: [], questions: [], pzRoutines: [], decks: [] };
}

/* ==========================================================================
   PHASE 2: HERO FLYING TURTLE ENTRY GATE & MASKED 3-EMOJI PIN
   ========================================================================== */
function renderEntryGate() {
  const root = document.getElementById("vcs-app-root");
  const cfg = getLiveConfig();
  const needsDeviceCode = Boolean(cfg.devicePasscodeHash) && !isDeviceUnlocked();
  const engine = window.VCS_CREATURE_ENGINE;

  root.innerHTML = `
    <section class="vcs-entry-gate" id="vcs-entry-gate">
      <div class="vcs-turtle-stage">${engine ? engine.renderFlyingTurtleSvg() : ""}</div>
      <h1 class="vcs-wordmark">Vermont Creature School</h1>
      <p class="vcs-tagline">Bond with your academy creature, climb Bloom's Mastery Chains, and push back <strong>The Static</strong>.</p>

      <div class="vcs-login-card">
        ${needsDeviceCode ? `
          <div id="gate-device-box">
            <label class="vcs-field-label" for="gate-device-input">First-Time VCS School Passcode</label>
            <input type="password" id="gate-device-input" class="vcs-input" placeholder="Enter passcode from your teacher" autocomplete="off">
            <div class="vcs-error-msg" id="gate-device-err"></div>
            <button type="button" class="vcs-btn vcs-btn--gold vcs-btn--full" id="gate-device-btn">🔓 Unlock Vermont Creature School</button>
          </div>
        ` : `
          <div id="gate-login-box">
            <label class="vcs-field-label" for="gate-nick-input">Explorer Nickname (Zero-PII — no real names)</label>
            <input type="text" id="gate-nick-input" class="vcs-input" placeholder="e.g. MapleFox88" maxlength="16" autocomplete="off">

            <label class="vcs-field-label" style="margin-top:0.75rem;">Grade Level (Sets Adaptive Theme)</label>
            <div class="vcs-grade-row" role="group" aria-label="Grade Level">
              ${["6", "8", "9", "12"].map((g) => `
                <button type="button" class="vcs-grade-btn ${entryGrade === g ? "is-active" : ""}" data-entry-grade="${g}">
                  Grade ${g}
                </button>
              `).join("")}
            </div>

            <label class="vcs-field-label">Secret 3-Emoji PIN (Masked as *** for privacy)</label>
            <div class="vcs-pin-display">
              <div class="vcs-pin-slots" id="gate-pin-slots">${"*".repeat(entryPin.length)}${"_".repeat(3 - entryPin.length)}</div>
              <button type="button" class="vcs-nav-pill" id="gate-pin-clear">Clear</button>
            </div>
            <div class="vcs-emoji-grid" id="gate-emoji-grid">
              ${EMOJI_PALETTE.map((em) => `<button type="button" class="vcs-emoji-btn" data-em="${em}" aria-label="Select emoji ${em}">${em}</button>`).join("")}
            </div>

            <div class="vcs-error-msg" id="gate-login-err"></div>
            <button type="button" class="vcs-btn vcs-btn--gold vcs-btn--full" id="gate-enter-btn">✨ Enter the Creature Sanctuary</button>

            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.8rem;font-size:0.76rem;color:var(--vcs-muted);">
              <button type="button" class="vcs-nav-pill" id="gate-import-crystal">💎 Import Save Crystal</button>
              <button type="button" class="vcs-nav-pill" id="gate-teacher-btn">🛡️ Teacher Admin</button>
            </div>
          </div>
        `}
      </div>
    </section>
  `;

  if (needsDeviceCode) {
    root.querySelector("#gate-device-btn")?.addEventListener("click", async () => {
      const val = root.querySelector("#gate-device-input").value;
      const res = await verifyDevicePasscode(val);
      if (res.ok) renderEntryGate();
      else root.querySelector("#gate-device-err").textContent = res.error;
    });
    return;
  }

  root.querySelectorAll("[data-entry-grade]").forEach((btn) => {
    btn.addEventListener("click", () => {
      entryGrade = btn.dataset.entryGrade;
      applyTheme((entryGrade === "9" || entryGrade === "12") ? "obsidian-vanguard" : "vibrant-arcane");
      root.querySelectorAll("[data-entry-grade]").forEach((b) => b.classList.toggle("is-active", b.dataset.entryGrade === entryGrade));
    });
  });

  root.querySelectorAll("[data-em]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (entryPin.length >= 3) return;
      entryPin.push(btn.dataset.em);
      const slots = root.querySelector("#gate-pin-slots");
      if (slots) slots.textContent = "*".repeat(entryPin.length) + "_".repeat(3 - entryPin.length);
      window.VCS_CREATURE_ENGINE?.playSfx("click");
    });
  });

  root.querySelector("#gate-pin-clear")?.addEventListener("click", () => {
    entryPin = [];
    const slots = root.querySelector("#gate-pin-slots");
    if (slots) slots.textContent = "___";
  });

  root.querySelector("#gate-enter-btn")?.addEventListener("click", async () => {
    const errEl = root.querySelector("#gate-login-err");
    const nick = root.querySelector("#gate-nick-input").value.trim();
    if (entryPin.length !== 3) {
      errEl.textContent = "Please tap exactly 3 emojis for your secret PIN.";
      return;
    }
    errEl.textContent = "Connecting to Vermont Creature School...";
    const res = await loginOrCreateStudent({ nickname: nick, pinArray: entryPin, grade: entryGrade });
    if (!res.ok) {
      errEl.textContent = res.error;
      return;
    }
    profile = res.profile;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ studentId: profile.studentId, pinHash: profile.pinHash }));
    applyTheme(profile.theme);
    window.VCS_CREATURE_ENGINE?.playSfx("evolve");
    renderAppShell();
  });

  root.querySelector("#gate-import-crystal")?.addEventListener("click", () => {
    openModal(`
      <h2 style="margin-top:0;">💎 Import Save Crystal</h2>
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
        showToast("💎 Save Crystal restored cleanly!");
        renderAppShell();
      });
    });
  });

  root.querySelector("#gate-teacher-btn")?.addEventListener("click", openTeacherModal);
}

/* ==========================================================================
   MAIN SANCTUARY APP SHELL & ROUTING
   ========================================================================== */
function renderAppShell() {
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
            <button type="button" class="vcs-nav-pill ${currentView === "legends" ? "is-active" : ""}" data-nav="legends">🏆 Hall of Legends</button>
            <button type="button" class="vcs-nav-pill ${currentView === "vault" ? "is-active" : ""}" data-nav="vault" data-hide-on-focus-lock="true">🪙 Vault</button>
            <button type="button" class="vcs-nav-pill ${currentView === "qwall" ? "is-active" : ""}" data-nav="qwall">💬 Question Wall</button>
            <button type="button" class="vcs-nav-pill ${currentView === "codex" ? "is-active" : ""}" data-nav="codex">📖 Codex</button>
            <a class="vcs-nav-pill" href="classroom.html" style="text-decoration:none;">📽️ Class Screen</a>
          </nav>

          <div class="vcs-hud-stats">
            <button type="button" class="vcs-stat-chip" id="hud-grade-btn" title="Click to switch Grade Level (6 / 8 / 9 / 12)" style="cursor:pointer;">Gr.${esc(profile.grade)}</button>
            <span class="vcs-stat-chip" title="Mastery Experience">⚡ ${profile.xp || 0} XP</span>
            <span class="vcs-stat-chip" title="Vault Coins" data-hide-on-focus-lock="true">🪙 ${profile.coins || 0}</span>
            <span class="vcs-stat-chip" title="Flame Aura Streak">🔥 ${profile.streak || 1}d</span>
            <button type="button" class="vcs-nav-pill" id="hud-sound-btn" title="${soundOff ? "Unmute sound effects" : "Mute sound effects"}" aria-label="Toggle sound">${soundOff ? "🔇" : "🔊"}</button>
            <button type="button" class="vcs-nav-pill" id="hud-theme-btn" title="Switch Vibrant Arcane / Obsidian Vanguard theme" aria-label="Switch theme">🎨</button>
            <button type="button" class="vcs-nav-pill" id="hud-logout-btn" title="Switch Explorer / Log Out">Log Out</button>
          </div>
        </div>
      </header>

      <main class="vcs-main-stage">
        <div class="vcs-container" id="vcs-view-host"></div>
      </main>

      <footer class="vcs-footer">
        <div class="vcs-container vcs-footer-inner">
          <span><strong>Vermont Creature School</strong> · Vermont Commons School · Signed in as <strong>${esc(profile.displayName)}</strong>${profile.curriculumArchitect ? " · 🏛️ Curriculum Architect" : ""}</span>
          <div style="display:flex;gap:0.5rem;align-items:center;">
            <button type="button" class="vcs-easter-compass" id="footer-easter-compass" title="An ancient brass compass...">🧭</button>
            <button type="button" class="vcs-nav-pill" id="footer-teacher-btn">🛡️ Teacher Panel</button>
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
    currentView = "sanctuary";
    renderAppShell();
  });
  root.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentView = btn.dataset.nav;
      renderAppShell();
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
    sessionStorage.removeItem(SESSION_KEY);
    profile = null;
    entryPin = [];
    renderEntryGate();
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
  if (currentView === "sanctuary") renderSanctuaryView(host);
  else if (currentView === "domain") renderDomainView(host);
  else if (currentView === "legends") renderHallOfLegends(host);
  else if (currentView === "vault") renderCreatureVault(host);
  else if (currentView === "qwall") renderQuestionWallView(host);
  else if (currentView === "codex") renderCodexView(host);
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
              ${engine ? engine.renderCreatureSvg(c.id, { stage, halos: cHalos, flameLevel: profile.flameAura?.level || 1, branch, dormant: !c.active }) : ""}
            </div>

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
    activeCreatureId = profile.lastActivity.creatureId || "sovereign-sphinx";
    activeSubDomain = profile.lastActivity.subDomain || "geography";
    currentView = "domain";
    renderAppShell();
  });

  host.querySelectorAll("[data-open-creature]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCreatureId = btn.dataset.openCreature;
      const c = SUBJECT_CREATURES.find((x) => x.id === activeCreatureId);
      activeSubDomain = c?.subDomains?.[0] || "geography";
      currentView = "domain";
      renderAppShell();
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

  host.querySelector("#dom-back-btn")?.addEventListener("click", () => { currentView = "sanctuary"; renderAppShell(); });
  host.querySelectorAll("[data-sd]").forEach((btn) => {
    btn.addEventListener("click", () => { activeSubDomain = btn.dataset.sd; renderDomainView(host); });
  });
  host.querySelector("#dom-launch-geo")?.addEventListener("click", () => {
    profile.lastActivity = { creatureId: "sovereign-sphinx", subDomain: "geography", label: "GEO Zone World Map Expedition" };
    profile.playstyleStats.speedGeoWins = (profile.playstyleStats.speedGeoWins || 0) + 1;
    saveStudentDebounced(profile);
    if (window.VCS_GEO_ZONE && typeof window.VCS_GEO_ZONE.open === "function") {
      window.VCS_GEO_ZONE.open();
    } else {
      showToast("GEO Zone Map is loading—please try again in a moment.", true);
    }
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
  const stageName = engine ? engine.STAGE_NAMES[newStage - 1] : `Stage ${newStage}`;
  const branch = engine ? engine.getBranchIdentity(profile.playstyleStats, newStage) : null;
  engine?.playSfx("evolve");
  openModal(`
    <div style="text-align:center;">
      <span class="vcs-stat-chip">⚡ CREATURE EVOLUTION!</span>
      <h2 style="margin:0.5rem 0 0.25rem;font-family:var(--vcs-font-display);">${esc(creature?.name || "Your Creature")} evolved to Stage ${newStage}: ${esc(stageName)}!</h2>
      ${branch ? `<p style="color:${branch.color};font-weight:800;margin:0.2rem 0 0.6rem;">★ Playstyle Branch Awakened: ${esc(branch.label)}</p>` : ""}
      <div class="vcs-creature-stage" style="margin:0.75rem auto;max-width:260px;">
        ${engine ? engine.renderCreatureSvg(creatureId, { stage: newStage, halos: profile.halos || [], flameLevel: profile.flameAura?.level || 1, branch }) : ""}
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
function openCapstoneModal(node) {
  const subs = getLocalSubmissions().filter((s) => s.studentId !== profile.studentId && (s.peerReviews || []).length < 2);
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
      const code = panel.querySelector("#cap-seal-input").value.trim();
      const cfg = getLiveConfig();
      const h = await sha256Hex("vcs_seal:" + code);
      if (cfg.activeTeacherSealHash && h === cfg.activeTeacherSealHash) {
        profile.xp = (profile.xp || 0) + (profile.pendingXp || 90);
        profile.pendingXp = 0;
        if (!profile.teacherSealedNodes.includes(node.id)) profile.teacherSealedNodes.push(node.id);
        saveStudentDebounced(profile);
        panel.querySelector("#cap-seal-msg").textContent = "✓ Teacher Seal Verified! Pending EXP locked in as Mythic credit!";
        showToast("🔏 Teacher Seal verified! Mythic credit unlocked!");
      } else {
        panel.querySelector("#cap-seal-msg").textContent = "Code did not match the current Teacher Seal. Ask your teacher for today's 4-digit code.";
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
   HALL OF LEGENDS (PERSONAL GHOST + GROWTH SNAPSHOT + SAVE CRYSTAL)
   ========================================================================== */
function renderHallOfLegends(host) {
  const masteredCount = Object.keys(profile.masteredNodes || {}).length;
  const ghostXp = profile.weeklyGhostXp || Math.max(50, Math.round((profile.xp || 0) * 0.8));
  const deltaGhost = (profile.xp || 0) - ghostXp;

  host.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.9rem;">
      <div>
        <h2 style="margin:0;font-family:var(--vcs-font-display);">🏆 Hall of Legends · ${esc(profile.displayName)}</h2>
        <p style="margin:0.2rem 0 0;font-size:0.84rem;color:var(--vcs-muted);">Dual Prestige: Crown Halos (Mastery) + Flame Aura (Grit &amp; Growth)</p>
      </div>
      <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
        <button type="button" class="vcs-btn vcs-btn--gold" id="leg-snapshot-btn">📸 Print Growth Snapshot</button>
        <button type="button" class="vcs-btn vcs-btn--ghost" id="leg-crystal-btn">💎 Export Save Crystal</button>
      </div>
    </div>

    <div id="leg-redemption-slot" style="margin-bottom:0.85rem;"></div>

    <div class="vcs-tree-grid">
      <div class="vcs-node-card">
        <span style="font-size:0.74rem;color:var(--vcs-accent-2);font-weight:800;">👻 PERSONAL GHOST PACING</span>
        <h3 style="margin:0.2rem 0 0;">${deltaGhost >= 0 ? `+${deltaGhost} XP Ahead` : `${Math.abs(deltaGhost)} XP Behind`}</h3>
        <p style="margin:0;font-size:0.8rem;color:var(--vcs-muted);">Comparing your current ${profile.xp || 0} XP against your Personal Ghost (${ghostXp} XP). Beat your own best—never a public bottom-tier leaderboard.</p>
      </div>
      <div class="vcs-node-card">
        <span style="font-size:0.74rem;color:var(--vcs-accent-2);font-weight:800;">🔥 FLAME AURA (GRIT &amp; GROWTH)</span>
        <h3 style="margin:0.2rem 0 0;">Flame Tier ${profile.flameAura?.level || 1} · ${profile.streak || 1}-Day Streak</h3>
        <p style="margin:0;font-size:0.8rem;color:var(--vcs-muted);">Missed questions waiting for Redemption: <strong>${(profile.missedQueue || []).length}</strong></p>
        ${(profile.missedQueue || []).length ? `<button type="button" class="vcs-btn" id="leg-redemption-btn" style="margin-top:0.35rem;">🔥 Start Redemption Quest</button>` : ""}
      </div>
      <div class="vcs-node-card">
        <span style="font-size:0.74rem;color:var(--vcs-accent-2);font-weight:800;">💎 TROPHY HALOS &amp; MASTERY</span>
        <h3 style="margin:0.2rem 0 0;">${(profile.halos || []).length} Crystalline Halos · ${masteredCount} Nodes</h3>
        <p style="margin:0;font-size:0.8rem;color:var(--vcs-muted);">Pending Tier 5–6 EXP: <strong>${profile.pendingXp || 0} XP</strong> · Teacher-Sealed: <strong>${(profile.teacherSealedNodes || []).length}</strong> · Easter Eggs: <strong>${(profile.easterEggs || []).length}/3</strong></p>
      </div>
    </div>
  `;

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
   CREATURE VAULT, LIVE QUESTION WALL + STUMP THE CLASS, AND CODEX OF MASTERY
   ========================================================================== */
function renderCreatureVault(host) {
  host.innerHTML = `
    <h2 style="margin:0 0 0.75rem;font-family:var(--vcs-font-display);">🪙 Creature Vault · ${profile.coins || 0} Coins Available</h2>
    <div class="vcs-tree-grid">
      ${VAULT_ITEMS.map((item) => {
        const owned = item.type === "cosmetic" && (profile.ownedCosmetics || []).includes(item.id);
        return `
          <div class="vcs-node-card">
            <div style="font-size:1.6rem;">${item.icon}</div>
            <h3 style="margin:0.15rem 0 0;font-size:1rem;">${esc(item.name)}</h3>
            <p style="margin:0;font-size:0.8rem;color:var(--vcs-muted);">${esc(item.desc)}</p>
            <button type="button" class="vcs-btn ${owned ? "vcs-btn--ghost" : "vcs-btn--gold"} vcs-btn--full" data-buy="${item.id}" ${owned ? "disabled" : ""} style="margin-top:auto;">
              ${owned ? "✓ Owned" : `Buy for ${item.cost} Coins`}
            </button>
          </div>
        `;
      }).join("")}
    </div>
  `;
  host.querySelectorAll("[data-buy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = VAULT_ITEMS.find((x) => x.id === btn.dataset.buy);
      if (!item || (profile.coins || 0) < item.cost) {
        showToast("Not enough Coins yet—master a node or beat a Grandmaster!", true);
        return;
      }
      profile.coins -= item.cost;
      if (item.id === "perk-freeze") profile.perks.streakFreeze = (profile.perks.streakFreeze || 0) + 1;
      else if (item.id === "perk-5050") profile.perks.hint5050 = (profile.perks.hint5050 || 0) + 1;
      else profile.ownedCosmetics.push(item.id);
      saveStudentDebounced(profile);
      window.VCS_CREATURE_ENGINE?.playSfx("hit");
      showToast(`✓ Acquired ${item.name}!`);
      renderAppShell();
    });
  });
}

function renderQuestionWallView(host) {
  host.innerHTML = `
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
  host.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
      <div>
        <h2 style="margin:0;font-family:var(--vcs-font-display);">📖 Codex of Mastery (Printable Exam Study Guide)</h2>
        <p style="margin:0.15rem 0 0;font-size:0.82rem;color:var(--vcs-muted);">Grade ${esc(profile.grade)} lore entries unlocked from your mastered nodes.</p>
      </div>
      <button type="button" class="vcs-btn vcs-btn--gold" id="codex-print-btn">🖨️ Print Study Guide</button>
    </div>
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
  return { bd, panel };
}
function openModal(html, wireFn) {
  const { bd, panel } = ensureModalNodes();
  panel.innerHTML = html;
  bd.hidden = false;
  if (typeof wireFn === "function") wireFn(panel);
}
function closeModal() {
  const bd = document.getElementById("vcs-modal-backdrop");
  if (bd) bd.hidden = true;
}
function openTeacherModal() {
  const { bd, panel } = ensureModalNodes();
  bd.hidden = false;
  renderTeacherAdminPanel(panel, closeModal);
}

/* ==========================================================================
   BOOT SEQUENCE (Session Restore + Offline PWA Service Worker + Live Sync)
   ========================================================================== */
async function boot() {
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  window.VCS_CREATURE_ENGINE?.startAmbientCanvas("vcs-ambient-canvas");
  await Promise.all([loadBank(), probePluginSubjects(), initFirebase()]);

  subscribeLiveConfig((cfg) => {
    document.documentElement.classList.toggle("vcs-focus-lock", Boolean(cfg.focusLock));
  });
  subscribeClassRaid(null, (r) => {
    raidState = r;
    const fogRem = Math.max(0.1, (r.currentHp || 0) / Math.max(1, r.maxHp || 5000));
    window.VCS_CREATURE_ENGINE?.setStaticFogLevel(fogRem);
    /* Reactive live DOM update on Sanctuary Raid bar */
    const raidPct = Math.round(((r.currentHp || 0) / Math.max(1, r.maxHp || 5000)) * 100);
    const fill = document.getElementById("raid-hp-fill");
    const hpText = document.getElementById("raid-hp-text");
    const titleEl = document.getElementById("raid-cleared-title");
    if (fill) fill.style.width = raidPct + "%";
    if (hpText) hpText.textContent = `HP ${r.currentHp} / ${r.maxHp} · ${r.totalHits} Class Hits`;
    if (titleEl) titleEl.textContent = `${r.bossName} — Static Fog Cleared: ${100 - raidPct}%`;
  });
  subscribeQuestionWall("vcs-main-room", (items) => { qWallItems = items; });

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "t") {
      e.preventDefault();
      openTeacherModal();
    } else if (e.key === "Escape") {
      closeModal();
    }
  });

  /* Restore active student session cleanly on page refresh */
  try {
    const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
    if (saved && saved.studentId && saved.pinHash) {
      const restored = await restoreStudentSession(saved.studentId, saved.pinHash);
      if (restored) {
        profile = restored;
        applyTheme(profile.theme);
        renderAppShell();
        if (window.location.hash === "#teacher-admin") openTeacherModal();
        return;
      }
    }
  } catch { /* fallback to Entry Gate */ }

  renderEntryGate();
  if (window.location.hash === "#teacher-admin") {
    openTeacherModal();
  }
}

boot();
