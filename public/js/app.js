import * as THREE from './vendor/three.module.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

// ---------- Error Guard para pantalla de carga ----------
window.addEventListener('error', (ev) => {
  const lp = document.getElementById('loading-percent');
  if (lp && lp.textContent === '0%') {
    lp.textContent = `Error: ${ev.message || 'al iniciar'}`;
  }
});

// ---------- DOM Elements ----------
const canvas = document.getElementById('scene');
const loadingOverlay = document.getElementById('loading-overlay');
const loadingBar = document.getElementById('loading-bar');
const loadingPercent = document.getElementById('loading-percent');
const startBtn = document.getElementById('start-btn');
const startLabel = startBtn.querySelector('.btn-label');
const burstBtn = document.getElementById('burst-btn');
const soundBtn = document.getElementById('sound-btn');
const soundIcon = document.getElementById('sound-icon');
const themeBtn = document.getElementById('theme-btn');
const themeIcon = document.getElementById('theme-icon');
const shareBtn = document.getElementById('share-btn');
const copyCodeChip = document.getElementById('copy-code-chip');
const hudAccountKicker = document.getElementById('hud-account-kicker');
const hudCodeEl = document.getElementById('hud-code');
const hudAuraEl = document.getElementById('hud-aura');
const hudOfferingsEl = document.getElementById('hud-offerings');
const hudAuraChip = document.getElementById('hud-aura-chip');
const hudOfferingsChip = document.getElementById('hud-offerings-chip');
const ownerAccBar = document.getElementById('owner-acc-bar');
const skyToastEl = document.getElementById('sky-toast');
const visitedSkyBanner = document.getElementById('visited-sky-banner');
const visitedSkyText = document.getElementById('visited-sky-text');
const goMySkyBtn = document.getElementById('go-my-sky-btn');
const visitorBar = document.getElementById('visitor-bar');
const visitorTitleEl = document.getElementById('visitor-title');
const visitorSubtitleEl = document.getElementById('visitor-subtitle');
const visitorBannerCopy = document.getElementById('visitor-banner-copy');
const selfGiftNotice = document.getElementById('self-gift-notice');
const selfGiftText = document.getElementById('self-gift-text');
const selfCopyLinkBtn = document.getElementById('self-copy-link-btn');
const giftAnotherFriendBtn = document.getElementById('gift-another-friend-btn');
const giftForm = document.getElementById('gift-form');
const giftRecipientInput = document.getElementById('gift-recipient-input');
const senderFieldWrap = document.getElementById('sender-field-wrap');
const giftSenderInput = document.getElementById('gift-sender-input');
const giftNameInput = document.getElementById('gift-name-input');
const giftMsgInput = document.getElementById('gift-msg-input');
const giftFormFeedback = document.getElementById('gift-form-feedback');
const photoBtn = document.getElementById('photo-btn');
const debugGiftPanel = document.getElementById('debug-gift-panel');
const debugGiftSlider = document.getElementById('debug-gift-slider');
const debugGiftVal = document.getElementById('debug-gift-val');
const giftFab = document.getElementById('gift-fab');
const toggleGiftPanelBtn = document.getElementById('toggle-gift-panel');
const sendOfferingBtn = document.getElementById('send-offering-btn');
const createMineBtn = document.getElementById('create-mine-btn');
const viralModal = document.getElementById('viral-modal');
const closeViralModal = document.getElementById('close-viral-modal');
const authView = document.getElementById('auth-view');
const accountView = document.getElementById('account-view');
const authTabsEl = document.getElementById('auth-tabs');
const authModalSub = document.getElementById('auth-modal-sub');
const tabLoginBtn = document.getElementById('tab-login-btn');
const tabRegisterBtn = document.getElementById('tab-register-btn');
const loginForm = document.getElementById('login-form');
const loginIdentifierInput = document.getElementById('login-identifier');
const loginPasswordInput = document.getElementById('login-password');
const loginFeedback = document.getElementById('login-feedback');
const loginSubmitBtn = document.getElementById('login-submit-btn');
const openForgotBtn = document.getElementById('open-forgot-btn');
const registerForm = document.getElementById('register-form');
const regUsernameInput = document.getElementById('reg-username');
const regEmailInput = document.getElementById('reg-email');
const regPasswordInput = document.getElementById('reg-password');
const regPassword2Input = document.getElementById('reg-password2');
const registerFeedback = document.getElementById('register-feedback');
const registerSubmitBtn = document.getElementById('register-submit-btn');
const forgotForm = document.getElementById('forgot-form');
const forgotIdentifierInput = document.getElementById('forgot-identifier');
const forgotFeedback = document.getElementById('forgot-feedback');
const forgotSubmitBtn = document.getElementById('forgot-submit-btn');
const backToLoginBtn = document.getElementById('back-to-login-btn');
const resetForm = document.getElementById('reset-form');
const resetHelperCopy = document.getElementById('reset-helper-copy');
const resetPasswordInput = document.getElementById('reset-password');
const resetPassword2Input = document.getElementById('reset-password2');
const resetFeedback = document.getElementById('reset-feedback');
const resetSubmitBtn = document.getElementById('reset-submit-btn');
const cancelResetBtn = document.getElementById('cancel-reset-btn');
const leaderboardBox = document.getElementById('leaderboard-box');
const leaderboardList = document.getElementById('leaderboard-list');
const logoutBtn = document.getElementById('logout-btn');
const cardCodeEl = document.getElementById('card-code');
const cardAuraEl = document.getElementById('card-aura');
const cardOfferingsEl = document.getElementById('card-offerings');
const cardGreetEl = document.getElementById('card-greet');
const greetingForm = document.getElementById('greeting-form');
const greetingInput = document.getElementById('greeting-input');
const emailForm = document.getElementById('email-form');
const accountEmailInput = document.getElementById('account-email-input');
const shareUrlPreview = document.getElementById('share-url-preview');
const copyViralBtn = document.getElementById('copy-viral-btn');
const visitOwnSkyBtn = document.getElementById('visit-own-sky-btn');
const giftsInboxCount = document.getElementById('gifts-inbox-count');
const giftsInboxList = document.getElementById('gifts-inbox-list');

// ---------- Parámetros de URL y Estado del Sistema de Usuarios + Regalos ----------
const urlParams = new URLSearchParams(window.location.search);
let pendingResetToken = (urlParams.get('reset') || urlParams.get('resetToken') || '').trim();
let visitedCode = (urlParams.get('code') || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20);

// 20 Variaciones distintas de Meowls + Cuetes con colores CONTRASTANTES!
const MEOWL_VARIATIONS = [
  { id: 0, name: '🥇 Meowl Oro', mCol: '#ffd700', rCol: '#ff004c', metal: 0.92, em: 0.65, hue: 0.13, pattern: 'goldRain', aura: 900 },
  { id: 1, name: '💎 Meowl Diamante', mCol: '#b8f3ff', rCol: '#ff2a85', metal: 0.85, em: 0.9, hue: 0.52, pattern: 'doubleRing', aura: 850 },
  { id: 2, name: '💖 Meowl Neón Rosa', mCol: '#ff4da6', rCol: '#00f5d4', metal: 0.3, em: 0.85, hue: 0.91, pattern: 'spiral', aura: 500 },
  { id: 3, name: '⚡ Meowl Cyber Cyan', mCol: '#00f5d4', rCol: '#ff6d00', metal: 0.4, em: 0.9, hue: 0.48, pattern: 'supernova', aura: 550 },
  { id: 4, name: '🌌 Meowl Galaxia', mCol: '#7b2cbf', rCol: '#ffe600', metal: 0.5, em: 0.8, hue: 0.76, pattern: 'spiral', aura: 620 },
  { id: 5, name: '☀️ Meowl Fuego Solar', mCol: '#ff6d00', rCol: '#00d2ff', metal: 0.4, em: 0.95, hue: 0.08, pattern: 'fan', aura: 580 },
  { id: 6, name: '💚 Meowl Esmeralda', mCol: '#00f5a0', rCol: '#9b5de5', metal: 0.6, em: 0.75, hue: 0.38, pattern: 'doubleRing', aura: 600 },
  { id: 7, name: '🌈 Meowl Arcoíris 67', mCol: '#ff5ec4', rCol: '#00f5a0', metal: 0.35, em: 0.95, hue: 0.83, pattern: 'supernova', aura: 1000 },
  { id: 8, name: '👻 Meowl Fantasma', mCol: '#e0fbfc', rCol: '#ff006e', metal: 0.2, em: 1.0, hue: 0.55, pattern: 'fountain', aura: 520 },
  { id: 9, name: '❤️ Meowl Rubí', mCol: '#ff004c', rCol: '#00f5d4', metal: 0.75, em: 0.8, hue: 0.97, pattern: 'fan', aura: 680 },
  { id: 10, name: '🔮 Meowl Amatista', mCol: '#9b5de5', rCol: '#00f5a0', metal: 0.65, em: 0.8, hue: 0.79, pattern: 'spiral', aura: 640 },
  { id: 11, name: '❄️ Meowl Hielo Ártico', mCol: '#90e0ef', rCol: '#ff4d6d', metal: 0.5, em: 0.85, hue: 0.54, pattern: 'doubleRing', aura: 560 },
  { id: 12, name: '🌋 Meowl Lava', mCol: '#d00000', rCol: '#00e5ff', metal: 0.35, em: 0.95, hue: 0.04, pattern: 'supernova', aura: 670 },
  { id: 13, name: '🍭 Meowl Pastel Dream', mCol: '#ffafcc', rCol: '#3a86ff', metal: 0.15, em: 0.75, hue: 0.89, pattern: 'fountain', aura: 490 },
  { id: 14, name: '🔋 Meowl Turbo Verde', mCol: '#80ffdb', rCol: '#f72585', metal: 0.4, em: 0.9, hue: 0.44, pattern: 'fan', aura: 540 },
  { id: 15, name: '🌠 Meowl Estelar', mCol: '#3a0ca3', rCol: '#ffbe0b', metal: 0.6, em: 0.85, hue: 0.65, pattern: 'spiral', aura: 690 },
  { id: 16, name: '🪩 Meowl Platino', mCol: '#e5e5e5', rCol: '#7b2cbf', metal: 0.95, em: 0.75, hue: 0.15, pattern: 'goldRain', aura: 880 },
  { id: 17, name: '🌅 Meowl Sunset', mCol: '#f72585', rCol: '#00f5d4', metal: 0.35, em: 0.85, hue: 0.93, pattern: 'fountain', aura: 590 },
  { id: 18, name: '🌿 Meowl Menta', mCol: '#72efdd', rCol: '#ff004c', metal: 0.25, em: 0.8, hue: 0.46, pattern: 'doubleRing', aura: 510 },
  { id: 19, name: '🎆 Meowl 2027 Real', mCol: '#ffbe0b', rCol: '#3a86ff', metal: 0.88, em: 0.95, hue: 0.12, pattern: 'supernova', aura: 1200 },
];

function createRandomRocketData(customMsg = '', forcedSeed = null, customGiftName = '') {
  const seed = forcedSeed !== null ? Number(forcedSeed) || Math.floor(Math.random() * 999999) : Math.floor(Math.random() * 999999);
  const varIdx = Math.abs(seed) % MEOWL_VARIATIONS.length;
  const v = MEOWL_VARIATIONS[varIdx];
  const cleanName = (customGiftName || '').trim();
  return {
    seed,
    varIdx,
    powerId: v.pattern,
    label: cleanName || v.name,
    giftName: cleanName || v.name,
    hue: v.hue,
    aura: v.aura,
    msg: (customMsg || '').trim() || '¡Feliz Año Nuevo 2027! Te dejo este regalo de fin de año 🎆',
  };
}

// Cuenta logueada real (persistida en MongoDB via RainbowAuth)
let activeAccount = null;
// Cielo actualmente visible (el propio del usuario logueado o el de ?code=USUARIO)
let viewedSky = null;
let visitedSkyNotFound = false;
let forceGiftAnotherFriend = false;
// Vista previa local del slider tecla P (nunca altera la base de datos)
let debugPreviewRockets = null;
// Acumulador para sincronizar Aura al backend sin saturar requests
let pendingAuraDelta = 0;
let pendingShotsDelta = 0;
let auraSyncTimer = null;

function getIslandRockets() {
  if (debugPreviewRockets !== null) return debugPreviewRockets;
  if (viewedSky && Array.isArray(viewedSky.gifts)) return viewedSky.gifts;
  return [];
}

function getMagicTier(count) {
  if (count >= 15) return { level: 4, name: '👑 Leyenda · Paraíso 2027 ✨' };
  if (count >= 7) return { level: 3, name: '🌟 Ídolo · Mundo Mágico 💖' };
  if (count >= 3) return { level: 2, name: '🎀 Popular · Cielo Encantado' };
  return { level: 1, name: '✨ Nuevo · Cielo Dulce' };
}

function getAuraLevel(aura) {
  return Math.max(1, Math.floor(Math.sqrt((aura || 0) / 40)) + 1);
}

let toastTimer = null;
function showSkyToast(msg) {
  skyToastEl.textContent = msg;
  skyToastEl.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => skyToastEl.classList.remove('visible'), 4000);
}

function setFeedback(el, message, type = 'error') {
  if (!el) return;
  if (!message) {
    el.textContent = '';
    el.classList.add('is-hidden');
    el.classList.remove('error', 'success');
    return;
  }
  el.textContent = message;
  el.classList.remove('is-hidden', 'error', 'success');
  el.classList.add(type === 'success' ? 'success' : 'error');
}

function getPublicBaseUrl() {
  if (window.CONFIG && window.CONFIG.PUBLIC_URL) {
    return window.CONFIG.PUBLIC_URL;
  }
  return `${window.location.origin}${window.location.pathname}`;
}

function getMyShareUrl() {
  if (!activeAccount) return getPublicBaseUrl();
  return `${getPublicBaseUrl()}?code=${encodeURIComponent(activeAccount.username)}`;
}

function scheduleAuraSync() {
  if (!activeAccount || !viewedSky || !viewedSky.isOwner) return;
  if (auraSyncTimer) return;
  auraSyncTimer = setTimeout(async () => {
    auraSyncTimer = null;
    await flushAuraSync();
  }, 3500);
}

async function flushAuraSync() {
  if (!activeAccount || !window.RainbowAuth || (pendingAuraDelta <= 0 && pendingShotsDelta <= 0)) return;
  const auraDelta = pendingAuraDelta;
  const shotsDelta = pendingShotsDelta;
  pendingAuraDelta = 0;
  pendingShotsDelta = 0;
  try {
    const res = await window.RainbowAuth.syncAura(auraDelta, shotsDelta);
    if (res.ok && res.data) {
      activeAccount.aura = res.data.aura;
      activeAccount.shotsCount = res.data.shotsCount;
      if (viewedSky && viewedSky.isOwner) {
        viewedSky.aura = res.data.aura;
      }
      updateMeowlHUD();
    }
  } catch (_) {
    // reintentar en el próximo ciclo si falla red
  }
}

window.addEventListener('pagehide', () => {
  if (pendingAuraDelta > 0 || pendingShotsDelta > 0) {
    flushAuraSync();
  }
});

// ---------- Cielos Infinitos Desbloqueables cada 20 niveles de Aura ----------
let lastUnlockedSkyTier = 0;
const unlockedSkies = [
  {
    level: 1,
    name: 'Cielo',
    top: new THREE.Color('#8bd4ff'),
    mid: new THREE.Color('#c8ecff'),
    bot: new THREE.Color('#f7e8ff'),
  },
];
let activeSkyIdx = 0;

function updateSkyChipLabel() {
  const skyEl = document.getElementById('hud-sky-name');
  if (!skyEl) return;
  const current = unlockedSkies[activeSkyIdx] || unlockedSkies[0];
  skyEl.textContent = `${current.name} (${activeSkyIdx + 1}/${unlockedSkies.length})`;
}

function applyUnlockedSky(sky) {
  if (!sky) return;
  baseSkyTop.copy(sky.top);
  baseSkyMid.copy(sky.mid);
  baseSkyBot.copy(sky.bot);
  if (scene.fog) scene.fog.color.copy(baseSkyMid);
  updateSkyChipLabel();
}

function createRandomSkyObject(skyLv) {
  const baseHue = Math.random();
  const midHue = (baseHue + 0.14 + Math.random() * 0.18) % 1;
  const botHue = (midHue + 0.14 + Math.random() * 0.22) % 1;
  const sat = isNightMode ? 0.58 : 0.48;
  const lTop = isNightMode ? 0.14 : 0.72;
  const lMid = isNightMode ? 0.24 : 0.84;
  const lBot = isNightMode ? 0.34 : 0.9;

  return {
    level: skyLv,
    name: 'Cielo',
    top: new THREE.Color().setHSL(baseHue, sat, lTop),
    mid: new THREE.Color().setHSL(midHue, sat, lMid),
    bot: new THREE.Color().setHSL(botHue, sat * 0.9, lBot),
  };
}

function unlockRandomInfiniteSky(skyLv) {
  const skyObj = createRandomSkyObject(skyLv);
  unlockedSkies.push(skyObj);
  activeSkyIdx = unlockedSkies.length - 1;
  applyUnlockedSky(skyObj);
  showSkyToast(`Nuevo Cielo Nv.${skyLv} desbloqueado (tocá el corazón de cielo para cambiar)`);
}

function syncUnlockedSkiesForAura(auraValue) {
  const lv = getAuraLevel(auraValue);
  const targetTier = Math.min(25, Math.floor(lv / 20));
  unlockedSkies.length = 1;
  activeSkyIdx = 0;
  for (let t = 1; t <= targetTier; t++) {
    unlockedSkies.push(createRandomSkyObject(t * 20));
  }
  lastUnlockedSkyTier = targetTier;
  updateSkyChipLabel();
}

function cycleUnlockedSky() {
  if (unlockedSkies.length <= 1) {
    showSkyToast('Farmeá Aura con START: desbloqueás un cielo cada 20 niveles.');
    return;
  }
  activeSkyIdx = (activeSkyIdx + 1) % unlockedSkies.length;
  const sky = unlockedSkies[activeSkyIdx];
  applyUnlockedSky(sky);
  showSkyToast(`Cielo: ${sky.name} (${activeSkyIdx + 1}/${unlockedSkies.length})`);
}

if (hudAuraChip) {
  hudAuraChip.addEventListener('click', cycleUnlockedSky);
}

function checkSkyLevelUnlock(auraValue) {
  if (!isFiring) return;
  const lv = getAuraLevel(auraValue);
  const skyTier = Math.floor(lv / 20);
  if (skyTier > lastUnlockedSkyTier) {
    lastUnlockedSkyTier = skyTier;
    unlockRandomInfiniteSky(skyTier * 20);
  }
}

function renderGiftsInbox() {
  if (!giftsInboxList || !giftsInboxCount) return;
  giftsInboxList.textContent = '';

  const gifts = activeAccount && viewedSky && viewedSky.isOwner
    ? viewedSky.gifts
    : (activeAccount && Array.isArray(activeAccount._ownGifts) ? activeAccount._ownGifts : []);

  giftsInboxCount.textContent = String(gifts.length);

  if (gifts.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'gifts-inbox-empty';
    empty.textContent = 'Todavía no recibiste regalos. Compartí tu link para que tus amigos te dejen uno sin registrarse.';
    giftsInboxList.appendChild(empty);
    return;
  }

  for (const g of gifts) {
    const row = document.createElement('div');
    row.className = 'gift-inbox-item';

    const meta = document.createElement('div');
    meta.className = 'gift-inbox-meta';

    const title = document.createElement('span');
    title.className = 'gift-inbox-title';
    title.textContent = `🎁 ${g.giftName || g.label}`;

    const msg = document.createElement('span');
    msg.className = 'gift-inbox-msg';
    msg.textContent = `"${g.message || g.msg || ''}"`;

    const from = document.createElement('span');
    from.className = 'gift-inbox-from';
    const who = g.senderName || 'Anónimo';
    from.textContent = `De: ${who}${g.senderIsGuest ? ' (invitado)' : ''}`;

    meta.appendChild(title);
    meta.appendChild(msg);
    meta.appendChild(from);
    row.appendChild(meta);

    if (g.id) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'gift-del-btn';
      delBtn.textContent = 'Borrar';
      let confirmTimeout = null;
      delBtn.addEventListener('click', async () => {
        if (!delBtn.classList.contains('confirming')) {
          delBtn.classList.add('confirming');
          delBtn.textContent = '¿Seguro?';
          clearTimeout(confirmTimeout);
          confirmTimeout = setTimeout(() => {
            delBtn.classList.remove('confirming');
            delBtn.textContent = 'Borrar';
          }, 3000);
          return;
        }
        delBtn.disabled = true;
        const res = await window.RainbowAuth.deleteGift(g.id);
        if (res.ok) {
          if (viewedSky && viewedSky.isOwner) {
            viewedSky.gifts = viewedSky.gifts.filter((item) => item.id !== g.id);
            viewedSky.offeringsTotal = res.data.offeringsTotal;
          }
          if (activeAccount) {
            activeAccount.offeringsTotal = res.data.offeringsTotal;
            if (Array.isArray(activeAccount._ownGifts)) {
              activeAccount._ownGifts = activeAccount._ownGifts.filter((item) => item.id !== g.id);
            }
          }
          syncOrbitingOfferings();
          updateMeowlHUD();
          showSkyToast('Regalo eliminado de tu cielo.');
        } else {
          delBtn.disabled = false;
          delBtn.classList.remove('confirming');
          delBtn.textContent = 'Borrar';
          showSkyToast(res.data?.error || 'No se pudo borrar el regalo.');
        }
      });
      row.appendChild(delBtn);
    }

    giftsInboxList.appendChild(row);
  }
}

function renderOwnerQuickReadList(gifts) {
  const readList = document.getElementById('gift-read-list');
  if (!readList) return;
  readList.textContent = '';
  const items = Array.isArray(gifts) ? gifts.slice(0, 30) : [];
  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'gift-read-empty';
    empty.textContent = 'Aún no recibiste regalos. ¡Compartí tu link para que te dejen dedicatorias!';
    readList.appendChild(empty);
  } else {
    for (const g of items) {
      const card = document.createElement('div');
      card.className = 'gift-read-item';
      const title = document.createElement('strong');
      const who = g.senderName ? ` · de ${g.senderName}` : '';
      title.textContent = `${g.giftName || g.label || 'Regalo Meowl'}${who}`;
      const body = document.createElement('span');
      body.textContent = g.message || g.msg || '';
      card.appendChild(title);
      card.appendChild(body);
      readList.appendChild(card);
    }
  }
  readList.classList.remove('is-hidden');
}

