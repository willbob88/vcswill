/* ==========================================================================
   VCSWILL.COM — DEDICATED AP MASTERY ARENA (js/ss-ap-arena.js)
   10 AP Social Studies Courses, lazy-loaded via IndexedDB-backed manifest shards:
     - AP Human Geography, AP World History: Modern, AP European History,
       AP U.S. History, AP U.S. Government & Politics, AP Comparative Gov,
       AP Macroeconomics, AP Microeconomics, AP Psychology, AP African American Studies
   3 Modes:
     1. Stimulus-Based MCQ Practice (Public Domain primary sources & data tables)
     2. FRQ / SAQ / DBQ / LEQ Workshop (Timed mode, College Board Rubric Checklist,
        5-second localStorage draft auto-save keyed by promptId, 1-click Copy / .txt)
     3. AP Flashcards & CED Key Concepts (FSRS spaced repetition)
   Progression unlocks exclusive "AP Apex" creature skins/halos & Trophy Ribbons.
   ========================================================================== */
import { loadApCourseShard } from "./ss-content-engine.js?v=24";
import { AP_APEX_SKINS } from "./ss-rewards.js?v=28";

export const AP_COURSE_CATALOG = [
  { id: "ap-human-geography", title: "AP Human Geography", shortName: "AP Human Geo", icon: "🗺️", domain: "Geography", legacyDomain: "geo" },
  { id: "ap-world-history", title: "AP World History: Modern", shortName: "AP World", icon: "🌐", domain: "History", legacyDomain: "world_modern" },
  { id: "ap-european-history", title: "AP European History", shortName: "AP Euro", icon: "🏰", domain: "History", legacyDomain: "world_modern" },
  { id: "ap-us-history", title: "AP U.S. History", shortName: "APUSH", icon: "🗽", domain: "History", legacyDomain: "us_conflict" },
  { id: "ap-us-gov", title: "AP U.S. Government & Politics", shortName: "AP US Gov", icon: "⚖️", domain: "Civics & Government", legacyDomain: "civics" },
  { id: "ap-comp-gov", title: "AP Comparative Government", shortName: "AP Comp Gov", icon: "🏛️", domain: "Civics & Government", legacyDomain: "civics" },
  { id: "ap-macroeconomics", title: "AP Macroeconomics", shortName: "AP Macro", icon: "📈", domain: "Economics", legacyDomain: "econ_inquiry" },
  { id: "ap-microeconomics", title: "AP Microeconomics", shortName: "AP Micro", icon: "📊", domain: "Economics", legacyDomain: "econ_inquiry" },
  { id: "ap-psychology", title: "AP Psychology", shortName: "AP Psych", icon: "🧠", domain: "Inquiry & Skills", legacyDomain: "econ_inquiry" },
  { id: "ap-african-american-studies", title: "AP African American Studies", shortName: "AP AAS", icon: "✨", domain: "History", legacyDomain: "us_conflict" }
];

const DRAFT_PREFIX = "vcs_ap_draft_";
const AUTOSAVE_INTERVAL_MS = 5000;

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function getApDraftKey(promptId) {
  return `${DRAFT_PREFIX}${promptId}`;
}

export function readApDraft(promptId) {
  if (!promptId) return { text: "", checkedRubric: {}, savedAt: null };
  try {
    const raw = localStorage.getItem(getApDraftKey(promptId));
    if (!raw) return { text: "", checkedRubric: {}, savedAt: null };
    const parsed = JSON.parse(raw);
    return {
      text: String(parsed.text || ""),
      checkedRubric: parsed.checkedRubric && typeof parsed.checkedRubric === "object" ? parsed.checkedRubric : {},
      savedAt: parsed.savedAt || null
    };
  } catch {
    return { text: "", checkedRubric: {}, savedAt: null };
  }
}

export function saveApDraft(promptId, { text, checkedRubric }) {
  if (!promptId) return null;
  const savedAt = new Date().toISOString();
  try {
    localStorage.setItem(getApDraftKey(promptId), JSON.stringify({
      promptId,
      text: String(text || ""),
      checkedRubric: checkedRubric || {},
      savedAt
    }));
    return savedAt;
  } catch {
    return null;
  }
}

/**
 * Lightweight FSRS spaced-repetition update for AP CED Flashcards.
 * rating: 1 (Again) | 2 (Hard) | 3 (Good) | 4 (Easy)
 */
