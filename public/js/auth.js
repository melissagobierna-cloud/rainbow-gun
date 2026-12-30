(function () {
  'use strict';

  var TOKEN_KEY = 'rainbowgun_token';
  var USER_KEY = 'rainbowgun_user';
  var DEVICE_KEY = 'rainbowgun_device_id';

  function getConfig() {
    return window.CONFIG || {
      BASE: '/rainbowgun',
      API_URL: '/rainbowgun/api',
      PUBLIC_URL: window.location.origin + '/rainbowgun/',
    };
  }

  function generateDeviceId() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return 'rg_' + window.crypto.randomUUID().replace(/-/g, '');
      }
      if (window.crypto && window.crypto.getRandomValues) {
        var arr = new Uint8Array(16);
        window.crypto.getRandomValues(arr);
        var hex = Array.from(arr)
          .map(function (b) { return b.toString(16).padStart(2, '0'); })
          .join('');
        return 'rg_' + hex;
      }
    } catch (_) {
      // fallback abajo
    }
    return 'rg_' + String(Date.now()) + '_' + Math.random().toString(36).slice(2, 12);
  }

  function getClientId() {
    try {
      var id = window.localStorage.getItem(DEVICE_KEY);
      if (!id || id.length < 10) {
        id = generateDeviceId();
        window.localStorage.setItem(DEVICE_KEY, id);
      }
      return id;
    } catch (_) {
      if (!window.__rgMemDeviceId) {
        window.__rgMemDeviceId = generateDeviceId();
      }
      return window.__rgMemDeviceId;
    }
  }

  function getToken() {
    try {
      return window.localStorage.getItem(TOKEN_KEY) || '';
    } catch (_) {
      return '';
    }
  }

  function setToken(token) {
    try {
      if (token) window.localStorage.setItem(TOKEN_KEY, token);
      else window.localStorage.removeItem(TOKEN_KEY);
    } catch (_) {
      // ignore storage quota errors
    }
  }

  function getUser() {
    try {
      var raw = window.localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function setUser(user) {
    try {
      if (user) window.localStorage.setItem(USER_KEY, JSON.stringify(user));
      else window.localStorage.removeItem(USER_KEY);
    } catch (_) {
      // ignore
    }
  }

  function clearSession() {
    setToken('');
    setUser(null);
  }

  function parseJwtExp(token) {
    try {
      var parts = token.split('.');
      if (parts.length !== 3) return 0;
      var payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      var json = atob(payload);
      var data = JSON.parse(json);
      return typeof data.exp === 'number' ? data.exp : 0;
    } catch (_) {
      return 0;
    }
  }

  function localTokenExpired(token) {
    if (!token) return true;
    var exp = parseJwtExp(token);
    if (!exp) return false;
    return Date.now() >= exp * 1000;
  }

  function isLoggedIn() {
    var t = getToken();
    return Boolean(t && !localTokenExpired(t) && getUser());
  }

  async function apiFetch(path, options) {
    var cfg = getConfig();
    var opts = options || {};
    var headers = Object.assign(
      {
        Accept: 'application/json',
        'X-Client-Id': getClientId(),
      },
      opts.headers || {}
    );

    if (opts.body && !(opts.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    var token = getToken();
    if (token && !headers.Authorization) {
      headers.Authorization = 'Bearer ' + token;
    }

    var url = cfg.API_URL.replace(/\/$/, '') + path;
    var res;
    try {
      res = await fetch(url, {
        method: opts.method || 'GET',
        headers: headers,
        body: opts.body && typeof opts.body !== 'string' ? JSON.stringify(opts.body) : opts.body,
        credentials: 'same-origin',
      });
    } catch (_) {
      return {
        status: 0,
        ok: false,
        data: {
          ok: false,
          code: 'NETWORK_ERROR',
          error: 'No se pudo conectar con el servidor. Intentá nuevamente en unos segundos.',
        },
      };
    }

    var data = null;
    try {
      data = await res.json();
    } catch (_) {
      data = { ok: false, error: 'Respuesta inesperada del servidor.' };
    }

    return {
      status: res.status,
      ok: res.ok && Boolean(data && data.ok !== false),
      data: data,
    };
  }

  async function register(payload) {
    var res = await apiFetch('/auth/register', {
      method: 'POST',
      body: payload,
    });
    if (res.ok && res.data.token && res.data.user) {
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res;
  }

  async function login(payload) {
    var res = await apiFetch('/auth/login', {
      method: 'POST',
      body: payload,
    });
    if (res.ok && res.data.token && res.data.user) {
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res;
  }

  async function logout() {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch (_) {
      // aun si falla red, limpiar sesion local
    }
    clearSession();
    return { ok: true };
  }

  async function verifySession() {
    var token = getToken();
    if (!token) return { ok: false, user: null };
    if (localTokenExpired(token)) {
      clearSession();
      return { ok: false, user: null };
    }
    try {
      var res = await apiFetch('/auth/verify', { method: 'GET' });
      if (res.ok && res.data.user) {
        if (res.data.token) setToken(res.data.token);
        setUser(res.data.user);
        return { ok: true, user: res.data.user };
      }
      if (res.status === 401 && localTokenExpired(token)) {
        clearSession();
        return { ok: false, user: null };
      }
      if (res.status === 401 && res.data && (res.data.code === 'USER_NOT_FOUND' || res.data.code === 'INVALID_TOKEN' || res.data.code === 'TOKEN_EXPIRED')) {
        clearSession();
        return { ok: false, user: null };
      }
      // Error temporal de red/servidor con token local vigente: no desloguear fantasma
      return { ok: true, user: getUser(), cached: true };
    } catch (_) {
      return { ok: Boolean(getUser()), user: getUser(), cached: true };
    }
  }

  async function updateProfile(fields) {
    var res = await apiFetch('/auth/profile', {
      method: 'PATCH',
      body: fields,
    });
    if (res.ok && res.data.user) {
      setUser(res.data.user);
    }
    return res;
  }

  async function syncAura(auraDelta, shotsDelta) {
    if (!isLoggedIn()) return { ok: false };
    return apiFetch('/auth/aura', {
      method: 'POST',
      body: { auraDelta: auraDelta, shotsDelta: shotsDelta },
    });
  }

  async function getSky(username) {
    return apiFetch('/sky/' + encodeURIComponent(username), { method: 'GET' });
  }

  async function getMyGifts() {
    return apiFetch('/gifts/mine', { method: 'GET' });
  }

  async function sendGift(payload) {
    return apiFetch('/gifts', {
      method: 'POST',
      body: payload,
    });
  }

  async function deleteGift(giftId) {
    return apiFetch('/gifts/' + encodeURIComponent(giftId), {
      method: 'DELETE',
    });
  }

  async function getLeaderboard() {
    return apiFetch('/leaderboard', { method: 'GET' });
  }

  async function forgotPassword(identifier) {
    return apiFetch('/auth/forgot-password', {
      method: 'POST',
      body: { identifier: identifier, email: identifier },
    });
  }

  async function validateResetToken(token) {
    return apiFetch('/auth/reset-password/validate?token=' + encodeURIComponent(token), {
      method: 'GET',
    });
  }

  async function resetPassword(token, newPassword) {
    var res = await apiFetch('/auth/reset-password', {
      method: 'POST',
      body: { token: token, newPassword: newPassword },
    });
    if (res.ok && res.data.token && res.data.user) {
      setToken(res.data.token);
      setUser(res.data.user);
    }
    return res;
  }

  window.RainbowAuth = {
    getClientId: getClientId,
    getToken: getToken,
    getUser: getUser,
    isLoggedIn: isLoggedIn,
    clearSession: clearSession,
    apiFetch: apiFetch,
    register: register,
    login: login,
    logout: logout,
    verifySession: verifySession,
    updateProfile: updateProfile,
    syncAura: syncAura,
    getSky: getSky,
    getMyGifts: getMyGifts,
    sendGift: sendGift,
    deleteGift: deleteGift,
    getLeaderboard: getLeaderboard,
    forgotPassword: forgotPassword,
    validateResetToken: validateResetToken,
    resetPassword: resetPassword,
  };

  // Compatibilidad con helpers FSC
  window.isLoggedIn = isLoggedIn;
  window.getUser = getUser;
})();
