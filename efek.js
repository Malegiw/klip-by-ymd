/* Efek animasi di atas gambar. Api, ledakan, dan asapnya hasil simulasi fisika Houdini dari Unity Labs (CC0), bukan gambar buatan.
   Hujan, salju, petir, percikan, dan konfeti ditiru dari cara kamera menangkapnya: kedalaman, gerak kabur, dan cahaya yang jatuh ke sekitarnya.
   Semua dihitung dari waktu adegan, jadi pratinjau dan hasil ekspor selalu sama. */
const W = 1080, H = 1920, PI2 = Math.PI * 2, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, eo = (x, p = 3) => 1 - (1 - cl(x)) ** p, ha = (x, a, b) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, ak = (a, b = 0) => { const v = Math.sin(a * 91.7 + b * 47.3 + 3.1) * 43758.5453; return v - Math.floor(v); };
export const EFEK = { '': 'Tanpa', api: 'Api', ledak: 'Ledakan', percik: 'Percikan', petir: 'Petir', hujan: 'Hujan', salju: 'Salju', asap: 'Asap', konfeti: 'Konfeti' };
const KATA = [['ledak', /^(ledak\w*|meledak\w*|bertabrakan|tabrakan|menabrak\w*|dentuman|meletus|letusan|erupsi|explo\w+|blast\w*|boom)$/], ['petir', /^(petir\w*|badai\w*|halilintar|menyambar|guntur|lightning|thunder\w*|storms?)$/], ['api', /^(api|apinya|terbakar|membakar\w*|dibakar|kebakaran|hangus|berkobar|menghancurkan|kehancuran|kiamat|neraka|lava|burn\w*|fire|flames?)$/], ['percik', /^(bom|bomnya|dinamit|bertarung|pertarungan|menyerbu|perang|perangnya|bertempur|tembakan|mengelas|sparks?|fight\w*|battles?|wars?)$/], ['salju', /^(membeku\w*|beku|salju|bersalju|kedinginan|frozen|snow\w*|freez\w+)$/], ['hujan', /^(hujan\w*|gerimis|banjir|menangis|tangisan|rain\w*|flood\w*|tears)$/], ['asap', /^(asap\w*|berasap|polusi|runtuh|meruntuhkan|roboh|merobohkan|ambruk|puing\w*|smoke|dust|collaps\w+)$/], ['konfeti', /^(menang|kemenangan|juara|berhasil|sukses|merayakan|perayaan|pesta|win|won|winner|success\w*|celebrat\w+)$/]], BATAL = /\b(hampir|tidak|belum|gagal|bukan|jangan|kalau|jika|tanpa|almost|not|never|if)\b/i;
/* efek yang cocok untuk ucapan satu adegan */
export function efekUntuk(words) { const nama = i => i > 0 && /^\p{Lu}/u.test(words[i].w) && !/[.?!…]$/.test(words[i - 1].w), L = words.map((w, i) => nama(i) ? '' : w.w.toLowerCase().replace(/[^a-z0-9-]/g, '')), t = L.join(' '), usai = /\b(selesai|berakhir|usai|berhenti)\b/.test(t); for (const [k, r] of KATA) if (L.some(w => r.test(w)) && !(k === 'konfeti' && BATAL.test(t)) && !(k === 'percik' && usai)) return k; return ''; }
export function efekSemua(scenes) { let n = 0; const cap = Math.max(2, Math.round(scenes.length * .4)); return scenes.map((s, i, A) => { const k = n < cap ? efekUntuk(s.words) : ''; if (k) n++; return k; }); }


const kanvas = {}; const K = (n, w, h) => { let c = kanvas[n]; if (!c) c = kanvas[n] = document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const x = c.getContext('2d', { willReadFrequently: true }); return [c, x]; };
const baru = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* derau halus: nilai -1 sampai 1 yang berubah mulus menurut waktu */
const dr = (t, s) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return (ak(i, s) * (1 - u) + ak(i + 1, s) * u) * 2 - 1; };

