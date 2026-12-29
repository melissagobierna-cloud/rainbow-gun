const express = require('express');
const User = require('../models/User');
const Gift = require('../models/Gift');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Contrato universal FSC (§E.2 / apiconfigs §6) — fail-closed:
//   GET {BASE}/api/fsc/assets?username=<usuario>[&userId=<_id>]
//   401 sin credenciales válidas (x-fsc-internal o Bearer del propio usuario)
router.get('/assets', optionalAuth, async (req, res) => {
  try {
    const username = String(req.query.username || '').trim();
    const userId = String(req.query.userId || '').trim();

    if (!username && !userId) {
      return res.status(400).json({ error: 'Falta parámetro username o userId' });
    }

    const internalKey = (process.env.FSC_INTERNAL_KEY || '').trim();
    const reqInternal = String(req.headers['x-fsc-internal'] || '').trim();
    const isInternalValid = Boolean(internalKey && reqInternal && reqInternal === internalKey);

    const isOwnerBearer = Boolean(
      req.user &&
        ((username && req.user.usernameLower === username.toLowerCase()) ||
          (userId && String(req.user._id) === userId))
    );

    if (!isInternalValid && !isOwnerBearer) {
      return res.status(401).json({ error: 'No autorizado' });
    }

    const query = username
      ? { usernameLower: username.toLowerCase() }
      : { _id: userId };

    const user = await User.findOne(query).lean();
    if (!user) {
      return res.json({
        ok: true,
        app: 'rainbowgun',
        total: 0,
        groups: [],
      });
    }

    const gifts = await Gift.find({ recipient: user._id })
      .sort({ createdAt: -1 })
      .limit(300)
      .lean();

    const publicOrigin = (process.env.FSC_PUBLIC_ORIGIN || 'https://fullscreencode.com').replace(/\/$/, '');
    const skyUrl = `${publicOrigin}/rainbowgun/?code=${encodeURIComponent(user.username)}`;

    return res.json({
      ok: true,
      app: 'rainbowgun',
      total: gifts.length,
      groups: [
        {
          type: 'gifts',
          label: 'Regalos Meowl Aura',
          count: gifts.length,
          items: gifts.map((g) => ({
            id: String(g._id),
            title: `${g.giftName} — ${g.senderName || 'Anónimo'}`,
            url: skyUrl,
            meta: g.message,
          })),
        },
      ],
    });
  } catch (err) {
    console.error('[fsc/assets] error:', err.message);
    return res.status(500).json({ error: 'Error interno al consultar assets' });
  }
});

module.exports = router;
