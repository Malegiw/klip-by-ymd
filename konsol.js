/* Klip by YMD: bagian konsol. Pekerja, garis waktu banyak jalur, kursor, dan kurva gerak. */
import { bez, EASE0, FX, BGS } from './engine.js';

/* Sembilan pekerja: masing-masing satu tahap kerja, satu alat edit, dan (kecuali pemeriksa) satu jalur. */
export const PK = [
  { id: 'kata', name: 'Kata', c: '#dfe7ff', job: 'Mendengar ucapan dan menulis transkripnya' },
  { id: 'suara', name: 'Suara', c: '#6f7dff', job: 'Menyiapkan suara asli' },
  { id: 'potong', name: 'Pemotong', c: '#ff5a2b', job: 'Memilih momen dan memotongnya' },
  { id: 'gambar', name: 'Gambar', c: '#a4e82f', job: 'Menggambar dan menyiapkan cuplikan' },
  { id: 'warna', name: 'Warna', c: '#e35bff', job: 'Tema, latar, dan warna aksen' },
  { id: 'teks', name: 'Teks', c: '#ffb52e', job: 'Kata kunci dan tulisan di layar' },
  { id: 'grafis', name: 'Grafis', c: '#ff4d83', job: 'Efek kata kunci dan gerak' },
  { id: 'musik', name: 'Musik + efek', c: '#9ff0cb', job: 'Musik latar dan efek suara' },
  { id: 'periksa', name: 'Pemeriksa', c: '#e58a55', job: 'Mencari yang janggal sebelum diekspor' }
];
export const PKM = Object.fromEntries(PK.map(p => [p.id, p]));
const ROWS = PK.slice(0, 8), INK = '#12072e', cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/* ---------- garis waktu ----------
   Kanvas selebar layar di dalam wadah bergulir; isinya digambar ulang sesuai posisi gulir,
   jadi klip lima menit tetap ringan. d = data: {mode, total, scenes, TL, ...} */
