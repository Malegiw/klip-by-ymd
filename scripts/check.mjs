// Cek cepat sebelum deploy: semua script bisa di-parse, semua file yang dirujuk ada,
// waktu kata narasi benar, dan catatan lisensi pihak ketiga tetap ikut.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ROOT = new URL('../', import.meta.url), at = f => new URL(f, ROOT), read = f => readFileSync(at(f), 'utf8'), gagal = m => { throw new Error(m); };

const JS = ['app.js', 'ai.js', 'bicara.js', 'bicara-worker.js', 'caption.js', 'cerita.js', 'contoh.js', 'cuplik.js', 'editor.js', 'efek.js', 'engine.js', 'gambar.js', 'gaya.js', 'gaya2.js', 'gaya3.js', 'gaya4.js', 'gerak3.js', 'gerak4.js', 'relief.js', 'hias.js', 'huruf.js', 'konsol.js', 'kunci.js', 'lagu.js', 'foto.js', 'media.js', 'ml-worker.js', 'motion.js', 'pasang.js', 'pembuka.js', 'pexels.js', 'pilihan.js', 'rasa.js', 'store.js', 'terjemah.js', 'vox.js'];
for (const f of JS) execFileSync(process.execPath, ['--input-type=module', '--check'], { input: read(f), stdio: ['pipe', 'ignore', 'inherit'] });

for (const f of JS) for (const [, p] of read(f).matchAll(/(?:from|import\()\s*'(\.\/[^']+)'/g)) if (!existsSync(at(p))) gagal(`${f} merujuk file yang tidak ada: ${p}`);
const html = read('index.html');
for (const need of ['<!DOCTYPE html>', '<title>Klip by YMD</title>']) if (!html.includes(need)) gagal(`index.html kehilangan: ${need}`);
for (const [, p] of html.matchAll(/url\(['"]?((?:font|contoh)\/[^'")]+)/g)) if (!existsSync(at(p))) gagal(`index.html merujuk file yang tidak ada: ${p}`);

// ukuran model harus sama dengan yang ditulis di ml-worker.js, karena dipakai untuk angka kemajuan unduhan
for (const [, p, n] of read('ml-worker.js').matchAll(/'(model\/[^']+)':\s*(\d+)/g)) if (statSync(at(p)).size !== +n) gagal(`ukuran ${p} tidak cocok dengan ml-worker.js`);

// berkas narator bawaan: ukurannya harus sama dengan yang ditulis di bicara-worker.js, dan tiap suara punya contoh
for (const [, p, n] of read('bicara-worker.js').match(/const SIZES = \{([^}]*)\}/)[1].matchAll(/'([^']+)':\s*(\d+)/g)) if (statSync(at('narator/' + p)).size !== +n) gagal(`ukuran narator/${p} tidak cocok dengan bicara-worker.js`);
for (const [, k] of read('bicara.js').matchAll(/id: 'ymd:(\w+)'/g)) if (!existsSync(at(`narator/contoh-${k}.mp3`))) gagal(`narator/contoh-${k}.mp3 tidak ada`);

// lembar bingkai efek nyata yang dirujuk efek.js harus ada
for (const [, n] of read('efek.js').match(/const LEMBAR = \{([^}]*)\}/)[1].matchAll(/(\w+): \[/g)) if (!existsSync(at(`vfx/${n}.webp`))) gagal(`efek.js merujuk vfx/${n}.webp yang tidak ada`);

// waktu per huruf dari ElevenLabs harus menjadi waktu per kata yang tepat
globalThis.window = {};
const { kataDari } = await import(at('kunci.js'));
const got = JSON.stringify(kataDari({ characters: [...'Aku di  sini.'], character_start_times_seconds: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1, 1.1, 1.2], character_end_times_seconds: [.1, .2, .3, .4, .5, .6, .7, .8, .9, 1, 1.1, 1.2, 1.3] }));
if (got !== JSON.stringify([{ w: 'Aku', a: 0, b: .3 }, { w: 'di', a: .4, b: .6 }, { w: 'sini.', a: .8, b: 1.3 }])) gagal('kataDari salah: ' + got);

// jawaban yang ditempel dari chat: utuh dalam blok kode, dan terpotong di tengah
const { readAnswer } = await import(at('ai.js'));
const jw = '```json\n{"judul":"Tes","adegan":[{"u":0,"teks":"satu"},{"u":1,"teks":"dua"}],"ilustrasi":[{"u":0,"svg":"<svg></svg>"},{"u":1,"svg":"<svg></svg>"}]}\n```';
for (const [t, n] of [[jw, 2], [jw.slice(0, jw.lastIndexOf('{"u":1') + 12), 1]]) { const j = readAnswer(t); if (j?.judul !== 'Tes' || j.adegan.length !== 2 || j.ilustrasi.length !== n) gagal('readAnswer salah: ' + JSON.stringify(j)); }

// pustaka gambar: semua bisa digambar di setiap template, tanpa angka rusak, dan kata umum menemukan gambarnya
const { NAMA, WARNA, gambarSvg, cocok } = await import(at('gambar.js'));
for (const n of NAMA) for (const t of Object.keys(WARNA)) for (const l of ['terang', 'gelap', 'aksen']) { const g = gambarSvg(n, t, l); if (g.length < 300 || /NaN|undefined|Infinity/.test(g)) gagal(`gambar ${n} rusak di template ${t}`); }
for (const [kata, n] of [['kegagalan', 'retak'], ['keuangan', 'uang'], ['keputusan', 'timbangan'], ['pengeluaran', 'dompet'], ['rocket', 'roket']]) if (cocok([kata])[0]?.nama !== n) gagal(`kata ${kata} seharusnya memakai gambar ${n}`);

// pemilih momen otomatis: durasi mendekati target dan kalimat pembuka kanal tidak ikut
const { plainWords, makeUnits, autoPlan, buildScenes } = await import(at('ai.js'));
const naskah = 'Halo semuanya, jangan lupa subscribe channel ini. ' + 'Kenapa banyak proyek gagal? Masalahnya bukan di alatnya. Masalahnya di rencana. Setiap jembatan yang kuat dimulai dari hitungan yang benar. Jadi periksa dulu fondasinya, baru bangun. '.repeat(4);
const U = makeUnits(plainWords(naskah)), adegan = buildScenes(U, autoPlan(U, 30, false), 30, false), lama = adegan.reduce((s, x) => s + x.b - x.a, 0);
if (lama < 22 || lama > 33) gagal('durasi klip otomatis meleset: ' + lama.toFixed(1)); if (/subscribe/i.test(adegan.flatMap(s => s.words.map(w => w.w)).join(' '))) gagal('kalimat promosi kanal ikut terpilih');

const tp = read('THIRD_PARTY.md');
for (const need of ['Mediabunny', 'FFmpeg', 'Transformers.js', 'ONNX Runtime', 'Whisper', 'MediaPipe', 'SIL Open Font License']) if (!tp.includes(need)) gagal(`THIRD_PARTY.md kehilangan: ${need}`);
for (const f of ['MPL-2.0-mediabunny.txt', 'LGPL-2.1-ffmpeg.txt', 'Apache-2.0-transformersjs.txt']) if (!existsSync(at('licenses/' + f))) gagal(`licenses/${f} hilang`);
if (/sk-ant-[\w-]{20,}|sk_[a-f0-9]{30,}/.test(JS.map(read).join('') + html)) gagal('ada yang mirip kunci API di kode');
console.log(`ok: ${JS.length} script, ${fileURLToPath(ROOT)}`);
