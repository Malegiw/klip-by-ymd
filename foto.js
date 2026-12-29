/* Mencari foto berlisensi bebas di Wikimedia Commons, dan Openverse sebagai cadangan pencarian manual karena jatah hariannya kecil.
   Tanpa kunci. Yang dikirim hanya kata pencariannya. */
const LIS = { cc0: 'CC0', pdm: 'domain publik', by: 'CC BY' }, polos = h => { const d = new DOMParser().parseFromString(String(h || ''), 'text/html'); return d.body.textContent.replace(/\s+/g, ' ').trim(); };
const ambil = async (u, sig) => { const r = await fetch(u, { signal: sig }); if (!r.ok) throw Object.assign(new Error('foto'), { kode: r.status }); return r.json(); };
async function openverse(q, hal, sig) {
  const j = await ambil('https://api.openverse.org/v1/images/?' + new URLSearchParams({ q, license: 'cc0,pdm,by', page_size: 20, page: hal, mature: 'false' }), sig);
  return (j.results || []).filter(x => !x.mature && x.thumbnail?.startsWith('https://api.openverse.org/')).map(x => ({ id: 'ov' + x.id, judul: (x.title || 'Tanpa judul').slice(0, 90), oleh: (x.creator || 'tidak diketahui').slice(0, 60), lis: LIS[x.license] + (x.license === 'by' && x.license_version ? ' ' + x.license_version : ''), tautan: /^https?:/.test(x.foreign_landing_url || '') ? x.foreign_landing_url : '', tanda: (x.tags || []).map(t => t.name).join(' ').slice(0, 600), w: x.width || 0, h: x.height || 0, kecil: x.thumbnail, besar: [x.thumbnail + '?full_size=true', x.thumbnail] }));
}
async function commons(q, hal, sig) {
  const j = await ambil('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: q + ' filetype:bitmap haslicense:unrestricted|attribution', gsrnamespace: 6, gsrlimit: 30, gsroffset: (hal - 1) * 30, gsrinfo: 'suggestion', prop: 'imageinfo', ...IIFOTO, format: 'json', formatversion: 2, origin: '*' }), sig);
  const saran = (j.query?.searchinfo?.suggestion || '').replace(/ ?(filetype|haslicense):.*/, '').trim(), L = (j.query?.pages || []).sort((a, b) => a.index - b.index).map(jadiFoto).filter(Boolean); L.saran = saran; return L;
}
/* satu hasil Commons menjadi data foto; yang lisensinya tidak bebas dibuang */
const bebasPakai = l => /^(cc0|public domain|cc by \d)/i.test(l || ''), IIFOTO = { iiprop: 'url|extmetadata|size', iiurlwidth: 1280, iiextmetadatafilter: 'LicenseShortName|Artist|Categories|ImageDescription' };
const data = (p, m) => ({ id: 'wm' + p.pageid, judul: p.title.replace(/^File:|\.\w+$/g, '').slice(0, 90), oleh: polos(m.Artist?.value).slice(0, 60) || 'tidak diketahui', lis: m.LicenseShortName.value.replace(/^public domain$/i, 'domain publik'), tanda: (String(m.Categories?.value || '').replace(/\|/g, ' ') + ' ' + polos(m.ImageDescription?.value)).slice(0, 700) });
function jadiFoto(p) { const i = p.imageinfo?.[0], m = i?.extmetadata || {}, u = i?.thumburl || ''; return /^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(u) && bebasPakai(m.LicenseShortName?.value) ? { ...data(p, m), tautan: i.descriptionurl || '', w: i.width || 0, h: i.height || 0, kecil: u.replace('/1280px-', '/330px-'), besar: [u, u.replace('/1280px-', '/960px-')] } : null; }
function jadiVideo(p) {
  const v = p.videoinfo?.[0], m = v?.extmetadata || {}, u = v?.thumburl || '', D = (v?.derivatives || []).filter(d => /^https:\/\/upload\.wikimedia\.org\//.test(d.src || '')), ambil = r => D.find(d => r.test(d.transcodekey || ''))?.src, L = [...(matchMedia('(pointer:coarse)').matches ? [] : [/^720p\.vp9\.webm/]), /^480p\.vp9\.webm/, /^360p\.vp9\.webm/, /^360p\.mpeg4\.mov/, /^240p\.vp9\.webm/, /^240p\.mpeg4\.mov/, /^480p\.webm/, /^360p\.webm/].map(ambil).filter(Boolean);
  if (!L.length || !bebasPakai(m.LicenseShortName?.value) || !(v.duration >= 1)) return null; return { ...data(p, m), tautan: v.descriptionurl || '', w: v.width || 0, h: v.height || 0, kecil: u, video: [...new Set(L)], dur: v.duration };
}
const VI = { prop: 'videoinfo', viprop: 'url|size|derivatives|extmetadata', viurlwidth: 330, viextmetadatafilter: 'LicenseShortName|Artist|Categories|ImageDescription' }, API = o => 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', ...o });
/* foto dan video pilihan diambil langsung menurut nomor halamannya */
export async function perNomor(foto, video, sig) {
  const M = new Map(), minta = async (ids, opsi, jadi) => { const G = []; for (let i = 0; i < ids.length; i += 40) G.push(ids.slice(i, i + 40)); await Promise.all([0, 1, 2].map(async () => { while (G.length) { const j = await ambil(API({ ...opsi, pageids: G.shift().join('|') }), sig); for (const p of j.query?.pages || []) { const x = jadi(p); if (x) M.set(p.pageid, x); } } })); };
  await Promise.all([minta([...new Set(foto)], { prop: 'imageinfo', ...IIFOTO }, jadiFoto), minta([...new Set(video)], VI, jadiVideo)]); return M;
}
export async function cariVideo(q, hal = 1, sig, topik = '') {
  const cari = async (k, h) => { const j = await ambil(API({ generator: 'search', gsrsearch: k + ' filetype:video haslicense:unrestricted|attribution', gsrnamespace: 6, gsrlimit: 24, gsroffset: (h - 1) * 24, ...VI }), sig); return (j.query?.pages || []).sort((a, b) => a.index - b.index).map(jadiVideo).filter(x => x && x.dur < 3600); };
  try { let L = await cari(q, hal), dekat = ''; if (hal === 1 && L.length < 2) for (const k of lebihLonggar(q, '', topik).slice(0, 4)) { const M = await cari(k, 1); if (M.length > 1) { dekat = k; const id = new Set(L.map(x => x.id)); L = [...L, ...M.filter(x => !id.has(x.id))]; break; } } L.dekat = dekat; return L; }
  catch (e) { if (e.name === 'AbortError') throw e; throw new Error(e.kode === 429 ? 'Pencarian video sedang dibatasi. Coba lagi sebentar.' : navigator.onLine === false ? 'Pencarian video butuh internet.' : 'Pencarian video belum bisa dihubungi. Coba lagi.'); }
}
/* topik yang bisa ditebak dari nama yang disebut, supaya pencarian tidak lari ke arti lain */
const KENAL = [[/\b(avengers?|x-men|deadpool|wolverine|spider-?man|iron man|captain america|magneto|thor|loki|hulk|thanos|wakanda|namor|doctor doom|fantastic four|marvel)\b/i, 'Marvel'], [/\b(batman|superman|joker|wonder woman|aquaman|gotham|harley quinn)\b/i, 'DC Comics'], [/\b(star wars|darth vader|jedi|skywalker)\b/i, 'Star Wars'], [/\b(naruto|luffy|one piece|goku|sailor moon|demon slayer)\b/i, 'cosplay']];
export const tebakTopik = t => KENAL.find(([r]) => r.test(t))?.[1] || '';
/* kata yang dicoba kalau pencarian persisnya kosong: saran ejaan, lalu tiap kata dengan akhiran bebas */
function lebihLonggar(q, saran, topik) { const K = q.split(/\s+/).filter(k => k.length > 3).slice(0, 4), L = []; if (saran && saran !== q) L.push(saran); if (topik && !new RegExp(topik, 'i').test(q)) for (const k of K) L.push(`${k}* ${topik}`); if (K.length > 2) L.push(K.slice(0, 2).join(' ')); for (const k of K) L.push(k + '*'); return [...new Set(L)].slice(0, 6); }
let tunda = 0;
export async function cariFoto(q, hal = 1, sig, manual = false, topik = '') {
  let L = [], salah = null, dekat = ''; const batal = e => { if (e.name === 'AbortError') throw e; }; try { L = await commons(q, hal, sig); } catch (e) { batal(e); salah = e; }
  if (manual && hal === 1 && !salah && L.length < 3) { const id = new Set(L.map(x => x.id)); for (const k of lebihLonggar(q, L.saran, topik || tebakTopik(q))) { let M = []; try { M = await commons(k, 1, sig); } catch (e) { batal(e); break; } M = M.filter(x => !id.has(x.id)); if (M.length > 3) { dekat = k; L = [...L, ...M]; break; } } }
  if (manual && L.length < 8 && Date.now() > tunda) try { L = [...L, ...await openverse(q, hal, sig)]; salah = null; } catch (e) { batal(e); if (e.kode === 429) tunda = Date.now() + 36e5; }
  if (!L.length && salah) throw new Error(salah.kode === 429 ? 'Pencarian foto sedang dibatasi. Coba lagi sebentar.' : navigator.onLine === false ? 'Pencarian foto butuh internet.' : 'Pencarian foto belum bisa dihubungi. Coba lagi.');
  L.dekat = dekat; return L;
}
/* foto dijadikan cetakan berbingkai putih supaya cocok dengan gaya kliping */
export async function ambilFoto(x, maks) {
  let b; for (const u of x.besar) try { const r = await fetch(u); if (r.ok) { b = await createImageBitmap(await r.blob()); break; } } catch {}
  if (!b) throw new Error('Foto ini gagal diunduh. Pilih yang lain.');
  return cetak(b, maks);
}
export function cetak(b, maks = 1280) { const k = Math.min(1, maks / Math.max(b.width, b.height)), w = Math.round(b.width * k), h = Math.round(b.height * k), t = Math.round(Math.max(w, h) * .028), c = document.createElement('canvas'); c.tepi = t; c.width = w + t * 2; c.height = h + t * 2; const g = c.getContext('2d'); g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, t, t, w, h); return c; }
export const kredit = f => `"${f.judul}" oleh ${f.oleh}, ${f.lis}${f.tautan ? ', ' + f.tautan : ''}`;
/* pilih otomatis: judul atau tandanya harus benar-benar memuat kata yang dicari, belum dipakai, dan cukup besar.
   Nama depan umum yang berdiri sendiri dilewati, supaya yang terpasang bukan foto orang lain. */
const UMUM = new Set('james steve peggy sue scott bob victor peter john david tony sam reed johnny ben charles erik cassie anna mary maria michael robert thomas daniel paul mark george henry jack joe tom alex chris kevin brian lisa sarah emma laura andi budi siti agus dewi ahmad adi rina sri putri rizky dian eko joko wati nur ayu'.split(' '));
const rata = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(), punya = (teks, k) => { const t = rata(teks), q = rata(k), p = q.replace(/ /g, ''); return ` ${t} `.includes(` ${q} `) || t.split(' ').includes(p) || (q.includes(' ') && t.replace(/ /g, '').includes(p)); };
export function pilihFoto(L, wajib, dipakai, konteks = [], wajibCerita = false) {
  let best = null, nb = 0; const K = rata(wajib).split(' ').filter(k => k.length > 1), lain = konteks.filter(k => !punya(wajib, k) && !punya(k, wajib)), JELEK = /\b(logo|poster|banner|police|polisi|protest\w*|rally|arrest\w*|funeral|sign|map|toilet|merch\w*)\b/i; if (K.length === 1 && UMUM.has(K[0])) return null; L.forEach((x, i) => {
    if (dipakai.has(x.id) || JELEK.test(x.judul) || (x.w && Math.min(x.w, x.h) < 320) || (x.w && Math.max(x.w / x.h, x.h / x.w) > 2.2)) return; let v = punya(x.judul, wajib) ? 3 : K.length > 1 && K.every(k => punya(x.judul, k)) ? 2.4 : punya(x.tanda, wajib) ? 1.6 : 0; if (!v) return;
    const cocokCerita = lain.some(k => punya(x.judul + ' ' + x.tanda, k)); if (wajibCerita && !cocokCerita) return; const r = x.w ? x.w / x.h : 1; v += (cocokCerita ? 1 : 0) + (r < 1 ? .4 : r > 1.35 ? -.4 : 0) - (/\bvs\b|&|\band\b/i.test(x.judul) ? .6 : 0) - i * .04; if (v > nb) { nb = v; best = x; }
  }); return best;
}
