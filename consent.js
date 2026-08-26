(function () {
  "use strict";

  var STORAGE_KEY = "echon_cookie_consent_v1";

  function readPreferences() {
    try {
      var saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
      if (saved && typeof saved.analytics === "boolean" && typeof saved.marketing === "boolean") {
        return saved;
      }
    } catch (error) {
      return null;
    }
    return null;
  }

  function updateGoogleConsent(preferences) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "update", {
      analytics_storage: preferences.analytics ? "granted" : "denied",
      ad_storage: preferences.marketing ? "granted" : "denied",
      ad_user_data: preferences.marketing ? "granted" : "denied",
      ad_personalization: preferences.marketing ? "granted" : "denied"
    });
    window.dataLayer.push({
      event: "echon_consent_update",
      echon_analytics_consent: preferences.analytics ? "granted" : "denied",
      echon_marketing_consent: preferences.marketing ? "granted" : "denied"
    });
  }

  function savePreferences(preferences) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch (error) {
      // Consent still applies for this page when storage is unavailable.
    }
    updateGoogleConsent(preferences);
  }

  function buildConsentControls() {
    var banner = document.createElement("section");
    banner.className = "echon-consent";
    banner.setAttribute("aria-label", "Cookie choices");
    banner.innerHTML =
      '<div class="echon-consent-panel">' +
        '<div class="echon-consent-copy">' +
          '<h2 class="echon-consent-title">Your privacy</h2>' +
          '<p class="echon-consent-text">We use optional cookies to measure site use and identify visiting companies. You can accept, reject, or choose what runs.</p>' +
        '</div>' +
        '<div class="echon-consent-actions">' +
          '<a class="echon-consent-link" href="/privacy.html">Privacy Policy</a>' +
          '<button class="echon-consent-button" type="button" data-consent-reject>Reject optional</button>' +
          '<button class="echon-consent-button" type="button" data-consent-manage>Manage</button>' +
          '<button class="echon-consent-button echon-consent-button--primary" type="button" data-consent-accept>Accept all</button>' +
        '</div>' +
      '</div>';

    var dialog = document.createElement("div");
    dialog.className = "echon-consent-dialog";
    dialog.hidden = true;
    dialog.innerHTML =
      '<section class="echon-consent-dialog-panel" role="dialog" aria-modal="true" aria-labelledby="echon-consent-heading">' +
        '<h2 id="echon-consent-heading">Privacy choices</h2>' +
        '<p>Choose which optional tools can run on this website.</p>' +
        '<label class="echon-consent-option">' +
          '<strong>Necessary</strong>' +
          '<span>These settings keep the site and your privacy choices working.</span>' +
          '<input type="checkbox" checked disabled aria-label="Necessary cookies are always active">' +
        '</label>' +
        '<label class="echon-consent-option">' +
          '<strong>Analytics</strong>' +
          '<span>Helps us understand which pages people use.</span>' +
          '<input type="checkbox" data-consent-analytics>' +
        '</label>' +
        '<label class="echon-consent-option">' +
          '<strong>Marketing</strong>' +
          '<span>Lets Apollo identify companies that visit the site.</span>' +
          '<input type="checkbox" data-consent-marketing>' +
        '</label>' +
        '<div class="echon-consent-dialog-actions">' +
          '<button class="echon-consent-button" type="button" data-consent-cancel>Cancel</button>' +
          '<button class="echon-consent-button echon-consent-button--primary" type="button" data-consent-save>Save choices</button>' +
        '</div>' +
      '</section>';

    var reopen = document.createElement("button");
    reopen.className = "echon-consent-reopen";
    reopen.type = "button";
    reopen.textContent = "Privacy choices";
    reopen.hidden = true;

    document.body.appendChild(banner);
    document.body.appendChild(dialog);
    document.body.appendChild(reopen);

    var analytics = dialog.querySelector("[data-consent-analytics]");
    var marketing = dialog.querySelector("[data-consent-marketing]");
    var lastFocused = null;

    function showDialog() {
      var preferences = readPreferences() || { analytics: false, marketing: false };
      analytics.checked = preferences.analytics;
      marketing.checked = preferences.marketing;
      lastFocused = document.activeElement;
      dialog.hidden = false;
      dialog.querySelector("[data-consent-save]").focus();
    }

    function hideDialog() {
      dialog.hidden = true;
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }

    function finish(preferences) {
      savePreferences(preferences);
      banner.hidden = true;
      dialog.hidden = true;
      reopen.hidden = false;
    }

    banner.querySelector("[data-consent-reject]").addEventListener("click", function () {
      finish({ analytics: false, marketing: false });
    });
    banner.querySelector("[data-consent-accept]").addEventListener("click", function () {
      finish({ analytics: true, marketing: true });
    });
    banner.querySelector("[data-consent-manage]").addEventListener("click", showDialog);
    reopen.addEventListener("click", showDialog);
    dialog.querySelector("[data-consent-cancel]").addEventListener("click", hideDialog);
    dialog.querySelector("[data-consent-save]").addEventListener("click", function () {
      finish({ analytics: analytics.checked, marketing: marketing.checked });
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) hideDialog();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !dialog.hidden) hideDialog();
    });

    if (readPreferences()) {
      banner.hidden = true;
      reopen.hidden = false;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", buildConsentControls);
  } else {
    buildConsentControls();
  }
})();
