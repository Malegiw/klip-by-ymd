/* Penyimpanan: IndexedDB di perangkat (termasuk video), ditambah db artefak untuk isi proyek antarperangkat. */
let D; const req = r => new Promise((a, b) => { r.onsuccess = () => a(r.result); r.onerror = () => b(r.error); });
const open = () => D ||= new Promise((a, b) => { const r = indexedDB.open('klip', 1); r.onupgradeneeded = () => { r.result.createObjectStore('proj'); r.result.createObjectStore('file'); }; r.onsuccess = () => a(r.result); r.onerror = () => b(r.error); });
const tx = async (s, m, f) => { const d = await open(); return req(f(d.transaction(s, m).objectStore(s))); };
export const idb = { get: (s, k) => tx(s, 'readonly', o => o.get(k)), set: (s, k, v) => tx(s, 'readwrite', o => o.put(v, k)), del: (s, k) => tx(s, 'readwrite', o => o.delete(k)), all: s => tx(s, 'readonly', o => o.getAll()) };
export class Store {
  constructor() { this.busy = new Map(); }
  async init() { try { const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); const id = await user?.id?.(); if (db && id) this.col = db.collection('data/users/' + id); } catch {} return !!this.col; }
  async list() {
    let L = []; try { L = await idb.all('proj'); } catch {} const by = new Map(L.map(p => [p.id, p]));
    if (this.col) try { const s = await this.col.get(); for (const d of s.docs) { const p = structuredClone(d.data()); if (p.gone) { const l = by.get(p.id); if (l && l.upd <= p.upd) { by.delete(p.id); idb.del('proj', p.id).catch(() => {}); idb.del('file', p.id).catch(() => {}); } continue; } const l = by.get(p.id); if (p.id && (!l || l.upd < p.upd)) by.set(p.id, p); } } catch {}
    return [...by.values()].filter(p => p.scenes).sort((a, b) => b.upd - a.upd);
  }
  async save(P) {
    P.upd = Date.now(); const p = structuredClone(P); let ok = false; try { await idb.set('proj', p.id, p); ok = true; } catch {}
    if (this.col) { const c = { ...p }; let s = JSON.stringify(c); if (s.length > 230000) { delete c.units; s = JSON.stringify(c); } if (new Blob([s]).size < 250000) { this.next = c; if (!this.run) { this.run = 1; try { while (this.next) { const n = this.next; this.next = null; await this.col.doc(n.id).set(JSON.parse(JSON.stringify(n))); ok = true; } } catch {} this.run = 0; } else ok = true; } }
    return ok;
  }
  async del(id) { try { await idb.del('proj', id); await idb.del('file', id); for (const k of await tx('file', 'readonly', o => o.getAllKeys())) if (String(k).startsWith(id + ':')) await idb.del('file', k); } catch {} if (this.col) try { await this.col.doc(id).set({ id, gone: true, upd: Date.now() }); } catch {} }
  /* membuang versi suara dan lagu yang sudah tidak dipakai proyek ini */
  async bersih(P) { try { const s = JSON.stringify([P.nar, P.mus]); for (const k of await tx('file', 'readonly', o => o.getAllKeys())) { const q = String(k); if (q.startsWith(P.id + ':') && !s.includes(q.slice(P.id.length + 1))) await idb.del('file', k); } } catch {} }
  file(id) { return idb.get('file', id).catch(() => null); }
  async putFile(id, f) { try { await idb.set('file', id, f); return true; } catch { return false; } }
}
