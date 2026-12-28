import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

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
const giftBtn = document.getElementById('gift-btn');
const giftModal = document.getElementById('gift-modal');
const closeGiftModal = document.getElementById('close-gift-modal');
const accountSlugInput = document.getElementById('account-slug');
const shareLinkBox = document.getElementById('share-link-box');
const copyLinkBtn = document.getElementById('copy-link-btn');
const auraValueEl = document.getElementById('aura-value');
const shotsValueEl = document.getElementById('shots-value');
const meowlsValueEl = document.getElementById('meowls-value');
const shrekPillEl = document.getElementById('shrek-pill');
const shrekTimerLabelEl = document.getElementById('shrek-timer-label');
const eventToastEl = document.getElementById('event-toast');
const visitorGiftBar = document.getElementById('visitor-gift-bar');
const visitorOwnerLabel = document.getElementById('visitor-owner-label');
const statInvitesEl = document.getElementById('stat-invites');
const statLimitEl = document.getElementById('stat-limit');
const statMeowlsEl = document.getElementById('stat-meowls');
const statShrekEl = document.getElementById('stat-shrek');

// ---------- Viral Account, Aura & Gifts State ----------
const VIRAL_KEY = 'rainbow_gun_aura_v1';
function loadViralState() {
  try {
    return JSON.parse(localStorage.getItem(VIRAL_KEY) || '{}');
  } catch {
    return {};
  }
}
const savedViral = loadViralState();
const urlParams = new URLSearchParams(window.location.search);
const visitedSlug = (urlParams.get('u') || '').toLowerCase().replace(/[^a-z0-9-_]/g, '').slice(0, 20);
const incomingGift = urlParams.get('gift');

const viralState = {
  slug: savedViral.slug || `meowl-${Math.floor(1000 + Math.random() * 8999)}`,
  aura: Number(savedViral.aura) || 0,
  invites: Number(savedViral.invites) || 0,
  maxShots: Number(savedViral.maxShots) || 25,
  shotsLeft: Number.isFinite(savedViral.shotsLeft) ? savedViral.shotsLeft : 25,
  meowlCount: Number(savedViral.meowlCount) || 1,
  shrekUntil: Number(savedViral.shrekUntil) || 0,
};

function isShrekActive() {
  return Date.now() < viralState.shrekUntil;
}

function activateShrekOneMinute() {
  viralState.shrekUntil = Date.now() + 60000;
  shrekRig.visible = true;
}

function saveViralState() {
  try {
    localStorage.setItem(VIRAL_KEY, JSON.stringify(viralState));
  } catch {
    // ignore storage errors
  }
}

let toastTimer = null;
function showEventToast(msg) {
  eventToastEl.textContent = msg;
  eventToastEl.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => eventToastEl.classList.remove('visible'), 3400);
}

