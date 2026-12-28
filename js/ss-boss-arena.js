/* ==========================================================================
   VERMONT CREATURE SCHOOL — VCS FACULTY & STAFF DISCIPLINARY GUARDIANS ARENA
   - Preserves all 21 beloved Vermont Commons School Faculty/Staff Bosses
     from data-bosses.js, re-themed as Social Studies Disciplinary Guardians
   - Red-Team Patch #7: Dynamically scales Boss HP & question pool by the
     student's grade band (6, 8, 9, 12) + allows 1 equipped Creature Perk
     per battle phase so evolution choices mechanically matter in combat
   - Multi-phase synthesis: Recall -> Primary Source -> GEO/Inquiry Strike
   - Nickname-only high-score leaderboard
   ========================================================================== */
import { QUICK_CHECKS, PRIMARY_SOURCE_CASES, GEO_CHALLENGES } from "./ss-curriculum.js";
import { getCreatureMeta, getCreatureDisplayName, getSubfieldRelic } from "./ss-creatures.js";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getGradeScaling(grade) {
  const g = String(grade || "6");
  if (g === "6") return { hpMult: 0.72, atkMult: 0.8, label: "Grade 6 Balanced" };
  if (g === "8") return { hpMult: 0.88, atkMult: 0.9, label: "Grade 8 Scholar" };
  if (g === "9") return { hpMult: 1.0, atkMult: 1.0, label: "Grade 9 Vanguard" };
  return { hpMult: 1.15, atkMult: 1.1, label: "Grade 12 Honors" };
}

function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildBossQuestions(grade) {
  const g = String(grade || "6");
  /* Pull shuffled grade-aligned + universal questions across Recall, Primary Source, and GEO */
  const q1 = shuffleArr(QUICK_CHECKS.filter((q) => q.grade_band === g || q.grade_band === "Universal"));
  const q2 = shuffleArr(QUICK_CHECKS.filter((q) => q.grade_band !== g && q.grade_band !== "Universal"));
  const recallPick = [...q1, ...q2].slice(0, 3).map((q) => ({
    phase: "Phase 1 · Disciplinary Recall",
    prompt: q.prompt,
    sourceA: null,
    sourceB: null,
    clues: null,
    choices: q.choices,
    answerIndex: q.answerIndex,
    explain: q.explain,
    badge: q.source_provenance?.badge || "C3 Framework"
  }));

  const psdPool = shuffleArr(PRIMARY_SOURCE_CASES.filter((p) => p.grade_band === g || p.grade_band === "Universal"));
  const psdFallback = shuffleArr(PRIMARY_SOURCE_CASES.filter((p) => p.grade_band !== g && p.grade_band !== "Universal"));
  const psdPick = [...psdPool, ...psdFallback].slice(0, 2).map((p) => ({
    phase: "Phase 2 · Primary Source Synthesis",
    prompt: p.prompt,
    sourceA: p.sourceA || null,
    sourceB: p.sourceB || null,
    clues: null,
    choices: p.choices,
    answerIndex: p.answerIndex,
    explain: p.explain,
    badge: p.source_provenance?.badge || "Primary Source"
  }));

  const geoPool = shuffleArr(GEO_CHALLENGES.whereInWorld || []);
  const geoPick = geoPool.slice(0, 1).map((w) => ({
    phase: "Phase 3 · GEO Spatial Finisher",
    prompt: "Where in the World? Use all three geographic clues below to pinpoint the location:",
    sourceA: null,
    sourceB: null,
    clues: Array.isArray(w.clues) ? w.clues : [],
    choices: w.choices,
    answerIndex: w.answerIndex,
    explain: w.fact,
    badge: "GEO Zone"
  }));

  return [...recallPick, ...psdPick, ...geoPick].map((q) => {
    const indexed = q.choices.map((text, idx) => ({ text, ok: idx === q.answerIndex }));
    for (let i = indexed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
    }
    return {
      ...q,
      choices: indexed.map((x) => x.text),
      answerIndex: Math.max(0, indexed.findIndex((x) => x.ok))
    };
  });
}

function readLocalLeaderboard() {
  try {
    return JSON.parse(localStorage.getItem("vcs_ss_boss_lb_v1") || "[]");
  } catch { return []; }
}

