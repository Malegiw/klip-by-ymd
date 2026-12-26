// Menyiapkan isi situs untuk GitHub Pages di _site/, lalu mengunci alamat yang boleh dihubungi halaman.
// Kunci API pemakai tersimpan di browser, jadi halaman hanya boleh mengirim data ke Claude dan ElevenLabs.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const ROOT = new URL('../', import.meta.url), OUT = new URL('_site/', ROOT);
export const FILES = ['index.html', 'app.js', 'ai.js', 'contoh.js', 'engine.js', 'konsol.js', 'kunci.js', 'media.js', 'ml-worker.js', 'store.js', 'contoh', 'font', 'lib', 'licenses', 'model', 'THIRD_PARTY.md'];
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; connect-src 'self' data: blob: https://api.anthropic.com https://api.elevenlabs.io; base-uri 'none'; form-action 'none'";
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT);
for (const f of FILES) cpSync(new URL(f, ROOT), new URL(f, OUT), { recursive: true });
const html = readFileSync(new URL('index.html', ROOT), 'utf8'), at = html.search(/<meta charset[^>]*>/i);
if (at < 0) throw new Error('index.html tidak punya <meta charset>');
const end = html.indexOf('>', at) + 1;
writeFileSync(new URL('index.html', OUT), html.slice(0, end) + `\n<meta http-equiv="Content-Security-Policy" content="${CSP}">` + html.slice(end));
writeFileSync(new URL('.nojekyll', OUT), '');
console.log('ok: _site siap');
