const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { sendResetPasswordEmail } = require('../utils/mailer');
const {
  signUserToken,
  setAuthCookies,
  clearAuthTokenCookie,
  getClientDeviceIds,
  getClientDeviceHashes,
  requireAuth,
} = require('../middleware/auth');

const router = express.Router();

const USERNAME_RE = /^[a-zA-Z0-9_-]{3,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ACCESSORIES = new Set(['gun', 'violin', 'beer', 'none']);

function normalizeUsername(raw) {
  return String(raw || '').trim();
}

function appendDeviceHashes(existing, newHashes) {
  const merged = Array.isArray(existing) ? existing.slice() : [];
  for (const h of newHashes) {
    if (h && !merged.includes(h)) {
      merged.push(h);
    }
  }
  return merged.slice(-12);
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const username = normalizeUsername(req.body.username);
    const password = String(req.body.password || '');
    const rawEmail = String(req.body.email || '').trim().toLowerCase();
    const displayName = String(req.body.displayName || '').trim().slice(0, 40);

    if (!USERNAME_RE.test(username)) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_USERNAME',
        error: 'El usuario debe tener entre 3 y 20 caracteres (solo letras, números, guion y guion bajo).',
      });
    }

    if (password.length < 6 || password.length > 72) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_PASSWORD',
        error: 'La contraseña debe tener entre 6 y 72 caracteres.',
      });
    }

    if (rawEmail && !EMAIL_RE.test(rawEmail)) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_EMAIL',
        error: 'El email ingresado no es válido.',
      });
    }

    const usernameLower = username.toLowerCase();
    const existingByUser = await User.findOne({ usernameLower }).lean();
    if (existingByUser) {
      return res.status(409).json({
        ok: false,
        code: 'USERNAME_TAKEN',
        error: 'Ese nombre de usuario ya está registrado. Probá otro o iniciá sesión.',
      });
    }

    if (rawEmail) {
      const existingByEmail = await User.findOne({ email: rawEmail }).lean();
      if (existingByEmail) {
        return res.status(409).json({
          ok: false,
          code: 'EMAIL_TAKEN',
          error: 'Ese email ya está asociado a otra cuenta.',
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const deviceIds = getClientDeviceIds(req);
    const deviceHashes = getClientDeviceHashes(req);

    const userDoc = new User({
      username,
      usernameLower,
      email: rawEmail || undefined,
      passwordHash,
      displayName: displayName || username,
      knownDeviceIds: deviceHashes,
      origin: 'rainbowgun',
      meta: {
        lastLogin: new Date(),
        loginCount: 1,
      },
    });

    await userDoc.save();

    const token = signUserToken(userDoc);
    setAuthCookies(res, token, deviceIds[0] || null);

    return res.status(201).json({
      ok: true,
      token,
      user: userDoc.toPrivateProfile(),
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({
        ok: false,
        code: 'DUPLICATE_ACCOUNT',
        error: 'El usuario o email ya existe.',
      });
    }
    console.error('[auth/register] error:', err.message);
    return res.status(500).json({ ok: false, error: 'Error al registrar la cuenta.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const identifier = String(req.body.identifier || req.body.username || req.body.email || '').trim();
    const password = String(req.body.password || '');

    if (!identifier || !password) {
      return res.status(400).json({
        ok: false,
        code: 'MISSING_CREDENTIALS',
        error: 'Ingresá tu usuario (o email) y tu contraseña.',
      });
    }

    const idLower = identifier.toLowerCase();
    const query = idLower.includes('@')
      ? { email: idLower }
      : { usernameLower: idLower };

    const userDoc = await User.findOne(query).select('+passwordHash +knownDeviceIds');
    if (!userDoc) {
      return res.status(401).json({
        ok: false,
        code: 'INVALID_CREDENTIALS',
        error: 'Usuario o contraseña incorrectos.',
      });
    }

    const valid = await bcrypt.compare(password, userDoc.passwordHash);
    if (!valid) {
      return res.status(401).json({
        ok: false,
        code: 'INVALID_CREDENTIALS',
        error: 'Usuario o contraseña incorrectos.',
      });
    }

    const deviceIds = getClientDeviceIds(req);
    const deviceHashes = getClientDeviceHashes(req);
    userDoc.knownDeviceIds = appendDeviceHashes(userDoc.knownDeviceIds, deviceHashes);
    userDoc.meta = {
      lastLogin: new Date(),
      loginCount: ((userDoc.meta && userDoc.meta.loginCount) || 0) + 1,
    };
    await userDoc.save();

    const token = signUserToken(userDoc);
    setAuthCookies(res, token, deviceIds[0] || null);

    return res.json({
      ok: true,
      token,
      user: userDoc.toPrivateProfile(),
    });
  } catch (err) {
    console.error('[auth/login] error:', err.message);
    return res.status(500).json({ ok: false, error: 'Error al iniciar sesión.' });
  }
});

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  clearAuthTokenCookie(res);
  return res.json({ ok: true, message: 'Sesión cerrada correctamente.' });
});

// GET /api/auth/me & GET /api/auth/verify (con renovación deslizante de token)
async function handleVerify(req, res) {
  const refreshedToken = signUserToken(req.user);
  const deviceIds = getClientDeviceIds(req);
  setAuthCookies(res, refreshedToken, deviceIds[0] || null);
  return res.json({
    ok: true,
    loggedIn: true,
    token: refreshedToken,
    user: req.user.toPrivateProfile(),
  });
}

router.get('/me', requireAuth, handleVerify);
router.get('/verify', requireAuth, handleVerify);

// PATCH /api/auth/profile
router.patch('/profile', requireAuth, async (req, res) => {
  try {
    const userDoc = req.user;
    const { displayName, greeting, accessory, email } = req.body || {};

    if (typeof displayName === 'string') {
      const cleaned = displayName.trim().slice(0, 40);
      if (cleaned) userDoc.displayName = cleaned;
    }

    if (typeof greeting === 'string') {
      const cleaned = greeting.trim().slice(0, 120);
      if (cleaned) userDoc.greeting = cleaned;
    }

    if (typeof accessory === 'string') {
      if (!VALID_ACCESSORIES.has(accessory)) {
        return res.status(400).json({ ok: false, error: 'Accesorio inválido.' });
      }
      userDoc.accessory = accessory;
    }

    if (typeof email === 'string') {
      const rawEmail = email.trim().toLowerCase();
      if (rawEmail && !EMAIL_RE.test(rawEmail)) {
        return res.status(400).json({ ok: false, error: 'Email inválido.' });
      }
      if (rawEmail && rawEmail !== userDoc.email) {
        const clash = await User.findOne({ email: rawEmail, _id: { $ne: userDoc._id } }).lean();
        if (clash) {
          return res.status(409).json({ ok: false, error: 'Ese email ya está en uso por otra cuenta.' });
        }
        userDoc.email = rawEmail;
      }
    }

    await userDoc.save();
    return res.json({ ok: true, user: userDoc.toPrivateProfile() });
  } catch (err) {
    console.error('[auth/profile] error:', err.message);
    return res.status(500).json({ ok: false, error: 'Error al actualizar el perfil.' });
  }
});

// POST /api/auth/aura (persiste aura farmeada disparando arcoíris / fuegos artificiales)
router.post('/aura', requireAuth, async (req, res) => {
  try {
    const auraDelta = Math.max(0, Math.min(50000, Math.floor(Number(req.body.auraDelta) || 0)));
    const shotsDelta = Math.max(0, Math.min(500, Math.floor(Number(req.body.shotsDelta) || 0)));

    if (auraDelta === 0 && shotsDelta === 0) {
      return res.json({
        ok: true,
        aura: req.user.aura || 0,
        shotsCount: req.user.shotsCount || 0,
      });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $inc: { aura: auraDelta, shotsCount: shotsDelta } },
      { new: true }
    );

    return res.json({
      ok: true,
      aura: updated.aura,
      shotsCount: updated.shotsCount,
    });
  } catch (err) {
    console.error('[auth/aura] error:', err.message);
    return res.status(500).json({ ok: false, error: 'Error al guardar Aura.' });
  }
});

// POST /api/auth/change-password
router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');

    if (newPassword.length < 6 || newPassword.length > 72) {
      return res.status(400).json({
        ok: false,
        error: 'La nueva contraseña debe tener entre 6 y 72 caracteres.',
      });
    }

    const userDoc = await User.findById(req.user._id).select('+passwordHash');
    const ok = await bcrypt.compare(currentPassword, userDoc.passwordHash);
    if (!ok) {
      return res.status(401).json({
        ok: false,
        error: 'La contraseña actual no es correcta.',
      });
    }

    userDoc.passwordHash = await bcrypt.hash(newPassword, 10);
    await userDoc.save();
    return res.json({ ok: true, message: 'Contraseña actualizada correctamente.' });
  } catch (err) {
    console.error('[auth/change-password] error:', err.message);
    return res.status(500).json({ ok: false, error: 'Error al cambiar la contraseña.' });
  }
});

