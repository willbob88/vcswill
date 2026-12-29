/* ==========================================================================
   VCSWILL.COM — SOCIAL STUDIES SKILLS HUB & STANDARDS MATRIX (js/ss-skills-hub.js)
   - Interactive Harvard Project Zero Thinking Routines Studio:
       * 6 flagship XP-awarding routines (See-Think-Wonder, Claim-Support-Question,
         Circle of Viewpoints, Step Inside, Connect-Extend-Challenge, Tug of War)
       * Searchable full 83-routine VCS Harvard Project Zero Toolbox
       * Attachable to ANY primary source (from current grade, AP Arena, or custom)
   - Bloom's Revised Taxonomy (6 Levels) Mastery Map across 5 Core Domains
   - Multi-Framework Standards Filter for Trophy Room:
       * NCSS C3 Framework
       * National Discipline Standards (NCHS, NGS, NSCG, NCEE, APA Psych, ASA Soc)
       * Overarching & Equity (NCSS 10 Themes, CCSS RH/WHST, EAD, Learning for Justice)
       * AP CED Learning Objectives
       * VCS / State Overlays (VCS, VT, NY, CA, TX_TEKS, IB_MYP/DP)
   ========================================================================== */
import { loadProjectZeroShard, loadStandardsRegistryShard, loadGradeShard } from "./ss-content-engine.js?v=24";
import { BLOOM_META } from "./ss-curriculum.js?v=17";
import { getPathwayToMastery } from "./ss-rewards.js?v=24";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const FRAMEWORK_FILTER_GROUPS = [
  { id: "c3", label: "NCSS C3", frameworks: ["c3"] },
  { id: "discipline", label: "National Discipline Standards", frameworks: ["nchs", "ngs", "nscg", "ncee", "apa_psych", "asa_soc"] },
  { id: "overarching", label: "Overarching & Equity", frameworks: ["ncss_themes", "ccss_rh", "ead", "lfj"] },
  { id: "ap_ced", label: "AP CED", frameworks: ["ap_ced"] },
  { id: "overlay", label: "VCS / State View", frameworks: ["overlay_standards"] }
];

