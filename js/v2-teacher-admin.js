/* ==========================================================================
   VERMONT CREATURE SCHOOL — TEACHER ADMIN SUITE (FIREBASE UID SECURED)
   - Authenticated via Firebase Auth (Google or Email/Password — Teacher UID)
   - Question-Level >40% Sticking Point Heatmap
   - Real-Time Focus Lock Toggle (syncs liveConfig/global to all Chromebooks)
   - Rotating 4-Digit Teacher Seal Code Generator (Tiers 5-6 Mythic Credit)
   - Peer-Review & Stump-the-Class Approval Queue (+Curriculum Architect badge)
   - Instant Emoji PIN Reset, Anomaly Flags, VCS Device Passcode & CSV Export
   ========================================================================== */
import {
  EMOJI_PALETTE,
  getFirebaseStatus,
  getLiveConfig,
  updateLiveConfig,
  sha256Hex,
  signInTeacherGoogle,
  signInTeacherEmail,
  listAllStudentsForTeacher,
  resetStudentPinAsTeacher,
  getLocalSubmissions,
  sealSubmissionAsTeacher
} from "./vcs-firebase.js";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function renderTeacherAdminPanel(hostEl, onClose) {
  const fbStatus = getFirebaseStatus();
  const cfg = getLiveConfig();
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
        <h2 style="margin:0;">🛡️ Teacher Command Center</h2>
        <p style="margin:0.15rem 0 0;font-size:0.8rem;color:var(--vcs-muted);">
          Auth Status: <strong>${fbStatus.isTeacher ? `Firebase Teacher (${esc(fbStatus.teacherEmail || fbStatus.uid)})` : "Local Preview (Sign in with Firebase Teacher Account to push live Firestore updates)"}</strong>
        </p>
      </div>
      <button type="button" class="vcs-btn vcs-btn--ghost" id="ta-close">&times; Close</button>
    </div>

    ${!fbStatus.isTeacher ? `
      <div style="padding:0.75rem;border-radius:12px;background:rgba(250,204,21,0.12);border:1px solid var(--vcs-accent-2);margin-bottom:0.9rem;">
        <strong style="font-size:0.85rem;">Firebase Teacher Sign-In (Enforced by firestore.rules)</strong>
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;margin-top:0.5rem;">
          <button type="button" class="vcs-btn vcs-btn--gold" id="ta-google-btn">Sign in with Google</button>
          <input type="email" id="ta-email" class="vcs-input" style="max-width:210px;" placeholder="teacher@vermontcommons.org">
          <input type="password" id="ta-pass" class="vcs-input" style="max-width:160px;" placeholder="Password">
          <button type="button" class="vcs-btn vcs-btn--ghost" id="ta-email-btn">Sign In</button>
        </div>
        <div id="ta-auth-msg" class="vcs-error-msg"></div>
      </div>
    ` : ""}

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0.8rem;margin-bottom:0.95rem;">
      <!-- Real-Time Focus Lock & Roster Mode -->
      <div class="vcs-node-card">
        <h3 style="margin:0;font-size:0.95rem;">⚡ Real-Time Classroom Controls</h3>
        <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;font-size:0.84rem;">
          <input type="checkbox" id="ta-focus-lock" ${cfg.focusLock ? "checked" : ""}>
          <span><strong>Focus Lock</strong> (hides Vault/cosmetics &amp; mutes audio on all devices)</span>
        </label>
        <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;font-size:0.84rem;">
          <input type="checkbox" id="ta-roster-mode" ${cfg.rosterModeEnabled ? "checked" : ""}>
          <span><strong>Teacher-Seeded Roster Mode</strong> (allow only approved nicknames)</span>
        </label>
        <div style="display:flex;gap:0.4rem;margin-top:0.25rem;">
          <input type="text" id="ta-roster-list" class="vcs-input" placeholder="Allowed nicknames (comma-separated)" value="${esc((cfg.allowedNicknames || []).join(", "))}">
          <button type="button" class="vcs-btn vcs-btn--ghost" id="ta-save-roster">Save Roster</button>
        </div>
        <div style="display:flex;gap:0.4rem;margin-top:0.3rem;">
          <input type="text" id="ta-device-pass" class="vcs-input" placeholder="Set VCS Device Passcode (leave blank = open)">
          <button type="button" class="vcs-btn" id="ta-save-pass">Save</button>
        </div>
        <div id="ta-ctrl-msg" style="font-size:0.78rem;color:#6ee7b7;min-height:1rem;"></div>
      </div>

      <!-- Rotating 4-Digit Teacher Seal Code -->
      <div class="vcs-node-card">
        <h3 style="margin:0;font-size:0.95rem;">🔏 4-Digit Teacher Seal Code</h3>
        <p style="margin:0;font-size:0.78rem;color:var(--vcs-muted);">Share this rotating code in class to verify Tier 5–6 Pending EXP into unfakeable Mythic credit.</p>
        <div style="display:flex;align-items:center;gap:0.6rem;margin-top:0.35rem;">
          <strong id="ta-seal-display" style="font-family:var(--vcs-font-mono);font-size:1.35rem;color:var(--vcs-accent-2);letter-spacing:0.18em;">----</strong>
          <button type="button" class="vcs-btn vcs-btn--gold" id="ta-gen-seal">Generate New Code</button>
        </div>
      </div>
    </div>

    <!-- >40% Sticking Point Heatmap -->
    <div class="vcs-node-card" style="margin-bottom:0.85rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
        <h3 style="margin:0;font-size:0.95rem;">🔥 Question-Level Sticking Point Heatmap (&gt;40% Missed Flagged)</h3>
        <button type="button" class="vcs-btn vcs-btn--ghost" id="ta-csv-btn">📥 Export Student Stats CSV</button>
      </div>
      ${flaggedQuestions.length ? flaggedQuestions.slice(0, 8).map((q) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0.45rem 0.65rem;border-radius:8px;background:${q.missPct > 40 ? "rgba(244,63,94,0.18)" : "rgba(15,23,42,0.55)"};border:1px solid ${q.missPct > 40 ? "#fb7185" : "var(--vcs-border)"};font-size:0.8rem;">
          <span><strong>${esc(q.topic)}</strong>: ${esc(q.prompt)}</span>
          <strong style="color:${q.missPct > 40 ? "#fda4af" : "#6ee7b7"};white-space:nowrap;">${q.missPct}% missed (${q.wrong}/${q.total})</strong>
        </div>
      `).join("") : '<p style="margin:0.25rem 0 0;font-size:0.8rem;color:var(--vcs-muted);">No quiz responses logged yet.</p>'}
    </div>

    <!-- Peer-Review & Stump the Class Queue -->
    <div class="vcs-node-card" style="margin-bottom:0.85rem;">
      <h3 style="margin:0;font-size:0.95rem;">📜 Tier 5–6 Capstones &amp; Stump-the-Class Bounties (${submissions.length})</h3>
      ${submissions.length ? submissions.slice(0, 8).map((s) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;padding:0.5rem 0.65rem;border-radius:8px;background:rgba(15,23,42,0.6);border:1px solid var(--vcs-border);font-size:0.8rem;">
          <div>
            <strong>${esc(s.displayName)}</strong> (Grade ${esc(s.grade)} · ${esc(s.type)}) — ${esc(s.title)}<br>
            <span style="color:var(--vcs-muted);">${esc(s.content).slice(0, 140)}</span><br>
            <span style="color:var(--vcs-accent-2);">Peer Checks: ${(s.peerReviews || []).length}/2</span>
          </div>
          ${s.teacherSealed
            ? '<span class="vcs-stat-chip">✓ Sealed</span>'
            : `<button type="button" class="vcs-btn vcs-btn--gold" data-seal-id="${esc(s.id)}">Seal &amp; Award</button>`}
        </div>
      `).join("") : '<p style="margin:0.25rem 0 0;font-size:0.8rem;color:var(--vcs-muted);">No student submissions waiting.</p>'}
    </div>

    <!-- Instant Emoji PIN Reset + Anomaly Flags -->
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0.8rem;">
      <div class="vcs-node-card">
        <h3 style="margin:0;font-size:0.95rem;">🔑 Instant 3-Emoji PIN Reset</h3>
        <input type="text" id="ta-reset-nick" class="vcs-input" placeholder="Student nickname (e.g. maplefox)">
        <p style="margin:0;font-size:0.76rem;color:var(--vcs-muted);">Resets PIN to 🐢⚡⭐ cleanly without losing XP or Halos.</p>
        <button type="button" class="vcs-btn" id="ta-reset-pin-btn">Reset PIN to 🐢⚡⭐</button>
        <div id="ta-reset-msg" style="font-size:0.78rem;color:#6ee7b7;"></div>
      </div>

      <div class="vcs-node-card">
        <h3 style="margin:0;font-size:0.95rem;">🚨 Anti-Cheat Anomaly Flags (${anomalies.length})</h3>
        ${anomalies.length ? anomalies.slice(0, 5).map((a) => `
          <div style="font-size:0.78rem;color:#fda4af;">${esc(a.student)}: ${esc(a.detail)} (${esc(a.ts).slice(0, 10)})</div>
        `).join("") : '<p style="margin:0;font-size:0.8rem;color:#6ee7b7;">✓ Zero suspicious XP/Coin jumps detected.</p>'}
      </div>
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
    if (msg) msg.textContent = e.target.checked ? "✓ Roster Mode enabled." : "✓ Roster Mode disabled.";
    await updateLiveConfig({ rosterModeEnabled: e.target.checked });
  });
  hostEl.querySelector("#ta-save-roster")?.addEventListener("click", async () => {
    const raw = hostEl.querySelector("#ta-roster-list").value || "";
    const list = raw.split(/[\n,]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    const msg = hostEl.querySelector("#ta-ctrl-msg");
    if (msg) msg.textContent = `✓ Saved ${list.length} allowed nickname(s) to liveConfig.`;
    await updateLiveConfig({ allowedNicknames: list });
  });
  hostEl.querySelector("#ta-save-pass")?.addEventListener("click", async () => {
    const raw = hostEl.querySelector("#ta-device-pass").value.trim();
    const msg = hostEl.querySelector("#ta-ctrl-msg");
    if (msg) msg.textContent = raw ? "✓ VCS Device Passcode updated in liveConfig." : "✓ Device Passcode cleared (open access).";
    const hash = raw ? await sha256Hex("vcs_device:" + raw.toLowerCase()) : "";
    await updateLiveConfig({ devicePasscodeHash: hash });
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

  hostEl.querySelector("#ta-reset-pin-btn")?.addEventListener("click", async () => {
    const nick = hostEl.querySelector("#ta-reset-nick").value.trim().toLowerCase();
    if (!nick) return;
    await resetStudentPinAsTeacher(nick, [EMOJI_PALETTE[0], EMOJI_PALETTE[4], EMOJI_PALETTE[7]]);
    hostEl.querySelector("#ta-reset-msg").textContent = `✓ Reset PIN for ${nick} to 🐢⚡⭐.`;
  });

  hostEl.querySelector("#ta-csv-btn")?.addEventListener("click", () => {
    const rows = [["Nickname", "Grade", "XP", "Coins", "Streak", "Halos", "MasteredNodes", "Anomalies"]];
    students.forEach((s) => {
      rows.push([
        s.displayName, s.grade, s.xp || 0, s.coins || 0, s.streak || 0,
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
