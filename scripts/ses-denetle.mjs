// Spiker kayıtlarını denetler: her mp3'ü Gemini'ye yazdırır, AN_CUMLE metniyle karşılaştırır (eksik, fazla ya da kaymış cümleyi bulur).
//   node scripts/ses-denetle.mjs s_ g_        (tema önekleri; boşsa hepsi)   · istek başına TEK kayıt: toplu gönderilince denetleyici sırayı kaydırıyor, sağlam kaydı bozuk sanıyordu
import fs from 'fs'; import os from 'os'; import path from 'path';
const KEY = (process.env.GEMINI_API_KEY || fs.readFileSync(path.join(os.homedir(), '.dagsk-gemini-key'), 'utf8')).trim(), MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const C = JSON.parse(fs.readFileSync('public/dagsk-km-an.js', 'utf8').match(/\/\*AN_CUMLE\*\/const AN_CUMLE = ([\s\S]*?)\/\*AN_CUMLE_SON\*\//)[1]), on = process.argv.slice(2), l = [];
for (const [t, kl] of Object.entries(C)) if (!on.length || on.some((o) => t.startsWith(o))) kl.forEach((h, k) => h.forEach((m, j) => { const f = `public/ses/an/${t}-${k}-${j}.mp3`; if (fs.existsSync(f)) l.push({ f, m }); else console.log('KAYIT YOK', f); }));
const sade = (s) => s.toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(Boolean);
const benzer = (a, b) => { a = sade(a).join(''); b = sade(b).join(''); const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return 1 - d[a.length][b.length] / Math.max(a.length, b.length, 1); };
let kotu = 0, sorun = 0, no = 0;
async function dinle(x) {
  const parts = [{ text: 'Bu ses kaydında söylenen Türkçe sözü baştan sona, kelimesi kelimesine yaz. Yalnızca sözü yaz.' }, { inlineData: { mimeType: 'audio/mp3', data: fs.readFileSync(x.f).toString('base64') } }];
  for (let d = 0; ; d++) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': KEY, 'content-type': 'application/json' }, body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0 } }) }), j = await r.json();
    if (r.ok) return ((j.candidates || [])[0]?.content?.parts || []).map((p) => p.text || '').join('').trim();
    if (d >= 4 || ![429, 500, 503].includes(r.status)) throw new Error(r.status + ' ' + JSON.stringify(j).slice(0, 200));
    await new Promise((c) => setTimeout(c, 8000 * (d + 1)));
  }
}
await Promise.all([0, 1, 2, 3].map(async () => {
  while (no < l.length) { const x = l[no++]; try { const y = await dinle(x), b = benzer(x.m, y); if (b < 0.9) { kotu++; console.log(`✗ ${b.toFixed(2)} ${x.f}\n   metin: ${x.m}\n   duyulan: ${y}`); } } catch (e) { sorun++; console.log('DENETLENEMEDİ', x.f, e.message); } }
}));
console.log(`${l.length - sorun}/${l.length} denetlendi · şüpheli: ${kotu}`); if (sorun) process.exitCode = 2;