function recordLocalLeaderboard(nickname, bossName, score, grade) {
  const lb = readLocalLeaderboard();
  lb.push({ nickname, bossName, score, grade, ts: new Date().toISOString().slice(0, 10) });
  lb.sort((a, b) => b.score - a.score);
  try { localStorage.setItem("vcs_ss_boss_lb_v1", JSON.stringify(lb.slice(0, 12))); } catch { /* ignore */ }
}

export function mountBossArena({ hostEl, profile, onBossVictory }) {
  if (!hostEl) return;
  const engine = window.VCS_CREATURE_ENGINE;
  const bossData = window.VCS_BOSS_DATA || {
    TIERS: [{ tier: 1, name: "Tier 1 — Campus Gatekeepers", unlockAt: 0 }],
    BOSSES: [{
      id: "char-danis", num: 1, tier: 1, name: "Char Danis", title: "Guardian of the Front Desk",
      beastName: "Luminous Griffin-Owl", maxHp: 560, atk: 18, coins: 65, xp: 60,
      quips: { intro: "Prove your Social Studies mastery!", playerCrit: "Sharp evidence!", bossAttack: "Check your sources!", defeat: "Cleared for the upper halls!" }
    }]
  };

  let activeBoss = null;
  let battleState = null;

  function startBattle(boss) {
    activeBoss = boss;
    const scale = getGradeScaling(profile.grade);
    const maxHp = Math.round((boss.maxHp || 480) * scale.hpMult);
    const questions = buildBossQuestions(profile.grade);
    battleState = {
      questions,
      idx: 0,
      answeredCount: 0,
      playerHp: 100,
      playerMaxHp: 100,
      bossHp: maxHp,
      bossMaxHp: maxHp,
      atk: Math.round((boss.atk || 18) * scale.atkMult),
      perkUsedThisPhase: false,
      doubleNextStrike: false,
      shieldNextHit: false,
      eliminatedChoices: [],
      answered: false,
      chosenIdx: null,
      rightCount: 0,
      score: 0,
      log: `${boss.name} (${boss.title}): "${boss.quips?.intro || "Show me your inquiry skills!"}"`
    };
    engine?.playSfx("hit");
    render();
  }

  function renderBattle() {
    const b = activeBoss;
    const st = battleState;
    const cId = profile.activeCreatureId || "geo";
    const cMeta = getCreatureMeta(cId);
    const cSlot = profile.creatures[cId];
    const stageName = getCreatureDisplayName(cId, cSlot);
    const cName = cSlot.customName ? `${cSlot.customName} (${stageName})` : stageName;
    const shortName = cSlot.customName || stageName;
    const branchObj = cSlot.branch ? cMeta.branches[cSlot.branch] : null;
    const creatureSvg = engine
      ? engine.renderCreatureSvg(cId, {
          stage: cSlot.stage, branch: branchObj, biomeSkin: cSlot.biomeSkin,
          equipped: cSlot.equipped, equippedRelic: getSubfieldRelic(cSlot.equippedRelic),
          halos: profile.halos, displayName: shortName, width: 136, height: 136, lod: "card"
        })
      : "";

    if (st.bossHp <= 0 || st.playerHp <= 0 || st.idx >= st.questions.length) {
      const answeredTotal = Math.max(1, st.answeredCount || st.idx);
      const won = st.playerHp > 0 && (st.bossHp <= 0 || st.rightCount >= Math.ceil(st.questions.length * 0.65));
      if (won && st.bossHp > 0) {
        st.bossHp = 0; /* Mastery Finisher clears remaining HP cleanly */
      }
      if (won && !st._recorded) {
        st._recorded = true;
        profile.bossProgress = profile.bossProgress || { defeated: [], highScores: {} };
        if (!profile.bossProgress.defeated.includes(b.id)) profile.bossProgress.defeated.push(b.id);
        const finalScore = st.score + st.playerHp * 3;
        profile.bossProgress.highScores[b.id] = Math.max(finalScore, profile.bossProgress.highScores[b.id] || 0);
        recordLocalLeaderboard(profile.displayName, b.name, finalScore, profile.grade);
        engine?.playSfx("evolve");
        if (typeof onBossVictory === "function") {
          onBossVictory({
            boss: b,
            domainId: cId,
            rightCount: st.rightCount,
            totalCount: answeredTotal,
            score: finalScore
          });
        }
      }
      return `
        <div class="ss-card ss-card--gold" style="text-align:center;max-width:680px;margin:0 auto;">
          <span class="ss-kicker">${won ? "Disciplinary Guardian Cleared!" : "Retreat & Regroup"}</span>
          <h2 class="ss-title">${won ? `🏆 Victory over ${esc(b.name)}!` : `⚔️ ${esc(b.name)} Held the Line`}</h2>
          <div style="margin:0.5rem 0;">${creatureSvg}</div>
          <p style="color:var(--ss-muted);">${won ? esc(b.quips?.defeat || "Outstanding synthesis!") : "Review your Primary Source Detective cases or upgrade your companion, then challenge again!"}</p>
          <div style="display:flex;justify-content:center;gap:0.65rem;flex-wrap:wrap;margin:1rem 0;">
            <span class="ss-pill ss-pill--teal">Accuracy: ${st.rightCount} / ${answeredTotal}</span>
            <span class="ss-pill ss-pill--gold">Battle Score: ${st.score + (won ? st.playerHp * 3 : 0)}</span>
          </div>
          <div style="display:flex;justify-content:center;gap:0.6rem;flex-wrap:wrap;">
            ${!won ? `<button type="button" class="ss-btn ss-btn--teal" id="boss-retry-battle">⚔️ Retry Battle</button>` : ""}
            <button type="button" class="ss-btn ss-btn--gold" id="boss-return-roster">Return to Boss Roster</button>
          </div>
        </div>
      `;
    }

    const q = st.questions[st.idx];
    const pPct = Math.max(0, Math.round((st.playerHp / st.playerMaxHp) * 100));
    const bPct = Math.max(0, Math.round((st.bossHp / st.bossMaxHp) * 100));
    const bossShieldPhase = st.idx >= 3 && st.idx <= 4;

    return `
      <div class="ss-card ss-card--gold">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
          <div>
            <span class="ss-badge ss-badge--bloom">${esc(q.phase)}</span>
            <span class="ss-badge ss-badge--prov">${esc(q.badge)}</span>
            ${bossShieldPhase ? `<span class="ss-badge" style="border-color:#fb7185;color:#fda4af;">🛡️ Boss Shield Phase — Primary Evidence Breaks Shield!</span>` : ""}
          </div>
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="boss-flee">&larr; Exit Battle</button>
        </div>

        <div class="ss-grid-2" style="margin-bottom:1rem;">
          <div class="ss-card" style="padding:0.85rem;">
            <div style="display:flex;align-items:center;gap:0.75rem;">
              ${creatureSvg}
              <div style="flex:1;">
                <strong>${esc(cName)}</strong> <span style="font-size:0.75rem;color:var(--ss-muted);">Stage ${cSlot.stage}</span>
                <div style="font-size:0.78rem;margin:0.3rem 0 0.2rem;">HP ${st.playerHp} / ${st.playerMaxHp}</div>
                <div class="ss-bar-track"><div class="ss-bar-fill" style="width:${pPct}%;background:linear-gradient(90deg,#4ade80,#2dd4bf);"></div></div>
              </div>
            </div>
            <div style="margin-top:0.65rem;display:flex;gap:0.45rem;flex-wrap:wrap;">
              <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="boss-use-perk" ${st.perkUsedThisPhase || st.answered ? "disabled" : ""}>
                ✨ Companion Perk: ${esc(cMeta.bossPerk.name)}
              </button>
              ${(profile.perks?.bossShield || 0) > 0 && !st.shieldNextHit && !st.answered ? `<button type="button" class="ss-btn ss-btn--sm" id="boss-use-ward">🛡️ Shield Ward (${profile.perks.bossShield})</button>` : ""}
            </div>
          </div>

          <div class="ss-card" style="padding:0.85rem;">
            <span class="ss-kicker">VCS Disciplinary Guardian · Tier ${b.tier}</span>
            <h3 style="margin:0.1rem 0 0.15rem;">${esc(b.name)}</h3>
            <div style="font-size:0.78rem;color:var(--ss-muted);margin-bottom:0.4rem;">${esc(b.title)} · ${esc(b.beastName || "Guardian Beast")}</div>
            <div style="font-size:0.78rem;margin-bottom:0.2rem;">Boss HP ${st.bossHp} / ${st.bossMaxHp}</div>
            <div class="ss-bar-track"><div class="ss-bar-fill" style="width:${bPct}%;background:linear-gradient(90deg,#fb7185,#f97316);"></div></div>
            <p style="margin:0.55rem 0 0;font-size:0.8rem;color:#fde047;font-style:italic;">${esc(st.log)}</p>
          </div>
        </div>

        ${(q.sourceA || q.sourceB) ? `
          <div class="ss-grid-2" style="margin-bottom:0.75rem;">
            ${q.sourceA ? `
              <div class="ss-source-box">
                <strong style="font-size:0.8rem;color:#fde047;">${esc(q.sourceA.label)}</strong>
                ${q.sourceA.meta ? `<div style="font-size:0.72rem;color:var(--ss-muted);">${esc(q.sourceA.meta)}</div>` : ""}
                <blockquote>"${esc(q.sourceA.excerpt)}"</blockquote>
              </div>
            ` : ""}
            ${q.sourceB ? `
              <div class="ss-source-box" style="border-left-color:#38bdf8;">
                <strong style="font-size:0.8rem;color:#38bdf8;">${esc(q.sourceB.label)}</strong>
                ${q.sourceB.meta ? `<div style="font-size:0.72rem;color:var(--ss-muted);">${esc(q.sourceB.meta)}</div>` : ""}
                <blockquote>"${esc(q.sourceB.excerpt)}"</blockquote>
              </div>
            ` : ""}
          </div>
        ` : ""}
        <h3 style="margin:0.35rem 0 0.75rem;font-size:1.05rem;">Q${st.idx + 1}/${st.questions.length}: ${esc(q.prompt)}</h3>
        ${q.clues && q.clues.length ? `
          <div class="ss-source-box" style="margin-bottom:0.75rem;">
            ${q.clues.map((cl) => `<p style="margin:0.22rem 0;font-size:0.86rem;">${esc(cl)}</p>`).join("")}
          </div>
        ` : ""}
        <div>
          ${q.choices.map((ch, ci) => {
            const hidden = st.eliminatedChoices.includes(ci);
            let cls = "ss-choice-btn";
            if (st.answered) {
              if (ci === q.answerIndex) cls += " is-correct";
              else if (ci === st.chosenIdx) cls += " is-wrong";
            }
            return `<button type="button" class="${cls}" data-boss-choice="${ci}" ${st.answered || hidden ? "disabled" : ""} style="${hidden ? "opacity:0.28;text-decoration:line-through;" : ""}">${esc(ch)}</button>`;
          }).join("")}
        </div>
        ${st.answered ? `
          <div class="ss-source-box" style="margin-top:0.6rem;border-left-color:${st.chosenIdx === q.answerIndex ? "#4ade80" : "#fb7185"};">
            <strong>${st.chosenIdx === q.answerIndex ? "⚡ Critical Evidence Strike!" : "🛡️ Boss Counterattacked!"}</strong>
            <p style="margin:0.25rem 0 0;font-size:0.84rem;">${esc(q.explain)}</p>
            <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" style="margin-top:0.6rem;" id="boss-next-q">Continue &rarr;</button>
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderRoster() {
    const defeated = profile.bossProgress?.defeated || [];
    const scale = getGradeScaling(profile.grade);
    const lb = readLocalLeaderboard();

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:1rem;">
        <div>
          <span class="ss-kicker">Vermont Commons School · Disciplinary Guardians</span>
          <h2 class="ss-title" style="margin:0;">VCS Faculty &amp; Staff Boss Arena</h2>
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <span class="ss-pill ss-pill--teal">Difficulty Scaling: ${esc(scale.label)}</span>
          <span class="ss-pill ss-pill--gold">Defeated: ${defeated.length} / ${bossData.BOSSES.length}</span>
        </div>
      </div>

      ${bossData.TIERS.map((tierObj) => {
        const tierBosses = bossData.BOSSES.filter((b) => b.tier === tierObj.tier);
        const unlocked = defeated.length >= (tierObj.unlockAt || 0);
        return `
          <section style="margin-bottom:1.25rem;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.55rem;">
              <h3 style="margin:0;font-size:1rem;color:${tierObj.accent || "#fde047"};">${esc(tierObj.name)}</h3>
              <span style="font-size:0.78rem;color:var(--ss-muted);">${unlocked ? "Unlocked" : `Defeat ${tierObj.unlockAt} Bosses to Unlock`}</span>
            </div>
            <div class="ss-grid-3">
              ${tierBosses.map((b) => {
                const isBeat = defeated.includes(b.id);
                const stars = "★".repeat(Math.min(5, b.tier + 1));
                const scaledHp = Math.round((b.maxHp || 500) * scale.hpMult);
                return `
                  <div class="ss-card" style="opacity:${unlocked ? "1" : "0.55"};border-color:${isBeat ? "#4ade80" : "var(--ss-border)"};">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.3rem;">
                      <span style="color:#facc15;font-size:0.82rem;">${stars}</span>
                      <span class="ss-badge ${isBeat ? "ss-badge--c3" : ""}">${isBeat ? "✓ Defeated" : `HP ${scaledHp}`}</span>
                    </div>
                    <h4 style="margin:0.15rem 0;">${esc(b.name)}</h4>
                    <div style="font-size:0.78rem;color:var(--ss-muted);margin-bottom:0.65rem;">${esc(b.title)} · ${esc(b.beastName || "Guardian")}</div>
                    <button type="button" class="ss-btn ${isBeat ? "" : "ss-btn--gold"} ss-btn--sm" style="width:100%;" data-challenge-boss="${esc(b.id)}" ${unlocked ? "" : "disabled"}>
                      ${isBeat ? "⚔️ Rematch" : "⚔️ Challenge Guardian"}
                    </button>
                  </div>
                `;
              }).join("")}
            </div>
          </section>
        `;
      }).join("")}

      <section class="ss-card" style="margin-top:1rem;">
        <span class="ss-kicker">Nickname-Only Hall of Champions</span>
        <h3 style="margin:0.15rem 0 0.65rem;">Boss Arena High-Score Leaderboard</h3>
        ${lb.length
          ? `<div style="display:grid;gap:0.4rem;">
              ${lb.slice(0, 6).map((row, i) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:0.45rem 0.7rem;border-radius:10px;background:rgba(15,23,42,0.75);font-size:0.84rem;">
                  <span><strong>#${i + 1} ${esc(row.nickname)}</strong> (Gr. ${esc(row.grade)}) vs. ${esc(row.bossName)}</span>
                  <span class="ss-pill ss-pill--gold">${row.score} pts</span>
                </div>
              `).join("")}
            </div>`
          : `<p style="margin:0;color:var(--ss-muted);font-size:0.85rem;">Defeat any VCS Faculty Guardian to claim the #1 spot on the board!</p>`}
      </section>
    `;
  }

  function render() {
    hostEl.innerHTML = activeBoss ? renderBattle() : renderRoster();

    hostEl.querySelectorAll("[data-challenge-boss]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = bossData.BOSSES.find((x) => x.id === btn.dataset.challengeBoss);
        if (b) startBattle(b);
      });
    });

    hostEl.querySelector("#boss-flee")?.addEventListener("click", () => { window.VCS_FX_STAGE?.setBossPhase(1); activeBoss = null; battleState = null; render(); });
    hostEl.querySelector("#boss-return-roster")?.addEventListener("click", () => { window.VCS_FX_STAGE?.setBossPhase(1); activeBoss = null; battleState = null; render(); });
    hostEl.querySelector("#boss-retry-battle")?.addEventListener("click", () => { if (activeBoss) startBattle(activeBoss); });

    hostEl.querySelector("#boss-use-perk")?.addEventListener("click", () => {
      if (!battleState || battleState.perkUsedThisPhase) return;
      const cId = profile.activeCreatureId || "geo";
      const cSlot = profile.creatures[cId];
      const actorName = cSlot?.customName || getCreatureDisplayName(cId, cSlot);
      const q = battleState.questions[battleState.idx];
      battleState.perkUsedThisPhase = true;
      engine?.playSfx("crit");
      if (cId === "geo") {
        battleState.bossHp = Math.max(0, battleState.bossHp - 60);
        battleState.log = `${actorName} unleashed Cartographer's Strike for 60 spatial damage!`;
      } else if (cId === "civics") {
        battleState.shieldNextHit = true;
        battleState.playerHp = Math.min(battleState.playerMaxHp, battleState.playerHp + 20);
        battleState.log = `${actorName} invoked Constitutional Veto (+20 HP & Shield Active)!`;
      } else if (cId === "world_early" || cId === "econ_inquiry") {
        const wrongs = q.choices.map((_, i) => i).filter((i) => i !== q.answerIndex).slice(0, 2);
        battleState.eliminatedChoices = wrongs;
        if (cId === "econ_inquiry") battleState.bossHp = Math.max(0, battleState.bossHp - 35);
        battleState.log = `${actorName} eliminated two false distractors via Historical Thinking!`;
      } else if (cId === "world_modern") {
        battleState.doubleNextStrike = true;
        battleState.log = `${actorName} charged Enlightenment Surge (2x Next Strike)!`;
      } else {
        battleState.playerHp = Math.min(battleState.playerMaxHp, battleState.playerHp + 30);
        battleState.log = `${actorName} restored +30 HP with the Lantern of Witness!`;
      }
      render();
    });

    hostEl.querySelector("#boss-use-ward")?.addEventListener("click", () => {
      if ((profile.perks?.bossShield || 0) > 0) {
        profile.perks.bossShield -= 1;
        battleState.shieldNextHit = true;
        battleState.log = "Boss Shield Ward equipped — next incoming attack will be blocked!";
        render();
      }
    });

    hostEl.querySelectorAll("[data-boss-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!battleState || battleState.answered) return;
        const ci = Number(btn.dataset.bossChoice);
        const q = battleState.questions[battleState.idx];
        battleState.answered = true;
        battleState.answeredCount = (battleState.answeredCount || 0) + 1;
        battleState.chosenIdx = ci;
        const cSlot = profile.creatures[profile.activeCreatureId || "geo"];
        if (ci === q.answerIndex) {
          battleState.rightCount += 1;
          const baseDmg = 95 + (cSlot.stage || 1) * 18;
          const dmg = battleState.doubleNextStrike ? baseDmg * 2 : baseDmg;
          battleState.doubleNextStrike = false;
          battleState.bossHp = Math.max(0, battleState.bossHp - dmg);
          battleState.score += 120;
          battleState.log = `${activeBoss.name}: "${activeBoss.quips?.playerCrit || "Direct hit!"}" (-${dmg} HP)`;
          engine?.playSfx("crit");
          window.VCS_AUDIO?.playBossStrike();
          const hpRatio = battleState.bossHp / Math.max(1, battleState.bossMaxHp);
          const phase = hpRatio <= 0.34 ? 3 : hpRatio <= 0.67 ? 2 : 1;
          window.VCS_FX_STAGE?.setBossPhase(phase);
          const crRect = hostEl.querySelector(".vcs-creature-svg")?.getBoundingClientRect();
          const btnRect = btn.getBoundingClientRect();
          window.VCS_FX_STAGE?.triggerEnergyBeam(
            crRect ? { x: crRect.left + crRect.width * 0.65, y: crRect.top + crRect.height * 0.4 } : null,
            { x: btnRect.left + btnRect.width * 0.5, y: Math.max(120, btnRect.top - 90) },
            phase === 3 ? "#fb7185" : "#fde047"
          );
          if (!document.documentElement.classList.contains("vcs-calm-fx")) {
            document.body.classList.add("is-shaking");
            setTimeout(() => document.body.classList.remove("is-shaking"), 280);
          }
        } else {
          if (battleState.shieldNextHit) {
            battleState.shieldNextHit = false;
            battleState.log = "Shield absorbed the Boss's counterattack (0 damage taken)!";
            engine?.playSfx("hit");
            window.VCS_AUDIO?.playClick();
          } else {
            battleState.playerHp = Math.max(0, battleState.playerHp - battleState.atk);
            battleState.log = `${activeBoss.name}: "${activeBoss.quips?.bossAttack || "Check your evidence!"}" (-${battleState.atk} HP)`;
            engine?.playSfx("damage");
            window.VCS_AUDIO?.playWrong();
          }
        }
        render();
      });
    });

    hostEl.querySelector("#boss-next-q")?.addEventListener("click", () => {
      battleState.idx += 1;
      battleState.answered = false;
      battleState.chosenIdx = null;
      battleState.eliminatedChoices = [];
      /* Reset creature perk every new phase (every 2 questions) */
      if (battleState.idx % 2 === 0) battleState.perkUsedThisPhase = false;
      render();
    });
  }

  render();
}
