// Hareketli / Baskın / Sakin seslerini TOPLU üretir (v638): günlük TTS istek kotası az olduğu için tek istekte ~18 satır.
//   node scripts/hareket-ses-toplu.mjs hareket baskin sakin   → _ses-ornek/ham/cumle-<ad>-<n>.wav + .json, sonra scripts/ses-metinle-bol.mjs ile bölünür (metne göre).
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process';
const KEY = (process.env.GEMINI_API_KEY || fs.readFileSync(path.join(os.homedir(), '.dagsk-gemini-key'), 'utf8')).trim(), H = '_ses-ornek/ham'; fs.mkdirSync(H, { recursive: true });
const DOSYA = { hareket: 'public/dagsk-km-hareketli.js', baskin: 'public/dagsk-km-baskin.js', sakin: 'public/dagsk-km-sakin.js', buz: 'public/dagsk-km-buz.js', olta: 'public/dagsk-km-olta.js' }, MODEL = (process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts,gemini-3.8-flash-lite-tts,gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts').split(','), bitik = new Set();
// v642: ek dosyadaki sözler + her oyunun anlatımı (a-), bölümleri (b-), hatırlatmalar (u-), İyi Arkadaş olayları (o-). Önem sırasına göre üretilir.
function hareketEk(SOZ) {
  const w = {}; Function('window', fs.readFileSync('public/dagsk-km-hareketli-ek.js', 'utf8'))(w); Object.keys(w.HR_ANLAT).forEach((id) => w.HR_ANLAT[id].forEach((x, i) => { SOZ[`a-${id}-${i + 1}`] = x[0]; })); w.HR_UYARI.forEach((x, i) => { SOZ[`u-${i + 1}`] = x[0]; }); Object.assign(SOZ, w.HR_SOZ);
  const OY = w.HR_EK({}), ana = fs.readFileSync(DOSYA.hareket, 'utf8'); for (const m of ana.matchAll(/\n        (\w+): \{\r?\n            ad: '[\s\S]*?bolum: (\[\[[\s\S]*?\]\])/g)) if (!OY[m[1]]) OY[m[1]] = { bolum: Function('return ' + m[2])() };
  Object.keys(OY).forEach((id) => OY[id].bolum.forEach((b, i) => { SOZ[`b-${id}-${i + 1}`] = b[0].replace(/[.!?…]*$/, '') + '. ' + b[1]; })); w.HR_OLAY.forEach((x, i) => { SOZ[`o-${i + 1}`] = x[1]; });
  const oncelik = (k) => (/^a-/.test(k) ? 0 : /^u-/.test(k) ? 1 : /^b-/.test(k) ? 3 : /^o-/.test(k) ? 4 : /^r-/.test(k) ? 9 : 2), l = Object.keys(SOZ).sort((a, b) => oncelik(a) - oncelik(b)), o = { ...SOZ }; l.forEach((k) => delete SOZ[k]); l.forEach((k) => { if (!/^r-/.test(k)) SOZ[k] = o[k]; }); // r- (tek cümlelik kural) artık çalınmıyor
}
const TARZ = { sakin: 'Çok sakin, yavaş ve sıcak bir antrenör sesiyle oku. Satırlar arasında iki saniye sus:' };
for (const ad of process.argv.slice(2)) {
  const SOZ = Function('return ' + /\/\*SOZ\*\/([\s\S]*?)\/\*SOZ_SON\*\//.exec(fs.readFileSync(DOSYA[ad], 'utf8'))[1])(), D = 'public/ses/' + ad; if (ad === 'hareket') hareketEk(SOZ); fs.mkdirSync(D, { recursive: true });
  const l = Object.keys(SOZ).filter((k) => !fs.existsSync(path.join(D, k + '.mp3'))); console.log(ad, l.length, 'eksik'); if (process.env.SAY) continue;
  for (let i = 0; i < l.length; i += 18) {
    const p = l.slice(i, i + 18), metin = (TARZ[ad] || 'Neşeli, enerjik bir beden eğitimi öğretmeni gibi oku. Satırlar arasında iki saniye sus:') + '\n\nBaşlıyoruz.\n\n' + p.map((k) => SOZ[k]).join('\n\n'); let ok = false;
    for (const m of MODEL) { if (bitik.has(m)) continue;
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': KEY, 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: metin }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Fenrir' } } } } }) }), j = await r.json(), x = j?.candidates?.[0]?.content?.parts?.find((q) => q.inlineData);
      if (!r.ok || !x) { const s = JSON.stringify(j); console.log('✗', m, r.status, (/"quotaId": ?"([^"]+)/.exec(s) || [])[1] || s.slice(0, 160), (/"retryDelay": ?"([^"]+)/.exec(s) || [])[1] || ''); if (r.status === 429) bitik.add(m); continue; }
      const pcm = path.join(os.tmpdir(), 'hrt.pcm'), ad2 = `cumle-${ad}-${Date.now()}`; fs.writeFileSync(pcm, Buffer.from(x.inlineData.data, 'base64')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', (/rate=(\d+)/.exec(x.inlineData.mimeType || '') || [0, 24000])[1] + '', '-ac', '1', '-i', pcm, '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100', path.join(H, ad2 + '.wav')]);
      fs.writeFileSync(path.join(H, ad2 + '.json'), JSON.stringify([{ metin: 'Başlıyoruz.', dosya: '_ses-ornek/ham/_bas.mp3' }].concat(p.map((k) => ({ metin: SOZ[k], dosya: D + '/' + k + '.mp3' }))))); console.log('✓', m, ad2, p.length); ok = true; break; }
    if (!ok) { console.log('kota bitti, kalan', l.length - i); break; }
  }
}
