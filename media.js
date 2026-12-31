/* Klip by YMD: baca file, suara, sumber gambar pratinjau, dan ekspor MP4. */
import { laguSuasana } from './lagu.js';
import { W, H, FPS, Renderer, timeline, locate, sceneLay, mk } from './engine.js'; import { THEMES, trTema } from './engine.js'; import { siapkanEfek } from './efek.js'; import { campur } from './editor.js'; import { lamaBuka, jadwal, waktuSedot, waktuPecah, siapkanBuka } from './pembuka.js';
let MB; export const mb = async () => MB ||= await import('./lib/mediabunny.min.mjs');
const SR = 48000;

/* ---------- pekerja ML ---------- */
export class ML {
  constructor() { this.n = 0; this.p = new Map(); }
  start() { if (this.w) return; this.w = new Worker(new URL('ml-worker.js', import.meta.url), { type: 'module' }); this.w.onmessage = e => { const m = e.data; if (m.id) { const h = this.p.get(m.id); this.p.delete(m.id); h && (m.err ? h[1](new Error(m.err)) : h[0](m.ok)); } else this.on && this.on(m); }; this.w.onerror = e => { for (const h of this.p.values()) h[1](new Error(e.message || 'Pekerja berhenti')); this.p.clear(); this.w = null; }; }
  call(type, data, tr = []) { this.start(); const id = ++this.n; return new Promise((a, b) => { this.p.set(id, [a, b]); this.w.postMessage({ id, type, data }, tr); }); }
  stop() { this.w && this.w.terminate(); this.w = null; for (const h of this.p.values()) h[1](Object.assign(new Error('dibatalkan'), { cancelled: true })); this.p.clear(); }
}
export const segML = new ML(), asrML = new ML();

/* ---------- media ---------- */
export class Media {
  static async open(blob) {
    const m = new Media(); m.blob = blob; m.url = URL.createObjectURL(blob);
    const B = await mb(); m.input = new B.Input({ source: new B.BlobSource(blob), formats: B.ALL_FORMATS });
    if (!await m.input.canRead()) throw new Error('Format file ini belum bisa dibaca. Coba MP4, MOV, WebM, MP3, atau WAV.');
    m.dur = await m.input.computeDuration(); m.vt = await m.input.getPrimaryVideoTrack(); m.at = await m.input.getPrimaryAudioTrack();
    if (m.vt && !await m.vt.canDecode()) { m.vtBad = true; m.vt = null; }
    if (m.vt) { m.w = await m.vt.getDisplayWidth(); m.h = await m.vt.getDisplayHeight(); }
    m.atOk = m.at ? await m.at.canDecode() : false; return m;
  }
  /* seluruh suara yang diperlukan sebagai mono 16 kHz */
  async pcm16(from, to, on, sig) {
    if (!this.at) throw new Error('File ini tidak punya suara.');
    to = Math.min(to || this.dur, this.dur); const out = new Float32Array(Math.ceil((to - from) * 16000));
    if (this.atOk) {
      const B = await mb(), sink = new B.AudioBufferSink(this.at); let last = 0;
      for await (const { buffer: b, timestamp: ts } of sink.buffers(from, to)) {
        if (sig?.aborted) throw Object.assign(new Error('dibatalkan'), { cancelled: true });
        const n = b.length, ch = b.numberOfChannels, r = b.sampleRate / 16000, L = b.getChannelData(0), R2 = ch > 1 ? b.getChannelData(1) : L; let o = Math.round((ts - from) * 16000);
        const cnt = Math.floor(n / r); for (let i = 0; i < cnt; i++, o++) { if (o < 0 || o >= out.length) continue; const a = i * r | 0, z = Math.max(a + 1, (i + 1) * r | 0); let s = 0; for (let j = a; j < z && j < n; j++) s += L[j] + R2[j]; out[o] = s / (2 * (z - a)); }
        if (ts - last > 4) { last = ts; on && on((ts - from) / (to - from)); await 0; }
      }
      return out;
    }
    const ab = await this.whole(); const oc = new OfflineAudioContext(1, out.length, 16000), s = oc.createBufferSource(); s.buffer = ab; s.connect(oc.destination); s.start(0, from); return (await oc.startRendering()).getChannelData(0);
  }
  /* seluruh suara sebagai mono dengan laju aslinya, letaknya sama dengan yang diputar pencampur */
  async mono() {
    if (!this.atOk) { const b = await this.whole(), x = new Float32Array(b.length); for (let c = 0; c < b.numberOfChannels; c++) { const L = b.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] += L[i] / b.numberOfChannels; } return { x, sr: b.sampleRate }; }
    const B = await mb(), sink = new B.AudioBufferSink(this.at); let x = null, sr = 0;
    for await (const { buffer: b, timestamp: ts } of sink.buffers()) { if (!x) { sr = b.sampleRate; x = new Float32Array(Math.ceil((this.dur + .1) * sr)); } const n = b.length, C = b.numberOfChannels, o = Math.round(ts * sr); for (let c = 0; c < C; c++) { const L = b.getChannelData(c); for (let i = Math.max(0, -o); i < n && o + i < x.length; i++) x[o + i] += L[i] / C; } }
    if (!x) throw new Error('Suara file ini belum bisa dibaca.'); return { x, sr };
  }
  async whole() { return this.ab ||= await new (window.AudioContext || window.webkitAudioContext)().decodeAudioData(await this.blob.arrayBuffer()); }
  /* satu bingkai tepat waktu lewat WebCodecs */
  async frame(t, w) { if (!this.vt) return null; w = Math.min(w, this.w); const B = await mb(), S = this.sinks ||= {}, s = S[w] ||= new B.CanvasSink(this.vt, { width: w, height: Math.round(w * this.h / this.w), fit: 'fill' }); return (await s.getCanvas(Math.max(0, t)))?.canvas || null; }
  dispose() { try { URL.revokeObjectURL(this.url); this.input.dispose(); } catch {} }
}

