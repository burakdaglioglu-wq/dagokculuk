// v523 ADİL BİTİŞ (2026-12-08). Kullanıcı: "Düello'da X'in skorunu girmeden Y'ninkini girdim, ikisinin canı az olduğu için X direkt
// ölüyor; yarışmada 4-4'te ilk A takımının skorlarını girdim, direkt 6-4 olup maçı bitiriyor — toplamı gördükten sonra karar vermeli".
// Kontroller (yarışma; Düello kısmı 199-arena-takim'de): takımın turu ancak BÜTÜN üyeleri atınca tamam; yarım tur set puanı
// almaz, maçı bitirmez; skor kartında yarım tur set puanı yok; bireysel (tek kişilik) eleme eskisi gibi.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    const r = await p.evaluate(() => {
      const uc = [{ g: 'x', ad: '1' }, { g: 'x', ad: '2' }, { g: 'x', ad: '3' }];
      const tur = (dizi, tamam) => { const t = dizi.slice(); t.tamamTur = tamam; return t; };
      const o = {}; const eskiHedef = _kmYarismaHedef; _kmYarismaHedef = { tip: 'set', deger: 6 }; // kullanıcının örneği: 6 set puanına
      // 3'er kişilik takımlar, 4 set bitti (4-4), 5. sette yalnız A takımı attı (3 üye) ; B'den 1 kişi atmış
      let A = { t: { uyeler: uc }, turlar: tur([80, 70, 80, 70, 85], 5) };
      let B = { t: { uyeler: uc }, turlar: tur([70, 80, 70, 80, 20], 4) };
      let d = kmYarismaMacSonucDegerlendir([A, B]);
      o.yarim = d.durum + ' ' + d.setSonuc.setPuanlari.join('-');
      // B de bitirince karar
      B = { t: { uyeler: uc }, turlar: tur([70, 80, 70, 80, 60], 5) };
      d = kmYarismaMacSonucDegerlendir([A, B]);
      o.tam = d.durum + ' ' + d.setSonuc.setPuanlari.join('-') + ' ' + d.kazananIdx;
      // tamamTur bilgisi olmayan dizi (eski çağıranlar / Hayali Rakip) eskisi gibi
      d = kmYarismaMacSonucDegerlendir([{ t: { uyeler: [uc[0]] }, turlar: [28, 27] }, { t: { uyeler: [uc[1]] }, turlar: [25] }]);
      o.eski = d.setSonuc.setPuanlari.join('-');
      _kmYarismaHedef = eskiHedef;
      return o;
    });
    esit(r.yarim, 'devam 4-4', 'yarım takım turu set puanı vermez, maç bitmez');
    esit(r.tam, 'bitti 6-4 0', 'iki takım da bitirince karar (A 85 > B 60)');
    esit(r.eski, '2-0', 'tek kişilik eleme eskisi gibi (tamamlanan set)');
    const tt = await p.evaluate(() => {
      const g = Object.keys(turnuvaDB).find((k) => Object.keys(turnuvaDB[k] || {}).length >= 2); const ad = Object.keys(turnuvaDB[g]);
      const u = [{ g, ad: ad[0] }, { g, ad: ad[1] }];
      return _kmYarismaTamamTur(u, [[1, 2, 3], [1]]) + ',' + _kmYarismaTamamTur(u, [[1, 2], [1, 2]]);
    });
    esit(tt, '1,2', 'takım turu en az atan üyeye göre tamam');
    esit(hatalar.length, 0, 'sayfa hatası yok: ' + hatalar.join(' | '));
    log('adil bitiş tamam');
  } finally { await ctx.close(); }
}
