#!/bin/bash
# Memasang narator VoxCPM2 untuk Klip by YMD di Mac ini.
#   Pasang atau perbarui:  curl -fsSL https://malegiw.github.io/klip-by-ymd/voxcpm2/pasang.sh | bash
#   Hapus semuanya:        curl -fsSL https://malegiw.github.io/klip-by-ymd/voxcpm2/pasang.sh | bash -s hapus
# Yang dipasang: satu folder di ~/Library/Application Support/Klip Narator, model di ~/.cache/huggingface,
# dan satu berkas di ~/Library/LaunchAgents supaya narator siap setiap kali masuk. Tidak memakai sudo.
set -euo pipefail
SITUS="${NARATOR_SITUS:-https://malegiw.github.io/klip-by-ymd/voxcpm2}"
ASAL="https://malegiw.github.io"
R="$HOME/Library/Application Support/Klip Narator"
NAMA="io.github.malegiw.klip-narator"
AGEN="$HOME/Library/LaunchAgents/$NAMA.plist"
ALAMAT="http://127.0.0.1:8899"
bilang() { printf '\n\033[1m%s\033[0m\n' "$1"; }
gagal() { printf '\n\033[31m%s\033[0m\n' "$1" >&2; exit 1; }
henti() { launchctl bootout "gui/$(id -u)/$NAMA" 2>/dev/null || true; }

utama() {
  if [ "${1:-}" = hapus ]; then
    henti
    rm -f "$AGEN"
    rm -rf "$R" "$HOME/.cache/huggingface/hub/models--mlx-community--VoxCPM2-4bit" "$HOME/.cache/huggingface/hub/models--mlx-community--VoxCPM2-8bit"
    bilang "Narator VoxCPM2 sudah dihapus dari Mac ini."
    return
  fi

  [ "$(uname -s)" = Darwin ] && [ "$(uname -m)" = arm64 ] || gagal "Narator ini hanya untuk Mac dengan chip Apple (M1 ke atas)."
  [ "$(sw_vers -productVersion | cut -d. -f1)" -ge 14 ] || gagal "Perlu macOS 14 ke atas. Perbarui macOS dulu lewat System Settings."
  [ "$(df -g "$HOME" | awk 'NR==2{print $4}')" -ge 7 ] || gagal "Ruang kosong kurang. Sediakan minimal 7 GB, lalu jalankan lagi."

  mkdir -p "$R" "$HOME/Library/LaunchAgents"
  bilang "1/3  Menyiapkan mesin suara"
  [ -x "$R/bin/uv" ] || curl -LsSf https://astral.sh/uv/install.sh | env UV_UNMANAGED_INSTALL="$R/bin" sh >/dev/null
  [ -x "$R/env/bin/python" ] || "$R/bin/uv" venv -q --python 3.12 "$R/env"
  "$R/bin/uv" pip install -q --python "$R/env/bin/python" --exclude-newer 2027-01-02T00:00:00Z "mlx-audio==0.6.13" "mlx==0.33.0" "transformers==5.27.1"
  curl -fsSL "$SITUS/narator.py" -o "$R/narator.baru" && mv "$R/narator.baru" "$R/narator.py"

  bilang "2/3  Menyalakan narator"
  cat > "$AGEN" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>$NAMA</string>
<key>ProgramArguments</key><array><string>$R/env/bin/python</string><string>$R/narator.py</string></array>
<key>RunAtLoad</key><true/>
<key>KeepAlive</key><dict><key>SuccessfulExit</key><false/></dict>
<key>ThrottleInterval</key><integer>20</integer>
<key>ProcessType</key><string>Interactive</string>
<key>StandardOutPath</key><string>$R/catatan.txt</string>
<key>StandardErrorPath</key><string>$R/catatan.txt</string>
</dict></plist>
PLIST
  henti
  : > "$R/catatan.txt"
  for _ in 1 2 3 4 5; do launchctl bootstrap "gui/$(id -u)" "$AGEN" 2>/dev/null && break; sleep 2; done
  for i in $(seq 1 40); do curl -fs -H "Origin: $ASAL" "$ALAMAT/status" >/dev/null 2>&1 && break; [ "$i" = 40 ] && { tail -5 "$R/catatan.txt" >&2; gagal "Narator belum mau menyala. Kirim tulisan di atas ke Claude."; }; sleep 1; done

  bilang "3/3  Mengunduh suara VoxCPM2 (2 sampai 3 GB, sekali saja)"
  curl -fs -X POST -H "Origin: $ASAL" -d '{}' "$ALAMAT/siap" >/dev/null
  while :; do
    S="$(curl -fs -H "Origin: $ASAL" "$ALAMAT/status" || true)"
    T="$(printf '%s' "$S" | sed -n 's/.*"tahap": "\([a-z]*\)".*/\1/p')"
    P="$(printf '%s' "$S" | sed -n 's/.*"persen": \([0-9.]*\).*/\1/p')"
    case "$T" in
      siap) printf '\r%-40s\n' "Selesai diunduh."; break ;;
      gagal) gagal "Unduhan gagal: $(printf '%s' "$S" | sed -n 's/.*"galat": "\(.*\)"}.*/\1/p'). Jalankan perintahnya lagi, yang sudah masuk tidak diulang." ;;
      unduh) printf '\r%-40s' "Terunduh $(awk -v p="${P:-0}" 'BEGIN{printf "%d", p*100}')%" ;;
      *) printf '\r%-40s' "Memuat model..." ;;
    esac
    sleep 2
  done

  bilang "Mencoba suaranya"
  C='{"ciri":"'"$(grep -o "CIRI_FILM = \"[^\"]*" "$R/narator.py" | cut -d'"' -f2)"'","benih":1}'
  if curl -fs -X POST -H "Origin: $ASAL" -d "$C" "$ALAMAT/contoh" -o "$R/contoh.wav"; then afplay "$R/contoh.wav" || true; fi
  bilang "Selesai. Buka Klip by YMD di Chrome, lalu tekan Sambungkan."
}
utama "$@"