export function updateApFsrsCard(prevCard, rating) {
  const now = Date.now();
  const prev = prevCard || { stability: 1, difficulty: 5, reps: 0, lapses: 0, dueAt: now };
  const r = Math.max(1, Math.min(4, Number(rating) || 3));
  let stability = prev.stability || 1;
  let difficulty = prev.difficulty || 5;
  let reps = prev.reps || 0;
  let lapses = prev.lapses || 0;

  if (r === 1) {
    lapses += 1;
    stability = Math.max(0.5, stability * 0.45);
    difficulty = Math.min(10, difficulty + 0.8);
  } else if (r === 2) {
    reps += 1;
    stability = Math.max(1, stability * 1.25);
    difficulty = Math.min(10, difficulty + 0.25);
  } else if (r === 3) {
    reps += 1;
    stability = Math.max(1.5, stability * 2.1);
    difficulty = Math.max(1, difficulty - 0.15);
  } else {
    reps += 1;
    stability = Math.max(3, stability * 3.1);
    difficulty = Math.max(1, difficulty - 0.4);
  }

  const intervalDays = r === 1 ? 0.04 : Math.min(90, Number(stability.toFixed(2)));
  return {
    stability: Number(stability.toFixed(2)),
    difficulty: Number(difficulty.toFixed(2)),
    reps,
    lapses,
    lastRating: r,
    intervalDays,
    dueAt: now + Math.round(intervalDays * 86400000)
  };
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export function mountApMasteryArena({
  hostEl,
  profile,
  initialCourseId = "ap-us-history",
  onActivityComplete,
  onLaunchProjectZero,
  onEquipApexSkin,
  onNotify
}) {
  if (!hostEl) return { destroy: () => {} };

  const localState = {
    courseId: AP_COURSE_CATALOG.some((c) => c.id === initialCourseId) ? initialCourseId : "ap-us-history",
    mode: "stimulus", /* stimulus | workshop | flashcards */
    loading: true,
    shard: null,
    /* Stimulus MCQ */
    mcqIdx: 0,
    mcqAnswered: null,
    mcqRight: 0,
    /* Workshop (FRQ / SAQ / DBQ / LEQ) */
    frqIdx: 0,
    essayText: "",
    rubricChecks: {},
    lastSavedAt: null,
    dirtyDraft: false,
    showSampleThesis: false,
    timerRunning: false,
    timerSecondsLeft: 2400,
    /* Flashcards (FSRS) */
    cardIdx: 0,
    cardFlipped: false
  };

  let examTimerHandle = null;
  let autoSaveHandle = null;
  let destroyed = false;

  function stopTimers() {
    if (examTimerHandle) {
      clearInterval(examTimerHandle);
      examTimerHandle = null;
    }
    if (autoSaveHandle) {
      clearInterval(autoSaveHandle);
      autoSaveHandle = null;
    }
    localState.timerRunning = false;
  }

  function getActiveWorkshopItem() {
    const frqs = (localState.shard?.items || []).filter((it) => ["saq", "dbq", "leq"].includes(it.format));
    return frqs.length ? frqs[localState.frqIdx % frqs.length] : null;
  }

  function flushDraftNow({ silent = true } = {}) {
    const item = getActiveWorkshopItem();
    if (!item) return;
    const savedAt = saveApDraft(item.id, { text: localState.essayText, checkedRubric: localState.rubricChecks });
    localState.lastSavedAt = savedAt;
    localState.dirtyDraft = false;
    const badge = hostEl.querySelector("#ap-autosave-status");
    if (badge && savedAt) {
      badge.textContent = `💾 Auto-saved ${new Date(savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
    }
    if (!silent && typeof onNotify === "function") onNotify("Essay draft saved locally!");
  }

  function hydrateWorkshopDraft() {
    const item = getActiveWorkshopItem();
    if (!item) return;
    const saved = readApDraft(item.id);
    localState.essayText = saved.text;
    localState.rubricChecks = saved.checkedRubric || {};
    localState.lastSavedAt = saved.savedAt;
    localState.dirtyDraft = false;
    localState.showSampleThesis = false;
    localState.timerRunning = false;
    if (examTimerHandle) { clearInterval(examTimerHandle); examTimerHandle = null; }
    localState.timerSecondsLeft = (item.time_limit_minutes || 40) * 60;
  }

  /* 5-second localStorage draft auto-save loop */
  autoSaveHandle = setInterval(() => {
    if (destroyed) return;
    if (localState.mode === "workshop" && localState.dirtyDraft) {
      flushDraftNow({ silent: true });
    }
  }, AUTOSAVE_INTERVAL_MS);

  async function selectCourse(courseId) {
    if (localState.dirtyDraft) flushDraftNow({ silent: true });
    localState.courseId = courseId;
    localState.loading = true;
    localState.mcqIdx = 0;
    localState.mcqAnswered = null;
    localState.mcqRight = 0;
    localState.frqIdx = 0;
    localState.cardIdx = 0;
    localState.cardFlipped = false;
    render();

    const doc = await loadApCourseShard(courseId);
    if (destroyed) return;
    if (doc && Array.isArray(doc.items)) {
      localState.shard = {
        ...doc,
        items: doc.items.map((it) => {
          if ((it.format === "stimulus_mcq" || it.format === "mcq") && Array.isArray(it.choices) && it.choices.length >= 2) {
            const indexed = it.choices.map((text, idx) => ({ text, ok: idx === Number(it.answerIndex) }));
            for (let i = indexed.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
            }
            return {
              ...it,
              choices: indexed.map((x) => x.text),
              answerIndex: Math.max(0, indexed.findIndex((x) => x.ok))
            };
          }
          return it;
        })
      };
    } else {
      localState.shard = doc;
    }
    localState.loading = false;
    hydrateWorkshopDraft();
    render();
  }

  function renderStimulusMode() {
    const mcqs = (localState.shard?.items || []).filter((it) => it.format === "stimulus_mcq" || it.format === "mcq");
    if (!mcqs.length) {
      return `<div class="ss-card"><p style="color:var(--ss-muted);margin:0;">No Stimulus MCQs loaded yet for this course.</p></div>`;
    }
    const q = mcqs[localState.mcqIdx % mcqs.length];
    const stim = q.stimulus || null;
    const cedCodes = q.standards_alignments?.ap_ced || [];

    return `
      <div class="ss-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.75rem;">
          <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
            <span class="ss-badge ss-badge--prov">🎓 ${esc(q.unit || "AP CED Aligned")}</span>
            ${cedCodes.map((c) => `<span class="ss-badge ss-badge--c3">${esc(c)}</span>`).join("")}
            <span class="ss-badge ss-badge--bloom">Bloom L${q.blooms_level || 4}</span>
          </div>
          <span style="font-size:0.8rem;color:var(--ss-muted);">Stimulus ${localState.mcqIdx + 1} / ${mcqs.length}</span>
        </div>

        ${stim ? `
          <div class="ss-source-box" style="margin-bottom:0.85rem;">
            <strong style="color:#fde047;font-size:0.86rem;">📜 ${esc(stim.title || q.title || "Primary Source Stimulus")}</strong>
            ${stim.author || stim.date ? `<div style="font-size:0.74rem;color:var(--ss-muted);margin-bottom:0.35rem;">${esc([stim.author, stim.date].filter(Boolean).join(" · "))}</div>` : ""}
            <blockquote style="margin:0.3rem 0;font-style:italic;line-height:1.55;">"${esc(stim.excerpt)}"</blockquote>
            ${stim.source_b ? `
              <div style="margin-top:0.65rem;padding-top:0.6rem;border-top:1px dashed var(--ss-border);">
                <strong style="color:#38bdf8;font-size:0.84rem;">📜 Source B: ${esc(stim.source_b.title)}</strong>
                <div style="font-size:0.74rem;color:var(--ss-muted);">${esc([stim.source_b.author, stim.source_b.date].filter(Boolean).join(" · "))}</div>
                <blockquote style="margin:0.3rem 0;font-style:italic;line-height:1.55;">"${esc(stim.source_b.excerpt)}"</blockquote>
              </div>
            ` : ""}
            ${stim.data_table ? `
              <div style="overflow-x:auto;margin-top:0.65rem;">
                <table style="width:100%;border-collapse:collapse;font-size:0.78rem;">
                  <thead>
                    <tr style="border-bottom:1px solid var(--ss-border);color:#2dd4bf;">
                      ${(stim.data_table.headers || []).map((h) => `<th style="text-align:left;padding:0.35rem 0.5rem;">${esc(h)}</th>`).join("")}
                    </tr>
                  </thead>
                  <tbody>
                    ${(stim.data_table.rows || []).map((row) => `
                      <tr style="border-bottom:1px solid rgba(148,163,184,0.12);">
                        ${row.map((cell) => `<td style="padding:0.35rem 0.5rem;">${esc(cell)}</td>`).join("")}
                      </tr>
                    `).join("")}
                  </tbody>
                </table>
              </div>
            ` : ""}
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;margin-top:0.55rem;font-size:0.72rem;color:var(--ss-muted);">
              <span>Source: <a href="${esc(q.source_url)}" target="_blank" rel="noopener noreferrer" style="color:var(--ss-sky);">${esc(q.source_name)}</a> (${esc(q.license)})</span>
              <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="ap-attach-pz-btn">💡 Run Project Zero Routine on this Source</button>
            </div>
          </div>
        ` : ""}

        <h3 style="margin:0.2rem 0 0.75rem;font-size:1.04rem;line-height:1.45;">${esc(q.prompt)}</h3>
        <div>
          ${(q.choices || []).map((ch, ci) => {
            let cls = "ss-choice-btn";
            if (localState.mcqAnswered !== null) {
              if (ci === q.answerIndex) cls += " is-correct";
              else if (ci === localState.mcqAnswered) cls += " is-wrong";
            }
            return `<button type="button" class="${cls}" data-ap-mcq-choice="${ci}" ${localState.mcqAnswered !== null ? "disabled" : ""}><strong style="color:#94a3b8;margin-right:0.45rem;">${String.fromCharCode(65 + ci)}.</strong>${esc(ch)}</button>`;
          }).join("")}
        </div>

        ${localState.mcqAnswered !== null ? `
          <div class="ss-source-box" style="margin-top:0.75rem;border-left-color:${localState.mcqAnswered === q.answerIndex ? "#4ade80" : "#fb7185"};">
            <strong>${localState.mcqAnswered === q.answerIndex ? "✅ AP Stimulus Correct!" : "❌ Review Historical / Disciplinary Rationale"}</strong>
            <p style="margin:0.3rem 0 0;font-size:0.85rem;line-height:1.5;">${esc(q.rationale || q.explain)}</p>
            <div style="margin-top:0.65rem;display:flex;gap:0.5rem;flex-wrap:wrap;">
              <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="ap-mcq-next">
                ${localState.mcqIdx + 1 >= mcqs.length ? "Finish Set & Claim AP Milestone" : "Next Stimulus Question →"}
              </button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderWorkshopMode() {
    const frqs = (localState.shard?.items || []).filter((it) => ["saq", "dbq", "leq"].includes(it.format));
    const item = getActiveWorkshopItem();
    if (!item) {
      return `<div class="ss-card"><p style="color:var(--ss-muted);margin:0;">No FRQ/DBQ/LEQ prompt available for this course.</p></div>`;
    }

    const rubric = item.rubric || [];
    const maxPts = rubric.reduce((s, r) => s + (Number(r.points) || 1), 0);
    const earnedPts = rubric.reduce((s, r) => s + (localState.rubricChecks[r.id] ? (Number(r.points) || 1) : 0), 0);
    const wordCount = localState.essayText.trim() ? localState.essayText.trim().split(/\s+/).length : 0;
    const savedLabel = localState.lastSavedAt
      ? `💾 Auto-saved ${new Date(localState.lastSavedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`
      : "💾 5-sec Auto-Save Ready";

    return `
      <div class="ss-card ss-card--gold" style="margin-bottom:1rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.65rem;">
          <div style="display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;">
            <span class="ss-badge ss-badge--bloom">${esc(item.format.toUpperCase())} WORKSHOP</span>
            <span class="ss-badge ss-badge--prov">${esc(item.unit || "AP Exam Practice")}</span>
            <span class="ss-badge ss-badge--c3">${esc((item.standards_alignments?.ap_ced || []).join(", "))}</span>
          </div>
          <div style="display:flex;align-items:center;gap:0.45rem;flex-wrap:wrap;">
            <span class="ss-pill ss-pill--gold" id="ap-timer-display">⏱️ ${formatClock(localState.timerSecondsLeft)}</span>
            <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="ap-timer-toggle">${localState.timerRunning ? "⏸ Pause" : "▶ Start Exam Timer"}</button>
            <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="ap-timer-reset">↺ Reset</button>
          </div>
        </div>

        ${frqs.length > 1 ? `
          <div class="ss-chip-row" style="margin-bottom:0.65rem;">
            ${frqs.map((f, idx) => `<button type="button" class="ss-chip ${idx === (localState.frqIdx % frqs.length) ? "is-active" : ""}" data-ap-frq-idx="${idx}">${f.format.toUpperCase()}: ${esc(f.title || f.id)}</button>`).join("")}
          </div>
        ` : ""}

        <h3 style="margin:0.15rem 0 0.45rem;">${esc(item.title || "AP Writing Prompt")}</h3>
        <div class="ss-source-box" style="margin-bottom:0.85rem;">
          <p style="margin:0;font-size:0.92rem;line-height:1.55;font-weight:600;">${esc(item.prompt)}</p>
          <div style="font-size:0.72rem;color:var(--ss-muted);margin-top:0.4rem;">
            Reference: <a href="${esc(item.source_url)}" target="_blank" rel="noopener noreferrer" style="color:var(--ss-sky);">${esc(item.source_name)}</a> (${esc(item.license)})
          </div>
        </div>

        ${Array.isArray(item.documents) && item.documents.length ? `
          <div style="margin-bottom:0.9rem;">
            <span class="ss-kicker">DBQ Primary Source Packet (${item.documents.length} Documents · Click HIPP Hint for Sourcing)</span>
            <div class="ss-grid-2" style="margin-top:0.45rem;">
              ${item.documents.map((doc) => `
                <div class="ss-source-box" style="margin:0;">
                  <strong style="color:#fde047;font-size:0.82rem;">${esc(doc.doc_id)} — ${esc(doc.source)} ${doc.date ? `(${esc(doc.date)})` : ""}</strong>
                  <blockquote style="margin:0.3rem 0;font-size:0.82rem;line-height:1.45;">"${esc(doc.excerpt)}"</blockquote>
                  ${doc.hipp_hint ? `<details style="font-size:0.75rem;color:#5eead4;cursor:pointer;"><summary>🔍 HIPP Sourcing Clue</summary><p style="margin:0.25rem 0 0;color:var(--ss-muted);">${esc(doc.hipp_hint)}</p></details>` : ""}
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}

        <div class="ss-geo-layout">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.35rem;flex-wrap:wrap;gap:0.4rem;">
              <label for="ap-essay-textarea" style="font-size:0.82rem;font-weight:700;color:#fde047;">Your Timed Response (Keyed to Prompt ID: ${esc(item.id)})</label>
              <span style="font-size:0.75rem;color:var(--ss-muted);">
                <span id="ap-word-count">${wordCount} words</span> · <span id="ap-autosave-status" style="color:#4ade80;">${esc(savedLabel)}</span>
              </span>
            </div>
            <textarea id="ap-essay-textarea" class="ss-textarea" style="min-height:240px;font-size:0.92rem;line-height:1.55;" placeholder="Draft your Thesis/Claim, Contextualization, Specific Evidence, HIPP Sourcing, and Line of Reasoning here... Auto-saves every 5 seconds to localStorage!">${esc(localState.essayText)}</textarea>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-top:0.65rem;">
              <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" id="ap-copy-essay">📋 Copy Response</button>
              <button type="button" class="ss-btn ss-btn--sm" id="ap-download-txt">⬇️ Download .txt</button>
              <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm" id="ap-toggle-thesis">${localState.showSampleThesis ? "Hide Model Thesis" : "💡 Compare Model Thesis"}</button>
              <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" id="ap-submit-workshop">✅ Log Self-Scored Workshop (+AP Apex Progress)</button>
            </div>
            ${localState.showSampleThesis && item.sample_thesis ? `
              <div class="ss-source-box" style="margin-top:0.65rem;border-left-color:#4ade80;">
                <strong style="color:#4ade80;font-size:0.8rem;">Sample High-Scoring Line of Reasoning:</strong>
                <p style="margin:0.25rem 0 0;font-size:0.84rem;line-height:1.5;">"${esc(item.sample_thesis)}"</p>
              </div>
            ` : ""}
          </div>

          <aside class="ss-card" style="padding:0.9rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.55rem;">
              <span class="ss-kicker" style="margin:0;">College Board Rubric Self-Check</span>
              <span class="ss-pill ss-pill--gold" id="ap-rubric-score">${earnedPts} / ${maxPts} pts</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:0.5rem;">
              ${rubric.map((r) => {
                const checked = Boolean(localState.rubricChecks[r.id]);
                return `
                  <label style="display:flex;gap:0.55rem;align-items:flex-start;padding:0.5rem 0.6rem;border-radius:10px;background:rgba(15,23,42,0.75);border:1px solid ${checked ? "#4ade80" : "var(--ss-border)"};cursor:pointer;font-size:0.8rem;">
                    <input type="checkbox" data-ap-rubric-id="${esc(r.id)}" ${checked ? "checked" : ""} style="margin-top:0.2rem;">
                    <span>
                      <strong style="color:${checked ? "#4ade80" : "#fde047"};">${esc(r.category)} (+${r.points} pt)</strong>
                      <span style="display:block;color:var(--ss-muted);font-size:0.75rem;margin-top:0.15rem;line-height:1.35;">${esc(r.criteria)}</span>
                    </span>
                  </label>
                `;
              }).join("")}
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  function renderFlashcardsMode() {
    const decks = (localState.shard?.items || []).filter((it) => it.format === "flashcard");
    const cards = decks.flatMap((d) =>
      Array.isArray(d.cards) && d.cards.length
        ? d.cards.map((c, idx) => ({ id: c.id || `${d.id}-${idx}`, term: c.term, def: c.def, unit: d.unit, standards_alignments: d.standards_alignments }))
        : [{ id: d.id, term: d.term, def: d.definition, unit: d.unit, standards_alignments: d.standards_alignments }]
    );
    if (!cards.length) {
      return `<div class="ss-card"><p style="color:var(--ss-muted);margin:0;">No AP CED flashcards loaded for this course.</p></div>`;
    }

    const fsrsMap = profile.apProgress?.fsrsCards || {};
    const safeIdx = ((localState.cardIdx % cards.length) + cards.length) % cards.length;
    const card = cards[safeIdx];
    const cardMem = fsrsMap[card.id] || null;
    const dueCount = cards.filter((c) => !fsrsMap[c.id] || (fsrsMap[c.id].dueAt || 0) <= Date.now()).length;

    return `
      <div class="ss-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.75rem;">
          <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
            <span class="ss-badge ss-badge--prov">🧠 FSRS Spaced Repetition · ${esc(card.unit || "CED Key Concepts")}</span>
            <span class="ss-badge ss-badge--c3">Due Now: ${dueCount} / ${cards.length}</span>
            ${cardMem ? `<span class="ss-badge ss-badge--bloom">Stability: ${cardMem.stability}d · Reps: ${cardMem.reps}</span>` : `<span class="ss-badge">New Concept</span>`}
          </div>
          <span style="font-size:0.8rem;color:var(--ss-muted);">Card ${safeIdx + 1} / ${cards.length}</span>
        </div>

        <div class="ss-flip-card" id="ap-fc-flip" role="button" tabindex="0">
          <span class="ss-kicker">${localState.cardFlipped ? "CED Concept Definition & Exam Application" : "AP Key Concept — Click to Reveal Definition"}</span>
          <h3 style="margin:0.45rem 0;font-size:${localState.cardFlipped ? "1.02rem" : "1.35rem"};line-height:1.5;">
            ${esc(localState.cardFlipped ? card.def : card.term)}
          </h3>
        </div>

        <div style="display:flex;justify-content:center;gap:0.5rem;flex-wrap:wrap;margin-top:0.9rem;">
          <button type="button" class="ss-btn ss-btn--sm" id="ap-fc-prev">← Prev</button>
          <button type="button" class="ss-btn ss-btn--rose ss-btn--sm" data-ap-fsrs="1">1 · Again (1h)</button>
          <button type="button" class="ss-btn ss-btn--sm" data-ap-fsrs="2">2 · Hard</button>
          <button type="button" class="ss-btn ss-btn--teal ss-btn--sm" data-ap-fsrs="3">3 · Good (+EXP)</button>
          <button type="button" class="ss-btn ss-btn--gold ss-btn--sm" data-ap-fsrs="4">4 · Easy (+EXP)</button>
          <button type="button" class="ss-btn ss-btn--sm" id="ap-fc-next">Next →</button>
        </div>
      </div>
    `;
  }

  function render() {
    if (destroyed) return;
    const courseMeta = AP_COURSE_CATALOG.find((c) => c.id === localState.courseId) || AP_COURSE_CATALOG[0];
    const apProg = profile.apProgress || { mcqRight: 0, mcqTotal: 0, frqsCompleted: 0, coursesStudied: [], apexSkins: [], equippedApexSkin: null };

    hostEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.55rem;margin-bottom:0.75rem;">
        <div>
          <span class="ss-kicker">AP Mastery Studio · 10 College Board CED Courses</span>
          <h2 class="ss-title" style="margin:0;">🎓 ${esc(courseMeta.title)}</h2>
        </div>
        <span class="ss-pill ss-pill--teal">${(apProg.coursesStudied || []).length}/10 Courses · ${apProg.frqsCompleted || 0} FRQs · ${(apProg.apexSkins || []).length}/3 Apex</span>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.85rem;padding:0.65rem 0.85rem;border-radius:13px;background:rgba(15,29,48,0.85);border:1px solid rgba(148,163,184,0.18);">
        <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
          <label for="ap-course-select" style="font-size:0.78rem;color:var(--ss-muted);font-weight:700;">Course:</label>
          <select id="ap-course-select" class="ss-select" style="width:auto;min-height:36px;padding:0.32rem 0.75rem;font-size:0.84rem;font-weight:700;" aria-label="Select AP Course">
            ${AP_COURSE_CATALOG.map((c) => `
              <option value="${c.id}" ${c.id === localState.courseId ? "selected" : ""}>${c.icon} ${esc(c.title)}</option>
            `).join("")}
          </select>
        </div>
        <div class="ss-chip-row" style="margin:0;">
          <button type="button" class="ss-chip ${localState.mode === "stimulus" ? "is-active" : ""}" data-ap-mode="stimulus">📜 MCQs</button>
          <button type="button" class="ss-chip ${localState.mode === "workshop" ? "is-active" : ""}" data-ap-mode="workshop">✍️ FRQ / DBQ Workshop</button>
          <button type="button" class="ss-chip ${localState.mode === "flashcards" ? "is-active" : ""}" data-ap-mode="flashcards">🧠 CED Flashcards</button>
        </div>
      </div>

      ${localState.loading
        ? `<div class="ss-card" style="text-align:center;padding:2rem;"><p style="color:var(--ss-muted);margin:0;">Loading ${esc(courseMeta.title)} shard from manifest cache...</p></div>`
        : localState.mode === "stimulus"
          ? renderStimulusMode()
          : localState.mode === "workshop"
            ? renderWorkshopMode()
            : renderFlashcardsMode()}

      <details class="ss-mastery-strip" style="margin-top:0.9rem;">
        <summary>
          <span>🎓 AP Apex Halos (${(apProg.apexSkins || []).length} / 3 Unlocked) · Courses Studied: ${(apProg.coursesStudied || []).length}/10 · FRQs: ${apProg.frqsCompleted || 0}</span>
          <span class="ss-strip-chevron">View Halos ▾</span>
        </summary>
        <div class="ss-grid-3" style="margin-top:0.45rem;">
          ${AP_APEX_SKINS.map((sk) => {
            const unlocked = (apProg.apexSkins || []).includes(sk.id);
            const equipped = apProg.equippedApexSkin === sk.id;
            return `
              <div style="padding:0.65rem 0.75rem;border-radius:11px;background:rgba(15,23,42,0.75);border:1px solid ${equipped ? sk.color : unlocked ? "rgba(45,212,191,0.5)" : "var(--ss-border)"};opacity:${unlocked ? "1" : "0.68"};">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;">
                  <strong style="font-size:0.82rem;">${sk.icon} ${esc(sk.name)}</strong>
                  ${unlocked
                    ? `<button type="button" class="ss-btn ${equipped ? "ss-btn--gold" : "ss-btn--teal"} ss-btn--sm" data-equip-apex="${sk.id}">${equipped ? "✓ Active" : "Equip"}</button>`
                    : `<span class="ss-badge">🔒 Locked</span>`}
                </div>
                <div style="font-size:0.72rem;color:var(--ss-muted);margin-top:0.25rem;">${esc(sk.unlockReq)}</div>
              </div>
            `;
          }).join("")}
        </div>
      </details>
    `;

    /* Wire course & mode switchers */
    hostEl.querySelector("#ap-course-select")?.addEventListener("change", (e) => selectCourse(e.target.value));
    hostEl.querySelectorAll("[data-ap-course]").forEach((btn) => {
      btn.addEventListener("click", () => selectCourse(btn.dataset.apCourse));
    });
    hostEl.querySelectorAll("[data-ap-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (localState.dirtyDraft) flushDraftNow({ silent: true });
        localState.mode = btn.dataset.apMode;
        if (localState.mode === "workshop") hydrateWorkshopDraft();
        render();
      });
    });

    /* Equip AP Apex skin */
    hostEl.querySelectorAll("[data-equip-apex]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (typeof onEquipApexSkin === "function") onEquipApexSkin(btn.dataset.equipApex);
        render();
      });
    });

    /* Stimulus MCQ handlers */
    hostEl.querySelectorAll("[data-ap-mcq-choice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (localState.mcqAnswered !== null) return;
        const mcqs = (localState.shard?.items || []).filter((it) => it.format === "stimulus_mcq" || it.format === "mcq");
        const q = mcqs[localState.mcqIdx % mcqs.length];
        const ci = Number(btn.dataset.apMcqChoice);
        localState.mcqAnswered = ci;
        if (ci === q.answerIndex) {
          localState.mcqRight += 1;
          window.VCS_CREATURE_ENGINE?.playSfx("hit");
        } else {
          window.VCS_CREATURE_ENGINE?.playSfx("damage");
        }
        render();
      });
    });

    hostEl.querySelector("#ap-mcq-next")?.addEventListener("click", () => {
      const mcqs = (localState.shard?.items || []).filter((it) => it.format === "stimulus_mcq" || it.format === "mcq");
      const q = mcqs[localState.mcqIdx % mcqs.length];
      if (localState.mcqIdx + 1 >= mcqs.length) {
        if (typeof onActivityComplete === "function") {
          onActivityComplete({
            domainId: courseMeta.legacyDomain,
            coreDomain: courseMeta.domain,
            activityKey: `ap-mcq-${courseMeta.id}`,
            activityType: "ap_mcq",
            activityGrade: "AP",
            courseId: courseMeta.id,
            standardsAlignments: q.standards_alignments,
            bloomLevel: 4,
            c3Dimension: "D3",
            rightCount: localState.mcqRight,
            totalCount: mcqs.length,
            baseXp: 70,
            baseCoins: 35
          });
        }
        localState.mcqIdx = 0;
        localState.mcqRight = 0;
        localState.mcqAnswered = null;
      } else {
        localState.mcqIdx += 1;
        localState.mcqAnswered = null;
      }
      render();
    });

    hostEl.querySelector("#ap-attach-pz-btn")?.addEventListener("click", () => {
      const mcqs = (localState.shard?.items || []).filter((it) => it.format === "stimulus_mcq" || it.format === "mcq");
      const q = mcqs[localState.mcqIdx % mcqs.length];
      if (q && typeof onLaunchProjectZero === "function") {
        onLaunchProjectZero({
          title: q.stimulus?.title || q.title || courseMeta.title,
          author: q.stimulus?.author || q.source_name,
          excerpt: q.stimulus?.excerpt || q.prompt,
          sourceUrl: q.source_url,
          recommendedRoutineId: q.pz_routine_id || "pz-claim-support-question"
        });
      }
    });

    /* Workshop (FRQ / SAQ / DBQ / LEQ) handlers */
    const ta = hostEl.querySelector("#ap-essay-textarea");
    if (ta) {
      ta.addEventListener("input", (e) => {
        localState.essayText = e.target.value;
        localState.dirtyDraft = true;
        const wc = localState.essayText.trim() ? localState.essayText.trim().split(/\s+/).length : 0;
        const wcEl = hostEl.querySelector("#ap-word-count");
        if (wcEl) wcEl.textContent = `${wc} words`;
      });
      ta.addEventListener("blur", () => flushDraftNow({ silent: true }));
    }

    hostEl.querySelectorAll("[data-ap-frq-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (localState.dirtyDraft) flushDraftNow({ silent: true });
        localState.frqIdx = Number(btn.dataset.apFrqIdx) || 0;
        hydrateWorkshopDraft();
        render();
      });
    });

    hostEl.querySelectorAll("[data-ap-rubric-id]").forEach((cb) => {
      cb.addEventListener("change", () => {
        localState.rubricChecks[cb.dataset.apRubricId] = cb.checked;
        localState.dirtyDraft = true;
        flushDraftNow({ silent: true });
        const item = getActiveWorkshopItem();
        const rubric = item?.rubric || [];
        const maxPts = rubric.reduce((s, r) => s + (Number(r.points) || 1), 0);
        const earnedPts = rubric.reduce((s, r) => s + (localState.rubricChecks[r.id] ? (Number(r.points) || 1) : 0), 0);
        const scEl = hostEl.querySelector("#ap-rubric-score");
        if (scEl) scEl.textContent = `${earnedPts} / ${maxPts} pts`;
      });
    });

    hostEl.querySelector("#ap-timer-toggle")?.addEventListener("click", () => {
      if (localState.timerRunning) {
        clearInterval(examTimerHandle);
        examTimerHandle = null;
        localState.timerRunning = false;
      } else {
        localState.timerRunning = true;
        examTimerHandle = setInterval(() => {
          if (destroyed) return;
          localState.timerSecondsLeft = Math.max(0, localState.timerSecondsLeft - 1);
          const disp = hostEl.querySelector("#ap-timer-display");
          if (disp) disp.textContent = `⏱️ ${formatClock(localState.timerSecondsLeft)}`;
          if (localState.timerSecondsLeft <= 0) {
            clearInterval(examTimerHandle);
            examTimerHandle = null;
            localState.timerRunning = false;
            flushDraftNow({ silent: true });
            if (typeof onNotify === "function") onNotify("⏱️ Timed AP Exam clock finished — your essay draft is safely auto-saved!");
          }
        }, 1000);
      }
      render();
    });

    hostEl.querySelector("#ap-timer-reset")?.addEventListener("click", () => {
      const item = getActiveWorkshopItem();
      if (examTimerHandle) { clearInterval(examTimerHandle); examTimerHandle = null; }
      localState.timerRunning = false;
      localState.timerSecondsLeft = (item?.time_limit_minutes || 40) * 60;
      render();
    });

    hostEl.querySelector("#ap-toggle-thesis")?.addEventListener("click", () => {
      localState.showSampleThesis = !localState.showSampleThesis;
      render();
    });

    const buildExportText = () => {
      const item = getActiveWorkshopItem();
      const rubric = item?.rubric || [];
      const maxPts = rubric.reduce((s, r) => s + (Number(r.points) || 1), 0);
      const earnedPts = rubric.reduce((s, r) => s + (localState.rubricChecks[r.id] ? (Number(r.points) || 1) : 0), 0);
      return [
        `vcswill.com — AP Mastery Arena Export`,
        `Course: ${courseMeta.title}`,
        `Prompt (${item?.format?.toUpperCase()}): ${item?.title || item?.id}`,
        `Student: ${profile.displayName} | Date: ${new Date().toISOString().slice(0, 10)}`,
        `Self-Scored College Board Rubric: ${earnedPts} / ${maxPts} pts`,
        "",
        "--- PROMPT ---",
        item?.prompt || "",
        "",
        "--- RUBRIC CHECKLIST ---",
        ...rubric.map((r) => `[${localState.rubricChecks[r.id] ? "X" : " "}] ${r.category} (${r.points} pt): ${r.criteria}`),
        "",
        "--- STUDENT RESPONSE ---",
        localState.essayText || "(No text drafted yet)"
      ].join("\n");
    };

    hostEl.querySelector("#ap-copy-essay")?.addEventListener("click", async () => {
      flushDraftNow({ silent: true });
      const text = buildExportText();
      try {
        await navigator.clipboard.writeText(text);
        if (typeof onNotify === "function") onNotify("📋 Copied AP response + rubric self-score to clipboard!");
      } catch {
        if (typeof onNotify === "function") onNotify("Clipboard blocked — use Download .txt instead!", true);
      }
    });

    hostEl.querySelector("#ap-download-txt")?.addEventListener("click", () => {
      flushDraftNow({ silent: true });
      const item = getActiveWorkshopItem();
      const blob = new Blob([buildExportText()], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${item?.id || courseMeta.id}-response.txt`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (typeof onNotify === "function") onNotify("⬇️ Downloaded AP essay response (.txt)!");
    });

    hostEl.querySelector("#ap-submit-workshop")?.addEventListener("click", () => {
      flushDraftNow({ silent: true });
      const item = getActiveWorkshopItem();
      if (!item) return;
      const wc = localState.essayText.trim() ? localState.essayText.trim().split(/\s+/).length : 0;
      if (wc < 15) {
        if (typeof onNotify === "function") onNotify("Write at least 15 words and check your College Board rubric before logging!", true);
        return;
      }
      const rubric = item.rubric || [];
      const maxPts = rubric.reduce((s, r) => s + (Number(r.points) || 1), 0);
      const earnedPts = rubric.reduce((s, r) => s + (localState.rubricChecks[r.id] ? (Number(r.points) || 1) : 0), 0);
      if (typeof onActivityComplete === "function") {
        onActivityComplete({
          domainId: courseMeta.legacyDomain,
          coreDomain: courseMeta.domain,
          activityKey: `ap-frq-${item.id}`,
          activityType: "ap_frq",
          activityGrade: "AP",
          courseId: courseMeta.id,
          standardsAlignments: item.standards_alignments,
          bloomLevel: 6,
          c3Dimension: "D4",
          rightCount: Math.max(1, earnedPts),
          totalCount: Math.max(1, maxPts),
          baseXp: 85,
          baseCoins: 45
        });
      }
      render();
    });

    /* FSRS Flashcard handlers */
    hostEl.querySelector("#ap-fc-flip")?.addEventListener("click", () => {
      localState.cardFlipped = !localState.cardFlipped;
      render();
    });
    hostEl.querySelector("#ap-fc-prev")?.addEventListener("click", () => {
      localState.cardIdx = Math.max(0, localState.cardIdx - 1);
      localState.cardFlipped = false;
      render();
    });
    hostEl.querySelector("#ap-fc-next")?.addEventListener("click", () => {
      localState.cardIdx += 1;
      localState.cardFlipped = false;
      render();
    });
    hostEl.querySelectorAll("[data-ap-fsrs]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const decks = (localState.shard?.items || []).filter((it) => it.format === "flashcard");
        const cards = decks.flatMap((d) =>
          Array.isArray(d.cards) && d.cards.length
            ? d.cards.map((c, idx) => ({ id: c.id || `${d.id}-${idx}`, term: c.term, def: c.def, standards_alignments: d.standards_alignments }))
            : [{ id: d.id, term: d.term, def: d.definition, standards_alignments: d.standards_alignments }]
        );
        if (!cards.length) return;
        const card = cards[((localState.cardIdx % cards.length) + cards.length) % cards.length];
        const rating = Number(btn.dataset.apFsrs) || 3;
        profile.apProgress = profile.apProgress || { mcqRight: 0, mcqTotal: 0, frqsCompleted: 0, coursesStudied: [], fsrsCards: {}, apexSkins: [], equippedApexSkin: null };
        profile.apProgress.fsrsCards = profile.apProgress.fsrsCards || {};
        profile.apProgress.fsrsCards[card.id] = updateApFsrsCard(profile.apProgress.fsrsCards[card.id], rating);
        if (rating >= 3 && typeof onActivityComplete === "function") {
          onActivityComplete({
            domainId: courseMeta.legacyDomain,
            coreDomain: courseMeta.domain,
            activityKey: `ap-fc-${card.id}`,
            activityType: "ap_deck",
            activityGrade: "AP",
            courseId: courseMeta.id,
            standardsAlignments: card.standards_alignments,
            bloomLevel: 2,
            c3Dimension: "D2",
            rightCount: 1,
            totalCount: 1,
            baseXp: 22,
            baseCoins: 10
          });
        }
        localState.cardIdx = (localState.cardIdx + 1) % cards.length;
        localState.cardFlipped = false;
        render();
      });
    });
  }

  selectCourse(localState.courseId);

  return {
    destroy() {
      destroyed = true;
      if (localState.dirtyDraft) flushDraftNow({ silent: true });
      stopTimers();
    }
  };
}
