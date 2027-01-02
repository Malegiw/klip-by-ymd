// Menyiapkan isi situs untuk GitHub Pages di _site/: mengunci alamat yang boleh dihubungi halaman,
// lalu menambah manifest, ikon, dan service worker supaya app bisa dipasang di HP dan dibuka tanpa internet.
// 127.0.0.1:8899 adalah narator VoxCPM2 di Mac pemakai sendiri (voxcpm2/).
// Kunci API pemakai tersimpan di browser, jadi halaman hanya boleh menghubungi alamat di CSP ini: Claude, ElevenLabs, Pexels, Openverse, dan Wikimedia Commons.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../', import.meta.url), OUT = new URL('_site/', ROOT);
const JS = ['app.js', 'ai.js', 'bicara.js', 'bicara-worker.js', 'caption.js', 'cerita.js', 'contoh.js', 'cuplik.js', 'editor.js', 'efek.js', 'engine.js', 'gambar.js', 'gaya.js', 'gaya2.js', 'gaya3.js', 'gaya4.js', 'gerak3.js', 'gerak4.js', 'relief.js', 'hias.js', 'huruf.js', 'konsol.js', 'kunci.js', 'lagu.js', 'foto.js', 'media.js', 'ml-worker.js', 'motion.js', 'pasang.js', 'pembuka.js', 'pexels.js', 'pilihan.js', 'rasa.js', 'store.js', 'terjemah.js', 'vox.js'];
const FILES = ['index.html', ...JS, 'contoh', 'font', 'ikon', 'lib', 'licenses', 'model', 'narator', 'vfx', 'voxcpm2', 'THIRD_PARTY.md'];
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://images.pexels.com https://api.openverse.org https://upload.wikimedia.org https://thumb.wikimedia.org; media-src 'self' https://videos.pexels.com data: blob: https://upload.wikimedia.org https://storage.googleapis.com https://*.elevenlabs.io; font-src 'self' data:; worker-src 'self' blob:; connect-src 'self' http://127.0.0.1:8899 https://api.pexels.com https://images.pexels.com https://videos.pexels.com data: blob: https://api.anthropic.com https://api.elevenlabs.io https://api.openverse.org https://commons.wikimedia.org https://upload.wikimedia.org https://thumb.wikimedia.org; base-uri 'none'; form-action 'none'";
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT);
for (const f of FILES) cpSync(new URL(f, ROOT), new URL(f, OUT), { recursive: true });

const VERSI = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + (process.env.GITHUB_SHA ? ' ' + process.env.GITHUB_SHA.slice(0, 7) : '');
const HEAD = `
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="ikon/ikon-192.png"><link rel="apple-touch-icon" href="ikon/ikon-180.png">
<meta name="theme-color" content="#150a3a"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Klip"><meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="versi" content="${VERSI}">
<script type="module" src="pasang.js"></script>`;
let html = readFileSync(new URL('index.html', ROOT), 'utf8'); const at = html.search(/<meta charset[^>]*>/i), VP = 'content="width=device-width,initial-scale=1"';
if (at < 0) throw new Error('index.html tidak punya <meta charset>');
if (!html.includes(VP)) throw new Error('meta viewport di index.html berubah');
const end = html.indexOf('>', at) + 1; html = (html.slice(0, end) + HEAD + html.slice(end)).replace(VP, VP.slice(0, -1) + ',viewport-fit=cover"');
writeFileSync(new URL('index.html', OUT), html);

writeFileSync(new URL('manifest.webmanifest', OUT), JSON.stringify({ name: 'Klip by YMD', short_name: 'Klip', description: 'Studio klip vertikal dari transkrip atau video', lang: 'id', start_url: './', scope: './', display: 'standalone', background_color: '#150a3a', theme_color: '#150a3a', icons: [{ src: 'ikon/ikon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'ikon/ikon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'ikon/ikon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }, null, 1));

// Kode, huruf dan contoh disimpan sekaligus per versi, jadi versi lama dan baru tidak pernah tercampur.
// Pustaka dan model (besar) disimpan saat pertama dipakai dan hanya diunduh ulang bila isinya berubah.
const list = d => readdirSync(new URL(d + '/', OUT)).map(f => `${d}/${f}`), hash = L => { const h = createHash('sha256'); for (const f of L) h.update(f).update(readFileSync(new URL(f, OUT))); return h.digest('hex').slice(0, 10); };
const INTI = ['index.html', 'manifest.webmanifest', ...JS, ...list('font'), ...list('contoh'), 'ikon/ikon-192.png'], BERAT = [...list('lib'), ...list('model'), ...list('vfx')];
writeFileSync(new URL('sw.js', OUT), `const INTI = 'klip-inti-${hash(INTI)}', BERAT = 'klip-berat-${hash(BERAT)}';
const L = ${JSON.stringify(['./', ...INTI.slice(1)])};
self.addEventListener('install', e => e.waitUntil(caches.open(INTI).then(c => c.addAll(L.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(K => Promise.all(K.filter(k => k.startsWith('klip-') && k !== INTI && k !== BERAT).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const path = u.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (/^(lib|model|vfx)\\//.test(path)) return e.respondWith(caches.open(BERAT).then(async c => { const k = u.origin + u.pathname, h = await c.match(k); if (h) return h; const r = await fetch(e.request); if (r.status === 200) c.put(k, r.clone()).catch(() => {}); return r; }));
  e.respondWith(caches.open(INTI).then(async c => await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }) || fetch(e.request)));
});
`);
writeFileSync(new URL('.nojekyll', OUT), '');
console.log('ok: _site siap');
