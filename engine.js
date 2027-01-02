/* Klip by YMD: mesin gambar. Semua koordinat memakai kanvas logis 1080 x 1920. */
import { EFEK, DEPAN, KELOMPOK, efekDepan, efekKilat, guncang, lembarTerbakar } from './efek.js';
import { GAYA, OLAH, adeganGaya, polesGaya } from './gaya.js'; import { hias, catatHias, jdl } from './hias.js'; import { KUNCI, kunciFx, terangkah } from './huruf.js'; import { poles, transisi, campur, LAMA, setAksen } from './editor.js'; import { lamaBuka, gambarPembuka } from './pembuka.js'; import { gambarCaption } from './caption.js'; import { MOTION } from './motion.js'; import { GAYA2 } from './gaya2.js'; import { GAYA3 } from './gaya3.js'; import { GAYA4, OLAH4 } from './gaya4.js'; import { OLAH3 } from './rasa.js'; import { TR3, NAMA_TR3, LAMA3, KEL_TR, PASANG3, DEPAN3, P3, NAMA_EF3, KEL_EF } from './gerak3.js'; import { TR4, NAMA_TR4, LAMA4, DEPAN4, P4, NAMA_EF4, AES4, AKS4 } from './gerak4.js'; import { R as TRF, P as PAKHIR, TRANSISI, PASANG } from './editor.js';
export const W = 1080, H = 1920, FPS = 30, TR = .27;
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const pr = (t, a, b) => cl((t - a) / (b - a));
const eo = (x, p = 3) => 1 - (1 - cl(x)) ** p;
/* kurva gerak: cubic-bezier (x1,y1,x2,y2), y boleh lewat 1 supaya membal */
const bzc = new Map();
export function bez(e) { const k = e.join(); let f = bzc.get(k); if (f) return f; const [a, b, c, d] = e, X = u => 3 * a * u * (1 - u) ** 2 + 3 * c * u * u * (1 - u) + u ** 3, Y = u => 3 * b * u * (1 - u) ** 2 + 3 * d * u * u * (1 - u) + u ** 3; f = x => { if (x <= 0) return 0; if (x >= 1) return 1; let l = 0, h = 1; for (let i = 0; i < 18; i++) { const m = (l + h) / 2; X(m) < x ? l = m : h = m; } return Y((l + h) / 2); }; bzc.set(k, f); return f; }
export const EASE0 = [.22, .72, .3, 1], M0 = { x: 0, y: 0, s: 1, r: 0, o: 1 };
const eio = x => { x = cl(x); return x < .5 ? 8 * x ** 4 : 1 - ((-2 * x + 2) ** 4) / 2; };
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };

/* ---------- tema ---------- */
export const THEMES = {
  kliping: { name: 'Kliping', note: 'Kertas sobek hijau, foto sepia', big: ['Playfair Display', 900, 'italic'], small: ['Schibsted Grotesk', 400], track: -.025, trackS: -.03, upper: false, size: 330, center: true, keyInk: { terang: '#4a970b', gelap: '#a5e63c', aksen: '#fff3df' }, rim: '#ffe3c0',
    bg: { terang: { bg: '#ffb673', ink: '#2b1509' }, gelap: { bg: '#1d2410', ink: '#ffe6c8' }, aksen: { bg: '#5cab13', ink: '#ffffff' } }, accent: '#5cab13', foto: 'sepia', tr: 'sobek', grain: .10, sw: [['persik', '#ffb673'], ['hijau', '#5cab13'], ['sepia', '#a8703c'], ['tinta', '#2b1509']] },
  kertas: { name: 'Kertas', note: 'Kertas, hitam, satu merah', big: ['Inter Tight', 800], small: ['Inter Tight', 300], track: -.055, trackS: -.035, upper: false, size: 330,
    bg: { terang: { bg: '#e9e7e1', ink: '#131416' }, gelap: { bg: '#0a0a0b', ink: '#f7f6f4' }, aksen: { bg: '#c40e36', ink: '#ffffff' } }, accent: '#c40e36', foto: 'bw', tr: 'sapu', sw: [['kertas','#e9e7e1'],['merah','#c40e36'],['abu','#8d8c89'],['tinta','#0a0a0b']], grain: .10 },
  biru: { name: 'Cetak biru', note: 'Garis putih di kertas kalkir', big: ['IBM Plex Sans Condensed', 700], small: ['IBM Plex Sans Condensed', 300], track: -.025, trackS: -.01, upper: false, size: 340,
    bg: { terang: { bg: '#eef2f6', ink: '#0e3a78' }, gelap: { bg: '#0c2f66', ink: '#f2f7ff' }, aksen: { bg: '#ff5b2e', ink: '#ffffff' } }, accent: '#ff5b2e', foto: 'duo', duo: ['#0a2856', '#e8f1ff'], tr: 'geser', sw: [['kalkir','#eef2f6'],['oranye','#ff5b2e'],['garis','#8fb4e6'],['biru','#0c2f66']], grain: .05 },
  koran: { name: 'Koran', note: 'Cetak titik, stabilo kuning', big: ['Playfair Display', 900], small: ['Playfair Display', 400, 'italic'], track: -.03, trackS: -.01, upper: false, size: 300,
    bg: { terang: { bg: '#dededa', ink: '#121212' }, gelap: { bg: '#161616', ink: '#f1f1ee' }, aksen: { bg: '#ffdc00', ink: '#121212' } }, accent: '#ffdc00', foto: 'titik', tr: 'gunting', sw: [['koran','#dededa'],['stabilo','#ffdc00'],['abu','#8e8c86'],['tinta','#161616']], grain: .12 },
  panggung: { name: 'Panggung', note: 'Gelap, lampu sorot, huruf tinggi', big: ['Anton', 400], small: ['Barlow', 300], track: -.005, trackS: -.02, upper: true, size: 420,
    bg: { terang: { bg: '#e8eaee', ink: '#08090c' }, gelap: { bg: '#060608', ink: '#ffffff' }, aksen: { bg: '#2438ff', ink: '#ffffff' } }, accent: '#2438ff', foto: 'bw', tr: 'kedip', sw: [['lampu','#e8eaee'],['biru','#2438ff'],['baja','#7d8496'],['gelap','#060608']], grain: .09 },
  poster: { name: 'Poster', note: 'Blok warna besar yang berganti', big: ['Rubik', 900], small: ['Rubik', 300], track: -.05, trackS: -.03, upper: false, size: 310,
    bg: { terang: { bg: '#ffffff', ink: '#17130f' }, gelap: { bg: '#1d1a4a', ink: '#ffffff' }, aksen: { bg: '#ff4a1c', ink: '#17130f' } }, accent: '#ff4a1c', foto: 'warna', roll: ['#ff4a1c', '#ffc21a', '#2fb9a0', '#ff9fc4', '#7c8cff'], tr: 'blok', sw: [['putih','#ffffff'],['jingga','#ff4a1c'],['kuning','#ffc21a'],['ungu','#1d1a4a']], grain: .03 }
};
/* template baru lebih dulu, lalu enam template pertama */
{ const lama = { ...THEMES }; for (const k in lama) delete THEMES[k]; MOTION.baru = 1; MOTION.foto = 'warna'; GAYA.motion = MOTION; Object.assign(OLAH, OLAH3, OLAH4); Object.assign(TRF, TR3); Object.assign(TRANSISI, NAMA_TR3); Object.assign(LAMA, LAMA3); PASANG.push(...PASANG3); Object.assign(PAKHIR, P3); Object.assign(EFEK, NAMA_EF3); Object.assign(DEPAN, DEPAN3); Object.assign(KELOMPOK, KEL_EF); Object.assign(TRF, TR4); Object.assign(TRANSISI, NAMA_TR4); Object.assign(LAMA, LAMA4); Object.assign(PAKHIR, P4); Object.assign(EFEK, NAMA_EF4); Object.assign(DEPAN, DEPAN4); for (const [n, Q] of [['Aesthetic', AES4], ['Aksi', AKS4]]) { KEL_TR[n].unshift(...Q.tr); KELOMPOK[n].unshift(...Q.ef); } for (const Q of [GAYA4, GAYA3]) for (const k in Q) { Q[k].baru = 1; Q[k].foto = 'warna'; } for (const Q of [GAYA4, GAYA3, GAYA2]) for (const k in Q) GAYA[k] = Q[k]; Object.assign(THEMES, GAYA4, GAYA3, { motion: MOTION }, GAYA2, GAYA, lama); }
export const LAYOUTS = { orang: 'Pembicara', foto: 'Bingkai', penuh: 'Layar penuh', gambar: 'Gambar', kata: 'Kata saja' };
/* animasi kertas untuk seluruh klip: gerak patah-patah 12 gambar per detik, guntingan, lipatan, remasan, sobekan */
export const KERTAS = { '': 'Mati', stop: 'Stop motion', lipat: 'Lipat', remas: 'Remas', sobek: 'Sobek', bakar: 'Bakar' };
export const FX = { tegas: 'Tegas', ...KUNCI, potong: 'Terpotong', coret: 'Dicoret', getar: 'Bergetar', tumpuk: 'Bertumpuk' };
/* pola latar yang bisa ditambahkan di template mana pun */
export const POLA = { '': 'Bawaan', polos: 'Polos', gradasi: 'Gradasi', sorot: 'Lampu sorot', kotak: 'Kotak', titik: 'Titik', garis: 'Garis', sinar: 'Sinar', gelombang: 'Gelombang' };
export const BGS = { terang: 'Terang', gelap: 'Gelap', aksen: 'Warna' };

