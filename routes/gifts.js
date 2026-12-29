const express = require('express');
const User = require('../models/User');
const Gift = require('../models/Gift');
const {
  optionalAuth,
  requireAuth,
  getClientDeviceHashes,
} = require('../middleware/auth');

const router = express.Router();

// Mismas 20 variaciones que el motor 3D (fuente de verdad en el servidor)
const MEOWL_VARIATIONS = [
  { id: 0, name: '🥇 Meowl Oro', hue: 0.13, pattern: 'goldRain', aura: 900 },
  { id: 1, name: '💎 Meowl Diamante', hue: 0.52, pattern: 'doubleRing', aura: 850 },
  { id: 2, name: '💖 Meowl Neón Rosa', hue: 0.91, pattern: 'spiral', aura: 500 },
  { id: 3, name: '⚡ Meowl Cyber Cyan', hue: 0.48, pattern: 'supernova', aura: 550 },
  { id: 4, name: '🌌 Meowl Galaxia', hue: 0.76, pattern: 'spiral', aura: 620 },
  { id: 5, name: '☀️ Meowl Fuego Solar', hue: 0.08, pattern: 'fan', aura: 580 },
  { id: 6, name: '💚 Meowl Esmeralda', hue: 0.38, pattern: 'doubleRing', aura: 600 },
  { id: 7, name: '🌈 Meowl Arcoíris 67', hue: 0.83, pattern: 'supernova', aura: 1000 },
  { id: 8, name: '👻 Meowl Fantasma', hue: 0.55, pattern: 'fountain', aura: 520 },
  { id: 9, name: '❤️ Meowl Rubí', hue: 0.97, pattern: 'fan', aura: 680 },
  { id: 10, name: '🔮 Meowl Amatista', hue: 0.79, pattern: 'spiral', aura: 640 },
  { id: 11, name: '❄️ Meowl Hielo Ártico', hue: 0.54, pattern: 'doubleRing', aura: 560 },
  { id: 12, name: '🌋 Meowl Lava', hue: 0.04, pattern: 'supernova', aura: 670 },
  { id: 13, name: '🍭 Meowl Pastel Dream', hue: 0.89, pattern: 'fountain', aura: 490 },
  { id: 14, name: '🔋 Meowl Turbo Verde', hue: 0.44, pattern: 'fan', aura: 540 },
  { id: 15, name: '🌠 Meowl Estelar', hue: 0.65, pattern: 'spiral', aura: 690 },
  { id: 16, name: '🪩 Meowl Platino', hue: 0.15, pattern: 'goldRain', aura: 880 },
  { id: 17, name: '🌅 Meowl Sunset', hue: 0.93, pattern: 'fountain', aura: 590 },
  { id: 18, name: '🌿 Meowl Menta', hue: 0.46, pattern: 'doubleRing', aura: 510 },
  { id: 19, name: '🎆 Meowl 2027 Real', hue: 0.12, pattern: 'supernova', aura: 1200 },
];

