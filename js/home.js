/**
 * Mars Music Hub - Home page
 * Renders the next upcoming gig (band-aware) into #home-next-gig.
 * The band roster itself is rendered by js/bands.js.
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;

  function container() {
    return document.getElementById("home-next-gig");
  }

  function renderNotConfigured(el) {
    el.innerHTML =
      '<div class="next-show-empty">' +
        '<div>' +
          '<p class="next-show-empty-title">Gigs coming soon</p>' +
          '<p class="next-show-empty-text">Start WAMPServer and open this site from <code>http://localhost/</code> to show your upcoming gigs here.</p>' +
        '</div>' +
        '<a class="btn btn-outline" href="gigs.html">View gigs page</a>' +
      '</div>';
  }

  function renderNoGigs(el, band) {
    var who = band ? " for " + MC.escapeHTML(band.name) : "";
    el.innerHTML =
      '<div class="next-show-empty">' +
        '<div>' +
          '<p class="next-show-empty-title">No upcoming shows yet' + who + '</p>' +
          '<p class="next-show-empty-text">We\'re cooking up the next date. Check back soon, or bring the band to your own event.</p>' +
        '</div>' +
        '<a class="btn btn-primary" href="book.html">Book a Band</a>' +
      '</div>';
  }

  function renderError(el, message) {
    el.innerHTML =
      '<div class="next-show-empty empty-state-error">' +
        '<div>' +
          '<p class="next-show-empty-title">Couldn\'t load the next show</p>' +
          '<p class="next-show-empty-text">' + MC.escapeHTML(message) + '</p>' +
        '</div>' +
        '<button type="button" class="btn btn-outline" id="home-retry-gig">Try again</button>' +
      '</div>';
    var retry = el.querySelector("#home-retry-gig");
    if (retry) retry.addEventListener("click", loadNextGig);
  }

  function renderGig(el, gig) {
    var d = MC.formatDateMedium(gig.gig_date);
    var title = MC.escapeHTML(gig.title || "Live Show");
    var venue = MC.escapeHTML(gig.venue || "");
    var city = MC.escapeHTML(gig.city || "");
    var time = MC.formatTime(gig.start_time);
    var location = venue + (city ? (venue ? ", " : "") + city : "");
    var mapUrl = (gig.map_url || "").trim();
    var bandName = MC.escapeHTML(gig.band_name || "Mars Music Hub");
    var bandSlug = String(gig.band_slug || "");
    var bandLink = bandSlug ? "gigs.html?band=" + encodeURIComponent(bandSlug) : "gigs.html";

    var detailsHTML = "";
    if (location) {
      detailsHTML += '<span class="gig-detail">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M12 22s7-5.4 7-11.2A7 7 0 1 0 5 10.8C5 16.6 12 22 12 22Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.7" stroke="currentColor" stroke-width="1.7"/></svg>' +
        '<span>' + location + '</span>' +
      '</span>';
    }
    detailsHTML += '<span class="gig-detail">' +
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M16 3v4M8 3v4M3 10h18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
      '<span>' + MC.escapeHTML(MC.formatDateLong(gig.gig_date)) + '</span>' +
    '</span>';
    if (time) {
      detailsHTML += '<span class="gig-detail">' +
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
        '<span>' + MC.escapeHTML(time) + '</span>' +
      '</span>';
    }

    var mapBtn = "";
    if (mapUrl && /^https?:\/\//i.test(mapUrl)) {
      mapBtn = '<a class="map-link" href="' + MC.escapeHTML(mapUrl) + '" target="_blank" rel="noopener noreferrer">' +
        '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" aria-hidden="true"><path d="M12 22s7-5.4 7-11.2A7 7 0 1 0 5 10.8C5 16.6 12 22 12 22Z" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="10" r="2.7" stroke="currentColor" stroke-width="1.7"/></svg>' +
        '<span>View map</span>' +
      '</a>';
    }

    el.innerHTML =
      '<article class="next-show-card">' +
        '<div class="next-show-date" aria-hidden="true">' +
          '<span class="next-show-month">' + MC.escapeHTML(d.month) + '</span>' +
          '<span class="next-show-day">' + MC.escapeHTML(d.day) + '</span>' +
          '<span class="next-show-weekday">' + MC.escapeHTML(d.weekday) + '</span>' +
        '</div>' +
        '<div class="next-show-body">' +
          '<p class="next-show-label">Next up <span class="gig-band-tag"><a href="' + bandLink + '">' + bandName + '</a></span></p>' +
          '<h3 class="next-show-title">' + title + '</h3>' +
          '<div class="next-show-details">' + detailsHTML + '</div>' +
        '</div>' +
        '<div class="next-show-actions">' +
          mapBtn +
          '<a class="btn btn-primary btn-small" href="' + bandLink + '">All gigs</a>' +
        '</div>' +
      '</article>';
  }

  async function loadNextGig() {
    var el = container();
    if (!el) return;

    el.innerHTML =
      '<div class="next-gig-loading">' +
        '<span class="spinner" aria-hidden="true"></span>' +
        '<p>Loading next show&hellip;</p>' +
      '</div>';

    if (!window.MarsApi || !window.MarsBands) {
      renderNotConfigured(el);
      return;
    }

    try {
      await window.MarsBands.load();
      var band = window.MarsBands.current();
      var data = await window.MarsApi.gigs.list(band ? band.slug : "");
      var gigs = data.gigs || [];
      var today = MC.todayISO();
      var upcoming = gigs.filter(function (g) {
        return String(g.gig_date || "") >= today;
      });
      if (upcoming.length === 0) {
        renderNoGigs(el, band);
      } else {
        renderGig(el, upcoming[0]);
      }
    } catch (err) {
      console.error("Home next gig load error:", err);
      renderError(el, err && err.message ? err.message : "Please check your connection and try again.");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadNextGig);
  } else {
    loadNextGig();
  }
})();
