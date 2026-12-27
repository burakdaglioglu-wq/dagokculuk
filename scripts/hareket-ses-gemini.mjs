// Hareketli Oyunlar / Yumurta Baskını / Sakin Göz sesleri (v638) — Gemini TTS "Fenrir". Metinler modüllerdeki /*SOZ*/{…}/*SOZ_SON*/ haritasından okunur.
//   node scripts/hareket-ses-gemini.mjs hareket|baskin|sakin|zombi|hapsirik [--yeniden=anahtar,anahtar]   → public/ses/<ad>/<anahtar>.mp3 (var olan atlanır)
// Her satır AYRI istek (toplu okutma yanlış yerden bölünüyordu). Uzun çıkan kayıt reddedilir (model talimatı okumuş demektir).
// Anahtar: GEMINI_API_KEY ya da ~/.dagsk-gemini-key (yazdırılmaz). Sonra modüldeki SES_V +1.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { execFileSync } from 'child_process';
const KEY = (process.env.GEMINI_API_KEY || fs.readFileSync(path.join(os.homedir(), '.dagsk-gemini-key'), 'utf8')).trim();
const DOSYA = { ninjakale: 'public/dagsk-km-ninjakale.js', hapsirik: 'public/dagsk-km-hapsirik.js', zombi: 'public/dagsk-km-zombi.js', hareket: 'public/dagsk-km-hareketli.js', baskin: 'public/dagsk-km-baskin.js', sakin: 'public/dagsk-km-sakin.js' }, ad = process.argv[2], yeniden = ((process.argv.find((a) => a.startsWith('--yeniden=')) || '').split('=')[1] || '').split(',');
const TARZ = { sakin: 'YÖNETMEN NOTU (bunu okuma): Sevilen bir okçuluk antrenörü çocukla alçak sesle, çok sakin ve yavaş konuşuyor; huzur veren, sıcak, yumuşak bir ses. Bağırma. Yalnızca METİN altındaki sözü bir kez söyle.' }[ad] || 'YÖNETMEN NOTU (bunu okuma): Sevilen, enerjik bir beden eğitimi öğretmeni salonda çocuklara oyun oynatıyor. Neşeli, sıcak, net ve canlı; komutları kısa ve güçlü söyler. Reklam sesi değil. Yalnızca METİN altındaki sözü bir kez söyle.';
const src = fs.readFileSync(DOSYA[ad], 'utf8'), SOZ = Function('return ' + /\/\*SOZ\*\/([\s\S]*?)\/\*SOZ_SON\*\//.exec(src)[1])(), D = 'public/ses/' + ad; fs.mkdirSync(D, { recursive: true });
const MODEL = (process.env.GEMINI_TTS_MODEL || 'gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts').split(','); let mi = 0;
const ust = (m) => Math.max(3, m.replace(/[^\p{L}\p{N}]/gu, '').length * .13 + 2), bekle = (ms) => new Promise((r) => setTimeout(r, ms));
async function uret(k, metin) {
  const out = path.join(D, k + '.mp3'), pcm = path.join(os.tmpdir(), 'hr-' + ad + k + '.pcm');
  for (let d = 0; d < 9; d++) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL[mi % MODEL.length]}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': KEY, 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: TARZ + '\n\n#### METİN\n' + metin }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Fenrir' } } } } }) }).catch((e) => ({ ok: false, status: 0, json: async () => ({ error: { message: e.message } }) })), j = await r.json(), p = j?.candidates?.[0]?.content?.parts?.find((x) => x.inlineData);
    if (!r.ok || !p) { const s = JSON.stringify(j).slice(0, 220); if (/PerDay|limit: 0/.test(s + JSON.stringify(j))) mi++; if (d === 8) throw new Error(r.status + ' ' + s); await bekle(r.status === 429 ? 21000 : 4000); continue; }
    fs.writeFileSync(pcm, Buffer.from(p.inlineData.data, 'base64')); const hz = (/rate=(\d+)/.exec(p.inlineData.mimeType || '') || [0, 24000])[1];
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(hz), '-ac', '1', '-i', pcm, '-af', 'silenceremove=start_periods=1:start_threshold=-46dB,areverse,silenceremove=start_periods=1:start_threshold=-46dB,areverse,loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-b:a', '64k', out]); fs.unlinkSync(pcm);
    const sn = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out]).toString(); if (sn > ust(metin) || !(sn > .15)) { fs.unlinkSync(out); console.log('  ↻', k, sn.toFixed(1) + ' sn'); mi++; continue; } console.log('✓', k, sn.toFixed(1)); return;
  }
  throw new Error('olmadı');
}
const l = Object.keys(SOZ).filter((k) => !fs.existsSync(path.join(D, k + '.mp3')) || yeniden.includes(k)); console.log(l.length + ' satır'); let n = 0, hata = 0;
await Promise.all([0, 1, 2].map(async () => { while (n < l.length) { const k = l[n++]; try { await uret(k, SOZ[k]); } catch (e) { hata++; console.log('✗', k, e.message); } } })); console.log('bitti, eksik: ' + hata);