function updateGiftPanelUI() {
  if (!visitorBar) return;
  setFeedback(giftFormFeedback, '');
  const readList = document.getElementById('gift-read-list');

  const isViewingSky = Boolean(viewedSky);
  const blockedSelf = Boolean(isViewingSky && !viewedSky.canSendGift && !forceGiftAnotherFriend);

  if (blockedSelf) {
    visitorTitleEl.textContent = viewedSky.isOwner
      ? `Mis Regalos (@${viewedSky.username} · ${viewedSky.gifts.length})`
      : `Tu Cielo (@${viewedSky.username})`;
    if (visitorSubtitleEl) visitorSubtitleEl.textContent = 'Solo lectura · No valen autoregalos';
    if (visitorBannerCopy) visitorBannerCopy.textContent = 'Compartí tu link para que otros te dejen regalos, o regalale a un amigo.';
    if (selfGiftNotice) selfGiftNotice.classList.remove('is-hidden');
    if (giftForm) giftForm.classList.add('is-hidden');
    if (selfGiftText) {
      selfGiftText.textContent = viewedSky.isOwner
        ? '🚫 No podés dejarte autoregalos. Compartí tu link para recibir regalos o elegí el usuario de un amigo.'
        : '🚫 No podés dejarte autoregalos desde tu propio navegador. Si querés, regalale a otro usuario.';
    }
    if (selfCopyLinkBtn) {
      selfCopyLinkBtn.classList.toggle('is-hidden', !activeAccount);
    }
    renderOwnerQuickReadList(viewedSky.gifts);
    return;
  }

  if (readList) readList.classList.add('is-hidden');
  if (selfGiftNotice) selfGiftNotice.classList.add('is-hidden');
  if (giftForm) giftForm.classList.remove('is-hidden');

  if (isViewingSky && !forceGiftAnotherFriend && viewedSky.canSendGift) {
    visitorTitleEl.textContent = `Regalo 2027 para @${viewedSky.username}`;
    if (visitorSubtitleEl) visitorSubtitleEl.textContent = 'Cualquiera puede regalar sin cuenta';
    if (visitorBannerCopy) visitorBannerCopy.textContent = `Dejá un Meowl regalo en el cielo de @${viewedSky.username}. No necesitás registrarte.`;
    if (giftRecipientInput) {
      giftRecipientInput.value = viewedSky.username;
      giftRecipientInput.readOnly = true;
    }
  } else {
    visitorTitleEl.textContent = 'Dejar Regalo 2027';
    if (visitorSubtitleEl) visitorSubtitleEl.textContent = 'Sin cuenta necesaria · Destinatario con cuenta';
    if (visitorBannerCopy) visitorBannerCopy.textContent = 'Escribí el usuario de un amigo registrado para dejarle un regalo en su cielo.';
    if (giftRecipientInput) {
      if (forceGiftAnotherFriend) {
        giftRecipientInput.value = '';
      }
      giftRecipientInput.readOnly = false;
    }
  }

  if (senderFieldWrap) {
    senderFieldWrap.classList.toggle('is-hidden', Boolean(activeAccount));
  }
  if (createMineBtn) {
    createMineBtn.textContent = activeAccount ? 'Mi Cuenta' : 'Crear Cuenta';
  }
}

function updateMeowlHUD() {
  // 1. Chip de cuenta
  if (activeAccount) {
    if (hudAccountKicker) hudAccountKicker.textContent = 'MI CUENTA';
    hudCodeEl.textContent = `@${activeAccount.username}`;
    if (copyCodeChip) copyCodeChip.classList.add('logged-in');
    authView.classList.add('is-hidden');
    accountView.classList.remove('is-hidden');

    const ownAura = viewedSky && viewedSky.isOwner ? viewedSky.aura : activeAccount.aura;
    const ownOff = viewedSky && viewedSky.isOwner ? viewedSky.offeringsTotal : activeAccount.offeringsTotal;
    const ownLv = getAuraLevel(ownAura);

    cardCodeEl.textContent = `@${activeAccount.username}`;
    cardAuraEl.textContent = `Nv.${ownLv} (${(ownAura || 0).toLocaleString('es-AR')})`;
    cardOfferingsEl.textContent = String(ownOff || 0);
    cardGreetEl.textContent = activeAccount.greeting || '¡Feliz Año Nuevo 2027! Dejame un regalo de fin de año con dedicatoria.';
    if (greetingInput && document.activeElement !== greetingInput) {
      greetingInput.value = activeAccount.greeting || '';
    }
    if (accountEmailInput && document.activeElement !== accountEmailInput) {
      accountEmailInput.value = activeAccount.email || '';
    }
    const waTitle = document.getElementById('wa-preview-title');
    if (waTitle) {
      waTitle.textContent = `MEOWL AURA @${activeAccount.username} · Dejame un regalo 2027`;
    }
    shareUrlPreview.textContent = getMyShareUrl();
    if (visitOwnSkyBtn) {
      const viewingOther = Boolean(visitedCode && visitedCode.toLowerCase() !== activeAccount.username.toLowerCase());
      visitOwnSkyBtn.classList.toggle('is-hidden', !viewingOther);
    }
    renderGiftsInbox();
  } else {
    if (hudAccountKicker) hudAccountKicker.textContent = 'MI CUENTA';
    hudCodeEl.textContent = 'Invitado (Sin cuenta)';
    if (copyCodeChip) copyCodeChip.classList.remove('logged-in');
    authView.classList.remove('is-hidden');
    accountView.classList.add('is-hidden');
  }

  // 2. Chips de cielo (visibles tanto en tu propio cielo como al visitar el cielo de un amigo)
  if (viewedSky) {
    if (isFiring && viewedSky.isOwner) {
      checkSkyLevelUnlock(viewedSky.aura);
    }
    hudAuraChip.classList.remove('is-hidden');
    hudOfferingsChip.classList.remove('is-hidden');
    if (photoBtn) photoBtn.classList.remove('is-hidden');
    const skyAuraLv = getAuraLevel(viewedSky.aura);
    hudAuraEl.textContent = `Nv.${skyAuraLv} · ${(viewedSky.aura || 0).toLocaleString('es-AR')}`;
    updateSkyChipLabel();
    const shownCount = getIslandRockets().length;
    hudOfferingsEl.innerHTML = `${shownCount} en cielo<br>(${viewedSky.offeringsTotal || 0} total)`;
    if (ownerAccBar) {
      ownerAccBar.classList.toggle('is-hidden', !viewedSky.isOwner);
    }
  } else {
    hudAuraChip.classList.add('is-hidden');
    hudOfferingsChip.classList.add('is-hidden');
    if (ownerAccBar) ownerAccBar.classList.add('is-hidden');
    if (photoBtn) photoBtn.classList.add('is-hidden');
  }

  // 3. Banner cuando estás visitando un ?code= ajeno o inexistente
  if (visitedSkyBanner) {
    const viewingOtherRegistered = Boolean(
      viewedSky && (!activeAccount || !viewedSky.isOwner)
    );
    if (viewingOtherRegistered) {
      visitedSkyBanner.classList.remove('is-hidden');
      if (visitedSkyText) {
        visitedSkyText.textContent = `✨ Cielo de @${viewedSky.username} · ${viewedSky.offeringsTotal} regalo${viewedSky.offeringsTotal === 1 ? '' : 's'}`;
      }
      if (goMySkyBtn) {
        goMySkyBtn.textContent = activeAccount ? 'Ir a mi cielo' : 'Crear mi cuenta';
      }
    } else if (visitedSkyNotFound && visitedCode) {
      visitedSkyBanner.classList.remove('is-hidden');
      if (visitedSkyText) {
        visitedSkyText.textContent = `⚠️ @${visitedCode} no tiene cuenta (para recibir regalos hay que tener cuenta)`;
      }
      if (goMySkyBtn) {
        goMySkyBtn.textContent = activeAccount ? 'Ir a mi cielo' : 'Crear cuenta';
      }
    } else {
      visitedSkyBanner.classList.add('is-hidden');
    }
  }

  updateGiftPanelUI();
}

// ---------- State ----------
let isFiring = false;
let soundEnabled = false;
let isNightMode = false; // Start in dreamy pastel Day aesthetic!
let audioCtx = null;
let shotTimer = 0;
let hueCursor = 0;
let recoilOffset = 0;
let recoilPitch = 0;
let muzzleFlashStrength = 0;
let shotCount = 0;

// Meowl dance & sky alteration state
let danceBeat = 0;
let spinSpeed = 0;
let turboSpin = 0;
let beatSide = 1;
let danceTimer = 0;
let danceMove = 0; // 0: 360 spin, 1: zig-zag hop, 2: disco sway, 3: tornado turbo, 4: figure-8 wave
let skyPulse = 0;
let skyHueShift = 0;
let skyWaveFreq = 5.0;
let skyRaysStrength = 0;
let skyRingsFreq = 8.0;
let shakeAmount = 0;

// 360° spherical universe wave pool (zero geometry allocations, lightweight!)
const MAX_WAVES = 2;
const waveProgress = [2, 2]; // > 1.25 means inactive
const waveHues = [0.0, 0.5];
const waveOrigins = [
  new THREE.Vector3(0, 1, 0),
  new THREE.Vector3(0, 1, 0),
];
let nextWaveIdx = 0;

const nightBaseTop = new THREE.Color('#040618');
const nightBaseMid = new THREE.Color('#0e1436');
const nightBaseBot = new THREE.Color('#23164a');

const dayBaseTop = new THREE.Color('#6ecbff');
const dayBaseMid = new THREE.Color('#b6e6ff');
const dayBaseBot = new THREE.Color('#f4e8ff');

const baseSkyTop = nightBaseTop.clone();
const baseSkyMid = nightBaseMid.clone();
const baseSkyBot = nightBaseBot.clone();

const targetSkyTop = baseSkyTop.clone();
const targetSkyMid = baseSkyMid.clone();
const targetSkyBot = baseSkyBot.clone();

const currentSkyTop = baseSkyTop.clone();
const currentSkyMid = baseSkyMid.clone();
const currentSkyBot = baseSkyBot.clone();

// ---------- Detección Móvil + Renderer & Scene ----------
const IS_MOBILE =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '') ||
  (window.matchMedia && window.matchMedia('(max-width: 820px)').matches);
const MAX_PIXEL_RATIO = IS_MOBILE ? 1.0 : 1.15;

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !IS_MOBILE,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#050718');
scene.fog = new THREE.FogExp2('#080b22', 0.0095);

// ---------- Camera & Controls ----------
const BASE_FOV = 46;
const camera = new THREE.PerspectiveCamera(
  BASE_FOV,
  window.innerWidth / window.innerHeight,
  0.1,
  300
);
camera.position.set(0.4, 2.2, 16.0);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 5.0;
controls.maxDistance = 60.0;
controls.target.set(0.2, 1.4, 0);
controls.update();

// ---------- Bright Daylight Studio Env Map ----------
function createSkyEnvMap() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#b6ecff');

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(6, 16, 16),
    new THREE.MeshBasicMaterial({ color: '#ffffff' })
  );
  sun.position.set(10, 18, 12);
  envScene.add(sun);

  const pinkGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 12),
    new THREE.MeshBasicMaterial({ color: '#ffd6f0' })
  );
  pinkGlow.position.set(-14, 4, -8);
  pinkGlow.lookAt(0, 0, 0);
  envScene.add(pinkGlow);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshBasicMaterial({ color: '#e6f9ff' })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -8;
  envScene.add(ground);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

scene.environment = createSkyEnvMap();

// ---------- Lighting ----------
const hemiLight = new THREE.HemisphereLight('#d4f2ff', '#ffe2f4', 1.55);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fffdf6', 2.0);
sunLight.position.set(8, 14, 12);
scene.add(sunLight);

const rimLight = new THREE.DirectionalLight('#7ce8ff', 1.15);
rimLight.position.set(-10, 8, -8);
scene.add(rimLight);

const fillLight = new THREE.DirectionalLight('#ffb3e6', 0.9);
fillLight.position.set(10, -2, -6);
scene.add(fillLight);

// Dynamic rainbow light near the barrel muzzle (also tints Meowl on every shot!)
const muzzleLight = new THREE.PointLight('#ff5ec4', 0, 28, 1.4);
scene.add(muzzleLight);

// Luz de Aura propia de tu Meowl (crece con tu Aura y tus Ofrendas!)
const meowlAuraLight = new THREE.PointLight('#7ce8ff', 0.4, 18, 1.5);
meowlAuraLight.position.set(0, 1.2, 2.5);
scene.add(meowlAuraLight);

