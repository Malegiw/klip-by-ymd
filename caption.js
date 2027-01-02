/* Klip by YMD: caption Inggris. Satu kalimat Indonesia menjadi satu kalimat Inggris yang muncul kata demi kata bersama suaranya,
   diletakkan di tempat kosong supaya tidak menutupi tulisan Indonesia.
   Disimpan di P.cap = { on, s (ukuran), pos ('' | 'atas' | 'bawah'), T: { kalimat Indonesia: kalimat Inggris } }. */
import { W, H, mk, THEMES, M0, word, adv, palette, drawScene, timeline } from './engine.js';
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, eo = x => 1 - (1 - cl(x)) ** 3;
const AKHIR = /[.!?…]["'”’)\]]*$/, BUKAN = /^(dr|mr|mrs|ms|no|vs|jr|sr|st|prof|rp|hlm|jl|ep)\.$/i, KOMA = /[,;:—–]["'”’)]*$/;

/* ---------- kalimat Indonesia, boleh melintasi beberapa adegan ---------- */
export function kalimat(P) {
  const L = []; let k = []; const tutup = () => { if (k.length) L.push({ id: k.map(x => x.w).join(' ').replace(/\s+/g, ' ').trim(), W: k }); k = []; };
  P.scenes.forEach((s, i) => s.words.forEach((w, j) => {
    const p = k.at(-1), jeda = p ? w.a - p.z : 0; if (p && (p.i !== i ? 0 : jeda > .9) || k.length >= 34 || (k.length >= 22 && p && KOMA.test(p.w))) tutup();
    k.push({ w: w.w, i, j, a: w.a - s.a - .04, b: w.b - s.a, z: w.b }); if (AKHIR.test(w.w) && !BUKAN.test(w.w)) tutup();
  })); tutup(); return L;
}
export const kalimatAdegan = (P, i) => kalimat(P).filter(k => k.W.some(w => w.i === i)), kosongCap = P => kalimat(P).filter(k => P.cap?.T?.[k.id] == null && /\p{L}/u.test(k.id));

/* ---------- kata Inggris mendapat waktu dari kemajuan ucapan Indonesianya ---------- */
const potongKlausa = (L, f) => { const o = [[]]; L.forEach((x, n) => { o.at(-1).push(x); if (KOMA.test(f(x)) && n < L.length - 1) o.push([]); }); return o; };
function waktukan(W, en) {
  const E = en.trim().split(/\s+/).filter(Boolean); if (!E.length) return []; let A = potongKlausa(W, x => x.w), B = potongKlausa(E, x => x); if (A.length !== B.length) { A = [W]; B = [E]; }
  const out = []; B.forEach((e, n) => { const w = A[n], bw = w.map(x => Math.max(2, x.w.length)), be = e.map(x => Math.max(2, x.length)), tw = bw.reduce((a, b) => a + b, 0), te = be.reduce((a, b) => a + b, 0); let at = 0; e.forEach((t, j) => { const f = at / te * tw; at += be[j]; let s = 0, k = 0; while (k < w.length - 1 && s + bw[k] <= f) s += bw[k++]; const u = cl((f - s) / bw[k]); out.push({ t, i: w[k].i, a: w[k].a + (w[k].b - w[k].a) * u }); }); });
  return out;
}
const SAMBUNG = /^(and|but|or|so|because|when|while|who|which|that|where|until|after|before|if|then|as|with|for|to|in|on|at|from|of)$/i;
/* kalimat panjang dibagi menjadi halaman yang seimbang, dipotong di koma atau sebelum kata sambung */
function bagi(E, maks) { const n = E.reduce((a, e) => a + e.t.length + 1, 0); if (n <= maks || E.length < 4) return [E]; let s = 0, best = 0, nilai = 1e9; for (let j = 1; j < E.length; j++) { s += E[j - 1].t.length + 1; const v = Math.abs(s - n / 2) / n - (KOMA.test(E[j - 1].t) || AKHIR.test(E[j - 1].t) ? .22 : SAMBUNG.test(E[j].t) ? .10 : 0) - (E[j].i !== E[j - 1].i ? .06 : 0) + (j < 2 || j > E.length - 2 ? .3 : 0); if (v < nilai) { nilai = v; best = j; } } return [...bagi(E.slice(0, best), maks), ...bagi(E.slice(best), maks)]; }
const hal = new WeakMap(), tanda = P => P.scenes.map(s => s.a + ':' + s.words.map(w => w.w + w.a).join()).join('|') + '#' + Object.values(P.cap.T || {}).join('|') + (P.cap.s || 1);
export function halaman(P) {
  const c = hal.get(P), t = tanda(P); if (c?.t === t) return c.L; const maks = Math.round(104 / Math.max(.8, P.cap.s || 1)), L = [], huruf = E => E.reduce((a, e) => a + e.t.length + 1, 0);
  for (const k of kalimat(P)) { const en = P.cap.T?.[k.id]; if (!en) continue; for (const E of bagi(waktukan(k.W, en), maks)) { if (!E.length) continue; const p = L.at(-1); if (p && p[0].i === E.at(-1).i && p.at(-1).i === E[0].i && huruf(p) + huruf(E) <= 72) p.push(...E); else L.push([...E]); } }
  hal.set(P, { t, L }); return L;
}

/* ---------- tempat kosong: adegannya digambar kecil dengan dan tanpa tulisan, selisihnya adalah tempat tulisan Indonesia ---------- */
const Q = .15, CW = 162, CH = 288; /* 1080 x 1920 dikali Q */ let kecil; const tempat = new Map();
function jepret(P, i, t, src, arts, tl, hilang) {
  kecil ||= (() => { const c = mk(CW, CH); return c.getContext('2d', { willReadFrequently: true }); })(); const x = kecil, hit = {}, s = P.scenes[i], p = hilang ? { ...P, scenes: P.scenes.map((q, j) => j === i ? { ...q, tm: { ...M0, ...q.tm, o: 0 } } : q) } : P;
  x.setTransform(Q, 0, 0, Q, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.save(); drawScene(x, p, i, t, src, arts, { hit, t0: tl.t0, d: tl.d }); x.restore(); return { d: x.getImageData(0, 0, CW, CH).data, hit, s };
}
function ukur(P, i, src, arts, tl) {
  const s = P.scenes[i], k0 = cl(s.key?.[0] ?? s.words.length - 1, 0, s.words.length - 1), akhir = Math.min(tl.d - .05, s.words.at(-1).a - s.a + .9), T = [Math.min(akhir, s.words[k0].a - s.a + .35), akhir], n = CW * CH, M = new Uint8Array(n); let B, hit;
  for (const t of T) { const a = jepret(P, i, t, src, arts, tl, false); hit = a.hit; B = jepret(P, i, t, src, arts, tl, true); for (let j = 0, k = 0; j < n; j++, k += 4) if (Math.abs(a.d[k] - B.d[k]) + Math.abs(a.d[k + 1] - B.d[k + 1]) + Math.abs(a.d[k + 2] - B.d[k + 2]) > 42) M[j] = 1; }
  /* label template dan baris hak cipta ikut dihindari */
  for (const b of [...(hit.lbl || []), ...(hit.tolak || []).map(([x, y, w, h]) => ({ x, y, w, h }))]) for (let y = Math.max(0, b.y * Q | 0); y < Math.min(CH, (b.y + b.h) * Q); y++) for (let x = Math.max(0, b.x * Q | 0); x < Math.min(CW, (b.x + b.w) * Q); x++) M[y * CW + x] = 1;
  const S = CW + 1, im = new Float64Array(S * (CH + 1)), il = new Float64Array(S * (CH + 1)), i2 = new Float64Array(S * (CH + 1)); let y0 = CH, y1 = 0;
  for (let y = 0; y < CH; y++) { let a = 0, b = 0, c = 0; for (let x = 0; x < CW; x++) { const k = (y * CW + x) * 4, l = (B.d[k] * .3 + B.d[k + 1] * .59 + B.d[k + 2] * .11) / 255, m = M[y * CW + x]; if (m && y > 30 && y < CH - 20) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } a += m; b += l; c += l * l; const q = (y + 1) * S + x + 1; im[q] = im[q - S] + a; il[q] = il[q - S] + b; i2[q] = i2[q - S] + c; } }
  const jml = (I, x, y, w, h) => { const a = cl(Math.round(x * Q), 0, CW), b = cl(Math.round(y * Q), 0, CH), c = cl(Math.round((x + w) * Q), 0, CW), d = cl(Math.round((y + h) * Q), 0, CH); return [I[d * S + c] - I[b * S + c] - I[d * S + a] + I[b * S + a], Math.max(1, (c - a) * (d - b))]; };
  /* tulisan Indonesia rata kiri atau tengah: captionnya mengikuti */
  const it = (hit.C?.L || hit.L)?.items || [], awal = [...new Map(it.slice().reverse().map(q => [q.y, q.x])).values()], kiri = it.length && !(P.cap.pos) && Math.max(...awal) - Math.min(...awal) < 8 && Math.min(...awal) < 200 ? Math.min(...awal) : null;
  return { jml, im, il, i2, kiri, vis: hit.vis, foto: !!hit.C?.foto || s.lay === 'penuh', tx: [y0 / Q, y1 / Q] };
}
function cari(u, w, h, pos) {
  let best = null; const X = u.kiri ?? (W - w) / 2; for (const sela of [56, 26]) { for (let y = 172; y + h <= 1806; y += 12) {
    const [o] = u.jml(u.im, X - 24, y - sela, w + 48, h + sela * 1.7), [l, n] = u.jml(u.il, X, y, w, h), [l2] = u.jml(u.i2, X, y, w, h), rata = l / n, sd = Math.sqrt(Math.max(0, l2 / n - rata * rata)); let v = o ? 4 + o / 40 : 0; v += sd * 2.4;
    const g = y > u.tx[1] ? y - u.tx[1] : u.tx[0] > y + h ? u.tx[0] - y - h : 0;
    if (pos === 'atas') v += y / 700; else if (pos === 'bawah') v += (1806 - y - h) / 700;
    else { v += g / 1000 + (y + h > 1720 ? .18 : 0) + (y < 240 ? .16 : 0); if (u.vis) { const a = u.vis.cy - u.vis.h * .40, b = u.vis.cy + u.vis.h * .14, t = Math.max(0, Math.min(b, y + h) - Math.max(a, y)); v += .5 * t / h; } }
    if (!best || v < best.v) best = { v, y, x: X, w, h, rata, sd, tindih: o };
  } if (best && !best.tindih) break; best = sela === 26 ? best : null; } return best && { ...best, kiri: u.kiri !== null };
}
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); return r * .3 + g * .59 + b * .11; };
function letak(P, i, src, arts, tl, baris) {
  const s = P.scenes[i], k = JSON.stringify([P.id, P.theme, i, { ...s, words: s.words.map(w => w.w) }, P.lbl?.[P.theme], P.title, P.lat, P.accent, P.head, P.cap.pos, P.cap.s, baris.map(b => b.length), !!arts.get(s.art), !!src?.img, Math.round(tl.d * 4)]); let q = tempat.get(k); if (q) return q;
  const u = ukur(P, i, src, arts, tl), th = THEMES[P.theme], pal = palette(th, s, i, P.accent, P); for (const z of [1, .88, .76, .66]) { const S = Math.round(46 * (P.cap.s || 1) * z); q = { ...cari(u, 864, baris[z === 1 ? 0 : z === .88 ? 1 : z === .76 ? 2 : 3].length * S * 1.2 + 6, P.cap.pos), S }; if (!q.tindih) break; }
  /* pola halus seperti raster tidak terbaca di gambar kecil, jadi templatenya disebut */
  const ramai = u.foto || q.sd > .085, tinta = pal.ink; q.kotak = q.sd > .115 || RASTER.has(P.theme) ? 1 : 0; q.ink = q.kotak ? '#ffffff' : ramai ? q.rata > .62 ? '#14110e' : '#ffffff' : Math.abs(lum(tinta) - q.rata) > .38 ? tinta : q.rata > .5 ? '#14110e' : '#ffffff'; q.bayang = !q.kotak && ramai && q.ink === '#ffffff' ? .8 : 0; if (tempat.size > 400) tempat.clear(); tempat.set(k, q); return q;
}