function updateViralHUD() {
  const shrekOn = isShrekActive();
  auraValueEl.textContent = viralState.aura.toLocaleString('es-AR');
  shotsValueEl.textContent = `${viralState.shotsLeft} / ${viralState.maxShots}`;
  meowlsValueEl.textContent = `x${viralState.meowlCount}${shrekOn ? ' · x100' : ''}`;
  shrekPillEl.style.display = shrekOn ? 'flex' : 'none';
  if (shrekOn && shrekTimerLabelEl) {
    const secs = Math.max(0, Math.ceil((viralState.shrekUntil - Date.now()) / 1000));
    shrekTimerLabelEl.textContent = `🕺 Shrek x100 (${secs}s)`;
  }
  statInvitesEl.textContent = String(viralState.invites);
  statLimitEl.textContent = String(viralState.maxShots);
  statMeowlsEl.textContent = String(viralState.meowlCount);
  statShrekEl.textContent = shrekOn ? '¡ACTIVO x100!' : 'Drop 1 en 67 o regalo';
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

// ---------- Renderer & Scene ----------
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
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
controls.maxDistance = 30.0;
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

  const mat = new THREE.PointsMaterial({
    size: 0.52,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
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

// ---------- Rainbow Sparkle Particle Pool (Optimized for smooth 60 FPS!) ----------
const MAX_PARTICLES = 850;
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

// Clones RAROS de Meowl que se multiplican por regalos/eventos (¡a más Meowls, más Aura!)
const meowlClonesGroup = new THREE.Group();
scene.add(meowlClonesGroup);
let meowlTemplateModel = null;
const RARE_MEOWL_COLORS = ['#ffd700', '#00f5d4', '#ff5ec4', '#a855f7', '#00f5a0'];

function syncMeowlClones() {
  if (!meowlTemplateModel) return;
  while (meowlClonesGroup.children.length > 0) {
    meowlClonesGroup.remove(meowlClonesGroup.children[0]);
  }
  const visibleClones = Math.min(7, Math.max(0, viralState.meowlCount - 1));
  for (let i = 0; i < visibleClones; i++) {
    const clone = meowlTemplateModel.clone();
    const rareColor = new THREE.Color(RARE_MEOWL_COLORS[i % RARE_MEOWL_COLORS.length]);
    const isRainbow = i % 3 === 2;
    clone.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = child.material.clone();
        child.material.color.lerp(rareColor, 0.55);
        child.material.emissive = rareColor.clone();
        child.material.emissiveIntensity = 0.42;
        if (i % 3 === 0) child.material.metalness = 0.75;
      }
    });
    const angle = (i / Math.max(1, visibleClones)) * Math.PI * 2;
    const radius = 3.3 + (i % 2) * 0.85;
    clone.scale.multiplyScalar(0.5);
    clone.position.set(Math.cos(angle) * radius, -0.35 + (i % 2) * 0.6, Math.sin(angle) * radius);
    clone.userData.baseY = clone.position.y;
    clone.userData.phase = i * 1.1;
    clone.userData.isRainbow = isRainbow;
    meowlClonesGroup.add(clone);
  }
}

// Ítems 3D de Fiesta flotantes (bolas disco, estrellas neón, anillos festivos)
const partyItemsGroup = new THREE.Group();
scene.add(partyItemsGroup);
const partyItems = [];
const partyGeos = [
  new THREE.IcosahedronGeometry(0.42, 0),
  new THREE.OctahedronGeometry(0.45, 0),
  new THREE.TorusGeometry(0.38, 0.12, 8, 16),
];
for (let i = 0; i < 10; i++) {
  const hue = i / 10;
  const col = new THREE.Color().setHSL(hue, 0.95, 0.62);
  const mat = new THREE.MeshStandardMaterial({
    color: col,
    emissive: col,
    emissiveIntensity: 0.55,
    metalness: 0.7,
    roughness: 0.25,
  });
  const mesh = new THREE.Mesh(partyGeos[i % partyGeos.length], mat);
  const ang = (i / 10) * Math.PI * 2;
  const rad = 5.2 + (i % 3) * 1.4;
  mesh.position.set(Math.cos(ang) * rad, 1.5 + (i % 4) * 0.85, Math.sin(ang) * rad - 1.5);
  mesh.visible = false;
  partyItemsGroup.add(mesh);
  partyItems.push({ mesh, baseY: mesh.position.y, phase: i * 0.7, hue });
}
let partyActiveUntil = 0;

// Ítem Raro: Shrek Bailando (1 minuto = Aura x100)
const shrekRig = new THREE.Group();
shrekRig.position.set(-2.9, -0.45, 0.5);
shrekRig.visible = isShrekActive();
scene.add(shrekRig);
let shrekMixer = null;

// Walther P88 is attached as an ACCESSORY of Meowl so it spins, jumps & dances WITH Meowl!
const gunRig = new THREE.Group();
gunRig.position.set(1.75, 0.25, 0.85);
gunRig.rotation.y = 0.22; // angled slightly outward for heroic silhouette
meowlSpinGroup.add(gunRig);

const gunRecoilGroup = new THREE.Group();
gunRig.add(gunRecoilGroup);

const muzzleAnchor = new THREE.Object3D();
const muzzleDirAnchor = new THREE.Object3D();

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

