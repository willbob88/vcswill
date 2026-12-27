/* ==========================================================================
   VERMONT CREATURE SCHOOL — INTERACTIVE BLOOM'S TAXONOMY ASCENDANT PYRAMID
   Mounted inside both Hall of Legends and every Creature's Domain Page.
   Features:
     - 6-Tier Glowing Pyramid (Bottom Tier 1 Remember -> Top Tier 6 Create)
     - Energy fill per tier based on live % mastery of nodes in that tier
     - Live animated mini-icon of the student's active Creature pinned to
       the highest tier they are currently climbing
     - Interactive "Power Verb" Spell Tags (glowing when mastered, dimmed
       when unmastered) that inspect matching quests with 1-click Launch
   ========================================================================== */

export const BLOOMS_TIERS = [
  {
    tier: 6,
    name: "CREATE",
    rank: "Mythic",
    color: "#facc15",
    bg: "linear-gradient(90deg, rgba(250,204,21,0.38), rgba(245,158,11,0.52))",
    widthPct: 54,
    verbs: ["Design", "Synthesize", "Formulate", "Argue", "Invent"],
    summary: "Forge original compelling questions, design models, and synthesize new evidence-backed arguments."
  },
  {
    tier: 5,
    name: "EVALUATE",
    rank: "Sovereign",
    color: "#fb7185",
    bg: "linear-gradient(90deg, rgba(244,63,94,0.36), rgba(251,113,133,0.48))",
    widthPct: 64,
    verbs: ["Critique", "Defend", "Judge", "Justify", "Weigh"],
    summary: "Critique competing claims, weigh historical evidence, and justify your position with precision."
  },
  {
    tier: 4,
    name: "ANALYZE",
    rank: "Ascend",
    color: "#c084fc",
    bg: "linear-gradient(90deg, rgba(168,85,247,0.36), rgba(192,132,252,0.48))",
    widthPct: 74,
    verbs: ["Differentiate", "Examine", "Corroborate", "Contrast", "Question"],
    summary: "Corroborate primary sources, detect perspective or bias, and trace cause-and-effect."
  },
  {
    tier: 3,
    name: "APPLY",
    rank: "Forge",
    color: "#60a5fa",
    bg: "linear-gradient(90deg, rgba(59,130,246,0.36), rgba(96,165,250,0.48))",
    widthPct: 83,
    verbs: ["Demonstrate", "Solve", "Illustrate", "Construct", "Use"],
    summary: "Apply concepts, map projections, and writing frames to solve novel real-world scenarios."
  },
  {
    tier: 2,
    name: "UNDERSTAND",
    rank: "Awaken",
    color: "#38bdf8",
    bg: "linear-gradient(90deg, rgba(14,165,233,0.36), rgba(56,189,248,0.48))",
    widthPct: 92,
    verbs: ["Explain", "Summarize", "Classify", "Describe", "Compare"],
    summary: "Explain core concepts in your own words, summarize main ideas, and compare key systems."
  },
  {
    tier: 1,
    name: "REMEMBER",
    rank: "Spark",
    color: "#2dd4bf",
    bg: "linear-gradient(90deg, rgba(20,184,166,0.36), rgba(45,212,191,0.50))",
    widthPct: 100,
    verbs: ["Define", "Recall", "Identify", "List", "Locate"],
    summary: "Build rock-solid recall of essential vocabulary, dates, geography, and foundational facts."
  }
];

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Computes mastery metrics per Bloom's tier (1..6) for either all trees
 * (Hall of Legends) or a specific creature's trees (Domain Page).
 */
export function computeBloomsTierStats(profile, bank, creatureFilterId = null) {
  const masteredMap = profile?.masteredNodes || {};
  const trees = (bank?.skillTrees || []).filter((t) => !creatureFilterId || t.creatureId === creatureFilterId);
  const allNodes = [];
  trees.forEach((t) => {
    (t.nodes || []).forEach((n) => {
      allNodes.push({
        ...n,
        treeId: t.id,
        treeLabel: t.label,
        treeIcon: t.icon,
        creatureId: t.creatureId,
        mastered: Boolean(masteredMap[n.id]),
        unlocked: !n.prerequisiteId || Boolean(masteredMap[n.prerequisiteId])
      });
    });
  });

  const statsByTier = {};
  for (let tier = 1; tier <= 6; tier++) {
    const nodes = allNodes.filter((n) => Number(n.bloomsTier) === tier);
    const done = nodes.filter((n) => n.mastered);
    const pct = nodes.length ? Math.round((done.length / nodes.length) * 100) : 0;
    statsByTier[tier] = {
      tier,
      nodes,
      doneCount: done.length,
      totalCount: nodes.length,
      pct
    };
  }

  /* Active climbing tier = lowest tier not yet 100% mastered (or Tier 6 if all done) */
  let climbingTier = 1;
  for (let tier = 1; tier <= 6; tier++) {
    climbingTier = tier;
    if (statsByTier[tier].pct < 100) break;
  }

  return { statsByTier, climbingTier };
}