/* mengganti potongan a sampai b (detik) pada suara lama dengan potongan b0 sampai b1 dari suara baru. Tanpa suara lama, sisanya hening. Hasilnya WAV mono */
export async function sambungSuara(lama, total, a, b, baru, b0, b1) {
  if (total > 1200) throw new Error('Suara aslinya terlalu panjang untuk diganti per adegan. Pakai pilihan Semua.');
  const N = await baru.mono(), O = lama ? await lama.mono() : { x: new Float32Array(Math.ceil(total * N.sr)), sr: N.sr }, sr = O.sr; let y = N.x.slice(Math.round(b0 * N.sr), Math.round(b1 * N.sr));
  if (N.sr !== sr) { const oc = new OfflineAudioContext(1, Math.max(1, Math.round(y.length * sr / N.sr)), sr), q = oc.createBuffer(1, y.length, N.sr), s = oc.createBufferSource(); q.copyToChannel(y, 0); s.buffer = q; s.connect(oc.destination); s.start(); y = (await oc.startRendering()).getChannelData(0).slice(); }
  /* kerasnya disamakan dengan suara lama */
  const keras = L => { let s = 0, n = 0; for (let i = 0; i < L.length; i += 3) if (Math.abs(L[i]) > .015) { s += L[i] * L[i]; n++; } return n > sr * .05 ? Math.sqrt(s / n) : 0; }, r0 = keras(O.x), r1 = keras(y), g = r0 && r1 ? Math.min(1.6, Math.max(.6, r0 / r1)) : 1;
  const A = Math.min(O.x.length, Math.round(a * sr)), B = Math.min(O.x.length, Math.round(b * sr)), z = new Float32Array(A + y.length + O.x.length - B), f = Math.min(Math.round(.006 * sr), y.length >> 1); z.set(O.x.subarray(0, A)); for (let i = 0; i < y.length; i++) z[A + i] = Math.max(-1, Math.min(1, y[i] * g * Math.min(1, i / f, (y.length - 1 - i) / f))); z.set(O.x.subarray(B), A + y.length);
  for (let i = 0; i < f; i++) { if (A - 1 - i >= 0) z[A - 1 - i] *= i / f; const k = A + y.length + i; if (k < z.length) z[k] *= i / f; }
  const v = new DataView(new ArrayBuffer(44 + z.length * 2)), tls = (o, s) => { for (let i = 0; i < 4; i++) v.setUint8(o + i, s.charCodeAt(i)); }; tls(0, 'RIFF'); v.setUint32(4, 36 + z.length * 2, true); tls(8, 'WAVE'); tls(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); tls(36, 'data'); v.setUint32(40, z.length * 2, true); for (let i = 0; i < z.length; i++) v.setInt16(44 + i * 2, z[i] * 32767, true);
  return new File([v.buffer], 'narasi-klip.wav', { type: 'audio/wav' });
}