/* ---------- lembar bingkai hasil simulasi ---------- */
const LEMBAR = { ledakan: [5, 5], api: [16, 4], asap: [8, 8] }, PERLU = { api: ['api', 'asap'], ledak: ['ledakan', 'api', 'asap'], asap: ['asap'], percik: ['asap'], bakar: ['api'] }, siap = {}, janji = {};
const muat = n => janji[n] ||= new Promise(r => { const i = new Image(); i.onload = () => { const [k, b] = LEMBAR[n]; siap[n] = { i, k, n: k * b, w: Math.floor(i.naturalWidth / k), h: Math.floor(i.naturalHeight / b) }; r(true); }; i.onerror = () => { delete janji[n]; r(false); }; i.src = new URL('vfx/' + n + '.webp', import.meta.url).href; });
/* dimuat sebelum dipakai, hanya yang diperlukan klip ini */
export const siapkanEfek = P => { const N = new Set(); for (const s of P.scenes) for (const n of PERLU[s.efek] || []) N.add(n); if (P.kertas === 'bakar' || P.scenes.some(s => ['api', 'ledak'].includes(s.efek))) for (const n of PERLU.bakar) N.add(n); const L = [...N].filter(n => !siap[n]); return L.length ? Promise.all(L.map(muat)).then(() => true) : Promise.resolve(false); };
/* satu bingkai, dileburkan dengan bingkai sesudahnya supaya geraknya mulus */
function bing(x, n, f, X, Y, w, h, a = 1, balik = 1, putar = 0, ulang = true) {
  const s = siap[n]; if (!s || a <= .004) return; f = ulang ? ((f % s.n) + s.n) % s.n : cl(f, 0, s.n - 1); const i = Math.floor(f), j = ulang ? (i + 1) % s.n : Math.min(s.n - 1, i + 1), u = f - i, a0 = x.globalAlpha; x.save(); x.translate(X, Y); if (putar) x.rotate(putar); x.scale(balik, 1); x.imageSmoothingQuality = 'high';
  const g = (k, b) => { if (b > .01) { x.globalAlpha = a0 * a * b; x.drawImage(s.i, k % s.k * s.w + .5, Math.floor(k / s.k) * s.h + .5, s.w - 1, s.h - 1, -w / 2, -h, w, h); } }; g(i, 1 - u * u); g(j, u); x.restore();
}
/* titik cahaya lembut untuk bara, lampu, dan bokeh */
const lampu = {}; function titik(warna) { if (lampu[warna]) return lampu[warna]; const c = baru(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${warna},1)`); g.addColorStop(.22, `rgba(${warna},.62)`); g.addColorStop(.55, `rgba(${warna},.16)`); g.addColorStop(1, `rgba(${warna},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return lampu[warna] = c; }
const cap = (x, c, X, Y, r, a) => { if (a > .004) { x.globalAlpha = a; x.drawImage(c, X - r, Y - r, r * 2, r * 2); } };
/* cahaya yang jatuh ke kertas, foto, dan latar; bukan tempelan warna */
function sinar(x, warna, cx, cy, r, a, op = 'soft-light') { if (a <= .01) return; x.save(); x.globalCompositeOperation = op; const g = x.createRadialGradient(cx, cy, r * .05, cx, cy, r); g.addColorStop(0, `rgba(${warna},${a})`); g.addColorStop(.5, `rgba(${warna},${a * .45})`); g.addColorStop(1, `rgba(${warna},0)`); x.fillStyle = g; x.fillRect(-80, -80, W + 160, H + 160); x.restore(); }
/* suasana mendung: bagian gambar digelapkan, bagian tulisan dibiarkan terbaca */
function mendung(x, warna, a) { if (a <= .01) return; x.save(); x.globalCompositeOperation = 'multiply'; const g = x.createLinearGradient(0, 300, 0, H); g.addColorStop(0, `rgba(${warna},${a * .22})`); g.addColorStop(.26, `rgba(${warna},${a * .8})`); g.addColorStop(1, `rgba(${warna},${a})`); x.fillStyle = g; x.fillRect(-80, -80, W + 160, H + 160); x.restore(); }

/* ---------- api ---------- */
function bara(x, t, n, kuat, y0 = H, lebar = W) {
  x.save(); x.globalCompositeOperation = 'lighter'; const c = titik('255,120,30'); x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const L = 1.5 + ak(i, 1) * 2.1, u = (t / L + ak(i, 2)) % 1, nn = Math.floor(t / L + ak(i, 2)), naik = 620 + ak(i, 4) * 1050, px = q => W / 2 + (ak(i + nn * 7, 3) - .5) * lebar + dr(q * 2.2 + i, i + nn) * 90 * q, py = q => y0 - 30 - q ** .85 * naik, X = px(u), Y = py(u), v = Math.max(0, u - .009), k = kuat * Math.min(1, u * 8) * (1 - u) ** 1.2 * (.55 + .45 * ak(Math.floor(t * 22) + i, 9)), r = 1.4 + ak(i, 5) * 2.4; if (k < .02) continue;
    cap(x, c, X, Y, r * 5.5, k * .5); x.globalAlpha = k; x.strokeStyle = u < .35 ? '#ffd9a0' : '#ff9a48'; x.lineWidth = r * (1 - u * .5); x.beginPath(); x.moveTo(px(v), py(v)); x.lineTo(X, Y); x.stroke(); } x.restore();
}
/* dinding api: lidah api di belakang besar dan redup, di depan lebih tajam; masing-masing punya fase sendiri */
export function nyala(x, t, tinggi, kuat, dasar = H) {
  if (kuat <= .02) return; const kilap = .86 + .10 * dr(t * 9, 3) + .06 * dr(t * 21, 5); sinar(x, '255,122,34', W / 2, dasar + 60, tinggi * 2.1, .85 * kuat * kilap); sinar(x, '255,96,20', W / 2, dasar + 40, tinggi * 1.15, .34 * kuat * kilap, 'screen');
  for (let i = 0; i < 5; i++) bing(x, 'asap', t * 16 + i * 13, 60 + i * 240 + dr(t * .5 + i, i) * 60, dasar - tinggi * (.42 + .12 * ak(i, 6)), tinggi * .95, tinggi * .95, .20 * kuat, i % 2 ? 1 : -1);
  for (const [n, lb, z, a, y, s] of [[7, .62, 1.12, .78, 70, 40], [9, .50, .88, .98, 96, 80], [11, .36, .56, 1, 84, 120]]) for (let i = 0; i < n; i++) { const X = (i + .5) / n * (W + 160) - 80 + (ak(i, s) - .5) * 110, h = tinggi * z * (.72 + .42 * ak(i, s + 1)) * (.35 + .65 * kuat) * (1 + .07 * dr(t * 3 + i, s + i)); bing(x, 'api', t * (25 + ak(i, s + 2) * 7) + ak(i, s + 3) * 64, X, dasar + y, h * lb, h, a * cl(kuat * 1.7), ak(i, s + 4) > .5 ? 1 : -1, dr(t * .8 + i, s) * .05); }
}