// ---------- Reactive Light-Blue Sky Dome ----------
const skyGlowMat = new THREE.ShaderMaterial({
  depthWrite: false,
  side: THREE.BackSide,
  uniforms: {
    uTime: { value: 0 },
    uTopColor: { value: currentSkyTop },
    uMidColor: { value: currentSkyMid },
    uBotColor: { value: currentSkyBot },
    uPulse: { value: 0 },
    uHueShift: { value: 0 },
    uWaveFreq: { value: 5.0 },
    uRays: { value: 0 },
    uRingsFreq: { value: 8.0 },
    uWaveProg: { value: waveProgress },
    uWaveHue: { value: waveHues },
    uWaveOrigin0: { value: waveOrigins[0] },
    uWaveOrigin1: { value: waveOrigins[1] },
  },
  vertexShader: `
    varying vec3 vPos;
    void main() {
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uTopColor;
    uniform vec3 uMidColor;
    uniform vec3 uBotColor;
    uniform float uPulse;
    uniform float uHueShift;
    uniform float uWaveFreq;
    uniform float uRays;
    uniform float uRingsFreq;
    uniform float uWaveProg[2];
    uniform float uWaveHue[2];
    uniform vec3 uWaveOrigin0;
    uniform vec3 uWaveOrigin1;
    varying vec3 vPos;

    vec3 hsl2rgb(vec3 c) {
      vec3 rgb = clamp(abs(mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
      return c.z + c.y * (rgb - 0.5) * (1.0 - abs(2.0 * c.z - 1.0));
    }

    vec3 evalUniverseWave(vec3 dir, vec3 origin, float prog, float hue) {
      if (prog > 1.25) return vec3(0.0);
      // Fast 360° spherical sweep (0 = origin hemisphere, 1 = opposite pole, no heavy acos!)
      float d = 0.5 - 0.5 * dot(dir, origin);
      float band = exp(-pow((d - prog) * 5.2, 2.0));
      // Subtle 360° harmonic ripple across the whole dome
      float ripple = 0.65 + 0.35 * sin((d - prog) * 18.0);
      float fade = (1.0 - smoothstep(0.0, 1.25, prog));
      vec3 c = hsl2rgb(vec3(fract(hue + d * 0.45 + prog * 0.25), 0.95, 0.68));
      return c * band * ripple * fade * 0.58;
    }

    void main() {
      vec3 dir = normalize(vPos);
      float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

      // Dreamy pastel sky gradient
      vec3 col = mix(uBotColor, uMidColor, smoothstep(0.05, 0.52, h));
      col = mix(col, uTopColor, smoothstep(0.45, 0.96, h));

      // Soft dreamy sky clouds
      float c1 = sin(dir.x * 6.0 + uTime * 0.14) * cos(dir.z * 5.0 - uTime * 0.1);
      float clouds = smoothstep(0.18, 0.78, c1) * smoothstep(0.25, 0.75, h) * (1.0 - smoothstep(0.88, 1.0, h));
      col = mix(col, vec3(1.0, 0.99, 1.0), clouds * 0.34);

      // Soft harmonic aurora waves synchronized across the full 360° sky
      float wave = sin(dir.x * uWaveFreq + uTime * 1.3) * cos(dir.z * (uWaveFreq * 0.7) - uTime * 1.0);
      vec3 rainbow = hsl2rgb(vec3(fract(uHueShift + dir.x * 0.3 + dir.z * 0.3 + dir.y * 0.3), 0.92, 0.7));
      col = mix(col, rainbow, uPulse * (0.24 + 0.2 * max(wave, 0.0)));

      // Full 360° expanding universe shockwaves (smoothly sweeps & fades, no lingering circle)
      col += evalUniverseWave(dir, uWaveOrigin0, uWaveProg[0], uWaveHue[0]);
      col += evalUniverseWave(dir, uWaveOrigin1, uWaveProg[1], uWaveHue[1]);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(120, 28, 18), skyGlowMat);
scene.add(skyDome);

// ---------- Twinkling Starfield (visible in Night Mode) ----------
function createStars() {
  const count = 800;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = 42 + Math.random() * 68;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) - 10;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    if (Math.random() < 0.68) {
      color.setHSL(0.6 + Math.random() * 0.1, 0.3, 0.88 + Math.random() * 0.12);
    } else {
      color.setHSL(Math.random(), 0.85, 0.82);
    }
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.8)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const dotTex = new THREE.CanvasTexture(c);

  const mat = new THREE.PointsMaterial({
    size: 0.72,
    map: dotTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    alphaTest: 0.02,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const stars = new THREE.Points(geo, mat);
  scene.add(stars);
  return stars;
}
const starField = createStars();

// ---------- Fluffy 3D Floating Sky Clouds (visible in Light Mode) ----------
const cloudGroup = new THREE.Group();
cloudGroup.visible = false;
scene.add(cloudGroup);

function createFluffyCloud(x, y, z, scale) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0.85,
  });
  const puffs = [
    [0, 0, 0, 1.4],
    [-1.2, -0.2, 0.1, 1.05],
    [1.2, -0.22, -0.1, 1.1],
    [-0.5, 0.55, -0.2, 0.95],
    [0.55, 0.45, 0.2, 0.9],
  ];
  for (const [px, py, pz, pr] of puffs) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(pr, 14, 12), mat);
    mesh.position.set(px, py, pz);
    g.add(mesh);
  }
  g.position.set(x, y, z);
  g.scale.set(scale * 1.25, scale * 0.68, scale * 0.85);
  return g;
}

const cloudConfigs = [
  [-15, 7.5, -22, 2.2],
  [14, 8.8, -26, 2.5],
  [-8, -4.2, -18, 2.0],
  [11, -3.5, -16, 1.8],
  [0, 10.5, -30, 2.8],
  [-20, 2.0, -28, 2.4],
  [21, 3.2, -24, 2.2],
];
const clouds = cloudConfigs.map((cfg) => {
  const c = createFluffyCloud(...cfg);
  cloudGroup.add(c);
  return { mesh: c, baseX: cfg[0], baseY: cfg[1], speed: 0.18 + Math.random() * 0.22, phase: Math.random() * 6.28 };
});

// ---------- 360° Universe Wave Trigger (zero mesh/geometry allocations!) ----------
function spawnShockRing(hue) {
  const i = nextWaveIdx;
  nextWaveIdx = (nextWaveIdx + 1) % MAX_WAVES;
  waveProgress[i] = 0.0;
  waveHues[i] = hue;
  // Sweep smoothly from random 360° direction across the entire universe dome
  waveOrigins[i].set(
    (Math.random() - 0.5) * 2.0,
    (Math.random() - 0.2) * 1.6,
    (Math.random() - 0.5) * 2.0
  ).normalize();
}

// ---------- 3D Shader Event (cada 100 disparos: ~~2026~~ + 2027 -> se juntan en 67!) ----------
function makeSkyTextTexture(drawFn) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 320;
  const ctx = c.getContext('2d');
  drawFn(ctx, c.width, c.height);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

const texYears = makeSkyTextTexture((ctx, w, h) => {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const y = h / 2;

  // 2026 tachado bien notorio
  ctx.font = '900 104px Outfit, system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.fillText('2026', w * 0.27, y);
  ctx.save();
  ctx.strokeStyle = '#ff004c';
  ctx.shadowColor = '#ff004c';
  ctx.shadowBlur = 20;
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.10, y + 26);
  ctx.lineTo(w * 0.44, y - 28);
  ctx.moveTo(w * 0.12, y - 22);
  ctx.lineTo(w * 0.42, y + 22);
  ctx.stroke();
  ctx.restore();

  // 2027 brillante
  ctx.shadowColor = '#00f5d4';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 116px Outfit, system-ui, sans-serif';
  ctx.fillText('2027', w * 0.73, y);
  ctx.shadowBlur = 0;
});

const tex67 = makeSkyTextTexture((ctx, w, h) => {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 230px Outfit, system-ui, sans-serif';
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('67', w / 2, h / 2 + 6);
  ctx.shadowBlur = 0;
});

const sixtySevenShaderMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.NormalBlending,
  side: THREE.DoubleSide,
  uniforms: {
    uTexYears: { value: texYears },
    uTex67: { value: tex67 },
    uTime: { value: 0 },
    uProg: { value: 0 },
  },
  vertexShader: `
    uniform float uTime;
    uniform float uProg;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 pos = position;
      pos.z += sin(uv.x * 7.0 + uTime * 3.5) * 0.45;
      pos.y += cos(uv.x * 5.0 - uTime * 2.8) * 0.25;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uTexYears;
    uniform sampler2D uTex67;
    uniform float uTime;
    uniform float uProg;
    varying vec2 vUv;

    vec3 hsl2rgb(vec3 c) {
      vec3 rgb = clamp(abs(mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
      return c.z + c.y * (rgb - 0.5) * (1.0 - abs(2.0 * c.z - 1.0));
    }

    void main() {
      // Fase de unión: 0..0.42 muestra 2026 tachado + 2027; 0.42..0.72 convergen al centro; 0.72..1.0 brilla 67
      float mergeT = smoothstep(0.42, 0.72, uProg);
      vec2 uvYears = vUv;
      uvYears.x = mix(vUv.x, 0.5 + (vUv.x - 0.5) * 2.4, mergeT);

      vec4 yCol = (uvYears.x >= 0.0 && uvYears.x <= 1.0) ? texture2D(uTexYears, uvYears) : vec4(0.0);
      vec4 sCol = texture2D(uTex67, vUv);

      vec4 merged = mix(yCol, sCol, mergeT);
      float fade = sin(clamp(uProg, 0.0, 1.0) * 3.14159265);
      // 2026/2027 en dorado Año Nuevo -> al juntarse en 67 se vuelve arcoíris vibrante!
      float shimmer = 0.85 + 0.25 * sin(vUv.x * 16.0 - uTime * 3.2);
      vec3 goldBase = mix(vec3(1.0, 0.72, 0.12), vec3(1.0, 0.94, 0.58), 0.5 + 0.5 * sin(vUv.x * 5.0 + uTime * 1.5)) * shimmer;
      vec3 rainbow67 = hsl2rgb(vec3(fract(vUv.x * 1.15 - uTime * 0.55), 1.0, 0.54)) * 1.15;
      vec3 colorBase = mix(goldBase, rainbow67, mergeT);

      // Conservar el rojo intenso de la tachadura
      float isRedSlash = clamp((merged.r - merged.g) * 2.0, 0.0, 1.0);
      vec3 finalRgb = mix(colorBase, vec3(1.0, 0.08, 0.32), isRedSlash);
      float alpha = merged.a * fade;
      if (alpha < 0.02) discard;
      gl_FragColor = vec4(finalRgb, alpha);
    }
  `,
});

const sixtySevenMesh = new THREE.Mesh(new THREE.PlaneGeometry(26, 10.8, 24, 8), sixtySevenShaderMat);
sixtySevenMesh.visible = false;
sixtySevenMesh.rotation.x = 0.22;
scene.add(sixtySevenMesh);

let auraSpeedMultiplier = 1.0;
let crazyModeUntil = 0;
let sixtySevenTimer = 0;
let fallingSpawnedForEvent = false;

// ---------- Pool de Meowls que caen del cielo y bailan tras el evento ----------
const fallingMeowlGroup = new THREE.Group();
scene.add(fallingMeowlGroup);
const fallingMeowls = [];

// ---------- Pool Optimizado (adaptativo móvil/desktop): Mini Meowls 3D + 2.000 Puntos GPU + Sprites ----------
const MAX_MINI_MEOWLS = IS_MOBILE ? 36 : 100;
const MAX_FLYING_ROCKETS = IS_MOBILE ? 16 : 24;

const offerings3DGroup = new THREE.Group();
scene.add(offerings3DGroup);
const flyingRocketsGroup = new THREE.Group();
scene.add(flyingRocketsGroup);

const rocketTemplates = { red: null, meowl: null };
const miniMeowlPool = [];
const flyingRocketPool = [];
let nextFlyingIdx = 0;

// Pre-crear 20 pares de materiales compartidos para rendir a 60 FPS incluso con 50 Meowls
const variationMats = MEOWL_VARIATIONS.map((v) => ({
  meowl: new THREE.MeshStandardMaterial({
    color: v.mCol,
    emissive: v.mCol,
    emissiveIntensity: v.em * 0.45,
    metalness: v.metal,
    roughness: v.metal > 0.7 ? 0.2 : 0.45,
  }),
  meowlAura: new THREE.MeshStandardMaterial({
    color: v.mCol,
    emissive: v.mCol,
    emissiveIntensity: 0.95,
    metalness: v.metal,
    roughness: 0.2,
  }),
  rocket: new THREE.MeshStandardMaterial({
    color: v.rCol,
    emissive: v.rCol,
    emissiveIntensity: 0.75,
    metalness: 0.45,
    roughness: 0.25,
  }),
  hue: v.hue,
}));

function buildMiniMeowlSlot(idx) {
  const wrap = new THREE.Group();
  wrap.visible = false;

  // Anillos orbitales de 20 para distribución limpia de hasta 100 Meowls chikitos
  const ring = Math.floor(idx / 20);
  const slotInRing = idx % 20;
  const ang = (slotInRing / 20) * Math.PI * 2 + ring * 0.35;
  const rad = 3.2 + ring * 1.45;
  wrap.position.set(Math.cos(ang) * rad, -0.3 + (ring % 2) * 0.55, Math.sin(ang) * rad);

  offerings3DGroup.add(wrap);
  return {
    wrap,
    hasColorAura: false,
    isOriginalTex: false,
    lastSeed: -1,
    baseY: wrap.position.y,
    phase: idx * 0.53,
    varIdx: idx % 20,
    active: false,
    fireTimer: 0.4 + Math.random() * 1.6,
    auraTick: Math.random() * 0.6,
    meowlNode: null,
    rocketNode: null,
  };
}

for (let i = 0; i < MAX_MINI_MEOWLS; i++) {
  miniMeowlPool.push(buildMiniMeowlSlot(i));
}

function ensureMiniMeowlSlot(idx) {
  const slot = miniMeowlPool[idx];
  if (!slot) return null;
  if (rocketTemplates.meowl && !slot.meowlNode) {
    const m = rocketTemplates.meowl.clone();
    m.scale.multiplyScalar(0.24);
    m.traverse((c) => {
      if (c.isMesh && c.material) {
        c.userData.origMat = c.material;
      }
    });
    slot.wrap.add(m);
    slot.meowlNode = m;
  }
  if (rocketTemplates.red && !slot.rocketNode) {
    const r = rocketTemplates.red.clone();
    // 60% más abajo, bien pegado al cuerpo del mini Meowl!
    r.scale.multiplyScalar(0.62);
    r.position.set(0.32, -0.58, 0.14);
    r.rotation.set(0.08, 0, -0.22);
    slot.wrap.add(r);
    slot.rocketNode = r;
  }
  return slot;
}

function hydrateMiniMeowlPool() {
  for (let i = 0; i < MAX_MINI_MEOWLS; i++) {
    const slot = miniMeowlPool[i];
    if (slot.active || slot.meowlNode) {
      ensureMiniMeowlSlot(i);
      applyVariationMaterial(slot);
    }
  }
}

let warmupTimer = null;
let warmupIdx = 0;
function startBackgroundPoolWarmup() {
  if (warmupTimer) return;
  const targetWarmup = Math.min(MAX_MINI_MEOWLS, Math.max(4, getIslandRockets().length));
  warmupIdx = 0;
  const step = () => {
    if (!rocketTemplates.meowl) return;
    while (warmupIdx < targetWarmup && miniMeowlPool[warmupIdx].meowlNode) {
      warmupIdx++;
    }
    if (warmupIdx >= targetWarmup) {
      warmupTimer = null;
      return;
    }
    ensureMiniMeowlSlot(warmupIdx);
    warmupIdx++;
    warmupTimer = setTimeout(step, 45);
  };
  warmupTimer = setTimeout(step, 350);
}

function applyVariationMaterial(slot) {
  const mats = variationMats[slot.varIdx % 20];
  if (slot.meowlNode) {
    slot.meowlNode.traverse((c) => {
      if (c.isMesh) {
        if (slot.isOriginalTex && c.userData.origMat) {
          c.material = c.userData.origMat;
        } else {
          c.material = slot.hasColorAura ? mats.meowlAura : mats.meowl;
        }
      }
    });
  }
  if (slot.rocketNode) {
    slot.rocketNode.traverse((c) => {
      if (c.isMesh) c.material = mats.rocket;
    });
  }
}

function buildFlyingRocketPool() {
  if (flyingRocketPool.length > 0) {
    while (flyingRocketsGroup.children.length > 0) {
      flyingRocketsGroup.remove(flyingRocketsGroup.children[0]);
    }
    flyingRocketPool.length = 0;
  }
  const fallbackGeo = new THREE.ConeGeometry(0.14, 0.65, 7);
  for (let i = 0; i < MAX_FLYING_ROCKETS; i++) {
    const mesh = rocketTemplates.red
      ? rocketTemplates.red.clone()
      : new THREE.Mesh(fallbackGeo, variationMats[i % 20].rocket);
    if (rocketTemplates.red) mesh.scale.multiplyScalar(0.65);
    mesh.visible = false;
    flyingRocketsGroup.add(mesh);
    flyingRocketPool.push({
      mesh,
      active: false,
      life: 0,
      maxLife: 0.9,
      vy: 12,
      vx: 0,
      vz: 0,
      varIdx: 0,
    });
  }
}
buildFlyingRocketPool();

function launchInfiniteRocketFrom(slot) {
  const fr = flyingRocketPool[nextFlyingIdx];
  nextFlyingIdx = (nextFlyingIdx + 1) % MAX_FLYING_ROCKETS;

  const worldPos = new THREE.Vector3();
  slot.wrap.getWorldPosition(worldPos);

  fr.active = true;
  fr.life = 0;
  fr.maxLife = 0.65 + Math.random() * 0.45;
  fr.vy = 11.5 + Math.random() * 6.5;
  fr.vx = (Math.random() - 0.5) * 3.0;
  fr.vz = (Math.random() - 0.5) * 3.0;
  fr.varIdx = slot.varIdx;

  const mats = variationMats[fr.varIdx % 20];
  fr.mesh.traverse((c) => {
    if (c.isMesh) c.material = mats.rocket;
  });
  fr.mesh.position.copy(worldPos);
  fr.mesh.visible = true;
}

function triggerSurpriseExplosion(pos, variation) {
  const hue = variation.hue;
  spawnShockRing(hue);
  const pattern = variation.pattern;

  if (pattern === 'goldRain') {
    for (let i = 0; i < 24; i++) {
      spawnParticle({
        pos,
        vel: new THREE.Vector3((Math.random() - 0.5) * 9, 2 + Math.random() * 5, (Math.random() - 0.5) * 9),
        hue: 0.12 + Math.random() * 0.04,
        size: 1.3,
        life: 1.4,
        isComet: i % 6 === 0 ? 1 : 0,
        gravity: 3.2,
      });
    }
  } else if (pattern === 'doubleRing') {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      const spd = i % 2 === 0 ? 7.5 : 4.2;
      spawnParticle({
        pos,
        vel: new THREE.Vector3(Math.cos(a) * spd, Math.sin(a) * spd * 0.6 + 1.5, Math.sin(a) * spd),
        hue: (hue + (i % 2) * 0.35) % 1,
        size: 1.15,
        life: 1.0,
        isComet: 0,
        gravity: 1.2,
      });
    }
  } else if (pattern === 'spiral') {
    for (let i = 0; i < 20; i++) {
      const a = i * 0.55;
      const spd = 2.0 + i * 0.35;
      spawnParticle({
        pos,
        vel: new THREE.Vector3(Math.cos(a) * spd, 2.5 + (i % 5) * 0.8, Math.sin(a) * spd),
        hue: (hue + i / 20) % 1,
        size: 1.1,
        life: 1.15,
        isComet: 0,
        gravity: 1.4,
      });
    }
  } else if (pattern === 'fan') {
    for (let i = 0; i < 16; i++) {
      const spread = (i / 15 - 0.5) * 1.8;
      spawnParticle({
        pos,
        vel: new THREE.Vector3(spread * 7, 6.5 + Math.random() * 3, (Math.random() - 0.5) * 3),
        hue: (hue + i / 16) % 1,
        size: 1.25,
        life: 1.0,
        isComet: i % 4 === 0 ? 1 : 0,
        gravity: 2.2,
      });
    }
  } else {
    spawnSkyFirework(pos, hue);
  }
}

function syncOrbitingOfferings() {
  const islandList = getIslandRockets();
  const activeCount = Math.min(MAX_MINI_MEOWLS, islandList.length);
  for (let i = 0; i < MAX_MINI_MEOWLS; i++) {
    const slot = miniMeowlPool[i];
    if (i < activeCount) {
      const seed = islandList[i].seed || i;
      const needsApply = !slot.active || slot.lastSeed !== seed || !slot.meowlNode;
      slot.active = true;
      slot.lastSeed = seed;
      slot.varIdx = itemIndexSafe(islandList, i);
      slot.isOriginalTex = (seed % 4 === 0);
      slot.hasColorAura = !slot.isOriginalTex && (seed % 3 === 1);
      ensureMiniMeowlSlot(i);
      slot.wrap.visible = true;
      if (needsApply) applyVariationMaterial(slot);
    } else {
      slot.active = false;
      slot.wrap.visible = false;
    }
  }
  syncSkyMeowlPoints(islandList);
  syncFlyingMeowlGifs(islandList.length);
}

const MEOWL_GIF_FILES = [
  '14140467_f34b2.gif',
  '14188163_99658.gif',
  '14194240_86de9.gif',
  '14201347_5c1c3.gif',
  '14220775_1c263.gif',
  '808883499_2929485237429152_8234659764793537003_n.jpg',
  '833818883_1075373868695465_1950998354556679346_n.jpg',
  '867710734_122192095280802152_695701274783454544_n.jpg',
  '922066788_122138722509467315_3235393665593842287_n.jpg',
  '925209165_122138722635467315_7295201790199379261_n.jpg',
  '925703775_122163121136996451_2731275704231460318_n.jpg',
  '928081636_122138722629467315_8041470244232644328_n.jpg',
  '928230673_122163121094996451_959666077723817048_n.jpg',
  '929287171_122141467659467315_8147315570496423553_n.jpg',
  '929318534_122141467683467315_4375373997122489706_n.jpg',
  '929464299_122141467677467315_7333005212141186754_n.jpg',
  '929522288_122141467665467315_8813316561814303429_n.jpg',
  '929819155_122141467557467315_6429630077578596000_n.jpg',
  '930500373_122163344798996451_7770225602298749252_n.jpg',
  '931147233_122163120926996451_182219611064926517_n.jpg',
  '934026040_122163121010996451_3961747721044621762_n.jpg',
];

const MAX_SPACE_PNG_MEOWLS = IS_MOBILE ? 28 : 80;
const MAX_SPACE_GIF_MEOWLS = IS_MOBILE ? 12 : 30;
let activeSpacePngCount = 0;
let activeSpaceGifCount = 0;
const spaceGifGroup = new THREE.Group();
scene.add(spaceGifGroup);
const spaceGifSprites = [];
const spaceGifTexLoader = new THREE.TextureLoader();
let meowlPngAspect = 0.72;
const meowlPngTex = spaceGifTexLoader.load('./meowl-sprite.png', (loadedTex) => {
  if ('colorSpace' in loadedTex) loadedTex.colorSpace = THREE.SRGBColorSpace;
  if (loadedTex.image?.width && loadedTex.image?.height) {
    meowlPngAspect = loadedTex.image.width / loadedTex.image.height;
    for (let i = 0; i < spaceGifSprites.length; i++) {
      if (spaceGifSprites[i].isPng) {
        spaceGifSprites[i].sprite.scale.set(1.12 * meowlPngAspect, 1.12, 1);
      }
    }
  }
});
const meowlPngMat = new THREE.SpriteMaterial({
  map: meowlPngTex,
  transparent: true,
  depthWrite: false,
});

function syncFlyingMeowlGifs(totalGifts) {
  const overflowPng = Math.max(0, totalGifts - MAX_MINI_MEOWLS);
  const desiredPng = Math.min(MAX_SPACE_PNG_MEOWLS, overflowPng);
  if (desiredPng > activeSpacePngCount) {
    for (let i = activeSpacePngCount; i < desiredPng; i++) {
      const sprite = new THREE.Sprite(meowlPngMat);
      const ring = Math.floor(i / 16);
      const angle = ((i % 16) / 16) * Math.PI * 2 + ring * 0.41;
      const radius = 9.5 + ring * 2.8;
      const baseY = -2.8 + ((i * 1.9) % 12);
      sprite.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
      sprite.scale.set(1.12 * meowlPngAspect, 1.12, 1);
      spaceGifGroup.add(sprite);
      spaceGifSprites.push({
        isPng: true,
        sprite,
        angle,
        radius,
        baseY,
        speed: 0.24 + (i % 4) * 0.1,
        bobAmp: 0.7 + (i % 3) * 0.35,
        phase: i * 0.9,
      });
    }
    activeSpacePngCount = desiredPng;
  }

  const overflowGif = Math.max(0, totalGifts - MAX_MINI_MEOWLS - MAX_SPACE_PNG_MEOWLS);
  const desiredGif = Math.min(MAX_SPACE_GIF_MEOWLS, overflowGif);
  if (desiredGif > activeSpaceGifCount) {
    for (let i = activeSpaceGifCount; i < desiredGif; i++) {
      const fileUrl = `./meowls-gif/${MEOWL_GIF_FILES[i % MEOWL_GIF_FILES.length]}`;
      const mat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false });
      const sprite = new THREE.Sprite(mat);
      const tex = spaceGifTexLoader.load(fileUrl, (loadedTex) => {
        if ('colorSpace' in loadedTex) loadedTex.colorSpace = THREE.SRGBColorSpace;
        mat.map = loadedTex;
        mat.needsUpdate = true;
        const aspect = (loadedTex.image?.width || 1) / (loadedTex.image?.height || 1);
        sprite.scale.set(1.6 * aspect, 1.6, 1);
      });
      mat.map = tex;
      const angle = (i / MAX_SPACE_GIF_MEOWLS) * Math.PI * 2 + i * 0.37;
      const radius = 12.5 + (i % 4) * 2.6;
      const baseY = -2.2 + ((i * 2.1) % 11);
      sprite.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
      sprite.scale.set(1.6, 1.6, 1);
      spaceGifGroup.add(sprite);
      spaceGifSprites.push({
        isPng: false,
        sprite,
        angle,
        radius,
        baseY,
        speed: 0.2 + (i % 4) * 0.09,
        bobAmp: 0.65 + (i % 3) * 0.3,
        phase: i * 1.1,
      });
    }
    activeSpaceGifCount = desiredGif;
  }

  let pngIdx = 0;
  let gifIdx = 0;
  for (let i = 0; i < spaceGifSprites.length; i++) {
    const item = spaceGifSprites[i];
    if (item.isPng) {
      item.sprite.visible = pngIdx < desiredPng;
      pngIdx++;
    } else {
      item.sprite.visible = gifIdx < desiredGif;
      gifIdx++;
    }
  }
}

function itemIndexSafe(list, i) {
  return (list[i]?.varIdx ?? i) % 20;
}

// ---------- Capa de hasta 2.000 Corazones (con PNG de Meowl adentro) y Estrellas en colores pasteles ----------
function createHeartSpriteTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;

  const traceHeart = () => {
    ctx.beginPath();
    ctx.moveTo(64, 108);
    ctx.bezierCurveTo(20, 80, 10, 48, 26, 26);
    ctx.bezierCurveTo(40, 10, 60, 20, 64, 36);
    ctx.bezierCurveTo(68, 20, 88, 10, 102, 26);
    ctx.bezierCurveTo(118, 48, 108, 80, 64, 108);
    ctx.closePath();
  };

  const drawHeart = (img) => {
    ctx.clearRect(0, 0, 128, 128);
    ctx.save();
    traceHeart();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    if (img) {
      ctx.clip();
      const aspect = (img.naturalWidth || img.width || 1) / (img.naturalHeight || img.height || 1);
      const drawH = 92;
      const drawW = drawH * aspect;
      ctx.globalAlpha = 1.0;
      ctx.drawImage(img, 64 - drawW / 2, 14, drawW, drawH);
    }
    ctx.restore();
    tex.needsUpdate = true;
  };

  drawHeart(null);
  const meowlImg = new Image();
  meowlImg.onload = () => drawHeart(meowlImg);
  meowlImg.src = './meowl-sprite.png';
  return tex;
}

const PASTEL_PALETTE = [
  '#ff85c0', // rosa chicle pastel
  '#ff99d6', // rosa algodón
  '#e091ff', // lila pastel
  '#b388ff', // lavanda suave
  '#64b5f6', // celeste pastel
  '#4dd0e1', // turquesa agua
  '#69f0ae', // menta pastel
  '#ffd54f', // amarillo manteca
  '#ffab91', // durazno pastel
  '#f48fb1', // frambuesa suave
];

function createStarSpriteTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(255,255,255,0.6)';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  const cx = 64, cy = 64, outer = 50, inner = 21;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const HEART_PALETTE = ['#FF78F4'];
const STAR_PALETTE = ['#0d0d14'];
const MAX_SKY_MEOWLS = 1000;
const skyMeowlPos = new Float32Array(MAX_SKY_MEOWLS * 3);
const skyMeowlCol = new Float32Array(MAX_SKY_MEOWLS * 3);
const skyMeowlGeo = new THREE.BufferGeometry();
skyMeowlGeo.setAttribute('position', new THREE.BufferAttribute(skyMeowlPos, 3));
skyMeowlGeo.setAttribute('color', new THREE.BufferAttribute(skyMeowlCol, 3));
skyMeowlGeo.setDrawRange(0, 0);

const skyMeowlPoints = new THREE.Points(
  skyMeowlGeo,
  new THREE.PointsMaterial({
    size: 2.25,
    map: createHeartSpriteTexture(),
    vertexColors: true,
    transparent: false,
    depthWrite: true,
    alphaTest: 0.45,
    toneMapped: false,
    sizeAttenuation: true,
  })
);
skyMeowlPoints.frustumCulled = false;
scene.add(skyMeowlPoints);

const skyStarPos = new Float32Array(MAX_SKY_MEOWLS * 3);
const skyStarCol = new Float32Array(MAX_SKY_MEOWLS * 3);
const skyStarGeo = new THREE.BufferGeometry();
skyStarGeo.setAttribute('position', new THREE.BufferAttribute(skyStarPos, 3));
skyStarGeo.setAttribute('color', new THREE.BufferAttribute(skyStarCol, 3));
skyStarGeo.setDrawRange(0, 0);

const skyStarPoints = new THREE.Points(
  skyStarGeo,
  new THREE.PointsMaterial({
    size: 1.75,
    map: createStarSpriteTexture(),
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    alphaTest: 0.02,
    toneMapped: false,
    sizeAttenuation: true,
  })
);
skyStarPoints.frustumCulled = false;
scene.add(skyStarPoints);

function syncSkyMeowlPoints(islandList) {
  const threshold = MAX_MINI_MEOWLS + MAX_SPACE_PNG_MEOWLS + MAX_SPACE_GIF_MEOWLS;
  const totalExtra = Math.max(0, Math.min(MAX_SKY_MEOWLS * 2, islandList.length - threshold));
  const cTmp = new THREE.Color();
  let heartCount = 0;
  let starCount = 0;
  for (let i = 0; i < totalExtra; i++) {
    const item = islandList[threshold + i];
    const ring = Math.floor(i / 24);
    const ang = ((i % 24) / 24) * Math.PI * 2 + ring * 0.28;
    const rad = 13.5 + ring * 2.1;
    const px = Math.cos(ang) * rad;
    const py = -1.5 + ((i % 7) - 3) * 1.45 + ring * 0.35;
    const pz = Math.sin(ang) * rad - 2.0;

    if (i % 2 === 0 && heartCount < MAX_SKY_MEOWLS) {
      const hIdx = (item?.varIdx != null ? item.varIdx : i * 3) % PASTEL_PALETTE.length;
      cTmp.set(PASTEL_PALETTE[Math.abs(hIdx)]);
      skyMeowlPos[heartCount * 3] = px;
      skyMeowlPos[heartCount * 3 + 1] = py;
      skyMeowlPos[heartCount * 3 + 2] = pz;
      skyMeowlCol[heartCount * 3] = cTmp.r;
      skyMeowlCol[heartCount * 3 + 1] = cTmp.g;
      skyMeowlCol[heartCount * 3 + 2] = cTmp.b;
      heartCount++;
    } else if (starCount < MAX_SKY_MEOWLS) {
      const sIdx = ((item?.varIdx != null ? item.varIdx : i * 3) + starCount * 3) % PASTEL_PALETTE.length;
      cTmp.set(PASTEL_PALETTE[Math.abs(sIdx)]);
      skyStarPos[starCount * 3] = px;
      skyStarPos[starCount * 3 + 1] = py;
      skyStarPos[starCount * 3 + 2] = pz;
      skyStarCol[starCount * 3] = cTmp.r;
      skyStarCol[starCount * 3 + 1] = cTmp.g;
      skyStarCol[starCount * 3 + 2] = cTmp.b;
      starCount++;
    }
  }
  skyMeowlGeo.setDrawRange(0, heartCount);
  skyStarGeo.setDrawRange(0, starCount);
  if (heartCount > 0) {
    skyMeowlGeo.attributes.position.needsUpdate = true;
    skyMeowlGeo.attributes.color.needsUpdate = true;
  }
  if (starCount > 0) {
    skyStarGeo.attributes.position.needsUpdate = true;
    skyStarGeo.attributes.color.needsUpdate = true;
  }
}

let offeringExplodeCooldown = 0;

function triggerFallingMeowls() {
  playPrizeFanfare();
  for (const fm of fallingMeowls) {
    fm.active = true;
    fm.life = 0;
    fm.maxLife = 5.5 + Math.random() * 2.5;
    fm.baseScale = 0.42 + Math.random() * 0.22;
    fm.mesh.scale.setScalar(fm.baseScale);
    fm.mesh.position.set(
      (Math.random() - 0.5) * 18,
      10.5 + Math.random() * 7.5,
      (Math.random() - 0.5) * 9 - 1.5
    );
    fm.vy = 2.0 + Math.random() * 1.6;
    fm.vx = (Math.random() - 0.5) * 0.8;
    fm.phase = Math.random() * Math.PI * 2;
    fm.mesh.visible = true;
  }
}

// ---------- Sprite Textures (Vivid on Light Sky-Blue!) ----------
function createSparkleTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const mid = size / 2;

  const grad = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid);
  grad.addColorStop(0.0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.24, 'rgba(255,255,255,0.95)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.38)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(mid, mid);
  ctx.fillStyle = 'rgba(255,255,255,0.98)';
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -mid * 0.97);
    ctx.quadraticCurveTo(mid * 0.14, -mid * 0.14, mid * 0.22, 0);
    ctx.quadraticCurveTo(mid * 0.14, mid * 0.14, 0, mid * 0.22);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createSoftGlowTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const mid = size / 2;
  const grad = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid);
  grad.addColorStop(0, 'rgba(255,255,255,0.92)');
  grad.addColorStop(0.32, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.7, 'rgba(255,255,255,0.14)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

const sparkleTexture = createSparkleTexture();
const glowTexture = createSoftGlowTexture();

// ---------- Bright Additive Rainbow Muzzle Flash Sprite ----------
const muzzleFlashMat = new THREE.SpriteMaterial({
  map: sparkleTexture,
  color: '#ff2e93',
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const muzzleFlashSprite = new THREE.Sprite(muzzleFlashMat);
muzzleFlashSprite.scale.set(2.8, 2.8, 1);
scene.add(muzzleFlashSprite);

// ---------- Rainbow Sparkle Particle Pool (Optimized for smooth 60 FPS on Mobile & Desktop!) ----------
const MAX_PARTICLES = IS_MOBILE ? 550 : 850;
const pPositions = new Float32Array(MAX_PARTICLES * 3);
const pColors = new Float32Array(MAX_PARTICLES * 3);
const pSizes = new Float32Array(MAX_PARTICLES);
const pAlphas = new Float32Array(MAX_PARTICLES);

const pVel = new Float32Array(MAX_PARTICLES * 3);
const pLife = new Float32Array(MAX_PARTICLES);
const pMaxLife = new Float32Array(MAX_PARTICLES);
const pBaseSize = new Float32Array(MAX_PARTICLES);
const pHue = new Float32Array(MAX_PARTICLES);
const pTwinkle = new Float32Array(MAX_PARTICLES);
const pIsComet = new Uint8Array(MAX_PARTICLES);
const pGravity = new Float32Array(MAX_PARTICLES);
let nextParticleIdx = 0;

const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
particleGeo.setAttribute('aSize', new THREE.BufferAttribute(pSizes, 1));
particleGeo.setAttribute('aAlpha', new THREE.BufferAttribute(pAlphas, 1));

const particleMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexColors: true,
  uniforms: {
    uMap: { value: sparkleTexture },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.5) },
  },
  vertexShader: `
    attribute float aSize;
    attribute float aAlpha;
    varying vec3 vColor;
    varying float vAlpha;
    uniform float uPixelRatio;
    void main() {
      vColor = color;
      vAlpha = aAlpha;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = aSize * uPixelRatio * (290.0 / max(-mvPosition.z, 1.0));
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform sampler2D uMap;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vec4 tex = texture2D(uMap, gl_PointCoord);
      float a = tex.a * vAlpha;
      if (a < 0.015) discard;
      float core = smoothstep(0.55, 0.98, tex.a);
      vec3 finalCol = vColor * (1.28 + core * 0.85) + vec3(core * 0.35);
      gl_FragColor = vec4(finalCol, a);
    }
  `,
});

const particlePoints = new THREE.Points(particleGeo, particleMat);
particlePoints.frustumCulled = false;
scene.add(particlePoints);

// ---------- Secondary Soft Rainbow Puff Trails ----------
const MAX_GLOWS = 90;
const gPositions = new Float32Array(MAX_GLOWS * 3);
const gColors = new Float32Array(MAX_GLOWS * 3);
const gSizes = new Float32Array(MAX_GLOWS);
const gAlphas = new Float32Array(MAX_GLOWS);
const gVel = new Float32Array(MAX_GLOWS * 3);
const gLife = new Float32Array(MAX_GLOWS);
const gMaxLife = new Float32Array(MAX_GLOWS);
const gBaseSize = new Float32Array(MAX_GLOWS);
let nextGlowIdx = 0;

const glowGeo = new THREE.BufferGeometry();
glowGeo.setAttribute('position', new THREE.BufferAttribute(gPositions, 3));
glowGeo.setAttribute('color', new THREE.BufferAttribute(gColors, 3));
glowGeo.setAttribute('aSize', new THREE.BufferAttribute(gSizes, 1));
glowGeo.setAttribute('aAlpha', new THREE.BufferAttribute(gAlphas, 1));

const glowMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexColors: true,
  uniforms: {
    uMap: { value: glowTexture },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.5) },
  },
  vertexShader: `
    attribute float aSize;
    attribute float aAlpha;
    varying vec3 vColor;
    varying float vAlpha;
    uniform float uPixelRatio;
    void main() {
      vColor = color;
      vAlpha = aAlpha;
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = aSize * uPixelRatio * (270.0 / max(-mvPosition.z, 1.0));
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: `
    uniform sampler2D uMap;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      vec4 tex = texture2D(uMap, gl_PointCoord);
      float a = tex.a * vAlpha;
      if (a < 0.02) discard;
      gl_FragColor = vec4(vColor, a);
    }
  `,
});

const glowPoints = new THREE.Points(glowGeo, glowMat);
glowPoints.frustumCulled = false;
scene.add(glowPoints);

// ---------- Particle Spawners ----------
const tmpColor = new THREE.Color();

function spawnParticle({
  pos,
  vel,
  hue,
  size = 0.85,
  life = 1.6,
  isComet = 0,
  gravity = 1.4,
}) {
  const i = nextParticleIdx;
  nextParticleIdx = (nextParticleIdx + 1) % MAX_PARTICLES;

  pPositions[i * 3] = pos.x;
  pPositions[i * 3 + 1] = pos.y;
  pPositions[i * 3 + 2] = pos.z;

  pVel[i * 3] = vel.x;
  pVel[i * 3 + 1] = vel.y;
  pVel[i * 3 + 2] = vel.z;

  pHue[i] = hue;
  tmpColor.setHSL(hue, 1.0, 0.54);
  pColors[i * 3] = tmpColor.r;
  pColors[i * 3 + 1] = tmpColor.g;
  pColors[i * 3 + 2] = tmpColor.b;

  pLife[i] = 0;
  pMaxLife[i] = life;
  pBaseSize[i] = size;
  pSizes[i] = size;
  pAlphas[i] = 1;
  pTwinkle[i] = 7 + Math.random() * 14;
  pIsComet[i] = isComet;
  pGravity[i] = gravity;
}

function spawnGlow({ pos, vel, hue, size = 2.6, life = 0.75 }) {
  const i = nextGlowIdx;
  nextGlowIdx = (nextGlowIdx + 1) % MAX_GLOWS;

  gPositions[i * 3] = pos.x;
  gPositions[i * 3 + 1] = pos.y;
  gPositions[i * 3 + 2] = pos.z;

  gVel[i * 3] = vel.x;
  gVel[i * 3 + 1] = vel.y;
  gVel[i * 3 + 2] = vel.z;

  tmpColor.setHSL(hue, 0.96, 0.6);
  gColors[i * 3] = tmpColor.r;
  gColors[i * 3 + 1] = tmpColor.g;
  gColors[i * 3 + 2] = tmpColor.b;

  gLife[i] = 0;
  gMaxLife[i] = life;
  gBaseSize[i] = size;
  gSizes[i] = size;
  gAlphas[i] = 0.42;
}

function spawnSkyFirework(origin, baseHue) {
  const count = 44;
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 2.8 + Math.random() * 5.8;
    const vel = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta) * speed,
      Math.cos(phi) * speed + 0.6,
      Math.sin(phi) * Math.sin(theta) * speed
    );
    const hue = (baseHue + i / count) % 1;
    spawnParticle({
      pos: origin,
      vel,
      hue,
      size: 0.9 + Math.random() * 1.0,
      life: 1.05 + Math.random() * 0.85,
      isComet: 0,
      gravity: 2.1,
    });
  }
  spawnGlow({
    pos: origin,
    vel: new THREE.Vector3(0, 0.3, 0),
    hue: baseHue,
    size: 4.8,
    life: 0.55,
  });
}

