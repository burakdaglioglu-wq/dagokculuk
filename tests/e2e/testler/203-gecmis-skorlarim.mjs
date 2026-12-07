// 📂 Geçmiş skorlarım (v529). Kullanıcı: "sporcular geçmiş skorları göremiyor". Kart 30 dk sonra kendiliğinden arşivleniyor; sporcu
// akşam girince Skor'da "Atış 0/12", karnede "Toplam 0" görüyordu. Artık Skor sekmesinde gün gün liste (en yeni açık, 5 tane + Tümünü
// göster), karnenin üstünde aynı liste ve başlıkta son antrenmanın sayıları. Sunucuya hiçbir şey yazılmaz (sahte sporcu yalnız sayfada).
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p } = await sayfaAc({ genislik: 390, yukseklik: 844 });
  try {
    await uygulamaAc(p);
    // senkron turnuvaDB'yi yenileyebilir → sahte sporcu her adımdan önce yeniden konur
    const koy = () => p.evaluate(() => {
      const gun = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
      const kart = (n, p) => ({ tarih: gun(n), seriler: [{ seriId: 'e2e_g' + n, oklar: ['X', '10', '9'], puan: 29, tarih: gun(n) }, { seriId: 'e2e_h' + n, oklar: ['9', '9', '8'], puan: 26, tarih: gun(n) }], toplamSkor: p, xAdet: 1 });
      // sıra karışık (eski uygulamada kartlar tarih sırasız eklenebiliyordu) → liste tarihe göre dizilmeli
      turnuvaDB.yildizlar['E2E GEÇMİŞ'] = { yay: 'Klasik', seriler: [], toplamSkor: 0, xAdet: 0, kartGecmisi: [kart(3, 55), kart(10, 54), kart(1, 55), kart(20, 50), kart(7, 53), kart(14, 52), kart(30, 51)] };
      loggedInSporcu = 'E2E GEÇMİŞ'; aktifGrup = 'yildizlar'; aktifPlatform = 'sporcu';
      if(!document.getElementById('icerik-skor').classList.contains('aktif')) sekmeAc('skor'); sporcuListesiniYenile();
    });
    await p.evaluate(() => { _sgsHepsi = false; }); await koy();
    esit(await p.locator('.sgs-kart').count(), 5, 'ilk görünüm 5 antrenman');
    esit(await p.locator('.sgs-kart[open]').count(), 1, 'yalnız en yeni kart açık');
    const ilk = await p.locator('.sgs-kart').first().innerText();
    dogrula(/Dün/.test(ilk) && /55/.test(ilk) && /2 seri · 6 ok/.test(ilk), 'en yeni kart dün olmalı: ' + ilk);
    dogrula(/Tümünü göster \(7 antrenman\)/.test(await p.locator('.sgs-daha').innerText()), 'tümünü göster düğmesi');
    // 🎯 Son antrenmanım: kaç (ok başına puan, toplam), nereye (her ok halkasında bir nokta), karşılaştırma (önceki 5 + son 8 gidiş)
    const oz = await p.locator('.sgs-oz').innerText();
    dogrula(/Son antrenmanım/.test(oz) && /ok başına puan/.test(oz) && /önceki 5 antrenmanın ortalamasına göre/.test(oz), 'özet paneli: ' + oz.slice(0, 200));
    dogrula(/9,2/.test(oz) && /55/.test(oz), 'dünün ortalaması 55/6 = 9,2');
    esit(await p.locator('.sgs-oz .sgs-hedef circle[fill="#22c55e"]').count(), 6, 'her ok bir nokta (6 ok)');
    const uzak = await p.evaluate(() => [...document.querySelectorAll('.sgs-oz .sgs-hedef circle[fill="#22c55e"]')].map((c) => Math.hypot(+c.getAttribute('cx'), +c.getAttribute('cy'))));
    dogrula(uzak.filter((r) => r <= 5).length === 1 && uzak.filter((r) => r > 20 && r <= 30).length === 1, 'X merkezde, 8 kırmızıda: ' + uzak.map((r) => r.toFixed(0)));
    esit(await p.locator('.sgs-oz .sgs-tc').count(), 7, 'gidiş: 7 antrenman');
    esit(await p.locator('.sgs-oz .sgs-tc.bu').count(), 1, 'bu antrenman vurgulu');
    await p.locator('.sgs-oz').screenshot({ path: 'tests/e2e/_cikti/203-son-antrenman.png' });
    await p.locator('.sgs').screenshot({ path: 'tests/e2e/_cikti/203-gecmis-skor.png' });
    await koy(); await p.evaluate(() => document.querySelector('.sgs-daha').click());
    esit(await p.locator('.sgs-kart').count(), 7, 'tümü açılınca 7 antrenman');
    // karne: başlık "Toplam 0" değil son antrenman, liste üstte, eski kapalı liste tekrar yok
    await koy(); await p.evaluate(() => sporcuDetayGoster('E2E GEÇMİŞ'));
    const bas = await p.locator('#modal-toplam-puan').innerText();
    esit(bas, '55', 'karne başlığı son antrenman toplamı');
    dogrula(/Son antrenman/.test(await p.locator('#modal-toplam-puan').locator('xpath=..').innerText()), 'başlık etiketi');
    esit(await p.locator('#karne-gecmis-seriler .sgs-kart').count(), 7, 'karnede gün gün liste');
    dogrula(!/Geçmiş Skor Kartları/.test(await p.locator('#karne-gecmis-seriler').innerText()), 'eski liste tekrar etmemeli');
    // antrenör görünümünde eski karne aynen (Toplam etiketi, liste yok)
    await koy(); await p.evaluate(() => { loggedInSporcu = null; sporcuDetayGoster('E2E GEÇMİŞ'); });
    dogrula(/^Toplam/.test(await p.locator('#modal-toplam-puan').locator('xpath=..').innerText()), 'antrenörde Toplam etiketi');
    esit(await p.locator('#karne-gecmis-seriler .sgs').count(), 0, 'antrenörde sgs yok');
    await p.evaluate(() => { delete turnuvaDB.yildizlar['E2E GEÇMİŞ']; });
    log('ilk kart: ' + ilk.split('\n')[0]);
  } finally { await ctx.close(); }
}
