// Eski spiker kayıtlarında sözün başı kırpılmıştı (silenceremove yumuşak ünsüzleri "sessizlik" sanıyordu; ses-denetle.mjs yakaladı, v618).
// Her klibin yerini ham kayıtta çapraz ilinti ile bulur, başına/sonuna nefes payı bırakarak yeniden keser. Ağ ve kota kullanmaz.
//   node scripts/ses-basi-ac.mjs [--yaz]      (s_* ve g_* zaten paylı kesildi, atlanır)
import fs from 'fs'; import path from 'path'; import { execFileSync, spawnSync } from 'child_process';
const H = '_ses-ornek/ham', yaz = process.argv.includes('--yaz'), HZ = 4000, son = {};
for (const f of fs.readdirSync(H).filter((x) => /^cumle-.*\.json$/.test(x)).sort()) for (const x of JSON.parse(fs.readFileSync(path.join(H, f), 'utf8'))) (son[x.dosya.replace(/\\/g, '/')] = son[x.dosya.replace(/\\/g, '/')] || []).unshift(path.join(H, f.replace('.json', '.wav')));
const pcm = (f) => { const b = spawnSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-ac', '1', '-ar', String(HZ), '-f', 's16le', '-'], { maxBuffer: 1 << 28 }).stdout; return Float32Array.from(new Int16Array(b.buffer, b.byteOffset, b.length >> 1)); }, on = {};
let ok = 0, yok = 0, fark = 0;
for (const [f, l] of Object.entries(son)) {
  if (/\/[sg]_/.test(f) || !fs.existsSync(f)) continue; const k = pcm(f), n0 = Math.min(400, k.length >> 3), T = k.subarray(n0, Math.min(k.length, n0 + 2400)); let en = null;
  for (const w of l) { if (!fs.existsSync(w)) continue; const h = on[w] = on[w] || pcm(w); let tt = 0; for (let i = 0; i < T.length; i += 2) tt += T[i] * T[i];
    let hh = 0; for (let i = 0; i < T.length; i += 2) hh += h[i] * h[i]; const tara = (a, b, ad) => { for (let o = a; o < b; o += ad) { let c = 0, e = 0; for (let i = 0; i < T.length; i += 2) { const v = h[o + i] || 0; c += v * T[i]; e += v * v; } const r = c / Math.sqrt(e * tt + 1); if (!en || r > en.r) en = { r, o, w, h }; } };
    tara(0, h.length - T.length, 1); if (en && en.r > 0.9) break; }
  if (!en || en.r < 0.75) { yok++; console.log('bulunamadı', f, en && en.r.toFixed(2)); continue; }
  const h = en.h, a0 = en.o - n0, b0 = a0 + k.length, en1 = (i) => { let e = 0; for (let j = 0; j < 80; j++) e += Math.abs(h[i + j] || 0); return e / 80; }; // 20 ms enerji
  // geriye: 80 ms kesintisiz gerçek sessizlik bulana dek (en çok 0,45 sn) — önceki cümleye taşmaz
  const esik = 60; let a = a0, s = 0; for (let i = a0; i > Math.max(0, a0 - HZ * 0.45); i -= 40) { if (en1(i) < esik) s += 40; else s = 0; a = i; if (s >= 320) break; } let b = b0; s = 0; for (let i = b0; i < Math.min(h.length - 80, b0 + HZ * 0.4); i += 40) { if (en1(i) < esik) s += 40; else s = 0; b = i; if (s >= 400) break; }
  fark += (a0 - a) / HZ; ok++; if (yaz) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', en.w, '-ss', (a / HZ).toFixed(3), '-to', (b / HZ).toFixed(3), '-af', 'afade=t=in:d=0.015', '-ac', '1', '-ar', '44100', '-b:a', '64k', f]);
}
console.log(`${ok} kayıt bulundu, ${yok} bulunamadı · başa ortalama ${(fark / ok * 1000).toFixed(0)} ms eklendi${yaz ? '' : ' (deneme: yazılmadı)'}`);