// GET /api/auth/check-username/:username
router.get('/check-username/:username', async (req, res) => {
  try {
    const raw = normalizeUsername(req.params.username);
    if (!USERNAME_RE.test(raw)) {
      return res.json({ ok: true, valid: false, exists: false, available: false });
    }
    const existing = await User.findOne({ usernameLower: raw.toLowerCase() })
      .select('username displayName')
      .lean();
    return res.json({
      ok: true,
      valid: true,
      exists: Boolean(existing),
      available: !existing,
      username: existing ? existing.username : raw,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Error al verificar usuario.' });
  }
});

// --- Recuperación de Contraseña por Email (estilo ArteDigitalData + FullscreenCode) ---
const recoveryRateBuckets = new Map();
function checkRecoveryRateLimit(key) {
  if (process.env.DISABLE_RATE_LIMIT === '1') return true;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 8;
  const list = (recoveryRateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (list.length >= maxAttempts) {
    recoveryRateBuckets.set(key, list);
    return false;
  }
  list.push(now);
  recoveryRateBuckets.set(key, list);
  return true;
}

function hashResetToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken || '')).digest('hex');
}

const GENERIC_FORGOT_MSG =
  'Si la cuenta existe y tiene un email registrado, te enviamos un enlace para restablecer tu contraseña (revisá también Correo no deseado / Spam).';

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  try {
    const rawInput = String(req.body.email || req.body.identifier || req.body.username || '').trim();
    if (!rawInput) {
      return res.status(400).json({
        ok: false,
        code: 'MISSING_IDENTIFIER',
        error: 'Ingresá tu email o tu nombre de usuario para recuperar la contraseña.',
      });
    }

    const rateKey = (getClientDeviceHashes(req)[0] || req.ip || 'anon') + ':forgot';
    if (!checkRecoveryRateLimit(rateKey)) {
      return res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Realizaste demasiados intentos seguidos. Esperá unos minutos e intentá de nuevo.',
      });
    }

    const cleaned = rawInput.toLowerCase().replace(/^@/, '');
    const query = cleaned.includes('@')
      ? { email: cleaned }
      : { usernameLower: cleaned };

    const userDoc = await User.findOne(query).select('+resetPasswordTokenHash +resetPasswordExpires');
    if (!userDoc || !userDoc.email) {
      // No revelamos existencia de cuentas por seguridad (patrón ArteDigitalData / FSCAuth)
      return res.json({
        ok: true,
        success: true,
        message: GENERIC_FORGOT_MSG,
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    userDoc.resetPasswordTokenHash = hashResetToken(rawToken);
    userDoc.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hora
    await userDoc.save();

    await sendResetPasswordEmail({
      email: userDoc.email,
      username: userDoc.username,
      token: rawToken,
    });

    return res.json({
      ok: true,
      success: true,
      message: GENERIC_FORGOT_MSG,
    });
  } catch (err) {
    console.error('[auth/forgot-password] error:', err.message);
    return res.status(500).json({
      ok: false,
      error: 'No se pudo enviar el correo de recuperación en este momento. Intentá de nuevo en unos instantes.',
    });
  }
});

