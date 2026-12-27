/* ==========================================================================
   VERMONT CREATURE SCHOOL — SMART 0%–100% LOADING OVERLAY (js/loading-overlay.js)
   Features:
     - Honest real-milestone progress (0% -> 100%) with smooth visual interpolation
     - Thematic checkpoints:
         0-25%:  "Opening the Sanctuary Gate..."
         25-55%: "Summoning Creatures & Graphics..."
         55-85%: "Syncing Mastery & Halos..."
         85-100%: "Clearing The Static..."
     - 250ms Anti-Flash Threshold (cached/fast transitions feel instant)
     - 8-Second Never-Stuck Fail-Safe (auto-falls back or shows "Connection Slow — Retry")
     - Adapts to Vibrant Arcane (6-8) & Obsidian Vanguard (9-12) + Reduced Motion
   ========================================================================== */

let overlayEl = null;
let fillEl = null;
let pctEl = null;
let statusEl = null;
let retryBoxEl = null;

let active = false;
let visible = false;
let targetPct = 0;
let displayPct = 0;
let rafId = null;
let delayTimer = null;
let stallTimer = null;
let onRetryCb = null;

function ensureDom() {
  if (overlayEl && document.body.contains(overlayEl)) return;
  overlayEl = document.createElement("div");
  overlayEl.id = "vcs-loading-overlay";
  overlayEl.className = "vcs-loading-overlay";
  overlayEl.setAttribute("role", "status");
  overlayEl.setAttribute("aria-live", "polite");
  overlayEl.hidden = true;
  overlayEl.innerHTML = `
    <div class="vcs-loading-card">
      <div class="vcs-loading-emblem" aria-hidden="true">🐢</div>
      <div class="vcs-loading-title">Vermont Creature School</div>
      <div class="vcs-loading-status" id="vcs-load-status">Opening the Sanctuary Gate...</div>
      <div class="vcs-loading-track" aria-hidden="true">
        <div class="vcs-loading-fill" id="vcs-load-fill" style="width:0%;"></div>
      </div>
      <div class="vcs-loading-meta">
        <span id="vcs-load-pct" class="vcs-loading-pct">0%</span>
        <span class="vcs-loading-hint">Preparing your creatures...</span>
      </div>
      <div class="vcs-loading-retry" id="vcs-load-retry" hidden>
        <p style="margin:0 0 0.5rem;font-size:0.8rem;color:#fecdd3;">Connection is taking longer than expected.</p>
        <div style="display:flex;gap:0.45rem;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="vcs-btn vcs-btn--gold" id="vcs-load-retry-btn">🔄 Connection Slow — Retry</button>
          <button type="button" class="vcs-btn vcs-btn--ghost" id="vcs-load-offline-btn">Continue Offline</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(overlayEl);
  fillEl = overlayEl.querySelector("#vcs-load-fill");
  pctEl = overlayEl.querySelector("#vcs-load-pct");
  statusEl = overlayEl.querySelector("#vcs-load-status");
  retryBoxEl = overlayEl.querySelector("#vcs-load-retry");

  overlayEl.querySelector("#vcs-load-retry-btn")?.addEventListener("click", () => {
    if (typeof onRetryCb === "function") onRetryCb();
    else window.location.reload();
  });
  overlayEl.querySelector("#vcs-load-offline-btn")?.addEventListener("click", () => {
    hideLoadingOverlay();
  });
}

function defaultStatusForPct(p) {
  if (p < 25) return "Opening the Sanctuary Gate...";
  if (p < 55) return "Summoning Creatures & Graphics...";
  if (p < 85) return "Syncing Mastery & Halos...";
  return "Clearing The Static...";
}

function animateBar() {
  if (!active) { rafId = null; return; }
  const reduced = document.documentElement.classList.contains("vcs-reduced-motion");
  if (reduced) {
    displayPct = targetPct;
  } else {
    const diff = targetPct - displayPct;
    if (Math.abs(diff) < 0.4) displayPct = targetPct;
    else displayPct += diff * 0.16;
  }
  const rounded = Math.max(0, Math.min(100, Math.round(displayPct)));
  if (fillEl) fillEl.style.width = `${rounded}%`;
  if (pctEl) pctEl.textContent = `${rounded}%`;

  if (Math.abs(targetPct - displayPct) > 0.2 && active) {
    rafId = requestAnimationFrame(animateBar);
  } else {
    rafId = null;
  }
}

/**
 * Start a loading sequence.
 * @param {object} opts
 * @param {boolean} opts.immediate - true on initial cold boot; false applies 250ms anti-flash threshold
 * @param {number} opts.initialPct - starting percentage (0-100)
 * @param {string} opts.status - optional initial status text
 * @param {number} opts.timeoutMs - fail-safe timeout (defaults to 8000ms)
 * @param {function} opts.onTimeout - optional callback when 8s fail-safe triggers
 * @param {function} opts.onRetry - optional callback for Retry button
 */
export function startLoadingOverlay(opts = {}) {
  ensureDom();
  clearTimeout(delayTimer);
  clearTimeout(stallTimer);
  active = true;
  targetPct = Math.max(0, Math.min(99, Number(opts.initialPct) || 12));
  displayPct = Math.min(displayPct, targetPct);
  onRetryCb = opts.onRetry || null;

  if (retryBoxEl) retryBoxEl.hidden = true;
  if (statusEl) statusEl.textContent = opts.status || defaultStatusForPct(targetPct);

  const showNow = () => {
    if (!active) return;
    visible = true;
    overlayEl.hidden = false;
    overlayEl.classList.add("is-visible");
    if (!rafId) rafId = requestAnimationFrame(animateBar);
  };

  if (opts.immediate) {
    showNow();
  } else {
    /* 250ms Anti-Flash Threshold so fast cached transitions feel instant */
    delayTimer = setTimeout(showNow, 250);
  }

  /* 8-Second Never-Stuck Fail-Safe */
  const stallMs = typeof window.__VCS_LOAD_FAILSAFE_MS === "number"
    ? window.__VCS_LOAD_FAILSAFE_MS
    : (opts.timeoutMs || 8000);
  stallTimer = setTimeout(() => {
    if (!active) return;
    if (typeof opts.onTimeout === "function") {
      opts.onTimeout();
    } else {
      showNow();
      if (statusEl) statusEl.textContent = "Network is slow — ready for offline fallback.";
      if (retryBoxEl) retryBoxEl.hidden = false;
    }
  }, stallMs);
}

export function setLoadingProgress(pct, statusText) {
  if (!active) return;
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  if (clamped >= targetPct) targetPct = clamped;
  if (statusEl) statusEl.textContent = statusText || defaultStatusForPct(targetPct);
  if (visible && !rafId) rafId = requestAnimationFrame(animateBar);
}

export function finishLoadingOverlay() {
  clearTimeout(delayTimer);
  clearTimeout(stallTimer);
  if (!active) return;
  targetPct = 100;
  displayPct = 100;
  if (fillEl) fillEl.style.width = "100%";
  if (pctEl) pctEl.textContent = "100%";
  if (statusEl) statusEl.textContent = "Clearing The Static...";

  const delay = visible && !document.documentElement.classList.contains("vcs-reduced-motion") ? 180 : 0;
  setTimeout(() => {
    hideLoadingOverlay();
  }, delay);
}

export function hideLoadingOverlay() {
  active = false;
  visible = false;
  clearTimeout(delayTimer);
  clearTimeout(stallTimer);
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  if (overlayEl) {
    overlayEl.classList.remove("is-visible");
    overlayEl.hidden = true;
  }
  displayPct = 0;
  targetPct = 0;
}

export function isLoadingOverlayVisible() {
  return visible;
}
