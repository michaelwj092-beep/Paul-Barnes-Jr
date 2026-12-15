/**
 * Paul Barnes Jr. — Portfolio Page Interactions (portfolio.js)
 *
 * 1. Jump links smooth scroll with exact 96px top offset (honors prefers-reduced-motion).
 * 2. Desktop horizontal carousel arrow buttons (Watch & Photos) scrolling one card per click.
 * 3. Watch click-to-load inline players (youtube-nocookie.com & self-hosted Louder Than Life MP4):
 *    - Zero iframes and zero MP4 bytes loaded before click
 *    - Only ONE video plays at a time (starting a new card stops & resets any previous active card)
 */
(function () {
  "use strict";

  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------------
     1. JUMP LINKS SMOOTH SCROLL (96px header clearance offset)
     ------------------------------------------------------------------------ */
  var jumpLinks = Array.prototype.slice.call(
    document.querySelectorAll("[data-jump-link]")
  );

  jumpLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      var targetId = link.getAttribute("href");
      if (!targetId || targetId.charAt(0) !== "#") return;
      var target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      var targetTop = Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - 96);
      window.scrollTo({
        top: targetTop,
        behavior: reduceMotionQuery.matches ? "auto" : "smooth"
      });
    });
  });

  /* ------------------------------------------------------------------------
     2. DESKTOP HORIZONTAL CAROUSEL ARROWS (1 card per click)
     ------------------------------------------------------------------------ */
  function scrollTrackByOneCard(trackId, direction) {
    var track = document.getElementById(trackId);
    if (!track) return;

    var cards = Array.prototype.slice.call(track.children);
    if (!cards.length) return;

    var cs = window.getComputedStyle(track);
    var gap = parseFloat(cs.columnGap || cs.gap || "24") || 24;

    // Pick the card nearest the current scrollLeft to step cleanly by one card
    var currentScroll = track.scrollLeft;
    var step = cards[0].getBoundingClientRect().width + gap;

    for (var i = 0; i < cards.length; i++) {
      var cardLeft = cards[i].offsetLeft - track.offsetLeft;
      if (direction > 0 && cardLeft > currentScroll + 8) {
        track.scrollTo({
          left: cardLeft,
          behavior: reduceMotionQuery.matches ? "auto" : "smooth"
        });
        return;
      }
    }

    if (direction < 0) {
      for (var j = cards.length - 1; j >= 0; j--) {
        var prevLeft = cards[j].offsetLeft - track.offsetLeft;
        if (prevLeft < currentScroll - 8) {
          track.scrollTo({
            left: prevLeft,
            behavior: reduceMotionQuery.matches ? "auto" : "smooth"
          });
          return;
        }
      }
    }

    track.scrollBy({
      left: direction * step,
      behavior: reduceMotionQuery.matches ? "auto" : "smooth"
    });
  }

  Array.prototype.slice.call(document.querySelectorAll("[data-carousel-prev]")).forEach(function (btn) {
    btn.addEventListener("click", function () {
      scrollTrackByOneCard(btn.getAttribute("data-carousel-prev"), -1);
    });
  });

  Array.prototype.slice.call(document.querySelectorAll("[data-carousel-next]")).forEach(function (btn) {
    btn.addEventListener("click", function () {
      scrollTrackByOneCard(btn.getAttribute("data-carousel-next"), 1);
    });
  });

  /* ------------------------------------------------------------------------
     3. WATCH CLICK-TO-LOAD INLINE VIDEO PLAYERS (SINGLE ACTIVE VIDEO ONLY)
     ------------------------------------------------------------------------ */
  var watchContainers = Array.prototype.slice.call(
    document.querySelectorAll("[data-watch-player]")
  );

  // Store initial poster + play button HTML on each card so stopping resets it cleanly
  var initialMarkup = new WeakMap();
  watchContainers.forEach(function (box) {
    initialMarkup.set(box, box.innerHTML);
  });

  function stopCard(box) {
    if (!box.classList.contains("is-playing")) return;
    var existingVideo = box.querySelector("video");
    if (existingVideo) {
      try {
        existingVideo.pause();
        existingVideo.removeAttribute("src");
        existingVideo.load();
      } catch (e) {}
    }
    box.classList.remove("is-playing");
    var original = initialMarkup.get(box);
    if (typeof original === "string") {
      box.innerHTML = original;
      bindPlayButton(box);
    }
  }

  function stopAllExcept(activeBox) {
    watchContainers.forEach(function (box) {
      if (box !== activeBox) {
        stopCard(box);
      }
    });
  }

  function startCard(box) {
    if (box.classList.contains("is-playing")) return;

    stopAllExcept(box);
    box.classList.add("is-playing");

    var type = box.getAttribute("data-watch-player");
    var title = box.getAttribute("data-video-title") || "Performance video";

    if (type === "youtube") {
      var videoId = box.getAttribute("data-youtube-id");
      if (!videoId) return;

      var iframe = document.createElement("iframe");
      iframe.className = "watch-card__iframe";
      iframe.src =
        "https://www.youtube-nocookie.com/embed/" +
        encodeURIComponent(videoId) +
        "?autoplay=1&rel=0";
      iframe.title = title;
      iframe.setAttribute(
        "allow",
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      );
      iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      iframe.allowFullscreen = true;

      box.innerHTML = "";
      box.appendChild(iframe);
      iframe.focus();
      return;
    }

    if (type === "local") {
      var src = box.getAttribute("data-video-src");
      var poster = box.getAttribute("data-video-poster");
      if (!src) return;

      var video = document.createElement("video");
      video.className = "watch-card__video";
      video.controls = true;
      video.playsInline = true;
      video.muted = false;
      video.preload = "auto";
      if (poster) video.poster = poster;
      video.setAttribute("aria-label", title);

      var source = document.createElement("source");
      source.src = src;
      source.type = "video/mp4";
      video.appendChild(source);

      box.innerHTML = "";
      box.appendChild(video);

      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          /* Native controls remain immediately playable if autoplay with sound is blocked */
        });
      }
      video.focus();
    }
  }

  function bindPlayButton(box) {
    var playBtn = box.querySelector("[data-watch-play]");
    if (!playBtn) return;
    playBtn.addEventListener("click", function () {
      startCard(box);
    });
  }

  watchContainers.forEach(bindPlayButton);
})();