const FONTS = [['Inter Tight', 300], ['Inter Tight', 800], ['IBM Plex Sans Condensed', 300], ['IBM Plex Sans Condensed', 700], ['Playfair Display', 400, 'italic'], ['Playfair Display', 900], ['Anton', 400], ['Barlow', 300], ['Rubik', 300], ['Rubik', 900], ['Playfair Display', 900, 'italic'], ['Schibsted Grotesk', 400], ['Schibsted Grotesk', 500], ['Geist Mono', 400], ['Montserrat', 600], ['Montserrat', 900], ['Instrument Serif', 400], ['Instrument Serif', 400, 'italic'], ['VT323', 400], ['Special Elite', 400], ['Caveat', 700], ['Pirata One', 400], ['Unbounded', 800], ['Cormorant Garamond', 500, 'italic'], ['Cormorant Garamond', 400], ['Bodoni Moda', 500], ['Bodoni Moda', 500, 'italic'], ['Bodoni Moda', 800], ['Jost', 400], ['Pinyon Script', 400], ['Italiana', 400], ['Reenie Beanie', 400], ['Big Shoulders Display', 900], ['Barlow Condensed', 900, 'italic'], ['Barlow Condensed', 600], ['Chango', 400], ['Titan One', 400], ['Caprasimo', 400], ['Newsreader', 200], ['Mea Culpa', 400], ['Bagel Fat One', 400], ['Fredoka', 700], ['Gloock', 400], ['UnifrakturCook', 700], ['Sofia Sans Extra Condensed', 900, 'italic'], ['Knewave', 400]];
let fontsP;
export function loadFonts() {
  return fontsP ||= Promise.all(FONTS.map(async ([f, w, s = 'normal']) => {
    const ff = new FontFace(f, `url(font/${f.toLowerCase().replace(/ /g, '-')}-${w}-${s}.woff2)`, { weight: String(w), style: s });
    try { await ff.load(); document.fonts.add(ff); } catch (e) { console.warn('font', f, e); }
  }));
}
export const fstr = ([f, w, s], size) => `${s || 'normal'} ${w} ${size}px "${f}", "Helvetica Neue", Arial, sans-serif`;

/* ---------- teks ---------- */
const mcx = mk(4, 4).getContext('2d');
export function adv(txt, font, size, track) {
  mcx.font = fstr(font, size); const xs = []; let x = 0;
  for (let i = 0; i < txt.length; i++) {
    xs.push(x);
    const pair = i + 1 < txt.length ? mcx.measureText(txt[i] + txt[i + 1]).width - mcx.measureText(txt[i + 1]).width : mcx.measureText(txt[i]).width;
    x += pair + (txt[i] === ' ' ? Math.max(track, -.01) * size : track * size);
  }
  return { xs, w: Math.max(0, x - track * size) };
}
const spr = new Map();
/* sprite huruf: kanvas dengan teks, plus versi kabur dari pengecilan-pembesaran (tanpa ctx.filter, supaya jalan di Safari) */
export function sprite(txt, font, size, track, color, blur = 0) {
  const k = [txt, font.join(), size, track, color, blur].join('|'); let s = spr.get(k); if (s) return s;
  if (blur) {
    const b = sprite(txt, font, size, track, color, 0), pad = Math.ceil(blur * 2.4), q = Math.max(2, blur * .75);
    const sm = mk((b.c.width + 2 * pad) / q, (b.c.height + 2 * pad) / q), sx = sm.getContext('2d'); sx.imageSmoothingQuality = 'high'; sx.drawImage(b.c, pad / q, pad / q, b.c.width / q, b.c.height / q);
    const s2 = mk(sm.width, sm.height), s2x = s2.getContext('2d');
    for (const [dx, dy, a] of [[0, 0, 1], [1, 0, .5], [-1, 0, .33], [0, 1, .25], [0, -1, .2]]) { s2x.globalAlpha = a; s2x.drawImage(sm, dx, dy); }
    s = { c: s2, x: b.x + pad, y: b.y + pad, w: b.w, sw: b.c.width + 2 * pad, sh: b.c.height + 2 * pad };
  } else {
    const m = adv(txt, font, size, track), pad = Math.ceil(size * .16) + 4, c = mk(m.w + 2 * pad, size * 1.5 + 2 * pad), x = c.getContext('2d');
    x.font = fstr(font, size); x.fillStyle = color; x.textBaseline = 'alphabetic'; for (let i = 0; i < txt.length; i++) x.fillText(txt[i], pad + m.xs[i], pad + size * 1.08);
    s = { c, x: pad, y: pad + size * 1.08, w: m.w, sw: c.width, sh: c.height };
  }
  if (spr.size > 420) for (const o of [...spr.keys()].slice(0, 140)) spr.delete(o);
  spr.set(k, s); return s;
}
export function word(x, txt, font, size, track, color, px, py, a = 1, blur = 0, sc = 1) {
  if (a <= .01) return; const s = sprite(txt, font, size, track, color, Math.round(blur)); x.save(); x.globalAlpha *= a; x.translate(px + s.w * 0, py); 
  if (sc !== 1) { x.translate(s.w / 2, -size * .35); x.scale(sc, sc); x.translate(-s.w / 2, size * .35); }
  x.drawImage(s.c, -s.x, -s.y, s.sw, s.sh); x.restore();
}
const lay = new Map();
/* Susun teks satu adegan: baris ringan, kata kunci besar, baris ringan. */
export function layoutText(sc, th, o) {
  const key = JSON.stringify([sc.words.map(w => w.w), sc.key, sc.fx === 'tumpuk', th.name, o]); let L = lay.get(key); if (L) return L;
  const up = s => th.upper ? s.toUpperCase() : s, upK = s => th.upper || th.upperS ? s.toUpperCase() : s, n = sc.words.length, k0 = cl(sc.key?.[0] ?? n - 1, 0, n - 1), k1 = cl(sc.key?.[1] ?? k0, k0, n - 1);
  const X0 = o.x, WI = o.w;
  const build = (S, KS) => {
    const items = []; let y = 0;
    const lines = (from, to) => {
      let x = 0; const sp = S * (.24 + Math.max(0, th.trackS) * 1.1), st = items.length; let ln = 0;
      for (let i = from; i <= to; i++) { const t = upK(sc.words[i].w), w = adv(t, th.small, S, th.trackS).w; if (x && x + w > WI) { x = 0; ln++; } items.push({ i, t, x, y: y + (ln + 1) * S * 1.12 - S * .16, s: S, w }); x += w + sp; }
      if (to >= from) y += (ln + 1) * S * 1.12;
    };
    lines(0, k0 - 1);
    const kt = up(sc.words.slice(k0, k1 + 1).map(w => w.w).join(' ')), kw1 = adv(kt, th.big, 100, th.track).w / 100;
    let ks = Math.min(KS, WI / kw1); const cap = th.upper ? .86 : .80;
    if (ks < 118 && kt.includes(' ')) { // kata kunci panjang: pecah jadi dua baris
      const ws = kt.split(' '), h = Math.ceil(ws.length / 2), a = ws.slice(0, h).join(' '), b = ws.slice(h).join(' '); ks = Math.min(KS, WI / Math.max(adv(a, th.big, 100, th.track).w / 100, adv(b, th.big, 100, th.track).w / 100));
      for (const t of [a, b]) { y += ks * cap + S * .10; items.push({ i: k0, key: 1, t, x: 0, y, s: ks }); } y += ks * .16;
    } else { y += ks * cap + S * .10; items.push({ i: k0, key: 1, t: kt, x: 0, y, s: ks }); y += ks * ((th.big[2] === 'italic' ? /[fgjpqy,]/ : /[gjpqy,]/).test(kt) && !th.upper ? .24 : .08); }
    if (sc.fx === 'tumpuk') y += ks * .62;
    lines(k1 + 1, n - 1); return { items, h: y, ks };
  };
  let S = o.S, KS = Math.min(th.size, o.K), r;
  for (let q = 0; q < 14; q++) { r = build(S, KS); if (r.h <= o.h) break; S *= .92; KS *= .92; }
  const y0 = o.va === 'mid' ? o.y + (o.h - r.h) / 2 : o.va === 'bot' ? o.y + o.h - r.h : o.y;
  if (th.center || o.center) { const by = new Map(); for (const it of r.items) { const q = by.get(it.y) || [1e9, 0]; const iw = it.key ? adv(it.t, th.big, it.s, th.track).w : it.w; by.set(it.y, [Math.min(q[0], it.x), Math.max(q[1], it.x + iw)]); } for (const it of r.items) { const [a, b] = by.get(it.y); it.cx = (WI - (b - a)) / 2 - a; } for (const it of r.items) it.x += it.cx; }
  for (const it of r.items) { it.s = Math.round(it.s); it.x += X0; it.y += y0; }
  L = { items: r.items, top: y0, bot: y0 + r.h, ks: r.ks, x0: Math.min(...r.items.map(i => i.x)), x1: Math.max(...r.items.map(i => i.x + adv(i.t, i.key ? th.big : th.small, i.s, i.key ? th.track : th.trackS).w)) }; if (lay.size > 600) lay.clear(); lay.set(key, L); return L;
}

