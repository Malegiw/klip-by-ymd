/* Klip by YMD: transkripsi (Whisper base) dan pemotongan orang (MediaPipe selfie), semuanya di perangkat. */
const BASE = new URL('.', self.location.href).href;
let ort, seg, asr, tf;

async function getOrt() {
  if (!ort) {
    ort = await import('./lib/ort.wasm.min.mjs');
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.wasmPaths = { mjs: BASE + 'lib/ort-wasm-simd-threaded.mjs', wasm: BASE + 'lib/ort-wasm-simd-threaded.wasm' };
  }
  return ort;
}

/* Unduh dengan kemajuan nyata, simpan di Cache Storage kalau diizinkan. */
const SIZES = { 'model/enc.onnx': 23200850, 'model/dec0.bin': 27000000, 'model/dec1.bin': 26707539 };
const TOTAL = Object.values(SIZES).reduce((a, b) => a + b, 0);
let got = 0;
async function grab(path) {
  let cache = null;
  try { cache = await caches.open('klip-model-1'); const hit = await cache.match(BASE + path); if (hit) { got += SIZES[path] || 0; tick(); return new Uint8Array(await hit.arrayBuffer()); } } catch { cache = null; }
  const r = await fetch(BASE + path);
  if (!r.ok) throw new Error('Model suara tidak bisa dimuat di tampilan ini (' + r.status + '). Tempel transkripnya sebagai gantinya.');
  const out = new Uint8Array(SIZES[path]); let n = 0; const rd = r.body.getReader();
  for (;;) { const { done, value } = await rd.read(); if (done) break; out.set(value, n); n += value.length; got += value.length; tick(); }
  try { cache && await cache.put(BASE + path, new Response(out.slice(0, n))); } catch {}
  return out;
}
let lastTick = 0;
function tick() { const now = Date.now(); if (now - lastTick > 120 || got >= TOTAL) { lastTick = now; postMessage({ type: 'load', got, total: TOTAL }); } }