// ---------- Dual Model Loading Progress ----------
const loadProgress = { meowl: 0, gun: 0 };
let meowlLoaded = false;
let gunLoaded = false;

function updateLoadingUI() {
  const total = Math.round((loadProgress.meowl * 0.68 + loadProgress.gun * 0.32) * 100);
  loadingBar.style.width = `${Math.min(100, total)}%`;
  loadingPercent.textContent = `${Math.min(100, total)}%`;

  if (meowlLoaded && gunLoaded) {
    startBtn.disabled = false;
    if (burstBtn) burstBtn.disabled = false;
    loadingBar.style.width = '100%';
    loadingPercent.textContent = '100%';
    setTimeout(() => {
      loadingOverlay.classList.add('hidden');
    }, 280);
  }
}

const loader = new GLTFLoader();

// Load Meowl (center hero)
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

    meowlTemplateModel = model;
    meowlSpinGroup.add(model);
    syncMeowlClones();
    meowlLoaded = true;
    loadProgress.meowl = 1;
    updateLoadingUI();
  },
  (xhr) => {
    if (xhr.lengthComputable && xhr.total > 0) {
      loadProgress.meowl = Math.min(0.99, xhr.loaded / xhr.total);
    } else {
      loadProgress.meowl = 0.5;
    }
    updateLoadingUI();
  },
  (err) => {
    console.error('Error cargando meowl.glb:', err);
    loadingPercent.textContent = 'Error al cargar meowl.glb';
  }
);

// Load Walther P88 (companion rainbow shooter)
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
    loadProgress.gun = 1;
    updateLoadingUI();
  },
  (xhr) => {
    if (xhr.lengthComputable && xhr.total > 0) {
      loadProgress.gun = Math.min(0.99, xhr.loaded / xhr.total);
    } else {
      loadProgress.gun = 0.5;
    }
    updateLoadingUI();
  },
  (err) => {
    console.error('Error cargando walther_p88_gun.glb:', err);
    loadingPercent.textContent = 'Error al cargar walther_p88_gun.glb';
  }
);

// Load Rare Item: Dancing Shrek (wooo_bailes_sherk.glb)
loader.load(
  './wooo_bailes_sherk.glb',
  (gltf) => {
    const shrek = gltf.scene;
    const box = new THREE.Box3().setFromObject(shrek);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetScale = 2.0 / maxDim;
    shrek.scale.setScalar(targetScale);
    shrek.position.copy(center).multiplyScalar(-targetScale);
    shrekRig.add(shrek);

    if (gltf.animations && gltf.animations.length > 0) {
      shrekMixer = new THREE.AnimationMixer(shrek);
      shrekMixer.clipAction(gltf.animations[0]).play();
    }
  },
  undefined,
  (err) => console.warn('No se pudo cargar wooo_bailes_sherk.glb:', err)
);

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

