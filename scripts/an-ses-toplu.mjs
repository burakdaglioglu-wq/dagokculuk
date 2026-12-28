// AN_CUMLE sözlerini antrenör sohbeti tonunda TOPLU okutur (v655): istek başına ~16 satır, kotası dolan modelden sıradakine geçer.
//   node scripts/an-ses-toplu.mjs [tema…]   → _ses-ornek/ham/cumle-an-*.wav + .json   sonra: node scripts/ses-metinle-bol.mjs <temalar>   sonra: node scripts/ses-denetle.mjs <temalar>
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process';
const KEY = (process.env.GEMINI_API_KEY || fs.readFileSync(path.join(os.homedir(), '.dagsk-gemini-key'), 'utf8')).trim(), H = '_ses-ornek/ham', N = +(process.env.PARTI || 16); fs.mkdirSync(H, { recursive: true });
const MODEL = (process.env.GEMINI_TTS_MODEL || 'gemini-3.8-flash-tts,gemini-3.8-flash-lite-tts,gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts').split(','), bitik = new Set(), tema = process.argv.slice(2);
const C = JSON.parse(fs.readFileSync('public/dagsk-km-an.js', 'utf8').match(/\/\*AN_CUMLE\*\/const AN_CUMLE = ([\s\S]*?)\/\*AN_CUMLE_SON\*\//)[1]), l = [];
for (const [t, kl] of Object.entries(C)) if (!tema.length || tema.includes(t)) kl.forEach((h, k) => h.forEach((m, j) => { const dosya = `public/ses/an/${t}-${k}-${j}.mp3`; if (!fs.existsSync(dosya)) l.push({ dosya, metin: m }); }));
console.log(l.length, 'eksik kayıt'); if (process.env.SAY) process.exit(0);
const TARZ = 'YÖNETMEN NOTU (bunu okuma): Otuzlu yaşlarında, sevilen bir okçuluk antrenörü, salonda yanındaki çocukla gerçekten konuşuyor. Gülümseyerek, sıcak, içten, hafif muzip; bağırma, spiker gibi okuma. Yalnızca METİN altındaki satırları sırayla oku, satırlar arasında iki saniye sus.\n\n#### METİN';
for (let i = 0; i < l.length; i += N) {
  const p = l.slice(i, i + N), metin = TARZ + '\n\nMerhaba arkadaşlar, salona hoş geldiniz.\n\n' + p.map((x) => x.metin).join('\n\n'); let ok = false;
  for (const m of MODEL) { if (bitik.has(m)) continue;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': KEY, 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: metin }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Fenrir' } } } } }) }), j = await r.json(), x = j?.candidates?.[0]?.content?.parts?.find((q) => q.inlineData);
    if (!r.ok || !x) { const s = JSON.stringify(j); console.log('✗', m, r.status, (/"quotaId": ?"([^"]+)/.exec(s) || [])[1] || s.slice(0, 160)); if (r.status === 429 && /PerDay/.test(s)) bitik.add(m); continue; }
    const pcm = path.join(os.tmpdir(), 'antoplu.pcm'), ad = `cumle-an-${Date.now()}`; fs.writeFileSync(pcm, Buffer.from(x.inlineData.data, 'base64'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', (/rate=(\d+)/.exec(x.inlineData.mimeType || '') || [0, 24000])[1] + '', '-ac', '1', '-i', pcm, '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', '44100', path.join(H, ad + '.wav')]);
    fs.writeFileSync(path.join(H, ad + '.json'), JSON.stringify([{ metin: 'Merhaba arkadaşlar, salona hoş geldiniz.', dosya: H + '/_bas.mp3' }].concat(p))); console.log('✓', m, ad, p.length, p[0].dosya); ok = true; break; }
  if (!ok) { console.log('kota bitti, kalan', l.length - i); break; }
}
