/**
 * Mars Music Hub - Shared UI + utilities
 */
(function () {
  "use strict";

  function escapeHTML(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeText(value) {
    return String(value == null ? "" : value).trim();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
  }

  function isValidPhone(phone) {
    var cleaned = String(phone || "").trim();
    // Allow common phone characters; require at least 7 digits.
    var digits = cleaned.replace(/\D/g, "");
    return /^[0-9+()\-\s.]{7,30}$/.test(cleaned) && digits.length >= 7;
  }

  function formatDateLong(dateStr) {
    if (!dateStr) return "";
    var parts = String(dateStr).split("-");
    if (parts.length !== 3) return escapeHTML(dateStr);
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    var d = Number(parts[2]);
    if (!y || !m || !d) return escapeHTML(dateStr);
    var dt = new Date(y, m - 1, d);
    if (isNaN(dt.getTime())) return escapeHTML(dateStr);
    return dt.toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  }

  function formatDateMedium(dateStr) {
    if (!dateStr) return { month: "", day: "", year: "", weekday: "" };
    var parts = String(dateStr).split("-");
    if (parts.length !== 3) return { month: "", day: String(dateStr), year: "", weekday: "" };
    var y = Number(parts[0]);
    var m = Number(parts[1]);
    var d = Number(parts[2]);
    var dt = new Date(y, m - 1, d);
    if (isNaN(dt.getTime())) return { month: "", day: String(dateStr), year: "", weekday: "" };
    return {
      month: dt.toLocaleDateString(undefined, { month: "short" }).toUpperCase(),
      day: String(dt.getDate()),
      year: String(dt.getFullYear()),
      weekday: dt.toLocaleDateString(undefined, { weekday: "long" })
    };
  }

  function formatTime(timeStr) {
    if (!timeStr) return "";
    var parts = String(timeStr).split(":");
    if (parts.length < 2) return String(timeStr);
    var h = Number(parts[0]);
    var m = Number(parts[1]);
    if (isNaN(h) || isNaN(m)) return String(timeStr);
    var dt = new Date();
    dt.setHours(h, m, 0, 0);
    return dt.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  }

  function todayISO() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, "0");
    var d = String(now.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + d;
  }

  function showMessage(el, text, type) {
    if (!el) return;
    el.className = "form-message show " + (type === "error" ? "is-error" : type === "success" ? "is-success" : "is-info");
    el.textContent = text;
  }

  function clearMessage(el) {
    if (!el) return;
    el.className = "form-message";
    el.textContent = "";
  }

  function setButtonLoading(btn, isLoading, loadingText) {
    if (!btn) return;
    var label = btn.querySelector(".btn-label");
    if (!btn.dataset.originalLabel) {
      btn.dataset.originalLabel = label ? label.textContent : btn.textContent;
    }
    btn.disabled = !!isLoading;
    btn.classList.toggle("is-loading", !!isLoading);
    if (label) {
      label.textContent = isLoading ? loadingText : btn.dataset.originalLabel;
    } else {
      btn.textContent = isLoading ? loadingText : btn.dataset.originalLabel;
    }
  }

  function setStatusMessage(el, text, isError) {
    if (!el) return;
    el.textContent = text || "";
    el.className = "status-message" + (isError ? " is-error" : "");
  }

  function getConfig() {
    return window.MARS_CONFIG || {};
  }

  function applyConfigToPage() {
    var cfg = getConfig();
    var yearEl = document.getElementById("footer-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    var email = String(cfg.HUB_EMAIL || cfg.BAND_EMAIL || "").trim();
    var phone = String(cfg.HUB_PHONE || cfg.BAND_PHONE || "").trim();
    var location = String(cfg.HUB_LOCATION || cfg.BAND_LOCATION || "").trim();

    function setEmailLink(id) {
      var el = document.getElementById(id);
      if (el && email) {
        el.textContent = email;
        el.setAttribute("href", "mailto:" + email);
      }
    }
    function setText(id, value) {
      var el = document.getElementById(id);
      if (el && value) el.textContent = value;
    }

    setEmailLink("footer-email");
    setEmailLink("contact-email-link");
    setEmailLink("booking-email-link");
    setText("footer-phone", phone);
    setText("contact-phone", phone);
    setText("booking-phone", phone);
    setText("footer-location", location);
    setText("contact-location", location);

    // Social links
    var socials = cfg.SOCIAL || {};
    var socialLinks = document.querySelectorAll("[data-social]");
    socialLinks.forEach(function (link) {
      var key = link.getAttribute("data-social");
      var val = socials && socials[key] ? String(socials[key]).trim() : "";
      if (!val) {
        // Hide if not configured
        link.style.display = "none";
      } else {
        link.style.display = "";
        link.setAttribute("href", val);
      }
    });
  }


  function initHeader() {
    var header = document.getElementById("site-header");
    var toggle = document.getElementById("nav-toggle");
    var nav = document.getElementById("site-nav");

    function updateHeader() {
      if (!header) return;
      if (window.scrollY > 10) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }

    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var isOpen = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
      });

      // Close menu when a nav link is clicked (mobile)
      nav.addEventListener("click", function (e) {
        var link = e.target.closest("a");
        if (link && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open menu");
        }
      });

      // Close menu on Escape
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) {
          nav.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open menu");
          toggle.focus();
        }
      });

      // Reset menu state when resizing to desktop
      var resizeTimer = null;
      window.addEventListener("resize", function () {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(function () {
          if (window.innerWidth > 980 && nav.classList.contains("is-open")) {
            nav.classList.remove("is-open");
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-label", "Open menu");
          }
        }, 100);
      });
    }
  }

  function init() {
    initHeader();
    applyConfigToPage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.MarsCommon = {
    escapeHTML: escapeHTML,
    normalizeText: normalizeText,
    isValidEmail: isValidEmail,
    isValidPhone: isValidPhone,
    formatDateLong: formatDateLong,
    formatDateMedium: formatDateMedium,
    formatTime: formatTime,
    todayISO: todayISO,
    showMessage: showMessage,
    clearMessage: clearMessage,
    setButtonLoading: setButtonLoading,
    setStatusMessage: setStatusMessage,
    getConfig: getConfig
  };
})();