export class Tracks {
  constructor(wrap, h) {
    this.w = wrap; this.h = h; this.zoom = 1; this.t = 0; this.rv = 1; this.dpr = Math.min(2.5, devicePixelRatio || 1);
    this.sc = document.createElement('div'); this.sc.className = 'tsc'; this.sp = document.createElement('div'); this.cv = document.createElement('canvas'); this.sc.append(this.cv, this.sp); wrap.append(this.sc);
    this.x = this.cv.getContext('2d'); this.sc.addEventListener('scroll', () => this.draw(), { passive: true }); new ResizeObserver(() => { this.size(); this.draw(); }).observe(wrap);
    this.cv.addEventListener('pointerdown', e => this.down(e)); this.cv.addEventListener('pointermove', e => this.move(e)); for (const t of ['pointerup', 'pointercancel']) this.cv.addEventListener(t, e => this.up(e));
  }
  size() {
    const W = this.w.clientWidth, H = this.w.clientHeight; if (!W || !H) return; this.W = W; this.H = H; this.small = W < 620; this.gut = this.small ? 74 : 92; this.rul = 20; this.rh = (H - this.rul - 2) / 8;
    if (this.cv.width !== Math.round(W * this.dpr) || this.cv.height !== Math.round(H * this.dpr)) { this.cv.width = Math.round(W * this.dpr); this.cv.height = Math.round(H * this.dpr); this.cv.style.width = W + 'px'; this.cv.style.height = H + 'px'; } this.fit();
  }
  fit() { const T = this.d?.total || 1, room = this.W - this.gut - 14; this.base = Math.max(room / T, this.d?.mode === 'sumber' ? 0 : 9); this.px = this.base * this.zoom; this.sp.style.width = this.gut + 14 + T * this.px + 'px'; this.sp.style.height = '1px'; }
  set(d) { this.d = d; if (!this.W) this.size(); else this.fit(); this.draw(); }
  setZoom(z) { const c = this.sc.scrollLeft + (this.W - this.gut) / 2, t = c / this.px; this.zoom = cl(z, 1, 12); this.fit(); this.sc.scrollLeft = t * this.px - (this.W - this.gut) / 2; this.draw(); }
  X(t) { return this.gut + t * this.px - this.sc.scrollLeft; }
  row(id) { const i = ROWS.findIndex(r => r.id === id); return this.rul + (i + .5) * this.rh; }
  time(t, follow) { this.t = t; if (follow && this.px * this.d.total > this.W - this.gut) { const x = this.X(t); if (x > this.W - 60 || x < this.gut) this.sc.scrollLeft = t * this.px - 40; } this.draw(); }
  /* jalan masuk blok dari kiri ke kanan waktu klip baru disusun */
  reveal(ms) { if (!ms) { this.rv = 1; return this.draw(); } const t0 = performance.now(), f = n => { this.rv = cl((n - t0) / ms); this.draw(); this.onReveal?.(this.rv); if (this.rv < 1) requestAnimationFrame(f); }; f(t0); }
  draw() { if (this.q) return; this.q = 1; requestAnimationFrame(() => { this.q = 0; this.paint(); }); }
  paint() {
    const d = this.d, x = this.x, W = this.W, H = this.H; if (!d || !W) return; const g = this.gut, rh = this.rh, pad = this.small ? 1 : 2, fs = this.small ? 11 : 12, bh = rh - pad * 2; x.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); x.clearRect(0, 0, W, H); x.textBaseline = 'middle';
    x.save(); x.beginPath(); x.rect(g, 0, W - g, H); x.clip();
    // penggaris
    const step = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find(s => s * this.px > 54) || 1200, a = Math.max(0, this.sc.scrollLeft / this.px), z = a + (W - g) / this.px; x.font = '400 11px Schib, sans-serif'; x.fillStyle = '#ab9fd8'; for (let t = Math.floor(a / step) * step; t <= Math.min(z, d.total); t += step) { x.fillText(mmss(t), this.X(t) + 3, 9); x.fillStyle = '#3b2784'; x.fillRect(this.X(t), 3, 1, 13); x.fillStyle = '#ab9fd8'; }
    for (let i = 0; i < 8; i++) { x.fillStyle = '#34217a'; x.fillRect(g, Math.round(this.rul + (i + 1) * rh) - .5, W - g, 1); }
    const lim = this.rv * d.total, vis = (p, q) => q >= a && p <= z && p <= lim, R = (id, p, q, o = {}) => { if (!vis(p, q)) return; const X0 = this.X(p), w = Math.max(1.5, (Math.min(q, lim) - p) * this.px - (o.gap ?? 1)), y = this.rul + ROWS.findIndex(r => r.id === id) * rh + pad; x.globalAlpha = o.a ?? 1; if (o.dash) { x.strokeStyle = PKM[id].c; x.lineWidth = 1.3; x.setLineDash([4, 3]); x.beginPath(); x.roundRect(X0 + .7, y + .7, Math.max(1, w - 1.4), bh - 1.4, 3); x.stroke(); x.setLineDash([]); } else { x.fillStyle = o.c || PKM[id].c; x.beginPath(); x.roundRect(X0, y, w, bh, Math.min(3, w / 2)); x.fill(); } const dt = o.dot && w > 13 && bh > 9 ? 13 : 0; if (dt) { x.fillStyle = INK; x.beginPath(); x.arc(X0 + 9, y + bh / 2, 5.2, 0, 7); x.fill(); x.fillStyle = o.dot; x.beginPath(); x.arc(X0 + 9, y + bh / 2, 3.7, 0, 7); x.fill(); } if (o.t && w > 30 + dt && bh > 9) { x.save(); x.beginPath(); x.rect(X0 + dt, y, w - 3 - dt, bh); x.clip(); x.font = `500 ${Math.min(fs, bh - 1)}px Schib, sans-serif`; x.fillStyle = o.dash ? PKM[id].c : INK; x.fillText(o.t, Math.max(X0 + dt, g) + 5, y + bh / 2 + .5); x.restore(); } x.globalAlpha = 1; };
    if (d.mode === 'sumber') this.source(R, d); else this.clip(R, d, a, z);
    // kepala putar
    if (d.mode !== 'sumber' || d.head) { const X = Math.round(this.X(d.mode === 'sumber' ? d.head : Math.min(this.t, lim))) + .5; x.fillStyle = '#fff'; x.fillRect(X - .75, 14, 1.5, H - 14); x.beginPath(); x.moveTo(X - 5, 8); x.lineTo(X + 5, 8); x.lineTo(X + 5, 13); x.lineTo(X, 18); x.lineTo(X - 5, 13); x.fill(); }
    x.restore();
    // nama jalur
    for (let i = 0; i < 8; i++) { const r = ROWS[i], y = this.rul + (i + .5) * rh; if (d.tool === r.id) { x.fillStyle = '#2f1b76'; x.beginPath(); x.roundRect(0, y - rh / 2 + 1, g - 6, rh - 2, 5); x.fill(); } x.fillStyle = r.c; x.beginPath(); x.arc(9, y, this.small ? 3 : 3.5, 0, 7); x.fill(); x.fillStyle = d.tool === r.id ? '#fff' : '#cfc5ef'; x.font = `500 ${this.small ? 11 : 12}px Schib, sans-serif`; x.fillText(this.small && r.id === 'musik' ? 'Musik' : r.name, 17, y + .5); }
  }
  /* saat menyusun: sumbu waktunya adalah video sumber */
  source(R, d) {
    for (const w of d.words || []) R('kata', w.a, w.b, { gap: .6 }); if (d.heard) R('kata', 0, d.heard, { a: .35, gap: 0 });
    if (d.peaks) this.wave(R, 0, d.peaks.dur, d.peaks, 0); for (const p of d.picks || []) R('potong', p.a, p.b, { t: d.picks.length < 30 ? String(p.n) : '' });
  }
  clip(R, d, a, z) {
    const b0 = d.TL[0]?.t0 || 0; if (b0 > .05) { for (const id of ['gambar', 'grafis', 'musik']) R(id, 0, b0, { t: 'pembuka' }); }
    const { scenes: S, TL } = d; S.forEach((s, i) => {
      const t0 = TL[i].t0, t1 = t0 + TL[i].d; if (t1 < a || t0 > z) return; const D = q => t0 + cl(q - s.a, 0, TL[i].d), on = i === d.sel, k = Math.min(s.key[0], s.words.length - 1), k2 = Math.min(s.key[1], s.words.length - 1);
      if (on && d.mode !== 'susun') { const X = this.X(t0); this.x.fillStyle = 'rgba(255,255,255,.09)'; this.x.fillRect(X, 18, TL[i].d * this.px, this.H); }
      for (const w of s.words) R('kata', D(w.a), D(w.b)); const p = d.peakOf?.(s); if (p) this.wave(R, t0, TL[i].v ?? TL[i].d, p, 1);
      R('potong', t0, t1, { t: 'adegan ' + (i + 1) }); if (on && d.mode === 'edit') { const y = this.rul + 2 * this.rh, h = this.rh; this.x.strokeStyle = '#fff'; this.x.lineWidth = 2; this.x.beginPath(); this.x.roundRect(this.X(t0) + 1, y + 1, Math.max(4, TL[i].d * this.px - 2), h - 2, 4); this.x.stroke(); this.x.fillStyle = '#fff'; for (const e of [t0, t1]) this.x.fillRect(this.X(e) - (e === t0 ? 0 : 4), y + h * .22, 3.5, h * .56); }
      const g = d.pic(s); if (g) R('gambar', t0, t1, { t: g.t, dash: g.wait });
      R('warna', t0, t1, { t: BGS[s.bg], dot: s.ak }); const tk = D(s.words[k].a - .04); R('teks', tk, D(s.words[k2].b), { t: s.words[k].w }); R('grafis', tk, t1, { t: FX[s.fx] });
      if (d.fx) { if (i) R('musik', t0 - .1, t0 + .3); R('musik', tk, tk + .16); if (s.fx === 'potong' || s.fx === 'coret') R('musik', tk + .3, tk + .5); }
    }); if (d.music) { const y = this.rul + 8 * this.rh - 4; this.x.fillStyle = PKM.musik.c; this.x.globalAlpha = .55; this.x.fillRect(this.X(0), y, Math.min(d.total, this.rv * d.total) * this.px, 2); this.x.globalAlpha = 1; }
    if (this.drag?.lab) { const x = this.x, X = this.X(this.drag.at), y = this.rul + 2 * this.rh; x.fillStyle = '#fff'; x.fillRect(X - 1, 18, 2, this.H); x.font = '500 12px Schib, sans-serif'; const w = x.measureText(this.drag.lab).width + 12; x.beginPath(); x.roundRect(X + 5, y - 20, w, 18, 5); x.fill(); x.fillStyle = INK; x.fillText(this.drag.lab, X + 11, y - 10.5); }
  }
  wave(R, t0, len, p, dark) { R('suara', t0, t0 + len, { a: dark ? 1 : .9 }); const x = this.x, y = this.rul + 1.5 * this.rh, h = this.rh * .36, X0 = Math.max(this.gut, this.X(t0)), X1 = Math.min(this.W, this.X(Math.min(t0 + len, this.rv * this.d.total))), n = p.v.length; x.fillStyle = INK; for (let X = X0; X < X1; X += 2) { const u = (X - this.X(t0)) / (len * this.px), v = p.v[Math.min(n - 1, u * n | 0)] || 0; const q = Math.max(.6, v * h); x.fillRect(X, y - q, 1.2, q * 2); } }
  /* sentuhan: ketuk = pilih adegan dan alat, seret penggaris = geser waktu, seret tepi blok merah = potong */
  at(e) { const b = this.cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  hit(p) { const d = this.d; return { t: cl((p.x - this.gut + this.sc.scrollLeft) / this.px, 0, d.total), row: p.y < this.rul ? null : ROWS[Math.min(7, (p.y - this.rul) / this.rh | 0)]?.id }; }
  edgeAt(p, touch) { const d = this.d; if (d.mode !== 'edit' || !d.TL[d.sel]) return null; const y = this.rul + 2 * this.rh; if (p.y < y - (touch ? 8 : 0) || p.y > y + this.rh + (touch ? 8 : 0)) return null; const q = d.TL[d.sel], r = touch ? 16 : 7; if (Math.abs(p.x - this.X(q.t0)) < r) return 'a'; if (Math.abs(p.x - this.X(q.t0 + q.d)) < r) return 'b'; return null; }
  down(e) { const d = this.d; if (!d || d.mode !== 'edit') return; const p = this.at(e), touch = e.pointerType !== 'mouse', k = this.edgeAt(p, touch); this.p0 = p; this.moved = false; if (k) { this.drag = { k, x: p.x, dt: 0 }; this.cv.setPointerCapture(e.pointerId); e.preventDefault(); return; } if (p.y < this.rul + 4 || !touch) { this.scrub = p.x > this.gut; if (this.scrub) { this.cv.setPointerCapture(e.pointerId); if (p.y < this.rul + 4) this.onSeek?.(this.hit(p).t); } } }
  move(e) {
    const p = this.at(e); if (!this.p0) { if (this.d?.mode === 'edit') this.cv.style.cursor = this.edgeAt(p) ? 'ew-resize' : p.x > this.gut ? 'pointer' : 'default'; return; } if (Math.hypot(p.x - this.p0.x, p.y - this.p0.y) > 5) this.moved = true;
    if (this.drag) { const g = this.drag, q = this.d.TL[this.d.sel], s = this.d.scenes[this.d.sel]; let dt = (p.x - g.x) / this.px; dt = g.k === 'a' ? cl(dt, -s.a, q.d - .3) : Math.max(dt, .3 - q.d); g.dt = dt; g.at = (g.k === 'a' ? q.t0 : q.t0 + q.d) + dt; g.lab = `${(q.d + (g.k === 'a' ? -dt : dt)).toFixed(1).replace('.', ',')} dtk`; this.draw(); } else if (this.scrub && this.moved) this.onSeek?.(this.hit(p).t);
  }
  up(e) { const p = this.at(e), g = this.drag, h = this.p0 && this.hit(p); if (g) { this.drag = null; if (Math.abs(g.dt) > .02 && e.type === 'pointerup') this.onTrim?.(g.k, g.dt); this.draw(); } else if (this.p0 && !this.moved && e.type === 'pointerup') { if (p.x < this.gut) h.row && this.onRow?.(h.row); else this.onTap?.(h.t, h.row); } this.p0 = null; this.scrub = false; }
}

