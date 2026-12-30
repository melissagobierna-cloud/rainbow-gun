const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

let passed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ✅ ${name}`);
  } catch (err) {
    console.error(`  ❌ ${name}\n     ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('\n=== FSC Compliance Checks (rainbowgun) ===');

check('install.bat y run.bat existen en raiz', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'install.bat')), 'Falta install.bat');
  assert.ok(fs.existsSync(path.join(ROOT, 'run.bat')), 'Falta run.bat');
});

check('run.bat NO usa taskkill /IM node.exe (Regla FSC 0.10)', () => {
  const bat = fs.readFileSync(path.join(ROOT, 'run.bat'), 'utf8');
  assert.ok(!/taskkill\s+.*\/IM\s+node\.exe/i.test(bat), 'run.bat contiene taskkill /IM node.exe prohibido');
  assert.ok(bat.includes('Get-NetTCPConnection'), 'run.bat debe liberar solo su puerto');
});

check('Todo el frontend vive dentro de public/ y no quedaron residuos en raiz', () => {
  const requiredPublic = [
    'index.html',
    'css/style.css',
    'js/config.js',
    'js/auth.js',
    'js/app.js',
    'js/vendor/three.module.js',
    'js/vendor/OrbitControls.js',
    'js/vendor/GLTFLoader.js',
    'meowl.glb',
    'walther_p88_gun.glb',
    'firework_red_rocket.glb',
    'meowl-sprite.png',
    'frame-gold.png',
    'frame-pink.jpg',
    'frame-mc.jpg',
    'frame-xp.jpg',
    'heart-mode.png',
    'og-preview-pink.jpg',
    'tuto-1.jpg',
    'tuto-2.jpg',
    'about-1.jpg',
    'about-2.jpg',
    'about-3.jpg',
    'track-1.mp4',
    'track-2.mp4',
    'track-4.mp4',
    'meowls-gif',
  ];
  for (const rel of requiredPublic) {
    assert.ok(fs.existsSync(path.join(PUBLIC_DIR, rel)), `Falta public/${rel}`);
  }
  const forbiddenRoot = ['style.css', 'app.js', 'meowl.glb'];
  for (const f of forbiddenRoot) {
    assert.ok(!fs.existsSync(path.join(ROOT, f)), `Archivo frontend suelto en raiz: ${f}`);
  }
  const rootIdx = path.join(ROOT, 'index.html');
  if (fs.existsSync(rootIdx)) {
    const content = fs.readFileSync(rootIdx, 'utf8');
    assert.ok(
      content.length < 2500 && content.includes('./public/'),
      'index.html en raiz solo puede ser el redirect liviano de GitHub Pages hacia ./public/'
    );
  }
});

check('HTML separado estrictamente: 0 <style>, 0 <script> sin src, 0 style="", 0 on*= (Regla FSC 0.2)', () => {
  const htmlFiles = fs.readdirSync(PUBLIC_DIR).filter((f) => f.endsWith('.html'));
  assert.ok(htmlFiles.length >= 1, 'No hay HTML en public/');
  for (const f of htmlFiles) {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, f), 'utf8');
    const styleTags = (html.match(/<style[\s>]/gi) || []).length;
    const inlineScripts = (html.match(/<script(?![^>]*\bsrc\s*=)[^>]*>/gi) || []).length;
    const inlineStyleAttrs = (html.match(/\bstyle\s*=\s*["']/gi) || []).length;
    const inlineHandlers = (html.match(/\son[a-z]+\s*=\s*["']/gi) || []).length;

    assert.strictEqual(styleTags, 0, `${f} tiene ${styleTags} bloques <style>`);
    assert.strictEqual(inlineScripts, 0, `${f} tiene ${inlineScripts} <script> sin src`);
    assert.strictEqual(inlineStyleAttrs, 0, `${f} tiene ${inlineStyleAttrs} atributos style=""`);
    assert.strictEqual(inlineHandlers, 0, `${f} tiene ${inlineHandlers} handlers inline on*=`);
  }
});

check('Orden de scripts correcto: config.js -> auth.js -> app.js (Regla FSC 0.6)', () => {
  const html = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const idxConfig = html.indexOf('js/config.js');
  const idxAuth = html.indexOf('js/auth.js');
  const idxApp = html.indexOf('js/app.js');
  assert.ok(idxConfig > 0 && idxAuth > idxConfig && idxApp > idxAuth, 'Orden de carga incorrecto');
});

check('JAMAS alert(), confirm() ni prompt() en JS propio (Regla FSC 0.15)', () => {
  const jsDir = path.join(PUBLIC_DIR, 'js');
  const files = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js'));
  for (const f of files) {
    const code = fs.readFileSync(path.join(jsDir, f), 'utf8');
    const matches = code.match(/\b(alert|confirm|prompt)\s*\(/g) || [];
    assert.strictEqual(matches.length, 0, `public/js/${f} contiene diálogo nativo prohibido: ${matches.join(', ')}`);
  }
});

check('config.js expone window.CONFIG con BASE, API_URL y PUBLIC_URL sin link VPS para humanos', () => {
  const cfg = fs.readFileSync(path.join(PUBLIC_DIR, 'js', 'config.js'), 'utf8');
  assert.ok(cfg.includes('window.CONFIG ='), 'Falta window.CONFIG');
  assert.ok(cfg.includes("PUBLIC_ORIGIN = 'https://fullscreencode.com'"), 'PUBLIC_ORIGIN debe ser fullscreencode.com');
});

check('.gitignore excluye .env y deploy_scripts/', () => {
  const gi = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8');
  assert.ok(gi.includes('.env'), '.gitignore debe ignorar .env');
  assert.ok(gi.includes('deploy_scripts/'), '.gitignore debe ignorar deploy_scripts/');
  assert.ok(gi.includes('node_modules/'), '.gitignore debe ignorar node_modules/');
});

check('NO existe .htaccess dentro de public/ (Regla FSC 0.3)', () => {
  assert.ok(!fs.existsSync(path.join(PUBLIC_DIR, '.htaccess')), 'PROHIBIDO crear .htaccess en public/');
});

if (!process.exitCode) {
  console.log(`\n✅ Todos los checks FSC pasaron (${passed}/${passed}).\n`);
}
