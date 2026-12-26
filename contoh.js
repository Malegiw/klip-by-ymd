/* Proyek contoh: naskah dan gambar buatan sendiri, narasi suara sintetis. */
const w = s => s.split(' ').map(q => { const [t, a, b] = q.split('|'); return { w: t, a: +a, b: +b }; });
let n = 0; const sc = (a, b, lay, bg, fx, key, words, art) => ({ id: 'c' + ++n, a, b, lay, bg, fx, key: Array.isArray(key) ? key : [key, key], words: w(words), art: art || null });
export const contoh = () => { n = 0; return {
  id: 'contoh', name: 'Kokoh', title: 'Tentang gagal', theme: 'kertas', credit: '', sample: true, dur: 30, link: '', snd: { voice: 1, fx: true, fxv: .7, music: .25 },
  scenes: [
    sc(.3, 2.55, 'gambar', 'terang', 'tegas', 4, 'Setiap|.43|.76 bangunan|.78|1.14 yang|1.18|1.27 berdiri|1.28|1.6 kokoh|1.64|2.1', 'menara'),
    sc(2.55, 3.95, 'gambar', 'gelap', 'getar', 1, 'pernah|2.63|2.85 gagal|2.87|3.35', 'patah'),
    sc(3.95, 5.35, 'kata', 'aksen', 'tumpuk', 0, 'ribuan|4.12|4.42 kali|4.45|4.9'),
    sc(5.35, 6.85, 'gambar', 'terang', 'tegas', 2, 'di|5.47|5.55 atas|5.57|5.84 kertas|5.87|6.35', 'lembar'),
    sc(6.85, 7.92, 'kata', 'terang', 'tegas', 0, 'Dihitung.|6.98|7.5'),
    sc(7.92, 8.78, 'kata', 'terang', 'coret', 0, 'Dicoret.|8.04|8.45'),
    sc(8.78, 10.65, 'kata', 'gelap', 'tegas', 2, 'Lalu|8.88|9.2 dihitung|9.23|9.5 lagi.|9.53|9.8'),
    sc(10.65, 12.85, 'kata', 'gelap', 'getar', [1, 2], 'Bebannya|10.78|11.1 tidak|11.18|11.4 pernah|11.45|11.7 berkurang.|11.73|12.2'),
    sc(12.85, 15.05, 'gambar', 'gelap', 'tegas', 3, 'Tapi|12.98|13.15 rangkanya|13.18|13.7 makin|13.78|14 kuat.|14.03|14.35', 'rangka'),
    sc(15.05, 17, 'gambar', 'aksen', 'potong', 3, 'Jadi,|15.24|15.5 jangan|15.67|15.92 takut|15.95|16.15 salah.|16.2|16.55', 'bola'),
    sc(17, 18.4, 'gambar', 'terang', 'coret', 2, 'Salah|17.13|17.45 di|17.48|17.55 kertas,|17.58|18.1', 'lembar'),
    sc(18.4, 20.3, 'kata', 'aksen', 'tegas', 0, 'selamat|18.56|18.98 di|19.01|19.07 lapangan.|19.09|19.65'),
    sc(20.3, 24.6, 'gambar', 'terang', 'tegas', 4, 'Gagalmu|20.45|20.8 hari|20.83|21.05 ini|21.12|21.5 adalah|21.91|22.1 fondasimu|22.12|22.7 besok.|22.75|23.1', 'menara')
  ] }; };
export const contohArt = { menara: 'contoh/menara.webp', patah: 'contoh/patah.webp', lembar: 'contoh/lembar.webp', rangka: 'contoh/rangka.webp', bola: 'contoh/bola.webp' };
