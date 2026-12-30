/* ==========================================================================
   VCS "PICK UP WHERE YOU LEFT OFF" RESUME BANNER (js/v2/resume-banner.js)
   Tracks the student's last active Skill Card, Study Deck, Training Missions, GEO
   expedition, or Boss Battle and offers a 1-click return banner on index.html.
   ========================================================================== */
window.VCS_RESUME = (function () {
  "use strict";

  var KEY = "vcs_last_activity_v1";

  function saveActivity(act) {
    if (!act || !act.label || !act.href) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({
        type: act.type || "study",
        label: String(act.label).slice(0, 72),
        href: act.href,
        skillId: act.skillId || "",
        at: Date.now()
      }));
    } catch (e) { /* ignore */ }
  }

  function loadActivity() {
    try {
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function trackActivity() {
    var path = (window.location.pathname || "").toLowerCase();
    var params = new URLSearchParams(window.location.search || "");
    if (path.indexOf("pets.html") !== -1) {
      var tab = params.get("tab") || "companion";
      var labels = {
        exp: "Training Missions Arena",
        farm: "My Vermont Cozy Farm",
        quests: "Pet Arena Daily Quests",
        bosses: "Pet Arena Bosses",
        shop: "Pet Arena Shop",
        companion: "Lumi Companion Arena"
      };
      saveActivity({ type: "pets", label: labels[tab] || "Pet Arena", href: "pets.html?tab=" + tab });
    }

    document.addEventListener("click", function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var card = t.closest(".skill-item");
      if (card) {
        var sid = card.getAttribute("data-id");
        var titleEl = card.querySelector(".skill-title");
        if (sid && titleEl) {
          saveActivity({ type: "skill", label: "Skill: " + titleEl.textContent.trim(), href: "index.html", skillId: sid });
        }
      }
      var deck = t.closest("[data-deck-id]");
      if (deck) {
        saveActivity({ type: "deck", label: "Social Studies Study Decks", href: "index.html?hub=decks" });
      }
      if (t.closest("#gz-nav-btn")) {
        saveActivity({ type: "geo", label: "GEO Zone World Map Expedition", href: "index.html#geo-zone" });
      }
      if (t.closest("#ba-nav-btn")) {
        saveActivity({ type: "boss", label: "VCS Staff Boss Tower", href: "index.html#boss-tower" });
      }
    });
  }

  function mountBanner() {
    var path = (window.location.pathname || "").toLowerCase();
    if (path.indexOf("pets.html") !== -1 || path.indexOf("classroom.html") !== -1) return;
    if (sessionStorage.getItem("vcs_resume_dismissed") === "1") return;
    var act = loadActivity();
    if (!act || !act.label) return;

    var main = document.getElementById("top");
    if (!main || document.getElementById("v2-resume-banner")) return;

    var bar = document.createElement("div");
    bar.id = "v2-resume-banner";
    bar.className = "v2-resume-banner";
    bar.innerHTML =
      '<div class="container v2-resume-inner">' +
        '<span>👋 Welcome back! Pick up where you left off: <strong>' + String(act.label).replace(/</g, "&lt;") + '</strong></span>' +
        '<div class="v2-resume-actions">' +
          '<button type="button" class="v2-resume-go" id="v2-resume-go">Resume &rarr;</button>' +
          '<button type="button" class="v2-resume-dismiss" id="v2-resume-dismiss" aria-label="Dismiss">&times;</button>' +
        '</div>' +
      '</div>';

    main.insertBefore(bar, main.firstChild);
    bar.querySelector("#v2-resume-go").addEventListener("click", function () {
      if (act.type === "skill" && act.skillId) {
        var el = document.querySelector('.skill-item[data-id="' + act.skillId + '"]');
        if (el) {
          if (el.classList.contains("is-hidden")) {
            var allBtn = document.getElementById("grade-btn-all");
            if (allBtn) allBtn.click();
          }
          el.open = true;
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          bar.remove();
          return;
        }
      }
      if (act.type === "geo" && window.VCS_GEO_ZONE) { window.VCS_GEO_ZONE.open(); bar.remove(); return; }
      if (act.type === "boss" && window.VCS_BOSS_ARENA) { window.VCS_BOSS_ARENA.open(); bar.remove(); return; }
      window.location.href = act.href;
    });
    bar.querySelector("#v2-resume-dismiss").addEventListener("click", function () {
      sessionStorage.setItem("vcs_resume_dismissed", "1");
      bar.remove();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { trackActivity(); mountBanner(); });
  } else {
    trackActivity();
    mountBanner();
  }

  return { saveActivity: saveActivity, loadActivity: loadActivity };
})();
