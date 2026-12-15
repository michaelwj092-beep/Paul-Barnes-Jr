/**
 * Paul Barnes Jr. — Unified One-Construct Scroll Engine + Pixel-Exact Letter Clip Sync
 *
 * All hero elements scroll UP together with the page (zero opposing motion),
 * using small, close upward velocity differentials + light exponential damping:
 *
 *   Effective upward speed on screen (slowest -> quickest, Desktop >= 1024px):
 *     1. Name ("PAUL", "BARNES", "JR."):   1.00x  (translateY:  0.00 * s)  [slowest]
 *     2. Vertical Tagline:                 1.03x  (translateY: -0.03 * s)
 *     3. Paul Cut-Out + "Book Paul" CTA:   1.06x  (translateY: -0.06 * s)  [locked together]
 *     4. Block C (spotlight):              1.10x  (translateY: -0.10 * s)
 *     5. Block A (crowd):                  1.14x  (translateY: -0.14 * s)  [quickest]
 *
 *   Mobile (< 1024px): 70% of desktop differentials (still 100% same upward direction).
 *
 * Light smoothing (lerp = 0.16) keeps motion connected and settles cleanly to idle when
 * within 0.08px of target. syncLetterClip() runs on every damped frame so Layer 3
 * inverted photo copies remain pixel-locked to PAUL and BARNES.
 * Strictly honors prefers-reduced-motion: reduce (0px transforms, no easing).
 */
