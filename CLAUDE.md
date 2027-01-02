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

- Yan memakai versi GitHub sebagai app utamanya. Tekan Buat klip harus langsung jadi tanpa kunci API Claude. Sejak 29 Desember 2026 ia memilih foto dan videonya sendiri, jadi mengunggah banyak file sekaligus harus tetap cepat; pengisian otomatis hanya pilihan.
- File JS baru harus didaftarkan di `scripts/site.mjs` dan `scripts/check.mjs`, kalau tidak file itu tidak ikut tayang.
- Kalau Yan bilang gambar tidak cocok atau minta gambar baru: tambahkan ke `pilihan.js` atau gambar di `gambar.js` tanpa tokoh berhak cipta, beri kata kunci yang ia sebut, lalu push supaya langsung muncul di app.
- Gambar baru ditulis di `gambar.js` dengan pena yang sama, tanpa logo dan tanpa tokoh.
- Repo ini publik. Video, foto dan suara orang lain tidak boleh masuk, termasuk video referensi untuk uji. Kunci API tidak boleh masuk.
- Musik: `P.mus` menunjuk AudioBuffer di `songs` (media.js) dan file `P.id:P.mus` di IndexedDB. Rencana musik ElevenLabs dibuat `alurMusik` (ai.js) dari rasa tiap adegan, tiap bagian 3 sampai 120 detik, model `music_v2_5`.
- Tempo: `timeline(P)` memberi `d` (lama tampil) dan `v` (bagian bersuara). Jeda hanya ada di `d`, jadi suara selalu dipotong dengan `v`. Klip dari video tidak diberi jeda.
- Efek: `efek.js`, semua dihitung dari waktu adegan tanpa `Math.random` supaya pratinjau sama dengan ekspor. Kilatan layar paling banyak dua kali per adegan demi keamanan mata. Api, ledakan, asap dan tepi kertas terbakar memakai lembar bingkai nyata di `vfx/` (Unity Labs Houdini, CC0); panggil `siapkanEfek(P)` sebelum menggambar atau mengekspor. Yan ingin efeknya terasa seperti rekaman kamera, bukan gambar buatan.
- Template: enam yang pertama di `engine.js`, sisanya di `gaya.js` (`GAYA`, tiap template punya `latar`, `gambar`, `tulis`, `depan`). Gaya kata kunci di `huruf.js` (`KUNCI`). Efek kamera dan transisi di `editor.js` (`poles`, `transisi`, `TRANSISI`). Template `lapis: 1` memerlukan `siapkanLapis(P, arts)` sebelum digambar.
- Template Motion ada di `motion.js` (`MOTION`, bentuk adegan `ADEGAN_M`, disimpan di `sc.mg`), warnanya diturunkan dari satu aksen lewat `palet`. Didaftarkan ke `GAYA` dari `engine.js` karena impornya melingkar. `tr` template boleh berupa daftar, dibaca lewat `trTema(P, i)`.
- Pembuka ada di `pembuka.js`. `P.buka` ('' | 'singkat' | 'penuh') menggeser semua `TL[i].t0`, jadi waktu sebelum `TL[0].t0` adalah pembuka dan `locate` tetap 0. Panggil `siapkanBuka` sebelum menggambar klip dari video.
- `gaya2.js` berisi 15 template tambahan (`GAYA2`), didaftarkan dari `engine.js`. Olahan piksel memakai `piksel(A, nama, w, h, f)`: aset dengan `diam: 1` cukup dihitung sekali, bingkai video dihitung ulang. Jangan memakai nama properti `foto` di dalam template karena sudah dipakai mesin.
- `gaya3.js` berisi 18 template suasana (`GAYA3`, tiap template punya `mood`: aes, hor, aks, kom) dan memakai alat di `rasa.js`: olahan warna `OLAH3`, cahaya bocor, bayangan jendela, kabut, bara, dan huruf bertekstur (`logam`, `aus`, `timbul` lalu `tempel`). Komposisinya berganti per adegan lewat `kotakFor`. `gerak3.js` berisi transisi (`TR3`), lapisan depan (`DEPAN3`), dan hasil akhir (`P3`) per suasana, pengelompokan di panel (`KEL_TR`, `KEL_EF`), dan `suasanaT` untuk memilah daftar template. Semua didaftarkan dari `engine.js`. Paling banyak dua kilatan per adegan.
- `gaya4.js` (`GAYA4`, `OLAH4`) berisi 10 template tren 2027: lima aesthetic dan lima aksi. Huruf dan bentuk timbul (`balon`, `krom`, `jeli`) dihitung di `relief.js` lewat `kata3D` dan `bentuk3D`, sekali per kata lalu disimpan. `gerak4.js` berisi 10 transisi (`TR4`) dan 10 efek (`DEPAN4`, `P4`) pasangannya. Tiap template suasana punya `tr` (transisi pasangan, urutan pertama yang utama) dan `ef` (efek pasangan); panel menampilkannya lewat `pasangan()` dan `sebar()` di `app.js`. Template `raksasa` menarik huruf memenuhi layar: tanda baca tidak ikut ditarik dan angka tidak dipenggal, supaya angka seperti Rp1.250.000 tidak salah baca.
- Campuran suara pratinjau: `remix()` di `app.js` membandingkan sidik `kunciCampur(P, media)`, jadi panggil saja setiap ada perubahan. Hal baru yang memengaruhi bunyi harus masuk ke `kSuara`, `kBunyi`, atau `kunciCampur` di `media.js`. Narasi dan bunyi disimpan sebagai batang (`batang`), musik dan volume dijumlahkan di akhir. Semua pemutaran lewat `putar()`, yang menunggu campuran terbaru. Uji: hasilnya harus sama dengan campuran tanpa batang.
- Judul hanya satu: `P.title` = `P.name`. Ubah lewat `gantiJudul()`. Di template pakai `jdl(P, n)` supaya tidak terpotong di tengah kata.
- Warna aksen: `P.accent` untuk seluruh klip, `sc.ak` untuk satu adegan (menang atas klip). Ambil lewat `palette()` atau `aksenDi(P, sc)`, jangan membaca `P.accent` langsung saat menggambar adegan.
- `lagu.js`: musik bawaan per suasana. Satu putaran dirakit sekali per potongan lalu diulang; `P.lagu` ('' ikut template). Foto yang diolah disimpan paling banyak tiga versi per foto (`olahC` di `gaya.js`) karena memori kanvas ponsel terbatas.
- Ulang suara per adegan: `bacakanAdegan` lalu `suaraAdegan` di `app.js`, penyambungannya `sambungSuara` di `media.js`. Hasilnya file narasi baru (`P.nar` baru), jadi Urungkan tetap jalan dan versi lama dibuang saat proyek dibuka lagi (`store.bersih`). Adegan salinan yang berbagi suara ditaruh di ujung file.
- Latar yang diubah pemakai: `P.lat[terang|gelap|aksen]`, `sc.lat`, `P.pola`, `sc.pola`. Transisi seluruh klip: `P.trans` ('' ikut template, `campur`, atau nama).
- Tulisan hiasan template: `hias.js` (`HIAS`), disimpan di `P.lbl[template][kunci]`. Tulisan baru di template harus lewat `tl` atau `hias` supaya bisa diganti.
- Animasi kertas: `P.kertas` (`KERTAS` di engine.js). Waktu adegan dibulatkan ke 12 gambar per detik, jadi semua gerak baru harus dihitung dari `t`, bukan dari penghitung bingkai.
- Foto: tidak ada pencarian di antarmuka. `isiFoto` (app.js) mengisi semua adegan menurut `LS isiGaya`: `sendiri` (bawaan, Yan memilih sendiri lewat daftar `fotoSaya`), `campur` (otomatis), atau `bawaan` (ilustrasi). Urutannya: petunjuk naskah, tokoh dari foto Commons pilihan di `cerita.js`, Pexels bila pemakai punya kunci, lalu `pilihan.js` (666 foto dan 40 video, nomor halaman Commons, dikelompokkan menurut kata). Kalimat dengan "dia" atau "mereka" memakai tokoh yang terakhir disebut (`pokokCerita`), dan kalimat tanpa benda memakai kelompok yang serumpun dengan adegan sekitarnya (`duniaCerita`), baru suasana umum, lalu ilustrasi. Pembuat foto selalu ikut di kredit.
- `pilihan.js`: jangan menambah nomor tanpa melihat fotonya dulu, jangan memakai foto tokoh publik, dan pakai hanya CC0, domain publik, atau CC BY. Gambar lain (`gambarLain`) memutar pilihan yang sekelompok.
- Pinterest melarang pengambilan otomatis dan fotonya milik orang lain. Jangan menambah pengambil otomatis, proxy, atau scraper, walau diminta. Yan bisa menyalin satu gambar sendiri lalu menekan Tempel.
- Visual cerita: `cerita.js` berisi pola kejadian dan tokoh dengan nomor halaman Commons yang sudah dilihat satu per satu. Jangan menambah nomor tanpa melihat fotonya dulu, jangan memakai foto aktor, dan lisensinya tetap disaring saat diambil. `suasana` menentukan arti kata yang ganda.
- Cuplikan video: `cuplik.js` mengubah tiga detik video menjadi satu lembar 36 bingkai (`P.arts[id].vid`), jadi pratinjau dan ekspor sama persis. Potongan film dan trailer tidak dicari otomatis karena berhak cipta; pemakai mengunggah klipnya sendiri.
- Naskah berpetunjuk dibaca `pecahNaskah` (cerita.js) dan `naskah` (ai.js). Petunjuknya disimpan di `scene.minta`. Naskah tanpa jam tidak dipotong selama tidak lebih dari 1,35 kali target.
- Narator bawaan: `narasiBawaan(kata, id)` di `bicara.js` mengembalikan `{ file, words }`, sama bentuknya dengan `narasi()` ElevenLabs, jadi keduanya lewat `ucapkan()` di `app.js`. `lafal()` mengubah tiap kata di layar menjadi kata yang diucapkan, satu masukan satu keluaran (boleh kosong), dan tulisan di layar tidak pernah diubah. Waktu kata dibaca dari keluaran `perhatian` model lalu digeser 0,11 detik (hasil ukur). Jumlah pekerja mengikuti inti prosesor, di HP hanya satu karena tiap pekerja memakai sekitar 330 MB. Model disimpan di Cache Storage `narator-ymd-1`: naikkan angkanya kalau isi `narator/` berubah, dan samakan `SIZES` di `bicara-worker.js`.
- Lisensi model suara (BigScience Open RAIL-M) ikut ke pemakai: teksnya tetap di `licenses/`, jangan membuat suara yang meniru orang nyata, dan keterangan bahwa suaranya buatan AI tetap tampil.
- Suara: `suara()` menandai suara milik pemakai (`milik`). ID suara tidak boleh ditulis di kode.
- Gambar tidak ikut disalin ke riwayat urungkan (`slim`), jadi isi `P.arts` hanya boleh bertambah.
- Kunci API pemakai hanya disimpan di browser dan masing-masing hanya dikirim ke layanannya: api.anthropic.com, api.elevenlabs.io, atau api.pexels.com. Daftar alamat yang diizinkan ada di `scripts/site.mjs`.
- Yan tidak mau alur salin-tempel ke chat Claude. Jangan dihidupkan lagi. Jangan juga menambah login akun Claude atau token langganan ke app ini, karena Anthropic tidak mengizinkannya.
- Bentuk data proyek dan nama kunci penyimpanan tidak boleh berubah tanpa cara membuka proyek lama.
- Isi klip harus setia pada transkripnya. Kata yang tidak diucapkan tidak boleh ditampilkan sebagai kutipan.
- `THIRD_PARTY.md` dan `licenses/` selalu ikut diperbarui kalau pustaka, model atau huruf diganti.
- Teks antarmuka bahasa Indonesia, tanpa em dash dan tanpa huruf kapital semua.
