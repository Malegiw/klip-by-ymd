/* Klip by YMD: narator VoxCPM2 yang berjalan di Mac pemakai (voxcpm2/narator.py), dihubungi lewat 127.0.0.1.
   Suaranya dirancang dari tulisan ciri, lalu rekaman acuannya dipakai supaya seluruh naskah memakai suara yang sama. */
import { lafal, potongan, pangkas, sambung, poles, wav } from './bicara.js';
const ALAMAT = 'http://127.0.0.1:8899', simpan = { get(k, d) { try { return JSON.parse(localStorage.getItem('klip.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('klip.' + k, JSON.stringify(v)); } catch { } } };
export const PERINTAH = 'curl -fsSL https://malegiw.github.io/klip-by-ymd/voxcpm2/pasang.sh | bash';
const DASAR = [
  { id: 'vox:film', name: 'Narator film', ket: 'Pria sekitar 35 tahun, dalam, hangat, dan mantap.', ciri: 'A 35-year-old Indonesian man, deep warm resonant voice, calm and confident movie narrator, slow dramatic storytelling, clear Indonesian accent', benih: 1 },
  { id: 'vox:cerita', name: 'Pencerita', ket: 'Pria sekitar 35 tahun, akrab dan hidup.', ciri: 'A 35-year-old Indonesian man, warm friendly baritone voice, expressive storyteller, natural and engaging pace, clear Indonesian accent', benih: 2 },
  { id: 'vox:misteri', name: 'Narator misteri', ket: 'Pria dewasa, berat, pelan, dan menegangkan.', ciri: 'A 40-year-old Indonesian man, very deep low voice, slow suspenseful horror narrator, quiet and tense, clear Indonesian accent', benih: 3 }
];
/* vox ada di komputer ini: hanya Mac, bukan iPad yang mengaku Mac */
export const macIni = () => /Mac/.test(navigator.platform || '') && (navigator.maxTouchPoints || 0) < 2, voxPasang = () => macIni() && simpan.get('vox', false), vox = id => typeof id === 'string' && id.startsWith('vox:');
export const suaraVox = () => { const B = simpan.get('voxBenih', {}); return [...DASAR, ...simpan.get('voxKu', [])].map(s => ({ ...s, benih: B[s.id] ?? s.benih })); }, cariVox = id => suaraVox().find(s => s.id === id) || suaraVox()[0];
export function versiLain(id) { const B = simpan.get('voxBenih', {}); B[id] = (cariVox(id).benih + 10) % 1e6; simpan.set('voxBenih', B); }
export function rancang(name, ciri) { const L = simpan.get('voxKu', []), id = 'vox:ku' + Date.now().toString(36); L.push({ id, name: name.slice(0, 40), ket: ciri.slice(0, 120), ciri: ciri.slice(0, 380), benih: 1 }); simpan.set('voxKu', L.slice(-12)); return id; }
export function hapusVox(id) { simpan.set('voxKu', simpan.get('voxKu', []).filter(s => s.id !== id)); }

const putus = () => Object.assign(new Error('Narator VoxCPM2 di Mac ini tidak menjawab.'), { voxMati: true });
async function kirim(jalur, isi, sig, ms = 6000) {
  let r; try { r = await fetch(ALAMAT + jalur, isi ? { method: 'POST', body: JSON.stringify(isi), headers: { 'content-type': 'application/json' }, signal: sig } : { signal: sig || AbortSignal.timeout?.(ms) }); } catch (e) { if (sig?.aborted) throw Object.assign(new Error('Pembuatan suara dibatalkan.'), { batal: true }); throw putus(); }
  if (r.ok) return r; let g = ''; try { g = (await r.json()).galat; } catch { } if (r.status === 409) throw Object.assign(new Error('Pembuatan suara dibatalkan.'), { batal: true }); throw new Error('Narator VoxCPM2: ' + (g || 'gagal membuat suara') + '.');
}
export async function statusVox(ms) { const s = await (await kirim('/status', null, null, ms)).json(); if (s.app !== 'klip-narator') throw putus(); return s; }
/* menyambungkan: sekali berhasil, app mengingatnya. Waktunya panjang karena Chrome menunggu pemakai menekan Izinkan */
export async function sambungkan() { const s = await statusVox(120000); simpan.set('vox', true); if (s.tahap === 'diam') kirim('/siap', {}).catch(() => { }); return s; }
export const lupakanVox = () => simpan.set('vox', false);
const pcmWav = b => { const d = new DataView(b); let o = 12; while (o + 8 <= b.byteLength) { const id = d.getUint32(o), n = d.getUint32(o + 4, true); if (id === 0x64617461) { const q = new Int16Array(b.slice(o + 8, o + 8 + (Math.min(n, b.byteLength - o - 8) & ~1))), f = new Float32Array(q.length); for (let i = 0; i < q.length; i++) f[i] = q[i] / 32768; return { pcm: f, sr: d.getUint32(24, true) }; } o += 8 + n + (n & 1); } throw new Error('Suara dari narator tidak terbaca.'); };
/* contoh suara: rekaman acuannya sendiri, dibuat sekali lalu tersimpan di Mac */
export async function contohVox(id, sig) { const s = cariVox(id), q = pcmWav(await (await kirim('/contoh', { ciri: s.ciri, benih: s.benih }, sig)).arrayBuffer()), p = pangkas(q.pcm, q.sr); return wav(await poles(p.pcm.slice(), q.sr, .5), q.sr, 'contoh.wav'); }

const GAYA = { tenang: 'speaking slowly and calmly', sedang: '', cepat: 'speaking slightly faster' }, versi = new Map(); let jalan = null;
export const batalVox = () => { if (!jalan) return; jalan.abort(); kirim('/batal', { kunci: jalan.kunci }).catch(() => { }); };
/* kabar(tahap, 0..1, mb): 'unduh', 'siap', lalu 'suara'. Hasilnya file dan letak tiap potongan, waktu katanya dicocokkan pemanggil */
export async function narasiVox(W, id, { tempo = 'sedang', kamus = {}, kabar = () => { } } = {}) {
  const S = cariVox(id), L = lafal(W, kamus, false), { K } = potongan(L, 230); if (!K.length) throw new Error('Tidak ada kata yang bisa dibacakan.'); if (jalan) throw new Error('Narator masih membacakan naskah sebelumnya.');
  const c = jalan = new AbortController(), kc = S.id + S.benih + '|' + K.map(k => k.teks).join('|'), v = versi.get(kc) || 0; versi.set(kc, v + 1); c.kunci = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const berat = K.map(k => k.teks.length + 20), tot = berat.reduce((a, b) => a + b, 0), H = []; let lewat = 0, kini = 0, mulai = 0, laju = 11 /* huruf per detik, disesuaikan sesudah potongan pertama */, tahap = '';
  const jam = setInterval(async () => { if (tahap === 'suara') return kabar('suara', Math.min(.99, (lewat + Math.min(kini * .95, (Date.now() - mulai) / 1000 * laju)) / tot)); try { const s = await statusVox(); if (s.tahap === 'unduh') kabar('unduh', s.persen, s.persen * s.mb, s.mb); else if (s.tahap === 'siap') { tahap = 'suara'; mulai = Date.now(); } else kabar('siap', null); } catch { } }, 700);
  try {
    kabar('siap', null); for (let i = 0; i < K.length; i++) { kini = berat[i]; const t0 = mulai = Date.now(), q = pcmWav(await (await kirim('/baca', { teks: K[i].teks, ciri: S.ciri, benih: S.benih, gaya: GAYA[tempo] || '', versi: v, kunci: c.kunci }, c.signal)).arrayBuffer()); if (i || tahap === 'suara') laju = kini / Math.max(.5, (Date.now() - t0) / 1000); tahap = 'suara'; lewat += kini; kini = 0; H.push({ ...pangkas(q.pcm, q.sr), sr: q.sr }); kabar('suara', lewat / tot * .99); }
    const g = sambung(H, K), pcm = await poles(g.pcm, g.sr, .5); return { file: wav(pcm, g.sr, 'narasi-voxcpm2.wav'), dur: pcm.length / g.sr, K: K.map((k, i) => ({ dari: k.dari, sampai: k.sampai, a: g.awal[i] + .05, b: g.awal[i] + H[i].pcm.length / g.sr - .09 })), L };
  } finally { clearInterval(jam); jalan = null; }
}
