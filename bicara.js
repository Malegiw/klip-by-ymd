/* Klip by YMD: narator bawaan. Naskah dirapikan menjadi kata yang diucapkan, dipotong per kalimat, dibacakan pekerja
   bicara-worker.js di perangkat ini, lalu dipoles seperti suara film. Tanpa kunci, tanpa kredit, dan bisa tanpa internet. */
import { ML } from './media.js';
export const NARATOR = [
  { id: 'ymd:film', name: 'Narator film', ket: 'Pria dewasa, dalam dan mantap. Untuk alur film dan trailer.', suara: 0, tempo: .96 },
  { id: 'ymd:cerita', name: 'Pencerita', ket: 'Pria dewasa, hangat dan lebih hidup. Untuk cerita dan drama.', suara: 1, tempo: .98 },
  { id: 'ymd:misteri', name: 'Narator misteri', ket: 'Pria dewasa, lebih berat dan pelan. Untuk horor dan misteri.', suara: 2, tempo: .92 }
];
export const bawaan = id => typeof id === 'string' && id.startsWith('ymd:'), contohNarator = id => `narator/contoh-${id.slice(4)}.mp3`, UKURAN_MB = 145;
export const TEMPO = { tenang: .9, sedang: 1, cepat: 1.1 };

/* ---------- angka dan singkatan menjadi kata ---------- */
const SAT = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
export function terbilang(n) {
  n = Math.floor(n); if (n < 12) return SAT[n]; const s = (d, t) => { const r = n % d; return t + (r ? ' ' + terbilang(r) : ''); };
  if (n < 20) return SAT[n - 10] + ' belas'; if (n < 100) return s(10, SAT[Math.floor(n / 10)] + ' puluh'); if (n < 200) return s(100, 'seratus'); if (n < 1000) return s(100, SAT[Math.floor(n / 100)] + ' ratus'); if (n < 2000) return s(1000, 'seribu');
  for (const [d, t] of [[1e12, 'triliun'], [1e9, 'miliar'], [1e6, 'juta'], [1e3, 'ribu']]) if (n >= d) return s(d, terbilang(n / d) + ' ' + t); return String(n);
}
const perAngka = s => [...s].map(c => SAT[+c]).join(' ');
/* "1.250.000", "1,5", "2.0", "007" */
function angka(s) {
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) || /^\d{1,3}(,\d{3}){2,}$/.test(s)) { const [a, b] = /,\d{3},/.test(s) ? [s.replace(/,/g, '')] : s.replace(/\./g, '').split(','); return terbilang(+a) + (b ? ' koma ' + perAngka(b) : ''); }
  const m = s.match(/^(\d+)([.,])(\d+)$/); if (m) return terbilang(+m[1]) + (m[2] === '.' && /^0+$/.test(m[3]) ? ' titik ' : ' koma ') + perAngka(m[3]);
  return /^0\d|^\d{13,}$/.test(s) ? perAngka(s) : terbilang(+s);
}
const HURUF = { a: 'a', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'ef', g: 'ge', h: 'ha', i: 'i', j: 'je', k: 'ka', l: 'el', m: 'em', n: 'en', o: 'o', p: 'pe', q: 'ki', r: 'er', s: 'es', t: 'te', u: 'u', v: 'fe', w: 'we', x: 'eks', y: 'ye', z: 'zet' }, eja = s => [...s.toLowerCase()].map(c => HURUF[c] || (SAT[+c] ?? '')).join(' ');
const SINGKAT = { yg: 'yang', dgn: 'dengan', dg: 'dengan', utk: 'untuk', krn: 'karena', karna: 'karena', tdk: 'tidak', blm: 'belum', sdh: 'sudah', udh: 'udah', jg: 'juga', tp: 'tapi', tsb: 'tersebut', bgt: 'banget', org: 'orang', sm: 'sama', dr: 'dari', pd: 'pada', dlm: 'dalam', skrg: 'sekarang', dll: 'dan lain lain', dsb: 'dan sebagainya', dst: 'dan seterusnya', dkk: 'dan kawan kawan', vs: 'versus', no: 'nomor', jl: 'jalan', hlm: 'halaman', mr: 'mister', mrs: 'misis', ms: 'mis', jr: 'junior', st: 'saint', ft: 'fitur', feat: 'fitur', eps: 'episode', ep: 'episode', min: 'menit', dtk: 'detik', thn: 'tahun', th: 'tahun', tgl: 'tanggal' }, TITIK = new Set(['dr', 'no', 'min', 'ms', 'st', 'ep', 'eps', 'th', 'sm', 'ft', 'org']);
/* nama dan istilah film yang paling sering meleset kalau dibaca apa adanya */
const NAMA = { dune: 'dyun', sequel: 'sikuel', prequel: 'prikuel', oppenheimer: 'openhaimer', chalamet: 'syalame', 'timothée': 'timoti', timothee: 'timoti', three: 'tri', marvel: 'marvel', imax: 'aimeks', nasa: 'nasa' };
const KAPITAL = { ai: 'ei ai', cia: 'si ai ei', fbi: 'ef bi ai', cgi: 'si ji ai', vfx: 'vi ef eks', mcu: 'em si yu', dc: 'di si', dcu: 'di si yu', hbo: 'eich bi o', uk: 'yu ke', us: 'yu es', usa: 'yu es ei', ufo: 'yufo', ceo: 'si i o', vip: 'vi ai pi', dvd: 'di vi di', tv: 'tivi', pc: 'pi si', bts: 'bi ti es', ost: 'o es te', as: 'a es', ri: 'er i', uea: 'u e a', dpr: 'de pe er', ktp: 'ka te pe', who: 'we ha o', nypd: 'en wai pi di', lotr: 'lord of de rings', got: 'geim of trons' };
const SATUAN = { km: 'kilometer', m: 'meter', cm: 'sentimeter', mm: 'milimeter', kg: 'kilogram', g: 'gram', gr: 'gram', mg: 'miligram', l: 'liter', ml: 'mililiter', ha: 'hektare', jt: 'juta', rb: 'ribu', k: 'ribu', x: 'kali', kali: 'kali', gb: 'gigabita', mb: 'megabita', tb: 'terabita', fps: 'frame per detik', detik: 'detik', dtk: 'detik', menit: 'menit', jam: 'jam', hari: 'hari', tahun: 'tahun', thn: 'tahun', s: 'detik' }, BESAR = /^(ribu|juta|miliar|milyar|triliun|rb|jt)$/i, UANG = { rp: 'rupiah', idr: 'rupiah', $: 'dolar', us$: 'dolar', usd: 'dolar', '€': 'euro', '£': 'pon', '¥': 'yen' };
const ROMAWI = { ii: 2, iii: 3, iv: 4, vi: 6, vii: 7, viii: 8, ix: 9, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15, xvi: 16, xvii: 17, xviii: 18, xix: 19, xx: 20, xxi: 21 }, TAHUN = /^(tahun|sejak|pada|di|dari|sampai|hingga|era|awal|akhir|antara|januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)$/;
const tahun = (s, prev) => /^1[1-9]\d\d$/.test(s) && TAHUN.test(prev) && !/^1\d00$/.test(s) ? terbilang(+s.slice(0, 2)) + ' ' + (s[2] === '0' ? 'nol ' + SAT[+s[3]] : terbilang(+s.slice(2))) : null;
/* kamus buatan pemakai: satu baris satu kata, "Atreides = atreides" */
export function bacaKamus(t) { const K = {}; for (const b of String(t || '').split('\n')) { const i = b.indexOf('='); if (i < 1) continue; const a = b.slice(0, i).trim().toLowerCase(), c = b.slice(i + 1).trim(); if (a && c) K[a] = c.slice(0, 80); } return K; }