// ---------- Random Sky Mutation Presets ----------
const nightPalettes = [
  ['#040618', '#0e1436', '#23164a'], // Noche estrellada base
  ['#1b0529', '#4a0d5c', '#290f4d'], // Galaxia magenta/violeta
  ['#021a2e', '#063d5c', '#0d2647'], // Aurora turquesa profunda
  ['#24081f', '#5c1440', '#2b1340'], // Nebulosa neón rosa
  ['#0b0d36', '#1e2c70', '#3d1d66'], // Índigo cósmico
  ['#1f1203', '#52290a', '#2e1640'], // Atardecer estelar
];

const dayPalettes = [
  ['#6ecbff', '#b6e6ff', '#f4e8ff'], // Cielo pastel día base
  ['#ff9ad5', '#ffd8f2', '#fff4fc'], // Algodón de azúcar rosa
  ['#72f2e2', '#bffcf4', '#effffc'], // Menta / aqua pastel
  ['#b79dff', '#e0d4ff', '#f5f0ff'], // Lavanda soñador
  ['#ffc085', '#ffe5c2', '#fff7e6'], // Durazno soleado
  ['#7cc4ff', '#b9f6ca', '#f4ffdf'], // Arcoíris pastel suave
];

function triggerRandomSkyAlteration(hue, intensity = 1) {
  const pool = isNightMode ? nightPalettes : dayPalettes;
  const palette = pool[Math.floor(Math.random() * pool.length)];
  targetSkyTop.set(palette[0]);
  targetSkyMid.set(palette[1]);
  targetSkyBot.set(palette[2]);

  skyPulse = Math.min(1.0, skyPulse + 0.65 * intensity);
  skyRaysStrength = Math.min(1.0, skyRaysStrength + 0.68 * intensity);
  skyHueShift = hue;
  skyWaveFreq = 3.5 + Math.random() * 6.5;
  skyRingsFreq = 5.5 + Math.random() * 9.0;

  spawnShockRing(hue);
}

const gamerBtn = document.getElementById('gamer-btn');
const gamerIcon = document.getElementById('gamer-icon');
let isGamerMode = false;

function applyGamerMode() {
  document.body.classList.toggle('gamer-mode', isGamerMode);
  if (gamerIcon) {
    gamerIcon.innerHTML = isGamerMode
      ? '<img src="./heart-mode.png" alt="Modo Rosa" class="gamer-heart-img" />'
      : '🎮';
  }
  const previewImg = document.getElementById('wa-preview-img');
  if (previewImg) previewImg.src = '';
  if (activeAccount || viewedSky) {
    refreshSharePreviewImage();
  }
}

if (gamerBtn) {
  gamerBtn.addEventListener('click', () => {
    isGamerMode = !isGamerMode;
    applyGamerMode();
  });
}

function applySkyMode() {
  if (isNightMode) {
    baseSkyTop.copy(nightBaseTop);
    baseSkyMid.copy(nightBaseMid);
    baseSkyBot.copy(nightBaseBot);
    scene.background.set('#050718');
    scene.fog.color.set('#080b22');
    scene.fog.density = 0.0095;
    starField.visible = true;
    cloudGroup.visible = false;
    hemiLight.intensity = 1.25;
    sunLight.intensity = 1.7;
    themeIcon.textContent = '🌙';
  } else {
    baseSkyTop.copy(dayBaseTop);
    baseSkyMid.copy(dayBaseMid);
    baseSkyBot.copy(dayBaseBot);
    scene.background.set('#a8e0ff');
    scene.fog.color.set('#d2efff');
    scene.fog.density = 0.0055;
    starField.visible = false;
    cloudGroup.visible = true;
    hemiLight.intensity = 1.6;
    sunLight.intensity = 2.0;
    themeIcon.textContent = '☀️';
  }
  targetSkyTop.copy(baseSkyTop);
  targetSkyMid.copy(baseSkyMid);
  targetSkyBot.copy(baseSkyBot);
}

// ---------- Character & Gun Rigs (Clean — NO aura spheres, NO rings!) ----------
// Meowl sits right in the CENTER of the stage!
const meowlRig = new THREE.Group();
meowlRig.position.set(0, 0.0, 0);
scene.add(meowlRig);

const meowlSpinGroup = new THREE.Group();
meowlRig.add(meowlSpinGroup);

// Walther P88 is attached as an ACCESSORY of Meowl so it spins, jumps & dances WITH Meowl!
const gunRig = new THREE.Group();
gunRig.position.set(1.75, 0.25, 0.85);
gunRig.rotation.y = 0.22; // angled slightly outward for heroic silhouette
meowlSpinGroup.add(gunRig);

const gunRecoilGroup = new THREE.Group();
gunRig.add(gunRecoilGroup);

// Accesorios alternativos del dueño (solo 1 activo a la vez: violín por defecto, pistola, cerveza o ninguno)
const violinRig = new THREE.Group();
violinRig.position.set(1.75, 0.25, 0.85);
violinRig.visible = true;
meowlSpinGroup.add(violinRig);

const beerRig = new THREE.Group();
beerRig.position.set(1.75, 0.1, 0.85);
beerRig.visible = false;
meowlSpinGroup.add(beerRig);

let activeAccessory = 'violin';
gunRig.visible = false;
function setActiveAccessory(accId) {
  activeAccessory = accId;
  gunRig.visible = accId === 'gun';
  violinRig.visible = accId === 'violin';
  beerRig.visible = accId === 'beer';
  document.querySelectorAll('.acc-opt-btn[data-acc]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.acc === accId);
  });
}

const muzzleAnchor = new THREE.Object3D();
const muzzleDirAnchor = new THREE.Object3D();
// Posición por defecto inmediata para poder disparar apenas carga Meowl (antes de Stage 2)
muzzleAnchor.position.set(0.65, 1.35, 0);
muzzleDirAnchor.position.set(1.15, 2.22, 0);
gunRecoilGroup.add(muzzleAnchor);
gunRecoilGroup.add(muzzleDirAnchor);

const worldMuzzlePos = new THREE.Vector3();
const worldMuzzleDir = new THREE.Vector3();
const tmpDirTarget = new THREE.Vector3();

function updateMuzzleTransform() {
  // Force fresh world matrices so mid-spin / mid-bounce / mid-recoil shots are ALWAYS exact!
  meowlRig.updateMatrixWorld(true);
  muzzleAnchor.getWorldPosition(worldMuzzlePos);
  muzzleDirAnchor.getWorldPosition(tmpDirTarget);
  worldMuzzleDir.copy(tmpDirTarget).sub(worldMuzzlePos).normalize();
}

// ---------- Carga Progresiva en 2 Etapas (Prioriza Móvil: solo ~3.1 MB para empezar a jugar) ----------
const loadProgress = { meowl: 0, primaryAcc: 0 };
let meowlLoaded = false;
let primaryAccLoaded = false;
let gunLoaded = false;
let loadingDismissed = false;
let secondaryAssetsStarted = false;

function updateLoadingUI() {
  const total = Math.round((loadProgress.meowl * 0.74 + loadProgress.primaryAcc * 0.26) * 100);
  loadingBar.style.width = `${Math.min(100, total)}%`;
  loadingPercent.textContent = `${Math.min(100, total)}%`;

  if (meowlLoaded && primaryAccLoaded && !loadingDismissed) {
    loadingDismissed = true;
    startBtn.disabled = false;
    if (burstBtn) burstBtn.disabled = false;
    loadingBar.style.width = '100%';
    loadingPercent.textContent = '100%';
    setTimeout(() => {
      loadingOverlay.classList.add('hidden');
      const tutoModal = document.getElementById('tuto-modal');
      if (tutoModal && !isGamerMode && !pendingResetToken) {
        tutoModal.classList.add('open');
      }
      startSecondaryAssetLoad();
    }, 220);
  }
}

const loader = new GLTFLoader();

// Etapa 1A: Cargar Meowl principal (2.16 MB optimizado con meshopt + quantize)
loader.load(
  './meowl.glb',
  (gltf) => {
    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z);
    const targetScale = 5.4 / maxDim;

    model.scale.setScalar(targetScale);
    model.position.copy(center).multiplyScalar(-targetScale);

    model.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.envMapIntensity = 0.9;
        child.material.needsUpdate = true;
      }
    });

    meowlSpinGroup.add(model);
    rocketTemplates.meowl = model;
    syncOrbitingOfferings();
    startBackgroundPoolWarmup();

    // Pool de Meowls que caen y bailan tras el evento 67 (comparten BufferGeometry en GPU)
    const fallingCount = IS_MOBILE ? 6 : 10;
    for (let i = 0; i < fallingCount; i++) {
      const clone = model.clone();
      clone.visible = false;
      fallingMeowlGroup.add(clone);
      fallingMeowls.push({
        mesh: clone,
        active: false,
        life: 0,
        maxLife: 6,
        baseScale: 0.5,
        vy: 2.5,
        vx: 0,
        phase: 0,
      });
    }

    meowlLoaded = true;
    loadProgress.meowl = 1;
    updateLoadingUI();
  },
  (xhr) => {
    const totalBytes = xhr.total > 0 ? xhr.total : 2266000;
    loadProgress.meowl = Math.min(0.99, (xhr.loaded || 0) / totalBytes);
    updateLoadingUI();
  },
  (err) => {
    console.error('Error cargando meowl.glb:', err);
    loadingPercent.textContent = 'Error al cargar meowl.glb';
  }
);

function loadOwnerAccessory(url, targetGroup, targetSize, rotZ = 0, onDone, onProgress) {
  loader.load(
    url,
    (gltf) => {
      const m = gltf.scene;
      const box = new THREE.Box3().setFromObject(m);
      const sz = new THREE.Vector3();
      const ctr = new THREE.Vector3();
      box.getSize(sz);
      box.getCenter(ctr);
      const maxDim = Math.max(sz.x, sz.y, sz.z) || 1;
      const sc = targetSize / maxDim;
      m.scale.setScalar(sc);
      m.position.copy(ctr).multiplyScalar(-sc);
      m.rotation.z = rotZ;
      targetGroup.add(m);
      if (onDone) onDone();
    },
    onProgress,
    (err) => {
      console.warn(`No se pudo cargar ${url}:`, err);
      if (onDone) onDone();
    }
  );
}

// Etapa 1B: Cargar accesorio visible por defecto (Violín, 0.94 MB optimizado)
loadOwnerAccessory(
  './violin.glb',
  violinRig,
  2.7,
  -0.35,
  () => {
    primaryAccLoaded = true;
    loadProgress.primaryAcc = 1;
    updateLoadingUI();
  },
  (xhr) => {
    const totalBytes = xhr.total > 0 ? xhr.total : 983000;
    loadProgress.primaryAcc = Math.min(0.99, (xhr.loaded || 0) / totalBytes);
    updateLoadingUI();
  }
);

// Etapa 2 (Background): Cargar pistola (438 KB), cerveza (75 KB) y cohete (48 KB) sin competir con Etapa 1
function startSecondaryAssetLoad() {
  if (secondaryAssetsStarted) return;
  secondaryAssetsStarted = true;

  loader.load(
    './walther_p88_gun.glb',
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z);
      const targetScale = 2.8 / maxDim;

      const flipGroup = new THREE.Group();
      model.scale.setScalar(targetScale);
      model.position.copy(center).multiplyScalar(-targetScale);
      flipGroup.add(model);

      model.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.envMapIntensity = 1.25;
          child.material.needsUpdate = true;
        }
      });

      const normalizedMuzzle = new THREE.Vector3(
        (box.min.x - center.x) * targetScale - 0.03,
        (box.min.y + size.y * 0.84 - center.y) * targetScale,
        0
      );
      muzzleAnchor.position.copy(normalizedMuzzle);
      muzzleDirAnchor.position.copy(normalizedMuzzle).add(new THREE.Vector3(-1, 0, 0));
      flipGroup.add(muzzleAnchor);
      flipGroup.add(muzzleDirAnchor);

      flipGroup.rotation.y = Math.PI;
      const tiltGroup = new THREE.Group();
      tiltGroup.add(flipGroup);
      tiltGroup.rotation.z = 1.04; // ~60° upward-right toward the sky

      gunRecoilGroup.add(tiltGroup);
      gunLoaded = true;
    },
    undefined,
    (err) => console.warn('No se pudo cargar walther_p88_gun.glb:', err)
  );

  loadOwnerAccessory('./beer_mug.glb', beerRig, 1.9, -0.15);

  loader.load(
    './firework_red_rocket.glb',
    (gltf) => {
      const m = gltf.scene;
      const box = new THREE.Box3().setFromObject(m);
      const sz = new THREE.Vector3();
      const ctr = new THREE.Vector3();
      box.getSize(sz);
      box.getCenter(ctr);
      const maxDim = Math.max(sz.x, sz.y, sz.z) || 1;
      const sc = 1.65 / maxDim;
      m.scale.setScalar(sc);
      m.position.copy(ctr).multiplyScalar(-sc);
      const wrap = new THREE.Group();
      wrap.add(m);
      rocketTemplates.red = wrap;
      hydrateMiniMeowlPool();
      buildFlyingRocketPool();
      syncOrbitingOfferings();
    },
    undefined,
    (err) => console.warn('No se pudo cargar firework_red_rocket.glb:', err)
  );
}

// ---------- Web Audio Sparkle & Beat Synth ----------
function ensureAudio() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

