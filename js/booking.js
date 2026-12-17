/**
 * Mars Music Hub - Booking form (PHP API version, multi-band)
 * Validates input, loads confirmed dates for the chosen band, and sends a
 * PENDING request. A request is never a confirmed booking.
 */
(function () {
  "use strict";

  var MC = window.MarsCommon;
  var confirmedDates = new Set();
  var isSubmitting = false;
  var selectedBand = null;

  function getEls() {
    return {
      form: document.getElementById("booking-form"),
      band: document.getElementById("booking-band"),
      bandNote: document.getElementById("booking-band-note"),
      name: document.getElementById("booking-name"),
      email: document.getElementById("booking-email"),
      phone: document.getElementById("booking-phone-input"),
      date: document.getElementById("booking-date"),
      eventType: document.getElementById("booking-event-type"),
      venue: document.getElementById("booking-venue"),
      message: document.getElementById("booking-message"),
      submit: document.getElementById("booking-submit-btn"),
      formMessage: document.getElementById("booking-form-message"),
      charCurrent: document.getElementById("message-char-current"),
      dateHint: document.getElementById("date-hint")
    };
  }

  function setError(field, message) {
    if (!field) return;
    var errIdMap = {
      "booking-band": "err-band",
      "booking-name": "err-name",
      "booking-email": "err-email",
      "booking-phone-input": "err-phone",
      "booking-date": "err-date",
      "booking-event-type": "err-event-type",
      "booking-venue": "err-venue",
      "booking-message": "err-message"
    };
    var errEl = document.getElementById(errIdMap[field.id]);
    if (errEl) errEl.textContent = message || "";
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function clearAllErrors() {
    var els = getEls();
    [els.band, els.name, els.email, els.phone, els.date, els.eventType, els.venue, els.message].forEach(function (f) {
      setError(f, "");
    });
  }

  function validate() {
    var els = getEls();
    var valid = true;
    var firstInvalid = null;

    var band = els.band ? els.band.value : "";
    var name = MC.normalizeText(els.name.value);
    var email = MC.normalizeText(els.email.value).toLowerCase();
    var phone = MC.normalizeText(els.phone.value);
    var date = MC.normalizeText(els.date.value);
    var eventType = MC.normalizeText(els.eventType.value);
    var venue = MC.normalizeText(els.venue.value);
    var message = String(els.message.value || "").trim();

    clearAllErrors();

    if (!band) {
      setError(els.band, "Please choose the band you want to book.");
      valid = false; firstInvalid = firstInvalid || els.band;
    }
    if (name.length < 2) {
      setError(els.name, "Please enter your full name (at least 2 characters).");
      valid = false; firstInvalid = firstInvalid || els.name;
    } else if (name.length > 100) {
      setError(els.name, "Name is too long (max 100 characters).");
      valid = false; firstInvalid = firstInvalid || els.name;
    }

    if (!email) {
      setError(els.email, "Please enter your email address.");
      valid = false; firstInvalid = firstInvalid || els.email;
    } else if (!MC.isValidEmail(email)) {
      setError(els.email, "Please enter a valid email address (like you@example.com).");
      valid = false; firstInvalid = firstInvalid || els.email;
    } else if (email.length > 200) {
      setError(els.email, "Email is too long.");
      valid = false; firstInvalid = firstInvalid || els.email;
    }

    if (!phone) {
      setError(els.phone, "Please enter a phone number.");
      valid = false; firstInvalid = firstInvalid || els.phone;
    } else if (!MC.isValidPhone(phone)) {
      setError(els.phone, "Please enter a valid phone number.");
      valid = false; firstInvalid = firstInvalid || els.phone;
    }

    var today = MC.todayISO();
    if (!date) {
      setError(els.date, "Please select an event date.");
      valid = false; firstInvalid = firstInvalid || els.date;
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError(els.date, "Please enter a valid date.");
      valid = false; firstInvalid = firstInvalid || els.date;
    } else if (date < today) {
      setError(els.date, "That date is in the past. Please choose a future date.");
      valid = false; firstInvalid = firstInvalid || els.date;
    } else if (confirmedDates.has(date)) {
      setError(els.date, "That date is already confirmed for " + (selectedBand ? selectedBand.name : "this band") + ". Please choose another date.");
      valid = false; firstInvalid = firstInvalid || els.date;
    }

    if (!eventType) {
      setError(els.eventType, "Please select an event type.");
      valid = false; firstInvalid = firstInvalid || els.eventType;
    }

    if (venue.length < 2) {
      setError(els.venue, "Please enter the venue name and location.");
      valid = false; firstInvalid = firstInvalid || els.venue;
    } else if (venue.length > 200) {
      setError(els.venue, "Venue is too long (max 200 characters).");
      valid = false; firstInvalid = firstInvalid || els.venue;
    }

    if (message.length > 1000) {
      setError(els.message, "Message is too long (max 1000 characters).");
      valid = false; firstInvalid = firstInvalid || els.message;
    }

    return {
      valid: valid,
      firstInvalid: firstInvalid,
      values: {
        band: band,
        name: name,
        email: email,
        phone: phone,
        event_date: date,
        event_type: eventType,
        venue: venue,
        message: message
      }
    };
  }

  function updateCharCount() {
    var els = getEls();
    if (!els.message || !els.charCurrent) return;
    els.charCurrent.textContent = String(els.message.value.length);
  }

  function updateBandNote() {
    var els = getEls();
    if (!els.bandNote) return;
    if (!selectedBand) {
      els.bandNote.textContent = "Choose a band to see their confirmed dates.";
      return;
    }
    els.bandNote.textContent = selectedBand.genre
      ? selectedBand.name + " — " + selectedBand.genre
      : selectedBand.name;
  }

  function friendlyErrorMessage(err) {
    var msg = (err && err.message) ? String(err.message) : "Something went wrong.";
    var lower = msg.toLowerCase();

    if (lower.indexOf("already confirmed") !== -1) {
      return "That date was just confirmed for " + (selectedBand ? selectedBand.name : "this band") + ". Please choose a different date.";
    }
    if (lower.indexOf("3 pending") !== -1) {
      return "You already have 3 pending booking requests with this email. Please wait for us to respond before sending another.";
    }
    if (lower.indexOf("24 hours") !== -1) {
      return "Too many booking requests were sent from this email in the last 24 hours. Please try again later.";
    }
    if (lower.indexOf("in the past") !== -1) {
      return "That event date is in the past. Please choose a future date.";
    }
    if (lower.indexOf("can't reach") !== -1 || lower.indexOf("failed to fetch") !== -1) {
      return "Network error. Start WAMPServer and open the site from http://localhost/, then try again.";
    }
    if (lower.indexOf("security token") !== -1 || lower.indexOf("reload the page") !== -1) {
      return "Your security token expired. Refresh the page and try again.";
    }
    return msg;
  }

  async function loadConfirmedDates() {
    var els = getEls();
    if (!window.MarsApi || !window.MarsBands || !els.band) return;

    var slug = els.band.value || "";
    selectedBand = window.MarsBands.get(slug);
    updateBandNote();

    // Stop an in-flight answer from an older band from overwriting the new one.
    var requestedSlug = slug;
    try {
      var data = await window.MarsApi.bookings.confirmedDates(slug);
      if (els.band.value !== requestedSlug) return;
      confirmedDates = new Set();
      ((data && data.dates) || []).forEach(function (d) {
        if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) confirmedDates.add(d);
      });

      if (els.dateHint) {
        var name = selectedBand ? selectedBand.name : "this band";
        els.dateHint.textContent = confirmedDates.size > 0
          ? "Dates already confirmed for " + name + " are unavailable. Pick another date."
          : "No dates are blocked for " + name + " right now.";
      }
    } catch (err) {
      console.warn("Could not load confirmed dates:", err);
      if (els.band.value !== requestedSlug) return;
      confirmedDates = new Set();
      if (els.dateHint) {
        els.dateHint.textContent = "We couldn’t load unavailable dates right now. You can still submit — we’ll confirm availability.";
      }
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (isSubmitting) return;

    var els = getEls();
    MC.clearMessage(els.formMessage);

    if (!window.MarsApi || !window.MarsBands) {
      MC.showMessage(els.formMessage, "The site API could not be loaded. Make sure js/api.js and js/bands.js are included.", "error");
      return;
    }

    var result = validate();
    if (!result.valid) {
      MC.showMessage(els.formMessage, "Please fix the highlighted fields and try again.", "error");
      if (result.firstInvalid && typeof result.firstInvalid.focus === "function") result.firstInvalid.focus();
      return;
    }

    isSubmitting = true;
    MC.setButtonLoading(els.submit, true, "Sending...");

    try {
      var data = await window.MarsApi.bookings.create(result.values);
      els.form.reset();
      updateCharCount();
      clearAllErrors();
      confirmedDates = new Set();
      MC.showMessage(
        els.formMessage,
        "Thanks! Your request for " + (data.band || (selectedBand ? selectedBand.name : "the band")) + " was sent. We’ll get back to you to confirm availability. This request is NOT a confirmed booking yet.",
        "success"
      );
      els.formMessage.scrollIntoView({ block: "nearest", behavior: "smooth" });
      loadConfirmedDates();
    } catch (err) {
      console.error("Booking submit error:", err);
      MC.showMessage(els.formMessage, friendlyErrorMessage(err), "error");
      var msg = (err && err.message ? String(err.message).toLowerCase() : "");
      if (msg.indexOf("already confirmed") !== -1 || msg.indexOf("duplicate") !== -1) {
        setError(els.date, "That date is already confirmed for this band. Please choose a different date.");
        loadConfirmedDates();
        els.date.focus();
      }
    } finally {
      isSubmitting = false;
      MC.setButtonLoading(els.submit, false, "Send Booking Request");
    }
  }

  function attachLiveValidation() {
    var els = getEls();
    [els.name, els.email, els.phone, els.date, els.eventType, els.venue, els.message].forEach(function (field) {
      if (!field) return;
      field.addEventListener("input", function () { setError(field, ""); });
      field.addEventListener("change", function () { setError(field, ""); });
    });
  }

  function init() {
    var els = getEls();
    if (!els.form) return;
    if (els.date) els.date.min = MC.todayISO();

    updateCharCount();
    if (els.message) els.message.addEventListener("input", updateCharCount);
    attachLiveValidation();
    els.form.addEventListener("submit", handleSubmit);

    if (els.band && window.MarsBands) {
      window.MarsBands.load().then(function () {
        window.MarsBands.initSelect(els.band, {
          includeAll: false,
          onChange: function () {
            setError(els.band, "");
            confirmedDates = new Set();
            loadConfirmedDates();
          }
        });
        selectedBand = window.MarsBands.get(els.band.value);
        updateBandNote();
        loadConfirmedDates();
      }).catch(function (err) {
        console.warn("Band list could not load:", err);
        MC.showMessage(els.formMessage, "We couldn’t load the band list. Start WAMPServer and refresh this page.", "error");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