/* ---------- ledakan ---------- */
function pecahan(x, e, cx, cy, benih) {
  x.save(); x.lineCap = 'round'; const seret = 1.35, pos = (g, v, q) => { const d = (1 - Math.exp(-seret * q)) / seret; return [cx + Math.cos(g) * v * d, cy + Math.sin(g) * v * d + 620 * q * q]; };
  for (let i = 0; i < 54; i++) { const g = ak(i, benih) * PI2, v = 700 + ak(i, benih + 1) ** 1.6 * 2300, L = .55 + ak(i, benih + 2) * .95; if (e > L) continue; const [X, Y] = pos(g, v, e), [A, B] = pos(g, v, Math.max(0, e - .018)), u = e / L; x.globalCompositeOperation = 'lighter'; x.globalAlpha = (1 - u) ** 1.2 * ha(Math.hypot(X - cx, Y - cy), 190, 330); x.strokeStyle = u < .25 ? '#fff1cf' : u < .6 ? '#ffb45a' : '#f0661c'; x.lineWidth = (1.6 + ak(i, benih + 3) * 2.6) * (1 - u * .6); x.beginPath(); x.moveTo(A, B); x.lineTo(X, Y); x.stroke(); }
  x.globalCompositeOperation = 'source-over'; for (let i = 0; i < 26; i++) { const g = ak(i, benih + 5) * PI2, v = 520 + ak(i, benih + 6) * 1500, L = 1.7, [X, Y] = pos(g, v, e), [A, B] = pos(g, v, Math.max(0, e - .012)), s = 2 + ak(i, benih + 7) ** 3 * 15; if (e > L) continue; x.globalAlpha = .92 * (1 - ha(e, L - .6, L)) * ha(Math.hypot(X - cx, Y - cy), 200, 330); x.strokeStyle = '#1b1512'; x.lineWidth = s * .8; x.beginPath(); x.moveTo(A, B); x.lineTo(X, Y); x.stroke(); x.save(); x.translate(X, Y); x.rotate(e * (4 + ak(i, benih + 8) * 13) * (i % 2 ? 1 : -1)); x.fillStyle = i % 4 ? '#241c18' : '#3b2d25'; x.beginPath(); x.moveTo(-s, -s * .3); x.lineTo(s * .2, -s * .75); x.lineTo(s * .95, s * .1); x.lineTo(s * .1, s * .6); x.closePath(); x.fill(); x.restore(); } x.restore();
}
function ledak(x, e, cx, cy) {
  if (e < 0) return; const F = e => 1.6 + 22.4 * (1 - (1 - cl(e / 2.5)) ** 2.15), f = F(e), hilang = 1 - ha(e, .95, 2.1), panas = Math.exp(-e * 3.4); sinar(x, '255,196,120', cx, cy, 1500, panas); sinar(x, '255,120,36', cx, cy, 1150, .7 * panas, 'screen');
  for (let i = 0; i < 7; i++) { const g = i / 7 * PI2 + ak(i, 33), d = eo(e / 1.3) * (250 + ak(i, 34) * 260), s = 520 + 520 * eo(e / 1.6); bing(x, 'asap', e * 20 + i * 9, cx + Math.cos(g) * d, cy + Math.sin(g) * d * .7 + s / 2 - e * 70, s, s, .62 * Math.min(1, e * 6) * hilang, i % 2 ? 1 : -1, g * .3); }
  const s = 1250 * (.74 + .42 * eo(e / 1.1, 2.4)); bing(x, 'ledakan', f, cx, cy + s * .5 - e * 46, s, s, hilang, 1, 0, false); for (const [d, dx, dy, z, r, b] of [[.09, 215, 80, .58, .5, -1], [.15, -255, 120, .5, -.7, 1], [.24, 40, -190, .44, 1.9, -1]]) { const q = e - d; if (q > 0) bing(x, 'ledakan', F(q * 1.25) + 1.4, cx + dx, cy + dy + s * z * .5 - e * 60, s * z, s * z, hilang * Math.min(1, q * 14), b, r, false); } pecahan(x, e, cx, cy, 21);
}

