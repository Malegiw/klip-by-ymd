/* Cuplikan video sebagai gambar adegan: tiga detik diambil jadi lembar berisi 36 bingkai kecil,
   sehingga pratinjau dan hasil ekspor memutar bingkai yang sama persis tanpa menunggu jaringan. */
import { mk } from './engine.js'; import { mb } from './media.js';
export const NB = 36, FPSB = 12, LAMA = NB / FPSB; const LUAS = matchMedia('(pointer:coarse)').matches ? 190000 : 250000;
const batal = s => { if (s?.aborted) throw Object.assign(new Error('dibatalkan'), { cancelled: true, name: 'AbortError' }); };
/* gambar datar atau hampir gelap (judul pembuka, layar hitam) tidak dipakai sebagai awal */
function datar(c) { const k = mk(16, 16), x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let s = 0, q = 0; for (let i = 0; i < d.length; i += 4) { const v = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; s += v; q += v * v; } s /= 256; return Math.sqrt(Math.max(0, q / 256 - s * s)) < 5; }
/* rasio dipotong ke tengah supaya cukup besar di layar tegak: paling lebar 4:3, paling tinggi 9:16 */
function ukur(vw, vh) { const r = Math.max(9 / 16, Math.min(4 / 3, vw / vh)), h = Math.round(Math.sqrt(LUAS / r) / 2) * 2, w = Math.round(h * r / 2) * 2, kol = Math.max(1, Math.floor(3000 / w)); return { w, h, kol, n: NB, fps: FPSB }; }
async function dekoder(source, mulai, bebas, lapor, sig) {
  const B = await mb(), input = new B.Input({ source, formats: B.ALL_FORMATS }); try {
    const vt = await input.getPrimaryVideoTrack(); if (!vt || !await vt.canDecode()) throw new Error('tidak bisa dibaca'); const dur = await input.computeDuration(), v = ukur(await vt.getDisplayWidth(), await vt.getDisplayHeight()), sink = new B.CanvasSink(vt, { width: v.w, height: v.h, fit: 'cover', poolSize: 2 }); batal(sig);
    let a = Math.max(0, Math.min(mulai, dur - LAMA)); if (bebas) for (let i = 0; i < 3; i++) { const c = (await sink.getCanvas(a + .1))?.canvas; batal(sig); if (c && !datar(c)) break; a = Math.min(Math.max(0, dur - LAMA), a + Math.max(2, dur * .14)); }
    const s = mk(v.w * v.kol, v.h * Math.ceil(NB / v.kol)), x = s.getContext('2d'), p = Math.min(1 / FPSB, Math.max(.01, (dur - a - .05) / NB)); let i = 0;
    for await (const g of sink.canvasesAtTimestamps(Array.from({ length: NB }, (_, i) => a + i * p))) { batal(sig); if (g) x.drawImage(g.canvas, i % v.kol * v.w, Math.floor(i / v.kol) * v.h); else if (i) x.drawImage(s, (i - 1) % v.kol * v.w, Math.floor((i - 1) / v.kol) * v.h, v.w, v.h, i % v.kol * v.w, Math.floor(i / v.kol) * v.h, v.w, v.h); i++; lapor?.(i / NB); } if (i < NB) throw new Error('bingkai kurang');
    return { c: s, vid: { ...v, mulai: +a.toFixed(2), dur: +dur.toFixed(2) } };
  } finally { input.dispose(); }
}
/* cadangan untuk browser yang dekodernya tidak mengenal format ini: elemen video digeser satu per satu */
async function elemen(url, mulai, bebas, lapor, sig) {
  const el = document.createElement('video'); el.crossOrigin = 'anonymous'; el.muted = true; el.playsInline = true; el.preload = 'auto'; el.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.append(el);
  const tunggu = (nama, ms) => new Promise((a, b) => { const t = setTimeout(() => sudah(b, new Error('terlalu lama')), ms), ok = () => sudah(a), no = () => sudah(b, new Error('tidak bisa diputar')), stop = () => sudah(b, new Error('dibatalkan')); function sudah(f, v) { clearTimeout(t); el.removeEventListener(nama, ok); el.removeEventListener('error', no); sig?.removeEventListener('abort', stop); f(v); } el.addEventListener(nama, ok); el.addEventListener('error', no); sig?.addEventListener('abort', stop); });
  try {
    const siap = tunggu('loadeddata', 20000); el.src = url; el.load(); el.play().then(() => el.pause()).catch(() => {}); await siap; const dur = Number.isFinite(el.duration) ? el.duration : 60, v = ukur(el.videoWidth, el.videoHeight), geser = async t => { const s = tunggu('seeked', 9000); el.currentTime = t; await s; }; const r = v.w / v.h, cw = Math.min(el.videoWidth, el.videoHeight * r), ch = cw / r, gambar = (x, X, Y) => x.drawImage(el, (el.videoWidth - cw) / 2, (el.videoHeight - ch) / 2, cw, ch, X, Y, v.w, v.h);
    let a = Math.max(0, Math.min(mulai, dur - LAMA)); if (bebas) for (let i = 0; i < 3; i++) { await geser(a + .1); const c = mk(v.w, v.h); gambar(c.getContext('2d'), 0, 0); if (!datar(c)) break; a = Math.min(Math.max(0, dur - LAMA), a + Math.max(2, dur * .14)); }
    const s = mk(v.w * v.kol, v.h * Math.ceil(NB / v.kol)), x = s.getContext('2d'), p = Math.min(1 / FPSB, Math.max(.01, (dur - a - .05) / NB)); for (let i = 0; i < NB; i++) { await geser(a + i * p + .001); gambar(x, i % v.kol * v.w, Math.floor(i / v.kol) * v.h); lapor?.((i + 1) / NB); } return { c: s, vid: { ...v, mulai: +a.toFixed(2), dur: +dur.toFixed(2) } };
  } finally { el.removeAttribute('src'); el.load(); el.remove(); }
}
/* sumber: daftar alamat (dicoba berurutan) atau file milik pemakai. mulai kosong berarti dicarikan sendiri */
export async function ambilCuplikan(sumber, mulai, { dur = 0, lapor, sig } = {}) {
  const bebas = mulai === undefined || mulai === null, a = bebas ? (dur && dur < 8 ? 0 : Math.min(12, (dur || 20) * .25)) : mulai; let salah = null; const coba = async f => { try { return await f(); } catch (e) { if (sig?.aborted) throw Object.assign(new Error('dibatalkan'), { cancelled: true, name: 'AbortError' }); salah = e; return null; } };
  if (sumber instanceof Blob) { const B = await mb(); let r = await coba(() => dekoder(new B.BlobSource(sumber), a, bebas, lapor, sig)); if (!r) { const u = URL.createObjectURL(sumber); r = await coba(() => elemen(u, a, bebas, lapor, sig)); URL.revokeObjectURL(u); } if (r) return r; throw new Error('Video ini belum bisa dibaca. Coba MP4 atau MOV.'); }
  if (typeof VideoDecoder === 'function') for (const u of sumber.slice(0, 2)) { const B = await mb(), r = await coba(() => dekoder(new B.UrlSource(u, { getRetryDelay: () => null }), a, bebas, lapor, sig)); if (r) return r; }
  for (const u of sumber) { const r = await coba(() => elemen(u, a, bebas, lapor, sig)); if (r) return r; } console.warn('cuplikan', salah?.message); throw new Error('Video ini gagal diambil. Coba video lain.');
}
/* bingkai pertama untuk ditampilkan di pustaka */
export function muka(a) { if (a.muka) return a.muka; const v = a.vid, k = 180 / Math.max(v.w, v.h), c = mk(v.w * k, v.h * k); c.getContext('2d').drawImage(a.img, 0, 0, v.w, v.h, 0, 0, c.width, c.height); return a.muka = c.toDataURL('image/jpeg', .8); }
