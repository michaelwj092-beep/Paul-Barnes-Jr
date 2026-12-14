/**
 * Paul Barnes Jr. — Section 3 ("Lights Down") Service Activator
 * Shared navigation overlay logic now lives in scripts/site.js.
 *
 * - Default active on load: "tours" (index 0).
 * - Desktop (>= 1024px): hovering/focusing/clicking any item activates it;
 *   while scrolling through Section 3 (when pointer is not hovering an item),
 *   the item nearest viewport vertical center activates automatically top-to-bottom.
 * - Mobile (< 1024px): item crossing viewport center activates automatically
 *   on scroll (tap also activates).
 */
(function () {
  "use strict";

  var lightsSection = document.getElementById("lights-down");
  if (!lightsSection) return;

  var items = Array.prototype.slice.call(lightsSection.querySelectorAll("[data-service-item]"));
  var slides = Array.prototype.slice.call(lightsSection.querySelectorAll("[data-service-slide]"));
  var desktopQuery = window.matchMedia("(min-width: 1024px)");
  var activeKey = "tours";
  var isHoveringList = false;
  var scrollRaf = null;

  function activateService(key) {
    if (!key || key === activeKey) return;
    activeKey = key;

    for (var i = 0; i < items.length; i++) {
      var isMatch = items[i].getAttribute("data-service-item") === key;
      items[i].classList.toggle("is-active", isMatch);
      var btn = items[i].querySelector(".lights-down__trigger");
      if (btn) {
        btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
      }
    }

    for (var j = 0; j < slides.length; j++) {
      var slideMatch = slides[j].getAttribute("data-service-slide") === key;
      slides[j].classList.toggle("is-active", slideMatch);
      slides[j].setAttribute("aria-hidden", slideMatch ? "false" : "true");
    }
  }

  for (var i = 0; i < items.length; i++) {
    (function (item) {
      var key = item.getAttribute("data-service-item");
      var btn = item.querySelector(".lights-down__trigger");

      item.addEventListener("pointerenter", function (e) {
        if (desktopQuery.matches && e.pointerType !== "touch") {
          isHoveringList = true;
          activateService(key);
        }
      });

      item.addEventListener("mouseenter", function () {
        if (desktopQuery.matches) {
          isHoveringList = true;
          activateService(key);
        }
      });

      if (btn) {
        btn.addEventListener("focus", function () {
          activateService(key);
        });

        btn.addEventListener("click", function () {
          activateService(key);
        });
      }
    })(items[i]);
  }

  var listCol = lightsSection.querySelector(".lights-down__list-col");
  if (listCol) {
    listCol.addEventListener("mouseleave", function () {
      isHoveringList = false;
    });
  }

  function updateActiveByScroll() {
    scrollRaf = null;
    if (desktopQuery.matches && isHoveringList) return;

    var secRect = lightsSection.getBoundingClientRect();
    var vh = window.innerHeight || 900;

    if (secRect.bottom <= 0 || secRect.top >= vh) return;

    if (desktopQuery.matches && secRect.top >= -12 && secRect.top <= 40) {
      activateService("tours");
      return;
    }

    var targetY = vh * 0.5;
    var bestKey = null;
    var bestDist = Infinity;

    for (var k = 0; k < items.length; k++) {
      var rect = items[k].getBoundingClientRect();
      var centerY = rect.top + rect.height * 0.5;
      var dist = Math.abs(centerY - targetY);
      if (dist < bestDist) {
        bestDist = dist;
        bestKey = items[k].getAttribute("data-service-item");
      }
    }

    if (bestKey) {
      activateService(bestKey);
    }
  }

  function onScroll() {
    if (scrollRaf === null) {
      scrollRaf = window.requestAnimationFrame(updateActiveByScroll);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
})();
