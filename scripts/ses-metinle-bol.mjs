// Toplu Gemini kayıtlarını METNE göre böler (v617). Çok cümleli satırlarda sessizliğe bakan bölme (an-ses-gemini.mjs bol) cümle içi durağı
// satır sonu sanıyordu. Burada: ham wav → sessizliklerden parçalar → her parçanın sözü yazdırılır → DP ile parçalar satırlara dağıtılır.
//   node scripts/ses-metinle-bol.mjs [satır-öneki…]     (_ses-ornek/ham/cumle-*.wav + .json; TTS kotası harcamaz)   sonra: node scripts/ses-denetle.mjs <önek>
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync, spawnSync } from 'child_process';
const KEY = (process.env.GEMINI_API_KEY || fs.readFileSync(path.join(os.homedir(), '.dagsk-gemini-key'), 'utf8')).trim(), MODELLER = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.1-flash-lite-preview').split(','); // günlük kotası dolan model listeden düşer
const H = '_ses-ornek/ham', TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sesbol-')), on = process.argv.slice(2);
const SAYI = ['', 'bir', 'iki', 'üç', 'dört', 'beş']; // yazıya çevirirken '3' ile 'üç' aynı sayılır
const sade = (s) => String(s || '').toLocaleLowerCase('tr-TR').replace(/\b[1-5]\b/g, (x) => SAYI[x]).replace(/[^\p{L}\p{N}]/gu, '');
const uzak = (a, b) => { let o = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const y = [i]; for (let j = 1; j <= b.length; j++) y[j] = Math.min(o[j] + 1, y[j - 1] + 1, o[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); o = y; } return o[b.length]; };
function parcalar(wav) {
  const t = spawnSync('ffmpeg', ['-hide_banner', '-i', wav, '-af', 'silencedetect=noise=' + (process.env.SES_ESIK || '-38dB:d=0.28'), '-f', 'null', '-'], { encoding: 'utf8' }).stderr, sure = (/Duration: (\d+):(\d+):([\d.]+)/.exec(t) || []).slice(1).reduce((s, x, i) => s + x * [3600, 60, 1][i], 0), l = []; let bas = 0;
  for (const m of t.matchAll(/silence_(start|end): (-?[\d.]+)/g)) { if (m[1] === 'start') { if (+m[2] - bas > 0.12) l.push([bas, +m[2]]); bas = null; } else bas = +m[2]; } if (bas != null && sure - bas > 0.12) l.push([bas, sure]); return { l, sure };
}
// Her parça AYRI istek: birlikte gönderilince model sırayı kaydırıyor.
let _sira = 0; // istekler modeller arasında sırayla dağılır: dakikalık sınır model başına (v655)
async function birYaz(f) {
  const parts = [{ text: 'Bu kısa ses parçasında söylenen Türkçe sözü kelimesi kelimesine yaz. Yalnızca sözü yaz. Söz yoksa yalnızca - yaz.' }, { inlineData: { mimeType: 'audio/mp3', data: fs.readFileSync(f).toString('base64') } }];
  for (let d = 0; ; d++) {
    const M = MODELLER[_sira++ % MODELLER.length], r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${M}:generateContent`, { signal: AbortSignal.timeout(20000), method: 'POST', headers: { 'x-goog-api-key': KEY, 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0 } }) }).catch((e) => ({ ok: false, status: 503, json: async () => ({ hata: e.message }) })), j = await r.json();
    if (r.ok) return ((j.candidates || [])[0]?.content?.parts || []).map((x) => x.text || '').join('').trim();
    if (r.status === 429 && /PerDay/.test(JSON.stringify(j)) && MODELLER.length > 1) { const k = MODELLER.indexOf(M); if (k >= 0) MODELLER.splice(k, 1); d--; continue; }
    if (d >= 6 || ![404, 429, 500, 503].includes(r.status)) throw new Error(r.status + ' ' + JSON.stringify(j).slice(0, 200));
    await new Promise((c) => setTimeout(c, 5000 * (d + 1)));
  }
}
// v655: SES_YEREL=<@huggingface/transformers kurulu klasör> → dinleme bu bilgisayarda (whisper-small), kota harcamaz, ses dışarı gitmez
let _yerel = null; if (process.env.SES_YEREL) { const { createRequire } = await import('module'), { pathToFileURL } = await import('url'), T = await import(pathToFileURL(createRequire(path.join(process.env.SES_YEREL, 'x.js')).resolve('@huggingface/transformers')).href), asr = await (T.pipeline || T.default.pipeline)('automatic-speech-recognition', 'onnx-community/whisper-small', { dtype: 'q8' }); _yerel = async (d) => { const r = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', d, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], { maxBuffer: 1e9 }); return (await asr(new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.length)), { language: 'turkish', task: 'transcribe' })).text.trim(); }; }
async function yazdir(ds) { if (_yerel) { const y = []; for (const d of ds) y.push(await _yerel(d)); return y; } const y = []; let n = 0; await Promise.all([0, 1, 2, 3].map(async () => { while (n < ds.length) { const i = n++; y[i] = await birYaz(ds[i]); } })); return y; }
// v655: AN_CUMLE sözü sonradan yenilendiyse arşivdeki eski kayıt yeni dosya adına yazılmasın
const GUNCEL = new Map(); for (const [t, kl] of Object.entries(JSON.parse(fs.readFileSync('public/dagsk-km-an.js', 'utf8').match(/\/\*AN_CUMLE\*\/const AN_CUMLE = ([\s\S]*?)\/\*AN_CUMLE_SON\*\//)[1]))) kl.forEach((h, k) => h.forEach((m, j) => GUNCEL.set(`public/ses/an/${t}-${k}-${j}.mp3`, m)));
for (const f of fs.readdirSync(H).filter((x) => /^cumle-.*\.json$/.test(x)).sort()) {
  const sat = JSON.parse(fs.readFileSync(path.join(H, f), 'utf8')); if (!sat.some((x) => on.some((o) => path.basename(x.dosya).startsWith(o)))) continue; if (sat.every((x) => fs.existsSync(x.dosya))) continue;
  if (sat.some((x) => GUNCEL.has(x.dosya) && GUNCEL.get(x.dosya) !== x.metin)) { console.log('– atlandı (söz sonradan değişmiş, eski kayıt):', f); continue; }
  const wav = path.join(H, f.replace('.json', '.wav')), { l, sure } = parcalar(wav), ds = l.map(([a, b], i) => { const d = path.join(TMP, i + '.mp3'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(Math.max(0, a - 0.12)), '-to', String(b + 0.12), '-i', wav, '-b:a', '64k', d]); return d; });
  let soz = []; try { soz = await yazdir(ds); } catch (e) { console.log('✗', f, e.message); continue; }
  // DP: i. satır = [p, q) parçaları; toplam yazım uzaklığı en az
  const S = soz.map(sade), M = sat.map((x) => sade(x.metin)), n = M.length, m = S.length, INF = 1e9, d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(INF)), g = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(-1)); d[0][0] = 0;
  for (let i = 1; i <= n; i++) for (let q = i; q <= m; q++) for (let p = Math.max(i - 1, q - (i === 1 ? 16 : 7)); p < q; p++) { if (d[i - 1][p] >= INF) continue; const v = d[i - 1][p] + uzak(M[i - 1], S.slice(p, q).join('')); if (v < d[i][q]) { d[i][q] = v; g[i][q] = p; } }
  if (d[n][m] >= INF) { console.log('✗', f, 'eşlenemedi', m, 'parça', n, 'satır'); continue; }
  const sn = [m]; for (let i = n, q = m; i > 0; i--) { q = g[i][q]; sn.unshift(q); }
  let ok = 0; sat.forEach((x, i) => {
    const a = l[sn[i]], b = l[sn[i + 1] - 1], fark = uzak(M[i], S.slice(sn[i], sn[i + 1]).join('')) / M[i].length; if (fark > (M[i].length < 5 ? 0.5 : 0.3)) { console.log(`  ? ${path.basename(x.dosya)} fark ${fark.toFixed(2)} duyulan: ${soz.slice(sn[i], sn[i + 1]).join(' | ')}`); return; }
    const on2 = sn[i] ? l[sn[i] - 1][1] : 0, ar = sn[i + 1] < m ? l[sn[i + 1]][0] : sure, bas = Math.max((on2 + a[0]) / 2, a[0] - 0.2, 0), son = Math.min((b[1] + ar) / 2, b[1] + 0.3); // komşu cümleye taşmadan nefes payı
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-ss', bas.toFixed(3), '-to', son.toFixed(3), '-af', 'afade=t=in:d=0.02', '-ac', '1', '-ar', '44100', '-b:a', '64k', x.dosya]); ok++;
  });
  console.log(`✓ ${f}: ${ok}/${n} satır (${m} parça)`);
}
fs.rmSync(TMP, { recursive: true, force: true });
// var.json: kaydı olan cümleler
const D = 'public/ses/an', v = {}; for (const f of fs.readdirSync(D)) { const q = /^(\w+)-(\d)-(\d+)\.mp3$/.exec(f); if (q) (v[q[1]] = v[q[1]] || [[], [], []])[+q[2]].push(+q[3]); } Object.values(v).forEach((k) => k.forEach((x) => x.sort((a, b) => a - b))); fs.writeFileSync(D + '/var.json', JSON.stringify(v));
