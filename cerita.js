/* Memilih visual yang menceritakan kalimatnya, bukan sekadar memuat katanya.
   Angka di sini nomor halaman Wikimedia Commons yang sudah dilihat satu per satu; lisensinya tetap diperiksa lagi saat diambil. */
const MARVEL = [
  [/\b(deadpool|wolverine|logan)\b/, [151402404, 41412118, 33404098, 49528455], 'Deadpool & Wolverine'],
  [/\bspider-?man\b|\bpeter parker\b/, [41112874, 41112800, 41471581, 140609538], 'Spider-Man'],
  [/\bmagneto\b/, [53281172, 144284970], 'Magneto'],
  [/\b(doctor doom|dr\.? doom|von doom|doom)\b/, [85771084, 98916614, 202798962, 98916611, 98916613, 85771087], 'Doctor Doom'],
  [/\bloki\b/, [41228410, 41553276, 45520126, 45520088], 'Loki'],
  [/\b(steve rogers|captain america|steve)\b/, [17083840, 45520200], 'Steve Rogers'],
  [/\bthor\b/, [41112817, 33398205], 'Thor'],
  [/\bcyclops\b/, [41076539, 41112849, 20101951], 'Cyclops'],
  [/\bnightcrawler\b/, [28432015, 28431139, 33398616], 'Nightcrawler'],
  [/\bgambit\b/, [42188267, 157136044], 'Gambit'],
  [/\bmystique\b/, [45520014, 22711349], 'Mystique'],
  [/\bbeast\b/, [20101898], 'Beast X-Men'],
  [/\b(x-?men|mutan\w*|mutants?)\b/, [42188414, 33402487, 33836841, 53061788], 'X-Men'],
  [/\b(johnny storm|human torch)\b/, [53281182, 33403750], 'Human Torch'],
  [/\breed richards\b/, [52418271], 'Reed Richards'],
  [/\b(fantastic four|ben grimm)\b/, [52418271, 41722301], 'Fantastic Four'],
  [/\b(black panther|wakanda)\b/, [17084026, 143842894, 143842863], 'Black Panther'],
  [/\b(scott lang|ant-?man)\b/, [42167696, 28914439, 41693039], 'Ant-Man'],
  [/\b(bucky|winter soldier)\b/, [33851538, 72699554], 'Winter Soldier'],
  [/\b(black widow|natasha)\b/, [53054758, 151396984], 'Black Widow'],
  [/\b(tony stark|iron man)\b/, [140174562, 52349465], 'Iron Man'],
  [/\b(avengers|(semua|para) pahlawan)\b/, [41483482, 42188199, 41228382, 28946107], 'Avengers']
];
/* kejadian dan suasana. [pola, kekuatan, video [[nomor, detik mulai]], foto, kata pencarian, kata yang harus ada di hasilnya, 'angkasa' bila hanya berlaku di cerita antarplanet]
   Kekuatan 3 mengalahkan nama tokoh, karena kejadiannya yang diceritakan. */