function playSparklePop(hue, big = false) {
  if (!soundEnabled || !audioCtx) return;
  const now = audioCtx.currentTime;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = big ? 'triangle' : 'sine';

  const baseFreq = 500 + hue * 680;
  osc.frequency.setValueAtTime(baseFreq * (big ? 0.82 : 1.0), now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * (big ? 1.9 : 1.48), now + 0.14);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(big ? 0.11 : 0.048, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + (big ? 0.36 : 0.18));

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + (big ? 0.38 : 0.2));
}

function playPrizeFanfare() {
  if (!soundEnabled || !audioCtx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  const now = audioCtx.currentTime;
  notes.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    const t = now + idx * 0.075;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.4);
  });
}

// Sonido suave de click para botones de la interfaz
function playUiClick(pitch = 1) {
  if (!soundEnabled || !audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  const f = (isGamerMode ? 520 : 660) * pitch;
  osc.frequency.setValueAtTime(f, now);
  osc.frequency.exponentialRampToValueAtTime(f * 1.45, now + 0.065);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.065, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

// Sonido tierno tipo mascota (chirp/miau cortito) al tocar la pantalla o regalos
function playPetChirp() {
  if (!soundEnabled || !audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  const jitter = 0.88 + Math.random() * 0.32;
  const startF = 580 * jitter;
  osc.frequency.setValueAtTime(startF, now);
  osc.frequency.exponentialRampToValueAtTime(startF * 1.55, now + 0.075);
  osc.frequency.exponentialRampToValueAtTime(startF * 1.08, now + 0.19);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.085, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.22);
}

// Sonido alegre extra al enviar un regalo
function playGiftSendSound() {
  if (!soundEnabled || !audioCtx) return;
  playPrizeFanfare();
  const now = audioCtx.currentTime;
  [1046.5, 1318.5, 1568.0, 2093.0].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    const t = now + 0.12 + i * 0.055;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.055, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  });
}

// Click suave en botones de la interfaz
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button, .site-link-btn, .contact-mail-btn, .tuto-nav-btn');
  if (!btn || btn.id === 'start-btn' || btn.id === 'sound-btn' || btn.id === 'send-offering-btn') return;
  ensureAudio();
  const p = btn.id === 'gift-fab' ? 1.2 : btn.classList.contains('acc-btn') ? 1.12 : 0.96 + Math.random() * 0.14;
  playUiClick(p);
});

// Tocar la pantalla 3D / Meowl / regalos suena como mascota (solo tap, no al arrastrar cámara)
let petTapDownPos = null;
renderer.domElement.addEventListener('pointerdown', (e) => {
  petTapDownPos = { x: e.clientX, y: e.clientY };
});
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!petTapDownPos) return;
  const dist = Math.hypot(e.clientX - petTapDownPos.x, e.clientY - petTapDownPos.y);
  petTapDownPos = null;
  if (dist < 10) {
    ensureAudio();
    playPetChirp();
  }
});

// ---------- Fire Rainbow Volley + Dance Beat + Sky Alteration ----------
function fireShot(multiplier = 1) {
  if (!meowlLoaded) return;
  updateMuzzleTransform();

  shotCount++;
  if (activeAccount && viewedSky && viewedSky.isOwner) {
    // Cada regalo recibido suma +0.20x al multiplicador de Aura (sincronizado con MongoDB)
    const popularityBonus = 1 + (viewedSky.offeringsTotal || 0) * 0.2;
    const gained = Math.round(25 * popularityBonus * (multiplier > 1 ? 2 : 1));
    activeAccount.aura = (activeAccount.aura || 0) + gained;
    viewedSky.aura = activeAccount.aura;
    pendingAuraDelta += gained;
    pendingShotsDelta += 1;
    scheduleAuraSync();
    updateMeowlHUD();
  }
  // Cada 100 disparos: efecto 67 + aumenta rapidez del aura + modo loco!
  if (shotCount % 100 === 0) {
    auraSpeedMultiplier = Math.min(4.0, auraSpeedMultiplier + 0.6);
    crazyModeUntil = Date.now() + 8000;
    sixtySevenTimer = 5.0;
    fallingSpawnedForEvent = false;
    sixtySevenMesh.visible = true;
    sixtySevenMesh.position.set(0, 13.5, -26);
    turboSpin = 12.0;
    shakeAmount = 0.35;
    for (let k = 0; k < 6; k++) {
      spawnSkyFirework(
        new THREE.Vector3((Math.random() - 0.5) * 14, 4 + Math.random() * 6, (Math.random() - 0.5) * 8),
        k / 6
      );
    }
    spawnShockRing(Math.random());
    spawnShockRing(Math.random());
  }
  const baseHue = hueCursor;
  hueCursor = (hueCursor + 0.09 + Math.random() * 0.06) % 1;

  // Trigger Meowl dance beat & random sky mutation!
  danceBeat = Math.min(1.3, danceBeat + (multiplier > 1 ? 1.2 : 0.88));
  beatSide *= -1;
  if (multiplier > 1) {
    turboSpin = Math.min(8.5, turboSpin + 5.2);
    shakeAmount = Math.min(0.28, shakeAmount + 0.2);
  } else {
    shakeAmount = Math.min(0.14, shakeAmount + 0.05);
  }

  triggerRandomSkyAlteration(baseHue, multiplier > 1 ? 1.4 : 0.9);

  // Recoil kickback & flash
  recoilOffset = Math.min(0.38, recoilOffset + 0.2 * (multiplier > 1 ? 1.35 : 1));
  recoilPitch = Math.min(0.16, recoilPitch + 0.065 * (multiplier > 1 ? 1.35 : 1));
  muzzleFlashStrength = 1.0;

  tmpColor.setHSL(baseHue, 1.0, 0.56);
  muzzleLight.color.copy(tmpColor);
  muzzleLight.position.copy(worldMuzzlePos);
  muzzleFlashMat.color.copy(tmpColor);
  muzzleFlashSprite.position.copy(worldMuzzlePos);

  spawnGlow({
    pos: worldMuzzlePos,
    vel: worldMuzzleDir.clone().multiplyScalar(2.6),
    hue: baseHue,
    size: multiplier > 1 ? 4.2 : 2.6,
    life: 0.42,
  });

  // Main fast rainbow sparkles shot straight up & outward with lively randomness!
  const sparkCount = Math.round((18 + Math.random() * 10) * multiplier);
  for (let i = 0; i < sparkCount; i++) {
    const spread = (multiplier > 1 ? 0.55 : 0.34) + Math.random() * 0.18;
    const dir = worldMuzzleDir
      .clone()
      .add(
        new THREE.Vector3(
          (Math.random() - 0.5) * spread,
          (Math.random() - 0.35) * spread,
          (Math.random() - 0.5) * spread
        )
      )
      .normalize();

    const speed = (9 + Math.random() * 16) * (multiplier > 1 ? 1.18 : 1);
    const hue = (baseHue + Math.random() * 0.85) % 1;

    spawnParticle({
      pos: worldMuzzlePos,
      vel: dir.multiplyScalar(speed),
      hue,
      size: 0.78 + Math.random() * 1.15,
      life: 0.95 + Math.random() * 1.25,
      isComet: i % 4 === 0 ? 1 : 0,
      gravity: 0.95 + Math.random() * 1.1,
    });
  }

  // Extra dazzling muzzle star burst right at the barrel tip
  const ringSparks = Math.round(10 * multiplier);
  for (let s = 0; s < ringSparks; s++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 2.2 + Math.random() * 4.5;
    spawnParticle({
      pos: worldMuzzlePos,
      vel: new THREE.Vector3(Math.cos(a) * spd, Math.sin(a) * spd * 0.7 + 1.5, (Math.random() - 0.5) * spd),
      hue: (baseHue + s / ringSparks) % 1,
      size: 1.05 + Math.random() * 0.75,
      life: 0.38 + Math.random() * 0.32,
      isComet: 0,
      gravity: 0.4,
    });
  }

  // Soaring random rainbow firework comets
  const cometCount = multiplier > 1 ? 4 : (Math.random() < 0.65 ? 1 : 2);
  for (let r = 0; r < cometCount; r++) {
    const dir = worldMuzzleDir
      .clone()
      .add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.55,
          0.1 + Math.random() * 0.2,
          (Math.random() - 0.5) * 0.45
        )
      )
      .normalize();
    spawnParticle({
      pos: worldMuzzlePos,
      vel: dir.multiplyScalar(13 + Math.random() * 7),
      hue: (baseHue + Math.random()) % 1,
      size: 1.65 + Math.random() * 0.45,
      life: 0.55 + Math.random() * 0.35,
      isComet: 1,
      gravity: 0.85,
    });
  }

  playSparklePop(baseHue, multiplier > 1);
}

// ---------- UI Events ----------
startBtn.addEventListener('click', () => {
  if (!meowlLoaded) return;
  isFiring = !isFiring;
  startBtn.classList.toggle('active', isFiring);
  startLabel.textContent = isFiring ? 'STOP' : 'START';
  if (isFiring) {
    ensureAudio();
    shotTimer = 0;
    fireShot(1.3);
  }
});

if (burstBtn) burstBtn.addEventListener('click', () => {
  if (!meowlLoaded) return;
  ensureAudio();
  fireShot(2.5);
});

soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  if (soundEnabled) ensureAudio();
  soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
});

themeBtn.addEventListener('click', () => {
  isNightMode = !isNightMode;
  applySkyMode();
});

// ---------- Sistema de Usuarios MEOWL AURA (Real, Persistente) & Regalos ----------
async function loadSkyByUsername(username, { updateUrl = false, silentNotFound = false } = {}) {
  if (!window.RainbowAuth) return false;
  const clean = String(username || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20);
  if (!clean) return false;

  const res = await window.RainbowAuth.getSky(clean);
  if (!res.ok) {
    viewedSky = null;
    visitedSkyNotFound = res.status === 404;
    visitedCode = clean;
    syncOrbitingOfferings();
    updateMeowlHUD();
    if (!silentNotFound) {
      showSkyToast(res.data?.error || 'Esa cuenta no existe. Para recibir regalos hay que tener una cuenta.');
    }
    return false;
  }

  visitedSkyNotFound = false;
  forceGiftAnotherFriend = false;
  const owner = res.data.owner;
  const gifts = Array.isArray(res.data.gifts) ? res.data.gifts : [];
  const viewer = res.data.viewer || {};
  viewedSky = {
    username: owner.username,
    displayName: owner.displayName || owner.username,
    greeting: owner.greeting || '',
    accessory: owner.accessory || 'violin',
    aura: owner.aura || 0,
    offeringsTotal: owner.offeringsTotal || 0,
    gifts,
    isOwner: Boolean(viewer.isOwner),
    canSendGift: Boolean(viewer.canSendGift),
    cannotSendReason: viewer.cannotSendReason || null,
  };
  visitedCode = owner.username;
  if (viewedSky.isOwner && activeAccount) {
    activeAccount.aura = owner.aura || 0;
    activeAccount.offeringsTotal = owner.offeringsTotal || 0;
    activeAccount.accessory = owner.accessory || 'violin';
    activeAccount._ownGifts = gifts;
  }
  setActiveAccessory(viewedSky.accessory || 'violin');
  syncUnlockedSkiesForAura(viewedSky.aura);

  if (updateUrl) {
    const nextUrl = `${window.location.pathname}?code=${encodeURIComponent(owner.username)}`;
    window.history.replaceState({}, document.title, nextUrl);
  }

  syncOrbitingOfferings();
  updateMeowlHUD();
  return true;
}

async function loadOwnSky({ updateUrl = false } = {}) {
  if (!activeAccount || !window.RainbowAuth) return false;
  const res = await window.RainbowAuth.getMyGifts();
  if (!res.ok) return false;

  visitedSkyNotFound = false;
  forceGiftAnotherFriend = false;
  const owner = res.data.owner;
  const gifts = Array.isArray(res.data.gifts) ? res.data.gifts : [];
  activeAccount = Object.assign({}, activeAccount, owner, { _ownGifts: gifts });
  viewedSky = {
    username: owner.username,
    displayName: owner.displayName || owner.username,
    greeting: owner.greeting || '',
    accessory: owner.accessory || 'violin',
    aura: owner.aura || 0,
    offeringsTotal: owner.offeringsTotal || 0,
    gifts,
    isOwner: true,
    canSendGift: false,
    cannotSendReason: 'SELF_GIFT_FORBIDDEN',
  };
  visitedCode = '';
  setActiveAccessory(viewedSky.accessory || 'violin');
  syncUnlockedSkiesForAura(viewedSky.aura);

  if (updateUrl) {
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  syncOrbitingOfferings();
  updateMeowlHUD();
  return true;
}

async function loadLeaderboard() {
  if (!leaderboardBox || !leaderboardList || !window.RainbowAuth) return;
  try {
    const res = await window.RainbowAuth.getLeaderboard();
    if (!res.ok || !Array.isArray(res.data.skies) || res.data.skies.length === 0) {
      leaderboardBox.classList.add('is-hidden');
      return;
    }
    leaderboardList.textContent = '';
    for (const sky of res.data.skies) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'leaderboard-chip';
      btn.textContent = `@${sky.username} (${sky.offeringsTotal} 🎁)`;
      btn.addEventListener('click', async () => {
        viralModal.classList.remove('open');
        const ok = await loadSkyByUsername(sky.username, { updateUrl: true });
        if (ok) {
          showSkyToast(`Visitando el cielo de @${sky.username}. ¡Dejale un regalo!`);
        }
      });
      leaderboardList.appendChild(btn);
    }
    leaderboardBox.classList.remove('is-hidden');
  } catch (_) {
    leaderboardBox.classList.add('is-hidden');
  }
}

function setAuthTab(tab) {
  const isLogin = tab === 'login';
  const isRegister = tab === 'register';
  const isForgot = tab === 'forgot';
  const isReset = tab === 'reset';
  const showMainTabs = isLogin || isRegister;

  if (authTabsEl) authTabsEl.classList.toggle('is-hidden', !showMainTabs);
  if (authModalSub) authModalSub.classList.toggle('is-hidden', !showMainTabs);

  if (tabLoginBtn) {
    tabLoginBtn.classList.toggle('active', isLogin);
    tabLoginBtn.setAttribute('aria-selected', String(isLogin));
  }
  if (tabRegisterBtn) {
    tabRegisterBtn.classList.toggle('active', isRegister);
    tabRegisterBtn.setAttribute('aria-selected', String(isRegister));
  }
  if (loginForm) loginForm.classList.toggle('is-hidden', !isLogin);
  if (registerForm) registerForm.classList.toggle('is-hidden', !isRegister);
  if (forgotForm) forgotForm.classList.toggle('is-hidden', !isForgot);
  if (resetForm) resetForm.classList.toggle('is-hidden', !isReset);

  setFeedback(loginFeedback, '');
  setFeedback(registerFeedback, '');
  setFeedback(forgotFeedback, '');
  setFeedback(resetFeedback, '');
}

if (tabLoginBtn) tabLoginBtn.addEventListener('click', () => setAuthTab('login'));
if (tabRegisterBtn) tabRegisterBtn.addEventListener('click', () => setAuthTab('register'));
if (openForgotBtn) {
  openForgotBtn.addEventListener('click', () => {
    if (forgotIdentifierInput && loginIdentifierInput && loginIdentifierInput.value.trim()) {
      forgotIdentifierInput.value = loginIdentifierInput.value.trim();
    }
    setAuthTab('forgot');
    if (forgotIdentifierInput) forgotIdentifierInput.focus();
  });
}
if (backToLoginBtn) backToLoginBtn.addEventListener('click', () => setAuthTab('login'));
if (cancelResetBtn) {
  cancelResetBtn.addEventListener('click', () => {
    pendingResetToken = '';
    setAuthTab('login');
  });
}

function openViralModal(defaultTab = 'login') {
  if (!activeAccount) {
    setAuthTab(defaultTab);
    loadLeaderboard();
  } else {
    shareUrlPreview.textContent = getMyShareUrl();
    refreshSharePreviewImage();
    if (!Array.isArray(activeAccount._ownGifts)) {
      window.RainbowAuth.getMyGifts().then((res) => {
        if (res.ok && activeAccount) {
          activeAccount._ownGifts = res.data.gifts || [];
          activeAccount.offeringsTotal = res.data.owner?.offeringsTotal ?? activeAccount.offeringsTotal;
          activeAccount.aura = res.data.owner?.aura ?? activeAccount.aura;
          updateMeowlHUD();
          refreshSharePreviewImage();
        }
      });
    }
  }
  updateMeowlHUD();
  viralModal.classList.add('open');
}

shareBtn.addEventListener('click', () => openViralModal('login'));
copyCodeChip.addEventListener('click', () => openViralModal('login'));
closeViralModal.addEventListener('click', () => viralModal.classList.remove('open'));
viralModal.addEventListener('click', (e) => {
  if (e.target === viralModal) viralModal.classList.remove('open');
});

if (goMySkyBtn) {
  goMySkyBtn.addEventListener('click', async () => {
    if (activeAccount) {
      await loadOwnSky({ updateUrl: true });
      showSkyToast(`Volviste a tu cielo @${activeAccount.username} ✨`);
    } else {
      openViralModal('register');
    }
  });
}

// ---------- Tutorial / Cómo Jugar ----------
const tutoModalEl = document.getElementById('tuto-modal');
const closeTutoBtn = document.getElementById('close-tuto-btn');
const closeTutoX = document.getElementById('close-tuto-x');
const hideTutoModal = () => { if (tutoModalEl) tutoModalEl.classList.remove('open'); };
if (closeTutoBtn) closeTutoBtn.addEventListener('click', hideTutoModal);
if (closeTutoX) closeTutoX.addEventListener('click', hideTutoModal);
if (tutoModalEl) {
  tutoModalEl.addEventListener('click', (e) => {
    if (e.target === tutoModalEl) hideTutoModal();
  });
}

const tutoSlides = Array.from(document.querySelectorAll('.tuto-slide'));
const tutoPrevBtn = document.getElementById('tuto-prev');
const tutoNextBtn = document.getElementById('tuto-next');
let tutoSlideIdx = 0;

function showTutoSlide(idx) {
  if (tutoSlides.length === 0) return;
  tutoSlideIdx = (idx + tutoSlides.length) % tutoSlides.length;
  tutoSlides.forEach((s, i) => s.classList.toggle('active', i === tutoSlideIdx));
}
if (tutoPrevBtn) tutoPrevBtn.addEventListener('click', () => showTutoSlide(tutoSlideIdx - 1));
if (tutoNextBtn) tutoNextBtn.addEventListener('click', () => showTutoSlide(tutoSlideIdx + 1));

// ---------- Lightbox para agrandar imágenes de la galería y sección MEOWL AURA ----------
const imgLightbox = document.getElementById('img-lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');
const openLightbox = (src) => {
  if (!imgLightbox || !lightboxImg) return;
  lightboxImg.src = src;
  imgLightbox.classList.add('open');
  imgLightbox.setAttribute('aria-hidden', 'false');
};
const closeLightbox = () => {
  if (!imgLightbox) return;
  imgLightbox.classList.remove('open');
  imgLightbox.setAttribute('aria-hidden', 'true');
};
document.querySelectorAll('.tuto-slide img, .zoomable-img').forEach((el) => {
  el.addEventListener('click', () => openLightbox(el.src));
});
if (imgLightbox) imgLightbox.addEventListener('click', closeLightbox);
if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

// ---------- Modales MEOWL AURA (Info), Contacto y Soporte ----------
const aboutModal = document.getElementById('about-modal');
const openAboutBtn = document.getElementById('open-about-btn');
const closeAboutBtn = document.getElementById('close-about-btn');
if (openAboutBtn && aboutModal) openAboutBtn.addEventListener('click', () => aboutModal.classList.add('open'));
if (closeAboutBtn && aboutModal) closeAboutBtn.addEventListener('click', () => aboutModal.classList.remove('open'));
if (aboutModal) aboutModal.addEventListener('click', (e) => { if (e.target === aboutModal) aboutModal.classList.remove('open'); });

const contactModal = document.getElementById('contact-modal');
const openContactBtn = document.getElementById('open-contact-btn');
const closeContactBtn = document.getElementById('close-contact-btn');
if (openContactBtn && contactModal) openContactBtn.addEventListener('click', () => contactModal.classList.add('open'));
if (closeContactBtn && contactModal) closeContactBtn.addEventListener('click', () => contactModal.classList.remove('open'));
if (contactModal) contactModal.addEventListener('click', (e) => { if (e.target === contactModal) contactModal.classList.remove('open'); });

const supportModal = document.getElementById('support-modal');
const openSupportBtn = document.getElementById('open-support-btn');
const closeSupportBtn = document.getElementById('close-support-btn');
if (openSupportBtn && supportModal) openSupportBtn.addEventListener('click', () => supportModal.classList.add('open'));
if (closeSupportBtn && supportModal) closeSupportBtn.addEventListener('click', () => supportModal.classList.remove('open'));
if (supportModal) supportModal.addEventListener('click', (e) => { if (e.target === supportModal) supportModal.classList.remove('open'); });

// ---------- Radio Meowl ----------
const RADIO_TRACKS = [
  { title: 'Meowl Mix', src: './track-1.mp4' },
  { title: 'New Soul [MEOWL]', src: './track-2.mp4' },
  { title: 'Minero (Orquesta del Rubius)', src: './track-4.mp4' },
];
const radioPanel = document.getElementById('radio-panel');
const openRadioBtn = document.getElementById('open-radio-btn');
const closeRadioBtn = document.getElementById('close-radio-btn');
const radioAudio = document.getElementById('radio-audio');
const radioNowPlaying = document.getElementById('radio-now-playing');
const radioPlayBtn = document.getElementById('radio-play-btn');
const radioPrevBtn = document.getElementById('radio-prev-btn');
const radioNextBtn = document.getElementById('radio-next-btn');
const radioVol = document.getElementById('radio-vol');
const radioTrackBtns = Array.from(document.querySelectorAll('.radio-track-btn'));
let radioIdx = 0;
let radioLoaded = false;

function updateRadioUI() {
  if (radioNowPlaying && radioLoaded) {
    radioNowPlaying.textContent = RADIO_TRACKS[radioIdx].title;
  }
  if (radioPlayBtn && radioAudio) {
    radioPlayBtn.textContent = radioAudio.paused ? '▶' : '⏸';
  }
  radioTrackBtns.forEach((b, i) => {
    b.classList.toggle('active', radioLoaded && i === radioIdx);
  });
}

function playRadioTrack(idx) {
  if (!radioAudio) return;
  radioIdx = (idx + RADIO_TRACKS.length) % RADIO_TRACKS.length;
  radioAudio.src = RADIO_TRACKS[radioIdx].src;
  radioAudio.volume = radioVol ? parseFloat(radioVol.value) : 0.6;
  radioLoaded = true;
  radioAudio.play().catch(() => {});
  updateRadioUI();
}

