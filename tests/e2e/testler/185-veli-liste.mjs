// 📨 v502 Velilere liste (2026-12-03, kullanıcı: "soy isimleri belli olmasın, tek harf ve nokta ya da 3 yıldız; listeleri ayrı ayrı
// indireyim, WhatsApp mesajı da olsun; katılım ücreti 50 TL"). Pencere, iki ad biçimi, grup PDF'i iner, mesajda soyadı yok + ücret.
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, ctx, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  try {
    await uygulamaAc(p);
    await p.evaluate(() => { localStorage.setItem('dag_yp_gorunum', 'pano'); yarismaProgramiAc(); });
    await p.waitForSelector('#yp-kok .yp-pg', { timeout: 20000 }); await p.waitForTimeout(800);
    await p.locator('#yp-kok button', { hasText: 'Velilere' }).click();
    await p.waitForSelector('#yp-pdf .yp-veli-g');
    const gsay = await p.locator('#yp-pdf .yp-veli-g').count();
    dogrula(gsay >= 1, 'grup satırları');
    await p.locator('#yp-pdf .yp-cip button').nth(0).click();
    const nokta = await p.locator('#yp-pdf .yp-cip button').nth(0).innerText();
    dogrula(/ [A-ZÇĞİÖŞÜ]\.$/.test(nokta), 'nokta biçimi: ' + nokta);
    const yildiz = await p.locator('#yp-pdf .yp-cip button').nth(1).innerText();
    dogrula(/ [A-ZÇĞİÖŞÜ]\*\*\*$/.test(yildiz), 'yıldız biçimi: ' + yildiz);
    await p.fill('#yp-ucret', '50'); await p.dispatchEvent('#yp-ucret', 'change');
    await p.screenshot({ path: 'tests/e2e/_cikti/185-veli.png' });
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.locator('#yp-pdf .yp-veli-g').first().locator('button', { hasText: 'PDF' }).click()]);
    dogrula(/veli_listesi\.pdf$/.test(dl.suggestedFilename()), 'PDF adı: ' + dl.suggestedFilename());
    await dl.saveAs('tests/e2e/_cikti/185-veli.pdf');
    const m = await p.evaluate(() => { let t = ''; const o = window.open; window.open = (u) => { t = decodeURIComponent(u.split('text=')[1]); }; try { document.querySelector('#yp-pdf .yp-veli-g button:last-child').click(); } finally { window.open = o; } return t; });
    dogrula(/Katılım ücreti: 50 TL/.test(m), 'mesajda ücret');
    const satirlar = m.split('\n').filter((x) => /^\d+\) /.test(x));
    dogrula(satirlar.length > 0 && satirlar.every((x) => / [A-ZÇĞİÖŞÜ]\.$|^\d+\) \S+$/.test(x)), 'mesajda soyadı gizli: ' + satirlar.slice(0, 3).join(' | '));
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log(gsay + ' grup · nokta/yıldız · PDF indi · WhatsApp mesajı soyadı gizli + 50 TL');
  } finally { await ctx.close(); }
}