/* ---------- campuran suara ---------- */
const nb = (oc, d) => { const b = oc.createBuffer(1, d * SR, SR), x = b.getChannelData(0); let s = 1234567; for (let i = 0; i < x.length; i++) { s = Math.imul(s, 1103515245) + 12345 | 0; x[i] = (s >>> 16 & 32767) / 16384 - 1; } return b; };
/* lagu yang dipasang pemakai atau dibuat ElevenLabs: id -> AudioBuffer */
export const songs = new Map();
export async function openSong(blob) { if (blob.size > 60e6) throw new Error('File lagunya terlalu besar. Maksimal 60 MB.'); let b; try { b = await new OfflineAudioContext(2, 1, SR).decodeAudioData(await blob.arrayBuffer()); } catch { throw new Error('File lagu ini belum bisa dibaca. Coba MP3, M4A, atau WAV.'); } if (b.duration < 1) throw new Error('Lagunya terlalu pendek.'); return b; }
/* bagian klip yang ada ucapannya, dalam waktu klip */
function ucapan(P, TL) { const L = []; P.scenes.forEach((s, i) => s.words.forEach(w => { const a = TL[i].t0 + w.a - s.a, b = TL[i].t0 + w.b - s.a, l = L.at(-1); if (l && a - l[1] < .7) l[1] = Math.max(l[1], b); else L.push([a, b]); })); return L; }
function putar(oc, buf, P, TL, S, out, adaSuara) {
  const v = S.music, g = oc.createGain(), T = TL.total, X = .8, st = Math.min(Math.max(0, S.mst || 0), Math.max(0, buf.duration - 1)); g.connect(out); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(v, .25);
  if (adaSuara && S.duck !== false) for (const [a, b] of ucapan(P, TL)) { const q = Math.max(.26, a - .18); g.gain.setTargetAtTime(v * .32, q, .07); g.gain.setTargetAtTime(v, b + .12, .22); }
  const e = oc.createGain(); e.connect(g); e.gain.setValueAtTime(1, Math.max(0, T - 1.4)); e.gain.linearRampToValueAtTime(0, T);
  for (let t = 0, off = st, n = 0; t < T - .05 && n < 400; n++) { const s = oc.createBufferSource(), f = oc.createGain(), len = Math.min(buf.duration - off, T - t + .05), lagi = t + len < T - .05, x = Math.min(X, len / 3); s.buffer = buf; s.connect(f).connect(e); if (n) { f.gain.setValueAtTime(0, t); f.gain.linearRampToValueAtTime(1, t + x); } if (lagi) { f.gain.setValueAtTime(1, t + len - x); f.gain.linearRampToValueAtTime(0, t + len); } s.start(t, off, len); if (!lagi) break; t += len - x; off = 0; }
}
export async function mixAudio(P, media, sig) {
  const TL = timeline(P), oc = new OfflineAudioContext(2, Math.max(1, Math.ceil(TL.total * SR)), SR), S = P.snd || {}, master = oc.createDynamicsCompressor(); master.threshold.value = -9; master.ratio.value = 5; master.attack.value = .004; master.release.value = .16;
  /* pembatas halus di ujung, supaya dentuman yang bertumpuk tidak pecah */
  const pre = oc.createGain(), batas = oc.createWaveShaper(), lengkung = new Float32Array(4097); pre.gain.value = .5; for (let i = 0; i < 4097; i++) { const v = (i / 2048 - 1) * 2, a = Math.abs(v); lengkung[i] = Math.sign(v) * (a < .7 ? a : .7 + .27 * Math.tanh((a - .7) / .27)); } batas.curve = lengkung; master.connect(pre).connect(batas).connect(oc.destination);
  const vo = oc.createGain(); vo.gain.value = S.voice ?? 1; vo.connect(master);
  if (media && media.at && (S.voice ?? 1) > 0) {
    const B = await mb(), sink = media.atOk ? new B.AudioBufferSink(media.at) : null, whole = sink ? null : await media.whole();
    for (let i = 0; i < P.scenes.length; i++) {
      if (sig?.aborted) return null; const sc = P.scenes[i], t0 = TL[i].t0, d = TL[i].v, g = oc.createGain(); g.connect(vo); const f = .012; g.gain.setValueAtTime(0, Math.max(0, t0)); g.gain.linearRampToValueAtTime(1, t0 + f); g.gain.setValueAtTime(1, Math.max(t0 + f, t0 + d - f)); g.gain.linearRampToValueAtTime(0, t0 + d);
      const same = i && Math.abs(P.scenes[i - 1].b - sc.a) < .005 && TL[i - 1].d === TL[i - 1].v, sameN = i < P.scenes.length - 1 && Math.abs(P.scenes[i + 1].a - sc.b) < .005 && TL[i].d === TL[i].v; if (same) { g.gain.cancelScheduledValues(0); g.gain.setValueAtTime(1, t0); if (!sameN) { g.gain.setValueAtTime(1, t0 + d - f); g.gain.linearRampToValueAtTime(0, t0 + d); } } else if (sameN) { g.gain.cancelScheduledValues(0); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(1, t0 + f); }
      if (whole) { const s = oc.createBufferSource(); s.buffer = whole; s.connect(g); s.start(t0, sc.a, d); continue; }
      for await (const { buffer, timestamp: ts } of sink.buffers(sc.a, sc.b)) { const s = oc.createBufferSource(); s.buffer = buffer; s.connect(g); const off = Math.max(0, sc.a - ts), at = t0 + Math.max(0, ts - sc.a), len = Math.min(buffer.duration - off, sc.b - Math.max(ts, sc.a)); if (len > 0) s.start(at, off, len); }
    }
  }
  const N = nb(oc, 1.2);
  if (S.fx !== false && (S.fxv ?? .7) > 0) {
    const fx = oc.createGain(); fx.gain.value = (S.fxv ?? .7); fx.connect(master);
    const whoosh = t => { const s = oc.createBufferSource(), f = oc.createBiquadFilter(), g = oc.createGain(); s.buffer = N; f.type = 'bandpass'; f.Q.value = .8; const a = Math.max(0, t - .18); f.frequency.setValueAtTime(400, a); f.frequency.exponentialRampToValueAtTime(3200, a + .2); f.frequency.exponentialRampToValueAtTime(700, a + .42); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.32, a + .19); g.gain.linearRampToValueAtTime(0, a + .43); s.connect(f).connect(g).connect(fx); s.start(a, 0, .45); };
    /* gemerisik kertas: letupan desis pendek yang tidak teratur */
    const kresek = (t, d) => { let k = 7 + Math.round(t * 31) % 5; for (let a = Math.max(0, t), z = a + d; a < z;) { const v = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, s = oc.createBufferSource(), f = oc.createBiquadFilter(), g = oc.createGain(), n = .012 + v * .04; s.buffer = N; f.type = 'bandpass'; f.frequency.value = 2200 + v * 3800; f.Q.value = .7; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.10 + v * .26, a + .004); g.gain.exponentialRampToValueAtTime(.001, a + n); s.connect(f).connect(g).connect(fx); s.start(a, v * .9, n + .01); a += .014 + v * .034; k++; } };
    const thud = (t, v) => { const o = oc.createOscillator(), g = oc.createGain(); t = Math.max(0, t); o.frequency.setValueAtTime(135, t); o.frequency.exponentialRampToValueAtTime(40, t + .16); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.001, t + .42); o.connect(g).connect(fx); o.start(t); o.stop(t + .45); const s = oc.createBufferSource(), f = oc.createBiquadFilter(), h = oc.createGain(); s.buffer = N; f.type = 'bandpass'; f.frequency.value = 1800; h.gain.setValueAtTime(v * .35, t); h.gain.exponentialRampToValueAtTime(.001, t + .06); s.connect(f).connect(h).connect(fx); s.start(t, .3, .08); };
    const scr = t => { const s = oc.createBufferSource(), f = oc.createBiquadFilter(), g = oc.createGain(); s.buffer = N; f.type = 'bandpass'; f.frequency.value = 1500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .02); g.gain.linearRampToValueAtTime(0, t + .26); s.connect(f).connect(g).connect(fx); s.start(t, .1, .3); };
    /* suara efek: dentuman, kobaran, guntur, hujan */
    const desis = (t, d, tipe, f0, f1, v, naik = .02) => { const s = oc.createBufferSource(), f = oc.createBiquadFilter(), g = oc.createGain(); s.buffer = N; s.loop = true; f.type = tipe; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + naik); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(fx); s.start(t, 0); s.stop(t + d + .02); };
    const dentum = (t, v) => { const o = oc.createOscillator(), g = oc.createGain(); o.frequency.setValueAtTime(88, t); o.frequency.exponentialRampToValueAtTime(26, t + .7); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + 1.1); o.connect(g).connect(fx); o.start(t); o.stop(t + 1.15); };
    const bunyi = (k, t, tk, d) => { if (k === 'ledak') { dentum(tk, 1.1); desis(tk, 1.3, 'lowpass', 2600, 160, .95, .006); } if (k === 'api' || k === 'ledak') { const a = k === 'api' ? t : tk + .3, z = Math.max(.4, t + d - a); desis(a, z, 'lowpass', 700, 420, .22, .25); for (let q = a + .1, n = 0; q < a + z - .05 && n < 60; n++) { const r = Math.abs(Math.sin((n + a) * 12.9898) * 43758.5453) % 1; desis(q, .03, 'highpass', 2400 + r * 2600, 2200, .10 + r * .22, .003); q += .05 + r * .16; } } if (k === 'petir') for (const [a, v] of [[0, .9], [.7, .6]]) { desis(tk + a, .12, 'highpass', 5200, 1800, v * .5, .003); dentum(tk + a + .05, v * .6); desis(tk + a + .05, 1.5, 'lowpass', 900, 90, v * .8, .05); } if (k === 'hujan') desis(t, d, 'highpass', 1700, 1500, .16, .3); if (k === 'asap') desis(t, Math.min(1.6, d), 'lowpass', 500, 180, .3, .3); if (k === 'percik') for (let q = 0; q < 5; q++) desis(t + .15 + q * Math.min(.4, d / 6), .07, 'highpass', 4200, 2600, .22, .004); };
    /* suara alat editor: rana kamera, gangguan digital, pecahan kaca, detak, dengung, kilau */
    const ac = n => Math.abs(Math.sin(n * 12.9898 + 4.1) * 43758.5453) % 1, nada = (t, d, f0, f1, v, tipe = 'sine') => { const o = oc.createOscillator(), g = oc.createGain(); o.type = tipe; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.01, d / 4)); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(fx); o.start(t); o.stop(t + d + .02); };
    const klik = t => { desis(t, .035, 'highpass', 3600, 2400, .55, .002); desis(t + .075, .05, 'bandpass', 2600, 1700, .42, .002); }, digital = (t, n) => { for (let q = 0; q < n; q++) { const r = ac(t * 9 + q), a = t + q * .038 + r * .02; nada(a, .026 + r * .03, 180 + r * 2600, 120 + ac(q + t) * 1800, .10 + r * .08, 'square'); if (q % 2) desis(a, .03, 'highpass', 4200, 2600, .22, .002); } }, beling = (t, v) => { desis(t, .16, 'highpass', 5200, 2600, .6 * v, .002); for (let q = 0; q < 14; q++) { const r = ac(t + q * 3.7); nada(t + .02 + q * .03 + r * .05, .10 + r * .22, 2300 + r * 5200, 2100 + r * 4800, (.11 - q * .006) * v, 'triangle'); } }, gema = (t, v) => { for (let q = 0; q < 6; q++) nada(t + q * .07, .5, 1500 * 2 ** (q * 2 / 12), 1500 * 2 ** (q * 2 / 12) * 1.004, v); }, detak = t => { nada(t, .16, 78, 42, .85); nada(t + .19, .2, 66, 38, .6); }, letup = (t, f, v) => nada(t, .07, f, f * 1.9, v);
    const BF = { senja: (t, tk, d) => { desis(t, Math.min(d, 2.4), 'bandpass', 420, 1500, .10, .8); gema(tk, .012); }, jendela: (t, tk, d) => desis(t, Math.min(d, 3), 'lowpass', 700, 480, .07, .9), bokeh: (t, tk) => gema(tk, .022), kelopak: (t, tk, d) => { desis(t, Math.min(d, 2.6), 'bandpass', 900, 600, .07, .8); gema(tk, .014); }, prisma: (t, tk) => { gema(tk, .030); desis(tk, .7, 'highpass', 5200, 7600, .08, .2); }, senter: (t, tk) => { klik(t + .02); klik(tk); nada(tk, .7, 56, 34, .6); }, redup: (t, tk, d) => { nada(t, Math.min(d, 2.4), 119, 117, .07, 'sawtooth'); klik(Math.max(t, tk - .2)); klik(tk); }, cakar: (t, tk) => { for (let q = 0; q < 4; q++) desis(tk + q * .025, .30, 'bandpass', 3800 - q * 500, 1100, .42, .02); dentum(tk + .02, .6); }, akar: (t, tk) => { for (let q = 0; q < 14; q++) desis(tk + q * .07, .02, 'bandpass', 1300 + 1100 * ac(q), 1000, .18, .003); nada(tk, 1.1, 54, 38, .5); }, kasetx: (t, tk, d) => { desis(t, Math.min(d, 3), 'highpass', 2400, 2200, .07, .05); digital(tk, 6); nada(tk, .5, 70, 40, .5); }, benturan: (t, tk) => { dentum(tk, 1.25); desis(tk, .9, 'lowpass', 4200, 140, .95, .003); }, fokus: (t, tk) => { desis(Math.max(t, tk - .16), .2, 'bandpass', 700, 4200, .40, .15); dentum(tk, .5); }, bara: (t, tk, d) => { desis(t, Math.min(d, 3), 'lowpass', 620, 420, .16, .3); for (let q = 0; q < 18; q++) desis(t + .1 + q * Math.min(.16, d / 20), .02, 'highpass', 2600 + 2400 * ac(q), 2400, .12, .002); }, jejak: (t, tk) => { desis(tk, .7, 'bandpass', 3800, 420, .55, .01); dentum(tk, .5); }, dramatis: (t, tk) => { for (const [q, a] of [0, .27, .54].entries()) { dentum(tk + a, .75 + q * .15); nada(tk + a, q === 2 ? 1.1 : .24, [147, 139, 98][q], [146, 138, 96][q], .16, 'sawtooth'); nada(tk + a, q === 2 ? 1.1 : .24, [175, 165, 117][q], [174, 164, 115][q], .12, 'sawtooth'); } }, kaget: (t, tk) => { nada(tk, .16, 420, 1500, .24); nada(tk + .14, .10, 1500, 1500, .14, 'triangle'); klik(tk); }, pusing: (t, tk, d) => { for (let a = t + .1, n = 0; a < t + d - .3 && n < 9; a += .30, n++) nada(a, .16, 1500 + (n % 2 ? 420 : 0), 1700 + (n % 2 ? 300 : 0), .06, 'triangle'); }, kenyal: (t, tk) => { for (let q = 0; q < 5; q++) nada(tk + q * .12, .13, 130 + q * 12, 330 - q * 26, .34 * (1 - q * .17)); }, sedih: (t, tk, d) => { desis(tk, Math.max(.4, t + d - tk), 'highpass', 1700, 1500, .13, .5); [64, 63, 62, 57].forEach((n, q) => nada(tk + .05 + q * .30, q === 3 ? .9 : .27, 440 * 2 ** ((n - 69) / 12), 440 * 2 ** ((n - 69 - (q === 3 ? 1 : 0)) / 12), .15, 'sawtooth')); }, meteor: (t, tk, d) => { desis(t, Math.max(.3, tk - t), 'bandpass', 2600, 500, .3, Math.max(.05, (tk - t) * .8)); dentum(tk, .8); desis(tk, .9, 'lowpass', 1500, 120, .6, .006); }, portal: (t, tk, d) => { nada(t, Math.min(d, 1.6), 70, 210, .3, 'sawtooth'); desis(t, Math.min(d, 1.8), 'bandpass', 500, 2400, .22, .5); }, runtuh: (t, tk, d) => { dentum(tk, .7); desis(tk, Math.min(1.8, d), 'lowpass', 700, 90, .8, .05); }, kabut: (t, tk, d) => desis(t, Math.min(d, 3), 'lowpass', 420, 260, .12, .8), kilau: (t, tk) => gema(tk, .035), hentak: (t, tk) => { dentum(tk, .7); }, denyut: (t, tk, d) => { for (let a = tk, n = 0; a < t + d - .4 && n < 4; a += .8, n++) detak(a); }, beku: (t, tk) => klik(tk), bidik: (t, tk) => { nada(Math.max(t, tk - .28), .05, 2100, 2100, .10); nada(Math.max(t, tk - .16), .05, 2100, 2100, .10); klik(tk); }, pecah: (t, tk) => { dentum(tk, .5); beling(tk, 1); }, lebur: (t, tk, d) => desis(tk, Math.min(1.6, d), 'highpass', 5200, 1800, .20, .3), negatif: (t, tk) => klik(tk), lensa: (t, tk) => nada(tk, .5, 90, 260, .4), cermin: (t, tk) => beling(tk, .4), piksel: (t, tk) => { for (let q = 0; q < 6; q++) nada(tk + q * .05, .045, 330 * 2 ** (q * 3 / 12), 330 * 2 ** (q * 3 / 12), .11, 'square'); }, cepat: (t, tk) => desis(tk, .55, 'bandpass', 3400, 700, .5, .04), coretan: (t, tk) => { scr(tk); scr(tk + .3); }, vhs: (t, tk, d) => { digital(t, 3); desis(t, Math.min(d, 3), 'highpass', 3600, 3300, .05, .1); }, film8: (t, tk, d) => { for (let a = t, n = 0; a < t + d - .05 && n < 60; a += .062, n++) desis(a, .014, 'bandpass', 1900, 1500, .16, .002); }, cctv: (t, tk) => nada(t + .05, .07, 1250, 1250, .10), glitch: (t, tk) => digital(tk, 8), hologram: (t, tk, d) => { nada(t, Math.min(d, 1.4), 340, 520, .07, 'triangle'); digital(t, 3); }, termal: (t, tk) => { nada(tk, .06, 1500, 1500, .09); nada(tk + .11, .06, 1900, 1900, .09); }, malam: (t, tk) => nada(t, .6, 900, 6400, .035), ascii: (t, tk) => { for (let q = 0; q < 12; q++) desis(t + q * .055 + ac(q) * .02, .016, 'bandpass', 2800, 2000, .28, .002); }, anaglif: (t, tk) => nada(tk, .4, 120, 60, .3), bocor: (t, tk, d) => desis(t, Math.min(d, 1.2), 'bandpass', 900, 2600, .14, .4), mimpi: (t, tk) => gema(t + .05, .022), suar: (t, tk) => gema(tk, .026),
      gelombang: (t, tk) => { dentum(tk, .75); for (let q = 0; q < 4; q++) desis(tk + q * .13, .7, 'bandpass', 420 + q * 160, 2600, .20, .10); }, kapsul: (t, tk) => { desis(tk, .5, 'highpass', 2600, 6400, .34, .01); dentum(tk, .45); gema(tk + .05, .03); }, cahaya: (t, tk, d) => { for (let q = 0; q < 3; q++) desis(t + .05 + q * .16, .8, 'bandpass', 700, 3200 + q * 700, .20, .28); }, pita: (t, tk, d) => { desis(t, Math.min(d, 2.2), 'highpass', 4200, 6200, .07, .6); for (let q = 0; q < 10; q++) nada(t + .1 + q * .11, .07, 1200 * 2 ** (ac(q) * 1.2), 1300 * 2 ** (ac(q) * 1.2), .035); }, kursor: (t, tk) => { for (const a of [.22, .5, .78]) letup(t + a, 620 + a * 500, .22); klik(tk); }, serpih: (t, tk) => { dentum(tk, .9); beling(tk, .9); desis(tk, .9, 'bandpass', 2400, 420, .42, .01); } };
    /* pergantian adegan bersuara sesuai transisinya */
    const benih = [...String(P.id || '')].reduce((a, c) => a + c.charCodeAt(0), 0), ganti = (i, t) => { const n = P.trans === 'campur' ? campur(i, benih) : P.trans || trTema(P, i); if (n === 'potong') return; if (n === 'cincin') { desis(t, .62, 'bandpass', 260, 3000, .46, .34); return dentum(t + .30, .5); } if (n === 'serpihan') { beling(t + .04, .8); dentum(t + .05, .6); return desis(t + .05, .8, 'bandpass', 2600, 380, .36, .01); } const T3 = { mekar: () => { desis(t, 1.1, 'bandpass', 700, 2600, .16, .5); gema(t + .18, .016); }, leleh: () => desis(t, 1, 'lowpass', 900, 500, .22, .4), sutra: () => desis(t, .95, 'bandpass', 480, 3600, .26, .45), lembar: () => { kresek(t + .10, .42); desis(t + .10, .6, 'bandpass', 900, 2600, .28, .25); }, tirai: () => desis(t + .12, .8, 'bandpass', 320, 1500, .34, .34), bocor: () => { desis(t, 1, 'bandpass', 420, 1900, .24, .45); gema(t + .3, .012); }, padam: () => { for (const [a, v] of [[0, .5], [.10, .35], [.24, .45], [.36, .7], [.74, .5]]) { klik(t + a); nada(t + a, .05, 118, 112, .22 * v, 'sawtooth'); } nada(t + .38, .5, 60, 30, .5); }, statis: () => { desis(t, .62, 'highpass', 1700, 2600, .42, .03); digital(t, 5); nada(t + .5, .12, 60, 44, .5); }, rayap: () => { desis(t, 1.5, 'bandpass', 260, 900, .26, .7); for (let q = 0; q < 16; q++) desis(t + .06 + q * .075, .02, 'bandpass', 1500 + 900 * ac(q), 1100, .16, .003); nada(t + .3, 1, 52, 40, .5); }, mata: () => { nada(t + .10, .4, 70, 40, .5); nada(t + .7, .5, 66, 36, .55); desis(t, 1.5, 'lowpass', 260, 160, .4, .6); }, hantam: () => { desis(t, .20, 'bandpass', 500, 4200, .42, .18); dentum(t + .21, 1.15); desis(t + .21, .8, 'lowpass', 3400, 160, .8, .004); }, iris: () => { desis(t + .02, .10, 'highpass', 3000, 7600, .55, .08); nada(t + .10, .5, 3100, 2700, .07, 'triangle'); nada(t + .10, .6, 4650, 4300, .04, 'triangle'); desis(t + .14, .5, 'bandpass', 2600, 340, .5, .01); dentum(t + .14, .55); }, laju: () => { for (let q = 0; q < 5; q++) desis(t + q * .05, .26, 'bandpass', 900, 3600, .24, .10); dentum(t + .34, .5); }, bulat: () => { nada(t + .05, .5, 900, 210, .18); nada(t + .52, .12, 180, 150, .30); nada(t + 1.12, .42, 220, 980, .18); }, pental: () => { nada(t, .26, 1100, 260, .16); [[.28, 1], [.52, .55], [.70, .3], [.82, .16]].forEach(([a, v]) => { nada(t + a, .14, 120, 250, .55 * v); desis(t + a, .05, 'lowpass', 900, 300, .5 * v, .002); }); }, bintang: () => { [0, 4, 7, 12, 16].forEach((k, q) => nada(t + .04 + q * .075, .20, 660 * 2 ** (k / 12), 664 * 2 ** (k / 12), .12, 'triangle')); desis(t + .1, .7, 'bandpass', 700, 4200, .22, .4); } }; if (T3[n]) return T3[n](); if (n === 'pusar') { desis(t, .36, 'bandpass', 380, 2600, .40, .30); return desis(t + .30, .40, 'bandpass', 2600, 360, .34, .02); } if (n === 'gelitch') return digital(t, 6); if (n === 'pecah') return beling(t + .04, .8); if (n === 'geleng') return dentum(t + .02, .6); if (n === 'kilat') return klik(t + .03); if (['kabur', 'bocor', 'lebur', 'tinta'].includes(n)) return desis(t, .7, 'bandpass', 420, 1500, .26, .28); if (n === 'rol') { for (let q = 0; q < 6; q++) desis(t + q * .055, .016, 'bandpass', 1900, 1500, .32, .002); return; } if (['sobek', 'lipat', 'remas', 'gunting'].includes(n)) return kresek(t + .04, .34); if (n === 'bakar') return desis(t, .8, 'lowpass', 1100, 420, .4, .1); whoosh(t + .10); };
    /* pembuka: potongan jatuh satu per satu dengan nada yang makin naik, tersedot, lalu meledak */
    const DB = lamaBuka(P); if (DB) { const J = jadwal(DB), Ts = waktuSedot(DB), Tp = waktuPecah(DB); J.forEach((a, i) => { const u = i / J.length; whoosh(a - .02); letup(a, 300 * 2 ** (u * 1.6), .20 + .12 * u); if (i % 3 === 0) klik(a + .01); }); desis(.1, Ts, 'bandpass', 240, 2400, .20, Ts * .9); nada(.2, Tp - .2, 70, 260, .16, 'sawtooth'); desis(Ts, Tp - Ts, 'bandpass', 500, 5200, .55, (Tp - Ts) * .9); dentum(Tp, 1.1); beling(Tp, .9); desis(Tp, 1.1, 'lowpass', 3200, 160, .8, .006); }
    /* bunyi khas template: pelan, mengikuti gerak di layar. A = waktu tiap kata */
    const BT = {
      jadwal: (t0, tk, d, A, i) => { for (let q = 0; q < 14; q++) desis(t0 + .04 + q * .042 + ac(q + i) * .02, .016, 'bandpass', 2300 + ac(q) * 900, 1500, .20, .002); for (const a of A) for (let q = 0; q < 4; q++) desis(a + q * .07, .018, 'bandpass', 2600, 1500, .26, .002); },
      gim: (t0, tk, d, A) => { for (const a of A) for (let q = 0; q < 3; q++) nada(a + q * .045, .03, 420 + 60 * (q % 2), 420, .055, 'square'); nada(tk, .08, 988, 988, .14, 'square'); nada(tk + .085, .34, 1319, 1319, .14, 'square'); },
      kapur: (t0, tk, d, A) => { for (let q = 0; q < 6; q++) desis(t0 + .06 + q * .15, .11, 'bandpass', 2700 + ac(q) * 900, 2100, .10, .02); for (const a of A) desis(a, .13, 'bandpass', 3300, 2400, .15, .02); },
      notif: (t0) => { nada(t0 + .10, .16, 1175, 1175, .16); nada(t0 + .20, .42, 1568, 1568, .16); },
      cari: (t0, tk, d, A) => { for (const a of A) for (let q = 0; q < 3; q++) desis(a + q * .055, .014, 'bandpass', 3000 + 500 * ac(a + q), 2000, .22, .002); letup(tk + .20, 520, .26); },
      kinetik: (t0, tk) => dentum(tk, .55),
      pelacak: (t0) => { for (let q = 0; q < 8; q++) nada(t0 + .07 + q * .055, .028, 1500 + 700 * ac(q + t0), 1450, .05, 'square'); },
      holo: (t0, tk) => { desis(t0, .5, 'bandpass', 420, 2600, .22, .30); gema(t0 + .62, .026); },
      peta: (t0) => { desis(t0 + .05, .85, 'bandpass', 380, 1500, .20, .45); letup(t0 + .80, 300, .34); },
      termal: (t0) => { desis(t0 + .08, .66, 'highpass', 5200, 3000, .08, .10); nada(t0 + .74, .09, 1800, 1800, .10); },
      korsel: (t0) => desis(t0, .8, 'bandpass', 1800, 320, .24, .03),
      siaran: (t0, tk) => { desis(t0, .30, 'bandpass', 600, 3200, .26, .16); dentum(t0 + .20, .35); },
      cair: (t0, tk) => { for (const [q, a] of [t0 + .08, t0 + .20, tk, tk + .09].entries()) letup(a, 210 + q * 70, .26); },
      dither: (t0, tk) => digital(tk, 4),
      senja: (t0, tk) => { desis(t0, 1.1, 'bandpass', 380, 1300, .10, .5); gema(tk + .1, .012); },
      instan: (t0, tk) => { klik(t0 + .02); desis(t0 + .10, .42, 'bandpass', 700, 900, .22, .05); scr(tk + .06); },
      editorial: (t0, tk) => { desis(t0, .7, 'bandpass', 320, 1500, .16, .3); nada(tk + .04, .5, 98, 97, .22); },
      mimpi: (t0, tk) => { gema(t0 + .15, .014); gema(tk + .25, .020); },
      prangko: (t0, tk, d) => { kresek(t0 + .03, .22); const a = Math.max(.55, Math.min(tk - t0, d - .8)); nada(t0 + a, .16, 150, 62, .7); desis(t0 + a, .07, 'lowpass', 1600, 500, .6, .002); scr(tk + .1); },
      senter: (t0, tk) => { klik(t0 + .08); klik(Math.max(t0, tk - .05)); nada(tk, .8, 58, 34, .7); desis(t0, 1.6, 'lowpass', 300, 180, .3, .6); },
      kasetx: (t0, tk) => { desis(t0, 1.2, 'highpass', 2600, 2200, .10, .04); digital(tk, 5); nada(tk, .6, 72, 40, .6); },
      kamarmerah: (t0, tk) => { nada(t0 + .05, .9, 210, 330, .045, 'sawtooth'); nada(t0 + .5, .8, 190, 260, .035, 'sawtooth'); nada(tk, 1, 62, 33, .7); },
      goresan: (t0, tk) => { for (let q = 0; q < 5; q++) desis(t0 + q * .075, .05, 'highpass', 2600, 1900, .26, .002); scr(tk); scr(tk + .12); nada(tk, .5, 70, 38, .6); },
      kabutx: (t0, tk) => { desis(t0, 2.2, 'bandpass', 340, 240, .20, .9); nada(tk + .2, 1.2, 311, 308, .040); nada(tk + .2, 1.2, 330, 326, .032); },
      trailer: (t0, tk) => { desis(Math.max(t0, tk - .3), .3, 'bandpass', 400, 4200, .34, .28); dentum(tk + .10, 1.2); desis(tk + .10, 1, 'lowpass', 3200, 130, .75, .004); for (const n of [2093, 2794, 3520]) nada(tk + .12, .9, n, n * .994, .028, 'triangle'); },
      laju: (t0, tk) => { for (let q = 0; q < 5; q++) desis(t0 + q * .045, .22, 'bandpass', 700, 3400, .20, .06); desis(tk, .34, 'bandpass', 3600, 600, .42, .02); dentum(tk + .1, .55); },
      impak: (t0, tk) => { dentum(tk, 1.1); desis(tk, .7, 'lowpass', 4600, 160, .9, .002); desis(tk + .135, .25, 'bandpass', 1800, 500, .4, .004); },
      arena: (t0, tk) => { nada(t0 + .02, .5, 1180, 1176, .06, 'triangle'); nada(t0 + .02, .6, 2360, 2350, .035, 'triangle'); dentum(tk, .95); desis(tk, .6, 'lowpass', 2400, 200, .55, .004); },
      dramatis: (t0, tk, d, w, i) => { if (i % 3 === 0) for (const [q, a] of [0, .27, .54].entries()) { dentum(tk + a, .7 + q * .15); nada(tk + a, q === 2 ? 1 : .24, [147, 139, 98][q], [146, 138, 96][q], .15, 'sawtooth'); } else if (i % 3 === 1) { scr(tk + .05); letup(tk + .36, 420, .3); for (let q = 0; q < 4; q++) letup(tk + .40 + q * .12, 520 + q * 90, .20); } else [64, 63, 62, 57].forEach((n, q) => nada(tk + .05 + q * .30, q === 3 ? .9 : .27, 440 * 2 ** ((n - 69) / 12), 440 * 2 ** ((n - 69 - (q === 3 ? 1 : 0)) / 12), .14, 'sawtooth')); },
      kartun: (t0, tk) => { nada(t0 + .04, .34, 240, 880, .14); for (let q = 0; q < 4; q++) letup(tk + q * .07, 330 + q * 80, .26); },
      stiker: (t0, tk) => { nada(t0 + .02, .14, 180, 420, .36); letup(t0 + .16, 620, .2); for (let q = 0; q < 4; q++) letup(tk + q * .05, 380 + q * 70, .24); },
      sitkom: (t0, tk) => { desis(t0, .3, 'bandpass', 500, 2400, .24, .15); klik(tk); [0, 4, 7].forEach((k, q) => nada(tk + .03 + q * .07, .22, 523 * 2 ** (k / 12), 525 * 2 ** (k / 12), .10, 'triangle')); }
    };
    P.scenes.forEach((sc, i) => { const t0 = TL[i].t0, k = Math.min(sc.words.length - 1, sc.key?.[0] ?? sc.words.length - 1), tk = t0 + Math.max(0, sc.words[k].a - sc.a); if (i) P.kertas ? kresek(t0 + .04, P.kertas === 'remas' ? .5 : .3) : ganti(i, t0); if (P.kertas && sc.lay === 'gambar') kresek(t0 + Math.max(.1, Math.min(tk - t0, .55) - .3), .2); thud(tk, .55); if (sc.fx === 'potong') thud(tk + .34, .7); if (sc.fx === 'coret') scr(tk + .32); if (sc.fx === 'glitch') digital(tk, 5); if (sc.fx === 'ketik') for (let q = 0; q < 6; q++) desis(tk + q * .06, .016, 'bandpass', 2600, 1900, .3, .002); if (sc.fx === 'lingkar' || sc.fx === 'stabilo') scr(tk + .2); if (sc.fx === 'terbang' || (P.theme === 'motion' && sc.fx === 'tegas')) desis(Math.max(t0, tk - .10), .34, 'bandpass', 500, 2800, .34, .12); if (sc.fx === 'hitung' || (P.theme === 'motion' && sc.fx === 'tegas')) if (/\d/.test(sc.words[k].w)) for (let q = 0; q < 16; q++) desis(tk + 1.5 * (q / 16) ** 1.7, .014, 'bandpass', 3000, 2200, .24, .002); if (sc.fx === 'kabur') desis(tk, .5, 'highpass', 3200, 5200, .12, .2); BT[P.theme]?.(t0 + .02, Math.max(t0 + .02, tk), TL[i].d, sc.words.map(w => Math.max(t0, t0 + w.a - sc.a)), i); if (sc.efek) { bunyi(sc.efek, t0 + .02, Math.max(t0, tk), TL[i].d - .04); BF[sc.efek]?.(t0 + .02, Math.max(t0 + .02, tk), TL[i].d - .04); } });
  }
  const lagu = P.mus && songs.get(P.mus); if (lagu && (S.music ?? 0) > 0) putar(oc, lagu, P, TL, S, master, !!(media?.at && (S.voice ?? 1) > 0));
  else if ((S.music ?? 0) > 0 && !P.mus) {
    const m = oc.createGain(); m.gain.value = S.music * .5; m.connect(master); const jenis = P.lagu || THEMES[P.theme]?.mood || 'lama', g = oc.createGain(), s = oc.createBufferSource(); g.gain.value = { aes: 1.5, hor: 1.25, aks: 1.05, kom: 1.5 }[jenis] || 1; s.buffer = await laguSuasana(jenis); s.loop = true; s.connect(g).connect(m); s.start(0); s.stop(TL.total);
    m.gain.setValueAtTime(S.music * .5, Math.max(0, TL.total - .8)); m.gain.linearRampToValueAtTime(0, TL.total);
  }
  return oc.startRendering();
}