if (openRadioBtn && radioPanel) {
  openRadioBtn.addEventListener('click', () => {
    const isOpen = radioPanel.classList.toggle('open');
    radioPanel.setAttribute('aria-hidden', String(!isOpen));
  });
}
if (closeRadioBtn && radioPanel) {
  closeRadioBtn.addEventListener('click', () => {
    radioPanel.classList.remove('open');
    radioPanel.setAttribute('aria-hidden', 'true');
  });
}
if (radioPlayBtn && radioAudio) {
  radioPlayBtn.addEventListener('click', () => {
    if (!radioLoaded) {
      playRadioTrack(radioIdx);
    } else if (radioAudio.paused) {
      radioAudio.play().catch(() => {});
      updateRadioUI();
    } else {
      radioAudio.pause();
      updateRadioUI();
    }
  });
}
if (radioPrevBtn) radioPrevBtn.addEventListener('click', () => playRadioTrack(radioIdx - 1));
if (radioNextBtn) radioNextBtn.addEventListener('click', () => playRadioTrack(radioIdx + 1));
if (radioVol && radioAudio) {
  radioVol.addEventListener('input', () => {
    radioAudio.volume = parseFloat(radioVol.value);
  });
}
radioTrackBtns.forEach((b) => {
  b.addEventListener('click', () => playRadioTrack(parseInt(b.dataset.idx, 10) || 0));
});
if (radioAudio) {
  radioAudio.addEventListener('ended', () => playRadioTrack(radioIdx + 1));
  radioAudio.addEventListener('play', updateRadioUI);
  radioAudio.addEventListener('pause', updateRadioUI);
}

if (visitOwnSkyBtn) {
  visitOwnSkyBtn.addEventListener('click', async () => {
    viralModal.classList.remove('open');
    await loadOwnSky({ updateUrl: true });
    showSkyToast(`Volviste a tu cielo @${activeAccount.username} ✨`);
  });
}

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setFeedback(loginFeedback, '');
    const identifier = loginIdentifierInput ? loginIdentifierInput.value.trim() : '';
    const password = loginPasswordInput ? loginPasswordInput.value : '';
    if (!identifier || !password) {
      setFeedback(loginFeedback, 'Ingresá tu usuario (o email) y contraseña.');
      return;
    }

    if (loginSubmitBtn) loginSubmitBtn.disabled = true;
    const res = await window.RainbowAuth.login({ identifier, password });
    if (loginSubmitBtn) loginSubmitBtn.disabled = false;

    if (!res.ok) {
      setFeedback(loginFeedback, res.data?.error || 'Usuario o contraseña incorrectos.');
      return;
    }

    activeAccount = res.data.user;
    trackUserLogin(activeAccount.username);
    if (loginPasswordInput) loginPasswordInput.value = '';
    if (visitedCode && visitedCode.toLowerCase() !== activeAccount.username.toLowerCase()) {
      await loadSkyByUsername(visitedCode);
      const mine = await window.RainbowAuth.getMyGifts();
      if (mine.ok) activeAccount._ownGifts = mine.data.gifts || [];
    } else {
      await loadOwnSky({ updateUrl: Boolean(visitedCode) });
    }
    updateMeowlHUD();
    showSkyToast(`¡Bienvenido @${activeAccount.username}! Tu cielo 2027 está listo.`);
  });
}

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setFeedback(registerFeedback, '');
    const username = regUsernameInput ? regUsernameInput.value.trim() : '';
    const email = regEmailInput ? regEmailInput.value.trim() : '';
    const password = regPasswordInput ? regPasswordInput.value : '';
    const password2 = regPassword2Input ? regPassword2Input.value : '';

    if (!/^[a-zA-Z0-9_-]{3,20}$/.test(username)) {
      setFeedback(registerFeedback, 'El usuario debe tener 3 a 20 caracteres (letras, números, - o _).');
      return;
    }
    if (password.length < 6) {
      setFeedback(registerFeedback, 'La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== password2) {
      setFeedback(registerFeedback, 'Las contraseñas no coinciden.');
      return;
    }

    if (registerSubmitBtn) registerSubmitBtn.disabled = true;
    const res = await window.RainbowAuth.register({ username, email, password });
    if (registerSubmitBtn) registerSubmitBtn.disabled = false;

    if (!res.ok) {
      setFeedback(registerFeedback, res.data?.error || 'No se pudo crear la cuenta.');
      return;
    }

    activeAccount = res.data.user;
    trackUserLogin(activeAccount.username);
    if (regPasswordInput) regPasswordInput.value = '';
    if (regPassword2Input) regPassword2Input.value = '';
    await loadOwnSky({ updateUrl: true });
    updateMeowlHUD();
    showSkyToast(`🎉 ¡Cuenta @${activeAccount.username} creada! Compartí tu link para recibir regalos 2027.`);
  });
}

if (greetingForm) {
  greetingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeAccount || !greetingInput) return;
    const greeting = greetingInput.value.trim();
    if (!greeting) return;
    const res = await window.RainbowAuth.updateProfile({ greeting });
    if (res.ok && res.data.user) {
      activeAccount.greeting = res.data.user.greeting;
      if (viewedSky && viewedSky.isOwner) viewedSky.greeting = res.data.user.greeting;
      updateMeowlHUD();
      showSkyToast('Mensaje de bienvenida guardado ✨');
    } else {
      showSkyToast(res.data?.error || 'No se pudo guardar el mensaje.');
    }
  });
}

if (emailForm) {
  emailForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeAccount || !accountEmailInput) return;
    const email = accountEmailInput.value.trim();
    if (!email) {
      showSkyToast('Escribí un email válido para recuperar tu contraseña.');
      return;
    }
    const res = await window.RainbowAuth.updateProfile({ email });
    if (res.ok && res.data.user) {
      activeAccount.email = res.data.user.email;
      updateMeowlHUD();
      showSkyToast('✉️ Email de recuperación guardado correctamente ✨');
    } else {
      showSkyToast(res.data?.error || 'No se pudo guardar el email.');
    }
  });
}

if (forgotForm) {
  forgotForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setFeedback(forgotFeedback, '');
    const identifier = forgotIdentifierInput ? forgotIdentifierInput.value.trim() : '';
    if (!identifier) {
      setFeedback(forgotFeedback, 'Ingresá tu email o tu nombre de usuario.');
      return;
    }
    if (forgotSubmitBtn) forgotSubmitBtn.disabled = true;
    const res = await window.RainbowAuth.forgotPassword(identifier);
    if (forgotSubmitBtn) forgotSubmitBtn.disabled = false;

    if (!res.ok) {
      setFeedback(forgotFeedback, res.data?.error || 'No se pudo procesar la solicitud.');
      return;
    }
    const msg =
      res.data?.message ||
      'Si la cuenta existe y tiene un email registrado, te enviamos un enlace para restablecer tu contraseña.';
    setFeedback(forgotFeedback, msg, 'success');
    showSkyToast('✉️ Revisá tu bandeja de entrada (y Spam) para restablecer tu contraseña.');
    forgotForm.reset();
  });
}

if (resetForm) {
  resetForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setFeedback(resetFeedback, '');
    if (!pendingResetToken) {
      setFeedback(resetFeedback, 'El enlace de recuperación no es válido. Pedí uno nuevo.');
      return;
    }
    const p1 = resetPasswordInput ? resetPasswordInput.value : '';
    const p2 = resetPassword2Input ? resetPassword2Input.value : '';
    if (p1.length < 6) {
      setFeedback(resetFeedback, 'La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (p1 !== p2) {
      setFeedback(resetFeedback, 'Las contraseñas no coinciden.');
      return;
    }

    if (resetSubmitBtn) resetSubmitBtn.disabled = true;
    const res = await window.RainbowAuth.resetPassword(pendingResetToken, p1);
    if (resetSubmitBtn) resetSubmitBtn.disabled = false;

    if (!res.ok) {
      setFeedback(resetFeedback, res.data?.error || 'El enlace es inválido o ha expirado.');
      return;
    }

    pendingResetToken = '';
    activeAccount = res.data.user;
    if (resetPasswordInput) resetPasswordInput.value = '';
    if (resetPassword2Input) resetPassword2Input.value = '';
    await loadOwnSky({ updateUrl: true });
    updateMeowlHUD();
    showSkyToast(`🎉 ¡Contraseña actualizada! Bienvenido de vuelta @${activeAccount.username}.`);
  });
}

logoutBtn.addEventListener('click', async () => {
  await flushAuraSync();
  await window.RainbowAuth.logout();
  activeAccount = null;
  forceGiftAnotherFriend = false;
  if (visitedCode) {
    await loadSkyByUsername(visitedCode);
  } else {
    viewedSky = null;
    setActiveAccessory('violin');
    syncUnlockedSkiesForAura(0);
    syncOrbitingOfferings();
  }
  updateMeowlHUD();
  if (debugGiftPanel) {
    debugGiftPanel.classList.remove('open');
    debugGiftPanel.setAttribute('aria-hidden', 'true');
    debugPreviewRockets = null;
  }
  if (clownStatsModal) clownStatsModal.classList.remove('open');
  viralModal.classList.remove('open');
  showSkyToast('Sesión cerrada correctamente.');
});

// ---------- Permiso CLOWN / ADMIN + Analytics & Marketing Dashboard (v101+) ----------
function canUseDebugGiftPanel() {
  if (!activeAccount) return false;
  return (
    String(activeAccount.username || '').toUpperCase() === 'CLOWN' ||
    activeAccount.role === 'ADMIN'
  );
}

const ANALYTICS_KEY = 'meowl_analytics_v1';
function detectDeviceInfo() {
  const ua = navigator.userAgent || '';
  const w = window.innerWidth || 0;
  const device =
    /iPad|Tablet/i.test(ua) || (w > 720 && w <= 1024 && 'ontouchstart' in window)
      ? 'Tablet'
      : /Mobi|Android|iPhone/i.test(ua) || w <= 720
        ? 'Teléfono'
        : 'PC';
  let browser = 'Otro';
  if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Chrome\//i.test(ua)) browser = 'Chrome';
  else if (/Safari\//i.test(ua) && !/Chrome/i.test(ua)) browser = 'Safari';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Desconocida';
  const locale = navigator.language || 'es';
  return { device, browser, screen: `${window.screen.width}x${window.screen.height}`, tz, locale };
}

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getTrafficSource() {
  const ref = document.referrer || '';
  if (!ref) return 'Directo / App';
  try {
    const host = new URL(ref).hostname.replace(/^www\./, '');
    if (/whatsapp/i.test(host)) return 'WhatsApp';
    if (/instagram/i.test(host)) return 'Instagram';
    if (/tiktok/i.test(host)) return 'TikTok';
    if (/twitter|x\.com/i.test(host)) return 'X / Twitter';
    if (/facebook|fb\./i.test(host)) return 'Facebook';
    return host;
  } catch (_) {
    return 'Otro';
  }
}

function ensureDailyEntry(data, dayKey = getTodayKey()) {
  if (!data.daily || typeof data.daily !== 'object') data.daily = {};
  if (!data.daily[dayKey]) {
    data.daily[dayKey] = { visits: 0, sessions: 0, logins: 0, gifts: 0, durationSec: 0 };
  }
  return data.daily[dayKey];
}

function loadAnalytics() {
  try {
    const raw = JSON.parse(localStorage.getItem(ANALYTICS_KEY) || 'null');
    if (raw && typeof raw === 'object') {
      raw.visits = raw.visits || 0;
      raw.sessions = raw.sessions || 0;
      raw.returningVisits = raw.returningVisits || 0;
      raw.giftsSent = raw.giftsSent || 0;
      raw.totalDurationSec = raw.totalDurationSec || 0;
      raw.hourly = Array.isArray(raw.hourly) && raw.hourly.length === 24 ? raw.hourly : new Array(24).fill(0);
      raw.devices = raw.devices || {};
      raw.browsers = raw.browsers || {};
      raw.locations = raw.locations || {};
      raw.referrers = raw.referrers || {};
      raw.daily = raw.daily && typeof raw.daily === 'object' ? raw.daily : {};
      raw.users = raw.users || {};
      raw.heat = Array.isArray(raw.heat) ? raw.heat : [];
      return raw;
    }
  } catch (_) {}
  return {
    visits: 0,
    sessions: 0,
    returningVisits: 0,
    giftsSent: 0,
    totalDurationSec: 0,
    hourly: new Array(24).fill(0),
    devices: {},
    browsers: {},
    locations: {},
    referrers: {},
    daily: {},
    users: {},
    heat: [],
  };
}

function saveAnalytics(data) {
  try {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data));
  } catch (_) {}
}

function trackPageVisit() {
  const info = detectDeviceInfo();
  const data = loadAnalytics();
  const day = ensureDailyEntry(data);
  const isReturning = data.visits > 0;
  data.visits += 1;
  if (isReturning) data.returningVisits += 1;
  day.visits += 1;
  if (!sessionStorage.getItem('meowl_session_counted')) {
    sessionStorage.setItem('meowl_session_counted', '1');
    data.sessions += 1;
    day.sessions += 1;
  }
  data.hourly[new Date().getHours()] += 1;
  data.devices[info.device] = (data.devices[info.device] || 0) + 1;
  data.browsers[info.browser] = (data.browsers[info.browser] || 0) + 1;
  const locKey = `${info.locale} · ${info.tz}`;
  data.locations[locKey] = (data.locations[locKey] || 0) + 1;
  const src = getTrafficSource();
  data.referrers[src] = (data.referrers[src] || 0) + 1;
  saveAnalytics(data);
}
trackPageVisit();

setInterval(() => {
  if (document.hidden) return;
  const data = loadAnalytics();
  const day = ensureDailyEntry(data);
  data.totalDurationSec = (data.totalDurationSec || 0) + 15;
  day.durationSec = (day.durationSec || 0) + 15;
  saveAnalytics(data);
}, 15000);

function trackUserLogin(user) {
  if (!user) return;
  const info = detectDeviceInfo();
  const data = loadAnalytics();
  const day = ensureDailyEntry(data);
  day.logins += 1;
  const prev = data.users[user] || {};
  data.users[user] = {
    user,
    gifts: prev.gifts || 0,
    device: info.device,
    browser: info.browser,
    screen: info.screen,
    location: `${info.locale} · ${info.tz}`,
    lastSeen: new Date().toLocaleString('es-AR'),
  };
  saveAnalytics(data);
}

function trackGiftEvent(targetUser) {
  const data = loadAnalytics();
  data.giftsSent = (data.giftsSent || 0) + 1;
  if (targetUser) {
    const prev = data.users[targetUser] || {
      user: targetUser,
      gifts: 0,
      device: '-',
      browser: '-',
      location: '-',
      lastSeen: new Date().toLocaleString('es-AR'),
    };
    prev.gifts = (prev.gifts || 0) + 1;
    prev.lastSeen = new Date().toLocaleString('es-AR');
    data.users[targetUser] = prev;
  }
  saveAnalytics(data);
}

let lastHeatAt = 0;
window.addEventListener(
  'pointerdown',
  (e) => {
    const now = Date.now();
    if (now - lastHeatAt < 250) return;
    lastHeatAt = now;
    const nx = Math.round((e.clientX / Math.max(1, window.innerWidth)) * 100) / 100;
    const ny = Math.round((e.clientY / Math.max(1, window.innerHeight)) * 100) / 100;
    const data = loadAnalytics();
    data.heat.push([nx, ny]);
    if (data.heat.length > 600) data.heat.splice(0, data.heat.length - 600);
    saveAnalytics(data);
  },
  { passive: true }
);

function renderBarList(el, obj) {
  if (!el) return;
  el.textContent = '';
  const entries = Object.entries(obj || {}).sort((a, b) => b[1] - a[1]);
  if (!entries.length) {
    const sm = document.createElement('small');
    sm.textContent = 'Sin datos aún';
    el.appendChild(sm);
    return;
  }
  const max = entries[0][1] || 1;
  for (const [label, val] of entries) {
    const row = document.createElement('div');
    row.className = 'clown-bar-row';
    const lSpan = document.createElement('span');
    lSpan.textContent = label;
    const vSpan = document.createElement('span');
    vSpan.textContent = String(val);
    const track = document.createElement('div');
    track.className = 'clown-bar-track';
    const fill = document.createElement('div');
    fill.className = 'clown-bar-fill';
    fill.style.width = `${Math.round((val / max) * 100)}%`;
    track.appendChild(fill);
    row.appendChild(lSpan);
    row.appendChild(vSpan);
    row.appendChild(track);
    el.appendChild(row);
  }
}

