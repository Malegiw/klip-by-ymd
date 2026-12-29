/* Memilih visual yang menceritakan kalimatnya, bukan sekadar memuat katanya.
   Angka di sini nomor halaman Wikimedia Commons yang sudah dilihat satu per satu; lisensinya tetap diperiksa lagi saat diambil. */
const MARVEL = [
  [/\b(deadpool|wolverine|logan)\b/, [151402404, 41412118, 33404098, 49528455], 'Deadpool & Wolverine'],
  [/\bspider-?man\b|\bpeter parker\b/, [41112874, 41112800, 41471581, 140609538], 'Spider-Man'],
  [/\bmagneto\b/, [53281172, 144284970], 'Magneto'],
  [/\b(doctor doom|dr\.? doom|von doom|doom|victor)\b/, [85771084, 98916614, 202798962, 98916611, 98916613, 85771087], 'Doctor Doom'],
  [/\bloki\b/, [41228410, 41553276, 45520126, 45520088], 'Loki'],
  [/\b(steve rogers|captain america|steve)\b/, [17083840, 45520200, 177033896, 42359556], 'Steve Rogers'],
  [/\bthor\b/, [41112817, 20099910, 17081192, 33398205, 33851515], 'Thor'],
  [/\bcyclops\b/, [41076539, 41112849, 20101951], 'Cyclops'],
  [/\bnightcrawler\b/, [28432015, 28431139, 33398616], 'Nightcrawler'],
  [/\bgambit\b/, [42188267, 157136044], 'Gambit'],
  [/\bmystique\b/, [45520014, 22711349], 'Mystique'],
  [/\bbeast\b/, [20101898], 'Beast X-Men'],
  [/\b(x-?men|mutan\w*|mutants?)\b/, [42188414, 33402487, 33836841, 53061788], 'X-Men'],
  [/\b(johnny storm|human torch)\b/, [53281182, 33403750], 'Human Torch'],
  [/\breed( richards)?\b/, [41483437, 41483449, 41483444, 203266479], 'Reed Richards'],
  [/\b(sue storm|sue|invisible woman)\b/, [22712581, 52418257], 'Sue Storm'],
  [/\bnamor\b/, [106209401, 33837406], 'Namor'],
  [/\b(fantastic four|ben grimm)\b/, [52418271, 41722301], 'Fantastic Four'],
  [/\b(black panther|wakanda)\b/, [17084026, 143842894, 143842863], 'Black Panther'],
  [/\b(scott lang|scott|ant-?man)\b/, [42167696, 28914439, 41693039], 'Ant-Man'],
  [/\b(bucky|winter soldier)\b/, [33851538, 72699554], 'Winter Soldier'],
  [/\b(black widow|natasha)\b/, [53054758, 151396984], 'Black Widow'],
  [/\b(tony stark|tony|iron man)\b/, [140174562, 52349465, 41454023, 52378297], 'Iron Man'],
  [/\b(avengers|(semua|para) pahlawan)\b/, [41483482, 42188199, 41228382, 28946107, 42188201, 41228372], 'Avengers']
];
/* kejadian dan suasana. [pola, kekuatan, video [[nomor, detik mulai]], foto, kata pencarian, kata yang harus ada di hasilnya, 'angkasa' bila hanya berlaku di cerita antarplanet]
   Kekuatan 3 mengalahkan nama tokoh, karena kejadiannya yang diceritakan. */
