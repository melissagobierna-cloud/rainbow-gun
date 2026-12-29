const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getJwtSecret() {
  return process.env.JWT_SECRET || 'rainbowgun_dev_secret_change_me_2027';
}

function getSessionDays() {
  const n = parseFloat(process.env.SESSION_DAYS || '10');
  return Number.isFinite(n) && n > 0 ? n : 10;
}

function signUserToken(user) {
  const days = getSessionDays();
  return jwt.sign(
    {
      id: String(user._id),
      username: user.username,
      usernameLower: user.usernameLower,
      role: user.role || 'USER',
      app: 'rainbowgun',
    },
    getJwtSecret(),
    { expiresIn: `${days}d` }
  );
}

function setAuthCookies(res, token, rawDeviceId) {
  const isProd = process.env.NODE_ENV === 'vps' || process.env.NODE_ENV === 'production';
  const maxAgeMs = Math.round(getSessionDays() * 24 * 60 * 60 * 1000);

  if (token) {
    res.cookie('rg_token', token, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: maxAgeMs,
    });
  }
  if (rawDeviceId) {
    res.cookie('rg_device', rawDeviceId, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? 'none' : 'lax',
      maxAge: 365 * 24 * 60 * 60 * 1000,
    });
  }
}

function clearAuthTokenCookie(res) {
  const isProd = process.env.NODE_ENV === 'vps' || process.env.NODE_ENV === 'production';
  res.clearCookie('rg_token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
  });
}

function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const t = authHeader.slice(7).trim();
    if (t) return t;
  }
  if (req.cookies && req.cookies.rg_token) {
    return String(req.cookies.rg_token);
  }
  return null;
}

function sanitizeClientId(raw) {
  if (!raw || typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 96);
  return cleaned.length >= 8 ? cleaned : '';
}

function getClientDeviceIds(req) {
  const ids = new Set();
  const headerId = sanitizeClientId(req.headers['x-client-id']);
  const cookieId = sanitizeClientId(req.cookies && req.cookies.rg_device);
  if (headerId) ids.add(headerId);
  if (cookieId) ids.add(cookieId);
  return Array.from(ids);
}

function hashDeviceId(rawId) {
  const clean = sanitizeClientId(rawId);
  if (!clean) return '';
  return crypto
    .createHash('sha256')
    .update(`${clean}:${getJwtSecret()}:rg-device`)
    .digest('hex');
}

function getClientDeviceHashes(req) {
  return getClientDeviceIds(req).map(hashDeviceId).filter(Boolean);
}

async function optionalAuth(req, _res, next) {
  req.user = null;
  req.tokenPayload = null;
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded || decoded.app !== 'rainbowgun' || !decoded.id) {
      return next();
    }
    const user = await User.findById(decoded.id);
    if (user) {
      req.user = user;
      req.tokenPayload = decoded;
    }
  } catch {
    // Token inválido o expirado: continuar como invitado
  }
  return next();
}

async function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({
      ok: false,
      code: 'AUTH_REQUIRED',
      error: 'Necesitás iniciar sesión para realizar esta acción.',
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded || decoded.app !== 'rainbowgun' || !decoded.id) {
      return res.status(401).json({
        ok: false,
        code: 'INVALID_TOKEN',
        error: 'Sesión inválida. Volvé a iniciar sesión.',
      });
    }
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        ok: false,
        code: 'USER_NOT_FOUND',
        error: 'La cuenta asociada a esta sesión ya no existe.',
      });
    }
    req.user = user;
    req.tokenPayload = decoded;
    return next();
  } catch {
    return res.status(401).json({
      ok: false,
      code: 'TOKEN_EXPIRED',
      error: 'Tu sesión expiró. Iniciá sesión nuevamente.',
    });
  }
}

module.exports = {
  getJwtSecret,
  getSessionDays,
  signUserToken,
  setAuthCookies,
  clearAuthTokenCookie,
  extractToken,
  sanitizeClientId,
  getClientDeviceIds,
  hashDeviceId,
  getClientDeviceHashes,
  optionalAuth,
  requireAuth,
};
