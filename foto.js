/* Mencari foto berlisensi bebas: Openverse dulu, lalu Wikimedia Commons. Tanpa kunci. Yang dikirim hanya kata pencariannya. */
const LIS = { cc0: 'CC0', pdm: 'domain publik', by: 'CC BY' }, polos = h => { const d = new DOMParser().parseFromString(String(h || ''), 'text/html'); return d.body.textContent.replace(/\s+/g, ' ').trim(); };
const ambil = async (u, sig) => { const r = await fetch(u, { signal: sig }); if (!r.ok) throw Object.assign(new Error('foto'), { kode: r.status }); return r.json(); };
async function openverse(q, hal, sig) {
  const j = await ambil('https://api.openverse.org/v1/images/?' + new URLSearchParams({ q, license: 'cc0,pdm,by', page_size: 20, page: hal, mature: 'false' }), sig);
  return (j.results || []).filter(x => !x.mature && x.thumbnail?.startsWith('https://api.openverse.org/')).map(x => ({ id: 'ov' + x.id, judul: (x.title || 'Tanpa judul').slice(0, 90), oleh: (x.creator || 'tidak diketahui').slice(0, 60), lis: LIS[x.license] + (x.license === 'by' && x.license_version ? ' ' + x.license_version : ''), tautan: /^https?:/.test(x.foreign_landing_url || '') ? x.foreign_landing_url : '', tanda: (x.tags || []).map(t => t.name).join(' ').slice(0, 600), w: x.width || 0, h: x.height || 0, kecil: x.thumbnail, besar: [x.thumbnail + '?full_size=true', x.thumbnail] }));
}
async function commons(q, sig) {
  const j = await ambil('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: q + ' filetype:bitmap', gsrnamespace: 6, gsrlimit: 40, prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: 960, iiextmetadatafilter: 'LicenseShortName|Artist', format: 'json', formatversion: 2, origin: '*' }), sig);
  return (j.query?.pages || []).sort((a, b) => a.index - b.index).map(p => ({ p, i: p.imageinfo?.[0] })).filter(({ i }) => i?.thumburl && /^(cc0|public domain|cc by \d)/i.test(i.extmetadata?.LicenseShortName?.value || '')).map(({ p, i }) => ({ id: 'wm' + p.pageid, judul: p.title.replace(/^File:|\.\w+$/g, '').slice(0, 90), oleh: polos(i.extmetadata?.Artist?.value).slice(0, 60) || 'tidak diketahui', lis: i.extmetadata.LicenseShortName.value.replace(/^public domain$/i, 'domain publik'), tautan: i.descriptionurl || '', tanda: '', w: i.thumbwidth || 0, h: i.thumbheight || 0, kecil: i.thumburl, besar: [i.thumburl] }));
}
export async function cariFoto(q, hal = 1, sig) {
  let L = [], salah = null; try { L = await openverse(q, hal, sig); } catch (e) { if (e.name === 'AbortError') throw e; salah = e; }
  if (hal === 1 && L.length < 8) try { L = [...L, ...await commons(q, sig)]; salah = null; } catch (e) { if (e.name === 'AbortError') throw e; if (!L.length) salah ||= e; }
  if (!L.length && salah) throw new Error(salah.kode === 429 ? 'Pencarian foto sedang dibatasi. Coba lagi sebentar.' : navigator.onLine === false ? 'Pencarian foto butuh internet.' : 'Pencarian foto belum bisa dihubungi. Coba lagi.');
  return L;
}
/* foto dijadikan cetakan berbingkai putih supaya cocok dengan gaya kliping */
export async function ambilFoto(x) {
  let b; for (const u of x.besar) try { const r = await fetch(u); if (r.ok) { b = await createImageBitmap(await r.blob()); break; } } catch {}
  if (!b) throw new Error('Foto ini gagal diunduh. Pilih yang lain.');
  const k = Math.min(1, 860 / Math.max(b.width, b.height)), w = Math.round(b.width * k), h = Math.round(b.height * k), t = Math.round(Math.max(w, h) * .028), c = document.createElement('canvas'); c.tepi = t; c.width = w + t * 2; c.height = h + t * 2; const g = c.getContext('2d'); g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, t, t, w, h); return c;
}
export const kredit = f => `"${f.judul}" oleh ${f.oleh}, ${f.lis}${f.tautan ? ', ' + f.tautan : ''}`;
/* pilih otomatis: judul atau tandanya harus benar-benar memuat kata yang dicari, belum dipakai, dan cukup besar.
   Nama depan yang umum hanya diterima kalau tandanya juga menyebut nama lain dari cerita yang sama. */
const UMUM = new Set('james steve peggy sue scott bob victor peter john david tony sam reed johnny ben charles erik cassie anna mary maria michael robert thomas daniel paul mark george henry jack joe tom alex chris kevin brian lisa sarah emma laura andi budi siti agus dewi ahmad adi rina sri putri rizky dian eko joko wati nur ayu'.split(' '));
const rata = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(), punya = (teks, k) => { const t = rata(teks), q = rata(k), p = q.replace(/ /g, ''); return ` ${t} `.includes(` ${q} `) || t.split(' ').includes(p) || (q.includes(' ') && t.replace(/ /g, '').includes(p)); };
export function pilihFoto(L, wajib, dipakai, konteks = []) {
  let best = null, nb = 0; const K = rata(wajib).split(' ').filter(k => k.length > 1), lain = konteks.filter(k => !punya(wajib, k) && !punya(k, wajib)), ragu = K.length === 1 && UMUM.has(K[0]); L.forEach((x, i) => {
    if (dipakai.has(x.id) || (x.w && Math.min(x.w, x.h) < 320) || (x.w && Math.max(x.w / x.h, x.h / x.w) > 2.4)) return; let v = punya(x.judul, wajib) ? 3 : K.length > 1 && K.every(k => punya(x.judul, k)) ? 2.4 : punya(x.tanda, wajib) ? 1.6 : 0; if (!v) return;
    const cocokCerita = lain.some(k => punya(x.judul + ' ' + x.tanda, k)); if (ragu && !cocokCerita) return; v += (cocokCerita ? 1 : 0) - i * .06; if (v > nb) { nb = v; best = x; }
  }); return best;
}
