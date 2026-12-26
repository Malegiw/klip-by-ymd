# Klip by YMD: aturan kerja untuk Claude

Pemilik repo: Yan, akun GitHub `Malegiw`.

## Setiap kali app diubah

1. Edit file di akar repo. Semua modul ES biasa tanpa langkah build.
2. Jalankan `node scripts/check.mjs`, lalu uji di headless browser (desktop 1366px dan HP 390px): buat klip dari transkrip, edit, urungkan, simpan, buka lagi, ekspor MP4.
3. Uji tiga mode: di dalam Claude (`window.claude` ada), di luar Claude lewat chat (salin permintaan, tempel jawaban, termasuk saat halaman dimuat ulang), dan di luar Claude dengan kunci API.
4. Commit ke `main` dengan pesan jelas dalam bahasa Indonesia, lalu `git push origin main`. GitHub Actions mengecek dan men-deploy ke GitHub Pages.
5. Perbarui artifact yang sama, slug `df31a468-fccf-4b1a-980a-c107ce9b8851` (https://claude.ai/artifact/UZXzNdxmSZd8igAGeyvCf2). Kapabilitasnya (`sample`, `downloads`, `db`, `user`, `ui`) jangan dihapus.
6. Laporkan singkat: apa yang berubah dan link commit.

## Yang harus dijaga

- Repo ini publik. Video, foto dan suara orang lain tidak boleh masuk, termasuk video referensi untuk uji. Kunci API tidak boleh masuk.
- Kunci API pemakai hanya disimpan di browser dan hanya dikirim ke api.anthropic.com atau api.elevenlabs.io. Daftar alamat yang diizinkan ada di `scripts/site.mjs`.
- Di luar Claude, langganan pemakai hanya dipakai lewat salin dan tempel di chat. Jangan menambah login akun Claude atau token langganan ke app ini, karena Anthropic tidak mengizinkannya.
- Bentuk data proyek dan nama kunci penyimpanan tidak boleh berubah tanpa cara membuka proyek lama.
- Isi klip harus setia pada transkripnya. Kata yang tidak diucapkan tidak boleh ditampilkan sebagai kutipan.
- `THIRD_PARTY.md` dan `licenses/` selalu ikut diperbarui kalau pustaka, model atau huruf diganti.
- Teks antarmuka bahasa Indonesia, tanpa em dash dan tanpa huruf kapital semua.
