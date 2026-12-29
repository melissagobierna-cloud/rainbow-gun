(function () {
  'use strict';

  var host = window.location.hostname || '';
  var isLocal =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '[::1]' ||
    /^192\.168\./.test(host) ||
    /^10\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);

  var BASE = '/rainbowgun';
  var VPS_ORIGIN = 'https://vps-4455523-x.dattaweb.com';
  var PUBLIC_ORIGIN = 'https://fullscreencode.com';

  window.CONFIG = {
    APP_NAME: 'rainbowgun',
    BASE: BASE,
    API_URL: isLocal ? (window.location.origin + BASE + '/api') : (VPS_ORIGIN + BASE + '/api'),
    PUBLIC_URL: isLocal ? (window.location.origin + BASE + '/') : (PUBLIC_ORIGIN + BASE + '/'),
    FSCAUTH_URL: PUBLIC_ORIGIN + '/fscauth',
    IS_LOCAL: isLocal,
  };

  window.RAINBOWGUN_CONFIG = window.CONFIG;
})();