/* ---------- topeng orang ---------- */
let segC, segFail = 0;
export const segOff = () => segFail > 1;
export async function maskOf(img, w, h) {
  if (segFail > 1) return { c: null, box: null }; // modelnya tidak bisa dimuat: klip tetap jadi, orangnya tampil utuh dengan latarnya
  const s = segC ||= mk(256, 256), sx = s.getContext('2d', { willReadFrequently: true }); sx.drawImage(img, 0, 0, 256, 256); const px = sx.getImageData(0, 0, 256, 256).data, a = await segML.call('seg', px.buffer, [px.buffer]).then(r => (segFail = 0, r), e => { segFail++; console.warn('potongan orang', e.message); return null; }); if (!a) return { c: null, box: null };
  const c = mk(256, 256), x = c.getContext('2d'), d = x.createImageData(256, 256); let x0 = 256, x1 = 0, y0 = 256, n = 0; const col = new Uint16Array(256);
  for (let i = 0; i < 65536; i++) { d.data[i * 4 + 3] = a[i]; if (a[i] > 150) { const X = i & 255, Y = i >> 8; col[X]++; if (Y < y0 && X > 4 && X < 251) y0 = Y; n++; } }
  for (let X = 0; X < 256; X++) if (col[X] > 10) { if (X < x0) x0 = X; if (X > x1) x1 = X; }
  x.putImageData(d, 0, 0); return { c, box: n > 900 && x1 > x0 ? { x0: x0 / 256, x1: x1 / 256, y0: y0 / 256, y1: 1, n } : null };
}
/* orang di foto dipisahkan dari latarnya sekali per foto, untuk template Teks di belakang */
let antriL = Promise.resolve(); export function siapkanLapis(P, arts) {
  if (!THEMES[P.theme]?.lapis) return Promise.resolve(false); const L = [...new Set(P.scenes.filter(s => s.lay === 'gambar' && s.art).map(s => s.art))].filter(k => { const a = arts.get(k); return a && !a.vid && a.lapis === undefined && P.arts?.[k] && !P.arts[k].dari && !P.arts[k].svg; }); if (!L.length) return Promise.resolve(false); for (const k of L) arts.get(k).lapis = null;
  return antriL = antriL.catch(() => {}).then(async () => { let ada = false; for (const k of L) { const a = arts.get(k), t = P.arts[k].tepi ? P.arts[k].tepi + 1 : 0, c = mk(256, 256); c.getContext('2d').drawImage(a.img, t, t, a.w - 2 * t, a.h - 2 * t, 0, 0, 256, 256); try { const m = await maskOf(c), luas = m.box ? m.box.n / 65536 : 0; if (m.c && luas > .03 && luas < .9) { a.lapis = m.c; ada = true; } } catch (e) { console.warn('lapis', e.message); } } return ada; });
}
/* kotak dihaluskan antarbingkai, tetapi tidak pernah sampai memotong kepala atau bahu */
const mixBox = (a, b, k) => !a ? b : !b ? a : { x0: Math.min(a.x0 + (b.x0 - a.x0) * k, b.x0 + .03), x1: Math.max(a.x1 + (b.x1 - a.x1) * k, b.x1 - .03), y0: Math.min(a.y0 + (b.y0 - a.y0) * k, b.y0 + .05), y1: 1 };

