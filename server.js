// ============================================================
// MEOWL AURA (rainbowgun) — Backend FSC (Express + MongoDB)
// ------------------------------------------------------------
//   PORT      = 3265
//   BASE_PATH = /rainbowgun   -> https://fullscreencode.com/rainbowgun/
//   MongoDB   = rainbowgun    (sistema de usuarios propio, paralelo a jpconnect)
// ============================================================
require('dotenv').config();
const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');

const PORT = Number(process.env.PORT || 3265);
const BASE_PATH = (process.env.BASE_PATH || '/rainbowgun').replace(/\/$/, '');
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rainbowgun';

const app = express();
app.set('trust proxy', 1);

// --- CORS habilitado SIEMPRE desde el servidor Node (nunca desde Nginx) ---
const ORIGENES_FSC = [
  'https://fullscreencode.com',
  'https://www.fullscreencode.com',
  'https://artedigitaldata.com',
  'https://www.artedigitaldata.com',
  'https://exporural.com',
  'https://www.exporural.com',
  'https://exporuralsanjuan.com',
  'https://www.exporuralsanjuan.com',
  'https://vuelapelucas3000.com',
  'https://www.vuelapelucas3000.com',
  'https://vuelapelucas3000.com.ar',
  'https://www.vuelapelucas3000.com.ar',
  'https://jpupper.com',
  'https://www.jpupper.com',
  'https://volumetricsuite.com',
  'https://www.volumetricsuite.com',
  'https://vps-4455523-x.dattaweb.com',
];

function esOrigenLocal(origin) {
  return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/i.test(
    origin
  );
}

const corsOptions = {
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (ORIGENES_FSC.includes(origin) || esOrigenLocal(origin)) return cb(null, true);
    return cb(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'X-Client-Id',
    'x-fsc-internal',
  ],
  credentials: true,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// --- CSP estricto compatible con Three.js local, Google Fonts, VPS y R2 ---
app.use((_req, res, next) => {
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' https://vps-4455523-x.dattaweb.com https://fullscreencode.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "media-src 'self' blob: data:",
      "img-src 'self' data: blob: https://fullscreencode.com https://vps-4455523-x.dattaweb.com https://pub-6289669d41aa4adc9b90385dbd269b1f.r2.dev",
      "connect-src 'self' blob: data: https://fullscreencode.com https://www.fullscreencode.com https://vps-4455523-x.dattaweb.com https://*.r2.cloudflarestorage.com",
      "worker-src 'self' blob:",
      "frame-ancestors 'self' https://fullscreencode.com https://www.fullscreencode.com",
    ].join('; ')
  );
  next();
});

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// --- Estáticos (public/) montados con y sin BASE_PATH + cache inteligente para móviles ---
const publicDir = path.join(__dirname, 'public');
const staticOptions = {
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    } else if (/\.(glb|mp4|png|jpe?g|gif)$/i.test(filePath) || /[\\/]vendor[\\/]/.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=604800');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }
  },
};
app.use(BASE_PATH, express.static(publicDir, staticOptions));
app.use(express.static(publicDir, staticOptions));

// --- API Routes (con y sin BASE_PATH) ---
const authRoutes = require('./routes/auth');
const giftRoutes = require('./routes/gifts');
const fscAssetsRoutes = require('./routes/fscAssets');

app.use(`${BASE_PATH}/api/auth`, authRoutes);
app.use('/api/auth', authRoutes);

app.use(`${BASE_PATH}/api`, giftRoutes);
app.use('/api', giftRoutes);

app.use(`${BASE_PATH}/api/fsc`, fscAssetsRoutes);
app.use('/api/fsc', fscAssetsRoutes);

// --- Healthcheck ---
app.get(['/health', `${BASE_PATH}/health`, `${BASE_PATH}/api/health`, '/api/health'], (_req, res) => {
  res.json({
    ok: true,
    status: 'ok',
    app: 'rainbowgun',
    version: '2.0.0',
    basePath: BASE_PATH,
    mongo: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// --- Entrada principal ---
app.get([BASE_PATH, `${BASE_PATH}/`, '/'], (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// --- 404 para APIs / fallback para navegación ---
app.use((req, res) => {
  if (req.path.startsWith('/api/') || req.path.startsWith(`${BASE_PATH}/api/`)) {
    return res.status(404).json({ ok: false, error: 'Endpoint no encontrado.' });
  }
  return res.sendFile(path.join(publicDir, 'index.html'));
});

async function connectMongo(uri = MONGODB_URI) {
  if (mongoose.connection.readyState === 1) return;
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    minPoolSize: 0,
    maxIdleTimeMS: 10000,
    socketTimeoutMS: 10000,
  });
}

function startServer(port = PORT) {
  const server = http.createServer(app);
  server.listen(port, '0.0.0.0', () => {
    console.log('\n===========================================');
    console.log(`✅ MEOWL AURA (rainbowgun) en puerto ${port}`);
    console.log(`   Local:  http://localhost:${port}${BASE_PATH}/`);
    console.log(`   Health: http://localhost:${port}${BASE_PATH}/health`);
    console.log('===========================================\n');
  });

  connectMongo().then(
    () => console.log(`✅ MongoDB conectado: ${MONGODB_URI}`),
    (err) => console.error('❌ MongoDB error (server sigue arriba):', err.message)
  );

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { app, connectMongo, startServer };
