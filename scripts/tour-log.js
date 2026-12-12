/**
 * Paul Barnes Jr. — Homepage Section 2: "THE TOUR LOG" Horizontal Scroll Engine
 *
 * Method: Native CSS position: sticky viewport inside a dynamically sized tall
 * scroll runway (.tour-log__runway). Vertical scroll drives horizontal
 * translate3d(X, 0, 0) on .tour-log__track (1:1 ratio, zero scroll-jacking,
 * works natively in Chrome, Safari, and mobile Safari).
 *
 * Progress: The continuous road line fills in deep blue (#2A5C8A) via GPU
 * scaleX(progress) on desktop and scaleY(progress) on mobile.
 *
 * Depth (Desktop >= 1024px only):
 *   - Track moves LEFT at 1.00x
 *   - Huge numerals/labels move LEFT at ~0.95x (slightly slower, same direction)
 *   - Taped photos move LEFT at ~1.025x (slightly quicker, same direction)
 *
 * Mobile (< 1024px) & prefers-reduced-motion: reduce:
 *   - No pinning, no horizontal translateX; vertical stack with vertical road-line
 *     progress fill on mobile (static full line under reduced motion).
 */
(function () {
  "use strict";

  var section = document.getElementById("tour-log");
  if (!section) return;

  var runway = section.querySelector("[data-tour-runway]");
  var viewport = section.querySelector("[data-tour-viewport]");
  var track = section.querySelector("[data-tour-track]");
  var depthNodes = Array.prototype.slice.call(section.querySelectorAll("[data-tour-depth]"));

  if (!runway || !viewport || !track) return;

  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var desktopQuery = window.matchMedia("(min-width: 1024px)");

  var maxTranslateX = 0;
  var viewportWidth = 0;
  var currentP = 0;
  var targetP = 0;
  var rafId = null;

  function isHorizontalActive() {
    return desktopQuery.matches && !reduceMotionQuery.matches;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function resetHorizontalStyles() {
    runway.style.height = "";
    track.style.transform = "";
    for (var i = 0; i < depthNodes.length; i++) {
      depthNodes[i].style.removeProperty("--depth-x");
    }
  }

  function measure() {
    if (!isHorizontalActive()) {
      maxTranslateX = 0;
      resetHorizontalStyles();
      updateMobileProgress();
      return;
    }

    viewportWidth = viewport.clientWidth || window.innerWidth;
    var trackWidth = track.scrollWidth;
    maxTranslateX = Math.max(0, trackWidth - viewportWidth);

    var runwayHeight = Math.round(window.innerHeight + maxTranslateX);
    runway.style.height = runwayHeight + "px";

    targetP = computeProgress();
    currentP = targetP;
    renderHorizontal(currentP);
  }

  function computeProgress() {
    var rect = runway.getBoundingClientRect();
    var scrollable = runway.offsetHeight - window.innerHeight;
    if (scrollable <= 1) return 0;
    return clamp(-rect.top / scrollable, 0, 1);
  }

  function updateMobileProgress() {
    if (reduceMotionQuery.matches) {
      section.style.setProperty("--tour-progress", "1");
      return;
    }
    var rect = section.getBoundingClientRect();
    var vh = window.innerHeight || 844;
    var total = rect.height - vh * 0.45;
    if (total <= 1) {
      section.style.setProperty("--tour-progress", "0");
      return;
    }
    var p = clamp((vh * 0.45 - rect.top) / total, 0, 1);
    section.style.setProperty("--tour-progress", p.toFixed(4));
  }

  function renderHorizontal(p) {
    var tx = p * maxTranslateX;
    track.style.transform = "translate3d(" + (-tx).toFixed(2) + "px, 0, 0)";
    section.style.setProperty("--tour-progress", p.toFixed(4));

    // Subtle same-direction depth: numerals slightly slower LEFT (~0.95x), photos slightly quicker LEFT (~1.025x)
    var halfVw = viewportWidth * 0.5;
    for (var i = 0; i < depthNodes.length; i++) {
      var node = depthNodes[i];
      var parentStop = node.closest("[data-tour-stop]");
      if (!parentStop) continue;

      var stopCenterTrack = parentStop.offsetLeft + parentStop.offsetWidth * 0.5;
      var stopCenterScreen = stopCenterTrack - tx;
      var norm = clamp((stopCenterScreen - halfVw) / viewportWidth, -1.25, 1.25);

      var kind = node.getAttribute("data-tour-depth");
      var dx = kind === "numeral" ? -norm * 64 : norm * 34;
      node.style.setProperty("--depth-x", dx.toFixed(2) + "px");
    }
  }

  function tick() {
    rafId = null;

    if (!isHorizontalActive()) {
      updateMobileProgress();
      return;
    }

    targetP = computeProgress();
    var diff = targetP - currentP;

    if (Math.abs(diff) < 0.0004) {
      currentP = targetP;
      renderHorizontal(currentP);
      return;
    }

    currentP += diff * 0.16;
    renderHorizontal(currentP);
    rafId = window.requestAnimationFrame(tick);
  }

  function requestTick() {
    if (rafId === null) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", measure, { passive: true });

  if (typeof reduceMotionQuery.addEventListener === "function") {
    reduceMotionQuery.addEventListener("change", measure);
  }
  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", measure);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      measure();
      setTimeout(measure, 80);
    });
  }

  measure();
  window.requestAnimationFrame(measure);
})();
