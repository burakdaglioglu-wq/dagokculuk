// 🧹 Yalın Karışık Sınıf (2026-12-16, v560). Kullanıcı: "şimdi karışık sınıfı düzeltelim" → 9 madde → "yap hepsini".
// 4 kart + Tüm araçlar (her araç bir kez, hiçbiri kaybolmaz), kapalı gruplar, arama, okunur üç başlıklı ⋯ menüsü, tek geri düğmesi,
// sade Skor Gir (eski dokunma işaretleri çalışır), Eski düzen ve dönüş, yatay taşma yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';

export default async function ({ log }) {
  for (const [w, h] of [[390, 844], [360, 740], [1280, 720]]) {
    const { ctx, p, hatalar } = await sayfaAc({ genislik: w, yukseklik: h });
    const geri = () => p.click('#karisik-platform button[onclick="kmGeri()"]');
    const baslik = () => p.textContent('#km-baslik');
    try {
      await uygulamaAc(p);
      await karisikSinifArac(p, 'skor');
      // Skor Gir
      esit(await baslik(), 'Skor Gir', 'başlık açık aracı yazmalı');
      dogrula(!(await p.isVisible('#km-icerik-geri-bar')), 'ikinci geri düğmesi görünmemeli');
      esit(await p.locator('.ks-sk').count(), await p.evaluate(() => _kmListe.filter((s) => turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]).length), 'her sporcuya bir kart');
      esit(await p.evaluate(() => getComputedStyle(document.querySelector('.ks-sk')).backgroundColor), 'rgb(21, 21, 21)', 'kart varsayılan siyah zeminde (v565)');
      const ad = await p.locator('.ks-sk').first().getAttribute('data-km-skor-ad');
      await p.fill('#km-skor-arama', ad.slice(0, 6)); dogrula(await p.locator('.ks-sk').count() >= 1, 'arama'); await p.fill('#km-skor-arama', '');
      // girilmiş sporcu kartı: "Bu tur girildi" + Kartı Bitir (yalnız çizim, kayıt yok)
      const c = await p.evaluate(() => { const l = [{ g: 'minikler', ad: 'Örnek "A" <b>', sp: {}, sLen: 2, puan: 40 }, { g: 'minikler', ad: 'Örnek B', sp: {}, sLen: 1, puan: 9 }]; const d = document.createElement('div'); d.innerHTML = kmSkorSadeHTML(l, 1, 12, {}); return { t: d.textContent, bitir: d.querySelectorAll('[data-km-bitir-g]').length, ad: d.querySelectorAll('.ks-sk')[1].getAttribute('data-km-skor-ad'), b: d.querySelectorAll('.ks-sk')[1].querySelector('.ks-sk-ad b').textContent }; });
      dogrula(/2\. tur · sırada/.test(c.t) && /Bu tur girildi/.test(c.t), 'tur bölümleri'); esit(c.bitir, 2, 'Kartı Bitir'); esit(c.ad, 'Örnek "A" <b>', 'ad güvenli yazılır'); esit(c.b, 'Örnek "A" <b>', 'ad görünümü');
      dogrula(await yataydaTasmaYok(p), 'Skor Gir yatay taşma');
      await p.locator('.ks-sk').first().locator('.ks-sk-ad').click(); await p.waitForTimeout(700);
      esit(await p.evaluate(() => window._kmSkorAktif && _kmSkorAktif.ad), ad, 'karta dokununca skor ekranı'); await p.evaluate(() => kmSkorSonrasiGeriDon()); await p.waitForTimeout(400);
      esit(await baslik(), 'Skor Gir', 'skordan dönünce Skor Gir');
      // ana ekran
      await geri();
      esit(await p.locator('#km-sinif-karti [data-ana]:visible').count(), 4, 'v564 Gece Çimi: Skor gir, Oyun, Yarışma + Tüm araçlar'); esit(await p.locator('#km-sinif-karti [data-kg]:visible').count(), 4, 'dört ders adımı');
      const dokun = await p.evaluate(() => [...document.querySelectorAll('#karisik-platform button')].filter((b) => b.offsetParent).length);
      dogrula(dokun <= 15, 'ana ekranda en çok 15 düğme (ders saati kartı varsa +2): ' + dokun);
      const alt = await p.evaluate(() => document.querySelector('[data-ana="tum"]').getBoundingClientRect().bottom); dogrula(alt <= h, 'kaydırmadan hepsi görünmeli: ' + alt + '/' + h);
      dogrula(await yataydaTasmaYok(p), 'ana ekran yatay taşma');
      dogrula(await p.evaluate(() => [...document.querySelectorAll('.kg-skor b, .kg-iki b, .kg-adim b')].every((b) => b.scrollWidth <= b.clientWidth + 1)), 'kart başlığı sığmıyor');
      // ⋯ menüsü
      await p.click('#km-menu-btn');
      esit((await p.locator('.km-mn-bas:visible').allTextContents()).join(), 'Sınıf,Paylaş,Ders', 'menü başlıkları');
      dogrula(await p.evaluate(() => { const c = getComputedStyle(document.getElementById('km-menu-acilir')).backgroundColor; return /^rgb\(/.test(c); }), 'menü zemini saydam olmamalı');
      dogrula(!/Ders Paneli/.test(await p.textContent('#km-menu-acilir')), 'Ders Paneli menüde kalmamalı');
      // v565 🎨 Renkler: 4 seçenek, seçince ks zemini değişir, Siyah'a dönünce varsayılan
      await p.locator('#km-menu-acilir .km-mn', { hasText: 'Renkler' }).click(); esit(await p.locator('#km-renk-pencere .kr-sec').count(), 4, 'dört renk');
      dogrula(await p.getAttribute('#km-renk-pencere .kr-sec[data-renk="siyah"]', 'aria-pressed') === 'true', 'varsayılan Siyah');
      await p.click('#km-renk-pencere .kr-sec[data-renk="gece"]'); esit(await p.evaluate(() => getComputedStyle(document.body).getPropertyValue('--ks-zemin').trim().toUpperCase()), '#0A1712', 'Gece Çimi zemini');
      await p.click('#km-renk-pencere .kr-sec[data-renk="siyah"]'); esit(await p.evaluate(() => [...document.body.classList].filter((c) => c.startsWith('km-renk-')).length), 0, 'Siyah: ek sınıf yok'); await p.evaluate(() => kmRenkKapat());
      await p.click('#km-menu-btn');
      esit(await p.evaluate(() => [...document.querySelectorAll('.km-mn')].filter((b) => { const f = b.getAttribute('onclick').split(';')[1].match(/^\w+/)[0]; return typeof window[f] !== 'function'; }).map((b) => b.textContent).join()), '', 'menüde çalışmayan düğme');
      const mk = await p.locator('#km-menu-acilir').boundingBox(); dogrula(mk.x >= 0 && mk.x + mk.width <= w && mk.y + mk.height <= h, 'menü ekrana sığmalı');
      await p.mouse.click(20, h - 10); dogrula(!(await p.isVisible('#km-menu-acilir')), 'dışarı dokununca kapanır');
      // Tüm araçlar
      await p.click('[data-ana="tum"]'); esit(await baslik(), 'Tüm araçlar', 'başlık');
      const a = await p.evaluate(() => { const v = [...KM_TUM_GRUPLAR.flatMap((g) => g.idler), ...KM_ARAC_ANA_SIRA]; return { tek: new Set(v).size === v.length, yok: KM_ARAC_LISTESI.map((x) => x.id).filter((x) => !v.includes(x)), bilinmeyen: v.filter((x) => !kmAracBul(x)) }; });
      dogrula(a.tek, 'bir araç iki grupta'); esit(a.yok.join(), '', 'kaybolan araç'); esit(a.bilinmeyen.join(), '', 'bilinmeyen araç');
      esit(await p.locator('.ks-acar .km-arac:visible').count(), 0, 'gruplar kapalı başlar');
      await p.locator('.ks-acar-bas', { hasText: 'Video' }).click(); esit(await p.locator('.ks-acar .km-arac:visible').count(), 6, 'Video grubu');
      await p.evaluate(() => kmAracIzgaraCiz()); esit(await p.locator('.ks-acar .km-arac:visible').count(), 6, 'yeniden çizimde açık kalır');
      await p.fill('#km-arac-ara', 'yarışma'); dogrula(await p.locator('[data-grup="ana"] .km-arac:visible', { hasText: 'Yarışma' }).count() === 1, 'arama ana kartları da bulur');
      await p.fill('#km-arac-ara', 'zzzz'); dogrula(await p.isVisible('#km-arac-yok'), 'bulunamadı yazısı'); await p.fill('#km-arac-ara', '');
      dogrula(await yataydaTasmaYok(p), 'Tüm araçlar yatay taşma');
      // tek geri: araç → Tüm araçlar → ana → çıkış
      await p.locator('.ks-acar-bas', { hasText: 'Sıralama' }).click(); await p.locator('.ks-acar .km-arac:visible', { hasText: 'Klasman' }).click(); esit(await baslik(), 'Klasman', 'araç başlığı');
      await geri(); esit(await baslik(), 'Tüm araçlar', 'araçtan Tüm araçlar\'a'); dogrula(await p.isVisible('[data-grup="hizli"]'), 'son kullanılan görünür');
      await geri(); dogrula(await p.isVisible('#km-sinif-karti .kg-atis'), 'ana ekrana');
      await p.click('#km-sinif-karti [data-ana="yarisma"]'); await p.waitForFunction(() => document.querySelector('.yz-ust-bar'), null, { timeout: 20000 });
      dogrula(!(await p.isVisible('.yz-ust-bar > .yz-btn')), 'Yarışma\'da ikinci "← Karışık Sınıf" yok'); await geri(); dogrula(await p.isVisible('#km-sinif-karti .kg-atis'), 'Yarışma\'dan ana ekrana');
      // Eski düzen ve dönüş
      await p.click('[data-ana="tum"]'); await p.click('.ks-eski-duzen'); await p.waitForTimeout(300);
      dogrula(await p.isVisible('.ks-alt-is') && await p.isVisible('#karisik-platform .dagsk-yenile-fab'), 'eski düzen');
      await p.click('#km-menu-btn'); dogrula(/Ders Paneli/.test(await p.textContent('#km-menu-acilir')), 'eski menü');
      await p.locator('#km-menu-acilir button', { hasText: 'Sade düzene dön' }).click(); dogrula(await p.isVisible('[data-ana="tum"]') && !(await p.isVisible('.ks-alt-is')), 'sade düzene dönüş');
      await geri(); dogrula(!(await p.isVisible('#karisik-platform')), 'ana ekrandan geri: platform kapanır');
      esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally { await ctx.close(); }
  }
  log('yalın Karışık Sınıf: 4 kart + Tüm araçlar, menü, tek geri, Skor Gir, Eski düzen; 390/360/1280 ✓');
}