async function renderClownStatsModal() {
  const data = loadAnalytics();
  const mergedUsers = Object.assign({}, data.users || {});

  // Enriquecer con usuarios reales registrados en MongoDB
  if (window.RainbowAuth) {
    try {
      const lb = await window.RainbowAuth.getLeaderboard();
      if (lb.ok && Array.isArray(lb.data?.skies)) {
        for (const s of lb.data.skies) {
          const prev = mergedUsers[s.username] || {};
          mergedUsers[s.username] = {
            user: `@${s.username}`,
            gifts: Math.max(s.offeringsTotal || 0, prev.gifts || 0),
            device: prev.device || 'Servidor FSC',
            browser: prev.browser || `Aura ${(s.aura || 0).toLocaleString('es-AR')}`,
            location: prev.location || 'MongoDB',
            lastSeen: prev.lastSeen || 'Activo',
          };
        }
      }
    } catch (_) {}
  }

  const usersArr = Object.values(mergedUsers);
  const totalGifts = Math.max(
    data.giftsSent || 0,
    usersArr.reduce((sum, u) => sum + (u.gifts || 0), 0)
  );
  const topDevice = Object.entries(data.devices || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
  const topLoc = Object.entries(data.locations || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

  const kpiEl = document.getElementById('clown-kpi-grid');
  const avgSec = data.sessions > 0 ? Math.round((data.totalDurationSec || 0) / data.sessions) : 0;
  const returnRate = data.visits > 0 ? Math.round(((data.returningVisits || 0) / data.visits) * 100) : 0;
  if (kpiEl) {
    kpiEl.textContent = '';
    for (const [k, v] of [
      ['Visitas', data.visits],
      ['Sesiones', data.sessions || 0],
      ['Retorno', `${returnRate}%`],
      ['Tiempo prom.', `${avgSec}s`],
      ['Usuarios', usersArr.length],
      ['Regalos', totalGifts],
      ['Dispositivo top', topDevice],
      ['Localidad top', topLoc.split('·')[0].trim()],
    ]) {
      const box = document.createElement('div');
      box.className = 'clown-kpi';
      const sp = document.createElement('span');
      sp.textContent = k;
      const st = document.createElement('strong');
      st.textContent = String(v);
      box.appendChild(sp);
      box.appendChild(st);
      kpiEl.appendChild(box);
    }
  }

  renderBarList(document.getElementById('clown-devices-chart'), data.devices);
  renderBarList(document.getElementById('clown-locations-chart'), data.locations);
  renderBarList(document.getElementById('clown-referrers-chart'), data.referrers);

  const dailyEntries = Object.entries(data.daily || {}).sort((a, b) => a[0].localeCompare(b[0]));
  const dailyChartObj = {};
  dailyEntries.forEach(([d, v]) => { dailyChartObj[d] = v.visits || 0; });
  renderBarList(document.getElementById('clown-daily-chart'), dailyChartObj);

  const dailyTbody = document.getElementById('clown-daily-tbody');
  if (dailyTbody) {
    dailyTbody.textContent = '';
    if (!dailyEntries.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.style.opacity = '.65';
      td.style.textAlign = 'center';
      td.textContent = 'Sin datos diarios aún';
      tr.appendChild(td);
      dailyTbody.appendChild(tr);
    } else {
      for (const [d, v] of dailyEntries) {
        const dAvg = v.sessions > 0 ? Math.round((v.durationSec || 0) / v.sessions) : 0;
        const tr = document.createElement('tr');
        for (const val of [d, v.visits || 0, v.sessions || 0, v.logins || 0, v.gifts || 0, `${dAvg}s`]) {
          const td = document.createElement('td');
          td.textContent = String(val);
          tr.appendChild(td);
        }
        dailyTbody.appendChild(tr);
      }
    }
  }

  const hourlyEl = document.getElementById('clown-hourly-chart');
  if (hourlyEl) {
    hourlyEl.textContent = '';
    const hMax = Math.max(1, ...data.hourly);
    data.hourly.forEach((v, h) => {
      const col = document.createElement('div');
      col.className = 'clown-hour-col';
      col.title = `${h}:00 — ${v} visitas`;
      const bar = document.createElement('div');
      bar.className = 'clown-hour-bar';
      bar.style.height = `${Math.max(4, Math.round((v / hMax) * 52))}px`;
      bar.style.opacity = v ? '1' : '0.25';
      const lbl = document.createElement('span');
      lbl.className = 'clown-hour-lbl';
      lbl.textContent = h % 3 === 0 ? String(h) : '';
      col.appendChild(bar);
      col.appendChild(lbl);
      hourlyEl.appendChild(col);
    });
  }

  const heatCanvas = document.getElementById('clown-heatmap-canvas');
  if (heatCanvas) {
    const hctx = heatCanvas.getContext('2d');
    const hw = heatCanvas.width;
    const hh = heatCanvas.height;
    hctx.fillStyle = '#14172b';
    hctx.fillRect(0, 0, hw, hh);
    hctx.strokeStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x <= hw; x += 48) {
      hctx.beginPath();
      hctx.moveTo(x, 0);
      hctx.lineTo(x, hh);
      hctx.stroke();
    }
    for (let y = 0; y <= hh; y += 48) {
      hctx.beginPath();
      hctx.moveTo(0, y);
      hctx.lineTo(hw, y);
      hctx.stroke();
    }
    for (const [nx, ny] of data.heat) {
      const px = nx * hw;
      const py = ny * hh;
      const grad = hctx.createRadialGradient(px, py, 2, px, py, 26);
      grad.addColorStop(0, 'rgba(255, 42, 133, 0.55)');
      grad.addColorStop(0.5, 'rgba(255, 200, 0, 0.28)');
      grad.addColorStop(1, 'rgba(0, 210, 255, 0)');
      hctx.fillStyle = grad;
      hctx.beginPath();
      hctx.arc(px, py, 26, 0, Math.PI * 2);
      hctx.fill();
    }
  }

  const tbody = document.getElementById('clown-users-tbody');
  if (tbody) {
    tbody.textContent = '';
    if (!usersArr.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.textContent = 'Aún no hay usuarios registrados.';
      tr.appendChild(td);
      tbody.appendChild(tr);
    } else {
      for (const u of usersArr) {
        const tr = document.createElement('tr');
        for (const [idx, cellVal] of [
          u.user,
          String(u.gifts || 0),
          u.device || '-',
          u.browser || '-',
          u.location || '-',
          u.lastSeen || '-',
        ].entries()) {
          const td = document.createElement('td');
          if (idx === 0) {
            const st = document.createElement('strong');
            st.textContent = cellVal;
            td.appendChild(st);
          } else {
            td.textContent = cellVal;
          }
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
    }
  }
}

async function downloadClownDocReport() {
  const data = loadAnalytics();
  const mergedUsers = Object.assign({}, data.users || {});
  if (window.RainbowAuth) {
    try {
      const lb = await window.RainbowAuth.getLeaderboard();
      if (lb.ok && Array.isArray(lb.data?.skies)) {
        for (const s of lb.data.skies) {
          const prev = mergedUsers[s.username] || {};
          mergedUsers[s.username] = {
            user: `@${s.username}`,
            gifts: Math.max(s.offeringsTotal || 0, prev.gifts || 0),
            device: prev.device || 'Servidor FSC',
            browser: prev.browser || `Aura ${(s.aura || 0).toLocaleString('es-AR')}`,
            location: prev.location || 'MongoDB',
            lastSeen: prev.lastSeen || 'Activo',
          };
        }
      }
    } catch (_) {}
  }
  const usersArr = Object.values(mergedUsers);
  const totalGifts = Math.max(
    data.giftsSent || 0,
    usersArr.reduce((s, u) => s + (u.gifts || 0), 0)
  );
  const avgSec = data.sessions > 0 ? Math.round((data.totalDurationSec || 0) / data.sessions) : 0;
  const returnRate = data.visits > 0 ? Math.round(((data.returningVisits || 0) / data.visits) * 100) : 0;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rowsFromObj = (obj) => Object.entries(obj || {}).sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('') || '<tr><td colspan="2">Sin datos</td></tr>';
  const dailyRows = Object.entries(data.daily || {}).sort((a, b) => a[0].localeCompare(b[0]))
    .map(([d, v]) => `<tr><td>${esc(d)}</td><td>${v.visits || 0}</td><td>${v.sessions || 0}</td><td>${v.logins || 0}</td><td>${v.gifts || 0}</td><td>${v.sessions > 0 ? Math.round((v.durationSec || 0) / v.sessions) : 0}s</td></tr>`)
    .join('') || '<tr><td colspan="6">Sin datos diarios</td></tr>';
  const userRows = usersArr
    .map((u) => `<tr><td>${esc(u.user)}</td><td>${u.gifts || 0}</td><td>${esc(u.device)}</td><td>${esc(u.browser)}</td><td>${esc(u.location)}</td><td>${esc(u.lastSeen)}</td></tr>`)
    .join('') || '<tr><td colspan="6">Sin usuarios registrados</td></tr>';
  const hourlyRows = data.hourly.map((v, h) => `<tr><td>${String(h).padStart(2, '0')}:00</td><td>${v}</td></tr>`).join('');
  const hc = document.getElementById('clown-heatmap-canvas');
  const heatImg = hc ? hc.toDataURL('image/png') : '';

  const docHtml = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8" /><title>Informe de Mercado - MEOWL AURA</title>
  <style>body{font-family:Arial,sans-serif;color:#222;margin:28px;}h1{color:#c026d3;}h2{color:#333;border-bottom:2px solid #F274E9;padding-bottom:4px;margin-top:24px;}table{width:100%;border-collapse:collapse;margin-top:8px;}th,td{border:1px solid #ccc;padding:6px 8px;font-size:12px;text-align:left;}th{background:#f8e8f7;}.kpi td{font-size:14px;font-weight:bold;}</style></head><body>
  <h1>Informe de Analíticas y Estudio de Mercado — MEOWL AURA</h1>
  <p><strong>Fecha de generación:</strong> ${esc(new Date().toLocaleString('es-AR'))}<br/><strong>Fuente:</strong> Registro local del navegador (<code>meowl_analytics_v1</code>). Para consolidación global multi-dispositivo, sincronizar con MongoDB (<code>server.js</code>).</p>
  <h2>1. Resumen Ejecutivo (KPIs Totales)</h2>
  <table class="kpi"><tr><th>Visitas</th><th>Sesiones Únicas</th><th>Tasa de Retorno</th><th>Tiempo Prom./Sesión</th><th>Usuarios</th><th>Regalos</th><th>Toques (Mapa Calor)</th></tr>
  <tr><td>${data.visits}</td><td>${data.sessions || 0}</td><td>${returnRate}%</td><td>${avgSec}s</td><td>${usersArr.length}</td><td>${totalGifts}</td><td>${data.heat.length}</td></tr></table>
  <h2>2. Serie Diaria (Histórico por Día)</h2>
  <table><tr><th>Fecha</th><th>Visitas</th><th>Sesiones</th><th>Logins</th><th>Regalos</th><th>Tiempo Prom.</th></tr>${dailyRows}</table>
  <h2>3. Distribución por Dispositivo</h2>
  <table><tr><th>Dispositivo</th><th>Visitas</th></tr>${rowsFromObj(data.devices)}</table>
  <h2>4. Distribución por Navegador</h2>
  <table><tr><th>Navegador</th><th>Visitas</th></tr>${rowsFromObj(data.browsers)}</table>
  <h2>5. Localidades / Zonas Horarias</h2>
  <table><tr><th>Idioma · Zona Horaria</th><th>Visitas</th></tr>${rowsFromObj(data.locations)}</table>
  <h2>6. Fuentes de Tráfico (Referrer)</h2>
  <table><tr><th>Fuente</th><th>Visitas</th></tr>${rowsFromObj(data.referrers)}</table>
  <h2>7. Actividad por Hora (00h–23h)</h2>
  <table><tr><th>Hora</th><th>Visitas</th></tr>${hourlyRows}</table>
  <h2>8. Usuarios Registrados y Regalos</h2>
  <table><tr><th>Usuario</th><th>Regalos</th><th>Dispositivo</th><th>Navegador</th><th>Localidad/TZ</th><th>Última Actividad</th></tr>${userRows}</table>
  ${heatImg ? `<h2>9. Mapa de Calor (Áreas Calientes)</h2><img src="${heatImg}" style="width:100%;max-width:600px;border:1px solid #ccc;" />` : ''}
  </body></html>`;

  const blob = new Blob(['\ufeff', docHtml], { type: 'application/msword;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `informe-mercado-meowl-aura-${getTodayKey()}.doc`;
  a.click();
}

const clownStatsModal = document.getElementById('clown-stats-modal');
const openClownStatsBtn = document.getElementById('open-clown-stats-btn');
const closeClownStatsBtn = document.getElementById('close-clown-stats-btn');
const clownDocBtn = document.getElementById('clown-doc-btn');
const clownExportBtn = document.getElementById('clown-export-btn');
const clownResetStatsBtn = document.getElementById('clown-reset-stats-btn');
if (clownDocBtn) {
  clownDocBtn.addEventListener('click', async () => {
    if (!canUseDebugGiftPanel()) return;
    await renderClownStatsModal();
    await downloadClownDocReport();
  });
}

if (openClownStatsBtn && clownStatsModal) {
  openClownStatsBtn.addEventListener('click', () => {
    if (!canUseDebugGiftPanel()) return;
    renderClownStatsModal();
    clownStatsModal.classList.add('open');
  });
}
if (closeClownStatsBtn && clownStatsModal) {
  closeClownStatsBtn.addEventListener('click', () => clownStatsModal.classList.remove('open'));
}
if (clownStatsModal) {
  clownStatsModal.addEventListener('click', (e) => {
    if (e.target === clownStatsModal) clownStatsModal.classList.remove('open');
  });
}
if (clownExportBtn) {
  clownExportBtn.addEventListener('click', () => {
    if (!canUseDebugGiftPanel()) return;
    const blob = new Blob([JSON.stringify(loadAnalytics(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `meowl-aura-stats-${Date.now()}.json`;
    a.click();
  });
}
if (clownResetStatsBtn) {
  clownResetStatsBtn.addEventListener('click', () => {
    if (!canUseDebugGiftPanel()) return;
    localStorage.removeItem(ANALYTICS_KEY);
    renderClownStatsModal();
  });
}

// ---------- Notificación en vivo de nuevos regalos en MongoDB ----------
setInterval(async () => {
  if (document.hidden || !activeAccount || !viewedSky || !viewedSky.isOwner || !window.RainbowAuth) return;
  try {
    const res = await window.RainbowAuth.getMyGifts();
    if (!res.ok || !Array.isArray(res.data?.gifts)) return;
    const incoming = res.data.gifts;
    const knownIds = new Set((viewedSky.gifts || []).map((g) => g.id));
    const newlyArrived = incoming.filter((g) => g.id && !knownIds.has(g.id));
    if (newlyArrived.length > 0) {
      viewedSky.gifts = incoming;
      viewedSky.offeringsTotal = res.data.owner?.offeringsTotal ?? incoming.length;
      activeAccount.offeringsTotal = viewedSky.offeringsTotal;
      activeAccount._ownGifts = incoming;
      if (typeof res.data.owner?.aura === 'number') {
        activeAccount.aura = Math.max(activeAccount.aura || 0, res.data.owner.aura);
        viewedSky.aura = activeAccount.aura;
      }
      syncOrbitingOfferings();
      updateMeowlHUD();
      ensureAudio();
      playGiftSendSound();
      const newest = newlyArrived[0];
      spawnSkyFirework(new THREE.Vector3((Math.random() - 0.5) * 6, 4.5, -1), newest.hue ?? Math.random());
      showSkyToast(
        newlyArrived.length === 1
          ? `🎁 ¡Te llegó un regalo nuevo: "${newest.giftName || 'Meowl'}" de ${newest.senderName || 'Anónimo'}!`
          : `🎁 ¡Te llegaron ${newlyArrived.length} regalos nuevos en tu cielo!`
      );
    }
  } catch (_) {}
}, 12000);

document.querySelectorAll('.acc-opt-btn[data-acc]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    if (!activeAccount || !viewedSky || !viewedSky.isOwner) return;
    const acc = btn.dataset.acc;
    setActiveAccessory(acc);
    viewedSky.accessory = acc;
    activeAccount.accessory = acc;
    await window.RainbowAuth.updateProfile({ accessory: acc });
  });
});

async function copyShareLinkToClipboard(buttonEl) {
  if (!activeAccount) {
    openViralModal('register');
    return;
  }
  const url = getMyShareUrl();
  const viralText = `🎆 ¡Feliz Año Nuevo 2027! Dejame un regalo de fin de año con dedicatoria en mi cielo de MEOWL AURA (@${activeAccount.username}) 🎁✨ -> ${url}`;
  try {
    await navigator.clipboard.writeText(viralText);
    if (buttonEl) {
      const pinkSpan = buttonEl.querySelector('.share-label-pink');
      const gamerSpan = buttonEl.querySelector('.share-label-gamer');
      if (pinkSpan && gamerSpan) {
        const origPink = pinkSpan.dataset.orig || pinkSpan.textContent;
        const origGamer = gamerSpan.dataset.orig || gamerSpan.textContent;
        pinkSpan.dataset.orig = origPink;
        gamerSpan.dataset.orig = origGamer;
        pinkSpan.textContent = '🎉 ¡Link copiado para Año Nuevo 2027! ✨';
        gamerSpan.textContent = '🎉 ¡Link copiado para Año Nuevo 2027! ⚡';
        setTimeout(() => {
          pinkSpan.textContent = origPink;
          gamerSpan.textContent = origGamer;
        }, 2200);
      } else {
        const orig = buttonEl.dataset.orig || buttonEl.textContent;
        buttonEl.dataset.orig = orig;
        buttonEl.textContent = '¡Link copiado!';
        setTimeout(() => {
          buttonEl.textContent = orig;
        }, 2200);
      }
    }
    showSkyToast('Link copiado. Compartilo para recibir regalos 2027 🎁');
  } catch {
    showSkyToast(`Compartí tu link: ${url}`);
  }
}

copyViralBtn.addEventListener('click', () => copyShareLinkToClipboard(copyViralBtn));
if (selfCopyLinkBtn) {
  selfCopyLinkBtn.addEventListener('click', () => copyShareLinkToClipboard(selfCopyLinkBtn));
}
if (giftAnotherFriendBtn) {
  giftAnotherFriendBtn.addEventListener('click', () => {
    forceGiftAnotherFriend = true;
    updateGiftPanelUI();
    if (giftRecipientInput) giftRecipientInput.focus();
  });
}

if (giftFab) {
  giftFab.addEventListener('click', () => {
    const willOpen = !visitorBar.classList.contains('open');
    if (willOpen) {
      forceGiftAnotherFriend = false;
      updateGiftPanelUI();
    }
    visitorBar.classList.toggle('open');
  });
}

if (toggleGiftPanelBtn) {
  toggleGiftPanelBtn.addEventListener('click', () => {
    visitorBar.classList.remove('open');
    forceGiftAnotherFriend = false;
  });
}

// ---------- Foto con Marco Dorado (Lazy-Load: NO consume red al iniciar en el celular) ----------
const frameOverlayImg = new Image();
let frameOverlayStarted = false;
function ensureFrameOverlayLoaded(onReady) {
  if (frameOverlayImg.complete && frameOverlayImg.naturalWidth > 0) {
    onReady();
    return;
  }
  frameOverlayImg.addEventListener('load', onReady, { once: true });
  if (!frameOverlayStarted) {
    frameOverlayStarted = true;
    frameOverlayImg.src = './frame-gold.png';
  }
}

const PINK_FRAME_URL = './frame-pink.jpg';
const GAMER_FRAME_URLS = ['./frame-mc.jpg', './frame-xp.jpg'];
let nextGamerFrameIdx = 0;

function pickCollageFrameUrl() {
  if (!isGamerMode) return PINK_FRAME_URL;
  const url = GAMER_FRAME_URLS[nextGamerFrameIdx % GAMER_FRAME_URLS.length];
  nextGamerFrameIdx++;
  return url;
}

function getCollageTargetInfo() {
  const skyTarget = (viewedSky && viewedSky.isOwner ? viewedSky : activeAccount) || viewedSky;
  return {
    userName: skyTarget && skyTarget.username ? skyTarget.username.toUpperCase() : 'MEOWL',
    auraLv: skyTarget ? getAuraLevel(skyTarget.aura) : 1,
    totalGifts: skyTarget ? (skyTarget.offeringsTotal ?? getIslandRockets().length) : getIslandRockets().length,
  };
}

function buildCollageCanvas(bgImg) {
  renderer.render(scene, camera);

  const outW = 1920;
  const outH = 1080;
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext('2d');

  // 1) Fondo collage base (rosa en Modo Corazón; Minecraft o XP en Modo Gamer)
  ctx.drawImage(bgImg, 0, 0, outW, outH);

  // 2) Posición del marco dorado centrada entre los stickers
  const frameW = 1220;
  const frameH = Math.round(frameW * (1466 / 2000)); // 894px
  const frameX = Math.round((outW - frameW) / 2); // 350
  const frameY = 38;

  // Coordenadas exactas de la apertura transparente de frame-gold.png rotado 90° horario
  const holeX = frameX + Math.round(frameW * 0.108);
  const holeY = frameY + Math.round(frameH * 0.151);
  const holeW = Math.round(frameW * 0.768);
  const holeH = Math.round(frameH * 0.694);
  const footerH = 108;
  const sceneH = holeH - footerH;

  // 3) Escena 3D de Meowl (extendida 6px bajo el borde para cero costuras)
  const pad = 6;
  const srcW = canvas.width || window.innerWidth;
  const srcH = canvas.height || window.innerHeight;
  const scale = Math.max((holeW + pad * 2) / srcW, (sceneH + pad * 2) / srcH);
  const drawW = srcW * scale;
  const drawH = srcH * scale;
  const drawX = holeX - pad + (holeW + pad * 2 - drawW) / 2;
  const drawY = holeY - pad + (sceneH + pad * 2 - drawH) / 2;

  ctx.save();
  ctx.beginPath();
  ctx.rect(holeX - pad, holeY - pad, holeW + pad * 2, sceneH + pad * 2);
  ctx.clip();
  ctx.drawImage(canvas, drawX, drawY, drawW, drawH);
  ctx.restore();

  // 4) Franja blanca inferior 100% dentro del área visible (textos negros con emojis)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(holeX - pad, holeY + sceneH, holeW + pad * 2, footerH + pad);

  const { userName, auraLv, totalGifts } = getCollageTargetInfo();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#111111';
  ctx.font = '800 34px Outfit, sans-serif';
  ctx.fillText(`MEOWL DE ${userName}`, holeX + holeW / 2, holeY + sceneH + 34);

  ctx.fillStyle = '#111111';
  ctx.font = '700 22px Outfit, sans-serif';
  ctx.fillText(
    `✨ Aura Nv.${auraLv}  •  💗 ${totalGifts} regalos  •  2026 → 2027`,
    holeX + holeW / 2,
    holeY + sceneH + 76
  );

  // 5) Marco dorado PNG transparente superpuesto
  if (frameOverlayImg.complete && frameOverlayImg.naturalWidth > 0) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;
    ctx.translate(frameX + frameW / 2, frameY + frameH / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(frameOverlayImg, -frameH / 2, -frameW / 2, frameH, frameW);
    ctx.restore();
  }

  // 6) Texto "FELIZ 2027" debajo del marco dorado
  ctx.save();
  ctx.font = '800 92px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillText('FELIZ 2027', outW / 2, frameY + frameH + 62);
  ctx.restore();

  return out;
}

function drawCollagePhoto(bgImg) {
  const { userName } = getCollageTargetInfo();
  const out = buildCollageCanvas(bgImg);
  const link = document.createElement('a');
  link.download = `meowl-aura-2027-${userName.toLowerCase()}.png`;
  link.href = out.toDataURL('image/png');
  link.click();
  showSkyToast('📷✨ Foto collage 2027 descargada.');
}

let previewReqId = 0;
function refreshSharePreviewImage() {
  const previewImg = document.getElementById('wa-preview-img');
  if (!previewImg) return;
  const reqId = ++previewReqId;
  const modeAtStart = isGamerMode;
  const frameUrl = pickCollageFrameUrl();
  const renderNow = () => {
    const img = new Image();
    img.onload = () => {
      if (reqId !== previewReqId || modeAtStart !== isGamerMode) return;
      const out = buildCollageCanvas(img);
      previewImg.src = out.toDataURL('image/jpeg', 0.85);
    };
    img.src = frameUrl;
  };
  ensureFrameOverlayLoaded(renderNow);
}

function drawFramedPhotoWithImg() {
  const frameUrl = pickCollageFrameUrl();
  const img = new Image();
  img.onload = () => drawCollagePhoto(img);
  img.src = frameUrl;
}

function takeFramedPhoto() {
  if (!viewedSky && !activeAccount) return;
  ensureFrameOverlayLoaded(drawFramedPhotoWithImg);
}

if (photoBtn) photoBtn.addEventListener('click', takeFramedPhoto);

// ---------- Slider de Vista Previa Local (Tecla P — NO altera la BD) ----------
function setGiftCountTo(targetCount) {
  const n = Math.max(0, Math.min(1000, parseInt(targetCount, 10) || 0));
  if (!debugPreviewRockets) {
    debugPreviewRockets = [];
  }
  while (debugPreviewRockets.length < n) {
    debugPreviewRockets.push(
      createRandomRocketData(
        `Vista previa #${debugPreviewRockets.length + 1}`,
        (debugPreviewRockets.length + 1) * 7919,
        `Meowl ${debugPreviewRockets.length + 1}`
      )
    );
  }
  if (debugPreviewRockets.length > n) {
    debugPreviewRockets.length = n;
  }
  if (debugGiftVal) debugGiftVal.textContent = String(n);
  if (debugGiftSlider) debugGiftSlider.value = String(n);
  syncOrbitingOfferings();
}

window.addEventListener('keydown', (e) => {
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.key === 'p' || e.key === 'P') {
    if (!canUseDebugGiftPanel() || !debugGiftPanel) return;
    const isOpen = debugGiftPanel.classList.toggle('open');
    debugGiftPanel.setAttribute('aria-hidden', String(!isOpen));
    if (isOpen) {
      const current = getIslandRockets().length;
      if (debugGiftSlider) debugGiftSlider.value = String(current);
      if (debugGiftVal) debugGiftVal.textContent = String(current);
    } else {
      debugPreviewRockets = null;
      syncOrbitingOfferings();
    }
  }
});

if (debugGiftSlider) {
  debugGiftSlider.addEventListener('input', (e) => {
    if (!canUseDebugGiftPanel()) return;
    setGiftCountTo(e.target.value);
  });
}

// ---------- Enviar Regalo (Sin cuenta necesaria; NO autoregalos; Destinatario requiere cuenta) ----------
if (giftForm) {
  giftForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setFeedback(giftFormFeedback, '');

    const recipientUsername = giftRecipientInput ? giftRecipientInput.value.trim() : '';
    const senderName = giftSenderInput ? giftSenderInput.value.trim() : '';
    const giftName = giftNameInput ? giftNameInput.value.trim() : '';
    const userMsg = giftMsgInput ? giftMsgInput.value.trim() : '';

    if (!recipientUsername) {
      setFeedback(giftFormFeedback, 'Escribí el usuario de la cuenta que va a recibir el regalo.');
      if (giftRecipientInput) giftRecipientInput.focus();
      return;
    }

    if (activeAccount && recipientUsername.toLowerCase() === activeAccount.username.toLowerCase()) {
      setFeedback(giftFormFeedback, '🚫 No podés dejarte autoregalos. Compartí tu link para que otros te regalen.');
      showSkyToast('🚫 No podés dejarte autoregalos.');
      return;
    }

    if (!giftName) {
      setFeedback(giftFormFeedback, 'Escribí el nombre del Meowl regalo para poder enviarlo.');
      if (giftNameInput) giftNameInput.focus();
      return;
    }

    if (!userMsg) {
      setFeedback(giftFormFeedback, 'Escribí una dedicatoria de Año Nuevo 2027.');
      if (giftMsgInput) giftMsgInput.focus();
      return;
    }

    if (sendOfferingBtn) sendOfferingBtn.disabled = true;
    const res = await window.RainbowAuth.sendGift({
      recipientUsername,
      giftName,
      message: userMsg,
      senderName: activeAccount ? undefined : senderName,
    });
    if (sendOfferingBtn) sendOfferingBtn.disabled = false;

    if (!res.ok) {
      const errMsg = res.data?.error || 'No se pudo enviar el regalo.';
      setFeedback(giftFormFeedback, errMsg, 'error');
      showSkyToast(errMsg);
      return;
    }

    const createdGift = res.data.gift;
    const recipientInfo = res.data.recipient;
    trackGiftEvent(recipientInfo.username);

    ensureAudio();
    playGiftSendSound();
    spawnSkyFirework(new THREE.Vector3((Math.random() - 0.5) * 6, 4.5, -1), createdGift.hue);
    spawnShockRing(createdGift.hue);

    if (giftNameInput) giftNameInput.value = '';
    if (giftMsgInput) giftMsgInput.value = '';
    setFeedback(giftFormFeedback, `🎁 ¡"${createdGift.giftName}" enviado a @${recipientInfo.username}!`, 'success');
    showSkyToast(`🎁✨ ¡"${createdGift.giftName}" dejado en el cielo de @${recipientInfo.username}!`);

    if (viewedSky && viewedSky.username.toLowerCase() === recipientInfo.username.toLowerCase()) {
      viewedSky.gifts.unshift(createdGift);
      viewedSky.aura = recipientInfo.aura;
      viewedSky.offeringsTotal = recipientInfo.offeringsTotal;
      debugPreviewRockets = null;
      syncOrbitingOfferings();
      updateMeowlHUD();
    } else {
      forceGiftAnotherFriend = false;
      await loadSkyByUsername(recipientInfo.username, { updateUrl: true });
    }
  });
}

