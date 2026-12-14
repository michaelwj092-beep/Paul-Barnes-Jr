/**
 * Paul Barnes Jr. — Shared Sitewide Navigation Overlay Controller (site.js)
 *
 * Opens the full-screen #111111 navigation overlay on [data-menu-open] click,
 * immediately focuses [data-menu-close], traps Tab / Shift+Tab strictly inside
 * the overlay while open, and closes on [data-menu-close] click or Escape key
 * while restoring focus to the MENU button.
 */
(function () {
  "use strict";

  var menuBtn = document.querySelector("[data-menu-open]");
  var overlay = document.getElementById("nav-overlay");
  var closeBtn = overlay ? overlay.querySelector("[data-menu-close]") : null;

  if (!menuBtn || !overlay || !closeBtn) return;

  var focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
  var isOpen = false;

  function getFocusables() {
    return Array.prototype.slice.call(overlay.querySelectorAll(focusableSelector));
  }

  function openMenu() {
    if (isOpen) return;
    isOpen = true;
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    menuBtn.setAttribute("aria-expanded", "true");
    document.documentElement.style.overflow = "hidden";
    window.requestAnimationFrame(function () {
      closeBtn.focus();
    });
  }

  function closeMenu(restoreFocus) {
    if (!isOpen) return;
    isOpen = false;
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    menuBtn.setAttribute("aria-expanded", "false");
    document.documentElement.style.overflow = "";
    if (restoreFocus !== false) {
      menuBtn.focus();
    }
  }

  menuBtn.addEventListener("click", function () {
    if (isOpen) {
      closeMenu(true);
    } else {
      openMenu();
    }
  });

  closeBtn.addEventListener("click", function () {
    closeMenu(true);
  });

  document.addEventListener("keydown", function (e) {
    if (!isOpen) return;

    if (e.key === "Escape" || e.key === "Esc") {
      e.preventDefault();
      closeMenu(true);
      return;
    }

    if (e.key === "Tab") {
      var focusables = getFocusables();
      if (focusables.length === 0) return;

      var first = focusables[0];
      var last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !overlay.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !overlay.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  });
})();