(function () {
  "use strict";

  var hero = document.getElementById("hero-section");
  var header = document.getElementById("site-header");
  var headerBrand = header ? header.querySelector(".site-brand") : null;
  var headerMenu = header ? header.querySelector(".site-menu-btn") : null;
  var headerRole = header ? header.querySelector(".site-header__role") : null;
  var taglineEl = document.querySelector("[data-scroll-tagline]");
  var root = document.documentElement;
  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  var clipSources = [
    {
      el: document.querySelector('[data-clip-source="paul"]'),
      probe: document.querySelector('[data-clip-source="paul"] .hero__baseline-probe'),
      svgText: document.getElementById("clip-text-paul")
    },
    {
      el: document.querySelector('[data-clip-source="barnes"]'),
      probe: document.querySelector('[data-clip-source="barnes"] .hero__baseline-probe'),
      svgText: document.getElementById("clip-text-barnes")
    }
  ];

  var rafId = null;
  var currentS = 0;
  var targetS = 0;

  function setTransforms(typeY, aY, bY, cY, taglineY, ctaY) {
    root.style.setProperty("--scroll-type-y", typeY.toFixed(2) + "px");
    root.style.setProperty("--scroll-photo-a-y", aY.toFixed(2) + "px");
    root.style.setProperty("--scroll-photo-b-y", bY.toFixed(2) + "px");
    root.style.setProperty("--scroll-photo-c-y", cY.toFixed(2) + "px");
    root.style.setProperty("--scroll-tagline-y", taglineY.toFixed(2) + "px");
    root.style.setProperty("--scroll-cta-y", ctaY.toFixed(2) + "px");
  }

  function syncLetterClip() {
    if (!hero) return;
    var hRect = hero.getBoundingClientRect();

    for (var i = 0; i < clipSources.length; i++) {
      var item = clipSources[i];
      if (!item.el || !item.probe || !item.svgText) continue;

      var rRect = item.el.getBoundingClientRect();
      var pRect = item.probe.getBoundingClientRect();
      var cs = window.getComputedStyle(item.el);

      var x = rRect.left - hRect.left;
      var y = pRect.top - hRect.top;

      item.svgText.setAttribute("x", x.toFixed(2));
      item.svgText.setAttribute("y", y.toFixed(2));
      item.svgText.style.fontSize = cs.fontSize;
      item.svgText.style.letterSpacing = cs.letterSpacing;
      item.svgText.style.fontWeight = cs.fontWeight;
      item.svgText.style.fontFamily = cs.fontFamily;
    }
  }

  function getClampedScroll() {
    var scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
    var heroHeight = hero ? hero.offsetHeight : 860;
    return Math.min(scrollY, heroHeight + 120);
  }

  function getHeaderBottom() {
    var bottom = 0;
    var els = [headerBrand, headerMenu, headerRole];
    for (var i = 0; i < els.length; i++) {
      if (!els[i]) continue;
      var rect = els[i].getBoundingClientRect();
      if (rect.height > 0 && rect.bottom > bottom) {
        bottom = rect.bottom;
      }
    }
    return bottom;
  }

  function syncTaglineHeaderClearance() {
    if (!taglineEl) return;
    var headerBottom = getHeaderBottom();
    if (headerBottom <= 0) return;

    var taglineTop = taglineEl.getBoundingClientRect().top;
    var minSafeTop = headerBottom + 24;

    if (reduceMotionQuery.matches) {
      taglineEl.style.opacity = taglineTop <= minSafeTop ? "0" : "1";
      return;
    }

    var fadeZone = 24;
    if (taglineTop <= minSafeTop) {
      taglineEl.style.opacity = "0";
    } else if (taglineTop < minSafeTop + fadeZone) {
      var ratio = (taglineTop - minSafeTop) / fadeZone;
      taglineEl.style.opacity = ratio.toFixed(3);
    } else {
      taglineEl.style.opacity = "1";
    }
  }

  function syncHeaderRoleFade() {
    if (!headerRole) return;
    var scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
    var vh = window.innerHeight || 900;
    var start = vh * 0.6;
    var end = vh;
    var opacity;

    if (scrollY <= start) {
      opacity = 1;
    } else if (scrollY >= end) {
      opacity = 0;
    } else {
      opacity = 1 - (scrollY - start) / (end - start);
    }

    headerRole.style.opacity = opacity.toFixed(3);
    headerRole.style.pointerEvents = opacity <= 0.001 ? "none" : "";
  }

  function applyScrollValue(s) {
    var scale = window.innerWidth >= 1024 ? 1.0 : 0.7;

    // Unified upward motion (slowest -> quickest: Name -> Tagline -> Paul+CTA -> Block C -> Block A)
    var typeY = 0;
    var taglineY = s * -0.03 * scale;
    var paulY = s * -0.06 * scale;
    var ctaY = paulY; // Locked strictly to Paul's drumstick tips
    var photoCY = s * -0.10 * scale;
    var photoAY = s * -0.14 * scale;

    setTransforms(typeY, photoAY, paulY, photoCY, taglineY, ctaY);
    syncLetterClip();
    syncTaglineHeaderClearance();
    syncHeaderRoleFade();
  }

  function tick() {
    rafId = null;

    if (reduceMotionQuery.matches) {
      currentS = 0;
      targetS = 0;
      setTransforms(0, 0, 0, 0, 0, 0);
      syncLetterClip();
      syncTaglineHeaderClearance();
      syncHeaderRoleFade();
      return;
    }

    targetS = getClampedScroll();
    var diff = targetS - currentS;

    if (Math.abs(diff) < 0.08) {
      currentS = targetS;
      applyScrollValue(currentS);
      return;
    }

    // Light exponential smoothing so all elements glide together as one connected construct
    currentS += diff * 0.16;
    applyScrollValue(currentS);
    rafId = window.requestAnimationFrame(tick);
  }

  function requestTick() {
    syncHeaderRoleFade();
    if (rafId === null) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function snapAndSync() {
    if (reduceMotionQuery.matches) {
      currentS = 0;
      targetS = 0;
      setTransforms(0, 0, 0, 0, 0, 0);
      syncLetterClip();
      syncTaglineHeaderClearance();
      syncHeaderRoleFade();
      return;
    }
    targetS = getClampedScroll();
    currentS = targetS;
    applyScrollValue(currentS);
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", snapAndSync, { passive: true });

  if (typeof reduceMotionQuery.addEventListener === "function") {
    reduceMotionQuery.addEventListener("change", snapAndSync);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      snapAndSync();
      setTimeout(snapAndSync, 60);
    });
  }

  snapAndSync();
  window.requestAnimationFrame(snapAndSync);
})();
