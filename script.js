/* ==========================================================================
   SIMPLE INTERACTIVITY FOR THE CLASSROOM WEBSITE
   You do not need to edit this file to update your website text or photos.
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  /* 1. Automatic footer year */
  var yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* 2. Mobile navigation toggle */
  var navToggle = document.getElementById("nav-toggle");
  var siteNav = document.getElementById("site-nav");
  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.textContent = isOpen ? "Close" : "Menu";
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        siteNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.textContent = "Menu";
      });
    });
  }

  /* 3. Showcase category filter buttons */
  var filterButtons = document.querySelectorAll(".filter-btn");
  var showcaseCards = document.querySelectorAll(".showcase-card");

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter");

      filterButtons.forEach(function (btn) {
        btn.classList.toggle("is-active", btn === button);
      });

      showcaseCards.forEach(function (card) {
        var category = card.getAttribute("data-category");
        var shouldShow = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });

  /* 4. Showcase project notes modal */
  var dialog = document.getElementById("project-dialog");
  var dialogTitle = document.getElementById("dialog-title");
  var dialogCategory = document.getElementById("dialog-category");
  var dialogBody = document.getElementById("dialog-body");
  var dialogClose = document.getElementById("dialog-close");
  var dialogDone = document.getElementById("dialog-done");

  if (dialog && typeof dialog.showModal === "function") {
    document.querySelectorAll("[data-modal-title]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        dialogTitle.textContent = trigger.getAttribute("data-modal-title") || "";
        dialogCategory.textContent = trigger.getAttribute("data-modal-category") || "";
        dialogBody.textContent = trigger.getAttribute("data-modal-body") || "";
        dialog.showModal();
      });
    });

    [dialogClose, dialogDone].forEach(function (closeBtn) {
      if (closeBtn) {
        closeBtn.addEventListener("click", function () {
          dialog.close();
        });
      }
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  /* 5. Copy email button */
  var copyBtn = document.getElementById("copy-email-btn");
  var copyStatus = document.getElementById("copy-status");
  if (copyBtn && copyStatus) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "";
      if (!email) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          function () {
            copyStatus.textContent = "Copied " + email + " to your clipboard.";
          },
          function () {
            copyStatus.textContent = "Email address: " + email;
          }
        );
      } else {
        copyStatus.textContent = "Email address: " + email;
      }
    });
  }

  /* 6. Subtle scroll-in animations */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealItems.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }
})();
