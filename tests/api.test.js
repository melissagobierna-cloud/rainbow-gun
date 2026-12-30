/* eslint-disable no-console */
const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');

// Configurar entorno aislado de pruebas ANTES de cargar server.js
process.env.NODE_ENV = 'test';
process.env.BASE_PATH = '/rainbowgun';
process.env.JWT_SECRET = 'test_jwt_secret_rainbowgun_2027_abcdef123456';
process.env.FSC_INTERNAL_KEY = 'test_internal_key_fsc_999';
process.env.DISABLE_RATE_LIMIT = '1';
const TEST_MONGO_URI =
  process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/rainbowgun_test_suite';

const { app, connectMongo } = require('../server');
const User = require('../models/User');
const Gift = require('../models/Gift');
const { getLastTestMail, clearLastTestMail } = require('../utils/mailer');

let server;
let baseUrl;
let passed = 0;
let failed = 0;

async function req(method, path, { body, token, clientId, headers = {} } = {}) {
  const hdrs = Object.assign({ Accept: 'application/json' }, headers);
  if (token) hdrs.Authorization = `Bearer ${token}`;
  if (clientId) hdrs['X-Client-Id'] = clientId;
  if (body !== undefined) hdrs['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: hdrs,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, headers: res.headers, json };
}

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  ✅ ${name}`);
  } catch (err) {
    failed++;
    console.error(`  ❌ ${name}\n     ${err.stack || err.message}`);
  }
}

async function run() {
  console.log('\n=== MEOWL AURA (rainbowgun) — Suite Completa de Pruebas ===');
  await connectMongo(TEST_MONGO_URI);
  await User.deleteMany({});
  await Gift.deleteMany({});

  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
  console.log(`  Servidor de pruebas en ${baseUrl} (DB: ${TEST_MONGO_URI})\n`);

  const ALICE_DEVICE = 'device_alice_browser_0001';
  const BOB_DEVICE = 'device_bob_browser_0002';
  const GUEST_DEVICE_1 = 'device_guest_browser_0003';
  const GUEST_DEVICE_2 = 'device_guest_browser_0004';

  let aliceToken = '';
  let bobToken = '';
  let guestGiftId = '';

  // 1. Health & Static Serving
  await test('GET /rainbowgun/health responde 200 con Mongo conectado', async () => {
    const r = await req('GET', '/rainbowgun/health');
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.json.ok, true);
    assert.strictEqual(r.json.app, 'rainbowgun');
    assert.strictEqual(r.json.mongo, 'connected');
  });

  await test('GET /rainbowgun/ sirve index.html (200)', async () => {
    const r = await req('GET', '/rainbowgun/');
    assert.strictEqual(r.status, 200);
    assert.ok(r.json.raw && r.json.raw.includes('MEOWL AURA'), 'Debe servir index.html');
  });

  await test('CORS permite https://fullscreencode.com con credentials', async () => {
    const r = await req('OPTIONS', '/rainbowgun/api/gifts', {
      headers: {
        Origin: 'https://fullscreencode.com',
        'Access-Control-Request-Method': 'POST',
        'Access-Control-Request-Headers': 'content-type,authorization,x-client-id',
      },
    });
    assert.strictEqual(r.headers.get('access-control-allow-origin'), 'https://fullscreencode.com');
    assert.strictEqual(r.headers.get('access-control-allow-credentials'), 'true');
  });

  // 2. Registro y Validaciones de Usuarios
  await test('Registro rechaza usuario inválido (< 3 chars o símbolos)', async () => {
    const r1 = await req('POST', '/rainbowgun/api/auth/register', {
      body: { username: 'ab', password: 'password123' },
    });
    assert.strictEqual(r1.status, 400);
    assert.strictEqual(r1.json.code, 'INVALID_USERNAME');

    const r2 = await req('POST', '/rainbowgun/api/auth/register', {
      body: { username: 'bad user!', password: 'password123' },
    });
    assert.strictEqual(r2.status, 400);
  });

  await test('Registro rechaza contraseña corta (< 6 chars) y email inválido', async () => {
    const r1 = await req('POST', '/rainbowgun/api/auth/register', {
      body: { username: 'validuser', password: '123' },
    });
    assert.strictEqual(r1.status, 400);
    assert.strictEqual(r1.json.code, 'INVALID_PASSWORD');

    const r2 = await req('POST', '/rainbowgun/api/auth/register', {
      body: { username: 'validuser', email: 'no-es-email', password: 'password123' },
    });
    assert.strictEqual(r2.status, 400);
    assert.strictEqual(r2.json.code, 'INVALID_EMAIL');
  });

  await test('Registro crea cuenta Alice (con email) y nunca expone passwordHash', async () => {
    const r = await req('POST', '/rainbowgun/api/auth/register', {
      clientId: ALICE_DEVICE,
      body: {
        username: 'Alice2027',
        email: 'Alice@Example.com',
        password: 'secretPassword1',
      },
    });
    assert.strictEqual(r.status, 201);
    assert.strictEqual(r.json.ok, true);
    assert.ok(r.json.token, 'Debe devolver JWT');
    assert.strictEqual(r.json.user.username, 'Alice2027');
    assert.strictEqual(r.json.user.email, 'alice@example.com');
    assert.strictEqual(r.json.user.passwordHash, undefined);
    assert.strictEqual(r.json.user.knownDeviceIds, undefined);
    aliceToken = r.json.token;
  });

  await test('Registro rechaza usuario duplicado (case-insensitive) y email duplicado', async () => {
    const r1 = await req('POST', '/rainbowgun/api/auth/register', {
      body: { username: 'alice2027', password: 'secretPassword1' },
    });
    assert.strictEqual(r1.status, 409);
    assert.strictEqual(r1.json.code, 'USERNAME_TAKEN');

    const r2 = await req('POST', '/rainbowgun/api/auth/register', {
      body: { username: 'OtherUser', email: 'ALICE@example.com', password: 'secretPassword1' },
    });
    assert.strictEqual(r2.status, 409);
    assert.strictEqual(r2.json.code, 'EMAIL_TAKEN');
  });

  await test('Registro permite crear cuenta Bob sin email (email opcional)', async () => {
    const r = await req('POST', '/rainbowgun/api/auth/register', {
      clientId: BOB_DEVICE,
      body: {
        username: 'Bob2027',
        password: 'bobPassword99',
      },
    });
    assert.strictEqual(r.status, 201);
    assert.strictEqual(r.json.user.username, 'Bob2027');
    assert.strictEqual(r.json.user.email, '');
    bobToken = r.json.token;
  });

  await test('Check-username informa existencia y disponibilidad', async () => {
    const r1 = await req('GET', '/rainbowgun/api/auth/check-username/alice2027');
    assert.strictEqual(r1.status, 200);
    assert.strictEqual(r1.json.exists, true);
    assert.strictEqual(r1.json.available, false);

    const r2 = await req('GET', '/rainbowgun/api/auth/check-username/usuario_libre_99');
    assert.strictEqual(r2.status, 200);
    assert.strictEqual(r2.json.exists, false);
    assert.strictEqual(r2.json.available, true);
  });

  // 3. Login, Verify, Profile, Aura y Cambio de Contraseña
  await test('Login rechaza contraseña incorrecta y usuario inexistente', async () => {
    const r1 = await req('POST', '/rainbowgun/api/auth/login', {
      body: { identifier: 'Alice2027', password: 'wrongPassword' },
    });
    assert.strictEqual(r1.status, 401);

    const r2 = await req('POST', '/rainbowgun/api/auth/login', {
      body: { identifier: 'noexiste_999', password: 'secretPassword1' },
    });
    assert.strictEqual(r2.status, 401);
  });

  await test('Login funciona por username y por email (case-insensitive)', async () => {
    const r1 = await req('POST', '/rainbowgun/api/auth/login', {
      clientId: ALICE_DEVICE,
      body: { identifier: 'alice2027', password: 'secretPassword1' },
    });
    assert.strictEqual(r1.status, 200);
    assert.ok(r1.json.token);

    const r2 = await req('POST', '/rainbowgun/api/auth/login', {
      clientId: ALICE_DEVICE,
      body: { identifier: 'ALICE@EXAMPLE.COM', password: 'secretPassword1' },
    });
    assert.strictEqual(r2.status, 200);
    assert.strictEqual(r2.json.user.username, 'Alice2027');
    aliceToken = r2.json.token;
  });

  await test('GET /auth/verify y /auth/me requieren sesión y renuevan token', async () => {
    const rUnauth = await req('GET', '/rainbowgun/api/auth/me');
    assert.strictEqual(rUnauth.status, 401);

    const rBad = await req('GET', '/rainbowgun/api/auth/verify', { token: 'invalid.jwt.token' });
    assert.strictEqual(rBad.status, 401);

    const rOk = await req('GET', '/rainbowgun/api/auth/verify', { token: aliceToken });
    assert.strictEqual(rOk.status, 200);
    assert.strictEqual(rOk.json.loggedIn, true);
    assert.ok(rOk.json.token);
    assert.strictEqual(rOk.json.user.username, 'Alice2027');
  });

  await test('PATCH /auth/profile actualiza accesorio y saludo persistentes', async () => {
    const rBad = await req('PATCH', '/rainbowgun/api/auth/profile', {
      token: aliceToken,
      body: { accessory: 'bazooka' },
    });
    assert.strictEqual(rBad.status, 400);

    const rOk = await req('PATCH', '/rainbowgun/api/auth/profile', {
      token: aliceToken,
      body: { accessory: 'violin', greeting: '¡Brindemos por el 2027!' },
    });
    assert.strictEqual(rOk.status, 200);
    assert.strictEqual(rOk.json.user.accessory, 'violin');
    assert.strictEqual(rOk.json.user.greeting, '¡Brindemos por el 2027!');
  });

  await test('POST /auth/aura suma y persiste aura del usuario', async () => {
    const r = await req('POST', '/rainbowgun/api/auth/aura', {
      token: aliceToken,
      body: { auraDelta: 250, shotsDelta: 5 },
    });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.json.aura, 250);
    assert.strictEqual(r.json.shotsCount, 5);
  });

  await test('POST /auth/change-password cambia contraseña correctamente', async () => {
    const rFail = await req('POST', '/rainbowgun/api/auth/change-password', {
      token: bobToken,
      body: { currentPassword: 'wrong', newPassword: 'newBobPassword2027' },
    });
    assert.strictEqual(rFail.status, 401);

    const rOk = await req('POST', '/rainbowgun/api/auth/change-password', {
      token: bobToken,
      body: { currentPassword: 'bobPassword99', newPassword: 'newBobPassword2027' },
    });
    assert.strictEqual(rOk.status, 200);

    const rOldLogin = await req('POST', '/rainbowgun/api/auth/login', {
      body: { identifier: 'Bob2027', password: 'bobPassword99' },
    });
    assert.strictEqual(rOldLogin.status, 401);

    const rNewLogin = await req('POST', '/rainbowgun/api/auth/login', {
      clientId: BOB_DEVICE,
      body: { identifier: 'Bob2027', password: 'newBobPassword2027' },
    });
    assert.strictEqual(rNewLogin.status, 200);
    bobToken = rNewLogin.json.token;
  });

  // 4. REGLA MEOWL AURA #3: Si quieres recibir regalo debes tener una cuenta
  await test('[REGLA 3] No se puede enviar regalo a un usuario sin cuenta (404)', async () => {
    const r = await req('POST', '/rainbowgun/api/gifts', {
      clientId: GUEST_DEVICE_1,
      body: {
        recipientUsername: 'usuario_sin_cuenta',
        giftName: 'Meowl Fantasma',
        message: 'Feliz 2027!',
      },
    });
    assert.strictEqual(r.status, 404);
    assert.strictEqual(r.json.code, 'RECIPIENT_NO_ACCOUNT');
  });

  await test('[REGLA 3] Consultar cielo de usuario sin cuenta devuelve 404', async () => {
    const r = await req('GET', '/rainbowgun/api/sky/usuario_sin_cuenta');
    assert.strictEqual(r.status, 404);
    assert.strictEqual(r.json.code, 'RECIPIENT_NO_ACCOUNT');
  });

  await test('[REGLA 3] Invitado sin cuenta no puede consultar /gifts/mine (401)', async () => {
    const r = await req('GET', '/rainbowgun/api/gifts/mine');
    assert.strictEqual(r.status, 401);
  });

  // 5. REGLA MEOWL AURA #1: Cualquier usuario puede dejar un regalo sin necesidad de cuenta
  await test('[REGLA 1] Invitado SIN cuenta deja regalo con nombre personalizado a Alice (201)', async () => {
    const r = await req('POST', '/rainbowgun/api/gifts', {
      clientId: GUEST_DEVICE_1,
      body: {
        recipientUsername: 'Alice2027',
        senderName: 'Meli Invitada',
        giftName: 'Meowl Estrella',
        message: '¡Muy feliz 2027 Alice!',
      },
    });
    assert.strictEqual(r.status, 201);
    assert.strictEqual(r.json.ok, true);
    assert.strictEqual(r.json.gift.senderIsGuest, true);
    assert.strictEqual(r.json.gift.senderName, 'Meli Invitada');
    assert.strictEqual(r.json.gift.giftName, 'Meowl Estrella');
    assert.strictEqual(r.json.recipient.offeringsTotal, 1);
    assert.ok(r.json.recipient.aura > 250, 'El aura de Alice debe aumentar con el regalo');
    guestGiftId = r.json.gift.id;
  });

  await test('[REGLA 1] Invitado SIN cuenta y sin nombre deja regalo como Anónimo (201)', async () => {
    const r = await req('POST', '/rainbowgun/api/gifts', {
      clientId: GUEST_DEVICE_2,
      body: {
        recipientUsername: 'alice2027',
        giftName: 'Meowl Dorado',
        message: 'Suerte en 2027!',
      },
    });
    assert.strictEqual(r.status, 201);
    assert.strictEqual(r.json.gift.senderIsGuest, true);
    assert.strictEqual(r.json.gift.senderName, 'Anónimo');
    assert.strictEqual(r.json.recipient.offeringsTotal, 2);
  });

  await test('[REGLA 1] Usuario logueado (Bob) también puede dejar regalo a otra cuenta (Alice)', async () => {
    const r = await req('POST', '/rainbowgun/api/gifts', {
      token: bobToken,
      clientId: BOB_DEVICE,
      body: {
        recipientUsername: 'Alice2027',
        giftName: 'Meowl Galaxia',
        message: 'De parte de Bob!',
      },
    });
    assert.strictEqual(r.status, 201);
    assert.strictEqual(r.json.gift.senderIsGuest, false);
    assert.strictEqual(r.json.gift.senderName, 'Bob2027');
    assert.strictEqual(r.json.recipient.offeringsTotal, 3);
  });

  // 6. REGLA MEOWL AURA #2: No puedes dejarte autoregalos
  await test('[REGLA 2] Alice logueada NO puede dejarse autoregalo (403 SELF_GIFT_FORBIDDEN)', async () => {
    const r = await req('POST', '/rainbowgun/api/gifts', {
      token: aliceToken,
      clientId: ALICE_DEVICE,
      body: {
        recipientUsername: 'Alice2027',
        giftName: 'Autoregalo',
        message: 'Para mi misma',
      },
    });
    assert.strictEqual(r.status, 403);
    assert.strictEqual(r.json.code, 'SELF_GIFT_FORBIDDEN');

    // También case-insensitive y sin clientId
    const r2 = await req('POST', '/rainbowgun/api/gifts', {
      token: aliceToken,
      body: {
        recipientUsername: 'alice2027',
        giftName: 'Autoregalo 2',
        message: 'Intento sin device header',
      },
    });
    assert.strictEqual(r2.status, 403);
    assert.strictEqual(r2.json.code, 'SELF_GIFT_FORBIDDEN');
  });

  await test('[REGLA 2] Alice tras cerrar sesión NO puede autoregalarse desde su mismo navegador (403)', async () => {
    await req('POST', '/rainbowgun/api/auth/logout', { token: aliceToken });

    const rSky = await req('GET', '/rainbowgun/api/sky/Alice2027', {
      clientId: ALICE_DEVICE,
    });
    assert.strictEqual(rSky.status, 200);
    assert.strictEqual(rSky.json.viewer.canSendGift, false);
    assert.strictEqual(rSky.json.viewer.cannotSendReason, 'SELF_GIFT_FORBIDDEN');

    const rGift = await req('POST', '/rainbowgun/api/gifts', {
      clientId: ALICE_DEVICE,
      body: {
        recipientUsername: 'Alice2027',
        giftName: 'Meowl Trampa',
        message: 'Me desloguee para autoregalarme',
      },
    });
    assert.strictEqual(rGift.status, 403);
    assert.strictEqual(rGift.json.code, 'SELF_GIFT_FORBIDDEN');
  });

  await test('[REGLA 2] GET /sky/:user indica canSendGift=true para invitados ajenos y false para el dueño', async () => {
    const rGuest = await req('GET', '/rainbowgun/api/sky/Alice2027', {
      clientId: GUEST_DEVICE_1,
    });
    assert.strictEqual(rGuest.status, 200);
    assert.strictEqual(rGuest.json.viewer.isOwner, false);
    assert.strictEqual(rGuest.json.viewer.canSendGift, true);
    assert.strictEqual(rGuest.json.gifts.length, 3);

    const rOwner = await req('GET', '/rainbowgun/api/sky/Alice2027', {
      token: aliceToken,
      clientId: ALICE_DEVICE,
    });
    assert.strictEqual(rOwner.status, 200);
    assert.strictEqual(rOwner.json.viewer.isOwner, true);
    assert.strictEqual(rOwner.json.viewer.canSendGift, false);
  });

  // 7. Persistencia, Borrado por Dueño, Leaderboard y Contrato FSC
  await test('Solo el dueño puede borrar regalos de su cielo (Bob->403, Alice->200)', async () => {
    const rBob = await req('DELETE', `/rainbowgun/api/gifts/${guestGiftId}`, {
      token: bobToken,
    });
    assert.strictEqual(rBob.status, 403);

    const rAlice = await req('DELETE', `/rainbowgun/api/gifts/${guestGiftId}`, {
      token: aliceToken,
    });
    assert.strictEqual(rAlice.status, 200);
    assert.strictEqual(rAlice.json.offeringsTotal, 2);
  });

  await test('GET /leaderboard lista cielos registrados', async () => {
    const r = await req('GET', '/rainbowgun/api/leaderboard');
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.json.ok, true);
    assert.ok(r.json.skies.length >= 2);
    assert.strictEqual(r.json.skies[0].username, 'Alice2027');
  });

  await test('Contrato FSC /api/fsc/assets es fail-closed (401 sin creds, 200 con owner o x-fsc-internal)', async () => {
    const rNoAuth = await req('GET', '/rainbowgun/api/fsc/assets?username=Alice2027');
    assert.strictEqual(rNoAuth.status, 401);

    const rWrongUser = await req('GET', '/rainbowgun/api/fsc/assets?username=Alice2027', {
      token: bobToken,
    });
    assert.strictEqual(rWrongUser.status, 401);

    const rOwner = await req('GET', '/rainbowgun/api/fsc/assets?username=Alice2027', {
      token: aliceToken,
    });
    assert.strictEqual(rOwner.status, 200);
    assert.strictEqual(rOwner.json.app, 'rainbowgun');
    assert.strictEqual(rOwner.json.total, 2);
    assert.ok(rOwner.json.groups[0].items[0].url.startsWith('https://fullscreencode.com/rainbowgun/'));

    const rInternal = await req('GET', '/rainbowgun/api/fsc/assets?username=Alice2027', {
      headers: { 'x-fsc-internal': 'test_internal_key_fsc_999' },
    });
    assert.strictEqual(rInternal.status, 200);
    assert.strictEqual(rInternal.json.total, 2);
  });

  // 8. Recuperación de Contraseña por Email (estilo ArteDigitalData + FullscreenCode)
  await test('POST /auth/forgot-password no revela cuentas inexistentes ni cuentas sin email', async () => {
    clearLastTestMail();
    const rMissing = await req('POST', '/rainbowgun/api/auth/forgot-password', { body: {} });
    assert.strictEqual(rMissing.status, 400);

    const rUnknown = await req('POST', '/rainbowgun/api/auth/forgot-password', {
      body: { identifier: 'nadie@noexiste.com' },
    });
    assert.strictEqual(rUnknown.status, 200);
    assert.strictEqual(rUnknown.json.ok, true);
    assert.strictEqual(getLastTestMail(), null);

    // Bob no tiene email registrado -> devuelve 200 genérico sin enviar mail
    const rNoEmail = await req('POST', '/rainbowgun/api/auth/forgot-password', {
      body: { identifier: 'Bob2027' },
    });
    assert.strictEqual(rNoEmail.status, 200);
    assert.strictEqual(getLastTestMail(), null);
  });

  await test('Recuperación completa: forgot-password -> link fullscreencode.com -> validate -> reset-password -> login', async () => {
    clearLastTestMail();
    // Funciona tanto ingresando @usuario como email
    const rForgot = await req('POST', '/rainbowgun/api/auth/forgot-password', {
      body: { identifier: '@Alice2027' },
    });
    assert.strictEqual(rForgot.status, 200);
    assert.strictEqual(rForgot.json.ok, true);

    const sentMail = getLastTestMail();
    assert.ok(sentMail, 'Debe haberse generado el correo de recuperación');
    assert.strictEqual(sentMail.to, 'alice@example.com');
    assert.ok(
      sentMail.resetUrl.startsWith('https://fullscreencode.com/rainbowgun/?reset='),
      `El link debe apuntar siempre a fullscreencode.com, recibido: ${sentMail.resetUrl}`
    );
    assert.ok(!sentMail.resetUrl.includes('dattaweb'), 'El link humano JAMÁS debe exponer el VPS');

    const rValBad = await req('GET', '/rainbowgun/api/auth/reset-password/validate?token=token_falso_12345678901234567890');
    assert.strictEqual(rValBad.status, 400);

    const rValOk = await req(
      'GET',
      `/rainbowgun/api/auth/reset-password/validate?token=${encodeURIComponent(sentMail.token)}`
    );
    assert.strictEqual(rValOk.status, 200);
    assert.strictEqual(rValOk.json.valid, true);
    assert.strictEqual(rValOk.json.username, 'Alice2027');

    // Contraseña corta rechazada sin consumir el token
    const rShort = await req('POST', '/rainbowgun/api/auth/reset-password', {
      body: { token: sentMail.token, newPassword: '123' },
    });
    assert.strictEqual(rShort.status, 400);

    // Reset válido actualiza clave y devuelve sesión lista
    const rReset = await req('POST', '/rainbowgun/api/auth/reset-password', {
      clientId: ALICE_DEVICE,
      body: { token: sentMail.token, newPassword: 'aliceRecovered2027!' },
    });
    assert.strictEqual(rReset.status, 200);
    assert.strictEqual(rReset.json.ok, true);
    assert.ok(rReset.json.token, 'Debe devolver JWT renovado');
    assert.strictEqual(rReset.json.user.username, 'Alice2027');

    // El mismo token NO puede reutilizarse una segunda vez
    const rReuse = await req('POST', '/rainbowgun/api/auth/reset-password', {
      body: { token: sentMail.token, newPassword: 'otraPassword999' },
    });
    assert.strictEqual(rReuse.status, 400);

    // La contraseña vieja ya no entra y la nueva sí
    const rOld = await req('POST', '/rainbowgun/api/auth/login', {
      body: { identifier: 'alice@example.com', password: 'secretPassword1' },
    });
    assert.strictEqual(rOld.status, 401);

    const rNew = await req('POST', '/rainbowgun/api/auth/login', {
      clientId: ALICE_DEVICE,
      body: { identifier: 'alice@example.com', password: 'aliceRecovered2027!' },
    });
    assert.strictEqual(rNew.status, 200);
    assert.strictEqual(rNew.json.user.username, 'Alice2027');
  });

  // Limpieza de DB de pruebas
  await User.deleteMany({});
  await Gift.deleteMany({});
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  server.close();

  console.log(`\n=== RESULTADO: ${passed} pasaron, ${failed} fallaron ===\n`);
  if (failed > 0) process.exit(1);
}

run().catch(async (err) => {
  console.error('Error fatal en suite de pruebas:', err);
  try {
    await mongoose.disconnect();
  } catch {
    // ignore
  }
  if (server) server.close();
  process.exit(1);
});
