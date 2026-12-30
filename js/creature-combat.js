/* ==========================================================================
   VERMONT CREATURE SCHOOL — SUBJECT-INTEGRATED RPG BOSS COMBAT ENGINE
   - Live Creature HP vs. VCS Faculty Trial Grandmaster HP
   - Subject Matter AS Combat: Primary Source Evidence Cards, GEO Artillery,
     Thesis Forging, Critical Hits + Screen-Shake
   - Cross-Creature Synergy: Shield Wall & Scholar's Insight (Focus Fox)
     + 15% Clarity Aura Buff from Harvard Project Zero
   - Optional Wager ("Double or Nothing" Flawless Run)
   - Anti-Farm: Diminishing returns (100% -> 25% -> 5%) + 5s speed-click guard
   ========================================================================== */
import { dealClassRaidDamage } from "./vcs-firebase.js?v=29";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function shuffleChoices(q) {
  const indexed = (q.choices || []).map((text, origIdx) => ({ text, isCorrect: origIdx === Number(q.answerIndex) }));
  for (let i = indexed.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    ...q,
    choices: indexed.map((x) => x.text),
    answerIndex: Math.max(0, indexed.findIndex((x) => x.isCorrect))
  };
}

function prioritizeUnseen(list, limit) {
  let seen = {};
  try { seen = JSON.parse(localStorage.getItem("vcs_seen_bank_v1") || "{}"); } catch { seen = {}; }
  const unseen = list.filter((q) => !seen[q.id]);
  const repeat = list.filter((q) => seen[q.id]);
  return [...unseen, ...repeat].slice(0, limit).map(shuffleChoices);
}

function markSeen(qId) {
  if (!qId) return;
  try {
    const seen = JSON.parse(localStorage.getItem("vcs_seen_bank_v1") || "{}");
    seen[qId] = Date.now();
    localStorage.setItem("vcs_seen_bank_v1", JSON.stringify(seen));
  } catch { /* ignore */ }
}