/* ---------- latar ---------- */
const bgc = new Map(); let noise;
export function rnd(seed) { let s = seed >>> 0 || 1; return () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 >>> 0, ((s ^ s >>> 13) >>> 0) / 4294967296); }
function noises() {
  if (noise) return noise; noise = [];
  for (let k = 0; k < 4; k++) { const c = mk(540, 960), x = c.getContext('2d'), d = x.createImageData(540, 960), r = rnd(k * 97 + 5); for (let i = 0; i < d.data.length; i += 4) { const v = (r() + r() + r()) * 85 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); noise.push(c); }
  return noise;
}
const kontras = (a, b) => { const f = h => { const v = [0, 2, 4].map(i => parseInt(h.replace('#', '').slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }, p = f(a), q = f(b); return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); };
/* warna aksen adegan: pilihan di adegan itu sendiri menang atas pilihan seluruh klip */
export const aksenDi = (P, sc) => sc?.ak || P.accent || THEMES[P.theme].accent;
export function palette(th, sc, idx, acc, P) { acc = sc.ak || acc;
  const L = sc.lat || P?.lat?.[sc.bg]; if (th.baru) { const b = { ...(th.bg[sc.bg] || th.bg.terang) }; /* latar atau tinta yang memang memakai warna aksen template ikut warna yang dipilih */ if (acc && acc !== th.accent) { if (b.bg === th.accent) { b.bg = acc; if (kontras(b.ink, acc) < 3) b.ink = terangkah(acc) ? '#121212' : '#ffffff'; } else if (b.ink === th.accent && kontras(acc, b.bg) >= 3) b.ink = acc; } if (L) { b.bg = L; if (kontras(b.ink, L) < 4) b.ink = terangkah(L) ? '#121212' : '#ffffff'; } const ka = th.key && th.key === th.accent && acc ? acc : th.key || b.ink; return { bg: b.bg, ink: b.ink, accent: acc || th.accent, key: ka !== b.ink && L && kontras(ka, L) < 2.2 && !['viral', 'kamera', 'komik', 'belakang'].includes(P?.theme) ? b.ink : ka }; }
  const r = paletLama(th, sc, idx, acc); if (!L) return r; r.bg = L; if (kontras(r.ink, L) < 4) r.ink = terangkah(L) ? '#121212' : '#ffffff'; if (kontras(r.key, L) < 2.4) r.key = r.ink; if (r.accent.toLowerCase() === L.toLowerCase()) r.accent = r.ink; return r;
}
function paletLama(th, sc, idx, acc) {
  const b = { ...(th.bg[sc.bg] || th.bg.terang) }; let accent = acc || th.accent;
  if (acc && sc.bg === 'aksen') b.bg = acc;
  if (th.roll && !acc) { const c = th.roll[idx % th.roll.length]; accent = c; if (sc.bg === 'aksen') b.bg = c; }
  if (sc.bg === 'aksen') accent = th.roll ? (th.roll[(idx + 2) % th.roll.length]) : b.ink === '#ffffff' ? th.bg.gelap.bg : '#ffffff';
  if (sc.bg === 'aksen') { const h = b.bg.replace('#', ''), l = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); b.ink = (l[0] * .299 + l[1] * .587 + l[2] * .114) > 150 ? '#121212' : '#ffffff'; }
  return { bg: b.bg, ink: b.ink, accent, key: th.keyInk ? (sc.bg === 'terang' && acc ? acc : th.keyInk[sc.bg] || b.ink) : b.ink };
}
function backdrop(tid, bgk, col, ink) {
  const k = [tid, bgk, col].join('|'); let c = bgc.get(k); if (c) return c; c = mk(540, 960); const x = c.getContext('2d'); x.scale(.5, .5); x.fillStyle = col; x.fillRect(0, 0, W, H); const r = rnd(11);
  const vig = (a) => { const g = x.createRadialGradient(540, 860, 500, 540, 960, 1300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  if (tid === 'kertas') { for (let i = 0; i < 900; i++) { x.strokeStyle = r() > .5 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.05)'; x.beginPath(); const X = r() * W, Y = r() * H, a = r() * 6; x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * 26, Y + Math.sin(a) * 26); x.stroke(); } vig(bgk === 'aksen' ? .28 : .07); if (bgk === 'gelap') cone(x, 540, .30); }
  if (tid === 'biru') { x.strokeStyle = ink; for (let i = 0; i <= 36; i++) { x.globalAlpha = i % 6 ? .07 : .17; x.lineWidth = i % 6 ? 1.5 : 2.5; x.beginPath(); x.moveTo(i * 30, 0); x.lineTo(i * 30, H); x.stroke(); } for (let i = 0; i <= 64; i++) { x.globalAlpha = i % 6 ? .07 : .17; x.lineWidth = i % 6 ? 1.5 : 2.5; x.beginPath(); x.moveTo(0, i * 30); x.lineTo(W, i * 30); x.stroke(); } x.globalAlpha = 1; vig(.16); }
  if (tid === 'koran') { x.globalAlpha = .07; x.fillStyle = ink; for (let i = 0; i < 2600; i++) { x.beginPath(); x.arc(r() * W, r() * H, r() * 2.2, 0, 7); x.fill(); } x.globalAlpha = 1; vig(.08); }
  if (tid === 'panggung') { if (bgk === 'gelap') { cone(x, 330, .42, -.12); cone(x, 760, .36, .12); } vig(bgk === 'terang' ? .2 : .4); }
  if (tid === 'kliping') { for (let i = 0; i < 700; i++) { x.strokeStyle = r() > .5 ? 'rgba(90,40,0,.05)' : 'rgba(255,255,255,.07)'; x.beginPath(); const X = r() * W, Y = r() * H, a = r() * 6; x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * 34, Y + Math.sin(a) * 34); x.stroke(); } const g = x.createRadialGradient(540, 700, 100, 540, 900, 1250); g.addColorStop(0, 'rgba(255,240,215,.22)'); g.addColorStop(1, bgk === 'terang' ? 'rgba(150,60,0,.20)' : 'rgba(0,0,0,.30)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  bgc.set(k, c); if (bgc.size > 40) bgc.delete(bgc.keys().next().value); return c;
}
function cone(x, cx, a, lean = 0) { x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.5, `rgba(255,255,255,${a * .3})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; for (let i = 0; i < 9; i++) { const w = .5 + i * .10; x.globalAlpha = .16; x.beginPath(); x.moveTo(cx - 22, -20); x.lineTo(cx + 22, -20); x.lineTo(cx + lean * 1500 + 420 * w, 1500); x.lineTo(cx + lean * 1500 - 420 * w, 1500); x.fill(); } x.restore(); }

/* ---------- footage ---------- */
const tmp = {}; const T = (n, w, h) => { let c = tmp[n]; if (!c) c = tmp[n] = mk(w, h); if (c.width !== (w | 0) || c.height !== (h | 0)) { c.width = w | 0; c.height = h | 0; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); return [c, x]; };
let dotP;
function dots() { if (dotP) return dotP; const s = 10, c = mk(s, s), x = c.getContext('2d'); const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s * .62); g.addColorStop(0, '#000'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, s, s); return dotP = c; }
/* ambil potongan video -> kanvas w x h dengan perlakuan warna tema. crop {x,y,w,h} dalam piksel sumber */
/* pola dan cahaya tambahan di atas latar */
export function latarPola(x, P, sc, pal, C) {
  const p = sc.pola ?? P.pola; if (!p) return; const t = C?.g ?? 0, c = pal.ink.replace('#', ''), v = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)).join(), k = a => `rgba(${v},${a})`; x.save(); if (p === 'polos') { x.fillStyle = pal.bg; x.fillRect(-60, -60, W + 120, H + 120); }
  if (p === 'gradasi') { const g = x.createLinearGradient(0, 0, W * .5, H); g.addColorStop(0, pal.bg); g.addColorStop(1, pal.accent); x.fillStyle = g; x.fillRect(-60, -60, W + 120, H + 120); }
  if (p === 'sorot') { x.fillStyle = pal.bg; x.fillRect(-60, -60, W + 120, H + 120); const X = 540 + Math.sin(t * .5) * 160, g = x.createRadialGradient(X, 760, 40, X, 860, 1150); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(.45, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.50)'); x.fillStyle = g; x.fillRect(-60, -60, W + 120, H + 120); }
  if (p === 'kotak') { x.strokeStyle = k(.16); x.lineWidth = 2; const s = 72, o = (t * 14) % s; x.beginPath(); for (let i = -60 - s + o; i < W + 60; i += s) { x.moveTo(i, -60); x.lineTo(i, H + 60); } for (let j = -60 - s + o; j < H + 60; j += s) { x.moveTo(-60, j); x.lineTo(W + 60, j); } x.stroke(); }
  if (p === 'titik') { x.fillStyle = k(.20); for (let j = 0; j < 42; j++) for (let i = 0; i < 24; i++) { const r = 4 + 4 * Math.sin(t * 1.4 + i * .4 + j * .3); x.beginPath(); x.arc(i * 48 + (j % 2) * 24, j * 48, r, 0, 7); x.fill(); } }
  if (p === 'garis') { x.strokeStyle = k(.13); x.lineWidth = 20; const o = (t * 26) % 70; x.beginPath(); for (let i = -H; i < W + 200; i += 70) { x.moveTo(i + o, H + 60); x.lineTo(i + o + H * .7, -60); } x.stroke(); }
  if (p === 'sinar') { x.fillStyle = k(.10); x.translate(540, 1000); x.rotate(t * .07); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 1900, Math.sin(a) * 1900); x.lineTo(Math.cos(a + .22) * 1900, Math.sin(a + .22) * 1900); x.fill(); } }
  if (p === 'gelombang') for (let j = 0; j < 6; j++) { x.fillStyle = k(.05); x.beginPath(); x.moveTo(-60, H + 60); for (let i = -60; i <= W + 60; i += 40) x.lineTo(i, 640 + j * 210 + Math.sin(i * .006 + t * .7 + j * 1.1) * (60 + j * 9)); x.lineTo(W + 60, H + 60); x.fill(); }
  x.restore();
}
function footage(n, img, crop, w, h, th, dim = 1) {
  const [c, x] = T(n, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, w, h);
  if (th.foto !== 'warna') { x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .55; x.drawImage(c, 0, 0); x.globalAlpha = 1; }
  if (th.foto === 'duo') { x.globalCompositeOperation = 'multiply'; x.fillStyle = th.duo[1]; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'screen'; x.fillStyle = th.duo[0]; x.fillRect(0, 0, w, h); }
  if (th.foto === 'sepia') { x.globalCompositeOperation = 'multiply'; x.fillStyle = '#ffd3a1'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'screen'; x.fillStyle = '#3a1c08'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'soft-light'; x.globalAlpha = .5; x.fillStyle = x.createPattern(dots(), 'repeat'); x.save(); x.rotate(.6); x.fillRect(-w, -h, w * 3, h * 3); x.restore(); x.globalAlpha = 1; }
  if (th.foto === 'titik') { x.globalCompositeOperation = 'hard-light'; x.globalAlpha = .55; x.fillStyle = x.createPattern(dots(), 'repeat'); x.save(); x.rotate(.35); x.fillRect(-w, -h, w * 3, h * 3); x.restore(); x.globalAlpha = 1; }
  if (dim < 1) { x.globalCompositeOperation = 'multiply'; const v = Math.round(dim * 255); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, 0, w, h); }
  x.globalCompositeOperation = 'source-over'; return c;
}
/* kotak potong rasio w:h yang memuat orang (box ternormalisasi) */
function cropFor(f, box, w, h, tight = 1.25) {
  const ar = w / h; let ch = f.h, cw = ch * ar; if (cw > f.w) { cw = f.w; ch = cw / ar; }
  let cx = f.w / 2, cy = f.h / 2;
  if (box) { const bh = (box.y1 - box.y0) * f.h * tight, bw = (box.x1 - box.x0) * f.w * tight; const s = cl(Math.max(bh / ch, bw / cw), .45, 1); cw *= s; ch *= s; cx = (box.x0 + box.x1) / 2 * f.w; cy = (box.y0 * f.h) + ch * .5 - ch * .10; }
  return { x: cl(cx - cw / 2, 0, f.w - cw), y: cl(cy - ch / 2, 0, f.h - ch), w: cw, h: ch };
}
function cutout(src, box, th, dim, tw, thh) {
  // potong orang: area = kotak orang diperluas
  const b = box || { x0: .2, y0: .05, x1: .8, y1: 1 }, f = src; const px = .06, x0 = cl(b.x0 - px), x1 = cl(b.x1 + px), y0 = cl(b.y0 - .12), y1 = 1;
  const crop = { x: x0 * f.w, y: y0 * f.h, w: (x1 - x0) * f.w, h: (y1 - y0) * f.h }; const s = Math.min(tw / crop.w, thh / crop.h), w = crop.w * s, h = crop.h * s;
  const c = footage('cut', f.img, crop, w, h, th, dim), x = c.getContext('2d'); x.globalCompositeOperation = 'destination-in'; x.imageSmoothingQuality = 'high'; x.drawImage(f.mask, x0 * f.mask.width, y0 * f.mask.height, (x1 - x0) * f.mask.width, (y1 - y0) * f.mask.height, 0, 0, w, h); x.globalCompositeOperation = 'source-over';
  return th.rim ? rim(c, th.rim) : c;
}

/* tepi kertas di sekeliling potongan, seperti stiker */
function rim(c, col, d = 7) { const [a, ax] = T('rimA', c.width, c.height); ax.drawImage(c, 0, 0); ax.globalCompositeOperation = 'source-in'; ax.fillStyle = col; ax.fillRect(0, 0, a.width, a.height); const [o, x] = T('rimB', c.width, c.height); for (let i = 0; i < 10; i++) x.drawImage(a, Math.cos(i * .628) * d, Math.sin(i * .628) * d); x.drawImage(c, 0, 0); return o; }
/* kertas sobek: tepi bergerigi dengan serat terang */
const tornC = new Map();
function edge(w, h, r, amp) { const P = [], side = (x0, y0, x1, y1, nx, ny) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.round(L / 13)); let q = 0; for (let i = 0; i < n; i++) { q = q * .72 + (r() - .5) * amp * 1.5; const u = i / n, k = q + (r() - .5) * amp * .7; P.push([x0 + (x1 - x0) * u + nx * k, y0 + (y1 - y0) * u + ny * k]); } }; side(0, 0, w, 0, 0, 1); side(w, 0, w, h, 1, 0); side(w, h, 0, h, 0, 1); side(0, h, 0, 0, 1, 0); return P; }
function torn(w, h, seed, col, rimc) { w = Math.round(w / 20) * 20; h = Math.round(h / 20) * 20; const k = [w, h, seed, col].join(); let c = tornC.get(k); if (c) return c; const p = 40, r = rnd(seed * 131 + 7); c = mk((w + 2 * p) / 1.5, (h + 2 * p) / 1.5); const x = c.getContext('2d'); x.scale(1 / 1.5, 1 / 1.5); x.translate(p, p); const A = edge(w, h, r, 15), poly = (Q, d) => { x.beginPath(); Q.forEach(([a, b], i) => { const dx = a < w / 2 ? d : -d, dy = b < h / 2 ? d : -d; i ? x.lineTo(a + dx, b + dy) : x.moveTo(a + dx, b + dy); }); x.closePath(); x.fill(); }; for (let i = 5; i > 0; i--) { x.fillStyle = 'rgba(40,15,0,.045)'; x.save(); x.translate(0, 5 + i * 3); poly(A, -i * 2); x.restore(); } x.fillStyle = rimc; poly(A, 0); const B = A.map(([a, b]) => [a + (r() - .5) * 5, b + (r() - .5) * 5]); x.fillStyle = col; poly(B, 8); x.save(); x.clip(); for (let i = 0; i < 260; i++) { x.strokeStyle = r() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,30,0,.07)'; const X = r() * w, Y = r() * h, a = r() * 6; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * 30, Y + Math.sin(a) * 30); x.stroke(); } x.restore(); c.w = w; c.h = h; c.p = p; tornC.set(k, c); if (tornC.size > 60) tornC.delete(tornC.keys().next().value); return c; }
function paper(x, cx, cy, w, h, seed, col, rimc, rot = 0, a = 1) { const c = torn(w, h, seed, col, rimc); x.save(); x.globalAlpha *= a; x.translate(cx, cy); x.rotate(rot); x.drawImage(c, -c.w / 2 - c.p, -c.h / 2 - c.p, c.w + 2 * c.p, c.h + 2 * c.p); x.restore(); }
/* warna foto: asli, atau ikut tema. Tanpa pilihan: video ikut template, foto hanya diwarnai di Kliping */
export const warnaFoto = (P, sc) => { const v = sc.asli ?? P.asli; const f = THEMES[P.theme].foto; if (THEMES[P.theme].baru) return v ? 'asli' : 'tema'; return v === undefined ? (f === 'sepia' || (sc.lay !== 'gambar' && f !== 'warna') ? 'tema' : 'asli') : v ? 'asli' : 'tema'; };
const temaFoto = (P, sc, th) => { const v = sc.asli ?? P.asli; return v === undefined ? th : v ? { ...th, foto: 'warna' } : { ...th, ikut: 1, ...(th.foto === 'warna' ? { foto: 'duo', duo: ['#1d1a4a', '#fff1d6'] } : {}) }; };
function toned(art, th) {
  if (!art.url || /^data:image\/svg/.test(art.url) || th.foto === 'warna' || (th.foto !== 'sepia' && !th.ikut)) return art.img; const kk = th.foto + (th.duo || ''), ada = (art.ton ||= {})[kk]; if (ada) return ada;
  const k = Math.min(1, 900 / Math.max(art.w, art.h)), c = mk(art.w * k, art.h * k), x = c.getContext('2d'); x.drawImage(art.img, 0, 0, c.width, c.height); const f = (op, col, a = 1) => { x.globalCompositeOperation = op; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); x.globalAlpha = 1; };
  if (th.foto === 'sepia') { f('color', '#b07a45'); f('multiply', '#ffdcb4', .8); f('soft-light', x.createPattern(dots(), 'repeat'), .3); } else { f('saturation', '#808080'); if (th.foto === 'duo') { f('multiply', th.duo[1]); f('screen', th.duo[0]); } if (th.foto === 'titik') f('hard-light', x.createPattern(dots(), 'repeat'), .4); }
  x.globalCompositeOperation = 'destination-in'; x.drawImage(art.img, 0, 0, c.width, c.height); return art.ton[kk] = c;
}

/* cuplikan video di adegan: satu bingkai dari lembarnya, bolak-balik supaya tidak putus kalau adegannya lebih panjang, lalu diberi tepi putih seperti foto cetak */
const bingC = new Map(); function bingkai(a, t, th) {
  const v = a.vid, u = Math.floor(Math.max(0, t) * v.fps + .001) % (2 * v.n - 2), i = u < v.n ? u : 2 * v.n - 2 - u; a.no ||= ++bingN; const kk = [a.no, i, th.foto, th.ikut || '', th.duo || ''].join('|'); let r = bingC.get(kk); if (r) return r;
  const c = mk(v.w, v.h); c.getContext('2d').drawImage(a.img, i % v.kol * v.w, Math.floor(i / v.kol) * v.h, v.w, v.h, 0, 0, v.w, v.h); const f = toned({ img: c, w: v.w, h: v.h, url: 'v' }, th), p = Math.round(Math.max(v.w, v.h) * .028), o = mk(v.w + p * 2, v.h + p * 2), x = o.getContext('2d'); x.fillStyle = '#fbf8f1'; x.fillRect(0, 0, o.width, o.height); x.drawImage(f, p, p, v.w, v.h);
  r = { img: o, w: o.width, h: o.height, url: '' }; bingC.set(kk, r); if (bingC.size > 28) bingC.delete(bingC.keys().next().value); return r;
} let bingN = 0;
/* kredit yang ditempel di gambar: tulisan pemakai kalau ada, selain itu nama pembuat dan lisensinya */
export function kreditGambar(P, k) { const a = P.arts?.[k], m = P.kred?.[k] ?? P.kred?.[a?.dari]; if (m !== undefined) return m.trim().slice(0, 70); const f = a?.foto; if (!f) return ''; const o = f.oleh === 'tidak diketahui' ? '' : f.oleh.length > 34 ? f.oleh.slice(0, 32).trim() + '...' : f.oleh; return (a.vid ? 'Video: ' : 'Foto: ') + [o, f.lis].filter(Boolean).join(', '); }
function labelKredit(x, s, w, h, a) { if (!s || a <= 0) return; x.save(); x.globalAlpha *= a; x.font = fstr(['Schibsted Grotesk', 500], 25); x.textBaseline = 'middle'; x.textAlign = 'left'; const mw = Math.max(260, w - 44), tw = Math.min(mw - 28, x.measureText(s).width), bx = -Math.max(w, tw + 28) / 2 + (w > tw + 72 ? 22 : 0), by = h / 2 - 64; x.fillStyle = 'rgba(12,10,8,.72)'; x.beginPath(); x.roundRect ? x.roundRect(bx, by, tw + 28, 42, 6) : x.rect(bx, by, tw + 28, 42); x.fill(); x.fillStyle = '#ffffff'; x.fillText(s, bx + 14, by + 22, tw); x.restore(); }
/* ---------- animasi kertas ---------- */
const KFPS = 12, acak = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
/* tekstur kertas kusut: lipatan acak dengan sisi terang dan gelap, abu-abu tengah supaya bisa ditumpuk */
let kusutC; function kusut() {
  if (kusutC) return kusutC; kusutC = []; for (let v = 0; v < 3; v++) { const w = 540, h = 960, c = mk(w, h), x = c.getContext('2d'), r = rnd(v * 71 + 19); x.fillStyle = '#808080'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI, px = r() * w, py = r() * h, L = 120 + r() * 420, b = 26 + r() * 120, k = .10 + r() * .22; x.save(); x.translate(px, py); x.rotate(a); const g = x.createLinearGradient(0, -b, 0, b); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.49, `rgba(255,255,255,${k})`); g.addColorStop(.5, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(-L, 0); x.lineTo(-L * .3, -b); x.lineTo(L * .5, -b * .8); x.lineTo(L, 0); x.lineTo(L * .4, b); x.lineTo(-L * .5, b * .7); x.closePath(); x.fill(); x.strokeStyle = `rgba(255,255,255,${k * .8})`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-L, 0); x.lineTo(L, 0); x.stroke(); x.restore(); }
    kusutC.push(c); } return kusutC;
}
/* guntingan kertas: gambar diberi tepi putih dan bayangan, disimpan sekali per gambar */
const gunting = new WeakMap(); function stiker(img, w0, h0) {
  let c = gunting.get(img); if (c) return c; const k = Math.min(1, 900 / Math.max(w0, h0)), p = 34, w = Math.round(w0 * k), h = Math.round(h0 * k), a = mk(w + p * 2, h + p * 2), ax = a.getContext('2d'); ax.drawImage(img, p, p, w, h); const s = mk(a.width, a.height), sx = s.getContext('2d'); sx.drawImage(a, 0, 0); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#fffaf0'; sx.fillRect(0, 0, s.width, s.height);
  const tepi = mk(a.width, a.height), tx = tepi.getContext('2d'), r = rnd(w * 3 + h); for (let i = 0; i < 22; i++) { const g = i / 22 * 2 * Math.PI, d = 12 + r() * 4; tx.drawImage(s, Math.cos(g) * d, Math.sin(g) * d); } const b = mk(a.width, a.height), bx = b.getContext('2d'); bx.drawImage(tepi, 0, 0); bx.globalCompositeOperation = 'source-in'; bx.fillStyle = '#1c0e04'; bx.fillRect(0, 0, b.width, b.height);
  c = mk(a.width, a.height); const x = c.getContext('2d'); for (let i = 5; i > 0; i--) { x.globalAlpha = .06; x.drawImage(b, 2 + i, 4 + i * 2.4); } x.globalAlpha = 1; x.drawImage(tepi, 0, 0); x.drawImage(a, 0, 0); c.isi = tepi; c.k = k; c.p = p; gunting.set(img, c); return c;
}
/* gambar masuk: q 0 ke 1 */
function kertasMasuk(x, c, w, h, q, K, st, idx) {
  if (K === 'lipat' && q < 1) { const n = 3, sh = c.height / n, dh = h / n; let y = -h / 2; for (let j = 0; j < n; j++) { const u = j ? cl(q * 2.1 - (j - 1) * .95) : 1, f = Math.sin(u * Math.PI / 2); if (f <= .02) break; const hj = dh * f; x.drawImage(c, 0, sh * j, c.width, sh, -w / 2, y, w, hj + .6); if (j && f < 1) { x.save(); x.globalAlpha *= (1 - f) * .6; x.drawImage(gelap(c), 0, sh * j, c.width, sh, -w / 2, y, w, hj + .6); x.restore(); } y += hj; } return; }
  if (K === 'remas' && q < 1) { const [o, ox] = T('remas', c.width, c.height); ox.save(); const R = Math.hypot(c.width, c.height) * .5 * (.34 + .8 * q), n = 17; ox.beginPath(); for (let i = 0; i < n; i++) { const g = i / n * 2 * Math.PI, d = R * (1 + acak(i, st + idx) * .24 * (1 - q)); ox.lineTo(c.width / 2 + Math.cos(g) * d, c.height / 2 + Math.sin(g) * d); } ox.closePath(); ox.clip(); ox.drawImage(c, 0, 0); ox.restore(); const t = kusut()[st % 3]; ox.save(); ox.globalCompositeOperation = 'source-atop'; ox.globalAlpha = Math.min(1, 1.15 * (1 - q)); ox.drawImage(o2(t), 0, 0, 300, 300 * c.height / c.width, 0, 0, c.width, c.height); ox.restore(); const s = .5 + .5 * q; x.rotate((1 - q) * .8 * (idx % 2 ? 1 : -1)); x.drawImage(o, -w * s / 2, -h * s / 2, w * s, h * s); return; }
  x.drawImage(c, -w / 2, -h / 2, w, h);
}
const gelapC = new WeakMap(); function gelap(c) { let g = gelapC.get(c); if (g) return g; g = mk(c.width, c.height); const x = g.getContext('2d'); x.drawImage(c.isi || c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1c0e04'; x.fillRect(0, 0, g.width, g.height); gelapC.set(c, g); return g; }
/* bayangan lipatan tembus pandang dari tekstur kusut: gelap di sisi teduh, terang di sisi kena cahaya */
const o2C = new WeakMap(); function o2(t) { let c = o2C.get(t); if (c) return c; c = mk(t.width, t.height); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(t, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { const v = p[i] - 128; p[i] = p[i + 1] = p[i + 2] = v > 0 ? 255 : 0; p[i + 3] = Math.min(235, Math.abs(v) * 3.4); } x.putImageData(d, 0, 0); o2C.set(t, c); return c; }

/* ---------- adegan ---------- */
export function sceneLay(sc, hasV, hasArt) { let l = sc.lay; if ((l === 'orang' || l === 'foto' || l === 'penuh') && !hasV) l = hasArt ? 'gambar' : 'kata'; if (l === 'gambar' && !hasArt) l = hasV ? 'foto' : 'kata'; return l; }
export const boxOf = (l, th) => th?.baru ? (l === 'kata' ? th.kata : th.box) : l === 'kata' ? { x: 72, y: 300, w: 936, h: 1290, S: 150, K: 460, va: 'mid' } : l === 'penuh' ? { x: 72, y: 1050, w: 936, h: 640, S: 112, K: 330, va: 'bot' } : { x: 66, y: 196, w: 948, h: l === 'foto' ? 470 : 500, S: 112, K: 330, va: 'top' };
export function drawScene(x, P, idx, t, src, arts, o = {}) {
  if (THEMES[P.theme].baru) return adeganGaya(x, P, idx, t, src, arts, o);
  const sc = P.scenes[idx], tid = P.theme, th = THEMES[tid], thF = temaFoto(P, sc, th), hasV = !!(src && src.img), art0 = sc.art && (arts.get(sc.art + '@' + sc.bg) || arts.get(sc.art)), art = art0?.vid ? bingkai(art0, t, thF) : art0, l = sceneLay(sc, hasV, !!art), dur = sc.b - sc.a, pal = palette(th, sc, idx, P.accent, P);
  const bgk = l === 'penuh' ? 'gelap' : sc.bg, on = i => (sc.words[i].a - sc.a) - .04, k0 = cl(sc.key?.[0] ?? sc.words.length - 1, 0, sc.words.length - 1), tk = on(k0);
  if (l === 'penuh') { pal.bg = P.lat?.gelap || th.bg.gelap.bg; pal.ink = '#ffffff'; pal.accent = aksenDi(P, sc); }
  x.save(); x.imageSmoothingQuality = 'high'; x.drawImage(backdrop(tid, bgk, pal.bg, pal.ink), 0, 0, W, H); if (l !== 'penuh') latarPola(x, P, sc, pal, { g: (o.t0 || 0) + t });
  if (sc.fx === 'getar' && t > tk) { const a = 26 * Math.exp(-6 * (t - tk)); x.translate(a * Math.sin(t * 71), a * Math.cos(t * 83)); }
  const ef = EFEK[sc.efek] ? sc.efek : ''; if (ef) { const [gx, gy] = guncang(ef, t, tk); if (gx || gy) x.translate(gx, gy); }
  const isPic = l !== 'kata' && l !== 'penuh'; const phot = l === 'orang' || l === 'foto' || l === 'gambar';
  const box = boxOf(l);
  const L = layoutText(sc, th, box), E = sc.e ? bez(sc.e) : null, ez = (u, p) => E ? E(cl(u)) : eo(u, p), klip = tid === 'kliping', hit = o.hit || {}, KD = E ? .42 : .22;
  const mv = (m, cx, cy) => { if (!m) return; x.translate(cx + m.x, cy + m.y); x.rotate(m.r * Math.PI / 180); x.scale(m.s, m.s); x.translate(-cx, -cy); x.globalAlpha *= m.o; };
  const kw = L.items.find(i => i.key), K = P.kertas && KERTAS[P.kertas] ? P.kertas : '', st = K ? Math.round((o.t0 + t) * KFPS) : 0, s3 = Math.floor(st / 2), gt = (a, b) => K ? acak(s3 + idx * 7, a) * b : 0;
  // kata bayangan
  if (sc.fx === 'tegas' && l !== 'penuh' && tid !== 'biru' && kw && t > tk - .05) { const a = eo(pr(t, tk - .05, tk + .35)) * (tid === 'poster' ? .10 : .16); word(x, kw.t, th.big, 640, th.track, pal.ink, 60 - 46 * (t - tk) - 80, (l === 'kata' ? 1500 : 900), a, 26); }
  motif(x, tid, bgk, pal, l, t, idx, dur);
  const gy = 1290, ent = ez(pr(t, -.05, .42));
  x.save(); hit.vis = null;
  if (l === 'orang') {
    const top = Math.max(L.bot + 20, 560); hit.vis = { cx: 540, cy: (top + H) / 2, w: 900, h: H - top }; if (klip) paper(x, 540, 1330 + 90 * (1 - ent), 860, 900, idx % 7 + 1, pal.accent, th.rim, (idx % 2 ? 1 : -1) * .02); mv(sc.m, hit.vis.cx, hit.vis.cy);
    if (tid === 'kertas' && bgk === 'terang') disc(x, 540, 1330, (430 + 8 * t) * (.92 + .08 * ent), pal.accent);
    if (src.mask) { const c = cutout(src, src.box, thF, bgk === 'gelap' ? .82 : 1, 1080, H - Math.max(L.bot - 60, 560)); const w = c.width, h = c.height, s = 1 + .02 * t; x.drawImage(c, 540 - w * s / 2, H - h * s + 60 * (1 - ent), w * s, h * s); if (bgk === 'gelap') fade(x, pal.bg, 1500, H, .85); }
    else { const w = 1080, h = H - Math.max(L.bot + 40, 700); x.drawImage(footage('ft', src.img, cropFor(src, src.box, w, h), w, h, thF), 0, H - h); }
  }
  if (l === 'foto') {
    const y = Math.max(L.bot + 104, 660), h = 1670 - y, w = 820, fx = 92, z = 1 + .05 * pr(t, 0, dur); const c0 = cropFor(src, src.box, w, h), cw = c0.w / z, ch = c0.h / z;
    hit.vis = { cx: fx + w / 2, cy: y + h / 2, w, h }; if (klip) { paper(x, fx + w / 2 + 40, y + h / 2 - 20 + 90 * (1 - ent), w + 90, h + 110, idx % 7 + 1, pal.accent, th.rim, .03); } mv(sc.m, hit.vis.cx, hit.vis.cy);
    if (klip) paper(x, fx + w / 2, y + h / 2, w + 44, h + 44, idx % 5 + 11, th.rim, '#fff6e8', -.008); else if (tid === 'biru') frameLines(x, fx, y, w, h, pal.ink); else { x.fillStyle = pal.accent; const q = 1 - ent; x.fillRect(fx + 116 + 34 * q, y - 62 + 40 * q, w, h + 24); }
    if (!klip) shadow(x, fx, y, w, h); x.drawImage(footage('ft', src.img, { x: c0.x + (c0.w - cw) / 2, y: c0.y + (c0.h - ch) / 2, w: cw, h: ch }, w, h, thF), fx, y);
  }
  if (l === 'penuh') { const z = 1 + .06 * pr(t, 0, dur), c0 = cropFor(src, src.box, W, H, 1.7), cw = c0.w / z, ch = c0.h / z; x.drawImage(footage('ft', src.img, { x: c0.x + (c0.w - cw) / 2, y: c0.y + (c0.h - ch) / 2, w: cw, h: ch }, 810, 1440, thF, .9), 0, 0, W, H); fade(x, '#000000', 820, H, .92); }
  if (l === 'gambar') {
    const top = Math.max(L.bot + 30, 560), cy = (top + 1800) / 2, mh = 1800 - top, r = art.w / art.h, s = Math.min(930 / art.w, (mh - 14) / (art.h * (1 + .02 * Math.min(5, dur + .4)))) /* sudah menghitung gerak membesarnya, supaya foto tegak tidak menyentuh tulisan */, tg = Math.min(tk, .55) + (K === 'lipat' || K === 'remas' ? .38 : 0) /* gambar masuk di awal adegan, tidak menunggu kata kunci; lipatan dan remasan menunggu halamannya terbuka */, q = ez(pr(t, tg - .55, tg + .05), 3), fl = Math.sin(t * 1.4) * 6, z = 1 + .02 * t, w = art.w * s * z, h = art.h * s * z;
    if ((tid === 'kertas') && bgk === 'terang') disc(x, 540, cy + 10, Math.min(430, mh * .46) * (.9 + .1 * ent), pal.accent);
    hit.vis = { cx: 540, cy, w: art.w * s, h: art.h * s }; if (klip) paper(x, 540, cy + 24 + 120 * (1 - ent), 800, Math.min(mh * .82, 940), idx % 7 + 1 + (K ? Math.floor(st / 3) % 3 * 20 : 0), bgk === 'aksen' ? '#ffb673' : pal.accent, th.rim, (idx % 2 ? 1 : -1) * .022);
    if (K === 'sobek' && !klip) paper(x, 540 + gt(1, 4), cy + 24 + 120 * (1 - ent), 820, Math.min(mh * .86, 960), idx % 7 + 1 + Math.floor(st / 3) % 3 * 20, bgk === 'aksen' ? '#fffaf0' : pal.accent, '#fffaf0', (idx % 2 ? 1 : -1) * .02);
    mv(sc.m, 540, cy); x.save();
    if (K) { const c = stiker(toned(art, thF), art.w, art.h), f = art.w * c.k, w1 = c.width * art.w * s / f, h1 = c.height * art.w * s / f, jatuh = K === 'lipat' || K === 'remas' ? 0 : 1; x.translate(540 + gt(2, 5), cy + gt(3, 5) + (jatuh ? -420 * (1 - q) : 0)); x.rotate((idx % 2 ? 1 : -1) * .018 + gt(4, .014) + (jatuh ? (1 - q) * .22 * (idx % 2 ? 1 : -1) : 0)); if (jatuh) { const b = 1 + .22 * (1 - q); x.scale(b, b); } x.globalAlpha *= eo(q * 3); kertasMasuk(x, c, w1, h1, q, K, st, idx); labelKredit(x, kreditGambar(P, sc.art), art.w * s, art.h * s, cl((q - .9) * 10)); }
    else { x.translate(540, cy + fl + 260 * (1 - q)); x.rotate((1 - q) * .10 + Math.sin(t * .9 + idx) * .008); x.globalAlpha *= eo(q * 1.6); x.drawImage(toned(art, thF), -w / 2, -h / 2, w, h); labelKredit(x, kreditGambar(P, sc.art), w, h, 1); } x.restore();
  }
  x.restore();
  if (ef) efekDepan(x, ef, t, tk, { cy: hit.vis?.cy, w: hit.vis?.w, h: hit.vis?.h, i: idx, gelap: bgk !== 'terang', tinta: pal.ink, aksen: pal.accent });
  // teks
  hit.txt = { cx: 540, cy: (L.top + L.bot) / 2, w: box.w, h: L.bot - L.top }; hit.kw = null; x.save(); mv(sc.tm, 540, hit.txt.cy);
  hit.L = L; const isH = sc.fx === 'tumpuk';
  for (const it0 of L.items) {
    const it = K ? { ...it0, x: it0.x + gt(it0.i + 20, it0.key ? 4 : 2), y: it0.y + gt(it0.i + 60, it0.key ? 4 : 2) } : it0, o0 = on(it.i); if (t < o0) continue; const p = pr(t, o0, o0 + (it.key ? KD : .18)), q = it.key ? ez(p) : eo(p), bq = Math.max(0, 1 - q);
    if (!it.key) { word(x, it.t, th.small, it.s, th.trackS, pal.ink, it.x, it.y + 10 * (1 - q), .15 + .85 * q, q > .98 ? 0 : (1 - q) * it.s * .09 | 0); continue; }
    if (!hit.kw) hit.kw = { x: it.x, y: it.y - it.s * .8, w: sprite(it.t, th.big, it.s, th.track, pal.key).w, h: it.s };
    if (KUNCI[sc.fx]) { const mt = P.arts?.[sc.art], bt = art && mt?.tepi ? mt.tepi + 1 : 0, kf = l === 'penuh' ? '#ffffff' : pal.key; kunciFx(sc.fx, x, { it, th, kc: kf, pal, p, q, e: t - o0, t, idx, font: th.big, track: th.track, gelap: bgk !== 'terang' || l === 'penuh', foto: l === 'penuh', A: art && l === 'gambar' ? { img: art.img, sx: bt, sy: bt, sw: art.w - 2 * bt, sh: art.h - 2 * bt, svg: !mt || !!mt.svg || !!mt.dari } : null }); continue; }
    const hl = tid === 'koran'; if (hl && bgk !== 'aksen') { const g = eo(pr(t, o0 + .06, o0 + .34)), sp = sprite(it.t, th.big, it.s, th.track, pal.ink); x.fillStyle = pal.accent; if (bgk === 'gelap' || l === 'penuh') x.globalAlpha = .95; if (bgk === 'gelap' || l === 'penuh') x.fillRect(it.x - 18, it.y - it.s * .86, (sp.w + 36) * g, it.s * 1.12); else x.fillRect(it.x - 14, it.y - it.s * .56, (sp.w + 28) * g, it.s * .52); x.globalAlpha = 1; }
    const kc = hl && bgk !== 'aksen' ? (bgk === 'gelap' || l === 'penuh' ? '#121212' : pal.ink) : l === 'penuh' ? (th.keyInk ? th.keyInk.gelap : pal.ink) : pal.key;
    if (isH) for (let e = 3; e >= 1; e--) { const u = eo(pr(t, o0 + .10 * e, o0 + .10 * e + .2)); word(x, it.t, th.big, it.s, th.track, e % 2 ? pal.accent : pal.ink, it.x, it.y + it.s * .21 * e * u, u * (.62 - .13 * e)); }
    if (sc.fx === 'potong') { const u = eo(pr(t, o0 + .30, o0 + .55)), d = 13 * u; for (const s of [-1, 1]) { x.save(); x.beginPath(); const my = it.y - it.s * .36, sl = it.s * .07; if (s < 0) { x.moveTo(-50, my - it.s * 2); x.lineTo(W + 50, my - it.s * 2); x.lineTo(W + 50, my - sl); x.lineTo(-50, my + sl); } else { x.moveTo(-50, my + sl); x.lineTo(W + 50, my - sl); x.lineTo(W + 50, my + it.s * 2); x.lineTo(-50, my + it.s * 2); } x.clip(); x.translate(s * d, s * d * .28); word(x, it.t, th.big, it.s, th.track, kc, it.x, it.y, .1 + .9 * eo(p, 2), q > .98 ? 0 : bq * it.s * .10 | 0, 1 + (1 - q) * .10); x.restore(); } }
    else word(x, it.t, th.big, it.s, th.track, kc, it.x, it.y, .1 + .9 * eo(p, 2), q > .98 ? 0 : bq * it.s * .10 | 0, 1 + (1 - q) * (E ? .45 : .10));
    if (sc.fx === 'coret') { const g = eo(pr(t, o0 + .32, o0 + .58)), w = sprite(it.t, th.big, it.s, th.track, kc).w; if (g > 0) { x.strokeStyle = bgk === 'aksen' ? pal.ink : (tid === 'koran' ? '#d4001a' : klip ? (bgk === 'terang' ? pal.ink : '#ffb673') : pal.accent); x.lineWidth = Math.max(10, it.s * .07); x.lineCap = 'round'; x.beginPath(); const y0 = it.y - it.s * .27; x.moveTo(it.x - 12, y0 + 10); for (let i = 1; i <= 24 * g; i++) { const u = i / 24; x.lineTo(it.x - 12 + (w + 24) * u, y0 + 10 - 22 * u + Math.sin(u * 9) * 5); } x.stroke(); } }
  }
  x.restore(); x.restore(); header(x, P, th, tid, bgk, pal, idx, l, hit); if (ef) efekKilat(x, ef, t, tk);
}
function disc(x, cx, cy, r, c) { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, Math.max(0, r), 0, 7); x.fill(); }
function fade(x, c, y0, y1, a) { const g = x.createLinearGradient(0, y0, 0, y1), h = c.replace('#', ''), v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)).join(); g.addColorStop(0, `rgba(${v},0)`); g.addColorStop(1, `rgba(${v},${a})`); x.fillStyle = g; x.fillRect(-60, y0, W + 120, y1 - y0 + 60); }
function shadow(x, a, b, w, h) { for (let i = 6; i > 0; i--) { x.fillStyle = 'rgba(0,0,0,.05)'; x.fillRect(a - i * 3, b + 8 - i, w + i * 6, h + i * 6); } }
function frameLines(x, a, b, w, h, ink) { x.save(); x.strokeStyle = ink; x.lineWidth = 3; x.strokeRect(a - 18, b - 18, w + 36, h + 36); x.lineWidth = 2.5; x.beginPath(); x.moveTo(a, b + h + 62); x.lineTo(a + w, b + h + 62); for (const q of [a, a + w]) { x.moveTo(q, b + h + 44); x.lineTo(q, b + h + 80); x.moveTo(q - 10, b + h + 72); x.lineTo(q + 10, b + h + 52); } x.stroke(); x.restore(); }
function motif(x, tid, bgk, pal, l, t, idx, dur) {
  if (tid === 'poster') { x.fillStyle = pal.accent; const q = eo(pr(t, -.02, .5)), k = idx % 4; x.save(); if (bgk !== 'aksen') x.globalAlpha = bgk === 'gelap' ? .95 : 1;
    if (k === 0) { x.beginPath(); x.arc(W, H, 900 * q, Math.PI, Math.PI * 1.5); x.lineTo(W, H); x.fill(); } else if (k === 1) x.fillRect(0, H - 700 * q, W, 700); else if (k === 2) { x.beginPath(); x.moveTo(0, H); x.lineTo(0, H - 1100 * q); x.lineTo(W, H - 420 * q); x.lineTo(W, H); x.fill(); } else for (let i = 0; i < 5; i++) x.fillRect(i * 216 + 30, H - (300 + i * 170) * q, 150, 1500); x.restore(); }
  if (tid === 'panggung' && bgk === 'gelap') { x.fillStyle = pal.accent; x.globalAlpha = .9; x.fillRect(0, 1888, W * pr(t, 0, dur), 32); x.globalAlpha = 1; }
}
/* baris bawah: sumber dan copyright */
export const MARK = `© ${new Date().getFullYear()} by YMD`;
function footer(x, P, i, src, hit) {
  const t = [P.credit?.slice(0, 60), (P.mark ?? MARK).slice(0, 40)].filter(Boolean).join('   '), sc = P.scenes[i]; if (!t || !sc) return; const foto = hit?.C?.foto || (sc.lay === 'penuh' && src?.img) || ['api', 'ledak'].includes(sc.efek);
  x.save(); x.font = fstr(['Schibsted Grotesk', 400], 31); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.globalAlpha = .85; x.fillStyle = foto ? '#ffffff' : P.theme === 'retro' ? '#111111' : palette(THEMES[P.theme], sc, i, P.accent, P).ink; if (foto) { x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 12; } if (P.theme === 'poster') { x.textAlign = 'right'; x.fillText(t, 958, 118, 520); } else x.fillText(t, 540, 1860, 960); x.restore(); // di Poster bagian bawahnya blok warna yang berganti, jadi ditaruh di atas
}
function header(x, P, th, tid, bgk, pal, idx, l, hit) {
  const f = ['Inter Tight', 300]; const small = (s, px, py, al, sz = 27) => { x.font = fstr(tid === 'kliping' ? ['Geist Mono', 400] : tid === 'koran' ? ['Playfair Display', 400, 'italic'] : tid === 'biru' ? ['IBM Plex Sans Condensed', 300] : tid === 'panggung' ? ['Barlow', 300] : tid === 'poster' ? ['Rubik', 300] : ['Inter Tight', 300], sz); x.textAlign = al; x.textBaseline = 'alphabetic'; x.fillStyle = pal.ink; x.globalAlpha = .86; x.fillText(s, px, py); }, hs = (k, d, px, py, al, sz = 27) => { const s = hias(P, k, idx, d); if (!s) return; small(s, px, py, al, sz); catatHias(hit, x, k, s, px, py, sz, al); };
  x.save(); const ti = jdl(P, 40), pg = String(idx + 1);
  if (l !== 'penuh' && P.head !== false) {
    if (tid === 'biru') { x.strokeStyle = pal.ink; x.globalAlpha = .8; x.lineWidth = 3; x.strokeRect(36, 36, W - 72, H - 72); hs('a', ti, 66, 96, 'left'); hs('b', '', W - 66, 96, 'right'); }
    else if (tid === 'koran') { x.fillStyle = pal.ink; x.fillRect(60, 128, 960, 6); x.fillRect(60, 140, 960, 2); hs('a', ti, 60, 112, 'left', 31); hs('b', '', 1020, 112, 'right', 31); }
    else if (tid === 'kertas') { x.fillStyle = pal.ink; x.globalAlpha = .7; x.fillRect(64, 146, 952, 2); hs('a', ti, 64, 128, 'left'); hs('b', '', 1016, 128, 'right'); }
    else if (tid === 'kliping') { hs('a', 'kliping ' + pg.padStart(2, '0') + '/' + String(P.scenes.length).padStart(2, '0'), 64, 120, 'left', 24); hs('b', ti.toLowerCase(), 1016, 120, 'right', 24); }
    else if (tid === 'poster') { hs('a', ti, 66, 118, 'left', 30); disc(x, 990, 107, 14, pal.ink); }
    else hs('a', ti, 540, 118, 'center', 28);
  }
  x.restore(); x.globalAlpha = 1; x.textAlign = 'left';
}

/* ---------- garis waktu ---------- */
/* tempo: jeda sesudah kalimat selesai dan lama tampil paling singkat. v = bagian yang bersuara, d = seluruhnya. Klip dari video tidak diberi jeda, supaya gambarnya tidak membeku */
export const TEMPO = { cepat: 'Cepat', sedang: 'Sedang', santai: 'Santai' }; const JEDA = { sedang: { akhir: .32, koma: .12, min: 1.9, tr: 1.35 }, santai: { akhir: .6, koma: .24, min: 2.6, tr: 1.75 } };
/* transisi bawaan template: satu nama, atau daftar yang dipakai bergantian */
export const trTema = (P, i) => { const t = THEMES[P.theme]?.tr; return Array.isArray(t) ? t[i % t.length] : t || ''; };
export function timeline(P) { let t = lamaBuka(P); const J = P.video ? null : JEDA[P.tempo], n = P.scenes.length, T = P.scenes.map((s, i) => { const v = s.b - s.a, w = s.words.at(-1)?.w || '', h = !J ? 0 : i === n - 1 ? Math.max(.7, J.min - v) : /[.?!…]["”']?$/.test(w) ? Math.max(J.akhir, Math.min(1.1, J.min - v)) : /[,;:]$/.test(w) ? J.koma : 0, r = { t0: t, d: v + h, v }; t += r.d; return r; }); T.total = t; T.tr = J?.tr || 1; return T; }
export function locate(TL, t) { for (let i = 0; i < TL.length; i++) if (t < TL[i].t0 + TL[i].d || i === TL.length - 1) return i; return 0; }

export class Renderer {
  constructor(canvas, k = 1) { this.c = canvas; this.k = k; canvas.width = W * k; canvas.height = H * k; this.x = canvas.getContext('2d', { alpha: false }); this.last = -1; this.snap = null; this.fi = 0; this.t = -9; }
  /* src: {img,w,h,mask,box} untuk waktu ini */
  draw(P, TL, t, src, arts, still) {
    const i = locate(TL, t), lt = t - TL[i].t0, x = this.x, k = this.k; if (!P.scenes[i]) return;
    if (!still && i === this.last + 1 && t - this.t < .4 && t > this.t) { this.snap ||= mk(this.c.width, this.c.height); const s = this.snap.getContext('2d'); s.setTransform(1, 0, 0, 1, 0, 0); s.drawImage(this.c, 0, 0); this.sv = i; }
    else if (i !== this.last) this.sv = -1;
    this.last = i; this.t = t; this.fi++;
    x.setTransform(k, 0, 0, k, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; setAksen(aksenDi(P, P.scenes[i]));
    if (lt < 0) { this.sv = -1; this.hit = {}; gambarPembuka(x, P, t, arts, y => { drawScene(y, P, 0, 0, null, arts, { hit: {}, t0: TL[0].t0, d: TL[0].d }); footer(y, P, 0, null, {}); }); return; }
    const nT = P.trans === 'campur' ? campur(i, [...String(P.id || '')].reduce((a, c) => a + c.charCodeAt(0), 0)) : P.trans || '', K = P.kertas && KERTAS[P.kertas] ? P.kertas : '', bakar = K === 'bakar' || nT === 'bakar' || ['api', 'ledak'].includes(P.scenes[i - 1]?.efek), namaT = nT || (K && K !== 'stop' ? '' : trTema(P, i)), TRk = Math.min(TL[i].d * .6, (bakar ? .75 : K && K !== 'stop' && !nT ? .5 : TR * (LAMA[namaT] || (['lipat', 'remas', 'sobek'].includes(namaT) ? 1.85 : 1))) * (bakar ? 1 : TL.tr || 1)), st = Math.floor(lt * KFPS + .001), sc = P.scenes[i], ef = EFEK[sc.efek] ? sc.efek : '', kk = cl(sc.key?.[0] ?? sc.words.length - 1, 0, sc.words.length - 1), tk = Math.max(0, sc.words[kk].a - sc.a - .04), tb = Math.max(.15, Math.min(tk + .5, TL[i].d - .8)), l0 = K && !still ? Math.min(TL[i].d - .001, (st + .5) / KFPS) : lt, lq = ef === 'beku' ? Math.min(l0, tb) : l0;
    drawScene(x, P, i, lq, src, arts, { hit: this.hit = {}, t0: TL[i].t0, d: TL[i].d });
    if (P.cap?.on) gambarCaption(x, P, i, lq, src, arts, this.hit, TL);
    footer(x, P, i, src, this.hit); // sebelum transisi, supaya ikut lembarnya dan tidak tampak dobel
    if (ef) poles(ef, x, this.c.width, this.c.height, { t: l0, tk, tb, d: TL[i].d, i, g: TL[i].t0 + lt, cx: (this.hit.vis?.cx || 540) / W, cy: Math.min(.68, (this.hit.vis?.cy || 1050) / H) }); if (THEMES[P.theme].poles) polesGaya(THEMES[P.theme].poles, x, this.c.width, this.c.height, TL[i].t0 + lt);
    if (K) { x.save(); x.globalCompositeOperation = 'soft-light'; x.globalAlpha = K === 'remas' ? .62 : .34; const kc = kusut()[K === 'remas' ? Math.floor((TL[i].t0 + lq) * 4) % 3 : i % 3], fx = i % 2 ? -1 : 1; x.translate(540, 960); x.scale(fx, 1); x.imageSmoothingQuality = 'high'; x.drawImage(kc, -540, -960, W, H); x.restore(); }
    if (!still && this.sv === i && lt < TRk && nT !== 'potong') this.trans(P, i, K ? cl(l0 / TRk) : lt / TRk, bakar ? 'bakar' : nT ? '' : K, st, nT);
    const g = THEMES[P.theme].grain; if (g) { x.save(); x.globalCompositeOperation = 'overlay'; x.globalAlpha = g; x.imageSmoothingEnabled = true; x.drawImage(noises()[this.fi % 4], 0, 0, W, H); x.restore(); }
  }
  trans(P, i, p, K = '', st = 0, nT = '') {
    const x = this.x, w = this.c.width, h = this.c.height, tr = K === 'sobek' ? 'sobek' : ['lipat', 'remas', 'bakar'].includes(K) ? K : nT || trTema(P, i); this.cur ||= mk(w, h); const cx = this.cur.getContext('2d'); cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(this.c, 0, 0);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); const q = eio(p), v = eio(Math.min(1, p + .07)) - eio(Math.max(0, p - .07)), vert = i % 2 === 0, S = vert ? h : w;
    if (transisi(tr, x, this.snap, this.cur, w, h, p, i)) { x.restore(); return; }
    if (tr === 'sapu' || tr === 'geser') {
      const o = q * S; if (vert) { x.drawImage(this.snap, 0, -o); x.drawImage(this.cur, 0, S - o); } else { x.drawImage(this.snap, -o, 0); x.drawImage(this.cur, S - o, 0); }
      const bl = tr === 'sapu' ? v * S * .42 : 0; // kabur searah gerak: kecilkan satu sumbu lalu besarkan lagi
      if (bl > 8 * w / W) { const k = Math.max(2, bl / 9), tw = vert ? w : Math.max(4, Math.round(w / k)), thh = vert ? Math.max(4, Math.round(h / k)) : h; if (!this.bl || this.bl.width !== tw || this.bl.height !== thh) { this.bl = mk(tw, thh); this.bl2 = mk(tw, thh); } const bx = this.bl.getContext('2d'), b2 = this.bl2.getContext('2d'); bx.setTransform(1, 0, 0, 1, 0, 0); bx.imageSmoothingQuality = 'high'; bx.drawImage(this.c, 0, 0, tw, thh); [-3.5, -2.5, -1.5, -.5, .5, 1.5, 2.5, 3.5].forEach((d, j) => { b2.globalAlpha = 1 / (j + 1); b2.drawImage(this.bl, vert ? 0 : d, vert ? d : 0); }); x.imageSmoothingQuality = 'high'; x.drawImage(this.bl2, 0, 0, w, h); }
    }
    else if (tr === 'sobek') { // lembar lama disobek ke samping, tepi seratnya terlihat
      const o = q * (w * 1.14), sd = i % 2 ? 1 : -1, r = rnd(i * 53 + 3), N = 34, J = []; let z = 0; for (let j = 0; j <= N; j++) { z = z * .6 + (r() - .5) * 34; J.push(z); } const k = w / W, ed = d => { x.beginPath(); const bx = j => (sd > 0 ? o - w * .07 : w - o + w * .07) + (J[j] + d * sd) * k; if (sd > 0) x.moveTo(w * 2, 0); else x.moveTo(-w, 0); for (let j = 0; j <= N; j++) x.lineTo(bx(j), h * j / N); if (sd > 0) x.lineTo(w * 2, h); else x.lineTo(-w, h); x.closePath(); };
      x.drawImage(this.cur, 0, 0); x.fillStyle = 'rgba(40,15,0,.16)'; ed(-26); x.fill(); x.fillStyle = '#fff3e2'; ed(-12); x.fill(); x.save(); ed(0); x.clip(); x.drawImage(this.snap, o * .06 * sd, 0); x.restore(); }
    else if (tr === 'bakar') lembarTerbakar(x, this.snap, this.cur, w, h, p, i);
    else if (tr === 'lipat') { // lembar lama dilipat ke atas, tiga lipatan dari bawah
      x.drawImage(this.cur, 0, 0); const n = 3, dh = h / n; let y = 0; for (let j = 0; j < n; j++) { const u = cl(q * n - (n - 1 - j)), f = Math.cos(u * Math.PI / 2), hj = dh * f; if (f < .02) break; if (u > 0) { x.fillStyle = 'rgba(30,14,2,.20)'; x.fillRect(0, y + hj, w, dh * .16 * (1 - f)); } x.drawImage(this.snap, 0, dh * j, w, dh, 0, y, w, hj + 1); if (u > 0) { x.fillStyle = `rgba(28,14,4,${.55 * (1 - f)})`; x.fillRect(0, y, w, hj + 1); } y += hj; } }
    else if (tr === 'remas') { // lembar lama diremas jadi bola lalu dilempar
      x.drawImage(this.cur, 0, 0); const a = eo(p / .62, 2), b = cl((p - .55) / .45), s = 1 - .74 * a, n = 26, sd = i % 2 ? 1 : -1; if (b < 1) { x.translate(w / 2 + sd * w * .75 * b * b, h * .5 - h * .06 * Math.sin(b * Math.PI) + h * .75 * b * b); x.rotate(sd * (.5 * a + 2.2 * b)); x.scale(s, s); const R = Math.hypot(w, h) * .56, jalur = d => { x.beginPath(); for (let j = 0; j < n; j++) { const g = j / n * 2 * Math.PI, e = 1 + acak(j, st + 3) * .16 * a, kx = Math.cos(g), ky = Math.sin(g), kotak = Math.min(w / 2 / Math.max(.001, Math.abs(kx)), h / 2 / Math.max(.001, Math.abs(ky))), rr = (kotak * (1 - a) + Math.min(R, w * .5) * a) * e; x.lineTo(kx * rr + d, ky * rr + d * 1.6); } x.closePath(); }; x.fillStyle = 'rgba(30,14,2,.28)'; jalur(w * .03); x.fill(); jalur(0); x.clip(); x.fillStyle = '#efe6d6'; x.fillRect(-w, -h, w * 2, h * 2); x.globalAlpha = 1 - .35 * a; x.drawImage(this.snap, -w / 2, -h / 2); x.globalAlpha = Math.min(1, a * 1.3); const kt = o2(kusut()[st % 3]); x.drawImage(kt, -w / 2, -h / 2, w, h); } }
    else if (tr === 'gunting') { x.drawImage(this.cur, 0, 0); const o = q * w * 1.1; for (const s of [-1, 1]) { x.save(); x.beginPath(); if (s < 0) x.rect(0, 0, w, h / 2); else x.rect(0, h / 2, w, h / 2); x.clip(); x.drawImage(this.snap, s * o, 0); x.restore(); } }
    else if (tr === 'kedip') { x.fillStyle = '#fff'; const a = p < .35 ? 0 : 1; if (!a) x.drawImage(this.snap, 0, 0); x.globalAlpha = p < .35 ? p / .35 * .9 : (1 - (p - .35) / .65) * .9; x.fillRect(0, 0, w, h); }
    else if (tr === 'blok') { x.drawImage(this.snap, 0, 0); for (let j = 0; j < 5; j++) { const u = eo(cl(p * 1.7 - j * .14)); const bw = Math.ceil(w / 5); x.save(); x.beginPath(); x.rect(j * bw, h * (1 - u), bw, h * u); x.clip(); x.drawImage(this.cur, 0, 0); x.restore(); } }
    x.restore();
  }
}
