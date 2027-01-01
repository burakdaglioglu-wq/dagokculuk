// 🔐 Milo PIN ekranı (v680, kullanıcı: "DAĞ için yaptığını Milo için de yap"): beklemeden açılır, kaydırmadan sığar,
// rakam dokununca yazılır, PIN uzunluğu bilinince kendiliğinden gönderilir. PIN isteği taklit edilir, kilit sayacına dokunmaz.
import { sayfaAc, dogrula, esit, yataydaTasmaYok, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const kisiler = (n) => Array.from({ length: n }, (_, i) => ({ id: 901 + i, ad: ['Yönetici', 'Ayşe Yılmaz', 'Mehmet Ali Karaca', 'Zeynep Hoca', 'Can', 'Elif'][i], rol: i ? 'egitmen' : 'yonetici' }));
  let sure = 0;
  for (const [w, h, n, pk] of [[390, 663, 2, false], [390, 663, 5, true], [375, 600, 1, false], [390, 844, 3, true], [820, 1180, 2, false], [1366, 860, 2, false]]) {
    const { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: w, yukseklik: h });
    try {
      const durum = { kurulumGerekli: false, kullanicilar: kisiler(n), passkeyVar: pk }, gelen = []; let dogru = false;
      await ctx.addInitScript((d) => { if (!localStorage.getItem('milo_giris_durum')) localStorage.setItem('milo_giris_durum', JSON.stringify(d)); localStorage.setItem('milo_son_kullanici', '901'); }, durum);
      await p.route('**/api/milo/giris/**', async (r) => { const u = r.request().url(); if (u.endsWith('/giris/giris')) { gelen.push(r.request().postDataJSON().pin); await new Promise((x) => setTimeout(x, 150)); return r.fulfill(dogru ? { json: { token: 'x'.repeat(43), id: 901, ad: 'Yönetici', rol: 'yonetici' } } : { status: 401, json: { error: 'yanlis-pin' } }); } if (u.endsWith('/durum')) { await new Promise((x) => setTimeout(x, 1200)); return r.fulfill({ json: durum }); } return r.fulfill({ status: 401, json: { error: 'oturum-yok' } }); });
      await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof megKayitMod !== 'undefined');
      const ms = await p.evaluate(() => { const t = performance.now(); miloAntrenorGirisAc(); return document.querySelector('#milo-giris .milo-pin-btn') ? performance.now() - t : -1; }); dogrula(ms >= 0 && ms < 200, 'ekran ağ bekledi ' + ms); sure = Math.max(sure, ms);
      await p.waitForTimeout(300); if (process.env.E2E_EKRAN) await p.screenshot({ path: process.env.E2E_EKRAN + `-milo-${w}x${h}-${n}.png` });
      const o = await p.evaluate(() => { const e = document.getElementById('milo-giris'), r = [...document.querySelectorAll('#milo-giris .milo-pin-btn')].map((x) => x.getBoundingClientRect()); return { tasma: e.scrollHeight - e.clientHeight, boy: Math.round(Math.min(...r.map((x) => x.height))), ust: [...document.querySelectorAll('#milo-giris .mgs-baslik, #milo-giris .milo-logo-img')].filter((x) => x.offsetParent !== null || x.getBoundingClientRect().height).every((x) => { const a = x.getBoundingClientRect(), b = document.querySelector('#milo-giris > a').getBoundingClientRect(); return a.top >= b.bottom || a.left >= b.right; }) }; });
      dogrula(o.tasma <= 1 && o.boy >= 48 && o.ust, `${w}x${h} ${n} kişi: ` + JSON.stringify(o)); dogrula(await yataydaTasmaYok(p), 'yatay taşma');
      if (n === 2 && w === 390) {
        const yaz = async (t) => { for (const c of t) await p.locator('#milo-giris [data-t="' + c + '"]').click(); }, dolu = () => p.locator('#milo-sifre-display .dolu').count();
        await yaz('246813'); esit(await dolu(), 6, 'noktalar'); await yaz(['sil']); esit(await dolu(), 5, 'sil'); await yaz('3'); await p.waitForTimeout(250); esit(gelen.length, 0, 'uzunluk bilinmeden gönderdi');
        await p.locator('#milo-giris .milo-gs-tamam').click(); await p.waitForFunction(() => !miloGirisMesgul && !miloSifreBuffer); esit(gelen.join(), '246813', 'Gir'); esit(await p.evaluate(() => localStorage.getItem('milo_pin_uz_901')), null, 'yanlış PIN uzunluğu saklandı');
        dogru = true; await yaz('975318'); await p.locator('#milo-giris .milo-gs-tamam').click(); await p.waitForFunction(() => miloOturumAcik); esit(await p.evaluate(() => localStorage.getItem('milo_pin_uz_901')), '6', 'uzunluk');
        await p.evaluate(() => { miloOturumTemizle(); miloOturumAcik = false; clearInterval(miloPollingId); document.getElementById('milo-app').style.display = 'none'; miloAntrenorGirisAc(); }); await yaz('975318'); await p.waitForFunction(() => miloOturumAcik); esit(gelen.length, 3, 'kendiliğinden gönderim');
      }
      esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally { await ctx.close(); }
  }
  log('PIN ekranı en geç ' + Math.round(sure) + ' ms');
}
