/* ==========================================================================
   VERMONT CREATURE SCHOOL — ZERO-RE-RENDER POINTER PHYSICS (pointerFX.js)
   - Drives 3D card tilts (--rx, --ry), spotlight sheen (--mx, --my),
     holographic foil angles, and 4-plane hero parallax (--px, --py)
     purely via rAF-coalesced CSS custom properties on DOM nodes.
   - ZERO state updates / re-renders on pointermove!
   - Guarded to (hover: hover) and (pointer: fine) so touchscreens never stick.
   - Automatically disabled under Calm FX or prefers-reduced-motion.
   ========================================================================== */

let boundRoot = null;
let rafPending = false;
let latestEvent = null;
let activeTiltEl = null;

function isFineHoverDevice() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  if (document.documentElement.classList.contains("vcs-calm-fx")) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

function resetTilt(el) {
  if (!el) return;
  el.style.setProperty("--rx", "0deg");
  el.style.setProperty("--ry", "0deg");
  el.style.setProperty("--hover-alpha", "0");
}

function processPointerFrame() {
  rafPending = false;
  const ev = latestEvent;
  if (!ev || !isFineHoverDevice()) {
    if (activeTiltEl) {
      resetTilt(activeTiltEl);
      activeTiltEl = null;
    }
    return;
  }

  const target = ev.target && ev.target.closest ? ev.target.closest("[data-tilt-card]") : null;
  if (activeTiltEl && activeTiltEl !== target) {
    resetTilt(activeTiltEl);
    activeTiltEl = null;
  }

  if (target) {
    activeTiltEl = target;
    const rect = target.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const nx = (ev.clientX - rect.left) / rect.width;
      const ny = (ev.clientY - rect.top) / rect.height;
      const rx = ((0.5 - ny) * 7.5).toFixed(2) + "deg";
      const ry = ((nx - 0.5) * 9.0).toFixed(2) + "deg";
      target.style.setProperty("--mx", `${(nx * 100).toFixed(1)}%`);
      target.style.setProperty("--my", `${(ny * 100).toFixed(1)}%`);
      target.style.setProperty("--rx", rx);
      target.style.setProperty("--ry", ry);
      target.style.setProperty("--hover-alpha", "1");
    }
  }

  /* 4-plane parallax stage */
  const stage = ev.target && ev.target.closest ? ev.target.closest("[data-parallax-stage]") : null;
  if (stage) {
    const r = stage.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      const px = (((ev.clientX - r.left) / r.width) - 0.5) * 18;
      const py = (((ev.clientY - r.top) / r.height) - 0.5) * 14;
      stage.style.setProperty("--px", `${px.toFixed(1)}px`);
      stage.style.setProperty("--py", `${py.toFixed(1)}px`);
    }
  }
}

export function attachPointerPhysics(rootEl) {
  if (typeof document === "undefined" || !rootEl || boundRoot === rootEl) return;
  boundRoot = rootEl;

  rootEl.addEventListener("pointermove", (ev) => {
    latestEvent = ev;
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(processPointerFrame);
    }
  }, { passive: true });

  rootEl.addEventListener("pointerleave", () => {
    if (activeTiltEl) {
      resetTilt(activeTiltEl);
      activeTiltEl = null;
    }
  }, { passive: true });
}
