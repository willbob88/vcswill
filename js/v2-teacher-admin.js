/* ==========================================================================
   VERMONT CREATURE SCHOOL — TEACHER ADMIN SUITE (FIREBASE UID SECURED)
   - Authenticated via Firebase Auth (Google or Email/Password — Teacher UID)
   - VCS Access Gate Manager (rotate Access Code + gateVersion + Roster-Only Mode)
   - Real-Time Focus Lock Toggle (syncs liveConfig/global to all Chromebooks)
   - Rotating 4-Digit Teacher Seal Code Generator (Tiers 5-6 Mythic Credit)
   - Student Roster with 1-Click "Reset PIN" (sets pinResetRequired: true)
   - Question-Level >40% Sticking Point Heatmap, Anomaly Flags & CSV Export
   ========================================================================== */
import {
  getFirebaseStatus,
  getLiveConfig,
  getAccessGateConfig,
  updateLiveConfig,
  updateAccessGateConfig,
  buildCompositeId,
  sha256Hex,
  signInTeacherGoogle,
  signInTeacherEmail,
  listAllStudentsForTeacher,
  flagStudentPinResetAsTeacher,
  getLocalSubmissions,
  sealSubmissionAsTeacher
} from "./vcs-firebase.js?v=30";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function renderTeacherAdminPanel(hostEl, onClose) {
  const fbStatus = getFirebaseStatus();
  const cfg = getLiveConfig();
  const gate = getAccessGateConfig();
  const students = await listAllStudentsForTeacher();
  const submissions = getLocalSubmissions();
  const heatmap = (() => {
    try { return JSON.parse(localStorage.getItem("vcs_question_heatmap_v1") || "{}"); } catch { return {}; }
  })();

  const flaggedQuestions = Object.entries(heatmap)
    .map(([id, h]) => {
      const total = (h.right || 0) + (h.wrong || 0);
      const missPct = total > 0 ? Math.round((h.wrong / total) * 100) : 0;
      return { id, ...h, total, missPct };
    })
    .filter((q) => q.total >= 1)
    .sort((a, b) => b.missPct - a.missPct);

  const anomalies = [];
  students.forEach((s) => {
    (s.anomalies || []).forEach((a) => anomalies.push({ student: s.displayName, ...a }));
  });

  hostEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.85rem;">
      <div>
        <h2 style="margin:0;">🛡️ Faculty Command Center</h2>
        <p style="margin:0.15rem 0 0;font-size:0.8rem;color:var(--vcs-muted, var(--ss-muted, #94a3b8));">
          Auth Status: <strong>${fbStatus.isTeacher ? `Firebase Teacher (${esc(fbStatus.teacherEmail || fbStatus.uid)})` : "Sign in with Firebase Teacher Account to push live Firestore updates"}</strong>
        </p>
      </div>
      <button type="button" class="ss-btn ss-btn--ghost vcs-btn vcs-btn--ghost" id="ta-close">&times; Close</button>
    </div>

    ${!fbStatus.isTeacher ? `
      <div style="padding:0.75rem;border-radius:12px;background:rgba(250,204,21,0.12);border:1px solid var(--vcs-accent-2, var(--ss-gold, #fde047));margin-bottom:0.9rem;">
        <strong style="font-size:0.85rem;">Firebase Faculty Sign-In (Enforced by firestore.rules)</strong>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;margin-top:0.5rem;">
          <button type="button" class="ss-btn ss-btn--gold ss-btn--sm vcs-btn vcs-btn--gold" id="ta-google-btn">Sign in with Google</button>
          <input type="email" id="ta-email" class="ss-input vcs-input" style="max-width:210px;" placeholder="teacher@vermontcommons.org">
          <input type="password" id="ta-pass" class="ss-input vcs-input" style="max-width:160px;" placeholder="Password">
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm vcs-btn vcs-btn--ghost" id="ta-email-btn">Sign In</button>
        </div>
        <div id="ta-auth-msg" class="vcs-error-msg" style="color:#fda4af;font-size:0.78rem;margin-top:0.35rem;"></div>
      </div>
    ` : ""}

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:0.8rem;margin-bottom:0.95rem;">
      <!-- VCS Access Gate & Roster-Only Mode (liveConfig/accessGate) -->
      <div class="ss-card vcs-node-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="margin:0;font-size:0.95rem;">🔒 VCS Access Gate &amp; Roster</h3>
          <span class="ss-chip vcs-stat-chip">Gate v${gate.gateVersion || 1}</span>
        </div>
        <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;font-size:0.83rem;margin-top:0.4rem;">
          <input type="checkbox" id="ta-focus-lock" ${cfg.focusLock ? "checked" : ""}>
          <span><strong>Focus Lock</strong> (hides Vault &amp; mutes audio on all devices)</span>
        </label>
        <div style="display:flex;gap:0.4rem;margin-top:0.35rem;">
          <input type="text" id="ta-device-pass" class="ss-input vcs-input" placeholder="New VCS Access Code (e.g. VCS-TURTLE-26)">
          <button type="button" class="ss-btn ss-btn--gold ss-btn--sm vcs-btn vcs-btn--gold" id="ta-save-pass" style="white-space:nowrap;">Rotate Code</button>
        </div>
        <div style="font-size:0.72rem;color:var(--vcs-muted, var(--ss-muted, #94a3b8));margin-top:0.25rem;">
          ${gate.codeHash ? "✓ Access Gate active (rotating increments Gate version)." : "Gate is currently open. Enter a code above to require verification."}
        </div>
        <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;font-size:0.83rem;margin-top:0.45rem;">
          <input type="checkbox" id="ta-roster-mode" ${gate.rosterOnlyMode ? "checked" : ""}>
          <span><strong>Roster-Only Mode</strong> (allow only approved Grade_Nickname)</span>
        </label>
        <div style="display:flex;gap:0.4rem;margin-top:0.3rem;">
          <input type="text" id="ta-roster-list" class="ss-input vcs-input" placeholder="e.g. 6_alexm, 8_samk, 9_maplefox" value="${esc((gate.allowedRoster || []).join(", "))}">
          <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm vcs-btn vcs-btn--ghost" id="ta-save-roster" style="white-space:nowrap;">Save Roster</button>
        </div>
        <div id="ta-ctrl-msg" style="font-size:0.78rem;color:#6ee7b7;min-height:1rem;margin-top:0.25rem;"></div>
      </div>

      <!-- Rotating 4-Digit Teacher Seal Code -->
      <div class="ss-card vcs-node-card">
        <h3 style="margin:0;font-size:0.95rem;">🔏 4-Digit Teacher Seal Code</h3>
        <p style="margin:0.25rem 0 0;font-size:0.78rem;color:var(--vcs-muted, var(--ss-muted, #94a3b8));">Share this rotating code in class to verify Tier 5–6 Pending EXP into unfakeable Mythic credit.</p>
        <div style="display:flex;align-items:center;gap:0.6rem;margin-top:0.45rem;">
          <strong id="ta-seal-display" style="font-family:var(--vcs-font-mono, 'JetBrains Mono', monospace);font-size:1.35rem;color:var(--vcs-accent-2, var(--ss-gold, #fde047));letter-spacing:0.18em;">----</strong>
          <button type="button" class="ss-btn ss-btn--gold ss-btn--sm vcs-btn vcs-btn--gold" id="ta-gen-seal">Generate New Code</button>
        </div>
        <div style="margin-top:0.65rem;padding-top:0.55rem;border-top:1px solid var(--vcs-border, rgba(148,163,184,0.22));">
          <strong style="font-size:0.82rem;">🚨 Anti-Cheat Anomaly Flags (${anomalies.length})</strong>
          ${anomalies.length ? anomalies.slice(0, 4).map((a) => `
            <div style="font-size:0.75rem;color:#fda4af;margin-top:0.2rem;">${esc(a.student)}: ${esc(a.detail)} (${esc(a.ts).slice(0, 10)})</div>
          `).join("") : '<p style="margin:0.2rem 0 0;font-size:0.76rem;color:#6ee7b7;">✓ Zero suspicious XP/Coin jumps detected.</p>'}
        </div>
      </div>
    </div>

    <!-- Student Roster & Teacher-Controlled PIN Reset (pinResetRequired: true) -->
    <div class="ss-card vcs-node-card" style="margin-bottom:0.85rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
        <h3 style="margin:0;font-size:0.95rem;">🔑 Student Accounts &amp; Forgotten PIN Reset (${students.length})</h3>
        <button type="button" class="ss-btn ss-btn--ghost ss-btn--sm vcs-btn vcs-btn--ghost" id="ta-csv-btn">📥 Export Student Stats CSV</button>
      </div>
      <p style="margin:0.25rem 0 0.5rem;font-size:0.76rem;color:var(--vcs-muted, var(--ss-muted, #94a3b8));">
        Clicking <strong>Reset PIN</strong> sets <code>pinResetRequired: true</code>. Next time the student enters their Grade + Nickname, they choose &amp; confirm a brand-new 3-Emoji PIN with 100% of their XP intact.
      </p>

      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.6rem;">
        <select id="ta-reset-grade" class="ss-select vcs-input" style="max-width:120px;">
          <option value="6">Grade 6</option>
          <option value="7">Grade 7</option>
          <option value="8">Grade 8</option>
          <option value="9">Grade 9</option>
          <option value="10">Grade 10</option>
          <option value="11">Grade 11</option>
          <option value="12">Grade 12</option>
          <option value="AP">AP Track</option>
        </select>
        <input type="text" id="ta-reset-nick" class="ss-input vcs-input" style="flex:1;min-width:160px;" placeholder="Student nickname (e.g. AlexM)">
        <button type="button" class="ss-btn ss-btn--gold ss-btn--sm vcs-btn vcs-btn--gold" id="ta-reset-pin-btn">Flag PIN Reset</button>
      </div>
      <div id="ta-reset-msg" style="font-size:0.78rem;color:#6ee7b7;margin-bottom:0.45rem;"></div>

      ${students.length ? `
        <div style="display:grid;gap:0.35rem;max-height:210px;overflow-y:auto;">
          ${students.slice(0, 30).map((s) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;padding:0.42rem 0.65rem;border-radius:8px;background:rgba(15,23,42,0.62);border:1px solid var(--vcs-border, rgba(148,163,184,0.22));font-size:0.8rem;">
              <span>
                <strong>${esc(s.displayName)}</strong>
                <span style="color:var(--vcs-muted, var(--ss-muted, #94a3b8));">· Gr.${esc(s.grade)} · ${s.xp || 0} XP · ${(s.halos || []).length} Halos</span>
              </span>
              ${s.pinResetRequired
                ? `<span class="ss-chip vcs-stat-chip" style="border-color:#fde047;color:#fde047;">⏳ Reset Pending</span>`
                : `<button type="button" class="ss-btn ss-btn--ghost ss-btn--sm vcs-nav-pill" data-reset-student="${esc(s.studentId)}" style="min-height:30px;font-size:0.74rem;">🔑 Reset PIN</button>`}
            </div>
          `).join("")}
        </div>
      ` : '<p style="margin:0;font-size:0.78rem;color:var(--vcs-muted, var(--ss-muted, #94a3b8));">No students found yet on this device/cloud view.</p>'}
    </div>

    <!-- >40% Sticking Point Heatmap -->
    <div class="ss-card vcs-node-card" style="margin-bottom:0.85rem;">
      <h3 style="margin:0;font-size:0.95rem;">🔥 Question-Level Sticking Point Heatmap (&gt;40% Missed Flagged)</h3>
      ${flaggedQuestions.length ? flaggedQuestions.slice(0, 8).map((q) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.45rem 0.65rem;border-radius:8px;margin-top:0.35rem;background:${q.missPct > 40 ? "rgba(244,63,94,0.18)" : "rgba(15,23,42,0.55)"};border:1px solid ${q.missPct > 40 ? "#fb7185" : "var(--vcs-border, rgba(148,163,184,0.22))"};font-size:0.8rem;">
          <span><strong>${esc(q.topic)}</strong>: ${esc(q.prompt)}</span>
          <strong style="color:${q.missPct > 40 ? "#fda4af" : "#6ee7b7"};white-space:nowrap;">${q.missPct}% missed (${q.wrong}/${q.total})</strong>
        </div>
      `).join("") : '<p style="margin:0.25rem 0 0;font-size:0.8rem;color:var(--vcs-muted, var(--ss-muted, #94a3b8));">No quiz responses logged yet.</p>'}
    </div>

    <!-- Peer-Review & Stump the Class Queue -->
    <div class="ss-card vcs-node-card">
      <h3 style="margin:0;font-size:0.95rem;">📜 Tier 5–6 Capstones &amp; Stump-the-Class Bounties (${submissions.length})</h3>
      ${submissions.length ? submissions.slice(0, 8).map((s) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;padding:0.5rem 0.65rem;border-radius:8px;margin-top:0.35rem;background:rgba(15,23,42,0.6);border:1px solid var(--vcs-border, rgba(148,163,184,0.22));font-size:0.8rem;">
          <div>
            <strong>${esc(s.displayName)}</strong> (Grade ${esc(s.grade)} · ${esc(s.type)}) — ${esc(s.title)}<br>
            <span style="color:var(--vcs-muted, var(--ss-muted, #94a3b8));">${esc(s.content).slice(0, 140)}</span><br>
            <span style="color:var(--vcs-accent-2, var(--ss-gold, #fde047));">Peer Checks: ${(s.peerReviews || []).length}/2</span>
          </div>
          ${s.teacherSealed
            ? '<span class="ss-chip vcs-stat-chip">✓ Sealed</span>'
            : `<button type="button" class="ss-btn ss-btn--gold ss-btn--sm vcs-btn vcs-btn--gold" data-seal-id="${esc(s.id)}">Seal &amp; Award</button>`}
        </div>
      `).join("") : '<p style="margin:0.25rem 0 0;font-size:0.8rem;color:var(--vcs-muted, var(--ss-muted, #94a3b8));">No student submissions waiting.</p>'}
    </div>
  `;

  hostEl.querySelector("#ta-close")?.addEventListener("click", onClose);
  hostEl.querySelector("#ta-google-btn")?.addEventListener("click", async () => {
    const res = await signInTeacherGoogle();
    if (res.ok) renderTeacherAdminPanel(hostEl, onClose);
    else hostEl.querySelector("#ta-auth-msg").textContent = res.error;
  });
  hostEl.querySelector("#ta-email-btn")?.addEventListener("click", async () => {
    const em = hostEl.querySelector("#ta-email").value.trim();
    const pw = hostEl.querySelector("#ta-pass").value;
    const res = await signInTeacherEmail(em, pw);
    if (res.ok) renderTeacherAdminPanel(hostEl, onClose);
    else hostEl.querySelector("#ta-auth-msg").textContent = res.error;
  });

  hostEl.querySelector("#ta-focus-lock")?.addEventListener("change", async (e) => {
    const on = e.target.checked;
    document.documentElement.classList.toggle("vcs-focus-lock", on);
    await updateLiveConfig({ focusLock: on });
  });
  hostEl.querySelector("#ta-roster-mode")?.addEventListener("change", async (e) => {
    const msg = hostEl.querySelector("#ta-ctrl-msg");
    if (msg) msg.textContent = e.target.checked ? "✓ Roster-Only Mode enabled in liveConfig/accessGate." : "✓ Roster-Only Mode disabled.";
    await updateAccessGateConfig({ rosterOnlyMode: e.target.checked });
  });
  hostEl.querySelector("#ta-save-roster")?.addEventListener("click", async () => {
    const raw = hostEl.querySelector("#ta-roster-list").value || "";
    const list = raw.split(/[\n,]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    const msg = hostEl.querySelector("#ta-ctrl-msg");
    if (msg) msg.textContent = `✓ Saved ${list.length} approved roster entr${list.length === 1 ? "y" : "ies"} to liveConfig/accessGate.`;
    await updateAccessGateConfig({ allowedRoster: list });
  });
  hostEl.querySelector("#ta-save-pass")?.addEventListener("click", async () => {
    const raw = hostEl.querySelector("#ta-device-pass").value.trim();
    const nextVer = (Number(gate.gateVersion) || 1) + 1;
    const hash = raw ? await sha256Hex("vcs_gate:" + raw.toLowerCase()) : "";
    await updateAccessGateConfig({ codeHash: hash, gateVersion: nextVer });
    const msg = hostEl.querySelector("#ta-ctrl-msg");
    if (msg) {
      msg.textContent = raw
        ? `✓ VCS Access Code rotated (Gate v${nextVer}). Old devices will re-verify!`
        : `✓ Access Gate cleared (open access · Gate v${nextVer}).`;
    }
  });
  hostEl.querySelector("#ta-gen-seal")?.addEventListener("click", async () => {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    hostEl.querySelector("#ta-seal-display").textContent = code;
    const hash = await sha256Hex("vcs_seal:" + code);
    await updateLiveConfig({ activeTeacherSealHash: hash });
  });

  hostEl.querySelectorAll("[data-seal-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await sealSubmissionAsTeacher(btn.dataset.sealId);
      renderTeacherAdminPanel(hostEl, onClose);
    });
  });

  hostEl.querySelectorAll("[data-reset-student]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const sid = btn.dataset.resetStudent;
      await flagStudentPinResetAsTeacher(sid);
      renderTeacherAdminPanel(hostEl, onClose);
    });
  });

  hostEl.querySelector("#ta-reset-pin-btn")?.addEventListener("click", async () => {
    const g = hostEl.querySelector("#ta-reset-grade")?.value || "6";
    const nick = hostEl.querySelector("#ta-reset-nick").value.trim().toLowerCase();
    if (!nick) return;
    const compId = nick.includes("_") ? nick : buildCompositeId(g, nick);
    await flagStudentPinResetAsTeacher(compId);
    const msg = hostEl.querySelector("#ta-reset-msg");
    if (msg) msg.textContent = `✓ Flagged PIN reset for ${compId}. Next login will prompt them to pick a new 3-Emoji PIN!`;
  });

  hostEl.querySelector("#ta-csv-btn")?.addEventListener("click", () => {
    const rows = [["StudentID", "Nickname", "Grade", "XP", "Coins", "Streak", "Halos", "MasteredNodes", "Anomalies"]];
    students.forEach((s) => {
      rows.push([
        s.studentId, s.displayName, s.grade, s.xp || 0, s.coins || 0, s.streak || 0,
        (s.halos || []).length, Object.keys(s.masteredNodes || {}).length, (s.anomalies || []).length
      ]);
    });
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `vcs-student-stats-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  });
}

/* Full-screen modal host for the Faculty Command Center (opened from the Teacher drawer). */
export async function openTeacherAdminModal({ onClose } = {}) {
  document.getElementById("v2-teacher-admin-modal")?.remove();
  const overlay = document.createElement("div");
  overlay.id = "v2-teacher-admin-modal";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Faculty Command Center");
  overlay.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,0.78);display:flex;align-items:flex-start;justify-content:center;overflow-y:auto;padding:4vh 1rem;";
  const host = document.createElement("div");
  host.className = "ss-card v2-teacher-modal";
  host.style.cssText = "width:min(960px,100%);background:var(--ss-bg-2, #0d1b2e);color:var(--ss-text, #e2e8f0);border:1px solid var(--ss-border, rgba(148,163,184,0.3));border-radius:16px;padding:1.25rem;box-shadow:0 24px 60px rgba(0,0,0,0.5);";
  overlay.appendChild(host);
  document.body.appendChild(overlay);

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener("keydown", onKey);
    overlay.remove();
    if (typeof onClose === "function") onClose();
  };
  const onKey = (e) => { if (e.key === "Escape") close(); };
  document.addEventListener("keydown", onKey);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });

  host.innerHTML = `<p style="margin:0;color:var(--ss-muted, #94a3b8);">Loading Faculty Command Center...</p>`;
  try {
    await renderTeacherAdminPanel(host, close);
  } catch (err) {
    host.innerHTML = `<p style="margin:0 0 0.75rem;">Could not load the Faculty Command Center: ${esc(err && err.message ? err.message : err)}</p><button type="button" class="ss-btn" id="ta-close">Close</button>`;
    host.querySelector("#ta-close")?.addEventListener("click", close);
  }
  return { close };
}
