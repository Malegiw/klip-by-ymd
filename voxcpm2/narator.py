"""Narator VoxCPM2 untuk Klip by YMD, berjalan di Mac ini saja.

Hanya bisa dihubungi dari komputer ini (127.0.0.1) dan hanya melayani halaman Klip by YMD.
Naskah dan suaranya tidak dikirim ke mana pun. Model: VoxCPM2, OpenBMB (Apache-2.0), lewat mlx-audio (MIT).
"""
import hashlib, io, json, os, queue, re, subprocess, sys, threading, time, wave
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

VERSI, PORT = 1, int(os.environ.get("NARATOR_PORT", "8899"))
RUMAH = Path(os.environ.get("NARATOR_RUMAH", Path.home() / "Library/Application Support/Klip Narator"))
ASAL = set(os.environ.get("NARATOR_ASAL", "https://malegiw.github.io").split(","))
NGANGGUR = 15 * 60  # detik tanpa permintaan sebelum modelnya dilepas dari memori
# kalimat acuan: dibacakan sekali untuk tiap suara, lalu dipakai supaya seluruh naskah memakai suara yang sama
CIRI_FILM = "A 35-year-old Indonesian man, deep warm resonant voice, calm and confident movie narrator, slow dramatic storytelling, clear Indonesian accent"
ACUAN = "Di tengah gurun yang tak pernah tidur, seorang pemuda berdiri sendirian. Malam itu, takdir keluarganya akan berubah."


def memori_gb():
    try:
        return int(subprocess.check_output(["/usr/sbin/sysctl", "-n", "hw.memsize"])) / 2**30
    except Exception:
        return 8


MODEL = os.environ.get("NARATOR_MODEL") or ("mlx-community/VoxCPM2-8bit" if memori_gb() > 15 else "mlx-community/VoxCPM2-4bit")


def muat_model(kabar):
    """Mengunduh model sekali, lalu memuatnya. kabar(tahap, persen)"""
    from huggingface_hub import HfApi, snapshot_download
    from huggingface_hub.constants import HF_HUB_CACHE

    try:
        jalur = snapshot_download(MODEL, local_files_only=True)
    except Exception:
        total = sum(f.size or 0 for f in HfApi().model_info(MODEL, files_metadata=True).siblings) or 1
        map_ = Path(HF_HUB_CACHE) / ("models--" + MODEL.replace("/", "--"))
        selesai = threading.Event()

        def hitung():
            while not selesai.wait(1):
                ada = sum(f.stat().st_blocks * 512 for f in map_.rglob("*") if f.is_file() and not f.is_symlink()) if map_.exists() else 0
                kabar("unduh", min(0.99, ada / total), total)

        kabar("unduh", 0, total)
        threading.Thread(target=hitung, daemon=True).start()
        try:
            jalur = snapshot_download(MODEL)
        finally:
            selesai.set()
    kabar("memuat", 1, 0)
    from mlx_audio.tts.utils import load

    return load(Path(jalur))