/* satu kata di layar menjadi kata yang diucapkan. Hasil kosong berarti tidak dibunyikan sendiri */
export function lafal(W, kamus = {}, nama = true) {
  const inti = W.map(w => w.normalize('NFC').replace(/[\u2018\u2019\u02bc]/g, "'").replace(/[\u2010\u2011]/g, '-').match(/^([^\p{L}\p{N}$€£¥#@&+%=-]*)(.*?)([^\p{L}\p{N}%$°²³]*)$/u) || [w, '', w, '']), kata = inti.map(m => m[2]), kapital = W.filter(w => /\p{Lu}{2}/u.test(w) && !/\p{Ll}/u.test(w)).length > Math.max(3, W.length * .4), out = [], frasa = Object.keys(kamus).filter(k => /\s/.test(k)).map(k => [k.split(/\s+/), kamus[k]]).sort((a, b) => b[0].length - a[0].length);
  let uang = '', lewat = 0, tunda = '';
  for (let i = 0; i < W.length; i++) {
    const [, , c, blk] = inti[i], lo = c.toLowerCase(), prev = (kata[i - 1] || '').toLowerCase(), next = (kata[i + 1] || ''), ekor = /\.{2,}|…/.test(blk) ? '...' : (blk.match(/[.,!?;:]/) || [''])[0] || (/[—–-]$/.test(blk) ? ',' : ''); let s = null;
    if (lewat) { lewat--; out.push(ekor && !lewat ? ekor : ''); continue; }
    const fr = frasa.find(([f]) => f.every((k, j) => (kata[i + j] || '').toLowerCase() === k)); if (fr) { s = fr[1]; lewat = fr[0].length - 1; }
    else if (kamus[lo]) s = kamus[lo];
    else if (!c) s = /[&]/.test(W[i]) ? 'dan' : '';
    else if (UANG[lo] && /^[\d.,]+/.test(next)) { uang = UANG[lo]; out.push(''); continue; }
    else if (/^(&|\+|=|%|-)$/.test(c)) s = { '&': 'dan', '+': 'plus', '=': 'sama dengan', '%': 'persen', '-': '' }[c];
    else if (/\d/.test(c)) { s = berangka(c, prev, next); const u = BESAR.test(next) && lo.match(/^(rp|idr|us\$|usd|\$|€|£|¥)/); if (u) { out.push(s); tunda = UANG[u[1]]; continue; } } else if (!kapital && ROMAWI[lo] && c === c.toUpperCase()) s = terbilang(ROMAWI[lo]);
    else if (nama && NAMA[lo]) s = NAMA[lo]; else if (SINGKAT[lo] && !(TITIK.has(lo) && !blk.startsWith('.') && !(lo === 'no' && /^\d/.test(next))) && !(c === c.toUpperCase() && c.length > 1 && !kapital)) { s = SINGKAT[lo]; if (lo === 'dr' && /^\p{Lu}/u.test(c) && blk.startsWith('.')) s = 'dokter'; if (blk.startsWith('.') && /^(dr|no|mr|mrs|ms|jl|st|jr|prof|vs|ft|feat|ep|eps|hlm)$/.test(lo)) { out.push(s + (lo === 'jr' && !next ? '.' : '')); continue; } }
    else if (/^[\p{Lu}]{2,5}$/u.test(c) && !kapital && (KAPITAL[lo] || !/[AEIOU]/.test(c))) s = KAPITAL[lo] || eja(c);
    else if (SATUAN[lo] && /\d$/.test(prev) && lo.length < 4) s = SATUAN[lo]; else if (/^km\/jam$/i.test(c)) s = 'kilometer per jam';
    else s = biasa(c, kapital);
    /* rupiah diucapkan sesudah "juta" atau "miliar", bukan sebelum angkanya */
    if (uang && /\d/.test(c) && BESAR.test(next)) tunda = uang; else if (uang && /\d/.test(c)) s += ' ' + uang; else if (tunda) { s += ' ' + tunda; tunda = ''; } if (/\d/.test(c)) uang = '';
    out.push(s + ekor);
  }
  /* tanda baca yang berdiri sendiri menempel ke kata sebelumnya sebagai jeda */
  for (let i = 0; i < out.length; i++) { if (/[\p{L}\p{N}]/u.test(out[i])) continue; const q = out[i].trim() || (/^[—–-]+$|^\.{2,}$|^…$/.test(W[i]) ? ',' : ''); out[i] = ''; let j = i - 1; while (j >= 0 && !out[j]) j--; if (q && j >= 0 && !/[.,!?;:]$/.test(out[j])) out[j] += q; }
  return out;
}
function berangka(c, prev, next) {
  let m; const lo = c.toLowerCase();
  if (m = lo.match(/^(rp|idr|us\$|usd|\$|€|£|¥)\.?\s*([\d.,]+?)(rb|jt|k|m|t|ribu|juta|miliar|triliun)?$/)) { const b = { rb: 'ribu', jt: 'juta', k: 'ribu', m: 'miliar', t: 'triliun' }[m[3]] || m[3]; return angka(m[2]) + (b ? ' ' + b : '') + (BESAR.test(next) ? '' : ' ' + UANG[m[1]]); }
  if (/^[\d.,]+$/.test(c)) return tahun(c, prev) || angka(c.replace(/[.,]+$/, ''));
  if (m = lo.match(/^([\d.,]+)%$/)) return angka(m[1]) + ' persen';
  if (m = lo.match(/^ke-?(\d+)$/)) return +m[1] === 1 ? 'pertama' : 'ke' + terbilang(+m[1]);
  if (m = lo.match(/^(\d+)-an$/)) return (tahun(m[1], 'tahun') || terbilang(+m[1])) + 'an';
  if (m = lo.match(/^(\d{1,2}):(\d{2})$/)) return terbilang(+m[1]) + (+m[2] ? ' lewat ' + terbilang(+m[2]) : '');
  if (m = lo.match(/^([\d.,]+)[-–]([\d.,]+)(%?)$/)) return (tahun(m[1], 'tahun') || angka(m[1])) + ' sampai ' + (tahun(m[2], 'tahun') || angka(m[2])) + (m[3] ? ' persen' : '');
  if (m = lo.match(/^[-−]([\d.,]+)$/)) return 'minus ' + angka(m[1]); if (m = lo.match(/^\+([\d.,]+)$/)) return 'plus ' + angka(m[1]); if (m = lo.match(/^([\d.,]+)\+$/)) return angka(m[1]) + ' plus'; if (m = lo.match(/^#(\d+)$/)) return 'nomor ' + angka(m[1]);
  if (m = lo.match(/^(\d)d$/)) return SAT[+m[1]] + ' di'; if (m = lo.match(/^(\d+)g$/)) return terbilang(+m[1]) + ' ji'; if (/^\dk$/.test(lo) && /^(4|8)/.test(lo)) return SAT[+lo[0]] + ' ka';
  if (m = lo.match(/^([\d.,]+)\s*°\s*c?$/)) return angka(m[1]) + ' derajat' + (/c$/.test(lo) ? ' selsius' : ''); if (m = lo.match(/^([\d.,]+)km\/jam$/)) return angka(m[1]) + ' kilometer per jam'; if (m = lo.match(/^([\d.,]+)m[²2]$/)) return angka(m[1]) + ' meter persegi';
  if ((m = lo.match(/^([\d.,]+)([a-z]+)$/)) && SATUAN[m[2]]) return angka(m[1]) + ' ' + SATUAN[m[2]];
  if (m = lo.match(/^([a-z]{3,})[2²]$/)) return m[1] + '-' + m[1]; if (m = lo.match(/^([a-z]{3,})[2²](nya|an)$/)) return m[1] + '-' + m[1] + m[2];
  return c.split(/(\d+)/).filter(Boolean).map(x => /\d/.test(x) ? angka(x) : /^[a-z]$/i.test(x) ? eja(x) : biasa(x.replace(/^-|-$/g, ''))).join(' ').replace(/\s+/g, ' ').trim();
}
function biasa(c, kapital) { let s = kapital ? c.toLowerCase() : c; s = s.replace(/[\/_|]/g, ' ').replace(/&/g, ' dan ').replace(/@/g, 'at ').replace(/#/g, '').replace(/%/g, ' persen').replace(/[^\p{L}\p{N}\p{M}' .,-]/gu, '').replace(/(\p{L})\1{2,}/gu, '$1$1').replace(/\s+/g, ' ').trim(); return s; }

/* ---------- potongan bacaan: utuh per kalimat, cukup panjang supaya nadanya wajar ---------- */
export function potongan(L, maks = 190) {
  const K = []; let k = { dari: 0, sampai: 0, teks: '' }; const tutup = () => { if (k.teks) K.push(k); }, pos = new Array(L.length);
  const kal = []; let a = 0; L.forEach((s, i) => { if (/[.!?]$/.test(s) || i === L.length - 1) { kal.push([a, i + 1]); a = i + 1; } });
  /* kalimat yang terlalu panjang dipecah di koma terdekat, atau di batas kata */
  const pecah = ([p, q]) => { const t = L.slice(p, q).filter(Boolean).join(' ').length; if (t <= maks) return [[p, q]]; let n = 0, best = -1, nb = 1e9; for (let i = p; i < q - 1; i++) { n += L[i].length + 1; const d = Math.abs(n - t / 2) - (/[,;:]$/.test(L[i]) ? t * .22 : 0); if (d < nb) { nb = d; best = i; } } return best < 0 ? [[p, q]] : [...pecah([p, best + 1]), ...pecah([best + 1, q])]; };
  for (const [p, q] of kal.flatMap(pecah)) { const t = L.slice(p, q).filter(Boolean).join(' '); if (!t) { k.sampai = q; continue; } if (k.teks && k.teks.length + 1 + t.length > maks) { tutup(); k = { dari: p, sampai: p, teks: '' }; } let at = k.teks.length + (k.teks ? 1 : 0); for (let i = p; i < q; i++) if (L[i]) { pos[i] = [at, at + L[i].replace(/[^\p{L}\p{N}\p{M}]+$/u, '').length]; at += L[i].length + 1; } k.teks += (k.teks ? ' ' : '') + t; k.sampai = q; }
  tutup(); for (const x of K) if (!/[.!?,;:]$/.test(x.teks)) x.teks += x.sampai >= L.length ? '.' : ','; return { K, pos };
}

/* ---------- pembacaan ---------- */
const pekerja = []; let tidur = 0, versi = new Map(), jalan = null;
export const berhentiBicara = () => { clearTimeout(tidur); for (const w of pekerja) w.stop(); pekerja.length = 0; }, batalBicara = () => { if (jalan) { jalan.batal = true; berhentiBicara(); } };
const benihDari = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const banyak = () => { const hp = matchMedia('(pointer:coarse)').matches, n = navigator.hardwareConcurrency || 4; return hp ? 1 : n >= 10 ? 3 : n >= 6 ? 2 : 1; };
/* kabar(tahap, 0..1): 'unduh' (pertama kali) atau 'siap', lalu 'suara' */
export async function narasiBawaan(W, id, { tempo = 1, kamus = {}, kabar = () => { } } = {}) {
  const N = NARATOR.find(n => n.id === id) || NARATOR[0], L = lafal(W, kamus), { K, pos } = potongan(L); if (!K.length) throw new Error('Tidak ada kata yang bisa dibacakan.'); if (jalan) throw new Error('Narator masih membacakan naskah sebelumnya.');
  const ini = jalan = { batal: false }; clearTimeout(tidur);
  try {
    const kunci = N.id + '|' + K.map(k => k.teks).join('|'), v = versi.get(kunci) || 0; versi.set(kunci, v + 1);
    const n = Math.min(banyak(), K.length), maju = new Float32Array(K.length), berat = K.map(k => k.teks.length + 20), tot = berat.reduce((a, b) => a + b, 0), lapor = () => kabar('suara', maju.reduce((s, x, i) => s + x * berat[i], 0) / tot), H = new Array(K.length), urut = K.map((_, i) => i); let siap = false;
    while (pekerja.length < n) pekerja.push(new ML('bicara-worker.js'));
    const kerja = async (w, utama) => { if (!utama) await pertama; await w.call('siap'); if (utama) { siap = true; buka(); lapor(); } while (urut.length) { const i = urut.shift(); w.on = q => { if (q.type === 'langkah') { maju[i] = q.v; lapor(); } }; H[i] = await baca(w, K[i].teks, N, benihDari(K[i].teks) + v * 7919, tempo); maju[i] = 1; lapor(); } };
    /* pekerja pertama mengunduh, yang lain menyusul memakai salinan yang sudah tersimpan */
    let buka, gagal; const pertama = new Promise((a, b) => { buka = a; gagal = b; }); pertama.catch(() => { }); pekerja[0].on = q => { if (q.type === 'load' && !siap) kabar(q.jaring ? 'unduh' : 'siap', q.got / q.total, q.got / 1e6); };
    await Promise.all(pekerja.slice(0, n).map((w, i) => kerja(w, !i).catch(e => { if (!i) gagal(e); throw e; }))); if (ini.batal) throw 0;
    const { pcm, sr, awal } = sambung(H, K), words = W.map((w, i) => { const k = K.findIndex(x => i >= x.dari && i < x.sampai); if (k < 0 || !pos[i]) return { w, a: null }; const h = H[k], g = awal[k]; return { w, a: g + h.awal[pos[i][0]] - h.a0, z: g + h.awal[Math.min(h.awal.length - 1, pos[i][1])] - h.a0 }; });
    const jadi = await poles(pcm, sr), T = jadi.length / sr; rapikan(words, T); return { file: wav(jadi, sr, `narasi-${N.id.slice(4)}.wav`), words, dur: T, teks: K.map(k => k.teks) };
  } catch (e) { if (ini.batal) throw Object.assign(new Error('Pembuatan suara dibatalkan.'), { batal: true }); berhentiBicara(); throw new Error(/memory|alloc|abort|OOM/i.test(e.message || '') ? 'Memori perangkat ini tidak cukup untuk narator bawaan. Tutup tab lain, atau buat narasinya di laptop.' : e.message || 'Narator bawaan gagal membacakan naskah ini.'); } finally { jalan = null; clearTimeout(tidur); tidur = setTimeout(berhentiBicara, 45000); }
}
/* bacaan yang kacau (ada kata terlewat) terlihat dari kata yang kebagian waktu terlalu singkat; diulang dengan benih lain */
async function baca(w, teks, N, benih, tempo) {
  let best = null; for (let c = 0; c < 3; c++) { const r = await w.call('bicara', { teks, suara: N.suara, benih: benih + c * 104729, langkah: 8, tempo: N.tempo * tempo }), cacat = periksa(r, teks); if (!best || cacat < best.cacat) best = { ...r, cacat }; if (cacat < .5) break; }
  return { ...best, ...pangkas(best.pcm, best.sr) };
}
/* hening di depan dan belakang dibuang, jedanya nanti diatur sendiri */
export function pangkas(p, sr) {
  const h = sr / 100 | 0, n = p.length / h | 0, E = new Float32Array(n); let mx = 0; for (let i = 0; i < n; i++) { let s = 0; for (let j = i * h; j < (i + 1) * h; j++) s += p[j] * p[j]; E[i] = Math.sqrt(s / h); mx = Math.max(mx, E[i]); } const amb = mx * .012; let a = 0, b = n - 1; while (a < n && E[a] < amb) a++; while (b > a && E[b] < amb) b--;
  const a0 = Math.max(0, a * h - sr * .05), b0 = Math.min(p.length, (b + 1) * h + sr * .09); return { pcm: p.subarray(a0 | 0, b0 | 0), a0: a0 / sr };
}
export function periksa(r, teks) { let cacat = 0; for (const m of teks.matchAll(/[\p{L}\p{N}\p{M}'-]+/gu)) { const d = r.awal[m.index + m[0].length] - r.awal[m.index], n = m[0].length; if (n > 3 && d < n * .022) cacat += 1; } const d = r.pcm.length / r.sr; if (d / teks.length < .035) cacat += 2; return cacat; }
/* jeda antarpotongan mengikuti tanda bacanya */
export function sambung(H, K) { const sr = H[0].sr, J = K.map((k, i) => i === K.length - 1 ? .25 : /\.\.\.$/.test(k.teks) ? .62 : /\?$/.test(k.teks) ? .5 : /[.!]$/.test(k.teks) ? .42 : .16), awal = []; let n = Math.round(.12 * sr); H.forEach((h, i) => { awal.push(n / sr); n += h.pcm.length + Math.round(J[i] * sr); }); const pcm = new Float32Array(n), f = Math.round(.008 * sr); H.forEach((h, i) => { const o = Math.round(awal[i] * sr), p = h.pcm, m = p.length; for (let j = 0; j < m; j++) pcm[o + j] = p[j] * Math.min(1, (j + 1) / f, (m - j) / f); }); return { pcm, sr, awal }; }
/* warna suara film: dengung bawah dibuang, dada dihangatkan, kejelasan diangkat, lalu dinamikanya dirapatkan */
export async function poles(pcm, sr, kuat = 1) {
  const c = new OfflineAudioContext(1, pcm.length, sr), b = c.createBuffer(1, pcm.length, sr), s = c.createBufferSource(); b.copyToChannel(pcm, 0); s.buffer = b; let x = s; const f = (type, frequency, gain, Q = .8) => { const q = c.createBiquadFilter(); q.type = type; q.frequency.value = frequency; q.gain.value = gain; q.Q.value = Q; x.connect(q); x = q; };
  f('highpass', 62, 0, .7); f('lowshelf', 150, 2.6 * kuat); f('peaking', 380, -2.2 * kuat, 1); f('peaking', 3100, 2.4 * kuat, .9); f('highshelf', 8500, 1.4 * kuat);
  const k = c.createDynamicsCompressor(); k.threshold.value = -23; k.ratio.value = 2.6; k.knee.value = 12; k.attack.value = .006; k.release.value = .14; x.connect(k); k.connect(c.destination); s.start(); const o = (await c.startRendering()).getChannelData(0);
  /* kerasnya disamakan: rata-rata bagian bersuara -16 dB, puncak dilunakkan di -1,2 dB */
  const h = sr / 50 | 0, R = []; for (let i = 0; i + h < o.length; i += h) { let q = 0; for (let j = i; j < i + h; j++) q += o[j] * o[j]; R.push(q / h); } const mx = Math.max(...R), A = R.filter(v => v > mx * .003), rms = Math.sqrt(A.reduce((p, q) => p + q, 0) / Math.max(1, A.length)), g = Math.min(12, .16 / Math.max(1e-4, rms)), T = .7, M = .87; for (let i = 0; i < o.length; i++) { const v = o[i] * g, a = Math.abs(v); o[i] = a <= T ? v : Math.sign(v) * (T + (M - T) * Math.tanh((a - T) / (M - T))); } return o;
}
/* kata tanpa bunyi menempel ke tetangganya, dan waktunya selalu maju */
function rapikan(W, T) { for (let i = 0; i < W.length; i++) { const n = W.slice(i + 1).find(w => w.a !== null), p = W[i - 1]; if (W[i].a === null) { W[i].a = p ? p.b : n ? Math.max(0, n.a - .1) : 0; W[i].z = W[i].a + .08; } if (p && W[i].a < p.a + .03) W[i].a = p.a + .03; const q = W[i + 1]; let b = Math.max(W[i].a + .06, W[i].z); if (q && q.a !== null) b = Math.min(b, Math.max(W[i].a + .04, q.a)); W[i].b = Math.min(T, b); delete W[i].z; } }
export function wav(p, sr, nama) { const b = new DataView(new ArrayBuffer(44 + p.length * 2)), t = (o, s) => { for (let i = 0; i < s.length; i++) b.setUint8(o + i, s.charCodeAt(i)); }; t(0, 'RIFF'); b.setUint32(4, 36 + p.length * 2, true); t(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, sr, true); b.setUint32(28, sr * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); t(36, 'data'); b.setUint32(40, p.length * 2, true); for (let i = 0; i < p.length; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, p[i])) * 32767, true); return new File([b.buffer], nama, { type: 'audio/wav' }); }
