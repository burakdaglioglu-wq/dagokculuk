// 📷 v490 (2026-12-01; kullanıcı: "eğitmenlere de normal yönetimden fotoğraf yüklemeyi sağla"): eğitmen karnesinin başında fotoğraf satırı —
// avatar + veli izni + Yükle/Değiştir; aynı fotoYukleAc penceresi, kaydedince /api/foto'ya yazılır ve karne yenilenir.
import fs from 'fs';
import { execFileSync } from 'child_process';
import { sayfaAc, uygulamaAc, api, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, ctx, hatalar } = await sayfaAc();
  try {
    await uygulamaAc(p);
    const sp = await p.evaluate(() => { const g = 'buyukler'; const ad = Object.keys(turnuvaDB[g] || {}).find((a) => !turnuvaDB[g][a].pasif); grupKurulumu(g); return { g, ad }; });
    dogrula(!!sp.ad, 'büyüklerde sporcu yok');
    const k = 's:' + sp.g + '|' + sp.ad, eski = (await api('/api/fotolar')).d.fotolar[k] || null;
    await p.waitForTimeout(800);
    await p.evaluate((ad) => sporcuDetayGoster(ad), sp.ad); await p.waitForTimeout(500);
    const satir = await p.evaluate(() => { const s = document.querySelector('#karne-foto-alani .karne-foto'); return s ? { metin: s.textContent, dugme: !!s.querySelector('button') } : null; });
    dogrula(satir && satir.dugme && /veli izni/.test(satir.metin), 'eğitmen karnesinde fotoğraf satırı: ' + JSON.stringify(satir));
    // pencereyi aç, küçük bir görsel seç, izin Var, kaydet
    await p.locator('#karne-foto-alani .karne-foto button').click();
    await p.waitForSelector('#foto-pencere .fp');
    const yol = 'tests/e2e/_cikti/179-yuz.png';
    if (!fs.existsSync(yol)) { fs.mkdirSync('tests/e2e/_cikti', { recursive: true }); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=size=320x320', '-frames:v', '1', yol]); }
    const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.locator('#foto-pencere button:has-text("Galeriden seç")').click()]);
    await fc.setFiles(yol); await p.waitForTimeout(800);
    await p.locator('#fp-izin button:has-text("Var")').click();
    await p.locator('#fp-kaydet').click();
    await p.waitForFunction(() => !document.querySelector('#foto-pencere .fp'), null, { timeout: 15000 }).catch(() => {});
    let yeni = null; for (let d = 0; d < 20 && !(yeni && yeni.var && yeni.t !== (eski && eski.t)); d++) { await p.waitForTimeout(500); yeni = (await api('/api/fotolar')).d.fotolar[k]; }
    dogrula(yeni && yeni.var && yeni.izin === 1, 'fotoğraf sunucuya yazılmalı: ' + JSON.stringify(yeni));
    await p.waitForTimeout(600);
    dogrula(await p.evaluate(() => /Fotoğraf var/.test((document.querySelector('#karne-foto-alani .karne-foto') || {}).textContent || '')), 'karne yenilenmeli');
    // eski hale getir
    if (!eski || !eski.var) await api('/api/foto/' + encodeURIComponent(k), { method: 'PUT', body: JSON.stringify({ veri: null, izin: eski ? eski.izin : null }) });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('📷 Eğitmen karnesi: fotoğraf satırı, yükle + veli izni, sunucuya yazıldı ✓');
  } finally { await ctx.close(); }
}
