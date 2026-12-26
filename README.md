# Klip by YMD

Studio kecil untuk membuat klip vertikal 9:16 dari sebuah video. Tempel transkrip atau pilih file video, pilih tema dan durasi, lalu tekan Buat klip. Momen dan gambarnya dipilih otomatis di perangkat, tersusun jadi tipografi bergerak yang bisa diedit, dan hasilnya disimpan sebagai MP4.

## Fitur

- **Sumber**: link YouTube (untuk judul dan kredit), transkrip tempelan atau file SRT/VTT, dan file video atau audio dari perangkat.
- **Durasi**: 30, 45, 60, 90 atau 300 detik.
- **Otomatis**: momen, kata kunci, latar dan efek dipilih di perangkat dari transkripnya, tanpa kunci API dan tanpa mengirim apa pun.
- **115 gambar bawaan**: digambar oleh Claude, dicocokkan dengan kata yang diucapkan (Indonesia dan Inggris), dan warnanya mengikuti tema. Bisa dicari dan diganti per adegan.
- **Copyright**: tulisan "© 2026 by YMD" di setiap video, bisa diganti atau disembunyikan di Teks, dan pilihannya diingat.
- **Bisa dipasang**: di iPhone dan iPad lewat Safari, Bagikan, Tambah ke Layar Utama. Setelah dibuka sekali, app jalan tanpa internet.
- **Tema**: beberapa gaya kertas, tipografi dan kliping, bisa diganti kapan saja.
- **Model Claude**: Opus, Sonnet, Haiku atau Fable, dipakai untuk memilih momen dan menggambar.
- **Gambar dari Pinterest dan Google**: begitu klip jadi, app menyiapkan satu pencarian untuk tiap tokoh dan kejadian di naskah. Gambarnya kamu pilih di sana, lalu ditempel, diseret, atau dipilih dari galeri, dan app membaginya ke adegan yang sesuai. Pinterest melarang pengambilan otomatis, jadi app tidak mengambil gambarnya sendiri. Hak gambarnya tetap milik pembuatnya.
- **Cadangan domain publik**: kalau dipilih, nama yang disebut di naskah dicarikan fotonya otomatis, atau dicari manual per adegan. Sumbernya Wikimedia Commons, dengan Openverse sebagai cadangan pencarian manual, hanya CC0, domain publik, dan CC BY. Nama pembuat dan lisensinya tampil di foto, dan daftarnya siap disalin saat ekspor. Pencarian Google berlisensi Creative Commons dibuka di tab baru, lalu gambarnya diunggah beserta kreditnya.
- **Visual mengikuti cerita**: kalimatnya dibaca dulu (dua bumi bertabrakan, satu kapal yang lolos, kehilangan keluarga), baru dicarikan foto atau video yang menceritakannya. Di cerita antarplanet, "kapal" berarti pesawat angkasa, bukan kapal laut.
- **Cuplikan video**: tiga detik dari video bebas pakai di Wikimedia Commons (NASA, ESO, dan lainnya) atau dari klip milikmu sendiri, tanpa suaranya. Awal potongannya bisa digeser.
- **Naskah berpetunjuk**: satu baris satu adegan, dengan `[foto: kata #nomor]`, `[video: kata @detik]`, `[gambar: nama]`, `[efek: nama]`, atau `[teks]` di akhir baris, dan `*kata*` untuk yang dibesarkan. Petunjuknya tidak dibacakan dan tidak tampil. Nomor adalah nomor halaman Wikimedia Commons.
- **Editor**: teks, urutan, potongan, warna, gerak, gambar, musik dan efek suara, dengan urungkan dan ulangi.
- **Warna foto**: warna asli atau ikut tema, per adegan atau sekaligus semua.
- **Efek animasi**: api, ledakan, percikan, petir, hujan, salju, asap, dan konfeti beserta suaranya, dipasang otomatis menurut kata atau dipilih per adegan.
- **Tempo perpindahan**: cepat, sedang, atau santai, dengan jeda sesudah kalimat selesai.
- **Animasi kertas**: stop motion, lipat, remas, sobek, atau bakar untuk seluruh klip, lengkap dengan suara gemerisiknya.
- **Musik**: bawaan aplikasi, lagu sendiri (MP3, M4A, WAV), atau dibuat ElevenLabs mengikuti alur cerita. Volume musik, suara, dan efek diatur terpisah, dan musik mengecil sendiri saat ada suara.
- **Narasi**: pasang file suara, atau buat langsung dari akun ElevenLabs. Kata di layar mengikuti waktu suaranya. Suara kloningan milikmu sendiri tampil paling atas dan langsung dipakai.
- **Transkripsi di perangkat**: suara dibaca Whisper di browser. File video tidak dikirim ke mana pun.
- **Ekspor MP4**: 720×1280 atau 1080×1920, H.264 dan AAC.

