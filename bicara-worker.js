/* Klip by YMD: narator bawaan. Teks Indonesia diubah menjadi suara di perangkat ini, tanpa layanan luar.
   Model: Supertonic 3 (lisensi OpenRAIL-M, lihat licenses/supertonic.txt), diberi keluaran tambahan berisi
   perhatian teks-ke-suara supaya waktu tiap kata bisa dibaca langsung dari modelnya. */
const BASE = new URL('.', self.location.href).href, GUDANG = 'narator-ymd-1';
const SIZES = { 'durasi.bin': 3700147, 'teks0.bin': 18208075, 'teks1.bin': 18208075, 'gerak0.bin': 26133879, 'gerak1.bin': 26133879, 'gerak2.bin': 26133879, 'bunyi.bin': 25991073, 'huruf.bin': 25600, 'suara.bin': 155136 };
const TOTAL = Object.values(SIZES).reduce((a, b) => a + b, 0), SR = 44100, HOP = 3072, GAYA = 50 * 256 + 8 * 16;
let ort, M, got = 0, tickT = 0, jaring = false;
const tick = () => { const t = Date.now(); if (t - tickT > 120 || got >= TOTAL) { tickT = t; postMessage({ type: 'load', got, total: TOTAL, jaring }); } };
async function ambil(nama, out, at) {
  const u = BASE + 'narator/' + nama, n = SIZES[nama]; let c = null, r;
  try { c = await caches.open(GUDANG); r = await c.match(u); } catch { c = null; }
  const ada = !!r; if (!r) { jaring = true; try { r = await fetch(u); } catch { throw new Error('Narator bawaan belum selesai diunduh. Cek koneksi internet, lalu coba lagi.'); } if (!r.ok) throw new Error('Narator bawaan tidak bisa dimuat di tampilan ini (' + r.status + ').'); }
  let k = 0; if (!r.body) { const b = new Uint8Array(await r.arrayBuffer()); out.set(b.subarray(0, n), at); k = b.length; got += n; tick(); }
  else { const rd = r.body.getReader(); try { for (;;) { const { done, value } = await rd.read(); if (done) break; if (k + value.length > n) throw 0; out.set(value, at + k); k += value.length; got += value.length; tick(); } } catch { throw new Error('Unduhan narator terputus. Coba lagi, bagian yang sudah masuk tidak diulang.'); } }
  if (k !== n) { try { await c?.delete(u); } catch { } throw new Error('Berkas narator tidak utuh. Coba lagi.'); }
  if (!ada && c) try { await c.put(u, new Response(out.subarray(at, at + n))); } catch { }
}
/* semua berkas lewat satu penampung yang dipakai ulang, supaya memori HP tidak penuh oleh salinan */
let wadah; async function berkas(...L) { wadah ||= new ArrayBuffer(SIZES['gerak0.bin'] * 3); const out = new Uint8Array(wadah, 0, L.reduce((s, n) => s + SIZES[n], 0)); let at = 0; for (const n of L) { await ambil(n, out, at); at += SIZES[n]; } return out; }
async function siapkan() {
  if (M) return M;
  ort = await import('./lib/ort.wasm.min.mjs'); ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = { mjs: BASE + 'lib/ort-wasm-simd-threaded.mjs', wasm: BASE + 'lib/ort-wasm-simd-threaded.wasm' };
  /* satu per satu, supaya salinan berkasnya tidak menumpuk di memori HP */
  const s = async (...L) => ort.InferenceSession.create(await berkas(...L), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }); got = 0;
  const m = { huruf: new Int16Array((await berkas('huruf.bin')).slice().buffer), suara: new Float32Array((await berkas('suara.bin')).slice().buffer) };
  m.gerak = await s('gerak0.bin', 'gerak1.bin', 'gerak2.bin'); m.teks = await s('teks0.bin', 'teks1.bin'); m.bunyi = await s('bunyi.bin'); m.durasi = await s('durasi.bin'); wadah = null; postMessage({ type: 'siap' }); return M = m;
}
/* acak berbenih: teks dan benih yang sama selalu menghasilkan ucapan yang sama */
function acak(benih, n) { let a = benih >>> 0; const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, o = new Float32Array(n); for (let i = 0; i < n; i += 2) { const u = Math.sqrt(-2 * Math.log(1 - r())), v = 2 * Math.PI * r(); o[i] = u * Math.cos(v); if (i + 1 < n) o[i + 1] = u * Math.sin(v); } return o; }
/* jalur menaik terbaik lewat peta perhatian [L bingkai x N huruf]: bingkai pertama yang sampai ke tiap huruf */
function jalur(P, L, N) {
  const D = new Float32Array(N).fill(-1e9), E = new Float32Array(N), B = new Uint8Array(L * N), lp = (t, j) => Math.log(P[t * N + j] + 1e-5); for (let j = 0; j < 6 && j < N; j++) D[j] = lp(0, j);
  for (let t = 1; t < L; t++) { for (let j = 0; j < N; j++) { let b = -1e18, kb = 0; for (let k = 0; k < 6 && k <= j; k++) { const c = D[j - k] - (k > 3 ? .5 : 0); if (c > b) { b = c; kb = k; } } E[j] = b + lp(t, j); B[t * N + j] = kb; } D.set(E); }
  let j = N - 1; for (let k = Math.max(0, N - 8); k < N; k++) if (D[k] > D[j]) j = k; const R = new Int32Array(L); for (let t = L - 1; t >= 0; t--) { R[t] = j; j -= t ? B[t * N + j] : 0; }
  const awal = new Float32Array(N); let t = 0; for (let c = 0; c < N; c++) { while (t < L - 1 && R[t] < c) t++; awal[c] = t; } return awal;
}
async function bicara({ teks, suara, benih, langkah, tempo }) {
  const m = await siapkan(), T = ort.Tensor, f = (d, s) => new T('float32', d, s), G = m.suara.subarray(suara * GAYA, (suara + 1) * GAYA), ttl = f(G.slice(0, 12800), [1, 50, 256]), dp = f(G.slice(12800), [1, 8, 16]);
  /* tiap huruf asli mencatat nomor tokennya, karena huruf beraksen terurai menjadi dua token */
  const id = [], peta = new Int32Array(teks.length + 1), masuk = s => { for (const c of s.normalize('NFKD')) { const k = m.huruf[c.codePointAt(0)] ?? -1; if (k >= 0) id.push(k); } }; masuk('<id>'); for (let i = 0; i < teks.length; i++) { peta[i] = id.length; masuk(teks[i]); } peta[teks.length] = id.length; masuk('</id>');
  const N = id.length, ids = new T('int64', BigInt64Array.from(id, BigInt), [1, N]), tm = f(new Float32Array(N).fill(1), [1, 1, N]);
  const dur = (await m.durasi.run({ text_ids: ids, style_dp: dp, text_mask: tm })).duration.data[0] / tempo, emb = (await m.teks.run({ text_ids: ids, style_ttl: ttl, text_mask: tm })).text_emb;
  const L = Math.ceil(dur * SR / HOP), lm = f(new Float32Array(L).fill(1), [1, 1, L]), P = new Float32Array(L * N); let x = f(acak(benih, 144 * L), [1, 144, L]);
  for (let k = 0; k < langkah; k++) { const r = await m.gerak.run({ noisy_latent: x, text_emb: emb, style_ttl: ttl, latent_mask: lm, text_mask: tm, current_step: f(Float32Array.of(k), [1]), total_step: f(Float32Array.of(langkah), [1]) }); x = r.denoised_latent; if (k >= langkah / 4) { const q = r.perhatian.data; for (let i = 0; i < P.length; i++) P[i] += q[i]; } postMessage({ type: 'langkah', v: (k + 1) / (langkah + 1) }); }
  const w = (await m.bunyi.run({ latent: x })).wav_tts.data, pcm = w.slice(0, Math.min(w.length, Math.floor(dur * SR))), bagi = langkah - Math.ceil(langkah / 4); for (let i = 0; i < P.length; i++) P[i] /= bagi; const J = jalur(P, L, N);
  /* bunyi huruf terdengar rata-rata 0,11 detik sesudah bingkai perhatiannya (diukur pada 84 awal kalimat) */
  return { pcm, sr: SR, awal: Float32Array.from(peta, c => Math.min(pcm.length / SR, J[Math.min(N - 1, c)] * HOP / SR + .11)) };
}
self.onmessage = async e => {
  const { id, type, data } = e.data;
  try { if (type === 'siap') { await siapkan(); postMessage({ id, ok: true }); } if (type === 'bicara') { const r = await bicara(data); postMessage({ id, ok: r }, [r.pcm.buffer, r.awal.buffer]); } } catch (err) { postMessage({ id, err: String(err && err.message || err) }); }
};
