/* Hanya untuk situs GitHub Pages: app bisa dipasang ke Home Screen dan dibuka tanpa internet. */
if ('serviceWorker' in navigator) {
  const lama = !!navigator.serviceWorker.controller; let sekali = false;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  /* versi baru: muat ulang hanya di halaman depan, supaya pekerjaan yang terbuka tidak hilang */
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!lama || sekali) return; const k = window.__klip; if (document.getElementById('home').hidden || k?.building || k?.F?.words || k?.F?.file || document.getElementById('dlg').open) return; sekali = true; location.reload(); });
}
navigator.storage?.persist?.().catch(() => {});
/* petunjuk pasang di iPhone dan iPad, sekali saja */
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
let tutup = false; try { tutup = !!localStorage.getItem('klip.pasang'); } catch {}
if (ios && !app && !tutup) {
  const p = document.createElement('div'); p.id = 'pasang'; p.className = 'row'; p.style.cssText = 'padding:10px 12px;border-radius:10px;background:var(--pan);border:1px solid var(--line);gap:10px';
  const t = document.createElement('p'); t.className = 'sm grow'; t.textContent = 'Jadikan app: tekan Bagikan di Safari, lalu Tambah ke Layar Utama.';
  const b = document.createElement('button'); b.className = 'b'; b.textContent = 'Oke'; b.onclick = () => { p.remove(); try { localStorage.setItem('klip.pasang', '1'); } catch {} };
  p.append(t, b); document.querySelector('#home > .top').after(p);
}