/* ---------- menggambar ---------- */
const RASTER = new Set(['dither', 'impak', 'pelacak', 'komik', 'duel']), TULISAN = ['Caveat', 'Reenie Beanie', 'Special Elite', 'VT323', 'Pinyon Script', 'Mea Culpa', 'Pirata One'];
const hurufCap = th => { const f = th.small; return !f || TULISAN.includes(f[0]) || f[1] < 300 ? ['Jost', 400] : f; };
function susun(E, f, S, w, ulang) { const sp = S * .27, L = [[]]; let x = 0; for (const e of E) { const m = adv(e.t, f, S, 0).w; if (x && x + sp + m > w) { L.push([]); x = 0; } L.at(-1).push({ ...e, x: x ? x + sp : 0, m }); x = (x ? x + sp : 0) + m; } if (L.length < 2 || ulang) return L; /* lebar baris disamakan supaya tidak ada satu kata tercecer di bawah */ let a = w * .5, b = w, hasil = L; for (let n = 0; n < 6; n++) { const t = (a + b) / 2, r = susun(E, f, S, t, 1); if (r.length > L.length) a = t; else { b = t; hasil = r; } } return hasil; }
/* 0 = kata belum diucapkan, 1 = sudah tampil penuh. Kata milik adegan berikutnya menunggu adegannya */
export const muncul = (e, i, lt) => e.i < i ? 1 : e.i > i ? 0 : eo((lt - e.a) / .2);
export function gambarCaption(x, P, i, lt, src, arts, hit, TL) {
  const L = halaman(P); let p = null; for (const q of L) { if (q[0].i < i || (q[0].i === i && q[0].a <= lt)) p = q; else break; } if (!p || p.at(-1).i < i) return;
  const th = THEMES[P.theme], k = P.cap.s || 1, st = P.cap.pos === 'atas' ? null : hit.strip; let f, S, B, X, Y, w, h, ink, kotak = 0, bayang = 0, rata = 1; x.save();
  if (st) { /* ruang kosong milik template sendiri, misalnya tepi bawah foto instan: ikut miring dan bergerak bersama kertasnya */
    x.setTransform(st.m); f = st.f; w = st.w; h = st.h; S = Math.round(st.S * k); B = susun(p, f, S, w); while (S > 24 && B.length * S * st.lh > h) B = susun(p, f, S -= 2, w); X = st.x; Y = st.y + (h - B.length * S * st.lh) / 2; ink = st.ink; rata = st.lh; const c = x.canvas.width / W, T = [[X, st.y], [X + w, st.y], [X, st.y + h], [X + w, st.y + h]].map(([a, b]) => [(st.m.a * a + st.m.c * b + st.m.e) / c, (st.m.b * a + st.m.d * b + st.m.f) / c]), a = T.map(t => t[0]), b = T.map(t => t[1]); hit.capBox = { x: Math.min(...a), y: Math.min(...b), w: Math.max(...a) - Math.min(...a), h: Math.max(...b) - Math.min(...b) };
  } else {
    f = hurufCap(th); /* tempatnya dihitung sekali untuk halaman terpanjang di adegan ini, supaya tidak berpindah di tengah adegan */
    const D = L.filter(q => q[0].i <= i && q.at(-1).i >= i), z = [1, .88, .76, .66].map(z => D.map(q => susun(q, f, Math.round(46 * k * z), 864)).sort((a, b) => b.length - a.length)[0]), q = letak(P, i, src, arts, TL[i], z); S = q.S; rata = 1.2; B = susun(p, f, S, q.w); X = q.x; w = q.w; h = q.h; ink = q.ink; bayang = q.bayang; kotak = q.kotak; Y = q.y + 3 + (h - 6 - B.length * S * rata) / 2; hit.capt = q; hit.capBox = { x: X, y: q.y, w, h };
  }
  B.forEach((b, n) => { const lb = b.at(-1).x + b.at(-1).m, x0 = X + (hit.capt?.kiri ? 0 : (w - lb) / 2), y = Y + n * S * rata + S * .93; if (kotak) { let r = 0; for (const e of b) { const u = muncul(e, i, lt); if (u > 0) r = Math.max(r, e.x + e.m * u); } if (r > 0) { x.fillStyle = 'rgba(12,10,9,.66)'; x.beginPath(); x.roundRect(x0 - S * .3, y - S * .93, r + S * .6, S * 1.24, S * .2); x.fill(); } } for (const e of b) { const u = muncul(e, i, lt); if (u <= 0) continue; if (bayang) { word(x, e.t, f, S, 0, '#000000', x0 + e.x, y + 3, bayang * u, Math.round(S * .26)); word(x, e.t, f, S, 0, '#000000', x0 + e.x, y + 2, bayang * .8 * u, Math.round(S * .09)); } word(x, e.t, f, S, 0, ink, x0 + e.x, y + 7 * (1 - u), .96 * u); } });
  x.restore();
}
/* tempat caption tiap adegan dihitung selagi menganggur, supaya pemutaran tidak tersendat di pergantian adegan. masih() = false menghentikannya */
export async function hangatkanCap(P, arts, masih) { if (!P.cap?.on) return; const TL = timeline(P), x = mk(8, 8).getContext('2d'); for (let i = 0; i < P.scenes.length; i++) { await new Promise(r => setTimeout(r, 12)); if (!masih()) return; try { gambarCaption(x, P, i, P.scenes[i].words.at(-1).a - P.scenes[i].a, null, arts, {}, TL); } catch { } } }
