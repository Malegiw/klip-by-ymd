/* Klip by YMD: mode di luar Claude (GitHub Pages atau lokal).
   Kunci API disimpan di browser pemakai dan masing-masing hanya dikirim ke layanannya: api.anthropic.com, api.elevenlabs.io, atau api.pexels.com. */
export const IN_CLAUDE = !!(window.claude && typeof window.claude.use === 'function');
const nm = k => 'klip.kunci.' + k;
export const Kunci = {
  get(k) { try { return localStorage.getItem(nm(k)) || sessionStorage.getItem(nm(k)) || ''; } catch { return ''; } },
  set(k, v, ingat = true) { try { localStorage.removeItem(nm(k)); sessionStorage.removeItem(nm(k)); if (v) (ingat ? localStorage : sessionStorage).setItem(nm(k), v.trim()); } catch {} }
};

/* kesalahan dari kunci API pemakai: layar pembuatan menawarkan Atur kunci dan Lanjut tanpa Claude */
const salah = m => Object.assign(new Error(m), { kunci: true });

/* pengganti claude.use('sample'): bentuk panggilan dan jawabannya sama */
export function apiSample() {
  if (!Kunci.get('claude')) return null;
  return async (prompt, { model, onText, signal } = {}) => {
    let r; try { r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-api-key': Kunci.get('claude'), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model, max_tokens: 24000, stream: true, messages: [{ role: 'user', content: prompt }] }) }); } catch (e) { if (signal?.aborted) throw { code: 'cancelled' }; throw salah('Tidak bisa menghubungi API Claude. Cek koneksi internet.'); }
    if (!r.ok) { let m = ''; try { m = (await r.json()).error?.message || ''; } catch {} if (r.status === 401 || r.status === 403) throw salah('Kunci API Claude ditolak. Cek lagi kuncinya.'); if (/credit|balance|billing/i.test(m)) throw salah('Saldo API Claude habis. Isi ulang di console.anthropic.com.'); if (r.status === 429) throw { code: 'rate_limited' }; if (r.status === 404) throw salah('Model ini belum tersedia untuk kunci API-mu. Pilih model lain.'); throw salah(r.status >= 500 ? 'Server Claude sedang sibuk. Coba lagi sebentar.' : m || 'Permintaan ke Claude gagal.'); }
    const rd = r.body.getReader(), td = new TextDecoder(); let buf = '', text = '';
    for (;;) { let q; try { q = await rd.read(); } catch (e) { if (signal?.aborted) throw { code: 'cancelled' }; throw salah('Koneksi ke Claude terputus. Coba lagi.'); } if (q.done) break; buf += td.decode(q.value, { stream: true }); let i; while ((i = buf.indexOf('\n\n')) >= 0) { const ev = buf.slice(0, i); buf = buf.slice(i + 2); const d = ev.split('\n').find(l => l.startsWith('data:')); if (!d) continue; let j; try { j = JSON.parse(d.slice(5)); } catch { continue; } if (j.type === 'content_block_delta' && j.delta?.text) { text += j.delta.text; onText?.({ text, delta: j.delta.text }); } else if (j.type === 'error') throw salah('Server Claude sedang sibuk. Coba lagi sebentar.'); } }
    return { text, modelApplied: model };
  };
}

/* ElevenLabs: daftar suara, lalu narasi beserta waktu tiap huruf */
const EL = 'https://api.elevenlabs.io';
async function el(path, o = {}) {
  let r; try { r = await fetch(EL + path, { ...o, headers: { 'xi-api-key': Kunci.get('eleven'), ...(o.body ? { 'content-type': 'application/json' } : {}) } }); } catch { throw new Error('Tidak bisa menghubungi ElevenLabs. Cek koneksi internet.'); }
  if (r.ok) return o.blob ? r.blob() : r.json(); let m = '', c = ''; try { const d = (await r.json()).detail; m = d?.message || (typeof d === 'string' ? d : ''); c = d?.status || d?.code || ''; } catch {}
  if (/quota|credit/i.test(c + m)) throw Object.assign(new Error('Kredit ElevenLabs tidak cukup untuk naskah ini.'), { habis: true }); if (/permission/i.test(c + m) && o.blob) throw new Error('Kunci ElevenLabs belum boleh membuat musik. Aktifkan izin Music Generation pada kuncinya.'); if (r.status === 402 || /paid|subscription|upgrade|plan_required/i.test(c + m)) throw Object.assign(new Error('Paket ElevenLabs-mu belum mencakup permintaan ini.'), { habis: true }); if (/permission/i.test(c + m)) throw new Error('Kunci ElevenLabs belum punya izin. Aktifkan Text to Speech dan Voices (Read) pada kuncinya.'); if (r.status === 401) throw new Error('Kunci ElevenLabs ditolak. Cek lagi kuncinya.'); if (r.status === 429) throw new Error('ElevenLabs sedang ramai. Coba lagi sebentar.'); throw new Error(m || 'ElevenLabs menolak permintaan ini.');
}
let voicesP; export const suara = () => voicesP ||= el('/v2/voices?page_size=100&include_total_count=false').then(j => (j.voices || []).map(v => ({ id: v.voice_id, name: v.name, lang: v.labels?.language || '', milik: /^(cloned|generated)$/.test(v.category || '') || (v.category === 'professional' && v.is_owner === true), dibuat: v.created_at_unix || 0, contoh: /^https:\/\/(storage\.googleapis\.com|[\w.-]+\.elevenlabs\.io)\//.test(v.preview_url || '') ? v.preview_url : '' })).sort((a, b) => b.milik - a.milik || (a.milik ? b.dibuat - a.dibuat : 0))).catch(e => { voicesP = null; throw e; });
export const lupaSuara = () => { voicesP = null; };
/* konteks = { sebelum, sesudah }: kalimat di sekitarnya, supaya nada satu adegan yang dibuat ulang tetap menyambung */
export async function narasi(text, voice, konteks = {}) {
  const j = await el(`/v1/text-to-speech/${encodeURIComponent(voice)}/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', ...(konteks.sebelum ? { previous_text: konteks.sebelum } : {}), ...(konteks.sesudah ? { next_text: konteks.sesudah } : {}) }) });
  const bin = atob(j.audio_base64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return { file: new File([u], 'narasi-elevenlabs.mp3', { type: 'audio/mpeg' }), words: kataDari(j.alignment || j.normalized_alignment) };
}
/* waktu per huruf menjadi waktu per kata */
export function kataDari(a) { if (!a?.characters) return []; const W = []; let c = null; a.characters.forEach((ch, i) => { if (/\s/.test(ch)) { c = null; return; } const s = a.character_start_times_seconds[i], e = a.character_end_times_seconds[i]; if (!c) W.push(c = { w: '', a: s, b: e }); c.w += ch; c.b = e; }); return W; }
/* musik instrumental menurut rencana bagian: [{ nama, detik, gaya: [...] }] */
export async function musik(bagian) {
  const chunks = bagian.map(b => ({ text: `[${b.nama}]`, duration_ms: Math.round(b.detik * 1000), positive_styles: b.gaya, negative_styles: ['vocals', 'singing', 'lyrics', 'spoken word', 'harsh noise'], context_adherence: 'high' }));
  const b = await el('/v1/music', { method: 'POST', blob: true, body: JSON.stringify({ model_id: 'music_v2_5', composition_plan: { chunks } }) }); return new File([b], 'musik-elevenlabs.mp3', { type: b.type || 'audio/mpeg' });
}