## Cara pakai

| Tempat | Alamat |
| --- | --- |
| Artifact di Claude (memakai kuota Claude kamu, tanpa kunci API) | https://claude.ai/artifact/UZXzNdxmSZd8igAGeyvCf2 |
| GitHub Pages (setelah diaktifkan) | https://malegiw.github.io/klip-by-ymd/ |
| Lokal | `node scripts/site.mjs`, lalu `npx serve _site` |

Yang berbeda di GitHub Pages:

- **Momen dan gambar** selalu dipilih otomatis di perangkat. Kunci API Claude boleh dipasang bila ingin Claude yang memilih dan menggambar; itu dibayar terpisah dari langganan.
- **ElevenLabs** memakai kunci API sendiri dengan izin Text to Speech, Voices (Read), dan Music Generation kalau mau dibuatkan musik. Kunci dipasang sekali di halaman depan, sesudah itu setiap Buat klip langsung bernarasi dan kata di layar mengikuti suaranya.
- Lagu yang dipasang sendiri tetap di perangkat itu dan tidak diunggah ke mana pun. Pakai lagu yang memang boleh dipakai.
- Pencarian foto hanya mengirim kata pencariannya ke commons.wikimedia.org atau api.openverse.org. Bisa dimatikan dengan memilih gambar Bawaan. Lisensi foto tidak mencakup hak atas tokoh atau merek di dalamnya.
- Kunci disimpan di browser itu saja dan hanya dikirim ke api.anthropic.com atau api.elevenlabs.io. Jangan dipakai di komputer bersama.

Video YouTube tidak bisa diambil langsung dari link, karena YouTube tidak mengizinkan halaman web mengunduh isi video. Karena itu app memakai transkrip atau file yang kamu punya.

## Struktur

```
index.html, app.js            tampilan, studio dan editor
engine.js, konsol.js          gambar klip, tema, gerak, dan lini masa
ai.js, kunci.js               pemilih momen (otomatis dan Claude), kunci API dan ElevenLabs
gambar.js                     115 gambar bawaan dan pencocokan kata
media.js, ml-worker.js        baca file, transkripsi, potong orang, ekspor MP4
store.js, contoh.js, contoh/  penyimpanan proyek dan dua proyek contoh
lib/, model/, font/           pustaka, model dan huruf pihak ketiga
scripts/check.mjs             cek sebelum deploy
pasang.js, ikon/              pemasangan ke Layar Utama, hanya di GitHub Pages
scripts/site.mjs              menyiapkan isi situs: manifest, service worker, aturan keamanan
.github/workflows/deploy.yml  cek lalu deploy ke GitHub Pages setiap push ke main
CLAUDE.md                     aturan kerja untuk Claude
THIRD_PARTY.md, licenses/     lisensi pihak ketiga
```

## Alur update

Setiap perubahan di `main` otomatis dicek lalu di-deploy ke GitHub Pages. Claude mengikuti `CLAUDE.md`: edit, jalankan cek, commit, push, lalu perbarui artifact yang sama.

```bash
node scripts/check.mjs
```

## Kredit

Whisper (OpenAI), MediaPipe (Google), Transformers.js, ONNX Runtime, Mediabunny dan FFmpeg. Rinciannya di [THIRD_PARTY.md](THIRD_PARTY.md).

© 2026 by YMD
