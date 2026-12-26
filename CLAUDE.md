# Klip by YMD: aturan kerja untuk Claude

Pemilik repo: Yan, akun GitHub `Malegiw`.

## Setiap kali app diubah

1. Edit file di akar repo. Semua modul ES biasa tanpa langkah build.
2. Jalankan `node scripts/check.mjs`, lalu uji di headless browser (desktop 1366px dan HP 390px): buat klip dari transkrip, edit, urungkan, simpan, buka lagi, ekspor MP4.
3. Uji tiga mode: Otomatis di GitHub Pages (bawaan, yang dipakai Yan sehari-hari di iPhone dan iPad), Claude dengan kunci API, dan di dalam Claude (`window.claude` ada). Uji juga dibuka tanpa internet.
4. Commit ke `main` dengan pesan jelas dalam bahasa Indonesia, lalu `git push origin main`. GitHub Actions mengecek dan men-deploy ke GitHub Pages.
5. Perbarui artifact yang sama, slug `df31a468-fccf-4b1a-980a-c107ce9b8851` (https://claude.ai/artifact/UZXzNdxmSZd8igAGeyvCf2). Kapabilitasnya (`sample`, `downloads`, `db`, `user`, `ui`) jangan dihapus.
6. Laporkan singkat: apa yang berubah dan link commit.

## Yang harus dijaga

- Yan memakai versi GitHub sebagai app utamanya. Tekan Buat klip harus langsung jadi, tanpa kunci API Claude. Satu-satunya jendela sesudahnya adalah lembar Pinterest, atas permintaannya.
- File JS baru harus didaftarkan di `scripts/site.mjs` dan `scripts/check.mjs`, kalau tidak file itu tidak ikut tayang.
- Kalau Yan bilang gambar tidak cocok atau minta gambar baru: gambar di `gambar.js`, beri kata kunci yang ia sebut, lalu push supaya langsung muncul di app.
- Gambar baru ditulis di `gambar.js` dengan pena yang sama, tanpa logo dan tanpa tokoh.
- Repo ini publik. Video, foto dan suara orang lain tidak boleh masuk, termasuk video referensi untuk uji. Kunci API tidak boleh masuk.
- Musik: `P.mus` menunjuk AudioBuffer di `songs` (media.js) dan file `P.id:P.mus` di IndexedDB. Rencana musik ElevenLabs dibuat `alurMusik` (ai.js) dari rasa tiap adegan, tiap bagian 3 sampai 120 detik, model `music_v2_5`.
- Tempo: `timeline(P)` memberi `d` (lama tampil) dan `v` (bagian bersuara). Jeda hanya ada di `d`, jadi suara selalu dipotong dengan `v`. Klip dari video tidak diberi jeda.
- Efek: `efek.js`, semua dihitung dari waktu adegan tanpa `Math.random` supaya pratinjau sama dengan ekspor. Kilatan layar paling banyak dua kali per adegan demi keamanan mata.
- Animasi kertas: `P.kertas` (`KERTAS` di engine.js). Waktu adegan dibulatkan ke 12 gambar per detik, jadi semua gerak baru harus dihitung dari `t`, bukan dari penghitung bingkai.
- Foto: `foto.js` mencari dan menyaring, `isiFoto` (app.js) mengisi otomatis menurut mode `campur` (Domain publik), `foto` (Semua benda), atau `bawaan`. Judul atau tanda foto wajib memuat kata yang dicari. Pembuat foto CC BY selalu ikut di kredit. Jangan menggambar tokoh berhak cipta di `gambar.js`.
- Urutan sumber gambar menurut Yan: Pinterest, lalu Google, lalu domain publik sebagai cadangan (`LS sumberOto`, bawaan `pin`). Pinterest tidak punya pencarian untuk app lain dan melarang pengambilan otomatis, jadi app hanya membuka pencariannya. Jangan menambah pengambil otomatis, proxy, atau scraper. `pokokPin` mengelompokkan adegan, `bagiGambar` memasang gambar pilihan pemakai.
- Visual cerita: `cerita.js` berisi pola kejadian dan tokoh dengan nomor halaman Commons yang sudah dilihat satu per satu. Jangan menambah nomor tanpa melihat fotonya dulu, jangan memakai foto aktor, dan lisensinya tetap disaring saat diambil. `suasana` menentukan arti kata yang ganda.
- Cuplikan video: `cuplik.js` mengubah tiga detik video menjadi satu lembar 36 bingkai (`P.arts[id].vid`), jadi pratinjau dan ekspor sama persis. Potongan film dan trailer tidak dicari otomatis karena berhak cipta; pemakai mengunggah klipnya sendiri.
- Naskah berpetunjuk dibaca `pecahNaskah` (cerita.js) dan `naskah` (ai.js). Petunjuknya disimpan di `scene.minta`. Naskah tanpa jam tidak dipotong selama tidak lebih dari 1,35 kali target.
- Suara: `suara()` menandai suara milik pemakai (`milik`). ID suara tidak boleh ditulis di kode.
- Gambar tidak ikut disalin ke riwayat urungkan (`slim`), jadi isi `P.arts` hanya boleh bertambah.
- Kunci API pemakai hanya disimpan di browser dan hanya dikirim ke api.anthropic.com atau api.elevenlabs.io. Daftar alamat yang diizinkan ada di `scripts/site.mjs`.
- Yan tidak mau alur salin-tempel ke chat Claude. Jangan dihidupkan lagi. Jangan juga menambah login akun Claude atau token langganan ke app ini, karena Anthropic tidak mengizinkannya.
- Bentuk data proyek dan nama kunci penyimpanan tidak boleh berubah tanpa cara membuka proyek lama.
- Isi klip harus setia pada transkripnya. Kata yang tidak diucapkan tidak boleh ditampilkan sebagai kutipan.
- `THIRD_PARTY.md` dan `licenses/` selalu ikut diperbarui kalau pustaka, model atau huruf diganti.
- Teks antarmuka bahasa Indonesia, tanpa em dash dan tanpa huruf kapital semua.