export function mountSkillsHubPanel({
  hostEl,
  profile,
  attachedSource = null,
  onRoutineComplete
}) {
  if (!hostEl) return { destroy: () => {} };

  const localState = {
    loading: true,
    pzDoc: null,
    registry: null,
    gradeSources: [],
    activeRoutineId: attachedSource?.recommendedRoutineId || "pz-see-think-wonder",
    activeSource: attachedSource || null,
    pzInputs: {},
    pzSubmitted: false,
    catalogQuery: "",
    showFullCatalog: false,
    standardsGroup: (profile.schoolOverlay || "VCS") === "VCS" ? "overlay" : "c3",
    activeOverlayKey: "VCS"
  };

  let destroyed = false;

  async function loadData() {
    const gradeToPull = profile.grade === "AP" ? "11" : (profile.grade || "8");
    const [pzDoc, registry, gradeDoc] = await Promise.all([
      loadProjectZeroShard(),
      loadStandardsRegistryShard(),
      loadGradeShard(gradeToPull)
    ]);
    if (destroyed) return;
    localState.pzDoc = pzDoc;
    localState.registry = registry;
    localState.gradeSources = (gradeDoc?.items || [])
      .filter((it) => it.stimulus && it.stimulus.excerpt)
      .slice(0, 8)
      .map((it) => ({
        id: it.id,
        title: it.stimulus.title || it.title || it.subdomain,
        author: it.stimulus.author || it.source_name,
        excerpt: it.stimulus.excerpt,
        sourceUrl: it.source_url,
        standards_alignments: it.standards_alignments
      }));
    if (!localState.activeSource && localState.gradeSources.length) {
      localState.activeSource = localState.gradeSources[0];
    }
    localState.loading = false;
    render();
  }

  function renderProjectZeroStudio() {
    const flagship = localState.pzDoc?.flagship_routines || [];
    const routine = flagship.find((r) => r.id === localState.activeRoutineId) || flagship[0];
    if (!routine) return "";

    const steps = routine.steps || [];
    const filledAll = steps.every((st) => (localState.pzInputs[st.key] || "").trim().length >= 8);
    const catalog = localState.pzDoc?.catalog || [];
    const q = localState.catalogQuery.trim().toLowerCase();
    const filteredCatalog = q
      ? catalog.filter((r) => `${r.title} ${r.sentence_frame || ""} ${(r.categories || []).join(" ")}`.toLowerCase().includes(q))
      : catalog;

    return `
      <section class="ss-card ss-card--gold" style="margin-bottom:1.1rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;">
          <div>
            <span class="ss-kicker">Harvard Project Zero · Interactive Thinking Routines Studio</span>
            <h3 style="margin:0.1rem 0 0;">Attach a Visible Thinking Routine to Any Primary Source (+XP &amp; Halo Gem)</h3>
          </div>
          <span class="ss-badge ss-badge--prov">📚 ${catalog.length} VCS Routines Preserved</span>
        </div>

        <div class="ss-chip-row" style="margin-bottom:0.75rem;">
          ${flagship.map((r) => `
            <button type="button" class="ss-chip ${r.id === routine.id ? "is-active" : ""}" data-pz-pick="${esc(r.id)}">
              💡 ${esc(r.title)} (L${r.blooms_level})
            </button>
          `).join("")}
        </div>

        ${localState.gradeSources.length || localState.activeSource ? `
          <div style="margin-bottom:0.85rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.35rem;">
              <span style="font-size:0.76rem;color:var(--ss-muted);font-weight:700;">Attached Primary Source Anchor:</span>
              ${localState.gradeSources.length ? `
                <select id="pz-source-selector" class="ss-select" style="width:auto;max-width:340px;padding:0.28rem 0.55rem;font-size:0.76rem;">
                  ${localState.activeSource && !localState.gradeSources.some((s) => s.title === localState.activeSource.title)
                    ? `<option value="__custom" selected>📎 ${esc(localState.activeSource.title)}</option>`
                    : ""}
                  ${localState.gradeSources.map((s, idx) => `<option value="${idx}" ${localState.activeSource?.title === s.title ? "selected" : ""}>📜 ${esc(s.title)}</option>`).join("")}
                </select>
              ` : ""}
            </div>
            ${localState.activeSource ? `
              <div class="ss-source-box" style="margin:0;">
                <strong style="color:#fde047;font-size:0.84rem;">📜 ${esc(localState.activeSource.title)}</strong>
                ${localState.activeSource.author ? `<div style="font-size:0.73rem;color:var(--ss-muted);">${esc(localState.activeSource.author)}</div>` : ""}
                <blockquote style="margin:0.3rem 0;font-style:italic;font-size:0.84rem;line-height:1.5;">"${esc(localState.activeSource.excerpt)}"</blockquote>
              </div>
            ` : ""}
          </div>
        ` : ""}

        <div style="padding:0.65rem 0.8rem;border-radius:10px;background:rgba(15,23,42,0.72);border:1px solid var(--ss-border);margin-bottom:0.75rem;font-size:0.8rem;">
          <strong style="color:#5eead4;">Sentence Frame:</strong> <span style="color:var(--ss-text);">${esc(routine.sentence_frame)}</span>
        </div>

        ${steps.map((st) => `
          <div style="margin-bottom:0.65rem;">
            <label style="display:block;font-size:0.81rem;font-weight:700;margin-bottom:0.22rem;color:#fde047;">${esc(st.label)}</label>
            <textarea class="ss-textarea" style="min-height:68px;" data-hub-pz-key="${esc(st.key)}" placeholder="${esc(st.placeholder)}" ${localState.pzSubmitted ? "disabled" : ""}>${esc(localState.pzInputs[st.key] || "")}</textarea>
          </div>
        `).join("")}

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
          ${!localState.pzSubmitted
            ? `<button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="hub-pz-submit" ${filledAll ? "" : "disabled"}>💡 Complete ${esc(routine.title)} (+${routine.xp_reward || 65} XP &amp; Halo Gem)</button>`
            : `<span style="color:#4ade80;font-weight:700;font-size:0.84rem;">✅ Saved to Portfolio! <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="hub-pz-reset" style="margin-left:0.5rem;">Start Another Reflection</button></span>`}
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="hub-pz-toggle-catalog">
            ${localState.showFullCatalog ? "Hide Full 83-Routine Toolbox" : `Browse All ${catalog.length} VCS Project Zero Routines ▾`}
          </button>
        </div>

        ${localState.showFullCatalog ? `
          <div style="margin-top:0.85rem;padding-top:0.85rem;border-top:1px solid var(--ss-border);">
            <input id="hub-pz-search" class="ss-input" placeholder="Search all 83 Harvard Project Zero routines (e.g., Compass Points, 3-2-1 Bridge, Peel the Fruit)..." value="${esc(localState.catalogQuery)}" style="margin-bottom:0.65rem;">
            <div class="ss-grid-2" style="max-height:290px;overflow-y:auto;padding-right:0.25rem;">
              ${filteredCatalog.slice(0, 24).map((r) => `
                <div style="padding:0.55rem 0.7rem;border-radius:10px;background:rgba(15,23,42,0.75);border:1px solid var(--ss-border);font-size:0.78rem;">
                  <strong style="color:#fde047;">${esc(r.title)}</strong>
                  <div style="color:var(--ss-muted);font-size:0.72rem;margin:0.15rem 0;">${esc((r.categories || []).join(" · "))}</div>
                  <div style="color:var(--ss-text);font-size:0.74rem;line-height:1.4;">${esc(r.sentence_frame || r.example || "")}</div>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
      </section>
    `;
  }

  function renderBloomsMasteryMap() {
    const pathway = getPathwayToMastery(profile);
    return `
      <section class="ss-card" style="margin-bottom:1.1rem;">
        <span class="ss-kicker">Bloom's Revised Taxonomy (6 Levels) · Cross-Domain Mastery Map</span>
        <div class="ss-grid-3" style="margin-top:0.6rem;">
          ${BLOOM_META.map((b) => {
            const reached = pathway.highestBloomTier >= b.level;
            return `
              <div style="padding:0.65rem 0.75rem;border-radius:11px;background:rgba(15,23,42,0.78);border:1px solid ${reached ? b.color : "var(--ss-border)"};opacity:${reached ? "1" : "0.6"};">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="color:${b.color};font-size:0.84rem;">L${b.level} · ${esc(b.name)}</strong>
                  <span style="font-size:0.72rem;color:#fde047;font-weight:700;">${b.mult}x EXP</span>
                </div>
                <div style="font-size:0.72rem;color:var(--ss-muted);margin-top:0.25rem;">${esc(b.verbs.slice(0, 4).join(" · "))}</div>
                <div style="font-size:0.72rem;margin-top:0.3rem;color:${reached ? "#4ade80" : "var(--ss-muted)"};">${reached ? "✓ Tier Unlocked" : "Advance via Inquiry & FRQs"}</div>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderStandardsFilterMatrix() {
    const reg = localState.registry;
    if (!reg) return "";
    const earned = profile.standardsMastery || {};
    const group = FRAMEWORK_FILTER_GROUPS.find((g) => g.id === localState.standardsGroup) || FRAMEWORK_FILTER_GROUPS[0];

    let rows = [];
    if (localState.standardsGroup === "overlay") {
      const ovObj = reg.overlay_standards?.[localState.activeOverlayKey] || reg.overlay_standards?.VCS;
      rows = Object.entries(ovObj?.codes || {}).map(([code, meta]) => {
        const directHits = earned[code] || 0;
        const mappedHits = (meta.mapsTo || []).reduce((acc, m) => acc + (earned[m] || 0), 0);
        return {
          framework: ovObj?.name || localState.activeOverlayKey,
          code,
          description: meta.description,
          crosswalk: (meta.mapsTo || []).join(", "),
          hits: directHits + mappedHits
        };
      });
    } else {
      for (const fwKey of group.frameworks) {
        const fw = reg.frameworks?.[fwKey];
        if (!fw) continue;
        for (const [code, meta] of Object.entries(fw.codes || {})) {
          rows.push({
            framework: fw.name.split("(")[0].trim(),
            code,
            description: meta.description || meta.title || "",
            crosswalk: meta.band || meta.unit || meta.era || meta.pillar || meta.domain || "",
            hits: earned[code] || 0
          });
        }
      }
    }

    const masteredCount = rows.filter((r) => r.hits > 0).length;

    return `
      <section class="ss-card" style="margin-bottom:1.1rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.65rem;">
          <div>
            <span class="ss-kicker">Multi-Framework U.S. Social Studies Standards Progress Filter</span>
            <h3 style="margin:0.1rem 0 0;">Filter Trophy Mastery by National, AP, or State/School Framework</h3>
          </div>
          <span class="ss-pill ss-pill--teal">Evidenced Codes: ${masteredCount} / ${rows.length}</span>
        </div>

        <div class="ss-chip-row" style="margin-bottom:0.6rem;">
          ${FRAMEWORK_FILTER_GROUPS.map((g) => `
            <button type="button" class="ss-chip ${localState.standardsGroup === g.id ? "is-active" : ""}" data-std-group="${g.id}">
              ${esc(g.label)}
            </button>
          `).join("")}
        </div>

        ${localState.standardsGroup === "overlay" ? `
          <div class="ss-chip-row" style="margin-bottom:0.65rem;">
            ${Object.keys(reg.overlay_standards || {}).map((ovKey) => `
              <button type="button" class="ss-chip ${localState.activeOverlayKey === ovKey ? "is-active" : ""}" data-std-overlay="${esc(ovKey)}">
                ${ovKey === "VCS" ? "🌲 VCS" : ovKey === "VT" ? "🍁 VT" : esc(ovKey)}
              </button>
            `).join("")}
          </div>
        ` : ""}

        <div style="max-height:300px;overflow-y:auto;border:1px solid var(--ss-border);border-radius:12px;">
          <table style="width:100%;border-collapse:collapse;font-size:0.79rem;">
            <thead style="position:sticky;top:0;background:var(--ss-surface-solid);">
              <tr style="border-bottom:1px solid var(--ss-border);text-align:left;color:var(--ss-muted);">
                <th style="padding:0.5rem;">Code</th>
                <th style="padding:0.5rem;">Standard Description</th>
                <th style="padding:0.5rem;">Crosswalk / Band</th>
                <th style="padding:0.5rem;">Mastery</th>
              </tr>
            </thead>
            <tbody>
              ${rows.slice(0, 60).map((r) => `
                <tr style="border-bottom:1px solid rgba(148,163,184,0.1);">
                  <td style="padding:0.45rem 0.5rem;font-family:'JetBrains Mono',monospace;color:#fde047;white-space:nowrap;">${esc(r.code)}</td>
                  <td style="padding:0.45rem 0.5rem;">${esc(r.description)}</td>
                  <td style="padding:0.45rem 0.5rem;color:var(--ss-muted);font-size:0.73rem;">${esc(r.crosswalk)}</td>
                  <td style="padding:0.45rem 0.5rem;white-space:nowrap;">
                    ${r.hits > 0
                      ? `<span class="ss-badge ss-badge--c3">✓ ${r.hits}× Evidenced</span>`
                      : `<span style="color:var(--ss-muted);font-size:0.73rem;">Uncharted</span>`}
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function render() {
    if (destroyed) return;
    if (localState.loading) {
      hostEl.innerHTML = `<div class="ss-card"><p style="color:var(--ss-muted);margin:0;">Loading Social Studies Skills Hub &amp; Standards Registry...</p></div>`;
      return;
    }

    hostEl.innerHTML = `
      ${renderProjectZeroStudio()}
      ${renderBloomsMasteryMap()}
      ${renderStandardsFilterMatrix()}
    `;

    hostEl.querySelectorAll("[data-pz-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        localState.activeRoutineId = btn.dataset.pzPick;
        localState.pzInputs = {};
        localState.pzSubmitted = false;
        render();
      });
    });

    hostEl.querySelector("#pz-source-selector")?.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val !== "__custom" && localState.gradeSources[Number(val)]) {
        localState.activeSource = localState.gradeSources[Number(val)];
        render();
      }
    });

    hostEl.querySelectorAll("[data-hub-pz-key]").forEach((ta) => {
      ta.addEventListener("input", () => {
        localState.pzInputs[ta.dataset.hubPzKey] = ta.value;
        const flagship = localState.pzDoc?.flagship_routines || [];
        const routine = flagship.find((r) => r.id === localState.activeRoutineId) || flagship[0];
        const submitBtn = hostEl.querySelector("#hub-pz-submit");
        if (submitBtn && routine) {
          submitBtn.disabled = !(routine.steps || []).every((st) => (localState.pzInputs[st.key] || "").trim().length >= 8);
        }
      });
    });

    hostEl.querySelector("#hub-pz-submit")?.addEventListener("click", () => {
      const flagship = localState.pzDoc?.flagship_routines || [];
      const routine = flagship.find((r) => r.id === localState.activeRoutineId) || flagship[0];
      if (!routine || localState.pzSubmitted) return;
      localState.pzSubmitted = true;
      profile.studyProgress = profile.studyProgress || { deckBuckets: {}, recentRuns: {}, savedRoutines: [], forgedQuestions: [] };
      profile.studyProgress.savedRoutines = [
        {
          id: routine.id,
          name: routine.title,
          sourceTitle: localState.activeSource?.title || "Primary Source",
          responses: { ...localState.pzInputs },
          ts: new Date().toISOString()
        },
        ...(profile.studyProgress.savedRoutines || [])
      ].slice(0, 30);

      if (typeof onRoutineComplete === "function") {
        onRoutineComplete({
          domainId: profile.activeCreatureId || "econ_inquiry",
          coreDomain: "Inquiry & Skills",
          activityKey: `${routine.id}-${Date.now()}`,
          activityType: "routine",
          activityGrade: profile.grade || "8",
          standardsAlignments: {
            ...(routine.standards_alignments || {}),
            ...(localState.activeSource?.standards_alignments || {})
          },
          bloomLevel: routine.blooms_level || 5,
          c3Dimension: routine.c3_dimension || "D3",
          rightCount: 1,
          totalCount: 1,
          baseXp: routine.xp_reward || 65,
          baseCoins: routine.coin_reward || 40
        });
      }
      render();
    });

    hostEl.querySelector("#hub-pz-reset")?.addEventListener("click", () => {
      localState.pzSubmitted = false;
      localState.pzInputs = {};
      render();
    });

    hostEl.querySelector("#hub-pz-toggle-catalog")?.addEventListener("click", () => {
      localState.showFullCatalog = !localState.showFullCatalog;
      render();
    });

    hostEl.querySelector("#hub-pz-search")?.addEventListener("input", (e) => {
      localState.catalogQuery = e.target.value;
      render();
      const inputEl = hostEl.querySelector("#hub-pz-search");
      if (inputEl) {
        inputEl.focus();
        inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
      }
    });

    hostEl.querySelectorAll("[data-std-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        localState.standardsGroup = btn.dataset.stdGroup;
        render();
      });
    });

    hostEl.querySelectorAll("[data-std-overlay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        localState.activeOverlayKey = btn.dataset.stdOverlay;
        render();
      });
    });
  }

  render();
  loadData();

  return {
    destroy() {
      destroyed = true;
    }
  };
}