createMineBtn.addEventListener('click', () => {
  openViralModal(activeAccount ? 'login' : 'register');
});

// ---------- Inicialización de Sesión + Cielo + Enlace ?reset=TOKEN ----------
async function initMeowlApp() {
  if (typeof window.RainbowAuth === 'undefined' || typeof window.CONFIG === 'undefined') {
    setTimeout(initMeowlApp, 80);
    return;
  }

  // Si viene desde un correo de recuperación (?reset=TOKEN), abrir modal en vista Restablecer
  if (pendingResetToken) {
    window.RainbowAuth.clearSession();
    activeAccount = null;
    updateMeowlHUD();
    setAuthTab('reset');
    viralModal.classList.add('open');

    const check = await window.RainbowAuth.validateResetToken(pendingResetToken);
    if (check.ok && check.data?.valid) {
      if (resetHelperCopy) {
        resetHelperCopy.textContent = `Elegí una nueva contraseña para @${check.data.username}.`;
      }
      if (resetSubmitBtn) resetSubmitBtn.disabled = false;
    } else {
      setFeedback(
        resetFeedback,
        check.data?.error || 'El enlace de recuperación es inválido o ya expiró. Pedí uno nuevo.'
      );
      if (resetSubmitBtn) resetSubmitBtn.disabled = true;
    }
    return;
  }

  const session = await window.RainbowAuth.verifySession();
  if (session.ok && session.user) {
    activeAccount = session.user;
  }

  if (visitedCode) {
    await loadSkyByUsername(visitedCode);
  } else if (activeAccount) {
    await loadOwnSky();
  } else {
    syncOrbitingOfferings();
    updateMeowlHUD();
  }
}

initMeowlApp();
applySkyMode();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  const pr = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  renderer.setPixelRatio(pr);
  particleMat.uniforms.uPixelRatio.value = pr;
  glowMat.uniforms.uPixelRatio.value = pr;
});

// ---------- Animation Loop ----------
const clock = new THREE.Clock();
const tmpPos = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Firing loop synced to lively slightly-random rhythm
  if (isFiring && meowlLoaded) {
    shotTimer -= dt;
    if (shotTimer <= 0) {
      fireShot(0.95 + Math.random() * 0.55);
      shotTimer = (0.16 + Math.random() * 0.18) / auraSpeedMultiplier;
    }
    // Ambient magical floating rainbow glitter around Meowl while spinning
    if (Math.random() < 0.45) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.6 + Math.random() * 2.8;
      spawnParticle({
        pos: new THREE.Vector3(Math.cos(a) * r, -0.5 + Math.random() * 4.5, Math.sin(a) * r),
        vel: new THREE.Vector3((Math.random() - 0.5) * 1.2, 1.2 + Math.random() * 2.2, (Math.random() - 0.5) * 1.2),
        hue: Math.random(),
        size: 0.55 + Math.random() * 0.7,
        life: 0.8 + Math.random() * 0.7,
        isComet: 0,
        gravity: 0.15,
      });
    }
  } else {
    // Gently return sky to medium celeste blue when idle
    targetSkyTop.lerp(baseSkyTop, dt * 1.4);
    targetSkyMid.lerp(baseSkyMid, dt * 1.4);
    targetSkyBot.lerp(baseSkyBot, dt * 1.4);
  }

  // Smoothly blend sky colors & reactive pulse uniforms
  currentSkyTop.lerp(targetSkyTop, Math.min(1, dt * 5.5));
  currentSkyMid.lerp(targetSkyMid, Math.min(1, dt * 5.5));
  currentSkyBot.lerp(targetSkyBot, Math.min(1, dt * 5.5));
  skyPulse = THREE.MathUtils.lerp(skyPulse, 0, Math.min(1, dt * 3.0));
  skyRaysStrength = THREE.MathUtils.lerp(skyRaysStrength, 0, Math.min(1, dt * 2.4));

  skyGlowMat.uniforms.uTime.value = elapsed;
  skyGlowMat.uniforms.uPulse.value = skyPulse;
  skyGlowMat.uniforms.uHueShift.value = skyHueShift;
  skyGlowMat.uniforms.uWaveFreq.value = skyWaveFreq;
  skyGlowMat.uniforms.uRays.value = skyRaysStrength;
  skyGlowMat.uniforms.uRingsFreq.value = skyRingsFreq;

  // Drift clouds peacefully across the sky
  for (const cl of clouds) {
    cl.mesh.position.x = cl.baseX + Math.sin(elapsed * cl.speed * 0.4 + cl.phase) * 2.4;
    cl.mesh.position.y = cl.baseY + Math.sin(elapsed * 0.8 + cl.phase) * 0.35;
  }

  // Advance 360° spherical sky waves (fast sweep, zero allocations!)
  for (let i = 0; i < MAX_WAVES; i++) {
    if (waveProgress[i] <= 1.25) {
      waveProgress[i] += dt * 1.45 * auraSpeedMultiplier;
    }
  }

  // Modo loco cada 100 disparos!
  const inCrazyMode = Date.now() < crazyModeUntil;
  if (inCrazyMode) {
    skyPulse = 1.0;
    skyHueShift = (skyHueShift + dt * 1.8) % 1;
    danceMove = 3; // Tornado Turbo!
    shakeAmount = Math.max(shakeAmount, 0.14);
    if (Math.random() < 0.14) {
      spawnSkyFirework(
        new THREE.Vector3((Math.random() - 0.5) * 16, 4 + Math.random() * 7, (Math.random() - 0.5) * 10),
        Math.random()
      );
    }
  }

  // Animar shader 2026 tachado + 2027 -> se juntan en 67 en lo alto del cielo
  if (sixtySevenTimer > 0) {
    sixtySevenTimer -= dt;
    const prog67 = 1 - Math.max(0, sixtySevenTimer / 5.0);
    sixtySevenShaderMat.uniforms.uTime.value = elapsed * auraSpeedMultiplier;
    sixtySevenShaderMat.uniforms.uProg.value = prog67;
    const sc = 0.9 + Math.sin(prog67 * Math.PI) * 0.35;
    sixtySevenMesh.scale.setScalar(sc);
    sixtySevenMesh.position.y = 13.5 + Math.sin(elapsed * 3.0) * 0.5;
    sixtySevenMesh.rotation.y = Math.sin(elapsed * 1.4) * 0.16;

    // Al aparecer el 67, empiezan a caer Meowls del cielo bailando!
    if (!fallingSpawnedForEvent && prog67 >= 0.72) {
      fallingSpawnedForEvent = true;
      triggerFallingMeowls();
    }
    if (sixtySevenTimer <= 0) sixtySevenMesh.visible = false;
  }

  // Animar lluvia de Meowls cayendo y bailando hasta desaparecer
  for (const fm of fallingMeowls) {
    if (!fm.active) continue;
    fm.life += dt;
    const t = fm.life / fm.maxLife;
    if (t >= 1 || fm.mesh.position.y < -8) {
      fm.active = false;
      fm.mesh.visible = false;
      continue;
    }
    fm.mesh.position.y -= fm.vy * dt;
    fm.mesh.position.x += (fm.vx + Math.sin(elapsed * 3.5 + fm.phase) * 0.9) * dt;
    // Bailecito alegre mientras caen
    fm.mesh.rotation.y += dt * 4.5;
    fm.mesh.rotation.z = Math.sin(elapsed * 8.0 + fm.phase) * 0.32;
    const fadeScale = t > 0.75 ? Math.max(0.01, (1 - t) / 0.25) : 1;
    fm.mesh.scale.setScalar(fm.baseScale * fadeScale);
  }

  // Meowl 360° Spin & Multi-Move Dance Choreography!
  danceBeat = THREE.MathUtils.lerp(danceBeat, 0, Math.min(1, dt * 6.5));
  turboSpin = THREE.MathUtils.lerp(turboSpin, 0, Math.min(1, dt * 2.5));
  const targetSpin = isFiring ? 3.4 + turboSpin : 0.25 + turboSpin;
  spinSpeed = THREE.MathUtils.lerp(spinSpeed, targetSpin, Math.min(1, dt * 3.5));

  if (isFiring || turboSpin > 0.1) {
    danceTimer += dt;
    if (danceTimer > 3.2) {
      danceTimer = 0;
      danceMove = (danceMove + 1 + Math.floor(Math.random() * 2)) % 5;
    }

    if (danceMove === 0) {
      // Paso 1: Giro 360° clásico + salto rítmico
      meowlSpinGroup.rotation.y += spinSpeed * dt;
      meowlRig.position.x = THREE.MathUtils.lerp(meowlRig.position.x, 0, dt * 6);
      meowlRig.position.y = Math.abs(Math.sin(elapsed * 7.2)) * 0.65 + danceBeat * 0.85;
      meowlRig.rotation.z = beatSide * danceBeat * 0.2 + Math.sin(elapsed * 6.0) * 0.08;
      meowlRig.rotation.x = Math.cos(elapsed * 6.5) * 0.07;
    } else if (danceMove === 1) {
      // Paso 2: Salto Zig-Zag lateral con medio giro
      meowlSpinGroup.rotation.y += (spinSpeed * 1.15) * dt;
      meowlRig.position.x = Math.sin(elapsed * 5.2) * 1.15;
      meowlRig.position.y = Math.abs(Math.sin(elapsed * 10.4)) * 0.85 + danceBeat * 0.6;
      meowlRig.rotation.z = -Math.cos(elapsed * 5.2) * 0.26;
      meowlRig.rotation.x = Math.sin(elapsed * 10.4) * 0.1;
    } else if (danceMove === 2) {
      // Paso 3: Bamboleo Disco con swing
      meowlSpinGroup.rotation.y = Math.sin(elapsed * 4.2) * 1.1;
      meowlRig.position.x = Math.sin(elapsed * 4.2) * 0.55;
      meowlRig.position.y = Math.abs(Math.sin(elapsed * 8.4)) * 0.45 + danceBeat * 0.7;
      meowlRig.rotation.z = Math.sin(elapsed * 8.4) * 0.24;
      meowlRig.rotation.x = Math.cos(elapsed * 4.2) * 0.16;
    } else if (danceMove === 3) {
      // Paso 4: Tornado Turbo en el aire
      meowlSpinGroup.rotation.y += (spinSpeed * 2.25) * dt;
      meowlRig.position.x = Math.cos(elapsed * 6.0) * 0.45;
      meowlRig.position.y = 0.75 + Math.sin(elapsed * 6.0) * 0.35 + danceBeat * 0.75;
      meowlRig.rotation.z = Math.sin(elapsed * 9.0) * 0.16;
      meowlRig.rotation.x = 0.12;
    } else {
      // Paso 5: Wave / Péndulo en figura 8
      meowlSpinGroup.rotation.y += spinSpeed * 0.85 * dt;
      meowlRig.position.x = Math.sin(elapsed * 3.8) * 0.95;
      meowlRig.position.y = 0.3 + Math.sin(elapsed * 7.6) * 0.55 + danceBeat * 0.5;
      meowlRig.rotation.z = Math.sin(elapsed * 3.8) * 0.28;
      meowlRig.rotation.x = Math.sin(elapsed * 7.6) * 0.18;
    }

    const squash = 1 + danceBeat * 0.11;
    const stretch = 1 - danceBeat * 0.055;
    meowlRig.scale.set(stretch, squash, stretch);
  } else {
    // Cute gentle idle sway looking toward the user
    meowlSpinGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.18;
    meowlRig.position.x = THREE.MathUtils.lerp(meowlRig.position.x, 0, dt * 4);
    meowlRig.position.y = Math.sin(elapsed * 1.8) * 0.18;
    meowlRig.rotation.z = Math.sin(elapsed * 1.2) * 0.04;
    meowlRig.rotation.x = 0;
    meowlRig.scale.set(1, 1, 1);
  }

  // Animar hasta 50 Mini Meowls chikitos con cohete accesorio disparando cuetes infinitos al cielo!
  offerings3DGroup.rotation.y = elapsed * (isFiring ? 1.4 : 0.35);
  const fireRateMult = isFiring ? 2.2 : 1.0;

  // Los Meowls con Aura de colores brillan muchísimo más en Modo Loco!
  const auraBoost = inCrazyMode ? 1.85 : 0.95;
  for (let i = 0; i < variationMats.length; i++) {
    variationMats[i].meowlAura.emissiveIntensity = auraBoost;
  }

  for (let i = 0; i < miniMeowlPool.length; i++) {
    const slot = miniMeowlPool[i];
    if (!slot.active || !slot.meowlNode) continue;

    slot.wrap.position.y = slot.baseY + Math.abs(Math.sin(elapsed * 5.2 + slot.phase)) * 0.42;
    slot.wrap.rotation.y = elapsed * 1.8 + slot.phase;

    // Aura de colores emanando SOLO de los primeros 10 Meowls para optimizar GPU
    if (i < 10 && slot.hasColorAura) {
      slot.auraTick -= dt * (inCrazyMode ? 3.2 : 1.0);
      if (slot.auraTick <= 0) {
        slot.auraTick = 0.28 + Math.random() * 0.25;
        slot.wrap.getWorldPosition(tmpPos);
        spawnGlow({
          pos: tmpPos,
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.8 + Math.random() * 0.8, (Math.random() - 0.5) * 0.6),
          hue: (variationMats[slot.varIdx % 20].hue + Math.random() * 0.25) % 1,
          size: inCrazyMode ? 2.6 : 1.7,
          life: 0.65,
        });
      }
    }

    slot.fireTimer -= dt * fireRateMult;
    if (slot.fireTimer <= 0) {
      slot.fireTimer = 1.4 + Math.random() * 1.8;
      launchInfiniteRocketFrom(slot);
    }
  }

  // Animar imágenes/GIFs de Meowls volando dentro del espacio 3D
  for (let i = 0; i < spaceGifSprites.length; i++) {
    const sg = spaceGifSprites[i];
    const a = sg.angle + elapsed * sg.speed;
    sg.sprite.position.x = Math.cos(a) * sg.radius;
    sg.sprite.position.z = Math.sin(a) * sg.radius;
    sg.sprite.position.y = sg.baseY + Math.sin(elapsed * 1.4 + sg.phase) * sg.bobAmp;
  }

  // Animar corazones de Meowl y estrellas pasteles orbitando y flotando
  skyMeowlPoints.rotation.y = elapsed * 0.14;
  skyMeowlPoints.position.y = Math.sin(elapsed * 0.9) * 0.65;
  skyStarPoints.rotation.y = elapsed * 0.22;
  skyStarPoints.position.y = Math.sin(elapsed * 1.3 + 2.6) * 0.7;

  // Animar los 35 cuetes infinitos volando hacia el cielo y explotando con efectos distintos!
  for (let i = 0; i < MAX_FLYING_ROCKETS; i++) {
    const fr = flyingRocketPool[i];
    if (!fr.active) continue;
    fr.life += dt;
    fr.mesh.position.y += fr.vy * dt;
    fr.mesh.position.x += fr.vx * dt;
    fr.mesh.position.z += fr.vz * dt;
    fr.mesh.rotation.y += dt * 7.5;
    if (fr.life >= fr.maxLife) {
      fr.active = false;
      fr.mesh.visible = false;
      const v = MEOWL_VARIATIONS[fr.varIdx % 20];
      triggerSurpriseExplosion(fr.mesh.position.clone(), v);
    }
  }

  // Embellecer mundo, estrellas, capa de hasta 1.000 Meowls y aura según popularidad
  const totalOff = viewedSky ? (viewedSky.offeringsTotal || 0) : 0;
  const tier = getMagicTier(totalOff);
  skyMeowlPoints.rotation.y = elapsed * (isFiring ? 0.35 : 0.14);
  starField.material.size = 0.72 + (tier.level - 1) * 0.16;
  meowlAuraLight.intensity = 0.4 + tier.level * 0.55 + Math.sin(elapsed * 2.5) * 0.18;
  meowlAuraLight.color.setHSL((elapsed * 0.14) % 1, 0.95, 0.65);

  starField.rotation.y = elapsed * 0.009;

  // Gun is attached as an accessory of Meowl — add subtle playful wiggle relative to Meowl
  gunRig.position.y = 0.25 + danceBeat * 0.12;

  // Recoil recovery
  recoilOffset = THREE.MathUtils.lerp(recoilOffset, 0, Math.min(1, dt * 11));
  recoilPitch = THREE.MathUtils.lerp(recoilPitch, 0, Math.min(1, dt * 10));
  gunRecoilGroup.position.set(-recoilOffset * 0.5, -recoilOffset * 0.85, 0);
  gunRecoilGroup.rotation.z = recoilPitch;

  // Keep muzzle flash pinned right onto the spinning gun's real barrel tip!
  if (gunLoaded && muzzleFlashStrength > 0.02) {
    updateMuzzleTransform();
    muzzleFlashSprite.position.copy(worldMuzzlePos);
    muzzleLight.position.copy(worldMuzzlePos);
  }

  // Dynamic FOV beat pulse & tiny energetic camera shake
  const nextFov = BASE_FOV - danceBeat * 1.8 - skyPulse * 1.2;
  if (Math.abs(camera.fov - nextFov) > 0.01) {
    camera.fov = nextFov;
    camera.updateProjectionMatrix();
  }
  shakeAmount = THREE.MathUtils.lerp(shakeAmount, 0, Math.min(1, dt * 9));

  // Muzzle flash & dynamic rainbow point light
  muzzleFlashStrength = Math.max(0, muzzleFlashStrength - dt * 6.0);
  muzzleFlashMat.opacity = activeAccessory === 'gun' ? muzzleFlashStrength : 0;
  const flashScale = 1.6 + (1.0 - muzzleFlashStrength) * 2.2;
  muzzleFlashSprite.scale.set(flashScale, flashScale, 1);
  muzzleLight.intensity = muzzleFlashStrength * 7.0;

  // Update main rainbow sparkles
  let particlesDirty = false;
  for (let i = 0; i < MAX_PARTICLES; i++) {
    if (pAlphas[i] <= 0.001) continue;
    particlesDirty = true;

    pLife[i] += dt;
    const t = pLife[i] / pMaxLife[i];
    if (t >= 1) {
      if (pIsComet[i] === 1) {
        tmpPos.set(pPositions[i * 3], pPositions[i * 3 + 1], pPositions[i * 3 + 2]);
        spawnSkyFirework(tmpPos, pHue[i]);
      }
      pAlphas[i] = 0;
      pSizes[i] = 0;
      continue;
    }

    pVel[i * 3 + 1] -= pGravity[i] * dt;
    pVel[i * 3] *= 1 - dt * 0.45;
    pVel[i * 3 + 2] *= 1 - dt * 0.45;

    pPositions[i * 3] += pVel[i * 3] * dt;
    pPositions[i * 3 + 1] += pVel[i * 3 + 1] * dt;
    pPositions[i * 3 + 2] += pVel[i * 3 + 2] * dt;

    if (pIsComet[i] === 1 && Math.random() < 0.44) {
      tmpPos.set(pPositions[i * 3], pPositions[i * 3 + 1], pPositions[i * 3 + 2]);
      spawnParticle({
        pos: tmpPos,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 1.4,
          (Math.random() - 0.5) * 1.4,
          (Math.random() - 0.5) * 1.4
        ),
        hue: (pHue[i] + Math.random() * 0.16) % 1,
        size: 0.48 + Math.random() * 0.44,
        life: 0.4 + Math.random() * 0.25,
        isComet: 0,
        gravity: 0.85,
      });
    }

    const twinkle = 0.72 + 0.28 * Math.sin(elapsed * pTwinkle[i] + i);
    pAlphas[i] = (1 - t * t) * twinkle;
    pSizes[i] = pBaseSize[i] * (pIsComet[i] ? 1.0 - t * 0.18 : 1.0 - t * 0.48) * (0.88 + 0.22 * twinkle);

    const shiftedHue = (pHue[i] + t * 0.2) % 1;
    tmpColor.setHSL(shiftedHue, 1.0, 0.54);
    pColors[i * 3] = tmpColor.r;
    pColors[i * 3 + 1] = tmpColor.g;
    pColors[i * 3 + 2] = tmpColor.b;
  }

  if (particlesDirty) {
    particleGeo.attributes.position.needsUpdate = true;
    particleGeo.attributes.color.needsUpdate = true;
    particleGeo.attributes.aSize.needsUpdate = true;
    particleGeo.attributes.aAlpha.needsUpdate = true;
  }

  // Update soft rainbow trail puffs
  let glowsDirty = false;
  for (let i = 0; i < MAX_GLOWS; i++) {
    if (gAlphas[i] <= 0.001) continue;
    glowsDirty = true;
    gLife[i] += dt;
    const t = gLife[i] / gMaxLife[i];
    if (t >= 1) {
      gAlphas[i] = 0;
      gSizes[i] = 0;
      continue;
    }
    gPositions[i * 3] += gVel[i * 3] * dt;
    gPositions[i * 3 + 1] += gVel[i * 3 + 1] * dt;
    gPositions[i * 3 + 2] += gVel[i * 3 + 2] * dt;
    gAlphas[i] = (1 - t) * 0.36;
    gSizes[i] = gBaseSize[i] * (1 + t * 1.15);
  }

  if (glowsDirty) {
    glowGeo.attributes.position.needsUpdate = true;
    glowGeo.attributes.aSize.needsUpdate = true;
    glowGeo.attributes.aAlpha.needsUpdate = true;
  }

  controls.update();

  if (shakeAmount > 0.002) {
    const savedX = camera.position.x;
    const savedY = camera.position.y;
    camera.position.x += (Math.random() - 0.5) * shakeAmount;
    camera.position.y += (Math.random() - 0.5) * shakeAmount;
    renderer.render(scene, camera);
    camera.position.x = savedX;
    camera.position.y = savedY;
  } else {
    renderer.render(scene, camera);
  }
}

animate();