const perluV = (P, i, media, arts) => { const s = P.scenes[i]; return !!media?.vt && ['orang', 'foto', 'penuh'].includes(sceneLay(s, true, !!(s.art && arts.get(s.art)))); };
/* ---------- pratinjau: dua elemen video bergantian supaya potongan mulus ---------- */
export class Preview {
  constructor(canvas) { this.r = new Renderer(canvas, canvas.width / W || .5); this.t = 0; this.playing = false; this.boxes = new Map(); this.arts = new Map(); this.onTime = () => {}; }
  set(P, media) { this.P = P; this.TL = timeline(P); Promise.all([siapkanEfek(P), siapkanLapis(P, this.arts), siapkanBuka(P, this.arts, media, i => perluV(P, i, media, this.arts)).catch(() => false)]).then(([b, c, d]) => { b ||= c || (d && this.t < this.TL[0].t0); if (b) { this.playing || this.paint(); this.onEfek?.(); } }); if (media !== this.media) { this.media = media; this.vids?.forEach(v => v.remove()); this.vids = null; this.boxes.clear(); if (media?.vt) { this.vids = [0, 1].map(() => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = media.url; v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.append(v); v.load(); v.play().then(() => v.pause()).catch(() => {}); v.k = -1; return v; }); } } this.t = Math.min(this.t, Math.max(0, this.TL.total - .001)); }
  need(i) { const P = this.P, s = P.scenes[i]; return this.media?.vt && s && ['orang', 'foto', 'penuh'].includes(sceneLay(s, true, !!(s.art && this.arts.get(s.art)))) || (this.media?.vt && s && sceneLay(s, true, !!(s.art && this.arts.get(s.art))) !== 'gambar' && s.lay !== 'kata'); }
  vid(i) { if (!this.vids) return null; let v = this.vids.find(v => v.k === i); if (!v) { v = this.vids.find(v => v.k !== this.cur) || this.vids[0]; v.k = i; v.pause(); try { v.currentTime = this.P.scenes[i].a + .001; } catch {} } return v; }
  async src(i, t, still) {
    if (t < 0 || !this.need(i)) return null; const want = this.P.scenes[i].a + t, sc = this.P.scenes[i]; let s;
    if (still || !this.playing) { const c = await this.media.frame(want, 960); if (!c) return null; const k = mk(c.width, c.height); k.getContext('2d').drawImage(c, 0, 0); s = { i, img: k, w: k.width, h: k.height }; }
    else {
      const v = this.vid(i); if (!v) return null; this.cur = i;
      if (v.paused) v.play().catch(() => {}); const df = v.currentTime - want; if (Math.abs(df) > .22) v.currentTime = want + .05; else v.playbackRate = Math.abs(df) > .05 ? (df > 0 ? .92 : 1.08) : 1; const n = i + 1; if (n < this.TL.length && this.TL[i].d - t < 1.1 && this.need(n)) this.vid(n);
      if (v.readyState < 2) return this.lastSrc?.i === i ? this.lastSrc : null; s = { i, img: v, w: v.videoWidth, h: v.videoHeight };
    }
    if (['orang', 'foto', 'penuh'].includes(sc.lay)) {
      if (sc.lay === 'orang' || !this.boxes.has(sc.id)) { try { const fr = mk(Math.min(960, s.w), Math.min(960, s.w) * s.h / s.w); fr.getContext('2d').drawImage(s.img, 0, 0, fr.width, fr.height); const m = await maskOf(fr); s.img = fr; s.w = fr.width; s.h = fr.height; if (m.box) { s.mask = m.c; const b = this.boxes.get(sc.id); this.boxes.set(sc.id, mixBox(b, m.box, b && !still ? .06 : 1)); } } catch (e) { this.segErr = e; } }
      s.box = this.boxes.get(sc.id);
    }
    return this.lastSrc = s;
  }
  async paint(still = true) { if (!this.P?.scenes.length || this.busy) { this.again = this.busy; return; } this.busy = true; try { const i = locate(this.TL, this.t), t = this.t; const s = await this.src(i, t - this.TL[i].t0, still); this.r.draw(this.P, this.TL, t, s, this.arts, still); } finally { this.busy = false; } if (this.again) { this.again = false; this.paint(still); } }
  seek(t) { this.t = Math.max(0, Math.min(t, this.TL.total - .001)); if (this.playing) { this.stopAudio(); this.startAudio(); } else this.paint(); this.onTime(this.t); }
  async play(buf) { if (this.playing) return; this.ac ||= new (window.AudioContext || window.webkitAudioContext)(); await this.ac.resume(); this.buf = buf; if (this.t > this.TL.total - .05) this.t = 0; this.playing = true; this.startAudio(); this.loop(); }
  startAudio() { this.t0 = this.ac.currentTime + .03; this.off = this.t; if (this.buf) { const s = this.node = this.ac.createBufferSource(); s.buffer = this.buf; s.connect(this.ac.destination); s.start(this.t0, this.off); } }
  stopAudio() { try { this.node && this.node.stop(); } catch {} this.node = null; }
  swap(buf) { if (this.playing) { this.stopAudio(); this.buf = buf; this.startAudio(); } }
  async loop() { while (this.playing) { this.t = Math.max(this.off, this.off + this.ac.currentTime - this.t0); if (this.t >= this.TL.total) { this.t = this.TL.total - .001; this.pause(); break; } await this.paint(false); this.onTime(this.t); await new Promise(requestAnimationFrame); } }
  pause() { this.playing = false; this.stopAudio(); this.vids?.forEach(v => v.pause()); this.onTime(this.t); this.onPause && this.onPause(); setTimeout(() => this.playing || this.paint(), 0); }
  drop() { this.playing && this.pause(); this.vids?.forEach(v => v.remove()); this.vids = null; }
}

