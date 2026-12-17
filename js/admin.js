/**
 * Mars Music Hub - Admin dashboard (PHP API version, multi-band)
 * Login, live booking inbox, band management, gigs and gallery.
 * Every state-changing call carries a PHP-session CSRF token.
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;
  var currentUser = null;
  var allBands = [];
  var allBookings = [];
  var allGigs = [];
  var allPhotos = [];
  var bookingFilter = "all";
  var pollTimer = null;
  var isRefreshingBookings = false;

  function $(id) { return document.getElementById(id); }

  function showGlobalMessage(text, type) { MC.showMessage($("admin-global-message"), text, type); }
  function clearGlobalMessage() { MC.clearMessage($("admin-global-message")); }

  function friendlyError(err) {
    var msg = (err && err.message) ? String(err.message) : "Something went wrong.";
    var lower = msg.toLowerCase();
    if (lower.indexOf("can't reach") !== -1 || lower.indexOf("failed to fetch") !== -1) {
      return "Network error. Start WAMPServer and open the site from http://localhost/.";
    }
    if (lower.indexOf("incorrect email or password") !== -1) return "Incorrect email or password. Please try again.";
    if (lower.indexOf("session has expired") !== -1 || lower.indexOf("admin login required") !== -1) {
      return "Your admin session has expired. Please sign in again.";
    }
    if (lower.indexOf("already confirmed") !== -1 || lower.indexOf("duplicate entry") !== -1) {
      return "That date is already confirmed for this band. Decline or change the other booking first.";
    }
    if (lower.indexOf("security check failed") !== -1 || lower.indexOf("reload the page") !== -1) {
      return "Your security token expired. Refresh the page and sign in again.";
    }
    if (lower.indexOf("last active band") !== -1) {
      return "This is the last active band. Add another band before hiding this one.";
    }
    if (lower.indexOf("create another active band") !== -1) {
      return "Create another active band first. It will safely receive this band’s records.";
    }
    if (lower.indexOf("already used") !== -1) return "That band URL is already used. Choose another one.";
    if (lower.indexOf("database") !== -1 && lower.indexOf("import") !== -1) {
      return "Database error. Did you import mars_music_hub.sql into WAMPServer?";
    }
    return msg;
  }

  function isSafeHttpUrl(url) { return /^https?:\/\//i.test(String(url || "").trim()); }

  function fmtDateTime(isoStr) {
    if (!isoStr) return "";
    var d = new Date(isoStr.replace(" ", "T"));
    if (isNaN(d.getTime())) return String(isoStr);
    return d.toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }

  function escapeOrDash(value) {
    var v = MC.normalizeText(value);
    return v ? MC.escapeHTML(v) : '<span class="muted-dash">—</span>';
  }

  function bandName(id) {
    for (var i = 0; i < allBands.length; i++) {
      if (String(allBands[i].id) === String(id)) return allBands[i].name;
    }
    return "Unknown band";
  }

  function showConfigWarning(message) {
    var el = $("admin-config-warning");
    if (!el) return;
    el.style.display = "block";
    el.innerHTML = "<strong>Setup needed:</strong> " + MC.escapeHTML(message) +
      '<br><span>Put this folder in · <code>C:\\wamp64\\www\\</code>, start WAMPServer, import · <code>mars_music_hub.sql</code>, then open · <code>http://localhost/your-folder/admin.html</code>.</span>';
  }

  function setLoggedOutUI() {
    $("admin-login-panel").style.display = "";
    $("admin-dashboard").style.display = "none";
    $("admin-user-email").textContent = "";
    stopPolling();
  }

  function setLoggedInUI(email) {
    $("admin-login-panel").style.display = "none";
    $("admin-dashboard").style.display = "";
    $("admin-user-email").textContent = email || "";
  }

  async function checkSession() {
    var data = await window.MarsApi.auth.me();
    if (!data.logged_in) {
      currentUser = null;
      setLoggedOutUI();
      return false;
    }
    currentUser = { email: data.email };
    return true;
  }

  async function onLoggedIn() {
    setLoggedInUI(currentUser ? currentUser.email : "");
    MC.clearMessage($("login-message"));
    clearGlobalMessage();
    await refreshAll();
    startPolling();
  }

  async function handleLogin(e) {
    e.preventDefault();
    MC.clearMessage($("login-message"));
    if (!window.MarsApi) {
      MC.showMessage($("login-message"), "The site API could not be loaded. Open this page from WAMPServer at http://localhost/.", "error");
      return;
    }
    var email = MC.normalizeText($("login-email").value).toLowerCase();
    var password = String($("login-password").value || "");
    if (!email || !MC.isValidEmail(email)) {
      MC.showMessage($("login-message"), "Please enter a valid email address.", "error");
      $("login-email").focus();
      return;
    }
    if (!password) {
      MC.showMessage($("login-message"), "Please enter your password.", "error");
      $("login-password").focus();
      return;
    }
    var btn = $("login-btn");
    MC.setButtonLoading(btn, true, "Signing in...");
    try {
      var data = await window.MarsApi.auth.login(email, password);
      currentUser = { email: data.email || email };
      $("login-password").value = "";
      await onLoggedIn();
    } catch (err) {
      console.error("Login error:", err);
      currentUser = null;
      setLoggedOutUI();
      MC.showMessage($("login-message"), friendlyError(err), "error");
    } finally {
      MC.setButtonLoading(btn, false, "Sign in");
    }
  }

  async function handleLogout() {
    var btn = $("logout-btn");
    btn.disabled = true;
    try {
      await window.MarsApi.auth.logout();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      btn.disabled = false;
      currentUser = null;
      setLoggedOutUI();
    }
  }

  // ---------- Live status ----------
  function setLiveStatus(state, text) {
    var dot = $("admin-live-dot");
    var label = $("admin-live-text");
    if (dot) dot.className = "admin-live-dot" + (state === "live" ? " is-live" : state === "error" ? " is-error" : "");
    if (label) label.textContent = text;
  }

  function startPolling() {
    stopPolling();
    if (!currentUser) return;
    setLiveStatus("live", "Live updates on (auto-refresh)");
    var interval = Number((window.MARS_CONFIG && window.MARS_CONFIG.LIVE_REFRESH_MS) || 5000);
    if (interval < 2000) interval = 2000;
    pollTimer = window.setInterval(function () {
      if (!currentUser) { stopPolling(); return; }
      loadBookings(true, true).catch(function () { setLiveStatus("error", "Live updates paused"); });
    }, interval);
  }

  function stopPolling() {
    if (pollTimer) window.clearInterval(pollTimer);
    pollTimer = null;
    setLiveStatus("connecting", "Offline");
  }

  // ---------- Bands ----------
  function bandOptions(includeAll, selected) {
    var html = includeAll ? '<option value="">All bands</option>' : "";
    allBands.forEach(function (b) {
      var sel = String(selected || "") === String(b.id) ? " selected" : "";
      html += '<option value="' + MC.escapeHTML(b.id) + '"' + sel + '>' + MC.escapeHTML(b.name) + (b.is_active ? "" : " (inactive)") + '</option>';
    });
    return html;
  }

  function fillBandSelects() {
    ["gig-band", "gallery-band"].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      var keep = el.value;
      el.innerHTML = bandOptions(false, keep || (allBands[0] && allBands[0].id));
    });
  }

  function resetBandForm() {
    var form = $("band-form");
    if (!form) return;
    form.reset();
    $("band-id").value = "";
    $("band-active").checked = true;
    $("band-submit-btn").textContent = "Add band";
    MC.clearMessage($("band-form-message"));
  }

  function renderBands() {
    var container = $("band-list");
    if (!container) return;

    if (!allBands.length) {
      container.innerHTML = '<div class="empty-state"><p class="empty-state-title">No bands yet</p><p class="empty-state-text">Add your first band with the form above.</p></div>';
      return;
    }

    var html = "";
    allBands.forEach(function (b) {
      var status = b.is_active
        ? '<span class="status-pill status-confirmed">Active</span>'
        : '<span class="status-pill status-declined">Inactive</span>';
      html +=
        '<article class="admin-band-row' + (b.is_active ? "" : " is-inactive") + '">' +
          '<div class="admin-band-art">' +
            (b.image_url
              ? '<img src="' + MC.escapeHTML(b.image_url) + '" alt="" loading="lazy">'
              : '<span aria-hidden="true">' + MC.escapeHTML((b.name || "?").charAt(0).toUpperCase()) + '</span>') +
          '</div>' +
          '<div class="admin-band-copy">' +
            '<div class="admin-band-heading"><h3>' + MC.escapeHTML(b.name) + '</h3>' + status + '</div>' +
            '<p class="admin-band-sub">' + escapeOrDash(b.genre) + ' · <code>' + MC.escapeHTML(b.slug) + '</code></p>' +
            '<p class="admin-band-desc">' + escapeOrDash(b.short_description) + '</p>' +
            '<p class="admin-band-counts">' + Number(b.gig_count || 0) + ' gigs · ' + Number(b.photo_count || 0) + ' photos · ' + Number(b.booking_count || 0) + ' bookings</p>' +
          '</div>' +
          '<div class="admin-band-actions">' +
            '<button type="button" class="btn-action" data-band-edit="' + MC.escapeHTML(b.id) + '">Edit</button>' +
            '<button type="button" class="btn-action" data-band-toggle="' + MC.escapeHTML(b.id) + '" data-active="' + (b.is_active ? "1" : "0") + '">' + (b.is_active ? "Deactivate" : "Activate") + '</button>' +
            '<button type="button" class="btn-action btn-delete" data-band-delete="' + MC.escapeHTML(b.id) + '" data-name="' + MC.escapeHTML(b.name) + '">Delete</button>' +
          '</div>' +
        '</article>';
    });
    container.innerHTML = html;
  }

  async function loadBands(silent) {
    var container = $("band-list");
    if (!silent && container) {
      container.innerHTML = '<div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading bands&hellip;</p></div>';
    }
    try {
      var data = await window.MarsApi.bands.adminList();
      allBands = data.bands || [];
      renderBands();
      fillBandSelects();
    } catch (err) {
      console.error("Load bands error:", err);
      if (container) {
        container.innerHTML = '<div class="empty-state empty-state-error"><p class="empty-state-title">Couldn’t load bands</p><p class="empty-state-text">' + MC.escapeHTML(friendlyError(err)) + '</p></div>';
      }
    }
  }

  function editBand(id) {
    var band = null;
    allBands.forEach(function (b) { if (String(b.id) === String(id)) band = b; });
    if (!band) return;
    $("band-id").value = band.id;
    $("band-name").value = band.name || "";
    $("band-slug").value = band.slug || "";
    $("band-genre").value = band.genre || "";
    $("band-short").value = band.short_description || "";
    $("band-bio").value = band.bio || "";
    $("band-image").value = band.image_path || "";
    $("band-email").value = band.contact_email || "";
    $("band-phone").value = band.contact_phone || "";
    $("band-location").value = band.location || "";
    $("band-instagram").value = band.instagram_url || "";
    $("band-facebook").value = band.facebook_url || "";
    $("band-youtube").value = band.youtube_url || "";
    $("band-active").checked = !!band.is_active;
    $("band-submit-btn").textContent = "Save band";
    MC.clearMessage($("band-form-message"));
    $("band-name").focus();
    $("band-form").scrollIntoView({ block: "center", behavior: "smooth" });
  }

  async function handleBandSubmit(e) {
    e.preventDefault();
    MC.clearMessage($("band-form-message"));
    var id = MC.normalizeText($("band-id").value);
    var fields = {
      name: MC.normalizeText($("band-name").value),
      slug: MC.normalizeText($("band-slug").value),
      genre: MC.normalizeText($("band-genre").value),
      short_description: MC.normalizeText($("band-short").value),
      bio: String($("band-bio").value || "").trim(),
      image_path: MC.normalizeText($("band-image").value),
      contact_email: MC.normalizeText($("band-email").value).toLowerCase(),
      contact_phone: MC.normalizeText($("band-phone").value),
      location: MC.normalizeText($("band-location").value),
      instagram_url: MC.normalizeText($("band-instagram").value),
      facebook_url: MC.normalizeText($("band-facebook").value),
      youtube_url: MC.normalizeText($("band-youtube").value),
      is_active: $("band-active").checked
    };
    if (fields.name.length < 2) {
      MC.showMessage($("band-form-message"), "Please enter a band name.", "error");
      $("band-name").focus();
      return;
    }
    if (fields.contact_email && !MC.isValidEmail(fields.contact_email)) {
      MC.showMessage($("band-form-message"), "Please enter a valid band contact email.", "error");
      $("band-email").focus();
      return;
    }
    ["instagram_url", "facebook_url", "youtube_url"].forEach(function (key) {
      if (fields[key] && !isSafeHttpUrl(fields[key])) fields[key] = "";
    });

    var btn = $("band-submit-btn");
    MC.setButtonLoading(btn, true, "Saving...");
    try {
      var data = id
        ? await window.MarsApi.bands.update(Object.assign({ id: Number(id) }, fields))
        : await window.MarsApi.bands.create(fields);
      resetBandForm();
      MC.showMessage($("band-form-message"), data.message || "Band saved.", "success");
      await loadBands(true);
    } catch (err) {
      console.error("Band save error:", err);
      MC.showMessage($("band-form-message"), friendlyError(err), "error");
    } finally {
      MC.setButtonLoading(btn, false, id ? "Save band" : "Add band");
    }
  }

  async function handleBandToggle(id, active) {
    if (!window.confirm((active === "1" ? "Deactivate" : "Activate") + " this band?")) return;
    clearGlobalMessage();
    try {
      var data = await window.MarsApi.bands.setActive(Number(id), active !== "1");
      showGlobalMessage(data.message || "Band updated.", "success");
      await loadBands(true);
    } catch (err) {
      console.error("Band toggle error:", err);
      showGlobalMessage(friendlyError(err), "error");
    }
  }

  async function handleBandDelete(id, name) {
    var msg = "Delete " + name + '?\n\nIts gigs, photos and bookings will be moved to another active band so nothing breaks. This cannot be undone.';
    if (!window.confirm(msg)) return;
    clearGlobalMessage();
    try {
      var data = await window.MarsApi.bands.delete(Number(id));
      showGlobalMessage(data.message || "Band deleted.", "success");
      await loadBands(true);
    } catch (err) {
      console.error("Band delete error:", err);
      showGlobalMessage(friendlyError(err), "error");
    }
  }

  function handleBandListClick(e) {
    var edit = e.target.closest("[data-band-edit]");
    if (edit) { editBand(edit.getAttribute("data-band-edit")); return; }
    var toggle = e.target.closest("[data-band-toggle]");
    if (toggle) { handleBandToggle(toggle.getAttribute("data-band-toggle"), toggle.getAttribute("data-active")); return; }
    var del = e.target.closest("[data-band-delete]");
    if (del) handleBandDelete(del.getAttribute("data-band-delete"), del.getAttribute("data-name"));
  }

  // ---------- Bookings ----------
  function updateBookingStats() {
    var pending = 0, confirmed = 0, declined = 0;
    allBookings.forEach(function (b) {
      if (b.status === "pending") pending++;
      else if (b.status === "confirmed") confirmed++;
      else if (b.status === "declined") declined++;
    });
    $("stat-pending").textContent = String(pending);
    $("stat-confirmed").textContent = String(confirmed);
    $("stat-declined").textContent = String(declined);
    $("stat-total").textContent = String(allBookings.length);
  }

  function renderBookings() {
    var container = $("bookings-list");
    if (!container) return;

    var filtered = allBookings.filter(function (b) {
      if (bookingFilter === "all") return true;
      return b.status === bookingFilter;
    });
    updateBookingStats();

    if (!filtered.length) {
      var msg = bookingFilter === "all"
        ? "No booking requests yet. When someone submits the form, it will appear here."
        : "No " + bookingFilter + " bookings.";
      container.innerHTML = '<div class="empty-state"><p class="empty-state-title">Nothing here</p><p class="empty-state-text">' + MC.escapeHTML(msg) + '</p></div>';
      return;
    }

    var html = "";
    filtered.forEach(function (b) {
      var status = b.status || "pending";
      var statusClass = status === "confirmed" ? "status-confirmed" : status === "declined" ? "status-declined" : "status-pending";
      var statusLabel = status.charAt(0).toUpperCase() + status.slice(1);
      var email = MC.normalizeText(b.email);
      var phone = MC.normalizeText(b.phone);
      var emailHTML = email ? '<a href="mailto:' + MC.escapeHTML(email) + '">' + MC.escapeHTML(email) + '</a>' : '<span class="muted-dash">—</span>';
      var phoneHTML = phone ? '<a href="tel:' + MC.escapeHTML(phone.replace(/[^\d+]/g, "")) + '">' + MC.escapeHTML(phone) + '</a>' : '<span class="muted-dash">—</span>';
      var dateStr = b.event_date ? MC.escapeHTML(MC.formatDateLong(b.event_date)) : '<span class="muted-dash">—</span>';
      var created = b.created_at ? MC.escapeHTML(fmtDateTime(b.created_at)) : "—";
      var message = MC.normalizeText(b.message);
      var messageHTML = message ? MC.escapeHTML(message) : '<span class="muted-dash">—</span>';
      var band = MC.escapeHTML(b.band_name || bandName(b.band_id));

      var actions = "";
      if (status === "pending") {
        actions = '<div class="booking-admin-actions">' +
          '<button type="button" class="btn-action btn-confirm" data-action="confirm" data-id="' + MC.escapeHTML(b.id) + '">Confirm</button>' +
          '<button type="button" class="btn-action btn-decline" data-action="decline" data-id="' + MC.escapeHTML(b.id) + '">Decline</button>' +
          '<button type="button" class="btn-action btn-delete" data-action="delete" data-id="' + MC.escapeHTML(b.id) + '" data-name="' + MC.escapeHTML(b.name || "this request") + '">Delete</button>' +
          '</div>';
      } else if (status === "confirmed") {
        actions = '<div class="booking-admin-actions">' +
          '<button type="button" class="btn-action btn-decline" data-action="decline" data-id="' + MC.escapeHTML(b.id) + '">Mark as declined</button>' +
          '<button type="button" class="btn-action btn-delete" data-action="delete" data-id="' + MC.escapeHTML(b.id) + '" data-name="' + MC.escapeHTML(b.name || "this request") + '">Delete</button>' +
          '</div>';
      } else {
        actions = '<div class="booking-admin-actions">' +
          '<button type="button" class="btn-action btn-confirm" data-action="confirm" data-id="' + MC.escapeHTML(b.id) + '">Confirm instead</button>' +
          '<button type="button" class="btn-action btn-delete" data-action="delete" data-id="' + MC.escapeHTML(b.id) + '" data-name="' + MC.escapeHTML(b.name || "this request") + '">Delete</button>' +
          '</div>';
      }

      html +=
        '<article class="booking-admin-card" data-booking-id="' + MC.escapeHTML(b.id) + '">' +
          '<div class="booking-admin-top">' +
            '<div style="min-width:0;">' +
              '<p class="booking-admin-name">' + escapeOrDash(b.name) + '</p>' +
              '<p class="booking-admin-sub">Requested ' + created + '</p>' +
            '</div>' +
            '<span class="status-pill ' + statusClass + '">' + MC.escapeHTML(statusLabel) + '</span>' +
          '</div>' +
          '<div class="booking-admin-grid">' +
            '<div><span class="booking-field-label">Band</span><p class="booking-field-value admin-band-pill">' + band + '</p></div>' +
            '<div><span class="booking-field-label">Event date</span><p class="booking-field-value">' + dateStr + '</p></div>' +
            '<div><span class="booking-field-label">Event type</span><p class="booking-field-value">' + escapeOrDash(b.event_type) + '</p></div>' +
            '<div><span class="booking-field-label">Email</span><p class="booking-field-value">' + emailHTML + '</p></div>' +
            '<div><span class="booking-field-label">Phone</span><p class="booking-field-value">' + phoneHTML + '</p></div>' +
            '<div style="grid-column:1/-1;"><span class="booking-field-label">Venue</span><p class="booking-field-value">' + escapeOrDash(b.venue) + '</p></div>' +
          '</div>' +
          '<div class="booking-message-block"><span class="booking-field-label">Message</span>' +
            '<p class="booking-field-value" style="white-space:pre-wrap;">' + messageHTML + '</p>' +
          '</div>' +
          actions +
        '</article>';
    });
    container.innerHTML = html;
  }

  async function loadBookings(silent, fromPolling) {
    if (isRefreshingBookings) return;
    isRefreshingBookings = true;
    var container = $("bookings-list");
    if (!silent && container) {
      container.innerHTML = '<div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading bookings&hellip;</p></div>';
    }
    try {
      var data = await window.MarsApi.bookings.list("");
      allBookings = data.bookings || [];
      renderBookings();
      if (fromPolling) setLiveStatus("live", "Live updates on (auto-refresh)");
    } catch (err) {
      console.error("Load bookings error:", err);
      if (err && err.isAuthError) {
        currentUser = null;
        setLoggedOutUI();
        MC.showMessage($("login-message"), "Your admin session has expired. Please sign in again.", "error");
      } else if (container) {
        container.innerHTML = '<div class="empty-state empty-state-error"><p class="empty-state-title">Couldn’t load bookings</p><p class="empty-state-text">' + MC.escapeHTML(friendlyError(err)) + '</p></div>';
      }
      if (fromPolling) setLiveStatus("error", "Live updates paused");
    } finally {
      isRefreshingBookings = false;
    }
  }

  async function updateBookingStatus(id, newStatus, btn) {
    if (!id || !newStatus) return;
    var confirmText = newStatus === "confirmed"
      ? "Confirm this booking? It will block this date for that band on the public booking form."
      : "Decline this booking request?";
    if (!window.confirm(confirmText)) return;

    var oldLabel = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Saving..."; }
    clearGlobalMessage();
    try {
      await window.MarsApi.bookings.updateStatus(Number(id), newStatus);
      showGlobalMessage("Booking " + (newStatus === "confirmed" ? "confirmed" : "declined") + " successfully.", "success");
      await loadBookings(true);
    } catch (err) {
      console.error("Update booking error:", err);
      showGlobalMessage(friendlyError(err), "error");
      if (btn) { btn.disabled = false; btn.textContent = oldLabel; }
    }
  }

  async function deleteBooking(id, btn) {
    if (!id) return;
    var name = btn ? (btn.getAttribute("data-name") || "this request") : "this request";
    if (!window.confirm('Delete the booking request from "' + name + '"?\n\nThis cannot be undone. If this booking was confirmed, its date becomes available again.')) return;
    var oldLabel = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "Deleting..."; }
    clearGlobalMessage();
    try {
      await window.MarsApi.bookings.delete(Number(id));
      showGlobalMessage("Booking request deleted.", "success");
      await loadBookings(true);
    } catch (err) {
      console.error("Delete booking error:", err);
      showGlobalMessage(friendlyError(err), "error");
      if (btn) { btn.disabled = false; btn.textContent = oldLabel; }
    }
  }

  function handleBookingActionClick(e) {
    var btn = e.target.closest("[data-action]");
    if (!btn) return;
    var action = btn.getAttribute("data-action");
    var id = btn.getAttribute("data-id");
    if (action === "confirm") updateBookingStatus(id, "confirmed", btn);
    if (action === "decline") updateBookingStatus(id, "declined", btn);
    if (action === "delete") deleteBooking(id, btn);
  }

  // ---------- Gigs ----------
  function renderAdminGigs() {
    var container = $("admin-gigs-list");
    if (!container) return;
    if (!allGigs.length) {
      container.innerHTML = '<div class="empty-state"><p class="empty-state-title">No gigs yet</p><p class="empty-state-text">Add a show with the form above. It appears on the public Gigs page right away.</p></div>';
      return;
    }

    var today = MC.todayISO();
    var html = "";
    allGigs.forEach(function (g) {
      var isUpcoming = String(g.gig_date) >= today;
      var time = MC.formatTime(g.start_time);
      var loc = MC.escapeHTML(g.venue || "") + (g.city ? ", " + MC.escapeHTML(g.city) : "");
      var meta = MC.escapeHTML(MC.formatDateLong(g.gig_date)) + (time ? " · " + MC.escapeHTML(time) : "") + (loc ? " · " + loc : "");
      var badge = isUpcoming ? '<span style="color:#a3e635;">Upcoming</span>' : '<span style="color:#94a3b8;">Past</span>';
      html +=
        '<div class="admin-gig-row">' +
          '<div class="admin-gig-info">' +
            '<p class="admin-gig-title">' + MC.escapeHTML(g.title || "Untitled show") + '</p>' +
            '<p class="admin-gig-meta"><span class="admin-band-pill">' + MC.escapeHTML(g.band_name || bandName(g.band_id)) + '</span> · ' + badge + ' · ' + meta + '</p>' +
          '</div>' +
          '<div class="admin-gig-actions"><button type="button" class="btn-danger" data-delete-gig="' + MC.escapeHTML(g.id) + '">Delete</button></div>' +
        '</div>';
    });
    container.innerHTML = html;
  }

  async function loadAdminGigs(silent) {
    var container = $("admin-gigs-list");
    if (!silent && container) {
      container.innerHTML = '<div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading gigs&hellip;</p></div>';
    }
    try {
      var data = await window.MarsApi.gigs.adminList("");
      allGigs = data.gigs || [];
      renderAdminGigs();
    } catch (err) {
      console.error("Load admin gigs error:", err);
      if (container) {
        container.innerHTML = '<div class="empty-state empty-state-error"><p class="empty-state-title">Couldn’t load gigs</p><p class="empty-state-text">' + MC.escapeHTML(friendlyError(err)) + '</p></div>';
      }
    }
  }

  async function handleAddGig(e) {
    e.preventDefault();
    MC.clearMessage($("gig-form-message"));
    var band = $("gig-band") ? $("gig-band").value : "";
    var title = MC.normalizeText($("gig-title").value);
    var date = MC.normalizeText($("gig-date").value);
    var time = MC.normalizeText($("gig-time").value);
    var venue = MC.normalizeText($("gig-venue").value);
    var city = MC.normalizeText($("gig-city").value);
    var mapUrl = MC.normalizeText($("gig-map-url").value);
    var ticketUrl = MC.normalizeText($("gig-ticket-url").value);
    var notes = String($("gig-notes").value || "").trim();

    if (!band) { MC.showMessage($("gig-form-message"), "Please choose a band.", "error"); $("gig-band").focus(); return; }
    if (title.length < 2) { MC.showMessage($("gig-form-message"), "Please enter a show title.", "error"); $("gig-title").focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { MC.showMessage($("gig-form-message"), "Please select a valid date.", "error"); $("gig-date").focus(); return; }
    if (venue.length < 2) { MC.showMessage($("gig-form-message"), "Please enter a venue name.", "error"); $("gig-venue").focus(); return; }
    if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { MC.showMessage($("gig-form-message"), "Please enter a valid start time.", "error"); $("gig-time").focus(); return; }
    if (mapUrl && !isSafeHttpUrl(mapUrl)) { MC.showMessage($("gig-form-message"), "Map link must start with http:// or https://", "error"); $("gig-map-url").focus(); return; }
    if (ticketUrl && !isSafeHttpUrl(ticketUrl)) { MC.showMessage($("gig-form-message"), "Ticket/info link must start with http:// or https://", "error"); $("gig-ticket-url").focus(); return; }

    var btn = $("gig-submit-btn");
    MC.setButtonLoading(btn, true, "Adding...");
    try {
      await window.MarsApi.gigs.create({
        band_id: band,
        title: title,
        event_date: date,
        venue: venue,
        city: city,
        start_time: time,
        map_url: mapUrl,
        ticket_url: ticketUrl,
        notes: notes
      });
      $("gig-form").reset();
      fillBandSelects();
      MC.showMessage($("gig-form-message"), "Gig added successfully.", "success");
      await loadAdminGigs(true);
    } catch (err) {
      console.error("Add gig error:", err);
      MC.showMessage($("gig-form-message"), friendlyError(err), "error");
    } finally {
      MC.setButtonLoading(btn, false, "Add gig");
    }
  }

  async function handleDeleteGig(id, btn) {
    if (!id) return;
    if (!window.confirm("Delete this gig? It will be removed from the public Gigs page.")) return;
    if (btn) { btn.disabled = true; btn.textContent = "Deleting..."; }
    clearGlobalMessage();
    try {
      await window.MarsApi.gigs.delete(Number(id));
      showGlobalMessage("Gig deleted.", "success");
      await loadAdminGigs(true);
    } catch (err) {
      console.error("Delete gig error:", err);
      showGlobalMessage(friendlyError(err), "error");
      if (btn) { btn.disabled = false; btn.textContent = "Delete"; }
    }
  }

  function handleAdminGigClick(e) {
    var btn = e.target.closest("[data-delete-gig]");
    if (btn) handleDeleteGig(btn.getAttribute("data-delete-gig"), btn);
  }

  // ---------- Gallery ----------
  function renderAdminGallery() {
    var container = $("admin-gallery-list");
    if (!container) return;
    if (!allPhotos.length) {
      container.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><p class="empty-state-title">No photos yet</p><p class="empty-state-text">Upload a photo to show it on the public Gallery page.</p></div>';
      return;
    }

    var html = "";
    allPhotos.forEach(function (p) {
      var caption = MC.normalizeText(p.caption);
      var captionHTML = caption ? MC.escapeHTML(caption) : '<span class="muted-dash">—</span>';
      var date = p.created_at ? MC.escapeHTML(fmtDateTime(p.created_at)) : "";
      html +=
        '<article class="admin-photo-card">' +
          '<img class="admin-photo-thumb" src="' + MC.escapeHTML(p.url || "") + '" alt="' + (caption ? MC.escapeHTML(caption) : "Gallery photo") + '" loading="lazy" decoding="async">' +
          '<div class="admin-photo-body">' +
            '<p class="admin-band-pill">' + MC.escapeHTML(p.band_name || bandName(p.band_id)) + '</p>' +
            '<p class="admin-photo-caption">' + captionHTML + '</p>' +
            '<p class="admin-photo-meta">Uploaded ' + date + '</p>' +
            '<div class="admin-photo-actions"><button type="button" class="btn-danger" data-delete-photo="' + MC.escapeHTML(p.id) + '">Delete</button></div>' +
          '</div>' +
        '</article>';
    });
    container.innerHTML = html;
  }

  async function loadAdminGallery(silent) {
    var container = $("admin-gallery-list");
    if (!silent && container) {
      container.innerHTML = '<div class="gallery-loading"><span class="spinner" aria-hidden="true"></span><p>Loading photos&hellip;</p></div>';
    }
    try {
      var data = await window.MarsApi.gallery.adminList("");
      allPhotos = data.photos || [];
      renderAdminGallery();
    } catch (err) {
      console.error("Load admin gallery error:", err);
      if (container) {
        container.innerHTML = '<div class="empty-state empty-state-error" style="grid-column:1/-1;"><p class="empty-state-title">Couldn’t load gallery photos</p><p class="empty-state-text">' + MC.escapeHTML(friendlyError(err)) + '</p></div>';
      }
    }
  }

  function handleGalleryFileChange() {
    var input = $("gallery-image");
    var wrap = $("upload-preview-wrap");
    var img = $("upload-preview");
    if (!input || !wrap || !img) return;
    var file = input.files && input.files[0];
    if (!file || !file.type || file.type.indexOf("image/") !== 0) {
      wrap.style.display = "none";
      img.removeAttribute("src");
      return;
    }
    var reader = new FileReader();
    reader.onload = function (ev) {
      img.src = String(ev.target && ev.target.result ? ev.target.result : "");
      wrap.style.display = "";
    };
    reader.readAsDataURL(file);
  }

  async function handleGalleryUpload(e) {
    e.preventDefault();
    MC.clearMessage($("gallery-form-message"));
    var band = $("gallery-band") ? $("gallery-band").value : "";
    var input = $("gallery-image");
    var captionInput = $("gallery-caption");
    var file = input && input.files ? input.files[0] : null;
    var caption = MC.normalizeText(captionInput ? captionInput.value : "");

    if (!band) { MC.showMessage($("gallery-form-message"), "Please choose a band.", "error"); $("gallery-band").focus(); return; }
    if (!file) { MC.showMessage($("gallery-form-message"), "Please choose a photo to upload.", "error"); input.focus(); return; }
    var allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowed.indexOf(file.type) === -1) {
      MC.showMessage($("gallery-form-message"), "Please upload a JPG, PNG, WebP, or GIF image.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      MC.showMessage($("gallery-form-message"), "That file is too large. Please use an image under 5 MB.", "error");
      return;
    }
    if (caption.length > 150) {
      MC.showMessage($("gallery-form-message"), "Caption is too long (max 150 characters).", "error");
      return;
    }

    var btn = $("gallery-submit-btn");
    MC.setButtonLoading(btn, true, "Uploading...");
    try {
      var form = new FormData();
      form.append("action", "upload");
      form.append("band_id", band);
      form.append("image", file, file.name);
      form.append("caption", caption);
      await window.MarsApi.gallery.upload(form);
      $("gallery-form").reset();
      fillBandSelects();
      $("upload-preview-wrap").style.display = "none";
      $("upload-preview").removeAttribute("src");
      MC.showMessage($("gallery-form-message"), "Photo uploaded successfully.", "success");
      await loadAdminGallery(true);
    } catch (err) {
      console.error("Gallery upload error:", err);
      MC.showMessage($("gallery-form-message"), friendlyError(err), "error");
    } finally {
      MC.setButtonLoading(btn, false, "Upload photo");
    }
  }

  async function handleDeletePhoto(id, btn) {
    if (!id) return;
    if (!window.confirm("Delete this photo? It will be removed from the public gallery.")) return;
    if (btn) { btn.disabled = true; btn.textContent = "Deleting..."; }
    clearGlobalMessage();
    try {
      await window.MarsApi.gallery.delete(Number(id));
      showGlobalMessage("Photo deleted.", "success");
      await loadAdminGallery(true);
    } catch (err) {
      console.error("Delete photo error:", err);
      showGlobalMessage(friendlyError(err), "error");
      if (btn) { btn.disabled = false; btn.textContent = "Delete"; }
    }
  }

  function handleAdminGalleryClick(e) {
    var btn = e.target.closest("[data-delete-photo]");
    if (btn) handleDeletePhoto(btn.getAttribute("data-delete-photo"), btn);
  }

  // ---------- Wiring ----------
  async function refreshAll() {
    await Promise.all([
      loadBands(),
      loadBookings(),
      loadAdminGigs(),
      loadAdminGallery()
    ]);
  }

  function initFilters() {
    var tabs = document.querySelectorAll("[data-booking-filter]");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        bookingFilter = tab.getAttribute("data-booking-filter") || "all";
        tabs.forEach(function (t) {
          var active = t.getAttribute("data-booking-filter") === bookingFilter;
          t.classList.toggle("active", active);
          t.setAttribute("aria-pressed", active ? "true" : "false");
        });
        renderBookings();
      });
    });
  }

  function bindEvents() {
    var loginForm = $("login-form");
    if (loginForm) loginForm.addEventListener("submit", handleLogin);
    var logoutBtn = $("logout-btn");
    if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);

    var bandForm = $("band-form");
    if (bandForm) bandForm.addEventListener("submit", handleBandSubmit);
    var resetBandBtn = $("band-reset-btn");
    if (resetBandBtn) resetBandBtn.addEventListener("click", resetBandForm);
    var refreshBandsBtn = $("refresh-bands-btn");
    if (refreshBandsBtn) refreshBandsBtn.addEventListener("click", function () { loadBands(); });
    var bandList = $("band-list");
    if (bandList) bandList.addEventListener("click", handleBandListClick);

    var refreshBookingsBtn = $("refresh-bookings-btn");
    if (refreshBookingsBtn) refreshBookingsBtn.addEventListener("click", function () { loadBookings(); });
    var bookingsList = $("bookings-list");
    if (bookingsList) bookingsList.addEventListener("click", handleBookingActionClick);

    var gigForm = $("gig-form");
    if (gigForm) gigForm.addEventListener("submit", handleAddGig);
    var refreshGigsBtn = $("refresh-gigs-admin-btn");
    if (refreshGigsBtn) refreshGigsBtn.addEventListener("click", function () { loadAdminGigs(); });
    var adminGigsList = $("admin-gigs-list");
    if (adminGigsList) adminGigsList.addEventListener("click", handleAdminGigClick);

    var galleryForm = $("gallery-form");
    if (galleryForm) galleryForm.addEventListener("submit", handleGalleryUpload);
    var galleryImage = $("gallery-image");
    if (galleryImage) galleryImage.addEventListener("change", handleGalleryFileChange);
    var refreshGalleryBtn = $("refresh-gallery-admin-btn");
    if (refreshGalleryBtn) refreshGalleryBtn.addEventListener("click", function () { loadAdminGallery(); });
    var adminGalleryList = $("admin-gallery-list");
    if (adminGalleryList) adminGalleryList.addEventListener("click", handleAdminGalleryClick);
  }

  async function init() {
    if (!$("admin-login-panel") || !$("admin-dashboard")) return;
    if (!window.MarsApi) {
      showConfigWarning("js/api.js failed to load.");
      bindEvents();
      initFilters();
      resetBandForm();
      setLoggedOutUI();
      return;
    }
    bindEvents();
    initFilters();
    resetBandForm();
    try {
      var loggedIn = await checkSession();
      if (loggedIn) await onLoggedIn();
      else setLoggedOutUI();
    } catch (err) {
      console.error("Session check error:", err);
      setLoggedOutUI();
      MC.showMessage($("login-message"), "Could not check your session. " + friendlyError(err), "error");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
