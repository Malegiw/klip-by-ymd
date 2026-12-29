/* Hanya untuk situs GitHub Pages: app bisa dipasang ke Home Screen dan dibuka tanpa internet. */
if ('serviceWorker' in navigator) {
  const lama = !!navigator.serviceWorker.controller; let sekali = false;
  navigator.serviceWorker.register('sw.js').then(r => { const cek = () => r.update().catch(() => {}); setInterval(cek, 6e5); document.addEventListener('visibilitychange', () => document.hidden || cek()); }).catch(() => {});
  /* versi baru: di halaman depan langsung dimuat, di studio ditawarkan dulu lalu proyeknya dibuka lagi */
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!lama || sekali) return; sekali = true; const k = window.__klip, sibuk = document.getElementById('home').hidden || k?.building || k?.F?.words || k?.F?.file || document.getElementById('dlg').open; if (!sibuk) return location.reload();
    const b = document.createElement('div'); b.id = 'baru'; b.setAttribute('role', 'status'); b.innerHTML = '<span>Versi baru siap dipakai.</span><button type="button">Muat sekarang</button>';
    b.lastChild.onclick = async () => { b.lastChild.disabled = true; try { await k?.simpanKini?.(); if (k?.P?.id && !k.P.sample && !document.getElementById('studio').hidden) sessionStorage.setItem('klip.lanjut', k.P.id); } catch {} location.reload(); }; document.body.append(b);
  });
}
/* versi yang sedang dipakai, di bawah halaman depan */
{ const v = document.querySelector('meta[name=versi]')?.content, d = document.querySelector('#home details'); if (v && d) { const p = document.createElement('p'); p.className = 'sm mut'; p.id = 'versi'; p.textContent = 'Versi ' + v; d.after(p); } }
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