/* ---------- kursor pekerja ---------- */
export class Cursors {
  constructor(box) { this.b = box; this.m = {}; for (const p of PK) { const e = document.createElement('div'); e.className = 'cur'; e.innerHTML = `<svg viewBox="0 0 16 18" width="14" height="16"><path d="M2 1.500l12 8.200-5.400 1L5.800 16z" fill="${p.c}" stroke="${INK}" stroke-width="1.200" stroke-linejoin="round"/></svg><span></span>`; e.lastChild.textContent = p.name; e.lastChild.style.background = p.c; box.append(e); this.m[p.id] = e; } }
  to(id, x, y, live) { const e = this.m[id]; if (!e || !isFinite(x)) return; const b = this.b.getBoundingClientRect(), baru = !e.classList.contains('on'); e.classList.toggle('live', !!live || baru); e.style.transform = `translate(${(x - b.left).toFixed(1)}px,${(y - b.top).toFixed(1)}px)`; e.classList.add('on'); if (baru && !live) { e.offsetWidth; e.classList.remove('live'); } }
  off(...ids) { for (const id of ids.length ? ids : Object.keys(this.m)) this.m[id].classList.remove('on'); }
}

/* ---------- kurva gerak ---------- */
export const EASES = { Halus: [.22, .72, .3, 1], Cepat: [.05, .9, .1, 1], Membal: [.3, 1.7, .5, 1], Berat: [.7, 0, .2, 1], Rata: [.33, .33, .67, .67] };
export class Curve {
  constructor(cv) { this.c = cv; this.e = EASE0; this.u = null; new ResizeObserver(() => this.draw()).observe(cv); cv.addEventListener('pointerdown', e => { const p = this.at(e), H = this.pts().slice(1, 3), i = Math.hypot(p.x - H[0][0], p.y - H[0][1]) < Math.hypot(p.x - H[1][0], p.y - H[1][1]) ? 0 : 1; if (this.dis) return; this.i = i; cv.setPointerCapture(e.pointerId); e.preventDefault(); this.mv(e); }); cv.addEventListener('pointermove', e => this.i !== undefined && this.mv(e)); for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { if (this.i !== undefined) { this.i = undefined; this.draw(); this.onEnd?.(); } }); }
  at(e) { const b = this.c.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  box() { const w = this.c.clientWidth, h = this.c.clientHeight, e = this.e; if (this.i === undefined || !this.rg) this.rg = [Math.min(-.06, e[1], e[3]), Math.max(1.12, e[1], e[3])]; const [lo, hi] = this.rg, H = (h - 20) / (hi - lo); return { x: 16, y: 10 + (hi - 1) * H, w: w - 32, h: H }; }
  pts() { const b = this.box(), e = this.e, P = (u, v) => [b.x + u * b.w, b.y + (1 - v) * b.h]; return [P(0, 0), P(e[0], e[1]), P(e[2], e[3]), P(1, 1)]; }
  mv(e) { const p = this.at(e), b = this.box(), u = cl((p.x - b.x) / b.w), v = cl(1 - (p.y - b.y) / b.h, -.3, 1.8), q = [...this.e]; q[this.i * 2] = +u.toFixed(2); q[this.i * 2 + 1] = +v.toFixed(2); this.e = q; this.draw(); this.onChange?.(q); }
  set(e, dis) { this.e = e || EASE0; this.dis = dis; this.draw(); }
  dot(u) { if (u === this.u) return; this.u = u; this.draw(); }
  draw() {
    const c = this.c, w = c.clientWidth, h = c.clientHeight, k = Math.min(2.5, devicePixelRatio || 1); if (!w) return; if (c.width !== Math.round(w * k)) { c.width = Math.round(w * k); } if (c.height !== Math.round(h * k)) c.height = Math.round(h * k); const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h);
    const b = this.box(), f = bez(this.e); x.strokeStyle = '#261560'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i <= 3; i++) { x.moveTo(b.x + b.w * i / 3, 0); x.lineTo(b.x + b.w * i / 3, h); } for (const v of [0, .5, 1]) { x.moveTo(0, b.y + b.h * v); x.lineTo(w, b.y + b.h * v); } x.stroke();
    const P = this.pts(); x.strokeStyle = '#8c74ff'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(...P[0]); x.lineTo(...P[1]); x.moveTo(...P[3]); x.lineTo(...P[2]); x.stroke();
    x.strokeStyle = '#fff'; x.lineWidth = 2.4; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; x.lineTo(b.x + u * b.w, b.y + (1 - f(u)) * b.h); } x.stroke();
    for (const p of [P[1], P[2]]) { x.fillStyle = '#ffc9a3'; x.strokeStyle = INK; x.lineWidth = 1.5; x.beginPath(); x.roundRect(p[0] - 6, p[1] - 6, 12, 12, 3); x.fill(); x.stroke(); }
    if (this.u !== null && this.u !== undefined) { x.fillStyle = '#ff4d83'; x.beginPath(); x.arc(b.x + this.u * b.w, b.y + (1 - f(this.u)) * b.h, 5.5, 0, 7); x.fill(); }
  }
}
