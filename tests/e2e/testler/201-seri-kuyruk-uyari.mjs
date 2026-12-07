// ☁️ Gönderilemeyen skor uyarısı (v526). Kullanıcı: "Sporcular kendi girişlerini yaptığında skorlarını göremiyor neden?" — sıralama
// turu boyunca laptop internetsiz kaldı, 83 seri yalnız o cihazda bekledi, kimse fark etmedi. Artık 30 sn'den eski bekleyen seri
// varsa antrenör cihazında köşede şerit çıkar (kaç skor + Tekrar dene), kuyruk boşalınca kalkar, sporcu girişinde hiç çıkmaz.
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p } = await sayfaAc({ genislik: 1280, yukseklik: 800 });
  try {
    await uygulamaAc(p);
    // taze seri: uyarı yok
    await p.evaluate(() => { _seriBekleyen.push({ id: 'e2e_kuyruk_taze', g: 'x', ad: 'x', oklar: [], puan: 0, tarih: bugunISO(), t: Date.now() }); seriKuyrukUyari(); });
    esit(await p.locator('#seri-kuyruk-uyari').count(), 0, 'taze seride uyarı çıkmamalı');
    // 3 dk önceki 2 seri bekliyor → şerit
    await p.evaluate(() => { _seriBekleyen.push({ id: 'e2e_kuyruk_eski', g: 'x', ad: 'x', oklar: [], puan: 0, tarih: bugunISO(), t: Date.now() - 180000 }); seriKuyrukUyari(); });
    const metin = await p.locator('#seri-kuyruk-uyari').innerText();
    dogrula(/2 skor sunucuya gitmedi/.test(metin) && /3 dakikadır bekliyor/.test(metin) && /Tekrar dene/.test(metin), 'şerit metni: ' + metin);
    const kutu = await p.locator('#seri-kuyruk-uyari').boundingBox();
    dogrula(kutu && kutu.x >= 0 && kutu.y + kutu.height <= 800, 'şerit ekranda değil');
    // sporcu girişinde çıkmaz
    await p.evaluate(() => { loggedInSporcu = 'E2E'; seriKuyrukUyari(); });
    esit(await p.locator('#seri-kuyruk-uyari').count(), 0, 'sporcu girişinde uyarı olmamalı');
    await p.evaluate(() => { loggedInSporcu = null; seriKuyrukUyari(); });
    esit(await p.locator('#seri-kuyruk-uyari').count(), 1, 'antrenörde uyarı geri gelmeli');
    await p.screenshot({ path: 'tests/e2e/_cikti/201-seri-kuyruk.png' });
    // kuyruk boşalınca kalkar (sahte serileri sunucuya göndermeden temizle)
    await p.evaluate(() => { _seriBekleyen = _seriBekleyen.filter((s) => !/^e2e_kuyruk_/.test(s.id)); _seriBekleyenKaydet(); seriKuyrukUyari(); });
    esit(await p.locator('#seri-kuyruk-uyari').count(), 0, 'kuyruk boşken uyarı kalkmalı');
    log('uyarı: ' + metin.split('\n')[0]);
  } finally { await ctx.close(); }
}