// GET /api/auth/reset-password/validate?token=...
router.get('/reset-password/validate', async (req, res) => {
  try {
    const rawToken = String(req.query.token || '').trim();
    if (!rawToken || rawToken.length < 20) {
      return res.status(400).json({
        ok: false,
        valid: false,
        code: 'INVALID_OR_EXPIRED_TOKEN',
        error: 'El enlace de recuperación es inválido o ha expirado.',
      });
    }

    const userDoc = await User.findOne({
      resetPasswordTokenHash: hashResetToken(rawToken),
      resetPasswordExpires: { $gt: new Date() },
    })
      .select('username displayName')
      .lean();

    if (!userDoc) {
      return res.status(400).json({
        ok: false,
        valid: false,
        code: 'INVALID_OR_EXPIRED_TOKEN',
        error: 'El enlace de recuperación es inválido o ha expirado. Solicitá uno nuevo.',
      });
    }

    return res.json({
      ok: true,
      valid: true,
      username: userDoc.username,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, valid: false, error: 'Error al validar el enlace.' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const rawToken = String(req.body.token || '').trim();
    const newPassword = String(req.body.newPassword || req.body.password || '');

    if (!rawToken) {
      return res.status(400).json({
        ok: false,
        code: 'MISSING_TOKEN',
        error: 'Falta el token de recuperación.',
      });
    }

    if (newPassword.length < 6 || newPassword.length > 72) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_PASSWORD',
        error: 'La nueva contraseña debe tener entre 6 y 72 caracteres.',
      });
    }

    const rateKey = (getClientDeviceHashes(req)[0] || req.ip || 'anon') + ':reset';
    if (!checkRecoveryRateLimit(rateKey)) {
      return res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Demasiados intentos. Esperá unos minutos.',
      });
    }

    const userDoc = await User.findOne({
      resetPasswordTokenHash: hashResetToken(rawToken),
      resetPasswordExpires: { $gt: new Date() },
    }).select('+passwordHash +resetPasswordTokenHash +resetPasswordExpires +knownDeviceIds');

    if (!userDoc) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_OR_EXPIRED_TOKEN',
        error: 'El enlace de recuperación es inválido o ha expirado. Solicitá uno nuevo.',
      });
    }

    userDoc.passwordHash = await bcrypt.hash(newPassword, 10);
    userDoc.resetPasswordTokenHash = undefined;
    userDoc.resetPasswordExpires = undefined;

    const deviceIds = getClientDeviceIds(req);
    const deviceHashes = getClientDeviceHashes(req);
    userDoc.knownDeviceIds = appendDeviceHashes(userDoc.knownDeviceIds, deviceHashes);
    userDoc.meta = {
      lastLogin: new Date(),
      loginCount: ((userDoc.meta && userDoc.meta.loginCount) || 0) + 1,
    };
    await userDoc.save();

    const jwtToken = signUserToken(userDoc);
    setAuthCookies(res, jwtToken, deviceIds[0] || null);

    return res.json({
      ok: true,
      success: true,
      message: '¡Contraseña actualizada con éxito!',
      token: jwtToken,
      user: userDoc.toPrivateProfile(),
    });
  } catch (err) {
    console.error('[auth/reset-password] error:', err.message);
    return res.status(500).json({ ok: false, error: 'Error al restablecer la contraseña.' });
  }
});

module.exports = router;