class Narator:
    """Semua pekerjaan model lewat satu utas, karena MLX tidak boleh dipanggil dari banyak utas sekaligus."""

    def __init__(self, pemuat=muat_model):
        self.pemuat, self.model, self.antre = pemuat, None, queue.Queue()
        self.status, self.batal = {"tahap": "diam", "persen": 0, "mb": 0, "galat": ""}, set()
        threading.Thread(target=self._kerja, daemon=True).start()

    def kabar(self, tahap, persen=0, total=0, galat=""):
        self.status = {"tahap": tahap, "persen": round(persen, 3), "mb": round(total / 1e6), "galat": galat}

    def minta(self, fungsi, kunci=None):
        q = {"f": fungsi, "ok": threading.Event(), "hasil": None, "galat": None, "kunci": kunci}
        self.antre.put(q)
        q["ok"].wait()
        if q["galat"]:
            raise q["galat"]
        return q["hasil"]

    def _siap(self):
        if self.model is None:
            try:
                self.model = self.pemuat(self.kabar)
            except Exception as e:
                self.kabar("gagal", galat=str(e)[:300])
                raise
        self.kabar("siap", 1)

    def _kerja(self):
        while True:
            try:
                q = self.antre.get(timeout=NGANGGUR if self.model is not None else None)
            except queue.Empty:
                self.model = None
                import gc

                gc.collect()
                try:
                    import mlx.core as mx

                    mx.clear_cache()
                except Exception:
                    pass
                self.kabar("diam")
                continue
            try:
                if q["kunci"] in self.batal:
                    raise InterruptedError("dibatalkan")
                self._siap()
                q["hasil"] = q["f"]()
            except Exception as e:
                q["galat"] = e
            q["ok"].set()

    # ---------- suara ----------
    def _buat(self, teks, benih, langkah, **k):
        """Satu kali baca. Diulang dengan benih lain kalau panjangnya tidak masuk akal (kata terlewat atau meracau)."""
        import mlx.core as mx
        import numpy as np

        n = len(re.sub(r"\s+", " ", teks))
        bagus = None
        for coba in range(3):
            mx.random.seed((benih + coba * 7919) % 2**31)
            r = next(self.model.generate(teks, max_tokens=n + 14, inference_timesteps=langkah, cfg_value=2.0, **k))
            a, sr = np.array(r.audio, dtype=np.float32).flatten(), int(r.sample_rate)
            d = self._bersuara(a, sr) / max(1, n)
            jauh = 0 if 0.04 <= d <= (0.125 if n > 25 else 0.22) else abs(d - 0.08)
            if bagus is None or jauh < bagus[2]:
                bagus = (a, sr, jauh)
            if not jauh:
                break
        return bagus[0], bagus[1]

    @staticmethod
    def _bersuara(a, sr):
        import numpy as np

        h = sr // 50
        e = np.sqrt(np.mean(a[: len(a) // h * h].reshape(-1, h) ** 2, axis=1)) if len(a) >= h else np.zeros(1)
        on = np.nonzero(e > max(1e-4, e.max() * 0.02))[0]
        return (on[-1] - on[0] + 1) / 50 if len(on) else 0

    def _acuan(self, ciri, benih):
        p = RUMAH / "suara" / (hashlib.sha256(f"{MODEL}|{ciri}|{benih}|{ACUAN}".encode()).hexdigest()[:20] + ".wav")
        if not p.exists():
            a, sr = self._buat(ACUAN, benih, 12, instruct=ciri, warmup_patches=1)
            p.parent.mkdir(parents=True, exist_ok=True)
            t = p.with_suffix(".tmp")
            t.write_bytes(wav(a, sr))
            t.replace(p)
        return p

    def contoh(self, ciri, benih, kunci=None):
        return self.minta(lambda: self._acuan(ciri, benih).read_bytes(), kunci)

    def baca(self, teks, ciri, benih, gaya="", versi=0, kunci=None):
        def f():
            a, sr = self._buat(teks, benih + 101 * versi + len(teks), 10, ref_audio=str(self._acuan(ciri, benih)), **({"instruct": gaya} if gaya else {}))
            return wav(a, sr)

        return self.minta(f, kunci)


def wav(a, sr):
    import numpy as np

    b = io.BytesIO()
    with wave.open(b, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())
    return b.getvalue()


def bersih(s, maks):
    """Tanda kurung di awal teks dibaca model sebagai perintah gaya, jadi tidak boleh datang dari naskah."""
    return re.sub(r"\s+", " ", re.sub(r"[()\[\]{}<>\x00-\x1f]", " ", str(s or ""))).strip()[:maks]


def buat_pelayan(nar, port=PORT):
    class Pelayan(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, *a):
            pass

        def _izin(self):
            """Halaman web lain tidak boleh memakai narator ini, termasuk lewat nama domain yang diarahkan ke 127.0.0.1."""
            tuan = (self.headers.get("Host") or "").split(":")[0]
            return tuan in ("127.0.0.1", "localhost") and self.headers.get("Origin") in ASAL

        def _kirim(self, kode, isi, jenis="application/json"):
            b = isi if isinstance(isi, bytes) else json.dumps(isi).encode()
            self.send_response(kode)
            if self.headers.get("Origin") in ASAL:
                self.send_header("Access-Control-Allow-Origin", self.headers["Origin"])
                self.send_header("Access-Control-Allow-Headers", "content-type")
                self.send_header("Access-Control-Allow-Methods", "GET, POST")
                self.send_header("Access-Control-Allow-Private-Network", "true")
                self.send_header("Access-Control-Max-Age", "600")
            self.send_header("Vary", "Origin")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Type", jenis)
            self.send_header("Content-Length", str(len(b)))
            self.end_headers()
            try:
                self.wfile.write(b)
            except (BrokenPipeError, ConnectionResetError):
                pass

        def do_OPTIONS(self):
            self._kirim(204 if self._izin() else 403, b"")

        def do_GET(self):
            if not self._izin():
                return self._kirim(403, {"galat": "Halaman ini tidak diizinkan."})
            if self.path == "/status":
                return self._kirim(200, {"app": "klip-narator", "versi": VERSI, "model": MODEL.split("/")[-1], **nar.status})
            self._kirim(404, {"galat": "Tidak ada."})

        def do_POST(self):
            n = int(self.headers.get("Content-Length") or 0)
            if not self._izin() or n > 20000:
                self.close_connection = True
                return self._kirim(403, {"galat": "Permintaan ditolak."})
            try:
                j = json.loads(self.rfile.read(n) or b"{}")
                kunci = str(j.get("kunci") or "")[:40] or None
                if self.path == "/siap":  # mengunduh dan memuat model tanpa membaca apa pun
                    threading.Thread(target=lambda: self._diam(nar.minta, lambda: None), daemon=True).start()
                    return self._kirim(200, {"ok": True})
                if self.path == "/batal":
                    nar.batal.add(kunci)
                    return self._kirim(200, {"ok": True})
                ciri, benih = bersih(j.get("ciri"), 400), abs(int(j.get("benih") or 0)) % 10**8
                if not ciri:
                    return self._kirim(400, {"galat": "Ciri suaranya kosong."})
                if self.path == "/contoh":
                    return self._kirim(200, nar.contoh(ciri, benih, kunci), "audio/wav")
                if self.path == "/baca":
                    teks = bersih(j.get("teks"), 600)
                    if not re.search(r"\w", teks):
                        return self._kirim(400, {"galat": "Kalimatnya kosong."})
                    return self._kirim(200, nar.baca(teks, ciri, benih, bersih(j.get("gaya"), 160), abs(int(j.get("versi") or 0)) % 1000, kunci), "audio/wav")
                self._kirim(404, {"galat": "Tidak ada."})
            except InterruptedError:
                self._kirim(409, {"galat": "dibatalkan"})
            except Exception as e:
                print(time.strftime("%H:%M:%S"), type(e).__name__, e, file=sys.stderr, flush=True)
                self._kirim(500, {"galat": str(e)[:300] or type(e).__name__})

        @staticmethod
        def _diam(f, *a):
            try:
                f(*a)
            except Exception:
                pass

    return ThreadingHTTPServer(("127.0.0.1", port), Pelayan)


if __name__ == "__main__":
    RUMAH.mkdir(parents=True, exist_ok=True)
    print("Narator VoxCPM2 siap di 127.0.0.1:%d, model %s" % (PORT, MODEL), flush=True)
    buat_pelayan(Narator()).serve_forever()