const DUNIA = '(bumi|planet\\w*|dunia\\w*|semesta\\w*|earths?|worlds?|universes?)', R = s => new RegExp(s.replace(/DUNIA/g, DUNIA));
const KEJADIAN = [
  [R('\\bDUNIA\\b.*\\b(tabrakan|bertabrakan|menabrak|menyatu|collid\\w*|collision)\\b|\\b(tabrakan|bertabrakan|menabrak|collision)\\b.*\\bDUNIA\\b'), 3, [], [8626942, 24212559, 200745936], 'planet collision artist concept', 'collision planet impact'],
  [/\b(lubang hitam|black holes?)\b/, 3, [[150515489, 2], [150557361, 3]], [], 'black hole visualization', 'hole'],
  [R('\\bDUNIA\\b.*\\b(hancur|musnah|lenyap|hilang|runtuh|kiamat|meledak|kehancuran|destroyed|destruction)\\b|\\b(menghancurkan|meruntuhkan|memusnahkan|kehancuran|destroy\\w*)\\b.*\\bDUNIA\\b|\\bsemuanya musnah\\b'), 2.4, [[192540524, 5.5], [12068721, 3]], [24212559, 200745936], 'supernova explosion artist', 'supernova explosion'],
  [/\b(meriam\w*|senjata raksasa|senjatanya|laser|superweapon)\b/, 2.6, [], [71452798, 135124985, 134556903, 139432982, 134018743], 'laser guide star telescope', 'laser', 'angkasa'],
  [R('\\bDUNIA\\b.*\\b(menjauh|mendekat|mengarah|menuju)\\b|\\b(mendorong|menarik|menggeser)\\b.*\\bDUNIA\\b'), 2.5, [], [136488329, 21741231, 137418814, 62429212, 136266267], 'exoplanet artist impression', 'planet', 'angkasa'],
  [/\b(tinggal (dua|satu|tiga)|(dua|tiga) bumi)\b/, 2.3, [], [62429212, 30641584, 136488329, 21741231], 'exoplanet artist impression', 'planet', 'angkasa'],
  [/\b(jatuh dari langit|jatuh dari angkasa|meteor\w*|falls? from the sky)\b/, 2.6, [], [181846924, 136317414], 'meteor fireball', 'fireball meteor'],
  [/\b(kapal|pesawat|ship|spaceship|spacecraft|pod)\b/, 2.2, [], [6462840, 113467386, 174023113, 6343649, 15942935], 'spacecraft in orbit', 'spacecraft soyuz orbit capsule', 'angkasa'],
  [/\b(roket|rockets?|meluncur|peluncuran|lepas landas|liftoff)\b/, 2, [[187907501, 30]], [], 'rocket launch', 'launch rocket liftoff'],
  [/\b(laboratorium|laboratory|eksperimen|percobaan)\b/, 2.6, [], [50272842, 19879729], 'physics laboratory', 'laboratory lab'],
  [/\b(bom\w*|nuklir|antimateri|meledak\w*|diledakkan|ledakan|bombs?|explosion)\b/, 2.65, [[63403093, 5]], [83339509, 93551802, 93551801], 'explosion', 'explosion blast'],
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
  [/\b(bumi|dunia\w*|planet|earth|worlds?)\b/, 1.2, [[118255058, 220], [109749291, 53], [187785488, 12]], [15942935, 21969565, 42268051], 'Earth from space', 'earth', 'angkasa'],
  [/\b(kota|city|cities)\b/, 1, [], [118485363, 22419405], 'city night skyline', 'city skyline night']
];
const rata = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9.\- ]+/g, ' ').replace(/[.]+(?= |$)/g, ' ').replace(/\s+/g, ' ').trim();
/* suasana seluruh naskah: menentukan apakah "kapal" berarti kapal laut atau pesawat luar angkasa */
export function suasana(teks, topik = '') { const t = rata(teks), n = (t.match(/\b(bumi|planet\w*|semesta|galaksi|angkasa|multisemesta|earth|planets?|universe|multiverse|galaxy|mars|orbit)\b/g) || []).length; const marvel = topik === 'Marvel' && !/\b(mitologi|nordik|viking|norse)\b/.test(t), d = (t.match(/\b(dunia\w*|worlds?)\b/g) || []).length; return { angkasa: (n >= 2 || (marvel && n + d >= 3)) && !/\b(pelabuhan|pelaut|nakhoda|harbou?r|sailor)\b/.test(t), marvel }; }
/* semua visual yang mungkin untuk satu kalimat, dari yang paling menceritakan */
export function bacaCerita(teks, S, kunci = '') {
  const t = rata(teks), k = rata(kunci), L = []; if (S.marvel) for (const [r, foto, nama] of MARVEL) if (r.test(t)) L.push({ kuat: 3.7 - L.length * .02 - (foto[0] === 41483482 ? .4 : 0), video: [], foto, tokoh: nama });
  for (const [r, kuat, video, foto, cari, wajib, syarat] of KEJADIAN) if (!(syarat && !S[syarat]) && r.test(t)) L.push({ kuat: kuat + (k && r.test(k) ? .45 : 0), video, foto, cari, wajib: wajib.split(' ') }); return L.sort((a, b) => b.kuat - a.kuat);
}
/* kalimat yang menyambung tokoh sebelumnya: "dia", "mereka", atau akhiran kepunyaan */
const BUKAN = /\b(kali|akhir|sebenar|biasa|rasa|seperti|kelihatan|misal|ha|pu|ta|berta|masalah|tanda|inti|arti|semua|seharus|pertanyaan|jawaban|selanjut|sebelum|sesudah|kira|nanti|setidak|sesungguh|segala|satu-satu|untung|sayang|khusus|umum|pokok|tentu|tampak|terus|kedua|keduanya|ada|baru)nya\b/g;
export const kataGanti = teks => { const t = teks.toLowerCase().replace(BUKAN, ' '); return /\b(dia|ia|beliau|mereka|he|she|they|him|her|his|their)\b|\p{L}{3,}nya(?!\p{L})/u.test(t); };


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
