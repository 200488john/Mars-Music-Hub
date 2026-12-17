/**
 * Mars Music Hub - Gigs page (PHP API, multi-band)
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;
  var allGigs = [];
  var currentFilter = "upcoming"; // "upcoming" | "all"

  function getElements() {
    return {
      list: document.getElementById("gigs-list"),
      status: document.getElementById("gigs-status"),
      count: document.getElementById("gigs-count"),
      refresh: document.getElementById("refresh-gigs-btn"),
      bandSelect: document.getElementById("gig-band-filter")
    };
  }

  function setLoading() {
    var els = getElements();
    if (els.list) {
      els.list.innerHTML =
        '<div class="gallery-loading">' +
          '<span class="spinner" aria-hidden="true"></span>' +
          '<p>Loading gigs&hellip;</p>' +
        '</div>';
    }
  }

  function renderEmpty(message, sub) {
    var els = getElements();
    if (els.list) {
      els.list.innerHTML =
        '<div class="gallery-empty">' +
          '<div class="gallery-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="48" height="48" fill="none"><rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M16 3v4M8 3v4M3 10h18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>' +
          '<h3>' + MC.escapeHTML(message) + '</h3>' +
          '<p>' + MC.escapeHTML(sub) + '</p>' +
        '</div>';
    }
  }

  function renderError(message) {
    var els = getElements();
    if (els.list) {
      els.list.innerHTML =
        '<div class="empty-state empty-state-error">' +
          '<p class="empty-state-title">Couldn\'t load gigs</p>' +
          '<p class="empty-state-text">' + MC.escapeHTML(message) + '</p>' +
          '<p style="margin-top:14px;"><button type="button" class="btn btn-outline btn-small" id="gigs-retry-btn">Try again</button></p>' +
        '</div>';
      var retry = els.list.querySelector("#gigs-retry-btn");
      if (retry) retry.addEventListener("click", loadGigs);
    }
  }

  function renderGigs() {
    var els = getElements();
    if (!els.list) return;

    var today = MC.todayISO();
    var filtered = allGigs.filter(function (g) {
      if (currentFilter === "upcoming") return String(g.gig_date) >= today;
      return true;
    });

    if (els.count) {
      var label = filtered.length === 1 ? "show" : "shows";
      els.count.textContent = filtered.length + " " + label;
    }

    if (filtered.length === 0) {
      if (currentFilter === "upcoming") {
        renderEmpty("No upcoming gigs yet", "New dates will show up here as soon as they’re announced. Want a band at your venue? Send a booking request.");
      } else {
        renderEmpty("No gigs to show", "There are no gigs in the system yet. Add one from the admin page.");
      }
      return;
    }

    var html = "";
    filtered.forEach(function (gig) {
      var d = MC.formatDateMedium(gig.gig_date);
      var isUpcoming = String(gig.gig_date) >= today;
      var title = MC.escapeHTML(gig.title || "Live Show");
      var venue = MC.escapeHTML(gig.venue || "");
      var city = MC.escapeHTML(gig.city || "");
      var time = MC.formatTime(gig.start_time);
      var location = venue + (city ? (venue ? ", " : "") + city : "");
      var notes = MC.escapeHTML(gig.notes || "");
      var mapUrl = (gig.map_url || "").trim();
      var ticketUrl = (gig.ticket_url || "").trim();
      var bandName = MC.escapeHTML(gig.band_name || "Band");
      var bandSlug = String(gig.band_slug || "");
      var bandHref = bandSlug ? "gigs.html?band=" + encodeURIComponent(bandSlug) : "about.html";

      var details = "";
      if (location) {
        details += '<span class="gig-detail">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M12 22s7-5.4 7-11.2A7 7 0 1 0 5 10.8C5 16.6 12 22 12 22Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.7" stroke="currentColor" stroke-width="1.7"/></svg>' +
          '<span>' + location + '</span>' +
        '</span>';
      }
      if (time) {
        details += '<span class="gig-detail">' +
          '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
          '<span>' + MC.escapeHTML(time) + '</span>' +
        '</span>';
      }
      details += '<span class="gig-detail">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M16 3v4M8 3v4M3 10h18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
        '<span>' + MC.escapeHTML(MC.formatDateLong(gig.gig_date)) + '</span>' +
      '</span>';

      var actions = "";
      if (mapUrl && /^https?:\/\//i.test(mapUrl)) {
        actions += '<a class="map-link" href="' + MC.escapeHTML(mapUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><path d="M12 22s7-5.4 7-11.2A7 7 0 1 0 5 10.8C5 16.6 12 22 12 22Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.7" stroke="currentColor" stroke-width="1.7"/></svg>' +
          '<span>View map</span>' +
        '</a>';
      }
      if (ticketUrl && /^https?:\/\//i.test(ticketUrl)) {
        actions += '<a class="map-link" href="' + MC.escapeHTML(ticketUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><path d="M15 5l-1.4 1.4L16.2 9H9a3 3 0 1 0 0 6h1v-2H9a1 1 0 1 1 0-2h7.2l-2.6 2.6L15 15l5-5-5-5Z" fill="currentColor"/></svg>' +
          '<span>Tickets / Info</span>' +
        '</a>';
      }

      html +=
        '<article class="gig-card">' +
          '<div class="gig-date-block" aria-hidden="true">' +
            '<span class="gig-month">' + MC.escapeHTML(d.month) + '</span>' +
            '<span class="gig-day">' + MC.escapeHTML(d.day) + '</span>' +
            '<span class="gig-year">' + MC.escapeHTML(d.year) + '</span>' +
          '</div>' +
          '<div class="gig-body">' +
            '<div class="gig-meta-top">' +
              '<span class="gig-badge ' + (isUpcoming ? 'gig-badge-upcoming' : 'gig-badge-past') + '">' + (isUpcoming ? 'Upcoming' : 'Past show') + '</span>' +
              '<a class="gig-band-tag" href="' + bandHref + '">' + bandName + '</a>' +
              '<span class="gig-weekday">' + MC.escapeHTML(d.weekday) + '</span>' +
            '</div>' +
            '<h3 class="gig-title">' + title + '</h3>' +
            '<div class="gig-details">' + details + '</div>' +
            (notes ? '<p class="gig-notes">' + notes + '</p>' : '') +
          '</div>' +
          '<div class="gig-actions">' + actions + '</div>' +
        '</article>';
    });

    els.list.innerHTML = html;
  }

  async function loadGigs() {
    var els = getElements();
    if (!els.list) return;

    setLoading();
    MC.setStatusMessage(els.status, "", false);

    if (!window.MarsApi || !window.MarsBands) {
      renderError("The site API could not be loaded. Make sure js/api.js and js/bands.js are included.");
      if (els.count) els.count.textContent = "";
      return;
    }

    try {
      await window.MarsBands.load();
      var bandSlug = window.MarsBands.currentSlug();
      var data = await window.MarsApi.gigs.list(bandSlug);
      var rows = data.gigs || [];

      // Upcoming first (soonest), then past shows (most recent).
      var today = MC.todayISO();
      var upcoming = rows.filter(function (g) { return String(g.gig_date) >= today; });
      var past = rows.filter(function (g) { return String(g.gig_date) < today; }).reverse();
      allGigs = upcoming.concat(past);

      renderGigs();
    } catch (err) {
      console.error("Gigs load error:", err);
      renderError(err && err.message ? err.message : "Please check your connection and try again.");
      if (els.count) els.count.textContent = "";
    }
  }

  function initFilters() {
    var tabs = document.querySelectorAll("[data-filter]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var value = tab.getAttribute("data-filter");
        if (!value) return;
        currentFilter = value;
        tabs.forEach(function (t) {
          var isActive = t.getAttribute("data-filter") === currentFilter;
          t.classList.toggle("active", isActive);
          t.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
        renderGigs();
      });
    });
  }

  function init() {
    var els = getElements();
    if (!els.list) return; // not on gigs page
    initFilters();
    if (els.refresh) {
      els.refresh.addEventListener("click", function () { loadGigs(); });
    }
    loadGigs();
    if (els.bandSelect && window.MarsBands) {
      window.MarsBands.load().then(function () {
        window.MarsBands.initSelect(els.bandSelect, {
          includeAll: true,
          onChange: function () { loadGigs(); }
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
