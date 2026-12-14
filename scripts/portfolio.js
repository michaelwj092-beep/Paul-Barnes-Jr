/**
 * Paul Barnes Jr. — Portfolio Page Interactions (portfolio.js)
 *
 * 1. Desktop Setlist hover/focus photo reveal (250ms fade, photo only).
 * 2. Smooth anchor scrolling for setlist & "Back to setlist" links
 *    (respects prefers-reduced-motion: reduce).
 * 3. Click-to-load video player for Louder Than Life vertical clip:
 *    zero MP4 bytes requested before click; loads and plays on click
 *    with native controls, starting muted + explicit unmute/mute toggle.
 */
(function () {
  "use strict";

  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------------
     1. DESKTOP SETLIST HOVER / FOCUS PHOTO REVEAL
     ------------------------------------------------------------------------ */
  var setlistLinks = Array.prototype.slice.call(
    document.querySelectorAll("[data-setlist-genre]")
  );
  var previewFrames = Array.prototype.slice.call(
    document.querySelectorAll("[data-preview-genre]")
  );

  function showPreview(genre) {
    previewFrames.forEach(function (frame) {
      var match = frame.getAttribute("data-preview-genre") === genre;
      frame.classList.toggle("is-visible", match);
    });
  }

  function clearPreview() {
    previewFrames.forEach(function (frame) {
      frame.classList.remove("is-visible");
    });
  }

  if (setlistLinks.length && previewFrames.length) {
    setlistLinks.forEach(function (link) {
      var genre = link.getAttribute("data-setlist-genre");

      link.addEventListener("mouseenter", function () {
        showPreview(genre);
      });

      link.addEventListener("focus", function () {
        showPreview(genre);
      });

      link.addEventListener("mouseleave", clearPreview);
      link.addEventListener("blur", clearPreview);
    });
  }

  /* ------------------------------------------------------------------------
     2. SMOOTH SCROLL FOR SETLIST & BACK-TO-SETLIST ANCHOR LINKS
     ------------------------------------------------------------------------ */
  var anchorLinks = Array.prototype.slice.call(
    document.querySelectorAll('a[href^="#act-"], a[href="#setlist"]')
  );

  anchorLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      var targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;
      var target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotionQuery.matches ? "auto" : "smooth",
        block: "start"
      });
    });
  });

  /* ------------------------------------------------------------------------
     3. CLICK-TO-LOAD VERTICAL VIDEO PLAYER (STARTS MUTED + UNMUTE CONTROL)
     ------------------------------------------------------------------------ */
  var videoCards = Array.prototype.slice.call(
    document.querySelectorAll("[data-video-player]")
  );

  videoCards.forEach(function (card) {
    var playBtn = card.querySelector("[data-video-play]");
    if (!playBtn) return;

    playBtn.addEventListener("click", function () {
      if (card.classList.contains("is-playing")) return;

      var src = card.getAttribute("data-video-src");
      var poster = card.getAttribute("data-video-poster");
      var title = card.getAttribute("data-video-title") || "Performance video";
      if (!src) return;

      card.classList.add("is-playing");

      var video = document.createElement("video");
      video.className = "video-card__video";
      video.controls = true;
      video.playsInline = true;
      video.muted = true;
      video.defaultMuted = true;
      video.preload = "auto";
      if (poster) video.poster = poster;
      video.setAttribute("aria-label", title);

      var source = document.createElement("source");
      source.src = src;
      source.type = "video/mp4";
      video.appendChild(source);

      var muteBtn = document.createElement("button");
      muteBtn.type = "button";
      muteBtn.className = "video-card__mute-btn";
      muteBtn.setAttribute("aria-pressed", "false");
      muteBtn.textContent = "Unmute";

      function syncMuteLabel() {
        var unmuted = !video.muted && video.volume > 0;
        muteBtn.textContent = unmuted ? "Mute" : "Unmute";
        muteBtn.setAttribute("aria-pressed", unmuted ? "true" : "false");
      }

      muteBtn.addEventListener("click", function () {
        video.muted = !video.muted;
        if (!video.muted && video.volume === 0) {
          video.volume = 1;
        }
        syncMuteLabel();
      });

      video.addEventListener("volumechange", syncMuteLabel);

      card.innerHTML = "";
      card.appendChild(video);
      card.appendChild(muteBtn);

      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {
          /* Native controls remain immediately playable if autoplay is blocked */
        });
      }

      muteBtn.focus();
    });
  });
})();