// Rate limiter liviano en memoria para envíos de regalos
const giftRateBuckets = new Map();
function checkGiftRateLimit(key) {
  if (process.env.DISABLE_RATE_LIMIT === '1') return true;
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxPerWindow = 40;
  const list = (giftRateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (list.length >= maxPerWindow) {
    giftRateBuckets.set(key, list);
    return false;
  }
  list.push(now);
  giftRateBuckets.set(key, list);
  return true;
}

// GET /api/sky/:username — Carga el cielo público y los regalos de una cuenta registrada
router.get('/sky/:username', optionalAuth, async (req, res) => {
  try {
    const raw = String(req.params.username || '').trim();
    if (!raw) {
      return res.status(400).json({ ok: false, error: 'Falta el nombre de usuario.' });
    }

    const recipient = await User.findOne({ usernameLower: raw.toLowerCase() }).select('+knownDeviceIds');
    if (!recipient) {
      return res.status(404).json({
        ok: false,
        code: 'RECIPIENT_NO_ACCOUNT',
        error: 'Esa cuenta no existe. Para recibir regalos hay que tener una cuenta registrada en MEOWL AURA.',
      });
    }

    const gifts = await Gift.find({ recipient: recipient._id })
      .sort({ createdAt: -1 })
      .limit(1000);

    const isOwner = Boolean(req.user && String(req.user._id) === String(recipient._id));
    const viewerDeviceHashes = getClientDeviceHashes(req);
    const known = Array.isArray(recipient.knownDeviceIds) ? recipient.knownDeviceIds : [];
    const isSameDeviceAsOwner =
      !isOwner && viewerDeviceHashes.some((h) => known.includes(h));

    const canSendGift = !isOwner && !isSameDeviceAsOwner;
    const cannotSendReason = canSendGift ? null : 'SELF_GIFT_FORBIDDEN';

    return res.json({
      ok: true,
      owner: recipient.toPublicProfile(),
      gifts: gifts.map((g) => g.toPublicDTO()),
      viewer: {
        isOwner,
        isLoggedIn: Boolean(req.user),
        canSendGift,
        cannotSendReason,
      },
    });
  } catch (err) {
    console.error('[sky/:username] error:', err.message);
    return res.status(500).json({ ok: false, error: 'Error al cargar el cielo del usuario.' });
  }
});

// GET /api/gifts/mine — Regalos y cielo de la cuenta logueada
router.get('/gifts/mine', requireAuth, async (req, res) => {
  try {
    const gifts = await Gift.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(1000);

    return res.json({
      ok: true,
      owner: req.user.toPrivateProfile(),
      gifts: gifts.map((g) => g.toPublicDTO()),
      viewer: {
        isOwner: true,
        isLoggedIn: true,
        canSendGift: false,
        cannotSendReason: 'SELF_GIFT_FORBIDDEN',
      },
    });
  } catch (err) {
    console.error('[gifts/mine] error:', err.message);
    return res.status(500).json({ ok: false, error: 'Error al cargar tus regalos.' });
  }
});

// POST /api/gifts — CUALQUIERA puede dejar un regalo SIN necesidad de cuenta.
// Reglas MEOWL AURA:
//   1. El destinatario DEBE tener una cuenta registrada (si no -> 404).
//   2. NO se permiten autoregalos (ni logueado ni desde el mismo dispositivo del dueño -> 403).
//   3. El remitente NO necesita tener cuenta (puede ser invitado/anónimo o usuario logueado).
router.post('/gifts', optionalAuth, async (req, res) => {
  try {
    const recipientRaw = String(req.body.recipientUsername || req.body.code || '').trim();
    const giftName = String(req.body.giftName || '').trim();
    const message = String(req.body.message || req.body.msg || '').trim();
    const guestSenderName = String(req.body.senderName || '').trim().slice(0, 30);

    if (!recipientRaw) {
      return res.status(400).json({
        ok: false,
        code: 'RECIPIENT_REQUIRED',
        error: 'Indicá el usuario de la cuenta que va a recibir el regalo. Para recibir regalos hay que tener una cuenta.',
      });
    }

    if (!giftName || giftName.length > 30) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_GIFT_NAME',
        error: 'Escribí el nombre del Meowl regalo (entre 1 y 30 caracteres).',
      });
    }

    if (!message || message.length > 140) {
      return res.status(400).json({
        ok: false,
        code: 'INVALID_MESSAGE',
        error: 'Escribí una dedicatoria para tu regalo (entre 1 y 140 caracteres).',
      });
    }

    const recipient = await User.findOne({
      usernameLower: recipientRaw.toLowerCase(),
    }).select('+knownDeviceIds');

    // Regla 3: si quieres recibir regalo debes tener una cuenta
    if (!recipient) {
      return res.status(404).json({
        ok: false,
        code: 'RECIPIENT_NO_ACCOUNT',
        error: 'Esa cuenta no existe. Para recibir regalos esa persona debe tener una cuenta en MEOWL AURA.',
      });
    }

    // Regla 2a: no puedes dejarte autoregalos (sesión logueada == destinatario)
    if (req.user && String(req.user._id) === String(recipient._id)) {
      return res.status(403).json({
        ok: false,
        code: 'SELF_GIFT_FORBIDDEN',
        error: 'No puedes dejarte autoregalos. Compartí tu link para que otros te dejen regalos.',
      });
    }

    // Regla 2b: no puedes dejarte autoregalos cerrando sesión desde tu propio navegador/dispositivo
    const viewerDeviceHashes = getClientDeviceHashes(req);
    const knownDevices = Array.isArray(recipient.knownDeviceIds) ? recipient.knownDeviceIds : [];
    if (viewerDeviceHashes.some((h) => knownDevices.includes(h))) {
      return res.status(403).json({
        ok: false,
        code: 'SELF_GIFT_FORBIDDEN',
        error: 'No puedes dejarte autoregalos desde tu propio navegador/dispositivo.',
      });
    }

    // Anti-spam liviano
    const rateKey = viewerDeviceHashes[0] || req.ip || 'anon';
    if (!checkGiftRateLimit(rateKey)) {
      return res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        error: 'Enviaste muchos regalos seguidos. Esperá unos minutos e intentá de nuevo.',
      });
    }

    // Regla 1: cualquier usuario puede dejar un regalo sin necesidad de cuenta
    const senderUser = req.user ? req.user._id : null;
    const senderIsGuest = !req.user;
    const senderName = req.user
      ? req.user.username
      : (guestSenderName || 'Anónimo');

    const seed = Math.floor(Math.random() * 999999) + 1;
    const varIdx = Math.abs(seed) % MEOWL_VARIATIONS.length;
    const variation = MEOWL_VARIATIONS[varIdx];

    const giftDoc = await Gift.create({
      recipient: recipient._id,
      recipientUsernameLower: recipient.usernameLower,
      senderUser,
      senderName,
      senderIsGuest,
      senderDeviceHash: viewerDeviceHashes[0] || '',
      giftName,
      message,
      seed,
      varIdx,
      powerId: variation.pattern,
      hue: variation.hue,
      auraBonus: variation.aura,
    });

    const updatedRecipient = await User.findByIdAndUpdate(
      recipient._id,
      { $inc: { offeringsTotal: 1, aura: variation.aura } },
      { new: true }
    );

    return res.status(201).json({
      ok: true,
      gift: giftDoc.toPublicDTO(),
      recipient: {
        username: updatedRecipient.username,
        displayName: updatedRecipient.displayName || updatedRecipient.username,
        aura: updatedRecipient.aura,
        offeringsTotal: updatedRecipient.offeringsTotal,
      },
    });
  } catch (err) {
    console.error('[POST /gifts] error:', err.message);
    return res.status(500).json({ ok: false, error: 'Error al enviar el regalo.' });
  }
});