async function getAsr() {
  if (asr) return asr;
  await getOrt();
  tf = await import('./lib/transformers.web.min.js');
  const { env, WhisperForConditionalGeneration, WhisperTokenizer, WhisperProcessor, AutomaticSpeechRecognitionPipeline } = tf;
  env.backends.onnx.wasm.numThreads = 1;
  env.backends.onnx.wasm.wasmPaths = ort.env.wasm.wasmPaths;
  env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = './'; // relatif: jalur mutlak dilewati pemeriksa berkas pustaka
  env.useBrowserCache = false; env.useCustomCache = true;
  got = 0;
  // diunduh lebih dulu supaya kegagalan jaringan terbaca jelas
  let enc = await grab('model/enc.onnx'), d0 = await grab('model/dec0.bin'), d1 = await grab('model/dec1.bin'), dec = new Uint8Array(d0.length + d1.length); dec.set(d0); dec.set(d1, d0.length); d0 = d1 = null;
  env.customCache = {
    async match(u) { u = String(u && u.url || u); if (/encoder_model.*\.onnx$/.test(u)) return new Response(enc); if (/decoder_model_merged.*\.onnx$/.test(u)) return new Response(dec); return undefined; },
    async put() {}
  };
  const [tokenizer, processor, model] = await Promise.all([
    WhisperTokenizer.from_pretrained('model'), WhisperProcessor.from_pretrained('model'),
    WhisperForConditionalGeneration.from_pretrained('model', { device: 'wasm', dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' } })
  ]);
  enc = dec = null;
  asr = new AutomaticSpeechRecognitionPipeline({ task: 'automatic-speech-recognition', model, tokenizer, processor });
  return asr;
}

/* tebak bahasa dari 28 detik pertama yang berisi ucapan */
async function detect(p, chunk) {
  const { Tensor } = tf, map = p.model.generation_config.lang_to_id; if (!map) return 'id';
  const { input_features } = await p.processor(chunk);
  const out = await p.model({ input_features, decoder_input_ids: new Tensor('int64', BigInt64Array.from([50258n]), [1, 1]) });
  const L = out.logits.data, n = out.logits.dims[2], off = L.length - n; let best = null; for (const [k, i] of Object.entries(map)) if (!best || L[off + i] > best[1]) best = [k, L[off + i]];
  return best[0].replace(/[<|>]/g, '');
}
async function transcribe({ pcm, lang }) {
  const p = await getAsr(); const SR = 16000, words = []; let texts = [];
  const WIN = 28 * SR; let pos = 0, i = 0;
  const env = (a, b) => { let s = 0; for (let k = a; k < b; k += 4) s += pcm[k] * pcm[k]; return s / Math.max(1, (b - a) / 4); };
  while (pos < pcm.length) {
    // potong di jeda paling sepi dalam 6 detik terakhir jendela
    let end = Math.min(pcm.length, pos + WIN);
    if (end < pcm.length) { let best = Infinity, at = end; for (let k = end - 6 * SR; k < end - 1600; k += 800) { const e = env(k, k + 3200); if (e < best) { best = e; at = k + 1600; } } end = at; }
    const chunk = pcm.subarray(pos, end);
    if (env(pos, end) > 1e-7 && chunk.length > SR * .3) {
      if (!lang) { lang = await detect(p, chunk); postMessage({ type: 'lang', lang }); }
      const r = await p(chunk, { language: lang, task: 'transcribe', return_timestamps: 'word', no_repeat_ngram_size: 5, max_new_tokens: Math.min(440, 40 + Math.ceil(chunk.length / SR * 12)) });
      const got = (r.chunks || []).map(c => ({ w: c.text.trim(), a: pos / SR + (c.timestamp[0] ?? 0), b: pos / SR + (c.timestamp[1] ?? c.timestamp[0] ?? 0) })).filter(c => c.w && c.w.length < 32 && !/(.{2,4})\1{3,}/i.test(c.w));
      words.push(...got); texts.push(r.text);
    }
    pos = end; i++;
    postMessage({ type: 'asr', done: Math.min(1, pos / pcm.length), words: words.length, tail: texts.slice(-1)[0] || '' });
  }
  return words;
}

let segBuf; const segSt = new Int32Array(65536 * 2), segSeen = new Uint8Array(65536);
async function segment(buf) {
  await getOrt();
  if (!seg) { seg = await ort.InferenceSession.create(BASE + 'model/seg.onnx', { executionProviders: ['wasm'] }); segBuf = new Float32Array(3 * 65536); }
  const d = new Uint8ClampedArray(buf);
  for (let i = 0, j = 0; i < 65536; i++, j += 4) { segBuf[i] = d[j] / 255; segBuf[i + 65536] = d[j + 1] / 255; segBuf[i + 131072] = d[j + 2] / 255; }
  const o = await seg.run({ [seg.inputNames[0]]: new ort.Tensor('float32', segBuf, [1, 3, 256, 256]) });
  const m = o[seg.outputNames[0]].data, out = new Uint8Array(65536);
  for (let i = 0; i < 65536; i++) { let v = (m[i] - .14) / .40; out[i] = v <= 0 ? 0 : v >= 1 ? 255 : v * 255; }
  // lubang di dalam badan ditutup: yang tidak tersambung ke tepi atas, kiri, atau kanan dianggap bagian orang
  const st = segSt, seen = segSeen.fill(0); let n = 0; const push = i => { if (!seen[i] && out[i] < 110) { seen[i] = 1; st[n++] = i; } };
  for (let x = 0; x < 256; x++) push(x); for (let y = 0; y < 256; y++) { push(y * 256); push(y * 256 + 255); }
  while (n) { const i = st[--n], x = i & 255; if (x) push(i - 1); if (x < 255) push(i + 1); if (i > 255) push(i - 256); if (i < 65280) push(i + 256); }
  let any = 0; for (let i = 0; i < 65536; i++) any += out[i] > 200; if (any > 900) for (let i = 0; i < 65536; i++) if (!seen[i] && out[i] < 255 && out[i] < 110) out[i] = 255;
  return out;
}

self.onmessage = async e => {
  const { id, type, data } = e.data;
  try {
    if (type === 'asr') postMessage({ id, ok: await transcribe(data) });
    if (type === 'seg') { const m = await segment(data); postMessage({ id, ok: m }, [m.buffer]); }
  } catch (err) { postMessage({ id, err: String(err && err.message || err) }); }
};