/* ---------- percikan logam ---------- */
function percik(x, t, cx, cy) {
  const c = titik('255,190,110'), T = .95; for (let s = 0; s < 3; s++) { const u0 = t / T + s / 3, n = Math.floor(u0), u = (u0 - n) * T, X0 = cx + (ak(n, s + 40) - .5) * 420, Y0 = cy + (ak(n, s + 41) - .5) * 320, arah = -Math.PI / 2 + (ak(n, s + 42) - .5) * 1.5; const k = Math.exp(-u * 16); sinar(x, '255,200,130', X0, Y0, 900, k); sinar(x, '255,150,60', X0, Y0, 520, .55 * k, 'screen'); bing(x, 'asap', u * 26 + n * 5, X0, Y0 + 150 - u * 90, 320 + u * 300, 320 + u * 300, .26 * Math.min(1, u * 8) * (1 - u / T));
    x.save(); x.globalCompositeOperation = 'lighter'; cap(x, c, X0, Y0, 260, k); cap(x, c, X0, Y0, 80, Math.min(1, k * 1.8)); x.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const L = .34 + ak(i, n + 5) * .6; if (u > L) continue; const g = arah + (ak(i, n + s * 9) - .5) * 2.3, v = 560 + ak(i, n + 6) ** 1.5 * 2300, lantai = cy + 430 + ak(i, 7) * 90, P = q => { const d = (1 - Math.exp(-2.1 * q)) / 2.1; let Y = Y0 + Math.sin(g) * v * d + 1250 * q * q; if (Y > lantai) Y = lantai - Math.abs(Y - lantai) * .32; return [X0 + Math.cos(g) * v * d, Y]; }, q = u / L, [A, B] = P(Math.max(0, u - .034)), [X, Y] = P(u); x.globalAlpha = (1 - q) ** .8; x.strokeStyle = q < .3 ? '#fffbe9' : q < .62 ? '#ffd07a' : '#ff8c35'; x.lineWidth = (2 + ak(i, 8) * 3.2) * (1 - q * .5); x.beginPath(); x.moveTo(A, B); x.lineTo(X, Y); x.stroke(); } x.restore(); }
}

