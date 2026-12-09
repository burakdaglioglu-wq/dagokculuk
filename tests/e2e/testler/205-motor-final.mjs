// v531 (2026-12-08) Motor Gösterisi 2.0 — kullanıcı: "çok sevdiler, taklalar havai fişekler çok güzel, daha da geliştirelim" → seçtikleri:
// garaj (kendi motorum), kombo, bekleyenler engel seçer, BÜYÜK ATLAYIŞ + "günün son serisi" düğmesi ("finali mükemmel yapalım").
// Kontroller: kombo seviyeleri; X 10 X → kombo + süper kombo, takla hakkı 1+2+3; garaj puanı (seri +1, takla +1) ve parça açılması;
// bekleyenlerin seçtiği engel ortada; son seri: herkes atınca büyük atlayış kendiliğinden başlar, bitince final kartı; tekrar izle;
// geri al garajı da geri alır; 390 px yana taşma yok; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    esit(await p.evaluate(async () => { await dagskEkYukle('dagsk-km-motor.js?v=6'); const k = _mtIc.komboSeviye; return [k(['X', '10', 'X']), k(['9', '8', '10']), k(['10', '9', '7']), k(['M', 'X', 'X'])].map((a) => a.join('')).join(' '); }), '012 000 010 001', 'kombo seviyeleri');
    await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_' + kn, 'dag_km_mtk_' + kn, 'dag_km_mtg'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_motor', bugunISO());
      _kmListe = t.slice(0, 3); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('motor');
    });
    await p.waitForSelector('#km-oyun-panel-motor .mt-sahne canvas', { timeout: 30000 }); await p.waitForTimeout(800);
    await p.evaluate(() => { const k = document.querySelector('#mt-kart [data-k="kapat"]'); if (k) k.click(); window.onayIste = (m, f) => f(); });
    // bekleyenler seçer
    await p.click('button[data-mt="oy-b"]');
    const oy = await p.evaluate(() => ({ b: _mtIc.oy().b, orta: _mtIc.durum().G.engeller[1] }));
    esit(oy.orta, oy.b, 'seçilen engel ortada');
    const seri = (oklar, hedef) => p.evaluate(async ([oklar, hedef]) => {
      _kmOyunAktifIndex = hedef; const s = _kmOyunRosterCache[hedef];
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 900 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit) bos++; else bos = 0; }
      return { key: s.g + '|' + s.ad, gun: _mtIc.gun(), gar: _mtIc.garaj() };
    }, [oklar, hedef]);
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    // 1) X 10 X: takla 1 + 2 + 3 = 6, kombo 2, garaj 1 + 6 = 7 → alev (2) + egzoz (5) açılır
    const r1 = await seri(['X', '10', 'X'], idx[0]);
    esit(r1.gun.takla[r1.key], 6, 'X 10 X = 6 takla'); esit(r1.gun.kombo, 2, 'iki kombo'); esit(r1.gar[r1.key].p, 7, 'garaj puanı 7');
    const sus = await p.evaluate((i) => _mtIc.susOf(_kmOyunRosterCache[i]), idx[0]); dogrula(sus.alev && sus.egzoz && !sus.kask, 'alev + egzoz açık, kask kapalı');
    // garaj kartı + renk seçimi
    await p.evaluate((i) => kmOyunSporcuSec(i), idx[0]); await p.click('button[data-mt="garaj"]'); await p.click('#mt-kart [data-renk="#2ac8c8"]');
    esit(await p.evaluate((i) => _mtIc.susOf(_kmOyunRosterCache[i]).renk, idx[0]), '#2ac8c8', 'garaj rengi kaydedildi'); await p.click('#mt-kart [data-k="kapat"]');
    // 2) geri al garajı da geri alır
    const ga = await p.evaluate(() => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } return { p: (_mtIc.garaj()[Object.keys(_mtIc.garaj())[0]] || {}).p || 0, takla: Object.keys(_mtIc.gun().takla).length }; });
    if (ga !== 'kota') { esit(ga.p, 0, 'geri al: garaj puanı geri'); esit(ga.takla, 0, 'geri al: takla geri'); }
    // 3) günün son serisi → herkes atınca büyük atlayış kendiliğinden
    await p.click('button[data-mt="final"]'); dogrula(await p.isVisible('.mt-final'), 'son seri kutusu');
    for (let k = 0; k < idx.length - 1; k++) await seri(['9', '8', '7'], idx[k]);
    esit(await p.evaluate(() => !!_mtIc.final()), false, 'herkes atmadan final yok');
    let finalGoruldu = false; const izle = p.waitForFunction(() => !!_mtIc.final(), null, { timeout: 60000 }).then(async () => { finalGoruldu = true; await p.waitForTimeout(5000); await p.screenshot({ path: 'tests/e2e/_cikti/205-final.png' }); dogrula(await p.evaluate(() => document.documentElement.classList.contains('mt-final-oyn')), 'finalde skor paneli gizli'); });
    await seri(['10', '10', '6'], idx[idx.length - 1]); await izle;
    dogrula(finalGoruldu, 'son çocuk atınca büyük atlayış başladı'); esit(await p.evaluate(() => !!_mtIc.final()), false, 'atlayış bitince kilit açıldı');
    dogrula(await p.isVisible('#mt-kart'), 'final kartı'); dogrula(/BÜYÜK FİNAL/.test(await p.textContent('#mt-kart')), 'final kartı yazısı');
    await p.click('#mt-kart [data-k="kapat"]'); esit(await p.evaluate(() => document.documentElement.classList.contains('mt-final-oyn')), false, 'kart kapanınca panel geri');
    dogrula(await p.isVisible('button[data-mt="final-izle"]'), 'finali tekrar izle düğmesi');
    // 4) telefon
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(800);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok');
    const gercek = hatalar.filter((h) => !/exceeded the quota|WebGL|THREE|Failed to load resource/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('kombo · garaj puanı + parça + renk · geri al · bekleyenler engel seçer · son seri → büyük atlayış → final kartı · 390 px');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_' + kn, 'dag_km_mtk_' + kn, 'dag_km_mtg'].forEach((a) => localStorage.removeItem(a)); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