const DUNIA = '(bumi|planet\\w*|dunia\\w*|semesta\\w*|earths?|worlds?|universes?)', R = s => new RegExp(s.replace(/DUNIA/g, DUNIA));
const KEJADIAN = [
  [R('\\bDUNIA\\b.*\\b(tabrakan|bertabrakan|menabrak|menyatu|collid\\w*|collision)\\b|\\b(tabrakan|bertabrakan|menabrak|collision)\\b.*\\bDUNIA\\b'), 3, [], [8626942, 24212559, 200745936], 'planet collision artist concept', 'collision planet impact'],
  [/\b(lubang hitam|black holes?)\b/, 3, [[150515489, 2], [150557361, 3]], [], 'black hole visualization', 'hole'],
  [R('\\bDUNIA\\b.*\\b(hancur|musnah|lenyap|hilang|runtuh|kiamat|meledak|kehancuran|destroyed|destruction)\\b|\\b(menghancurkan|meruntuhkan|memusnahkan|kehancuran|destroy\\w*)\\b.*\\bDUNIA\\b|\\bsemuanya musnah\\b'), 2.4, [[192540524, 5.5], [12068721, 3]], [24212559, 200745936], 'supernova explosion artist', 'supernova explosion'],
  [/\b(jatuh dari langit|jatuh dari angkasa|meteor\w*|falls? from the sky)\b/, 2.6, [], [181846924, 136317414], 'meteor fireball', 'fireball meteor'],
  [/\b(kapal|pesawat|ship|spaceship|spacecraft|pod)\b/, 2.2, [], [6462840, 113467386, 174023113], 'spacecraft in orbit', 'spacecraft soyuz orbit capsule', 'angkasa'],
  [/\b(roket|rockets?|meluncur|peluncuran|lepas landas|liftoff)\b/, 2, [[187907501, 30]], [], 'rocket launch', 'launch rocket liftoff'],
  [/\b(laboratorium|laboratory|eksperimen|percobaan)\b/, 2.6, [], [50272842, 19879729], 'physics laboratory', 'laboratory lab'],
  [/\b(bom\w*|nuklir|antimateri|meledak\w*|diledakkan|ledakan|bombs?|explosion)\b/, 2, [[63403093, 5]], [83339509], 'explosion', 'explosion blast'],
  [/\b(kehilangan|meninggal|tewas|gugur|wafat|pemakaman|makam|kuburan|berduka|duka|died|grave|funeral|grief)\b/, 1.8, [], [127278904, 201723820, 127638681], 'foggy cemetery', 'cemetery graveyard'],
  [/\b(penuh manusia|penuh orang|kerumunan|penduduk\w*|warga|miliaran orang|jutaan orang|crowds?|population)\b/, 2.2, [], [134190077, 127955714], 'crowd of people', 'crowd'],
  [/\b(ayah\w*|father)\b/, 1.7, [], [74367173, 74356283], 'father and child', 'father child'],
  [/\b(keluarga\w*|istri\w*|anak mereka|putra mereka|anaknya|hidup tenang|family|wife)\b/, 1.7, [], [74356283, 74367173, 97466982], 'family sunset', 'family'],
  [/\b(petir\w*|badai|halilintar|guntur|lightning|thunder\w*)\b/, 2, [], [179795184, 208007, 8338267], 'lightning strike', 'lightning'],
  [/\b(lautan|laut|samudra|ombak|gelombang laut|ocean|waves)\b/, 1.8, [], [95407225, 98949683, 3530986], 'big ocean wave', 'wave ocean sea'],
  [/\b(robot\w*|sentinel|android)\b/, 2, [], [116973111, 146020015, 146020903], 'humanoid robot', 'robot'],
  [/\b(arena|gladiator|petarung|colosseum)\b/, 2, [], [29725942, 171762917], 'roman arena', 'arena colosseum'],
  [/\b(pohon raksasa|pohon dunia|pohon itu|giant tree)\b/, 2.2, [], [39132160, 10534735], 'giant sequoia tree', 'tree sequoia redwood'],
  [/\b(ujung waktu|waktu habis|waktu hampir habis|waktunya hampir habis|kehabisan waktu|jam pasir|hourglass|running out of time)\b/, 1.6, [], [166951823], 'hourglass', 'hourglass'],
  [/\b(kebakaran|terbakar|membakar|dilalap api|kobaran|wildfire|on fire)\b/, 1.8, [], [2909159], 'house fire night', 'fire burning'],
  [/\b(semesta\w*|multisemesta|galaksi|angkasa|bintang-bintang|universes?|multiverse|galax\w+)\b/, 1.4, [[27094159, 6]], [96694813, 18910113, 144766351], 'spiral galaxy', 'galaxy'],
  [/\b(bumi|dunia\w*|planet|earth|worlds?)\b/, 1.2, [[118255058, 220], [109749291, 53], [187785488, 12]], [], 'Earth from space', 'earth', 'angkasa'],
  [/\b(kota|city|cities)\b/, 1, [], [118485363, 22419405], 'city night skyline', 'city skyline night']
];
const rata = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.\- ]+/g, ' ').replace(/[.]+(?= |$)/g, ' ').replace(/\s+/g, ' ').trim();
/* suasana seluruh naskah: menentukan apakah "kapal" berarti kapal laut atau pesawat luar angkasa */
export function suasana(teks, topik = '') { const t = rata(teks), n = (t.match(/\b(bumi|planet\w*|semesta|galaksi|angkasa|multisemesta|earth|planets?|universe|multiverse|galaxy|mars|orbit)\b/g) || []).length; return { angkasa: n >= 2 && !/\b(pelabuhan|pelaut|nakhoda|harbou?r|sailor)\b/.test(t), marvel: topik === 'Marvel' && !/\b(mitologi|nordik|viking|norse)\b/.test(t) }; }
/* semua visual yang mungkin untuk satu kalimat, dari yang paling menceritakan */
export function bacaCerita(teks, S, kunci = '') {
  const t = rata(teks), k = rata(kunci), L = []; if (S.marvel) for (const [r, foto, nama] of MARVEL) if (r.test(t)) L.push({ kuat: 2.5 - L.length * .02 - (foto[0] === 41483482 ? .4 : 0), video: [], foto, tokoh: nama });
  for (const [r, kuat, video, foto, cari, wajib, syarat] of KEJADIAN) if (!(syarat && !S[syarat]) && r.test(t)) L.push({ kuat: kuat + (k && r.test(k) ? .45 : 0), video, foto, cari, wajib: wajib.split(' ') }); return L.sort((a, b) => b.kuat - a.kuat);
}