/* ---------- petir ---------- */
/* satu sambaran digambar sekali: batang yang bercabang dan menipis, dengan pendar yang dikaburkan */
const boltC = new Map(); function sambaran(n) {
  let r = boltC.get(n); if (r) return r; const w = 540, h = 960, inti = baru(w, h), x = inti.getContext('2d'); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#ffffff'; let bn = 0;
  const pecah = (P, goyang, s) => { for (let k = 0; k < 6; k++) { const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, d] = P[i + 1], L = Math.hypot(c - a, d - b), o = (ak(i * 1.7 + k * 31, s) - .5) * L * goyang; Q.push([(a + c) / 2 - (d - b) / L * o, (b + d) / 2 + (c - a) / L * o], [c, d]); } P = Q; } return P; };
  const garis = (P, t0, t1) => { for (let i = 0; i < P.length - 1; i++) { x.lineWidth = Math.max(.35, t0 + (t1 - t0) * i / P.length); x.beginPath(); x.moveTo(...P[i]); x.lineTo(...P[i + 1]); x.stroke(); } };
  const cabang = (P, tebal, tingkat, s) => { garis(P, tebal, tebal * (tingkat ? .15 : .7)); if (tingkat > 1) return; const m = tingkat ? 2 : 6; for (let i = 0; i < m; i++) { const k = Math.floor((.08 + .8 * ak(i, s + 3)) * (P.length - 2)), [a, b] = P[k], [c, d] = P[Math.min(P.length - 1, k + 3)], g = Math.atan2(d - b, c - a) + (ak(i, s + 4) > .5 ? 1 : -1) * (.35 + ak(i, s + 5) * .75), L = (tingkat ? 50 : 110) + ak(i, s + 6) ** 1.6 * (tingkat ? 90 : 300); cabang(pecah([[a, b], [a + Math.cos(g) * L, b + Math.sin(g) * L]], .42, s + i * 7 + 11), tebal * (.18 + ak(i, s + 7) * .22), tingkat + 1, s + i * 13 + 17 + bn++); } };
  const X = 150 + ak(n, 31) * 240; cabang(pecah([[X, -20], [X + (ak(n, 32) - .5) * 150, 360], [X + (ak(n, 33) - .5) * 230, 860]], .34, n * 13 + 1), 3.1, 0, n * 17 + 5);
  const kabur = (q, k) => { let c = baru(w / q, h / q), y = c.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(inti, 0, 0, c.width, c.height); for (let i = 0; i < k; i++) { const e = baru(c.width, c.height), z = e.getContext('2d'); [[0, 0, 1], [1, 0, .5], [-1, 0, .34], [0, 1, .25], [0, -1, .2]].forEach(([a, b, o]) => { z.globalAlpha = o; z.drawImage(c, a, b); }); c = e; } const e = baru(c.width, c.height), z = e.getContext('2d'); z.drawImage(c, 0, 0); return e; }, warna = (c, w) => { const y = c.getContext('2d'); y.globalCompositeOperation = 'source-in'; y.fillStyle = w; y.fillRect(0, 0, c.width, c.height); return c; };
  r = { inti, dekat: warna(kabur(4, 2), '#cfdcff'), jauh: warna(kabur(14, 3), '#7f97ff'), X: X * 2 }; boltC.set(n, r); if (boltC.size > 6) boltC.delete(boltC.keys().next().value); return r;
}
/* kilat asli berkedip beberapa kali di jalur yang sama sebelum padam */
const kedip = e => e < 0 || e > .55 ? 0 : e < .035 ? 1 : e < .075 ? .28 : e < .12 ? .92 : e < .17 ? .24 : e < .21 ? .6 : .5 * (1 - (e - .21) / .34) ** 2;
function kilat(x, e, n) { const a = kedip(e); if (a <= .01) return; const b = sambaran(n); sinar(x, '196,212,255', b.X, 700, 1500, .75 * a, 'soft-light'); sinar(x, '120,146,255', b.X, 560, 900, .30 * a, 'screen'); x.save(); x.imageSmoothingQuality = 'high'; x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * .85; x.drawImage(b.jauh, 0, 0, W, H); x.globalAlpha = a; x.drawImage(b.dekat, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, a * 1.4); x.drawImage(b.inti, 0, 0, W, H); x.restore(); }

