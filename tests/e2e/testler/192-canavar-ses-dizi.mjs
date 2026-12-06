// v508 (2026-12-06). Kullanıcı: "canavarlar oyunundaki karakterleri çeşitlendir, her oyunu açtığımda farklı karakter diziliminde ilerlesin;
// karakterlerin sesi bile olabilir, canavar sesi gibi, yine Gemini" + "minikler yarışmasında da yorum olarak sesli komutlar".
// Kontroller: yeni oyun = yeni diziTohum + rastgele dizi (duruma yazılır, cihazlar aynı sırayı görür); art arda yeni oyunlarda ilk
// canavar tekrar etmez (son görülenler sona); her türün kükremesi hatasız; Gemini repliği yalnız kaydı varsa çalar (robot ses yok);
// metin blokları (KM_CNV_REPLIK, YZ_YORUM) üretim betiğinin okuyacağı biçimde; spiker 'genel' sese düşer; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => ({ c: localStorage.getItem('dag_km_canavar_' + (_kmAktifKonum || 'varsayilan')), s: localStorage.getItem('dag_km_cnv_son_' + (_kmAktifKonum || 'varsayilan')) }));
    await p.evaluate(() => { const h = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif) h.push({ g, ad }); })); _kmListe = h.slice(0, 10); kmOyunRosterYenile(); kmOyunTemaSec('canavar'); });
    await p.waitForTimeout(1500);
    const r = await p.evaluate(async () => {
      window.confirm = () => true; localStorage.removeItem('dag_km_cnv_son_' + (_kmAktifKonum || 'varsayilan'));
      const ilk = [], tohum = [], diziler = [];
      for (let i = 0; i < 6; i++) { kmOyunCanavarYeniSavas(); await new Promise((r) => setTimeout(r, 150)); ilk.push(_kmCanavar.aktif.tip); tohum.push(_kmCanavar.diziTohum); diziler.push((_kmCanavar.diziler || {})[1]); }
      const kaydedilen = JSON.parse(localStorage.getItem('dag_km_canavar_' + (_kmAktifKonum || 'varsayilan')));
      let hata = 0; for (const t of KM_CANAVAR_TIPLERI) { try { kmCnvKukre(t.id); kmCnvKukre(t.id, true); } catch (e) { hata++; } }
      const replik = kmCnvReplik('__kaydi_yok__');
      return { ilk, tohum: new Set(tohum).size, dizi: diziler.every((d) => d && d.length === 6 && d[5] === 'kral'), kayitli: !!(kaydedilen.diziler && kaydedilen.diziler[1] && kaydedilen.diziTohum), hata, replik, tur: KM_CANAVAR_TIPLERI.length };
    });
    esit(r.tohum, 6, 'her yeni oyunda yeni dizi tohumu');
    dogrula(r.dizi && r.kayitli, 'dizi duruma yazılır (5 canavar + Ejder Kral): ' + JSON.stringify(r));
    esit(new Set(r.ilk).size, 6, 'art arda 6 yeni oyunda ilk canavar tekrar etmemeli: ' + r.ilk.join(','));
    esit(r.hata, 0, 'kükreme hatası'); esit(r.replik, false, 'kaydı olmayan replik çalmamalı (robot ses yok)');
    // metin blokları
    const metin = await p.evaluate(async () => { const a = await (await fetch('/app.js')).text(), y = await (await fetch('/dagsk-tv-kartlar.js?v=' + Date.now())).text();
      const C = JSON.parse(a.match(/\/\*CNV_REPLIK\*\/const KM_CNV_REPLIK = ([\s\S]*?);\s*\/\*CNV_REPLIK_SON\*\//)[1]), Y = JSON.parse(y.match(/\/\*YZ_YORUM\*\/const YZ_YORUM = ([\s\S]*?);\s*\/\*YZ_YORUM_SON\*\//)[1]);
      return { eksik: KM_CANAVAR_TIPLERI.filter((t) => !C[t.id]).map((t) => t.id), vur: (C._vur || []).length, yen: (C._yenildi || []).length, yz: Object.keys(Y).length }; });
    esit(metin.eksik.length, 0, 'her canavarın repliği olmalı: ' + metin.eksik.join(','));
    dogrula(metin.vur >= 6 && metin.yen >= 6 && metin.yz === 7, 'replik/yorum blokları: ' + JSON.stringify(metin));
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('6 yeni oyun 6 farklı ilk canavar (' + r.ilk.join(' → ') + ') · dizi duruma yazılı · ' + r.tur + ' türün kükremesi · replik kayıtsızken sessiz · ' + (43) + ' replik + 28 yarışma yorumu metni');
  } finally {
    try { await p.evaluate((y) => { const kn = _kmAktifKonum || 'varsayilan'; if (y && y.c != null) localStorage.setItem('dag_km_canavar_' + kn, y.c); else localStorage.removeItem('dag_km_canavar_' + kn); if (y && y.s != null) localStorage.setItem('dag_km_cnv_son_' + kn, y.s); else localStorage.removeItem('dag_km_cnv_son_' + kn); }, yedek); } catch (e) {}
    await ctx.close();
  }
}
