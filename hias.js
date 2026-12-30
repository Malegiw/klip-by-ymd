/* Tulisan hiasan template, seperti "ARSIP 001" atau "REC". Semuanya bisa diganti atau disembunyikan pemakai.
   Disimpan di P.lbl[template][kunci]: teks pengganti, atau false bila disembunyikan. Deretan # menjadi nomor adegan. */
const J = 'judul klip';
export const HIAS = {
  motion: { a: ['Tengah atas', '', J] },
  dokumenter: { a: ['Kiri atas', 'ARSIP ###'], b: ['Kanan atas', '', J] },
  majalah: { m: ['Nama majalah', '', 'kata pertama judul'], a: ['Edisi', 'EDISI #'], b: ['Baris kanan', '', J], k: ['Kode batang', '2 0 2 6 1 2'] },
  kamera: { a: ['Kiri atas', 'REC'], n: ['Mode pita', 'SP  HI8'], w: ['Penghitung waktu', '', 'berjalan sendiri'], t: ['Tanggal', '', 'tanggal hari ini'] },
  retro: { g: ['Jendela gambar', '', 'kata kunci adegan'], s: ['Jendela belakang', 'sebelumnya.bmp'], c: ['Jendela tulisan', 'catatan.txt'], m: ['Tombol', 'Mulai'], j: ['Jam', '', 'berjalan sendiri'] },
  siber: { a: ['Kiri atas', '//###'], b: ['Kanan atas', '', 'kode acak'] },
  rolfilm: { f: ['Pinggir film', 'YMD 400'] },
  chat: { n: ['Nama', '', J], s: ['Status', 'sedang mengetik...'] },
  biru: { a: ['Kiri atas', '', J], b: ['Kanan atas', 'Lembar #'] },
  koran: { a: ['Kiri atas', '', J], b: ['Kanan atas', 'Hal. #'] },
  kertas: { a: ['Kiri atas', '', J], b: ['Kanan atas', '#'] },
  kliping: { a: ['Kiri atas', '', 'kliping dan nomor adegan'], b: ['Kanan atas', '', J] },
  poster: { a: ['Kiri atas', '', J] },
  panggung: { a: ['Tengah atas', '', J] }
};
export function hias(P, k, i, bawaan = '') { const v = P.lbl?.[P.theme]?.[k]; return v === false ? '' : v || !bawaan ? String(v || HIAS[P.theme]?.[k]?.[1] || '').replace(/#+/g, m => String(i + 1).padStart(m.length, '0')) : bawaan; }
/* tempat tulisan di layar, supaya bisa diketuk di pratinjau */
export function catatHias(hit, x, k, s, X, Y, sz, al, mw = 1e9) { if (!hit || !s) return; const w = Math.min(mw, x.measureText(s).width), x0 = al === 'right' ? X - w : al === 'center' ? X - w / 2 : X; (hit.lbl ||= []).push({ k, x: x0 - 16, y: Y - sz - 12, w: w + 32, h: sz * 1.3 + 24 }); }