/* ---------- ekspor ---------- */
export async function exportMp4(P, media, arts, { height = 1920, on, sig } = {}) {
  const B = await mb(); const k = height / H, TL = timeline(P), n = Math.max(1, Math.round(TL.total * FPS)), cv = mk(W * k, H * k), R = new Renderer(cv, k), px = cv.width * cv.height;
  if (!await B.canEncodeVideo('avc', { width: cv.width, height: cv.height })) throw Object.assign(new Error('Browser ini belum bisa menulis video H.264. Coba Safari terbaru di iPhone atau iPad, atau Chrome di komputer.'), { code: 'enc' });
  on(0, 'Mencampur suara'); await siapkanEfek(P); await siapkanLapis(P, arts); await siapkanBuka(P, arts, media, i => perluV(P, i, media, arts)); const mix = await mixAudio(P, media, sig);
  if (!await B.canEncodeAudio('aac', { numberOfChannels: 2, sampleRate: SR })) { const A = await import('./lib/mediabunny-aac-encoder.min.mjs'); A.registerAacEncoder(); }
  const out = new B.Output({ format: new B.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new B.BufferTarget() });
  const vs = new B.CanvasSource(cv, { codec: 'avc', bitrate: Math.round(px * (TL.total > 150 ? 2.5 : 4.4)), keyFrameInterval: 2 }), as = new B.AudioBufferSource({ codec: 'aac', bitrate: 160000 });
  out.addVideoTrack(vs, { frameRate: FPS }); out.addAudioTrack(as); await out.start(); await as.add(mix); as.close();
  const uses = P.scenes.map(s => media?.vt && ['orang', 'foto', 'penuh'].includes(sceneLay(s, true, !!(s.art && arts.get(s.art))))), list = []; for (let f = 0; f < n; f++) { const i = locate(TL, f / FPS); if (uses[i] && f / FPS >= TL[0].t0) list.push(P.scenes[i].a + (f / FPS - TL[i].t0)); }
  let it = null; if (list.length) { const w = Math.min(media.w, media.w > media.h ? 1920 : 1080); it = new B.CanvasSink(media.vt, { width: w, height: Math.round(w * media.h / media.w), fit: 'fill', poolSize: 2 }).canvasesAtTimestamps(list); }
  const boxes = new Map(), T0 = performance.now(); let keep = null;
  try {
    for (let f = 0; f < n; f++) {
      if (sig?.aborted) throw Object.assign(new Error('dibatalkan'), { cancelled: true });
      const t = f / FPS, i = locate(TL, t), sc = P.scenes[i]; let src = null;
      if (uses[i] && t >= TL[0].t0) { const g = await it.next(); const c = g.value?.canvas || keep; keep = c; if (c) { src = { img: c, w: c.width, h: c.height }; if (sc.lay === 'orang' || !boxes.has(sc.id)) { const m = await maskOf(c); if (m.box) { src.mask = m.c; const b = boxes.get(sc.id); boxes.set(sc.id, mixBox(b, m.box, b ? .06 : 1)); } } src.box = boxes.get(sc.id); } }
      R.draw(P, TL, t, src, arts, false); await vs.add(t, 1 / FPS);
      if (f % 6 === 0) { const el = (performance.now() - T0) / 1000; on(f / n, 'Merender', f > 20 ? el / f * (n - f) : null); await new Promise(r => setTimeout(r, 0)); }
    }
    on(1, 'Menutup file', 0); vs.close(); await out.finalize();
  } catch (e) { try { await out.cancel(); } catch {} throw e; }
  return new Blob([out.target.buffer], { type: 'video/mp4' });
}
