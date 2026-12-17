/**
 * Mars Music Hub - API client for the WAMPServer / PHP backend.
 * Replaces the old Supabase client. All data goes through the `api/` folder.
 * Uses the anon-free, session-based API only; no secrets are stored in the browser.
 */
(function () {
  "use strict";

  var cfg = window.MARS_CONFIG || {};
  var base = String(cfg.API_BASE || "api").replace(/\/+$/, "");
  var csrfToken = "";
  var csrfPromise = null;

  function networkMessage() {
    return "Can't reach the site server. Start WAMPServer and open this page from http://localhost/ (PHP is required).";
  }

  async function ensureCsrf() {
    if (csrfToken) return csrfToken;
    if (csrfPromise) return csrfPromise;

    csrfPromise = fetch(base + "/auth.php?action=csrf", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store"
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (!data || !data.ok || !data.csrf_token) {
          throw new Error("Security token could not be loaded. Refresh the page.");
        }
        csrfToken = data.csrf_token;
        return csrfToken;
      })
      .catch(function (err) {
        throw new Error(err && err.message ? err.message : networkMessage());
      })
      .finally(function () { csrfPromise = null; });

    return csrfPromise;
  }

  async function request(endpoint, params, options) {
    options = options || {};
    params = params || {};
    var method = String(options.method || "GET").toUpperCase();
    var url = base + "/" + endpoint;

    if (method === "GET") {
      var query = new URLSearchParams();
      Object.keys(params).forEach(function (key) {
        if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
          query.append(key, String(params[key]));
        }
      });
      var qs = query.toString();
      if (qs) url += "?" + qs;
    }

    var fetchOptions = {
      method: method,
      credentials: "same-origin",
      cache: "no-store",
      headers: {}
    };

    if (options.formData) {
      fetchOptions.body = options.formData;
    } else if (method !== "GET") {
      var token = await ensureCsrf();
      var payload = Object.assign({}, params, { csrf_token: token });
      fetchOptions.headers["Content-Type"] = "application/json";
      fetchOptions.body = JSON.stringify(payload);
    }

    var res;
    try {
      res = await fetch(url, fetchOptions);
    } catch (err) {
      throw new Error(networkMessage());
    }

    var data = null;
    try {
      data = await res.json();
    } catch (err) {
      throw new Error("The server returned an unexpected response. Is the project inside WAMPServer's www folder?");
    }

    if (!res.ok || !data || data.ok !== true) {
      var message = data && data.error ? String(data.error) : "The request failed. Please try again.";
      if (res.status === 401) {
        message = "Your admin session has expired. Please sign in again.";
      }
      // If CSRF/session token is stale, clear it so the next POST can recover after refresh/login.
      if (res.status === 403 && /security check failed/i.test(message)) {
        csrfToken = "";
      }
      var error = new Error(message);
      error.status = res.status;
      if (res.status === 401) error.isAuthError = true;
      throw error;
    }

    return data;
  }

  function get(endpoint, params) {
    return request(endpoint, params, { method: "GET" });
  }

  function post(endpoint, params) {
    return request(endpoint, params, { method: "POST" });
  }

  async function postForm(endpoint, formData, params) {
    var token = await ensureCsrf();
    if (formData instanceof FormData) {
      formData.append("csrf_token", token);
    } else {
      formData = new FormData();
      formData.append("csrf_token", token);
    }
    params = params || {};
    Object.keys(params).forEach(function (key) {
      if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
        formData.append(key, String(params[key]));
      }
    });
    return request(endpoint, {}, { method: "POST", formData: formData });
  }

  window.MarsApi = {
    get: get,
    post: post,
    postForm: postForm,
    baseUrl: base,

    auth: {
      csrf: function () { return get("auth.php", { action: "csrf" }); },
      me: function () { return get("auth.php", { action: "me" }); },
      login: function (email, password) { return post("auth.php", { action: "login", email: email, password: password }); },
      // Logout destroys the PHP session, so the cached token belongs to a dead session.
      // Clear it here; the next POST will fetch a fresh token from the new session.
      logout: function () {
        return post("auth.php", { action: "logout" }).then(function (data) {
          csrfToken = "";
          csrfPromise = null;
          return data;
        }, function (err) {
          csrfToken = "";
          csrfPromise = null;
          throw err;
        });
      }
    },

    bands: {
      list: function () { return get("bands.php", { action: "list" }); },
      detail: function (band) { return get("bands.php", { action: "detail", band: band }); },
      adminList: function () { return get("bands.php", { action: "admin_list" }); },
      create: function (fields) { return post("bands.php", Object.assign({ action: "create" }, fields)); },
      update: function (fields) { return post("bands.php", Object.assign({ action: "update" }, fields)); },
      setActive: function (id, isActive) { return post("bands.php", { action: "set_active", id: id, is_active: isActive }); },
      delete: function (id) { return post("bands.php", { action: "delete", id: id }); }
    },

    gigs: {
      list: function (band) { return get("gigs.php", { action: "list", band: band }); },
      adminList: function (band) { return get("gigs.php", { action: "admin_list", band: band }); },
      create: function (fields) { return post("gigs.php", Object.assign({ action: "create" }, fields)); },
      delete: function (id) { return post("gigs.php", { action: "delete", id: id }); }
    },

    gallery: {
      list: function (band) { return get("gallery.php", { action: "list", band: band }); },
      adminList: function (band) { return get("gallery.php", { action: "admin_list", band: band }); },
      upload: function (formData) { return postForm("gallery.php", formData, { action: "upload" }); },
      delete: function (id) { return post("gallery.php", { action: "delete", id: id }); }
    },

    bookings: {
      confirmedDates: function (band) { return get("bookings.php", { action: "confirmed_dates", band: band }); },
      list: function (band) { return get("bookings.php", { action: "list", band: band }); },
      create: function (fields) { return post("bookings.php", Object.assign({ action: "create" }, fields)); },
      updateStatus: function (id, status) { return post("bookings.php", { action: "update_status", id: id, status: status }); },
      delete: function (id) { return post("bookings.php", { action: "delete", id: id }); }
    }
  };
})();