/* ---------- hujan dan salju ---------- */
/* garis air: ujungnya memudar, yang dekat kamera lebih panjang dan kabur */
const airC = {}; function garisAir(l) { if (airC[l]) return airC[l]; const c = baru(16, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(226,236,248,0)'); g.addColorStop(.6, 'rgba(226,236,248,.55)'); g.addColorStop(.92, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); for (let i = 8; i > 0; i--) { x.globalAlpha = l ? .16 : i < 3 ? .6 : .05; x.fillStyle = g; x.fillRect(8 - i, 0, i * 2, 256); } return airC[l] = c; }
function hujan(x, t, kuat, cy) {
  mendung(x, '78,96,126', .78 * kuat); x.save(); const angin = .085 + .02 * dr(t * .5, 4);
  for (const [n, v0, L0, tb, a, l, s] of [[260, 2300, 95, 2.6, .55, 0, 51], [150, 3100, 200, 3.6, .8, 0, 61], [24, 4500, 520, 17, .34, 1, 71]]) for (let i = 0; i < n; i++) { const v = v0 * (.85 + ak(i, s) * .4), L = L0 * (.7 + ak(i, s + 1) * .7), P = H + L * 2 + 300, y = (ak(i, s + 2) * P + t * v) % P - L, putar = Math.floor((ak(i, s + 2) * P + t * v) / P), X = ak(i + putar * 3, s + 3) * (W + 360) - 40 - y * angin; x.save(); x.globalAlpha = a * kuat * (.5 + .5 * ak(i, s + 4)); x.translate(X, y); x.rotate(angin); x.drawImage(garisAir(l), -tb / 2, -L, tb, L); x.restore(); }
  /* cipratan di tepi bawah */ x.strokeStyle = 'rgba(236,243,252,.9)'; x.lineCap = 'round'; for (let i = 0; i < 60; i++) { const T = .26 + ak(i, 81) * .2, q = t / T + ak(i, 82), n = Math.floor(q), u = q - n, X = ak(i + n * 5, 83) * W, Y = H - 22 - ak(i + n * 3, 84) * 210, r = (6 + ak(i, 85) * 16) * eo(u); x.globalAlpha = .5 * kuat * (1 - u); x.lineWidth = 1.5; x.beginPath(); x.ellipse(X, Y, r, r * .28, 0, 0, PI2); x.stroke(); for (let j = 0; j < 3; j++) { const g = -Math.PI / 2 + (j - 1) * .7, d = r * 1.3; x.beginPath(); x.arc(X + Math.cos(g) * d, Y + Math.sin(g) * d + 40 * u * u, 1.5 * (1 - u * .5), 0, PI2); x.stroke(); } }
  /* kabut tipis dari air yang pecah */ const g = x.createLinearGradient(0, H - 520, 0, H); g.addColorStop(0, 'rgba(206,216,230,0)'); g.addColorStop(1, `rgba(206,216,230,${.30 * kuat})`); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(-60, H - 520, W + 120, 580); x.restore();
}
function salju(x, t, kuat) {
  mendung(x, '150,168,196', .5 * kuat); x.save(); const c = titik('255,255,255'), tajam = lampu.tajam ||= (() => { const c = baru(32, 32), y = c.getContext('2d'), g = y.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.6, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); y.fillStyle = g; y.fillRect(0, 0, 32, 32); return c; })();
  for (const [n, v0, r0, a, jauh, s] of [[260, 130, 3.8, .85, 0, 91], [130, 220, 7.4, .95, 0, 101], [34, 380, 34, .42, 1, 111]]) for (let i = 0; i < n; i++) { const v = v0 * (.75 + ak(i, s) * .6), P = H + 200, q = ak(i, s + 1) * P + t * v, k = Math.floor(q / P), y = q % P - 100, X = ak(i + k * 3, s + 2) * (W + 240) - 60 + dr(t * (.5 + ak(i, s + 3) * .5) + i, s) * (28 + r0 * 3) - t * 26 % 1, r = r0 * (.6 + ak(i, s + 4) * .9); cap(x, jauh ? c : tajam, X, y, jauh ? r * 1.6 : r, a * kuat * (.6 + .4 * ak(i, s + 5))); } x.restore();
}

/* ---------- asap ---------- */
let asapTerang; function asap(x, t, gelap, kuat) {
  if (!siap.asap) return; if (gelap && !asapTerang) { const s = siap.asap, c = baru(s.i.naturalWidth, s.i.naturalHeight), y = c.getContext('2d'); y.drawImage(s.i, 0, 0); y.globalCompositeOperation = 'source-atop'; y.fillStyle = 'rgba(206,208,214,.62)'; y.fillRect(0, 0, c.width, c.height); asapTerang = c; siap.asapT = { ...s, i: c }; }
  const n = gelap ? 'asapT' : 'asap'; for (let i = 0; i < 20; i++) { const L = 4.2 + ak(i, 71) * 3, q = (t + 6) / L + ak(i, 72), k = Math.floor(q), u = q - k, s = 420 + u * 760 + ak(i, 73) * 200, X = ak(i + k * 3, 74) * W + dr(t * .3 + i, 75) * 90 + u * 70, Y = H + 260 - u * 1250; bing(x, n, (t + 6) * (11 + ak(i, 76) * 6) + i * 11, X, Y + s * .3, s, s, kuat * .85 * Math.min(1, u * 4) * (1 - u) ** 1.25, i % 2 ? 1 : -1, (ak(i, 77) - .5) * 1.4 + t * .04 * (i % 2 ? 1 : -1)); }
}

/* ---------- konfeti panggung ---------- */
/* lembar foil dan kertas tisu: jatuh lambat karena hambatan udara, berputar tiga arah, sesekali memantulkan lampu */
function konfeti(x, e, aks) {
  if (e < -.05) return; x.save(); const C = ['#c9a24a', '#e8d9a8', '#d8dbe0', '#b23a2e', aks, '#f3efe6'];
  for (const [n, s0, a, kabur, sd] of [[110, 8, .95, 0, 121], [90, 14, 1, 0, 131], [12, 48, .45, 1, 141]]) for (let i = 0; i < n; i++) { const d = ak(i, sd) * .7, q = e - d; if (q < 0) continue; const vt = 210 + ak(i, sd + 1) * 190 + s0 * 3, Y = -70 - ak(i, sd + 2) * 420 + vt * q + 170 * (1 - Math.exp(-q * 3)) * 2.6, X = ak(i, sd + 3) * (W + 120) - 60 + Math.sin(q * (1.4 + ak(i, sd + 4) * 1.6) + i) * (26 + s0 * 1.6) + dr(q * .7 + i, sd) * 50; if (Y > H + 60) continue; const p1 = q * (3.5 + ak(i, sd + 5) * 6) + i, p2 = q * (2 + ak(i, sd + 6) * 4) + i * 2, lx = Math.cos(p1), ly = Math.cos(p2) * .9 + .1, s = s0 * (.7 + ak(i, sd + 7) * .8), kilap = Math.max(0, Math.cos(p1 * 1.0 + .6)) ** 14; x.save(); x.translate(X, Y); x.rotate(p2 * .6 + i); x.scale(Math.max(.08, Math.abs(lx)), Math.max(.12, Math.abs(ly))); x.globalAlpha = a; if (kabur) { x.drawImage(titik('214,190,130'), -s * 1.2, -s, s * 2.4, s * 2); x.restore(); continue; }
    x.fillStyle = C[i % C.length]; x.fillRect(-s * .55, -s, s * 1.1, s * 2); x.globalAlpha = a * (lx < 0 ? .34 : .06); x.fillStyle = '#000'; x.fillRect(-s * .55, -s, s * 1.1, s * 2); if (i % 3 && kilap > .03) { x.globalAlpha = kilap; x.fillStyle = '#fffdf2'; x.fillRect(-s * .55, -s, s * 1.1, s * 2); } x.restore(); } x.restore();
}

/* gemetar kamera: kuat di awal lalu mereda, tidak beraturan seperti kamera genggam */
export function guncang(jenis, t, tk) { const e = t - tk, k = jenis === 'ledak' ? 46 : jenis === 'petir' ? 9 : 0; if (!k || e < 0 || e > 1.4) return [0, 0]; const m = k * Math.exp(-3.6 * e); return [m * (dr(t * 24, 1) * .7 + dr(t * 47, 2) * .3), m * (dr(t * 27, 3) * .7 + dr(t * 51, 4) * .3)]; }
/* lapisan di atas gambar, di bawah teks */
export function efekDepan(x, jenis, t, tk, o) {
  const cx = 540, cy = o.cy || 1240, e = t - tk;
  if (jenis === 'api') { const k = eo(t / .9, 2); nyala(x, t + 3, 1010, .35 + .65 * k); bara(x, t + 5, 46, k); }
  else if (jenis === 'ledak') { const k = ha(e, .5, 1.6); if (k > 0) { nyala(x, t + 3, 520, .75 * k); bara(x, t + 5, 34, k); } ledak(x, e, cx, cy); }
  else if (jenis === 'percik') percik(x, t, cx, cy);
  else if (jenis === 'petir') { mendung(x, '58,68,104', .78 * eo(t / .5)); kilat(x, e, 1); kilat(x, e - .95, 2); }
  else if (jenis === 'hujan') hujan(x, t + 2, eo(t / .5), cy);
  else if (jenis === 'salju') salju(x, t + 3, eo(t / .5));
  else if (jenis === 'asap') asap(x, t, o.gelap, eo(t / .6));
  else if (jenis === 'konfeti') konfeti(x, e, o.aksen);
}
/* cahaya yang membilas lensa, paling banyak dua kali supaya aman di mata */
export function efekKilat(x, jenis, t, tk) {
  const e = t - tk; if (jenis === 'ledak' && e >= 0 && e < .3) { const a = Math.exp(-e * 15); x.save(); const g = x.createRadialGradient(540, 1240, 60, 540, 1240, 1700); g.addColorStop(0, `rgba(255,250,232,${a})`); g.addColorStop(.45, `rgba(255,232,190,${a * .8})`); g.addColorStop(1, `rgba(255,206,150,${a * .42})`); x.fillStyle = g; x.fillRect(-80, -80, W + 160, H + 160); x.restore(); }
  if (jenis === 'petir') { const a = Math.max(e >= 0 ? .34 * Math.exp(-e * 13) : 0, e >= .95 ? .26 * Math.exp(-(e - .95) * 13) : 0); if (a > .01) { x.save(); x.globalAlpha = a; x.fillStyle = '#e4ebff'; x.fillRect(-80, -80, W + 160, H + 160); x.restore(); } }
}

/* ---------- lembar lama terbakar ---------- */
let ubin; function derau() { // ubin 256 x 256, bisa disambung di semua sisi
  if (ubin) return ubin; const N = 256, O = new Float32Array(N * N); let mn = 9, mx = -9; for (const [g, a] of [[6, .46], [13, .26], [29, .15], [61, .08], [127, .05]]) { const G = new Float32Array(g * g); for (let i = 0; i < G.length; i++) G[i] = ak(i % g + 7 * g, Math.floor(i / g) * 1.7 + g); const q = N / g; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x / q, fy = y / q, i = Math.floor(fx) % g, j = Math.floor(fy) % g, u = fx - Math.floor(fx), v = fy - Math.floor(fy), s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), i1 = (i + 1) % g, j1 = (j + 1) % g; O[y * N + x] += a * ((G[j * g + i] * (1 - s) + G[j * g + i1] * s) * (1 - t) + (G[j1 * g + i] * (1 - s) + G[j1 * g + i1] * s) * t); } }
  for (const v of O) { mn = Math.min(mn, v); mx = Math.max(mx, v); } for (let i = 0; i < O.length; i++) O[i] = (O[i] - mn) / (mx - mn); return ubin = O;
}
/* kertas hangus kecokelatan dulu, menghitam, lalu habis dengan tepi membara; lidah api kecil berjalan mengikuti tepinya */
export function lembarTerbakar(x, lama, baruC, w, h, p, benih) {
  const mw = 270, mh = 480, [m, mx] = K('bakarM', mw, mh), [g, gx] = K('bakarG', mw, mh), M = mx.createImageData(mw, mh), G = gx.createImageData(mw, mh), N = derau(), a = M.data, b = G.data, ox = (ak(benih, 5) * .6 + .2) * mw, oy = benih % 2 ? mh * 1.03 : mh * .55, thr = p * 1.66 - .17, s1 = benih * 37 & 255, nyalaB = Math.floor(p * 90), F = (i, j) => { const n = N[((j + s1) & 255) * 256 + ((i + s1) & 255)]; return Math.hypot(i - ox, (j - oy) * .72) / 380 + n * .62 - thr; };
  for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) { const q = (j * mw + i) * 4, f = F(i, j); a[q + 3] = f > .006 ? 255 : f > 0 ? f / .006 * 255 : 0; if (f <= 0 || f > .26) continue; const s = N[((j * 5 + nyalaB * 3) & 255) * 256 + ((i * 5 + s1) & 255)];
    if (f < .012) { const k = .45 + .55 * s; b[q] = 255; b[q + 1] = 96 + 130 * k; b[q + 2] = 20 + 90 * k * k; b[q + 3] = 255 * Math.min(1, k * 1.35); } else if (f < .055) { const u = (f - .012) / .043, k = Math.max(0, s - .62 - u * .3) * 2.6; b[q] = 20 + 210 * k; b[q + 1] = 12 + 66 * k; b[q + 2] = 8 + 8 * k; b[q + 3] = 250 - 26 * u; } else { const u = (f - .055) / .205; b[q] = 46 + 40 * u; b[q + 1] = 22 + 22 * u; b[q + 2] = 8 + 8 * u; b[q + 3] = 222 * (1 - u) ** 1.7; } }
  mx.putImageData(M, 0, 0); gx.putImageData(G, 0, 0); const [s, sx] = K('bakarS', w, h); sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, w, h); sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = 'high'; sx.drawImage(lama, 0, 0); sx.drawImage(g, 0, 0, w, h); sx.globalCompositeOperation = 'destination-in'; sx.drawImage(m, 0, 0, w, h); sx.globalCompositeOperation = 'source-over';
  x.drawImage(baruC, 0, 0); /* bayangan lembar yang tersisa */ x.save(); x.globalAlpha = .28; x.filter = 'none'; const [k, kx] = K('bakarB', mw, mh); kx.globalCompositeOperation = 'source-over'; kx.clearRect(0, 0, mw, mh); kx.drawImage(m, 0, 0); kx.globalCompositeOperation = 'source-in'; kx.fillStyle = '#1a0c04'; kx.fillRect(0, 0, mw, mh); x.drawImage(k, w * .012, h * .012, w, h); x.restore(); x.drawImage(s, 0, 0);
  const sk = w / W; x.save(); x.scale(sk, sk); for (let r = 0; r < 20; r++) for (let c = 0; c < 11; c++) { const i = (c + .15 + ak(r * 11 + c, 7) * .7) / 11 * mw, j = (r + .15 + ak(r * 11 + c, 8) * .7) / 20 * mh, f = F(i, j), d = 1 - Math.abs(f - .012) / .055; if (d <= 0 || p > .97) continue; const z = (150 + ak(r * 11 + c, 9) * 240) * (.4 + .6 * d); bing(x, 'api', p * 24 + ak(r * 11 + c, 10) * 64, i / mw * W, j / mh * H + z * .10, z * .5, z, d * .95 * Math.min(1, p * 9), ak(c, r) > .5 ? 1 : -1); } bara(x, p * 1.1 + benih, 26, .8 * Math.sin(p * Math.PI), H * .95); x.restore();
}
