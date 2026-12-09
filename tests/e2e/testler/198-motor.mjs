// Karışık Sınıf › Oyunlar › 🏍️ Piksel Motor Gösterisi (2026-12-07, v519). Kullanıcının kendi fikri: "iyi atıyorsa takla atarak ya da
// alevlerin üstünden geçsin, kötü atıyorsa ona göre geçsin, puanlara göre hareketler yapsın" → taslak "sevdim, daha da geliştir,
// skor girmeyi daha düzgün yap" (skor uygulamanın kendi panelinden; Kaydet'ten sonra üç atlayış sırayla).
// Kontroller: tema + seçici; saf kurallar (puan → hareket, kolaylık); seri kayda yazılır, takla sayılır; geri al; coşku dolunca
// yeni arena (kalıcı); herkes atınca tur; nasıl oynanır kartı; 1280 ve 390 px'te yana taşma yok; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/198-';
  let yedek = null;
  try {
    await ctx.addInitScript(() => { window.__mtTest = true; });
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    const kur = await p.evaluate(() => ({ ad: KM_OYUN_TEMALAR.motor && KM_OYUN_TEMALAR.motor.ad, secici: kmOyunSeciciKartlari().includes('Motor Gösterisi'), sifir: KM_OYUN_SIFIR_ONEK.includes('dag_km_motor_'), kabuk: kmOyun3BMi('motor') }));
    esit(kur.ad, 'Motor Gösterisi', 'tema'); dogrula(kur.secici, 'seçicide kart'); dogrula(kur.sifir, '12 saat kuralı'); dogrula(kur.kabuk, 'kabuk oyunu (takım modu yok)');
    // saf kurallar
    const saf = await p.evaluate(async () => { await dagskEkYukle('dagsk-km-motor.js?v=7'); const I = _mtIc, h = I.hareketAnahtar;
      return [h('X', 8, true), h('10', 3, true), h('9', 3, true), h('3', 8, true), h('3', 6, true), h('3', 4, true), h('7', 4, true), h('M', 3, true), h('3', 4, false), I.HAREKET[10].takla, I.HAREKET.x.takla, !!I.HAREKET[0].kaza].join(','); });
    esit(saf, 'x,10,9,3,4,5,8,0,3,1,2,true', 'puan → hareket (kolaylık yalnız zayıf oka, en çok 8)');
    // v528 çeşit: her puanın birden çok hareketi var, aynı hareket art arda gelmez; 7+ patlar
    const cs = await p.evaluate(() => { const I = _mtIc, r = {}; ['x', 10, 9, 8, 7, 6, 5, 4, 3, 2, 0].forEach((k) => { const ids = []; for (let i = 0; i < 40; i++) ids.push(I.hareketSec(k).id); r[k] = { farkli: new Set(ids).size, ardArda: ids.some((v, i) => i && v === ids[i - 1]) }; }); const pz = Object.values(I.POZ).every((p) => p.length === 22 && p.every(Number.isFinite)); return { r, pz, patla: [I.hareketSec('x').patla, I.hareketSec(7).patla, I.hareketSec(6).patla, I.hareketSec('x').yavas] }; });
    Object.entries(cs.r).forEach(([k, v]) => { dogrula(v.farkli >= 3, k + ' puanında en az 3 farklı hareket (' + v.farkli + ')'); esit(v.ardArda, false, k + ': aynı hareket art arda gelmez'); });
    dogrula(cs.pz, 'pozlar 11 eklem'); esit(cs.patla.join(','), '2,1,0,true', 'X büyük patlama + ağır çekim, 7 küçük, 6 yok');
    // sahne
    await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_', 'dag_km_mtk_', 'dag_km_kural_motor'].forEach((a) => localStorage.removeItem(a === 'dag_km_kural_motor' ? a : a + kn));
      _kmListe = t.slice(0, 8); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('motor');
    });
    await p.waitForSelector('#km-oyun-panel-motor .mt-sahne canvas', { timeout: 30000 }); await p.waitForTimeout(900);
    dogrula(await p.isVisible('#mt-kart .mt-tablo'), 'ilk açılışta nasıl oynanır kartı (hareket tablosu)');
    await p.screenshot({ path: O + '1-nasil.png' });
    await p.click('#mt-kart [data-k="kapat"]'); esit(await p.locator('#mt-kart').count(), 0, 'kart kapanır');
    esit(await p.evaluate(() => { const r = document.getElementById('km-oyun-rightpanel'); return !!(r && r.offsetParent); }), false, 'sağ puan paneli gizli');
    dogrula(/SIRADA/.test(await p.textContent('#mt-ust')), 'üst şeritte SIRADA');
    const seri = (oklar, hedef) => p.evaluate(async ([oklar, hedef]) => {
      if (typeof hedef === 'number') _kmOyunAktifIndex = hedef;
      const i = _kmOyunAktifIndex, s = _kmOyunRosterCache[i], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length;
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 300 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit) bos++; else bos = 0; }
      return { key: s.g + '|' + s.ad, once, sonra: (sp.seriler || []).length, gun: _mtIc.gun(), kal: _mtIc.kal() };
    }, [oklar, hedef]);
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    // 1) X 10 M → iki takla + kaza; ortadan ekran görüntüsü
    const yarim = p.waitForTimeout(1500).then(() => p.screenshot({ path: O + '2-takla.png' })).then(() => p.waitForTimeout(700)).then(() => p.screenshot({ path: O + '2b-patlama.png' })).then(() => p.waitForTimeout(2600)).then(() => p.screenshot({ path: O + '2c-ikinci.png' })).then(() => p.waitForTimeout(2600)).then(() => p.screenshot({ path: O + '2d-kaza.png' }));
    const r1 = await seri(['X', '10', 'M'], idx[0]); await yarim;
    esit(r1.sonra, r1.once + 1, 'seri kayda yazıldı'); esit(r1.gun.atan[r1.key], 1, 'atan sayıldı'); esit(r1.gun.takla[r1.key], 3, 'X + 10 KOMBO = 1 + 2 takla (v531)'); esit(r1.kal.cosku, 22, 'coşku = 12 + 10 + 0');
    esit(await p.evaluate(() => _mtIc.durum().kilit), false, 'animasyon bitti, kilit açık');
    dogrula((await p.evaluate(() => _mtIc.durum().G.patlama)) >= 2, 'X ve 10 engelleri patlattı');
    // 2) geri al
    const ga = await p.evaluate(() => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } return { atan: Object.keys(_mtIc.gun().atan).length, cosku: _mtIc.kal().cosku }; });
    if (ga !== 'kota') { esit(ga.atan, 0, 'geri al: atan silinir'); esit(ga.cosku, 0, 'geri al: coşku geri döner'); }
    // 3) coşku dolunca yeni arena (kalıcı)
    await p.evaluate(() => { const kn = _kmAktifKonum || 'varsayilan', n = _kmOyunRosterCache.filter((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]).length; localStorage.setItem('dag_km_mtk_' + kn, JSON.stringify({ arena: 0, acik: 1, cosku: _mtIc.coskuHedef(n) - 5, takla: 0 })); });
    const bant = p.waitForFunction(() => /YENİ ARENA/.test((_mtIc.durum().G || {}).bant || ''), null, { timeout: 20000 }).then(() => p.waitForTimeout(300)).then(() => p.screenshot({ path: O + '3-arena.png' }));
    const r2 = await seri(['9', '8', '7'], idx[1]); await bant;
    esit(r2.kal.arena, 1, 'coşku doldu → 2. arena (Gece Şehri)'); esit(r2.kal.acik, 2, 'açılan arena kalıcı');
    // 4) herkes atınca tur
    for (let k = 2; k < idx.length; k++) await seri([['6', '5', '4'], ['3', '2', '1'], ['10', '9', 'M']][k % 3], idx[k]);
    let g = await p.evaluate(() => _mtIc.gun());
    if (Object.keys(g.atan).length < idx.length) { await seri(['5', '5', '5'], idx[0]); g = await p.evaluate(() => _mtIc.gun()); }
    esit(g.tur, 2, 'herkes atınca 2. tur');
    await p.screenshot({ path: O + '4-gece.png' });
    // 5) telefon: yana taşma yok
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(900);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok');
    await p.screenshot({ path: O + '5-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|WebGL|THREE|Failed to load resource/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('tema + seçici · puan → hareket + kolaylık · seri kayıt · 2 takla · geri al · coşku → Gece Şehri · tur · nasıl oynanır · 390 px');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); const kn = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_motor_' + kn); localStorage.removeItem('dag_km_mtk_' + kn); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