export function launchBossOrNodeTrial({
  hostEl,
  profile,
  creatureId,
  node,
  boss,
  questions,
  isSkipTrial = false,
  onComplete,
  onCancel
}) {
  const engine = window.VCS_CREATURE_ENGINE;
  const pool = prioritizeUnseen(questions || [], isSkipTrial ? 5 : 6);
  if (!pool.length) {
    hostEl.innerHTML = '<div class="vcs-combat-arena"><p>No questions found for this grade &amp; node yet.</p><button class="vcs-btn" id="cb-exit">Return</button></div>';
    hostEl.querySelector("#cb-exit")?.addEventListener("click", onCancel);
    return;
  }

  let wagerActive = false;
  let idx = 0;
  let playerHp = isSkipTrial ? 1 : 100;
  let playerMaxHp = isSkipTrial ? 1 : 100;
  let bossHp = boss ? (boss.maxHp || 300) : 240;
  let bossMaxHp = bossHp;
  let streak = 0;
  let mistakes = 0;
  let turnAnswered = false;
  let shieldWallCharges = ((profile.creatures?.["focus-fox"]?.stage || 1) >= 2) ? 1 : 0;
  let hint5050UsedOnQ = false;
  let clickTimestamps = [];
  let cooldownUntil = 0;
  let combatLog = boss
    ? `${boss.name} (${boss.title}): "${boss.quips?.intro || "Show me what your creature has learned!"}"`
    : (isSkipTrial
      ? "Diagnostic Skip Trial: 5 questions, 1 life. Pass to leapfrog Tiers 1–2!"
      : `Mastering ${node.title}. Answer accurately to push back The Static!`);

  function onKey(e) {
    if (!hostEl.isConnected || !hostEl.querySelector(".vcs-combat-arena")) {
      window.removeEventListener("keydown", onKey);
      return;
    }
    if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
    if (turnAnswered && e.key === "Enter") {
      hostEl.querySelector("#cb-next-btn")?.click();
      return;
    }
    if (!turnAnswered) {
      const map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
      const k = map[String(e.key || "").toLowerCase()];
      if (k !== undefined) {
        const btn = hostEl.querySelector(`.vcs-choice-btn[data-ci="${k}"]:not(:disabled)`);
        if (btn) btn.click();
      }
    }
  }
  window.addEventListener("keydown", onKey);

  function cleanupAnd(fn) {
    window.removeEventListener("keydown", onKey);
    if (typeof fn === "function") fn();
  }

  function renderPreBattle() {
    const canWager = !isSkipTrial && (profile.coins || 0) >= 25;
    hostEl.innerHTML = `
      <div class="vcs-combat-arena">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.8rem;">
          <div>
            <span class="v2-bloom-chip v2-bloom-chip--l${node.bloomsTier || 1}">Tier ${node.bloomsTier || 1} · ${esc(node.bloomsName || "Trial")}</span>
            <h2 style="margin:0.35rem 0 0;">${boss ? `Trial Grandmaster: ${esc(boss.name)}` : esc(node.title)}</h2>
            <p style="margin:0.2rem 0 0;color:var(--vcs-muted);font-size:0.86rem;">${esc(combatLog)}</p>
          </div>
          <button type="button" class="vcs-btn vcs-btn--ghost" id="cb-cancel">&larr; Back</button>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;align-items:center;">
          ${canWager ? `
            <label style="display:flex;align-items:center;gap:0.5rem;padding:0.55rem 0.85rem;border-radius:12px;border:1.5px solid var(--vcs-accent-2);background:rgba(250,204,21,0.1);cursor:pointer;font-size:0.85rem;">
              <input type="checkbox" id="cb-wager-check" ${wagerActive ? "checked" : ""}>
              <strong>Double or Nothing Wager (25 Coins):</strong> Flawless run doubles Coins &amp; unlocks a rare title!
            </label>
          ` : ""}
          ${shieldWallCharges > 0 ? `<span class="vcs-stat-chip">🛡️ Focus Fox Synergy: Shield Wall Active (${shieldWallCharges})</span>` : ""}
          ${(profile.clarityAuraUntil || 0) > Date.now() ? `<span class="vcs-stat-chip">🔮 Clarity Aura: +15% EXP Active</span>` : ""}
        </div>

        <button type="button" class="vcs-btn vcs-btn--gold" id="cb-start-btn">⚔️ Begin ${boss ? "Grandmaster Trial" : isSkipTrial ? "Diagnostic Skip Trial" : "Mastery Battle"}</button>
      </div>
    `;
    hostEl.querySelector("#cb-cancel")?.addEventListener("click", () => cleanupAnd(onCancel));
    hostEl.querySelector("#cb-wager-check")?.addEventListener("change", (e) => { wagerActive = e.target.checked; });
    hostEl.querySelector("#cb-start-btn")?.addEventListener("click", () => {
      if (wagerActive) profile.coins = Math.max(0, (profile.coins || 0) - 25);
      engine?.playSfx("hit");
      renderTurn();
    });
  }

  function renderTurn() {
    if (playerHp <= 0 || bossHp <= 0 || idx >= pool.length) {
      finishBattle();
      return;
    }
    turnAnswered = false;
    const q = pool[idx];
    markSeen(q.id);
    const pPct = Math.round((playerHp / playerMaxHp) * 100);
    const bPct = Math.round((bossHp / bossMaxHp) * 100);
    const combatMechanic = q.subDomain === "primary-sources" ? "📜 Primary Source Evidence Card"
      : q.subDomain === "geography" ? "🧭 GEO Tactical Artillery"
      : "⚔️ Thesis Forging Spell";
    const cData = profile.creatures?.[creatureId] || { stage: 1 };

    hostEl.innerHTML = `
      <div class="vcs-combat-arena">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">
          <span class="vcs-stat-chip">${combatMechanic} · Q ${idx + 1}/${pool.length}</span>
          <div style="display:flex;gap:0.45rem;align-items:center;">
            ${(profile.perks?.hint5050 || 0) > 0 && !hint5050UsedOnQ ? `<button type="button" class="vcs-nav-pill" id="cb-5050-btn">🔍 Scholar's Insight 50/50 (${profile.perks.hint5050})</button>` : ""}
            <button type="button" class="vcs-nav-pill" id="cb-retreat">Retreat</button>
          </div>
        </div>

        <div class="vcs-combat-versus">
          <div class="vcs-fighter-box">
            <div style="display:flex;justify-content:center;">${engine ? engine.renderCreatureSvg(creatureId, { stage: cData.stage, equipped: cData.equipped, halos: profile.halos || [], flameLevel: profile.flameAura?.level || 1, width: 96, height: 80 }) : ""}</div>
            <div style="font-weight:800;font-size:0.9rem;">${creatureId === "sovereign-sphinx" ? "Sovereign Sphinx" : "Focus Fox"} (Stage ${cData.stage})</div>
            <div class="vcs-bar-track" style="margin:0.35rem 0;"><div class="vcs-bar-fill" style="width:${pPct}%;background:linear-gradient(90deg,#10b981,#2dd4bf);"></div></div>
            <div style="font-size:0.76rem;color:var(--vcs-muted);">HP ${playerHp}/${playerMaxHp} · Streak ${streak} ${shieldWallCharges > 0 ? "· 🛡️ Shield Ready" : ""}</div>
          </div>
          <div style="font-weight:900;font-size:1.15rem;color:var(--vcs-accent-2);text-align:center;">VS</div>
          <div class="vcs-fighter-box">
            <div style="font-weight:800;font-size:0.9rem;">${boss ? esc(boss.name) : "The Static Sentinel"}</div>
            <div class="vcs-bar-track" style="margin:0.35rem 0;"><div class="vcs-bar-fill" style="width:${bPct}%;"></div></div>
            <div style="font-size:0.76rem;color:var(--vcs-muted);">HP ${bossHp}/${bossMaxHp} ${wagerActive ? "· 🪙 Wager Active" : ""}</div>
          </div>
        </div>

        <div class="vcs-creature-speech" id="cb-log" style="margin-bottom:0.8rem;">${esc(combatLog)}</div>

        <h3 style="margin:0 0 0.5rem;font-size:1.05rem;line-height:1.45;">${esc(q.prompt)}</h3>
        <div class="vcs-choice-grid" id="cb-choices">
          ${(q.choices || []).map((ch, ci) => `
            <button type="button" class="vcs-choice-btn" data-ci="${ci}">
              <span class="vcs-kbd-hint">${ci + 1}</span> ${esc(ch)}
            </button>
          `).join("")}
        </div>
        <div id="cb-feedback" style="margin-top:0.75rem;"></div>
      </div>
    `;

    hostEl.querySelector("#cb-retreat")?.addEventListener("click", () => cleanupAnd(onCancel));
    hostEl.querySelector("#cb-5050-btn")?.addEventListener("click", () => {
      if (hint5050UsedOnQ || (profile.perks?.hint5050 || 0) <= 0) return;
      hint5050UsedOnQ = true;
      profile.perks.hint5050 -= 1;
      const wrongBtns = Array.from(hostEl.querySelectorAll(".vcs-choice-btn"))
        .filter((b) => Number(b.dataset.ci) !== Number(q.answerIndex));
      wrongBtns.slice(0, 2).forEach((b) => { b.disabled = true; b.style.opacity = "0.28"; });
      hostEl.querySelector("#cb-5050-btn")?.remove();
      engine?.playSfx("click");
    });

    hostEl.querySelectorAll(".vcs-choice-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleChoice(q, Number(btn.dataset.ci)));
    });
  }

  function handleChoice(q, chosenIdx) {
    if (turnAnswered) return;
    const now = Date.now();
    /* Anti-Farm speed-click guard: 3 clicks in < 3 seconds triggers 5s scroll cooldown */
    if (now < cooldownUntil) {
      const fb = hostEl.querySelector("#cb-feedback");
      if (fb) fb.innerHTML = `<p style="color:var(--vcs-accent-2);font-weight:700;">⏳ Slow down, tactician—read the scroll! (${Math.ceil((cooldownUntil - now) / 1000)}s)</p>`;
      return;
    }
    clickTimestamps.push(now);
    clickTimestamps = clickTimestamps.filter((t) => now - t < 3000);
    if (clickTimestamps.length >= 3) {
      cooldownUntil = now + 5000;
      clickTimestamps = [];
      const fb = hostEl.querySelector("#cb-feedback");
      if (fb) fb.innerHTML = `<p style="color:var(--vcs-accent-2);font-weight:700;">⏳ Slow down, tactician—read the scroll! Take 5 seconds to read carefully.</p>`;
      return;
    }

    turnAnswered = true;
    /* Disable all choice buttons for this turn */
    hostEl.querySelectorAll(".vcs-choice-btn").forEach((b) => { b.disabled = true; });
    const isRight = chosenIdx === Number(q.answerIndex);

    /* Record question accuracy for Teacher >40% Sticking Point Heatmap */
    try {
      const hm = JSON.parse(localStorage.getItem("vcs_question_heatmap_v1") || "{}");
      if (!hm[q.id]) hm[q.id] = { prompt: q.prompt.slice(0, 90), topic: q.topic || "General", right: 0, wrong: 0 };
      if (isRight) hm[q.id].right += 1; else hm[q.id].wrong += 1;
      localStorage.setItem("vcs_question_heatmap_v1", JSON.stringify(hm));
    } catch { /* ignore */ }

    const fb = hostEl.querySelector("#cb-feedback");
    if (isRight) {
      streak += 1;
      const isCrit = streak >= 2;
      const dmg = Math.round((bossMaxHp / Math.max(3, pool.length)) * (isCrit ? 1.35 : 1.05));
      bossHp = Math.max(0, bossHp - dmg);
      engine?.playSfx(isCrit ? "crit" : "hit");
      combatLog = isCrit
        ? `⚡ CRITICAL STRIKE for ${dmg} DMG! ${boss?.quips?.playerCrit || "The Static recoils!"}`
        : `✓ Solid strike for ${dmg} DMG!`;
      if (fb) {
        fb.innerHTML = `
          <div style="padding:0.65rem 0.85rem;border-radius:10px;background:rgba(16,185,129,0.16);border:1px solid #34d399;">
            <strong>${isCrit ? "⚡ Critical Hit!" : "✓ Direct Hit!"}</strong> ${esc(q.explain || "Great reasoning.")}
          </div>
          <button type="button" class="vcs-btn" id="cb-next-btn" style="margin-top:0.6rem;">Continue &rarr;</button>
        `;
      }
    } else {
      streak = 0;
      mistakes += 1;
      /* Track missed question for Grit "Redemption Quests" */
      profile.missedQueue = Array.isArray(profile.missedQueue) ? profile.missedQueue : [];
      if (!profile.missedQueue.includes(q.id)) profile.missedQueue.push(q.id);

      if (shieldWallCharges > 0) {
        shieldWallCharges -= 1;
        engine?.playSfx("hit");
        combatLog = "🛡️ Focus Fox activated SHIELD WALL! Damage blocked!";
      } else {
        const hitDmg = isSkipTrial ? 1 : (boss?.atk || 24);
        playerHp = Math.max(0, playerHp - hitDmg);
        engine?.playSfx("damage");
        combatLog = `💥 Counter-attack (-${hitDmg} HP)! ${boss?.quips?.bossAttack || "Study the scroll and strike back!"}`;
      }
      if (fb) {
        fb.innerHTML = `
          <div style="padding:0.65rem 0.85rem;border-radius:10px;background:rgba(244,63,94,0.16);border:1px solid #fb7185;">
            <strong>Not quite — review the scroll:</strong> ${esc(q.explain || "Check the core evidence and try again.")}
          </div>
          <button type="button" class="vcs-btn" id="cb-next-btn" style="margin-top:0.6rem;">Continue &rarr;</button>
        `;
      }
    }

    hostEl.querySelector("#cb-next-btn")?.addEventListener("click", () => {
      idx += 1;
      hint5050UsedOnQ = false;
      renderTurn();
    });
  }

  async function finishBattle() {
    const accuracy = Math.round(((pool.length - mistakes) / Math.max(1, pool.length)) * 100);
    const won = playerHp > 0 && (isSkipTrial ? mistakes === 0 : accuracy >= 75);

    /* Anti-Farm diminishing EXP returns on repeated Tier 1 mastery (100% -> 25% -> 5%) */
    const prevMasteries = profile.nodeAttempts?.[node.id] || 0;
    const farmScale = (node.bloomsTier === 1 && prevMasteries >= 2) ? 0.05 : (node.bloomsTier === 1 && prevMasteries === 1) ? 0.25 : 1.0;
    const clarityMult = (profile.clarityAuraUntil || 0) > Date.now() ? 1.15 : 1.0;
    const bloomMult = window.VCS_CURRICULUM_REGISTRY?.getBloomMultiplier?.(node.bloomsTier || 1) || 1.0;

    let xpEarned = won ? Math.min(240, Math.round(70 * bloomMult * clarityMult * farmScale)) : 15;
    let coinsEarned = won ? Math.min(140, Math.round(45 * farmScale)) : 10;
    if (won && wagerActive && mistakes === 0) {
      coinsEarned = Math.min(150, coinsEarned * 2 + 25);
    }

    /* Deal damage to live Firestore Co-op Class Raid */
    if (won) {
      await dealClassRaidDamage(Math.round(xpEarned * 0.8));
      engine?.playSfx("evolve");
    }

    const haloUnlocked = won && boss ? {
      id: "halo-" + boss.id,
      name: `${boss.name}'s Crystalline Halo`,
      subject: creatureId,
      tier: node.bloomsTier || 3,
      color: boss.pal?.secondary || "#fde047"
    } : null;

    const cPrevXp = profile.creatures?.[creatureId]?.xp || 0;
    const cNextXp = cPrevXp + xpEarned;
    const thresholds = engine?.STAGE_THRESHOLDS || [0, 120, 350, 700, 1200];
    const stageNames = engine?.STAGE_NAMES || ["Hatchling", "Apprentice", "Guardian", "Ascendant", "Mythic"];
    const nextStageIdx = thresholds.findIndex((t) => cNextXp < t);
    const nextGoal = nextStageIdx === -1 ? 1200 : thresholds[nextStageIdx];
    const nextStageName = nextStageIdx === -1 ? "Mythic (Max)" : stageNames[nextStageIdx];
    const remainingXp = Math.max(0, nextGoal - cNextXp);
    const prevPct = Math.min(100, Math.round((cPrevXp / Math.max(1, nextGoal)) * 100));
    const nextPct = Math.min(100, Math.round((cNextXp / Math.max(1, nextGoal)) * 100));

    hostEl.innerHTML = `
      <div class="vcs-combat-arena" style="text-align:center;">
        <h2 style="margin:0 0 0.35rem;">${won ? "🏆 Victory! The Static Retreats!" : "🛡️ Tactical Retreat — Keep Training!"}</h2>
        <p style="color:var(--vcs-muted);margin:0 0 0.85rem;">
          ${won && boss ? `"${esc(boss.quips?.defeat || "Your creature is ready for the next tier!")}"` : `Accuracy: ${accuracy}% (${pool.length - mistakes}/${pool.length})`}
        </p>
        <div style="display:flex;justify-content:center;gap:0.65rem;flex-wrap:wrap;margin-bottom:0.85rem;">
          <span class="vcs-stat-chip">⚡ +${xpEarned} XP</span>
          <span class="vcs-stat-chip">🪙 +${coinsEarned} Coins</span>
          ${haloUnlocked ? `<span class="vcs-stat-chip">💎 Halo Unlocked: ${esc(haloUnlocked.name)}</span>` : ""}
          ${won && wagerActive && mistakes === 0 ? `<span class="vcs-stat-chip">👑 Flawless Wager Won!</span>` : ""}
        </div>

        <div style="max-width:440px;margin:0 auto 1rem;padding:0.75rem 0.9rem;border-radius:12px;background:rgba(2,6,23,0.65);border:1px solid var(--vcs-border);">
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;margin-bottom:0.3rem;">
            <strong>${creatureId === "sovereign-sphinx" ? "Sovereign Sphinx" : "Focus Fox"} Growth</strong>
            <span style="color:var(--vcs-accent-2);font-weight:800;">${remainingXp === 0 ? "⚡ EVOLUTION READY!" : `Only ${remainingXp} XP away from ${nextStageName}!`}</span>
          </div>
          <div class="vcs-bar-track" style="height:12px;">
            <div class="vcs-bar-fill" id="cb-reward-xp-fill" style="width:${prevPct}%;background:linear-gradient(90deg,#2dd4bf,#fde047);transition:width 750ms cubic-bezier(0.22,1,0.36,1);"></div>
          </div>
        </div>

        <button type="button" class="vcs-btn vcs-btn--gold" id="cb-finish-btn">Claim Rewards &amp; Return</button>
      </div>
    `;
    setTimeout(() => {
      const fill = hostEl.querySelector("#cb-reward-xp-fill");
      if (fill) fill.style.width = nextPct + "%";
    }, 80);

    hostEl.querySelector("#cb-finish-btn")?.addEventListener("click", () => {
      cleanupAnd(() => onComplete({
        won,
        accuracy,
        mistakes,
        xpEarned,
        coinsEarned,
        haloUnlocked,
        isSkipTrial
      }));
    });
  }

  renderPreBattle();
}