/**
 * Renders the interactive Bloom's Taxonomy Ascendant Pyramid into `mountEl`
 * and wires click handlers for tiers, Power Verbs, and 1-click Launch Quest buttons.
 */
export function mountBloomsPyramid({ mountEl, profile, bank, creatureId = "sovereign-sphinx", scopeCreatureId = null, onLaunchQuest }) {
  if (!mountEl) return;
  const engine = window.VCS_CREATURE_ENGINE;
  const { statsByTier, climbingTier } = computeBloomsTierStats(profile, bank, scopeCreatureId);
  const activeTierObj = BLOOMS_TIERS.find((b) => b.tier === climbingTier) || BLOOMS_TIERS[5];
  const cState = profile?.creatures?.[creatureId] || { xp: 0, stage: 1 };
  const cStage = engine ? engine.getStageFromXp(cState.xp || 0) : 1;
  const miniAvatarSvg = engine
    ? engine.renderCreatureSvg(creatureId, { stage: cStage, mini: true, width: 42, height: 34 })
    : "🐉";

  let selectedTier = climbingTier;
  let selectedVerb = null;

  function renderInspectorHtml() {
    const tMeta = BLOOMS_TIERS.find((b) => b.tier === selectedTier) || BLOOMS_TIERS[5];
    const tStat = statsByTier[selectedTier] || { nodes: [], doneCount: 0, totalCount: 0, pct: 0 };
    return `
      <div class="vcs-bloom-inspector" role="region" aria-label="Bloom's Tier Quest Inspector">
        <div class="vcs-bloom-inspector-head">
          <div>
            <span class="v2-bloom-chip v2-bloom-chip--l${tMeta.tier}">Tier ${tMeta.tier} · ${tMeta.name} (${tMeta.rank})</span>
            ${selectedVerb ? `<span class="vcs-stat-chip" style="margin-left:0.35rem;">Power Verb: <strong>${esc(selectedVerb)}</strong></span>` : ""}
            <p style="margin:0.35rem 0 0;font-size:0.8rem;color:var(--vcs-muted);">${esc(tMeta.summary)}</p>
          </div>
          <span class="vcs-stat-chip">${tStat.doneCount}/${tStat.totalCount} Quests Mastered (${tStat.pct}%)</span>
        </div>

        <div class="vcs-bloom-quest-list">
          ${tStat.nodes.length ? tStat.nodes.map((n) => `
            <div class="vcs-bloom-quest-row ${n.mastered ? "is-mastered" : ""}">
              <div>
                <div style="font-size:0.72rem;color:var(--vcs-accent-2);font-weight:800;">${n.treeIcon} ${esc(n.treeLabel)}</div>
                <strong style="font-size:0.84rem;">${esc(n.title)}</strong>
              </div>
              <button type="button" class="vcs-btn ${n.mastered ? "vcs-btn--ghost" : "vcs-btn--gold"}" data-py-launch-creature="${esc(n.creatureId)}" data-py-launch-sd="${esc(n.treeId)}" data-py-launch-node="${esc(n.id)}" style="white-space:nowrap;min-height:36px;padding:0.32rem 0.72rem;font-size:0.78rem;">
                ${n.mastered ? "✓ Replay Quest" : "Launch Quest &rarr;"}
              </button>
            </div>
          `).join("") : `<p style="font-size:0.8rem;color:var(--vcs-muted);margin:0;">All quests in this tier are ready to explore in your Domain trees.</p>`}
        </div>
      </div>
    `;
  }

  function paint() {
    mountEl.innerHTML = `
      <section class="vcs-bloom-pyramid-card" aria-label="Bloom's Taxonomy Ascendant Pyramid">
        <div class="vcs-bloom-pyramid-head">
          <div>
            <span style="font-family:var(--vcs-font-mono);font-size:0.72rem;color:var(--vcs-accent-2);text-transform:uppercase;letter-spacing:0.06em;">Bloom's Taxonomy Ascendant Pyramid</span>
            <h3 style="margin:0.15rem 0 0;font-size:1.05rem;font-family:var(--vcs-font-display);">Climb From Recall to Mythic Creation</h3>
          </div>
          <div class="vcs-bloom-status-pill" style="border-color:${activeTierObj.color};">
            <span class="vcs-bloom-mini-badge" aria-hidden="true">${miniAvatarSvg}</span>
            <span>Currently Ascending: <strong style="color:${activeTierObj.color};">Tier ${activeTierObj.tier} — ${activeTierObj.name}</strong></span>
          </div>
        </div>

        <div class="vcs-pyramid-stack" role="list">
          ${BLOOMS_TIERS.map((bt) => {
            const st = statsByTier[bt.tier] || { pct: 0, doneCount: 0, totalCount: 0 };
            const isClimbing = bt.tier === climbingTier;
            const isSelected = bt.tier === selectedTier;
            /* Calculate how many of the 5 Power Verbs are lit based on mastery % */
            const litCount = st.pct >= 100 ? 5 : st.doneCount > 0 ? Math.max(1, Math.ceil((st.pct / 100) * 5)) : 0;

            return `
              <div class="vcs-pyramid-tier ${isClimbing ? "is-climbing" : ""} ${isSelected ? "is-selected" : ""} ${st.pct >= 100 ? "is-complete" : ""}"
                   style="--tier-width:${bt.widthPct}%;--tier-color:${bt.color};"
                   data-py-tier="${bt.tier}"
                   role="listitem"
                   tabindex="0"
                   aria-label="Tier ${bt.tier} ${bt.name} (${bt.rank}), ${st.pct}% mastered">
                <div class="vcs-pyramid-fill" style="width:${st.pct}%;background:${bt.bg};"></div>
                <div class="vcs-pyramid-tier-inner">
                  <div class="vcs-pyramid-tier-meta">
                    <span class="vcs-pyramid-tier-num" style="color:${bt.color};">T${bt.tier}</span>
                    <strong>${bt.name}</strong>
                    <span class="vcs-pyramid-rank">(${bt.rank})</span>
                    ${isClimbing ? `<span class="vcs-pyramid-avatar-pin" title="Your active creature is currently ascending Tier ${bt.tier}">${miniAvatarSvg}</span>` : ""}
                  </div>
                  <div class="vcs-pyramid-verbs">
                    ${bt.verbs.map((verb, idx) => {
                      const lit = idx < litCount;
                      const isPicked = isSelected && selectedVerb === verb;
                      return `
                        <button type="button"
                                class="vcs-power-verb ${lit ? "is-lit" : ""} ${isPicked ? "is-picked" : ""}"
                                data-py-tier="${bt.tier}"
                                data-py-verb="${esc(verb)}"
                                title="Click to inspect ${verb} quests in Tier ${bt.tier}">
                          ${esc(verb)}
                        </button>
                      `;
                    }).join("")}
                  </div>
                  <span class="vcs-pyramid-pct">${st.pct}%</span>
                </div>
              </div>
            `;
          }).join("")}
        </div>

        ${renderInspectorHtml()}
      </section>
    `;

    /* Wire clicks on Power Verb buttons */
    mountEl.querySelectorAll("[data-py-verb]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        selectedTier = Number(btn.dataset.pyTier) || 1;
        selectedVerb = btn.dataset.pyVerb;
        window.VCS_CREATURE_ENGINE?.playSfx("click");
        paint();
      });
    });

    /* Wire clicks & Enter on Tier bars */
    mountEl.querySelectorAll(".vcs-pyramid-tier").forEach((row) => {
      const selectRow = () => {
        selectedTier = Number(row.dataset.pyTier) || 1;
        selectedVerb = null;
        window.VCS_CREATURE_ENGINE?.playSfx("click");
        paint();
      };
      row.addEventListener("click", selectRow);
      row.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectRow();
        }
      });
    });

    /* Wire 1-click Launch Quest buttons */
    mountEl.querySelectorAll("[data-py-launch-node]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof onLaunchQuest === "function") {
          onLaunchQuest(btn.dataset.pyLaunchCreature, btn.dataset.pyLaunchSd, btn.dataset.pyLaunchNode);
        }
      });
    });
  }

  paint();
}
