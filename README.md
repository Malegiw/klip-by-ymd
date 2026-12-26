# Klip by YMD

Studio kecil untuk membuat klip vertikal 9:16 dari sebuah video. Tempel transkrip atau pilih file video, pilih tema dan durasi, lalu Claude memilih momennya dan klipnya tersusun jadi tipografi bergerak yang bisa diedit. Hasilnya diunduh sebagai MP4.

## Fitur

- **Sumber**: link YouTube (untuk judul dan kredit), transkrip tempelan atau file SRT/VTT, dan file video atau audio dari perangkat.
- **Durasi**: 30, 45, 60, 90 atau 300 detik.
- **Tema**: beberapa gaya kertas, tipografi dan kliping, bisa diganti kapan saja.
- **Model Claude**: Opus, Sonnet, Haiku atau Fable, dipakai untuk memilih momen dan menggambar. Di GitHub Pages, modelnya dipilih di chat Claude.
- **Editor**: teks, urutan, potongan, warna, gerak, gambar, musik dan efek suara, dengan urungkan dan ulangi.
- **Narasi**: pasang file suara, atau buat langsung dari akun ElevenLabs. Kata di layar mengikuti waktu suaranya.
- **Transkripsi di perangkat**: suara dibaca Whisper di browser. File video tidak dikirim ke mana pun.
- **Ekspor MP4**: 720×1280 atau 1080×1920, H.264 dan AAC.

## Cara pakai

| Tempat | Alamat |
| --- | --- |
| Artifact di Claude (memakai kuota Claude kamu, tanpa kunci API) | https://claude.ai/artifact/UZXzNdxmSZd8igAGeyvCf2 |
| GitHub Pages (setelah diaktifkan) | https://malegiw.github.io/klip-by-ymd/ |
| Lokal | `node scripts/site.mjs`, lalu `npx serve _site` |

Yang berbeda di GitHub Pages:

- **Claude** dipakai lewat chat dengan langganan kamu, tanpa kunci API. Tekan Buat klip, lalu Salin dan buka Claude, tempel dan kirim. Setelah Claude selesai, salin blok kodenya dan tempel di app. Satu jawaban berisi pilihan momen dan gambarnya. Permintaan tersimpan di perangkat, jadi halaman boleh ditutup.
- Situs di luar Claude tidak bisa memakai langganan secara langsung, jadi langkah salin dan tempel dilakukan pemakai. Kunci API Claude dari console.anthropic.com boleh diisi kalau ingin otomatis penuh, dan dibayar terpisah.
- **ElevenLabs** memakai kunci API sendiri dengan izin Text to Speech dan Voices (Read). Pilih suara, tekan Buat narasi, dan klip langsung mengikuti suaranya. Di Claude, langkah ini belum bisa otomatis karena halamannya tidak boleh menghubungi situs lain, jadi file narasinya dipasang lewat tombol pilih file.
- Kunci disimpan di browser itu saja dan hanya dikirim ke api.anthropic.com atau api.elevenlabs.io. Jangan dipakai di komputer bersama.

Video YouTube tidak bisa diambil langsung dari link, karena YouTube tidak mengizinkan halaman web mengunduh isi video. Karena itu app memakai transkrip atau file yang kamu punya.

## Struktur

```
index.html, app.js            tampilan, studio dan editor
engine.js, konsol.js          gambar klip, tema, gerak, dan lini masa
ai.js, kunci.js               pilihan momen oleh Claude, kunci API dan ElevenLabs
media.js, ml-worker.js        baca file, transkripsi, potong orang, ekspor MP4
store.js, contoh.js, contoh/  penyimpanan proyek dan dua proyek contoh
lib/, model/, font/           pustaka, model dan huruf pihak ketiga
scripts/check.mjs             cek sebelum deploy
scripts/site.mjs              menyiapkan isi situs untuk GitHub Pages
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