// ---------- Fire Rainbow Volley + Dance Beat + Sky Alteration ----------
function fireShot(multiplier = 1) {
  if (!gunLoaded) return;
  if (viralState.shotsLeft <= 0) {
    isFiring = false;
    startBtn.classList.remove('active');
    startLabel.textContent = 'FARMEAR AURA';
    showEventToast('⚡ ¡Sin ráfagas! Invitá un amigo (🎁) para expandir tu límite');
    return;
  }

  viralState.shotsLeft -= 1;
  updateMuzzleTransform();

  shotCount++;
  partyActiveUntil = Date.now() + 9000;
  const shrekMult = isShrekActive() ? 100 : 1;
  const auraGain = Math.round(500 * viralState.meowlCount * shrekMult * (multiplier > 1 ? 1.5 : 1));
  viralState.aura += auraGain;

  // Eventos según la cantidad de ráfagas
  if (shotCount % 50 === 0) {
    viralState.shotsLeft = Math.min(viralState.maxShots, viralState.shotsLeft + 15);
    turboSpin = 8.0;
    showEventToast('🪩 ¡MODO DISCO CÓSMICO (50 ráfagas)! +15 ráfagas e ítems de fiesta');
  } else if (shotCount % 30 === 0) {
    for (let k = 0; k < 4; k++) {
      spawnSkyFirework(
        new THREE.Vector3((Math.random() - 0.5) * 14, 5 + Math.random() * 6, (Math.random() - 0.5) * 10),
        Math.random()
      );
    }
    showEventToast('🎆 ¡EVENTO LLUVIA DE COMETAS (30 ráfagas)!');
  } else if (shotCount % 15 === 0) {
    turboSpin = Math.min(8.5, turboSpin + 5.5);
    showEventToast('🌈 ¡EVENTO FIEBRE ARCOÍRIS (15 ráfagas)!');
  }

  // Drops raros al farmear aura
  if (!isShrekActive() && Math.random() < 1 / 67) {
    activateShrekOneMinute();
    showEventToast('🕺 ¡SHREK BAILANDO POR 1 MINUTO! AURA x100 ACTIVADO');
  } else if (viralState.meowlCount < 12 && Math.random() < 1 / 32) {
    viralState.meowlCount += 1;
    syncMeowlClones();
    showEventToast(`✨ ¡MEOWL RARO DESBLOQUEADO! Ahora tenés x${viralState.meowlCount} Meowls`);
  }

  saveViralState();
  updateViralHUD();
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
  if (!(meowlLoaded && gunLoaded)) return;
  if (!isFiring && viralState.shotsLeft <= 0) {
    showEventToast('⚡ Esperando recarga o invitá un amigo (🎁) para +15 límite');
    return;
  }
  isFiring = !isFiring;
  startBtn.classList.toggle('active', isFiring);
  startLabel.textContent = isFiring ? 'PARAR' : '✨ FARMEAR AURA ✨';
  if (isFiring) {
    ensureAudio();
    shotTimer = 0;
    fireShot(1.8);
  }
});

// Recarga automática de ráfagas y cronómetro de Shrek
setInterval(() => {
  if (viralState.shotsLeft < viralState.maxShots) {
    viralState.shotsLeft += 1;
    saveViralState();
    updateViralHUD();
  }
}, 2200);
setInterval(() => {
  if (isShrekActive()) updateViralHUD();
}, 1000);

// Modal Cuenta Viral & Regalos
function refreshShareLink() {
  const clean = (accountSlugInput.value || viralState.slug)
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '')
    .slice(0, 20);
  if (clean) {
    viralState.slug = clean;
    saveViralState();
  }
  const url = `${window.location.origin}${window.location.pathname}?u=${viralState.slug}`;
  shareLinkBox.textContent = url;
  updateViralHUD();
  return url;
}

giftBtn.addEventListener('click', () => {
  accountSlugInput.value = viralState.slug;
  refreshShareLink();
  giftModal.classList.add('open');
});

closeGiftModal.addEventListener('click', () => giftModal.classList.remove('open'));
giftModal.addEventListener('click', (e) => {
  if (e.target === giftModal) giftModal.classList.remove('open');
});

accountSlugInput.addEventListener('input', refreshShareLink);

copyLinkBtn.addEventListener('click', async () => {
  const url = refreshShareLink();
  try {
    await navigator.clipboard.writeText(url);
    copyLinkBtn.textContent = '✅ ¡Link copiado! Compartilo';
    setTimeout(() => (copyLinkBtn.textContent = '🔗 Copiar mi Link'), 1800);
  } catch {
    copyLinkBtn.textContent = 'Link listo arriba 👆';
  }
});

// Procesar regalo entrante (?gift=meowl|limit|sherk) o visita (?u=apodo)
if (incomingGift) {
  if (incomingGift === 'meowl') {
    viralState.meowlCount += 1;
    syncMeowlClones();
    showEventToast('🎁 ¡Recibiste un regalo: +1 Meowl multiplicado!');
  } else if (incomingGift === 'limit') {
    viralState.invites += 1;
    viralState.maxShots += 15;
    viralState.shotsLeft = viralState.maxShots;
    showEventToast('🎁 ¡Recibiste un regalo: +15 límite de ráfagas!');
  } else if (incomingGift === 'sherk') {
    activateShrekOneMinute();
    showEventToast('🎁 ¡Regalo épico: Shrek Bailando 1 min (AURA x100)!');
  }
  saveViralState();
}

