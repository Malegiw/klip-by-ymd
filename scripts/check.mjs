// Cek cepat sebelum deploy: semua script bisa di-parse, semua file yang dirujuk ada,
// waktu kata narasi benar, dan catatan lisensi pihak ketiga tetap ikut.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ROOT = new URL('../', import.meta.url), at = f => new URL(f, ROOT), read = f => readFileSync(at(f), 'utf8'), gagal = m => { throw new Error(m); };

const JS = ['app.js', 'ai.js', 'contoh.js', 'engine.js', 'konsol.js', 'kunci.js', 'media.js', 'ml-worker.js', 'store.js'];
for (const f of JS) execFileSync(process.execPath, ['--input-type=module', '--check'], { input: read(f), stdio: ['pipe', 'ignore', 'inherit'] });

for (const f of JS) for (const [, p] of read(f).matchAll(/(?:from|import\()\s*'(\.\/[^']+)'/g)) if (!existsSync(at(p))) gagal(`${f} merujuk file yang tidak ada: ${p}`);
const html = read('index.html');
for (const need of ['<!DOCTYPE html>', '<title>Klip by YMD</title>']) if (!html.includes(need)) gagal(`index.html kehilangan: ${need}`);
for (const [, p] of html.matchAll(/url\(['"]?((?:font|contoh)\/[^'")]+)/g)) if (!existsSync(at(p))) gagal(`index.html merujuk file yang tidak ada: ${p}`);

// ukuran model harus sama dengan yang ditulis di ml-worker.js, karena dipakai untuk angka kemajuan unduhan
for (const [, p, n] of read('ml-worker.js').matchAll(/'(model\/[^']+)':\s*(\d+)/g)) if (statSync(at(p)).size !== +n) gagal(`ukuran ${p} tidak cocok dengan ml-worker.js`);

// waktu per huruf dari ElevenLabs harus menjadi waktu per kata yang tepat
globalThis.window = {};
const { kataDari } = await import(at('kunci.js'));
const got = JSON.stringify(kataDari({ characters: [...'Aku di  sini.'], character_start_times_seconds: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1, 1.1, 1.2], character_end_times_seconds: [.1, .2, .3, .4, .5, .6, .7, .8, .9, 1, 1.1, 1.2, 1.3] }));
if (got !== JSON.stringify([{ w: 'Aku', a: 0, b: .3 }, { w: 'di', a: .4, b: .6 }, { w: 'sini.', a: .8, b: 1.3 }])) gagal('kataDari salah: ' + got);

// jawaban yang ditempel dari chat: utuh dalam blok kode, dan terpotong di tengah
const { readAnswer } = await import(at('ai.js'));
const jw = '```json\n{"judul":"Tes","adegan":[{"u":0,"teks":"satu"},{"u":1,"teks":"dua"}],"ilustrasi":[{"u":0,"svg":"<svg></svg>"},{"u":1,"svg":"<svg></svg>"}]}\n```';
for (const [t, n] of [[jw, 2], [jw.slice(0, jw.lastIndexOf('{"u":1') + 12), 1]]) { const j = readAnswer(t); if (j?.judul !== 'Tes' || j.adegan.length !== 2 || j.ilustrasi.length !== n) gagal('readAnswer salah: ' + JSON.stringify(j)); }

const tp = read('THIRD_PARTY.md');
for (const need of ['Mediabunny', 'FFmpeg', 'Transformers.js', 'ONNX Runtime', 'Whisper', 'MediaPipe', 'SIL Open Font License']) if (!tp.includes(need)) gagal(`THIRD_PARTY.md kehilangan: ${need}`);
for (const f of ['MPL-2.0-mediabunny.txt', 'LGPL-2.1-ffmpeg.txt', 'Apache-2.0-transformersjs.txt']) if (!existsSync(at('licenses/' + f))) gagal(`licenses/${f} hilang`);
if (/sk-ant-[\w-]{20,}|sk_[a-f0-9]{30,}/.test(JS.map(read).join('') + html)) gagal('ada yang mirip kunci API di kode');
console.log(`ok: ${JS.length} script, ${fileURLToPath(ROOT)}`);