// DELETE /api/gifts/:id — Sólo el dueño de la cuenta receptora puede borrar un regalo de su cielo
router.delete('/gifts/:id', requireAuth, async (req, res) => {
  try {
    const gift = await Gift.findById(req.params.id);
    if (!gift) {
      return res.status(404).json({ ok: false, error: 'Regalo no encontrado.' });
    }
    if (String(gift.recipient) !== String(req.user._id)) {
      return res.status(403).json({ ok: false, error: 'No tenés permiso para borrar este regalo.' });
    }

    await Gift.deleteOne({ _id: gift._id });
    const remainingCount = await Gift.countDocuments({ recipient: req.user._id });
    await User.findByIdAndUpdate(req.user._id, {
      $set: { offeringsTotal: remainingCount },
    });

    return res.json({
      ok: true,
      deletedId: String(gift._id),
      offeringsTotal: remainingCount,
    });
  } catch (err) {
    console.error('[DELETE /gifts/:id] error:', err.message);
    return res.status(500).json({ ok: false, error: 'Error al borrar el regalo.' });
  }
});

// GET /api/leaderboard — Top cielos públicos con cuenta registrada
router.get('/leaderboard', async (_req, res) => {
  try {
    const top = await User.find({})
      .sort({ offeringsTotal: -1, aura: -1 })
      .limit(12)
      .select('username displayName aura offeringsTotal createdAt')
      .lean();

    return res.json({
      ok: true,
      skies: top.map((u) => ({
        username: u.username,
        displayName: u.displayName || u.username,
        aura: u.aura || 0,
        offeringsTotal: u.offeringsTotal || 0,
      })),
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: 'Error al listar cielos.' });
  }
});

module.exports = router;
