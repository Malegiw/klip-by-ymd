# Third-party notices

Kode Klip by YMD ditulis sendiri. File berikut berasal dari pihak lain dan ikut di repo ini dengan lisensinya masing-masing. Teks lisensi lengkap ada di folder [`licenses/`](licenses).

## Pustaka (`lib/`)

| File | Asal | Lisensi | Perubahan |
| --- | --- | --- | --- |
| `mediabunny.min.mjs` | [Mediabunny](https://github.com/Vanilagy/mediabunny) 1.66.8, Vanilagy and contributors | MPL-2.0 | tidak ada |
| `mediabunny-aac-encoder.min.mjs` | [@mediabunny/aac-encoder](https://github.com/Vanilagy/mediabunny) 1.66.8, Vanilagy and contributors | MPL-2.0 | dua alamat `import "mediabunny"` diarahkan ke `./mediabunny.min.mjs` |
| (di dalam file di atas) | [FFmpeg](https://github.com/FFmpeg/FFmpeg/commit/60a2818f76dcd1fee3155b1791304af104a0fc1b), encoder AAC dalam WebAssembly | LGPL-2.1 atau lebih baru | tidak ada; cara membangun ulang ada di README paket `@mediabunny/aac-encoder` |
| `transformers.web.min.js` | [Transformers.js](https://github.com/huggingface/transformers.js) 4.3.2, Hugging Face | Apache-2.0 | dibundel ulang supaya memakai ONNX Runtime di folder ini |
| `ort.wasm.min.mjs`, `ort-wasm-simd-threaded.mjs`, `ort-wasm-simd-threaded.wasm` | [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) 1.31.0-dev.20260914-8d85527a0, Microsoft | MIT (teks di bawah) | tidak ada |

## Model (`model/`)

| File | Asal | Lisensi | Perubahan |
| --- | --- | --- | --- |
| `enc.onnx`, `dec0.bin`, `dec1.bin`, `tokenizer.json`, file konfigurasi | [Whisper](https://github.com/openai/whisper) base, OpenAI, versi ONNX terkuantisasi dari Xenova/whisper-base | Apache-2.0 | decoder dipecah jadi dua file |
| `seg.onnx` | [MediaPipe](https://github.com/google-ai-edge/mediapipe) Selfie Segmentation, Google | Apache-2.0 | dikonversi dari TFLite ke ONNX |

## Narator bawaan (`narator/`)

| File | Asal | Lisensi | Perubahan |
| --- | --- | --- | --- |
| `durasi.bin`, `teks0-1.bin`, `gerak0-2.bin`, `bunyi.bin`, `huruf.bin`, `suara.bin` | [Supertonic 3](https://github.com/supertone-inc/supertonic), Supertone Inc., versi ONNX int8 dari paket npm `@3sln/donki-lle-voice-multi` 0.1.1 | BigScience Open RAIL-M, dengan batasan pemakaian (`licenses/OpenRAIL-M-supertonic.txt`) | dipecah menjadi beberapa file, ditambah satu keluaran peta perhatian untuk waktu kata, dan tiga gaya suara dibuat dengan mencampur gaya bawaan model |
| `contoh-film.mp3`, `contoh-cerita.mp3`, `contoh-misteri.mp3` | naskah sendiri, dibacakan narator di atas | suara buatan AI | |

Batasan pemakaiannya berlaku untuk semua pemakai app ini, antara lain: tidak untuk menyamar sebagai orang lain tanpa izinnya, tidak untuk menyebarkan kabar bohong yang merugikan orang, dan hasilnya harus disebut buatan mesin saat disebarkan.

## Narator VoxCPM2 (`voxcpm2/`)

Pemasang dan servernya ditulis sendiri. Yang diunduh ke Mac pemakai saat dipasang, tidak disimpan di repo ini: [VoxCPM2](https://github.com/OpenBMB/VoxCPM) (OpenBMB, Apache-2.0, versi MLX dari `mlx-community`), [mlx-audio](https://github.com/Blaizzy/mlx-audio) dan [MLX](https://github.com/ml-explore/mlx) (MIT), serta [uv](https://github.com/astral-sh/uv) (MIT atau Apache-2.0).

## Huruf (`font/`)

Subset Latin dari Fontsource, tidak diubah. SIL Open Font License 1.1: Anton, Bagel Fat One, Barlow, Barlow Condensed, Big Shoulders Display, Bodoni Moda, Caprasimo, Caveat, Chango, Cormorant Garamond, Fredoka, Geist Mono, Gloock, IBM Plex Sans Condensed, Instrument Serif, Inter Tight, Italiana, Jost, Knewave, Mea Culpa, Montserrat, Newsreader, Pinyon Script, Pirata One, Playfair Display, Reenie Beanie, Rubik, Schibsted Grotesk, Sofia Sans Extra Condensed, Titan One, Unbounded, UnifrakturCook, VT323. Hak cipta tiap huruf tertulis di file `licenses/OFL-1.1-*.txt`. Apache License 2.0: Special Elite (`licenses/Apache-2.0-special-elite.txt`).

## Contoh (`contoh/`)

- `kokoh.mp3`, `bola.webp`, `lembar.webp`, `menara.webp`, `patah.webp`, `rangka.webp`, `hutan.webp`: buatan sendiri, naskah sendiri, suara sintetis.
- `kucing.webp`: foto Stefan van der Walt, CC0, dari paket contoh scikit-image.
- `kopi.webp`: foto Rachel Michetti (Pikolo Espresso Bar), CC0, dari paket contoh scikit-image.
- `roket.webp`: foto SpaceX, domain publik, dari paket contoh scikit-image.
- `bunga.webp`: foto vultilion (https://www.flickr.com/photos/vultilion/6056698931/), CC BY 2.0 (https://creativecommons.org/licenses/by/2.0/), dari paket contoh scikit-learn, diubah ke WebP.
- `gambar.js` dan `ikon/`: dibuat untuk app ini, bukan dari pihak lain.
- `bulan.json` dan `bulan.mp3`: potongan pidato Presiden John F. Kennedy di Rice University, 12 September 1962. Pidato resmi pemerintah Amerika Serikat, domain publik. Gambar dan musiknya buatan sendiri.

## Efek nyata (`vfx/`)

- `ledakan.webp`, `api.webp`, `asap.webp`: disusun dari Explosion02HD, Flame02 dan WispySmoke01, rangkaian bingkai simulasi Houdini oleh Unity Labs Paris, dirilis CC0 (https://unity.com/blog/engine-platform/free-vfx-image-sequences-flipbooks). Ukurannya diperkecil.

## Foto dan video yang dipasang app

- 666 foto dan 40 video pilihan (`pilihan.js`): hanya nomor halamannya yang disimpan di repo ini. Asalnya Wikimedia Commons: arsip Unsplash (CC0), domain publik, dan CC BY. Lisensinya diperiksa lagi setiap kali diambil, dan nama pembuatnya ikut di kredit.
- Pexels (https://www.pexels.com), tidak wajib: diambil dengan kunci gratis milik pemakai, menurut Pexels License. Nama pembuatnya ikut di kredit.
- Wikimedia Commons dan Openverse: hanya CC0, domain publik, dan CC BY. Tidak ada berkasnya yang disimpan di repo ini.

## Teks lisensi ONNX Runtime

```
MIT License

Copyright (c) Microsoft Corporation

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
