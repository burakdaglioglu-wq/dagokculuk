// 🧹 Yalın sporcu ekranı (2026-12-16, v561). Kullanıcı: "şimdi sporcu girişinde sadeleştirelim" → 8 madde → "yayınla".
// Ana ekran tek telefon ekranı (kart · Skor gir · sıradaki ders · Bugün yapacakların), film/9 karo/canlı skor/Google yorumları
// yok; alt çubuk Ana·Skor·Gelişim·Yarışma·Daha dolu zemin; Daha = Benim/Kulüp/Öğren, her sekme bir kez; Skor gir → doğrudan
// skor ekranı, ⋯ seçenekler, Kaydet tuşların altında; Programım yalnız kendi dersleri; Sıralama Bugün/Sezon; Eski düzen ve dönüş;
// hatırlanan sporcu "Hangi hedef?" görmeden girer. Sunucuya yazan istekler kesilir (anket, ödev vb. kaydedilmez).
import { sayfaAc, B, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';

export default async function ({ log }) {
  const a = (await (await fetch(B + '/api/athletes')).json()).athletes.find((x) => x.ad === 'YoklamaTest');
  const kod = String(a.kod || a.dogumYili);
  for (const [w, h] of [[390, 844], [360, 740]]) {
    const { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: w, yukseklik: h });
    await p.route('**/api/**', (r) => (r.request().method() === 'GET' ? r.continue() : r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"applied":true}' })));
    try {
      await p.goto(B + '/app.html?sg=YoklamaTest&sk=' + encodeURIComponent(kod));
      await p.waitForFunction(() => loggedInSporcu === 'YoklamaTest', null, { timeout: 40000 });
      await p.evaluate(() => { try { kurulumRehberiKapat(); } catch (e) {} sekmeAc('ana'); });
      await p.waitForSelector('#sy-bugun .sy-is', { timeout: 10000 });
      // ana ekran
      dogrula(await p.evaluate(() => document.body.classList.contains('sy')), 'sade düzen açık değil');
      for (const s of ['.dfm-kart', '.spk-izg', '#canli-takip-widget-ana', '#google-yorum-slayt-ana', '#haftalik-program-widget', '.ist-ana']) esit(await p.locator('#icerik-ana ' + s).count(), 0, 'ana ekranda olmamalı: ' + s);
      const ana = await p.evaluate(() => ({ alt: document.getElementById('sy-bugun').getBoundingClientRect().bottom, bar: document.getElementById('alt-bar').getBoundingClientRect().top, is: [...document.querySelectorAll('#sy-bugun .sy-is')].map((b) => b.dataset.is) }));
      if (w === 390) dogrula(ana.alt <= ana.bar + 1, 'Bugün yapacakların kaydırmadan görünmeli: ' + JSON.stringify(ana));
      dogrula(['anket', 'evodev', 'gorev'].every((x) => ana.is.includes(x)), 'liste: ' + ana.is.join());
      await p.locator('.sy-is[data-is="anket"]').click(); dogrula(await p.isVisible('#hazir-olma-modal'), 'anket açılmalı'); await p.evaluate(() => kapatModal('hazir-olma-modal'));
      await p.locator('.sy-is[data-is="evodev"]').click(); await p.waitForSelector('#sy-alt #ev-odev-widget .card', { timeout: 8000 }); await p.click('#sy-alt .sy-kapat'); esit(await p.locator('#sy-alt').count(), 0, 'pencere kapanmalı');
      dogrula(await yataydaTasmaYok(p), 'ana ekran yatay taşma');
      // alt çubuk
      const bar = await p.evaluate(() => ({ s: [...document.querySelectorAll('#alt-bar .alt-bar-btn')].filter((b) => b.offsetParent).sort((x, y) => x.getBoundingClientRect().left - y.getBoundingClientRect().left).map((b) => b.textContent.trim()).join(), bg: getComputedStyle(document.getElementById('alt-bar')).backgroundColor }));
      esit(bar.s, 'Ana,Skor,Gelişim,Yarışma,Daha', 'alt çubuk sırası');
      dogrula(/^rgb\(/.test(bar.bg), 'alt çubuk dolu zeminli olmalı: ' + bar.bg);
      // Daha
      await p.click('#altbar-daha');
      esit((await p.locator('#sy-daha .daha-grup-baslik').allTextContents()).join(), 'Benim,Kulüp,Öğren', 'Daha başlıkları');
      esit(await p.locator('#daha-panel .daha-grup:visible').count(), 0, 'eski gruplar gizli');
      const d = await p.evaluate(() => { const js = [...document.querySelectorAll('#sy-daha .sy-d')].map((b) => b.getAttribute('onclick')); return { yok: js.map((j) => j.replace('dahaPanelKapat();', '').match(/^\w+/)[0]).filter((f) => typeof window[f] !== 'function'), sekme: js.map((j) => (j.match(/sekmeAc\('(\w+)'\)/) || [])[1]).filter(Boolean) }; });
      esit(d.yok.join(), '', 'çalışmayan düğme');
      esit(new Set(d.sekme).size, d.sekme.length, 'bir sekme iki kez');
      for (const t of ['basari', 'oyun', 'liderlik', 'canlitakip', 'duello', 'dersicerik', 'video', 'teknik']) dogrula(d.sekme.includes(t), 'Daha\'da yok: ' + t);
      await p.locator('#sy-daha .sy-d', { hasText: 'Sıralama' }).click();
      dogrula(await p.isVisible('#icerik-liderlik .sy-sira'), 'Bugün/Sezon seçimi'); await p.locator('#icerik-liderlik .sy-sira button', { hasText: 'Sezon' }).click();
      dogrula(await p.evaluate(() => document.getElementById('icerik-klasman').classList.contains('aktif')), 'Sezon → Klasman');
      // Skor gir → doğrudan skor ekranı
      await p.evaluate(() => sekmeAc('ana')); await p.click('.sy-skor');
      await p.waitForSelector('#skor-grid-paneli-baba', { state: 'visible' });
      dogrula(!(await p.isVisible('#hf-giris-btn')) && !(await p.isVisible('#hk-giris-btn')), 'fotoğraf/Atış Ölçer ⋯ içinde olmalı');
      await p.click('#sy-skor-menu'); dogrula(await p.isVisible('#hf-giris-btn') && await p.isVisible('#seri-ayarlari-panel'), '⋯ seçenekleri açılmalı'); await p.click('#sy-skor-menu');
      const k = await p.evaluate(() => ({ yer: document.getElementById('skor-kaydet-btn').parentElement.id, ust: document.getElementById('skor-kaydet-btn').getBoundingClientRect().top, bar: document.getElementById('alt-bar').getBoundingClientRect().top }));
      esit(k.yer, 'sy-kaydet-satir', 'Kaydet tuşların altında'); if (w === 390) dogrula(k.ust < k.bar, 'Kaydet kaydırmadan görünmeli: ' + JSON.stringify(k));
      await p.evaluate(() => skorEkraniniKapat());
      // Programım: yalnız kendi dersleri
      const pr = await p.evaluate(() => { let d = document.createElement('div'); d.innerHTML = syProgramHTML([{ s: { baslangicSaat: '17:30', katilimcilar: [{ ad: 'YoklamaTest' }] }, gun: 3 }, { s: { baslangicSaat: '11:00', katilimcilar: [{ ad: 'Başkası' }] }, gun: 6 }], 'YoklamaTest'); return d.querySelectorAll('.sy-prog').length + ' ' + d.textContent; });
      dogrula(/^1 /.test(pr) && /17:30/.test(pr) && !/11:00/.test(pr), 'Programım: ' + pr);
      // Eski düzen ve dönüş
      await p.evaluate(() => syDuzenSec(true)); await p.waitForTimeout(300);
      dogrula(await p.locator('#icerik-ana .dfm-kart').count() === 2 && await p.locator('#icerik-ana .spk-izg').count() === 1, 'eski ana ekran');
      esit(await p.evaluate(() => document.getElementById('skor-kaydet-btn').parentElement.id), '', 'eski düzende Kaydet üstte');
      await p.click('#altbar-daha'); dogrula(await p.isVisible('#sy-eskiden') && await p.locator('#daha-panel .daha-grup:visible').count() > 1, 'eski Daha + Sade düzene dön');
      await p.click('#sy-eskiden button'); await p.waitForTimeout(300);
      dogrula(await p.locator('#icerik-ana .sy-kart').count() === 1, 'sade düzene dönüş');
      // hatırlanan sporcu doğrudan girer
      await p.evaluate(() => hatirlaKaydet(loggedInSporcu, (turnuvaDB[aktifGrup][loggedInSporcu].kod || turnuvaDB[aktifGrup][loggedInSporcu].dogumYili) + '', aktifGrup));
      await p.goto(B + '/app.html');
      await p.waitForFunction(() => loggedInSporcu === 'YoklamaTest', null, { timeout: 40000 });
      dogrula(!(await p.isVisible('#kulup-secim-ekrani')) && !(await p.isVisible('#giris-ekrani')), 'hatırlanan sporcu giriş ekranı görmemeli');
      esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally {
      await p.evaluate(() => { try { hatirlaTemizle(); localStorage.removeItem('dag_sporcu_duzen'); } catch (e) {} }).catch(() => {});
      await ctx.close();
    }
  }
  log('yalın sporcu ekranı: tek ekran ana, Bugün yapacakların, alt çubuk, Daha üç başlık, Skor ⋯ + Kaydet altta, Programım, Sıralama, Eski düzen, hatırlanan giriş; 390/360 ✓');
}
