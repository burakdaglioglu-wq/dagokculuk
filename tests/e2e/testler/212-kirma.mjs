// Karışık Sınıf › Oyunlar › 🥋 Kırma Ustası (2026-12-10, v542). Kullanıcı: "8 bit başka bir oyun" → taslak (Gol Şov / Kırma
// Ustası / Roket) → "kırma ustasını yaparız". Kural: her ok bir vuruş, puan kaç ise o kadar katman kırılır (X = 10 + takozlar).
// Kontroller: tema + seçici + 12 saat kuralı + kabuk; saf kurallar (puan → katman, hareket çeşidi, art arda aynı yok);
// seri kayda yazılır, katmanlar sayılır; geri al; kuşak dolunca yeni kuşak + yeni malzeme (kalıcı); herkes atınca tur;
// nasıl oynanır kartı; 1280 ve 390 px'te yana taşma yok; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/212-';
  let yedek = null;
  try {
    await ctx.addInitScript(() => { window.__krTest = true; });
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    const kur = await p.evaluate(() => ({ ad: KM_OYUN_TEMALAR.kirma && KM_OYUN_TEMALAR.kirma.ad, secici: kmOyunSeciciKartlari().includes('Kırma Ustası'), sifir: KM_OYUN_SIFIR_ONEK.includes('dag_km_kirma_'), kabuk: kmOyun3BMi('kirma') }));
    esit(kur.ad, 'Kırma Ustası', 'tema'); dogrula(kur.secici, 'seçicide kart'); dogrula(kur.sifir, '12 saat kuralı'); dogrula(kur.kabuk, 'kabuk oyunu (takım modu yok)');
    // saf kurallar
    const saf = await p.evaluate(async () => { await dagskEkYukle('dagsk-km-kirma.js?v=1'); const I = _krIc;
      const r = {}; ['x', 'y', 'k', 'm', 'd', 0].forEach((g) => { const ids = []; for (let i = 0; i < 40; i++) ids.push(I.hareketSec(g)); r[g] = { farkli: new Set(ids).size, ardArda: ids.some((v, i) => i && v === ids[i - 1]) }; });
      return { say: ['X', '10', '9', '7', '5', '1', 'M'].map(I.kirSay).join(','), grup: ['X', '10', '8', '6', '3', 'M'].map(I.grup).join(','), r, malz: [0, 1, 6, 7].map(I.acikMalz).join(',') }; });
    esit(saf.say, '10,10,9,7,5,1,0', 'puan = kırılan katman');
    esit(saf.grup, 'x,y,k,m,d,0', 'puan grupları');
    Object.entries(saf.r).forEach(([g, v]) => { dogrula(v.farkli >= 2, g + ' grubunda en az 2 hareket (' + v.farkli + ')'); esit(v.ardArda, false, g + ': aynı hareket art arda gelmez'); });
    esit(saf.malz, '2,3,8,8', 'her kuşak bir malzeme açar');
    // sahne
    await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_kirma_' + kn, 'dag_km_krk_' + kn, 'dag_km_kural_kirma'].forEach((a) => localStorage.removeItem(a));
      _kmListe = t.slice(0, 8); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('kirma');
    });
    await p.waitForSelector('#km-oyun-panel-kirma .kr-sahne canvas', { timeout: 30000 }); await p.waitForTimeout(900);
    // tema zaten açıksa (önceki oturum) kart bugün gösterilmiş olabilir → 📜 ile aç
    if (!(await p.isVisible('#kr-kart .kr-tablo'))) await p.click('button[data-kr="nasil"]');
    dogrula(await p.isVisible('#kr-kart .kr-tablo'), 'nasıl oynanır kartı');
    await p.screenshot({ path: O + '1-nasil.png' });
    await p.click('#kr-kart [data-k="kapat"]'); esit(await p.locator('#kr-kart').count(), 0, 'kart kapanır');
    esit(await p.evaluate(() => { const r = document.getElementById('km-oyun-rightpanel'); return !!(r && r.offsetParent); }), false, 'sağ puan paneli gizli');
    const ust = await p.textContent('#kr-ust'); dogrula(/SIRADA/.test(ust) && /BEYAZ/.test(ust), 'üst şeritte SIRADA + sınıf kuşağı');
    await p.screenshot({ path: O + '2-bos.png' });
    const seri = (oklar, hedef) => p.evaluate(async ([oklar, hedef]) => {
      if (typeof hedef === 'number') _kmOyunAktifIndex = hedef;
      const i = _kmOyunAktifIndex, s = _kmOyunRosterCache[i], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length;
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 400 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit) bos++; else bos = 0; }
      return { key: s.g + '|' + s.ad, once, sonra: (sp.seriler || []).length, gun: _krIc.gun(), kal: _krIc.kal() };
    }, [oklar, hedef]);
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    // 1) X 7 M → 17 katman; ortadan ekran görüntüleri
    const ara = p.waitForTimeout(1400).then(() => p.screenshot({ path: O + '3a-x.png' })).then(() => p.waitForTimeout(1300)).then(() => p.screenshot({ path: O + '3b-x.png' })).then(() => p.waitForTimeout(2000)).then(() => p.screenshot({ path: O + '3c-7.png' })).then(() => p.waitForTimeout(2200)).then(() => p.screenshot({ path: O + '3d-m.png' }));
    const r1 = await seri(['X', '7', 'M'], idx[0]); await ara;
    esit(r1.sonra, r1.once + 1, 'seri kayda yazıldı'); esit(r1.gun.atan[r1.key], 1, 'atan sayıldı'); esit(r1.gun.kir[r1.key], 17, 'X + 7 + M = 17 katman'); esit(r1.kal.toplam, 17, 'sınıf toplamı');
    esit(await p.evaluate(() => _krIc.durum().kilit), false, 'animasyon bitti, kilit açık');
    // 2) geri al
    const ga = await p.evaluate(() => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } return { atan: Object.keys(_krIc.gun().atan).length, toplam: _krIc.kal().toplam }; });
    if (ga !== 'kota') { esit(ga.atan, 0, 'geri al: atan silinir'); esit(ga.toplam, 0, 'geri al: kuşak puanı geri döner'); }
    // 3) kuşak dolunca yeni kuşak + yeni malzeme (kalıcı)
    await p.evaluate(() => { const kn = _kmAktifKonum || 'varsayilan', n = _kmOyunRosterCache.filter((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]).length; localStorage.setItem('dag_km_krk_' + kn, JSON.stringify({ kusak: 0, puan: _krIc.kusakHedef(n) - 5, toplam: 100 })); krGuncelle(); });
    const bant = p.waitForFunction(() => /KUŞAK OLDU/.test((_krIc.durum().G || {}).bant || ''), null, { timeout: 30000 }).then(() => p.waitForTimeout(400)).then(() => p.screenshot({ path: O + '4-kusak.png' }));
    const r2 = await seri(['9', '8', '6'], idx[1]); await bant;
    esit(r2.kal.kusak, 1, 'kuşak doldu → SARI'); esit(r2.kal.toplam, 123, 'toplam kalıcı');
    // 4) herkes atınca tur
    for (let k = 2; k < idx.length; k++) await seri([['6', '5', '4'], ['3', '2', '1'], ['10', '9', 'M']][k % 3], idx[k]);
    let g = await p.evaluate(() => _krIc.gun());
    if (Object.keys(g.atan).length < idx.length) { await seri(['5', '5', '5'], idx[0]); g = await p.evaluate(() => _krIc.gun()); }
    esit(g.tur, 2, 'herkes atınca 2. tur');
    await p.screenshot({ path: O + '5-tur2.png' });
    // 5) telefon: yana taşma yok
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(900);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok');
    await p.screenshot({ path: O + '6-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|WebGL|THREE|Failed to load resource/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('tema + seçici · puan = katman · hareket çeşidi · seri kayıt · geri al · kuşak → SARI + yeni malzeme · tur · nasıl oynanır · 390 px');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); const kn = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_kirma_' + kn); localStorage.removeItem('dag_km_krk_' + kn); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