/* kata pencarian untuk Pinterest: di sana gaya dan suasana lebih dikenal daripada istilah arsip foto */
const GAYA_PIN = { 'planet collision artist concept': 'two planets colliding art', 'black hole visualization': 'black hole space art', 'supernova explosion artist': 'world destroyed apocalypse art', 'meteor fireball': 'falling from the sky meteor art', 'spacecraft in orbit': 'small spaceship escape sci-fi art', 'rocket launch': 'rocket launch aesthetic', 'physics laboratory': 'secret laboratory cinematic', explosion: 'explosion cinematic', 'foggy cemetery': 'grief cinematic dark', 'crowd of people': 'crowded city cinematic', 'father and child': 'father and child silhouette', 'family sunset': 'family silhouette sunset', 'lightning strike': 'lightning storm aesthetic', 'big ocean wave': 'giant ocean wave art', 'humanoid robot': 'giant robot army sci-fi art', 'roman arena': 'gladiator arena cinematic', 'giant sequoia tree': 'giant world tree fantasy art', hourglass: 'running out of time hourglass art', 'house fire night': 'burning city cinematic', 'spiral galaxy': 'multiverse galaxy art', 'Earth from space': 'planet earth from space cinematic', 'city night skyline': 'city night cinematic' };
/* suasana kalimat, supaya hasilnya bukan sekadar potret tokohnya */
const AKSI = [[/\b(musuh\w*|penjahat\w*|villain)\b/, 'villain'], [/\b(bertarung|pertarungan|menyerbu|perang\w*|bertempur|melawan|fight\w*|battle)\b/, 'battle'], [/\b(berkumpul|bersatu|bersama-sama|assemble)\b/, 'team assemble'], [/\b(meriam\w*|senjata\w*|cannon|weapon)\b/, 'giant sci-fi cannon'], [/\b(harapan|hope)\b/, 'hope light rays'], [/\b(panggilan darurat|sinyal|distress)\b/, 'distress signal'], [/\b(pelukan|memeluk|bertemu lagi|reunion)\b/, 'reunion hug'], [/\b(air mata|menangis|tears|crying)\b/, 'crying'], [/\b(memaafkan|dendam|marah|murka|angry|revenge)\b/, 'angry close up'], [/\b(rencana\w*|merancang|plan)\b/, 'secret plan hologram'], [/\b(berangkat|pergi|menuju|portal)\b/, 'walking into portal'], [/\b(terlambat|kalah|gugur|tewas|meninggal|defeat\w*)\b/, 'sad dramatic'], [/\b(jenius|ilmuwan|genius|scientist)\b/, 'scientist genius'], [/\b(bantuan|menolong|help)\b/, 'dramatic close up'], [/\b(menang|berhasil|selamat|victory)\b/, 'victory']];
/* sebelum: tokoh terakhir yang disebut di kalimat sebelumnya, untuk kalimat yang hanya berkata "dia" atau "mereka" */
export function kataPin(teks, S, { judul = '', kunci = '', nama = [], benda = [], sebelum = '' } = {}) {
  const t = rata(teks), j = judul.replace(/[^\p{L}\p{N}\- ]+/gu, ' ').replace(/\s+/g, ' ').trim(), C = bacaCerita(teks, S, kunci), aksi = AKSI.find(([r]) => r.test(t))?.[1] || '', dgn = n => !j ? n : rata(j).includes(rata(n)) ? j : `${n} ${j}`, L = [], tokoh = [...C.filter(c => c.tokoh).map(c => c.tokoh), ...nama.filter(n => !C.some(c => c.tokoh && (rata(c.tokoh).includes(rata(n)) || rata(n).includes(rata(c.tokoh).split(' ')[0]))))];
  const kuat = C.filter(c => !c.tokoh && c.kuat > 2.5), lain = C.filter(c => !c.tokoh && c.kuat <= 2.5), pin = c => GAYA_PIN[c.cari] || c.cari; L.push(...kuat.map(pin)); for (const n of tokoh) L.push(...(aksi && n === tokoh[0] ? [`${j && rata(j).includes(rata(n)) ? j : n} ${aksi}`] : []), dgn(n)); if (aksi === 'giant sci-fi cannon') L.unshift('giant sci-fi cannon art'); L.push(...lain.map(pin));
  if (!tokoh.length) { if (!C.length && sebelum) L.push(aksi ? `${sebelum} ${aksi}` : dgn(sebelum)); if (j && aksi) L.push(`${j} ${aksi}`); } if (tokoh[0]) L.push(tokoh[0] + ' comic art'); if (j) L.push(j + ' cinematic'); for (const b of benda) L.push(b + ' cinematic'); return [...new Set(L)].filter(Boolean).slice(0, 5);
}
/* satu pokok pencarian per kalimat, supaya adegan yang membicarakan hal sama dicarikan sekaligus */
export function pokokPin(teks, S, { judul = '', kunci = '', nama = [], sebelum = '' } = {}) {
  const j = judul.replace(/[^\p{L}\p{N}\- ]+/gu, ' ').replace(/\s+/g, ' ').trim(), C = bacaCerita(teks, S, kunci), dgn = n => !j ? n : rata(j).includes(rata(n)) ? j : `${n} ${j}`, t = C.find(c => c.tokoh), e = C.find(c => !c.tokoh), pin = c => GAYA_PIN[c.cari] || c.cari;
  if (e && e.kuat > 2.5 && !(t && e.kuat < 2.9)) return { nama: pin(e), q: pin(e) }; if (t) return { nama: t.tokoh, q: dgn(t.tokoh) }; if (nama[0]) return { nama: nama[0], q: dgn(nama[0]) }; if (/\b(meriam\w*|senjata raksasa)\b/.test(rata(teks))) return { nama: 'giant sci-fi cannon art', q: 'giant sci-fi cannon art' };
  if (e) return { nama: pin(e), q: pin(e) }; if (sebelum) return { nama: sebelum, q: dgn(sebelum) }; return { nama: j || 'cinematic', q: j ? j + ' cinematic' : 'cinematic' };
}
export const tokohDi = (teks, S, nama = []) => bacaCerita(teks, S).find(c => c.tokoh)?.tokoh || nama[0] || '';

