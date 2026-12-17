/**
 * Mars Music Hub - Gallery & Music page (PHP API, multi-band)
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;
  var allPhotos = [];
  var currentFilter = "all";

  function getElements() {
    return {
      list: document.getElementById("gallery-grid"),
      status: document.getElementById("gallery-status"),
      count: document.getElementById("gallery-count"),
      refresh: document.getElementById("refresh-gallery-btn"),
      bandSelect: document.getElementById("gallery-band-filter")
    };
  }

  function renderLoading() {
    var list = getElements().list;
    if (!list) return;
    list.innerHTML =
      '<div class="gallery-loading">' +
        '<span class="spinner" aria-hidden="true"></span>' +
        '<p>Loading photos&hellip;</p>' +
      '</div>';
  }

  function renderError(message) {
    var els = getElements();
    if (!els.list) return;
    els.list.innerHTML =
      '<div class="empty-state empty-state-error">' +
        '<p class="empty-state-title">Couldn’t load the gallery</p>' +
        '<p class="empty-state-text">' + MC.escapeHTML(message) + '</p>' +
        '<p style="margin-top:14px;"><button type="button" class="btn btn-outline btn-small" id="gallery-retry-btn">Try again</button></p>' +
      '</div>';
    var retry = els.list.querySelector("#gallery-retry-btn");
    if (retry) retry.addEventListener("click", loadGallery);
  }

  function openLightbox(photo) {
    var existing = document.getElementById("mmh-lightbox");
    if (existing) existing.remove();

    var box = document.createElement("div");
    box.id = "mmh-lightbox";
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Photo viewer");
    box.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="Close photo">&times;</button>' +
      '<figure>' +
        '<img src="' + MC.escapeHTML(photo.url) + '" alt="' + MC.escapeHTML(photo.caption || "Band photo") + '">' +
        (photo.caption ? '<figcaption>' + MC.escapeHTML(photo.caption) + '</figcaption>' : '') +
      '</figure>';
    document.body.appendChild(box);

    function close() {
      if (document.body.contains(box)) document.body.removeChild(box);
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("lightbox-close")) close(); });
    document.addEventListener("keydown", onKey);
    var closeBtn = box.querySelector(".lightbox-close");
    if (closeBtn) closeBtn.focus();
  }

  function render() {
    var els = getElements();
    if (!els.list) return;

    var photos = currentFilter === "all"
      ? allPhotos
      : allPhotos.filter(function (p) { return String(p.band_id) === String(currentFilter); });

    if (els.count) {
      var label = photos.length === 1 ? "photo" : "photos";
      els.count.textContent = photos.length + " " + label;
    }

    if (!photos.length) {
      els.list.innerHTML =
        '<div class="gallery-empty">' +
          '<div class="gallery-empty-icon" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" width="48" height="48" fill="none"><rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><circle cx="8.5" cy="9.5" r="1.8" stroke="currentColor" stroke-width="1.5"/><path d="M21 16l-5-5-5 5-3-3-5 5" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>' +
          '</div>' +
          '<h3>No photos here yet</h3>' +
          '<p>Upload show photos from the admin page and they will appear in this gallery.</p>' +
        '</div>';
      return;
    }

    var html = "";
    photos.forEach(function (photo) {
      var url = MC.escapeHTML(photo.url);
      var caption = MC.escapeHTML(photo.caption || "");
      var band = MC.escapeHTML(photo.band_name || "");
      html +=
        '<button type="button" class="gallery-item" data-url="' + url + '" data-caption="' + caption + '" aria-label="View photo: ' + (caption || band) + '">' +
          '<img src="' + url + '" alt="' + (caption || (band + " live show photo")) + '" loading="lazy" decoding="async">' +
          '<span class="gallery-item-caption">' +
            '<strong>' + (caption || "Live at the hub") + '</strong>' +
            (band ? '<small>' + band + '</small>' : '') +
          '</span>' +
        '</button>';
    });
    els.list.innerHTML = html;

    Array.prototype.forEach.call(els.list.querySelectorAll("[data-url]"), function (button) {
      button.addEventListener("click", function () {
        openLightbox({
          url: button.getAttribute("data-url") || "",
          caption: button.getAttribute("data-caption") || ""
        });
      });
    });
  }

  async function loadGallery() {
    var els = getElements();
    if (!els.list) return;
    renderLoading();
    MC.setStatusMessage(els.status, "", false);

    if (!window.MarsApi || !window.MarsBands) {
      renderError("The site API could not be loaded. Make sure js/api.js and js/bands.js are included.");
      if (els.count) els.count.textContent = "";
      return;
    }

    try {
      await window.MarsBands.load();
      var data = await window.MarsApi.gallery.list(window.MarsBands.currentSlug());
      allPhotos = (data && data.photos) || [];
      currentFilter = "all";
      render();
    } catch (err) {
      console.error("Gallery load error:", err);
      renderError(err && err.message ? err.message : "Please check your connection and try again.");
      if (els.count) els.count.textContent = "";
    }
  }

  // ---------- Built-in demo audio (no external file) ----------
  function buildDemoWavDataUrl() {
    var sampleRate = 22050;
    var duration = 6;
    var numSamples = sampleRate * duration;
    var buffer = new ArrayBuffer(44 + numSamples * 2);
    var view = new DataView(buffer);

    function writeString(offset, str) {
      for (var i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    }
    writeString(0, "RIFF");
    view.setUint32(4, 36 + numSamples * 2, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, numSamples * 2, true);

    var bpm = 110;
    var beatDur = 60 / bpm;
    var notes = [55, 55, 73.42, 55, 82.41, 73.42, 55, 65.41];
    for (var i = 0; i < numSamples; i++) {
      var t = i / sampleRate;
      var beat = t / beatDur;
      var beatIndex = Math.floor(beat % 8);
      var beatPhase = beat % 1;
      var freq = notes[beatIndex];
      var bass = Math.sin(2 * Math.PI * freq * t) * 0.45;
      bass += Math.sin(2 * Math.PI * freq * 2 * t) * 0.12;
      bass *= Math.exp(-beatPhase * 4.5);
      var kick = 0;
      var kickPhase = beat % 4;
      if (kickPhase < 0.18) {
        var kf = 70 - kickPhase * 180;
        kick = Math.sin(2 * Math.PI * kf * t) * Math.exp(-kickPhase * 22) * 0.7;
      }
      var snare = 0;
      var snarePhase = (beat + 2) % 4;
      if (snarePhase < 0.12) snare = (Math.random() * 2 - 1) * Math.exp(-snarePhase * 35) * 0.18;
      var hat = 0;
      var hatPhase = (beat * 2) % 1;
      if (hatPhase < 0.03) hat = (Math.random() * 2 - 1) * Math.exp(-hatPhase * 120) * 0.06;
      var sample = Math.max(-1, Math.min(1, (bass + kick + snare + hat) * 0.9));
      var intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
      view.setInt16(44 + i * 2, intSample, true);
    }
    var bytes = new Uint8Array(buffer);
    var binary = "";
    for (var j = 0; j < bytes.length; j += 0x8000) {
      binary += String.fromCharCode.apply(null, bytes.subarray(j, j + 0x8000));
    }
    return "data:audio/wav;base64," + btoa(binary);
  }

  function initDemoAudio() {
    var audio = document.getElementById("demo-audio");
    if (!audio) return;
    try {
      audio.src = buildDemoWavDataUrl();
    } catch (e) {
      console.warn("Demo audio could not be generated:", e);
      var wrap = audio.closest(".audio-player-wrap");
      if (wrap) {
        var note = wrap.querySelector(".audio-note");
        if (note) note.textContent = "Audio demo is unavailable in this browser.";
      }
    }
  }

  function init() {
    var els = getElements();
    if (!els.list) return;
    initDemoAudio();
    if (els.refresh) {
      els.refresh.addEventListener("click", loadGallery);
    }
    loadGallery();
    if (els.bandSelect && window.MarsBands) {
      window.MarsBands.load().then(function () {
        window.MarsBands.initSelect(els.bandSelect, {
          includeAll: true,
          onChange: function () { loadGallery(); }
        });
      }).catch(function (err) {
        console.warn("Band filter could not load:", err);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
