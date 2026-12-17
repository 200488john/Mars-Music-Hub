/**
 * Mars Music Hub - shared band switcher
 * Loads the active bands once per page, remembers the selected band in the
 * URL (?band=slug), and exposes small helpers for filters, booking forms,
 * the home roster and the About page detail panel.
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;
  var bands = [];
  var currentSlug = "";
  var loadPromise = null;

  function esc(value) {
    return MC.escapeHTML(value == null ? "" : value);
  }

  function urlBand() {
    try {
      return new URLSearchParams(window.location.search).get("band") || "";
    } catch (e) {
      return "";
    }
  }

  function writeUrl(slug) {
    try {
      var url = new URL(window.location.href);
      if (slug) url.searchParams.set("band", slug);
      else url.searchParams.delete("band");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    } catch (e) {
      // Older browsers: selection still works in memory.
    }
  }

  function find(value) {
    var ref = String(value || "").trim();
    if (!ref) return null;
    for (var i = 0; i < bands.length; i++) {
      if (bands[i].slug === ref || String(bands[i].id) === ref) return bands[i];
    }
    return null;
  }

  function setCurrent(value, options) {
    options = options || {};
    var band = find(value);
    currentSlug = band ? band.slug : "";
    if (options.updateUrl !== false) writeUrl(currentSlug);
    if (options.silent !== true) {
      document.dispatchEvent(new CustomEvent("mars:bandchange", {
        detail: { slug: currentSlug, band: band, value: value }
      }));
    }
    return band;
  }

  function load() {
    if (loadPromise) return loadPromise;
    if (!window.MarsApi || !window.MarsApi.bands) {
      loadPromise = Promise.reject(new Error("The site API could not be loaded."));
      return loadPromise;
    }

    loadPromise = window.MarsApi.bands.list().then(function (data) {
      bands = (data && data.bands) || [];
      var requested = urlBand();
      var selected = find(requested) || bands[0] || null;
      currentSlug = selected ? selected.slug : "";
      return bands;
    }).catch(function (err) {
      loadPromise = null;
      throw err;
    });

    return loadPromise;
  }

  function optionsHTML(includeAll, selected) {
    var html = includeAll ? '<option value="">All bands</option>' : "";
    bands.forEach(function (band) {
      var isSelected = selected === band.slug ? " selected" : "";
      html += '<option value="' + esc(band.slug) + '"' + isSelected + '>' + esc(band.name) + '</option>';
    });
    return html;
  }

  function initSelect(select, options) {
    options = options || {};
    if (!select) return;
    var includeAll = !!options.includeAll;
    var initial = options.value !== undefined
      ? options.value
      : (includeAll && !urlBand() ? "" : (currentSlug || (bands[0] && bands[0].slug) || ""));

    select.innerHTML = optionsHTML(includeAll, initial);
    setCurrent(initial, { silent: true, updateUrl: false });

    select.addEventListener("change", function () {
      var value = select.value || "";
      var band = setCurrent(value, { updateUrl: options.updateUrl !== false });
      if (typeof options.onChange === "function") options.onChange(value, band);
    });
  }

  function bandUrl(page, slug) {
    return page + "?band=" + encodeURIComponent(slug);
  }

  function renderRoster(container, options) {
    options = options || {};
    if (!container) return;

    if (!bands.length) {
      container.innerHTML =
        '<div class="empty-state">' +
          '<p class="empty-state-title">No active bands yet</p>' +
          '<p class="empty-state-text">Add a band from the admin dashboard to fill this roster.</p>' +
        '</div>';
      return;
    }

    var html = "";
    bands.forEach(function (band, index) {
      var isCurrent = currentSlug === band.slug;
      var image = band.image_url
        ? '<img class="band-roster-img" src="' + esc(band.image_url) + '" alt="' + esc(band.name) + '" loading="lazy" decoding="async">'
        : '<span class="band-roster-initial" aria-hidden="true">' + esc((band.name || "?").charAt(0).toUpperCase()) + '</span>';

      html +=
        '<article class="band-roster-row' + (isCurrent ? ' is-current' : '') + '">' +
          '<span class="band-roster-num" aria-hidden="true">' + String(index + 1).padStart(2, "0") + '</span>' +
          '<div class="band-roster-mark">' + image + '</div>' +
          '<div class="band-roster-copy">' +
            '<p class="band-roster-genre">' + esc(band.genre || "Live music") + '</p>' +
            '<h3 class="band-roster-name">' + esc(band.name) + '</h3>' +
            '<p class="band-roster-desc">' + esc(band.short_description || "") + '</p>' +
          '</div>' +
          '<div class="band-roster-links">' +
            '<a href="' + bandUrl("about.html", band.slug) + '">Details</a>' +
            '<a href="' + bandUrl("gigs.html", band.slug) + '">Gigs</a>' +
            '<a class="band-roster-book" href="' + bandUrl("book.html", band.slug) + '">Book ' + esc(band.name.split(" ")[0]) + '</a>' +
          '</div>' +
        '</article>';
    });
    container.innerHTML = html;
  }

  function renderDetail(container, band) {
    if (!container) return;
    if (!band) {
      container.innerHTML =
        '<div class="empty-state">' +
          '<p class="empty-state-title">Band not found</p>' +
          '<p class="empty-state-text">Pick a band from the roster above.</p>' +
        '</div>';
      return;
    }

    var image = band.image_url
      ? '<img src="' + esc(band.image_url) + '" alt="' + esc(band.name) + '" loading="lazy" decoding="async">'
      : '<div class="band-detail-initial" aria-hidden="true">' + esc((band.name || "?").charAt(0).toUpperCase()) + '</div>';

    var socials = "";
    var socialMap = [
      ["instagram_url", "Instagram"],
      ["facebook_url", "Facebook"],
      ["youtube_url", "YouTube"]
    ];
    socialMap.forEach(function (item) {
      if (band[item[0]]) {
        socials += '<a href="' + esc(band[item[0]]) + '" target="_blank" rel="noopener noreferrer">' + esc(item[1]) + '</a>';
      }
    });

    container.innerHTML =
      '<div class="band-detail-card">' +
        '<div class="band-detail-art">' + image + '</div>' +
        '<div class="band-detail-content">' +
          '<p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span><span>' + esc(band.genre || "Live band") + '</span></p>' +
          '<h3 class="band-detail-name">' + esc(band.name) + '</h3>' +
          '<p class="band-detail-short">' + esc(band.short_description || "") + '</p>' +
          '<p class="body-text">' + esc(band.bio || "") + '</p>' +
          '<div class="band-detail-meta">' +
            (band.location ? '<span><strong>Based</strong> ' + esc(band.location) + '</span>' : '') +
            (band.contact_email ? '<span><strong>Bookings</strong> <a href="mailto:' + esc(band.contact_email) + '">' + esc(band.contact_email) + '</a></span>' : '') +
            (band.contact_phone ? '<span><strong>Phone</strong> ' + esc(band.contact_phone) + '</span>' : '') +
          '</div>' +
          (socials ? '<div class="band-detail-socials">' + socials + '</div>' : '') +
          '<div class="band-detail-actions">' +
            '<a class="btn btn-primary btn-small" href="' + bandUrl("book.html", band.slug) + '">Book ' + esc(band.name.split(" ")[0]) + '</a>' +
            '<a class="btn btn-outline btn-small" href="' + bandUrl("gigs.html", band.slug) + '">See their gigs</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function initPublic() {
    if (!document.getElementById("home-band-roster") &&
        !document.getElementById("about-band-roster") &&
        !document.getElementById("band-detail")) {
      return;
    }

    var countEl = document.getElementById("home-band-count");
    load().then(function () {
      if (countEl) countEl.textContent = String(bands.length);
      renderRoster(document.getElementById("home-band-roster"));
      renderRoster(document.getElementById("about-band-roster"));
      renderDetail(document.getElementById("band-detail"), find(currentSlug));
      initSelect(document.getElementById("about-band-select"), {
        includeAll: false,
        onChange: function () {
          renderDetail(document.getElementById("band-detail"), current());
        }
      });
    }).catch(function (err) {
      console.warn("Band roster load error:", err);
      if (countEl) countEl.textContent = "—";
      var msg = '<div class="empty-state empty-state-error"><p class="empty-state-title">Couldn\'t load the lineup</p><p class="empty-state-text">' + esc(err && err.message ? err.message : "Please try again.") + '</p></div>';
      if (document.getElementById("home-band-roster")) document.getElementById("home-band-roster").innerHTML = msg;
      if (document.getElementById("about-band-roster")) document.getElementById("about-band-roster").innerHTML = msg;
    });

    document.addEventListener("mars:bandchange", function (e) {
      renderDetail(document.getElementById("band-detail"), e.detail && e.detail.band ? e.detail.band : find(currentSlug));
      var aboutRoster = document.getElementById("about-band-roster");
      if (aboutRoster) renderRoster(aboutRoster);
    });
  }

  window.MarsBands = {
    load: load,
    all: function () { return bands.slice(); },
    current: function () { return find(currentSlug); },
    currentSlug: function () { return currentSlug; },
    get: find,
    setCurrent: setCurrent,
    initSelect: initSelect,
    renderRoster: renderRoster,
    renderDetail: renderDetail
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPublic);
  } else {
    initPublic();
  }
})();