/* ---------- naskah berpetunjuk ----------
   Satu baris satu adegan. Di akhir baris boleh ada [foto: kata #nomor], [video: kata #nomor @detik], [gambar: nama], [efek: nama], [teks].
   Kata di antara *bintang* menjadi kata kunci. Petunjuknya tidak diucapkan dan tidak tampil. */
const TANDA = /\[\s*(foto|video|gambar|efek|teks)\s*(?::\s*([^\]]*))?\]/gi;
export const adaPetunjuk = t => { TANDA.lastIndex = 0; return TANDA.test(t); };
export function pecahNaskah(t) {
  return t.replace(/\r/g, '').split('\n').map(b => {
    const minta = {}; const isi = b.replace(TANDA, (_, k, v = '') => { k = k.toLowerCase(); v = v.trim(); if (k === 'teks') minta.teks = 1; else if (k === 'gambar' || k === 'efek') { if (v) minta[k] = v.slice(0, 40); } else { const id = v.match(/(?:#|^)(\d{4,})/), at = v.match(/@\s*(\d+(?:[.,]\d+)?)/), q = v.replace(/#?\d{4,}/, '').replace(/@\s*[\d.,]+/, '').trim().slice(0, 60); if (id || q) minta[k] = { ...(id ? { id: +id[1] } : {}), ...(q ? { q } : {}), ...(at ? { at: +at[1].replace(',', '.') } : {}) }; } return ' '; }).replace(/\s+/g, ' ').trim();
    const kunci = (isi.match(/\*([^*]+)\*/) || [])[1]?.trim() || ''; return { teks: isi.replace(/\*/g, '').trim(), kunci, minta: Object.keys(minta).length ? minta : null };
  }).filter(b => /[\p{L}\p{N}]/u.test(b.teks));
}
