// =============================================
// MARS MUSIC HUB - ONE CONFIG FILE
// =============================================
// WAMPServer setup (do this once):
//   1. Start WAMPServer.
//   2. Put this whole project folder inside C:\wamp64\www\  (e.g. www\Mars-Music-Hub)
//   3. Open http://localhost/phpmyadmin and Import mars_music_hub.sql.
//   4. Open http://localhost/Mars-Music-Hub/  (NOT file:// and NOT Live Server:
//      the PHP API needs WAMP's localhost server).
//
// You normally do NOT need to change anything below.
// If you rename the project folder, keep API_BASE as "api" (relative to these pages).
window.MARS_CONFIG = {
  // Folder that contains the PHP API files (relative to the HTML pages).
  API_BASE: "api",

  // How often the admin booking inbox refreshes itself, in milliseconds.
  LIVE_REFRESH_MS: 5000,

  // Hub contact details shown on the Contact / Book / Footer areas.
  // Individual band contact details come from the bands table via the API.
  HUB_EMAIL: "bookings@marsmusichub.com",
  HUB_PHONE: "+1 (555) 014-MARS",
  HUB_LOCATION: "Mars, PA, USA",

  // Social links (set to "" to hide a link).
  SOCIAL: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    youtube: "https://youtube.com/"
  }
};