if (visitedSlug && visitedSlug !== viralState.slug) {
  visitorOwnerLabel.textContent = `Cielo de ${visitedSlug}`;
  visitorGiftBar.style.display = 'flex';
  visitorGiftBar.querySelectorAll('[data-send-gift]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const giftType = btn.dataset.sendGift;
      const giftUrl = `${window.location.origin}${window.location.pathname}?u=${visitedSlug}&gift=${giftType}`;
      // También premiar al visitante con +15 límite por participar
      viralState.invites += 1;
      viralState.maxShots += 15;
      viralState.shotsLeft = viralState.maxShots;
      saveViralState();
      updateViralHUD();
      try {
        await navigator.clipboard.writeText(giftUrl);
        showEventToast(`🎁 ¡Regalo listo para ${visitedSlug}! Link de regalo copiado y +15 límite para vos`);
      } catch {
        showEventToast(`🎁 ¡Regalo enviado a ${visitedSlug}! +15 límite para vos`);
      }
      visitorGiftBar.style.display = 'none';
    });
  });
}

updateViralHUD();

if (burstBtn) {
  burstBtn.addEventListener('click', () => {
    if (!(meowlLoaded && gunLoaded)) return;
    ensureAudio();
    fireShot(2.5);
  });
}

soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  if (soundEnabled) ensureAudio();
  soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
});

themeBtn.addEventListener('click', () => {
  isNightMode = !isNightMode;
  applySkyMode();
});

applySkyMode();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  const pr = Math.min(window.devicePixelRatio, 1.5);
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
  if (isFiring && gunLoaded) {
    shotTimer -= dt;
    if (shotTimer <= 0) {
      fireShot(0.95 + Math.random() * 0.55);
      shotTimer = 0.16 + Math.random() * 0.18;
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
      waveProgress[i] += dt * 1.45;
    }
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

  starField.rotation.y = elapsed * 0.009;

  // Animar clones RAROS de Meowl bailando en órbita
  if (meowlClonesGroup.children.length > 0) {
    meowlClonesGroup.rotation.y = elapsed * (isFiring ? 1.4 : 0.35);
    for (const clone of meowlClonesGroup.children) {
      clone.position.y = clone.userData.baseY + Math.abs(Math.sin(elapsed * 6.5 + clone.userData.phase)) * 0.55;
      clone.rotation.y = elapsed * 2.0 + clone.userData.phase;
    }
  }

  // Animar ítems de fiesta 3D cuando está farmeando o en evento
  const showParty = isFiring || Date.now() < partyActiveUntil || isShrekActive();
  partyItemsGroup.rotation.y = elapsed * 0.45;
  for (const item of partyItems) {
    item.mesh.visible = showParty;
    if (showParty) {
      item.mesh.position.y = item.baseY + Math.sin(elapsed * 3.2 + item.phase) * 0.65;
      item.mesh.rotation.x = elapsed * 1.8 + item.phase;
      item.mesh.rotation.y = elapsed * 2.1;
    }
  }

  // Animar ítem raro: Shrek Bailando (1 minuto = Aura x100)
  const shrekOn = isShrekActive();
  if (shrekRig.visible !== shrekOn) {
    shrekRig.visible = shrekOn;
    updateViralHUD();
  }
  if (shrekOn) {
    if (shrekMixer) shrekMixer.update(dt);
    shrekRig.position.y = -0.45 + Math.abs(Math.sin(elapsed * 7.0)) * 0.38;
    shrekRig.rotation.y = Math.sin(elapsed * 3.0) * 0.65;
    shrekRig.rotation.z = Math.sin(elapsed * 6.0) * 0.12;
  }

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
  muzzleFlashMat.opacity = muzzleFlashStrength;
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
